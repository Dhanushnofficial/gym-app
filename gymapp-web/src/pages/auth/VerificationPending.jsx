import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { 
  Clock, 
  ShieldAlert, 
  RefreshCw, 
  LogOut, 
  Phone, 
  Mail, 
  User, 
  Dumbbell, 
  CheckCircle2, 
  Sparkles,
  AlertTriangle
} from "lucide-react";

export default function VerificationPending() {
  const { currentUser, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    // Page or context will re-check via active onSnapshot
    setTimeout(() => {
      setRefreshing(false);
      window.location.reload();
    }, 800);
  };

  const isRejected = currentUser?.status === "rejected";

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0A0A0A] p-4 text-slate-100 relative overflow-hidden select-none">
      {/* Background glow accents */}
      <div className={`absolute top-1/4 left-1/4 h-96 w-96 rounded-full blur-[130px] pointer-events-none ${
        isRejected ? "bg-red-600/10" : "bg-amber-500/10"
      }`} />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px] pointer-events-none" />

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121212]/95 p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-xl mb-4 ${
            isRejected
              ? "bg-red-500/20 text-red-400 border border-red-500/30 shadow-red-500/20"
              : "bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-amber-500/20"
          }`}>
            {isRejected ? (
              <ShieldAlert className="h-8 w-8 text-red-400" />
            ) : (
              <Clock className="h-8 w-8 text-amber-400 animate-pulse" />
            )}
          </div>

          <h1 className="text-xl font-black text-white">
            {isRejected ? "Registration Not Approved" : "Verification Pending"}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {isRejected 
              ? "Your membership application was reviewed by the gym manager."
              : "Your registration request has been submitted to the Gym Manager."}
          </p>

          {/* Status Badge */}
          <div className="mt-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isRejected
                ? "bg-red-500/15 text-red-300 border border-red-500/30"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}>
              <span className={`h-2 w-2 rounded-full ${isRejected ? "bg-red-400" : "bg-amber-400 animate-ping"}`} />
              {isRejected ? "Application Declined" : "⏳ Awaiting Manager Approval"}
            </span>
          </div>
        </div>

        {/* User Application Details Card */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#171717] p-4 text-xs space-y-2.5">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Submitted Profile
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-2 text-slate-400">
              <User className="h-3.5 w-3.5" /> Full Name
            </span>
            <span className="font-semibold text-white">{currentUser?.name || "Member"}</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-2 text-slate-400">
              <Mail className="h-3.5 w-3.5" /> Email
            </span>
            <span className="font-semibold text-white truncate max-w-[200px]">{currentUser?.email}</span>
          </div>

          {currentUser?.phone && (
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-2 text-slate-400">
                <Phone className="h-3.5 w-3.5" /> Phone
              </span>
              <span className="font-semibold text-white">{currentUser.phone}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-2 text-slate-400">
              <Dumbbell className="h-3.5 w-3.5" /> Target Plan
            </span>
            <span className="font-semibold text-blue-400 capitalize">
              {currentUser?.membershipType || "Monthly"}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-2 text-slate-400">
              <Clock className="h-3.5 w-3.5" /> Requested At
            </span>
            <span className="font-semibold text-slate-400">
              {currentUser?.requestedAt ? new Date(currentUser.requestedAt).toLocaleDateString() : "Today"}
            </span>
          </div>
        </div>

        {/* Informational Guidance Callout */}
        <div className="mt-4 rounded-xl border border-white/5 bg-[#181818] p-3 text-xs text-slate-300 leading-relaxed">
          {isRejected ? (
            <div className="text-red-300">
              <strong>Reason:</strong> {currentUser?.rejectReason || "Please contact the front desk or gym manager for further information."}
            </div>
          ) : (
            <div className="flex items-start gap-2 text-slate-400">
              <Sparkles className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>
                To maintain facility security, gym access and your rotating daily QR check-in pass are activated once the gym manager verifies and approves your account.
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5">
          {!isRejected && (
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 active:scale-[0.99] transition-all disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              <span>{refreshing ? "Checking Verification Status..." : "Check Verification Status"}</span>
            </button>
          )}

          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#181818] py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 active:scale-[0.99] transition-all"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

