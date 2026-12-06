// Classic WoW 1–300 Profession System with Trainer Tiers (75 / 150 / 225 / 300)
// - Mining includes Classic Smelting!
// - Enchanting is 100% Classic authentic: gain skill ONLY by Disenchanting Gear & directly Enchanting Equipped Gear!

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

export function xpForSkillLevel(level) {
  if (level <= 1) return 0;
  let total = 0;
  for (let l = 1; l < level; l++) {
    total += Math.floor(28 * Math.pow(l, 1.32) + 18 * l);
  }
  return total;
}

export function skillLevelFromXp(xp, cap = 300) {
  let lvl = 1;
  while (lvl < cap && xp >= xpForSkillLevel(lvl + 1)) {
    lvl++;
  }
  return lvl;
}

export const PROFESSIONS = {
  // === GATHERING ===
  mining: {
    id: 'mining',
    name: 'Mining',
    kind: 'gathering',
    icon: 'pickaxe',
    color: '#d4a373',
    workoutTheme: 'Pull & Hinge Lifts (Deadlifts, Rows, Curls) or any workout',
    actions: [
      { id: 'mine_copper', section: 'Mining Veins', name: 'Copper Vein', level: 1, timeMs: 3000, xp: 18, output: { copper_ore: 1 } },
      { id: 'mine_tin', section: 'Mining Veins', name: 'Tin Vein', level: 50, timeMs: 3600, xp: 34, output: { tin_ore: 1 } },
      { id: 'mine_silver', section: 'Mining Veins', name: 'Silver Vein', level: 75, timeMs: 4200, xp: 52, output: { silver_ore: 1 } },
      { id: 'mine_iron', section: 'Mining Veins', name: 'Iron Deposit', level: 100, timeMs: 4400, xp: 70, output: { iron_ore: 1 } },
      { id: 'mine_gold', section: 'Mining Veins', name: 'Gold Vein', level: 135, timeMs: 5000, xp: 96, output: { gold_ore: 1 } },
      { id: 'mine_mithril', section: 'Mining Veins', name: 'Mithril Deposit', level: 165, timeMs: 5400, xp: 135, output: { mithril_ore: 1 } },
      { id: 'mine_truesilver', section: 'Mining Veins', name: 'Truesilver Deposit', level: 205, timeMs: 6200, xp: 185, output: { truesilver_ore: 1 } },
      { id: 'mine_thorium', section: 'Mining Veins', name: 'Rich Thorium Vein (Arcane Crystal!)', level: 235, timeMs: 6800, xp: 245, output: { thorium_ore: 1 }, bonusDrop: { itemId: 'arcane_crystal', chance: 0.14 } },
      { id: 'mine_dark_iron', section: 'Mining Veins', name: 'Dark Iron Deposit (BRD)', level: 270, timeMs: 8000, xp: 340, output: { dark_iron_ore: 1 } },

      // Classic Smelting inside Mining
      { id: 'smelt_copper', section: 'Smelting Bars', name: 'Smelt Copper Bar', level: 1, timeMs: 2400, xp: 16, inputs: { copper_ore: 2 }, output: { copper_bar: 1 } },
      { id: 'smelt_bronze', section: 'Smelting Bars', name: 'Smelt Bronze Bar', level: 55, timeMs: 2800, xp: 36, inputs: { copper_ore: 1, tin_ore: 1 }, output: { bronze_bar: 1 } },
      { id: 'smelt_silver', section: 'Smelting Bars', name: 'Smelt Silver Bar', level: 75, timeMs: 3200, xp: 54, inputs: { silver_ore: 1 }, output: { silver_bar: 1 } },
      { id: 'smelt_iron', section: 'Smelting Bars', name: 'Smelt Iron Bar', level: 105, timeMs: 3500, xp: 76, inputs: { iron_ore: 2 }, output: { iron_bar: 1 } },
      { id: 'smelt_gold', section: 'Smelting Bars', name: 'Smelt Gold Bar', level: 140, timeMs: 4000, xp: 105, inputs: { gold_ore: 1 }, output: { gold_bar: 1 } },
      { id: 'smelt_mithril', section: 'Smelting Bars', name: 'Smelt Mithril Bar', level: 170, timeMs: 4400, xp: 145, inputs: { mithril_ore: 2 }, output: { mithril_bar: 1 } },
      { id: 'smelt_truesilver', section: 'Smelting Bars', name: 'Smelt Truesilver Bar', level: 210, timeMs: 5000, xp: 198, inputs: { truesilver_ore: 1 }, output: { truesilver_bar: 1 } },
      { id: 'smelt_thorium', section: 'Smelting Bars', name: 'Smelt Thorium Bar', level: 240, timeMs: 5400, xp: 265, inputs: { thorium_ore: 2 }, output: { thorium_bar: 1 } },
      { id: 'smelt_dark_iron', section: 'Smelting Bars', name: 'Smelt Dark Iron Bar (Black Forge)', level: 275, timeMs: 6800, xp: 390, inputs: { dark_iron_ore: 3 }, output: { dark_iron_bar: 1 } },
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
      { id: 'herb_peacebloom', name: 'Peacebloom', level: 1, timeMs: 2800, xp: 16, output: { peacebloom: 1 } },
      { id: 'herb_silverleaf', name: 'Silverleaf', level: 20, timeMs: 3100, xp: 24, output: { silverleaf: 1 } },
      { id: 'herb_earthroot', name: 'Earthroot', level: 45, timeMs: 3500, xp: 36, output: { earthroot: 1 } },
      { id: 'herb_briarthorn', name: 'Briarthorn', level: 70, timeMs: 4000, xp: 52, output: { briarthorn: 1 } },
      { id: 'herb_stranglekelp', name: 'Stranglekelp', level: 100, timeMs: 4500, xp: 74, output: { stranglekelp: 1 } },
      { id: 'herb_fadeleaf', name: 'Fadeleaf', level: 145, timeMs: 5000, xp: 112, output: { fadeleaf: 1 } },
      { id: 'herb_sungrass', name: 'Sungrass', level: 195, timeMs: 5800, xp: 175, output: { sungrass: 1 } },
      { id: 'herb_dreamfoil', name: 'Dreamfoil', level: 245, timeMs: 6600, xp: 260, output: { dreamfoil: 1 } },
      { id: 'herb_plaguebloom', name: 'Plaguebloom', level: 265, timeMs: 7200, xp: 315, output: { plaguebloom: 1 } },
      { id: 'herb_black_lotus', name: 'Black Lotus', level: 285, timeMs: 9200, xp: 450, output: { black_lotus: 1 } },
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
      { id: 'skin_light', name: 'Elwynn Wolves (Light Leather)', level: 1, timeMs: 3000, xp: 18, output: { light_leather: 1 } },
      { id: 'skin_medium', name: 'Barrens Lions (Medium Leather)', level: 65, timeMs: 3800, xp: 48, output: { medium_leather: 1 } },
      { id: 'skin_heavy', name: 'STV Raptors (Heavy Leather)', level: 120, timeMs: 4600, xp: 92, output: { heavy_leather: 1 } },
      { id: 'skin_thick', name: 'Feralas Yetis (Thick Leather)', level: 185, timeMs: 5600, xp: 165, output: { thick_leather: 1 } },
      { id: 'skin_rugged', name: 'Winterspring Bears (Rugged Leather)', level: 235, timeMs: 6500, xp: 245, output: { rugged_leather: 1 } },
      { id: 'skin_devilsaur', name: 'Un\'Goro Devilsaurs (Devilsaur Leather)', level: 265, timeMs: 7800, xp: 340, output: { devilsaur_leather: 1 } },
      { id: 'skin_dragonscale', name: 'Black Dragonflight (Black Dragonscale)', level: 285, timeMs: 9000, xp: 440, output: { black_dragonscale: 1 } },
    ],
  },

  fishing: {
    id: 'fishing',
    name: 'Fishing',
    kind: 'gathering',
    icon: 'fish',
    color: '#38bdf8',
    workoutTheme: 'Endurance, Rowing, Cycling or any workout',
    actions: [
      { id: 'fish_smallfish', name: 'Elwynn Brook (Brilliant Smallfish)', level: 1, timeMs: 2900, xp: 17, output: { raw_smallfish: 1 } },
      { id: 'fish_snapper', name: 'Loch Modan (Longjaw Mud Snapper)', level: 55, timeMs: 3600, xp: 40, output: { raw_snapper: 1 } },
      { id: 'fish_deviate', name: 'Wailing Caverns Oasis (Deviate Fish)', level: 85, timeMs: 4200, xp: 66, output: { deviate_fish: 1 } },
      { id: 'fish_sagefish', name: 'Hillsbrad Coast (Greater Sagefish)', level: 140, timeMs: 4900, xp: 110, output: { raw_sagefish: 1 } },
      { id: 'fish_nightfin', name: 'Moonglade Lake (Nightfin Snapper)', level: 205, timeMs: 5900, xp: 190, output: { raw_nightfin: 1 } },
      { id: 'fish_stonescale', name: 'Azshara Bay (Stonescale Eel)', level: 245, timeMs: 7000, xp: 280, output: { stonescale_eel: 1 } },
      { id: 'fish_squid', name: 'Tanaris Deep Sea (Winter Squid)', level: 275, timeMs: 8200, xp: 390, output: { winter_squid: 1 } },
    ],
  },

  // === CRAFTING ===
  blacksmithing: {
    id: 'blacksmithing',
    name: 'Blacksmithing',
    kind: 'crafting',
    icon: 'anvil',
    color: '#fb923c',
    workoutTheme: 'Heavy Press & Strength (Bench, OHP, Squat) or any workout',
    actions: [
      { id: 'forge_copper_sword', name: 'Forge Copper Shortsword', level: 1, timeMs: 3800, xp: 34, inputs: { copper_bar: 4 }, output: { copper_shortsword: 1 } },
      { id: 'forge_copper_vest', name: 'Forge Copper Chain Vest', level: 25, timeMs: 4200, xp: 46, inputs: { copper_bar: 5 }, output: { copper_chain_vest: 1 } },
      { id: 'forge_copper_tools', name: 'Forge Apprentice Gatherer\'s Kit', level: 35, timeMs: 4400, xp: 52, inputs: { copper_bar: 4, light_leather: 2 }, output: { copper_toolset: 1 } },
      { id: 'forge_bronze_hammer', name: 'Forge Bronze Warhammer', level: 75, timeMs: 5000, xp: 85, inputs: { bronze_bar: 6 }, output: { bronze_warhammer: 1 } },
      { id: 'forge_iron_helm', name: 'Forge Shining Iron Helm', level: 115, timeMs: 5600, xp: 125, inputs: { iron_bar: 6, silver_bar: 1 }, output: { iron_plate_helm: 1 } },
      { id: 'forge_iron_tools', name: 'Forge Journeyman Artisan Toolkit', level: 130, timeMs: 5800, xp: 145, inputs: { iron_bar: 6, medium_leather: 4 }, output: { iron_toolset: 1 } },
      { id: 'forge_mithril_bracers', name: 'Forge Mithril Scale Bracers', level: 185, timeMs: 6400, xp: 215, inputs: { mithril_bar: 6, heavy_leather: 2 }, output: { mithril_scale_bracers: 1 } },
      { id: 'forge_mithril_tools', name: 'Forge Expert Mithril Master Tools', level: 205, timeMs: 6800, xp: 265, inputs: { mithril_bar: 8, truesilver_bar: 2, thick_leather: 4 }, output: { mithril_toolset: 1 } },
      { id: 'forge_arcanite_reaper', name: 'Forge Arcanite Reaper', level: 265, timeMs: 8500, xp: 480, inputs: { arcanite_bar: 6, thorium_bar: 6, rugged_leather: 4 }, output: { arcanite_reaper: 1 } },
      { id: 'forge_lionheart', name: 'Forge Lionheart Helm', level: 280, timeMs: 9200, xp: 620, inputs: { thorium_bar: 12, arcanite_bar: 6, large_brilliant_shard: 2 }, output: { lionheart_helm: 1 } },
      { id: 'forge_arcanite_tools', name: 'Forge Artisan Arcanite Omni-Tools', level: 290, timeMs: 9600, xp: 740, inputs: { arcanite_bar: 5, dark_iron_bar: 4, devilsaur_leather: 4 }, output: { arcanite_toolset: 1 } },
      { id: 'forge_sulfuras', name: 'Forge Sulfuras, Hand of Ragnaros', level: 300, timeMs: 12000, xp: 1200, inputs: { dark_iron_bar: 10, arcanite_bar: 10, fiery_core: 5 }, output: { sulfuras: 1 } },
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
      { id: 'craft_leather_hood', name: 'Stitch Embossed Leather Hood', level: 1, timeMs: 3600, xp: 32, inputs: { light_leather: 4 }, output: { leather_helm_craft: 1 } },
      { id: 'craft_tough_gloves', name: 'Stitch Toughened Leather Gloves', level: 80, timeMs: 4600, xp: 88, inputs: { medium_leather: 6 }, output: { toughened_leather_gloves: 1 } },
      { id: 'craft_nightscape_boots', name: 'Craft Nightscape Boots', level: 155, timeMs: 5800, xp: 180, inputs: { thick_leather: 8, heavy_leather: 4 }, output: { nightscape_boots: 1 } },
      { id: 'craft_devilsaur_gloves', name: 'Craft Devilsaur Gauntlets', level: 265, timeMs: 7600, xp: 440, inputs: { devilsaur_leather: 6, rugged_leather: 6 }, output: { devilsaur_gauntlets: 1 } },
      { id: 'craft_devilsaur_legs', name: 'Craft Devilsaur Leggings', level: 280, timeMs: 8400, xp: 560, inputs: { devilsaur_leather: 10, rugged_leather: 8 }, output: { devilsaur_leggings: 1 } },
      { id: 'craft_dragon_shoulders', name: 'Craft Black Dragonscale Shoulders', level: 295, timeMs: 9200, xp: 720, inputs: { black_dragonscale: 8, rugged_leather: 8, fiery_core: 2 }, output: { black_dragonscale_shoulders: 1 } },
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
      { id: 'brew_lion', name: 'Brew Elixir of Lion\'s Strength', level: 1, timeMs: 3200, xp: 28, inputs: { peacebloom: 2, earthroot: 1 }, output: { elixir_lion_strength: 1 } },
      { id: 'brew_swiftness', name: 'Brew Swiftness Potion', level: 60, timeMs: 4000, xp: 62, inputs: { briarthorn: 2, silverleaf: 2 }, output: { swiftness_potion: 1 } },
      { id: 'brew_giants', name: 'Brew Elixir of Giants', level: 150, timeMs: 5200, xp: 165, inputs: { sungrass: 2, stranglekelp: 2 }, output: { elixir_giants: 1 } },
      { id: 'transmute_arcanite', name: 'Transmute: Arcanite Bar', level: 250, timeMs: 6800, xp: 360, inputs: { thorium_bar: 1, arcane_crystal: 1 }, output: { arcanite_bar: 1 } },
      { id: 'brew_mongoose', name: 'Brew Elixir of the Mongoose', level: 265, timeMs: 6500, xp: 390, inputs: { dreamfoil: 2, plaguebloom: 2 }, output: { elixir_mongoose: 1 } },
      { id: 'brew_titans', name: 'Brew Flask of the Titans', level: 295, timeMs: 8500, xp: 680, inputs: { black_lotus: 1, stonescale_eel: 3, dreamfoil: 3 }, output: { flask_titans: 1 } },
    ],
  },

  cooking: {
    id: 'cooking',
    name: 'Cooking',
    kind: 'crafting',
    icon: 'flame',
    color: '#f87171',
    workoutTheme: 'Full-Body Volume & Daily Quests or any workout',
    actions: [
      { id: 'cook_smallfish', name: 'Cook Brilliant Smallfish', level: 1, timeMs: 2600, xp: 22, inputs: { raw_smallfish: 2 }, output: { cooked_smallfish: 1 } },
      { id: 'cook_deviate', name: 'Cook Savory Deviate Delight', level: 85, timeMs: 3800, xp: 82, inputs: { deviate_fish: 1, earthroot: 1 }, output: { savory_deviate: 1 } },
      { id: 'cook_sagefish', name: 'Cook Sagefish Delight', level: 150, timeMs: 4600, xp: 155, inputs: { raw_sagefish: 2 }, output: { sagefish_delight: 1 } },
      { id: 'cook_nightfin', name: 'Simmer Nightfin Soup', level: 225, timeMs: 5800, xp: 280, inputs: { raw_nightfin: 2, sungrass: 1 }, output: { nightfin_soup: 1 } },
      { id: 'cook_squid', name: 'Grill Winter Squid (Classic Raid BiS!)', level: 275, timeMs: 7200, xp: 460, inputs: { winter_squid: 2, dreamfoil: 1 }, output: { grilled_squid: 1 } },
    ],
  },

  // === AUTHENTIC CLASSIC ENCHANTING (Disenchant Gear + Directly Enchant Your Equipped Gear!) ===
  enchanting: {
    id: 'enchanting',
    name: 'Enchanting',
    kind: 'crafting',
    isAuthenticEnchanting: true,
    icon: 'spark',
    color: '#60a5fa',
    workoutTheme: 'Wave Target Hits & 1RM Attempts or any workout',
    actions: [
      { id: 'enc_minor_health', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_minor_health', name: 'Enchant Chest: Minor Health', level: 1, timeMs: 3000, xp: 75, inputs: { strange_dust: 2 }, output: {} },
      { id: 'enc_minor_striking', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_minor_striking', name: 'Enchant Weapon: Minor Striking', level: 30, timeMs: 3500, xp: 135, inputs: { strange_dust: 3, lesser_magic_essence: 1 }, output: {} },
      { id: 'enc_fiery', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_fiery_weapon', name: 'Enchant Weapon: Fiery Weapon', level: 85, timeMs: 4200, xp: 340, inputs: { strange_dust: 4, vision_dust: 2, lesser_magic_essence: 2 }, output: {} },
      { id: 'enc_minor_speed', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_minor_speed', name: 'Enchant Boots: Minor Speed', level: 135, timeMs: 4600, xp: 520, inputs: { vision_dust: 4, greater_mystic_essence: 2 }, output: {} },
      { id: 'enc_haste_tool', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_haste_tool', name: 'Enchant Tool: Mithril Spurs & Haste', level: 185, timeMs: 5200, xp: 780, inputs: { vision_dust: 6, greater_mystic_essence: 3, large_brilliant_shard: 1 }, output: {} },
      { id: 'enc_greater_stats', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_greater_stats', name: 'Enchant Chest: Greater Stats', level: 245, timeMs: 6000, xp: 1350, inputs: { illusion_dust: 8, greater_eternal_essence: 3, large_brilliant_shard: 2 }, output: {} },
      { id: 'enc_crusader', section: 'Enchant Your Equipped Gear', isDirectEnchant: true, enchantItemId: 'enchant_crusader', name: 'Enchant Weapon: Crusader', level: 285, timeMs: 7000, xp: 2400, inputs: { illusion_dust: 10, greater_eternal_essence: 4, large_brilliant_shard: 4, righteous_orb: 2 }, output: {} },
    ],
  },
};

export const GATHERING_PROFESSIONS = Object.values(PROFESSIONS).filter((p) => p.kind === 'gathering');
export const CRAFTING_PROFESSIONS = Object.values(PROFESSIONS).filter((p) => p.kind === 'crafting');
export const ALL_PROFESSIONS = Object.values(PROFESSIONS);
