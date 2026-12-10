// Personalized Daily Quests, Comfort-Zone Bonus Challenges, Repeatable Quests & 24h Quest XP Cap

import { getAvailableExercises, CALISTHENICS_LADDERS, getExerciseById } from '../data/exercises.js';
import { WAVE_PHASES, getLiftWaveTarget } from './wave.js';

export function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDailyQuestXpCap(charLevel) {
  return 450 + charLevel * 55;
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickDeterministic(arr, seed, count) {
  if (!arr.length) return [];
  const copy = [...arr];
  const out = [];
  let s = seed;
  while (copy.length && out.length < count) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const idx = s % copy.length;
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

// Muscle groups hit hard in the last ~44h still need recovery (48h is the classic guideline for
// a trained muscle; 44h keeps a same-time-every-other-day schedule eligible).
function getRecoveringGroups(state, hours = 44) {
  const cutoff = Date.now() - hours * 3600000;
  const groups = new Set();
  for (const h of state.workoutHistory || []) {
    if ((h.date || 0) < cutoff) break;
    const ex = getExerciseById(state, h.exerciseId);
    if (ex && ex.category !== 'cardio' && ex.muscleGroup && ex.muscleGroup !== 'custom') groups.add(ex.muscleGroup);
  }
  return groups;
}

// Pick `count` exercises: fresh muscle groups first, no duplicate groups, then relax if needed.
function pickBalanced(pool, seed, count, recovering) {
  const shuffled = pickDeterministic(pool, seed, pool.length);
  const groupOf = (ex) => (ex.category === 'cardio' ? 'conditioning' : ex.muscleGroup === 'custom' ? `custom_${ex.id}` : ex.muscleGroup);
  const out = [];
  const usedGroups = new Set();
  const passes = [
    (ex) => !recovering.has(ex.muscleGroup) && !usedGroups.has(groupOf(ex)),
    (ex) => !usedGroups.has(groupOf(ex)),
    () => true,
  ];
  for (const ok of passes) {
    for (const ex of shuffled) {
      if (out.length >= count) break;
      if (out.includes(ex) || !ok(ex)) continue;
      out.push(ex);
      usedGroups.add(groupOf(ex));
    }
  }
  return out;
}

function buildQuestForExercise(ex, state, isComfortZoneBonus = false) {
  const lvl = state.character.level;
  // Daily Quests award strong Hero XP (much higher than idle outdoor mobs!)
  const baseXp = isComfortZoneBonus ? Math.round((190 + lvl * 20) * 1.45) : 165 + lvl * 18;
  const baseGold = isComfortZoneBonus ? 85 + lvl * 8 : 48 + lvl * 5;
  const dustId = lvl >= 40 ? 'illusion_dust' : lvl >= 18 ? 'vision_dust' : 'strange_dust';
  const bonusDrop = isComfortZoneBonus ? { [dustId]: 3, large_brilliant_shard: 1 } : { [dustId]: 1 };

  if (ex.category === 'weighted') {
    const wave = getLiftWaveTarget(state, ex.id, ex.default10RM);
    const setsNeeded = wave.week === 4 ? 1 : 3;
    return {
      id: `daily_${ex.id}_${state.quests.dateKey}`,
      exerciseId: ex.id,
      category: 'weighted',
      isBonusChallenge: isComfortZoneBonus,
      title: isComfortZoneBonus
        ? `Call to Arms: ${ex.name}`
        : `${WAVE_PHASES[wave.week].shortLabel} — ${ex.name}`,
      desc: wave.week === 4
        ? `Attempt your 1RM test on ${ex.name} (Target: ${wave.targetWeight} lbs × 1 rep) to shatter the Raid Boss!`
        : `Complete ${setsNeeded} working sets of ${ex.name}: ${wave.targetReps} reps @ ${wave.targetWeight} lbs. Last set AMRAP (stop 1–2 reps shy of failure).`,
      targetCount: setsNeeded,
      progress: 0,
      unitLabel: setsNeeded === 1 ? '1RM attempt' : 'working sets',
      xpReward: baseXp,
      goldReward: baseGold,
      lootReward: bonusDrop,
      completed: false,
      claimed: false,
    };
  }

  if (ex.category === 'calisthenics') {
    const ladder = ex.ladderId ? CALISTHENICS_LADDERS[ex.ladderId] : null;
    const ladderState = ex.ladderId ? (state.calisthenics[ex.ladderId] || { stepIndex: 1, targetReps: 10 }) : null;
    const step = ladder ? (ladder.steps[ladderState.stepIndex] || ladder.steps[0]) : null;
    const displayName = step ? step.name : ex.name;
    const repsTarget = ladderState ? ladderState.targetReps : (ex.defaultReps || 10);
    const setsNeeded = 3;
    return {
      id: `daily_${ex.id}_${state.quests.dateKey}`,
      exerciseId: ex.id,
      category: 'calisthenics',
      isBonusChallenge: isComfortZoneBonus,
      title: isComfortZoneBonus ? `Call to Arms: ${displayName}` : `Trial of Form: ${displayName}`,
      desc: `Complete ${setsNeeded} sets of ~${repsTarget} reps of ${displayName}.`,
      targetCount: setsNeeded,
      progress: 0,
      unitLabel: 'sets',
      xpReward: baseXp,
      goldReward: baseGold,
      lootReward: bonusDrop,
      completed: false,
      claimed: false,
    };
  }

  // Cardio
  const mins = state.cardioTargets[ex.id] || ex.defaultTarget || 15;
  return {
    id: `daily_${ex.id}_${state.quests.dateKey}`,
    exerciseId: ex.id,
    category: 'cardio',
    isBonusChallenge: isComfortZoneBonus,
    title: isComfortZoneBonus ? `Call to Arms: ${ex.name}` : `Path of Stamina: ${ex.name}`,
    desc: `Log at least ${mins} minutes of ${ex.name}.`,
    targetCount: mins,
    progress: 0,
    unitLabel: 'minutes',
    xpReward: baseXp,
    goldReward: baseGold,
    lootReward: bonusDrop,
    completed: false,
    claimed: false,
  };
}

export function generateDailyQuests(state, forceSeedOffset = 0) {
  const dateKey = getTodayKey();
  const activeRoster = getAvailableExercises(state.preferences.equipment, state, false);
  const allEquipAvail = getAvailableExercises(state.preferences.equipment, state, true);
  const prefGroups = new Set(state.preferences.exerciseGroups || []);

  // Custom exercises are ALWAYS treated as preferred!
  const preferred = activeRoster.filter((ex) => ex.isCustom || prefGroups.has(ex.prefGroup));
  const outsideComfort = allEquipAvail.filter((ex) => !ex.isCustom && !prefGroups.has(ex.prefGroup));

  const pool = preferred.length >= 3 ? preferred : activeRoster.length > 0 ? activeRoster : allEquipAvail;
  const seed = hashSeed(`${dateKey}-${state.character.name}-${state.wave.cycle}-${state.wave.week}-${forceSeedOffset}`);

  const recovering = getRecoveringGroups(state);
  const chosenCore = pickBalanced(pool, seed, 3, recovering);
  const quests = chosenCore.map((ex) => buildQuestForExercise(ex, { ...state, quests: { ...state.quests, dateKey } }, false));

  const notChosen = (ex) => !chosenCore.some((c) => c.id === ex.id);
  const freshFirst = (list) => {
    const fresh = list.filter((ex) => notChosen(ex) && (ex.category === 'cardio' || !recovering.has(ex.muscleGroup)));
    return fresh.length ? fresh : list.filter(notChosen);
  };
  const bonusPool = outsideComfort.length > 0 ? freshFirst(outsideComfort) : freshFirst(allEquipAvail);

  if (bonusPool.length > 0) {
    const [bonusEx] = pickDeterministic(bonusPool, seed + 77, 1);
    if (bonusEx) {
      quests.push(buildQuestForExercise(bonusEx, { ...state, quests: { ...state.quests, dateKey } }, true));
    }
  }

  return quests;
}

export function getRepeatableQuests(state) {
  const lvl = state.character.level;
  const pullupState = state.calisthenics.pullup_ladder || { stepIndex: 2, targetReps: 8 };
  const pushupState = state.calisthenics.pushup_ladder || { stepIndex: 1, targetReps: 10 };
  const hasPullupBar = (state.preferences.equipment || []).includes('pullup_bar');

  const list = [
    {
      id: 'rep_iron_set',
      title: 'Iron Repetition (Repeatable)',
      desc: 'Log any working weighted set at your current Wave phase.',
      category: 'weighted',
      xpReward: 38 + lvl * 3,
      goldReward: 12 + lvl,
      quickAction: { type: 'log_weighted' },
    },
    {
      id: 'rep_pushups',
      title: `Pushup Drill: ${pushupState.targetReps} Reps (Repeatable)`,
      desc: `Drop and knock out ${pushupState.targetReps} reps of ${CALISTHENICS_LADDERS.pushup_ladder.steps[pushupState.stepIndex]?.name || 'Pushups'}.`,
      category: 'calisthenics',
      exerciseId: 'pushup_ladder',
      reps: pushupState.targetReps,
      xpReward: 34 + lvl * 3,
      goldReward: 10 + lvl,
      quickAction: { type: 'quick_calisthenics', exerciseId: 'pushup_ladder', reps: pushupState.targetReps },
    },
  ];

  if (hasPullupBar) {
    list.push({
      id: 'rep_pullups',
      title: `Pullup Drill: ${pullupState.targetReps} Reps (Repeatable)`,
      desc: `Complete ${pullupState.targetReps} reps of ${CALISTHENICS_LADDERS.pullup_ladder.steps[pullupState.stepIndex]?.name || 'Pullups'}.`,
      category: 'calisthenics',
      exerciseId: 'pullup_ladder',
      reps: pullupState.targetReps,
      xpReward: 40 + lvl * 3,
      goldReward: 13 + lvl,
      quickAction: { type: 'quick_calisthenics', exerciseId: 'pullup_ladder', reps: pullupState.targetReps },
    });
  }

  list.push({
    id: 'rep_cardio_burst',
    title: 'Scout\'s Stride: 10 Min Cardio (Repeatable)',
    desc: 'Log 10 minutes of walking, running, rowing, cycling, or jump rope.',
    category: 'cardio',
    exerciseId: 'incline_walk',
    minutes: 10,
    xpReward: 42 + lvl * 3,
    goldReward: 14 + lvl,
    quickAction: { type: 'quick_cardio', exerciseId: 'incline_walk', minutes: 10 },
  });

  return list;
}

export function getQuestExerciseName(state, exerciseId) {
  return getExerciseById(state, exerciseId)?.name || exerciseId;
}
