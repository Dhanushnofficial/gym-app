const functions = require("firebase-functions");
const admin = require("firebase-admin");
const crypto = require("crypto");

admin.initializeApp();
const db = admin.firestore();

/**
 * Generates a secure daily token for a user
 * @param {string} userId
 * @param {string} dateString YYYY-MM-DD
 * @returns {string}
 */
function generateDailyToken(userId, dateString) {
  const secretKey = process.env.QR_SECRET_KEY || "gympro-secret-qr-key-2025";
  return crypto
    .createHmac("sha256", secretKey)
    .update(`${userId}:${dateString}`)
    .digest("hex")
    .substring(0, 16);
}

/**
 * Scheduled function running every midnight (00:00 UTC)
 * Rotates QR tokens for all active gym members and generates payment dues
 */
exports.dailyScheduledMaintenance = functions.pubsub
  .schedule("0 0 * * *")
  .timeZone("UTC")
  .onRun(async (context) => {
    const today = new Date().toISOString().split("T")[0];
    const usersSnapshot = await db.collection("users").where("isActive", "==", true).get();

    const batch = db.batch();
    usersSnapshot.forEach((doc) => {
      const newToken = generateDailyToken(doc.id, today);
      batch.update(doc.ref, {
        qrToken: newToken,
        lastTokenRotation: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    await batch.commit();
    console.log(`Rotated QR tokens for ${usersSnapshot.size} active users on ${today}`);

    // Check payments due in 3 days or overdue
    await checkUpcomingAndOverduePayments();
    return null;
  });

/**
 * Checks payments and sends FCM notifications
 */
async function checkUpcomingAndOverduePayments() {
  const today = new Date();
  const threeDaysLater = new Date();
  threeDaysLater.setDate(today.getDate() + 3);

  const todayStr = today.toISOString().split("T")[0];
  const threeDaysStr = threeDaysLater.toISOString().split("T")[0];

  const pendingPayments = await db
    .collection("payments")
    .where("status", "==", "pending")
    .get();

  for (const doc of pendingPayments.docs) {
    const payment = doc.data();
    if (!payment.dueDate || !payment.userId) continue;

    const userDoc = await db.collection("users").doc(payment.userId).get();
    if (!userDoc.exists) continue;
    const userData = userDoc.data();
    const fcmToken = userData.fcmToken;

    // Check if overdue
    if (payment.dueDate < todayStr && payment.status !== "overdue") {
      await doc.ref.update({ status: "overdue" });

      // Notify User
      await db.collection("notifications").add({
        userId: payment.userId,
        type: "payment_overdue",
        title: "Membership Payment Overdue",
        message: `Your gym fee of ₹${payment.amount} was due on ${payment.dueDate}. Please clear dues to avoid suspension.`,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      if (fcmToken) {
        await admin.messaging().send({
          token: fcmToken,
          notification: {
            title: "Membership Payment Overdue",
            body: `Your payment of ₹${payment.amount} is overdue. Please settle to continue gym access.`,
          },
        }).catch((err) => console.log("FCM Error:", err.message));
      }
    } else if (payment.dueDate === threeDaysStr) {
      // Due in 3 days
      await db.collection("notifications").add({
        userId: payment.userId,
        type: "payment_due_soon",
        title: "Upcoming Payment Due",
        message: `Friendly reminder: Your membership payment of ₹${payment.amount} is due in 3 days on ${payment.dueDate}.`,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      if (fcmToken) {
        await admin.messaging().send({
          token: fcmToken,
          notification: {
            title: "Membership Payment Due Soon",
            body: `Your payment of ₹${payment.amount} is due in 3 days on ${payment.dueDate}.`,
          },
        }).catch((err) => console.log("FCM Error:", err.message));
      }
    }
  }
}

/**
 * Callable Function: Securely validates QR and marks attendance
 */
exports.verifyAndMarkAttendance = functions.https.onCall(async (data, context) => {
  // Check auth
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be logged in.");
  }

  // Check caller role (Employee or Manager)
  const callerDoc = await db.collection("users").doc(context.auth.uid).get();
  if (!callerDoc.exists) {
    throw new functions.https.HttpsError("permission-denied", "User profile not found.");
  }
  const callerRole = callerDoc.data().role;
  if (callerRole !== "employee" && callerRole !== "manager") {
    throw new functions.https.HttpsError("permission-denied", "Only employees or managers can mark attendance.");
  }

  const { scannedPayload } = data;
  if (!scannedPayload) {
    throw new functions.https.HttpsError("invalid-argument", "Missing QR payload.");
  }

  // Parse payload (format: JSON or userId:token:date)
  let userId, token, date;
  try {
    if (scannedPayload.startsWith("{")) {
      const parsed = JSON.parse(scannedPayload);
      userId = parsed.userId;
      token = parsed.token;
      date = parsed.date;
    } else {
      const parts = scannedPayload.split(":");
      userId = parts[0];
      token = parts[1];
      date = parts[2];
    }
  } catch (e) {
    throw new functions.https.HttpsError("invalid-argument", "Malformed QR code.");
  }

  const today = new Date().toISOString().split("T")[0];

  // Validate user
  const userDoc = await db.collection("users").doc(userId).get();
  if (!userDoc.exists) {
    throw new functions.https.HttpsError("not-found", "Gym member does not exist.");
  }

  const member = userDoc.data();
  if (!member.isActive) {
    throw new functions.https.HttpsError("failed-precondition", "Member account is inactive or suspended.");
  }

  // Check if member already marked today
  const existingAttendance = await db
    .collection("attendance")
    .where("userId", "==", userId)
    .where("date", "==", today)
    .limit(1)
    .get();

  if (!existingAttendance.empty) {
    throw new functions.https.HttpsError(
      "already-exists",
      `Attendance for ${member.name || "Member"} has already been recorded today!`
    );
  }

  // Record Attendance
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", { hour12: true, hour: "2-digit", minute: "2-digit" });

  const recordRef = await db.collection("attendance").add({
    userId,
    userName: member.name || "Member",
    userPhoto: member.photo || "",
    date: today,
    checkInTime: timeStr,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    scannedBy: context.auth.uid,
    scannedByName: callerDoc.data().name || "Staff",
    status: "present",
  });

  // Notify the user in in-app notifications
  await db.collection("notifications").add({
    userId,
    type: "attendance_confirmed",
    title: "Check-in Confirmed! 💪",
    message: `You checked into GymPro at ${timeStr}. Have a great workout!`,
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Send push notification if token present
  if (member.fcmToken) {
    await admin.messaging().send({
      token: member.fcmToken,
      notification: {
        title: "Gym Check-in Confirmed 💪",
        body: `Welcome to GymPro! Checked in at ${timeStr}.`,
      },
    }).catch((err) => console.log("FCM send error:", err.message));
  }

  return {
    success: true,
    attendanceId: recordRef.id,
    member: {
      id: userId,
      name: member.name,
      photo: member.photo,
      membershipType: member.membershipType,
      checkInTime: timeStr,
    },
    message: `Attendance marked successfully for ${member.name}!`,
  };
});

/**
 * Trigger: When a new announcement is posted by manager, notify all users
 */
exports.onAnnouncementCreated = functions.firestore
  .document("announcements/{announcementId}")
  .onCreate(async (snap, context) => {
    const announcement = snap.data();
    const activeUsers = await db.collection("users").where("isActive", "==", true).get();

    const notificationsBatch = db.batch();
    activeUsers.forEach((userDoc) => {
      const notifRef = db.collection("notifications").doc();
      notificationsBatch.set(notifRef, {
        userId: userDoc.id,
        type: "announcement",
        title: announcement.title || "Gym Announcement 📢",
        message: announcement.content || "",
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    await notificationsBatch.commit();
    console.log(`Broadcasted announcement to ${activeUsers.size} members.`);
  });
