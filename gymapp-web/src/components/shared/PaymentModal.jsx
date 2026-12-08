import React, { useState } from "react";
import { uploadToCloudinary, FOLDERS } from "../../services/cloudinary";
import { X, CheckCircle, UploadCloud, DollarSign } from "lucide-react";

export default function PaymentModal({ isOpen, onClose, payment, onMarkPaid }) {
  const [mode, setMode] = useState("upi");
  const [referenceId, setReferenceId] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  if (!isOpen || !payment) return null;

  const handleReceiptUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file, FOLDERS.PAYMENT(payment.id), "receipt");
      setReceiptUrl(url);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleConfirm = () => {
    onMarkPaid(payment.id, mode, referenceId, receiptUrl);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Record Member Payment</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-white/5 bg-[#181818] p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Member:</span>
            <span className="font-bold text-white">{payment.userName}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-slate-400">Due Amount:</span>
            <span className="text-base font-black text-emerald-400">₹{payment.amount}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-slate-400">
            <span>Due Date:</span>
            <span>{payment.dueDate}</span>
          </div>
        </div>

        <div className="mt-5 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-400 mb-1.5">Payment Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode("upi")}
                className={`rounded-xl border py-2.5 font-bold transition-all ${
                  mode === "upi"
                    ? "border-blue-500 bg-blue-500/20 text-blue-400"
                    : "border-white/10 bg-[#1A1A1A] text-slate-400 hover:text-white"
                }`}
              >
                UPI Transfer
              </button>
              <button
                type="button"
                onClick={() => setMode("cash")}
                className={`rounded-xl border py-2.5 font-bold transition-all ${
                  mode === "cash"
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                    : "border-white/10 bg-[#1A1A1A] text-slate-400 hover:text-white"
                }`}
              >
                Cash at Counter
              </button>
            </div>
          </div>

          {mode === "upi" && (
            <div>
              <label className="block font-medium text-slate-400 mb-1">
                UPI Reference / UTR Number
              </label>
              <input
                type="text"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="e.g. UPI/20241105/98124981"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white outline-none focus:border-blue-500"
              />
            </div>
          )}

          <div>
            <label className="block font-medium text-slate-400 mb-1">
              Payment Screenshot / Receipt (Optional)
            </label>
            <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#1A1A1A] p-4 cursor-pointer hover:border-blue-500 transition-colors">
              <UploadCloud className="h-6 w-6 text-slate-400 mb-1" />
              <span className="text-[11px] text-slate-300">
                {receiptUrl ? "Receipt Uploaded!" : "Upload Receipt to Cloudinary"}
              </span>
              <input type="file" accept="image/*" onChange={handleReceiptUpload} className="hidden" />
            </label>
            {uploading && <p className="mt-1 text-[10px] text-blue-400 animate-pulse">Uploading...</p>}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 transition-colors"
          >
            <CheckCircle className="h-4 w-4" />
            Confirm Payment
          </button>
        </div>
      </div>
    </div>
  );
}
