// Classic WoW 3-Tree Talent View (Unlocks at Hero Level 10, 1 Point per Level up to 51 Points at Level 60!)

import { CLASSES } from '../data/classes.js';
import { TALENT_TREES, getTotalTalentPointsForLevel, getSpentTalentPoints, getPointsInTree, computeTalentBonuses } from '../data/talents.js';
import { getRespecCost } from '../engine/gameState.js';
import { renderArtFrame } from './dashboard.js';
import { icon } from './icons.js';

export function renderTalentsView(state) {
  const cls = CLASSES[state.character.classId] || CLASSES.warrior;
  const trees = TALENT_TREES[cls.id] || [];
  const totalPts = getTotalTalentPointsForLevel(state.character.level);
  const spentPts = getSpentTalentPoints(state);
  const availPts = Math.max(0, totalPts - spentPts);
  const respecCost = getRespecCost(state);
  const bon = computeTalentBonuses(state);

  const summaryParts = [];
  if (bon.raidPower) summaryParts.push(`+${bon.raidPower} Raid PWR`);
  if (bon.critChance) summaryParts.push(`+${Math.round(bon.critChance * 100)}% Crit`);
  if (bon.idleSpeed) summaryParts.push(`+${Math.round(bon.idleSpeed * 100)}% Idle Speed`);
  if (bon.xpBonus) summaryParts.push(`+${Math.round(bon.xpBonus * 100)}% XP`);
  if (bon.raidDmgMult) summaryParts.push(`+${Math.round(bon.raidDmgMult * 100)}% Boss Dmg`);
  if (bon.prCritMult) summaryParts.push(`+${Math.round(bon.prCritMult * 100)}% PR Shatter`);
  if (bon.resourceSave) summaryParts.push(`+${Math.round(bon.resourceSave * 100)}% Mat Save`);
  if (bon.doubleLoot) summaryParts.push(`+${Math.round(bon.doubleLoot * 100)}% Double Loot`);
  if (bon.extraRestHours) summaryParts.push(`+${bon.extraRestHours}h Rest Grace`);
  if (bon.goldBonus) summaryParts.push(`+${Math.round(bon.goldBonus * 100)}% Gold`);
  if (bon.rareLuck) summaryParts.push(`+${Math.round(bon.rareLuck * 100)}% Rare Drop Luck`);

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title" style="color:${cls.color}">${icon('spark', 24)} ${cls.name} Talent Trees</h1>
        <div class="page-subtitle">Classic Level 10–60 Talent Specialization (1 point per level, up to 51 total points).</div>
      </div>
      <div class="row-wrap">
        <span class="status-pill ${availPts > 0 ? 'ready' : 'gold'}">
          Unspent Points: <strong>${availPts}</strong> (${spentPts}/${totalPts})
        </span>
        <button class="btn btn-sm btn-crimson" id="btn-respec-talents" ${spentPts <= 0 ? 'disabled' : ''}>
          Respec Trainer (${respecCost}g)
        </button>
      </div>
    </div>

    ${state.character.level < 10 ? `
      <div class="panel gold-frame" style="margin-bottom:16px">
        <div class="font-display fw-700 text-gold" style="font-size:16px">🔒 Talent Trees Unlock at Hero Level 10!</div>
        <div class="text-sm text-muted mt-1">You are currently Level ${state.character.level}. Keep logging workouts, clearing Dungeons, and turning in Daily Quests — at Level 10 you earn your first Talent Point (and 1 every level through Level 60)! You can preview your ${cls.name} trees below.</div>
      </div>
    ` : ''}

    <!-- Active Talent Bonus Summary -->
    <div class="panel" style="margin-bottom:16px;padding:12px 16px">
      <div class="row-between" style="flex-wrap:wrap;gap:8px">
        <span class="text-xs fw-700 text-gold" style="text-transform:uppercase">Active Talent Bonuses</span>
        <span class="text-xs text-main">${summaryParts.length ? summaryParts.join(' · ') : 'Spend talent points below to empower your build!'}</span>
      </div>
    </div>

    <!-- 3 Classic Specialization Trees Side-by-Side -->
    <div class="grid-3">
      ${trees.map((t) => {
        const treePts = getPointsInTree(state, t);
        return `
          <div class="panel stack" style="border-color:${t.color}55">
            <div class="row-between" style="padding-bottom:10px;border-bottom:1px solid var(--border-subtle)">
              <div class="row">
                ${renderArtFrame(t.iconUrl, cls.icon, 'sm')}
                <div>
                  <div class="font-display fw-700" style="color:${t.color};font-size:16px">${t.name}</div>
                  <div class="text-xs text-muted">${treePts} Points Spent</div>
                </div>
              </div>
              <span class="badge badge-gold">${treePts} / 21</span>
            </div>

            <div class="stack-sm">
              ${t.nodes.map((nd) => {
                const rank = Number(state.talents?.[nd.id]) || 0;
                const unlocked = state.character.level >= 10 && treePts >= nd.reqPoints;
                const maxed = rank >= nd.maxRank;
                const canSpend = unlocked && !maxed && availPts > 0;
                return `
                  <div class="subcard ${maxed ? 'active-node' : ''} ${!unlocked ? 'locked' : ''}" style="padding:10px 12px">
                    <div class="row" style="align-items:flex-start;gap:10px">
                      ${renderArtFrame(nd.iconUrl, 'spark', 'sm')}
                      <div style="flex:1;min-width:0">
                        <div class="row-between">
                          <div class="fw-700 text-sm ${maxed ? 'text-gold' : ''}">${nd.name}</div>
                          <span class="badge ${maxed ? 'badge-emerald' : rank > 0 ? 'badge-gold' : ''}">${rank}/${nd.maxRank}</span>
                        </div>
                        <div class="text-xs text-muted mt-1">${nd.desc}</div>
                        <div class="row-between mt-1">
                          <span class="text-xs text-dim">${nd.reqPoints > 0 ? `Req ${nd.reqPoints} pts in ${t.name}` : 'Tier 1'}</span>
                          ${canSpend
                            ? `<button class="btn btn-xs btn-primary" data-spend-talent="${nd.id}">+ Learn</button>`
                            : maxed
                            ? `<span class="text-xs text-emerald fw-700">Maxed</span>`
                            : ''
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
