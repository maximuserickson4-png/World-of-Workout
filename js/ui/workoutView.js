// Workout tab: start a suggested or custom workout, then log sets with targets, rest timer and live game feedback.

import { getAvailableExercises, getExerciseById, getAllExercises, repsLabel } from '../data/exercises.js';
import { ITEMS } from '../data/items.js';
import { getDungeon, getActiveRaidBoss } from '../data/dungeons.js';
import { isFightingRaid } from '../engine/gameState.js';
import { needsBaselinePrompt } from '../engine/progression.js';
import { suggestWorkout, getSetTarget, summarizeSession, ladderStepName, currentRound } from '../engine/session.js';
import { weeklyGoalStatus, recentDays } from '../engine/stats.js';
import { formatRestClock } from './dashboard.js';
import { icon } from './icons.js';

const GROUP_LABELS = { push: 'Push', pull: 'Pull', legs: 'Legs', hinge: 'Hinge', core: 'Core', conditioning: 'Cardio', custom: 'Custom' };
const GROUP_ORDER = ['push', 'pull', 'legs', 'hinge', 'core', 'conditioning', 'custom'];

export function formatElapsed(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}

function exLabel(state, ex) {
  return ex.ladderId ? `${ladderStepName(state, ex)}` : ex.name;
}

export function renderStreakCard(state) {
  const wk = weeklyGoalStatus(state);
  const days = recentDays(state, 14);
  return `
    <div class="panel stack-sm">
      <div class="row-between">
        <div>
          <div class="font-display fw-700 text-gold" style="font-size:20px">🔥 ${state.character.streakDays || 0} workout streak</div>
          <div class="text-xs text-muted">Up to 2 rest days between workouts keeps it alive · Best: ${Math.max(state.character.bestStreak || 0, state.character.streakDays || 0)}</div>
        </div>
        <div style="text-align:right">
          <div class="fw-700 ${wk.thisWeek >= wk.goal ? 'text-emerald' : 'text-main'}">${wk.thisWeek}/${wk.goal} this week</div>
          <div class="text-xs text-dim">${wk.weeksInRow} week${wk.weeksInRow === 1 ? '' : 's'} in a row at goal</div>
        </div>
      </div>
      <div class="streak-strip" aria-label="Last 14 days">
        ${days.map((d) => `<div class="streak-day ${d.done ? 'done' : ''} ${d.today ? 'today' : ''}" title="${d.key}${d.done ? ' — trained' : ''}"><span>${d.label}</span>${d.done ? '✓' : '·'}</div>`).join('')}
      </div>
    </div>
  `;
}

function renderExercisePicker(state, uiState) {
  const b = uiState.builder;
  const pool = uiState.builderAllEquip
    ? getAllExercises(state).filter((e) => !(state.preferences.hiddenExercises || []).includes(e.id))
    : getAvailableExercises(state.preferences.equipment, state, false);
  const groups = {};
  for (const ex of pool) {
    const g = ex.category === 'cardio' ? 'conditioning' : (ex.muscleGroup || 'custom');
    (groups[g] = groups[g] || []).push(ex);
  }
  return `
    <div class="panel stack-sm" id="builder-panel">
      <div class="panel-header" style="margin-bottom:0">
        <div class="panel-title">${icon('dumbbell', 18)} ${b.editingId ? 'Edit Workout' : 'Build Your Own'}</div>
        <button class="btn btn-xs" data-builder-close="1">Close</button>
      </div>
      <input id="builder-name" class="input" type="text" maxlength="40" placeholder="Workout name (e.g. Upper Day)" value="${(b.name || '').replace(/"/g, '')}" />
      <div class="field-label">Your order (${b.exIds.length})</div>
      ${b.exIds.length === 0 ? '<div class="text-xs text-dim">Tap exercises below to add them.</div>' : `
        <div class="stack-sm">
          ${b.exIds.map((id, i) => {
            const ex = getExerciseById(state, id);
            return `<div class="subcard row-between" style="padding:7px 10px">
              <span class="text-sm">${i + 1}. ${ex ? exLabel(state, ex) : id}</span>
              <span class="row" style="gap:4px">
                <button class="btn btn-xs" data-builder-move="${i}" data-dir="-1" aria-label="Move up">↑</button>
                <button class="btn btn-xs" data-builder-move="${i}" data-dir="1" aria-label="Move down">↓</button>
                <button class="btn btn-xs btn-crimson" data-builder-toggle="${id}" aria-label="Remove">✕</button>
              </span>
            </div>`;
          }).join('')}
        </div>`}
      <div class="row-between mt-1">
        <div class="field-label" style="margin:0">Add exercises</div>
        <label class="row text-xs text-muted" style="gap:5px"><input type="checkbox" id="chk-builder-circuit" ${b.circuit ? 'checked' : ''}/> 🔁 Run as a circuit (all exercises in a row × 3 rounds)</label>
        <label class="row text-xs text-muted" style="gap:5px"><input type="checkbox" id="chk-builder-all" ${uiState.builderAllEquip ? 'checked' : ''}/> Show all equipment</label>
      </div>
      ${GROUP_ORDER.filter((g) => groups[g]?.length).map((g) => `
        <div>
          <div class="text-xs fw-700 text-muted" style="text-transform:uppercase;margin:6px 0 4px">${GROUP_LABELS[g] || g}</div>
          <div class="row-wrap" style="gap:6px">
            ${groups[g].map((ex) => `<button class="chip ${b.exIds.includes(ex.id) ? 'chip-on' : ''}" data-builder-toggle="${ex.id}">${b.exIds.includes(ex.id) ? '✓ ' : '+ '}${exLabel(state, ex)}</button>`).join('')}
          </div>
        </div>
      `).join('')}
      <div class="row-wrap mt-2">
        <button class="btn btn-primary" data-builder-start="1" ${b.exIds.length ? '' : 'disabled'}>${icon('sword', 15)} Start Workout</button>
        <button class="btn" data-builder-save="1" ${b.exIds.length ? '' : 'disabled'}>💾 ${b.editingId ? 'Save Changes' : 'Save as My Workout'}</button>
      </div>
    </div>
  `;
}

function renderStartScreen(state, uiState) {
  const sug = suggestWorkout(state);
  const history = (state.sessionHistory || []).slice(0, 5);
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${icon('sword', 24)} Workout</h1>
        <div class="page-subtitle">Every set strikes the boss and brings in an instant profession haul. Finish for a loot chest!</div>
      </div>
    </div>

    ${renderStreakCard(state)}

    ${uiState.builder ? renderExercisePicker(state, uiState) : ''}

    <div class="panel gold-frame stack-sm mt-2">
      <div class="panel-header" style="margin-bottom:0">
        <div class="panel-title">${icon('spark', 18)} Suggested for Today</div>
        <span class="badge badge-gold">${sug.exIds.length} exercises</span>
      </div>
      <div class="text-xs text-muted">${sug.note}</div>
      <div class="row-wrap" style="gap:6px">
        ${sug.exIds.map((id) => { const ex = getExerciseById(state, id); return `<span class="badge">${ex ? exLabel(state, ex) : id}</span>`; }).join('')}
      </div>
      <div class="row-wrap">
        <button class="btn btn-primary" data-start-suggested="1" style="flex:1;padding:12px">${icon('sword', 16)} Start Suggested</button>
        <button class="btn" data-customize-suggested="1">Customize</button>
      </div>
    </div>

    <div class="panel stack-sm mt-2">
      <div class="panel-header" style="margin-bottom:0">
        <div class="panel-title">${icon('scroll', 18)} My Workouts</div>
        <button class="btn btn-xs btn-primary" data-builder-new="1">+ Build Your Own</button>
      </div>
      ${(state.templates || []).length === 0 ? '<div class="text-xs text-dim">No saved workouts yet.</div>' : (state.templates || []).map((t) => `
        <div class="subcard stack-sm">
          <div class="row-between">
            <div class="fw-700 text-gold">${t.name}</div>
            <span class="text-xs text-dim">${t.circuit ? `🔁 Circuit × ${t.rounds || 3}` : `${t.exIds.length} exercises`}</span>
          </div>
          <div class="text-xs text-muted">${t.exIds.map((id) => { const ex = getExerciseById(state, id); return ex ? exLabel(state, ex) : null; }).filter(Boolean).join(' · ')}</div>
          <div class="row-wrap">
            <button class="btn btn-sm btn-primary" data-start-template="${t.id}" style="flex:1">${icon('sword', 14)} Start</button>
            <button class="btn btn-sm" data-edit-template="${t.id}">Edit</button>
            <button class="btn btn-sm btn-crimson" data-delete-template="${t.id}" aria-label="Delete ${t.name}">🗑</button>
          </div>
        </div>
      `).join('')}
    </div>

    ${history.length ? `
      <div class="panel stack-sm mt-2">
        <div class="panel-title">${icon('trophy', 18)} Recent Workouts</div>
        ${history.map((h) => `
          <div class="subcard row-between" style="padding:8px 11px">
            <div>
              <div class="fw-700 text-sm">${h.name}</div>
              <div class="text-xs text-dim">${new Date(h.startedAt).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} · ${h.durationMin} min</div>
            </div>
            <div class="text-xs" style="text-align:right">
              <div><strong>${h.sets}</strong> sets · <strong>${h.reps}</strong> reps</div>
              <div class="text-muted">${Math.round(h.volume).toLocaleString()} lbs${h.prs ? ` · <span class="rarity-epic">${h.prs} PR</span>` : ''}</div>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

function renderRestTimerCompact(state, uiState) {
  const rt = uiState.restTimer;
  const rtClass = rt.running ? 'running' : rt.finished ? 'done' : '';
  return `
    <div class="rest-timer-box">
      <div class="row-between" style="gap:10px">
        <div>
          <div class="text-xs text-muted fw-700" style="text-transform:uppercase">Rest</div>
          <div id="rest-timer-display" class="rest-timer-clock ${rtClass}">${formatRestClock(rt.remainingSec)}</div>
        </div>
        <div class="row-wrap" style="justify-content:flex-end">
          <button type="button" class="btn btn-sm ${rt.running ? 'btn-crimson' : 'btn-emerald'}" id="btn-rest-toggle">${rt.running ? 'Pause' : 'Start'}</button>
          <button type="button" class="btn btn-sm" data-rest-delta="-15">-15s</button>
          <button type="button" class="btn btn-sm" data-rest-delta="15">+15s</button>
          <button type="button" class="btn btn-sm" id="btn-rest-reset">Reset</button>
        </div>
      </div>
    </div>
  `;
}

function renderActiveSession(state, uiState) {
  const s = state.session;
  const sum = summarizeSession(state, s);
  const item = s.items[s.activeIdx];
  const ex = item ? getExerciseById(state, item.exId) : null;

  // Encounter strip
  const fightRaid = isFightingRaid(state);
  const dungeon = getDungeon(state.combat.activeDungeonId);
  const enc = dungeon.encounters[state.combat.encounterIndex] || dungeon.encounters[0];
  const { boss } = getActiveRaidBoss(state.combat.activeRaidId, state.combat.raidBossIndex);
  const hpCur = fightRaid ? state.combat.raidHp : state.combat.encounterHp;
  const hpMax = fightRaid ? state.combat.raidMaxHp : state.combat.encounterMaxHp;
  const hpPct = Math.max(0, Math.min(100, Math.round((hpCur / Math.max(1, hpMax)) * 100)));

  let card = '<div class="text-sm text-dim">Add an exercise to get started.</div>';
  if (ex) {
    const target = getSetTarget(state, ex);
    const unit = repsLabel(ex);
    const firstTime = needsBaselinePrompt(state, ex) && item.sets.length === 0;
    const ss = uiState.ss;
    if (ss.key !== `${s.id}:${ex.id}:${item.sets.length}`) {
      const last = item.sets[item.sets.length - 1];
      ss.key = `${s.id}:${ex.id}:${item.sets.length}`;
      ss.weight = last?.weight || target?.weight || ex.default10RM || 20;
      ss.reps = last?.reps || target?.reps || ex.defaultReps || 10;
      ss.minutes = last?.minutes || target?.minutes || 20;
    }
    const setNo = item.sets.length + 1;

    card = firstTime ? `
      <div class="science-card stack-sm">
        <div class="fw-700 text-main">First time doing ${exLabel(state, ex)}!</div>
        <div class="text-xs text-muted">${ex.category === 'weighted'
          ? `What can you do for about ${ex.repRange ? `${ex.repRange[0]}–${ex.repRange[1]}` : '8–12'} good reps${ex.perHand ? ' (weight per dumbbell)' : ''}?`
          : `How many ${unit} can you do in one solid set?`}</div>
        <div class="grid-2">
          ${ex.category === 'weighted' ? `<div><label class="field-label" for="bl-weight">Weight (lbs${ex.perHand ? ' per DB' : ''})</label><input id="bl-weight" class="input" type="number" min="0" step="5" inputmode="decimal" value="${ex.default10RM || 20}" /></div>` : ''}
          <div><label class="field-label" for="bl-reps">${unit[0].toUpperCase() + unit.slice(1)}</label><input id="bl-reps" class="input" type="number" min="1" inputmode="numeric" value="${ex.defaultReps || 10}" /></div>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary" data-baseline-save="${ex.id}">Save my starting point</button>
          <button class="btn" data-baseline-skip="${ex.id}">I'll find out on my first set</button>
        </div>
      </div>
    ` : `
      <div class="stack-sm">
        <div class="text-sm"><strong class="text-gold">${target?.note || ''}</strong></div>
        ${target?.last ? `<div class="text-xs text-muted">${target.last}</div>` : ''}
        ${ex.category === 'weighted' ? `
          <div class="grid-2">
            <div>
              <label class="field-label" for="ss-weight">Weight (lbs${ex.perHand ? ' per DB' : ''})</label>
              <div class="row">
                <button type="button" class="btn btn-sm" data-step-input="ss-weight" data-step="-5">-5</button>
                <input id="ss-weight" class="input input-big" type="number" min="0" step="2.5" inputmode="decimal" value="${ss.weight}" />
                <button type="button" class="btn btn-sm" data-step-input="ss-weight" data-step="5">+5</button>
              </div>
            </div>
            <div>
              <label class="field-label" for="ss-reps">Reps</label>
              <div class="row">
                <button type="button" class="btn btn-sm" data-step-input="ss-reps" data-step="-1">-1</button>
                <input id="ss-reps" class="input input-big" type="number" min="1" inputmode="numeric" value="${ss.reps}" />
                <button type="button" class="btn btn-sm" data-step-input="ss-reps" data-step="1">+1</button>
              </div>
            </div>
          </div>
        ` : ex.category === 'calisthenics' ? `
          <div>
            <label class="field-label" for="ss-reps">${unit[0].toUpperCase() + unit.slice(1)}</label>
            <div class="row">
              <button type="button" class="btn btn-sm" data-step-input="ss-reps" data-step="${unit === 'seconds' ? -5 : -1}">${unit === 'seconds' ? '-5' : '-1'}</button>
              <input id="ss-reps" class="input input-big" type="number" min="1" inputmode="numeric" value="${ss.reps}" />
              <button type="button" class="btn btn-sm" data-step-input="ss-reps" data-step="${unit === 'seconds' ? 5 : 1}">${unit === 'seconds' ? '+5' : '+1'}</button>
            </div>
          </div>
        ` : `
          <div>
            <label class="field-label" for="ss-mins">Minutes</label>
            <div class="row">
              <button type="button" class="btn btn-sm" data-step-input="ss-mins" data-step="-5">-5</button>
              <input id="ss-mins" class="input input-big" type="number" min="1" inputmode="numeric" value="${ss.minutes}" />
              <button type="button" class="btn btn-sm" data-step-input="ss-mins" data-step="5">+5</button>
            </div>
          </div>
        `}
        <button class="btn btn-primary" id="btn-session-log" style="width:100%;padding:14px;font-size:16px">${icon('sword', 18)} Log Set ${setNo}${item.targetSets >= setNo ? ` of ${item.targetSets}` : ''}</button>
        ${item.sets.length ? `
          <div class="row-wrap" style="gap:6px">
            ${item.sets.map((st, i) => `<span class="badge ${st.isPR ? 'badge-violet' : st.hit ? 'badge-emerald' : ''}">${i + 1}: ${ex.category === 'weighted' ? `${st.weight}×${st.reps}` : ex.category === 'cardio' ? `${st.minutes}m` : `${st.reps}${unit === 'seconds' ? 's' : ''}`}${st.isPR ? ' PR' : st.hit ? ' ✓' : ''}</span>`).join('')}
          </div>
          <div class="row-wrap">
            <button class="btn btn-xs" id="btn-session-undo">↶ Undo last set</button>
            <button class="btn btn-xs" data-session-addset="1">+1 planned set</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  return `
    <div class="session-header panel gold-frame">
      <div class="row-between">
        <div style="min-width:0">
          <div class="font-display fw-700 text-gold" style="font-size:17px">${s.name}</div>
          <div class="text-xs text-muted"><span id="session-elapsed">${formatElapsed(Date.now() - s.startedAt)}</span> · ${sum.sets} sets · ${sum.reps} reps · ${Math.round(sum.volume).toLocaleString()} lbs</div>
        </div>
        <button class="btn btn-sm btn-emerald" id="btn-session-finish">Finish ✓</button>
      </div>
      <div class="mt-1">
        <div class="bar-label-row"><span>${icon(fightRaid ? 'skull' : 'sword', 12)} ${fightRaid ? boss.name : enc.name}</span><span>${hpCur.toLocaleString()} / ${hpMax.toLocaleString()} HP</span></div>
        <div class="bar-wrap"><div class="bar-fill ${fightRaid ? 'violet' : 'crimson'}" style="width:${hpPct}%"></div></div>
      </div>
      <div class="row-between mt-1">
        <span class="text-sm fw-700 ${s.circuit ? 'text-gold' : 'text-muted'}">${s.circuit ? `🔁 Round ${currentRound(s)} of ${s.rounds || 3}` : 'Straight sets'}</span>
        <button class="btn btn-xs" id="btn-session-circuit">${s.circuit ? 'Switch to straight sets' : 'Switch to circuit'}</button>
      </div>
      ${uiState.lastSetFeedback ? `<div class="text-xs mt-1 set-feedback">${uiState.lastSetFeedback}</div>` : ''}
    </div>

    <div class="session-ex-list mt-2">
      ${s.items.map((it, i) => {
        const e = getExerciseById(state, it.exId);
        const done = it.sets.length >= it.targetSets;
        return `<button class="session-ex ${i === s.activeIdx ? 'active' : ''} ${done ? 'done' : ''}" data-session-select="${i}">
          <span>${done ? '✓ ' : ''}${e ? exLabel(state, e) : it.exId}</span>
          <span class="text-xs">${it.sets.length}/${it.targetSets}</span>
        </button>`;
      }).join('')}
    </div>

    <div class="panel stack mt-2">
      ${ex ? `<div class="row-between">
        <div class="panel-title">${icon('dumbbell', 18)} ${exLabel(state, ex)}</div>
        ${item.sets.length === 0 ? `<button class="btn btn-xs" data-session-remove="${s.activeIdx}" aria-label="Remove exercise">✕</button>` : ''}
      </div>
      ${item.note ? `<div class="text-xs text-gold">📝 ${item.note}</div>` : ''}` : ''}
      ${card}
      ${renderRestTimerCompact(state, uiState)}
    </div>

    <div class="panel stack-sm mt-2">
      <div class="field-label" style="margin:0">Add an exercise</div>
      <div class="row">
        <select id="session-add-ex" class="select" style="flex:1">
          ${getAvailableExercises(state.preferences.equipment, state, false).filter((e) => !s.items.some((it) => it.exId === e.id)).map((e) => `<option value="${e.id}">${exLabel(state, e)}</option>`).join('')}
        </select>
        <button class="btn btn-primary" id="btn-session-add">Add</button>
      </div>
      <button class="btn btn-xs btn-crimson" id="btn-session-discard" style="align-self:flex-start">Discard workout</button>
    </div>
  `;
}

export function renderWorkoutView(state, uiState) {
  return state.session ? renderActiveSession(state, uiState) : renderStartScreen(state, uiState);
}

export function renderSessionSummaryHtml(state, record) {
  const items = Object.entries(record.haul || {});
  return `
    <div class="grid-2">
      <div class="stat-tile"><div class="stat-tile-label">Time</div><div class="stat-tile-value" style="font-size:18px">${record.durationMin} min</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Sets · Reps</div><div class="stat-tile-value" style="font-size:18px">${record.sets} · ${record.reps}</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Weight Lifted</div><div class="stat-tile-value" style="font-size:18px">${Math.round(record.volume).toLocaleString()} lbs</div></div>
      <div class="stat-tile"><div class="stat-tile-label">PRs</div><div class="stat-tile-value" style="font-size:18px">${record.prs}</div></div>
    </div>
    <div class="subcard mt-2 stack-sm">
      ${record.exercises.map((e) => `<div class="row-between text-sm"><span>${e.name}</span><span class="text-muted">${e.sets} sets${e.volume ? ` · ${Math.round(e.volume).toLocaleString()} lbs` : ''}</span></div>`).join('')}
    </div>
    <div class="subcard mt-2 stack-sm">
      <div class="fw-700 text-gold">🎁 Workout Chest</div>
      <div class="text-sm">+${record.chest.gold}g · +${record.chest.xp} Hero XP${record.chest.items.length ? ` · ${record.chest.items.join(', ')}` : ''}</div>
      <div class="text-xs text-muted">During the workout: +${record.xp} XP · ${record.dmg.toLocaleString()} boss damage${record.profXp ? ` · +${record.profXp} profession XP` : ''}</div>
      ${items.length ? `<div class="row-wrap mt-1">${items.slice(0, 8).map(([id, q]) => `<span class="badge badge-gold" data-haul-item="${id}">+${q} ${ITEMS[id]?.name || id}</span>`).join('')}</div>` : ''}
    </div>
  `;
}

