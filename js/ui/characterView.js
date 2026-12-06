// Classic WoW Hero Sheet: 16 Authentic Paper-Doll Slots + Visual 100-Slot Icon-Grid Bank with Top-Right Qty Badges & Hover Tooltips!

import { CLASSES } from '../data/classes.js';
import { ITEMS, GEAR_SLOTS, RARITY_META } from '../data/items.js';
import { EQUIPMENT_OPTIONS, EXERCISE_PREFERENCE_GROUPS } from '../data/exercises.js';
import { getHeroStats, xpForCharLevel, getBankSlotCount, getItemBankTab, BANK_MAX_SLOTS } from '../engine/gameState.js';
import { formatItemStats } from './professionsView.js';
import { renderArtFrame } from './dashboard.js';
import { icon } from './icons.js';

export function renderCharacterView(state, uiState) {
  const now = Date.now();
  const hero = getHeroStats(state, now);
  const cls = hero.cls;
  const subTab = uiState.charTab || 'gear';

  const curLvlXp = xpForCharLevel(state.character.level);
  const nextLvlXp = xpForCharLevel(state.character.level + 1);
  const lvlPct = state.character.level >= 60 ? 100 : Math.min(100, Math.round(((state.character.xp - curLvlXp) / Math.max(1, nextLvlXp - curLvlXp)) * 100));

  const usedSlots = getBankSlotCount(state);
  const activeBankTab = uiState.bankTab ?? -1;
  const sortMode = state.bank?.sortMode || 'rarity';

  let bankEntries = Object.entries(state.inventory)
    .filter(([id, qty]) => qty > 0 && ITEMS[id])
    .map(([id, qty]) => ({ item: ITEMS[id], qty, tabIdx: getItemBankTab(state, id) }))
    .filter((e) => activeBankTab === -1 || e.tabIdx === activeBankTab);

  if (sortMode === 'name') {
    bankEntries.sort((a, b) => a.item.name.localeCompare(b.item.name));
  } else if (sortMode === 'qty') {
    bankEntries.sort((a, b) => b.qty - a.qty);
  } else if (sortMode === 'type') {
    bankEntries.sort((a, b) => a.item.type.localeCompare(b.item.type) || (RARITY_META[b.item.rarity]?.order || 0) - (RARITY_META[a.item.rarity]?.order || 0));
  } else {
    bankEntries.sort((a, b) => (RARITY_META[b.item.rarity]?.order || 0) - (RARITY_META[a.item.rarity]?.order || 0) || a.item.name.localeCompare(b.item.name));
  }

  // Selected bank item for the quick Action Inspector Bar
  let selectedId = uiState.selectedBankItemId;
  if (!selectedId || !state.inventory[selectedId] || !ITEMS[selectedId]) {
    selectedId = bankEntries[0]?.item.id || null;
    uiState.selectedBankItemId = selectedId;
  }
  const selItem = selectedId ? ITEMS[selectedId] : null;
  const selQty = selectedId ? (state.inventory[selectedId] || 0) : 0;
  const selTab = selectedId ? getItemBankTab(state, selectedId) : 0;

  const leftSlots = GEAR_SLOTS.filter((s) => s.side === 'left');
  const rightSlots = GEAR_SLOTS.filter((s) => s.side === 'right');
  const bottomSlots = GEAR_SLOTS.filter((s) => s.side === 'bottom');

  const renderSlotBox = (slot) => {
    const eqId = state.equipment[slot.key];
    const eqItem = eqId ? ITEMS[eqId] : null;
    const encId = slot.enchantable ? state.enchants[slot.key] : null;
    const encItem = encId ? ITEMS[encId] : null;
    return `
      <div class="equip-slot ${eqItem ? `border-rarity-${eqItem.rarity}` : ''}" style="padding:8px 10px" ${eqItem ? `data-tooltip-item="${eqItem.id}"` : ''}>
        <div class="row" style="gap:9px;min-width:0;flex:1">
          ${eqItem ? renderArtFrame(eqItem.icon, 'shield', 'sm') : ''}
          <div style="min-width:0;flex:1">
            <div class="text-xs text-dim" style="text-transform:uppercase">${slot.label}</div>
            ${eqItem
              ? `<div class="fw-700 text-sm rarity-${eqItem.rarity}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${eqItem.name}</div>
                 <div class="text-xs text-gold">${formatItemStats(eqItem.stats)}</div>`
              : `<div class="text-xs text-dim">Empty</div>`
            }
            ${encItem ? `<div class="text-xs rarity-epic">✦ ${encItem.name.replace(/^Enchant [^:]+:\s*/, '')}</div>` : ''}
          </div>
        </div>
        ${eqItem ? `<button class="btn btn-xs" data-unequip-slot="${slot.key}" title="Unequip to Bank">✕</button>` : ''}
      </div>
    `;
  };

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title" style="color:${cls.color}">
          ${icon(cls.icon, 24)} ${state.character.name}${state.character.title ? `, ${state.character.title}` : ''}
        </h1>
        <div class="page-subtitle">Level ${state.character.level} / 60 ${cls.name} · ${state.character.gold.toLocaleString()}g${hero.pet ? ` · 🐾 ${hero.pet.name}` : ''}</div>
      </div>
      <div class="tabs" style="margin:0">
        <button class="tab-btn ${subTab === 'gear' ? 'active' : ''}" data-char-tab="gear">Gear & Bank (${usedSlots}/${BANK_MAX_SLOTS})</button>
        <button class="tab-btn ${subTab === 'prefs' ? 'active' : ''}" data-char-tab="prefs">Equipment & Prefs</button>
        <button class="tab-btn ${subTab === 'save' ? 'active' : ''}" data-char-tab="save">Save & Backup</button>
      </div>
    </div>

    ${subTab === 'gear' ? `
      <div class="grid-main-side">
        <!-- LEFT: HERO STATS + 16 CLASSIC EQUIPMENT SLOTS -->
        <div class="stack">
          <div class="panel gold-frame">
            <div class="bar-label-row">
              <span class="fw-700">Hero Level ${state.character.level} / 60</span>
              <span>${state.character.level >= 60 ? 'MAX LEVEL 60!' : `${state.character.xp.toLocaleString()} / ${nextLvlXp.toLocaleString()} XP`}</span>
            </div>
            <div class="bar-wrap lg"><div class="bar-fill gold" style="width:${lvlPct}%"></div></div>

            <div class="grid-4 mt-2">
              <div class="stat-tile"><div class="stat-tile-label">Raid Power</div><div class="stat-tile-value" style="font-size:18px">${hero.raidPower}</div></div>
              <div class="stat-tile"><div class="stat-tile-label">Crit Chance</div><div class="stat-tile-value" style="font-size:18px">${Math.round(hero.critChance * 100)}%</div></div>
              <div class="stat-tile"><div class="stat-tile-label">Idle Speed</div><div class="stat-tile-value" style="font-size:18px">+${Math.round(hero.idleSpeedBonus * 100)}%</div></div>
              <div class="stat-tile"><div class="stat-tile-label">Mat Save</div><div class="stat-tile-value" style="font-size:18px">${Math.round(hero.resourceSave * 100)}%</div></div>
            </div>

            <div class="subcard mt-2">
              <div class="fw-700" style="color:${cls.color}">${cls.name} — ${cls.passiveName}</div>
              <div class="text-xs text-muted mt-1">${cls.workoutBonusLabel} · ${cls.idleBonusLabel}</div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <div class="panel-title">${icon('shield', 18)} Classic WoW Equipment (${Object.values(state.equipment).filter(Boolean).length}/${GEAR_SLOTS.length})</div>
              <span class="text-xs text-dim">Hover for details</span>
            </div>
            <div class="paperdoll-grid">
              <div class="stack-sm">${leftSlots.map(renderSlotBox).join('')}</div>
              <div class="stack-sm">${rightSlots.map(renderSlotBox).join('')}</div>
            </div>
            <div class="paperdoll-bottom">
              ${bottomSlots.map(renderSlotBox).join('')}
            </div>
          </div>
        </div>

        <!-- RIGHT: VISUAL ICON-GRID CLASSIC BANK (100 SLOTS, STACK 9,999, TOP-RIGHT QTY, HOVER TOOLTIP!) -->
        <div class="panel stack">
          <div class="panel-header" style="margin-bottom:0;flex-wrap:wrap">
            <div class="panel-title">${icon('bag', 18)} Classic Bank Vault</div>
            <div class="row-wrap">
              <span class="badge ${usedSlots >= 90 ? 'badge-crimson' : 'badge-gold'}">${usedSlots} / ${BANK_MAX_SLOTS} Slots</span>
              <span class="badge badge-gold">${state.character.gold.toLocaleString()}g</span>
            </div>
          </div>

          <!-- Bank Tabs -->
          <div class="bank-tab-bar" style="margin-bottom:0">
            <button class="tab-btn ${activeBankTab === -1 ? 'active' : ''}" data-bank-tab="-1">All (${usedSlots})</button>
            ${state.bank.tabs.map((tName, idx) => {
              const cnt = Object.entries(state.inventory).filter(([id, q]) => q > 0 && ITEMS[id] && getItemBankTab(state, id) === idx).length;
              return `<button class="tab-btn ${activeBankTab === idx ? 'active' : ''}" data-bank-tab="${idx}">${tName} (${cnt})</button>`;
            }).join('')}
          </div>

          <!-- Sort & Rename -->
          <div class="row-between" style="flex-wrap:wrap;gap:6px">
            <div class="row-wrap">
              <button class="btn btn-xs btn-primary" data-bank-sort="smart_tabs">✨ Auto-Organize Tabs</button>
              <button class="btn btn-xs ${sortMode === 'rarity' ? 'btn-emerald' : ''}" data-bank-sort="rarity">Rarity</button>
              <button class="btn btn-xs ${sortMode === 'name' ? 'btn-emerald' : ''}" data-bank-sort="name">Name</button>
              <button class="btn btn-xs ${sortMode === 'type' ? 'btn-emerald' : ''}" data-bank-sort="type">Type</button>
              <button class="btn btn-xs ${sortMode === 'qty' ? 'btn-emerald' : ''}" data-bank-sort="qty">Qty</button>
            </div>
            ${activeBankTab >= 0 ? `<button class="btn btn-xs" data-rename-tab="${activeBankTab}">✎ Rename Tab</button>` : ''}
          </div>

          <!-- Selected Item Quick Action Inspector -->
          ${selItem ? `
            <div class="subcard border-rarity-${selItem.rarity}" style="padding:12px">
              <div class="row" style="gap:12px;align-items:flex-start">
                ${renderArtFrame(selItem.icon, 'bag')}
                <div style="flex:1;min-width:0">
                  <div class="row-between">
                    <span class="fw-700 rarity-${selItem.rarity}" style="font-size:14px">${selItem.name}</span>
                    <span class="badge badge-gold">×${selQty.toLocaleString()}</span>
                  </div>
                  <div class="text-xs text-muted mt-1">${selItem.desc}</div>
                  ${selItem.stats ? `<div class="text-xs text-gold mt-1">${formatItemStats(selItem.stats)}</div>` : ''}
                  <div class="row-wrap mt-2">
                    ${selItem.type === 'gear' ? `<button class="btn btn-xs btn-primary" data-equip-item="${selItem.id}">Equip</button>` : ''}
                    ${selItem.type === 'gear' ? `<button class="btn btn-xs btn-violet" data-disenchant-item="${selItem.id}">Disenchant (+XP)</button>` : ''}
                    ${selItem.type === 'consumable' ? `<button class="btn btn-xs btn-emerald" data-use-item="${selItem.id}">Use</button>` : ''}
                    ${selItem.type === 'enchant' ? `<button class="btn btn-xs btn-violet" data-enchant-item="${selItem.id}">Apply Enchant</button>` : ''}
                    ${selItem.sell > 0 ? `<button class="btn btn-xs" data-sell-item="${selItem.id}">Sell 1 (${selItem.sell}g)</button>` : ''}
                    ${selItem.sell > 0 && selQty > 1 ? `<button class="btn btn-xs" data-sell-all-item="${selItem.id}">Sell All (${(selItem.sell * selQty).toLocaleString()}g)</button>` : ''}
                    <select class="select" style="width:auto;padding:3px 7px;font-size:11px" data-move-bank-item="${selItem.id}">
                      ${state.bank.tabs.map((tn, idx) => `<option value="${idx}" ${selTab === idx ? 'selected' : ''}>Move → ${tn}</option>`).join('')}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ` : ''}

          <!-- VISUAL ICON-TILE BANK GRID (Hover for Tooltip, Click to Select!) -->
          ${bankEntries.length === 0
            ? `<div class="text-sm text-dim">This bank tab is empty. Click "Auto-Organize Tabs" or gather/loot items!</div>`
            : `<div>
                <div class="text-xs text-dim" style="margin-bottom:8px">Hover any icon to inspect · Click to select & take action</div>
                <div class="bank-icon-grid">
                  ${bankEntries.map(({ item, qty }) => `
                    <button
                      type="button"
                      class="bank-slot-tile border-rarity-${item.rarity} ${item.id === selectedId ? 'selected' : ''}"
                      data-select-bank-item="${item.id}"
                      data-tooltip-item="${item.id}"
                      aria-label="${item.name} x${qty}"
                    >
                      <img src="${item.icon || ''}" alt="${item.name}" loading="lazy" onerror="this.parentElement.classList.add('img-error')" />
                      <div class="art-fallback">${icon('bag', 22)}</div>
                      <span class="bank-qty-badge">×${qty >= 1000 ? `${(qty / 1000).toFixed(1)}k` : qty}</span>
                    </button>
                  `).join('')}
                </div>
              </div>`
          }
        </div>
      </div>
    ` : subTab === 'prefs' ? `
      <div class="panel gold-frame stack">
        <div>
          <h3 class="text-gold">Hero Identity & Classic Class</h3>
          <div class="grid-2 mt-2">
            <div>
              <label class="field-label" for="pref-hero-name">Hero Name</label>
              <input id="pref-hero-name" class="input" type="text" value="${state.character.name.replace(/"/g, '&quot;')}" />
            </div>
            <div>
              <label class="field-label" for="pref-hero-class">Classic WoW Class (Switch anytime — keeps all levels & gear!)</label>
              <select id="pref-hero-class" class="select">
                ${Object.values(CLASSES).map((c) => `<option value="${c.id}" ${state.character.classId === c.id ? 'selected' : ''}>${c.name} — ${c.workoutBonusLabel}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="mt-2">
          <h3 class="text-gold">Available Equipment</h3>
          <div class="chip-group mt-2">
            ${EQUIPMENT_OPTIONS.map((eq) => {
              const on = state.preferences.equipment.includes(eq.id) || eq.locked;
              return `<button type="button" class="chip ${on ? 'selected' : ''}" data-pref-equip="${eq.id}" ${eq.locked ? 'disabled' : ''}>${on ? '✓ ' : ''}${eq.name}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="mt-2">
          <h3 class="text-gold">Preferred Exercise Styles</h3>
          <div class="stack-sm mt-2">
            ${EXERCISE_PREFERENCE_GROUPS.map((g) => {
              const on = state.preferences.exerciseGroups.includes(g.id);
              return `
                <button type="button" class="subcard row-between" style="text-align:left;${on ? 'border-color:var(--gold-bright)' : ''}" data-pref-group="${g.id}">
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

        <div class="row mt-2">
          <button class="btn btn-primary" id="btn-save-prefs">Save Preferences & Refresh Quests</button>
        </div>
      </div>
    ` : `
      <div class="panel gold-frame stack">
        <div class="panel-title">${icon('settings', 18)} Local Save Management & Backup</div>
        <p class="text-sm text-muted">All progress saves automatically to your browser. Export a JSON backup anytime to move between desktop and mobile!</p>
        <div class="row-wrap">
          <button class="btn btn-primary" id="btn-export-save">Download JSON Save Backup</button>
          <label class="btn" style="cursor:pointer">
            Import JSON Save Backup
            <input type="file" id="input-import-save" accept=".json" style="display:none" />
          </label>
          <button class="btn btn-crimson" id="btn-reset-save">Reset All Progress (New Hero)</button>
        </div>
      </div>
    `}
  `;
}
