import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  CreditCard, 
  Search, 
  Download, 
  Bell, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Settings, 
  FileText,
  DollarSign
} from "lucide-react";
import { generatePaymentReceiptPDF, exportToCSV } from "../../services/pdfGenerator";

export default function PaymentsManagement({ onOpenPaymentModal }) {
  const { 
    payments, 
    members, 
    pricingConfig, 
    setPricingConfig, 
    generateMonthlyDues, 
    sendPaymentReminder 
  } = useGymData();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [reminderToast, setReminderToast] = useState("");

  // Global pricing form state
  const [monthlyFee, setMonthlyFee] = useState(pricingConfig.monthly);
  const [quarterlyFee, setQuarterlyFee] = useState(pricingConfig.quarterly);
  const [yearlyFee, setYearlyFee] = useState(pricingConfig.yearly);

  const handleSavePricing = () => {
    setPricingConfig({
      monthly: Number(monthlyFee),
      quarterly: Number(quarterlyFee),
      yearly: Number(yearlyFee),
    });
    setShowPricingModal(false);
  };

  const handleGenerateDues = () => {
    const count = generateMonthlyDues();
    alert(`Generated renewal dues for ${count} active members.`);
  };

  const handleSendReminder = (payment) => {
    sendPaymentReminder(payment.id);
    setReminderToast(`Payment reminder dispatched to ${payment.userName}`);
    setTimeout(() => setReminderToast(""), 3000);
  };

  const handleExportCSV = () => {
    const exportData = payments.map((p) => ({
      Invoice_ID: p.id,
      Member_Name: p.userName,
      Amount_INR: p.amount,
      Due_Date: p.dueDate,
      Paid_Date: p.paidDate || "Unpaid",
      Mode: p.mode || "Pending",
      Status: p.status,
      Reference_ID: p.referenceId || "N/A",
    }));
    exportToCSV(exportData, `GymPro_Payments_${new Date().toISOString().split("T")[0]}.csv`);
  };

  // Metrics
  const totalCollected = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const totalPending = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const totalOverdue = payments
    .filter((p) => p.status === "overdue")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      p.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.referenceId && p.referenceId.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const matchesMode = modeFilter === "all" || p.mode === modeFilter;
    return matchesSearch && matchesStatus && matchesMode;
  });

  return (
    <div className="space-y-6">
      {/* Reminder Toast */}
      {reminderToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-950 p-4 text-xs font-bold text-white shadow-2xl animate-in slide-in-from-bottom-5">
          <Bell className="h-4 w-4 text-blue-400" />
          {reminderToast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white">Membership Fees & Billing Dashboard</h1>
          <p className="text-xs text-slate-400">
            Track collections, auto-generate monthly dues, configure tiers, and send payment reminders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowPricingModal(true)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#161616] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-white/20"
          >
            <Settings className="h-4 w-4 text-blue-400" /> Tier Pricing
          </button>
          <button
            onClick={handleGenerateDues}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500"
          >
            <Clock className="h-4 w-4" /> Auto-Generate Dues
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-white/5"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="gym-card rounded-2xl p-5 border-l-4 border-l-emerald-500">
          <span className="text-xs font-medium text-slate-400">Total Revenue Collected</span>
          <div className="mt-2 text-2xl font-black text-emerald-400">₹{totalCollected.toLocaleString()}</div>
          <span className="text-[11px] text-slate-500">Cash & UPI verified receipts</span>
        </div>

        <div className="gym-card rounded-2xl p-5 border-l-4 border-l-amber-500">
          <span className="text-xs font-medium text-slate-400">Pending Cycles</span>
          <div className="mt-2 text-2xl font-black text-amber-400">₹{totalPending.toLocaleString()}</div>
          <span className="text-[11px] text-slate-500">Scheduled for payment this month</span>
        </div>

        <div className="gym-card rounded-2xl p-5 border-l-4 border-l-red-500">
          <span className="text-xs font-medium text-slate-400">Overdue Invoices</span>
          <div className="mt-2 text-2xl font-black text-red-400">₹{totalOverdue.toLocaleString()}</div>
          <span className="text-[11px] text-slate-500">Urgent follow-up required</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-4 text-xs">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search invoice by member name or reference ID..."
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-slate-300 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
          </select>

          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-slate-300 outline-none"
          >
            <option value="all">All Modes</option>
            <option value="upi">UPI</option>
            <option value="cash">Cash</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="gym-card rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#161616] text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Mode</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredPayments.map((payment) => {
                const member = members.find((m) => m.id === payment.userId);
                return (
                  <tr key={payment.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-400">
                      {payment.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-white">{payment.userName}</div>
                      {payment.referenceId && (
                        <span className="text-[10px] text-slate-400 block font-mono">
                          Ref: {payment.referenceId}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-black text-white text-sm">
                      ₹{payment.amount}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">
                      {payment.dueDate}
                      {payment.paidDate && (
                        <span className="block text-[10px] text-emerald-400">Paid: {payment.paidDate}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-white/5 px-2 py-1 text-[11px] font-semibold uppercase text-slate-300">
                        {payment.mode || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          payment.status === "paid"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : payment.status === "overdue"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {payment.status !== "paid" && (
                          <button
                            onClick={() => onOpenPaymentModal(payment)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                          >
                            Mark Paid
                          </button>
                        )}

                        {payment.status !== "paid" && (
                          <button
                            onClick={() => handleSendReminder(payment)}
                            title="Send Push Reminder"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-500/15 hover:text-blue-400"
                          >
                            <Bell className="h-4 w-4" />
                          </button>
                        )}

                        {payment.status === "paid" && (
                          <button
                            onClick={() => generatePaymentReceiptPDF(payment, member)}
                            title="Download Receipt PDF"
                            className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#1A1A1A] px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-white/20 hover:text-white"
                          >
                            <FileText className="h-3.5 w-3.5 text-blue-400" /> Receipt
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Tier Pricing Settings Modal */}
      {showPricingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">Global Membership Pricing</h3>
            <p className="mt-1 text-xs text-slate-400">
              Set standard membership rates applied to all standard members.
            </p>

            <div className="mt-5 space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Monthly Plan (₹)</label>
                <input
                  type="number"
                  value={monthlyFee}
                  onChange={(e) => setMonthlyFee(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Quarterly Plan (₹)</label>
                <input
                  type="number"
                  value={quarterlyFee}
                  onChange={(e) => setQuarterlyFee(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Yearly Plan (₹)</label>
                <input
                  type="number"
                  value={yearlyFee}
                  onChange={(e) => setYearlyFee(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowPricingModal(false)}
                className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePricing}
                className="flex-1 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
              >
                Save Rates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
