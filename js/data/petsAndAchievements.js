// Classic World of Warcraft Companion Pets, Rare Drops & Achievements with Unlockable Hero Titles!

const WH = 'https://wow.zamimg.com/images/wow/icons/large';

export const PETS = {
  mechanical_squirrel: {
    id: 'mechanical_squirrel',
    name: 'Mechanical Squirrel',
    rarity: 'uncommon',
    icon: `${WH}/inv_crate_01.jpg`,
    source: 'Rare drop from Mining, Blacksmithing, or Gnomeregan Raid',
    perkLabel: '+6% Idle Profession Speed',
    effects: { idleSpeed: 0.06 },
  },
  smolderweb_hatchling: {
    id: 'smolderweb_hatchling',
    name: 'Smolderweb Hatchling',
    rarity: 'rare',
    icon: `${WH}/ability_hunter_pet_spider.jpg`,
    source: 'Rare drop from Lower Blackrock Spire & Skinning',
    perkLabel: '+5% Crit Chance & +4% Double Loot',
    effects: { critChance: 0.05, doubleLoot: 0.04 },
  },
  worg_pup: {
    id: 'worg_pup',
    name: 'Worg Pup',
    rarity: 'rare',
    icon: `${WH}/inv_box_petcarrier_01.jpg`,
    source: 'Rare drop from Classic Dungeons (Lv. 1–50)',
    perkLabel: '+18 Raid Power & +6% Workout XP',
    effects: { raidPower: 18, xpBonus: 0.06 },
  },
  crimson_whelpling: {
    id: 'crimson_whelpling',
    name: 'Tiny Crimson Whelpling',
    rarity: 'epic',
    icon: `${WH}/inv_misc_head_dragon_red.jpg`,
    source: 'Ultra-rare drop from Onyxia, Molten Core, BWL, or Herbalism',
    perkLabel: '+35 Raid Power & +8% Boss Damage',
    effects: { raidPower: 35, raidDmgMult: 0.08 },
  },
  emerald_whelpling: {
    id: 'emerald_whelpling',
    name: 'Tiny Emerald Whelpling',
    rarity: 'epic',
    icon: `${WH}/inv_misc_head_dragon_green.jpg`,
    source: 'Ultra-rare drop from Sunken Temple Raid or Herbalism',
    perkLabel: '+10% Idle Speed & +8% Mat Preservation',
    effects: { idleSpeed: 0.1, resourceSave: 0.08 },
  },
  disgusting_oozeling: {
    id: 'disgusting_oozeling',
    name: 'Disgusting Oozeling',
    rarity: 'epic',
    icon: `${WH}/inv_potion_25.jpg`,
    source: 'Ultra-rare drop from Alchemy, Fishing, or Classic Dungeons',
    perkLabel: '+10% Double Loot & +12% Rare Drop Luck',
    effects: { doubleLoot: 0.1, rareLuck: 0.12 },
  },
  hyacinth_macaw: {
    id: 'hyacinth_macaw',
    name: 'Parrot Cage (Hyacinth Macaw)',
    rarity: 'epic',
    icon: `${WH}/inv_feather_10.jpg`,
    source: 'Legendary Classic world drop from Deadmines, Zul\'Gurub, or Fishing',
    perkLabel: '+18% Gold Find & +8% XP Bonus',
    effects: { goldBonus: 0.18, xpBonus: 0.08 },
  },
  mr_bigglesworth: {
    id: 'mr_bigglesworth',
    name: 'Mr. Bigglesworth',
    rarity: 'legendary',
    icon: `${WH}/inv_box_petcarrier_01.jpg`,
    source: 'Rare drop from Naxxramas or Stratholme / Scholomance',
    perkLabel: '+55 Raid Power, +10% Crit & +10% Idle Speed',
    effects: { raidPower: 55, critChance: 0.1, idleSpeed: 0.1 },
  },
  core_hound_pup: {
    id: 'core_hound_pup',
    name: 'Core Hound Pup',
    rarity: 'legendary',
    icon: `${WH}/ability_hunter_pet_corehound.jpg`,
    source: 'Rare drop from Molten Core or Blackrock Depths',
    perkLabel: '+45 Raid Power, +10% Boss Dmg & +10% Mat Save',
    effects: { raidPower: 45, raidDmgMult: 0.1, resourceSave: 0.1 },
  },

  // === 12 DEDICATED PROFESSION SKILLING PETS (1/5,000 Drop from Any Action in That Skill!) ===
  // Passive Profession Boost applies AUTOMATICALLY once collected!
  pet_mining: { id: 'pet_mining', name: 'Pebble the Rockling', professionId: 'mining', rarity: 'epic', icon: `${WH}/inv_stone_15.jpg`, source: '1/5,000 Rare Drop from any Mining action', perkLabel: 'Passive: +8% Mining Speed & +8% Mining XP (Always Active!)', effects: { idleSpeed: 0.04 }, profBoost: { mining: { speed: 0.08, xp: 0.08 } } },
  pet_herbalism: { id: 'pet_herbalism', name: 'Lasher Sprout', professionId: 'herbalism', rarity: 'epic', icon: `${WH}/inv_misc_herb_07.jpg`, source: '1/5,000 Rare Drop from any Herbalism action', perkLabel: 'Passive: +8% Herbalism Speed & +8% XP (Always Active!)', effects: { idleSpeed: 0.04 }, profBoost: { herbalism: { speed: 0.08, xp: 0.08 } } },
  pet_skinning: { id: 'pet_skinning', name: 'Runt Dire Worg', professionId: 'skinning', rarity: 'epic', icon: `${WH}/ability_hunter_pet_wolf.jpg`, source: '1/5,000 Rare Drop from any Skinning action', perkLabel: 'Passive: +8% Skinning Speed & +8% XP (Always Active!)', effects: { critChance: 0.03 }, profBoost: { skinning: { speed: 0.08, xp: 0.08 } } },
  pet_fishing: { id: 'pet_fishing', name: 'Mr. Pinchy', professionId: 'fishing', rarity: 'epic', icon: `${WH}/inv_misc_fish_14.jpg`, source: '1/5,000 Rare Drop from any Fishing action', perkLabel: 'Passive: +8% Fishing Speed & +8% XP (Always Active!)', effects: { rareLuck: 0.06 }, profBoost: { fishing: { speed: 0.08, xp: 0.08 } } },
  pet_blacksmithing: { id: 'pet_blacksmithing', name: 'Anvil Emberling', professionId: 'blacksmithing', rarity: 'epic', icon: `${WH}/spell_fire_lavaspawn.jpg`, source: '1/5,000 Rare Drop from any Blacksmithing action', perkLabel: 'Passive: +8% Blacksmithing Speed & +8% XP (Always Active!)', effects: { raidPower: 20 }, profBoost: { blacksmithing: { speed: 0.08, xp: 0.08 } } },
  pet_leatherworking: { id: 'pet_leatherworking', name: 'Baby Devilsaur', professionId: 'leatherworking', rarity: 'epic', icon: `${WH}/ability_mount_raptor.jpg`, source: '1/5,000 Rare Drop from any Leatherworking action', perkLabel: 'Passive: +8% Leatherworking Speed & +8% XP (Always Active!)', effects: { critChance: 0.04 }, profBoost: { leatherworking: { speed: 0.08, xp: 0.08 } } },
  pet_tailoring: { id: 'pet_tailoring', name: 'Living Spool of Thread', professionId: 'tailoring', rarity: 'epic', icon: `${WH}/inv_fabric_moonrag_01.jpg`, source: '1/5,000 Rare Drop from any Tailoring action', perkLabel: 'Passive: +8% Tailoring Speed & +8% XP (Always Active!)', effects: { xpBonus: 0.05 }, profBoost: { tailoring: { speed: 0.08, xp: 0.08 } } },
  pet_engineering: { id: 'pet_engineering', name: 'Lil\' Smoky', professionId: 'engineering', rarity: 'epic', icon: `${WH}/inv_misc_enggizmos_01.jpg`, source: '1/5,000 Rare Drop from any Engineering action', perkLabel: 'Passive: +8% Engineering Speed & +8% XP (Always Active!)', effects: { resourceSave: 0.05 }, profBoost: { engineering: { speed: 0.08, xp: 0.08 } } },
  pet_alchemy: { id: 'pet_alchemy', name: 'Plague Oozeling', professionId: 'alchemy', rarity: 'epic', icon: `${WH}/inv_potion_25.jpg`, source: '1/5,000 Rare Drop from any Alchemy action', perkLabel: 'Passive: +8% Alchemy Speed & +8% XP (Always Active!)', effects: { resourceSave: 0.05 }, profBoost: { alchemy: { speed: 0.08, xp: 0.08 } } },
  pet_enchanting: { id: 'pet_enchanting', name: 'Enchanted Broom', professionId: 'enchanting', rarity: 'epic', icon: `${WH}/inv_enchant_shardbrilliantlarge.jpg`, source: '1/5,000 Rare Drop from Disenchanting or Enchanting', perkLabel: 'Passive: +8% Enchanting Speed & +8% XP (Always Active!)', effects: { xpBonus: 0.05 }, profBoost: { enchanting: { speed: 0.08, xp: 0.08 } } },
  pet_cooking: { id: 'pet_cooking', name: 'Lil\' Ragnaros Chef', professionId: 'cooking', rarity: 'epic', icon: `${WH}/spell_fire_fire.jpg`, source: '1/5,000 Rare Drop from any Cooking action', perkLabel: 'Passive: +8% Cooking Speed & +8% XP (Always Active!)', effects: { raidPower: 18 }, profBoost: { cooking: { speed: 0.08, xp: 0.08 } } },
  pet_first_aid: { id: 'pet_first_aid', name: 'Argent Medic Squire', professionId: 'first_aid', rarity: 'epic', icon: `${WH}/inv_misc_bandage_12.jpg`, source: '1/5,000 Rare Drop from any First Aid action', perkLabel: 'Passive: +8% First Aid Speed & +8% XP (Always Active!)', effects: { idleSpeed: 0.05 }, profBoost: { first_aid: { speed: 0.08, xp: 0.08 } } },
};

export const PROFESSION_PET_MAP = Object.fromEntries(
  Object.values(PETS).filter((p) => p.professionId).map((p) => [p.professionId, p])
);

export const PET_LIST = Object.values(PETS);

export const ACHIEVEMENTS = [
  // Workout & Overload
  { id: 'first_set', name: 'First Blood of Iron', points: 10, category: 'Training', icon: `${WH}/ability_warrior_charge.jpg`, desc: 'Log your very first workout set.', title: 'the Initiate', check: (s) => s.character.totalSets >= 1 },
  { id: 'sets_25', name: 'Iron Apprentice', points: 15, category: 'Training', icon: `${WH}/inv_hammer_09.jpg`, desc: 'Log 25 total workout sets.', check: (s) => s.character.totalSets >= 25 },
  { id: 'sets_100', name: 'Relentless Volume', points: 25, category: 'Training', icon: `${WH}/ability_warrior_cleave.jpg`, desc: 'Log 100 total workout sets.', title: 'the Relentless', check: (s) => s.character.totalSets >= 100 },
  { id: 'streak_7', name: 'Week of Discipline', points: 20, category: 'Training', icon: `${WH}/spell_holy_sealofvalor.jpg`, desc: 'Reach a 7-day active training streak.', check: (s) => (s.character.streakDays || 0) >= 7 },
  { id: 'streak_30', name: 'Oath of Iron', points: 40, category: 'Training', icon: `${WH}/spell_holy_blessingofkings.jpg`, desc: 'Reach a 30-day active training streak.', title: 'the Unbroken', check: (s) => (s.character.streakDays || 0) >= 30 },
  { id: 'wave_cycle_2', name: 'Progressive Overload', points: 25, category: 'Training', icon: `${WH}/ability_warrior_savageblow.jpg`, desc: 'Complete your first full progressive overload wave cycle.', check: (s) => (s.wave.cycle || 1) >= 2 },
  { id: 'first_pr', name: 'Shattered Ceiling', points: 25, category: 'Training', icon: `${WH}/spell_fire_sealoffire.jpg`, desc: 'Hit a new 1RM Personal Record or Calisthenics Mastery.', title: 'the Ironbreaker', check: (s) => (s.character.totalPRs || 0) >= 1 },

  // Character Levels
  { id: 'lvl_10', name: 'Talented Adventurer', points: 15, category: 'Hero', icon: `${WH}/ability_marksmanship.jpg`, desc: 'Reach Hero Level 10 and unlock Classic Talent Trees.', check: (s) => s.character.level >= 10 },
  { id: 'lvl_25', name: 'Season of Discovery: Phase 1', points: 25, category: 'Hero', icon: `${WH}/achievement_boss_akumai.jpg`, desc: 'Reach Hero Level 25 — unlock Blackfathom Deeps Raid & 1RM Week!', title: 'Discoverer of BFD', check: (s) => s.character.level >= 25 },
  { id: 'lvl_40', name: 'Champion of Gnomeregan', points: 30, category: 'Hero', icon: `${WH}/achievement_boss_mekgineer_thermaplugg.jpg`, desc: 'Reach Hero Level 40 and unlock Artisan 300 Professions.', check: (s) => s.character.level >= 40 },
  { id: 'lvl_60', name: 'Level 60 Classic Legend', points: 60, category: 'Hero', icon: `${WH}/inv_crown_01.jpg`, desc: 'Reach the Classic World of Warcraft max level of 60!', title: 'Grand Marshal of Iron', check: (s) => s.character.level >= 60 },

  // Dungeons & SoD / Classic Raids
  { id: 'first_dungeon', name: 'Dungeon Delver', points: 15, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_edwinvancleef.jpg`, desc: 'Clear your first Classic Dungeon.', check: (s) => (s.character.dungeonsCleared || 0) >= 1 },
  { id: 'dungeons_10', name: 'Veteran of Azeroth', points: 30, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_generaldrakkisath.jpg`, desc: 'Clear 10 Classic Dungeons.', title: 'the Dungeon Master', check: (s) => (s.character.dungeonsCleared || 0) >= 10 },
  { id: 'raid_bfd', name: 'Fathom-Slayer (SoD P1)', points: 30, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_akumai.jpg`, desc: 'Defeat Aku\'mai in the Lv. 25 Blackfathom Deeps Raid.', title: 'of the Blackfathom', check: (s) => (s.combat.raidProgress?.bfd_raid?.kills?.bfd_akumai || 0) >= 1 },
  { id: 'raid_gnomer', name: 'Gnomeregan Liberator (SoD P2)', points: 35, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_mekgineer_thermaplugg.jpg`, desc: 'Defeat Mekgineer Thermaplugg in the Lv. 40 Gnomeregan Raid.', check: (s) => (s.combat.raidProgress?.gnomer_raid?.kills?.gnom_thermaplugg || 0) >= 1 },
  { id: 'raid_st', name: 'Banisher of Hakkar\'s Avatar (SoD P3)', points: 40, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_shadeoferanikus.jpg`, desc: 'Clear the Lv. 50 Sunken Temple Raid.', check: (s) => (s.combat.raidProgress?.st_raid?.kills?.st_avatar || 0) >= 1 },
  { id: 'raid_onyxia', name: 'Onyxia\'s Lair', points: 40, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_onyxia.jpg`, desc: 'Slay Onyxia the Broodmother.', title: 'Dragonslayer', check: (s) => (s.combat.raidProgress?.onyxia?.kills?.onyxia_boss || 0) >= 1 },
  { id: 'raid_mc', name: 'Molten Core', points: 50, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_ragnaros.jpg`, desc: 'Defeat Ragnaros, The Firelord.', title: 'the Firelord', check: (s) => (s.combat.raidProgress?.mc?.kills?.mc_ragnaros || 0) >= 1 },
  { id: 'raid_bwl', name: 'Blackwing Lair', points: 55, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_nefarion.jpg`, desc: 'Defeat Lord Victor Nefarius (Nefarian).', title: 'Blackwing\'s Bane', check: (s) => (s.combat.raidProgress?.bwl?.kills?.bwl_nefarian || 0) >= 1 },
  { id: 'raid_aq40', name: 'Temple of Ahn\'Qiraj', points: 60, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_cthun.jpg`, desc: 'Defeat the Old God C\'Thun.', title: 'Scarab Lord', check: (s) => (s.combat.raidProgress?.aq40?.kills?.aq40_cthun || 0) >= 1 },
  { id: 'raid_naxx', name: 'The Fall of Naxxramas', points: 75, category: 'Dungeons & Raids', icon: `${WH}/achievement_boss_kelthuzad_01.jpg`, desc: 'Defeat Kel\'Thuzad atop Naxxramas.', title: 'the Immortal', check: (s) => (s.combat.raidProgress?.naxx?.kills?.naxx_kt || 0) >= 1 },
  { id: 'raid_scarlet', name: 'Conqueror of the Scarlet Enclave', points: 90, category: 'Dungeons & Raids', icon: `${WH}/spell_holy_ashbringer.jpg`, desc: 'Clear the Season of Discovery Lv. 60 Scarlet Enclave Raid!', title: 'Ashbringer\'s Chosen', check: (s) => (s.combat.raidProgress?.scarlet_enclave?.kills?.se_caldoran || 0) >= 1 },

  // Professions & Collections
  { id: 'prof_150', name: 'Journeyman Artisan', points: 15, category: 'Professions', icon: `${WH}/trade_blacksmithing.jpg`, desc: 'Upgrade any profession to Journeyman (150 cap).', check: (s) => Object.values(s.professions || {}).some((p) => (p.cap || 75) >= 150) },
  { id: 'prof_300', name: 'Classic Master Artisan', points: 45, category: 'Professions', icon: `${WH}/inv_misc_gem_01.jpg`, desc: 'Reach 300/300 skill in any Classic profession.', title: 'Master Artisan', check: (s) => Object.values(s.professions || {}).some((p) => (p.cap || 75) >= 300 && (p.xp || 0) >= 1200000) },
  { id: 'first_pet', name: 'Can I Keep Him?', points: 20, category: 'Collections', icon: `${WH}/inv_box_petcarrier_01.jpg`, desc: 'Collect your first rare Companion Pet.', check: (s) => (s.pets || []).length >= 1 },
  { id: 'pets_5', name: 'Shop Smart, Shop Pet... Smart', points: 40, category: 'Collections', icon: `${WH}/inv_misc_head_dragon_red.jpg`, desc: 'Collect 5 different Companion Pets.', title: 'the Beastkeeper', check: (s) => (s.pets || []).length >= 5 },
  { id: 'legendary_owner', name: 'Did Someone Say Legendary?', points: 65, category: 'Collections', icon: `${WH}/inv_sword_39.jpg`, desc: 'Obtain Sulfuras, Thunderfury, or Corrupted Ashbringer.', title: 'the Legendary', check: (s) => {
    const owned = new Set([...Object.keys(s.inventory || {}), ...Object.values(s.equipment || {})]);
    return owned.has('sulfuras') || owned.has('thunderfury') || owned.has('corrupted_ashbringer');
  }},
];

export function evaluateAchievements(state) {
  if (!Array.isArray(state.achievements)) state.achievements = [];
  const unlockedSet = new Set(state.achievements);
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (!unlockedSet.has(ach.id) && ach.check(state)) {
      state.achievements.push(ach.id);
      newlyUnlocked.push(ach);
    }
  }
  return newlyUnlocked;
}
