import React from "react";
import { useGymData } from "../../context/GymDataContext";
import { useAuth } from "../../context/AuthContext";
import { 
  Users, 
  DollarSign, 
  Dumbbell, 
  CalendarCheck, 
  AlertTriangle, 
  TrendingUp, 
  UserPlus, 
  CreditCard,
  Megaphone,
  CheckCircle2,
  Clock,
  Shield,
  QrCode
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";

export default function ManagerDashboard({ onNavigate, onOpenAddMember, onOpenAddEquipment }) {
  const { 
    members, 
    payments, 
    attendance, 
    equipment, 
    pendingRequests = [],
    qrValidityHours,
    setQrValidityHours,
  } = useGymData();
  const { currentUser, toggleManagerGuestPreview } = useAuth();

  const todayStr = new Date().toISOString().split("T")[0];

  // Metrics
  const totalMembers = members.filter((m) => m.role === "user").length;
  const activeMembers = members.filter((m) => m.role === "user" && m.isActive).length;
  const todayAttendanceCount = attendance.filter((a) => a.date === todayStr).length;

  const totalCollected = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const pendingDues = payments
    .filter((p) => p.status === "pending" || p.status === "overdue")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const overduePayments = payments.filter((p) => p.status === "overdue");
  const equipmentMaintenance = equipment.filter((e) => e.availability !== "Available");

  // Inactive members (> 7 days without checkin)
  const recentUserIdsWithAttendance = new Set(
    attendance
      .filter((a) => {
        const diff = (new Date() - new Date(a.date)) / (1000 * 60 * 60 * 24);
        return diff <= 7;
      })
      .map((a) => a.userId)
  );

  const inactiveMembers = members.filter(
    (m) => m.role === "user" && m.isActive && !recentUserIdsWithAttendance.has(m.id)
  );

  // Chart data: Attendance for the past 7 days
  const last7DaysData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split("T")[0];
    const count = attendance.filter((a) => a.date === dateStr).length;
    return {
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      checkIns: count,
    };
  });

  // Equipment category pie data
  const categoryCounts = equipment.reduce((acc, eq) => {
    acc[eq.category] = (acc[eq.category] || 0) + 1;
    return acc;
  }, {});

  const equipmentChartData = Object.keys(categoryCounts).map((cat) => ({
    name: cat,
    value: categoryCounts[cat],
  }));

  const COLORS = ["#3B82F6", "#22C55E", "#F59E0B", "#A855F7"];

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-blue-950/40 via-[#121212] to-[#121212] p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-blue-500 animate-ping" />
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              Manager Command Center
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-white">
            Welcome back, {currentUser?.name?.split(" ")[0] || "Manager"}!
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time status of members, revenue collection, attendance, and equipment health.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={toggleManagerGuestPreview}
            className="flex items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-950/30 px-3.5 py-2 text-xs font-bold text-purple-300 hover:bg-purple-900/40 hover:text-white transition-all shadow-lg shadow-purple-950/40 cursor-pointer"
          >
            <span>👁️ Visit as Member (Guest Mode)</span>
          </button>
          <button
            onClick={onOpenAddMember}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
          >
            <UserPlus className="h-4 w-4" /> Add Member
          </button>
          <button
            onClick={() => onNavigate("payments")}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-white/20 transition-colors"
          >
            <CreditCard className="h-4 w-4 text-emerald-400" /> Manage Fees
          </button>
        </div>
      </div>

      {/* Staff Attendance QR Duration Policy (Controlled by Manager Only) */}
      <div className="gym-card rounded-2xl p-5 border border-blue-500/30 bg-gradient-to-r from-blue-950/20 via-[#141416] to-[#121214] shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5" />
                Staff Terminal Attendance Policy
              </span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {qrValidityHours || 24}h Window Active
              </span>
            </div>
            <h3 className="text-base font-bold text-white mt-1 flex items-center gap-2">
              <QrCode className="h-4 w-4 text-blue-400" />
              Attendance QR Code Validity Duration
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
              Select how long daily attendance QR codes remain valid when generated on Staff terminals. Members scan this to check in.
            </p>
          </div>

          {/* Manager Duration Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[1, 3, 5, 12, 24].map((hours) => {
              const active = (qrValidityHours || 24) === hours;
              return (
                <button
                  key={hours}
                  onClick={() => setQrValidityHours(hours)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-2 ring-blue-400"
                      : "bg-[#1C1C1E] text-slate-300 hover:text-white hover:bg-white/5 border border-white/10"
                  }`}
                >
                  {hours === 1 ? "1 Hour" : `${hours} Hours`}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-white/5 text-[11px] text-slate-400 flex items-center gap-2">
          <span className="text-blue-400 font-semibold">Policy Note:</span>
          Staff employee screens display the front-desk QR based on this manager setting without duration controls.
        </div>
      </div>

      {/* Pending Member Approvals Action Banner */}
      {pendingRequests.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-[#181818] to-[#121212] p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-lg shadow-amber-500/10">
              <Clock className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-base">
                  {pendingRequests.length} Member Verification Request{pendingRequests.length > 1 ? "s" : ""}
                </span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30">
                  New Signups
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                New accounts require managerial verification before facility access and QR passes are enabled.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate("members")}
            className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-black hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20 flex-shrink-0"
          >
            <span>Review & Approve Requests</span>
            <CheckCircle2 className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Members */}
        <div className="gym-card rounded-2xl p-5 gym-card-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Members</span>
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-white">{activeMembers}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {totalMembers} total registered
          </div>
        </div>

        {/* Today's Attendance */}
        <div className="gym-card rounded-2xl p-5 gym-card-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Today's Check-ins</span>
            <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-emerald-400">{todayAttendanceCount}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {activeMembers > 0 ? Math.round((todayAttendanceCount / activeMembers) * 100) : 0}% turn-out today
          </div>
        </div>

        {/* Total Collected */}
        <div className="gym-card rounded-2xl p-5 gym-card-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Revenue Collected</span>
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-white">₹{totalCollected.toLocaleString()}</div>
          <div className="mt-1 text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> All active plans
          </div>
        </div>

        {/* Pending & Overdue */}
        <div className="gym-card rounded-2xl p-5 gym-card-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Pending / Overdue Dues</span>
            <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-amber-400">₹{pendingDues.toLocaleString()}</div>
          <div className="mt-1 text-[11px] text-red-400 font-semibold">
            {overduePayments.length} overdue invoices
          </div>
        </div>
      </div>

      {/* Critical Alerts Banner (if any) */}
      {(overduePayments.length > 0 || inactiveMembers.length > 0 || equipmentMaintenance.length > 0) && (
        <div className="rounded-2xl border border-red-500/30 bg-red-950/20 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-red-400 mb-2">
            <AlertTriangle className="h-4 w-4" />
            CRITICAL GYM ALERTS
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {overduePayments.length > 0 && (
              <div className="rounded-xl bg-[#141414] p-3 border border-white/5">
                <span className="font-bold text-red-400">{overduePayments.length} Overdue Payments:</span>
                <p className="mt-0.5 text-slate-400 text-[11px]">
                  Members like {overduePayments[0]?.userName} have past due fees.
                </p>
              </div>
            )}
            {inactiveMembers.length > 0 && (
              <div className="rounded-xl bg-[#141414] p-3 border border-white/5">
                <span className="font-bold text-amber-400">{inactiveMembers.length} Inactive Members (&gt;7 days):</span>
                <p className="mt-0.5 text-slate-400 text-[11px]">
                  Risk of dropout: {inactiveMembers.map((m) => m.name).slice(0, 2).join(", ")}.
                </p>
              </div>
            )}
            {equipmentMaintenance.length > 0 && (
              <div className="rounded-xl bg-[#141414] p-3 border border-white/5">
                <span className="font-bold text-blue-400">Equipment in Maintenance:</span>
                <p className="mt-0.5 text-slate-400 text-[11px]">
                  {equipmentMaintenance.map((e) => e.name).join(", ")}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Attendance Trend */}
        <div className="lg:col-span-2 gym-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">7-Day Attendance Trend</h3>
              <p className="text-[11px] text-slate-400">Daily member visits and check-in volume</p>
            </div>
            <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-[11px] font-bold text-blue-400">
              Live Feed
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData}>
                <XAxis dataKey="day" stroke="#71717A" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#18181B", borderColor: "#27272A", borderRadius: "12px", color: "#fff", fontSize: "12px" }}
                />
                <Bar dataKey="checkIns" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Equipment Breakdown */}
        <div className="gym-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-white">Equipment Breakdown</h3>
            <span className="text-[11px] text-slate-400">{equipment.length} Units</span>
          </div>
          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={equipmentChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {equipmentChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#18181B", borderRadius: "10px", fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
            {equipmentChartData.map((entry, idx) => (
              <div key={entry.name} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="text-slate-300">{entry.name}: {entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity: Registrations & Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Registrations */}
        <div className="gym-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">Recent Member Registrations</h3>
            <button onClick={() => onNavigate("members")} className="text-xs text-blue-400 hover:underline">
              View all
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {members.slice(0, 4).map((member) => (
              <div key={member.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img src={member.photo} alt={member.name} className="h-9 w-9 rounded-full object-cover border border-white/10" />
                  <div>
                    <div className="font-bold text-white">{member.name}</div>
                    <div className="text-[11px] text-slate-400">{member.email || member.phone}</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-400 uppercase">
                    {member.membershipType}
                  </span>
                  <div className="text-[10px] text-slate-500 mt-1">Joined: {member.joinedDate}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="gym-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">Recent Payment Transactions</h3>
            <button onClick={() => onNavigate("payments")} className="text-xs text-blue-400 hover:underline">
              View all
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {payments.slice(0, 4).map((pay) => (
              <div key={pay.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{pay.userName}</div>
                  <div className="text-[11px] text-slate-400">
                    Mode: {pay.mode?.toUpperCase() || "N/A"} • Due: {pay.dueDate}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-white">₹{pay.amount}</div>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      pay.status === "paid"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : pay.status === "overdue"
                        ? "bg-red-500/15 text-red-400"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {pay.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
