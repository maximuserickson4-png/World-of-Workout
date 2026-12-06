// Shared Global Progressive Overload Wave Engine (in lbs)
// - Hero Level 1–24: 3-Week Foundation Strength Cycle (10 -> 5 -> 3 Reps, no 1RM yet!)
// - Hero Level 25–60: Full 4-Week Cycle (10 -> 5 -> 3 -> 1RM World Buff Raid Boss Week!)

export const WAVE_PHASES = {
  1: {
    week: 1,
    reps: 10,
    label: 'Week 1 — 10-Rep Volume',
    shortLabel: 'W1: 10 Reps',
    encounterMode: 'dungeon',
    desc: 'Build high-rep muscular endurance. Next cycle, this weight jumps to prior cycle\'s 5-rep weight!',
  },
  2: {
    week: 2,
    reps: 5,
    label: 'Week 2 — 5-Rep Strength',
    shortLabel: 'W2: 5 Reps',
    encounterMode: 'dungeon',
    desc: 'Increase weight and hit 5 crisp reps. Next cycle, this becomes prior cycle\'s 3-rep weight.',
  },
  3: {
    week: 3,
    reps: 3,
    label: 'Week 3 — 3-Rep Intensity',
    shortLabel: 'W3: 3 Reps',
    encounterMode: 'dungeon',
    desc: 'Heavy triples building neural strength! (Rolls to next cycle until Lv. 25, then unlocks Week 4 1RM Raids!)',
  },
  4: {
    week: 4,
    reps: 1,
    label: 'Week 4 — 1RM Raid Boss Week (World Buffs!)',
    shortLabel: 'W4: 1RM RAID',
    encounterMode: 'raid',
    desc: 'Unlocks at Hero Level 25! Test your new 1RM with Classic World Buffs (3× Boss Damage & Double Loot).',
  },
};

export function getMaxWaveWeekForLevel(heroLevel) {
  return heroLevel >= 25 ? 4 : 3;
}

export function roundTo5(lbs) {
  const n = Math.max(5, Number(lbs) || 5);
  return Math.round(n / 5) * 5;
}

export function buildInitialLiftWave(base10Lbs) {
  const w10 = roundTo5(base10Lbs);
  const w5 = Math.max(w10 + 5, roundTo5(w10 * 1.15));
  const w3 = Math.max(w5 + 5, roundTo5(w10 * 1.24));
  const w1 = Math.max(w3 + 5, roundTo5(w10 * 1.33));
  return {
    targets: { 1: w10, 2: w5, 3: w3, 4: w1 },
    logged: { 1: null, 2: null, 3: null, 4: null },
    best1RM: w1,
    history: [],
  };
}

// Roll lift to next cycle — works seamlessly for both 3-Week (<Lv.25) and 4-Week (Lv.25+) cycles!
export function rollLiftToNextCycle(liftState, completedCycleNum, hadWeek4 = true) {
  const prev10 = liftState.logged[1]?.weight || liftState.targets[1];
  const prev5 = liftState.logged[2]?.weight || liftState.targets[2];
  const prev3 = liftState.logged[3]?.weight || liftState.targets[3];
  const prev1 = liftState.logged[4]?.weight || liftState.targets[4];

  const didAnyLog = Boolean(liftState.logged[1] || liftState.logged[2] || liftState.logged[3] || liftState.logged[4]);
  if (!didAnyLog) {
    return {
      ...liftState,
      logged: { 1: null, 2: null, 3: null, 4: null },
    };
  }

  const next10 = roundTo5(prev5);
  const next5 = Math.max(next10 + 5, roundTo5(prev3));
  const next3 = hadWeek4
    ? Math.max(next5 + 5, roundTo5(prev1))
    : roundTo5(Math.max(next5 + 5, prev3 + (prev3 >= 165 ? 10 : 5)));
  const next1 = roundTo5(Math.max(next3 + 5, (hadWeek4 ? prev1 : next3) + 10));

  const historyEntry = {
    cycle: completedCycleNum,
    rep10: prev10,
    rep5: prev5,
    rep3: prev3,
    rep1rm: hadWeek4 ? prev1 : null,
    date: Date.now(),
  };

  return {
    targets: { 1: next10, 2: next5, 3: next3, 4: next1 },
    logged: { 1: null, 2: null, 3: null, 4: null },
    best1RM: Math.max(liftState.best1RM || 0, hadWeek4 ? prev1 : Math.round(prev3 * 1.08)),
    history: [historyEntry, ...(liftState.history || [])].slice(0, 20),
  };
}

export function getLiftWaveTarget(state, exerciseId, fallback10RM = 95) {
  const maxW = getMaxWaveWeekForLevel(state.character.level);
  const week = Math.min(state.wave.week, maxW);
  const lift = state.wave.lifts[exerciseId] || buildInitialLiftWave(fallback10RM);
  return {
    week,
    maxWeek: maxW,
    targetReps: WAVE_PHASES[week].reps,
    targetWeight: lift.targets[week],
    loggedThisWeek: lift.logged[week],
    best1RM: lift.best1RM,
    allTargets: lift.targets,
    allLogged: lift.logged,
  };
}
