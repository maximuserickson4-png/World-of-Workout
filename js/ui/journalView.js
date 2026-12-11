// Journal: daily / weekly / monthly progress, strength gained, body weight & progress photos.

import { periodRange, computePeriodStats, strengthGains, allTimeStrength, bodyWeightChange } from '../engine/stats.js';
import { renderStreakCard } from './workoutView.js';
import { renderLineChart } from './charts.js';
import { icon } from './icons.js';
import { notificationPermission } from '../engine/notify.js';

function delta(cur, prev, unit = '') {
  if (!prev && !cur) return '<span class="text-dim">—</span>';
  if (!prev) return '<span class="text-emerald">new</span>';
  const pct = Math.round(((cur - prev) / prev) * 100);
  const cls = pct > 0 ? 'text-emerald' : pct < 0 ? 'text-crimson' : 'text-dim';
  return `<span class="${cls}">${pct > 0 ? '▲' : pct < 0 ? '▼' : '='} ${Math.abs(pct)}%${unit}</span>`;
}

function tile(label, value, sub) {
  return `<div class="stat-tile"><div class="stat-tile-label">${label}</div><div class="stat-tile-value" style="font-size:19px">${value}</div><div class="stat-tile-sub">${sub}</div></div>`;
}

export function renderJournalView(state, uiState) {
  const kind = uiState.journalPeriod || 'week';
  const offset = uiState.journalOffset || 0;
  const cur = periodRange(kind, offset);
  const prev = periodRange(kind, offset - 1);
  const a = computePeriodStats(state, cur.start, cur.end);
  const b = computePeriodStats(state, prev.start, prev.end);
  const gains = strengthGains(state, cur.start, cur.end);
  const allTime = allTimeStrength(state);
  const bw = bodyWeightChange(state, cur.start, cur.end);
  const weights = state.body?.weights || [];
  const prevName = kind === 'day' ? 'yesterday' : kind === 'week' ? 'last week' : 'last month';

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${icon('scroll', 24)} Journal</h1>
        <div class="page-subtitle">Your progress by day, week and month — plus body weight and progress photos.</div>
      </div>
    </div>

    ${renderStreakCard(state)}

    <div class="panel stack mt-2">
      <div class="row-between" style="flex-wrap:wrap;gap:8px">
        <div class="tabs" style="margin:0">
          ${['day', 'week', 'month'].map((k) => `<button class="tab-btn ${kind === k ? 'active' : ''}" data-journal-period="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}
        </div>
        <div class="row" style="gap:6px">
          <button class="btn btn-xs" data-journal-shift="-1" aria-label="Previous">‹</button>
          <span class="text-sm fw-700">${cur.label}</span>
          <button class="btn btn-xs" data-journal-shift="1" ${offset >= 0 ? 'disabled' : ''} aria-label="Next">›</button>
        </div>
      </div>

      <div class="grid-2">
        ${tile('Workouts', a.workouts, `${delta(a.workouts, b.workouts)} vs ${prevName}`)}
        ${tile('Sets', a.sets, `${delta(a.sets, b.sets)} vs ${prevName}`)}
        ${tile('Reps', a.reps.toLocaleString(), `${delta(a.reps, b.reps)} vs ${prevName}${a.holdSec ? ` · ${a.holdSec}s holds` : ''}`)}
        ${tile('Weight Lifted', `${a.volume.toLocaleString()} lbs`, `${delta(a.volume, b.volume)} vs ${prevName}`)}
        ${tile('Time Training', `${a.trainedMin} min`, `${delta(a.trainedMin, b.trainedMin)} vs ${prevName}${a.cardioMin ? ` · ${a.cardioMin} cardio` : ''}`)}
        ${tile('Body Weight', bw.latest ? `${bw.latest.lbs} lbs` : '—', bw.change === null ? 'No weigh-in this period' : `${bw.change > 0 ? '+' : ''}${bw.change} lbs this period`)}
      </div>

      <div>
        <div class="row-between">
          <div class="field-label" style="margin:0">💪 Strength gained — ${cur.label.toLowerCase()}</div>
          <span class="text-xs text-muted">All-time avg: <strong class="${allTime.avgPct >= 0 ? 'text-emerald' : 'text-crimson'}">${allTime.avgPct >= 0 ? '+' : ''}${allTime.avgPct.toFixed(1)}%</strong></span>
        </div>
        ${gains.length === 0 ? '<div class="text-xs text-dim mt-1">No strength work logged in this period.</div>' : `
          <div class="stack-sm mt-1">
            ${gains.map((g) => `
              <div class="subcard row-between" style="padding:8px 10px">
                <div style="min-width:0">
                  <div class="text-sm fw-700">${g.name}</div>
                  <div class="text-xs text-dim">${g.metric}: ${g.ref}${g.unit} (${g.refLabel}) → ${g.now}${g.unit}</div>
                </div>
                <span class="fw-700 ${g.pct > 0 ? 'text-emerald' : g.pct < 0 ? 'text-crimson' : 'text-dim'}">${g.pct > 0 ? '▲ +' : g.pct < 0 ? '▼ ' : ''}${g.pct.toFixed(1)}%</span>
              </div>
            `).join('')}
          </div>
        `}
        <div class="text-xs text-dim mt-1">Weighted lifts compare estimated 1RM (Epley); bodyweight moves compare best set.</div>
      </div>
    </div>

    <div class="grid-main-side mt-2">
      <div class="panel stack-sm">
        <div class="panel-title">⚖ Body Weight</div>
        <div class="row">
          <input id="input-bodyweight" class="input" type="number" min="50" max="800" step="0.1" inputmode="decimal" placeholder="Today's weight (lbs)" value="" />
          <button class="btn btn-primary" id="btn-save-bodyweight">Save</button>
        </div>
        ${renderLineChart(weights.slice(-120).map((w) => ({ date: w.date, value: w.lbs, label: `${w.lbs} lbs` })), { unit: 'lbs', empty: 'Log your weight to start a trend line (one entry per day).', ariaLabel: 'Body weight', readoutId: 'bw-readout', minSpan: 4 })}
      </div>

      <div class="panel stack-sm">
        <div class="row-between">
          <div class="panel-title">📸 Progress Photos</div>
          <label class="btn btn-sm btn-primary" style="cursor:pointer">
            + Add Photo
            <input type="file" id="input-photo" accept="image/*" style="display:none" />
          </label>
        </div>
        <div class="text-xs text-muted">Photos stay on this phone only (not in JSON backups). Same lighting & pose each time makes changes easier to see.</div>
        <div id="photo-grid" class="photo-grid"><div class="text-xs text-dim">Loading photos…</div></div>
      </div>
    </div>

    ${renderRemindersPanel(state, uiState)}
  `;
}

function renderRemindersPanel(state, uiState) {
  const perm = notificationPermission();
  const sub = uiState.pushSubJson;
  return `
    <div class="panel stack-sm mt-2">
      <div class="panel-title">🔔 Goals, Reminders & Alerts</div>
      <div class="row-between">
        <label class="text-sm" for="input-weekly-goal">Weekly workout goal</label>
        <input id="input-weekly-goal" class="input" type="number" min="1" max="7" inputmode="numeric" style="width:70px" value="${state.preferences.weeklyGoal || 4}" />
      </div>
      <label class="row text-sm" style="gap:6px"><input type="checkbox" id="chk-notify-idle" ${state.preferences.notifyIdle !== false ? 'checked' : ''}/> Alert me when a profession runs out of materials or an item hits 9,999</label>
      <div class="row-between">
        <span class="text-sm">Phone notifications: <strong class="${perm === 'granted' ? 'text-emerald' : 'text-gold'}">${perm === 'granted' ? 'On' : perm === 'denied' ? 'Blocked (allow in phone Settings)' : perm === 'unsupported' ? 'Not supported here' : 'Off'}</strong></span>
        ${perm !== 'granted' && perm !== 'unsupported' ? '<button class="btn btn-xs btn-primary" id="btn-enable-alerts">Turn on</button>' : ''}
      </div>
      <div class="text-xs text-muted">Alerts fire while the app is open or just backgrounded (rest timer, idle stops). When the app is fully closed, only the daily reminder below can reach you.</div>

      <div class="subcard stack-sm">
        <div class="fw-700 text-gold">Daily workout reminder (app closed)</div>
        <div class="text-xs text-muted">Once a day a free GitHub Action pings your phone. The message uses your streak, weekly goal and idle status.</div>
        ${sub ? `
          <div class="text-xs text-emerald">✓ This phone is subscribed.</div>
          <textarea id="push-sub-text" class="input" rows="3" readonly style="font-size:10px;font-family:monospace">${sub.replace(/</g, '')}</textarea>
          <button class="btn btn-xs" id="btn-copy-sub">Copy subscription</button>
          <ol class="text-xs text-muted" style="padding-left:18px;margin:0">
            <li>On GitHub: repo → Settings → Secrets and variables → Actions → New repository secret.</li>
            <li>Name it <strong>PUSH_SUBSCRIPTION</strong> and paste the text above.</li>
            <li>The <strong>VAPID_PRIVATE_KEY</strong> secret is set once (see setup notes).</li>
            <li>Test it: Actions → Workout Reminder → Run workflow.</li>
          </ol>
        ` : '<button class="btn btn-sm btn-primary" id="btn-enable-reminders">Set up daily reminder</button>'}
      </div>
    </div>
  `;
}
