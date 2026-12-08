import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  Dumbbell, 
  Flame, 
  Plus, 
  Trash2, 
  Search, 
  Clock, 
  Layers, 
  Activity, 
  X, 
  CheckCircle2, 
  Sparkles,
  BarChart2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip 
} from "recharts";

const CATEGORIES = [
  "All",
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
  "Cardio",
  "Full Body",
];

export default function WorkoutAnalytics() {
  const { 
    workouts = [], 
    members = [], 
    exercises = [], 
    addGymExercise, 
    deleteGymExercise 
  } = useGymData();

  const [activeTab, setActiveTab] = useState("catalog"); // "catalog" | "analytics"
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);

  // New Exercise Form State
  const [newExName, setNewExName] = useState("");
  const [newExCategory, setNewExCategory] = useState("Chest");
  const [newExEquipment, setNewExEquipment] = useState("");
  const [newExTarget, setNewExTarget] = useState("");
  const [newExMet, setNewExMet] = useState("6.0");
  const [newExInstructions, setNewExInstructions] = useState("");

  // Filtered exercises for manager catalog
  const filteredExercises = exercises.filter((ex) => {
    const matchesCat = selectedCategory === "All" || (ex.category || "").toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = !searchQuery || (ex.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ex.equipment || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ex.targetMuscle || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreateExercise = async (e) => {
    e.preventDefault();
    if (!newExName.trim()) return;

    await addGymExercise({
      name: newExName.trim(),
      category: newExCategory,
      equipment: newExEquipment.trim() || "Gym Free Weights",
      targetMuscle: newExTarget.trim() || newExCategory,
      metValue: Number(newExMet) || 6.0,
      caloriesPerSet: (Number(newExMet) || 6.0) * 1.3,
      instructions: newExInstructions.trim(),
    });

    // Reset form
    setNewExName("");
    setNewExEquipment("");
    setNewExTarget("");
    setNewExInstructions("");
    setAddModalOpen(false);
  };

  // Analytics data
  const categoryCounts = workouts.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const categoryChartData = Object.keys(categoryCounts).map((cat) => ({
    name: cat,
    sessions: categoryCounts[cat],
  }));

  const COLORS = ["#3B82F6", "#22C55E", "#F59E0B", "#EC4899", "#8B5CF6", "#06B6D4"];

  const hourData = [
    { hour: "6-8 AM", count: 18 },
    { hour: "8-10 AM", count: 12 },
    { hour: "12-2 PM", count: 8 },
    { hour: "4-6 PM", count: 22 },
    { hour: "6-8 PM", count: 34 },
    { hour: "8-10 PM", count: 15 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 text-[10px] font-black tracking-wider text-purple-400 uppercase">
              Manager Controls
            </span>
            <span className="text-xs text-slate-500">•</span>
            <span className="text-xs font-semibold text-slate-400">Database Synced</span>
          </div>
          <h1 className="text-xl font-black text-white mt-1">Gym Exercises & Workout Management</h1>
          <p className="text-xs text-slate-400">
            Configure exercises available in the gym. Members pick these from dropdowns to track sets and calculate calories burned.
          </p>
        </div>

        {/* View Switcher & Action */}
        <div className="flex items-center gap-2">
          <div className="rounded-xl border border-white/10 bg-[#141414] p-1 flex text-xs font-semibold">
            <button
              onClick={() => setActiveTab("catalog")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
                activeTab === "catalog"
                  ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Dumbbell className="h-3.5 w-3.5" />
              <span>Exercise Catalog ({exercises.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
                activeTab === "analytics"
                  ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <BarChart2 className="h-3.5 w-3.5" />
              <span>Workout Analytics</span>
            </button>
          </div>

          {activeTab === "catalog" && (
            <button
              onClick={() => setAddModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Exercise</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: EXERCISE CATALOG (MANAGER ENTERED IN DATABASE) */}
      {activeTab === "catalog" && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search exercise name, equipment, or muscle group..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#181818] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? "border-blue-500 bg-blue-600/20 text-blue-400"
                      : "border-white/5 bg-[#181818] text-slate-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Exercise Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map((ex) => (
              <div
                key={ex.id}
                className="group relative rounded-2xl border border-white/10 bg-[#141416] p-4 hover:border-white/20 transition-all hover:shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 text-[10px] font-black text-blue-400 uppercase">
                      {ex.category}
                    </span>
                    <button
                      onClick={() => {
                        if (confirm(`Remove exercise "${ex.name}" from gym catalog?`)) {
                          deleteGymExercise(ex.id);
                        }
                      }}
                      className="text-slate-600 hover:text-red-400 p-1 rounded-lg transition-colors"
                      title="Delete Exercise"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-2.5">{ex.name}</h3>

                  <div className="mt-2 space-y-1 text-xs">
                    {ex.equipment && (
                      <p className="text-slate-400 flex items-center gap-1.5 text-[11px]">
                        <span className="text-slate-500">⚙️ Equipment:</span>
                        <span className="text-slate-200 font-medium">{ex.equipment}</span>
                      </p>
                    )}
                    {ex.targetMuscle && (
                      <p className="text-slate-400 flex items-center gap-1.5 text-[11px]">
                        <span className="text-slate-500">🎯 Target:</span>
                        <span className="text-slate-300">{ex.targetMuscle}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1 text-orange-400 font-semibold">
                    <Flame className="h-3.5 w-3.5" />
                    <span>~{ex.metValue || 6.0} MET Rate</span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    Available in Dropdown
                  </span>
                </div>
              </div>
            ))}
          </div>

          {filteredExercises.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#121212] p-12 text-center text-xs">
              <Dumbbell className="mx-auto h-8 w-8 text-slate-600 mb-2" />
              <p className="font-bold text-white">No exercises match your filter</p>
              <p className="mt-1 text-slate-500">Click "+ Add Exercise" above to add new gym exercises to the database.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEMBER ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category breakdown */}
            <div className="rounded-2xl border border-white/10 bg-[#121212] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Dumbbell className="h-4 w-4 text-blue-400" /> Muscle Category Breakdown
                </h3>
                <span className="text-[11px] text-slate-500">{workouts.length} Total Sessions</span>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={50}
                      dataKey="sessions"
                      paddingAngle={4}
                    >
                      {categoryChartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#18181B", borderRadius: "10px", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px]">
                {categoryChartData.map((entry, idx) => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-slate-300">{entry.name} ({entry.sessions})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Peak Training Hours */}
            <div className="rounded-2xl border border-white/10 bg-[#121212] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Clock className="h-4 w-4 text-emerald-400" /> Active Gym Hours Heatmap
                </h3>
                <span className="rounded-lg bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  Peak: 6:00 - 8:00 PM
                </span>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourData}>
                    <XAxis dataKey="hour" stroke="#71717A" fontSize={11} tickLine={false} />
                    <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#18181B", borderRadius: "10px", fontSize: "12px" }} />
                    <Bar dataKey="count" fill="#22C55E" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Member Workout Feed */}
          <div className="rounded-2xl border border-white/10 bg-[#121212] p-5">
            <h3 className="text-sm font-bold text-white mb-4">Recent Member Workout Logs (Calories Burned Outcome)</h3>
            <div className="divide-y divide-white/5">
              {workouts.map((log) => {
                const member = members.find((m) => m.id === log.userId || m.uid === log.userId);
                return (
                  <div key={log.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                    <div className="flex items-start gap-3">
                      <img
                        src={member?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(member?.name || "Member")}&background=2563eb&color=fff`}
                        alt="Member"
                        className="h-10 w-10 rounded-full object-cover border border-white/10"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{member?.name || "Member"}</span>
                          <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-400">
                            {log.category} Session
                          </span>
                        </div>
                        <p className="mt-1 text-slate-400 text-[11px]">
                          🕒 {log.startTime || "07:30 AM"} • {log.durationMinutes || 45} mins • {log.totalSets || (log.exercises || []).length * 4} sets
                        </p>
                        <p className="mt-0.5 text-slate-500 text-[10px]">
                          {(log.exercises || []).map((ex) => `${ex.name} (${ex.sets || 3} sets)`).join(" • ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div className="rounded-xl border border-orange-500/30 bg-orange-950/20 px-3 py-1.5 text-center">
                        <span className="text-[10px] text-orange-400 font-bold block uppercase">Outcome</span>
                        <span className="font-black text-orange-300 text-sm flex items-center gap-1 justify-center">
                          🔥 {log.caloriesBurned ? `${log.caloriesBurned.toLocaleString()} kcal` : "380 kcal"}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {log.date}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW GYM EXERCISE (SAVED TO FIRESTORE) */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Add Gym Exercise</h3>
                  <p className="text-[11px] text-slate-400">Stores directly to Firestore database for member dropdowns</p>
                </div>
              </div>
              <button
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExercise} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Exercise Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Incline Dumbbell Press"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#181818] px-3.5 py-2.5 text-white font-bold outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Target Category *</label>
                  <select
                    value={newExCategory}
                    onChange={(e) => setNewExCategory(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#181818] px-3 py-2 text-white font-semibold outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Calorie Intensity (MET)</label>
                  <select
                    value={newExMet}
                    onChange={(e) => setNewExMet(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#181818] px-3 py-2 text-white font-semibold outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="4.5">Light Isolation (4.5 MET)</option>
                    <option value="6.0">Moderate Compound (6.0 MET)</option>
                    <option value="7.5">Heavy Compound (7.5 MET)</option>
                    <option value="9.0">High Intensity Cardio (9.0 MET)</option>
                    <option value="11.5">Sprint / Anaerobic HIIT (11.5 MET)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Required Equipment</label>
                <input
                  type="text"
                  placeholder="e.g. Olympic Flat Bench & Barbell"
                  value={newExEquipment}
                  onChange={(e) => setNewExEquipment(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#181818] px-3.5 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Target Muscle Group</label>
                <input
                  type="text"
                  placeholder="e.g. Upper Pectorals, Anterior Deltoids"
                  value={newExTarget}
                  onChange={(e) => setNewExTarget(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#181818] px-3.5 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Instructions / Coaching Notes</label>
                <textarea
                  rows="2"
                  placeholder="Optional coaching cues (e.g. Keep shoulder blades retracted, 45 degree elbow angle)..."
                  value={newExInstructions}
                  onChange={(e) => setNewExInstructions(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#181818] px-3.5 py-2 text-white outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-slate-400 hover:bg-white/5 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
                >
                  <Plus className="h-4 w-4" /> Save to Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
