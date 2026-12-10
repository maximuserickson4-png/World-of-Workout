// Progressive Overload Engine:
// - 3-Week Cycle (10->5->3) until Hero Lv. 25, then 4-Week Cycle (10->5->3->1RM World Buffs) at Lv. 25+!
// - Science-Based Double Progression & Volume Overload (Sets × Reps) for Calisthenics, Cardio, and any toggled weighted lift!
// - Custom Exercise Builder & Personal Roster!

import { getAvailableExercises, CALISTHENICS_LADDERS, EQUIPMENT_OPTIONS } from '../data/exercises.js';
import { WAVE_PHASES, getMaxWaveWeekForLevel, buildInitialLiftWave, rollLiftToNextCycle } from '../engine/wave.js';
import { renderProgressTab } from './progressView.js';
import { getScienceOverloadPlan, isDoubleProgressionExercise } from '../engine/progression.js';
import { icon } from './icons.js';

export function renderWaveView(state, uiState) {
  const activeRoster = getAvailableExercises(state.preferences.equipment, state, false);
  const weighted = activeRoster.filter((e) => e.category === 'weighted');
  const waveWeighted = weighted.filter((e) => !isDoubleProgressionExercise(state, e));
  const doubleProgWeighted = weighted.filter((e) => isDoubleProgressionExercise(state, e));
  const cardio = activeRoster.filter((e) => e.category === 'cardio');

  const maxWeek = getMaxWaveWeekForLevel(state.character.level);
  const curWeek = Math.min(state.wave.week, maxWeek);
  const phase = WAVE_PHASES[curWeek];
  const daysInWeek = Math.floor((Date.now() - (state.wave.weekStartedAt || Date.now())) / 86400000);
  const subTab = uiState?.waveTab || 'wave';

  const allEquipAvail = getAvailableExercises(state.preferences.equipment, state, true);
  const hiddenSet = new Set(state.preferences.hiddenExercises || []);

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${icon('wave', 24)} Progressive Overload & Exercises</h1>
        <div class="page-subtitle">
          ${maxWeek === 3
            ? '3-Week Strength Foundation Wave (10 → 5 → 3) until Level 25 + Science-Based Volume & Double Progression!'
            : '4-Week Peak Wave (10 → 5 → 3 → 1RM World Buffs) + Science-Based Volume & Double Progression!'
          }
        </div>
      </div>
      <div class="row-wrap">
        <div class="tabs" style="margin:0">
          <button class="tab-btn ${subTab === 'wave' ? 'active' : ''}" data-wave-tab="wave">Wave & Science Overload</button>
          <button class="tab-btn ${subTab === 'progress' ? 'active' : ''}" data-wave-tab="progress">📈 Progress</button>
          <button class="tab-btn ${subTab === 'builder' ? 'active' : ''}" data-wave-tab="builder">Custom Exercises & Roster (${activeRoster.length})</button>
        </div>
        <button class="btn btn-sm ${curWeek === 4 ? 'btn-violet' : 'btn-primary'}" id="btn-advance-wave">
          ${curWeek < maxWeek
            ? `Advance to W${curWeek + 1} (${WAVE_PHASES[curWeek + 1].reps === 1 ? '1RM RAID!' : `${WAVE_PHASES[curWeek + 1].reps} Reps`}) →`
            : `Complete Cycle ${state.wave.cycle} → Cycle ${state.wave.cycle + 1}! →`
          }
        </button>
      </div>
    </div>

    ${subTab === 'progress' ? renderProgressTab(state, uiState) : subTab === 'builder' ? `
      <div class="grid-main-side">
        <div class="panel gold-frame stack">
          <div class="panel-title">${icon('dumbbell', 18)} Create Custom Exercise</div>
          <p class="text-sm text-muted" style="margin:0">Add your exact 10–15 favorite exercises. Weighted lifts can use either your <strong>Shared Wave (10→5→3→1RM)</strong> or <strong>Science Double Progression (3×8–12)</strong>!</p>

          <div>
            <label class="field-label" for="ce-name">Exercise Name</label>
            <input id="ce-name" class="input" type="text" maxlength="42" placeholder="e.g. Weighted Chin-ups, Trap Bar Deadlift, Bulgarian Split Squat" />
          </div>

          <div class="grid-2">
            <div>
              <label class="field-label" for="ce-cat">Progression Type</label>
              <select id="ce-cat" class="select">
                <option value="weighted">Weighted (Wave or Double Progression, lbs)</option>
                <option value="calisthenics">Calisthenics (Science Rep/Set Volume Overload)</option>
                <option value="cardio">Cardio / Conditioning (10% Endurance Rule)</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="ce-equip">Equipment Tag</label>
              <select id="ce-equip" class="select">
                ${EQUIPMENT_OPTIONS.map((eq) => `<option value="${eq.id}">${eq.name}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="grid-2">
            <div>
              <label class="field-label" for="ce-start">Starting Baseline (lbs / Reps / Min)</label>
              <input id="ce-start" class="input" type="number" min="1" value="95" />
            </div>
            <div class="stack-sm" style="justify-content:flex-end">
              <label class="row text-xs" style="cursor:pointer"><input type="checkbox" id="ce-barbell" checked /> Uses Barbell (Plate Calc)</label>
              <label class="row text-xs" style="cursor:pointer"><input type="checkbox" id="ce-double-prog" /> Use Science Double Progression (8–12) instead of Wave</label>
            </div>
          </div>

          <button type="button" class="btn btn-primary" id="btn-create-custom-ex">+ Add Custom Exercise to My Roster</button>

          <div class="mt-2">
            <div class="field-label">Your Custom Exercises (${(state.customExercises || []).length})</div>
            ${(state.customExercises || []).length === 0
              ? `<div class="text-xs text-dim">None added yet — create your favorite exercises above!</div>`
              : `<div class="stack-sm">
                  ${state.customExercises.map((ce) => `
                    <div class="subcard row-between" style="padding:9px 12px">
                      <div>
                        <div class="fw-700 text-gold">★ ${ce.name}</div>
                        <div class="text-xs text-muted">${ce.category} · ${ce.equipment}${ce.category === 'weighted' ? (isDoubleProgressionExercise(state, ce) ? ' · Science 8–12' : ' · Wave 10-5-3-1RM') : ''}</div>
                      </div>
                      <button class="btn btn-xs btn-crimson" data-delete-custom-ex="${ce.id}">Delete</button>
                    </div>
                  `).join('')}
                </div>`
            }
          </div>
        </div>

        <div class="panel stack">
          <div class="panel-header" style="margin-bottom:0">
            <div class="panel-title">${icon('check', 18)} Active Exercise Roster & Mode</div>
            <span class="badge badge-gold">${activeRoster.length} Active</span>
          </div>
          <p class="text-xs text-muted" style="margin:0">Toggle exercises in/out of your core roster. For weighted lifts, switch freely between <strong>Wave</strong> and <strong>Science 8–12 Double Progression</strong>!</p>

          <div class="stack-sm" style="max-height:500px;overflow-y:auto">
            ${allEquipAvail.map((ex) => {
              const active = !hiddenSet.has(ex.id);
              const dp = ex.category === 'weighted' && isDoubleProgressionExercise(state, ex);
              return `
                <div class="subcard row-between" style="padding:8px 11px;${active ? 'border-color:rgba(212,175,55,0.4)' : 'opacity:0.55'}">
                  <div style="flex:1;min-width:0">
                    <div class="text-sm fw-700 ${active ? 'text-main' : 'text-dim'}">${ex.isCustom ? '★ ' : ''}${ex.name}</div>
                    <div class="text-xs text-dim">${ex.category} · ${ex.equipment}</div>
                  </div>
                  <div class="row">
                    ${ex.category === 'weighted' && active ? `
                      <button type="button" class="btn btn-xs ${dp ? 'btn-emerald' : ''}" data-toggle-dp="${ex.id}" title="Switch between 10-5-3-1RM Wave and Science 8-12 Double Progression">
                        ${dp ? '🧬 Science 8–12' : '🌊 Wave'}
                      </button>
                    ` : ''}
                    ${!ex.isCustom ? `
                      <button type="button" class="btn btn-xs ${active ? 'btn-primary' : ''}" data-toggle-roster-ex="${ex.id}">
                        ${active ? 'In Roster' : 'Hidden'}
                      </button>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    ` : `
      <!-- GLOBAL WAVE PHASE BANNER -->
      <div class="panel ${curWeek === 4 ? 'boss-frame' : 'gold-frame'}">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <div class="font-display fw-700" style="font-size:18px;color:${curWeek === 4 ? '#e6b8ff' : 'var(--gold-bright)'}">
              Cycle ${state.wave.cycle} · ${phase.label}
            </div>
            <div class="text-sm text-muted mt-1">${phase.desc}</div>
          </div>
          <span class="badge ${curWeek === 4 ? 'badge-violet' : 'badge-gold'}">Day ${daysInWeek + 1} · +2 Raid Keys on Advance</span>
        </div>

        <div class="grid-4 mt-2">
          ${[1, 2, 3, 4].map((w) => {
            const p = WAVE_PHASES[w];
            const lockedW4 = w === 4 && maxWeek < 4;
            const active = w === curWeek;
            const done = w < curWeek;
            return `
              <div class="subcard ${lockedW4 ? 'locked' : ''}" style="padding:10px 12px;${active ? 'border-color:var(--gold-bright);background:rgba(212,175,55,0.14)' : done ? 'border-color:rgba(52,211,153,0.35)' : ''}">
                <div class="row-between">
                  <span class="text-xs fw-700 ${active ? 'text-gold' : done ? 'text-emerald' : 'text-muted'}">WEEK ${w}</span>
                  ${lockedW4 ? `<span class="badge">Unlocks Lv.25</span>` : done ? `<span class="badge badge-emerald">Done</span>` : active ? `<span class="badge badge-gold">Active</span>` : ''}
                </div>
                <div class="font-display fw-700 mt-1" style="font-size:15px">${p.reps === 1 ? '1RM Raid Boss' : `${p.reps} Reps`}</div>
                <div class="text-xs text-dim">${lockedW4 ? 'Build base strength first!' : w === 4 ? 'World Buffs (3× Dmg)' : 'Dungeons + Keys'}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- WEIGHTED WAVE LIFTS TABLE -->
      <div class="panel mt-2">
        <div class="panel-header">
          <div class="panel-title">${icon('dumbbell', 18)} Wave Weighted Lifts — Cycle ${state.wave.cycle} (lbs)</div>
          <span class="text-xs text-muted">Targets = % of Training Max (TM ≈ 90% of e1RM). Hit your sets → +5 lb upper / +10 lb lower next cycle · Miss → repeat · Miss twice → −10%. ± adjusts the TM.</span>
        </div>

        ${waveWeighted.length === 0
          ? `<div class="text-sm text-dim">No Wave weighted lifts active. Manage your roster in the Custom Exercises & Roster tab!</div>`
          : `<div style="overflow-x:auto">
              <table class="wave-table">
                <thead>
                  <tr>
                    <th>Exercise</th>
                    <th class="${curWeek === 1 ? 'wave-col-active' : ''}">W1 (10 Reps)</th>
                    <th class="${curWeek === 2 ? 'wave-col-active' : ''}">W2 (5 Reps)</th>
                    <th class="${curWeek === 3 ? 'wave-col-active' : ''}">W3 (3 Reps)</th>
                    ${maxWeek === 4 ? `<th class="${curWeek === 4 ? 'wave-col-active' : ''}">W4 (1RM)</th>` : ''}
                    <th>Next Cycle</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${waveWeighted.map((ex) => {
                    const lift = state.wave.lifts[ex.id] || buildInitialLiftWave(ex.default10RM || 95);
                    const preview = rollLiftToNextCycle(lift, state.wave.cycle, maxWeek === 4, ex);
                    const previewLabel = preview.outcome === 'progress' ? `▲ TM ${preview.toTM}`
                      : preview.outcome === 'deload' ? `▼ TM ${preview.toTM}`
                      : preview.outcome === 'untrained' ? `TM ${preview.toTM} (not trained)`
                      : `● Hold TM ${preview.toTM}`;
                    return `
                      <tr>
                        <td>
                          <div class="fw-700">${ex.isCustom ? '★ ' : ''}${ex.name}</div>
                          <div class="text-xs text-dim">TM ${lift.tm} · e1RM ${lift.bestE1RM || '—'}${lift.best1RM ? ` · 1RM ${lift.best1RM}` : ''} lbs</div>
                        </td>
                        ${(maxWeek === 4 ? [1, 2, 3, 4] : [1, 2, 3]).map((w) => {
                          const logged = lift.logged[w];
                          const target = lift.targets[w];
                          return `
                            <td class="${curWeek === w ? 'wave-col-active' : ''}">
                              <div>${target} lbs</div>
                              ${logged ? `<div class="text-xs ${logged.hitTarget ? 'text-emerald' : 'text-gold'}">✓ ${logged.weight}×${logged.reps}</div>` : `<div class="text-xs text-dim">—</div>`}
                            </td>
                          `;
                        }).join('')}
                        <td><span class="badge badge-arcane" title="If you advanced the cycle right now">${previewLabel}</span></td>
                        <td>
                          <div class="row">
                            <button class="btn btn-xs" data-adj-lift="${ex.id}" data-delta="-5">-5</button>
                            <button class="btn btn-xs" data-adj-lift="${ex.id}" data-delta="5">+5</button>
                            <button class="btn btn-xs btn-primary" data-log-quest-ex="${ex.id}">Log</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>`
        }
      </div>

      <!-- SCIENCE-BASED DOUBLE PROGRESSION WEIGHTED LIFTS -->
      ${doubleProgWeighted.length > 0 ? `
        <div class="panel mt-2">
          <div class="panel-header">
            <div class="panel-title">🧬 Science Double Progression Lifts (3×8–12 Hypertrophy Model)</div>
            <span class="text-xs text-muted">Climb from 3×8 to 3×12 reps, then add +5 lbs!</span>
          </div>
          <div class="grid-2">
            ${doubleProgWeighted.map((ex) => {
              const plan = getScienceOverloadPlan(state, ex);
              return `
                <div class="science-card stack-sm">
                  <div class="row-between">
                    <div class="fw-700 text-gold">${ex.isCustom ? '★ ' : ''}${ex.name}</div>
                    <button class="btn btn-xs btn-primary" data-log-quest-ex="${ex.id}">Log Set</button>
                  </div>
                  <div class="text-sm fw-700">${plan.headline}</div>
                  <div class="text-xs text-muted">${plan.lastSummary}</div>
                  ${plan.todaySummary ? `<div class="text-xs text-emerald">${plan.todaySummary}</div>` : ''}
                  <div class="text-xs text-dim">${plan.scienceTip}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- CALISTHENICS LADDERS + SCIENCE VOLUME OVERLOAD -->
      <div class="panel mt-2">
        <div class="panel-header">
          <div class="panel-title">${icon('fist', 18)} Calisthenics Ladders & Science Rep/Set Volume Overload</div>
          <span class="text-xs text-muted">Tracks total session reps (e.g. 3×20 = 60 → 3×22 = 66) & Mastery Ascensions!</span>
        </div>
        <div class="grid-2">
          ${Object.values(CALISTHENICS_LADDERS).map((ladder) => {
            const hasEq = ladder.equipment === 'bodyweight' || (state.preferences.equipment || []).includes(ladder.equipment);
            if (!hasEq || hiddenSet.has(ladder.id)) return '';
            const ls = state.calisthenics[ladder.id];
            const curStep = ladder.steps[ls.stepIndex] || ladder.steps[0];
            const canAscend = ls.stepIndex < ladder.steps.length - 1;
            const masteryPct = Math.min(100, Math.round(((ls.bestRepsAtStep || 0) / curStep.masteryReps) * 100));
            const plan = getScienceOverloadPlan(state, { id: ladder.id, category: 'calisthenics', ladderId: ladder.id });
            return `
              <div class="subcard stack-sm">
                <div class="row-between">
                  <div>
                    <div class="font-display fw-700 text-gold">${ladder.name}</div>
                    <div class="text-xs text-muted">Tier ${ls.stepIndex + 1}/${ladder.steps.length}: <strong class="text-main">${curStep.name}</strong></div>
                  </div>
                  <button class="btn btn-xs btn-primary" data-log-quest-ex="${ladder.id}">Log Set</button>
                </div>

                <div class="science-card" style="padding:8px 10px">
                  <div class="text-xs fw-700 text-main">🧬 ${plan.headline}</div>
                  <div class="text-xs text-muted">${plan.lastSummary}</div>
                  ${plan.todaySummary ? `<div class="text-xs text-emerald">${plan.todaySummary}</div>` : ''}
                </div>

                <div>
                  <div class="bar-label-row">
                    <span>Best Set: <strong>${ls.bestRepsAtStep || 0} reps</strong></span>
                    <span>Mastery Ascension: ${curStep.masteryReps} reps</span>
                  </div>
                  <div class="bar-wrap"><div class="bar-fill emerald" style="width:${masteryPct}%"></div></div>
                </div>

                <div class="row-between mt-1">
                  <div class="row">
                    <span class="text-xs text-muted">Base Goal: <strong>${ls.targetReps}</strong></span>
                    <button class="btn btn-xs" data-adj-cal="${ladder.id}" data-delta="-1">-1</button>
                    <button class="btn btn-xs" data-adj-cal="${ladder.id}" data-delta="1">+1</button>
                  </div>
                  ${canAscend ? `<button class="btn btn-xs ${masteryPct >= 100 ? 'btn-emerald' : ''}" data-ascend-ladder="${ladder.id}">${masteryPct >= 100 ? '★ Ascend Tier!' : 'Ascend Early →'}</button>` : `<span class="badge badge-violet">Mastered!</span>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      ${cardio.length > 0 ? `
        <div class="panel mt-2">
          <div class="panel-header"><div class="panel-title">${icon('bow', 18)} Cardio & Conditioning (10% Endurance Overload)</div></div>
          <div class="grid-3">
            ${cardio.map((ex) => {
              const plan = getScienceOverloadPlan(state, ex);
              const mins = state.cardioTargets[ex.id] || ex.defaultTarget || 15;
              return `
                <div class="subcard stack-sm">
                  <div class="row-between">
                    <div class="fw-700">${ex.isCustom ? '★ ' : ''}${ex.name}</div>
                    <div class="row">
                      <button class="btn btn-xs" data-adj-cardio="${ex.id}" data-delta="-5">-5</button>
                      <button class="btn btn-xs" data-adj-cardio="${ex.id}" data-delta="5">+5</button>
                    </div>
                  </div>
                  <div class="text-xs text-gold">${plan.headline}</div>
                  <div class="text-xs text-dim">${plan.lastSummary} (Base: ${mins}m)</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
    `}
  `;
}
