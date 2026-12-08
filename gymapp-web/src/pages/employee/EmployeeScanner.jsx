import React, { useState, useEffect } from "react";
import { useGymData } from "../../context/GymDataContext";
import { useAuth } from "../../context/AuthContext";
import { generateGymDailyAttendanceQR } from "../../utils/qrGenerator";
import { 
  Clock, 
  CheckCircle2, 
  Users, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Search,
  Sparkles,
  CalendarCheck,
  Hourglass,
  AlertTriangle
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export default function EmployeeScanner() {
  const { 
    attendance, 
    members, 
    markAttendance, 
    qrValidityHours, 
    activeQrTimestamp, 
    regenerateActiveQr 
  } = useGymData();
  const { currentUser } = useAuth();

  const selectedDuration = qrValidityHours || 24;
  const generatedTimestamp = activeQrTimestamp || Date.now();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [manualSearch, setManualSearch] = useState("");
  const [manualMsg, setManualMsg] = useState("");

  const todayStr = new Date().toISOString().split("T")[0];

  // Update live clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute expiration
  const expiresAt = generatedTimestamp + selectedDuration * 3600 * 1000;
  const msLeft = Math.max(0, expiresAt - currentTime.getTime());
  const isExpired = msLeft <= 0;

  const hoursLeft = Math.floor(msLeft / (1000 * 60 * 60));
  const minutesLeft = Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60));
  const secondsLeft = Math.floor((msLeft % (1000 * 60)) / 1000);

  const format2 = (n) => String(n).padStart(2, "0");

  const handleRegenerate = () => {
    regenerateActiveQr();
    setManualMsg(`✓ Refreshed attendance QR code (${selectedDuration}-hour window).`);
    setTimeout(() => setManualMsg(""), 4000);
  };

  // Today's attendance list
  const todayScans = attendance
    .filter((a) => a.date === todayStr)
    .sort((a, b) => new Date(b.timestamp || b.checkInTime) - new Date(a.timestamp || a.checkInTime));

  const gymQRPayload = generateGymDailyAttendanceQR(currentUser, selectedDuration, generatedTimestamp);

  // Manual Check-in handler
  const handleManualCheckIn = (member) => {
    setManualMsg("");
    try {
      markAttendance(member.id || member.uid, currentUser?.name || "Staff", currentUser?.id);
      setManualMsg(`✓ Attendance marked for ${member.name}`);
      setManualSearch("");
      setTimeout(() => setManualMsg(""), 4000);
    } catch (err) {
      setManualMsg(err.message || "Failed to mark check-in.");
    }
  };

  const matchingMembers = manualSearch.trim()
    ? members.filter((m) =>
        (m.name && m.name.toLowerCase().includes(manualSearch.toLowerCase())) ||
        (m.phone && m.phone.includes(manualSearch))
      ).slice(0, 5)
    : [];

  return (
    <div className={`space-y-6 ${isFullscreen ? "fixed inset-0 z-50 bg-[#0A0A0A] p-6 overflow-y-auto" : ""}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              Staff QR Terminal Only Access
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-white">
            Daily Gym Attendance QR Terminal
          </h1>
          <p className="text-xs text-slate-400">
            Generate and display rotating attendance QR codes. Configure validity duration (1h, 3h, 5h, 12h, 24h).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleRegenerate(selectedDuration)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Regenerate QR</span>
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#161616] px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span>{isFullscreen ? "Exit Fullscreen" : "Fullscreen Display"}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: QR Terminal + Live Check-in Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Big Daily QR Code Pass */}
        <div className="lg:col-span-6 gym-card rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center border border-white/10 bg-gradient-to-b from-[#141414] to-[#0E0E0E] shadow-2xl relative">
          {/* Live Date & Time Header */}
          <div className="flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-bold text-blue-300 mb-4">
            <Clock className="h-4 w-4 text-blue-400" />
            <span>{currentTime.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}</span>
            <span>•</span>
            <span className="font-mono">{currentTime.toLocaleTimeString("en-US")}</span>
          </div>

          {/* Manager Configured Policy Notice */}
          <div className="w-full mb-4 rounded-2xl border border-blue-500/20 bg-blue-950/20 p-3.5 text-left flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-lg">🛡️</span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 block">
                  QR Duration (Controlled by Manager)
                </span>
                <span className="text-xs font-semibold text-slate-200">
                  Active Window: <span className="text-blue-400 font-bold">{selectedDuration} {selectedDuration === 1 ? "Hour" : "Hours"}</span>
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold font-mono bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2.5 py-1 rounded-lg">
              POLICY ACTIVE
            </span>
          </div>

          {/* Countdown & Status Banner */}
          <div
            className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 mb-4 text-xs font-bold ${
              isExpired
                ? "bg-red-500/15 border border-red-500/30 text-red-400"
                : "bg-emerald-500/10 border border-emerald-500/25 text-emerald-400"
            }`}
          >
            <div className="flex items-center gap-2">
              {isExpired ? <AlertTriangle className="h-4 w-4" /> : <Hourglass className="h-4 w-4" />}
              <span>{isExpired ? "QR CODE EXPIRED" : `Active (${selectedDuration}h Window)`}</span>
            </div>
            <div className="font-mono text-sm">
              {isExpired
                ? "00:00:00"
                : `${format2(hoursLeft)}h : ${format2(minutesLeft)}m : ${format2(secondsLeft)}s`}
            </div>
          </div>

          {/* QR Code Container */}
          <div className={`my-2 rounded-3xl bg-white p-6 shadow-2xl shadow-blue-600/20 border-4 border-blue-500/30 transition-all ${isExpired ? "opacity-30 grayscale" : ""}`}>
            <QRCodeSVG
              value={gymQRPayload}
              size={isFullscreen ? 300 : 220}
              level="H"
              includeMargin={false}
            />
          </div>

          {/* Pass Details */}
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#161616] px-4 py-1.5 text-xs font-bold text-slate-300 mt-4">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[11px]">CODE: GYMPASS-{todayStr}-{selectedDuration}H</span>
          </div>

          <button
            onClick={handleRegenerate}
            className="mt-3.5 flex items-center gap-2 rounded-xl bg-blue-600/20 border border-blue-500/40 px-4 py-2 text-xs font-bold text-blue-300 hover:bg-blue-600/30 transition-all cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-blue-400" />
            <span>Refresh {selectedDuration}-Hour QR Code</span>
          </button>

          <div className="mt-4 text-[11px] text-slate-500 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Rotates based on selected {selectedDuration}-hour window for gym security.</span>
          </div>
        </div>

        {/* Right Column: Live Check-in Feed & Manual Fallback */}
        <div className="lg:col-span-6 space-y-6">
          {/* Live Attendance Counter */}
          <div className="grid grid-cols-2 gap-4">
            <div className="gym-card rounded-2xl p-5 border-l-4 border-l-emerald-500">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Checked In Today</span>
                <CalendarCheck className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="mt-2 text-3xl font-black text-white">
                {todayScans.length}
              </div>
              <span className="text-[11px] text-emerald-400 font-semibold">Active gym visits</span>
            </div>

            <div className="gym-card rounded-2xl p-5 border-l-4 border-l-blue-500">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Active Members</span>
                <Users className="h-5 w-5 text-blue-400" />
              </div>
              <div className="mt-2 text-3xl font-black text-white">
                {members.filter((m) => m.role === "user" && m.isActive).length}
              </div>
              <span className="text-[11px] text-slate-400">In member directory</span>
            </div>
          </div>

          {/* Live Check-In Activity Stream */}
          <div className="gym-card rounded-2xl p-5 border border-white/10">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <h3 className="text-sm font-bold text-white">Real-Time Check-In Feed</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {todayScans.length} today
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-white/5 space-y-2 pr-1">
              {todayScans.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No members have scanned in yet today.
                </div>
              ) : (
                todayScans.map((scan) => (
                  <div key={scan.id} className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={scan.userPhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80"}
                        alt={scan.userName}
                        className="h-8 w-8 rounded-full object-cover border border-white/10"
                      />
                      <div>
                        <div className="text-xs font-bold text-white">{scan.userName}</div>
                        <div className="text-[10px] text-slate-400">{scan.scannedByName || "Self Scanned"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{scan.checkInTime}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Manual Check-in for Members without phones */}
          <div className="gym-card rounded-2xl p-5 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Manual Staff Check-In
              </h3>
              <span className="text-[10px] text-slate-400">Forgot phone fallback</span>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={manualSearch}
                onChange={(e) => setManualSearch(e.target.value)}
                placeholder="Search member by name or phone to check in..."
                className="w-full rounded-xl border border-white/10 bg-[#181818] pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>

            {manualMsg ? (
              <div className="mt-2 text-[11px] text-emerald-400 font-medium">{manualMsg}</div>
            ) : null}

            {matchingMembers.length > 0 && (
              <div className="mt-2 divide-y divide-white/5 rounded-xl border border-white/10 bg-[#161616] p-2">
                {matchingMembers.map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-1.5 text-xs">
                    <div>
                      <div className="font-semibold text-white">{m.name}</div>
                      <div className="text-[10px] text-slate-400">{m.phone}</div>
                    </div>
                    <button
                      onClick={() => handleManualCheckIn(m)}
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
                    >
                      Check In
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
