// Progress tab: estimated-1RM trend per lift + weekly hard sets per muscle group (10–20 guideline)

import { getAvailableExercises, getExerciseById } from '../data/exercises.js';
import { getE1RMSeries, getWeeklySetsByMuscle, MUSCLE_GROUP_LABELS } from '../engine/progression.js';
import { icon } from './icons.js';

const W = 360;
const H = 190;
const PAD = { top: 14, right: 14, bottom: 26, left: 40 };

function niceStep(range) {
  const raw = range / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, raw))));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

function renderE1RMChart(points) {
  if (points.length === 0) {
    return `<div class="text-sm text-dim">No sets logged for this lift yet. Log a few sessions and your strength trend appears here.</div>`;
  }
  const vals = points.map((p) => p.e1rm);
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  if (hi - lo < 20) { lo -= 10; hi += 10; }
  const step = niceStep(hi - lo);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;

  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const x = (i) => PAD.left + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v) => PAD.top + ih - ((v - lo) / (hi - lo)) * ih;

  const grid = [];
  for (let v = lo; v <= hi + 0.001; v += step) {
    grid.push(`
      <line x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(255,255,255,0.07)" stroke-width="1" />
      <text x="${PAD.left - 6}" y="${y(v) + 3.5}" text-anchor="end" font-size="10" fill="var(--text-dim)">${Math.round(v)}</text>
    `);
  }

  const fmtDate = (p) => new Date(p.date || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' });
  const first = points[0];
  const last = points[points.length - 1];
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.e1rm).toFixed(1)}`).join(' ');

  const marks = points.map((p, i) => {
    const label = `${fmtDate(p)}: e1RM ${p.e1rm} lbs (best set ${p.set?.weight ?? '?'}×${p.set?.reps ?? '?'})`;
    return `
      <g data-chart-pt="${label}" class="chart-pt" style="cursor:pointer">
        <circle cx="${x(i)}" cy="${y(p.e1rm)}" r="13" fill="transparent" />
        <circle class="chart-dot" cx="${x(i)}" cy="${y(p.e1rm)}" r="4" fill="var(--gold-bright)" stroke="var(--bg-panel)" stroke-width="2" />
      </g>
    `;
  }).join('');

  const change = last.e1rm - first.e1rm;
  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Estimated 1RM per session, ${first.e1rm} to ${last.e1rm} lbs" style="display:block;max-width:560px">
      ${grid.join('')}
      <text x="${PAD.left}" y="${H - 6}" font-size="10" fill="var(--text-dim)">${fmtDate(first)}</text>
      ${points.length > 1 ? `<text x="${W - PAD.right}" y="${H - 6}" text-anchor="end" font-size="10" fill="var(--text-dim)">${fmtDate(last)}</text>` : ''}
      <path d="${path}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${marks}
      <text x="${x(points.length - 1) - 9}" y="${Math.max(10, y(last.e1rm) - 9)}" text-anchor="end" font-size="11" font-weight="700" fill="var(--text-main)">${last.e1rm}</text>
    </svg>
    <div id="chart-readout" class="text-xs text-muted mt-1" aria-live="polite">Tap a point for details.</div>
    <div class="text-xs text-dim mt-1">${points.length} session${points.length > 1 ? 's' : ''} · Change: <strong class="${change >= 0 ? 'text-emerald' : 'text-crimson'}">${change >= 0 ? '▲ +' : '▼ '}${change} lbs</strong></div>
  `;
}

function renderVolumeRows(sets) {
  return Object.entries(MUSCLE_GROUP_LABELS).map(([g, label]) => {
    const n = sets[g] || 0;
    const status = n === 0 ? { t: 'Not trained', cls: 'text-dim', icon: '○' }
      : n < 10 ? { t: 'Below 10 — room to grow', cls: 'text-gold', icon: '▲' }
      : n <= 20 ? { t: 'In the 10–20 sweet spot', cls: 'text-emerald', icon: '✓' }
      : { t: 'Above 20 — watch recovery', cls: 'text-crimson', icon: '!' };
    const pct = Math.min(100, Math.round((n / 25) * 100));
    return `
      <div>
        <div class="bar-label-row">
          <span>${label}</span>
          <span><strong class="text-main">${n} sets</strong> · <span class="${status.cls}">${status.icon} ${status.t}</span></span>
        </div>
        <div class="bar-wrap sm" style="position:relative">
          <div class="bar-fill ${n >= 10 && n <= 20 ? 'emerald' : 'gold'}" style="width:${pct}%"></div>
          <div style="position:absolute;top:0;bottom:0;left:40%;width:40%;border-left:1px dashed rgba(255,255,255,0.35);border-right:1px dashed rgba(255,255,255,0.35)"></div>
        </div>
      </div>
    `;
  }).join('');
}

export function renderProgressTab(state, uiState) {
  const weighted = getAvailableExercises(state.preferences.equipment, state, true).filter((e) => e.category === 'weighted');
  const withData = weighted.filter((e) => (state.exerciseSessions?.[e.id] || []).length > 0);
  let exId = uiState.progressExId;
  if (!exId || !weighted.some((e) => e.id === exId)) exId = (withData[0] || weighted[0])?.id;
  uiState.progressExId = exId;
  const ex = getExerciseById(state, exId);
  const points = exId ? getE1RMSeries(state, exId) : [];
  const lift = state.wave.lifts[exId];
  const weekly = getWeeklySetsByMuscle(state, getExerciseById);

  const cycles = (lift?.history || []).slice(0, 8);

  return `
    <div class="grid-main-side">
      <div class="panel gold-frame stack">
        <div class="panel-header" style="margin-bottom:0">
          <div class="panel-title">${icon('wave', 18)} Estimated 1RM per Session (lbs)</div>
        </div>
        <select id="progress-ex-select" class="select">
          ${weighted.map((e) => `<option value="${e.id}" ${e.id === exId ? 'selected' : ''}>${e.name}${(state.exerciseSessions?.[e.id] || []).length ? '' : ' (no data)'}</option>`).join('')}
        </select>
        ${renderE1RMChart(points)}
        <div class="text-xs text-dim">e1RM uses the Epley formula on your best set each session (sets over 12 reps are capped). It's a trend line, not a max you must test.</div>

        ${ex && lift ? `
          <div class="mt-1">
            <div class="field-label">Cycle History — ${ex.name}</div>
            ${cycles.length === 0 ? `<div class="text-xs text-dim">Complete a cycle to see results here.</div>` : `
              <div style="overflow-x:auto">
                <table class="wave-table">
                  <thead><tr><th>Cycle</th><th>10s</th><th>5s</th><th>3s</th><th>e1RM</th><th>Result</th></tr></thead>
                  <tbody>
                    ${cycles.map((c) => `
                      <tr>
                        <td>${c.cycle}</td>
                        <td>${c.rep10 ?? '—'}</td>
                        <td>${c.rep5 ?? '—'}</td>
                        <td>${c.rep3 ?? '—'}</td>
                        <td>${c.e1rm ?? '—'}</td>
                        <td class="${c.outcome === 'progress' ? 'text-emerald' : c.outcome === 'deload' ? 'text-crimson' : 'text-gold'}">${c.outcome === 'progress' ? `▲ ${c.tm}→${c.nextTM}` : c.outcome === 'deload' ? `▼ ${c.tm}→${c.nextTM}` : c.outcome ? `● ${c.tm}` : '—'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        ` : ''}
      </div>

      <div class="panel stack">
        <div class="panel-title">${icon('dumbbell', 18)} Weekly Sets per Muscle Group</div>
        <div class="text-xs text-muted">Working sets logged in the last 7 days. Research (Schoenfeld et al. 2017) suggests <strong class="text-main">10–20 hard sets per muscle per week</strong> for most lifters; the dashed band marks that range.</div>
        ${renderVolumeRows(weekly)}
        <div class="text-xs text-dim">Custom exercises and cardio aren't counted here.</div>
      </div>
    </div>
  `;
}
