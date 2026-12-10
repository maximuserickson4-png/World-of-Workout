// Science-Based Progressive Overload Engine (Double Progression & Volume Overload)
// Tracks session-by-session total volume (Sets × Reps × Weight) for calisthenics, cardio,
// AND any weighted exercise the user prefers to progress via Double Progression instead of 10-5-3-1RM!

import { getTodayKey } from './quests.js';
import { CALISTHENICS_LADDERS } from '../data/exercises.js';
import { roundTo5, estimate1RM, getProgressionIncrement } from './wave.js';

export function isDoubleProgressionExercise(state, ex) {
  if (!ex) return false;
  if (ex.category !== 'weighted') return true;
  return (state.preferences?.doubleProgExercises || []).includes(ex.id);
}

// Record a logged set into the exercise's session log (grouped by calendar day)
export function recordExerciseSessionSet(state, ex, { weight = 0, reps = 0, minutes = 0 }) {
  if (!state.exerciseSessions) state.exerciseSessions = {};
  const list = state.exerciseSessions[ex.id] || [];
  const today = getTodayKey();

  let session = list[0];
  if (!session || session.dateKey !== today) {
    session = {
      dateKey: today,
      date: Date.now(),
      sets: [],
      totalReps: 0,
      totalVolumeLbs: 0,
      totalMinutes: 0,
    };
    list.unshift(session);
  }

  if (ex.category === 'weighted') {
    session.sets.push({ weight, reps });
    session.totalReps += reps;
    session.totalVolumeLbs += weight * reps;
  } else if (ex.category === 'calisthenics') {
    session.sets.push({ reps });
    session.totalReps += reps;
  } else {
    session.sets.push({ minutes });
    session.totalMinutes += minutes;
  }

  state.exerciseSessions[ex.id] = list.slice(0, 250);
  return session;
}

// Compute evidence-based sports-science progressive overload target for an exercise!
export function getScienceOverloadPlan(state, ex) {
  if (!ex) return null;
  const sessions = state.exerciseSessions?.[ex.id] || [];
  const today = getTodayKey();
  const todaySession = sessions[0]?.dateKey === today ? sessions[0] : null;
  const prevSession = todaySession ? sessions[1] : sessions[0];

  // === CALISTHENICS / BODYWEIGHT (Rep + Set Volume Overload) ===
  if (ex.category === 'calisthenics') {
    const ladder = ex.ladderId ? CALISTHENICS_LADDERS[ex.ladderId] : null;
    const lState = ex.ladderId ? state.calisthenics[ex.ladderId] : null;
    const step = ladder ? ladder.steps[lState?.stepIndex || 0] : null;
    const baseReps = lState?.targetReps || ex.defaultReps || 10;

    if (!prevSession || !prevSession.sets.length) {
      return {
        mode: 'Volume Overload',
        lastSummary: 'No previous session logged yet',
        todaySummary: todaySession ? `Today so far: ${todaySession.sets.length} sets · ${todaySession.totalReps} total reps` : null,
        recommendedSets: 3,
        recommendedReps: baseReps,
        recommendedTotal: baseReps * 3,
        headline: `Starter Target: 3 sets × ${baseReps} reps (${baseReps * 3} total)`,
        scienceTip: 'Log 3 working sets today to establish your baseline. Next workout we will apply a sustainable +5–10% volume overload!',
      };
    }

    const prevSets = Math.max(1, prevSession.sets.length);
    const prevTotal = prevSession.totalReps;
    const prevAvgReps = Math.round(prevTotal / prevSets);

    // Sports science rule: target +6% to +10% volume via +1–2 reps per set,
    // OR add +1 set if at 2–3 sets and reps are getting high, OR ascend variation if above masteryReps!
    const mastery = step?.masteryReps || 25;
    let recSets = Math.max(3, prevSets);
    let recReps = prevAvgReps + Math.max(1, Math.round(prevAvgReps * 0.1));
    let scienceTip = 'Micro-Rep Progression (+8–10% total volume): adding 1–2 reps per set drives steady hypertrophy without form breakdown.';

    if (prevAvgReps >= mastery && ladder && (lState?.stepIndex || 0) < ladder.steps.length - 1) {
      recSets = 3;
      recReps = Math.max(5, Math.round(mastery * 0.45));
      scienceTip = `You hit ${prevAvgReps} avg reps (Mastery: ${mastery})! Science recommends mechanical overload: Ascend to the next harder variation in your ladder.`;
    } else if (prevSets < 4 && prevAvgReps >= 18) {
      // Offer adding a 4th set or pushing +2 reps
      recSets = prevSets;
      recReps = prevAvgReps + 2;
      scienceTip = `Strong volume (${prevSets}×${prevAvgReps} = ${prevTotal} total)! Aim for ${recSets}×${recReps} (${recSets * recReps} total) OR add a 4th set at ${prevAvgReps} reps.`;
    }

    return {
      mode: 'Science Rep/Set Overload',
      lastSummary: `Last session (${prevSession.dateKey}): ${prevSets} sets · ${prevTotal} total reps (~${prevAvgReps}/set)`,
      todaySummary: todaySession ? `Today so far: ${todaySession.sets.length} sets · ${todaySession.totalReps} total reps` : null,
      recommendedSets: recSets,
      recommendedReps: recReps,
      recommendedTotal: recSets * recReps,
      headline: `Next Overload Target: ${recSets} sets × ${recReps} reps (${recSets * recReps} total reps)`,
      scienceTip,
    };
  }

  // === WEIGHTED DOUBLE PROGRESSION (8–12 Rep Hypertrophy Model) ===
  if (ex.category === 'weighted') {
    const startW = state.wave.lifts[ex.id]?.targets[1] || ex.default10RM || 95;
    if (!prevSession || !prevSession.sets.length) {
      return {
        mode: 'Double Progression (8–12)',
        lastSummary: 'No previous session logged yet',
        todaySummary: todaySession ? `Today so far: ${todaySession.sets.length} sets · ${todaySession.totalVolumeLbs.toLocaleString()} lbs vol` : null,
        recommendedSets: 3,
        recommendedWeight: startW,
        recommendedReps: 8,
        headline: `Target: 3 sets × 8–12 reps @ ${startW} lbs`,
        scienceTip: 'Double Progression: keep weight steady while climbing from 3×8 to 3×12. Once you hit 12 reps on all 3 sets, add +5 lbs and restart at 3×8!',
      };
    }

    const prevSets = prevSession.sets.length;
    const topWeight = Math.max(...prevSession.sets.map((s) => s.weight || startW));
    const minRepsAtTop = Math.min(...prevSession.sets.map((s) => s.reps || 8));
    const avgReps = Math.round(prevSession.totalReps / Math.max(1, prevSets));

    if (prevSets >= 3 && minRepsAtTop >= 12) {
      const inc = getProgressionIncrement(ex);
      const nextWeight = roundTo5(topWeight + inc);
      return {
        mode: 'Double Progression — LEVEL UP!',
        lastSummary: `Last session: ${prevSets} sets @ ${topWeight} lbs (${prevSession.totalVolumeLbs.toLocaleString()} lbs vol)`,
        todaySummary: todaySession ? `Today so far: ${todaySession.sets.length} sets · ${todaySession.totalVolumeLbs.toLocaleString()} lbs vol` : null,
        recommendedSets: 3,
        recommendedWeight: nextWeight,
        recommendedReps: 8,
        headline: `Weight Progression Unlocked! Move up to ${nextWeight} lbs × 3×8`,
        scienceTip: `You conquered 3×12 at your previous weight! Add +${inc} lbs and build back up across the 8–12 rep hypertrophy window (stop each set 1–2 reps shy of failure).`,
      };
    }

    const nextReps = Math.min(12, avgReps + 1);
    return {
      mode: 'Double Progression (8–12)',
      lastSummary: `Last session: ${prevSets} sets @ ${topWeight} lbs (${prevSession.totalReps} reps · ${prevSession.totalVolumeLbs.toLocaleString()} lbs vol)`,
      todaySummary: todaySession ? `Today so far: ${todaySession.sets.length} sets · ${todaySession.totalVolumeLbs.toLocaleString()} lbs vol` : null,
      recommendedSets: Math.max(3, prevSets),
      recommendedWeight: topWeight,
      recommendedReps: nextReps,
      headline: `Target: 3 sets × ${nextReps} reps @ ${topWeight} lbs (beat ${prevSession.totalReps} total reps)`,
      scienceTip: 'Add +1 rep per set at the same load until all 3 sets reach 12 clean reps, then increase load by +5 lbs.',
    };
  }

  // === CARDIO (10% Rule, applied per WEEK as intended) ===
  const baseMin = state.cardioTargets[ex.id] || ex.defaultTarget || 15;
  const now = Date.now();
  const DAY = 86400000;
  const thisWeek = sessions.filter((se) => now - (se.date || 0) < 7 * DAY).reduce((a, se) => a + (se.totalMinutes || 0), 0);
  const lastWeek = sessions.filter((se) => now - (se.date || 0) >= 7 * DAY && now - (se.date || 0) < 14 * DAY).reduce((a, se) => a + (se.totalMinutes || 0), 0);
  const weeklyTarget = lastWeek > 0 ? Math.min(600, Math.max(baseMin, Math.round(lastWeek * 1.1))) : baseMin * 2;
  const remaining = Math.max(0, weeklyTarget - thisWeek);
  const sessionMin = prevSession ? Math.max(baseMin, prevSession.totalMinutes || 0) : baseMin;
  const recommendedMinutes = remaining > 0 ? Math.min(sessionMin, Math.max(5, remaining)) : sessionMin;
  return {
    mode: '10% Weekly Rule',
    lastSummary: prevSession
      ? `Last session (${prevSession.dateKey}): ${prevSession.totalMinutes} min · Last 7 days: ${thisWeek} min · Prior 7 days: ${lastWeek} min`
      : 'No previous session logged yet',
    todaySummary: todaySession ? `Today so far: ${todaySession.totalMinutes} min` : null,
    recommendedMinutes,
    weeklyTarget,
    weeklyDone: thisWeek,
    headline: remaining > 0
      ? `Weekly goal: ${thisWeek} / ${weeklyTarget} min — ${remaining} min to go`
      : `Weekly goal hit (${thisWeek} / ${weeklyTarget} min)! Extra sessions are a bonus.`,
    scienceTip: lastWeek > 0
      ? 'Grow total weekly minutes by no more than ~10% over the prior week — fitness gains without overuse injury.'
      : 'Building your baseline week. Next week\'s goal will be this week\'s total +10%.',
  };
}

// === SMART REST (Schoenfeld 2016; de Salles 2009) ===
// Heavy low-rep compound work recovers best with 3+ min; moderate/hypertrophy work with ~90–120s.
export function getRecommendedRestSec(ex, reps = 8) {
  if (!ex) return 90;
  if (ex.category === 'cardio') return 0;
  if (ex.category === 'calisthenics') return 90;
  if (reps <= 5) return 180;
  if (ex.prefGroup === 'weighted_compound') return 150;
  return 90;
}

// === WEEKLY HARD SETS PER MUSCLE GROUP (last 7 days) ===
// Evidence: ~10–20 hard sets per muscle group per week maximizes hypertrophy for most lifters
// (Schoenfeld, Ogborn & Krieger 2017 meta-analysis).
export const MUSCLE_GROUP_LABELS = {
  push: 'Push (Chest / Shoulders / Triceps)',
  pull: 'Pull (Back / Biceps)',
  legs: 'Legs (Quads / Glutes)',
  hinge: 'Hinge (Hamstrings / Glutes / Low Back)',
  core: 'Core',
};

export function getWeeklySetsByMuscle(state, getExerciseById, now = Date.now()) {
  const out = { push: 0, pull: 0, legs: 0, hinge: 0, core: 0 };
  const cutoff = now - 7 * 86400000;
  for (const [exId, list] of Object.entries(state.exerciseSessions || {})) {
    const ex = getExerciseById(state, exId);
    if (!ex || ex.category === 'cardio') continue;
    const group = ex.muscleGroup === 'custom' ? null : ex.muscleGroup;
    if (!group || out[group] === undefined) continue;
    for (const se of list) {
      if ((se.date || 0) < cutoff) break;
      out[group] += (se.sets || []).length;
    }
  }
  return out;
}

// Best estimated 1RM per session (oldest → newest) for the progress chart.
export function getE1RMSeries(state, exId) {
  const list = state.exerciseSessions?.[exId] || [];
  const pts = [];
  for (const se of list) {
    let best = 0;
    let bestSet = null;
    for (const set of se.sets || []) {
      const e = estimate1RM(set.weight, set.reps);
      if (e > best) { best = e; bestSet = set; }
    }
    if (best > 0) pts.push({ dateKey: se.dateKey, date: se.date, e1rm: Math.round(best), set: bestSet });
  }
  return pts.reverse();
}
