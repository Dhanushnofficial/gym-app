import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useGymData } from "../../context/GymDataContext";
import { 
  QrCode, 
  Flame, 
  CalendarCheck, 
  CreditCard, 
  Dumbbell, 
  HeartPulse, 
  Clock, 
  Megaphone, 
  ArrowRight,
  Camera,
  CheckCircle2,
  ScanLine
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { generateDailyQRPayload } from "../../utils/qrGenerator";
import { calculateStreak, getDaysRemaining } from "../../utils/dateHelpers";
import MemberScanModal from "../../components/shared/MemberScanModal";

export default function UserDashboard({ onNavigate, onOpenWorkoutModal }) {
  const { currentUser } = useAuth();
  const { attendance, payments, workouts, announcements } = useGymData();

  const [scanModalOpen, setScanModalOpen] = useState(false);
  const todayStr = new Date().toISOString().split("T")[0];

  // User streak & today status
  const streak = calculateStreak(attendance, currentUser?.id || currentUser?.uid);
  const todayCheckIn = attendance.find(
    (a) => (a.userId === currentUser?.id || a.userId === currentUser?.uid) && a.date === todayStr
  );
  const attendedToday = Boolean(todayCheckIn);

  // User payment / membership status
  const userPayments = payments.filter((p) => p.userId === currentUser?.id);
  const pendingPayment = userPayments.find((p) => p.status === "pending" || p.status === "overdue");
  const daysRemaining = getDaysRemaining(currentUser?.membershipEnd || "2025-12-31");

  // Today's workout
  const todayWorkout = workouts.find(
    (w) => w.userId === currentUser?.id && w.date === todayStr
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-blue-950/40 via-[#121212] to-[#121212] p-6 shadow-xl">
        <div className="flex items-center gap-4">
          <img
            src={currentUser?.photo || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80"}
            alt={currentUser?.name}
            className="h-14 w-14 rounded-2xl object-cover border-2 border-blue-500 shadow-xl"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                GymPro Member Pass
              </span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                {currentUser?.membershipType?.toUpperCase()} TIER
              </span>
            </div>
            <h1 className="mt-0.5 text-2xl font-black text-white">
              Ready to crush it, {currentUser?.name?.split(" ")[0]}?
            </h1>
            <p className="text-xs text-slate-400">
              Trainer: {currentUser?.assignedTrainer || "Marcus Vance"} • Valid until {currentUser?.membershipEnd || "End of Year"}
            </p>
          </div>
        </div>

        <button
          onClick={onOpenWorkoutModal}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
        >
          <Dumbbell className="h-4 w-4" /> Log Today's Workout
        </button>
      </div>

      {/* Main Grid: Digital QR Pass + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Attendance Check-in & Pass Card */}
        <div className="lg:col-span-5 gym-card rounded-3xl p-6 border border-white/10 flex flex-col items-center justify-between text-center relative overflow-hidden bg-gradient-to-b from-[#141414] to-[#0E0E0E]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl" />

          <div className="w-full flex items-center justify-between border-b border-white/10 pb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Daily Attendance Check-In
            </span>
            <span className={`flex items-center gap-1.5 text-[10px] font-bold ${
              attendedToday ? "text-emerald-400" : "text-amber-400"
            }`}>
              <span className={`h-2 w-2 rounded-full ${attendedToday ? "bg-emerald-400" : "bg-amber-400 animate-ping"}`} />
              {attendedToday ? "Checked In" : "Pending Check-In"}
            </span>
          </div>

          {/* Central Action: Check-in scanner */}
          <div className="my-6 flex flex-col items-center">
            {attendedToday ? (
              <div className="flex flex-col items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-2xl shadow-emerald-500/20 mb-4 animate-in zoom-in-95">
                  <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                </div>
                <div className="font-black text-white text-base">
                  You're Checked In Today! 🎉
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Recorded at {todayCheckIn?.checkInTime || "Today"}
                </p>
                <div className="mt-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1 text-xs font-bold text-emerald-300">
                  🔥 {streak} Day Consistency Streak
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-2xl shadow-blue-500/20 mb-4">
                  <ScanLine className="h-10 w-10 text-blue-400 animate-pulse" />
                </div>
                <div className="font-black text-white text-base">
                  Mark Today's Attendance
                </div>
                <p className="mt-1 text-xs text-slate-400 max-w-xs">
                  Scan the daily QR code displayed at the staff terminal or gym front desk.
                </p>

                <button
                  onClick={() => setScanModalOpen(true)}
                  className="mt-5 flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 active:scale-95 transition-all"
                >
                  <Camera className="h-4 w-4" />
                  <span>Scan Gym Daily QR</span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-2 w-full rounded-xl bg-white/5 p-3 text-xs flex items-center justify-between text-slate-300">
            <span className="text-[11px] text-slate-400">Today's Date:</span>
            <span className="font-semibold text-white font-mono">{todayStr}</span>
          </div>
        </div>

        {/* Right Stats & Highlights */}
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {/* Streak */}
            <div className="gym-card rounded-2xl p-4 gym-card-hover border-l-4 border-l-amber-500">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Streak</span>
                <Flame className="h-5 w-5 text-amber-500" />
              </div>
              <div className="mt-2 text-2xl font-black text-white">{streak} Days</div>
              <span className="text-[10px] text-amber-400 font-semibold">Keep it burning!</span>
            </div>

            {/* Membership Days Left */}
            <div className="gym-card rounded-2xl p-4 gym-card-hover border-l-4 border-l-blue-500">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Renewal</span>
                <Clock className="h-5 w-5 text-blue-400" />
              </div>
              <div className="mt-2 text-2xl font-black text-white">{daysRemaining} Days</div>
              <span className="text-[10px] text-slate-400">Until plan expiration</span>
            </div>

            {/* Dues Status */}
            <div className="col-span-2 sm:col-span-1 gym-card rounded-2xl p-4 gym-card-hover border-l-4 border-l-emerald-500">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Dues</span>
                <CreditCard className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="mt-2 text-xl font-black text-emerald-400">
                {pendingPayment ? `₹${pendingPayment.amount}` : "All Clear"}
              </div>
              <span className="text-[10px] text-slate-400">
                {pendingPayment ? "Payment Pending" : "No pending fees"}
              </span>
            </div>
          </div>

          {/* Today's Workout Card */}
          <div className="gym-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-blue-400" /> Today's Workout Activity
              </h3>
              <button onClick={() => onNavigate("workouts")} className="text-xs text-blue-400 hover:underline">
                View all logs →
              </button>
            </div>

            {todayWorkout ? (
              <div className="rounded-xl bg-blue-600/10 border border-blue-500/20 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">
                    {todayWorkout.category} Session Completed! 🎉
                  </span>
                  <span className="font-black text-blue-400">
                    {todayWorkout.totalVolume?.toLocaleString()} kg lifted
                  </span>
                </div>
                <div className="mt-2 text-slate-300 text-[11px]">
                  Exercises: {(todayWorkout.exercises || []).map((e) => e.name).join(", ")}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#161616] border border-white/5 p-4 text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">No workout logged yet today</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Hit the gym and record your lifts and personal records!
                  </p>
                </div>
                <button
                  onClick={onOpenWorkoutModal}
                  className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
                >
                  Start Log
                </button>
              </div>
            )}
          </div>

          {/* Announcements Feed */}
          <div className="gym-card rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Megaphone className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Gym Announcements</h3>
            </div>
            <div className="space-y-2.5">
              {announcements.slice(0, 2).map((ann) => (
                <div key={ann.id} className="rounded-xl bg-[#161616] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{ann.title}</span>
                    <span className="text-[10px] text-slate-500">{ann.date}</span>
                  </div>
                  <p className="mt-1 text-slate-400 text-[11px] line-clamp-2 leading-relaxed">
                    {ann.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Member QR Scanner Modal */}
      <MemberScanModal
        isOpen={scanModalOpen}
        onClose={() => setScanModalOpen(false)}
      />
    </div>
  );
}
