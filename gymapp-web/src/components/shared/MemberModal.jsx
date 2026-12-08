import React, { useState, useEffect } from "react";
import { uploadToCloudinary, FOLDERS } from "../../services/cloudinary";
import { X, Camera, Save, UserPlus, DollarSign } from "lucide-react";

export default function MemberModal({ isOpen, onClose, memberToEdit, onSave, pricingConfig }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("1996-01-01");
  const [membershipType, setMembershipType] = useState("monthly");
  const [membershipStart, setMembershipStart] = useState(new Date().toISOString().split("T")[0]);
  const [assignedTrainer, setAssignedTrainer] = useState("Marcus Vance");
  const [customAmount, setCustomAmount] = useState("");
  const [photo, setPhoto] = useState("https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80");
  const [role, setRole] = useState("user");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (memberToEdit) {
      setName(memberToEdit.name || "");
      setEmail(memberToEdit.email || "");
      setPhone(memberToEdit.phone || "");
      setDob(memberToEdit.dob || "1996-01-01");
      setMembershipType(memberToEdit.membershipType || "monthly");
      setMembershipStart(memberToEdit.membershipStart || new Date().toISOString().split("T")[0]);
      setAssignedTrainer(memberToEdit.assignedTrainer || "Marcus Vance");
      setCustomAmount(memberToEdit.customAmount ? String(memberToEdit.customAmount) : "");
      setPhoto(memberToEdit.photo || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80");
      setRole(memberToEdit.role || "user");
    } else {
      setName("");
      setEmail("");
      setPhone("");
      setDob("1996-01-01");
      setMembershipType("monthly");
      setMembershipStart(new Date().toISOString().split("T")[0]);
      setAssignedTrainer("Marcus Vance");
      setCustomAmount("");
      setPhoto("https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80");
      setRole("user");
    }
  }, [memberToEdit, isOpen]);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file, FOLDERS.PROFILE("new-member"), "profile");
      setPhoto(url);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name,
      email,
      phone,
      dob,
      membershipType,
      membershipStart,
      assignedTrainer,
      customAmount: customAmount ? Number(customAmount) : null,
      photo,
      role: role || "user",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-500" />
            <h3 className="text-base font-bold text-white">
              {memberToEdit ? "Edit Member Account" : "Register New Gym Member"}
            </h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Photo */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={photo}
                alt="Avatar"
                className="h-16 w-16 rounded-full object-cover border-2 border-blue-500"
              />
              <label className="absolute bottom-0 right-0 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white">
                <Camera className="h-3 w-3" />
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
            <div>
              <p className="font-semibold text-white">Member Photo</p>
              <p className="text-[11px] text-slate-400">Upload headshot to Cloudinary for QR pass card.</p>
              {uploading && <span className="text-[10px] text-blue-400 animate-pulse">Uploading...</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Full Name *</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Connor"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-400 mb-1">Phone Number *</label>
              <input
                required
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@gympro.com"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-400 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Membership Plan</label>
              <select
                value={membershipType}
                onChange={(e) => setMembershipType(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              >
                <option value="monthly">Monthly Plan (₹{pricingConfig?.monthly || 1500}/mo)</option>
                <option value="quarterly">Quarterly Plan (₹{pricingConfig?.quarterly || 4000}/3mo)</option>
                <option value="yearly">Yearly Plan (₹{pricingConfig?.yearly || 12000}/yr)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-400 mb-1">Start Date</label>
              <input
                type="date"
                value={membershipStart}
                onChange={(e) => setMembershipStart(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Assigned Trainer</label>
              <select
                value={assignedTrainer}
                onChange={(e) => setAssignedTrainer(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              >
                <option value="Marcus Vance">Marcus Vance (Staff)</option>
                <option value="Alex Rivera">Alex Rivera (Head Manager)</option>
                <option value="Elena Rostova">Elena Rostova (HIIT Specialist)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-400 mb-1 flex items-center justify-between">
                <span>Custom Fee Override</span>
                <span className="text-[10px] text-slate-500">Optional</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500">₹</span>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Standard fee"
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] pl-7 pr-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* User Role Assignment */}
          <div>
            <label className="block font-medium text-slate-400 mb-1">
              Account Role (RBAC)
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
            >
              <option value="user">🏋️ Member (Gym User)</option>
              <option value="employee">📷 Staff / Employee (QR Scanner Terminal)</option>
              <option value="manager">👑 Manager (Full Administrator Access)</option>
            </select>
            <p className="mt-1 text-[10px] text-slate-500">
              Select the permission tier for this account.
            </p>
          </div>

          {/* Action buttons */}
          <div className="mt-6 flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
            >
              <Save className="h-4 w-4" />
              {memberToEdit ? "Update Member" : "Register Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
