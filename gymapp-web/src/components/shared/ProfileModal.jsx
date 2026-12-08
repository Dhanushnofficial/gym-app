import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { uploadToCloudinary, FOLDERS } from "../../services/cloudinary";
import { X, Camera, Save, User, ShieldCheck, Calendar, Phone, Mail } from "lucide-react";

export default function ProfileModal({ isOpen, onClose }) {
  const { currentUser, updateProfile, role } = useAuth();

  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [dob, setDob] = useState(currentUser?.dob || "1995-01-01");
  const [photo, setPhoto] = useState(currentUser?.photo || "");
  const [uploading, setUploading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const folder = FOLDERS.PROFILE(currentUser?.id || "temp");
      const url = await uploadToCloudinary(file, folder, "profile");
      setPhoto(url);
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    updateProfile({
      name,
      phone,
      dob,
      photo,
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-400" />
            <h3 className="text-base font-bold text-white">Member Profile</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile Avatar with Cloudinary Upload */}
        <div className="mt-6 flex flex-col items-center">
          <div className="relative">
            <img
              src={photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80"}
              alt="Profile"
              className="h-24 w-24 rounded-full border-2 border-blue-500 object-cover shadow-xl"
            />
            <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-500 transition-colors">
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
          {uploading && (
            <p className="mt-2 text-xs font-semibold text-blue-400 animate-pulse">
              Uploading to Cloudinary...
            </p>
          )}
          <span className="mt-2 rounded-full bg-blue-500/20 px-3 py-0.5 text-xs font-bold text-blue-400 capitalize">
            {role} Access
          </span>
        </div>

        {/* Form Fields */}
        <div className="mt-6 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-400 mb-1">Email Address</label>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#181818] px-3.5 py-2.5 text-slate-400">
              <Mail className="h-4 w-4 text-slate-500" />
              <span>{currentUser?.email || "user@gympro.com"}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-400 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Membership Info Badge */}
          <div className="rounded-xl border border-white/5 bg-[#181818] p-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Membership Tier:</span>
              <span className="font-bold text-emerald-400 uppercase">
                {currentUser?.membershipType || "Yearly"}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Assigned Trainer:</span>
              <span className="font-medium text-slate-200">
                {currentUser?.assignedTrainer || "Marcus Vance"}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={uploading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
          >
            <Save className="h-4 w-4" />
            {saveSuccess ? "Saved!" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
