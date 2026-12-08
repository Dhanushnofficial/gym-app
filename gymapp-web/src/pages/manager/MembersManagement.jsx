import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  Users, 
  Search, 
  Plus, 
  Filter, 
  Edit, 
  Trash2, 
  ShieldCheck, 
  UserCheck, 
  UserX, 
  FileText, 
  QrCode, 
  Phone, 
  Mail, 
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  X,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { generateDailyQRPayload } from "../../utils/qrGenerator";

export default function MembersManagement({ onOpenAddMember, onEditMember, onOpenTrainerNotes }) {
  const { 
    members, 
    pendingRequests = [],
    approveMemberRequest, 
    rejectMemberRequest, 
    toggleMemberActive, 
    changeMemberRole, 
    deleteMember, 
    trainerNotes,
    pricingConfig 
  } = useGymData();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterPlan, setFilterPlan] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all"); // "all" | "active" | "inactive" | "pending"
  const [viewingQRMember, setViewingQRMember] = useState(null);
  const [approvingMember, setApprovingMember] = useState(null);

  // Approval Form State
  const [approvalRole, setApprovalRole] = useState("user");
  const [approvalPlan, setApprovalPlan] = useState("monthly");
  const [approvalTrainer, setApprovalTrainer] = useState("Marcus Vance");
  const [approvalCustomFee, setApprovalCustomFee] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      (member.name && member.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (member.email && member.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (member.phone && member.phone.includes(searchTerm));

    const matchesRole = filterRole === "all" || member.role === filterRole;
    const matchesPlan = filterPlan === "all" || member.membershipType === filterPlan;

    const isPending = member.status === "pending_approval" || member.isApproved === false;

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "pending" && isPending) ||
      (filterStatus === "active" && member.isActive && !isPending) ||
      (filterStatus === "inactive" && !member.isActive && !isPending);

    return matchesSearch && matchesRole && matchesPlan && matchesStatus;
  });

  const handleOpenApprovalModal = (member) => {
    setApprovingMember(member);
    setApprovalRole(member.role || "user");
    setApprovalPlan(member.membershipType || "monthly");
    setApprovalTrainer(member.assignedTrainer || "Marcus Vance");
    setApprovalCustomFee(member.customAmount ? String(member.customAmount) : "");
    setShowRejectForm(false);
    setRejectReason("");
  };

  const handleConfirmApproval = async () => {
    if (!approvingMember) return;
    await approveMemberRequest(approvingMember.id || approvingMember.uid, {
      name: approvingMember.name,
      role: approvalRole,
      membershipType: approvalPlan,
      assignedTrainer: approvalTrainer,
      customAmount: approvalCustomFee ? Number(approvalCustomFee) : null,
    });
    setApprovingMember(null);
  };

  const handleConfirmReject = async () => {
    if (!approvingMember) return;
    await rejectMemberRequest(approvingMember.id || approvingMember.uid, rejectReason);
    setApprovingMember(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white">Member Directory & Access Management</h1>
          <p className="text-xs text-slate-400">
            Review registration requests, assign user roles, configure memberships, and manage QR passes.
          </p>
        </div>
        <button
          onClick={onOpenAddMember}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Register New Member
        </button>
      </div>

      {/* Pending Approvals Notice Banner */}
      {pendingRequests.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-[#181818] to-[#141414] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-md shadow-amber-500/10">
              <Clock className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="font-bold text-white text-sm flex items-center gap-2">
                <span>{pendingRequests.length} Member Verification Request{pendingRequests.length > 1 ? "s" : ""}</span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30">
                  Manager Action Required
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                New users registered and are awaiting your approval to unlock gym access and digital QR passes.
              </p>
            </div>
          </div>
          <button
            onClick={() => setFilterStatus(filterStatus === "pending" ? "all" : "pending")}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-black hover:bg-amber-400 transition-colors shadow-md shadow-amber-500/20 flex-shrink-0"
          >
            <span>{filterStatus === "pending" ? "Show All Members" : "Review Pending Requests"}</span>
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-4">
        {/* Search */}
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2 text-xs focus-within:border-blue-500">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by member name, email, or phone..."
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`rounded-xl border px-3 py-2 text-white outline-none transition-colors ${
              filterStatus === "pending"
                ? "border-amber-500 bg-amber-500/20 text-amber-300 font-bold"
                : "border-white/10 bg-[#1A1A1A]"
            }`}
          >
            <option value="all">All Statuses ({members.length})</option>
            <option value="pending">⏳ Pending Approval ({pendingRequests.length})</option>
            <option value="active">Active Members</option>
            <option value="inactive">Suspended</option>
          </select>

          {/* Role Filter */}
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
          >
            <option value="all">All Roles</option>
            <option value="user">🏋️ Members</option>
            <option value="employee">📷 Staff</option>
            <option value="manager">👑 Managers</option>
          </select>

          {/* Plan Filter */}
          <select
            value={filterPlan}
            onChange={(e) => setFilterPlan(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
          >
            <option value="all">All Plans</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>

      {/* Members Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121212] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-white/10 bg-[#161616] text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Member</th>
                <th className="px-4 py-3.5">Assigned Role</th>
                <th className="px-4 py-3.5">Plan</th>
                <th className="px-4 py-3.5">Trainer</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">QR Pass</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No members match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const isPending = member.status === "pending_approval" || member.isApproved === false;
                  return (
                    <tr
                      key={member.id || member.uid}
                      className={`hover:bg-white/[0.02] transition-colors ${
                        isPending ? "bg-amber-500/[0.04]" : ""
                      }`}
                    >
                      {/* Member Info */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={member.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80"}
                            alt={member.name}
                            className="h-9 w-9 rounded-full object-cover border border-white/10 flex-shrink-0"
                          />
                          <div>
                            <div className="font-bold text-white text-sm flex items-center gap-2">
                              <span>{member.name}</span>
                              {isPending && (
                                <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 border border-amber-500/30">
                                  NEW
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              {member.phone && <span>{member.phone}</span>}
                              {member.email && <span>• {member.email}</span>}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Selector */}
                      <td className="px-4 py-3.5">
                        <select
                          value={member.role || "user"}
                          onChange={(e) => changeMemberRole(member.id, e.target.value)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase outline-none border transition-colors cursor-pointer ${
                            member.role === "manager"
                              ? "bg-purple-500/15 text-purple-300 border-purple-500/30 hover:border-purple-500/50"
                              : member.role === "employee"
                              ? "bg-blue-500/15 text-blue-300 border-blue-500/30 hover:border-blue-500/50"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:border-emerald-500/50"
                          }`}
                        >
                          <option value="user" className="bg-[#181818] text-emerald-300">🏋️ Member</option>
                          <option value="employee" className="bg-[#181818] text-blue-300">📷 Staff</option>
                          <option value="manager" className="bg-[#181818] text-purple-300">👑 Manager</option>
                        </select>
                      </td>

                      {/* Plan */}
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-white capitalize">{member.membershipType || "monthly"}</span>
                        {member.customAmount && (
                          <span className="block text-[10px] text-emerald-400">
                            Custom: ₹{member.customAmount}
                          </span>
                        )}
                      </td>

                      {/* Trainer */}
                      <td className="px-4 py-3.5 text-slate-300">
                        {member.assignedTrainer || "Marcus Vance"}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5">
                        {isPending ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <Clock className="h-3 w-3 animate-pulse" /> Pending Approval
                          </span>
                        ) : member.status === "rejected" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-red-500/15 text-red-300 border border-red-500/30">
                            Declined
                          </span>
                        ) : (
                          <button
                            onClick={() => toggleMemberActive(member.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                              member.isActive
                                ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                                : "bg-red-500/15 text-red-400 hover:bg-red-500/25"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${member.isActive ? "bg-emerald-400" : "bg-red-400"}`} />
                            {member.isActive ? "Active" : "Suspended"}
                          </button>
                        )}
                      </td>

                      {/* QR Code */}
                      <td className="px-4 py-3.5">
                        {isPending ? (
                          <span className="text-[11px] text-slate-500 italic">Locked until approved</span>
                        ) : (
                          <button
                            onClick={() => setViewingQRMember(member)}
                            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1E1E1E] px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-blue-500 hover:text-blue-400 transition-colors"
                          >
                            <QrCode className="h-3.5 w-3.5" /> Show QR
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isPending ? (
                            <button
                              onClick={() => handleOpenApprovalModal(member)}
                              className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 transition-colors"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Review & Approve</span>
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => onOpenTrainerNotes(member)}
                                title="Trainer Notes"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-500/15 hover:text-amber-400"
                              >
                                <FileText className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => onEditMember(member)}
                                title="Edit Profile"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-500/15 hover:text-blue-400"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm(`Delete member ${member.name}?`)) {
                                    deleteMember(member.id);
                                  }
                                }}
                                title="Delete Account"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==============================================================
          MANAGER APPROVAL MODAL
         ============================================================== */}
      {approvingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Verify & Approve Registration
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Applicant: {approvingMember.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setApprovingMember(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Applicant Details Summary */}
            <div className="mt-4 rounded-xl border border-white/10 bg-[#171717] p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Applicant Name</span>
                <span className="font-bold text-white">{approvingMember.name}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Email Address</span>
                <span className="font-semibold text-white truncate max-w-[220px]">{approvingMember.email}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Phone Number</span>
                <span className="font-semibold text-white">{approvingMember.phone || "Not provided"}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Requested Membership</span>
                <span className="font-bold text-blue-400 capitalize">{approvingMember.membershipType || "monthly"}</span>
              </div>
            </div>

            {/* Configure Approval Options */}
            {!showRejectForm ? (
              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">
                    Assign Permission Tier (Role)
                  </label>
                  <select
                    value={approvalRole}
                    onChange={(e) => setApprovalRole(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
                  >
                    <option value="user">🏋️ Member (Gym User)</option>
                    <option value="employee">📷 Staff (QR Scanner Terminal)</option>
                    <option value="manager">👑 Manager (Full Admin Access)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-400 mb-1">
                      Membership Plan
                    </label>
                    <select
                      value={approvalPlan}
                      onChange={(e) => setApprovalPlan(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
                    >
                      <option value="monthly">Monthly Plan (₹{pricingConfig?.monthly || 1500})</option>
                      <option value="quarterly">Quarterly Plan (₹{pricingConfig?.quarterly || 4000})</option>
                      <option value="yearly">Yearly Plan (₹{pricingConfig?.yearly || 12000})</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-slate-400 mb-1">
                      Assigned Trainer
                    </label>
                    <select
                      value={approvalTrainer}
                      onChange={(e) => setApprovalTrainer(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
                    >
                      <option value="Marcus Vance">Marcus Vance (Staff)</option>
                      <option value="Alex Rivera">Alex Rivera (Head Manager)</option>
                      <option value="Elena Rostova">Elena Rostova (HIIT Specialist)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1 flex items-center justify-between">
                    <span>Custom Fee Override (Optional)</span>
                    <span className="text-[10px] text-slate-500">Leave blank for standard fee</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-slate-500">₹</span>
                    <input
                      type="number"
                      value={approvalCustomFee}
                      onChange={(e) => setApprovalCustomFee(e.target.value)}
                      placeholder="e.g. 1500"
                      className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] pl-7 pr-3 py-2 text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRejectForm(true)}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition-colors"
                  >
                    Decline Request
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmApproval}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Approve & Activate Account</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-red-400 mb-1">
                    Reason for Declining (Sent to Member)
                  </label>
                  <textarea
                    rows={3}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="e.g. Please visit gym reception with valid ID to complete registration."
                    className="w-full rounded-xl border border-red-500/30 bg-[#1A1A1A] p-3 text-white outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRejectForm(false)}
                    className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReject}
                    className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-500 transition-colors shadow-lg shadow-red-600/30"
                  >
                    Confirm Decline
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Member QR Code Modal */}
      {viewingQRMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#121212] p-6 text-center shadow-2xl">
            <h3 className="text-base font-bold text-white">Daily Member Pass</h3>
            <p className="mt-1 text-xs text-slate-400">{viewingQRMember.name}</p>

            <div className="mt-5 flex justify-center rounded-2xl bg-white p-5 shadow-2xl">
              <QRCodeSVG
                value={generateDailyQRPayload(viewingQRMember)}
                size={180}
                level="H"
                includeMargin={false}
              />
            </div>

            <p className="mt-4 text-[11px] text-slate-500">
              Unique QR Code automatically refreshes daily. Valid for entrance scan today.
            </p>

            <button
              onClick={() => setViewingQRMember(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
            >
              Close Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
