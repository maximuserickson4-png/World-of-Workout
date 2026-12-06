// Classic Achievements, Unlockable Hero Titles & Collectible Companion Pets!

import { ACHIEVEMENTS, PET_LIST, PETS } from '../data/petsAndAchievements.js';
import { RARITY_META } from '../data/items.js';
import { renderArtFrame } from './dashboard.js';
import { icon } from './icons.js';

export function renderCollectionsView(state, uiState) {
  const subTab = uiState?.collectionsTab || 'pets';
  const ownedPets = new Set(state.pets || []);
  const unlockedAchs = new Set(state.achievements || []);
  const totalAchPoints = ACHIEVEMENTS.filter((a) => unlockedAchs.has(a.id)).reduce((s, a) => s + a.points, 0);
  const maxAchPoints = ACHIEVEMENTS.reduce((s, a) => s + a.points, 0);
  const activePet = state.activePetId ? PETS[state.activePetId] : null;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${icon('trophy', 24)} Achievements, Titles & Pets</h1>
        <div class="page-subtitle">Collect rare Classic Companion Pets from dungeons, raids & professions, and earn permanent Titles!</div>
      </div>
      <div class="row-wrap">
        <span class="status-pill gold">🏆 ${totalAchPoints} / ${maxAchPoints} Pts</span>
        <div class="tabs" style="margin:0">
          <button class="tab-btn ${subTab === 'pets' ? 'active' : ''}" data-coll-tab="pets">Companion Pets (${ownedPets.size}/${PET_LIST.length})</button>
          <button class="tab-btn ${subTab === 'achievements' ? 'active' : ''}" data-coll-tab="achievements">Achievements (${unlockedAchs.size}/${ACHIEVEMENTS.length})</button>
        </div>
      </div>
    </div>

    ${subTab === 'pets' ? `
      <div class="panel gold-frame" style="margin-bottom:16px">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div class="row" style="gap:12px">
            ${activePet ? renderArtFrame(activePet.icon, 'spark') : `<div class="brand-emblem" style="width:52px;height:52px">${icon('spark', 24)}</div>`}
            <div>
              <div class="text-xs text-muted fw-700" style="text-transform:uppercase">Active Summoned Companion</div>
              ${activePet
                ? `<div class="font-display fw-700 rarity-${activePet.rarity}" style="font-size:16px">${activePet.name}</div>
                   <div class="text-xs text-emerald">${activePet.perkLabel}</div>`
                : `<div class="text-sm text-dim">No Companion Pet summoned yet — clear Dungeons, Raids, or train Gathering to find rare pets!</div>`
              }
            </div>
          </div>
          ${activePet ? `<button class="btn btn-xs btn-crimson" data-equip-pet="none">Dismiss Pet</button>` : ''}
        </div>
      </div>

      <div class="grid-3">
        ${PET_LIST.map((pet) => {
          const owned = ownedPets.has(pet.id);
          const summoned = state.activePetId === pet.id;
          return `
            <div class="subcard stack-sm ${summoned ? 'active-node' : ''} ${!owned ? 'locked' : ''} border-rarity-${pet.rarity}">
              <div class="row" style="gap:10px">
                ${renderArtFrame(pet.icon, 'spark', 'sm')}
                <div style="flex:1;min-width:0">
                  <div class="fw-700 text-sm rarity-${pet.rarity}">${pet.name}</div>
                  <span class="badge rarity-${pet.rarity}">${RARITY_META[pet.rarity].label}</span>
                </div>
              </div>
              <div class="text-xs text-emerald fw-700">${pet.perkLabel}</div>
              <div class="text-xs text-dim">Source: ${pet.source}</div>
              <div>
                ${!owned
                  ? `<span class="badge">Not Yet Collected</span>`
                  : summoned
                  ? `<span class="badge badge-emerald">✓ Currently Summoned</span>`
                  : `<button class="btn btn-xs btn-primary" data-equip-pet="${pet.id}">Summon Companion</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `
      <!-- Active Title Selector -->
      <div class="panel gold-frame" style="margin-bottom:16px">
        <div class="row-between" style="flex-wrap:wrap;gap:10px">
          <div>
            <div class="text-xs text-muted fw-700" style="text-transform:uppercase">Equipped Hero Title</div>
            <div class="font-display fw-700 text-gold" style="font-size:17px">
              ${state.character.name}${state.character.title ? `, ${state.character.title}` : ''}
            </div>
          </div>
          ${state.character.title ? `<button class="btn btn-xs" data-equip-title="">Clear Title</button>` : ''}
        </div>
      </div>

      <div class="grid-2">
        ${ACHIEVEMENTS.map((ach) => {
          const unlocked = unlockedAchs.has(ach.id);
          const equipped = ach.title && state.character.title === ach.title;
          return `
            <div class="subcard ${unlocked ? 'active-node' : 'locked'}">
              <div class="row" style="gap:12px;align-items:flex-start">
                ${renderArtFrame(ach.icon, 'trophy', 'sm')}
                <div style="flex:1;min-width:0">
                  <div class="row-between">
                    <div class="fw-700 ${unlocked ? 'text-gold' : ''}">${ach.name}</div>
                    <span class="badge ${unlocked ? 'badge-gold' : ''}">${ach.points} pts</span>
                  </div>
                  <div class="text-xs text-muted mt-1">${ach.desc}</div>
                  <div class="row-between mt-2">
                    <span class="badge">${ach.category}</span>
                    ${ach.title ? (
                      unlocked
                        ? (equipped
                          ? `<span class="badge badge-emerald">✓ Title Active: ${ach.title}</span>`
                          : `<button class="btn btn-xs btn-primary" data-equip-title="${ach.title}">Equip Title: ${ach.title}</button>`)
                        : `<span class="text-xs text-dim">Reward Title: ${ach.title}</span>`
                    ) : (unlocked ? `<span class="badge badge-emerald">✓ Completed</span>` : '')}
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `}
  `;
}
