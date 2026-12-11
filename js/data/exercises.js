// Equipment tags, exercise types, built-in + Custom Exercise helpers, and Calisthenics Progression Ladders

export const EQUIPMENT_OPTIONS = [
  { id: 'bodyweight', name: 'Bodyweight (Always Available)', defaultOn: true, locked: true },
  { id: 'barbell', name: 'Barbell & Squat Rack', defaultOn: true },
  { id: 'dumbbells', name: 'Dumbbells & Bench', defaultOn: true },
  { id: 'pullup_bar', name: 'Pull-up Bar', defaultOn: true },
  { id: 'dip_station', name: 'Dip Station / Rings', defaultOn: false },
  { id: 'cables_machines', name: 'Cables & Gym Machines', defaultOn: false },
  { id: 'kettlebells', name: 'Kettlebells', defaultOn: false },
  { id: 'cardio_gear', name: 'Cardio / Running / Bike / Rower', defaultOn: true },
];

export const EXERCISE_PREFERENCE_GROUPS = [
  { id: 'weighted_compound', label: 'Heavy Barbell / Compound Lifts', category: 'weighted', desc: 'Bench, Squat, Deadlift, Overhead Press, Rows (10→5→3→1RM)' },
  { id: 'weighted_accessory', label: 'Dumbbell, Cable & Hypertrophy Lifts', category: 'weighted', desc: 'Incline DB, RDLs, Curls, Pulldowns, Leg Press (10→5→3→1RM)' },
  { id: 'calisthenics_upper', label: 'Upper Calisthenics Ladders', category: 'calisthenics', desc: 'Pullups, Pushups, Dips with skill-tier progression' },
  { id: 'calisthenics_lower_core', label: 'Lower & Core Calisthenics', category: 'calisthenics', desc: 'Pistol Squats, Lunges, Planks, Hanging Leg Raises' },
  { id: 'cardio_endurance', label: 'Cardio & Conditioning', category: 'cardio', desc: 'Running, Rowing, Cycling, Jump Rope, Incline Walks' },
];

export const CALISTHENICS_LADDERS = {
  pushup_ladder: {
    id: 'pushup_ladder',
    name: 'Pushup Mastery',
    prefGroup: 'calisthenics_upper',
    equipment: 'bodyweight',
    muscleGroup: 'push',
    steps: [
      { id: 'incline_pushup', name: 'Incline Pushups', defaultReps: 10, masteryReps: 20 },
      { id: 'standard_pushup', name: 'Standard Pushups', defaultReps: 10, masteryReps: 25 },
      { id: 'diamond_pushup', name: 'Diamond Pushups', defaultReps: 8, masteryReps: 18 },
      { id: 'archer_pushup', name: 'Archer Pushups', defaultReps: 6, masteryReps: 14 },
      { id: 'weighted_pushup', name: 'Weighted Pushups (Switch to Wave!)', defaultReps: 8, masteryReps: 15, weightedOption: true },
    ],
  },
  pullup_ladder: {
    id: 'pullup_ladder',
    name: 'Pullup Mastery',
    prefGroup: 'calisthenics_upper',
    equipment: 'pullup_bar',
    muscleGroup: 'pull',
    steps: [
      { id: 'negative_pullup', name: 'Negative Pullups', defaultReps: 5, masteryReps: 10 },
      { id: 'assisted_pullup', name: 'Band-Assisted Pullups', defaultReps: 8, masteryReps: 14 },
      { id: 'strict_pullup', name: 'Strict Pullups', defaultReps: 8, masteryReps: 15 },
      { id: 'chest_to_bar', name: 'Chest-to-Bar Pullups', defaultReps: 6, masteryReps: 12 },
      { id: 'weighted_pullup_step', name: 'Weighted Pullups (Elite Tier)', defaultReps: 5, masteryReps: 12, weightedOption: true },
    ],
  },
  dip_ladder: {
    id: 'dip_ladder',
    name: 'Dip Mastery',
    prefGroup: 'calisthenics_upper',
    equipment: 'dip_station',
    muscleGroup: 'push',
    steps: [
      { id: 'bench_dips', name: 'Bench Dips', defaultReps: 10, masteryReps: 20 },
      { id: 'assisted_dips', name: 'Assisted Parallel Dips', defaultReps: 8, masteryReps: 15 },
      { id: 'parallel_dips', name: 'Parallel Bar Dips', defaultReps: 8, masteryReps: 16 },
      { id: 'ring_dips', name: 'Ring / Deep Chest Dips', defaultReps: 6, masteryReps: 14 },
      { id: 'weighted_dips_step', name: 'Weighted Dips (Elite Tier)', defaultReps: 6, masteryReps: 12, weightedOption: true },
    ],
  },
  squat_ladder: {
    id: 'squat_ladder',
    name: 'Bodyweight Leg Mastery',
    prefGroup: 'calisthenics_lower_core',
    equipment: 'bodyweight',
    muscleGroup: 'legs',
    steps: [
      { id: 'air_squat', name: 'Bodyweight Squats', defaultReps: 15, masteryReps: 30 },
      { id: 'bulgarian_bw', name: 'Bulgarian Split Squats (BW)', defaultReps: 10, masteryReps: 20 },
      { id: 'shrimp_squat', name: 'Assisted Pistol Squats', defaultReps: 6, masteryReps: 12 },
      { id: 'pistol_squat', name: 'Full Pistol Squats', defaultReps: 5, masteryReps: 12 },
    ],
  },
  core_ladder: {
    id: 'core_ladder',
    name: 'Core of Iron',
    prefGroup: 'calisthenics_lower_core',
    equipment: 'bodyweight',
    muscleGroup: 'core',
    steps: [
      { id: 'hollow_hold', name: 'Plank / Hollow Hold (reps = 5s)', defaultReps: 8, masteryReps: 18 },
      { id: 'leg_raises_floor', name: 'Lying Leg Raises', defaultReps: 12, masteryReps: 25 },
      { id: 'hanging_knee', name: 'Hanging Knee Raises', defaultReps: 10, masteryReps: 20 },
      { id: 'hanging_leg', name: 'Hanging Leg Raises', defaultReps: 8, masteryReps: 15 },
      { id: 'toes_to_bar', name: 'Toes-to-Bar', defaultReps: 6, masteryReps: 15 },
    ],
  },
};

export const EXERCISES = [
  // === WEIGHTED COMPOUND ===
  { id: 'bench_press', name: 'Barbell Bench Press', category: 'weighted', prefGroup: 'weighted_compound', equipment: 'barbell', muscleGroup: 'push', default10RM: 135, usesBarbell: true },
  { id: 'back_squat', name: 'Barbell Back Squat', category: 'weighted', prefGroup: 'weighted_compound', equipment: 'barbell', muscleGroup: 'legs', default10RM: 165, usesBarbell: true },
  { id: 'deadlift', name: 'Barbell Deadlift', category: 'weighted', prefGroup: 'weighted_compound', equipment: 'barbell', muscleGroup: 'hinge', default10RM: 185, usesBarbell: true },
  { id: 'overhead_press', name: 'Barbell Overhead Press', category: 'weighted', prefGroup: 'weighted_compound', equipment: 'barbell', muscleGroup: 'push', default10RM: 85, usesBarbell: true },
  { id: 'barbell_row', name: 'Barbell Bent-Over Row', category: 'weighted', prefGroup: 'weighted_compound', equipment: 'barbell', muscleGroup: 'pull', default10RM: 115, usesBarbell: true },
  { id: 'weighted_pullup', name: 'Weighted Pullups (Added lbs)', category: 'weighted', prefGroup: 'weighted_compound', equipment: 'pullup_bar', muscleGroup: 'pull', default10RM: 15 },
  { id: 'weighted_dip', name: 'Weighted Dips (Added lbs)', category: 'weighted', prefGroup: 'weighted_compound', equipment: 'dip_station', muscleGroup: 'push', default10RM: 20 },

  // === WEIGHTED ACCESSORY ===
  { id: 'db_bench', name: 'Dumbbell Bench Press (Total lbs)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'push', default10RM: 90 , repRange: [8, 12] },
  { id: 'incline_db', name: 'Incline Dumbbell Press (Total lbs)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'push', default10RM: 80 , repRange: [8, 12] },
  { id: 'db_row', name: 'One-Arm DB Row (per arm)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'pull', default10RM: 50 , repRange: [8, 12] },
  { id: 'db_shoulder', name: 'Dumbbell Shoulder Press (Total lbs)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'push', default10RM: 60 , repRange: [8, 12] },
  { id: 'goblet_squat', name: 'Goblet Squat', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'legs', default10RM: 50 , repRange: [8, 15] },
  { id: 'romanian_dl', name: 'Romanian Deadlift (RDL)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'barbell', muscleGroup: 'hinge', default10RM: 135, usesBarbell: true },
  { id: 'barbell_curl', name: 'Barbell / EZ-Bar Curl', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'barbell', muscleGroup: 'pull', default10RM: 65, usesBarbell: true , repRange: [10, 15] },
  { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (per DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'pull', default10RM: 25, perHand: true , repRange: [10, 15] },
  { id: 'lat_pulldown', name: 'Lat Pulldown', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'cables_machines', muscleGroup: 'pull', default10RM: 110 , repRange: [8, 12] },
  { id: 'cable_row', name: 'Seated Cable Row', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'cables_machines', muscleGroup: 'pull', default10RM: 110 , repRange: [8, 12] },
  { id: 'leg_press', name: 'Leg Press', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'cables_machines', muscleGroup: 'legs', default10RM: 225 , repRange: [10, 15] },
  // Dumbbell staples (weights are PER DUMBBELL; volume counts both hands)
  { id: 'db_ohp_standing', name: 'Standing DB Overhead Press (per DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'push', default10RM: 30, perHand: true, repRange: [8, 12] },
  { id: 'db_tricep_ext', name: 'DB Overhead Triceps Extension (1 DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'push', default10RM: 30, repRange: [10, 15], isolation: true },
  { id: 'db_curl', name: 'Dumbbell Curl (per DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'pull', default10RM: 25, perHand: true, repRange: [10, 15], isolation: true },
  { id: 'db_row_2arm', name: 'Bent-Over DB Row (per DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'pull', default10RM: 40, perHand: true, repRange: [8, 12] },
  { id: 'db_rdl', name: 'Dumbbell Romanian Deadlift (per DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'hinge', default10RM: 45, perHand: true, repRange: [8, 12] },
  { id: 'db_lateral_raise', name: 'DB Lateral Raise (per DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'push', default10RM: 15, perHand: true, repRange: [12, 20], isolation: true },
  { id: 'db_split_squat', name: 'DB Bulgarian Split Squat (per DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'legs', default10RM: 25, perHand: true, repRange: [8, 12] },
  { id: 'kb_swing', name: 'Kettlebell Swings', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'kettlebells', muscleGroup: 'hinge', default10RM: 35 , repRange: [12, 20] },

  // === CALISTHENICS ===
  { id: 'pushup_ladder', name: 'Pushups (Ladder)', category: 'calisthenics', prefGroup: 'calisthenics_upper', equipment: 'bodyweight', muscleGroup: 'push', ladderId: 'pushup_ladder' },
  { id: 'pullup_ladder', name: 'Pullups (Ladder)', category: 'calisthenics', prefGroup: 'calisthenics_upper', equipment: 'pullup_bar', muscleGroup: 'pull', ladderId: 'pullup_ladder' },
  { id: 'dip_ladder', name: 'Dips (Ladder)', category: 'calisthenics', prefGroup: 'calisthenics_upper', equipment: 'dip_station', muscleGroup: 'push', ladderId: 'dip_ladder' },
  { id: 'squat_ladder', name: 'Bodyweight Legs (Ladder)', category: 'calisthenics', prefGroup: 'calisthenics_lower_core', equipment: 'bodyweight', muscleGroup: 'legs', ladderId: 'squat_ladder' },
  { id: 'core_ladder', name: 'Core of Iron (Ladder)', category: 'calisthenics', prefGroup: 'calisthenics_lower_core', equipment: 'bodyweight', muscleGroup: 'core', ladderId: 'core_ladder' },

  // === CORE (simple, effective ab work) ===
  { id: 'dead_bug', name: 'Dead Bugs (each side = 1)', category: 'calisthenics', prefGroup: 'calisthenics_lower_core', equipment: 'bodyweight', muscleGroup: 'core', defaultReps: 10 },
  { id: 'plank_hold', name: 'Plank Hold', category: 'calisthenics', prefGroup: 'calisthenics_lower_core', equipment: 'bodyweight', muscleGroup: 'core', defaultReps: 30, repsLabel: 'seconds' },
  { id: 'side_plank', name: 'Side Plank (per side)', category: 'calisthenics', prefGroup: 'calisthenics_lower_core', equipment: 'bodyweight', muscleGroup: 'core', defaultReps: 20, repsLabel: 'seconds' },
  { id: 'db_weighted_crunch', name: 'DB Weighted Crunch (1 DB)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'core', default10RM: 20, repRange: [10, 15], isolation: true },
  { id: 'db_russian_twist', name: 'DB Russian Twist (1 DB, total reps)', category: 'weighted', prefGroup: 'weighted_accessory', equipment: 'dumbbells', muscleGroup: 'core', default10RM: 15, repRange: [16, 30], isolation: true },

  // === CARDIO ===
  { id: 'running', name: 'Run / Jog', category: 'cardio', prefGroup: 'cardio_endurance', equipment: 'cardio_gear', muscleGroup: 'conditioning', unit: 'min', defaultTarget: 20 },
  { id: 'rowing', name: 'Rowing Machine', category: 'cardio', prefGroup: 'cardio_endurance', equipment: 'cardio_gear', muscleGroup: 'conditioning', unit: 'min', defaultTarget: 15 },
  { id: 'cycling', name: 'Cycling / Stationary Bike', category: 'cardio', prefGroup: 'cardio_endurance', equipment: 'cardio_gear', muscleGroup: 'conditioning', unit: 'min', defaultTarget: 25 },
  { id: 'incline_walk', name: 'Incline Walk / Ruck', category: 'cardio', prefGroup: 'cardio_endurance', equipment: 'bodyweight', muscleGroup: 'conditioning', unit: 'min', defaultTarget: 25 },
  { id: 'jump_rope', name: 'Jump Rope / HIIT Intervals', category: 'cardio', prefGroup: 'cardio_endurance', equipment: 'bodyweight', muscleGroup: 'conditioning', unit: 'min', defaultTarget: 12 },
];

export const EXERCISE_MAP = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export function getAllExercises(state) {
  return [...EXERCISES, ...(state?.customExercises || [])];
}

export function getExerciseById(state, id) {
  return (state?.customExercises || []).find((e) => e.id === id) || EXERCISE_MAP[id] || null;
}

export function getAvailableExercises(equipmentList, state = null, includeHidden = false) {
  const eq = new Set(['bodyweight', ...(equipmentList || [])]);
  const hidden = new Set(includeHidden ? [] : (state?.preferences?.hiddenExercises || []));
  const all = state ? getAllExercises(state) : EXERCISES;
  return all.filter((ex) => (ex.isCustom || eq.has(ex.equipment)) && !hidden.has(ex.id));
}

// Barbell Plate Calculator: returns plates PER SIDE for a given target weight (lbs)
export function calculateBarbellPlates(totalLbs, barWeight = 45) {
  const target = Number(totalLbs) || 0;
  const bar = Number(barWeight) || 0;
  if (target <= bar) {
    return { platesPerSide: [], achieved: bar, remainder: 0, barWeight: bar };
  }
  const availablePlates = [45, 35, 25, 10, 5, 2.5];
  let perSide = (target - bar) / 2;
  const platesPerSide = [];
  for (const p of availablePlates) {
    while (perSide >= p - 0.001) {
      platesPerSide.push(p);
      perSide -= p;
    }
  }
  const loadedPerSide = platesPerSide.reduce((s, v) => s + v, 0);
  const achieved = bar + loadedPerSide * 2;
  return {
    platesPerSide,
    achieved,
    remainder: Math.round((target - achieved) * 10) / 10,
    barWeight: bar,
  };
}

// Every weighted exercise defaults to rep-range (double) progression except barbell compounds,
// which use the Training-Max wave. Exercises can still be switched in the roster.
export const DEFAULT_DOUBLE_PROG_IDS = EXERCISES
  .filter((e) => e.category === 'weighted' && !(e.prefGroup === 'weighted_compound' && e.usesBarbell))
  .map((e) => e.id);

export function getRepRange(ex) {
  if (ex?.repRange) return ex.repRange;
  return ex?.isolation ? [10, 15] : [8, 12];
}

// Volume multiplier: per-dumbbell exercises move twice the listed weight
export function volumeMult(ex) {
  return ex?.perHand ? 2 : 1;
}

export function repsLabel(ex) {
  return ex?.repsLabel || 'reps';
}
