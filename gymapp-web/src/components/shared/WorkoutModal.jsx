import React, { useState, useMemo, useEffect, useRef } from "react";
import { useGymData } from "../../context/GymDataContext";
import { calculateWorkoutCalories } from "../../data/defaultExercises";
import { X, Plus, Trash2, Dumbbell, Flame, Clock, Play, Square, RotateCcw } from "lucide-react";

const CATEGORIES = [
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
  "Cardio",
  "Full Body",
];

export default function WorkoutModal({ isOpen, onClose, onSave, currentUserId }) {
  const { exercises: availableGymExercises = [] } = useGymData();

  const [category, setCategory] = useState("Chest");
  const [workoutState, setWorkoutState] = useState("idle"); // "idle" | "active" | "ended"
  const [startTime, setStartTime] = useState(() => {
    return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  });
  const [endTime, setEndTime] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    if (workoutState === "active") {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [workoutState]);

  useEffect(() => {
    if (workoutState === "active") {
      setDurationMinutes(Math.max(1, Math.round(elapsedSeconds / 60)));
    }
  }, [elapsedSeconds, workoutState]);

  const formatStopwatch = (totalSec) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleStartWorkout = () => {
    const nowStr = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    setStartTime(nowStr);
    setEndTime("");
    setElapsedSeconds(0);
    setDurationMinutes(1);
    setWorkoutState("active");
  };

  const handleEndWorkout = () => {
    const nowStr = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    setEndTime(nowStr);
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    setDurationMinutes(mins);
    setWorkoutState("ended");
  };

  const handleResetWorkout = () => {
    setWorkoutState("idle");
    setElapsedSeconds(0);
    setStartTime(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }));
    setEndTime("");
  };

  // Available exercises filtered by current category
  const filteredCategoryExercises = useMemo(() => {
    return availableGymExercises.filter(
      (e) => (e.category || "").toLowerCase() === category.toLowerCase()
    );
  }, [availableGymExercises, category]);

  const defaultExerciseName = filteredCategoryExercises[0]?.name || "Barbell Bench Press";

  const [exercises, setExercises] = useState([
    { id: 1, name: "Barbell Bench Press", sets: 4, reps: 10, metValue: 6.0 },
    { id: 2, name: "Incline Dumbbell Press", sets: 3, reps: 12, metValue: 5.8 },
  ]);

  if (!isOpen) return null;

  const addExerciseRow = () => {
    const defaultName = filteredCategoryExercises[0]?.name || "Exercise";
    const matched = availableGymExercises.find((e) => e.name === defaultName);
    setExercises((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: defaultName,
        sets: 3,
        reps: 10,
        metValue: matched?.metValue || 6.0,
      },
    ]);
  };

  const removeExerciseRow = (id) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const updateExerciseField = (id, field, value) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== id) return ex;
        if (field === "name") {
          const matched = availableGymExercises.find((e) => e.name === value);
          return {
            ...ex,
            name: value,
            metValue: matched?.metValue || ex.metValue || 6.0,
          };
        }
        return { ...ex, [field]: value };
      })
    );
  };

  const totalSets = exercises.reduce((acc, ex) => acc + (Number(ex.sets) || 0), 0);

  // Calorie Burned Calculator (Outcome calculation - No weight requirement)
  const caloriesBurned = calculateWorkoutCalories({
    exercises,
    durationMinutes: Number(durationMinutes) || 45,
    userWeightKg: 75,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (exercises.length === 0) return;

    onSave({
      userId: currentUserId,
      category,
      startTime,
      durationMinutes: Number(durationMinutes) || 45,
      totalSets,
      caloriesBurned,
      exercises,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Log Workout & Calculate Calories</h3>
              <p className="text-[11px] text-slate-400">Choose from available gym exercises entered by Manager</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Target Muscle Category */}
          <div>
            <label className="block font-semibold text-slate-400 mb-2">Target Muscle Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-xl border px-3 py-1.5 font-bold transition-all ${
                    category === cat
                      ? "border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "border-white/10 bg-[#1A1A1A] text-slate-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Live Workout Session Timer / Controller */}
          <div className="rounded-2xl border border-white/10 bg-[#161616] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                <Clock className="h-4 w-4 text-blue-400" /> Workout Timer & Session
              </span>
              {workoutState === "active" && (
                <span className="flex items-center gap-1.5 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold text-blue-400 border border-blue-500/30">
                  <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
                  Live Workout Active
                </span>
              )}
              {workoutState === "ended" && (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                  ✓ Session Ended ({durationMinutes}m)
                </span>
              )}
            </div>

            {workoutState === "idle" && (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-bold text-sm">Ready to begin your workout?</div>
                  <div className="text-slate-400 text-[11px]">Hit Start Workout to track live active time.</div>
                </div>
                <button
                  type="button"
                  onClick={handleStartWorkout}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-all"
                >
                  <Play className="h-4 w-4 fill-white" /> Start Workout
                </button>
              </div>
            )}

            {workoutState === "active" && (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Started at: <span className="text-white font-semibold">{startTime}</span></div>
                  <div className="text-3xl font-black text-white font-mono tracking-wider my-0.5">
                    {formatStopwatch(elapsedSeconds)}
                  </div>
                  <div className="text-[11px] text-blue-400 font-semibold">{durationMinutes} mins active</div>
                </div>
                <button
                  type="button"
                  onClick={handleEndWorkout}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 font-bold text-white shadow-lg shadow-red-600/30 hover:bg-red-500 transition-all"
                >
                  <Square className="h-4 w-4 fill-white" /> End Workout
                </button>
              </div>
            )}

            {workoutState === "ended" && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Start</span>
                    <span className="text-white font-bold text-xs">{startTime}</span>
                  </div>
                  <div className="h-6 w-px bg-white/10" />
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">End</span>
                    <span className="text-white font-bold text-xs">{endTime}</span>
                  </div>
                  <div className="h-6 w-px bg-white/10" />
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Duration</span>
                    <span className="text-emerald-400 font-bold text-xs">{durationMinutes} mins</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setWorkoutState("active")}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-slate-300 hover:bg-white/5 text-[11px] font-semibold"
                  >
                    <Play className="h-3 w-3" /> Resume
                  </button>
                  <button
                    type="button"
                    onClick={handleResetWorkout}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-slate-300 hover:bg-white/5 text-[11px] font-semibold"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                </div>
              </div>
            )}

            {/* Manual adjustments row */}
            <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-slate-400 block mb-1">Start Time (Adjust if needed)</label>
                <input
                  type="text"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#202020] px-3 py-1 text-white font-semibold outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-400 block mb-1">Duration Minutes</label>
                <input
                  type="number"
                  min="1"
                  max="300"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) || 1)}
                  className="w-full rounded-lg border border-white/10 bg-[#202020] px-3 py-1 text-white font-semibold outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Exercises Performed (DROPDOWN OF AVAILABLE GYM EXERCISES) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-white">
                Exercises Performed ({totalSets} Sets Total)
              </span>
              <button
                type="button"
                onClick={addExerciseRow}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600/20 border border-blue-500/30 px-2.5 py-1 text-blue-400 hover:bg-blue-600/30 transition-colors font-bold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Exercise
              </button>
            </div>

            <div className="space-y-2.5">
              {exercises.map((ex, index) => (
                <div key={ex.id} className="rounded-xl border border-white/10 bg-[#181818] p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-500 w-4">{index + 1}.</span>

                    {/* Exercise Dropdown (Available in Gym) */}
                    <div className="flex-1">
                      <select
                        value={ex.name}
                        onChange={(e) => updateExerciseField(ex.id, "name", e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#202020] px-3 py-1.5 text-white font-bold outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <optgroup label={`Available in Gym (${category})`}>
                          {filteredCategoryExercises.map((gymEx) => (
                            <option key={gymEx.id || gymEx.name} value={gymEx.name}>
                              {gymEx.name} {gymEx.equipment ? `(${gymEx.equipment})` : ""}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Other Gym Exercises">
                          {availableGymExercises
                            .filter((e) => (e.category || "").toLowerCase() !== category.toLowerCase())
                            .map((gymEx) => (
                              <option key={gymEx.id || gymEx.name} value={gymEx.name}>
                                {gymEx.name} [{gymEx.category}]
                              </option>
                            ))}
                        </optgroup>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeExerciseRow(ex.id)}
                      className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                      title="Remove Exercise"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Sets and Reps (NO WEIGHT FIELD) */}
                  <div className="grid grid-cols-2 gap-3 pl-6">
                    <div>
                      <span className="text-slate-400 block mb-1">Total Sets</span>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={ex.sets}
                        onChange={(e) => updateExerciseField(ex.id, "sets", e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#202020] px-3 py-1 text-white font-bold outline-none text-center"
                      />
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-1">Reps Per Set</span>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={ex.reps}
                        onChange={(e) => updateExerciseField(ex.id, "reps", e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#202020] px-3 py-1 text-white font-bold outline-none text-center"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CALORIE BURNED CALCULATOR OUTCOME BANNER (REPLACES WEIGHT VOLUME) */}
          <div className="rounded-2xl border border-orange-500/30 bg-gradient-to-r from-orange-950/40 via-amber-950/20 to-black p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
                <Flame className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-400 block">
                  Workout Outcome (Calculated)
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white">{caloriesBurned.toLocaleString()}</span>
                  <span className="text-xs font-bold text-orange-300">kcal burned</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Based on {durationMinutes} min session • {totalSets} sets performed
                </span>
              </div>
            </div>

            <div className="text-right hidden sm:block">
              <span className="text-[10px] text-slate-500 block uppercase">Burn Rate</span>
              <span className="text-xs font-bold text-slate-300">
                {durationMinutes > 0 ? (caloriesBurned / durationMinutes).toFixed(1) : 0} kcal/min
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-slate-400 hover:bg-white/5 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 font-bold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 transition-colors"
            >
              💾 Save Workout to Firebase ({caloriesBurned} kcal)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
