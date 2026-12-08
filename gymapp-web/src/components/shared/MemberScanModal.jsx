import React, { useState, useEffect, useRef } from "react";
import { useGymData } from "../../context/GymDataContext";
import { useAuth } from "../../context/AuthContext";
import { parseAndValidateGymAttendanceQR } from "../../utils/qrGenerator";
import { 
  Camera, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  ScanLine, 
  Sparkles,
  QrCode
} from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function MemberScanModal({ isOpen, onClose }) {
  const { markMyAttendance } = useGymData();
  const { currentUser } = useAuth();

  const [scanResult, setScanResult] = useState(null); // { success: boolean, message: string }
  const [cameraActive, setCameraActive] = useState(false);
  const scannerRef = useRef(null);

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (isOpen) {
      setScanResult(null);
      setCameraActive(true);
    } else {
      setCameraActive(false);
      if (scannerRef.current) {
        try { scannerRef.current.clear(); } catch (e) {}
      }
    }
  }, [isOpen]);

  // Initialize html5-qrcode when modal opens
  useEffect(() => {
    if (isOpen && cameraActive) {
      const scanner = new Html5QrcodeScanner(
        "member-qr-reader-box",
        { fps: 10, qrbox: { width: 220, height: 220 } },
        false
      );
      scannerRef.current = scanner;

      scanner.render(
        (decodedText) => {
          handleProcessQRCode(decodedText);
          try { scanner.clear(); } catch (e) {}
          setCameraActive(false);
        },
        () => {
          // Continuous scan frames
        }
      );

      return () => {
        try { scanner.clear(); } catch (e) {}
      };
    }
  }, [isOpen, cameraActive]);

  const handleProcessQRCode = async (rawCode) => {
    const { valid, data, error } = parseAndValidateGymAttendanceQR(rawCode);
    if (!valid) {
      setScanResult({
        success: false,
        message: error || "Unrecognized gym QR code. Please scan today's active QR on the staff terminal.",
      });
      return;
    }

    try {
      const res = await markMyAttendance(currentUser, data);
      setScanResult({
        success: true,
        message: `Attendance marked successfully at ${res.time}! Have a great workout! 💪`,
      });
    } catch (err) {
      setScanResult({
        success: false,
        message: err.message || "Failed to record attendance.",
      });
    }
  };

  // Quick simulate desk scan (for easy testing without physical second screen)
  const handleSimulateScan = () => {
    handleProcessQRCode(
      JSON.stringify({
        gymId: "gym-l-24",
        type: "gym_daily_attendance_checkin",
        date: todayStr,
        token: `GYMPASS-${todayStr}`,
      })
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-2xl relative text-center">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 mb-3 shadow-lg shadow-blue-500/20">
            <ScanLine className="h-6 w-6" />
          </div>
          <h3 className="text-base font-black text-white">
            Scan Front-Desk Attendance QR
          </h3>
          <p className="mt-1 text-xs text-slate-400 max-w-xs">
            Aim your camera at the daily QR code displayed on the Staff / Employee terminal.
          </p>
        </div>

        {/* Result Alerts */}
        {scanResult && (
          <div className={`mt-4 flex items-start gap-2.5 rounded-2xl p-4 text-xs text-left animate-in zoom-in-95 ${
            scanResult.success
              ? "border border-emerald-500/30 bg-emerald-950/40 text-emerald-300"
              : "border border-red-500/30 bg-red-950/40 text-red-300"
          }`}>
            {scanResult.success ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1 font-medium leading-relaxed">
              {scanResult.message}
            </div>
          </div>
        )}

        {/* Live Camera Scanner Box */}
        {!scanResult?.success && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#161616] p-2">
            <div id="member-qr-reader-box" className="w-full"></div>
          </div>
        )}

        {/* Quick Testing Button */}
        {!scanResult?.success && (
          <div className="mt-4 pt-2 border-t border-white/10">
            <button
              onClick={handleSimulateScan}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 py-2.5 text-xs font-bold text-blue-300 hover:bg-blue-500/20 transition-all"
            >
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span>Simulate Scan of Today's Desk QR (Test Check-In)</span>
            </button>
          </div>
        )}

        {scanResult?.success && (
          <button
            onClick={onClose}
            className="mt-5 w-full rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 transition-colors"
          >
            Done
          </button>
        )}
      </div>
    </div>
  );
}

