import React from "react";
import { useAuth } from "../../context/AuthContext";
import { useGymData } from "../../context/GymDataContext";
import { 
  CreditCard, 
  Calendar, 
  Clock, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  FileText,
  ShieldCheck 
} from "lucide-react";
import { generatePaymentReceiptPDF } from "../../services/pdfGenerator";
import { getDaysRemaining } from "../../utils/dateHelpers";

export default function UserPayments() {
  const { currentUser } = useAuth();
  const { payments } = useGymData();

  const userPayments = payments.filter((p) => p.userId === currentUser?.id);
  const pendingPayment = userPayments.find((p) => p.status === "pending" || p.status === "overdue");
  const daysLeft = getDaysRemaining(currentUser?.membershipEnd || "2025-12-31");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-white">Membership Status & Billing History</h1>
        <p className="text-xs text-slate-400">
          Review membership validity, next payment dues, and download official payment receipts.
        </p>
      </div>

      {/* Membership Status Summary Card */}
      <div className="gym-card rounded-3xl p-6 border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Active Membership Plan
              </span>
            </div>
            <h2 className="mt-1 text-2xl font-black text-white capitalize">
              {currentUser?.membershipType || "Yearly"} Unlimited Pass
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Valid from {currentUser?.membershipStart || "2024-01-01"} until {currentUser?.membershipEnd || "2025-12-31"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#161616] p-4 text-center min-w-[160px]">
            <span className="text-[11px] text-slate-400 block font-medium">Renewal Countdown</span>
            <div className="text-2xl font-black text-blue-400 mt-1">{daysLeft} Days</div>
            <span className="text-[10px] text-slate-500">Remaining</span>
          </div>
        </div>

        {/* Pending fee notification banner if exists */}
        {pendingPayment && (
          <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-amber-300">
                  Upcoming Renewal Due: ₹{pendingPayment.amount}
                </span>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Due on {pendingPayment.dueDate}. Please clear at front desk or via UPI to maintain 24/7 gym access.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-500/20 px-3 py-1 font-bold text-amber-300 text-[10px] uppercase">
              {pendingPayment.status}
            </span>
          </div>
        )}
      </div>

      {/* Payment History Table */}
      <div className="gym-card rounded-2xl overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Payment Invoices & Receipts</h3>
          <span className="text-xs text-slate-400">{userPayments.length} Transactions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#161616] text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Payment Date</th>
                <th className="px-4 py-3.5">Mode</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {userPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No payment invoices found.
                  </td>
                </tr>
              ) : (
                userPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-400">
                      {pay.id}
                    </td>
                    <td className="px-4 py-3.5 font-black text-white text-sm">
                      ₹{pay.amount}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">
                      {pay.paidDate || pay.dueDate}
                    </td>
                    <td className="px-4 py-3.5 uppercase font-semibold text-slate-300">
                      {pay.mode || "Pending"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          pay.status === "paid"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : pay.status === "overdue"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {pay.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {pay.status === "paid" ? (
                        <button
                          onClick={() => generatePaymentReceiptPDF(pay, currentUser)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-1.5 text-[11px] font-bold text-blue-400 hover:border-blue-500/50 hover:bg-blue-600/10 transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" /> PDF Receipt
                        </button>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Pending settlement</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
