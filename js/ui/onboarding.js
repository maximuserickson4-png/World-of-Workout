// 4-Step Classic WoW Hero Creation & Calibration Wizard (All 9 Classic Classes)

import { CLASS_LIST, CLASSES } from '../data/classes.js';
import { EQUIPMENT_OPTIONS, EXERCISE_PREFERENCE_GROUPS, getAvailableExercises } from '../data/exercises.js';
import { buildInitialLiftWave } from '../engine/wave.js';
import { sanitizeText } from '../engine/gameState.js';
import { generateDailyQuests } from '../engine/quests.js';
import { icon } from './icons.js';

export function createOnboardingDraft(state) {
  return {
    step: 1,
    name: state.character.name === 'Hero of Azeroth' ? '' : state.character.name,
    classId: CLASSES[state.character.classId] ? state.character.classId : 'warrior',
    equipment: [...(state.preferences.equipment || ['bodyweight', 'barbell', 'dumbbells', 'pullup_bar', 'cardio_gear'])],
    exerciseGroups: [...(state.preferences.exerciseGroups || ['weighted_compound', 'calisthenics_upper', 'cardio_endurance'])],
    baselines: {
      bench_press: 135, // your ~10-rep max (10RM)
      back_squat: 165, // your ~10-rep max (10RM)
      deadlift: 185, // your ~10-rep max (10RM)
      overhead_press: 85, // your ~10-rep max (10RM)
      db_bench: 90, // your ~10-rep max (10RM)
      pushups: state.calisthenics.pushup_ladder?.targetReps || 10,
      pullups: state.calisthenics.pullup_ladder?.targetReps || 8,
      cardioMin: state.cardioTargets.running || 20,
    },
  };
}

export function applyOnboardingDraft(state, draft) {
  state.character.name = sanitizeText(draft.name, 28) || 'Hero of Azeroth';
  state.character.classId = draft.classId;
  state.preferences.equipment = Array.from(new Set(['bodyweight', ...draft.equipment]));
  state.preferences.exerciseGroups = draft.exerciseGroups.length ? [...draft.exerciseGroups] : ['weighted_compound', 'calisthenics_upper'];

  const cls = CLASSES[draft.classId] || CLASSES.warrior;
  const starterProf = cls.favoredProfessions[0] || 'mining';
  state.preferences.selectedEmpowerProf = starterProf;

  const gatherStarter = {
    mining: ['mining', 'mine_copper'],
    skinning: ['skinning', 'skin_light'],
    fishing: ['fishing', 'fish_smallfish'],
    herbalism: ['herbalism', 'herb_peacebloom'],
    blacksmithing: ['mining', 'mine_copper'],
    alchemy: ['herbalism', 'herb_peacebloom'],
    enchanting: ['herbalism', 'herb_peacebloom'],
  };
  const [pId, aId] = gatherStarter[starterProf] || ['mining', 'mine_copper'];
  state.idle.activeProfession = pId;
  state.idle.activeActionId = aId;

  for (const k of ['bench_press', 'back_squat', 'deadlift', 'overhead_press', 'db_bench']) {
    if (draft.baselines[k]) state.wave.lifts[k] = buildInitialLiftWave(draft.baselines[k]);
  }
  state.calisthenics.pushup_ladder.targetReps = Math.max(3, Number(draft.baselines.pushups) || 10);
  state.calisthenics.pullup_ladder.targetReps = Math.max(1, Number(draft.baselines.pullups) || 8);
  state.cardioTargets.running = Math.max(5, Number(draft.baselines.cardioMin) || 20);
  state.cardioTargets.incline_walk = Math.max(5, Number(draft.baselines.cardioMin) || 20);

  state.onboarded = true;
  state.quests.daily = generateDailyQuests(state);
}

export function renderOnboarding(draft) {
  const step = draft.step;
  const selectedClass = CLASSES[draft.classId] || CLASSES.warrior;
  let bodyHtml = '';

  if (step === 1) {
    bodyHtml = `
      <div class="stack">
        <div>
          <label class="field-label" for="ob-hero-name">Hero Name</label>
          <input id="ob-hero-name" class="input" type="text" maxlength="28" placeholder="e.g. Leeroy of the Squat Rack" value="${escapeAttr(draft.name)}" />
        </div>
        <div>
          <div class="field-label">Choose Your Classic WoW Class (All 9 Classes · Max Level 60)</div>
          <div class="grid-3 mt-1">
            ${CLASS_LIST.map((c) => `
              <button type="button" class="class-card ${draft.classId === c.id ? 'selected' : ''}" data-ob-class="${c.id}">
                <div class="row">
                  <span style="color:${c.color}">${icon(c.icon, 19)}</span>
                  <div>
                    <div class="font-display fw-700" style="color:${c.color};font-size:14px">${c.name}</div>
                    <div class="text-xs text-muted">${c.talentTrees.join(' · ')}</div>
                  </div>
                </div>
                <p class="text-xs text-muted" style="margin:6px 0">${c.description}</p>
                <div class="stack-sm">
                  <div class="badge badge-gold">${c.workoutBonusLabel}</div>
                  <div class="badge badge-emerald">${c.idleBonusLabel}</div>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (step === 2) {
    bodyHtml = `
      <div class="stack">
        <div>
          <h3 class="text-gold" style="font-size:16px">1. What equipment do you have access to?</h3>
          <p class="text-sm text-muted mt-1">You can also add custom exercises or trim your roster down to your exact 10–15 favorites anytime.</p>
          <div class="chip-group mt-2">
            ${EQUIPMENT_OPTIONS.map((eq) => {
              const on = draft.equipment.includes(eq.id) || eq.locked;
              return `<button type="button" class="chip ${on ? 'selected' : ''}" data-ob-equip="${eq.id}" ${eq.locked ? 'disabled' : ''}>${on ? '✓ ' : ''}${eq.name}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="mt-2">
          <h3 class="text-gold" style="font-size:16px">2. Preferred Exercise Styles</h3>
          <p class="text-sm text-muted mt-1">Daily quests pull from your preferred styles — with occasional high-reward <strong>Call to Arms</strong> bonus challenges outside your comfort zone.</p>
          <div class="stack-sm mt-2">
            ${EXERCISE_PREFERENCE_GROUPS.map((g) => {
              const on = draft.exerciseGroups.includes(g.id);
              return `
                <button type="button" class="subcard row-between" style="text-align:left;${on ? 'border-color:var(--gold-bright);background:rgba(212,175,55,0.12)' : ''}" data-ob-pref="${g.id}">
                  <div>
                    <div class="fw-700 ${on ? 'text-gold' : ''}">${g.label}</div>
                    <div class="text-xs text-muted">${g.desc}</div>
                  </div>
                  <span class="badge ${on ? 'badge-gold' : ''}">${on ? 'Preferred' : 'Bonus Pool'}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (step === 3) {
    const avail = getAvailableExercises(draft.equipment);
    const hasBarbell = draft.equipment.includes('barbell');
    const hasDumbbells = draft.equipment.includes('dumbbells');
    const hasPullup = draft.equipment.includes('pullup_bar');

    bodyHtml = `
      <div class="stack">
        <p class="text-sm text-muted">Enter a weight you can lift for about <strong>10 hard reps</strong> (lbs). The app sets a Training Max at ~90% of your estimated 1RM, so Week 1 starts slightly lighter and you build up with reps in reserve. Progress is earned: +5 lb (upper) / +10 lb (lower) per cycle when you hit your sets.</p>
        <div class="grid-2">
          ${hasBarbell ? `
            <div class="subcard stack-sm">
              <div class="panel-title">${icon('dumbbell', 16)} Barbell 10-Rep Starting Weights (lbs)</div>
              <div><label class="field-label">Bench Press (10RM)</label><input class="input" type="number" step="5" min="20" data-ob-base="bench_press" value="${draft.baselines.bench_press}" /></div>
              <div><label class="field-label">Back Squat (10RM)</label><input class="input" type="number" step="5" min="20" data-ob-base="back_squat" value="${draft.baselines.back_squat}" /></div>
              <div><label class="field-label">Deadlift (10RM)</label><input class="input" type="number" step="5" min="20" data-ob-base="deadlift" value="${draft.baselines.deadlift}" /></div>
              <div><label class="field-label">Overhead Press (10RM)</label><input class="input" type="number" step="5" min="20" data-ob-base="overhead_press" value="${draft.baselines.overhead_press}" /></div>
            </div>
          ` : ''}
          <div class="subcard stack-sm">
            <div class="panel-title">${icon('fist', 16)} Calisthenics, Dumbbells & Cardio</div>
            ${hasDumbbells ? `<div><label class="field-label">Dumbbell Bench Total lbs (10RM)</label><input class="input" type="number" step="5" min="10" data-ob-base="db_bench" value="${draft.baselines.db_bench}" /></div>` : ''}
            <div><label class="field-label">Pushups Baseline (reps)</label><input class="input" type="number" min="3" max="100" data-ob-base="pushups" value="${draft.baselines.pushups}" /></div>
            ${hasPullup ? `<div><label class="field-label">Pullups Baseline (reps)</label><input class="input" type="number" min="1" max="50" data-ob-base="pullups" value="${draft.baselines.pullups}" /></div>` : ''}
            <div><label class="field-label">Cardio Target (minutes)</label><input class="input" type="number" min="5" max="120" data-ob-base="cardioMin" value="${draft.baselines.cardioMin}" /></div>
            <div class="text-xs text-dim mt-1">${avail.length} exercises ready (+ Custom Exercise Builder inside!).</div>
          </div>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="panel gold-frame">
        <div class="row">
          <div class="brand-emblem" style="width:52px;height:52px;color:${selectedClass.color}">${icon(selectedClass.icon, 26)}</div>
          <div>
            <h2 class="text-gold">${escapeAttr(draft.name || 'Hero of Azeroth')}</h2>
            <div class="text-sm" style="color:${selectedClass.color}">Lv. 1 ${selectedClass.name} — ${selectedClass.title}</div>
          </div>
        </div>
        <div class="grid-2 mt-2">
          <div class="subcard">
            <div class="text-xs text-muted">CLASSIC PROGRESSION</div>
            <ul class="text-sm" style="margin:6px 0 0;padding-left:18px">
              <li><strong>20 Classic Dungeons</strong> from Ragefire Chasm to Stratholme & Scholomance.</li>
              <li><strong>7 Classic Raids</strong> (45+ individual bosses!) via Raid Keys & <strong>Week 4 World Buffs (3× 1RM Dmg)</strong>.</li>
              <li><strong>Rest Timer + Barbell Plate Calculator</strong> built right into the Tavern!</li>
            </ul>
          </div>
          <div class="subcard">
            <div class="text-xs text-muted">CLASSIC PROFESSIONS & BANK</div>
            <ul class="text-sm" style="margin:6px 0 0;padding-left:18px">
              <li>Skill cap <strong>300</strong> with Trainer Tiers: 75 (Lv.1) → 150 (Lv.10) → 225 (Lv.25) → 300 (Lv.40).</li>
              <li><strong>Mining Smelting</strong> + 16 Classic WoW Gear Slots + 100-Slot Tabbed Bank!</li>
              <li><strong>2 Rest Days Free</strong> (72h Battle-Ready buffer).</li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="onboarding-wrap">
      <div class="onboarding-card">
        <div class="row-between">
          <div class="row">
            <div class="brand-emblem">${icon('shield', 22)}</div>
            <div>
              <h1 style="font-size:22px;color:var(--gold-bright)">World of Workout — Classic</h1>
              <div class="text-xs text-muted">Forge Your Level 1–60 Hero · Step ${step} of 4</div>
            </div>
          </div>
          <span class="badge badge-gold">Classic Azeroth Edition</span>
        </div>
        <div class="step-dots">
          ${[1, 2, 3, 4].map((n) => `<div class="step-dot ${n < step ? 'done' : n === step ? 'active' : ''}"></div>`).join('')}
        </div>
        ${bodyHtml}
        <div class="row-between mt-3" style="padding-top:14px;border-top:1px solid var(--border-subtle)">
          <div>${step > 1 ? `<button type="button" class="btn" data-ob-nav="prev">← Back</button>` : `<span class="text-xs text-dim">100% local save + JSON backup</span>`}</div>
          <div>${step < 4 ? `<button type="button" class="btn btn-primary" data-ob-nav="next">Continue →</button>` : `<button type="button" class="btn btn-primary" data-ob-finish="true">${icon('sword', 16)} Enter Azeroth</button>`}</div>
        </div>
      </div>
    </div>
  `;
}

function escapeAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
