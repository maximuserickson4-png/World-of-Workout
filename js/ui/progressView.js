// Progress tab: estimated-1RM trend per lift + weekly hard sets per muscle group (10–20 guideline)

import { getAvailableExercises, getExerciseById } from '../data/exercises.js';
import { getE1RMSeries, getWeeklySetsByMuscle, MUSCLE_GROUP_LABELS } from '../engine/progression.js';
import { icon } from './icons.js';
import { renderLineChart } from './charts.js';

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
        ${renderLineChart(points.map((p) => ({ date: p.date, value: p.e1rm, label: `e1RM ${p.e1rm} lbs (best set ${p.set?.weight ?? '?'}×${p.set?.reps ?? '?'})` })), { unit: 'lbs', empty: 'No sets logged for this lift yet. Log a few sessions and your strength trend appears here.', ariaLabel: 'Estimated 1RM per session' })}
        <div class="text-xs text-dim">e1RM uses the Epley formula on your best set each session (sets over 20 reps are capped). It's a trend line, not a max you must test.</div>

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
