// Quest Log View: 24h XP Cap, Daily Quests, Comfort-Zone Bonus Challenge, Repeatable Drills & Profession Empowerment Board

import { ITEMS } from '../data/items.js';
import { ALL_PROFESSIONS } from '../data/professions.js';
import { getDailyQuestXpCap, getRepeatableQuests } from '../engine/quests.js';
import { icon } from './icons.js';

export function renderQuestsView(state) {
  const now = Date.now();
  const xpCap = getDailyQuestXpCap(state.character.level);
  const xpUsed = state.quests.xpEarnedToday;
  const xpPct = Math.min(100, Math.round((xpUsed / xpCap) * 100));
  const repeatables = getRepeatableQuests(state);

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${icon('scroll', 24)} Quest Log & Profession Bounties</h1>
        <div class="page-subtitle">Daily quests match your equipment & preferred exercises, plus an optional <strong>Call to Arms</strong> bonus challenge outside your comfort zone.</div>
      </div>
      <div class="row-wrap">
        <button class="btn btn-sm" id="btn-reroll-quests" ${state.quests.rerollsUsed >= 2 ? 'disabled' : ''}>
          ↻ Reroll Quests (${Math.max(0, 2 - (state.quests.rerollsUsed || 0))} left today)
        </button>
      </div>
    </div>

    <!-- 24-Hour Quest XP Cap Bar -->
    <div class="panel gold-frame">
      <div class="row-between">
        <div>
          <div class="panel-title">${icon('bolt', 17)} 24-Hour Quest XP Limit</div>
          <div class="text-xs text-muted mt-1">Resets daily at midnight. Keeps progression rewarding & healthy — you can always keep logging sets beyond the cap for Wave PRs and Dungeon/Raid damage!</div>
        </div>
        <div class="text-right">
          <div class="font-display fw-700 text-gold" style="font-size:18px">${xpUsed} / ${xpCap} XP</div>
          <div class="text-xs ${xpPct >= 100 ? 'text-emerald' : 'text-muted'}">${xpPct >= 100 ? 'Daily XP Cap Reached!' : `${xpCap - xpUsed} XP remaining today`}</div>
        </div>
      </div>
      <div class="bar-wrap lg mt-2"><div class="bar-fill gold" style="width:${xpPct}%"></div></div>
    </div>

    <!-- Daily Quests + Call to Arms Comfort-Zone Bonus -->
    <div class="panel mt-2">
      <div class="panel-header">
        <div class="panel-title">${icon('scroll', 17)} Today's Daily Quests</div>
        <span class="badge badge-gold">Auto-progresses when you log matching sets</span>
      </div>
      <div class="grid-2">
        ${state.quests.daily.map((q) => {
          const pct = Math.min(100, Math.round((q.progress / q.targetCount) * 100));
          const lootStr = Object.entries(q.lootReward || {}).map(([id, qty]) => `${qty}× ${ITEMS[id]?.name || id}`).join(', ');
          return `
            <div class="subcard stack-sm" style="${q.isBonusChallenge ? 'border-color:rgba(194,94,255,0.55);background:linear-gradient(155deg,rgba(45,22,58,0.45),rgba(12,16,24,0.85))' : ''}">
              <div class="row-between">
                <div class="row-wrap">
                  ${q.isBonusChallenge ? `<span class="badge badge-violet">★ Comfort-Zone Bonus</span>` : `<span class="badge badge-gold">Daily Quest</span>`}
                  <span class="badge">${q.category}</span>
                </div>
                ${q.claimed ? `<span class="badge badge-emerald">✓ Claimed</span>` : ''}
              </div>
              <div class="font-display fw-700" style="font-size:15px;color:${q.isBonusChallenge ? '#e2b5ff' : 'var(--gold-bright)'}">${q.title}</div>
              <div class="text-sm text-muted">${q.desc}</div>
              <div>
                <div class="bar-label-row">
                  <span>Progress</span>
                  <span>${q.progress} / ${q.targetCount} ${q.unitLabel}</span>
                </div>
                <div class="bar-wrap"><div class="bar-fill ${q.isBonusChallenge ? 'violet' : 'gold'}" style="width:${pct}%"></div></div>
              </div>
              <div class="row-between mt-1">
                <div class="text-xs text-gold">+${q.xpReward} XP · +${q.goldReward}g · ${lootStr}</div>
                <div class="row">
                  ${q.completed && !q.claimed
                    ? `<button class="btn btn-sm btn-primary" data-claim-quest="${q.id}">Claim Reward</button>`
                    : !q.claimed
                    ? `<button class="btn btn-xs" data-log-quest-ex="${q.exerciseId}">Log This →</button>`
                    : ''
                  }
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Repeatable Quests -->
    <div class="panel mt-2">
      <div class="panel-header">
        <div class="panel-title">${icon('flame', 17)} Repeatable Quests (Scaled to Your Abilities)</div>
        <span class="text-xs text-muted">Knock out quick sets anytime during the day!</span>
      </div>
      <div class="grid-2">
        ${repeatables.map((rq) => {
          const count = state.quests.repeatableCompletionsToday[rq.id] || 0;
          return `
            <div class="subcard row-between">
              <div style="flex:1;min-width:0">
                <div class="fw-700 text-gold">${rq.title}</div>
                <div class="text-xs text-muted mt-1">${rq.desc}</div>
                <div class="text-xs text-dim mt-1">Reward: +${rq.xpReward} XP · +${rq.goldReward}g · Done today: <strong class="text-main">${count}×</strong></div>
              </div>
              <button class="btn btn-sm btn-emerald" data-complete-repeatable="${rq.id}">
                ${rq.quickAction.type === 'log_weighted' ? 'Go Log →' : 'Complete ✓'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- 24-Hour Profession Empowerment Board -->
    <div class="panel mt-2">
      <div class="panel-header">
        <div class="panel-title">${icon('bolt', 17)} Profession Empowerment Workouts (24-Hour Boost)</div>
        <span class="badge badge-gold">+35% Speed · +25% XP · +15% Double Loot / Mat Save</span>
      </div>
      <p class="text-sm text-muted" style="margin:0 0 12px">Pick which profession your next workout will empower! Logging any set empowers your selected profession for 24 hours.</p>
      <div class="grid-3">
        ${ALL_PROFESSIONS.map((p) => {
          const empUntil = state.professions[p.id]?.empoweredUntil || 0;
          const isActive = empUntil > now;
          const hrsLeft = isActive ? Math.ceil((empUntil - now) / 3600000) : 0;
          const isSelected = state.preferences.selectedEmpowerProf === p.id;
          return `
            <div class="subcard stack-sm" style="${isSelected ? 'border-color:var(--gold-bright)' : ''}">
              <div class="row-between">
                <div class="row">
                  <span style="color:${p.color}">${icon(p.icon, 16)}</span>
                  <span class="fw-700">${p.name}</span>
                </div>
                ${isActive ? `<span class="badge badge-emerald">⚡ ${hrsLeft}h left</span>` : `<span class="badge">Inactive</span>`}
              </div>
              <div class="text-xs text-muted">Suggested Focus: ${p.workoutTheme}</div>
              <button class="btn btn-xs ${isSelected ? 'btn-primary' : ''}" data-select-empower="${p.id}">
                ${isSelected ? '✓ Selected for Next Workout' : 'Select to Empower'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}
