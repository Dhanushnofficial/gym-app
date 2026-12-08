import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  HeartPulse, 
  Droplets, 
  Plus, 
  Minus, 
  Utensils, 
  TrendingDown, 
  Save, 
  CheckCircle2 
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip 
} from "recharts";

export default function UserBodyStats() {
  const { 
    bodyStats, 
    logBodyStat, 
    waterGlasses, 
    incrementWater, 
    decrementWater, 
    mealNotes, 
    setMealNotes 
  } = useGymData();

  const [weight, setWeight] = useState("78");
  const [height, setHeight] = useState("178");
  const [bodyFat, setBodyFat] = useState("15");
  const [savedMealNotice, setSavedMealNotice] = useState(false);

  const latest = bodyStats[bodyStats.length - 1] || { weight: 78, bmi: 24.5, bodyFat: 15 };

  const handleAddStat = (e) => {
    e.preventDefault();
    logBodyStat({
      weight,
      height,
      bodyFat,
    });
    alert("Body stats recorded successfully!");
  };

  const handleSaveMeal = () => {
    setSavedMealNotice(true);
    setTimeout(() => setSavedMealNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-white">Body Composition & Nutrition Tracking</h1>
        <p className="text-xs text-slate-400">
          Monitor weight, Body Mass Index (BMI), hydration levels, and daily nutrition notes.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gym-card rounded-2xl p-4 gym-card-hover border-l-4 border-l-blue-500">
          <span className="text-xs text-slate-400">Current Weight</span>
          <div className="mt-2 text-2xl font-black text-white">{latest.weight} kg</div>
          <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingDown className="h-3 w-3" /> Healthy trend
          </span>
        </div>

        <div className="gym-card rounded-2xl p-4 gym-card-hover border-l-4 border-l-emerald-500">
          <span className="text-xs text-slate-400">Body Mass Index (BMI)</span>
          <div className="mt-2 text-2xl font-black text-white">{latest.bmi}</div>
          <span className="text-[11px] text-emerald-400 font-semibold">Normal & Fit range</span>
        </div>

        <div className="gym-card rounded-2xl p-4 gym-card-hover border-l-4 border-l-amber-500">
          <span className="text-xs text-slate-400">Est. Body Fat</span>
          <div className="mt-2 text-2xl font-black text-white">{latest.bodyFat}%</div>
          <span className="text-[11px] text-slate-400">Athletic conditioning</span>
        </div>

        <div className="gym-card rounded-2xl p-4 gym-card-hover border-l-4 border-l-cyan-500">
          <span className="text-xs text-slate-400">Daily Water Intake</span>
          <div className="mt-2 text-2xl font-black text-cyan-400">{waterGlasses} Glasses</div>
          <span className="text-[11px] text-slate-400">~{(waterGlasses * 0.25).toFixed(1)} Liters</span>
        </div>
      </div>

      {/* Weight & BMI Progression Chart */}
      <div className="gym-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-blue-400" /> Weight & BMI Historical Trend
            </h3>
            <p className="text-[11px] text-slate-400">Monthly progress measurements</p>
          </div>
          <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-[11px] font-bold text-blue-400">
            Target: 76 kg
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bodyStats}>
              <XAxis dataKey="date" stroke="#71717A" fontSize={11} tickLine={false} />
              <YAxis domain={["dataMin - 2", "dataMax + 2"]} stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#18181B", borderRadius: "10px", fontSize: "12px" }} />
              <Line type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={3} dot={{ r: 5, fill: "#3B82F6" }} name="Weight (kg)" />
              <Line type="monotone" dataKey="bmi" stroke="#22C55E" strokeWidth={2} strokeDasharray="5 5" name="BMI" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Logging Row: Add Measurement & Water / Meals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Log New Measurement */}
        <div className="gym-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">Record Body Measurement</h3>
          <form onSubmit={handleAddStat} className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Weight (kg) *</label>
                <input
                  required
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Height (cm) *</label>
                <input
                  required
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Body Fat %</label>
                <input
                  type="number"
                  step="0.1"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
            >
              <Save className="h-4 w-4" /> Save Body Metrics
            </button>
          </form>
        </div>

        {/* Daily Water Tracker & Meal Notes */}
        <div className="gym-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Droplets className="h-4 w-4 text-cyan-400" /> Daily Water Tracker
              </h3>
              <span className="text-[11px] text-slate-400">Target: 8-12 Glasses</span>
            </div>

            {/* Interactive Water Counter */}
            <div className="flex items-center justify-center gap-6 rounded-2xl bg-[#161616] p-4 border border-white/5">
              <button
                onClick={decrementWater}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#222] text-white hover:bg-red-500/20 hover:text-red-400 transition-colors"
              >
                <Minus className="h-5 w-5" />
              </button>

              <div className="text-center">
                <span className="text-3xl font-black text-cyan-400">{waterGlasses}</span>
                <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Glasses Logged
                </span>
              </div>

              <button
                onClick={incrementWater}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#222] text-white hover:bg-cyan-500/20 hover:text-cyan-400 transition-colors"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            {/* Meal Notes */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5 text-xs">
                <label className="text-slate-400 flex items-center gap-1.5 font-medium">
                  <Utensils className="h-3.5 w-3.5 text-amber-400" /> Daily Meal & Nutrition Log
                </label>
                {savedMealNotice && (
                  <span className="text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Saved!
                  </span>
                )}
              </div>
              <textarea
                rows={2}
                value={mealNotes}
                onChange={(e) => setMealNotes(e.target.value)}
                placeholder="Log calories, protein shake intake, breakfast, lunch..."
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] p-2.5 text-xs text-white outline-none focus:border-amber-400 resize-none leading-relaxed"
              />
              <button
                onClick={handleSaveMeal}
                className="mt-2 rounded-lg bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10"
              >
                Save Meal Log
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
