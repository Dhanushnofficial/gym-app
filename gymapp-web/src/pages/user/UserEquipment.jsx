import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  Dumbbell, 
  Search, 
  Bookmark, 
  BookmarkCheck, 
  CheckCircle2, 
  Wrench, 
  Info 
} from "lucide-react";

export default function UserEquipment() {
  const { equipment, favoriteEquipment, toggleFavoriteEquipment } = useGymData();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const categories = ["All", "Strength", "Cardio", "Core", "Flexibility"];

  const filteredEquipment = equipment.filter((eq) => {
    const matchesSearch =
      eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.muscleGroup && eq.muscleGroup.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || eq.category === selectedCategory;
    const matchesFav = !onlyFavorites || favoriteEquipment.includes(eq.id);

    return matchesSearch && matchesCategory && matchesFav;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-white">Gym Equipment Catalog & Exercise Guides</h1>
        <p className="text-xs text-slate-400">
          Learn how to perform movements safely, understand targeted muscles, and bookmark favorites for your workout routine.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-4 text-xs">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search equipment by name or muscle group (e.g. Chest, Quads)..."
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          <button
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-bold transition-all ${
              onlyFavorites
                ? "border-amber-500/50 bg-amber-500/20 text-amber-400"
                : "border-white/10 bg-[#1A1A1A] text-slate-400 hover:text-white"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" /> Bookmarked ({favoriteEquipment.length})
          </button>
        </div>
      </div>

      {/* Equipment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEquipment.map((eq) => {
          const isFav = favoriteEquipment.includes(eq.id);
          return (
            <div key={eq.id} className="gym-card rounded-2xl overflow-hidden flex flex-col justify-between gym-card-hover">
              <div>
                {/* Photo */}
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

                  {/* Bookmark Button */}
                  <button
                    onClick={() => toggleFavoriteEquipment(eq.id)}
                    className="absolute top-3 right-3 rounded-full bg-black/70 backdrop-blur-md p-2 text-white border border-white/10 hover:scale-110 transition-transform"
                  >
                    {isFav ? (
                      <BookmarkCheck className="h-4 w-4 text-amber-400 fill-amber-400" />
                    ) : (
                      <Bookmark className="h-4 w-4 text-slate-300" />
                    )}
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{eq.name}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        eq.availability === "Available"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-red-500/15 text-red-400"
                      }`}
                    >
                      {eq.availability === "Available" ? "Available" : "Maintenance"}
                    </span>
                  </div>

                  <p className="mt-1 font-semibold text-blue-400 text-[11px]">
                    Target: {eq.muscleGroup}
                  </p>

                  <p className="mt-2 text-slate-300 text-[11px] leading-relaxed">
                    {eq.purpose}
                  </p>

                  {eq.usageInstructions && (
                    <div className="mt-3 rounded-xl border border-white/5 bg-[#181818] p-3">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Info className="h-3 w-3 text-blue-400" /> Proper Form & Instructions
                      </span>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {eq.usageInstructions}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
