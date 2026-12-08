import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  CalendarCheck, 
  Search, 
  Download, 
  UserPlus, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  Calendar 
} from "lucide-react";
import { exportToCSV } from "../../services/pdfGenerator";

export default function AttendanceManagement() {
  const { attendance, members, markManualAttendance } = useGymData();

  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split("T")[0]);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualUser, setManualUser] = useState("");
  const [manualTime, setManualTime] = useState("09:00 AM");

  const todayStr = new Date().toISOString().split("T")[0];
  const todayAttendance = attendance.filter((a) => a.date === todayStr);

  const filteredAttendance = attendance.filter((record) => {
    const matchesSearch =
      record.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.scannedByName && record.scannedByName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDate = !dateFilter || record.date === dateFilter;
    return matchesSearch && matchesDate;
  });

  // Analytics: Most active members
  const memberCounts = attendance.reduce((acc, curr) => {
    acc[curr.userId] = (acc[curr.userId] || 0) + 1;
    return acc;
  }, {});

  const mostActiveList = Object.keys(memberCounts)
    .map((uid) => {
      const member = members.find((m) => m.id === uid);
      return {
        member: member || { name: "Member " + uid.slice(-4), photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80" },
        count: memberCounts[uid],
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualUser) return;
    markManualAttendance(manualUser, dateFilter || todayStr, manualTime);
    setShowManualModal(false);
    alert("Manual attendance logged successfully.");
  };

  const handleExportCSV = () => {
    const data = filteredAttendance.map((a) => ({
      Record_ID: a.id,
      Member_Name: a.userName,
      Date: a.date,
      Check_In_Time: a.checkInTime,
      Verified_By: a.scannedByName || "Staff",
      Status: a.status,
    }));
    exportToCSV(data, `GymPro_Attendance_${dateFilter || "all"}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white">Attendance Verification & Logs</h1>
          <p className="text-xs text-slate-400">
            Real-time daily check-in stream, manual overrides, activity leaderboards, and dropout monitoring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowManualModal(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500"
          >
            <UserPlus className="h-4 w-4" /> Manual Check-in
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-white/5"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Active Members */}
        <div className="gym-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" /> Most Consistent Members
            </h3>
            <span className="text-[10px] text-slate-500">Last 30 Days</span>
          </div>

          <div className="space-y-3">
            {mostActiveList.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-500 w-3">{idx + 1}.</span>
                  <img src={item.member.photo} alt={item.member.name} className="h-8 w-8 rounded-full object-cover border border-white/10" />
                  <span className="font-semibold text-white">{item.member.name}</span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                  {item.count} Days
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter controls */}
        <div className="lg:col-span-2 gym-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Filter Logs by Date & Member</h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Select any past date to audit historical check-in timestamps.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search member..."
                className="w-full bg-transparent text-white outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full bg-transparent text-white outline-none"
              />
              {dateFilter && (
                <button onClick={() => setDateFilter("")} className="text-[10px] text-blue-400">
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Records Table */}
      <div className="gym-card rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#161616] text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Member</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Check-in Time</th>
                <th className="px-4 py-3.5">Verified By</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No attendance records found for this date.
                  </td>
                </tr>
              ) : (
                filteredAttendance.map((record) => (
                  <tr key={record.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={record.userPhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80"}
                          alt={record.userName}
                          className="h-8 w-8 rounded-full object-cover border border-white/10"
                        />
                        <span className="font-bold text-white text-sm">{record.userName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{record.date}</td>
                    <td className="px-4 py-3.5 font-bold text-blue-400">{record.checkInTime}</td>
                    <td className="px-4 py-3.5 text-slate-400">{record.scannedByName || "Staff"}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 uppercase">
                        <CheckCircle2 className="h-3 w-3" /> Present
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Check-in Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">Manual Attendance Override</h3>
            <p className="mt-1 text-xs text-slate-400">
              Manually mark attendance if member forgot phone or QR pass.
            </p>

            <form onSubmit={handleManualSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Select Member</label>
                <select
                  required
                  value={manualUser}
                  onChange={(e) => setManualUser(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
                >
                  <option value="">Choose member...</option>
                  {members.filter((m) => m.role === "user").map((m) => (
                    <option key={m.id} value={m.id}>{m.name} ({m.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Check-in Time</label>
                <input
                  type="text"
                  value={manualTime}
                  onChange={(e) => setManualTime(e.target.value)}
                  placeholder="e.g. 08:30 AM"
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
                >
                  Record Check-in
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
