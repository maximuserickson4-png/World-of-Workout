// Journal statistics: daily / weekly / monthly totals, strength gained, body weight, streaks.

import { getExerciseById, volumeMult } from '../data/exercises.js';
import { estimate1RM } from './wave.js';

const DAY = 86400000;

export function periodRange(kind, offset = 0, now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (kind === 'day') {
    d.setDate(d.getDate() + offset);
    const start = d.getTime();
    return { start, end: start + DAY, label: offset === 0 ? 'Today' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) };
  }
  if (kind === 'week') {
    const dow = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - dow + offset * 7);
    const start = d.getTime();
    const endD = new Date(d); endD.setDate(endD.getDate() + 7);
    return { start, end: endD.getTime(), label: offset === 0 ? 'This Week' : `Week of ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}` };
  }
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  const start = d.getTime();
  const endD = new Date(d); endD.setMonth(endD.getMonth() + 1);
  return { start, end: endD.getTime(), label: offset === 0 ? 'This Month' : d.toLocaleDateString([], { month: 'long', year: 'numeric' }) };
}

function bestOfSession(ex, se) {
  let best = 0;
  for (const st of se.sets || []) {
    const v = ex.category === 'weighted' ? estimate1RM(st.weight, st.reps) : (st.reps || 0);
    if (v > best) best = v;
  }
  return best;
}

export function computePeriodStats(state, start, end) {
  let sets = 0; let reps = 0; let volume = 0; let cardioMin = 0; let holdSec = 0;
  const days = new Set();
  const perExercise = {};
  for (const [exId, list] of Object.entries(state.exerciseSessions || {})) {
    const ex = getExerciseById(state, exId);
    if (!ex) continue;
    for (const se of list) {
      const t = se.date || 0;
      if (t < start || t >= end) continue;
      days.add(se.dateKey);
      const n = (se.sets || []).length;
      if (ex.category === 'cardio') { cardioMin += se.totalMinutes || 0; continue; }
      sets += n;
      if (ex.repsLabel === 'seconds') holdSec += se.totalReps || 0; else reps += se.totalReps || 0;
      if (ex.category === 'weighted') {
        volume += (se.sets || []).reduce((a, st) => a + (st.weight || 0) * (st.reps || 0) * volumeMult(ex), 0);
      }
      perExercise[exId] = (perExercise[exId] || 0) + n;
    }
  }
  let trainedMin = cardioMin;
  for (const h of state.sessionHistory || []) {
    if ((h.startedAt || 0) >= start && (h.startedAt || 0) < end) trainedMin += h.durationMin || 0;
  }
  return { sets, reps, volume: Math.round(volume), cardioMin, holdSec, trainedMin, workouts: days.size, perExercise };
}

// For every exercise trained in [start,end): best in period vs best before it (or first session in period)
export function strengthGains(state, start, end) {
  const out = [];
  for (const [exId, list] of Object.entries(state.exerciseSessions || {})) {
    const ex = getExerciseById(state, exId);
    if (!ex || ex.category === 'cardio') continue;
    const inP = list.filter((se) => (se.date || 0) >= start && (se.date || 0) < end);
    if (!inP.length) continue;
    const before = list.filter((se) => (se.date || 0) < start);
    const bestIn = Math.max(...inP.map((se) => bestOfSession(ex, se)));
    let ref;
    let refLabel;
    if (before.length) { ref = Math.max(...before.map((se) => bestOfSession(ex, se))); refLabel = 'before'; }
    else {
      const oldest = inP[inP.length - 1];
      ref = bestOfSession(ex, oldest);
      refLabel = 'first session';
    }
    const b = state.baselines?.[exId];
    if (!before.length && b && !b.skipped) {
      const bv = ex.category === 'weighted' ? estimate1RM(b.weight, b.reps) : b.reps;
      if (bv > 0) { ref = bv; refLabel = 'baseline'; }
    }
    const pct = ref > 0 ? ((bestIn - ref) / ref) * 100 : 0;
    out.push({ exId, name: ex.name, metric: ex.category === 'weighted' ? 'e1RM' : (ex.repsLabel === 'seconds' ? 'best hold' : 'best reps'), unit: ex.category === 'weighted' ? 'lbs' : (ex.repsLabel === 'seconds' ? 's' : ''), now: Math.round(bestIn), ref: Math.round(ref), refLabel, pct });
  }
  return out.sort((a, b) => b.pct - a.pct);
}

// All-time strength gained: average % across exercises (first session/baseline → best ever)
export function allTimeStrength(state) {
  const gains = strengthGains(state, 0, Date.now() + DAY);
  if (!gains.length) return { avgPct: 0, gains };
  const avgPct = gains.reduce((a, g) => a + g.pct, 0) / gains.length;
  return { avgPct, gains };
}

export function workoutDaysSet(state) {
  const days = new Set();
  for (const h of state.workoutHistory || []) {
    const d = new Date(h.date);
    days.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  }
  return days;
}

export function weeklyGoalStatus(state) {
  const goal = state.preferences.weeklyGoal || 4;
  const days = workoutDaysSet(state);
  const countWeek = (offset) => {
    const { start, end } = periodRange('week', offset);
    let n = 0;
    for (let t = start; t < end; t += DAY) {
      const d = new Date(t);
      if (days.has(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)) n++;
    }
    return n;
  };
  const thisWeek = countWeek(0);
  let weeksInRow = 0;
  for (let off = -1; off > -104; off--) {
    if (countWeek(off) >= goal) weeksInRow++; else break;
  }
  if (thisWeek >= goal) weeksInRow++;
  return { goal, thisWeek, weeksInRow };
}

// Last N days as booleans (for a streak strip)
export function recentDays(state, n = 14) {
  const days = workoutDaysSet(state);
  const out = [];
  const d = new Date(); d.setHours(0, 0, 0, 0);
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d); x.setDate(d.getDate() - i);
    const key = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    out.push({ key, label: x.toLocaleDateString([], { weekday: 'narrow' }), done: days.has(key), today: i === 0 });
  }
  return out;
}

export function addBodyWeight(state, lbs) {
  const v = Math.round((Number(lbs) || 0) * 10) / 10;
  if (v < 50 || v > 800) return false;
  if (!state.body) state.body = { weights: [] };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  // one entry per day: replace today's
  state.body.weights = state.body.weights.filter((w) => w.date < today.getTime());
  state.body.weights.push({ date: Date.now(), lbs: v });
  state.body.weights.sort((a, b) => a.date - b.date);
  return true;
}

export function bodyWeightChange(state, start, end) {
  const ws = state.body?.weights || [];
  const inP = ws.filter((w) => w.date >= start && w.date < end);
  const latest = ws[ws.length - 1] || null;
  if (!inP.length) return { latest, change: null };
  const prior = ws.filter((w) => w.date < start).pop() || inP[0];
  return { latest, change: Math.round((inP[inP.length - 1].lbs - prior.lbs) * 10) / 10 };
}
