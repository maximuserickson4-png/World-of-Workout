// Classic Dungeons (17) + Season of Discovery & Classic Raids (11) in Strict Release-Phase Order!
// First Raid unlocks at Hero Level 25 (Blackfathom Deeps)!

import { DUNGEONS, CLASSIC_RAIDS, getDungeon, getActiveRaidBoss, isRaidUnlocked } from '../data/dungeons.js';
import { ITEMS } from '../data/items.js';
import { getHeroStats, isFightingRaid } from '../engine/gameState.js';
import { WAVE_PHASES } from '../engine/wave.js';
import { renderArtFrame } from './dashboard.js';
import { icon } from './icons.js';

export function renderRaidsView(state, uiState) {
  const now = Date.now();
  const hero = getHeroStats(state, now);
  const canRaidLevel = state.character.level >= 25;
  const isWeek4 = canRaidLevel && state.wave.week === 4;
  const fightRaid = isFightingRaid(state);
  const raidKeys = state.inventory.raid_key || 0;
  const subTab = uiState?.raidsTab || (fightRaid ? 'raids' : 'dungeons');

  const activeDungeon = getDungeon(state.combat.activeDungeonId);
  const activeEnc = activeDungeon.encounters[state.combat.encounterIndex] || activeDungeon.encounters[0];
  const dungPct = Math.round((state.combat.encounterHp / Math.max(1, state.combat.encounterMaxHp)) * 100);

  const { raid: activeRaid, boss: activeBoss, bossIndex } = getActiveRaidBoss(state.combat.activeRaidId, state.combat.raidBossIndex);
  const raidPct = Math.round((state.combat.raidHp / Math.max(1, state.combat.raidMaxHp)) * 100);

  const potions = Object.entries(state.inventory).filter(([id, q]) => q > 0 && ITEMS[id]?.consumeSlot === 'potion').map(([id, qty]) => ({ item: ITEMS[id], qty }));
  const foods = Object.entries(state.inventory).filter(([id, q]) => q > 0 && ITEMS[id]?.consumeSlot === 'food').map(([id, qty]) => ({ item: ITEMS[id], qty }));

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${icon('skull', 24)} Classic Dungeons & SoD Raids</h1>
        <div class="page-subtitle">Clear Classic Dungeons (Lv. 1–60) to gear up & earn Raid Keys. Raids unlock at <strong>Hero Level 25</strong> in release-phase order!</div>
      </div>
      <div class="row-wrap">
        <span class="status-pill gold">🗝 Raid Keys: ${raidKeys}</span>
        <span class="status-pill ${isWeek4 ? 'wave-boss' : 'gold'}">${WAVE_PHASES[state.wave.week].shortLabel}</span>
        <div class="tabs" style="margin:0">
          <button class="tab-btn ${subTab === 'dungeons' ? 'active' : ''}" data-raids-tab="dungeons">Dungeons (${DUNGEONS.length})</button>
          <button class="tab-btn ${subTab === 'raids' ? 'active' : ''}" data-raids-tab="raids">SoD & Classic Raids (${CLASSIC_RAIDS.length})</button>
          <button class="tab-btn ${subTab === 'log' ? 'active' : ''}" data-raids-tab="log">Battle Log</button>
        </div>
      </div>
    </div>

    ${!canRaidLevel ? `
      <div class="panel gold-frame" style="margin-bottom:14px;padding:12px 16px">
        <div class="fw-700 text-gold">⚔ Phase 1 Raid Gate: Hero Level ${state.character.level} / 25</div>
        <div class="text-xs text-muted mt-1">Build foundational strength on your 3-Week Wave Cycle (10 → 5 → 3) and clear Classic Dungeons! At <strong>Level 25</strong>, <strong>Blackfathom Deeps (SoD Raid)</strong> and <strong>Week 4 1RM World Buffs</strong> unlock!</div>
      </div>
    ` : ''}

    <!-- Active Combat Target + Pre-Workout Buffs -->
    <div class="panel ${fightRaid ? 'boss-frame' : 'gold-frame'}">
      <div class="row-between" style="flex-wrap:wrap;gap:12px">
        <div class="row" style="gap:14px">
          ${renderArtFrame(fightRaid ? activeBoss.art : (activeEnc.art || activeDungeon.art), fightRaid ? 'skull' : activeDungeon.fallbackIcon, 'lg')}
          <div>
            <div class="badge ${fightRaid ? 'badge-violet' : 'badge-emerald'}">
              ${fightRaid ? (isWeek4 ? '🐉 WEEK 4 WORLD BUFFS — FREE 3× RAID STRIKES' : `ACTIVE RAID BOSS (1 Key / Set · ${raidKeys} left)`) : 'ACTIVE CLASSIC DUNGEON'}
            </div>
            <div class="font-display fw-700 mt-1" style="font-size:18px;color:${fightRaid ? '#e9b8ff' : 'var(--gold-bright)'}">
              ${fightRaid ? `${activeBoss.name} (${activeRaid.name})` : `${activeDungeon.name} — ${activeEnc.name}`}
            </div>
            <div class="text-xs text-muted">
              HP: <strong>${(fightRaid ? state.combat.raidHp : state.combat.encounterHp).toLocaleString()} / ${(fightRaid ? state.combat.raidMaxHp : state.combat.encounterMaxHp).toLocaleString()}</strong>
              · Raid Power: <strong class="text-gold">${hero.raidPower}</strong> · Crit: <strong class="text-gold">${Math.round(hero.critChance * 100)}%</strong>
            </div>
          </div>
        </div>

        <div class="row-wrap">
          ${canRaidLevel && !isWeek4 ? `
            <button class="btn btn-sm ${state.combat.targetMode === 'dungeon' ? 'btn-primary' : ''}" data-combat-mode="dungeon">Fight Dungeon</button>
            <button class="btn btn-sm ${state.combat.targetMode === 'raid' ? 'btn-violet' : ''}" data-combat-mode="raid" ${raidKeys <= 0 ? 'disabled title="Clear Dungeons to earn Raid Keys"' : ''}>
              Fight Raid Boss (🗝 ${raidKeys})
            </button>
          ` : ''}
          <button class="btn btn-sm btn-emerald" data-nav="dashboard">Log Workout →</button>
        </div>
      </div>

      <div class="bar-wrap lg mt-2">
        <div class="bar-fill ${fightRaid ? 'violet' : 'crimson'}" style="width:${fightRaid ? raidPct : dungPct}%"></div>
      </div>

      <div class="row-between mt-2" style="flex-wrap:wrap;gap:8px">
        <div class="row-wrap">
          ${state.activeBuffs.potion && state.activeBuffs.potion.expiresAt > now
            ? `<span class="badge badge-violet">⚗ ${ITEMS[state.activeBuffs.potion.itemId]?.name} (${Math.ceil((state.activeBuffs.potion.expiresAt - now) / 60000)}m)</span>`
            : `<span class="badge">No Flask Active</span>`}
          ${state.activeBuffs.food && state.activeBuffs.food.expiresAt > now
            ? `<span class="badge badge-emerald">🍖 ${ITEMS[state.activeBuffs.food.itemId]?.name} (${Math.ceil((state.activeBuffs.food.expiresAt - now) / 60000)}m)</span>`
            : `<span class="badge">No Food Buff</span>`}
        </div>
        <div class="row-wrap">
          ${potions.slice(0, 3).map(({ item, qty }) => `<button class="btn btn-xs btn-violet" data-use-item="${item.id}">Drink ${item.name} (${qty})</button>`).join('')}
          ${foods.slice(0, 3).map(({ item, qty }) => `<button class="btn btn-xs btn-emerald" data-use-item="${item.id}">Eat ${item.name} (${qty})</button>`).join('')}
        </div>
      </div>
    </div>

    ${subTab === 'dungeons' ? `
      <div class="grid-2 mt-2">
        ${DUNGEONS.map((d) => {
          const isSel = d.id === state.combat.activeDungeonId && !fightRaid;
          const locked = state.character.level < d.minLevel;
          const notableDrops = (d.rewards.dropTable || []).map((dr) => ITEMS[dr.itemId]?.name).filter(Boolean).slice(0, 3).join(', ');
          return `
            <div class="subcard ${isSel ? 'active-node' : ''} ${locked ? 'locked' : ''}">
              <div class="row" style="align-items:flex-start;gap:12px">
                ${renderArtFrame(d.art, d.fallbackIcon)}
                <div style="flex:1;min-width:0">
                  <div class="row-between">
                    <div class="font-display fw-700 text-gold">${d.name}</div>
                    <span class="badge">Lv.${d.levelRange}</span>
                  </div>
                  <div class="text-xs text-muted">${d.zone} · Unlocks at Hero Lv.${d.minLevel}</div>
                  <div class="text-xs text-dim mt-1">${d.desc}</div>
                  <div class="text-xs text-gold mt-1">Bosses: ${d.encounters.map((e) => e.name).join(' → ')}</div>
                  <div class="text-xs rarity-rare mt-1">Loot: ${notableDrops} · +${d.rewards.guaranteed.raid_key || 1} Raid Key</div>
                  <div class="mt-2">
                    ${isSel
                      ? `<span class="badge badge-emerald">✓ Active Dungeon</span>`
                      : `<button class="btn btn-xs btn-primary" data-select-dungeon="${d.id}" ${locked ? 'disabled' : ''}>${locked ? `Requires Lv.${d.minLevel}` : 'Enter Dungeon'}</button>`
                    }
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : subTab === 'raids' ? `
      <div class="stack mt-2">
        ${CLASSIC_RAIDS.map((r) => {
          const unlockInfo = isRaidUnlocked(state, r);
          const prog = state.combat.raidProgress?.[r.id] || { bossIndex: 0, kills: {} };
          const totalKilled = Object.keys(prog.kills || {}).length;
          return `
            <div class="panel ${!unlockInfo.unlocked ? 'locked' : ''}">
              <div class="row" style="gap:14px;align-items:flex-start;margin-bottom:12px">
                ${renderArtFrame(r.art, 'skull', 'lg')}
                <div style="flex:1">
                  <div class="row-between" style="flex-wrap:wrap;gap:8px">
                    <div>
                      <div class="row-wrap">
                        <span class="badge badge-gold">${r.phaseLabel}</span>
                        <span class="badge">Lv.${r.minLevel}</span>
                      </div>
                      <div class="font-display fw-700 rarity-epic mt-1" style="font-size:17px">${r.name}</div>
                      <div class="text-xs text-muted">Bosses Cleared: ${totalKilled} / ${r.bosses.length}</div>
                    </div>
                    ${!unlockInfo.unlocked
                      ? `<span class="badge badge-crimson">🔒 ${unlockInfo.reason}</span>`
                      : `<span class="badge badge-emerald">✓ Unlocked (${r.bosses.length} Bosses)</span>`
                    }
                  </div>
                  <div class="text-xs text-dim mt-1">${r.desc}</div>
                </div>
              </div>

              <div class="grid-3">
                ${r.bosses.map((b, idx) => {
                  const isCurrent = state.combat.activeRaidId === r.id && bossIndex === idx && unlockInfo.unlocked;
                  const kills = prog.kills?.[b.id] || 0;
                  const lootNames = (b.rewards.loot || []).map((l) => ITEMS[l.itemId]?.name).filter(Boolean).join(', ');
                  return `
                    <div class="subcard stack-sm" style="${isCurrent ? 'border-color:#c25eff;background:rgba(88,28,135,0.22)' : ''}">
                      <div class="row" style="gap:10px">
                        ${renderArtFrame(b.art, 'skull', 'sm')}
                        <div style="flex:1;min-width:0">
                          <div class="fw-700 text-sm ${isCurrent ? 'rarity-epic' : 'text-gold'}">${idx + 1}. ${b.name}</div>
                          <div class="text-xs text-muted">${b.hp.toLocaleString()} HP · Kills: ${kills}</div>
                        </div>
                      </div>
                      <div class="text-xs text-dim">${b.lore}</div>
                      <div class="text-xs rarity-legendary">Drops: ${lootNames || 'Raid Reagents'}</div>
                      <button class="btn btn-xs ${isCurrent ? 'btn-violet' : ''}" data-select-raid="${r.id}" data-raid-boss-idx="${idx}" ${!unlockInfo.unlocked ? 'disabled' : ''}>
                        ${!unlockInfo.unlocked ? 'Locked' : isCurrent ? '✓ Active Raid Target' : 'Target Boss'}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="panel mt-2">
        <div class="panel-title" style="margin-bottom:10px">${icon('flame', 17)} Full Battle Log</div>
        <div class="combat-log" style="max-height:540px">
          ${state.combat.log.length === 0
            ? `<div class="text-sm text-dim">No strikes recorded yet!</div>`
            : state.combat.log.map((l) => `
                <div class="combat-log-entry ${l.type}">
                  <div>${l.text}</div>
                  <div class="text-xs text-dim">${new Date(l.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              `).join('')}
        </div>
      </div>
    `}
  `;
}
