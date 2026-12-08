import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useGymData } from "../../context/GymDataContext";
import { 
  Dumbbell, 
  Plus, 
  Flame, 
  TrendingUp, 
  Trophy, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  BarChart2, 
  Image as ImageIcon 
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";

export default function UserWorkoutTracker({ onOpenWorkoutModal }) {
  const { currentUser } = useAuth();
  const { workouts } = useGymData();

  const [activeView, setActiveView] = useState("analytics"); // "analytics" | "history"

  const userWorkouts = workouts
    .filter((w) => w.userId === currentUser?.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Compute Volume Progress over time
  const volumeData = [...userWorkouts]
    .reverse()
    .map((w) => ({
      date: w.date.slice(5),
      volume: w.totalVolume || 0,
      category: w.category,
    }));

  // Detect Personal Records (PRs)
  const personalRecords = {};
  userWorkouts.forEach((w) => {
    (w.exercises || []).forEach((ex) => {
      const weight = Number(ex.weight) || 0;
      if (!personalRecords[ex.name] || weight > personalRecords[ex.name].weight) {
        personalRecords[ex.name] = {
          exercise: ex.name,
          weight: weight,
          reps: ex.reps,
          date: w.date,
        };
      }
    });
  });

  const prList = Object.values(personalRecords).filter((p) => p.weight > 0);

  // Category counts
  const categoryCounts = userWorkouts.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const categoryPieData = Object.keys(categoryCounts).map((cat) => ({
    name: cat,
    value: categoryCounts[cat],
  }));

  const COLORS = ["#3B82F6", "#22C55E", "#F59E0B", "#EC4899", "#8B5CF6", "#06B6D4"];

  // Most trained muscle group
  const mostTrained = Object.keys(categoryCounts).sort(
    (a, b) => categoryCounts[b] - categoryCounts[a]
  )[0] || "Chest";

  const totalVolumeAll = userWorkouts.reduce((sum, w) => sum + (w.totalVolume || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white">Daily Workout Tracker & Performance</h1>
          <p className="text-xs text-slate-400">
            Log exercises, track progressive overload volume, and discover newly detected Personal Records (PRs).
          </p>
        </div>

        <div className="flex gap-2">
          <div className="rounded-xl border border-white/10 bg-[#161616] p-1 flex text-xs font-semibold">
            <button
              onClick={() => setActiveView("analytics")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                activeView === "analytics" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveView("history")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                activeView === "history" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Log History ({userWorkouts.length})
            </button>
          </div>

          <button
            onClick={onOpenWorkoutModal}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
          >
            <Plus className="h-4 w-4" /> Log Session
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gym-card rounded-2xl p-4 gym-card-hover">
          <span className="text-xs text-slate-400">Total Workouts</span>
          <div className="mt-2 text-2xl font-black text-white">{userWorkouts.length} Sessions</div>
          <span className="text-[11px] text-blue-400 font-semibold">Logged & completed</span>
        </div>

        <div className="gym-card rounded-2xl p-4 gym-card-hover">
          <span className="text-xs text-slate-400">Total Weight Lifted</span>
          <div className="mt-2 text-2xl font-black text-emerald-400">
            {Math.round(totalVolumeAll / 1000)} Tons
          </div>
          <span className="text-[11px] text-slate-500">{totalVolumeAll.toLocaleString()} kg total volume</span>
        </div>

        <div className="gym-card rounded-2xl p-4 gym-card-hover">
          <span className="text-xs text-slate-400">Primary Focus</span>
          <div className="mt-2 text-2xl font-black text-amber-400">{mostTrained}</div>
          <span className="text-[11px] text-slate-500">Most targeted category</span>
        </div>

        <div className="gym-card rounded-2xl p-4 gym-card-hover">
          <span className="text-xs text-slate-400">Personal Records</span>
          <div className="mt-2 text-2xl font-black text-purple-400">{prList.length} PRs</div>
          <span className="text-[11px] text-purple-400 font-semibold">Max weight milestones</span>
        </div>
      </div>

      {activeView === "analytics" ? (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Volume Lifted Progression Chart */}
            <div className="lg:col-span-8 gym-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-400" /> Total Volume Progression (kg)
                  </h3>
                  <p className="text-[11px] text-slate-400">Progressive overload measurement over time</p>
                </div>
                <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                  Overload Trend
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={volumeData}>
                    <defs>
                      <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#71717A" fontSize={11} tickLine={false} />
                    <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#18181B", borderRadius: "10px", fontSize: "12px" }} />
                    <Area type="monotone" dataKey="volume" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#volGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Pie */}
            <div className="lg:col-span-4 gym-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-2">Category Split</h3>
              <div className="h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryPieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#18181B", borderRadius: "10px", fontSize: "11px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 space-y-1 text-[11px]">
                {categoryPieData.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-slate-300">{item.name}</span>
                    </div>
                    <span className="font-bold text-white">{item.value} logs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Personal Records Showcase */}
          <div className="gym-card rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="h-5 w-5 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Auto-Detected Personal Records (PRs)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {prList.map((pr, i) => (
                <div key={i} className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{pr.exercise}</span>
                    <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  </div>
                  <div className="mt-2 text-xl font-black text-amber-300">
                    {pr.weight} kg <span className="text-xs text-slate-400 font-normal">x {pr.reps} reps</span>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">Set on {pr.date}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* Detailed History Logs View */
        <div className="space-y-4">
          {userWorkouts.map((workout) => (
            <div key={workout.id} className="gym-card rounded-2xl p-5 border border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-400">
                    {workout.category}
                  </span>
                  <span className="font-bold text-white text-sm">{workout.date}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-black text-emerald-400">
                    {workout.totalVolume?.toLocaleString()} kg Total Volume
                  </span>
                </div>
              </div>

              {/* Exercise Items Table */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {(workout.exercises || []).map((ex, idx) => (
                  <div key={idx} className="rounded-xl bg-[#161616] p-3 text-xs">
                    <span className="font-bold text-white block">{ex.name}</span>
                    <div className="mt-1 flex items-center gap-2 text-slate-400 text-[11px]">
                      <span className="text-blue-400 font-semibold">{ex.sets} sets</span> •
                      <span>{ex.reps} reps</span> •
                      <span className="text-white font-bold">{ex.weight} kg</span>
                    </div>
                    {ex.notes && (
                      <p className="mt-1 text-[10px] text-slate-500 italic">"{ex.notes}"</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Photo attached */}
              {workout.workoutPhoto && (
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-black/40 p-2 border border-white/5">
                  <img
                    src={workout.workoutPhoto}
                    alt="Workout"
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <span className="text-xs text-slate-400">Workout photo verified</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
