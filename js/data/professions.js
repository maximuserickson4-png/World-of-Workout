// All 12 Classic World of Warcraft Professions (1–300 Cap, Trainer Tiers 75/150/225/300)
// Implements authentic Classic WoW Orange -> Yellow -> Green -> Grey Skill XP Taper!

export const PROFESSION_TIERS = [
  { cap: 75, name: 'Apprentice', reqCharLevel: 1, costGold: 0 },
  { cap: 150, name: 'Journeyman', reqCharLevel: 10, costGold: 100 },
  { cap: 225, name: 'Expert', reqCharLevel: 25, costGold: 500 },
  { cap: 300, name: 'Artisan', reqCharLevel: 40, costGold: 2500 },
];

export function getTierForCap(cap) {
  return PROFESSION_TIERS.find((t) => t.cap === cap) || PROFESSION_TIERS[0];
}

export function getNextTier(currentCap) {
  const idx = PROFESSION_TIERS.findIndex((t) => t.cap === currentCap);
  if (idx < 0 || idx >= PROFESSION_TIERS.length - 1) return null;
  return PROFESSION_TIERS[idx + 1];
}

// Cumulative XP table, built once (lookups were O(level²) and froze phones during offline catch-up).
const SKILL_XP_TABLE = (() => {
  const t = [0, 0];
  let total = 0;
  for (let l = 1; l < 300; l++) {
    total += Math.floor(28 * Math.pow(l, 1.32) + 18 * l);
    t[l + 1] = total;
  }
  return t;
})();

export function xpForSkillLevel(level) {
  if (level <= 1) return 0;
  return SKILL_XP_TABLE[Math.min(300, Math.floor(level))];
}

export function skillLevelFromXp(xp, cap = 300) {
  // Binary search over the cumulative table
  let lo = 1;
  let hi = Math.min(300, cap);
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (xp >= SKILL_XP_TABLE[mid]) lo = mid; else hi = mid - 1;
  }
  return lo;
}

// Authentic Classic WoW Difficulty Color & XP Falloff!
// You cannot mine Copper Ore all the way to 300 — once a node turns Grey, it awards 0 Skill XP!
export function getSkillDifficulty(curLevel, reqLevel) {
  // Endgame recipes (265+) remain at least Green up to 300 so 300/300 is always reachable
  const diff = curLevel - reqLevel;
  if (diff < 25) return { tier: 'orange', label: 'Orange (100% XP)', color: '#ff8c3a', mult: 1.0 };
  if (diff < 45) return { tier: 'yellow', label: 'Yellow (60% XP)', color: '#facc15', mult: 0.6 };
  if (diff < 65 || reqLevel >= 265) return { tier: 'green', label: 'Green (25% XP)', color: '#4ade80', mult: 0.25 };
  return { tier: 'grey', label: 'Grey (0% XP)', color: '#94a3b8', mult: 0.0 };
}

export const PROFESSIONS = {
  // === GATHERING (3) ===
  mining: {
    id: 'mining',
    name: 'Mining',
    kind: 'gathering',
    icon: 'pickaxe',
    color: '#d4a373',
    workoutTheme: 'Pull & Hinge Lifts (Deadlifts, Rows, Curls) or any workout',
    actions: [
      { id: 'mine_copper', section: 'Mining Veins', name: 'Copper Vein', level: 1, timeMs: 3000, xp: 20, output: { copper_ore: 1 }, bonusDrop: { itemId: 'rough_stone', chance: 0.55 } },
      { id: 'mine_tin', section: 'Mining Veins', name: 'Tin Vein', level: 45, timeMs: 3600, xp: 38, output: { tin_ore: 1 }, bonusDrop: { itemId: 'coarse_stone', chance: 0.55 } },
      { id: 'mine_silver', section: 'Mining Veins', name: 'Silver Vein', level: 75, timeMs: 4200, xp: 58, output: { silver_ore: 1 }, bonusDrop: { itemId: 'coarse_stone', chance: 0.5 } },
      { id: 'mine_iron', section: 'Mining Veins', name: 'Iron Deposit', level: 100, timeMs: 4400, xp: 76, output: { iron_ore: 1 }, bonusDrop: { itemId: 'heavy_stone', chance: 0.55 } },
      { id: 'mine_gold', section: 'Mining Veins', name: 'Gold Vein', level: 135, timeMs: 5000, xp: 104, output: { gold_ore: 1 }, bonusDrop: { itemId: 'heavy_stone', chance: 0.5 } },
      { id: 'mine_mithril', section: 'Mining Veins', name: 'Mithril Deposit', level: 165, timeMs: 5400, xp: 145, output: { mithril_ore: 1 }, bonusDrop: { itemId: 'solid_stone', chance: 0.55 } },
      { id: 'mine_truesilver', section: 'Mining Veins', name: 'Truesilver Deposit', level: 205, timeMs: 6200, xp: 198, output: { truesilver_ore: 1 }, bonusDrop: { itemId: 'solid_stone', chance: 0.5 } },
      { id: 'mine_thorium', section: 'Mining Veins', name: 'Rich Thorium Vein (Arcane Crystal!)', level: 235, timeMs: 6800, xp: 265, output: { thorium_ore: 1 }, bonusDrop: { itemId: 'arcane_crystal', chance: 0.14 }, stoneDrop: { itemId: 'dense_stone', chance: 0.6 } },
      { id: 'mine_dark_iron', section: 'Mining Veins', name: 'Dark Iron Deposit (BRD)', level: 270, timeMs: 8000, xp: 360, output: { dark_iron_ore: 1 }, bonusDrop: { itemId: 'dense_stone', chance: 0.65 } },

      // Classic Smelting inside Mining
      { id: 'smelt_copper', section: 'Smelting Bars', name: 'Smelt Copper Bar', level: 1, timeMs: 2400, xp: 18, inputs: { copper_ore: 2 }, output: { copper_bar: 1 } },
      { id: 'smelt_bronze', section: 'Smelting Bars', name: 'Smelt Bronze Bar', level: 50, timeMs: 2800, xp: 40, inputs: { copper_ore: 1, tin_ore: 1 }, output: { bronze_bar: 1 } },
      { id: 'smelt_silver', section: 'Smelting Bars', name: 'Smelt Silver Bar', level: 75, timeMs: 3200, xp: 60, inputs: { silver_ore: 1 }, output: { silver_bar: 1 } },
      { id: 'smelt_iron', section: 'Smelting Bars', name: 'Smelt Iron Bar', level: 105, timeMs: 3500, xp: 82, inputs: { iron_ore: 2 }, output: { iron_bar: 1 } },
      { id: 'smelt_gold', section: 'Smelting Bars', name: 'Smelt Gold Bar', level: 140, timeMs: 4000, xp: 112, inputs: { gold_ore: 1 }, output: { gold_bar: 1 } },
      { id: 'smelt_mithril', section: 'Smelting Bars', name: 'Smelt Mithril Bar', level: 170, timeMs: 4400, xp: 155, inputs: { mithril_ore: 2 }, output: { mithril_bar: 1 } },
      { id: 'smelt_truesilver', section: 'Smelting Bars', name: 'Smelt Truesilver Bar', level: 210, timeMs: 5000, xp: 210, inputs: { truesilver_ore: 1 }, output: { truesilver_bar: 1 } },
      { id: 'smelt_thorium', section: 'Smelting Bars', name: 'Smelt Thorium Bar', level: 240, timeMs: 5400, xp: 280, inputs: { thorium_ore: 2 }, output: { thorium_bar: 1 } },
      { id: 'smelt_dark_iron', section: 'Smelting Bars', name: 'Smelt Dark Iron Bar (Black Forge)', level: 275, timeMs: 6800, xp: 410, inputs: { dark_iron_ore: 3 }, output: { dark_iron_bar: 1 } },
    ],
  },

  herbalism: {
    id: 'herbalism',
    name: 'Herbalism',
    kind: 'gathering',
    icon: 'leaf',
    color: '#4ade80',
    workoutTheme: 'Cardio, Walks, Mobility or any workout',
    actions: [
      { id: 'herb_peacebloom', name: 'Peacebloom', level: 1, timeMs: 2800, xp: 18, output: { peacebloom: 1 } },
      { id: 'herb_silverleaf', name: 'Silverleaf', level: 20, timeMs: 3100, xp: 26, output: { silverleaf: 1 } },
      { id: 'herb_earthroot', name: 'Earthroot', level: 45, timeMs: 3500, xp: 40, output: { earthroot: 1 } },
      { id: 'herb_briarthorn', name: 'Briarthorn', level: 70, timeMs: 4000, xp: 58, output: { briarthorn: 1 } },
      { id: 'herb_stranglekelp', name: 'Stranglekelp', level: 100, timeMs: 4500, xp: 80, output: { stranglekelp: 1 } },
      { id: 'herb_fadeleaf', name: 'Fadeleaf', level: 145, timeMs: 5000, xp: 120, output: { fadeleaf: 1 } },
      { id: 'herb_sungrass', name: 'Sungrass', level: 195, timeMs: 5800, xp: 188, output: { sungrass: 1 } },
      { id: 'herb_dreamfoil', name: 'Dreamfoil', level: 240, timeMs: 6600, xp: 270, output: { dreamfoil: 1 } },
      { id: 'herb_plaguebloom', name: 'Plaguebloom', level: 265, timeMs: 7200, xp: 330, output: { plaguebloom: 1 } },
      { id: 'herb_black_lotus', name: 'Black Lotus', level: 285, timeMs: 9200, xp: 470, output: { black_lotus: 1 } },
    ],
  },

  skinning: {
    id: 'skinning',
    name: 'Skinning',
    kind: 'gathering',
    icon: 'claw',
    color: '#f59e0b',
    workoutTheme: 'Calisthenics & Grip (Pullups, Pushups, Dips) or any workout',
    actions: [
      { id: 'skin_light', name: 'Elwynn Wolves (Light Leather)', level: 1, timeMs: 3000, xp: 20, output: { light_leather: 1 } },
      { id: 'skin_medium', name: 'Barrens Lions (Medium Leather)', level: 55, timeMs: 3800, xp: 52, output: { medium_leather: 1 } },
      { id: 'skin_heavy', name: 'STV Raptors (Heavy Leather)', level: 110, timeMs: 4600, xp: 98, output: { heavy_leather: 1 } },
      { id: 'skin_thick', name: 'Feralas Yetis (Thick Leather)', level: 165, timeMs: 5400, xp: 165, output: { thick_leather: 1 } },
      { id: 'skin_rugged', name: 'Winterspring Bears (Rugged Leather)', level: 215, timeMs: 6400, xp: 245, output: { rugged_leather: 1 } },
      { id: 'skin_devilsaur', name: 'Un\'Goro Devilsaurs (Devilsaur Leather)', level: 260, timeMs: 7600, xp: 350, output: { devilsaur_leather: 1 } },
      { id: 'skin_dragonscale', name: 'Black Dragonflight (Black Dragonscale)', level: 280, timeMs: 8800, xp: 455, output: { black_dragonscale: 1 } },
    ],
  },

  // === PRIMARY CRAFTING (6) ===
  blacksmithing: {
    id: 'blacksmithing',
    name: 'Blacksmithing',
    kind: 'crafting',
    icon: 'anvil',
    color: '#fb923c',
    workoutTheme: 'Heavy Press & Strength (Bench, OHP, Squat) or any workout',
    actions: [
      { id: 'forge_copper_sword', name: 'Forge Copper Shortsword', level: 1, timeMs: 3800, xp: 36, inputs: { copper_bar: 4 }, output: { copper_shortsword: 1 } },
      { id: 'forge_copper_vest', name: 'Forge Copper Chain Vest', level: 25, timeMs: 4200, xp: 50, inputs: { copper_bar: 5 }, output: { copper_chain_vest: 1 } },
      { id: 'forge_copper_tools', name: 'Forge Apprentice Gatherer\'s Kit', level: 40, timeMs: 4400, xp: 58, inputs: { copper_bar: 4, light_leather: 2 }, output: { copper_toolset: 1 } },
      { id: 'forge_bronze_hammer', name: 'Forge Bronze Warhammer', level: 75, timeMs: 5000, xp: 95, inputs: { bronze_bar: 6 }, output: { bronze_warhammer: 1 } },
      { id: 'forge_iron_helm', name: 'Forge Shining Iron Helm', level: 115, timeMs: 5600, xp: 140, inputs: { iron_bar: 6, silver_bar: 1 }, output: { iron_plate_helm: 1 } },
      { id: 'forge_iron_tools', name: 'Forge Journeyman Artisan Toolkit', level: 140, timeMs: 5800, xp: 165, inputs: { iron_bar: 6, medium_leather: 4 }, output: { iron_toolset: 1 } },
      { id: 'forge_mithril_bracers', name: 'Forge Mithril Scale Bracers', level: 185, timeMs: 6400, xp: 235, inputs: { mithril_bar: 6, heavy_leather: 2 }, output: { mithril_scale_bracers: 1 } },
      { id: 'forge_mithril_tools', name: 'Forge Expert Mithril Master Tools', level: 215, timeMs: 6800, xp: 285, inputs: { mithril_bar: 8, truesilver_bar: 2, thick_leather: 4 }, output: { mithril_toolset: 1 } },
      { id: 'forge_arcanite_reaper', name: 'Forge Arcanite Reaper', level: 260, timeMs: 8500, xp: 510, inputs: { arcanite_bar: 6, thorium_bar: 6, rugged_leather: 4 }, output: { arcanite_reaper: 1 } },
      { id: 'forge_lionheart', name: 'Forge Lionheart Helm', level: 275, timeMs: 9200, xp: 650, inputs: { thorium_bar: 12, arcanite_bar: 6, large_brilliant_shard: 2 }, output: { lionheart_helm: 1 } },
      { id: 'forge_arcanite_tools', name: 'Forge Artisan Arcanite Omni-Tools', level: 285, timeMs: 9600, xp: 760, inputs: { arcanite_bar: 5, dark_iron_bar: 4, devilsaur_leather: 4 }, output: { arcanite_toolset: 1 } },
      { id: 'forge_sulfuras', name: 'Forge Sulfuras, Hand of Ragnaros', level: 295, timeMs: 12000, xp: 1250, inputs: { dark_iron_bar: 10, arcanite_bar: 10, fiery_core: 5 }, output: { sulfuras: 1 } },
    ],
  },

  leatherworking: {
    id: 'leatherworking',
    name: 'Leatherworking',
    kind: 'crafting',
    icon: 'hide',
    color: '#d97706',
    workoutTheme: 'Legs, Agility & Calisthenics or any workout',
    actions: [
      { id: 'craft_leather_hood', name: 'Stitch Embossed Leather Hood', level: 1, timeMs: 3600, xp: 36, inputs: { light_leather: 4 }, output: { leather_helm_craft: 1 } },
      { id: 'craft_tough_gloves', name: 'Stitch Toughened Leather Gloves', level: 55, timeMs: 4400, xp: 84, inputs: { medium_leather: 5 }, output: { toughened_leather_gloves: 1 } },
      { id: 'craft_heavy_gloves', name: 'Reinforce Heavy Leather Gloves', level: 110, timeMs: 5200, xp: 135, inputs: { heavy_leather: 6 }, output: { toughened_leather_gloves: 1 } },
      { id: 'craft_nightscape_boots', name: 'Craft Nightscape Boots', level: 165, timeMs: 5800, xp: 205, inputs: { thick_leather: 8, heavy_leather: 4 }, output: { nightscape_boots: 1 } },
      { id: 'craft_rugged_boots', name: 'Craft Rugged Nightscape Boots', level: 220, timeMs: 6600, xp: 310, inputs: { rugged_leather: 8 }, output: { nightscape_boots: 1 } },
      { id: 'craft_devilsaur_gloves', name: 'Craft Devilsaur Gauntlets', level: 260, timeMs: 7600, xp: 470, inputs: { devilsaur_leather: 6, rugged_leather: 6 }, output: { devilsaur_gauntlets: 1 } },
      { id: 'craft_devilsaur_legs', name: 'Craft Devilsaur Leggings', level: 275, timeMs: 8400, xp: 590, inputs: { devilsaur_leather: 10, rugged_leather: 8 }, output: { devilsaur_leggings: 1 } },
      { id: 'craft_dragon_shoulders', name: 'Craft Black Dragonscale Shoulders', level: 290, timeMs: 9200, xp: 750, inputs: { black_dragonscale: 8, rugged_leather: 8, fiery_core: 2 }, output: { black_dragonscale_shoulders: 1 } },
    ],
  },

  tailoring: {
    id: 'tailoring',
    name: 'Tailoring',
    kind: 'crafting',
    icon: 'scroll',
    color: '#e879f9',
    workoutTheme: 'Flexibility, Mobility & High-Rep Volume or any workout',
    actions: [
      { id: 'weave_linen', section: 'Weave Bolts of Cloth', name: 'Bolt of Linen Cloth', level: 1, timeMs: 2400, xp: 22, inputs: { linen_cloth: 2 }, output: { bolt_linen: 1 } },
      { id: 'weave_wool', section: 'Weave Bolts of Cloth', name: 'Bolt of Woolen Cloth', level: 65, timeMs: 3000, xp: 64, inputs: { wool_cloth: 3 }, output: { bolt_wool: 1 } },
      { id: 'weave_silk', section: 'Weave Bolts of Cloth', name: 'Bolt of Silk Cloth', level: 120, timeMs: 3600, xp: 118, inputs: { silk_cloth: 4 }, output: { bolt_silk: 1 } },
      { id: 'weave_mageweave', section: 'Weave Bolts of Cloth', name: 'Bolt of Mageweave', level: 175, timeMs: 4200, xp: 185, inputs: { mageweave_cloth: 5 }, output: { bolt_mageweave: 1 } },
      { id: 'weave_runecloth', section: 'Weave Bolts of Cloth', name: 'Bolt of Runecloth', level: 235, timeMs: 4800, xp: 285, inputs: { runecloth: 5 }, output: { bolt_runecloth: 1 } },
      { id: 'weave_mooncloth', section: 'Weave Bolts of Cloth', name: 'Purify Mooncloth', level: 265, timeMs: 6500, xp: 440, inputs: { felcloth: 2 }, output: { mooncloth: 1 } },

      { id: 'tailor_linen_cloak', section: 'Tailor Classic Garments', name: 'Sew Linen Cloak', level: 25, timeMs: 3600, xp: 45, inputs: { bolt_linen: 3 }, output: { linen_cloak: 1 } },
      { id: 'tailor_azure_cloak', section: 'Tailor Classic Garments', name: 'Sew Azure Silk Cloak', level: 145, timeMs: 4800, xp: 160, inputs: { bolt_silk: 4 }, output: { azure_silk_cloak: 1 } },
      { id: 'tailor_dreamweave', section: 'Tailor Classic Garments', name: 'Craft Dreamweave Gloves', level: 205, timeMs: 5800, xp: 265, inputs: { bolt_mageweave: 4, vision_dust: 2 }, output: { dreamweave_gloves: 1 } },
      { id: 'tailor_felcloth_gloves', section: 'Tailor Classic Garments', name: 'Craft Felcloth Gloves', level: 265, timeMs: 7400, xp: 480, inputs: { bolt_runecloth: 4, felcloth: 4 }, output: { felcloth_gloves: 1 } },
      { id: 'tailor_bloodvine', section: 'Tailor Classic Garments', name: 'Craft Bloodvine Leggings', level: 280, timeMs: 8400, xp: 620, inputs: { mooncloth: 2, bolt_runecloth: 5 }, output: { bloodvine_leggings: 1 } },
      { id: 'tailor_archmage', section: 'Tailor Classic Garments', name: 'Craft Robe of the Archmage', level: 290, timeMs: 9600, xp: 820, inputs: { mooncloth: 4, bolt_runecloth: 8, large_brilliant_shard: 2 }, output: { robe_archmage: 1 } },
    ],
  },

  engineering: {
    id: 'engineering',
    name: 'Engineering',
    kind: 'crafting',
    icon: 'settings',
    color: '#fbbf24',
    workoutTheme: 'Explosive Power, Kettlebells & HIIT or any workout',
    actions: [
      { id: 'eng_rough_powder', section: 'Blasting Powders', name: 'Grind Rough Blasting Powder', level: 1, timeMs: 2400, xp: 24, inputs: { rough_stone: 2 }, output: { rough_powder: 1 } },
      { id: 'eng_heavy_powder', section: 'Blasting Powders', name: 'Grind Heavy Blasting Powder', level: 105, timeMs: 3400, xp: 98, inputs: { heavy_stone: 2 }, output: { heavy_powder: 1 } },
      { id: 'eng_dense_powder', section: 'Blasting Powders', name: 'Grind Dense Blasting Powder', level: 235, timeMs: 4600, xp: 275, inputs: { dense_stone: 2 }, output: { dense_powder: 1 } },

      { id: 'eng_tiger_goggles', section: 'Classic Gadgets & Gear', name: 'Craft Flying Tiger Goggles', level: 50, timeMs: 4200, xp: 68, inputs: { copper_bar: 4, light_leather: 4, rough_powder: 2 }, output: { flying_tiger_goggles: 1 } },
      { id: 'eng_green_lens', section: 'Classic Gadgets & Gear', name: 'Craft Green Lens of Power', level: 165, timeMs: 5800, xp: 210, inputs: { iron_bar: 6, heavy_powder: 4, heavy_leather: 4 }, output: { green_lens: 1 } },
      { id: 'eng_death_ray', section: 'Classic Gadgets & Gear', name: 'Assemble Gnomish Death Ray', level: 215, timeMs: 6800, xp: 310, inputs: { mithril_bar: 6, solid_stone: 4, heavy_powder: 4 }, output: { gnomish_death_ray: 1 } },
      { id: 'eng_dragonling', section: 'Classic Gadgets & Gear', name: 'Assemble Arcanite Dragonling', level: 270, timeMs: 8400, xp: 560, inputs: { arcanite_bar: 3, thorium_bar: 6, dense_powder: 4 }, output: { arcanite_dragonling: 1 } },
      { id: 'eng_disk', section: 'Classic Gadgets & Gear', name: 'Forge Force Reactive Disk', level: 285, timeMs: 9200, xp: 710, inputs: { arcanite_bar: 4, dark_iron_bar: 4, dense_powder: 6 }, output: { force_reactive_disk: 1 } },
      { id: 'eng_rifle', section: 'Classic Gadgets & Gear', name: 'Assemble Core Marksman Rifle', level: 295, timeMs: 9800, xp: 850, inputs: { arcanite_bar: 4, fiery_core: 2, dense_powder: 6 }, output: { core_marksman_rifle: 1 } },
    ],
  },

  alchemy: {
    id: 'alchemy',
    name: 'Alchemy',
    kind: 'crafting',
    icon: 'flask',
    color: '#a855f7',
    workoutTheme: 'Core, Conditioning & HIIT or any workout',
    actions: [
      { id: 'brew_lion', name: 'Brew Elixir of Lion\'s Strength', level: 1, timeMs: 3200, xp: 30, inputs: { peacebloom: 2, earthroot: 1 }, output: { elixir_lion_strength: 1 } },
      { id: 'brew_swiftness', name: 'Brew Swiftness Potion', level: 55, timeMs: 4000, xp: 68, inputs: { briarthorn: 2, silverleaf: 2 }, output: { swiftness_potion: 1 } },
      { id: 'brew_giants', name: 'Brew Elixir of Giants', level: 115, timeMs: 4800, xp: 140, inputs: { stranglekelp: 2, fadeleaf: 1 }, output: { elixir_giants: 1 } },
      { id: 'brew_giants_sun', name: 'Brew Potent Elixir of Giants', level: 175, timeMs: 5400, xp: 215, inputs: { sungrass: 2, stranglekelp: 2 }, output: { elixir_giants: 1 } },
      { id: 'transmute_arcanite', name: 'Transmute: Arcanite Bar', level: 235, timeMs: 6800, xp: 375, inputs: { thorium_bar: 1, arcane_crystal: 1 }, output: { arcanite_bar: 1 } },
      { id: 'brew_mongoose', name: 'Brew Elixir of the Mongoose', level: 265, timeMs: 6500, xp: 430, inputs: { dreamfoil: 2, plaguebloom: 2 }, output: { elixir_mongoose: 1 } },
      { id: 'brew_titans', name: 'Brew Flask of the Titans', level: 290, timeMs: 8500, xp: 710, inputs: { black_lotus: 1, stonescale_eel: 3, dreamfoil: 3 }, output: { flask_titans: 1 } },
    ],
  },

  enchanting: {
    id: 'enchanting',
    name: 'Enchanting',
    kind: 'crafting',
    isAuthenticEnchanting: true,
    icon: 'spark',
    color: '#60a5fa',
    workoutTheme: 'Wave Target Hits & 1RM Attempts or any workout',
    actions: [
      { id: 'enc_minor_health', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_minor_health', name: 'Enchant Chest: Minor Health', level: 1, timeMs: 3000, xp: 85, inputs: { strange_dust: 2 }, output: {} },
      { id: 'enc_minor_striking', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_minor_striking', name: 'Enchant Weapon: Minor Striking', level: 30, timeMs: 3500, xp: 155, inputs: { strange_dust: 3, lesser_magic_essence: 1 }, output: {} },
      { id: 'enc_fiery', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_fiery_weapon', name: 'Enchant Weapon: Fiery Weapon', level: 80, timeMs: 4200, xp: 380, inputs: { strange_dust: 4, vision_dust: 2, lesser_magic_essence: 2 }, output: {} },
      { id: 'enc_minor_speed', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_minor_speed', name: 'Enchant Boots: Minor Speed', level: 130, timeMs: 4600, xp: 580, inputs: { vision_dust: 4, greater_mystic_essence: 2 }, output: {} },
      { id: 'enc_haste_tool', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_haste_tool', name: 'Enchant Tool: Mithril Spurs & Haste', level: 185, timeMs: 5200, xp: 860, inputs: { vision_dust: 6, greater_mystic_essence: 3, large_brilliant_shard: 1 }, output: {} },
      { id: 'enc_greater_stats', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_greater_stats', name: 'Enchant Chest: Greater Stats', level: 240, timeMs: 6000, xp: 1450, inputs: { illusion_dust: 8, greater_eternal_essence: 3, large_brilliant_shard: 2 }, output: {} },
      { id: 'enc_crusader', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_crusader', name: 'Enchant Weapon: Crusader', level: 280, timeMs: 7000, xp: 2500, inputs: { illusion_dust: 10, greater_eternal_essence: 4, large_brilliant_shard: 4, righteous_orb: 2 }, output: {} },
    ],
  },

  // === SECONDARY PROFESSIONS (3) ===
  fishing: {
    id: 'fishing',
    name: 'Fishing',
    kind: 'secondary',
    icon: 'fish',
    color: '#38bdf8',
    workoutTheme: 'Endurance, Rowing, Cycling or any workout',
    actions: [
      { id: 'fish_smallfish', name: 'Elwynn Brook (Brilliant Smallfish)', level: 1, timeMs: 2900, xp: 20, output: { raw_smallfish: 1 } },
      { id: 'fish_snapper', name: 'Loch Modan (Longjaw Mud Snapper)', level: 50, timeMs: 3600, xp: 44, output: { raw_snapper: 1 } },
      { id: 'fish_deviate', name: 'Wailing Caverns Oasis (Deviate Fish)', level: 85, timeMs: 4200, xp: 72, output: { deviate_fish: 1 } },
      { id: 'fish_sagefish', name: 'Hillsbrad Coast (Greater Sagefish)', level: 135, timeMs: 4900, xp: 120, output: { raw_sagefish: 1 } },
      { id: 'fish_nightfin', name: 'Moonglade Lake (Nightfin Snapper)', level: 195, timeMs: 5900, xp: 205, output: { raw_nightfin: 1 } },
      { id: 'fish_stonescale', name: 'Azshara Bay (Stonescale Eel)', level: 240, timeMs: 7000, xp: 295, output: { stonescale_eel: 1 } },
      { id: 'fish_squid', name: 'Tanaris Deep Sea (Winter Squid)', level: 270, timeMs: 8200, xp: 410, output: { winter_squid: 1 } },
    ],
  },

  cooking: {
    id: 'cooking',
    name: 'Cooking',
    kind: 'secondary',
    icon: 'flame',
    color: '#f87171',
    workoutTheme: 'Full-Body Volume & Daily Quests or any workout',
    actions: [
      { id: 'cook_smallfish', name: 'Cook Brilliant Smallfish', level: 1, timeMs: 2600, xp: 24, inputs: { raw_smallfish: 2 }, output: { cooked_smallfish: 1 } },
      { id: 'cook_boar', name: 'Roast Boar Meat', level: 20, timeMs: 2800, xp: 34, inputs: { boar_meat: 2 }, output: { roasted_boar: 1 } },
      { id: 'cook_deviate', name: 'Cook Savory Deviate Delight', level: 75, timeMs: 3800, xp: 88, inputs: { deviate_fish: 1, earthroot: 1 }, output: { savory_deviate: 1 } },
      { id: 'cook_sagefish', name: 'Cook Sagefish Delight', level: 130, timeMs: 4600, xp: 155, inputs: { raw_sagefish: 2 }, output: { sagefish_delight: 1 } },
      { id: 'cook_wolf', name: 'Grill Tender Wolf Steak', level: 180, timeMs: 5200, xp: 225, inputs: { wolf_meat: 2 }, output: { wolf_steak: 1 } },
      { id: 'cook_nightfin', name: 'Simmer Nightfin Soup', level: 225, timeMs: 5800, xp: 295, inputs: { raw_nightfin: 2, sungrass: 1 }, output: { nightfin_soup: 1 } },
      { id: 'cook_squid', name: 'Grill Winter Squid (Agility BiS!)', level: 265, timeMs: 7200, xp: 470, inputs: { winter_squid: 2, dreamfoil: 1 }, output: { grilled_squid: 1 } },
      { id: 'cook_dumplings', name: 'Smoked Desert Dumplings (+Str BiS!)', level: 280, timeMs: 7800, xp: 560, inputs: { sandworm_meat: 2 }, output: { desert_dumplings: 1 } },
    ],
  },

  first_aid: {
    id: 'first_aid',
    name: 'First Aid',
    kind: 'secondary',
    icon: 'shield',
    color: '#fb7185',
    workoutTheme: 'Recovery, Stretching, Walks or any workout',
    actions: [
      { id: 'aid_linen', name: 'Craft Heavy Linen Bandage', level: 1, timeMs: 2400, xp: 26, inputs: { linen_cloth: 2 }, output: { linen_bandage: 1 } },
      { id: 'aid_wool', name: 'Craft Heavy Wool Bandage', level: 60, timeMs: 3000, xp: 72, inputs: { wool_cloth: 2 }, output: { wool_bandage: 1 } },
      { id: 'aid_silk', name: 'Craft Heavy Silk Bandage', level: 120, timeMs: 3800, xp: 145, inputs: { silk_cloth: 2 }, output: { silk_bandage: 1 } },
      { id: 'aid_mageweave', name: 'Craft Heavy Mageweave Bandage', level: 185, timeMs: 4600, xp: 245, inputs: { mageweave_cloth: 2 }, output: { mageweave_bandage: 1 } },
      { id: 'aid_runecloth', name: 'Craft Heavy Runecloth Bandage', level: 250, timeMs: 5600, xp: 420, inputs: { runecloth: 2 }, output: { runecloth_bandage: 1 } },
    ],
  },
};

export const GATHERING_PROFESSIONS = Object.values(PROFESSIONS).filter((p) => p.kind === 'gathering');
export const CRAFTING_PROFESSIONS = Object.values(PROFESSIONS).filter((p) => p.kind === 'crafting');
export const SECONDARY_PROFESSIONS = Object.values(PROFESSIONS).filter((p) => p.kind === 'secondary');
export const ALL_PROFESSIONS = Object.values(PROFESSIONS);
