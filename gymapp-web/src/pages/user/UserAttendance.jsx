import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useGymData } from "../../context/GymDataContext";
import { 
  CalendarCheck, 
  Flame, 
  CheckCircle2, 
  Clock, 
  Calendar as CalendarIcon, 
  Award,
  Camera,
  ScanLine
} from "lucide-react";
import { calculateStreak } from "../../utils/dateHelpers";
import MemberScanModal from "../../components/shared/MemberScanModal";

export default function UserAttendance() {
  const { currentUser } = useAuth();
  const { attendance } = useGymData();

  const [scanModalOpen, setScanModalOpen] = useState(false);
  const todayStr = new Date().toISOString().split("T")[0];

  const userLogs = attendance
    .filter((a) => a.userId === currentUser?.id || a.userId === currentUser?.uid)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const streak = calculateStreak(attendance, currentUser?.id || currentUser?.uid);
  const attendedToday = attendance.some(
    (a) => (a.userId === currentUser?.id || a.userId === currentUser?.uid) && a.date === todayStr
  );

  // Calculate monthly attendance percentage (out of 26 gym operating days)
  const currentMonth = new Date().toISOString().slice(0, 7);
  const thisMonthCount = userLogs.filter((a) => a.date.startsWith(currentMonth)).length;
  const attendanceRate = Math.min(100, Math.round((thisMonthCount / 26) * 100));

  // Calendar Heatmap: Past 28 days grid
  const daysGrid = Array.from({ length: 28 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    const dateStr = d.toISOString().split("T")[0];
    const log = userLogs.find((l) => l.date === dateStr);
    return {
      date: dateStr,
      dayNumber: d.getDate(),
      dayName: d.toLocaleDateString("en-US", { weekday: "narrow" }),
      attended: Boolean(log),
      checkInTime: log?.checkInTime,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white">Attendance History & Consistency Heatmap</h1>
          <p className="text-xs text-slate-400">
            Track your daily gym visits, current check-in streak, and monthly frequency goal.
          </p>
        </div>

        {attendedToday ? (
          <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Checked In Today ({todayStr})
          </div>
        ) : (
          <button
            onClick={() => setScanModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 text-xs font-black shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
          >
            <ScanLine className="h-4 w-4" />
            Scan Front Desk QR Code
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Streak */}
        <div className="gym-card rounded-2xl p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Active Streak</span>
            <Flame className="h-6 w-6 text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-black text-white">{streak} Consecutive Days</div>
          <span className="text-[11px] text-amber-400 font-semibold">Keep coming back daily!</span>
        </div>

        {/* Monthly Attendance */}
        <div className="gym-card rounded-2xl p-5 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">This Month's Frequency</span>
            <CalendarCheck className="h-6 w-6 text-blue-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white">{thisMonthCount} Sessions</div>
          <span className="text-[11px] text-slate-400">Target: 20+ sessions</span>
        </div>

        {/* Monthly Percentage */}
        <div className="gym-card rounded-2xl p-5 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Monthly Attendance Rate</span>
            <Award className="h-6 w-6 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-emerald-400">{attendanceRate}%</div>
          <span className="text-[11px] text-emerald-400 font-semibold">Top 10% tier consistency</span>
        </div>
      </div>

      {/* 28-Day Heatmap Grid */}
      <div className="gym-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-blue-400" /> 4-Week Activity Calendar Heatmap
            </h3>
            <p className="text-[11px] text-slate-400">Green indicates verified scan attendance.</p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="h-3 w-3 rounded-md bg-emerald-500" /> Attended
            <span className="h-3 w-3 rounded-md bg-[#222]" /> Rest Day
          </div>
        </div>

        {/* Grid: 4 weeks x 7 days */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {daysGrid.map((day, idx) => (
            <div
              key={idx}
              className={`flex flex-col items-center justify-center rounded-xl p-3 text-center transition-all ${
                day.attended
                  ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-500/10"
                  : "bg-[#181818] border border-white/5 text-slate-500"
              }`}
            >
              <span className="text-[10px] uppercase font-bold text-slate-400">{day.dayName}</span>
              <span className="text-sm font-black my-1">{day.dayNumber}</span>
              <span className="text-[9px]">
                {day.attended ? (
                  <span className="font-bold text-emerald-400">✓ {day.checkInTime}</span>
                ) : (
                  "Rest"
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* History Log Table */}
      <div className="gym-card rounded-2xl overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Full Check-in History Timeline</h3>
          <span className="text-xs text-slate-400">{userLogs.length} Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#161616] text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-4 py-3.5">Check-in Time</th>
                <th className="px-4 py-3.5">Verified By Staff</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {userLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3.5 font-bold text-white">{log.date}</td>
                  <td className="px-4 py-3.5 font-semibold text-blue-400">{log.checkInTime}</td>
                  <td className="px-4 py-3.5 text-slate-400">{log.scannedByName || "Front Desk"}</td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Present
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member QR Scan Modal */}
      <MemberScanModal
        isOpen={scanModalOpen}
        onClose={() => setScanModalOpen(false)}
      />
    </div>
  );
}
