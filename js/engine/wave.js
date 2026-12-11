// Shared Global Progressive Overload Wave Engine (in lbs) — Training-Max model
//
// The science, in short:
// - Every wave lift has a Training Max (TM) = ~90% of your estimated 1RM (e1RM).
//   Working off 90% keeps every set submaximal (1–3 reps in reserve), the zone that
//   drives strength + hypertrophy with low injury risk (Helms/Zourdos RIR research, Wendler 5/3/1).
// - Week targets are the classic rep-to-%1RM relationship (Epley) applied to the TM:
//     10 reps ≈ 75% TM · 5 reps ≈ 86% TM · 3 reps ≈ 91% TM · Week 4 tests your full e1RM.
// - Progression is slow and earned: +5 lb (upper) / +10 lb (lower) per cycle ONLY when you hit
//   your targets. Miss → repeat the same TM. Miss two cycles in a row → deload TM by 10% and rebuild.
// - Last set of each week is AMRAP (stop 1–2 reps shy of failure). Strong AMRAPs raise your e1RM,
//   which can pull the TM up faster (capped at +2 increments per cycle).
//
// - Hero Level 1–24: 3-Week cycle (10 → 5 → 3)
// - Hero Level 25–60: 4-Week cycle (10 → 5 → 3 → 1RM test "Raid Boss" week)

export const WAVE_PHASES = {
  1: {
    week: 1,
    reps: 10,
    pctTM: 0.75,
    label: 'Week 1 — 10-Rep Volume',
    shortLabel: 'W1: 10 Reps',
    encounterMode: 'dungeon',
    desc: '3 sets × 10 @ 75% of your Training Max. Last set AMRAP — stop 1–2 reps shy of failure.',
  },
  2: {
    week: 2,
    reps: 5,
    pctTM: 0.857,
    label: 'Week 2 — 5-Rep Strength',
    shortLabel: 'W2: 5 Reps',
    encounterMode: 'dungeon',
    desc: '3 sets × 5 @ ~86% of your Training Max. Last set AMRAP — leave 1–2 reps in the tank.',
  },
  3: {
    week: 3,
    reps: 3,
    pctTM: 0.909,
    label: 'Week 3 — 3-Rep Intensity',
    shortLabel: 'W3: 3 Reps',
    encounterMode: 'dungeon',
    desc: '3 sets × 3 @ ~91% of your Training Max. Crisp, fast reps. (Week 4 1RM test unlocks at Lv. 25.)',
  },
  4: {
    week: 4,
    reps: 1,
    pctTM: 1 / 0.9,
    label: 'Week 4 — 1RM Raid Boss Week (World Buffs!)',
    shortLabel: 'W4: 1RM RAID',
    encounterMode: 'raid',
    desc: 'Work up to a single at your estimated 1RM. Only attempt it if warm-ups feel fast — a miss just holds your TM.',
  },
};

// Lower-body lifts progress twice as fast in absolute terms (bigger muscles, bigger loads).
export const LOWER_BODY_GROUPS = new Set(['legs', 'hinge']);

export function getProgressionIncrement(ex) {
  if (!ex) return 5;
  return LOWER_BODY_GROUPS.has(ex.muscleGroup) && (ex.default10RM || 0) >= 60 ? 10 : 5;
}

export function getMaxWaveWeekForLevel(heroLevel) {
  return heroLevel >= 25 ? 4 : 3;
}

export function roundTo5(lbs) {
  const n = Math.max(5, Number(lbs) || 5);
  return Math.round(n / 5) * 5;
}

// Epley estimated 1RM. Absolute accuracy falls off at high reps, but it stays a consistent trend
// measure, which matters for dumbbell/isolation work done at 10–20 reps. Clamped at 20.
export function estimate1RM(weight, reps) {
  const w = Number(weight) || 0;
  const r = Math.max(1, Math.min(20, Number(reps) || 1));
  if (w <= 0) return 0;
  return r === 1 ? w : w * (1 + r / 30);
}

export function targetsFromTM(tm) {
  return {
    1: roundTo5(tm * WAVE_PHASES[1].pctTM),
    2: roundTo5(tm * WAVE_PHASES[2].pctTM),
    3: roundTo5(tm * WAVE_PHASES[3].pctTM),
    4: roundTo5(tm * WAVE_PHASES[4].pctTM),
  };
}

// base10Lbs = a weight you can lift for ~10 hard reps (your 10RM).
export function buildInitialLiftWave(base10Lbs) {
  const tenRM = roundTo5(base10Lbs);
  const e1rm = estimate1RM(tenRM, 10);
  const tm = roundTo5(e1rm * 0.9);
  return {
    tm,
    targets: targetsFromTM(tm),
    logged: { 1: null, 2: null, 3: null, 4: null },
    best1RM: 0, // heaviest single actually tested
    bestE1RM: Math.round(e1rm), // best estimated 1RM from any logged set
    missStreak: 0,
    history: [],
  };
}

// Bring pre-TM saves onto the new model without changing their week-1 weight much.
export function migrateLiftState(lift, ex) {
  if (!lift) return buildInitialLiftWave(ex?.default10RM || 95);
  if (lift.tm) {
    return { missStreak: 0, bestE1RM: 0, history: [], ...lift, targets: targetsFromTM(lift.tm) };
  }
  const old10 = lift.targets?.[1] || ex?.default10RM || 95;
  const tm = roundTo5(old10 * 1.2);
  return {
    ...lift,
    tm,
    targets: targetsFromTM(tm),
    logged: lift.logged || { 1: null, 2: null, 3: null, 4: null },
    best1RM: lift.best1RM || 0,
    bestE1RM: Math.round(Math.max(estimate1RM(old10, 10), lift.best1RM || 0)),
    missStreak: 0,
    history: lift.history || [],
  };
}

export function setLiftTM(lift, newTM) {
  lift.tm = roundTo5(newTM);
  lift.targets = targetsFromTM(lift.tm);
}

// Merge a logged set into the week's record (best set by e1RM, target hit is sticky).
export function recordWaveSet(lift, week, weight, reps, targetReps, now = Date.now()) {
  const target = lift.targets[week];
  const hit = weight >= target && reps >= targetReps;
  const e1rm = Math.round(estimate1RM(weight, reps));
  const prev = lift.logged[week];
  if (!prev) {
    lift.logged[week] = { weight, reps, e1rm, hitTarget: hit, sets: 1, date: now };
  } else {
    const prevE1 = prev.e1rm || Math.round(estimate1RM(prev.weight, prev.reps));
    const better = e1rm > prevE1;
    lift.logged[week] = {
      weight: better ? weight : prev.weight,
      reps: better ? reps : prev.reps,
      e1rm: Math.max(e1rm, prevE1),
      hitTarget: Boolean(prev.hitTarget || hit),
      sets: (prev.sets || 1) + 1,
      date: now,
    };
  }
  return { hit, e1rm };
}

// Decide next cycle's TM from what actually happened this cycle.
// Returns { lift, outcome: 'progress' | 'hold' | 'deload' | 'untrained', fromTM, toTM }
export function rollLiftToNextCycle(liftState, completedCycleNum, hadWeek4 = true, ex = null) {
  const lift = liftState.tm ? liftState : migrateLiftState(liftState, ex);
  const weeks = hadWeek4 ? [1, 2, 3, 4] : [1, 2, 3];
  const loggedWeeks = weeks.filter((w) => lift.logged[w]);
  const fromTM = lift.tm;
  const emptyLogged = { 1: null, 2: null, 3: null, 4: null };

  if (loggedWeeks.length === 0) {
    return { lift: { ...lift, logged: emptyLogged }, outcome: 'untrained', fromTM, toTM: fromTM };
  }

  const inc = getProgressionIncrement(ex);
  // The 1RM test week is optional: missing a max attempt never counts as a failed cycle.
  const graded = loggedWeeks.filter((w) => w !== 4);
  const missed = graded.some((w) => !lift.logged[w].hitTarget);
  const perfE1RM = Math.max(...loggedWeeks.map((w) => lift.logged[w].e1rm || estimate1RM(lift.logged[w].weight, lift.logged[w].reps)));
  const tested1RM = hadWeek4 && lift.logged[4] ? lift.logged[4].weight : 0;

  let toTM = fromTM;
  let missStreak = lift.missStreak || 0;
  let outcome;
  let reason = '';

  if (graded.length === 0) {
    outcome = 'hold'; // only tested a max — keep TM, but the e1RM still updates below
    reason = 'only the 1RM test was logged';
  } else if (missed) {
    missStreak += 1;
    if (missStreak >= 2) {
      toTM = roundTo5(fromTM * 0.9);
      missStreak = 0;
      outcome = 'deload';
    } else {
      outcome = 'hold';
      reason = 'missed a target — repeat and own it';
    }
  } else if (graded.length < 2) {
    outcome = 'hold'; // not enough evidence from a single week to progress
    reason = 'log at least 2 weeks of the cycle to progress';
  } else {
    missStreak = 0;
    toTM = fromTM + inc;
    // Crushing AMRAPs? Let the TM catch up to 90% of demonstrated strength (max +2 increments).
    const evidenceTM = roundTo5(perfE1RM * 0.9);
    if (evidenceTM > toTM) toTM = Math.min(evidenceTM, fromTM + inc * 2);
    outcome = 'progress';
  }

  const historyEntry = {
    cycle: completedCycleNum,
    tm: fromTM,
    nextTM: toTM,
    outcome,
    rep10: lift.logged[1] ? `${lift.logged[1].weight}×${lift.logged[1].reps}` : null,
    rep5: lift.logged[2] ? `${lift.logged[2].weight}×${lift.logged[2].reps}` : null,
    rep3: lift.logged[3] ? `${lift.logged[3].weight}×${lift.logged[3].reps}` : null,
    rep1rm: tested1RM || null,
    e1rm: Math.round(perfE1RM),
    date: Date.now(),
  };

  return {
    lift: {
      ...lift,
      tm: toTM,
      targets: targetsFromTM(toTM),
      logged: emptyLogged,
      missStreak,
      best1RM: Math.max(lift.best1RM || 0, tested1RM),
      bestE1RM: Math.max(lift.bestE1RM || 0, Math.round(perfE1RM)),
      history: [historyEntry, ...(lift.history || [])].slice(0, 200),
    },
    outcome,
    reason,
    fromTM,
    toTM,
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
    tm: lift.tm,
    loggedThisWeek: lift.logged[week],
    best1RM: lift.best1RM,
    bestE1RM: lift.bestE1RM,
    missStreak: lift.missStreak || 0,
    allTargets: lift.targets,
    allLogged: lift.logged,
  };
}

// Science-based warm-up ramp toward a working weight (barbell lifts).
export function buildWarmupRamp(workWeight, barWeight = 45) {
  const w = Number(workWeight) || 0;
  const bar = Number(barWeight) || 0;
  if (w < Math.max(bar, 45) + 30) return [];
  const steps = [
    { pct: 0, reps: 10 },
    { pct: 0.4, reps: 5 },
    { pct: 0.6, reps: 3 },
    { pct: 0.8, reps: 2 },
  ];
  const out = [];
  for (const s of steps) {
    const wt = s.pct === 0 ? (bar || 45) : roundTo5(Math.max(bar, w * s.pct));
    if (wt >= w) continue;
    if (out.length && out[out.length - 1].weight >= wt) continue;
    out.push({ weight: wt, reps: s.reps });
  }
  return out;
}
