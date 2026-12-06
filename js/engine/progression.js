// Science-Based Progressive Overload Engine (Double Progression & Volume Overload)
// Tracks session-by-session total volume (Sets × Reps × Weight) for calisthenics, cardio,
// AND any weighted exercise the user prefers to progress via Double Progression instead of 10-5-3-1RM!

import { getTodayKey } from './quests.js';
import { CALISTHENICS_LADDERS } from '../data/exercises.js';
import { roundTo5 } from './wave.js';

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

  state.exerciseSessions[ex.id] = list.slice(0, 20);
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
      const nextWeight = roundTo5(topWeight + 5);
      return {
        mode: 'Double Progression — LEVEL UP!',
        lastSummary: `Last session: ${prevSets} sets @ ${topWeight} lbs (${prevSession.totalVolumeLbs.toLocaleString()} lbs vol)`,
        todaySummary: todaySession ? `Today so far: ${todaySession.sets.length} sets · ${todaySession.totalVolumeLbs.toLocaleString()} lbs vol` : null,
        recommendedSets: 3,
        recommendedWeight: nextWeight,
        recommendedReps: 8,
        headline: `Weight Progression Unlocked! Move up to ${nextWeight} lbs × 3×8`,
        scienceTip: 'You conquered 3×12 at your previous weight! Add +5 lbs and build back up across the 8–12 rep hypertrophy window.',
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

  // === CARDIO (10% Endurance Rule) ===
  const baseMin = state.cardioTargets[ex.id] || ex.defaultTarget || 15;
  if (!prevSession) {
    return {
      mode: '10% Endurance Rule',
      lastSummary: 'No previous session logged yet',
      todaySummary: todaySession ? `Today so far: ${todaySession.totalMinutes} min` : null,
      recommendedMinutes: baseMin,
      headline: `Baseline Target: ${baseMin} minutes`,
      scienceTip: 'Build aerobic capacity sustainably by increasing duration ~10% per week.',
    };
  }
  const nextMin = Math.min(120, Math.max(prevSession.totalMinutes + 2, Math.round(prevSession.totalMinutes * 1.1)));
  return {
    mode: '10% Endurance Rule',
    lastSummary: `Last session (${prevSession.dateKey}): ${prevSession.totalMinutes} min`,
    todaySummary: todaySession ? `Today so far: ${todaySession.totalMinutes} min` : null,
    recommendedMinutes: nextMin,
    headline: `Next Target: ${nextMin} minutes (+${nextMin - prevSession.totalMinutes} min)`,
    scienceTip: 'The classic 10% aerobic progression rule builds VO2 max while avoiding overuse injury.',
  };
}
