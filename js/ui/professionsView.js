// All 12 Classic WoW Professions View (1–300 Cap, Trainer Tiers 75/150/225/300)
// Shows authentic Orange -> Yellow -> Green -> Grey XP Taper & Dedicated 1/5,000 Profession Pet!

import { PROFESSIONS, xpForSkillLevel, skillLevelFromXp, getTierForCap, getSkillDifficulty } from '../data/professions.js';
import { ITEMS } from '../data/items.js';
import { getProfessionModifiers, hasIngredients } from '../engine/gameState.js';
import { renderArtFrame } from './dashboard.js';
import { icon } from './icons.js';

export function formatItemStats(stats) {
  const parts = [];
  if (stats.raidPower) parts.push(`+${stats.raidPower} Raid PWR`);
  if (stats.critChance) parts.push(`+${Math.round(stats.critChance * 100)}% Crit`);
  if (stats.idleSpeed) parts.push(`+${Math.round(stats.idleSpeed * 100)}% Idle Speed`);
  if (stats.xpBonus) parts.push(`+${Math.round(stats.xpBonus * 100)}% XP`);
  if (stats.resourceSave) parts.push(`+${Math.round(stats.resourceSave * 100)}% Mat Save`);
  return parts.join(' · ');
}

export function renderProfessionView(state, profId) {
  const now = Date.now();
  const prof = PROFESSIONS[profId] || PROFESSIONS.mining;
  const pState = state.professions[prof.id] || { xp: 0, cap: 75, empoweredUntil: 0 };
  const cap = pState.cap || 75;
  const tier = getTierForCap(cap);
  const lvl = skillLevelFromXp(pState.xp, cap);
  const curLvlXp = xpForSkillLevel(lvl);
  const nextLvlXp = lvl >= cap ? xpForSkillLevel(cap) : xpForSkillLevel(lvl + 1);
  const xpPct = lvl >= cap ? 100 : Math.min(100, Math.round(((pState.xp - curLvlXp) / Math.max(1, nextLvlXp - curLvlXp)) * 100));

  const mods = getProfessionModifiers(state, prof.id, now);
  const nextTier = mods.nextTier;
  const canAffordTier = nextTier && state.character.level >= nextTier.reqCharLevel && state.character.gold >= nextTier.costGold;

  const isActiveProf = (state.idle.mode || 'profession') === 'profession' && state.idle.activeProfession === prof.id && state.idle.activeActionId;
  const activeAction = isActiveProf ? prof.actions.find((a) => a.id === state.idle.activeActionId) : null;
  const activeEffTime = activeAction ? Math.max(800, activeAction.timeMs / mods.speedMult) : 1000;
  const activeProgPct = activeAction ? Math.min(100, Math.round(((state.idle.actionProgressMs || 0) / activeEffTime) * 100)) : 0;

  const disenchantableGear = prof.isAuthenticEnchanting
    ? Object.entries(state.inventory)
        .filter(([id, qty]) => qty > 0 && ITEMS[id]?.type === 'gear')
        .map(([id, qty]) => ({ item: ITEMS[id], qty }))
    : [];

  const sections = [];
  const secMap = new Map();
  for (const act of prof.actions) {
    const secName = act.section || (prof.kind === 'gathering' ? 'Gathering Nodes' : 'Classic Recipes');
    if (!secMap.has(secName)) {
      const arr = [];
      secMap.set(secName, arr);
      sections.push({ name: secName, actions: arr });
    }
    secMap.get(secName).push(act);
  }

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title" style="color:${prof.color}">
          ${icon(prof.icon, 24)} ${prof.name}
          <span class="badge badge-gold" style="font-size:13px">${tier.name} · ${lvl} / ${cap}</span>
        </h1>
        <div class="page-subtitle">
          ${prof.isAuthenticEnchanting
            ? 'Authentic Classic Enchanting: level up by Disenchanting gear & Enchanting equipped gear!'
            : `Classic XP Taper: Orange (100%) → Yellow (60%) → Green (25%) → Grey (0% XP).${prof.id === 'mining' ? ' Includes Mining Veins & Smelting!' : ''}`
          }
        </div>
      </div>
      <div class="row-wrap">
        ${mods.isEmpowered
          ? `<span class="status-pill ready">${icon('bolt', 14)} Empowered (${Math.ceil(mods.empowerHoursLeft)}h left)</span>`
          : `<button class="btn btn-sm btn-primary" data-empower-and-log="${prof.id}">${icon('bolt', 14)} Empower via Workout (24h)</button>`
        }
        ${isActiveProf ? `<button class="btn btn-sm btn-crimson" id="btn-stop-idle">Stop Action</button>` : ''}
      </div>
    </div>

    ${nextTier ? `
      <div class="panel ${mods.atCap ? 'gold-frame' : ''}" style="margin-bottom:14px;padding:13px 16px">
        <div class="row-between" style="flex-wrap:wrap;gap:10px">
          <div>
            <div class="fw-700 text-gold">
              ${mods.atCap ? '⚠ Skill Cap Reached! Visit ' : ''}${prof.name} Trainer — Upgrade to ${nextTier.name} (Cap ${nextTier.cap})
            </div>
            <div class="text-xs text-muted mt-1">
              Requires Hero Level <strong class="${state.character.level >= nextTier.reqCharLevel ? 'text-emerald' : 'text-crimson'}">${nextTier.reqCharLevel}</strong> (you are Lv.${state.character.level})
              · Training Fee: <strong class="${state.character.gold >= nextTier.costGold ? 'text-gold' : 'text-crimson'}">${nextTier.costGold.toLocaleString()}g</strong>
            </div>
          </div>
          <button class="btn btn-sm ${canAffordTier ? 'btn-primary' : ''}" data-upgrade-prof-tier="${prof.id}" ${!canAffordTier ? 'disabled' : ''}>
            Train ${nextTier.name} (${nextTier.cap}) — ${nextTier.costGold.toLocaleString()}g
          </button>
        </div>
      </div>
    ` : ''}

    <div class="panel gold-frame">
      <div class="bar-label-row">
        <span class="fw-700">${prof.name} Skill (${lvl} / ${cap} · Max 300)</span>
        <span>${mods.atCap ? `Capped at ${cap} — Train ${nextTier?.name}!` : `${pState.xp.toLocaleString()} / ${nextLvlXp.toLocaleString()} XP (${xpPct}%)`}</span>
      </div>
      <div class="bar-wrap lg"><div class="bar-fill gold" style="width:${xpPct}%"></div></div>

      <div class="grid-4 mt-2">
        <div class="stat-tile"><div class="stat-tile-label">Effective Speed</div><div class="stat-tile-value" style="font-size:17px">${Math.round(mods.speedMult * 100)}%</div><div class="stat-tile-sub">Gear + Talents + Pet + Rest</div></div>
        <div class="stat-tile"><div class="stat-tile-label">XP Multiplier</div><div class="stat-tile-value" style="font-size:17px">${Math.round(mods.xpMult * 100)}%</div><div class="stat-tile-sub">${mods.isEmpowered ? '+25% Empower Active!' : 'Empower for +25% XP'}</div></div>
        <div class="stat-tile"><div class="stat-tile-label">Double Loot / Save</div><div class="stat-tile-value" style="font-size:17px">${Math.round(mods.doubleLootChance * 100)}% / ${Math.round(mods.resourceSaveChance * 100)}%</div><div class="stat-tile-sub">Bonus yield / mat save</div></div>
        <div class="stat-tile">
          <div class="stat-tile-label">1/5,000 Skilling Pet</div>
          ${mods.skillPet ? `
            <div class="row mt-1" style="gap:7px">
              ${renderArtFrame(mods.skillPet.icon, 'spark', 'sm')}
              <div>
                <div class="text-xs fw-700 ${mods.ownsSkillPet ? 'rarity-epic' : 'text-dim'}">${mods.skillPet.name}</div>
                <div class="text-xs ${mods.ownsSkillPet ? 'text-emerald' : 'text-dim'}">${mods.ownsSkillPet ? '✓ +8% Spd & XP Active!' : '1/5,000 drop chance'}</div>
              </div>
            </div>
          ` : ''}
        </div>
      </div>

      ${activeAction ? `
        <div class="subcard active-node mt-2">
          <div class="row-between">
            <div class="fw-700 text-emerald">⚡ Active: ${activeAction.name}</div>
            <div class="text-xs text-muted">${(activeEffTime / 1000).toFixed(2)}s / action</div>
          </div>
          <div class="bar-wrap mt-1"><div id="live-idle-bar" class="bar-fill emerald" style="width:${activeProgPct}%"></div></div>
        </div>
      ` : ''}
    </div>

    ${prof.isAuthenticEnchanting ? `
      <div class="panel mt-2">
        <div class="panel-header">
          <div class="panel-title">${icon('spark', 18)} Disenchant Gear from Bank (Gain Dust, Essences, Shards & Enchanting XP!)</div>
          <span class="badge badge-violet">${disenchantableGear.length} Unequipped Gear Stacks</span>
        </div>
        ${disenchantableGear.length === 0
          ? `<div class="text-sm text-dim">No unequipped gear in your Bank to disenchant! Craft starter items or run Idle Zones / Dungeons for gear drops.</div>`
          : `<div class="grid-3">
              ${disenchantableGear.map(({ item, qty }) => `
                <div class="subcard row-between border-rarity-${item.rarity}">
                  <div class="row" style="gap:10px;min-width:0;flex:1">
                    ${renderArtFrame(item.icon, 'shield', 'sm')}
                    <div style="min-width:0">
                      <div class="fw-700 text-sm rarity-${item.rarity}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${item.name}</div>
                      <div class="text-xs text-muted">In Bank: ×${qty} · ${item.rarity}</div>
                    </div>
                  </div>
                  <button class="btn btn-xs btn-violet" data-disenchant-item="${item.id}">Disenchant 1</button>
                </div>
              `).join('')}
            </div>`
        }
      </div>
    ` : ''}

    ${sections.map((sec) => `
      <div class="mt-2">
        ${sections.length > 1 || prof.isAuthenticEnchanting ? `<h3 class="text-gold" style="font-size:15px;margin-bottom:10px">${sec.name}</h3>` : ''}
        <div class="grid-3">
          ${sec.actions.map((act) => {
            const unlocked = lvl >= act.level;
            const isRunning = isActiveProf && state.idle.activeActionId === act.id;
            const canCraft = hasIngredients(state, act.inputs);
            const effSec = (Math.max(800, act.timeMs / mods.speedMult) / 1000).toFixed(1);
            const diff = getSkillDifficulty(lvl, act.level);
            const effXp = diff.mult > 0 ? Math.max(1, Math.round(act.xp * diff.mult * mods.xpMult)) : 0;

            const encItem = act.isDirectEnchant ? ITEMS[act.enchantItemId] : null;
            const equippedInTargetSlot = encItem ? ITEMS[state.equipment[encItem.targetSlot]] : null;

            const outEntry = Object.entries(act.output || {})[0];
            const outItem = encItem || (outEntry ? ITEMS[outEntry[0]] : null);
            const outOwned = outEntry ? (state.inventory[outEntry[0]] || 0) : 0;

            const inputsHtml = act.inputs
              ? `<div class="stack-sm mt-1">
                  <div class="text-xs text-dim">REQUIRES:</div>
                  <div class="row-wrap">
                    ${Object.entries(act.inputs).map(([inId, reqQty]) => {
                      const have = state.inventory[inId] || 0;
                      const ok = have >= reqQty;
                      return `<span class="badge ${ok ? 'badge-emerald' : 'badge-crimson'}">${reqQty}× ${ITEMS[inId]?.name || inId} (${have})</span>`;
                    }).join('')}
                  </div>
                </div>`
              : '';

            const statsHtml = outItem?.stats
              ? `<div class="text-xs text-gold mt-1">${formatItemStats(outItem.stats)}</div>`
              : outItem?.effects
              ? `<div class="text-xs text-muted mt-1">${outItem.desc}</div>`
              : act.bonusDrop
              ? `<div class="text-xs rarity-rare mt-1">★ Bonus Drop: ${ITEMS[act.bonusDrop.itemId]?.name} (${Math.round(act.bonusDrop.chance * 100)}%)</div>`
              : '';

            return `
              <div class="subcard stack-sm ${isRunning ? 'active-node' : ''} ${!unlocked ? 'locked' : ''} ${outItem ? `border-rarity-${outItem.rarity}` : ''}">
                <div class="row" style="gap:10px;align-items:flex-start">
                  ${outItem?.icon ? renderArtFrame(outItem.icon, prof.icon, 'sm') : ''}
                  <div style="flex:1;min-width:0">
                    <div class="row-between">
                      <div class="fw-700 text-sm ${outItem ? `rarity-${outItem.rarity}` : ''}">${act.name}</div>
                      <span class="badge ${unlocked ? 'badge-gold' : ''}">Skill ${act.level}</span>
                    </div>
                    <div class="row-between text-xs mt-1">
                      <span style="color:${unlocked ? diff.color : 'var(--text-dim)'};font-weight:700">${unlocked ? `${diff.label}` : 'Locked'}</span>
                      ${act.isDirectEnchant
                        ? `<span class="text-muted">Slot: <strong class="text-main">${encItem?.targetSlot}</strong></span>`
                        : `<span class="text-muted">Bank: <strong class="text-main">${outOwned.toLocaleString()}</strong></span>`
                      }
                    </div>
                    <div class="text-xs text-muted">
                      ${act.isDirectEnchant ? `Instant · +${effXp} XP` : `⏱ ${effSec}s · ${effXp > 0 ? `+${effXp} XP` : '0 XP (Trivial)'}`}
                    </div>
                  </div>
                </div>

                ${statsHtml}
                ${act.isDirectEnchant ? `<div class="text-xs ${equippedInTargetSlot ? 'text-emerald' : 'text-crimson'}">${equippedInTargetSlot ? `Equipped: ${equippedInTargetSlot.name}` : `Equip an item in ${encItem?.targetSlot} first!`}</div>` : ''}
                ${inputsHtml}

                <div class="mt-1">
                  ${!unlocked
                    ? `<button class="btn btn-sm" style="width:100%" disabled>Requires ${prof.name} ${act.level}</button>`
                    : act.isDirectEnchant
                    ? `<button class="btn btn-sm btn-violet" style="width:100%" data-direct-enchant="${act.id}" ${!canCraft || !equippedInTargetSlot ? 'disabled' : ''}>
                        ${!equippedInTargetSlot ? `Equip ${encItem?.targetSlot} First` : canCraft ? `Enchant Equipped ${encItem?.targetSlot} (+${effXp} XP)` : 'Missing Enchanting Mats'}
                      </button>`
                    : isRunning
                    ? `<button class="btn btn-sm btn-crimson" style="width:100%" data-stop-idle="true">Stop Action</button>`
                    : `<button class="btn btn-sm btn-primary" style="width:100%" data-start-idle-prof="${prof.id}" data-start-idle-action="${act.id}" ${!canCraft ? 'disabled' : ''}>
                        ${canCraft ? (act.inputs ? 'Start Crafting / Smelting' : 'Start Gathering') : 'Missing Materials'}
                      </button>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('')}
  `;
}
