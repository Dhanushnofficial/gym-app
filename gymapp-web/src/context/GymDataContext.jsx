import React, { createContext, useContext, useState, useEffect } from "react";
import {
  DEMO_USERS,
  DEMO_EQUIPMENT,
  DEMO_PAYMENTS,
  generateDemoAttendance,
  DEMO_WORKOUTS,
  DEMO_BODY_STATS,
  DEMO_ANNOUNCEMENTS,
  DEMO_CLOSURES,
  DEMO_NOTIFICATIONS,
} from "../../../firebase/seed/seedData";
import { DEFAULT_EXERCISES, calculateWorkoutCalories } from "../data/defaultExercises";
import { isFirebaseConfigured, db } from "../services/firebase";
import { collection, onSnapshot, addDoc, updateDoc, doc, deleteDoc, setDoc, serverTimestamp } from "firebase/firestore";

const GymDataContext = createContext();

export function GymDataProvider({ children }) {
  // Members: starts clean, populated strictly from Firestore / manager assignments
  const [members, setMembers] = useState(() => {
    const saved = localStorage.getItem("gympro_members");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const hasLegacyDemo = parsed.some((p) => p.id?.startsWith("user-mgr-") || p.id?.startsWith("user-mbr-003"));
        if (!hasLegacyDemo) return parsed;
        localStorage.removeItem("gympro_members");
      } catch (e) {}
    }
    return [];
  });

  // Listen to Firestore users collection for real-time member updates
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    try {
      const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            uid: docSnap.id,
            ...docSnap.data(),
          }));
          setMembers(list);
        }
      }, (err) => {
        console.debug("Firestore users subscription:", err?.message);
      });
      return () => unsub();
    } catch (e) {
      console.warn("Could not listen to Firestore users:", e);
    }
  }, []);

  // Attendance
  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem("gympro_attendance");
    return saved ? JSON.parse(saved) : [];
  });

  // Listen to Firestore attendance collection for live check-ins
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    try {
      const unsub = onSnapshot(collection(db, "attendance"), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          setAttendance(list);
        }
      }, (err) => {
        console.debug("Firestore attendance sync:", err?.message);
      });
      return () => unsub();
    } catch (e) {
      console.warn("Could not listen to Firestore attendance:", e);
    }
  }, []);

  // Payments
  const [payments, setPayments] = useState(() => {
    const saved = localStorage.getItem("gympro_payments");
    return saved ? JSON.parse(saved) : DEMO_PAYMENTS;
  });

  // Equipment
  const [equipment, setEquipment] = useState(() => {
    const saved = localStorage.getItem("gympro_equipment");
    return saved ? JSON.parse(saved) : DEMO_EQUIPMENT;
  });

  // Workouts
  const [workouts, setWorkouts] = useState(() => {
    const saved = localStorage.getItem("gympro_workouts");
    return saved ? JSON.parse(saved) : DEMO_WORKOUTS;
  });

  // Available Gym Exercises (Configured by Manager, synced from Firestore)
  const [exercises, setExercises] = useState(() => {
    const saved = localStorage.getItem("gympro_exercises");
    return saved ? JSON.parse(saved) : DEFAULT_EXERCISES;
  });

  useEffect(() => {
    localStorage.setItem("gympro_exercises", JSON.stringify(exercises));
  }, [exercises]);

  // Sync exercises from Firestore in real-time
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    try {
      const unsub = onSnapshot(collection(db, "exercises"), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          setExercises(list);
        }
      }, (err) => {
        console.debug("Firestore exercises sync:", err?.message);
      });
      return () => unsub();
    } catch (e) {
      console.warn("Could not listen to Firestore exercises:", e);
    }
  }, []);

  // Body Stats
  const [bodyStats, setBodyStats] = useState(() => {
    const saved = localStorage.getItem("gympro_bodystats");
    return saved ? JSON.parse(saved) : DEMO_BODY_STATS;
  });

  // Diet & Water
  const [waterGlasses, setWaterGlasses] = useState(() => {
    const saved = localStorage.getItem("gympro_water");
    return saved ? JSON.parse(saved) : 6;
  });
  const [mealNotes, setMealNotes] = useState(() => {
    const saved = localStorage.getItem("gympro_meals");
    return saved || "High protein breakfast: 4 eggs, oats, 1 scoop whey. Lunch: Grilled chicken & brown rice.";
  });

  // Announcements
  const [announcements, setAnnouncements] = useState(() => {
    const saved = localStorage.getItem("gympro_announcements");
    return saved ? JSON.parse(saved) : DEMO_ANNOUNCEMENTS;
  });

  // Closures
  const [closures, setClosures] = useState(() => {
    const saved = localStorage.getItem("gympro_closures");
    return saved ? JSON.parse(saved) : DEMO_CLOSURES;
  });

  // Notifications
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("gympro_notifications");
    return saved ? JSON.parse(saved) : DEMO_NOTIFICATIONS;
  });

  // Global Membership Pricing Config
  const [pricingConfig, setPricingConfig] = useState(() => {
    const saved = localStorage.getItem("gympro_pricing");
    return saved ? JSON.parse(saved) : { monthly: 1500, quarterly: 4000, yearly: 12000 };
  });

  // Trainer notes by member id
  const [trainerNotes, setTrainerNotes] = useState(() => {
    const saved = localStorage.getItem("gympro_trainer_notes");
    return saved ? JSON.parse(saved) : {
      "user-mbr-003": "Focusing on chest hypertrophy and deadlift lockout technique. Doing well on progressive overload.",
      "user-mbr-004": "Cardio endurance target: 5k under 25 minutes. Recommended HIIT sessions on Tuesday/Thursday.",
    };
  });

  // Equipment Favorites
  const [favoriteEquipment, setFavoriteEquipment] = useState(() => {
    const saved = localStorage.getItem("gympro_eq_favs");
    return saved ? JSON.parse(saved) : ["eq-001", "eq-003"];
  });

  // Attendance QR duration window controlled by Manager (1, 3, 5, 12, or 24 hours)
  const [qrValidityHours, setQrValidityHoursState] = useState(() => {
    const saved = localStorage.getItem("gympro_qr_validity_hours");
    return saved ? Number(saved) : 24;
  });

  const [activeQrTimestamp, setActiveQrTimestamp] = useState(() => {
    const saved = localStorage.getItem("gympro_active_qr_ts");
    return saved ? Number(saved) : Date.now();
  });

  const setQrValidityHours = (hours) => {
    const num = Number(hours);
    setQrValidityHoursState(num);
    const now = Date.now();
    setActiveQrTimestamp(now);
    localStorage.setItem("gympro_qr_validity_hours", String(num));
    localStorage.setItem("gympro_active_qr_ts", String(now));
  };

  const regenerateActiveQr = () => {
    const now = Date.now();
    setActiveQrTimestamp(now);
    localStorage.setItem("gympro_active_qr_ts", String(now));
  };

  // Synchronize state changes to LocalStorage
  useEffect(() => { localStorage.setItem("gympro_members", JSON.stringify(members)); }, [members]);
  useEffect(() => { localStorage.setItem("gympro_attendance", JSON.stringify(attendance)); }, [attendance]);
  useEffect(() => { localStorage.setItem("gympro_payments", JSON.stringify(payments)); }, [payments]);
  useEffect(() => { localStorage.setItem("gympro_equipment", JSON.stringify(equipment)); }, [equipment]);
  useEffect(() => { localStorage.setItem("gympro_workouts", JSON.stringify(workouts)); }, [workouts]);
  useEffect(() => { localStorage.setItem("gympro_bodystats", JSON.stringify(bodyStats)); }, [bodyStats]);
  useEffect(() => { localStorage.setItem("gympro_water", JSON.stringify(waterGlasses)); }, [waterGlasses]);
  useEffect(() => { localStorage.setItem("gympro_meals", mealNotes); }, [mealNotes]);
  useEffect(() => { localStorage.setItem("gympro_announcements", JSON.stringify(announcements)); }, [announcements]);
  useEffect(() => { localStorage.setItem("gympro_closures", JSON.stringify(closures)); }, [closures]);
  useEffect(() => { localStorage.setItem("gympro_notifications", JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem("gympro_pricing", JSON.stringify(pricingConfig)); }, [pricingConfig]);
  useEffect(() => { localStorage.setItem("gympro_trainer_notes", JSON.stringify(trainerNotes)); }, [trainerNotes]);
  useEffect(() => { localStorage.setItem("gympro_eq_favs", JSON.stringify(favoriteEquipment)); }, [favoriteEquipment]);

  /* -------------------------------------------------------------
     MEMBER OPERATIONS
  ------------------------------------------------------------- */
  const addMember = async (memberData) => {
    const newId = `user-mbr-${Date.now().toString().slice(-4)}`;
    const newMember = {
      id: newId,
      uid: newId,
      ...memberData,
      role: memberData.role || "user",
      isActive: true,
      joinedDate: memberData.membershipStart || new Date().toISOString().split("T")[0],
      qrToken: `MBR-${Date.now().toString().slice(-6)}`,
    };
    setMembers((prev) => [newMember, ...prev]);

    // Create initial payment record
    const fee = memberData.customAmount || pricingConfig[memberData.membershipType] || 1500;
    const newPayment = {
      id: `pay-${Date.now().toString().slice(-4)}`,
      userId: newId,
      userName: newMember.name,
      amount: Number(fee),
      dueDate: memberData.membershipStart || new Date().toISOString().split("T")[0],
      paidDate: new Date().toISOString().split("T")[0],
      mode: "cash",
      status: "paid",
      referenceId: "JOIN-FEE-INITIAL",
      notes: "First membership cycle fee paid upon registration.",
    };
    setPayments((prev) => [newPayment, ...prev]);

    // Sync to Firestore
    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, "users", newId), newMember);
      } catch (err) {
        console.warn("Could not save new member to Firestore:", err?.message);
      }
    }
    return newMember;
  };

  const updateMember = async (id, updates) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    if (isFirebaseConfigured && db) {
      try {
        await updateDoc(doc(db, "users", id), updates);
      } catch (err) {
        console.warn("Could not update member in Firestore:", err?.message);
      }
    }
  };

  const deleteMember = async (id) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (isFirebaseConfigured && db) {
      try {
        await deleteDoc(doc(db, "users", id));
      } catch (err) {
        console.warn("Could not delete member in Firestore:", err?.message);
      }
    }
  };

  const toggleMemberActive = async (id) => {
    let nextActiveState = true;
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          nextActiveState = !m.isActive;
          return { ...m, isActive: nextActiveState };
        }
        return m;
      })
    );
    if (isFirebaseConfigured && db) {
      try {
        await updateDoc(doc(db, "users", id), { isActive: nextActiveState });
      } catch (err) {
        console.warn("Could not update member active status in Firestore:", err?.message);
      }
    }
  };

  const changeMemberRole = async (id, newRole) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role: newRole } : m))
    );
    if (isFirebaseConfigured && db) {
      try {
        await updateDoc(doc(db, "users", id), { role: newRole });
      } catch (err) {
        console.warn("Could not update role in Firestore:", err?.message);
      }
    }
  };

  /* -------------------------------------------------------------
     MANAGER APPROVAL OPERATIONS
  ------------------------------------------------------------- */
  const approveMemberRequest = async (userId, options = {}) => {
    const assignedRole = options.role || "user";
    const plan = options.membershipType || "monthly";
    const startDate = options.membershipStart || new Date().toISOString().split("T")[0];
    const durationDays = plan === "yearly" ? 365 : plan === "quarterly" ? 90 : 30;
    const endDate = new Date(Date.now() + durationDays * 86400000).toISOString().split("T")[0];
    const fee = options.customAmount || pricingConfig[plan] || 1500;

    const updates = {
      isApproved: true,
      isActive: true,
      status: "approved",
      role: assignedRole,
      membershipType: plan,
      membershipStart: startDate,
      membershipEnd: endDate,
      assignedTrainer: options.assignedTrainer || "Marcus Vance",
      customAmount: options.customAmount ? Number(options.customAmount) : null,
      approvedAt: new Date().toISOString(),
      qrToken: `MBR-${userId.slice(0, 8).toUpperCase()}`,
    };

    setMembers((prev) =>
      prev.map((m) => (m.id === userId || m.uid === userId ? { ...m, ...updates } : m))
    );

    // Initial Payment Record
    const memberObj = members.find((m) => m.id === userId || m.uid === userId);
    const newPayment = {
      id: `pay-${Date.now().toString().slice(-4)}`,
      userId: userId,
      userName: options.name || memberObj?.name || "Member",
      amount: Number(fee),
      dueDate: startDate,
      paidDate: startDate,
      mode: "cash",
      status: "paid",
      referenceId: "MEMBERSHIP-APPROVED",
      notes: "First cycle fee generated upon manager approval.",
    };
    setPayments((prev) => [newPayment, ...prev]);

    if (isFirebaseConfigured && db) {
      try {
        await updateDoc(doc(db, "users", userId), updates);
        await updateDoc(doc(db, "registrationRequests", userId), {
          status: "approved",
          approvedAt: new Date().toISOString(),
        }).catch(() => {});
        // Send approval notification to user
        await addDoc(collection(db, "notifications"), {
          userId: userId,
          type: "approval_confirmed",
          title: "Membership Approved! 🎉",
          message: `Your gym account has been verified and approved by the manager. Your digital pass and workout tracking are now active!`,
          read: false,
          createdAt: serverTimestamp(),
        }).catch(() => {});
      } catch (err) {
        console.warn("Could not sync approval to Firestore:", err?.message);
      }
    }
  };

  const rejectMemberRequest = async (userId, reason = "Did not meet requirements") => {
    const updates = {
      isApproved: false,
      isActive: false,
      status: "rejected",
      rejectReason: reason,
      rejectedAt: new Date().toISOString(),
    };

    setMembers((prev) =>
      prev.map((m) => (m.id === userId || m.uid === userId ? { ...m, ...updates } : m))
    );

    if (isFirebaseConfigured && db) {
      try {
        await updateDoc(doc(db, "users", userId), updates);
        await updateDoc(doc(db, "registrationRequests", userId), {
          status: "rejected",
          rejectReason: reason,
          rejectedAt: new Date().toISOString(),
        }).catch(() => {});
      } catch (err) {
        console.warn("Could not sync rejection to Firestore:", err?.message);
      }
    }
  };

  const pendingRequests = members.filter(
    (m) => m.role === "user" && (m.status === "pending_approval" || m.isApproved === false)
  );

  /* -------------------------------------------------------------
     ATTENDANCE OPERATIONS
  ------------------------------------------------------------- */
  const markAttendance = (userId, scannedBy = "Staff", staffId = "staff-001") => {
    const member = members.find((m) => m.id === userId || m.uid === userId);
    if (!member) {
      throw new Error("Gym member does not exist in registry.");
    }
    if (!member.isActive) {
      throw new Error(`Member ${member.name} account is inactive / suspended.`);
    }

    const today = new Date().toISOString().split("T")[0];
    const already = attendance.some((a) => (a.userId === userId || a.userId === member.id) && a.date === today);
    if (already) {
      throw new Error(`${member.name} has already checked in today!`);
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", { hour12: true, hour: "2-digit", minute: "2-digit" });

    const newRecord = {
      id: `att-${Date.now()}`,
      userId: member.id,
      userName: member.name,
      userPhoto: member.photo,
      date: today,
      checkInTime: timeStr,
      scannedBy: staffId,
      scannedByName: scannedBy,
      status: "present",
    };

    setAttendance((prev) => [newRecord, ...prev]);

    // Add In-App notification for user
    const notif = {
      id: `notif-${Date.now()}`,
      userId: member.id,
      type: "attendance_confirmed",
      title: "Check-in Confirmed! 💪",
      message: `You checked into GymPro at ${timeStr}. Have a great workout!`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return { member, time: timeStr, record: newRecord };
  };

  /**
   * Member Self Check-in by scanning Employee's Daily Gym QR Code
   */
  const markMyAttendance = async (memberUser, qrData = {}) => {
    if (!memberUser || (!memberUser.id && !memberUser.uid)) {
      throw new Error("Must be logged in to record attendance.");
    }
    const uid = memberUser.id || memberUser.uid;
    const today = new Date().toISOString().split("T")[0];

    // Check if user already recorded attendance today
    const already = attendance.some((a) => (a.userId === uid) && a.date === today);
    if (already) {
      throw new Error(`You have already checked in for today (${today})!`);
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", { hour12: true, hour: "2-digit", minute: "2-digit" });

    const newRecord = {
      id: `att-${Date.now()}`,
      userId: uid,
      userName: memberUser.name || "Member",
      userPhoto: memberUser.photo || "",
      date: today,
      checkInTime: timeStr,
      scannedBy: "Self (Scanned Employee Daily QR)",
      scannedByName: "Member Self Check-In",
      status: "present",
    };

    setAttendance((prev) => [newRecord, ...prev]);

    // In-app notification
    const notif = {
      id: `notif-${Date.now()}`,
      userId: uid,
      type: "attendance_confirmed",
      title: "Check-in Confirmed! 💪",
      message: `You successfully checked in today at ${timeStr}. Enjoy your workout!`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    // Sync to Firestore
    if (isFirebaseConfigured && db) {
      try {
        await addDoc(collection(db, "attendance"), {
          userId: uid,
          userName: newRecord.userName,
          userPhoto: newRecord.userPhoto,
          date: today,
          checkInTime: timeStr,
          scannedBy: "member_scanned_employee_qr",
          status: "present",
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn("Could not sync attendance check-in to Firestore:", err?.message);
      }
    }

    return {
      success: true,
      time: timeStr,
      date: today,
    };
  };

  const markManualAttendance = (userId, date, time) => {
    const member = members.find((m) => m.id === userId);
    if (!member) throw new Error("Member not found.");

    const newRecord = {
      id: `att-${Date.now()}`,
      userId: member.id,
      userName: member.name,
      userPhoto: member.photo,
      date: date || new Date().toISOString().split("T")[0],
      checkInTime: time || "09:00 AM",
      scannedBy: "manager",
      scannedByName: "Manager Manual",
      status: "present",
    };
    setAttendance((prev) => [newRecord, ...prev]);
    return newRecord;
  };

  /* -------------------------------------------------------------
     PAYMENT OPERATIONS
  ------------------------------------------------------------- */
  const markPaymentPaid = (paymentId, mode, referenceId = "", receiptUrl = "") => {
    const today = new Date().toISOString().split("T")[0];
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: "paid",
              paidDate: today,
              mode: mode || "cash",
              referenceId: referenceId || p.referenceId,
              receiptUrl: receiptUrl || p.receiptUrl,
            }
          : p
      )
    );
  };

  const addCustomPayment = (paymentData) => {
    const newPayment = {
      id: `pay-${Date.now().toString().slice(-5)}`,
      ...paymentData,
      status: paymentData.status || "pending",
    };
    setPayments((prev) => [newPayment, ...prev]);
    return newPayment;
  };

  const generateMonthlyDues = () => {
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const dueDate = nextMonth.toISOString().split("T")[0];

    const activeMembers = members.filter((m) => m.isActive && m.role === "user");
    let count = 0;

    const newDues = [];
    activeMembers.forEach((member) => {
      // Check if already has a pending or paid payment for that cycle
      const amount = member.customAmount || pricingConfig[member.membershipType] || 1500;
      newDues.push({
        id: `pay-${Date.now().toString().slice(-4)}-${count++}`,
        userId: member.id,
        userName: member.name,
        amount: Number(amount),
        dueDate: dueDate,
        paidDate: null,
        mode: null,
        status: "pending",
        referenceId: null,
        notes: `Monthly renewal dues for period ending ${dueDate}`,
      });
    });

    setPayments((prev) => [...newDues, ...prev]);
    return newDues.length;
  };

  const sendPaymentReminder = (paymentId) => {
    const payment = payments.find((p) => p.id === paymentId);
    if (!payment) return;

    const notif = {
      id: `notif-${Date.now()}`,
      userId: payment.userId,
      type: "payment_due_soon",
      title: "GymPro Membership Payment Reminder 🔔",
      message: `Friendly reminder: Your gym fee of ₹${payment.amount} is due on ${payment.dueDate}. Please clear dues to ensure uninterrupted access.`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  /* -------------------------------------------------------------
     EQUIPMENT OPERATIONS
  ------------------------------------------------------------- */
  const addEquipment = (data) => {
    const newEq = {
      id: `eq-${Date.now().toString().slice(-4)}`,
      ...data,
      availability: data.availability || "Available",
      createdAt: new Date().toISOString().split("T")[0],
    };
    setEquipment((prev) => [newEq, ...prev]);

    // Broadcast new equipment notification to members
    const notif = {
      id: `notif-${Date.now()}`,
      userId: "all",
      type: "equipment_added",
      title: "New Equipment Available! 🏋️",
      message: `Check out our new equipment: ${data.name} in the ${data.category} section!`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);
    return newEq;
  };

  const updateEquipment = (id, updates) => {
    setEquipment((prev) => prev.map((eq) => (eq.id === id ? { ...eq, ...updates } : eq)));
  };

  const deleteEquipment = (id) => {
    setEquipment((prev) => prev.filter((eq) => eq.id !== id));
  };

  const toggleFavoriteEquipment = (id) => {
    setFavoriteEquipment((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  /* -------------------------------------------------------------
     WORKOUT LOGGING & CALORIE BURNED CALCULATOR
  ------------------------------------------------------------- */
  const logWorkout = async (workoutData) => {
    const today = new Date().toISOString().split("T")[0];
    const durationMinutes = Math.max(1, Number(workoutData.durationMinutes) || 1);
    const totalSets = (workoutData.exercises || []).reduce(
      (acc, ex) => acc + (Number(ex.sets) || 0),
      0
    );

    const caloriesBurned =
      workoutData.caloriesBurned ||
      calculateWorkoutCalories({
        exercises: workoutData.exercises || [],
        durationMinutes,
        userWeightKg: workoutData.userWeightKg || 75,
      });

    const logId = workoutData.id || `wlog-${Date.now()}`;
    const newLog = {
      id: logId,
      ...workoutData,
      date: workoutData.date || today,
      startTime: workoutData.startTime || new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      endTime: workoutData.endTime || new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      durationMinutes,
      totalSets,
      caloriesBurned,
      completed: true,
      savedToFirebase: true,
      createdAt: new Date().toISOString(),
    };
    setWorkouts((prev) => [newLog, ...prev]);

    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, "workouts", logId), newLog);
        if (workoutData.userId) {
          await setDoc(doc(db, "workouts", workoutData.userId, "logs", logId), newLog).catch(() => {});
        }
      } catch (err) {
        console.warn("Firestore web logWorkout save notice:", err);
      }
    }

    return newLog;
  };

  const updateWorkout = (logId, updates) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id === logId) {
          return { ...w, ...updates, updatedAt: new Date().toISOString() };
        }
        return w;
      })
    );
  };

  /* -------------------------------------------------------------
     GYM EXERCISE CATALOG (Configured by Manager)
  ------------------------------------------------------------- */
  const addGymExercise = async (exerciseData) => {
    const newId = `ex-${Date.now()}`;
    const newEx = {
      id: newId,
      ...exerciseData,
      metValue: Number(exerciseData.metValue) || 6.0,
      caloriesPerSet: Number(exerciseData.caloriesPerSet) || 8.0,
      createdAt: new Date().toISOString(),
    };
    setExercises((prev) => [newEx, ...prev]);
    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, "exercises", newId), newEx);
      } catch (e) {
        console.warn("Could not save exercise to Firestore:", e);
      }
    }
  };

  const updateGymExercise = async (id, updates) => {
    setExercises((prev) => prev.map((ex) => (ex.id === id ? { ...ex, ...updates } : ex)));
    if (isFirebaseConfigured && db) {
      try {
        await updateDoc(doc(db, "exercises", id), updates);
      } catch (e) {
        console.warn("Could not update exercise in Firestore:", e);
      }
    }
  };

  const deleteGymExercise = async (id) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
    if (isFirebaseConfigured && db) {
      try {
        await deleteDoc(doc(db, "exercises", id));
      } catch (e) {
        console.warn("Could not delete exercise in Firestore:", e);
      }
    }
  };

  /* -------------------------------------------------------------
     BODY STATS & DIET/WATER
  ------------------------------------------------------------- */
  const logBodyStat = (stat) => {
    const today = new Date().toISOString().split("T")[0];
    const heightM = (stat.height || 175) / 100;
    const bmi = Number(((stat.weight || 75) / (heightM * heightM)).toFixed(1));
    const newEntry = {
      date: stat.date || today,
      weight: Number(stat.weight),
      height: Number(stat.height),
      bmi: bmi,
      bodyFat: Number(stat.bodyFat || 15),
    };
    setBodyStats((prev) => [...prev, newEntry]);
  };

  const incrementWater = () => setWaterGlasses((prev) => Math.min(prev + 1, 20));
  const decrementWater = () => setWaterGlasses((prev) => Math.max(prev - 1, 0));

  /* -------------------------------------------------------------
     ANNOUNCEMENTS & CLOSURES
  ------------------------------------------------------------- */
  const addAnnouncement = (data) => {
    const newAnn = {
      id: `ann-${Date.now()}`,
      ...data,
      date: new Date().toISOString().split("T")[0],
    };
    setAnnouncements((prev) => [newAnn, ...prev]);

    // Send notification
    const notif = {
      id: `notif-${Date.now()}`,
      userId: "all",
      type: "announcement",
      title: data.title,
      message: data.content,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const deleteAnnouncement = (id) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const addClosure = (data) => {
    setClosures((prev) => [...prev, data]);
  };

  const deleteClosure = (date) => {
    setClosures((prev) => prev.filter((c) => c.date !== date));
  };

  /* -------------------------------------------------------------
     NOTIFICATIONS
  ------------------------------------------------------------- */
  const markNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = (userId) => {
    setNotifications((prev) =>
      prev.filter((n) => n.userId !== userId && n.userId !== "all")
    );
  };

  /* -------------------------------------------------------------
     TRAINER NOTES
  ------------------------------------------------------------- */
  const saveTrainerNote = (memberId, noteText) => {
    setTrainerNotes((prev) => ({
      ...prev,
      [memberId]: noteText,
    }));
  };

  return (
    <GymDataContext.Provider
      value={{
        members,
        pendingRequests,
        approveMemberRequest,
        rejectMemberRequest,
        addMember,
        updateMember,
        deleteMember,
        toggleMemberActive,
        changeMemberRole,
        attendance,
        markAttendance,
        markMyAttendance,
        markManualAttendance,
        payments,
        markPaymentPaid,
        addCustomPayment,
        generateMonthlyDues,
        sendPaymentReminder,
        equipment,
        addEquipment,
        updateEquipment,
        deleteEquipment,
        favoriteEquipment,
        toggleFavoriteEquipment,
        workouts,
        logWorkout,
        updateWorkout,
        exercises,
        addGymExercise,
        updateGymExercise,
        deleteGymExercise,
        calculateWorkoutCalories,
        bodyStats,
        logBodyStat,
        waterGlasses,
        incrementWater,
        decrementWater,
        mealNotes,
        setMealNotes,
        announcements,
        addAnnouncement,
        deleteAnnouncement,
        closures,
        addClosure,
        deleteClosure,
        notifications,
        markNotificationRead,
        clearAllNotifications,
        pricingConfig,
        setPricingConfig,
        trainerNotes,
        saveTrainerNote,
        qrValidityHours,
        setQrValidityHours,
        activeQrTimestamp,
        regenerateActiveQr,
      }}
    >
      {children}
    </GymDataContext.Provider>
  );
}

export function useGymData() {
  return useContext(GymDataContext);
}
