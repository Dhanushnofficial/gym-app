/**
 * GymPro QR Generator and Validator Helper
 * Supports:
 * 1. Employee generating rotating Gym Attendance QR Code with selectable duration:
 *    1 hour, 3 hours, 5 hours, 12 hours, or 24 hours.
 * 2. Members scanning the active Gym QR to record attendance within valid duration.
 */

/**
 * Generates the official Attendance QR payload for the Employee front-desk terminal
 * @param {object} staffUser - Employee generating the QR
 * @param {number} durationHours - 1, 3, 5, 12, or 24 hours (default: 24)
 * @param {number} timestamp - Epoch ms when generated
 */
export function generateGymDailyAttendanceQR(staffUser, durationHours = 24, timestamp = Date.now()) {
  const numHours = Number(durationHours) || 24;
  const expiresAt = timestamp + numHours * 3600 * 1000;
  const today = new Date(timestamp).toISOString().split("T")[0];

  return JSON.stringify({
    gymId: "gym-l-24",
    type: "gym_attendance_qr",
    gym: "GYMPRO",
    date: today,
    durationHours: numHours,
    generatedAt: timestamp,
    expiresAt: expiresAt,
    code: `GYMPASS-${today}-${numHours}H-${timestamp.toString().slice(-6)}`,
    issuedBy: staffUser?.name || "Front Desk Staff",
    terminal: "front-desk",
  });
}

/**
 * Validates a scanned Gym Attendance QR code against duration and expiration
 */
export function parseAndValidateGymAttendanceQR(rawString) {
  try {
    if (!rawString) throw new Error("Empty QR data.");
    const now = Date.now();
    const today = new Date().toISOString().split("T")[0];

    let parsed;
    if (typeof rawString === "object") {
      parsed = rawString;
    } else if (rawString.startsWith("{")) {
      parsed = JSON.parse(rawString);
    } else {
      parsed = { token: rawString.trim(), code: rawString.trim(), date: today };
    }

    // Check expiration if expiresAt is set
    if (parsed.expiresAt) {
      if (now > parsed.expiresAt) {
        const expiredTime = new Date(parsed.expiresAt).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });
        throw new Error(
          `This QR code expired at ${expiredTime} (${parsed.durationHours || 1}h duration). Please ask front desk staff for an active QR code.`
        );
      }
    } else if (parsed.date && parsed.date !== today) {
      throw new Error(`This QR code was for ${parsed.date}. Please scan today's active code at the desk.`);
    }

    return {
      valid: true,
      data: parsed,
    };
  } catch (err) {
    return {
      valid: false,
      error: err.message || "Invalid or unrecognized gym QR code.",
    };
  }
}

/**
 * Legacy Member QR generator (maintained for fallback)
 */
export function generateDailyQRPayload(user) {
  if (!user || (!user.id && !user.uid)) return "";
  const today = new Date().toISOString().split("T")[0];
  const id = user.id || user.uid;
  const token = user.qrToken || `TOKEN-${today}-${id.slice(-4)}`;

  return JSON.stringify({
    userId: id,
    token: token,
    date: today,
    name: user.name,
    type: "gympro_access_pass",
  });
}

export function parseAndValidateQRPayload(rawString) {
  try {
    if (!rawString) throw new Error("Empty QR data");

    let parsed;
    if (typeof rawString === "object") {
      parsed = rawString;
    } else if (rawString.startsWith("{")) {
      parsed = JSON.parse(rawString);
    } else if (rawString.includes(":")) {
      const parts = rawString.split(":");
      parsed = { userId: parts[0], token: parts[1], date: parts[2] };
    } else {
      parsed = { userId: rawString.trim(), date: new Date().toISOString().split("T")[0] };
    }

    if (!parsed.userId) {
      throw new Error("Invalid QR pass: Missing User ID.");
    }

    return {
      valid: true,
      data: parsed,
    };
  } catch (err) {
    return {
      valid: false,
      error: err.message || "Failed to parse QR pass.",
    };
  }
}
