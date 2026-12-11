// World of Workout (Classic + Season of Discovery) — Main App Shell, Scroll Preservation, Hover Tooltips & Live Engine

import { CLASSES } from './data/classes.js';
import { GATHERING_PROFESSIONS, CRAFTING_PROFESSIONS, SECONDARY_PROFESSIONS, PROFESSIONS, skillLevelFromXp } from './data/professions.js';
import { ITEMS, RARITY_META } from './data/items.js';
import { getTotalTalentPointsForLevel, getSpentTalentPoints } from './data/talents.js';
import { WAVE_PHASES, getMaxWaveWeekForLevel } from './engine/wave.js';
import { generateDailyQuests, getRepeatableQuests } from './engine/quests.js';
import {
  loadState,
  saveState,
  createDefaultState,
  ensureDailyReset,
  getHeroStats,
  getProfessionModifiers,
  upgradeProfessionTier,
  stepIdleProgress,
  startIdleProfession,
  startIdleZone,
  startIdleDungeon,
  stopIdleActivity,
  getIdleBarSummary,
  logWorkoutEntry,
  claimDailyQuest,
  completeRepeatableQuest,
  advanceGlobalWaveWeek,
  ascendCalisthenicsLadder,
  equipItem,
  unequipSlot,
  useConsumable,
  applyEnchant,
  performDirectEnchant,
  disenchantGear,
  sellItem,
  moveItemToBankTab,
  renameBankTab,
  autoSortBank,
  addCustomExercise,
  deleteCustomExercise,
  toggleExerciseInRoster,
  toggleExerciseDoubleProg,
  spendTalentPoint,
  respecTalents,
  equipPet,
  equipTitle,
  selectDungeon,
  selectRaid,
  adjustLiftTM,
} from './engine/gameState.js';
import { getExerciseById } from './data/exercises.js';
import { getRecommendedRestSec } from './engine/progression.js';
import { icon } from './ui/icons.js';
import { createOnboardingDraft, applyOnboardingDraft, renderOnboarding } from './ui/onboarding.js';
import { renderDashboard, renderPlateCalcHtml, formatRestClock } from './ui/dashboard.js';
import { renderQuestsView } from './ui/questsView.js';
import { renderRaidsView } from './ui/raidsView.js';
import { renderWaveView } from './ui/waveView.js';
import { renderProfessionView, formatItemStats } from './ui/professionsView.js';
import { renderCharacterView } from './ui/characterView.js';
import { renderTalentsView } from './ui/talentsView.js';
import { renderCollectionsView } from './ui/collectionsView.js';
import { renderWorkoutView, renderSessionSummaryHtml, formatElapsed } from './ui/workoutView.js';
import { renderJournalView } from './ui/journalView.js';
import {
  suggestWorkout, startSession, toggleCircuit, currentRound, ensureSeedTemplates, addExerciseToSession, removeExerciseFromSession, setBaseline,
  logSessionSet, undoLastSessionSet, finishSession, discardSession, saveTemplate, deleteTemplate, describeHaul,
} from './engine/session.js';
import { addBodyWeight } from './engine/stats.js';
import { addPhoto, listPhotos, deletePhoto } from './engine/mediaStore.js';
import { systemNotify, subscribeForReminders, currentSubscriptionJson, requestNotificationPermission, mirrorStatusForReminders } from './engine/notify.js';

const appEl = document.getElementById('app');
const toastRoot = document.getElementById('toast-container');
const modalRoot = document.getElementById('modal-root');
const tooltipEl = document.getElementById('wow-tooltip');

let state = loadState();
ensureSeedTemplates(state);
let saveFailWarned = false;
let lastMirrorAt = 0;
function persist() {
  const ok = saveState(state);
  if (Date.now() - lastMirrorAt > 10000) { lastMirrorAt = Date.now(); mirrorStatusForReminders(state); }
  if (!ok && !saveFailWarned) {
    saveFailWarned = true;
    showToast('⚠ <strong>Could not save progress</strong> (device storage full or blocked). Export a backup from Hero, Gear & Bank!', 'gold');
  }
  return ok;
}
let onboardingDraft = createOnboardingDraft(state);

const uiState = {
  view: 'workout',
  sidebarOpen: false,
  progressExId: null,
  builder: null, // { name, exIds, editingId }
  builderAllEquip: false,
  ss: {}, // active session input values
  lastSetFeedback: '',
  journalPeriod: 'week',
  journalOffset: 0,
  pushSubJson: null,
  charTab: 'gear',
  waveTab: 'wave',
  raidsTab: 'dungeons',
  collectionsTab: 'pets',
  bankTab: -1,
  selectedBankItemId: null,
  loggerExerciseId: null,
  loggerLastExId: null,
  loggerWeight: 135,
  loggerReps: 10,
  loggerMinutes: 20,
  restTimer: {
    running: false,
    finished: false,
    remainingSec: state.preferences.restTimerSec || 90,
    lastTickMs: Date.now(),
  },
};

// === WEB AUDIO REST CHIME ===
function playRestDoneChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.36);
    });
  } catch { /* ignore */ }
}

function startRestTimer(seconds = null) {
  const dur = seconds !== null ? seconds : (state.preferences.restTimerSec || 90);
  uiState.restTimer.remainingSec = Math.max(5, dur);
  uiState.restTimer.running = true;
  uiState.restTimer.finished = false;
  uiState.restTimer.lastTickMs = Date.now();
}

// === TOASTS, ACHIEVEMENTS & MODALS ===
function showToast(message, variant = 'gold') {
  const el = document.createElement('div');
  el.className = `toast ${variant}`;
  el.innerHTML = message;
  // Keep at most 2 toasts on screen so they never bury the logging controls
  while (toastRoot.children.length >= 2) toastRoot.firstElementChild.remove();
  toastRoot.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 4200);
}

function notifyAchievements(achList) {
  if (!achList || !achList.length) return;
  const seen = new Set();
  for (const a of achList) {
    if (!a || seen.has(a.id)) continue;
    seen.add(a.id);
    showToast(`🏆 <strong>Achievement Unlocked: ${a.name}</strong> (+${a.points} pts${a.title ? ` · Title: ${a.title}` : ''})`, 'legendary');
  }
}

function showModal(title, bodyHtml) {
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-box">
        <div class="row-between" style="margin-bottom:12px">
          <h2 class="text-gold" style="font-size:18px">${title}</h2>
          <button class="btn btn-xs" id="modal-close-btn">✕</button>
        </div>
        ${bodyHtml}
        <div class="row" style="justify-content:flex-end;margin-top:16px">
          <button class="btn btn-primary btn-sm" id="modal-ok-btn">Continue Adventure</button>
        </div>
      </div>
    </div>
  `;
  const close = () => { modalRoot.innerHTML = ''; };
  document.getElementById('modal-close-btn')?.addEventListener('click', close);
  document.getElementById('modal-ok-btn')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') close();
  });
}

// === PROGRESS PHOTOS (IndexedDB, rendered after the main HTML) ===
let photoUrls = [];
async function hydratePhotos() {
  const grid = document.getElementById('photo-grid');
  if (!grid) return;
  try {
    const photos = await listPhotos();
    photoUrls.forEach((u) => URL.revokeObjectURL(u));
    photoUrls = [];
    if (!document.getElementById('photo-grid')) return;
    if (!photos.length) { grid.innerHTML = '<div class="text-xs text-dim">No photos yet. Add one to start your timeline.</div>'; return; }
    grid.innerHTML = photos.map((p) => {
      const url = URL.createObjectURL(p.blob);
      photoUrls.push(url);
      const d = new Date(p.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
      return `<figure class="photo-tile">
        <img src="${url}" alt="Progress photo ${d}" data-photo-view="${url}" data-photo-date="${d}${p.weightLbs ? ` · ${p.weightLbs} lbs` : ''}" />
        <figcaption><span>${d}${p.weightLbs ? ` · ${p.weightLbs} lbs` : ''}</span><button class="btn btn-xs" data-photo-delete="${p.id}" aria-label="Delete photo">🗑</button></figcaption>
      </figure>`;
    }).join('');
  } catch {
    grid.innerHTML = '<div class="text-xs text-crimson">Photos are unavailable in this browser mode.</div>';
  }
}

// One alert (toast + system notification if backgrounded) when idle work stops
function announceIdleStop(profName, reason) {
  if (state.preferences.notifyIdle === false) return;
  showToast(`<strong>${profName}</strong> stopped: ${reason}.`, 'gold');
  systemNotify(`${profName} stopped`, `${reason}. Open World of Workout to pick a new task.`, 'idle-stop');
}

// Shared feedback after a logged set (level ups, kills, achievements)
function announceSetResult(res) {
  if (res.xpResult?.leveledUp) {
    showToast(`🌟 <strong>DING! LEVEL ${res.xpResult.newLevel}!</strong>${res.xpResult.newLevel >= 10 ? ' +1 Talent Point earned!' : ''}`, 'legendary');
  }
  notifyAchievements(res.newAchs);
  for (const ev of res.combatEvents || []) {
    notifyAchievements(ev.newAchs);
    if (ev.type === 'dungeon_clear') showToast(`🏆 <strong>CLEARED ${ev.dungeonName}!</strong> +${ev.gold}g · ${ev.lootSummary.join(', ')}`, 'epic');
    else if (ev.type === 'encounter_clear' && !state.session) showToast(`⚔ Defeated <strong>${ev.clearedName}</strong>! Next: ${ev.nextName}`, 'gold');
    else if (ev.type === 'raid_kill') showToast(`💀 <strong>RAID BOSS DOWN: ${ev.bossName}!</strong> +${ev.gold}g · ${ev.lootSummary.join(', ')}`, 'legendary');
  }
  if (res.ladderReadyToAscend) showToast('🔥 <strong>Mastery reached!</strong> Ascend to a harder variation in Wave & Exercises.', 'epic');
}

// === CLASSIC WOW HOVER TOOLTIP ENGINE ===
function hideTooltip() {
  if (tooltipEl) tooltipEl.style.display = 'none';
}

function showItemTooltip(itemId, clientX, clientY) {
  const item = ITEMS[itemId];
  if (!item || !tooltipEl) { hideTooltip(); return; }
  const qty = state.inventory[itemId] || 0;
  const rarity = RARITY_META[item.rarity] || RARITY_META.common;

  tooltipEl.innerHTML = `
    <div class="fw-700 rarity-${item.rarity}" style="font-size:13px">${item.name}</div>
    <div class="row-between text-xs text-muted" style="margin:2px 0 5px">
      <span>${rarity.label} ${item.slot ? item.slot : item.type}</span>
      ${qty > 0 ? `<span>Owned: ×${qty.toLocaleString()}</span>` : ''}
    </div>
    ${item.stats ? `<div class="text-xs text-emerald" style="margin-bottom:4px">${formatItemStats(item.stats)}</div>` : ''}
    <div class="text-xs text-main" style="margin-bottom:4px">${item.desc}</div>
    <div class="row-between text-xs text-gold" style="border-top:1px solid rgba(255,255,255,0.08);padding-top:4px">
      <span>${item.sell > 0 ? `Sell Price: ${item.sell}g` : 'Soulbound / Quest Item'}</span>
      <span class="text-dim">Click to select</span>
    </div>
  `;
  tooltipEl.style.display = 'block';

  const pad = 14;
  const w = tooltipEl.offsetWidth || 260;
  const h = tooltipEl.offsetHeight || 120;
  let left = clientX + pad;
  let top = clientY + pad;
  if (left + w > window.innerWidth - 10) left = Math.max(10, clientX - w - pad);
  if (top + h > window.innerHeight - 10) top = Math.max(10, clientY - h - pad);
  tooltipEl.style.left = `${left}px`;
  tooltipEl.style.top = `${top}px`;
}

// === OFFLINE IDLE CATCH-UP ===
function processOfflineCatchup() {
  const now = Date.now();
  const elapsed = now - (state.lastTickAt || now);
  state.lastTickAt = now;
  if (!state.onboarded || elapsed < 20000) return;

  const summary = stepIdleProgress(state, elapsed, now);
  persist();

  if (summary.stoppedReason && elapsed < 10 * 60000) announceIdleStop(summary.professionName, summary.stoppedReason);
  // Short absences (e.g. phone locked between sets) are processed silently
  if (summary.actionsCompleted > 0 && elapsed >= 10 * 60000) {
    const minsAway = Math.round(Math.min(elapsed, 24 * 3600000) / 60000);
    const timeStr = minsAway >= 60 ? `${(minsAway / 60).toFixed(1)} hours` : `${minsAway} minutes`;
    const itemsHtml = Object.entries(summary.itemsGained)
      .map(([id, qty]) => `<span class="badge badge-gold">+${qty}× ${ITEMS[id]?.name || id}</span>`)
      .join(' ');

    showModal(
      `Welcome Back, ${state.character.name}!`,
      `
        <p class="text-sm text-muted">While away for <strong>${timeStr}</strong>, your hero continued <strong>${summary.professionName}: ${summary.actionName}</strong>.</p>
        <div class="subcard mt-2 stack-sm">
          <div class="row-between text-sm"><span>Actions Completed:</span><strong class="text-gold">${summary.actionsCompleted.toLocaleString()}</strong></div>
          <div class="row-between text-sm"><span>${summary.professionName} XP Gained:</span><strong class="text-emerald">+${summary.xpGained.toLocaleString()} XP</strong></div>
          ${summary.petDropped ? `<div class="text-sm rarity-epic fw-700">🐾 Rare Pet Found: ${summary.petDropped.name}!</div>` : ''}
          ${summary.stoppedReason ? `<div class="text-xs text-crimson">Paused: ${summary.stoppedReason}</div>` : ''}
          ${summary.idleCapped ? `<div class="text-xs text-gold">Idle energy spent for today (idle earns 10% of a workout). Log a set to keep the fight going!</div>` : ''}
        </div>
        ${itemsHtml ? `<div class="mt-2"><div class="field-label">Loot & Crafted Items</div><div class="row-wrap">${itemsHtml}</div></div>` : ''}
      `
    );
  }
}

// === RENDER SHELL WITH ZERO UNWANTED SCROLL JUMPS ===
function render({ resetMainScroll = false } = {}) {
  hideTooltip();

  // Capture current scroll positions BEFORE replacing DOM!
  const prevWinY = window.scrollY;
  const prevSidebar = appEl.querySelector('.sidebar');
  const prevSidebarScroll = prevSidebar ? prevSidebar.scrollTop : 0;

  if (!state.onboarded) {
    appEl.innerHTML = renderOnboarding(onboardingDraft);
    return;
  }

  ensureDailyReset(state);
  const now = Date.now();
  const hero = getHeroStats(state, now);
  const cls = hero.cls;
  const maxWeek = getMaxWaveWeekForLevel(state.character.level);
  const activeWeek = Math.min(state.wave.week, maxWeek);
  const wavePhase = WAVE_PHASES[activeWeek];
  const claimableQuests = state.quests.daily.filter((q) => q.completed && !q.claimed).length;
  const unspentTalents = Math.max(0, getTotalTalentPointsForLevel(state.character.level) - getSpentTalentPoints(state));

  let mainHtml = '';
  if (uiState.view === 'workout') mainHtml = renderWorkoutView(state, uiState);
  else if (uiState.view === 'journal') mainHtml = renderJournalView(state, uiState);
  else if (uiState.view === 'dashboard') mainHtml = renderDashboard(state, uiState);
  else if (uiState.view === 'quests') mainHtml = renderQuestsView(state);
  else if (uiState.view === 'raids') mainHtml = renderRaidsView(state, uiState);
  else if (uiState.view === 'wave') mainHtml = renderWaveView(state, uiState);
  else if (uiState.view === 'talents') mainHtml = renderTalentsView(state);
  else if (uiState.view === 'collections') mainHtml = renderCollectionsView(state, uiState);
  else if (uiState.view === 'character') mainHtml = renderCharacterView(state, uiState);
  else if (uiState.view.startsWith('prof:')) mainHtml = renderProfessionView(state, uiState.view.slice(5));
  else mainHtml = renderDashboard(state, uiState);

  const renderProfNavItem = (p) => {
    const viewKey = `prof:${p.id}`;
    const pState = state.professions[p.id] || { xp: 0, cap: 75, empoweredUntil: 0 };
    const cap = pState.cap || 75;
    const lvl = skillLevelFromXp(pState.xp, cap);
    const isRunning = (state.idle.mode || 'profession') === 'profession' && state.idle.activeProfession === p.id && Boolean(state.idle.activeActionId);
    const isEmp = pState.empoweredUntil > now;
    return `
      <button class="nav-item ${uiState.view === viewKey ? 'active' : ''}" data-nav="${viewKey}">
        <span class="nav-item-left">
          <span style="color:${p.color}">${icon(p.icon, 15)}</span>
          <span>${p.name}</span>
        </span>
        <span class="nav-item-meta">
          ${isEmp ? `<span class="nav-dot-empowered" title="Empowered!"></span>` : ''}
          ${isRunning ? `<span class="nav-dot-active" title="Running"></span>` : ''}
          <span>${lvl}/${cap}</span>
        </span>
      </button>
    `;
  };

  const idleBar = getIdleBarSummary(state, now);

  appEl.innerHTML = `
    <div class="app-shell">
      <div class="sidebar-backdrop ${uiState.sidebarOpen ? 'open' : ''}" id="sidebar-backdrop"></div>

      <aside class="sidebar ${uiState.sidebarOpen ? 'open' : ''}">
        <div class="sidebar-brand">
          <div class="brand-emblem">${icon('shield', 20)}</div>
          <div>
            <div class="brand-title">World of Workout</div>
            <div class="brand-sub">Classic + SoD Edition (Lv.60)</div>
          </div>
        </div>

        <div class="sidebar-hero-card">
          <div class="sidebar-hero-top">
            <div>
              <div class="hero-name-sm">${state.character.name}</div>
              ${state.character.title ? `<div class="text-xs text-gold">${state.character.title}</div>` : ''}
              <div class="hero-class-tag" style="color:${cls.color}">${cls.name} · ${state.character.gold.toLocaleString()}g</div>
            </div>
            <span class="hero-level-badge">Lv.${state.character.level}</span>
          </div>
          <div class="row-between mt-1 text-xs">
            <span class="${hero.rest.status === 'ready' ? 'text-emerald' : 'text-crimson'}">
              ${hero.rest.status === 'ready' ? `● ${hero.rest.label}` : '● Rusty (-50%)'}
            </span>
            <span class="text-muted">🔥 ${state.character.streakDays || 0}d · 🗝 ${state.inventory.raid_key || 0}</span>
          </div>
        </div>

        <div class="sidebar-section-label">Adventure & Training</div>
        <nav class="nav-list">
          <button class="nav-item ${uiState.view === 'workout' ? 'active' : ''}" data-nav="workout">
            <span class="nav-item-left">${icon('sword', 15)} <span>Workout</span></span>
            ${state.session ? '<span class="badge badge-emerald">LIVE</span>' : ''}
          </button>
          <button class="nav-item ${uiState.view === 'journal' ? 'active' : ''}" data-nav="journal">
            <span class="nav-item-left">${icon('scroll', 15)} <span>Journal & Progress</span></span>
          </button>
          <button class="nav-item ${uiState.view === 'dashboard' ? 'active' : ''}" data-nav="dashboard">
            <span class="nav-item-left">${icon('flame', 15)} <span>Quick Log (single sets)</span></span>
          </button>
          <button class="nav-item ${uiState.view === 'quests' ? 'active' : ''}" data-nav="quests">
            <span class="nav-item-left">${icon('scroll', 15)} <span>Quests & Bounties</span></span>
            ${claimableQuests > 0 ? `<span class="badge badge-gold">${claimableQuests}</span>` : ''}
          </button>
          <button class="nav-item ${uiState.view === 'wave' ? 'active' : ''}" data-nav="wave">
            <span class="nav-item-left">${icon('wave', 15)} <span>Wave & Exercises</span></span>
            <span class="nav-item-meta">W${activeWeek}/${maxWeek}</span>
          </button>
          <button class="nav-item ${uiState.view === 'raids' ? 'active' : ''}" data-nav="raids">
            <span class="nav-item-left">${icon('skull', 15)} <span>Dungeons & Raids</span></span>
            <span class="nav-item-meta">${state.character.level >= 25 ? (activeWeek === 4 ? 'BUFFS' : 'SoD') : 'DNG'}</span>
          </button>
          <button class="nav-item ${uiState.view === 'talents' ? 'active' : ''}" data-nav="talents">
            <span class="nav-item-left">${icon('spark', 15)} <span>Talent Trees</span></span>
            ${unspentTalents > 0 ? `<span class="badge badge-emerald">+${unspentTalents}</span>` : `<span class="nav-item-meta">${state.character.level >= 10 ? '51' : 'Lv.10'}</span>`}
          </button>
          <button class="nav-item ${uiState.view === 'collections' ? 'active' : ''}" data-nav="collections">
            <span class="nav-item-left">${icon('trophy', 15)} <span>Achievements & Pets</span></span>
            <span class="nav-item-meta">🐾 ${(state.pets || []).length}</span>
          </button>
          <button class="nav-item ${uiState.view === 'character' ? 'active' : ''}" data-nav="character">
            <span class="nav-item-left">${icon('bag', 15)} <span>Hero, Gear & Bank</span></span>
          </button>
        </nav>

        <div class="sidebar-section-label">Gathering (Cap 300)</div>
        <nav class="nav-list">
          ${GATHERING_PROFESSIONS.map(renderProfNavItem).join('')}
        </nav>

        <div class="sidebar-section-label">Primary Crafting (Cap 300)</div>
        <nav class="nav-list">
          ${CRAFTING_PROFESSIONS.map(renderProfNavItem).join('')}
        </nav>

        <div class="sidebar-section-label">Secondary Skills (Cap 300)</div>
        <nav class="nav-list" style="padding-bottom:24px">
          ${SECONDARY_PROFESSIONS.map(renderProfNavItem).join('')}
        </nav>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button class="mobile-menu-btn" id="btn-mobile-menu" aria-label="Open menu">${icon('menu', 18)}</button>
            <span class="status-pill ${activeWeek === 4 ? 'wave-boss' : 'gold'}" style="cursor:pointer" data-nav="wave">
              ${icon('wave', 13)} Cycle ${state.wave.cycle} · ${wavePhase.shortLabel}
            </span>
            <span id="topbar-rest-pill" class="status-pill ready" style="cursor:pointer;${uiState.restTimer.running ? '' : 'display:none'}" data-nav="dashboard">
              ⏱ Rest: ${formatRestClock(uiState.restTimer.remainingSec)}
            </span>
          </div>
          <div class="topbar-pills">
            <span class="status-pill ${hero.rest.status === 'ready' ? 'ready' : 'rusty'}" title="${hero.rest.detail}">
              ${hero.rest.status === 'ready' ? `⚡ ${hero.rest.label} (${Math.ceil(hero.rest.hoursRemaining)}h)` : '⚠ Rusty (-50% Idle)'}
            </span>
            <span class="status-pill gold" style="cursor:pointer" data-nav="character">
              ${icon('coin', 13)} ${state.character.gold.toLocaleString()}g
            </span>
          </div>
        </header>

        <!-- ALWAYS-VISIBLE PERSISTENT SKILL / ZONE / DUNGEON PROGRESS & LOOT BAR -->
        <div class="global-idle-bar" id="global-idle-bar-wrap" ${state.session && uiState.view === 'workout' ? 'style="display:none"' : ''}>
          ${idleBar.active ? `
            <div class="global-idle-left">
              <span style="color:${idleBar.color}">${icon(idleBar.iconName, 16)}</span>
              <div style="min-width:0">
                <div class="fw-700 text-xs" style="color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${idleBar.title}</div>
                <div id="global-idle-sub" class="text-xs" style="color:${idleBar.color}">${idleBar.subtitle}</div>
              </div>
            </div>
            <div class="global-idle-progress-wrap">
              <div class="bar-wrap sm"><div id="global-idle-fill" class="bar-fill emerald" style="width:${idleBar.progressPct}%;background:${idleBar.color}"></div></div>
            </div>
            <div id="global-idle-loot" class="global-idle-loot">
              ${idleBar.recentLoot?.[0] ? `🎁 ${idleBar.recentLoot[0].text}` : 'Working...'}
            </div>
            <div class="row" style="gap:6px">
              <button class="btn btn-xs" data-nav="${idleBar.navTarget}">View</button>
              <button class="btn btn-xs btn-crimson" data-stop-idle="true">Stop</button>
            </div>
          ` : `
            <div class="row" style="gap:8px">
              <span class="text-xs text-muted">No idle skill, zone, or dungeon running.</span>
              <button class="btn btn-xs btn-primary" data-nav="prof:mining">Start Mining</button>
              <button class="btn btn-xs" data-nav="raids">Idle Zones / Dungeons</button>
            </div>
          `}
        </div>

        <main class="content-wrap">
          ${mainHtml}
        </main>
      </div>

      <nav class="mobile-bottom-nav">
        <div class="mobile-bottom-nav-inner">
          <button class="mobile-tab ${uiState.view === 'workout' ? 'active' : ''}" data-nav="workout">${icon('sword', 18)}<span>${state.session ? 'LIVE' : 'Workout'}</span></button>
          <button class="mobile-tab ${uiState.view === 'journal' ? 'active' : ''}" data-nav="journal">${icon('wave', 18)}<span>Journal</span></button>
          <button class="mobile-tab ${uiState.view === 'quests' ? 'active' : ''}" data-nav="quests">${icon('scroll', 18)}<span>Quests</span></button>
          <button class="mobile-tab ${uiState.view === 'raids' ? 'active' : ''}" data-nav="raids">${icon('skull', 18)}<span>Raids</span></button>
          <button class="mobile-tab ${uiState.view.startsWith('prof:') || uiState.view === 'character' || uiState.view === 'talents' || uiState.view === 'collections' ? 'active' : ''}" id="btn-mobile-prof">${icon('pickaxe', 18)}<span>Menu</span></button>
        </div>
      </nav>
    </div>
  `;

  if (uiState.view === 'journal') hydratePhotos();

  // Restore scroll positions cleanly so mining/skills/clicks NEVER yank the user to the top!
  const nextSidebar = appEl.querySelector('.sidebar');
  if (nextSidebar) nextSidebar.scrollTop = prevSidebarScroll;
  if (resetMainScroll) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    window.scrollTo({ top: prevWinY, behavior: 'instant' });
  }
}

// === LIVE 250MS TICK LOOP (PRESERVES SCROLL!) ===
let lastSaveAt = Date.now();

setInterval(() => {
  if (!state.onboarded) return;
  const now = Date.now();

  // 1. Gym Rest Timer
  const rt = uiState.restTimer;
  if (rt.running) {
    const dtSec = (now - rt.lastTickMs) / 1000;
    rt.lastTickMs = now;
    rt.remainingSec = Math.max(0, rt.remainingSec - dtSec);

    const clockEl = document.getElementById('rest-timer-display');
    const pillEl = document.getElementById('topbar-rest-pill');
    const formatted = formatRestClock(rt.remainingSec);

    if (clockEl) {
      clockEl.textContent = formatted;
      clockEl.className = `rest-timer-clock ${rt.remainingSec <= 0 ? 'done' : 'running'}`;
    }
    if (pillEl) {
      pillEl.style.display = '';
      pillEl.textContent = `⏱ Rest: ${formatted}`;
    }

    if (rt.remainingSec <= 0) {
      rt.running = false;
      rt.finished = true;
      playRestDoneChime();
      try { navigator.vibrate?.([200, 100, 200]); } catch { /* ignore */ }
      systemNotify('Rest done 🔔', 'Time for your next set!', 'rest-timer');
      showToast('🔔 <strong>Rest Timer Complete!</strong> Step up for your next set!', 'emerald');
      if (uiState.view === 'dashboard') render();
    }
  }

  // 1b. Live workout clock
  if (state.session) {
    const el = document.getElementById('session-elapsed');
    if (el) el.textContent = formatElapsed(now - state.session.startedAt);
  }

  // 2. Melvor Idle tick (Professions + Outdoor Questing Zones + Idle Dungeons!)
  const delta = now - (state.lastTickAt || now);
  state.lastTickAt = now;

  const isIdleRunning = state.idle.mode === 'zone' || state.idle.mode === 'dungeon' || (state.idle.mode !== 'none' && state.idle.activeProfession && state.idle.activeActionId);
  if (isIdleRunning) {
    const summary = stepIdleProgress(state, delta, now);

    // Update Always-Visible Global Progress Bar & Loot Ticker smoothly without re-rendering DOM!
    const idleBar = getIdleBarSummary(state, now);
    const gFill = document.getElementById('global-idle-fill');
    const gSub = document.getElementById('global-idle-sub');
    const gLoot = document.getElementById('global-idle-loot');
    if (gFill && idleBar.active) gFill.style.width = `${idleBar.progressPct}%`;
    if (gSub && idleBar.active) gSub.textContent = idleBar.subtitle;
    if (gLoot && idleBar.recentLoot?.[0]) gLoot.textContent = `🎁 ${idleBar.recentLoot[0].text}`;

    if (summary.actionsCompleted > 0 || summary.stoppedReason) {
      persist();
      lastSaveAt = now;
      if (summary.petDropped) {
        showToast(`🐾 <strong>1/5,000 SKILLING PET FOUND!</strong> You discovered <strong>${summary.petDropped.name}</strong>!`, 'legendary');
      }
      if (summary.stoppedReason) {
        announceIdleStop(summary.professionName, summary.stoppedReason);
      }
      if (uiState.view.startsWith('prof:') || uiState.view === 'character' || (uiState.view === 'raids' && (state.idle.mode === 'zone' || state.idle.mode === 'dungeon'))) {
        render(); // Preserves exact window & sidebar scroll!
      }
    } else {
      const bar = document.getElementById('live-idle-bar');
      if (bar && uiState.view === `prof:${state.idle.activeProfession}`) {
        const prof = PROFESSIONS[state.idle.activeProfession];
        const act = prof?.actions.find((a) => a.id === state.idle.activeActionId);
        if (act) {
          const mods = getProfessionModifiers(state, prof.id, now);
          const effTime = Math.max(800, act.timeMs / mods.speedMult);
          const pct = Math.min(100, Math.round(((state.idle.actionProgressMs || 0) / effTime) * 100));
          bar.style.width = `${pct}%`;
        }
      }
    }
  }

  if (now - lastSaveAt > 15000) {
    persist();
    lastSaveAt = now;
  }
}, 250);

function refreshPlateCalcLive() {
  const mount = document.getElementById('plate-calc-mount');
  if (mount) mount.innerHTML = renderPlateCalcHtml(uiState.loggerWeight, state.preferences.barbellWeight ?? 45);
}

// === HOVER TOOLTIP LISTENERS ===
appEl.addEventListener('mousemove', (e) => {
  const tile = e.target.closest('[data-tooltip-item]');
  if (tile) {
    showItemTooltip(tile.dataset.tooltipItem, e.clientX, e.clientY);
  } else {
    hideTooltip();
  }
});
appEl.addEventListener('mouseleave', hideTooltip);

// === CLICK EVENT DELEGATION ===
appEl.addEventListener('click', (e) => {
  // --- PROGRESS CHART: tap/click a point to read it ---
  const chartPt = e.target.closest('[data-chart-pt]');
  if (chartPt) {
    const out = document.getElementById(chartPt.dataset.readout || 'chart-readout');
    if (out) out.textContent = chartPt.dataset.chartPt;
    appEl.querySelectorAll('[data-chart-pt].selected').forEach((n) => n.classList.remove('selected'));
    chartPt.classList.add('selected');
    return;
  }

  const photo = e.target.closest('[data-photo-view]');
  if (photo) {
    showModal(`Progress Photo — ${photo.dataset.photoDate}`, `<img src="${photo.dataset.photoView}" alt="" style="width:100%;border-radius:10px" />`);
    return;
  }

  const target = e.target.closest('button, [data-nav], [data-ob-class], [data-ob-equip], [data-ob-pref]');
  if (!target) {
    if (e.target.id === 'sidebar-backdrop') { uiState.sidebarOpen = false; render(); }
    return;
  }

  // --- ONBOARDING ---
  if (!state.onboarded) {
    if (target.dataset.obClass) { onboardingDraft.classId = target.dataset.obClass; render(); return; }
    if (target.dataset.obEquip) {
      const id = target.dataset.obEquip;
      const idx = onboardingDraft.equipment.indexOf(id);
      if (idx >= 0) onboardingDraft.equipment.splice(idx, 1); else onboardingDraft.equipment.push(id);
      render(); return;
    }
    if (target.dataset.obPref) {
      const id = target.dataset.obPref;
      const idx = onboardingDraft.exerciseGroups.indexOf(id);
      if (idx >= 0) onboardingDraft.exerciseGroups.splice(idx, 1); else onboardingDraft.exerciseGroups.push(id);
      render(); return;
    }
    if (target.dataset.obNav) {
      onboardingDraft.step = target.dataset.obNav === 'next' ? Math.min(4, onboardingDraft.step + 1) : Math.max(1, onboardingDraft.step - 1);
      render(); return;
    }
    if (target.dataset.obFinish) {
      applyOnboardingDraft(state, onboardingDraft);
      persist();
      showToast(`Welcome to Azeroth, <strong>${state.character.name}</strong>!`, 'emerald');
      render({ resetMainScroll: true }); return;
    }
    return;
  }

  // --- MOBILE MENU & NAV ---
  if (target.id === 'btn-mobile-menu' || target.id === 'btn-mobile-prof') {
    uiState.sidebarOpen = !uiState.sidebarOpen;
    render(); return;
  }
  if (target.dataset.nav) {
    const switching = uiState.view !== target.dataset.nav;
    uiState.view = target.dataset.nav;
    uiState.sidebarOpen = false;
    // Keep exact sidebar scroll AND don't yank scroll if staying on same view
    render({ resetMainScroll: switching && !target.dataset.nav.startsWith('prof:') });
    return;
  }

  // --- WORKOUT SESSIONS ---
  if (target.dataset.startSuggested) {
    const sug = suggestWorkout(state);
    startSession(state, sug.exIds, sug.name, { circuit: true, rounds: 3 });
    uiState.lastSetFeedback = '';
    persist(); render({ resetMainScroll: true }); return;
  }
  if (target.dataset.customizeSuggested) {
    const sug = suggestWorkout(state);
    uiState.builder = { name: 'My Custom Workout', exIds: [...sug.exIds], editingId: null, circuit: true };
    render({ resetMainScroll: true }); return;
  }
  if (target.id === 'btn-session-circuit') { toggleCircuit(state); persist(); render(); return; }
  if (target.dataset.builderNew) { uiState.builder = { name: '', exIds: [], editingId: null, circuit: true }; render({ resetMainScroll: true }); return; }
  if (target.dataset.builderClose) { uiState.builder = null; render(); return; }
  if (target.dataset.builderToggle) {
    const b = uiState.builder; if (!b) return;
    const id = target.dataset.builderToggle;
    b.exIds = b.exIds.includes(id) ? b.exIds.filter((x) => x !== id) : [...b.exIds, id];
    render(); return;
  }
  if (target.dataset.builderMove) {
    const b = uiState.builder; if (!b) return;
    const i = Number(target.dataset.builderMove); const j = i + Number(target.dataset.dir);
    if (j >= 0 && j < b.exIds.length) [b.exIds[i], b.exIds[j]] = [b.exIds[j], b.exIds[i]];
    render(); return;
  }
  if (target.dataset.builderSave) {
    const b = uiState.builder; if (!b?.exIds.length) return;
    const t = saveTemplate(state, document.getElementById('builder-name')?.value || b.name, b.exIds, b.editingId, b.circuit);
    uiState.builder = null;
    persist(); showToast(`Saved <strong>${t.name}</strong> to My Workouts!`, 'emerald'); render(); return;
  }
  if (target.dataset.builderStart) {
    const b = uiState.builder; if (!b?.exIds.length) return;
    startSession(state, b.exIds, (document.getElementById('builder-name')?.value || b.name || 'Custom Workout').replace(/[<>"'`&]/g, '').slice(0, 40), { circuit: b.circuit, rounds: 3 });
    uiState.builder = null; uiState.lastSetFeedback = '';
    persist(); render({ resetMainScroll: true }); return;
  }
  if (target.dataset.startTemplate) {
    const t = (state.templates || []).find((x) => x.id === target.dataset.startTemplate);
    if (t) { startSession(state, t.exIds, t.name, { circuit: t.circuit, rounds: t.rounds || 3, notes: t.notes || {} }); uiState.lastSetFeedback = ''; persist(); render({ resetMainScroll: true }); }
    return;
  }
  if (target.dataset.editTemplate) {
    const t = (state.templates || []).find((x) => x.id === target.dataset.editTemplate);
    if (t) { uiState.builder = { name: t.name, exIds: [...t.exIds], editingId: t.id, circuit: Boolean(t.circuit) }; render({ resetMainScroll: true }); }
    return;
  }
  if (target.dataset.deleteTemplate) {
    const t = (state.templates || []).find((x) => x.id === target.dataset.deleteTemplate);
    if (t && confirm(`Delete "${t.name}"?`)) { deleteTemplate(state, t.id); persist(); render(); }
    return;
  }
  if (target.dataset.sessionSelect) { state.session.activeIdx = Number(target.dataset.sessionSelect); persist(); render(); return; }
  if (target.dataset.sessionRemove) { removeExerciseFromSession(state, Number(target.dataset.sessionRemove)); persist(); render(); return; }
  if (target.dataset.sessionAddset) { const it = state.session?.items[state.session.activeIdx]; if (it) it.targetSets += 1; persist(); render(); return; }
  if (target.id === 'btn-session-add') {
    const id = document.getElementById('session-add-ex')?.value;
    if (id) { addExerciseToSession(state, id); persist(); render(); }
    return;
  }
  if (target.dataset.baselineSave) {
    setBaseline(state, target.dataset.baselineSave, {
      weight: Number(document.getElementById('bl-weight')?.value) || 0,
      reps: Number(document.getElementById('bl-reps')?.value) || 0,
    });
    uiState.ss = {};
    persist(); showToast('Starting point saved — your targets are set!', 'emerald'); render(); return;
  }
  if (target.dataset.baselineSkip) {
    setBaseline(state, target.dataset.baselineSkip, { skipped: true });
    persist(); showToast('Got it — log your first set and the app will calibrate from it.', 'gold'); render(); return;
  }
  if (target.id === 'btn-session-log') {
    const sess = state.session; if (!sess) return;
    const item = sess.items[sess.activeIdx];
    const ex = item ? getExerciseById(state, item.exId) : null;
    if (!ex) return;
    const weight = Number(document.getElementById('ss-weight')?.value) || 0;
    const reps = Number(document.getElementById('ss-reps')?.value) || 0;
    const minutes = Number(document.getElementById('ss-mins')?.value) || 0;
    if ((ex.category !== 'cardio' && reps <= 0) || (ex.category === 'cardio' && minutes <= 0)) { showToast('Enter your reps first.', 'gold'); return; }
    const setNo = item.sets.length + 1;
    const out = logSessionSet(state, { weight, reps, minutes });
    if (!out.ok) { showToast(out.msg || 'Could not log set.', 'gold'); return; }
    persist();
    if (state.preferences.restAutoStart) {
      if (state.session?.circuit) {
        // Circuit: go straight to the next exercise; rest only between rounds
        if (out.roundEnd && !out.allDone) {
          startRestTimer(state.preferences.circuitRestSec || 120);
          showToast(`Round ${currentRound(state.session)} next — rest up!`, 'emerald');
        }
      } else {
        const sec = state.preferences.smartRest !== false ? getRecommendedRestSec(ex, reps || 8) : (ex.category === 'cardio' ? 0 : (state.preferences.restTimerSec || 90));
        if (sec > 0) startRestTimer(sec);
      }
    }
    if (out.allDone) showToast('All sets done — tap <strong>Finish ✓</strong> for your loot chest!', 'gold');
    const haulTxt = describeHaul(out.haul);
    const kill = out.res.combatEvents.find((ev) => ev.type === 'encounter_clear');
    uiState.lastSetFeedback = `Set ${setNo}: ⚔ ${out.dmg} dmg · +${out.res.xpResult.granted} XP${out.res.isPR ? ' · 🏆 <strong>PR!</strong>' : out.hit ? ' · 🎯 target hit' : ''}${haulTxt ? ` · ⛏ ${haulTxt}` : ''}${kill ? ` · 💀 Defeated <strong>${kill.clearedName}</strong>!` : ''}`;
    if (out.res.isPR) showToast(`🏆 <strong>NEW PR!</strong> ${out.res.summaryText}`, 'legendary');
    if (out.haul?.petDropped) showToast(`🐾 <strong>PET FOUND!</strong> ${out.haul.petDropped.name}`, 'legendary');
    if (out.haul?.stoppedReason && !out.haul.completed) announceIdleStop(out.haul.professionName || 'Profession', out.haul.stoppedReason);
    announceSetResult(out.res);
    render(); return;
  }
  if (target.id === 'btn-session-undo') {
    if (undoLastSessionSet(state)) { uiState.ss = {}; persist(); showToast('Removed the last set from your log (rewards already earned stay).', 'gold'); render(); }
    return;
  }
  if (target.id === 'btn-session-finish') {
    const sess = state.session; if (!sess) return;
    const pending = sess.items.reduce((a, it) => a + Math.max(0, it.targetSets - it.sets.length), 0);
    if (pending > 0 && !confirm(`${pending} planned set${pending > 1 ? 's' : ''} left. Finish anyway?`)) return;
    const res = finishSession(state);
    uiState.restTimer.running = false;
    uiState.lastSetFeedback = '';
    persist();
    if (res?.record) {
      showModal(`Workout Complete: ${res.record.name}!`, renderSessionSummaryHtml(state, res.record));
      if (res.xpRes?.leveledUp) showToast(`🌟 <strong>DING! LEVEL ${res.xpRes.newLevel}!</strong>`, 'legendary');
    } else showToast('Workout closed (no sets logged).', 'gold');
    render({ resetMainScroll: true }); return;
  }
  if (target.id === 'btn-session-discard') {
    if (confirm('Discard this workout? Sets already logged stay in your history.')) { discardSession(state); uiState.lastSetFeedback = ''; persist(); render({ resetMainScroll: true }); }
    return;
  }

  // --- JOURNAL, BODY WEIGHT & PHOTOS ---
  if (target.dataset.journalPeriod) { uiState.journalPeriod = target.dataset.journalPeriod; uiState.journalOffset = 0; render(); return; }
  if (target.dataset.journalShift) { uiState.journalOffset = Math.min(0, (uiState.journalOffset || 0) + Number(target.dataset.journalShift)); render(); return; }
  if (target.id === 'btn-save-bodyweight') {
    const v = document.getElementById('input-bodyweight')?.value;
    if (addBodyWeight(state, v)) { persist(); showToast(`Logged ${Number(v)} lbs ⚖`, 'emerald'); render(); }
    else showToast('Enter a weight between 50 and 800 lbs.', 'gold');
    return;
  }
  if (target.dataset.photoDelete) {
    if (confirm('Delete this photo?')) deletePhoto(target.dataset.photoDelete).then(() => hydratePhotos());
    return;
  }

  // --- NOTIFICATIONS & REMINDERS ---
  if (target.id === 'btn-enable-alerts') {
    requestNotificationPermission().then((p) => { showToast(p === 'granted' ? 'Notifications enabled ✓' : 'Notifications not allowed (check phone settings).', p === 'granted' ? 'emerald' : 'gold'); render(); });
    return;
  }
  if (target.id === 'btn-enable-reminders') {
    subscribeForReminders()
      .then((json) => { uiState.pushSubJson = json; mirrorStatusForReminders(state); showToast('Reminder subscription created — copy it into GitHub (steps below).', 'emerald'); render(); })
      .catch((err) => showToast(String(err.message || err), 'gold'));
    return;
  }
  if (target.id === 'btn-copy-sub') {
    const txt = uiState.pushSubJson || '';
    (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => showToast('Copied!', 'emerald')).catch(() => {
      const ta = document.getElementById('push-sub-text'); if (ta) { ta.select(); document.execCommand?.('copy'); showToast('Copied!', 'emerald'); }
    });
    return;
  }

  // --- STEPPERS & PLATE CALC ---
  if (target.dataset.stepInput) {
    const inp = document.getElementById(target.dataset.stepInput);
    if (inp) {
      const step = Number(target.dataset.step) || 1;
      const min = inp.min !== '' ? Number(inp.min) : 1;
      const nextVal = Math.max(min, (Number(inp.value) || 0) + step);
      inp.value = nextVal;
      if (inp.id === 'ss-weight') uiState.ss.weight = nextVal;
      if (inp.id === 'ss-reps') uiState.ss.reps = nextVal;
      if (inp.id === 'ss-mins') uiState.ss.minutes = nextVal;
      if (inp.id === 'dash-weight') { uiState.loggerWeight = nextVal; refreshPlateCalcLive(); }
      if (inp.id === 'dash-reps') uiState.loggerReps = nextVal;
      if (inp.id === 'dash-mins') uiState.loggerMinutes = nextVal;
    }
    return;
  }

  if (target.dataset.setBarWeight !== undefined) {
    state.preferences.barbellWeight = Number(target.dataset.setBarWeight);
    persist();
    refreshPlateCalcLive();
    return;
  }

  // --- REST TIMER ---
  if (target.id === 'btn-rest-toggle') {
    const rt = uiState.restTimer;
    if (rt.running) rt.running = false;
    else {
      if (rt.remainingSec <= 0) rt.remainingSec = state.preferences.restTimerSec || 90;
      rt.running = true;
      rt.finished = false;
      rt.lastTickMs = Date.now();
    }
    render(); return;
  }
  if (target.id === 'btn-rest-reset') {
    uiState.restTimer.running = false;
    uiState.restTimer.finished = false;
    uiState.restTimer.remainingSec = state.preferences.restTimerSec || 90;
    render(); return;
  }
  if (target.dataset.restDelta) {
    uiState.restTimer.remainingSec = Math.max(5, uiState.restTimer.remainingSec + Number(target.dataset.restDelta));
    uiState.restTimer.finished = false;
    render(); return;
  }
  if (target.dataset.restPreset) {
    const sec = Number(target.dataset.restPreset) || 90;
    state.preferences.restTimerSec = sec;
    persist();
    startRestTimer(sec);
    render(); return;
  }

  // --- LOG WORKOUT SET ---
  if (target.id === 'btn-log-workout') {
    const exId = document.getElementById('dash-ex-select')?.value || uiState.loggerExerciseId;
    const weight = Number(document.getElementById('dash-weight')?.value);
    const reps = Number(document.getElementById('dash-reps')?.value);
    const minutes = Number(document.getElementById('dash-mins')?.value);
    const empowerProfId = document.getElementById('dash-empower-prof')?.value;

    const res = logWorkoutEntry(state, { exerciseId: exId, weight, reps, minutes, empowerProfId });
    if (res.ok) {
      persist();
      if (state.preferences.restAutoStart) {
        const loggedEx = getExerciseById(state, exId);
        if (state.preferences.smartRest !== false) {
          const sec = getRecommendedRestSec(loggedEx, reps || 8);
          if (sec > 0) startRestTimer(sec);
        } else if (loggedEx?.category !== 'cardio') {
          startRestTimer();
        }
      }

      const xpNote = res.xpResult.capped ? `+${res.xpResult.granted} XP (24h cap)` : `+${res.xpResult.granted} XP`;
      const hitEvt = res.combatEvents.find((ev) => ev.type === 'damage');
      showToast(
        `<strong>${res.summaryText}</strong><br>${xpNote}${hitEvt ? ` · Dealt <strong>${hitEvt.dmg}</strong> dmg to ${hitEvt.target}!` : ''}${res.isPR ? ' 🏆 NEW PR!' : ''}`,
        res.isPR ? 'legendary' : 'emerald'
      );
      if (res.xpResult.leveledUp) {
        showToast(`🌟 <strong>DING! LEVEL ${res.xpResult.newLevel}!</strong>${res.xpResult.newLevel >= 10 ? ' +1 Talent Point earned!' : ''}`, 'legendary');
      }
      notifyAchievements(res.newAchs);
      for (const ev of res.combatEvents) {
        notifyAchievements(ev.newAchs);
        if (ev.type === 'dungeon_clear') {
          showToast(`🏆 <strong>CLEARED ${ev.dungeonName}!</strong> +${ev.gold}g · ${ev.lootSummary.join(', ')}`, 'epic');
        } else if (ev.type === 'raid_kill') {
          showModal(
            `RAID BOSS DEFEATED: ${ev.bossName}!`,
            `<p class="text-sm">You defeated <strong>${ev.bossName}</strong> in <strong>${ev.raidName}</strong>!</p>
             <div class="subcard mt-2">
               <div class="fw-700 text-gold">Classic Raid Loot:</div>
               <div class="text-sm mt-1">+${ev.gold.toLocaleString()}g · ${ev.lootSummary.join(', ')}</div>
               <div class="text-xs text-muted mt-1">Next Boss Unlocked: <strong>${ev.nextBossName}</strong></div>
             </div>`
          );
        }
      }
      if (res.ladderReadyToAscend) {
        showToast('🔥 <strong>Calisthenics Mastery Reached!</strong> Visit Wave & Exercises to Ascend!', 'epic');
      }
      render();
    }
    return;
  }

  // --- QUESTS ---
  if (target.dataset.claimQuest) {
    const res = claimDailyQuest(state, target.dataset.claimQuest);
    if (res.ok) {
      persist();
      showToast(`📜 <strong>Quest Claimed!</strong> +${res.xpResult.granted} XP, +${res.gold}g${res.lootNames.length ? `, ${res.lootNames.join(', ')}` : ''}`, 'gold');
      notifyAchievements(res.xpResult.newAchs);
      render();
    }
    return;
  }
  if (target.dataset.logQuestEx) {
    uiState.loggerExerciseId = target.dataset.logQuestEx;
    uiState.loggerLastExId = null;
    uiState.view = 'dashboard';
    render({ resetMainScroll: true }); return;
  }
  if (target.id === 'btn-reroll-quests') {
    if ((state.quests.rerollsUsed || 0) < 2) {
      state.quests.rerollsUsed = (state.quests.rerollsUsed || 0) + 1;
      state.quests.daily = generateDailyQuests(state, state.quests.rerollsUsed * 97);
      persist(); showToast('Daily Quests refreshed!', 'gold'); render();
    }
    return;
  }
  if (target.dataset.completeRepeatable) {
    const rq = getRepeatableQuests(state).find((r) => r.id === target.dataset.completeRepeatable);
    if (!rq) return;
    if (rq.quickAction.type === 'log_weighted') { uiState.view = 'dashboard'; render({ resetMainScroll: true }); return; }
    const res = completeRepeatableQuest(state, rq);
    persist();
    showToast(`✓ <strong>${rq.title}</strong> completed! +${res.xpResult.granted} XP & +${rq.goldReward}g`, 'emerald');
    notifyAchievements(res.newAchs);
    render(); return;
  }
  if (target.dataset.selectEmpower) {
    state.preferences.selectedEmpowerProf = target.dataset.selectEmpower;
    persist(); showToast(`⚡ Next workout will empower <strong>${PROFESSIONS[target.dataset.selectEmpower]?.name}</strong>!`, 'gold'); render(); return;
  }
  if (target.dataset.empowerAndLog) {
    state.preferences.selectedEmpowerProf = target.dataset.empowerAndLog;
    persist(); uiState.view = 'dashboard'; showToast(`⚡ Log any set to empower <strong>${PROFESSIONS[target.dataset.empowerAndLog]?.name}</strong>!`, 'gold'); render({ resetMainScroll: true }); return;
  }

  // --- PROFESSIONS & AUTHENTIC ENCHANTING ---
  if (target.dataset.upgradeProfTier) {
    const res = upgradeProfessionTier(state, target.dataset.upgradeProfTier);
    persist();
    showToast(res.msg, res.ok ? 'legendary' : 'gold');
    notifyAchievements(res.newAchs);
    render(); return;
  }
  if (target.dataset.directEnchant) {
    const res = performDirectEnchant(state, target.dataset.directEnchant);
    persist();
    showToast(res.msg, res.ok ? 'epic' : 'gold');
    notifyAchievements(res.newAchs);
    render(); return;
  }
  if (target.dataset.startIdleProf && target.dataset.startIdleAction) {
    startIdleProfession(state, target.dataset.startIdleProf, target.dataset.startIdleAction);
    persist(); render(); return;
  }
  if (target.dataset.startIdleZone) {
    const res = startIdleZone(state, target.dataset.startIdleZone);
    persist(); showToast(res.msg, res.ok ? 'emerald' : 'gold'); render(); return;
  }
  if (target.dataset.startIdleDungeon) {
    const res = startIdleDungeon(state, target.dataset.startIdleDungeon);
    persist(); showToast(res.msg, res.ok ? 'emerald' : 'gold'); render(); return;
  }
  if (target.id === 'btn-stop-idle' || target.dataset.stopIdle) {
    stopIdleActivity(state);
    persist(); render(); return;
  }

  // --- WAVE, SCIENCE DOUBLE PROGRESSION & CUSTOM EXERCISES ---
  if (target.dataset.waveTab) { uiState.waveTab = target.dataset.waveTab; render(); return; }
  if (target.id === 'btn-create-custom-ex') {
    const name = document.getElementById('ce-name')?.value;
    const category = document.getElementById('ce-cat')?.value || 'weighted';
    const equipment = document.getElementById('ce-equip')?.value || 'bodyweight';
    const startValue = Number(document.getElementById('ce-start')?.value) || 95;
    const usesBarbell = Boolean(document.getElementById('ce-barbell')?.checked);
    const useDoubleProg = Boolean(document.getElementById('ce-double-prog')?.checked);
    const res = addCustomExercise(state, { name, category, equipment, startValue, usesBarbell, useDoubleProg });
    if (res.ok) {
      state.quests.daily = generateDailyQuests(state, Date.now() % 1000);
      persist(); showToast(res.msg, 'emerald'); render();
    } else showToast(res.msg, 'gold');
    return;
  }
  if (target.dataset.deleteCustomEx) {
    deleteCustomExercise(state, target.dataset.deleteCustomEx); persist(); showToast('Custom exercise removed.', 'gold'); render(); return;
  }
  if (target.dataset.toggleRosterEx) {
    toggleExerciseInRoster(state, target.dataset.toggleRosterEx); persist(); render(); return;
  }
  if (target.dataset.toggleDp) {
    toggleExerciseDoubleProg(state, target.dataset.toggleDp); persist(); render(); return;
  }
  if (target.id === 'btn-advance-wave') {
    const daysIn = Math.floor((Date.now() - (state.wave.weekStartedAt || Date.now())) / 86400000);
    if (daysIn < 5 && !confirm(`You're only ${daysIn + 1} day${daysIn ? 's' : ''} into this training week. Advance anyway?`)) return;
    const res = advanceGlobalWaveWeek(state);
    persist();
    notifyAchievements(res.newAchs);
    if (res.newCycle) {
      showModal(
        `Cycle ${res.cycle} Begins (+2 Weekly Raid Keys!)`,
        `<p class="text-sm">Training Max results for every Wave lift you trained this cycle:</p>
         ${res.outcomes.length === 0 ? '<p class="text-sm text-dim">No wave lifts were logged this cycle, so nothing changed.</p>' : `
         <div class="stack-sm mt-1">
           ${res.outcomes.map((o) => `
             <div class="subcard row-between" style="padding:8px 10px">
               <span class="text-sm fw-700">${o.name}</span>
               <span class="text-xs ${o.outcome === 'progress' ? 'text-emerald' : o.outcome === 'deload' ? 'text-crimson' : 'text-gold'}">
                 ${o.outcome === 'progress' ? `▲ TM ${o.fromTM} → ${o.toTM} lbs` : o.outcome === 'deload' ? `▼ Deload ${o.fromTM} → ${o.toTM} lbs (2 missed cycles)` : `● Hold ${o.fromTM} lbs (${o.reason})`}
               </span>
             </div>`).join('')}
         </div>`}
         <p class="text-xs text-muted mt-2">Hit your targets → +5 lb (upper) / +10 lb (lower). Missed → repeat. Missed twice → −10% and rebuild.</p>`
      );
    } else {
      showToast(`📈 Advanced to <strong>Cycle ${res.cycle} · ${res.phase.label}</strong> (+2 Raid Keys)!`, res.week === 4 ? 'epic' : 'gold');
    }
    render(); return;
  }
  if (target.dataset.adjLift) {
    const exId = target.dataset.adjLift;
    adjustLiftTM(state, exId, Number(target.dataset.delta) || 5);
    persist(); render(); return;
  }
  if (target.dataset.adjCal) {
    const lid = target.dataset.adjCal;
    state.calisthenics[lid].targetReps = Math.max(1, (state.calisthenics[lid].targetReps || 8) + (Number(target.dataset.delta) || 1));
    persist(); render(); return;
  }
  if (target.dataset.ascendLadder) {
    const res = ascendCalisthenicsLadder(state, target.dataset.ascendLadder);
    persist(); showToast(res.msg, res.ok ? 'epic' : 'gold'); render(); return;
  }
  if (target.dataset.adjCardio) {
    const cid = target.dataset.adjCardio;
    state.cardioTargets[cid] = Math.max(5, (state.cardioTargets[cid] || 15) + (Number(target.dataset.delta) || 5));
    persist(); render(); return;
  }

  // --- DUNGEONS & SoD/CLASSIC RAIDS ---
  if (target.dataset.raidsTab) { uiState.raidsTab = target.dataset.raidsTab; render(); return; }
  if (target.dataset.combatMode) { state.combat.targetMode = target.dataset.combatMode; persist(); render(); return; }
  if (target.dataset.selectDungeon) {
    selectDungeon(state, target.dataset.selectDungeon); persist(); showToast('Entered Classic Dungeon!', 'emerald'); render(); return;
  }
  if (target.dataset.selectRaid) {
    const idx = target.dataset.raidBossIdx !== undefined ? Number(target.dataset.raidBossIdx) : null;
    const res = selectRaid(state, target.dataset.selectRaid, idx);
    persist(); showToast(res.msg, res.ok ? 'epic' : 'gold'); render(); return;
  }

  // --- TALENTS ---
  if (target.dataset.spendTalent) {
    const res = spendTalentPoint(state, target.dataset.spendTalent);
    persist(); showToast(res.msg, res.ok ? 'emerald' : 'gold'); render(); return;
  }
  if (target.id === 'btn-respec-talents') {
    const res = respecTalents(state);
    persist(); showToast(res.msg, res.ok ? 'epic' : 'gold'); render(); return;
  }

  // --- COLLECTIONS (PETS & ACHIEVEMENT TITLES) ---
  if (target.dataset.collTab) { uiState.collectionsTab = target.dataset.collTab; render(); return; }
  if (target.dataset.equipPet) {
    const petId = target.dataset.equipPet === 'none' ? null : target.dataset.equipPet;
    const res = equipPet(state, petId);
    persist(); showToast(res.msg, 'epic'); render(); return;
  }
  if (target.dataset.equipTitle !== undefined) {
    const res = equipTitle(state, target.dataset.equipTitle);
    persist(); showToast(res.msg, 'gold'); render(); return;
  }

  // --- CHARACTER, 16-SLOT GEAR & VISUAL ICON BANK ---
  if (target.dataset.charTab) { uiState.charTab = target.dataset.charTab; render(); return; }
  if (target.dataset.bankTab !== undefined) { uiState.bankTab = Number(target.dataset.bankTab); render(); return; }
  if (target.dataset.selectBankItem) { uiState.selectedBankItemId = target.dataset.selectBankItem; render(); return; }
  if (target.dataset.bankSort) {
    const msg = autoSortBank(state, target.dataset.bankSort);
    persist(); showToast(msg, 'gold'); render(); return;
  }
  if (target.dataset.renameTab !== undefined) {
    const tabIdx = Number(target.dataset.renameTab);
    const nextName = prompt('Rename this Bank Tab:', state.bank.tabs[tabIdx]);
    if (nextName && nextName.trim()) { renameBankTab(state, tabIdx, nextName); persist(); render(); }
    return;
  }
  if (target.dataset.equipItem) {
    const res = equipItem(state, target.dataset.equipItem);
    persist(); showToast(res.msg, res.ok ? 'emerald' : 'gold'); render(); return;
  }
  if (target.dataset.unequipSlot) {
    const res = unequipSlot(state, target.dataset.unequipSlot);
    persist(); showToast(res.msg, res.ok ? 'gold' : 'crimson'); render(); return;
  }
  if (target.dataset.useItem) {
    const res = useConsumable(state, target.dataset.useItem);
    persist(); showToast(res.msg, res.ok ? 'epic' : 'gold'); render(); return;
  }
  if (target.dataset.enchantItem) {
    const res = applyEnchant(state, target.dataset.enchantItem);
    persist(); showToast(res.msg, res.ok ? 'epic' : 'gold'); render(); return;
  }
  if (target.dataset.disenchantItem) {
    const res = disenchantGear(state, target.dataset.disenchantItem);
    persist(); showToast(res.msg, 'epic'); notifyAchievements(res.newAchs); render(); return;
  }
  if (target.dataset.sellItem) {
    const res = sellItem(state, target.dataset.sellItem, 1);
    persist(); showToast(res.msg, 'gold'); render(); return;
  }
  if (target.dataset.sellAllItem) {
    const qty = state.inventory[target.dataset.sellAllItem] || 0;
    const res = sellItem(state, target.dataset.sellAllItem, qty);
    persist(); showToast(res.msg, 'gold'); render(); return;
  }

  // --- PREFERENCES & SAVE ---
  if (target.dataset.prefEquip) {
    const id = target.dataset.prefEquip;
    const idx = state.preferences.equipment.indexOf(id);
    if (idx >= 0) state.preferences.equipment.splice(idx, 1); else state.preferences.equipment.push(id);
    render(); return;
  }
  if (target.dataset.prefGroup) {
    const id = target.dataset.prefGroup;
    const idx = state.preferences.exerciseGroups.indexOf(id);
    if (idx >= 0) state.preferences.exerciseGroups.splice(idx, 1); else state.preferences.exerciseGroups.push(id);
    render(); return;
  }
  if (target.id === 'btn-save-prefs') {
    const nameInp = document.getElementById('pref-hero-name')?.value?.trim();
    const clsSel = document.getElementById('pref-hero-class')?.value;
    if (nameInp) state.character.name = nameInp;
    if (clsSel && CLASSES[clsSel]) {
      if (state.character.classId !== clsSel) state.talents = {}; // Clean refund on class swap
      state.character.classId = clsSel;
    }
    if (state.preferences.exerciseGroups.length === 0) state.preferences.exerciseGroups = ['weighted_compound', 'calisthenics_upper'];
    state.quests.daily = generateDailyQuests(state, Date.now() % 1000);
    persist(); showToast('Hero preferences saved & Daily Quests refreshed!', 'emerald'); render(); return;
  }
  if (target.id === 'btn-export-save') {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `world-of-workout-classic-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    state.preferences.lastExportAt = Date.now();
    persist();
    showToast('Classic save backup downloaded!', 'emerald');
    render();
    return;
  }
  if (target.id === 'btn-reset-save') {
    if (confirm('Reset all World of Workout progress and create a brand-new Level 1 Hero?')) {
      localStorage.removeItem('world_of_workout_save_v1');
      state = createDefaultState();
      onboardingDraft = createOnboardingDraft(state);
      uiState.view = 'dashboard';
      render({ resetMainScroll: true });
    }
    return;
  }
});

// === CHANGE & INPUT HANDLERS ===
appEl.addEventListener('change', (e) => {
  const t = e.target;
  if (!state.onboarded) {
    if (t.id === 'ob-hero-name') onboardingDraft.name = t.value;
    if (t.dataset.obBase) onboardingDraft.baselines[t.dataset.obBase] = Number(t.value) || 0;
    return;
  }
  if (t.id === 'dash-ex-select') { uiState.loggerExerciseId = t.value; uiState.loggerLastExId = null; render(); return; }
  if (t.id === 'dash-empower-prof') { state.preferences.selectedEmpowerProf = t.value; persist(); return; }
  if (t.id === 'chk-builder-circuit' && uiState.builder) { uiState.builder.circuit = Boolean(t.checked); return; }
  if (t.id === 'chk-builder-all') { uiState.builderAllEquip = Boolean(t.checked); render(); return; }
  if (t.id === 'builder-name' && uiState.builder) { uiState.builder.name = t.value; return; }
  if (t.id === 'input-weekly-goal') { state.preferences.weeklyGoal = Math.max(1, Math.min(7, Number(t.value) || 4)); persist(); render(); return; }
  if (t.id === 'chk-notify-idle') { state.preferences.notifyIdle = Boolean(t.checked); persist(); return; }
  if (t.id === 'input-photo' && t.files?.[0]) {
    const lastW = (state.body?.weights || []).slice(-1)[0];
    addPhoto(t.files[0], { weightLbs: lastW && Date.now() - lastW.date < 3 * 86400000 ? lastW.lbs : null })
      .then(() => { showToast('📸 Photo saved to your timeline!', 'emerald'); hydratePhotos(); })
      .catch(() => showToast('Could not save that photo.', 'gold'));
    t.value = '';
    return;
  }
  if (t.id === 'chk-smart-rest') { state.preferences.smartRest = Boolean(t.checked); persist(); render(); return; }
  if (t.id === 'progress-ex-select') { uiState.progressExId = t.value; render(); return; }
  if (t.id === 'chk-rest-autostart') { state.preferences.restAutoStart = Boolean(t.checked); persist(); return; }
  if (t.id === 'input-custom-rest') {
    const sec = Math.max(10, Math.min(600, Number(t.value) || 90));
    state.preferences.restTimerSec = sec;
    uiState.restTimer.remainingSec = sec;
    uiState.restTimer.running = false;
    persist(); render(); return;
  }
  if (t.dataset.moveBankItem) {
    moveItemToBankTab(state, t.dataset.moveBankItem, Number(t.value));
    persist(); showToast(`Moved item to <strong>${state.bank.tabs[Number(t.value)]}</strong>!`, 'gold'); render(); return;
  }
  if (t.id === 'input-import-save' && t.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.character || !parsed.wave) throw new Error('Invalid save');
        localStorage.setItem('world_of_workout_save_v1', JSON.stringify(parsed));
        state = loadState(); ensureSeedTemplates(state);
        showToast('Save imported successfully!', 'emerald');
        render({ resetMainScroll: true });
      } catch { showToast('Could not import save — invalid JSON.', 'gold'); }
    };
    reader.readAsText(t.files[0]);
  }
});

appEl.addEventListener('input', (e) => {
  const t = e.target;
  if (!state.onboarded) {
    if (t.id === 'ob-hero-name') onboardingDraft.name = t.value;
    if (t.dataset.obBase) onboardingDraft.baselines[t.dataset.obBase] = Number(t.value) || 0;
    return;
  }
  if (t.id === 'ss-weight') uiState.ss.weight = Number(t.value) || 0;
  if (t.id === 'ss-reps') uiState.ss.reps = Number(t.value) || 0;
  if (t.id === 'ss-mins') uiState.ss.minutes = Number(t.value) || 0;
  if (t.id === 'dash-weight') { uiState.loggerWeight = Number(t.value) || 0; refreshPlateCalcLive(); }
  if (t.id === 'dash-reps') uiState.loggerReps = Number(t.value) || 0;
  if (t.id === 'dash-mins') uiState.loggerMinutes = Number(t.value) || 0;
});

// Save immediately when the phone backgrounds/locks the app (mobile browsers may kill it without warning)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    if (state.onboarded) { persist(); mirrorStatusForReminders(state); }
  } else if (state.onboarded) {
    processOfflineCatchup();
    render();
  }
});
window.addEventListener('pagehide', () => { if (state.onboarded) persist(); });

// Ask the browser not to evict our save under storage pressure (granted for installed PWAs)
try { navigator.storage?.persist?.(); } catch { /* ignore */ }

// Boot!
currentSubscriptionJson().then((j) => { if (j) uiState.pushSubJson = j; });
if (state.onboarded) mirrorStatusForReminders(state);
processOfflineCatchup();
render({ resetMainScroll: true });
