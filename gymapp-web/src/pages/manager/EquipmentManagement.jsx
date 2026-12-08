import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  Dumbbell, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  Wrench, 
  Info,
  Filter
} from "lucide-react";

export default function EquipmentManagement({ onOpenAddEquipment, onEditEquipment }) {
  const { equipment, deleteEquipment, updateEquipment } = useGymData();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const categories = ["All", "Strength", "Cardio", "Core", "Flexibility"];

  const filteredEquipment = equipment.filter((eq) => {
    const matchesSearch =
      eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.muscleGroup && eq.muscleGroup.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || eq.category === selectedCategory;
    const matchesStatus = selectedStatus === "All" || eq.availability === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const toggleStatus = (item) => {
    const nextStatus = item.availability === "Available" ? "Under Maintenance" : "Available";
    updateEquipment(item.id, { availability: nextStatus });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white">Gym Equipment Inventory & Maintenance</h1>
          <p className="text-xs text-slate-400">
            Manage machines, categories, Cloudinary media, muscle targeting, and servicing status.
          </p>
        </div>

        <button
          onClick={onOpenAddEquipment}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Equipment
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-4 text-xs">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search equipment by name or target muscle group..."
            className="w-full bg-transparent text-white outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Categories */}
          <div className="flex gap-1 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1.5 font-bold transition-all ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-[#1A1A1A] text-slate-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-slate-300 outline-none"
          >
            <option value="All">All Status</option>
            <option value="Available">Available</option>
            <option value="Under Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Equipment Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEquipment.map((eq) => (
          <div key={eq.id} className="gym-card rounded-2xl overflow-hidden flex flex-col justify-between gym-card-hover">
            <div>
              {/* Photo with Cloudinary transformations */}
              <div className="relative h-48 w-full overflow-hidden bg-black/40">
                <img
                  src={eq.photoUrl}
                  alt={eq.name}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="rounded-full bg-black/70 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold text-white border border-white/10">
                    {eq.category}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <button
                    onClick={() => toggleStatus(eq)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md shadow-lg transition-colors flex items-center gap-1.5 ${
                      eq.availability === "Available"
                        ? "bg-emerald-500/80 text-white border border-emerald-400/40"
                        : "bg-red-500/80 text-white border border-red-400/40"
                    }`}
                  >
                    {eq.availability === "Available" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Wrench className="h-3 w-3" />
                    )}
                    {eq.availability}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 text-xs">
                <h3 className="text-base font-bold text-white">{eq.name}</h3>
                <p className="mt-1 font-semibold text-blue-400 text-[11px]">
                  Target: {eq.muscleGroup || "Full Body"}
                </p>

                <p className="mt-2 text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                  {eq.purpose}
                </p>

                {eq.usageInstructions && (
                  <div className="mt-3 rounded-xl border border-white/5 bg-[#181818] p-2.5">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Instructions:
                    </span>
                    <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">
                      {eq.usageInstructions}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions footer */}
            <div className="border-t border-white/5 bg-[#161616] px-5 py-3 flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-500">ID: {eq.id}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEditEquipment(eq)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-500/15 hover:text-blue-400"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete ${eq.name}?`)) {
                      deleteEquipment(eq.id);
                    }
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
