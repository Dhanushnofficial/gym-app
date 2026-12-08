/**
 * Date and time helper utilities
 */

export function formatDate(dateInput) {
  if (!dateInput) return "N/A";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatTime(timeInput) {
  if (!timeInput) return "";
  return timeInput;
}

export function getTodayDateString() {
  return new Date().toISOString().split("T")[0];
}

export function getDaysRemaining(targetDateStr) {
  if (!targetDateStr) return 0;
  const target = new Date(targetDateStr);
  const now = new Date();
  const diffTime = target.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function calculateStreak(attendanceLogs, userId) {
  if (!attendanceLogs || !attendanceLogs.length) return 0;
  const userLogs = attendanceLogs
    .filter((l) => l.userId === userId)
    .map((l) => l.date)
    .sort()
    .reverse();

  if (!userLogs.length) return 0;

  let streak = 0;
  let checkDate = new Date();

  // If didn't attend today, check if attended yesterday
  const todayStr = checkDate.toISOString().split("T")[0];
  const yesterdayDate = new Date(checkDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

  let currentChecking = userLogs.includes(todayStr)
    ? checkDate
    : userLogs.includes(yesterdayStr)
    ? yesterdayDate
    : null;

  if (!currentChecking) return 0;

  while (true) {
    const dateStr = currentChecking.toISOString().split("T")[0];
    if (userLogs.includes(dateStr)) {
      streak++;
      currentChecking.setDate(currentChecking.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
