// Classic WoW + Season of Discovery Game State Engine:
// - Hero Lv. 1–60 + Classic 3-Tree Talent Trees (Lv. 10–60, 51 pts + Respec)
// - Achievements, Titles & Rare Companion Pets
// - 100-Slot Classic Icon Bank (Stack 9,999, 5 Tabs, Auto-Sort)
// - 300-Cap Professions (75/150/225/300) + Authentic Enchanting (Disenchant + Direct Gear Enchant)
// - SoD Raids (BFD Lv.25, Gnomer Lv.40, ST Lv.50, Scarlet Enclave Lv.60) + Strict Phase Unlocking
// - 3-Week Cycle (<Lv.25) -> 4-Week Cycle w/ 1RM World Buffs (Lv.25+) + Science-Based Progressive Overload!

import { CLASSES } from '../data/classes.js';
import { EXERCISES, CALISTHENICS_LADDERS, EQUIPMENT_OPTIONS, getExerciseById, DEFAULT_DOUBLE_PROG_IDS } from '../data/exercises.js';
import { ITEMS, GEAR_SLOTS } from '../data/items.js';
import { PROFESSIONS, skillLevelFromXp, getNextTier, xpForSkillLevel, getSkillDifficulty } from '../data/professions.js';
import { DUNGEONS, CLASSIC_RAIDS, QUESTING_ZONES, getDungeon, getRaid, getActiveRaidBoss, isRaidUnlocked, getQuestingZone } from '../data/dungeons.js';
import { TALENT_TREES, getTotalTalentPointsForLevel, getSpentTalentPoints, getPointsInTree, computeTalentBonuses } from '../data/talents.js';
import { PETS, PET_LIST, PROFESSION_PET_MAP, evaluateAchievements } from '../data/petsAndAchievements.js';
import { WAVE_PHASES, getMaxWaveWeekForLevel, buildInitialLiftWave, rollLiftToNextCycle, roundTo5, migrateLiftState, recordWaveSet, setLiftTM, estimate1RM } from './wave.js';
import { getTodayKey, getDailyQuestXpCap, generateDailyQuests } from './quests.js';
import { recordExerciseSessionSet, isDoubleProgressionExercise, getBaseline } from './progression.js';

// session.js imports this module, so it registers its template seeding here (avoids a circular import)
let ensureSeedTemplatesHook = null;
export function registerSeedTemplatesHook(fn) { ensureSeedTemplatesHook = fn; }

export const SAVE_KEY = 'world_of_workout_save_v1';
export const BACKUP_KEY = 'world_of_workout_backup_v1';
export const WORKOUT_HISTORY_MAX = 1500;

// Strip characters that could inject HTML when user-typed text is rendered via innerHTML.
export function sanitizeText(str, maxLen = 60) {
  return String(str ?? '').replace(/[<>"'`&]/g, '').trim().slice(0, maxLen);
}

// === IDLE = ~10% OF A WORKOUT ===
// A "reference workout" is ~15 working sets. Idle combat (zones + idle dungeons) can earn at most
// 10% of that workout's Hero XP, gold and boss damage per day. Professions keep running normally.
export const IDLE_SHARE = 0.10;
const REFERENCE_WORKOUT_SETS = 15;

export function getIdleDailyCaps(state) {
  const lvl = state.character.level;
  const hero = getHeroStats(state);
  const setXp = 32 + lvl * 3;
  const setDmg = 58 + 40 + hero.raidPower * 0.95;
  const workoutGold = 3 * (48 + lvl * 5) + (85 + lvl * 8); // a full day of daily quests
  return {
    xp: Math.round(REFERENCE_WORKOUT_SETS * setXp * IDLE_SHARE),
    gold: Math.round(workoutGold * IDLE_SHARE),
    dmg: Math.round(REFERENCE_WORKOUT_SETS * setDmg * IDLE_SHARE),
  };
}

export function ensureIdleDay(state) {
  const today = getTodayKey();
  if (!state.idle.today || state.idle.today.dateKey !== today) {
    state.idle.today = { dateKey: today, xp: 0, gold: 0, dmg: 0 };
  }
  return state.idle.today;
}

function takeIdleBudget(state, kind, amount, caps) {
  const day = ensureIdleDay(state);
  const granted = Math.max(0, Math.min(amount, caps[kind] - day[kind]));
  day[kind] += granted;
  return granted;
}
export const BANK_MAX_SLOTS = 100;
export const BANK_MAX_STACK = 9999;

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const DEFAULT_BANK_TABS = [
  'General',
  'Ores & Hides',
  'Herbs, Fish & Buffs',
  'Gear & Enchants',
  'Raid Vault',
];

const CHAR_XP_TABLE = (() => {
  const t = [0, 0];
  let total = 0;
  for (let l = 1; l < 60; l++) {
    total += Math.floor(210 * Math.pow(l, 1.38) + 115 * l);
    t[l + 1] = total;
  }
  return t;
})();

export function xpForCharLevel(level) {
  if (level <= 1) return 0;
  return CHAR_XP_TABLE[Math.min(60, Math.floor(level))];
}

export function charLevelFromXp(xp) {
  let lvl = 1;
  while (lvl < 60 && xp >= CHAR_XP_TABLE[lvl + 1]) lvl++;
  return lvl;
}

export function createEmptyEquipment() {
  const eq = {};
  for (const s of GEAR_SLOTS) eq[s.key] = null;
  eq.mainHand = 'copper_shortsword';
  return eq;
}

export function createDefaultState() {
  const lifts = {};
  for (const ex of EXERCISES) {
    if (ex.category === 'weighted') lifts[ex.id] = buildInitialLiftWave(ex.default10RM);
  }

  const calisthenics = {};
  for (const [id, ladder] of Object.entries(CALISTHENICS_LADDERS)) {
    const startIdx = id === 'pushup_ladder' ? 1 : id === 'pullup_ladder' ? 2 : 0;
    const step = ladder.steps[startIdx] || ladder.steps[0];
    calisthenics[id] = { stepIndex: startIdx, targetReps: step.defaultReps, bestRepsAtStep: 0, totalReps: 0 };
  }

  const cardioTargets = {};
  for (const ex of EXERCISES) {
    if (ex.category === 'cardio') cardioTargets[ex.id] = ex.defaultTarget || 15;
  }

  const profs = {};
  for (const id of Object.keys(PROFESSIONS)) {
    profs[id] = { xp: 0, cap: 75, empoweredUntil: 0 };
  }

  const raidProgress = {};
  for (const r of CLASSIC_RAIDS) {
    raidProgress[r.id] = { bossIndex: 0, kills: {} };
  }

  const firstDungeon = DUNGEONS[0];
  const firstRaid = CLASSIC_RAIDS[0]; // BFD Lv.25 Raid!

  return {
    version: 5,
    onboarded: false,
    lastTickAt: Date.now(),
    character: {
      name: 'Hero of Azeroth',
      classId: 'warrior',
      title: '',
      xp: 0,
      level: 1,
      gold: 50,
      respecCount: 0,
      totalWorkouts: 0,
      totalSets: 0,
      totalPRs: 0,
      dungeonsCleared: 0,
      raidsCleared: 0,
      streakDays: 0,
      bestStreak: 0,
      lastWorkoutAt: 0,
      lastWorkoutDateKey: null,
    },
    preferences: {
      equipment: EQUIPMENT_OPTIONS.filter((e) => e.defaultOn).map((e) => e.id),
      exerciseGroups: ['weighted_compound', 'calisthenics_upper', 'cardio_endurance'],
      hiddenExercises: [],
      doubleProgExercises: [...DEFAULT_DOUBLE_PROG_IDS],
      weeklyGoal: 4,
      notifyIdle: true,
      selectedEmpowerProf: 'mining',
      restTimerSec: 90,
      restAutoStart: true,
      smartRest: true,
      lastExportAt: 0,
      barbellWeight: 45,
    },
    customExercises: [],
    exerciseSessions: {},
    baselines: {},
    templates: [{ id: 't_my_routine', name: 'My Dumbbell Routine', exIds: ['db_ohp_standing', 'db_tricep_ext', 'db_curl', 'pushup_ladder', 'db_row_2arm', 'db_rdl', 'goblet_squat', 'dead_bug', 'plank_hold'] }],
    session: null,
    sessionHistory: [],
    body: { weights: [] },
    wave: {
      cycle: 1,
      week: 1,
      weekStartedAt: Date.now(),
      lifts,
    },
    calisthenics,
    cardioTargets,
    quests: {
      dateKey: getTodayKey(),
      xpEarnedToday: 0,
      rerollsUsed: 0,
      daily: [],
      repeatableCompletionsToday: {},
    },
    combat: {
      targetMode: 'dungeon',
      activeDungeonId: firstDungeon.id,
      encounterIndex: 0,
      encounterHp: firstDungeon.encounters[0].hp,
      encounterMaxHp: firstDungeon.encounters[0].hp,
      activeRaidId: firstRaid.id,
      raidBossIndex: 0,
      raidHp: firstRaid.bosses[0].hp,
      raidMaxHp: firstRaid.bosses[0].hp,
      raidProgress,
      log: [],
    },
    professions: profs,
    idle: {
      mode: 'profession', // 'profession' | 'zone' | 'dungeon' | 'none'
      activeProfession: 'mining',
      activeActionId: 'mine_copper',
      activeZoneId: QUESTING_ZONES[0].id,
      zoneMobIndex: 0,
      zoneMobHp: QUESTING_ZONES[0].mobs[0].hp,
      zoneMobMaxHp: QUESTING_ZONES[0].mobs[0].hp,
      actionProgressMs: 0,
      recentLoot: [], // [{ text, time }]
      today: { dateKey: getTodayKey(), xp: 0, gold: 0, dmg: 0 },
    },
    equipment: createEmptyEquipment(),
    enchants: {},
    activeBuffs: { potion: null, food: null, bandage: null },
    bank: {
      tabs: [...DEFAULT_BANK_TABS],
      itemTabs: {},
      sortMode: 'rarity',
    },
    inventory: {
      copper_ore: 6,
      peacebloom: 4,
      light_leather: 4,
      strange_dust: 4,
      elixir_lion_strength: 1,
      raid_key: 2,
    },
    talents: {},
    achievements: [],
    pets: [],
    activePetId: null,
    workoutHistory: [],
  };
}

function migrateSave(parsed, def) {
  let m = { ...parsed };
  if ((m.version || 1) < 2) {
    if (!CLASSES[m.character?.classId]) m.character.classId = 'rogue';
    const oldEq = m.equipment || {};
    const newEq = createEmptyEquipment();
    if (oldEq.weapon && ITEMS[oldEq.weapon]) newEq.mainHand = oldEq.weapon;
    if (oldEq.helm && ITEMS[oldEq.helm]) newEq.head = oldEq.helm;
    if (oldEq.chest && ITEMS[oldEq.chest]) newEq.chest = oldEq.chest;
    if (oldEq.legs && ITEMS[oldEq.legs]) newEq.legs = oldEq.legs;
    if (oldEq.tool && ITEMS[oldEq.tool]) newEq.tool = oldEq.tool;
    m.equipment = newEq;
    m.combat = { ...def.combat };
  }
  if ((m.version || 1) < 3) {
    // Ensure active dungeon/raid IDs remain valid after BFD/Gnomer/ST moved to SoD Raids
    if (!DUNGEONS.some((d) => d.id === m.combat?.activeDungeonId)) {
      m.combat = { ...(m.combat || {}), activeDungeonId: DUNGEONS[0].id, encounterIndex: 0, encounterHp: DUNGEONS[0].encounters[0].hp, encounterMaxHp: DUNGEONS[0].encounters[0].hp };
    }
    if (!CLASSIC_RAIDS.some((r) => r.id === m.combat?.activeRaidId)) {
      m.combat = { ...(m.combat || {}), activeRaidId: CLASSIC_RAIDS[0].id, raidBossIndex: 0, raidHp: CLASSIC_RAIDS[0].bosses[0].hp, raidMaxHp: CLASSIC_RAIDS[0].bosses[0].hp };
    }
    // Clamp wave week to 3 if Hero < Lv.25
    if ((m.character?.level || 1) < 25 && (m.wave?.week || 1) > 3) {
      m.wave.week = 3;
    }
    m.version = 3;
  }
  if ((m.version || 1) < 4) {
    // Training-Max wave model: lifts are migrated in loadState (needs exercise metadata)
    m.version = 4;
  }
  if ((m.version || 1) < 5) {
    // Workout sessions: dumbbell/accessory lifts default to rep-range progression; seed the routine template
    m.preferences = { ...(m.preferences || {}) };
    m.preferences.doubleProgExercises = Array.from(new Set([...(m.preferences.doubleProgExercises || []), ...DEFAULT_DOUBLE_PROG_IDS]));
    if (!Array.isArray(m.templates) || !m.templates.length) m.templates = def.templates;
    if (m.character) m.character.bestStreak = Math.max(m.character.bestStreak || 0, m.character.streakDays || 0);
    m.version = 5;
  }
  return m;
}

function parseSaveOrNull(raw) {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    return p && p.character && p.wave ? p : null;
  } catch { return null; }
}

export function loadState() {
  try {
    let raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    let parsedRaw = parseSaveOrNull(raw);
    if (!parsedRaw) {
      // Main save is corrupt — fall back to the daily backup slot instead of wiping progress
      parsedRaw = parseSaveOrNull(localStorage.getItem(BACKUP_KEY));
      if (!parsedRaw) return createDefaultState();
      console.warn('Main save unreadable; restored from daily backup.');
    }
    const def = createDefaultState();
    const parsed = migrateSave(parsedRaw, def);

    const merged = {
      ...def,
      ...parsed,
      character: { ...def.character, ...(parsed.character || {}) },
      preferences: { ...def.preferences, ...(parsed.preferences || {}) },
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
      exerciseSessions: { ...(parsed.exerciseSessions || {}) },
      wave: {
        ...def.wave,
        ...(parsed.wave || {}),
        lifts: { ...def.wave.lifts, ...(parsed.wave?.lifts || {}) },
      },
      calisthenics: { ...def.calisthenics, ...(parsed.calisthenics || {}) },
      cardioTargets: { ...def.cardioTargets, ...(parsed.cardioTargets || {}) },
      quests: { ...def.quests, ...(parsed.quests || {}) },
      combat: {
        ...def.combat,
        ...(parsed.combat || {}),
        raidProgress: { ...def.combat.raidProgress, ...(parsed.combat?.raidProgress || {}) },
      },
      professions: { ...def.professions, ...(parsed.professions || {}) },
      idle: { ...def.idle, ...(parsed.idle || {}) },
      equipment: { ...createEmptyEquipment(), ...(parsed.equipment || {}) },
      enchants: { ...(parsed.enchants || {}) },
      activeBuffs: { ...def.activeBuffs, ...(parsed.activeBuffs || {}) },
      bank: {
        ...def.bank,
        ...(parsed.bank || {}),
        tabs: Array.isArray(parsed.bank?.tabs) && parsed.bank.tabs.length === 5 ? parsed.bank.tabs : [...DEFAULT_BANK_TABS],
        itemTabs: { ...(parsed.bank?.itemTabs || {}) },
      },
      inventory: { ...(parsed.inventory || {}) },
      talents: { ...(parsed.talents || {}) },
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      pets: Array.isArray(parsed.pets) ? parsed.pets : [],
      workoutHistory: Array.isArray(parsed.workoutHistory) ? parsed.workoutHistory : [],
      baselines: { ...(parsed.baselines || {}) },
      templates: Array.isArray(parsed.templates) ? parsed.templates : def.templates,
      session: parsed.session && Array.isArray(parsed.session.items) ? parsed.session : null,
      sessionHistory: Array.isArray(parsed.sessionHistory) ? parsed.sessionHistory : [],
      body: { weights: Array.isArray(parsed.body?.weights) ? parsed.body.weights : [] },
    };

    // Clean any invalid item IDs from older saves
    for (const id of Object.keys(merged.inventory)) {
      if (!ITEMS[id] || merged.inventory[id] <= 0) delete merged.inventory[id];
    }
    for (const id of Object.keys(PROFESSIONS)) {
      if (!merged.professions[id]) merged.professions[id] = { xp: 0, cap: 75, empoweredUntil: 0 };
      if (!merged.professions[id].cap) merged.professions[id].cap = 75;
    }

    // Validate active idle action (Enchanting is no longer an auto-distill loop)
    if (merged.idle.activeProfession && merged.idle.activeActionId) {
      const p = PROFESSIONS[merged.idle.activeProfession];
      const act = p?.actions.find((a) => a.id === merged.idle.activeActionId);
      if (!p || !act || act.isDirectEnchant) {
        merged.idle.activeProfession = 'mining';
        merged.idle.activeActionId = 'mine_copper';
        merged.idle.actionProgressMs = 0;
      }
    }

    // Migrate every lift onto the Training-Max model (no-op for already-migrated lifts)
    for (const [id, lift] of Object.entries(merged.wave.lifts)) {
      merged.wave.lifts[id] = migrateLiftState(lift, getExerciseById(merged, id));
    }

    // Sanitize user-typed text (also protects against hand-edited imported saves)
    merged.character.name = sanitizeText(merged.character.name, 28) || 'Hero of Azeroth';
    merged.character.title = sanitizeText(merged.character.title, 60);
    merged.customExercises = merged.customExercises.map((ce) => ({ ...ce, name: sanitizeText(ce.name, 42) || 'Custom Exercise' }));
    merged.bank.tabs = merged.bank.tabs.map((t, i) => sanitizeText(t, 22) || DEFAULT_BANK_TABS[i]);

    ensureIdleDay(merged);
    ensureSeedTemplatesHook?.(merged);
    ensureDailyReset(merged);
    evaluateAchievements(merged);
    return merged;
  } catch (err) {
    console.error('Failed to load save, resetting default:', err);
    return createDefaultState();
  }
}

// Returns true on success. Also rotates a once-per-day backup copy of the previous save.
export function saveState(state) {
  try {
    const json = JSON.stringify(state);
    const today = getTodayKey();
    if (localStorage.getItem('world_of_workout_backup_date') !== today) {
      const prev = localStorage.getItem(SAVE_KEY);
      if (prev && parseSaveOrNull(prev)) {
        localStorage.setItem(BACKUP_KEY, prev);
        localStorage.setItem('world_of_workout_backup_date', today);
      }
    }
    localStorage.setItem(SAVE_KEY, json);
    return true;
  } catch (err) {
    console.error('Failed to save state:', err);
    return false;
  }
}

export function ensureDailyReset(state) {
  const today = getTodayKey();
  if (state.quests.dateKey !== today || !state.quests.daily || state.quests.daily.length === 0) {
    state.quests.dateKey = today;
    state.quests.xpEarnedToday = 0;
    state.quests.rerollsUsed = 0;
    state.quests.repeatableCompletionsToday = {};
    state.quests.daily = generateDailyQuests(state);
    return true;
  }
  return false;
}

// === CLASSIC 100-SLOT BANK ===
export function getBankSlotCount(state) {
  return Object.values(state.inventory || {}).filter((qty) => qty > 0).length;
}

export function getItemBankTab(state, itemId) {
  if (state.bank?.itemTabs && state.bank.itemTabs[itemId] !== undefined) {
    return state.bank.itemTabs[itemId];
  }
  return ITEMS[itemId]?.bankTab ?? 0;
}

export function addItem(state, itemId, qty = 1) {
  if (!itemId || qty <= 0 || !ITEMS[itemId]) return { ok: false, reason: 'invalid' };
  const cur = state.inventory[itemId] || 0;
  if (cur === 0 && getBankSlotCount(state) >= BANK_MAX_SLOTS) {
    return { ok: false, reason: 'bank_full' };
  }
  state.inventory[itemId] = Math.min(BANK_MAX_STACK, cur + qty);
  if (state.bank?.itemTabs && state.bank.itemTabs[itemId] === undefined) {
    state.bank.itemTabs[itemId] = ITEMS[itemId].bankTab ?? 0;
  }
  return { ok: true };
}

export function removeItem(state, itemId, qty = 1) {
  const cur = state.inventory[itemId] || 0;
  if (cur < qty) return false;
  state.inventory[itemId] = cur - qty;
  if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
  return true;
}

export function hasIngredients(state, inputs) {
  if (!inputs) return true;
  for (const [id, qty] of Object.entries(inputs)) {
    if ((state.inventory[id] || 0) < qty) return false;
  }
  return true;
}

export function moveItemToBankTab(state, itemId, tabIndex) {
  state.bank.itemTabs[itemId] = Math.max(0, Math.min(4, Number(tabIndex) || 0));
}

export function renameBankTab(state, tabIndex, newName) {
  const clean = String(newName || '').trim().slice(0, 22);
  if (clean && tabIndex >= 0 && tabIndex < 5) state.bank.tabs[tabIndex] = clean;
}

export function autoSortBank(state, mode = 'smart_tabs') {
  if (mode === 'smart_tabs') {
    for (const itemId of Object.keys(state.inventory)) {
      if (ITEMS[itemId]) state.bank.itemTabs[itemId] = ITEMS[itemId].bankTab ?? 0;
    }
    state.bank.sortMode = 'rarity';
    return 'Organized all bank items into their Classic WoW category tabs & sorted by rarity!';
  }
  state.bank.sortMode = mode;
  return `Bank sorted by ${mode}!`;
}

// === TALENT TREES (Hero Lv. 10–60, 51 Points + Respec) ===
export function spendTalentPoint(state, nodeId) {
  const totalPts = getTotalTalentPointsForLevel(state.character.level);
  const spentPts = getSpentTalentPoints(state);
  if (spentPts >= totalPts) return { ok: false, msg: 'No unspent talent points available!' };

  const trees = TALENT_TREES[state.character.classId] || [];
  let foundTree = null;
  let foundNode = null;
  for (const t of trees) {
    const n = t.nodes.find((nd) => nd.id === nodeId);
    if (n) { foundTree = t; foundNode = n; break; }
  }
  if (!foundNode) return { ok: false, msg: 'Talent not found for your class.' };

  const curRank = Number(state.talents?.[nodeId]) || 0;
  if (curRank >= foundNode.maxRank) return { ok: false, msg: `${foundNode.name} is already max rank.` };

  const treePts = getPointsInTree(state, foundTree);
  if (treePts < foundNode.reqPoints) {
    return { ok: false, msg: `Requires ${foundNode.reqPoints} points in ${foundTree.name} first.` };
  }

  state.talents[nodeId] = curRank + 1;
  return { ok: true, msg: `Learned ${foundNode.name} (Rank ${curRank + 1}/${foundNode.maxRank})!` };
}

export function getRespecCost(state) {
  const c = state.character.respecCount || 0;
  return Math.min(50, 10 + c * 10);
}

export function respecTalents(state) {
  if (getSpentTalentPoints(state) <= 0) return { ok: false, msg: 'No talents spent to reset.' };
  const cost = getRespecCost(state);
  if (state.character.gold < cost) return { ok: false, msg: `Class Trainer Respec costs ${cost}g.` };
  state.character.gold -= cost;
  state.character.respecCount = (state.character.respecCount || 0) + 1;
  state.talents = {};
  return { ok: true, msg: `Talents unlearned for ${cost}g! All points refunded.` };
}

// === COMPANION PETS & TITLES ===
export function tryRollPetDrop(state, poolIds, baseChance = 0.04) {
  if (!poolIds || !poolIds.length) return null;
  const hero = getHeroStats(state);
  const effectiveChance = baseChance * (1 + (hero.rareLuck || 0));
  if (Math.random() > effectiveChance) return null;
  const unowned = poolIds.filter((id) => PETS[id] && !(state.pets || []).includes(id));
  if (!unowned.length) return null;
  const picked = unowned[Math.floor(Math.random() * unowned.length)];
  state.pets.push(picked);
  if (!state.activePetId) state.activePetId = picked;
  return PETS[picked];
}

export function equipPet(state, petId) {
  if (petId === null) { state.activePetId = null; return { ok: true, msg: 'Dismissed companion pet.' }; }
  if (!(state.pets || []).includes(petId)) return { ok: false, msg: 'You have not collected this pet yet.' };
  state.activePetId = petId;
  return { ok: true, msg: `Summoned ${PETS[petId].name}!` };
}

export function equipTitle(state, titleStr) {
  state.character.title = titleStr || '';
  return { ok: true, msg: titleStr ? `Equipped title: ${titleStr}` : 'Cleared hero title.' };
}

// === BATTLE-READY & HERO STATS (Includes Class + Gear + Enchants + Buffs + Talents + Active Pet!) ===
export function getRestStatus(state, now = Date.now()) {
  const cls = CLASSES[state.character.classId] || CLASSES.warrior;
  const tBonus = computeTalentBonuses(state);
  const graceHours = 72 + (cls.modifiers.extraRestHours || 0) + (tBonus.extraRestHours || 0);
  const last = state.character.lastWorkoutAt;

  if (!last) {
    return {
      status: 'ready',
      label: 'Fresh Adventurer',
      hoursRemaining: 24,
      idleSpeedMult: 1.0,
      xpMult: 1.0,
      streakBonus: 0,
      detail: 'Complete your first workout to ignite your 72h Battle-Ready buff!',
    };
  }

  const elapsedHours = (now - last) / HOUR_MS;
  const remaining = graceHours - elapsedHours;

  if (remaining > 0) {
    const streakStacks = Math.min(state.character.streakDays || 1, 10);
    const streakBonus = streakStacks * 0.02;
    const extraHunter = cls.id === 'hunter' ? 0.1 : 0;
    return {
      status: 'ready',
      label: remaining > 24 ? 'Battle-Ready' : 'Rest Buffer Ending Soon',
      hoursRemaining: remaining,
      idleSpeedMult: 1.15 + streakBonus + extraHunter,
      xpMult: 1.1 + streakBonus,
      streakBonus,
      detail: `${Math.ceil(remaining)}h left before Rusty (2+ rest days free). Streak: ${state.character.streakDays}d.`,
    };
  }

  return {
    status: 'rusty',
    label: 'Rusty (-50% Idle Speed)',
    hoursRemaining: 0,
    idleSpeedMult: 0.5,
    xpMult: 0.75,
    streakBonus: 0,
    detail: 'More than 2 rest days passed. Log any workout set to instantly restore full Battle-Ready speed!',
  };
}

export function getHeroStats(state, now = Date.now()) {
  const cls = CLASSES[state.character.classId] || CLASSES.warrior;
  const rest = getRestStatus(state, now);
  const tal = computeTalentBonuses(state);
  const pet = state.activePetId ? PETS[state.activePetId] : null;

  let raidPower = 20 + state.character.level * 7 + (tal.raidPower || 0) + (pet?.effects?.raidPower || 0);
  let critChance = 0.08 + (cls.modifiers.critChanceBonus || 0) + (tal.critChance || 0) + (pet?.effects?.critChance || 0);
  let idleSpeed = (tal.idleSpeed || 0) + (pet?.effects?.idleSpeed || 0);
  let xpBonus = (tal.xpBonus || 0) + (pet?.effects?.xpBonus || 0);
  let resourceSave = (tal.resourceSave || 0) + (pet?.effects?.resourceSave || 0);
  let doubleLoot = (tal.doubleLoot || 0) + (pet?.effects?.doubleLoot || 0);
  let raidDmgMult = 1.0 + (tal.raidDmgMult || 0) + (pet?.effects?.raidDmgMult || 0);
  let goldBonus = (tal.goldBonus || 0) + (pet?.effects?.goldBonus || 0);
  let rareLuck = (tal.rareLuck || 0) + (pet?.effects?.rareLuck || 0);

  for (const itemId of Object.values(state.equipment || {})) {
    if (!itemId) continue;
    const item = ITEMS[itemId];
    if (!item?.stats) continue;
    raidPower += item.stats.raidPower || 0;
    critChance += item.stats.critChance || 0;
    idleSpeed += item.stats.idleSpeed || 0;
    xpBonus += item.stats.xpBonus || 0;
    resourceSave += item.stats.resourceSave || 0;
  }

  for (const encId of Object.values(state.enchants || {})) {
    if (!encId) continue;
    const enc = ITEMS[encId];
    if (!enc?.stats) continue;
    raidPower += enc.stats.raidPower || 0;
    critChance += enc.stats.critChance || 0;
    idleSpeed += enc.stats.idleSpeed || 0;
    xpBonus += enc.stats.xpBonus || 0;
    resourceSave += enc.stats.resourceSave || 0;
  }

  const potionBonusMult = cls.modifiers.potionBonusMult || 1.0;
  for (const buffSlot of ['potion', 'food', 'bandage']) {
    const active = state.activeBuffs[buffSlot];
    if (active && active.expiresAt > now) {
      const item = ITEMS[active.itemId];
      const mult = buffSlot === 'potion' ? potionBonusMult : 1.0;
      if (item?.effects) {
        raidPower += Math.round((item.effects.raidPower || 0) * mult);
        critChance += (item.effects.critChance || 0) * mult;
        idleSpeed += (item.effects.idleSpeed || 0) * mult;
        xpBonus += (item.effects.xpBonus || 0) * mult;
        resourceSave += (item.effects.resourceSave || 0) * mult;
        raidDmgMult += (item.effects.raidDmgMult || 0) * mult;
      }
    }
  }

  return {
    raidPower,
    critChance: Math.min(0.85, critChance),
    idleSpeedBonus: idleSpeed,
    xpBonus,
    resourceSave: Math.min(0.75, resourceSave),
    doubleLoot: Math.min(0.75, doubleLoot),
    raidDmgMult,
    goldBonus,
    rareLuck,
    talents: tal,
    rest,
    cls,
    pet,
  };
}

export function getProfessionModifiers(state, profId, now = Date.now()) {
  const hero = getHeroStats(state, now);
  const cls = hero.cls;
  const profState = state.professions[profId] || { xp: 0, cap: 75, empoweredUntil: 0 };
  const isEmpowered = profState.empoweredUntil > now;
  const empowerHoursLeft = isEmpowered ? (profState.empoweredUntil - now) / HOUR_MS : 0;

  const classSpeed = cls.modifiers.profSpeedBonus?.[profId] || 0;
  const classXp = cls.modifiers.profXpBonus?.[profId] || 0;

  // Owned 1/5,000 Profession Pet grants permanent passive boost (+8% Speed & +8% XP) to its skill!
  const skillPet = PROFESSION_PET_MAP[profId];
  const ownsSkillPet = skillPet && (state.pets || []).includes(skillPet.id);
  const petSpeed = ownsSkillPet ? (skillPet.profBoost?.[profId]?.speed || 0.08) : 0;
  const petXp = ownsSkillPet ? (skillPet.profBoost?.[profId]?.xp || 0.08) : 0;

  const speedMult = hero.rest.idleSpeedMult * (1 + hero.idleSpeedBonus + classSpeed + petSpeed + (isEmpowered ? 0.35 : 0));
  const xpMult = hero.rest.xpMult * (1 + hero.xpBonus + classXp + petXp + (isEmpowered ? 0.25 : 0));
  const doubleLootChance = Math.min(0.85, 0.02 + hero.doubleLoot + (isEmpowered ? 0.15 : 0));
  const resourceSaveChance = Math.min(0.8, hero.resourceSave + (isEmpowered ? 0.15 : 0));
  const cap = profState.cap || 75;
  const level = skillLevelFromXp(profState.xp, cap);

  return {
    isEmpowered,
    empowerHoursLeft,
    ownsSkillPet,
    skillPet,
    speedMult,
    xpMult,
    doubleLootChance,
    resourceSaveChance,
    level,
    cap,
    atCap: level >= cap && cap < 300,
    nextTier: getNextTier(cap),
  };
}

export function upgradeProfessionTier(state, profId) {
  const profState = state.professions[profId];
  const prof = PROFESSIONS[profId];
  if (!profState || !prof) return { ok: false, msg: 'Unknown profession.' };
  const next = getNextTier(profState.cap || 75);
  if (!next) return { ok: false, msg: `${prof.name} is already at Artisan cap (300)!` };
  if (state.character.level < next.reqCharLevel) {
    return { ok: false, msg: `Requires Hero Level ${next.reqCharLevel} to train ${next.name} ${prof.name}.` };
  }
  if (state.character.gold < next.costGold) {
    return { ok: false, msg: `Requires ${next.costGold.toLocaleString()}g to train ${next.name} ${prof.name}.` };
  }
  state.character.gold -= next.costGold;
  profState.cap = next.cap;
  const newAchs = evaluateAchievements(state);
  return { ok: true, msg: `Trained ${next.name} ${prof.name}! Max skill raised to ${next.cap}.`, newAchs };
}

export function awardCharXp(state, amount, respectDailyCap = false) {
  let granted = Math.max(0, Math.round(amount));
  let capped = false;
  if (respectDailyCap) {
    const cap = getDailyQuestXpCap(state.character.level);
    const remaining = Math.max(0, cap - state.quests.xpEarnedToday);
    if (granted > remaining) { granted = remaining; capped = true; }
    state.quests.xpEarnedToday += granted;
  }
  const prevLevel = state.character.level;
  state.character.xp += granted;
  state.character.level = charLevelFromXp(state.character.xp);
  const leveledUp = state.character.level > prevLevel;
  const newAchs = evaluateAchievements(state);
  return { granted, capped, leveledUp, newLevel: state.character.level, newAchs };
}

// === GEAR, CONSUMABLES & AUTHENTIC CLASSIC ENCHANTING ===
export function equipItem(state, itemId) {
  const item = ITEMS[itemId];
  if (!item || item.type !== 'gear') return { ok: false, msg: 'Not equippable gear.' };
  if (!removeItem(state, itemId, 1)) return { ok: false, msg: 'Item not in bank.' };

  let targetSlot = item.slot;
  if (targetSlot === 'finger1' && state.equipment.finger1 && !state.equipment.finger2) targetSlot = 'finger2';
  if (targetSlot === 'finger2' && state.equipment.finger2 && !state.equipment.finger1) targetSlot = 'finger1';
  if (targetSlot === 'trinket1' && state.equipment.trinket1 && !state.equipment.trinket2) targetSlot = 'trinket2';
  if (targetSlot === 'trinket2' && state.equipment.trinket2 && !state.equipment.trinket1) targetSlot = 'trinket1';

  const prev = state.equipment[targetSlot];
  if (prev) addItem(state, prev, 1);
  state.equipment[targetSlot] = itemId;
  return { ok: true, msg: `Equipped ${item.name}!` };
}

export function unequipSlot(state, slotKey) {
  const cur = state.equipment[slotKey];
  if (!cur) return { ok: false, msg: 'Slot is empty.' };
  const added = addItem(state, cur, 1);
  if (!added.ok) return { ok: false, msg: 'Bank is full (100/100 slots)!' };
  state.equipment[slotKey] = null;
  return { ok: true, msg: `Unequipped ${ITEMS[cur]?.name || cur} to Bank.` };
}

export function useConsumable(state, itemId, now = Date.now()) {
  const item = ITEMS[itemId];
  if (!item || item.type !== 'consumable') return { ok: false, msg: 'Cannot use this item.' };
  if (!removeItem(state, itemId, 1)) return { ok: false, msg: 'None left in bank.' };
  const durationMs = Math.round((item.durationMin || 60) * 60 * 1000);
  state.activeBuffs[item.consumeSlot] = { itemId, expiresAt: now + durationMs };
  return { ok: true, msg: `Activated ${item.name} (${item.durationMin}m)!` };
}

// Grant Enchanting skill XP cleanly up to Trainer Cap
function addEnchantingXp(state, baseXp) {
  const mods = getProfessionModifiers(state, 'enchanting');
  const pState = state.professions.enchanting;
  const maxXp = xpForSkillLevel(pState.cap || 75);
  const gain = Math.round(baseXp * mods.xpMult);
  const actual = Math.max(0, Math.min(maxXp - pState.xp, gain));
  pState.xp += actual;
  return actual;
}

// Authentic Classic Enchanting: Apply an enchant directly onto your equipped gear slot & level Enchanting!
export function performDirectEnchant(state, actionId) {
  const action = PROFESSIONS.enchanting.actions.find((a) => a.id === actionId);
  if (!action || !action.isDirectEnchant) return { ok: false, msg: 'Unknown enchant formula.' };
  const mods = getProfessionModifiers(state, 'enchanting');
  if (mods.level < action.level) {
    return { ok: false, msg: `Requires Enchanting skill ${action.level} (you are ${mods.level}).` };
  }
  const encItem = ITEMS[action.enchantItemId];
  if (!encItem) return { ok: false, msg: 'Missing enchant definition.' };
  if (!state.equipment[encItem.targetSlot]) {
    return { ok: false, msg: `Equip an item in your ${encItem.targetSlot.toUpperCase()} slot first to enchant it!` };
  }
  if (!hasIngredients(state, action.inputs)) {
    return { ok: false, msg: 'Missing required enchanting dust/essences/shards.' };
  }

  const preserved = Math.random() < mods.resourceSaveChance;
  if (!preserved) {
    for (const [inId, qty] of Object.entries(action.inputs)) removeItem(state, inId, qty);
  }
  state.enchants[encItem.targetSlot] = encItem.id;
  // Classic Orange/Yellow/Green/Grey taper on Enchanting formulas!
  const diff = getSkillDifficulty(mods.level, action.level);
  const xpGain = diff.mult > 0 ? addEnchantingXp(state, Math.round(action.xp * diff.mult)) : 0;
  const petDrop = rollProfessionSkillingPet(state, 'enchanting', 1);
  const newAchs = evaluateAchievements(state);

  return {
    ok: true,
    msg: `Enchanted your ${encItem.targetSlot.toUpperCase()} with ${encItem.name}! (+${xpGain} Enchanting XP${diff.tier === 'grey' ? ' · Grey/Trivial' : ''}${preserved ? ' · Mats Saved!' : ''}${petDrop ? ` · 🐾 ${petDrop.name}!` : ''})`,
    newAchs,
  };
}

export function applyEnchant(state, itemId) {
  const item = ITEMS[itemId];
  if (!item || item.type !== 'enchant') return { ok: false, msg: 'Not an enchant.' };
  if (!state.equipment[item.targetSlot]) {
    return { ok: false, msg: `Equip an item in your ${item.targetSlot.toUpperCase()} slot first!` };
  }
  if (!removeItem(state, itemId, 1)) return { ok: false, msg: 'Enchant not in bank.' };
  state.enchants[item.targetSlot] = itemId;
  const xpGain = addEnchantingXp(state, 90);
  return { ok: true, msg: `Applied ${item.name} (+${xpGain} Enchanting XP)!` };
}

// Authentic Classic Disenchanting: Breaks down unequipped gear into real Dust / Essences / Shards + Enchanting XP!
export function disenchantGear(state, itemId) {
  const item = ITEMS[itemId];
  if (!item || item.type !== 'gear') return { ok: false, msg: 'Only unequipped gear can be disenchanted.' };
  if (!removeItem(state, itemId, 1)) return { ok: false, msg: 'Item not found.' };

  const yields = [];
  let baseXp = 45;

  if (item.rarity === 'common') {
    yields.push(['strange_dust', 2]);
    if (Math.random() < 0.45) yields.push(['lesser_magic_essence', 1]);
    baseXp = 55;
  } else if (item.rarity === 'uncommon') {
    yields.push(['vision_dust', 2], ['greater_mystic_essence', 1]);
    baseXp = 120;
  } else if (item.rarity === 'rare') {
    yields.push(['large_brilliant_shard', 1], ['illusion_dust', 2]);
    if (Math.random() < 0.5) yields.push(['greater_eternal_essence', 1]);
    baseXp = 240;
  } else if (item.rarity === 'epic') {
    yields.push(['large_brilliant_shard', 2], ['greater_eternal_essence', 2], ['illusion_dust', 3]);
    baseXp = 420;
  } else {
    yields.push(['righteous_orb', 2], ['large_brilliant_shard', 4]);
    baseXp = 750;
  }

  for (const [mId, q] of yields) addItem(state, mId, q);
  const xpGain = addEnchantingXp(state, baseXp);
  const petDrop = rollProfessionSkillingPet(state, 'enchanting', 1);
  const lootText = yields.map(([mId, q]) => `${q}× ${ITEMS[mId]?.name}`).join(', ');
  const newAchs = evaluateAchievements(state);

  return { ok: true, msg: `Disenchanted ${item.name} → ${lootText} (+${xpGain} Enchanting XP${petDrop ? ` · 🐾 ${petDrop.name}!` : ''})`, newAchs };
}

export function sellItem(state, itemId, qty = 1) {
  const item = ITEMS[itemId];
  if (!item || item.sell <= 0) return { ok: false, msg: 'This item cannot be sold.' };
  const actual = Math.min(qty, state.inventory[itemId] || 0);
  if (actual <= 0) return { ok: false, msg: 'Nothing to sell.' };
  removeItem(state, itemId, actual);
  const gold = item.sell * actual;
  state.character.gold += gold;
  return { ok: true, msg: `Sold ${actual}× ${item.name} for ${gold.toLocaleString()}g.` };
}

// === CUSTOM EXERCISE BUILDER & PROGRESSION MODE TOGGLE ===
export function addCustomExercise(state, { name, category, equipment, startValue, usesBarbell, useDoubleProg }) {
  const cleanName = sanitizeText(name, 42);
  if (!cleanName) return { ok: false, msg: 'Please enter an exercise name.' };
  const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const eq = equipment || 'bodyweight';

  const ex = {
    id,
    name: cleanName,
    category,
    prefGroup: category === 'weighted' ? 'weighted_compound' : category === 'calisthenics' ? 'calisthenics_upper' : 'cardio_endurance',
    equipment: eq,
    muscleGroup: 'custom',
    isCustom: true,
    usesBarbell: Boolean(usesBarbell || eq === 'barbell'),
  };

  if (category === 'weighted') {
    const start10 = roundTo5(startValue || 95);
    ex.default10RM = start10;
    state.wave.lifts[id] = buildInitialLiftWave(start10);
    if (useDoubleProg) {
      if (!state.preferences.doubleProgExercises) state.preferences.doubleProgExercises = [];
      state.preferences.doubleProgExercises.push(id);
    }
  } else if (category === 'calisthenics') {
    ex.defaultReps = Math.max(1, Number(startValue) || 10);
  } else {
    ex.unit = 'min';
    ex.defaultTarget = Math.max(5, Number(startValue) || 15);
    state.cardioTargets[id] = ex.defaultTarget;
  }

  state.customExercises.push(ex);
  return { ok: true, exercise: ex, msg: `Added custom exercise: ${cleanName}!` };
}

export function deleteCustomExercise(state, exId) {
  state.customExercises = (state.customExercises || []).filter((e) => e.id !== exId);
  delete state.wave.lifts[exId];
  return { ok: true, msg: 'Removed custom exercise.' };
}

export function toggleExerciseInRoster(state, exId) {
  const hidden = new Set(state.preferences.hiddenExercises || []);
  if (hidden.has(exId)) hidden.delete(exId); else hidden.add(exId);
  state.preferences.hiddenExercises = Array.from(hidden);
}

export function toggleExerciseDoubleProg(state, exId) {
  const list = new Set(state.preferences.doubleProgExercises || []);
  if (list.has(exId)) list.delete(exId); else list.add(exId);
  state.preferences.doubleProgExercises = Array.from(list);
}

// === DUNGEON & SoD/CLASSIC RAID COMBAT (Strict Lv. 25 Raid Gate & Phase Order!) ===
function rollLoot(table, rareLuck = 0) {
  const drops = [];
  for (const entry of table || []) {
    const ch = Math.min(0.95, entry.chance * (1 + rareLuck));
    if (Math.random() <= ch) drops.push({ itemId: entry.itemId, qty: entry.qty || 1 });
  }
  return drops;
}

export function isFightingRaid(state) {
  if (state.character.level < 25) return false; // No raids before Hero Level 25!
  const raid = getRaid(state.combat.activeRaidId);
  if (!isRaidUnlocked(state, raid).unlocked) return false;
  if (state.wave.week === 4) return true; // Week 4 World Buffs!
  return state.combat.targetMode === 'raid' && (state.inventory.raid_key || 0) > 0;
}

export function dealEncounterDamage(state, { baseDamage, category, isPR = false, highRep = false, sourceLabel = 'Workout Strike' }) {
  const hero = getHeroStats(state);
  const cls = hero.cls;
  const tal = hero.talents;

  const catMult =
    category === 'weighted'
      ? cls.modifiers.weightedDmgMult + (tal.weightedDmgMult || 0)
      : category === 'calisthenics'
      ? cls.modifiers.calisthenicsDmgMult + (tal.calisthenicsDmgMult || 0)
      : cls.modifiers.cardioDmgMult + (tal.cardioDmgMult || 0);

  const isWeek4WorldBuffs = state.character.level >= 25 && state.wave.week === 4;
  const fightRaid = isFightingRaid(state);

  const isCrit = isPR || Math.random() < hero.critChance;
  const prBonus = (cls.modifiers.prCritMult || 1.0) + (tal.prCritMult || 0);
  const critMult = isPR ? 1.85 * prBonus : isCrit ? 1.5 : 1.0;

  let dmg = Math.round((baseDamage + hero.raidPower * 0.95) * catMult * hero.raidDmgMult * critMult);
  if (cls.id === 'warlock' && highRep) dmg = Math.round(dmg * 1.22);

  let windfuryProc = false;
  if (cls.modifiers.windfuryChance && Math.random() < cls.modifiers.windfuryChance) {
    dmg = Math.round(dmg * 1.6);
    windfuryProc = true;
  }

  if (fightRaid && isWeek4WorldBuffs) {
    dmg = Math.round(dmg * (isPR ? 3.0 : 1.75));
  }

  const events = [];
  const goldMult = 1 + (hero.goldBonus || 0);

  if (fightRaid) {
    let usedKey = false;
    if (!isWeek4WorldBuffs) { removeItem(state, 'raid_key', 1); usedKey = true; }

    const { raid, boss, bossIndex } = getActiveRaidBoss(state.combat.activeRaidId, state.combat.raidBossIndex);
    state.combat.raidHp = Math.max(0, state.combat.raidHp - dmg);

    const tags = [
      isWeek4WorldBuffs ? 'WORLD BUFFS' : usedKey ? 'RAID KEY' : '',
      isPR ? '1RM PR SHATTER!' : isCrit ? 'CRIT!' : '',
      windfuryProc ? 'WINDFURY!' : '',
    ].filter(Boolean).join(' · ');

    state.combat.log.unshift({
      time: Date.now(),
      text: `${sourceLabel} dealt ${dmg} dmg to ${boss.name} (${raid.name})${tags ? ` [${tags}]` : ''}`,
      type: isPR || isCrit || isWeek4WorldBuffs ? 'crit' : 'normal',
    });
    events.push({ type: 'damage', target: boss.name, dmg, isCrit, isPR, mode: 'raid' });

    if (state.combat.raidHp <= 0) {
      const [gMin, gMax] = boss.rewards.gold;
      const gold = Math.round((gMin + Math.floor(Math.random() * (gMax - gMin + 1))) * goldMult);
      state.character.gold += gold;
      state.character.raidsCleared += 1;
      awardCharXp(state, boss.rewards.charXp, false);

      const lootSummary = [];
      for (const [itemId, qty] of Object.entries(boss.rewards.guaranteed || {})) {
        addItem(state, itemId, qty);
        lootSummary.push(`${qty}× ${ITEMS[itemId]?.name || itemId}`);
      }
      const rolls = isWeek4WorldBuffs ? 2 : 1;
      for (let r = 0; r < rolls; r++) {
        for (const drop of rollLoot(boss.rewards.loot, hero.rareLuck)) {
          addItem(state, drop.itemId, drop.qty);
          lootSummary.push(`${drop.qty}× ${ITEMS[drop.itemId]?.name || drop.itemId}`);
        }
      }

      // Rare Raid Pet Drop!
      const raidPetPool = raid.id === 'gnomer_raid' ? ['mechanical_squirrel']
        : raid.id === 'st_raid' ? ['emerald_whelpling']
        : raid.id === 'mc' ? ['core_hound_pup', 'crimson_whelpling']
        : raid.id === 'naxx' ? ['mr_bigglesworth']
        : ['crimson_whelpling', 'hyacinth_macaw'];
      const petDrop = tryRollPetDrop(state, raidPetPool, 0.14);
      if (petDrop) lootSummary.push(`🐾 PET: ${petDrop.name}!`);

      const prog = state.combat.raidProgress[raid.id] || { bossIndex: 0, kills: {} };
      prog.kills[boss.id] = (prog.kills[boss.id] || 0) + 1;
      const nextIdx = bossIndex + 1 < raid.bosses.length ? bossIndex + 1 : 0;
      prog.bossIndex = nextIdx;
      state.combat.raidProgress[raid.id] = prog;
      state.combat.raidBossIndex = nextIdx;
      const nextBoss = raid.bosses[nextIdx];
      state.combat.raidHp = nextBoss.hp;
      state.combat.raidMaxHp = nextBoss.hp;

      const newAchs = evaluateAchievements(state);
      state.combat.log.unshift({
        time: Date.now(),
        text: `RAID BOSS SLAIN! ${boss.name} defeated! Loot: ${gold}g${lootSummary.length ? ', ' + lootSummary.join(', ') : ''}. Next: ${nextBoss.name}!`,
        type: 'kill',
      });
      events.push({ type: 'raid_kill', bossName: boss.name, raidName: raid.name, nextBossName: nextBoss.name, gold, lootSummary, newAchs });
    }
  } else {
    const dungeon = getDungeon(state.combat.activeDungeonId);
    const enc = dungeon.encounters[state.combat.encounterIndex] || dungeon.encounters[0];
    state.combat.encounterHp = Math.max(0, state.combat.encounterHp - dmg);

    state.combat.log.unshift({
      time: Date.now(),
      text: `${sourceLabel} struck ${enc.name} for ${dmg} dmg${isCrit ? ' [CRIT!]' : ''}${windfuryProc ? ' [WINDFURY!]' : ''}`,
      type: isCrit ? 'crit' : 'normal',
    });
    events.push({ type: 'damage', target: enc.name, dmg, isCrit, isPR, mode: 'dungeon' });

    if (state.combat.encounterHp <= 0) {
      const nextIdx = state.combat.encounterIndex + 1;
      if (nextIdx < dungeon.encounters.length) {
        state.combat.encounterIndex = nextIdx;
        const nextEnc = dungeon.encounters[nextIdx];
        state.combat.encounterHp = nextEnc.hp;
        state.combat.encounterMaxHp = nextEnc.hp;
        state.combat.log.unshift({ time: Date.now(), text: `Defeated ${enc.name}! Advancing to ${nextEnc.name}.`, type: 'kill' });
        events.push({ type: 'encounter_clear', clearedName: enc.name, nextName: nextEnc.name });
      } else {
        const [gMin, gMax] = dungeon.rewards.gold;
        const gold = Math.round((gMin + Math.floor(Math.random() * (gMax - gMin + 1))) * goldMult);
        state.character.gold += gold;
        state.character.dungeonsCleared += 1;
        awardCharXp(state, dungeon.rewards.charXp, false);

        const lootSummary = [];
        for (const [itemId, qty] of Object.entries(dungeon.rewards.guaranteed || {})) {
          addItem(state, itemId, qty);
          lootSummary.push(`${qty}× ${ITEMS[itemId]?.name || itemId}`);
        }
        for (const drop of rollLoot(dungeon.rewards.dropTable, hero.rareLuck)) {
          addItem(state, drop.itemId, drop.qty);
          lootSummary.push(`${drop.qty}× ${ITEMS[drop.itemId]?.name || drop.itemId}`);
        }

        // Rare Dungeon Pet Drop!
        const dngPets = dungeon.id === 'stratholme' || dungeon.id === 'scholomance'
          ? ['mr_bigglesworth', 'disgusting_oozeling']
          : dungeon.id === 'brd' ? ['core_hound_pup', 'worg_pup']
          : dungeon.id === 'lbrs' ? ['smolderweb_hatchling', 'worg_pup']
          : ['worg_pup', 'disgusting_oozeling', 'hyacinth_macaw'];
        const petDrop = tryRollPetDrop(state, dngPets, 0.08);
        if (petDrop) lootSummary.push(`🐾 PET: ${petDrop.name}!`);

        const newAchs = evaluateAchievements(state);
        state.combat.log.unshift({ time: Date.now(), text: `DUNGEON CLEARED: ${dungeon.name}! Earned ${gold}g, ${lootSummary.join(', ')}`, type: 'kill' });

        state.combat.encounterIndex = 0;
        state.combat.encounterHp = dungeon.encounters[0].hp;
        state.combat.encounterMaxHp = dungeon.encounters[0].hp;
        events.push({ type: 'dungeon_clear', dungeonName: dungeon.name, gold, lootSummary, newAchs });
      }
    }
  }

  state.combat.log = state.combat.log.slice(0, 40);
  return events;
}

// === LOG WORKOUT SET (Records Science Session Volume + Wave + Quests + Boss Strike!) ===
export function logWorkoutEntry(state, payload) {
  ensureDailyReset(state);
  const now = Date.now();
  const today = getTodayKey();
  const ex = getExerciseById(state, payload.exerciseId);
  if (!ex) return { ok: false, msg: 'Unknown exercise.' };

  const hero = getHeroStats(state, now);
  const cls = hero.cls;
  // Very first set of an exercise with no baseline entered: that set calibrates the exercise
  const firstEver = !(state.exerciseSessions?.[ex.id]?.length) && !getBaseline(state, ex.id);

  if (state.character.lastWorkoutDateKey !== today) {
    const graceHours = 72 + (cls.modifiers.extraRestHours || 0) + (hero.talents.extraRestHours || 0);
    const withinGrace = state.character.lastWorkoutAt && (now - state.character.lastWorkoutAt) <= graceHours * HOUR_MS;
    state.character.streakDays = withinGrace ? (state.character.streakDays || 0) + 1 : 1;
    state.character.bestStreak = Math.max(state.character.bestStreak || 0, state.character.streakDays);
    state.character.totalWorkouts += 1;
    state.character.lastWorkoutDateKey = today;
  }
  state.character.lastWorkoutAt = now;
  state.character.totalSets += 1;

  // Record in Science-Based Progressive Overload Session Tracker!
  const session = recordExerciseSessionSet(state, ex, {
    weight: Number(payload.weight) || 0,
    reps: Number(payload.reps) || 0,
    minutes: Number(payload.minutes) || 0,
  });

  // Empower profession for 24h (30h for Priest)
  const empowerProfId = payload.empowerProfId || state.preferences.selectedEmpowerProf;
  let empoweredProfName = null;
  if (empowerProfId && state.professions[empowerProfId]) {
    const empHrs = 24 + (cls.modifiers.empowerExtraHours || 0);
    state.professions[empowerProfId].empoweredUntil = now + empHrs * HOUR_MS;
    state.preferences.selectedEmpowerProf = empowerProfId;
    empoweredProfName = PROFESSIONS[empowerProfId]?.name;
  }

  let isPR = false;
  let hitWaveTarget = false;
  let ladderReadyToAscend = false;
  let highRep = false;
  let summaryText = '';
  let baseXp = 32 + state.character.level * 3;
  let baseDamage = 58;

  if (ex.category === 'weighted') {
    const weight = Math.max(5, Number(payload.weight) || 45);
    const reps = Math.max(1, Number(payload.reps) || 1);
    highRep = reps >= 8;
    const maxW = getMaxWaveWeekForLevel(state.character.level);
    const week = Math.min(state.wave.week, maxW);
    const targetReps = WAVE_PHASES[week].reps;

    if (!state.wave.lifts[ex.id]) state.wave.lifts[ex.id] = buildInitialLiftWave(ex.default10RM || 95);
    let lift = state.wave.lifts[ex.id];
    const setE1RM = Math.round(estimate1RM(weight, reps));
    if (firstEver) {
      // Calibrate from what they actually did instead of a generic default
      lift = buildInitialLiftWave(estimate1RM(weight, reps) / (1 + 10 / 30));
      lift.bestE1RM = setE1RM;
      state.wave.lifts[ex.id] = lift;
    }

    if (!isDoubleProgressionExercise(state, ex)) {
      hitWaveTarget = recordWaveSet(lift, week, weight, reps, targetReps, now).hit;
    }

    // PRs: a tested single heavier than ever (any week), or a new best estimated 1RM (≤20 reps)
    const prevBestE1 = lift.bestE1RM || 0;
    const tested1RMPR = reps === 1 && weight > (lift.best1RM || 0) && lift.best1RM > 0;
    const e1rmPR = !firstEver && reps <= 20 && setE1RM > prevBestE1;
    if (reps === 1) lift.best1RM = Math.max(lift.best1RM || 0, weight);
    if (reps <= 20) lift.bestE1RM = Math.max(prevBestE1, setE1RM);

    if (tested1RMPR || e1rmPR) {
      isPR = true;
      state.character.totalPRs += 1;
      baseXp += week === 4 ? 85 : 50;
      baseDamage += week === 4 ? 120 : 70;
    } else if (hitWaveTarget) {
      baseXp += 22;
      baseDamage += 32;
      if (cls.id === 'warrior') baseDamage += 22;
    }

    summaryText = `${ex.name}: ${weight} lbs × ${reps} reps`;
    baseDamage += Math.min(48, Math.round(reps * 3));
  } else if (ex.category === 'calisthenics') {
    const reps = Math.max(1, Number(payload.reps) || 1);
    highRep = reps >= 8;
    if (ex.ladderId && CALISTHENICS_LADDERS[ex.ladderId]) {
      const ladder = CALISTHENICS_LADDERS[ex.ladderId];
      const lState = state.calisthenics[ex.ladderId];
      const step = ladder.steps[lState.stepIndex] || ladder.steps[0];
      lState.totalReps = (lState.totalReps || 0) + reps;
      if (reps > (lState.bestRepsAtStep || 0)) {
        lState.bestRepsAtStep = reps;
        if (reps >= step.masteryReps && lState.stepIndex < ladder.steps.length - 1) {
          ladderReadyToAscend = true;
          isPR = true;
        }
      }
      if (reps >= lState.targetReps) { baseXp += 16; baseDamage += 24; }
      summaryText = `${step.name}: ${reps} reps (${session.sets.length} sets · ${session.totalReps} total)`;
    } else {
      summaryText = `${ex.name}: ${reps} reps (${session.sets.length} sets · ${session.totalReps} total)`;
      if (reps >= (ex.defaultReps || 10)) { baseXp += 16; baseDamage += 24; }
    }
    baseDamage += Math.min(48, reps * 2.5);
  } else {
    const minutes = Math.max(1, Number(payload.minutes) || 10);
    summaryText = `${ex.name}: ${minutes} min`;
    baseXp += Math.min(80, Math.round(minutes * 2.2));
    baseDamage += Math.min(95, Math.round(minutes * 4));
  }

  const catXpMult =
    ex.category === 'weighted'
      ? cls.modifiers.weightedXpMult
      : ex.category === 'calisthenics'
      ? cls.modifiers.calisthenicsXpMult
      : cls.modifiers.cardioXpMult;

  const totalXpAttempt = Math.round(baseXp * catXpMult * (1 + hero.xpBonus));
  const xpResult = awardCharXp(state, totalXpAttempt, true);

  const combatEvents = dealEncounterDamage(state, {
    baseDamage,
    category: ex.category,
    isPR,
    highRep,
    sourceLabel: summaryText,
  });

  const completedQuests = [];
  for (const q of state.quests.daily) {
    if (q.completed) continue;
    if (q.exerciseId === ex.id) {
      const inc = ex.category === 'cardio' ? Math.max(1, Number(payload.minutes) || 10) : 1;
      q.progress = Math.min(q.targetCount, q.progress + inc);
      if (q.progress >= q.targetCount) { q.completed = true; completedQuests.push(q); }
    }
  }

  state.workoutHistory.unshift({
    id: `w_${now}_${Math.random().toString(36).slice(2, 6)}`,
    date: now,
    exerciseId: ex.id,
    category: ex.category,
    summary: summaryText,
    xp: xpResult.granted,
    isPR,
    empoweredProf: empoweredProfName,
  });
  state.workoutHistory = state.workoutHistory.slice(0, WORKOUT_HISTORY_MAX);

  const newAchs = evaluateAchievements(state);
  return {
    ok: true,
    summaryText,
    xpResult,
    isPR,
    hitWaveTarget,
    ladderReadyToAscend,
    empoweredProfName,
    combatEvents,
    completedQuests,
    newAchs: [...(xpResult.newAchs || []), ...newAchs],
  };
}

export function claimDailyQuest(state, questId) {
  const q = state.quests.daily.find((d) => d.id === questId);
  if (!q || !q.completed || q.claimed) return { ok: false, msg: 'Quest not ready to claim.' };
  q.claimed = true;

  const hero = getHeroStats(state);
  const xpMult = state.character.classId === 'priest' ? 1.2 : 1.0;
  // Quest claims are limited to 4/day already, so they bypass the per-set daily XP cap
  const xpResult = awardCharXp(state, Math.round(q.xpReward * xpMult), false);
  const gold = Math.round(q.goldReward * (1 + (hero.goldBonus || 0)));
  state.character.gold += gold;

  const lootNames = [];
  for (const [itemId, qty] of Object.entries(q.lootReward || {})) {
    addItem(state, itemId, qty);
    lootNames.push(`${qty}× ${ITEMS[itemId]?.name || itemId}`);
  }

  const bonusBase = state.character.classId === 'paladin' ? 105 : 48;
  const combatEvents = dealEncounterDamage(state, {
    baseDamage: bonusBase,
    category: q.category,
    isPR: q.isBonusChallenge,
    sourceLabel: `Quest Claimed: ${q.title}`,
  });

  return { ok: true, quest: q, xpResult, gold, lootNames, combatEvents };
}

export function completeRepeatableQuest(state, repQuest) {
  ensureDailyReset(state);
  let res;
  if (repQuest.quickAction.type === 'quick_calisthenics') {
    res = logWorkoutEntry(state, {
      exerciseId: repQuest.quickAction.exerciseId,
      reps: repQuest.quickAction.reps,
      empowerProfId: state.preferences.selectedEmpowerProf,
    });
  } else if (repQuest.quickAction.type === 'quick_cardio') {
    res = logWorkoutEntry(state, {
      exerciseId: repQuest.quickAction.exerciseId,
      minutes: repQuest.quickAction.minutes,
      empowerProfId: state.preferences.selectedEmpowerProf,
    });
  } else {
    const xpResult = awardCharXp(state, repQuest.xpReward, true);
    res = { ok: true, xpResult, summaryText: repQuest.title, combatEvents: [] };
  }
  state.character.gold += repQuest.goldReward;
  state.quests.repeatableCompletionsToday[repQuest.id] =
    (state.quests.repeatableCompletionsToday[repQuest.id] || 0) + 1;
  return res;
}

// === ADVANCE WAVE WEEK (3-Week Cycle <Lv.25, 4-Week w/ 1RM World Buffs at Lv.25+!) ===
export function advanceGlobalWaveWeek(state) {
  addItem(state, 'raid_key', 2);
  const maxWeek = getMaxWaveWeekForLevel(state.character.level);

  if (state.wave.week < maxWeek) {
    state.wave.week += 1;
    state.wave.weekStartedAt = Date.now();
    state.quests.daily = generateDailyQuests(state, state.wave.week * 13);
    return { newCycle: false, cycle: state.wave.cycle, week: state.wave.week, maxWeek, phase: WAVE_PHASES[state.wave.week] };
  }

  const completedCycle = state.wave.cycle;
  const hadWeek4 = maxWeek === 4;
  const nextLifts = {};
  const outcomes = [];
  for (const [id, lift] of Object.entries(state.wave.lifts)) {
    const ex = getExerciseById(state, id);
    const res = rollLiftToNextCycle(lift, completedCycle, hadWeek4, ex);
    nextLifts[id] = res.lift;
    if (res.outcome !== 'untrained' && ex && !isDoubleProgressionExercise(state, ex)) {
      outcomes.push({ id, name: ex.name, outcome: res.outcome, reason: res.reason, fromTM: res.fromTM, toTM: res.toTM });
    }
  }
  state.wave.lifts = nextLifts;
  state.wave.cycle += 1;
  state.wave.week = 1;
  state.wave.weekStartedAt = Date.now();
  state.quests.daily = generateDailyQuests(state, state.wave.cycle * 31);
  const newAchs = evaluateAchievements(state);
  return { newCycle: true, hadWeek4, cycle: state.wave.cycle, week: 1, maxWeek, phase: WAVE_PHASES[1], newAchs, outcomes };
}

export function ascendCalisthenicsLadder(state, ladderId) {
  const ladder = CALISTHENICS_LADDERS[ladderId];
  const lState = state.calisthenics[ladderId];
  if (!ladder || !lState) return { ok: false, msg: 'Ladder not found.' };
  if (lState.stepIndex >= ladder.steps.length - 1) return { ok: false, msg: 'Already at max tier!' };
  lState.stepIndex += 1;
  const nextStep = ladder.steps[lState.stepIndex];
  lState.targetReps = nextStep.defaultReps;
  lState.bestRepsAtStep = 0;
  awardCharXp(state, 140, false);
  return { ok: true, msg: `Ascended to ${nextStep.name}! (+140 Bonus XP)` };
}

// === 1/5,000 DEDICATED PROFESSION PET ROLL ===
function rollProfessionSkillingPet(state, profId, actionCount = 1) {
  const pet = PROFESSION_PET_MAP[profId];
  if (!pet || (state.pets || []).includes(pet.id) || actionCount <= 0) return null;
  const hero = getHeroStats(state);
  const perActionChance = (1 / 5000) * (1 + (hero.rareLuck || 0));
  // Exact binomial probability of >=1 drop in actionCount actions
  const combinedChance = 1 - Math.pow(1 - perActionChance, actionCount);
  if (Math.random() <= combinedChance) {
    state.pets.push(pet.id);
    if (!state.activePetId) state.activePetId = pet.id;
    return pet;
  }
  return null;
}

function pushRecentIdleLoot(state, text) {
  if (!text) return;
  if (!Array.isArray(state.idle.recentLoot)) state.idle.recentLoot = [];
  state.idle.recentLoot.unshift({ text, time: Date.now() });
  state.idle.recentLoot = state.idle.recentLoot.slice(0, 6);
}

// === IDLE TASK CONTROLS (Profession | Outdoor Questing Zone | Idle Classic Dungeon) ===
export function startIdleProfession(state, profId, actionId) {
  state.idle.mode = 'profession';
  state.idle.activeProfession = profId;
  state.idle.activeActionId = actionId;
  state.idle.actionProgressMs = 0;
  state.lastTickAt = Date.now();
}

export function startIdleZone(state, zoneId) {
  const z = getQuestingZone(zoneId);
  if (state.character.level < z.minLevel) return { ok: false, msg: `Requires Hero Level ${z.minLevel}.` };
  state.idle.mode = 'zone';
  state.idle.activeZoneId = z.id;
  state.idle.zoneMobIndex = 0;
  state.idle.zoneMobHp = z.mobs[0].hp;
  state.idle.zoneMobMaxHp = z.mobs[0].hp;
  state.idle.actionProgressMs = 0;
  state.lastTickAt = Date.now();
  return { ok: true, msg: `Idle hunting in ${z.name}!` };
}

export function startIdleDungeon(state, dungeonId) {
  const d = getDungeon(dungeonId);
  if (state.character.level < d.minLevel) return { ok: false, msg: `Requires Hero Level ${d.minLevel}.` };
  selectDungeon(state, d.id);
  state.idle.mode = 'dungeon';
  state.idle.actionProgressMs = 0;
  state.lastTickAt = Date.now();
  return { ok: true, msg: `Running Idle Dungeon: ${d.name}!` };
}

export function stopIdleActivity(state) {
  state.idle.mode = 'none';
  state.idle.activeActionId = null;
  state.idle.actionProgressMs = 0;
}

// Summary for the Always-Visible Global Mini Progress Bar!
export function getIdleBarSummary(state, now = Date.now()) {
  const mode = state.idle.mode || (state.idle.activeActionId ? 'profession' : 'none');
  const recentLoot = state.idle.recentLoot || [];

  if (mode === 'profession' && state.idle.activeProfession && state.idle.activeActionId) {
    const prof = PROFESSIONS[state.idle.activeProfession];
    const act = prof?.actions.find((a) => a.id === state.idle.activeActionId);
    if (!prof || !act) return { active: false, recentLoot };
    const mods = getProfessionModifiers(state, prof.id, now);
    const diff = getSkillDifficulty(mods.level, act.level);
    const effTime = Math.max(800, act.timeMs / mods.speedMult);
    const pct = Math.min(100, Math.round(((state.idle.actionProgressMs || 0) / effTime) * 100));
    return {
      active: true,
      mode: 'profession',
      title: `${prof.name} (${mods.level}/${mods.cap}): ${act.name}`,
      subtitle: `${diff.label} · ${(effTime / 1000).toFixed(1)}s`,
      color: diff.color,
      iconName: prof.icon,
      progressPct: pct,
      navTarget: `prof:${prof.id}`,
      recentLoot,
    };
  }

  if (mode === 'zone') {
    const z = getQuestingZone(state.idle.activeZoneId);
    const mob = z.mobs[state.idle.zoneMobIndex || 0] || z.mobs[0];
    const hero = getHeroStats(state, now);
    const swingMs = Math.max(1100, 2600 / (hero.rest.idleSpeedMult * (1 + hero.idleSpeedBonus)));
    const pct = Math.min(100, Math.round(((state.idle.actionProgressMs || 0) / swingMs) * 100));
    return {
      active: true,
      mode: 'zone',
      title: `Idle Zone: ${z.name} — ${mob.name}`,
      subtitle: (() => { const c = getIdleDailyCaps(state); const d = ensureIdleDay(state); return `Mob HP: ${state.idle.zoneMobHp}/${state.idle.zoneMobMaxHp} · Idle XP ${d.xp}/${c.xp} · Gold ${d.gold}/${c.gold} today`; })(),
      color: '#4ade80',
      iconName: 'sword',
      progressPct: pct,
      navTarget: 'raids',
      recentLoot,
    };
  }

  if (mode === 'dungeon') {
    const d = getDungeon(state.combat.activeDungeonId);
    const enc = d.encounters[state.combat.encounterIndex || 0] || d.encounters[0];
    const hero = getHeroStats(state, now);
    const swingMs = Math.max(1200, 2800 / (hero.rest.idleSpeedMult * (1 + hero.idleSpeedBonus)));
    const pct = Math.min(100, Math.round(((state.idle.actionProgressMs || 0) / swingMs) * 100));
    return {
      active: true,
      mode: 'dungeon',
      title: `Idle Dungeon: ${d.name} — ${enc.name}`,
      subtitle: (() => { const c = getIdleDailyCaps(state); const t = ensureIdleDay(state); return t.dmg >= c.dmg ? `Idle energy spent for today (10% of a workout) — log a set to keep fighting!` : `Boss HP: ${state.combat.encounterHp}/${state.combat.encounterMaxHp} · Idle dmg ${t.dmg}/${c.dmg} today`; })(),
      color: '#f59e0b',
      iconName: 'skull',
      progressPct: pct,
      navTarget: 'raids',
      recentLoot,
    };
  }

  return { active: false, mode: 'none', recentLoot };
}

// === MELVOR IDLE LOOP: PROFESSIONS (WITH ORANGE/YELLOW/GREEN/GREY TAPER & 1/5000 PETS) + IDLE ZONES + IDLE DUNGEONS ===
export function stepIdleProgress(state, deltaMs, now = Date.now()) {
  const summary = {
    actionsCompleted: 0,
    xpGained: 0,
    itemsGained: {},
    goldGained: 0,
    petDropped: null,
    stoppedReason: null,
    professionName: null,
    actionName: null,
  };

  const mode = state.idle.mode || (state.idle.activeActionId ? 'profession' : 'none');
  if (mode === 'none') return summary;

  const cappedDelta = Math.min(deltaMs, 24 * HOUR_MS);

  // --- MODE 1: IDLE OUTDOOR QUESTING ZONE ---
  if (mode === 'zone') {
    const zone = getQuestingZone(state.idle.activeZoneId);
    const hero = getHeroStats(state, now);
    const swingMs = Math.max(1100, 2600 / (hero.rest.idleSpeedMult * (1 + hero.idleSpeedBonus)));
    const totalProg = (state.idle.actionProgressMs || 0) + cappedDelta;
    const swings = Math.floor(totalProg / swingMs);
    if (swings <= 0) { state.idle.actionProgressMs = totalProg; return summary; }

    summary.professionName = zone.name;
    summary.actionName = 'Outdoor Mob Farming';
    const caps = getIdleDailyCaps(state);

    const idleDps = Math.max(12, Math.round((14 + hero.raidPower * 0.42) * (1 + hero.critChance * 0.4)));
    let kills = 0;

    for (let i = 0; i < swings; i++) {
      const mob = zone.mobs[state.idle.zoneMobIndex || 0] || zone.mobs[0];
      state.idle.zoneMobHp = Math.max(0, (state.idle.zoneMobHp || mob.hp) - idleDps);
      if (state.idle.zoneMobHp <= 0) {
        kills++;
        const [gMin, gMax] = mob.gold;
        const g = takeIdleBudget(state, 'gold', Math.round((gMin + Math.floor(Math.random() * (gMax - gMin + 1))) * (1 + (hero.goldBonus || 0))), caps);
        state.character.gold += g;
        summary.goldGained += g;

        // Idle Hero XP is capped at 10% of a reference workout per day (workouts stay king!)
        const mobXp = takeIdleBudget(state, 'xp', Math.max(1, Math.round(mob.xp * hero.rest.xpMult)), caps);
        if (mobXp > 0) awardCharXp(state, mobXp, false);
        summary.xpGained += mobXp;

        for (const drop of rollLoot(zone.drops, hero.rareLuck)) {
          const res = addItem(state, drop.itemId, drop.qty);
          if (res.ok) summary.itemsGained[drop.itemId] = (summary.itemsGained[drop.itemId] || 0) + drop.qty;
        }

        const nextIdx = Math.floor(Math.random() * zone.mobs.length);
        state.idle.zoneMobIndex = nextIdx;
        state.idle.zoneMobHp = zone.mobs[nextIdx].hp;
        state.idle.zoneMobMaxHp = zone.mobs[nextIdx].hp;
      }
    }

    if (kills > 0 && zone.id === 'stv') {
      const pet = tryRollPetDrop(state, ['hyacinth_macaw'], Math.min(0.15, kills * 0.002));
      if (pet) summary.petDropped = pet;
    }

    state.idle.actionProgressMs = totalProg - swings * swingMs;
    summary.actionsCompleted = swings;

    if (kills > 0) {
      const lootTags = Object.entries(summary.itemsGained).slice(0, 3).map(([id, q]) => `+${q}× ${ITEMS[id]?.name || id}`);
      pushRecentIdleLoot(state, `${kills} kill${kills > 1 ? 's' : ''}: +${summary.xpGained} XP, +${summary.goldGained}g${lootTags.length ? ' · ' + lootTags.join(', ') : ''}`);
    }
    return summary;
  }

  // --- MODE 2: IDLE CLASSIC DUNGEON ---
  if (mode === 'dungeon') {
    const dungeon = getDungeon(state.combat.activeDungeonId);
    const hero = getHeroStats(state, now);
    const swingMs = Math.max(1200, 2800 / (hero.rest.idleSpeedMult * (1 + hero.idleSpeedBonus)));
    const totalProg = (state.idle.actionProgressMs || 0) + cappedDelta;
    const swings = Math.floor(totalProg / swingMs);
    if (swings <= 0) { state.idle.actionProgressMs = totalProg; return summary; }

    summary.professionName = dungeon.name;
    summary.actionName = 'Idle Dungeon Delve';
    const caps = getIdleDailyCaps(state);

    const idleDps = Math.max(14, Math.round((16 + hero.raidPower * 0.38) * (1 + hero.critChance * 0.4)));
    let clears = 0;
    let swingsDone = 0;

    for (let i = 0; i < swings; i++) {
      // Idle damage budget: 10% of a reference workout's damage per day
      const hit = takeIdleBudget(state, 'dmg', idleDps, caps);
      if (hit <= 0) { summary.idleCapped = true; break; }
      swingsDone++;
      state.combat.encounterHp = Math.max(0, state.combat.encounterHp - hit);
      if (state.combat.encounterHp <= 0) {
        const nextIdx = (state.combat.encounterIndex || 0) + 1;
        if (nextIdx < dungeon.encounters.length) {
          state.combat.encounterIndex = nextIdx;
          state.combat.encounterHp = dungeon.encounters[nextIdx].hp;
          state.combat.encounterMaxHp = dungeon.encounters[nextIdx].hp;
        } else {
          clears++;
          state.character.dungeonsCleared += 1;
          const [gMin, gMax] = dungeon.rewards.gold;
          const g = takeIdleBudget(state, 'gold', Math.round((gMin + Math.floor(Math.random() * (gMax - gMin + 1))) * (1 + (hero.goldBonus || 0))), caps);
          state.character.gold += g;
          summary.goldGained += g;

          // Idle dungeon clears pay Hero XP from the same 10%-of-a-workout daily idle budget
          const idleClearXp = takeIdleBudget(state, 'xp', Math.round(dungeon.rewards.charXp * IDLE_SHARE), caps);
          if (idleClearXp > 0) awardCharXp(state, idleClearXp, false);
          summary.xpGained += idleClearXp;

          for (const [id, q] of Object.entries(dungeon.rewards.guaranteed || {})) {
            const res = addItem(state, id, q);
            if (res.ok) summary.itemsGained[id] = (summary.itemsGained[id] || 0) + q;
          }
          for (const drop of rollLoot(dungeon.rewards.dropTable, hero.rareLuck)) {
            const res = addItem(state, drop.itemId, drop.qty);
            if (res.ok) summary.itemsGained[drop.itemId] = (summary.itemsGained[drop.itemId] || 0) + drop.qty;
          }

          state.combat.encounterIndex = 0;
          state.combat.encounterHp = dungeon.encounters[0].hp;
          state.combat.encounterMaxHp = dungeon.encounters[0].hp;
        }
      }
    }

    if (clears > 0) {
      const pet = tryRollPetDrop(state, ['worg_pup', 'disgusting_oozeling', 'smolderweb_hatchling'], Math.min(0.2, clears * 0.04));
      if (pet) summary.petDropped = pet;
      const lootTags = Object.entries(summary.itemsGained).slice(0, 3).map(([id, q]) => `+${q}× ${ITEMS[id]?.name || id}`);
      pushRecentIdleLoot(state, `Cleared ${dungeon.name} (×${clears}): +${summary.xpGained} XP, +${summary.goldGained}g${lootTags.length ? ' · ' + lootTags.join(', ') : ''}`);
      evaluateAchievements(state);
    }

    state.idle.actionProgressMs = totalProg - swings * swingMs;
    summary.actionsCompleted = swingsDone;
    return summary;
  }

  // --- MODE 3: IDLE PROFESSION (12 CLASSIC PROFESSIONS WITH ORANGE/YELLOW/GREEN/GREY XP TAPER!) ---
  const profId = state.idle.activeProfession;
  const actionId = state.idle.activeActionId;
  if (!profId || !actionId) return summary;

  const prof = PROFESSIONS[profId];
  const action = prof?.actions.find((a) => a.id === actionId);
  if (!prof || !action || action.isDirectEnchant) return summary;

  const mods = getProfessionModifiers(state, profId, now);
  const effectiveTimeMs = Math.max(800, action.timeMs / mods.speedMult);
  const totalProgress = (state.idle.actionProgressMs || 0) + cappedDelta;
  const maxCompletions = Math.floor(totalProgress / effectiveTimeMs);
  if (maxCompletions <= 0) {
    state.idle.actionProgressMs = totalProgress;
    return summary;
  }

  const res = runProfessionActions(state, profId, actionId, maxCompletions, now);
  Object.assign(summary, res);

  if (res.completed > 0) {
    const lootTags = Object.entries(res.itemsGained).slice(0, 3).map(([id, q]) => `+${q}× ${ITEMS[id]?.name || id}`);
    pushRecentIdleLoot(state, `${lootTags.join(', ')}${res.xpGained > 0 ? ` (+${res.xpGained} ${prof.name} XP)` : ' (Grey — 0 XP)'}`);
  }

  if (res.stoppedReason) {
    // Stop cleanly (once) so the player gets ONE alert instead of a toast every few seconds
    state.idle.lastStop = { reason: res.stoppedReason, profId, actionId, actionName: action.name, profName: prof.name, at: now };
    state.idle.mode = 'none';
    state.idle.activeActionId = null;
    state.idle.actionProgressMs = 0;
  } else {
    state.idle.actionProgressMs = totalProgress - res.completed * effectiveTimeMs;
  }
  return summary;
}

// Runs `count` completions of a profession action. Shared by the idle loop and per-set workout hauls.
export function runProfessionActions(state, profId, actionId, count, now = Date.now()) {
  const out = { actionsCompleted: 0, completed: 0, xpGained: 0, itemsGained: {}, petDropped: null, stoppedReason: null, professionName: null, actionName: null };
  const prof = PROFESSIONS[profId];
  const action = prof?.actions.find((a) => a.id === actionId);
  if (!prof || !action || action.isDirectEnchant || count <= 0) return out;
  out.professionName = prof.name;
  out.actionName = action.name;

  const mods = getProfessionModifiers(state, profId, now);
  if (mods.level < action.level) {
    out.stoppedReason = 'Skill level too low';
    return out;
  }

  const pState = state.professions[profId];
  const cap = pState.cap || 75;
  const maxXpForCap = xpForSkillLevel(cap);

  let completed = 0;
  for (let i = 0; i < count; i++) {
    if (action.inputs && !hasIngredients(state, action.inputs)) {
      const missing = Object.keys(action.inputs).find((id) => (state.inventory[id] || 0) < action.inputs[id]);
      out.stoppedReason = `Out of ${ITEMS[missing]?.name || 'materials'}`;
      break;
    }

    let blocked = null;
    for (const outId of Object.keys(action.output || {})) {
      if ((state.inventory[outId] || 0) >= BANK_MAX_STACK) { blocked = `${ITEMS[outId]?.name || outId} is capped at 9,999`; break; }
      if ((state.inventory[outId] || 0) === 0 && getBankSlotCount(state) >= BANK_MAX_SLOTS) { blocked = 'Bank full (100/100 slots)'; break; }
    }
    if (blocked) { out.stoppedReason = blocked; break; }

    if (action.inputs) {
      const preserved = Math.random() < mods.resourceSaveChance;
      if (!preserved) {
        for (const [inId, qty] of Object.entries(action.inputs)) removeItem(state, inId, qty);
      }
    }

    const doubleProc = Math.random() < mods.doubleLootChance ? 2 : 1;
    for (const [outId, qty] of Object.entries(action.output || {})) {
      const before = state.inventory[outId] || 0;
      addItem(state, outId, qty * doubleProc);
      const gained = (state.inventory[outId] || 0) - before;
      if (gained > 0) out.itemsGained[outId] = (out.itemsGained[outId] || 0) + gained;
    }

    if (action.bonusDrop && Math.random() <= action.bonusDrop.chance) {
      const res = addItem(state, action.bonusDrop.itemId, 1);
      if (res.ok) out.itemsGained[action.bonusDrop.itemId] = (out.itemsGained[action.bonusDrop.itemId] || 0) + 1;
    }
    if (action.stoneDrop && Math.random() <= action.stoneDrop.chance) {
      const res = addItem(state, action.stoneDrop.itemId, 1);
      if (res.ok) out.itemsGained[action.stoneDrop.itemId] = (out.itemsGained[action.stoneDrop.itemId] || 0) + 1;
    }

    // Authentic Classic WoW Orange/Yellow/Green/Grey XP Taper!
    const curSkillLvl = skillLevelFromXp(pState.xp, cap);
    const diff = getSkillDifficulty(curSkillLvl, action.level);
    if (pState.xp < maxXpForCap && diff.mult > 0) {
      const xpAdd = Math.max(1, Math.round(action.xp * diff.mult * mods.xpMult));
      const newXp = Math.min(maxXpForCap, pState.xp + xpAdd);
      out.xpGained += newXp - pState.xp;
      pState.xp = newXp;
    }
    completed++;
  }

  if (completed > 0) {
    const pet = rollProfessionSkillingPet(state, profId, completed);
    if (pet) out.petDropped = pet;
    evaluateAchievements(state);
  }
  out.completed = completed;
  out.actionsCompleted = completed;
  return out;
}

// Best action the player can run right now for a profession (highest level they qualify for that has mats)
export function pickBestProfessionAction(state, profId) {
  const prof = PROFESSIONS[profId];
  if (!prof) return null;
  const mods = getProfessionModifiers(state, profId);
  const usable = prof.actions
    .filter((a) => !a.isDirectEnchant && a.level <= mods.level && (!a.inputs || hasIngredients(state, a.inputs)))
    .sort((a, b) => b.level - a.level);
  return usable[0] || null;
}

// === EVERY LOGGED SET = INSTANT PROFESSION HAUL ===
// The active idle profession (or your empowered pick) instantly performs a few actions per set.
export function grantSetHaul(state, { hitTarget = false, isPR = false } = {}) {
  let profId = null;
  let actionId = null;
  if (state.idle.mode === 'profession' && state.idle.activeProfession && state.idle.activeActionId) {
    profId = state.idle.activeProfession;
    actionId = state.idle.activeActionId;
  } else {
    profId = state.preferences.selectedEmpowerProf || 'mining';
    actionId = pickBestProfessionAction(state, profId)?.id || null;
  }
  if (!profId || !actionId) return null;
  const count = 3 + (hitTarget ? 1 : 0) + (isPR ? 2 : 0);
  const res = runProfessionActions(state, profId, actionId, count);
  return { ...res, profId, actionId, count };
}

export function selectDungeon(state, dungeonId) {
  const d = getDungeon(dungeonId);
  state.combat.activeDungeonId = d.id;
  state.combat.encounterIndex = 0;
  state.combat.encounterHp = d.encounters[0].hp;
  state.combat.encounterMaxHp = d.encounters[0].hp;
  state.combat.targetMode = 'dungeon';
}

export function selectRaid(state, raidId, bossIdx = null) {
  const r = getRaid(raidId);
  const check = isRaidUnlocked(state, r);
  if (!check.unlocked) return { ok: false, msg: `Locked: ${check.reason}` };
  const prog = state.combat.raidProgress[r.id] || { bossIndex: 0, kills: {} };
  const idx = bossIdx !== null ? Math.max(0, Math.min(bossIdx, r.bosses.length - 1)) : (prog.bossIndex || 0);
  state.combat.activeRaidId = r.id;
  state.combat.raidBossIndex = idx;
  state.combat.raidHp = r.bosses[idx].hp;
  state.combat.raidMaxHp = r.bosses[idx].hp;
  state.combat.targetMode = 'raid';
  return { ok: true, msg: `Targeted ${r.bosses[idx].name} in ${r.name}!` };
}

// Manual override: shift the Training Max (moves every week's target together)
export function adjustLiftTM(state, exerciseId, delta) {
  const lift = state.wave.lifts[exerciseId];
  if (!lift) return;
  setLiftTM(lift, Math.max(20, (lift.tm || 100) + delta));
}
