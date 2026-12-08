export const DEFAULT_EXERCISES = [
  // Chest
  { id: "ex-chest-01", name: "Barbell Bench Press", category: "Chest", equipment: "Olympic Flat Bench Press", metValue: 6.0, caloriesPerSet: 8.5, targetMuscle: "Pectorals, Triceps, Anterior Delts" },
  { id: "ex-chest-02", name: "Incline Dumbbell Press", category: "Chest", equipment: "Adjustable Incline Bench", metValue: 5.8, caloriesPerSet: 8.0, targetMuscle: "Upper Chest, Front Delts" },
  { id: "ex-chest-03", name: "Cable Chest Flyes", category: "Chest", equipment: "Dual Adjustable Pulley", metValue: 5.0, caloriesPerSet: 7.0, targetMuscle: "Sternal Chest, Peak Contraction" },
  { id: "ex-chest-04", name: "Chest Press Machine", category: "Chest", equipment: "Chest Press Machine", metValue: 5.2, caloriesPerSet: 7.2, targetMuscle: "Pectoralis Major" },
  { id: "ex-chest-05", name: "Dips / Weighted Dips", category: "Chest", equipment: "Parallel Dip Bars", metValue: 6.5, caloriesPerSet: 9.0, targetMuscle: "Lower Chest & Triceps" },

  // Back
  { id: "ex-back-01", name: "Barbell Deadlift", category: "Back", equipment: "Olympic Barbell & Bumper Plates", metValue: 7.5, caloriesPerSet: 11.0, targetMuscle: "Latissimus, Erector Spinae, Glutes" },
  { id: "ex-back-02", name: "Lat Pulldown", category: "Back", equipment: "Lat Pulldown Station", metValue: 5.2, caloriesPerSet: 7.5, targetMuscle: "Lats & Biceps" },
  { id: "ex-back-03", name: "Seated Cable Row", category: "Back", equipment: "Cable Row Station", metValue: 5.5, caloriesPerSet: 8.0, targetMuscle: "Rhomboids, Middle Traps, Lats" },
  { id: "ex-back-04", name: "Barbell Bent-Over Row", category: "Back", equipment: "Olympic Barbell", metValue: 6.2, caloriesPerSet: 9.0, targetMuscle: "Upper & Middle Back" },
  { id: "ex-back-05", name: "Pull-ups / Chin-ups", category: "Back", equipment: "Rig / Pull-up Bar", metValue: 6.8, caloriesPerSet: 9.5, targetMuscle: "Lats, Teres Major, Biceps" },

  // Legs
  { id: "ex-legs-01", name: "Barbell Back Squat", category: "Legs", equipment: "Olympic Squat Rack", metValue: 7.5, caloriesPerSet: 11.5, targetMuscle: "Quadriceps, Glutes, Hamstrings" },
  { id: "ex-legs-02", name: "Leg Press Machine", category: "Legs", equipment: "45° Commercial Leg Press", metValue: 6.5, caloriesPerSet: 9.5, targetMuscle: "Quadriceps & Glute Drive" },
  { id: "ex-legs-03", name: "Romanian Deadlift (RDL)", category: "Legs", equipment: "Barbell / Heavy Dumbbells", metValue: 6.0, caloriesPerSet: 9.0, targetMuscle: "Hamstrings & Posterior Chain" },
  { id: "ex-legs-04", name: "Leg Extension", category: "Legs", equipment: "Leg Extension Machine", metValue: 4.8, caloriesPerSet: 6.5, targetMuscle: "Isolated Quadriceps" },
  { id: "ex-legs-05", name: "Lying Hamstring Curl", category: "Legs", equipment: "Hamstring Curl Station", metValue: 4.8, caloriesPerSet: 6.5, targetMuscle: "Biceps Femoris / Hamstrings" },

  // Shoulders
  { id: "ex-shld-01", name: "Overhead Military Press", category: "Shoulders", equipment: "Olympic Barbell", metValue: 6.0, caloriesPerSet: 8.5, targetMuscle: "Anterior & Lateral Deltoids" },
  { id: "ex-shld-02", name: "Dumbbell Lateral Raises", category: "Shoulders", equipment: "Dumbbell Rack", metValue: 4.5, caloriesPerSet: 6.0, targetMuscle: "Lateral Deltoid Hypertrophy" },
  { id: "ex-shld-03", name: "Seated Dumbbell Shoulder Press", category: "Shoulders", equipment: "Adjustable Bench", metValue: 5.5, caloriesPerSet: 7.5, targetMuscle: "Full Shoulder Girdle" },
  { id: "ex-shld-04", name: "Cable Face Pulls", category: "Shoulders", equipment: "Dual Adjustable Pulley", metValue: 4.8, caloriesPerSet: 6.5, targetMuscle: "Rear Delts & Rotator Cuff" },

  // Arms
  { id: "ex-arms-01", name: "EZ-Bar Bicep Curls", category: "Arms", equipment: "EZ-Curl Bar", metValue: 4.8, caloriesPerSet: 6.5, targetMuscle: "Biceps Brachii" },
  { id: "ex-arms-02", name: "Tricep Cable Pushdown", category: "Arms", equipment: "Dual Cable Station", metValue: 4.8, caloriesPerSet: 6.5, targetMuscle: "Triceps Lateral & Medial Head" },
  { id: "ex-arms-03", name: "Incline Dumbbell Hammer Curls", category: "Arms", equipment: "Incline Bench", metValue: 4.5, caloriesPerSet: 6.0, targetMuscle: "Brachialis & Forearms" },
  { id: "ex-arms-04", name: "Skull Crushers", category: "Arms", equipment: "EZ Bar / Flat Bench", metValue: 5.0, caloriesPerSet: 7.0, targetMuscle: "Triceps Long Head" },

  // Core
  { id: "ex-core-01", name: "Hanging Leg Raises", category: "Core", equipment: "Pull-up Rig", metValue: 5.5, caloriesPerSet: 7.0, targetMuscle: "Lower Rectus Abdominis" },
  { id: "ex-core-02", name: "Ab Roller Wheel Rollouts", category: "Core", equipment: "Ab Roller & Floor Mat", metValue: 5.5, caloriesPerSet: 7.0, targetMuscle: "Core Stability & Upper Abs" },
  { id: "ex-core-03", name: "Cable High-to-Low Woodchops", category: "Core", equipment: "Cable Station", metValue: 5.0, caloriesPerSet: 6.5, targetMuscle: "Obliques & Rotational Core" },

  // Cardio
  { id: "ex-card-01", name: "Treadmill High Incline Walk", category: "Cardio", equipment: "Commercial Treadmill 9000X", metValue: 8.0, caloriesPerSet: 12.0, targetMuscle: "Cardiovascular, Glutes, Calves" },
  { id: "ex-card-02", name: "Assault AirBike Sprints (HIIT)", category: "Cardio", equipment: "Assault AirBike Pro", metValue: 11.5, caloriesPerSet: 16.0, targetMuscle: "Full Body Anaerobic Conditioning" },
  { id: "ex-card-03", name: "Rowing Machine Intervals", category: "Cardio", equipment: "Concept2 Rower", metValue: 9.0, caloriesPerSet: 13.0, targetMuscle: "Cardio, Upper Back, Legs" },

  // Full Body
  { id: "ex-fb-01", name: "Kettlebell Swings", category: "Full Body", equipment: "Cast Iron Kettlebells", metValue: 8.5, caloriesPerSet: 12.0, targetMuscle: "Posterior Chain & Core" },
  { id: "ex-fb-02", name: "Barbell Clean & Jerk", category: "Full Body", equipment: "Olympic Barbell & Bumper Plates", metValue: 9.0, caloriesPerSet: 14.0, targetMuscle: "Full Body Power" },
];

/**
 * Calculates estimated calories burned for a workout session
 * Based on MET (Metabolic Equivalent of Task), workout duration, set count, and bodyweight.
 *
 * @param {Object} params
 * @param {Array} params.exercises - List of exercises with { name, sets, reps, category, metValue }
 * @param {number} params.durationMinutes - Total duration of the workout in minutes
 * @param {number} [params.userWeightKg=75] - User bodyweight in kg (default 75kg)
 * @returns {number} Estimated calories burned (kcal)
 */
export function calculateWorkoutCalories({ exercises = [], durationMinutes = 45, userWeightKg = 75 }) {
  if (!exercises.length) return 0;

  // Calculate average MET for the exercises performed
  const totalMet = exercises.reduce((acc, ex) => {
    const met = ex.metValue || 6.0;
    const sets = Number(ex.sets) || 3;
    return acc + (met * sets);
  }, 0);

  const totalSets = exercises.reduce((acc, ex) => acc + (Number(ex.sets) || 3), 0);
  const avgMet = totalSets > 0 ? (totalMet / totalSets) : 6.0;

  // Standard MET formula: Calories/min = (MET * 3.5 * weightKg) / 200
  const duration = Math.max(1, Number(durationMinutes) || 45);
  const weight = Math.max(40, Number(userWeightKg) || 75);
  const baseBurnFromTime = ((avgMet * 3.5 * weight) / 200) * duration;

  // Additional anaerobic workload per set performed (~4.5 kcal per set)
  const setBonus = totalSets * 4.5;

  return Math.round(baseBurnFromTime + setBonus);
}

