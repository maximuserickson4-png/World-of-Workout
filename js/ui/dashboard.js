// Tavern / Workout Hub: Quick Workout Logger + Science Overload Advisor + Plate Calc + Rest Timer + Boss Art

import { getAvailableExercises, getExerciseById, CALISTHENICS_LADDERS, calculateBarbellPlates } from '../data/exercises.js';
import { ALL_PROFESSIONS, PROFESSIONS, skillLevelFromXp } from '../data/professions.js';
import { getDungeon, getActiveRaidBoss } from '../data/dungeons.js';
import { WAVE_PHASES, getMaxWaveWeekForLevel, getLiftWaveTarget, buildWarmupRamp } from '../engine/wave.js';
import { getDailyQuestXpCap } from '../engine/quests.js';
import { getHeroStats, getProfessionModifiers, isFightingRaid, getIdleDailyCaps, ensureIdleDay } from '../engine/gameState.js';
import { getScienceOverloadPlan, isDoubleProgressionExercise, getRecommendedRestSec } from '../engine/progression.js';
import { icon } from './icons.js';

export function renderArtFrame(artUrl, fallbackIcon = 'skull', size = '') {
  return `
    <div class="art-frame ${size}">
      <img src="${artUrl}" alt="" loading="lazy" onerror="this.parentElement.classList.add('img-error')" />
      <div class="art-fallback">${icon(fallbackIcon, size === 'lg' ? 30 : size === 'sm' ? 18 : 24)}</div>
    </div>
  `;
}

export function formatRestClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function renderPlateCalcHtml(weightLbs, barWeight) {
  const calc = calculateBarbellPlates(weightLbs, barWeight);
  const perSide = calc.platesPerSide;
  const plateClass = (p) => `plate-${String(p).replace('.', '_')}`;

  return `
    <div class="plate-calc-box">
      <div class="row-between" style="flex-wrap:wrap;gap:6px">
        <span class="text-xs fw-700 text-gold">BARBELL PLATE CALCULATOR (${calc.achieved} lbs)</span>
        <div class="row" style="gap:4px">
          <span class="text-xs text-dim">Bar:</span>
          ${[45, 35, 25, 0].map((bw) => `
            <button type="button" class="btn btn-xs ${barWeight === bw ? 'btn-primary' : ''}" data-set-bar-weight="${bw}">${bw === 0 ? 'No Bar' : `${bw}lb`}</button>
          `).join('')}
        </div>
      </div>

      ${barWeight === 0 ? `
        <div class="text-xs text-muted mt-1">No-bar mode (Dumbbells / Machine / Cable): Load <strong>${weightLbs} lbs</strong> total.</div>
      ` : perSide.length === 0 ? `
        <div class="text-xs text-muted mt-1">Empty ${barWeight} lb barbell (no plates needed).</div>
      ` : `
        <div class="barbell-visual">
          ${[...perSide].reverse().map((p) => `<div class="plate-pill ${plateClass(p)}">${p}</div>`).join('')}
          <div class="barbell-sleeve"></div>
          <div class="barbell-shaft"></div>
          <div class="barbell-sleeve"></div>
          ${perSide.map((p) => `<div class="plate-pill ${plateClass(p)}">${p}</div>`).join('')}
        </div>
        <div class="row-between text-xs">
          <span class="text-muted">Per Side: <strong class="text-main">${perSide.join(' + ')} lbs</strong></span>
          ${calc.remainder > 0 ? `<span class="text-crimson">(${calc.remainder} lb diff)</span>` : `<span class="text-emerald">Exact match!</span>`}
        </div>
      `}
    </div>
  `;
}

export function renderDashboard(state, uiState) {
  const now = Date.now();
  const hero = getHeroStats(state, now);
  const avail = getAvailableExercises(state.preferences.equipment, state, false);
  const maxWeek = getMaxWaveWeekForLevel(state.character.level);
  const activeWeek = Math.min(state.wave.week, maxWeek);
  const wavePhase = WAVE_PHASES[activeWeek];
  const fightRaid = isFightingRaid(state);
  const isWeek4 = state.character.level >= 25 && activeWeek === 4;
  const raidKeys = state.inventory.raid_key || 0;

  let selectedExId = uiState.loggerExerciseId;
  if (!selectedExId || !avail.some((e) => e.id === selectedExId)) {
    selectedExId = avail[0]?.id || 'pushup_ladder';
    uiState.loggerExerciseId = selectedExId;
  }
  const ex = getExerciseById(state, selectedExId) || avail[0];
  const useScienceProg = isDoubleProgressionExercise(state, ex);
  const sciencePlan = useScienceProg ? getScienceOverloadPlan(state, ex) : null;

  let weightVal = uiState.loggerWeight;
  let repsVal = uiState.loggerReps;
  let minsVal = uiState.loggerMinutes;
  let targetHint = '';

  if (ex.category === 'weighted') {
    if (useScienceProg && sciencePlan) {
      if (uiState.loggerLastExId !== ex.id) {
        weightVal = sciencePlan.recommendedWeight || ex.default10RM || 95;
        repsVal = sciencePlan.recommendedReps || 8;
        uiState.loggerWeight = weightVal;
        uiState.loggerReps = repsVal;
        uiState.loggerLastExId = ex.id;
      }
      targetHint = `Mode: <strong class="text-gold">${sciencePlan.mode}</strong> · ${sciencePlan.headline}`;
    } else {
      const wt = getLiftWaveTarget(state, ex.id, ex.default10RM || 95);
      if (uiState.loggerLastExId !== ex.id) {
        weightVal = wt.targetWeight;
        repsVal = wt.targetReps;
        uiState.loggerWeight = weightVal;
        uiState.loggerReps = repsVal;
        uiState.loggerLastExId = ex.id;
      }
      const doneSets = wt.loggedThisWeek?.sets || 0;
      targetHint = `Cycle ${state.wave.cycle} · ${wavePhase.shortLabel} Target: <strong class="text-gold">${wt.targetReps === 1 ? `work up to ${wt.targetWeight} lbs × 1` : `3 × ${wt.targetReps} @ ${wt.targetWeight} lbs`}</strong>
        <div class="text-xs text-muted mt-1">${wt.targetReps === 1 ? 'Single at your estimated max — only if warm-ups move fast.' : 'Last set AMRAP: stop 1–2 reps shy of failure. Extra reps raise your e1RM.'}
        Training Max ${wt.tm} lbs · Best e1RM ${wt.bestE1RM || '—'} lbs${wt.best1RM ? ` · Tested 1RM ${wt.best1RM} lbs` : ''}${doneSets ? ` · This week: ${doneSets} set${doneSets > 1 ? 's' : ''} (${wt.loggedThisWeek.hitTarget ? '<span class="text-emerald">target hit ✓</span>' : 'target not hit yet'})` : ''}${wt.missStreak ? ` · <span class="text-crimson">Missed last cycle — repeat this TM</span>` : ''}</div>`;
    }
  } else if (ex.category === 'calisthenics') {
    const recReps = sciencePlan?.recommendedReps || ex.defaultReps || 10;
    if (uiState.loggerLastExId !== ex.id) {
      repsVal = recReps;
      uiState.loggerReps = repsVal;
      uiState.loggerLastExId = ex.id;
    }
    const ladder = ex.ladderId ? CALISTHENICS_LADDERS[ex.ladderId] : null;
    const lState = ex.ladderId ? state.calisthenics[ex.ladderId] : null;
    const step = ladder ? ladder.steps[lState?.stepIndex || 0] : null;
    targetHint = step
      ? `Ladder Step ${(lState?.stepIndex || 0) + 1}/${ladder.steps.length}: <strong class="text-gold">${step.name}</strong> (Ascend at ${step.masteryReps} reps)`
      : `Custom Calisthenics: <strong class="text-gold">${ex.name}</strong>`;
  } else {
    const defMin = sciencePlan?.recommendedMinutes || state.cardioTargets[ex.id] || ex.defaultTarget || 15;
    if (uiState.loggerLastExId !== ex.id) {
      minsVal = defMin;
      uiState.loggerMinutes = minsVal;
      uiState.loggerLastExId = ex.id;
    }
    targetHint = `Session suggestion: <strong class="text-gold">${defMin} minutes</strong> of ${ex.name}${sciencePlan?.weeklyTarget ? ` · Week: ${sciencePlan.weeklyDone}/${sciencePlan.weeklyTarget} min` : ''}`;
  }

  const xpCap = getDailyQuestXpCap(state.character.level);
  const idleCaps = getIdleDailyCaps(state);
  const idleDay = ensureIdleDay(state);
  const smartRestSec = getRecommendedRestSec(ex, Number(repsVal) || 8);
  const warmups = ex.category === 'weighted' && ex.usesBarbell && (state.preferences.barbellWeight ?? 45) > 0
    ? buildWarmupRamp(weightVal, state.preferences.barbellWeight ?? 45) : [];
  const daysSinceExport = state.preferences.lastExportAt ? (now - state.preferences.lastExportAt) / 86400000 : Infinity;
  const showBackupNudge = state.character.totalSets >= 20 && daysSinceExport > 14;
  const xpPct = Math.min(100, Math.round((state.quests.xpEarnedToday / xpCap) * 100));

  const dungeon = getDungeon(state.combat.activeDungeonId);
  const encounter = dungeon.encounters[state.combat.encounterIndex] || dungeon.encounters[0];
  const { raid, boss } = getActiveRaidBoss(state.combat.activeRaidId, state.combat.raidBossIndex);

  const encTitle = fightRaid ? boss.name : `${dungeon.name} — ${encounter.name}`;
  const encSub = fightRaid
    ? `${raid.name} · ${isWeek4 ? 'WORLD BUFFS ACTIVE (3× 1RM Dmg, Free!)' : `Using Raid Keys (${raidKeys} left)`}`
    : `Encounter ${state.combat.encounterIndex + 1}/${dungeon.encounters.length} · ${dungeon.zone} (Lv.${dungeon.levelRange})`;
  const encArt = fightRaid ? boss.art : (encounter.art || dungeon.art);
  const hpCur = fightRaid ? state.combat.raidHp : state.combat.encounterHp;
  const hpMax = fightRaid ? state.combat.raidMaxHp : state.combat.encounterMaxHp;
  const hpPct = Math.max(0, Math.min(100, Math.round((hpCur / Math.max(1, hpMax)) * 100)));

  const activeProf = PROFESSIONS[state.idle.activeProfession];
  const activeAct = activeProf?.actions.find((a) => a.id === state.idle.activeActionId);
  const activeProfMods = activeProf ? getProfessionModifiers(state, activeProf.id, now) : null;
  const empoweredNow = ALL_PROFESSIONS.filter((p) => (state.professions[p.id]?.empoweredUntil || 0) > now);
  const claimableCount = state.quests.daily.filter((q) => q.completed && !q.claimed).length;

  const rt = uiState.restTimer;
  const rtClass = rt.running ? 'running' : rt.finished ? 'done' : '';

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${icon('flame', 24)} The Iron Tavern</h1>
        <div class="page-subtitle">Log sets with your Science Overload Advisor, Rest Timer & Plate Calculator to clear Classic Dungeons & SoD Raids.</div>
      </div>
      <div class="row-wrap">
        <button class="btn btn-sm ${isWeek4 ? 'btn-violet' : ''}" data-nav="wave">
          ${icon('wave', 15)} Cycle ${state.wave.cycle} · ${wavePhase.shortLabel} ${maxWeek === 3 ? '(3-Wk <Lv.25)' : ''}
        </button>
        ${claimableCount > 0 ? `<button class="btn btn-sm btn-primary" data-nav="quests">${icon('scroll', 15)} ${claimableCount} Quest${claimableCount > 1 ? 's' : ''} Ready!</button>` : ''}
      </div>
    </div>

    ${showBackupNudge ? `
      <div class="subcard row-between" style="margin-bottom:12px;border-color:rgba(212,175,55,0.45)">
        <div class="text-sm">💾 Your progress lives only on this device. ${Number.isFinite(daysSinceExport) ? `Last backup ${Math.floor(daysSinceExport)} days ago.` : 'You haven\'t backed up yet.'}</div>
        <button class="btn btn-xs btn-primary" id="btn-export-save">Back up now</button>
      </div>
    ` : ''}

    ${isWeek4 ? `
      <div class="world-buff-banner row-between" style="margin-bottom:14px">
        <div>
          <div class="font-display fw-700 text-gold">🐉 WEEK 4 CLASSIC WORLD BUFFS ACTIVE — RALLYING CRY OF THE DRAGONSLAYER!</div>
          <div class="text-xs text-main mt-1">All Raid Boss strikes are FREE (no Raid Keys used), 1RM PRs deal <strong>3× Boss Damage</strong>, and Boss Kills roll <strong>Double Loot</strong>!</div>
        </div>
        <span class="badge badge-violet">1RM RAID WEEK</span>
      </div>
    ` : ''}

    <div class="grid-4">
      <div class="stat-tile">
        <div class="stat-tile-label">Battle-Ready Status</div>
        <div class="stat-tile-value" style="font-size:17px;color:${hero.rest.status === 'ready' ? 'var(--emerald)' : '#ff8585'}">${hero.rest.label}</div>
        <div class="stat-tile-sub">${hero.rest.status === 'ready' ? `${Math.ceil(hero.rest.hoursRemaining)}h buffer · ${Math.round(hero.rest.idleSpeedMult * 100)}% idle speed` : 'Log 1 set to restore full speed!'}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Daily Set XP Cap</div>
        <div class="stat-tile-value" style="font-size:17px">${state.quests.xpEarnedToday} / ${xpCap}</div>
        <div class="bar-wrap sm mt-1"><div class="bar-fill gold" style="width:${xpPct}%"></div></div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Raid Power & Keys</div>
        <div class="stat-tile-value" style="font-size:17px">${hero.raidPower} PWR · 🗝 ${raidKeys}</div>
        <div class="stat-tile-sub">${Math.round(hero.critChance * 100)}% Crit${hero.pet ? ` · 🐾 ${hero.pet.name}` : ''}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Active Idle Skill</div>
        <div class="stat-tile-value" style="font-size:16px;color:var(--arcane)">${activeProf ? `${activeProf.name} ${skillLevelFromXp(state.professions[activeProf.id].xp, state.professions[activeProf.id].cap)}/${state.professions[activeProf.id].cap}` : 'Idle Stopped'}</div>
        <div class="stat-tile-sub">${activeAct ? `${activeAct.name} (${Math.round(activeProfMods.speedMult * 100)}% spd)` : 'Pick a profession to start'}</div>
        <div class="stat-tile-sub" title="Idle combat earns at most 10% of a workout per day">Idle today: ${idleDay.xp}/${idleCaps.xp} XP · ${idleDay.gold}/${idleCaps.gold}g</div>
      </div>
    </div>

    <div class="grid-main-side mt-2">
      <!-- LEFT: WORKOUT LOGGER + SCIENCE OVERLOAD + PLATE CALC + REST TIMER -->
      <div class="panel gold-frame stack">
        <div class="panel-header" style="margin-bottom:2px">
          <div class="panel-title">${icon('dumbbell', 18)} Log Workout Set</div>
          <span class="badge badge-gold">${avail.length} exercises in roster</span>
        </div>

        <div>
          <label class="field-label" for="dash-ex-select">Select Exercise</label>
          <select id="dash-ex-select" class="select">
            ${avail.some((e) => e.isCustom) ? `
              <optgroup label="★ My Custom Exercises">
                ${avail.filter((e) => e.isCustom).map((e) => `<option value="${e.id}" ${e.id === ex.id ? 'selected' : ''}>★ ${e.name} (${e.category})</option>`).join('')}
              </optgroup>
            ` : ''}
            <optgroup label="Weighted Lifts">
              ${avail.filter((e) => !e.isCustom && e.category === 'weighted').map((e) => {
                const dp = isDoubleProgressionExercise(state, e);
                return `<option value="${e.id}" ${e.id === ex.id ? 'selected' : ''}>${e.name} ${dp ? '[Science 8–12]' : `[${wavePhase.shortLabel}]`}</option>`;
              }).join('')}
            </optgroup>
            <optgroup label="Calisthenics Ladders (Science Volume Overload)">
              ${avail.filter((e) => !e.isCustom && e.category === 'calisthenics').map((e) => {
                const l = e.ladderId ? CALISTHENICS_LADDERS[e.ladderId] : null;
                const step = l ? l.steps[state.calisthenics[e.ladderId]?.stepIndex || 0] : null;
                return `<option value="${e.id}" ${e.id === ex.id ? 'selected' : ''}>${l ? `${l.name}: ${step.name}` : e.name}</option>`;
              }).join('')}
            </optgroup>
            <optgroup label="Cardio & Conditioning (10% Rule)">
              ${avail.filter((e) => !e.isCustom && e.category === 'cardio').map((e) => `<option value="${e.id}" ${e.id === ex.id ? 'selected' : ''}>${e.name}</option>`).join('')}
            </optgroup>
          </select>
        </div>

        <div class="subcard text-sm" style="padding:10px 12px">${targetHint}</div>

        <!-- SCIENCE-BASED PROGRESSIVE OVERLOAD CARD -->
        ${sciencePlan ? `
          <div class="science-card stack-sm">
            <div class="row-between">
              <span class="text-xs fw-700" style="color:#38bdf8;text-transform:uppercase">🧬 Science Overload Advisor (${sciencePlan.mode})</span>
              ${sciencePlan.todaySummary ? `<span class="badge badge-emerald">${sciencePlan.todaySummary}</span>` : ''}
            </div>
            <div class="text-sm fw-700 text-main">${sciencePlan.headline}</div>
            <div class="text-xs text-muted">${sciencePlan.lastSummary}</div>
            <div class="text-xs text-dim">${sciencePlan.scienceTip}</div>
          </div>
        ` : ''}

        ${ex.category === 'weighted' ? `
          <div class="grid-2">
            <div>
              <label class="field-label" for="dash-weight">Weight (lbs)</label>
              <div class="row">
                <button type="button" class="btn btn-sm" data-step-input="dash-weight" data-step="-5">-5</button>
                <input id="dash-weight" class="input" type="number" step="5" min="5" value="${weightVal}" />
                <button type="button" class="btn btn-sm" data-step-input="dash-weight" data-step="5">+5</button>
              </div>
            </div>
            <div>
              <label class="field-label" for="dash-reps">Reps Completed</label>
              <div class="row">
                <button type="button" class="btn btn-sm" data-step-input="dash-reps" data-step="-1">-1</button>
                <input id="dash-reps" class="input" type="number" min="1" max="100" value="${repsVal}" />
                <button type="button" class="btn btn-sm" data-step-input="dash-reps" data-step="1">+1</button>
              </div>
            </div>
          </div>
          <div id="plate-calc-mount">
            ${renderPlateCalcHtml(weightVal, state.preferences.barbellWeight ?? 45)}
          </div>
          ${warmups.length ? `
            <div class="text-xs text-muted">🔥 Warm-up ramp: ${warmups.map((w) => `<strong class="text-main">${w.weight}×${w.reps}</strong>`).join(' → ')} → work sets</div>
          ` : ''}
        ` : ex.category === 'calisthenics' ? `
          <div>
            <label class="field-label" for="dash-reps">Reps Completed This Set</label>
            <div class="row">
              <button type="button" class="btn btn-sm" data-step-input="dash-reps" data-step="-1">-1</button>
              <input id="dash-reps" class="input" type="number" min="1" max="200" value="${repsVal}" />
              <button type="button" class="btn btn-sm" data-step-input="dash-reps" data-step="1">+1</button>
            </div>
          </div>
        ` : `
          <div>
            <label class="field-label" for="dash-mins">Duration (minutes)</label>
            <div class="row">
              <button type="button" class="btn btn-sm" data-step-input="dash-mins" data-step="-5">-5</button>
              <input id="dash-mins" class="input" type="number" min="1" max="240" value="${minsVal}" />
              <button type="button" class="btn btn-sm" data-step-input="dash-mins" data-step="5">+5</button>
            </div>
          </div>
        `}

        <div>
          <label class="field-label" for="dash-empower-prof">Empower Profession (24h Boost: +35% Speed, +25% XP, +15% Loot/Save)</label>
          <select id="dash-empower-prof" class="select">
            ${ALL_PROFESSIONS.map((p) => {
              const empLeft = Math.max(0, ((state.professions[p.id]?.empoweredUntil || 0) - now) / 3600000);
              return `<option value="${p.id}" ${state.preferences.selectedEmpowerProf === p.id ? 'selected' : ''}>${p.name} (${p.kind}) ${empLeft > 0 ? `— Active ${Math.ceil(empLeft)}h left` : ''}</option>`;
            }).join('')}
          </select>
        </div>

        <button type="button" class="btn btn-primary" style="width:100%;padding:12px" id="btn-log-workout">
          ${icon('sword', 18)} Log Set & Strike ${fightRaid ? boss.name : encounter.name}!
        </button>

        <!-- GYM REST TIMER -->
        <div class="rest-timer-box">
          <div class="row-between" style="flex-wrap:wrap;gap:10px">
            <div>
              <div class="text-xs text-muted fw-700" style="text-transform:uppercase">Gym Rest Timer</div>
              <div id="rest-timer-display" class="rest-timer-clock ${rtClass}">${formatRestClock(rt.remainingSec)}</div>
            </div>
            <div class="row-wrap">
              <button type="button" class="btn btn-xs ${rt.running ? 'btn-crimson' : 'btn-emerald'}" id="btn-rest-toggle">${rt.running ? 'Pause' : 'Start'}</button>
              <button type="button" class="btn btn-xs" id="btn-rest-reset">Reset</button>
              <button type="button" class="btn btn-xs" data-rest-delta="-15">-15s</button>
              <button type="button" class="btn btn-xs" data-rest-delta="15">+15s</button>
            </div>
          </div>
          <div class="row-between mt-2" style="flex-wrap:wrap;gap:8px">
            <div class="row-wrap">
              ${[60, 90, 120, 180, 240].map((sec) => `
                <button type="button" class="btn btn-xs ${state.preferences.restTimerSec === sec ? 'btn-primary' : ''}" data-rest-preset="${sec}">${sec >= 60 ? `${sec / 60}m${sec % 60 ? (sec % 60) + 's' : ''}` : `${sec}s`}</button>
              `).join('')}
              <input id="input-custom-rest" class="input" type="number" min="10" max="600" style="width:74px;padding:4px 7px;font-size:12px" value="${state.preferences.restTimerSec || 90}" title="Custom rest seconds" />
            </div>
            <div class="stack-sm">
              <label class="row text-xs text-muted" style="cursor:pointer;gap:5px">
                <input type="checkbox" id="chk-rest-autostart" ${state.preferences.restAutoStart ? 'checked' : ''} />
                Auto-start on log
              </label>
              <label class="row text-xs text-muted" style="cursor:pointer;gap:5px" title="Heavy ≤5-rep sets: 3 min · compounds: 2.5 min · accessories & calisthenics: 90s">
                <input type="checkbox" id="chk-smart-rest" ${state.preferences.smartRest !== false ? 'checked' : ''} />
                Smart rest${ex.category !== 'cardio' ? ` (${formatRestClock(smartRestSec)} for this set)` : ''}
              </label>
            </div>
          </div>
        </div>

        ${empoweredNow.length > 0 ? `
          <div class="row-wrap">
            <span class="text-xs text-muted">Empowered:</span>
            ${empoweredNow.map((p) => `<span class="badge badge-gold">⚡ ${p.name} (${Math.ceil((state.professions[p.id].empoweredUntil - now) / 3600000)}h)</span>`).join('')}
          </div>
        ` : ''}
      </div>

      <!-- RIGHT: LIVE ENCOUNTER + TODAY'S QUESTS -->
      <div class="stack">
        <div class="panel ${fightRaid ? 'boss-frame' : ''}">
          <div class="panel-header" style="margin-bottom:10px">
            <div class="panel-title">
              ${icon(fightRaid ? 'skull' : 'sword', 18)}
              ${fightRaid ? 'Active SoD / Classic Raid Boss' : 'Active Classic Dungeon'}
            </div>
            <button class="btn btn-xs" data-nav="raids">Switch / All →</button>
          </div>

          <div class="boss-banner">
            ${renderArtFrame(encArt, fightRaid ? 'skull' : dungeon.fallbackIcon, 'lg')}
            <div style="flex:1;min-width:0">
              <div class="font-display fw-700" style="font-size:15px;color:${fightRaid ? '#e9b8ff' : 'var(--gold-bright)'}">${encTitle}</div>
              <div class="text-xs text-muted">${encSub}</div>
              <div class="bar-label-row mt-1">
                <span>HP</span>
                <span>${hpCur.toLocaleString()} / ${hpMax.toLocaleString()} (${hpPct}%)</span>
              </div>
              <div class="bar-wrap lg">
                <div class="bar-fill ${fightRaid ? 'violet' : 'crimson'}" style="width:${hpPct}%"></div>
              </div>
            </div>
          </div>

          <div class="combat-log mt-2">
            ${state.combat.log.length === 0
              ? `<div class="text-xs text-dim">Log your first workout set to strike the encounter!</div>`
              : state.combat.log.slice(0, 4).map((entry) => `<div class="combat-log-entry ${entry.type}">${entry.text}</div>`).join('')
            }
          </div>
        </div>

        <div class="panel">
          <div class="panel-header" style="margin-bottom:10px">
            <div class="panel-title">${icon('scroll', 17)} Today's Daily Quests</div>
            <button class="btn btn-xs" data-nav="quests">Quest Log →</button>
          </div>
          <div class="stack-sm">
            ${state.quests.daily.map((q) => {
              const pct = Math.min(100, Math.round((q.progress / q.targetCount) * 100));
              return `
                <div class="subcard" style="padding:10px 12px;${q.isBonusChallenge ? 'border-color:rgba(194,94,255,0.45)' : ''}">
                  <div class="row-between">
                    <div class="fw-700 text-sm ${q.isBonusChallenge ? 'rarity-epic' : ''}">${q.isBonusChallenge ? '★ ' : ''}${q.title}</div>
                    ${q.completed && !q.claimed
                      ? `<button class="btn btn-xs btn-primary" data-claim-quest="${q.id}">Claim!</button>`
                      : q.claimed
                      ? `<span class="badge badge-emerald">Claimed</span>`
                      : `<span class="text-xs text-gold">${q.progress}/${q.targetCount} ${q.unitLabel}</span>`
                    }
                  </div>
                  <div class="bar-wrap sm mt-1"><div class="bar-fill ${q.isBonusChallenge ? 'violet' : 'gold'}" style="width:${pct}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </div>

    <div class="panel mt-2">
      <div class="panel-header" style="margin-bottom:10px">
        <div class="panel-title">${icon('trophy', 17)} Recent Workout Strikes</div>
        <span class="text-xs text-muted">Workouts: ${state.character.totalWorkouts} · Sets: ${state.character.totalSets} · PRs: ${state.character.totalPRs}</span>
      </div>
      ${state.workoutHistory.length === 0
        ? `<div class="text-sm text-dim">No sets logged yet. Hit "Log Set & Strike" above!</div>`
        : `<div class="grid-3">
            ${state.workoutHistory.slice(0, 6).map((h) => `
              <div class="subcard" style="padding:10px 12px">
                <div class="row-between">
                  <span class="fw-700 text-sm">${h.summary}</span>
                  ${h.isPR ? `<span class="badge badge-violet">PR!</span>` : `<span class="badge badge-gold">+${h.xp} XP</span>`}
                </div>
                <div class="text-xs text-dim mt-1">
                  ${new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  ${h.empoweredProf ? ` · ⚡ ${h.empoweredProf}` : ''}
                </div>
              </div>
            `).join('')}
          </div>`
      }
    </div>
  `;
}
