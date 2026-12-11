// Workout Sessions: start a workout (suggested or your own template), log sets one by one,
// every set strikes the boss AND gives an instant profession haul, finish for a loot chest.

import { getAvailableExercises, getExerciseById, volumeMult, CALISTHENICS_LADDERS } from '../data/exercises.js';
import { ITEMS } from '../data/items.js';
import { PROFESSIONS } from '../data/professions.js';
import { getLiftWaveTarget, buildInitialLiftWave, estimate1RM } from './wave.js';
import { getScienceOverloadPlan, isDoubleProgressionExercise } from './progression.js';
import { getTodayKey } from './quests.js';
import { logWorkoutEntry, grantSetHaul, awardCharXp, addItem, registerSeedTemplatesHook } from './gameState.js';

export const SESSION_HISTORY_MAX = 500;

// The routine the player described; seeded as their first template.
export const MY_ROUTINE_IDS = [
  'db_ohp_standing', 'db_tricep_ext', 'db_curl', 'pushup_ladder',
  'db_row_2arm', 'db_rdl', 'goblet_squat', 'dead_bug', 'plank_hold',
];

// 20–25 minute full-body rotation (dumbbells + bodyweight only). Run as circuits: every exercise
// once in a row, rest, repeat for 3 rounds.
export const SEED_TEMPLATES = [
  {
    id: 't_full_a', name: 'Full Body A — Press & Squat', circuit: true, rounds: 3,
    exIds: ['goblet_squat', 'db_ohp_standing', 'db_rdl', 'pushup_ladder', 'db_curl', 'dead_bug'],
    notes: { pushup_ladder: 'Stop 1–2 reps before failure', dead_bug: '10 per side' },
  },
  {
    id: 't_full_b', name: 'Full Body B — Row & Lunge', circuit: true, rounds: 3,
    exIds: ['db_split_squat', 'db_row_2arm', 'db_rdl', 'pushup_ladder', 'db_lateral_raise', 'db_tricep_ext', 'side_plank'],
    notes: { db_split_squat: 'Reps are per leg', db_rdl: 'A bit lighter · 3-second lowering', pushup_ladder: 'Stop 1–2 reps before failure', side_plank: 'Time per side' },
  },
  {
    id: 't_full_c', name: 'Full Body C — Heavy Day', circuit: true, rounds: 3,
    exIds: ['goblet_squat', 'db_row', 'db_ohp_standing', 'db_rdl', 'hammer_curl', 'pushup_ladder', 'db_russian_twist'],
    notes: { goblet_squat: '2-second pause at the bottom', db_row: 'Reps are per arm', pushup_ladder: 'Stop 1–2 reps before failure' },
  },
];

// Add the seeded templates once (a template the player deletes stays deleted)
export function ensureSeedTemplates(state) {
  if (!Array.isArray(state.templates)) state.templates = [];
  const seeded = new Set(state.preferences.seededTemplates || []);
  for (const t of SEED_TEMPLATES) {
    if (seeded.has(t.id)) continue;
    if (!state.templates.some((x) => x.id === t.id)) state.templates.unshift(JSON.parse(JSON.stringify(t)));
    seeded.add(t.id);
  }
  // Keep A, B, C first and in order
  const order = SEED_TEMPLATES.map((t) => t.id);
  state.templates.sort((a, b) => (order.includes(a.id) ? order.indexOf(a.id) : 99) - (order.includes(b.id) ? order.indexOf(b.id) : 99));
  state.preferences.seededTemplates = [...seeded];
}

registerSeedTemplatesHook(ensureSeedTemplates);

// Slots for the suggested workout, in order. First available candidate wins.
const SUGGEST_SLOTS = [
  { key: 'push', group: 'push', ids: ['db_ohp_standing', 'db_shoulder', 'incline_db', 'db_bench', 'overhead_press', 'bench_press', 'pushup_ladder'] },
  { key: 'pull', group: 'pull', ids: ['db_row_2arm', 'db_row', 'pullup_ladder', 'barbell_row', 'cable_row', 'lat_pulldown'] },
  { key: 'legs', group: 'legs', ids: ['goblet_squat', 'db_split_squat', 'back_squat', 'leg_press', 'squat_ladder'] },
  { key: 'hinge', group: 'hinge', ids: ['db_rdl', 'romanian_dl', 'kb_swing', 'deadlift'] },
  { key: 'push2', group: 'push', ids: ['pushup_ladder', 'dip_ladder', 'db_lateral_raise'] },
  { key: 'biceps', group: 'pull', ids: ['db_curl', 'hammer_curl', 'barbell_curl'] },
  { key: 'triceps', group: 'push', ids: ['db_tricep_ext', 'dip_ladder'] },
  { key: 'core', group: 'core', ids: ['dead_bug', 'core_ladder', 'db_weighted_crunch'] },
  { key: 'core2', group: 'core', ids: ['plank_hold', 'side_plank', 'db_russian_twist'] },
];

function recoveringGroups(state, hours = 44) {
  const cutoff = Date.now() - hours * 3600000;
  const groups = new Set();
  for (const h of state.workoutHistory || []) {
    if ((h.date || 0) < cutoff) break;
    const ex = getExerciseById(state, h.exerciseId);
    if (ex && ex.category !== 'cardio' && ex.muscleGroup !== 'core') groups.add(ex.muscleGroup);
  }
  return groups;
}

export function suggestWorkout(state) {
  const avail = new Set(getAvailableExercises(state.preferences.equipment, state, false).map((e) => e.id));
  const recovering = recoveringGroups(state);
  const pick = (respectRecovery) => {
    const out = [];
    for (const slot of SUGGEST_SLOTS) {
      if (respectRecovery && recovering.has(slot.group)) continue;
      const id = slot.ids.find((cand) => avail.has(cand) && !out.includes(cand));
      if (id) out.push(id);
    }
    return out;
  };
  let ids = pick(true);
  const note = ids.length < 5 ? 'Most muscle groups are still recovering — a lighter full-body day is fine.' : (recovering.size ? `Resting ${[...recovering].join(' & ')} (trained in the last ~2 days).` : 'Balanced full-body session.');
  if (ids.length < 5) ids = pick(false);
  return { name: 'Suggested Full Body', exIds: ids, note };
}

// What should the next set be? (weight/reps/minutes + a short note)
export function getSetTarget(state, ex) {
  if (!ex) return null;
  if (ex.category === 'weighted') {
    if (!isDoubleProgressionExercise(state, ex)) {
      const wt = getLiftWaveTarget(state, ex.id, ex.default10RM || 95);
      return { weight: wt.targetWeight, reps: wt.targetReps, note: `Wave W${wt.week}: ${wt.targetReps === 1 ? 'single' : `3×${wt.targetReps}`} @ ${wt.targetWeight} lbs · last set AMRAP` };
    }
    const plan = getScienceOverloadPlan(state, ex);
    return { weight: plan.recommendedWeight, reps: plan.recommendedReps, note: plan.headline, tip: plan.scienceTip, last: plan.lastSummary };
  }
  if (ex.category === 'calisthenics') {
    const plan = getScienceOverloadPlan(state, ex);
    return { reps: plan.recommendedReps, note: plan.headline, last: plan.lastSummary };
  }
  const plan = getScienceOverloadPlan(state, ex);
  return { minutes: plan.recommendedMinutes, note: plan.headline, last: plan.lastSummary };
}

export function startSession(state, exIds, name = 'Workout', { circuit = false, rounds = 3, notes = {} } = {}) {
  const items = exIds
    .map((id) => getExerciseById(state, id))
    .filter(Boolean)
    .map((ex) => ({ exId: ex.id, targetSets: ex.category === 'cardio' ? 1 : (circuit ? rounds : 3), sets: [], note: notes[ex.id] || '' }));
  state.session = {
    id: `s_${Date.now()}`,
    name,
    startedAt: Date.now(),
    items,
    activeIdx: 0,
    circuit: Boolean(circuit),
    rounds,
    totals: { xp: 0, dmg: 0, prs: 0, haul: {}, profXp: 0 },
  };
  return state.session;
}

export function addExerciseToSession(state, exId) {
  if (!state.session) return;
  const ex = getExerciseById(state, exId);
  if (!ex || state.session.items.some((it) => it.exId === exId)) return;
  state.session.items.push({ exId, targetSets: ex.category === 'cardio' ? 1 : 3, sets: [] });
  state.session.activeIdx = state.session.items.length - 1;
}

export function removeExerciseFromSession(state, idx) {
  const s = state.session;
  if (!s || !s.items[idx] || s.items[idx].sets.length) return;
  s.items.splice(idx, 1);
  s.activeIdx = Math.max(0, Math.min(s.activeIdx, s.items.length - 1));
}

// First-time calibration: "I can do W × R" (or skip and learn from the first logged set)
export function setBaseline(state, exId, { weight = 0, reps = 0, skipped = false }) {
  if (!state.baselines) state.baselines = {};
  const ex = getExerciseById(state, exId);
  if (!ex) return;
  if (skipped) { state.baselines[exId] = { skipped: true, date: Date.now() }; return; }
  const r = Math.max(1, Number(reps) || 1);
  const w = Math.max(0, Number(weight) || 0);
  state.baselines[exId] = { weight: w, reps: r, date: Date.now() };
  if (ex.category === 'weighted' && w > 0) {
    const e1 = estimate1RM(w, r);
    const lift = buildInitialLiftWave(e1 / (1 + 10 / 30));
    lift.bestE1RM = Math.round(e1);
    state.wave.lifts[exId] = lift;
  } else if (ex.category === 'calisthenics' && ex.ladderId && state.calisthenics[ex.ladderId]) {
    state.calisthenics[ex.ladderId].targetReps = r;
  }
}

export function logSessionSet(state, { weight = 0, reps = 0, minutes = 0 }) {
  const s = state.session;
  if (!s) return { ok: false, msg: 'No active workout.' };
  const item = s.items[s.activeIdx];
  if (!item) return { ok: false, msg: 'Pick an exercise first.' };
  const ex = getExerciseById(state, item.exId);
  const target = getSetTarget(state, ex);

  const res = logWorkoutEntry(state, { exerciseId: ex.id, weight, reps, minutes });
  if (!res.ok) return res;

  let hit = false;
  if (ex.category === 'weighted') hit = res.hitWaveTarget || (weight >= (target.weight || 0) && reps >= (target.reps || 0));
  else if (ex.category === 'calisthenics') hit = reps >= (target.reps || 0);
  else hit = minutes >= (target.minutes || 0);

  const haul = grantSetHaul(state, { hitTarget: hit, isPR: res.isPR });
  const dmg = res.combatEvents.filter((e) => e.type === 'damage').reduce((a, e) => a + e.dmg, 0);

  item.sets.push({ weight: Number(weight) || 0, reps: Number(reps) || 0, minutes: Number(minutes) || 0, at: Date.now(), hit, isPR: res.isPR });
  s.totals.xp += res.xpResult.granted;
  s.totals.dmg += dmg;
  if (res.isPR) s.totals.prs += 1;
  if (haul) {
    s.totals.profXp += haul.xpGained || 0;
    for (const [id, q] of Object.entries(haul.itemsGained || {})) s.totals.haul[id] = (s.totals.haul[id] || 0) + q;
  }

  let roundEnd = false;
  if (s.circuit) {
    // Circuit: go to the next exercise that still has sets; rest only when the round wraps
    const n = s.items.length;
    let next = -1;
    for (let k = 1; k <= n; k++) {
      const j = (s.activeIdx + k) % n;
      if (s.items[j].sets.length < s.items[j].targetSets) { next = j; break; }
    }
    roundEnd = next === -1 || next <= s.activeIdx;
    if (next >= 0) s.activeIdx = next;
  } else if (item.sets.length >= item.targetSets) {
    // Straight sets: auto-advance once the planned sets are done
    const next = s.items.findIndex((it, i) => i > s.activeIdx && it.sets.length < it.targetSets);
    if (next >= 0) s.activeIdx = next;
  }
  const allDone = s.items.every((it) => it.sets.length >= it.targetSets);
  return { ok: true, res, haul, hit, dmg, ex, roundEnd, allDone };
}

// Undo the last set of the active exercise (removes it from stats; rewards already earned stay).
export function undoLastSessionSet(state) {
  const s = state.session;
  const item = s?.items[s.activeIdx];
  if (!item || !item.sets.length) return false;
  const set = item.sets.pop();
  const ex = getExerciseById(state, item.exId);
  const list = state.exerciseSessions?.[item.exId];
  const today = list?.[0];
  if (today && today.dateKey === getTodayKey() && today.sets.length) {
    const removed = today.sets.pop();
    today.totalReps -= removed.reps || 0;
    today.totalVolumeLbs -= (removed.weight || 0) * (removed.reps || 0) * volumeMult(ex);
    today.totalMinutes -= removed.minutes || 0;
    if (!today.sets.length) list.shift();
  }
  const hIdx = (state.workoutHistory || []).findIndex((h) => h.exerciseId === item.exId);
  if (hIdx >= 0 && hIdx < 3) state.workoutHistory.splice(hIdx, 1);
  state.character.totalSets = Math.max(0, state.character.totalSets - 1);
  if (set.isPR) s.totals.prs = Math.max(0, s.totals.prs - 1);
  return true;
}

export function summarizeSession(state, s = state.session) {
  if (!s) return null;
  let sets = 0; let reps = 0; let volume = 0; let minutes = 0;
  const exercises = [];
  for (const it of s.items) {
    const ex = getExerciseById(state, it.exId);
    if (!it.sets.length) continue;
    let r = 0; let v = 0; let m = 0;
    for (const st of it.sets) {
      if (ex?.repsLabel !== 'seconds') r += st.reps || 0;
      v += (st.weight || 0) * (st.reps || 0) * volumeMult(ex);
      m += st.minutes || 0;
    }
    sets += it.sets.length; reps += r; volume += v; minutes += m;
    exercises.push({ exId: it.exId, name: ex?.name || it.exId, sets: it.sets.length, reps: r, volume: v, best: it.sets.reduce((b, st) => Math.max(b, st.weight || st.reps || st.minutes || 0), 0) });
  }
  const durationMin = Math.max(1, Math.round(((s.endedAt || Date.now()) - s.startedAt) / 60000));
  return { sets, reps, volume, cardioMinutes: minutes, exercises, durationMin, prs: s.totals.prs, xp: s.totals.xp, dmg: s.totals.dmg, haul: s.totals.haul, profXp: s.totals.profXp };
}

export function finishSession(state) {
  const s = state.session;
  if (!s) return null;
  s.endedAt = Date.now();
  const sum = summarizeSession(state, s);
  state.session = null;
  if (!sum || sum.sets === 0) return { empty: true };

  // Completion chest: scales with work done (capped so it can't be farmed with junk sets)
  const lvl = state.character.level;
  const chestSets = Math.min(30, sum.sets);
  const gold = Math.round(chestSets * (4 + lvl * 0.6));
  state.character.gold += gold;
  const xpRes = awardCharXp(state, Math.round(chestSets * (6 + lvl)), false);
  const chestItems = [];
  const dust = lvl >= 40 ? 'illusion_dust' : lvl >= 18 ? 'vision_dust' : 'strange_dust';
  if (ITEMS[dust] && addItem(state, dust, 1 + Math.floor(chestSets / 6)).ok) chestItems.push(`${1 + Math.floor(chestSets / 6)}× ${ITEMS[dust].name}`);
  if (sum.sets >= 12 && ITEMS.raid_key && addItem(state, 'raid_key', 1).ok) chestItems.push('1× Raid Key');

  const record = {
    id: s.id,
    name: s.name,
    startedAt: s.startedAt,
    endedAt: s.endedAt,
    dateKey: getTodayKey(),
    ...sum,
    chest: { gold, xp: xpRes.granted, items: chestItems },
  };
  state.sessionHistory = [record, ...(state.sessionHistory || [])].slice(0, SESSION_HISTORY_MAX);
  return { record, xpRes };
}

export function currentRound(s) {
  if (!s?.circuit || !s.items.length) return null;
  const done = Math.min(...s.items.map((it) => it.sets.length));
  return Math.min(s.rounds || 3, done + 1);
}

// Switch a live workout between circuit and straight sets
export function toggleCircuit(state) {
  const s = state.session;
  if (!s) return;
  s.circuit = !s.circuit;
  s.rounds = s.rounds || 3;
  if (s.circuit) {
    for (const it of s.items) it.targetSets = Math.max(it.targetSets, it.sets.length, s.rounds);
    const next = s.items.findIndex((it) => it.sets.length < it.targetSets);
    if (next >= 0) s.activeIdx = next;
  }
}

export function discardSession(state) {
  state.session = null;
}

export function saveTemplate(state, name, exIds, id = null, circuit = false) {
  if (!state.templates) state.templates = [];
  const clean = String(name || '').replace(/[<>"'`&]/g, '').trim().slice(0, 40) || 'My Workout';
  if (id) {
    const t = state.templates.find((x) => x.id === id);
    if (t) { t.name = clean; t.exIds = [...exIds]; t.circuit = Boolean(circuit); t.rounds = t.rounds || 3; return t; }
  }
  const t = { id: `t_${Date.now()}`, name: clean, exIds: [...exIds], circuit: Boolean(circuit), rounds: 3 };
  state.templates.push(t);
  return t;
}

export function deleteTemplate(state, id) {
  state.templates = (state.templates || []).filter((t) => t.id !== id);
}

export function describeHaul(haul) {
  if (!haul || !haul.completed) return haul?.stoppedReason ? `${haul.professionName || 'Profession'} stopped: ${haul.stoppedReason}` : '';
  const items = Object.entries(haul.itemsGained || {}).slice(0, 3).map(([id, q]) => `+${q} ${ITEMS[id]?.name || id}`).join(', ');
  const prof = PROFESSIONS[haul.profId]?.name || haul.professionName;
  return `${prof}: ${items}${haul.xpGained ? ` (+${haul.xpGained} XP)` : ''}`;
}

export function ladderStepName(state, ex) {
  if (!ex?.ladderId) return ex?.name;
  const l = CALISTHENICS_LADDERS[ex.ladderId];
  return l?.steps[state.calisthenics[ex.ladderId]?.stepIndex || 0]?.name || ex.name;
}
