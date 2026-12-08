import React, { useState, useEffect } from "react";
import { uploadToCloudinary, FOLDERS } from "../../services/cloudinary";
import { X, Camera, Save, Dumbbell } from "lucide-react";

export default function EquipmentModal({ isOpen, onClose, equipmentToEdit, onSave }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Strength");
  const [muscleGroup, setMuscleGroup] = useState("");
  const [photoUrl, setPhotoUrl] = useState("https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?auto=format&fit=crop&w=800&q=80");
  const [purpose, setPurpose] = useState("");
  const [usageInstructions, setUsageInstructions] = useState("");
  const [availability, setAvailability] = useState("Available");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (equipmentToEdit) {
      setName(equipmentToEdit.name || "");
      setCategory(equipmentToEdit.category || "Strength");
      setMuscleGroup(equipmentToEdit.muscleGroup || "");
      setPhotoUrl(equipmentToEdit.photoUrl || "https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?auto=format&fit=crop&w=800&q=80");
      setPurpose(equipmentToEdit.purpose || "");
      setUsageInstructions(equipmentToEdit.usageInstructions || "");
      setAvailability(equipmentToEdit.availability || "Available");
    } else {
      setName("");
      setCategory("Strength");
      setMuscleGroup("");
      setPhotoUrl("https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?auto=format&fit=crop&w=800&q=80");
      setPurpose("");
      setUsageInstructions("");
      setAvailability("Available");
    }
  }, [equipmentToEdit, isOpen]);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file, FOLDERS.EQUIPMENT("new"), "equipment");
      setPhotoUrl(url);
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
      category,
      muscleGroup,
      photoUrl,
      purpose,
      usageInstructions,
      availability,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5 text-blue-500" />
            <h3 className="text-base font-bold text-white">
              {equipmentToEdit ? "Edit Equipment" : "Add Gym Equipment"}
            </h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Equipment Photo */}
          <div className="relative h-40 w-full overflow-hidden rounded-xl border border-white/10 group">
            <img src={photoUrl} alt="Equipment" className="h-full w-full object-cover" />
            <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="h-6 w-6 text-white mb-1" />
              <span className="text-xs font-semibold text-white">Change Photo (Cloudinary)</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          {uploading && <p className="text-center text-[11px] text-blue-400 animate-pulse">Uploading to Cloudinary...</p>}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Equipment Name *</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Olympic Bench Press"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              >
                <option value="Strength">Strength</option>
                <option value="Cardio">Cardio</option>
                <option value="Core">Core</option>
                <option value="Flexibility">Flexibility</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Target Muscle Group</label>
              <input
                type="text"
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value)}
                placeholder="e.g. Chest, Triceps"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-400 mb-1">Availability Status</label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              >
                <option value="Available">Available</option>
                <option value="Under Maintenance">Under Maintenance</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-400 mb-1">Purpose / Description</label>
            <textarea
              rows={2}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="What this machine does and benefits..."
              className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-400 mb-1">Usage Instructions</label>
            <textarea
              rows={2}
              value={usageInstructions}
              onChange={(e) => setUsageInstructions(e.target.value)}
              placeholder="Safety tips, form execution, and adjustment settings..."
              className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500 resize-none"
            />
          </div>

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
              {equipmentToEdit ? "Update Equipment" : "Add Equipment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
