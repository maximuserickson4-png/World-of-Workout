// Classic WoW + Season of Discovery Item Registry (Every Item has a Classic WoW Icon URL + Offline SVG Fallback!)

const WH = 'https://wow.zamimg.com/images/wow/icons/large';

export const RARITY_META = {
  poor: { label: 'Poor', color: '#9d9d9d', order: 0 },
  common: { label: 'Common', color: '#f1f5f9', order: 1 },
  uncommon: { label: 'Uncommon', color: '#1eff00', order: 2 },
  rare: { label: 'Rare', color: '#2f9bff', order: 3 },
  epic: { label: 'Epic', color: '#c25eff', order: 4 },
  legendary: { label: 'Legendary', color: '#ff8c1a', order: 5 },
};

export const GEAR_SLOTS = [
  { key: 'head', label: 'Head', side: 'left', enchantable: true },
  { key: 'neck', label: 'Neck', side: 'left', enchantable: false },
  { key: 'shoulders', label: 'Shoulders', side: 'left', enchantable: true },
  { key: 'back', label: 'Back', side: 'left', enchantable: true },
  { key: 'chest', label: 'Chest', side: 'left', enchantable: true },
  { key: 'wrist', label: 'Wrist', side: 'left', enchantable: true },
  { key: 'hands', label: 'Hands', side: 'right', enchantable: true },
  { key: 'waist', label: 'Waist', side: 'right', enchantable: false },
  { key: 'legs', label: 'Legs', side: 'right', enchantable: true },
  { key: 'feet', label: 'Feet', side: 'right', enchantable: true },
  { key: 'finger1', label: 'Finger 1', side: 'right', enchantable: false },
  { key: 'finger2', label: 'Finger 2', side: 'right', enchantable: false },
  { key: 'trinket1', label: 'Trinket 1', side: 'right', enchantable: false },
  { key: 'trinket2', label: 'Trinket 2', side: 'right', enchantable: false },
  { key: 'mainHand', label: 'Main Hand', side: 'bottom', enchantable: true },
  { key: 'offHand', label: 'Off Hand', side: 'bottom', enchantable: false },
  { key: 'ranged', label: 'Ranged / Relic', side: 'bottom', enchantable: false },
  { key: 'tool', label: 'Profession Toolset', side: 'bottom', enchantable: true },
];

export const ITEMS = {
  // === MINING ORES, STONES & SMELTED BARS ===
  copper_ore: { id: 'copper_ore', name: 'Copper Ore', type: 'material', bankTab: 1, rarity: 'common', sell: 4, icon: `${WH}/inv_ore_copper_01.jpg`, desc: 'Mined in starter zones. Smelted into Copper Bars via Mining.' },
  tin_ore: { id: 'tin_ore', name: 'Tin Ore', type: 'material', bankTab: 1, rarity: 'common', sell: 7, icon: `${WH}/inv_ore_tin_01.jpg`, desc: 'Alloyed with Copper Ore to smelt Bronze Bars.' },
  silver_ore: { id: 'silver_ore', name: 'Silver Ore', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 16, icon: `${WH}/inv_stone_16.jpg`, desc: 'Rare vein prized by smiths and enchanters.' },
  iron_ore: { id: 'iron_ore', name: 'Iron Ore', type: 'material', bankTab: 1, rarity: 'common', sell: 14, icon: `${WH}/inv_ore_iron_01.jpg`, desc: 'Sturdy ore mined across Arathi & Thousand Needles.' },
  gold_ore: { id: 'gold_ore', name: 'Gold Ore', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 26, icon: `${WH}/inv_ore_copper_01.jpg`, desc: 'Precious gold vein.' },
  mithril_ore: { id: 'mithril_ore', name: 'Mithril Ore', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 28, icon: `${WH}/inv_ore_mithril_02.jpg`, desc: 'Silvery light metal from Badlands & Hinterlands.' },
  truesilver_ore: { id: 'truesilver_ore', name: 'Truesilver Ore', type: 'material', bankTab: 1, rarity: 'rare', sell: 48, icon: `${WH}/inv_ore_truesilver_01.jpg`, desc: 'Rare gleaming vein for masterwork arms.' },
  thorium_ore: { id: 'thorium_ore', name: 'Thorium Ore', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 46, icon: `${WH}/inv_ore_thorium_02.jpg`, desc: 'Endgame Classic ore from Un\'Goro and Winterspring.' },
  dark_iron_ore: { id: 'dark_iron_ore', name: 'Dark Iron Ore', type: 'material', bankTab: 1, rarity: 'rare', sell: 85, icon: `${WH}/inv_ore_mithril_01.jpg`, desc: 'Volcanic ore mined deep inside Blackrock Mountain.' },
  arcane_crystal: { id: 'arcane_crystal', name: 'Arcane Crystal', type: 'material', bankTab: 1, rarity: 'rare', sell: 140, icon: `${WH}/inv_misc_gem_topaz_01.jpg`, desc: 'Rare gem from Rich Thorium Veins. Transmuted into Arcanite.' },

  copper_bar: { id: 'copper_bar', name: 'Copper Bar', type: 'material', bankTab: 1, rarity: 'common', sell: 10, icon: `${WH}/inv_ingot_02.jpg`, desc: 'Smelted via Mining.' },
  bronze_bar: { id: 'bronze_bar', name: 'Bronze Bar', type: 'material', bankTab: 1, rarity: 'common', sell: 18, icon: `${WH}/inv_ingot_bronze.jpg`, desc: 'Smelted from Copper + Tin via Mining.' },
  silver_bar: { id: 'silver_bar', name: 'Silver Bar', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 34, icon: `${WH}/inv_ingot_01.jpg`, desc: 'Smelted Silver ingot.' },
  iron_bar: { id: 'iron_bar', name: 'Iron Bar', type: 'material', bankTab: 1, rarity: 'common', sell: 32, icon: `${WH}/inv_ingot_iron.jpg`, desc: 'Smelted Iron ingot.' },
  gold_bar: { id: 'gold_bar', name: 'Gold Bar', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 55, icon: `${WH}/inv_ingot_03.jpg`, desc: 'Smelted Gold ingot.' },
  mithril_bar: { id: 'mithril_bar', name: 'Mithril Bar', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 64, icon: `${WH}/inv_ingot_06.jpg`, desc: 'Smelted Mithril ingot.' },
  truesilver_bar: { id: 'truesilver_bar', name: 'Truesilver Bar', type: 'material', bankTab: 1, rarity: 'rare', sell: 110, icon: `${WH}/inv_ingot_08.jpg`, desc: 'Smelted Truesilver ingot.' },
  thorium_bar: { id: 'thorium_bar', name: 'Thorium Bar', type: 'material', bankTab: 1, rarity: 'rare', sell: 105, icon: `${WH}/inv_ingot_07.jpg`, desc: 'Smelted Thorium bar.' },
  dark_iron_bar: { id: 'dark_iron_bar', name: 'Dark Iron Bar', type: 'material', bankTab: 1, rarity: 'epic', sell: 210, icon: `${WH}/inv_ingot_mithril.jpg`, desc: 'Smelted at the Black Forge in Blackrock Depths.' },
  arcanite_bar: { id: 'arcanite_bar', name: 'Arcanite Bar', type: 'material', bankTab: 1, rarity: 'epic', sell: 280, icon: `${WH}/inv_misc_stonetablet_05.jpg`, desc: 'Transmuted from Thorium Bar + Arcane Crystal via Alchemy.' },

  // === CLASSIC MINING STONES (Used in Engineering & Blacksmithing!) ===
  rough_stone: { id: 'rough_stone', name: 'Rough Stone', type: 'material', bankTab: 1, rarity: 'common', sell: 2, icon: `${WH}/inv_stone_06.jpg`, desc: 'Side-drop from Copper Veins. Ground into Rough Blasting Powder.' },
  coarse_stone: { id: 'coarse_stone', name: 'Coarse Stone', type: 'material', bankTab: 1, rarity: 'common', sell: 5, icon: `${WH}/inv_stone_09.jpg`, desc: 'Side-drop from Tin & Silver Veins for Engineering.' },
  heavy_stone: { id: 'heavy_stone', name: 'Heavy Stone', type: 'material', bankTab: 1, rarity: 'common', sell: 11, icon: `${WH}/inv_stone_12.jpg`, desc: 'Side-drop from Iron & Gold Deposits.' },
  solid_stone: { id: 'solid_stone', name: 'Solid Stone', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 22, icon: `${WH}/inv_stone_10.jpg`, desc: 'Side-drop from Mithril & Truesilver Deposits.' },
  dense_stone: { id: 'dense_stone', name: 'Dense Stone', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 38, icon: `${WH}/inv_misc_stonetablet_07.jpg`, desc: 'Side-drop from Rich Thorium & Dark Iron Veins.' },

  // === CLASSIC CLOTHS & BOLTS (Dropped by Zone Mobs & Dungeons for Tailoring & First Aid!) ===
  linen_cloth: { id: 'linen_cloth', name: 'Linen Cloth', type: 'material', bankTab: 1, rarity: 'common', sell: 3, icon: `${WH}/inv_fabric_linen_01.jpg`, desc: 'Dropped by Lv. 1–20 Zone Mobs & starter Dungeons. Used in Tailoring & First Aid.' },
  wool_cloth: { id: 'wool_cloth', name: 'Wool Cloth', type: 'material', bankTab: 1, rarity: 'common', sell: 7, icon: `${WH}/inv_fabric_wool_01.jpg`, desc: 'Dropped by Lv. 15–30 Mobs & Dungeons.' },
  silk_cloth: { id: 'silk_cloth', name: 'Silk Cloth', type: 'material', bankTab: 1, rarity: 'common', sell: 14, icon: `${WH}/inv_fabric_silk_01.jpg`, desc: 'Dropped by Lv. 25–40 Mobs, Scarlet Monastery & STV.' },
  mageweave_cloth: { id: 'mageweave_cloth', name: 'Mageweave Cloth', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 24, icon: `${WH}/inv_fabric_mageweave_01.jpg`, desc: 'Dropped by Lv. 40–50 Mobs, Zul\'Farrak & Maraudon.' },
  runecloth: { id: 'runecloth', name: 'Runecloth', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 38, icon: `${WH}/inv_fabric_purplefire_01.jpg`, desc: 'Dropped by Lv. 50–60 Plaguelands Mobs, BRD, Stratholme & Scholomance.' },
  felcloth: { id: 'felcloth', name: 'Felcloth', type: 'material', bankTab: 1, rarity: 'rare', sell: 95, icon: `${WH}/inv_fabric_felrag.jpg`, desc: 'Dropped by Felwood Satyrs & high-level dungeons. Weaves into Mooncloth.' },
  bolt_linen: { id: 'bolt_linen', name: 'Bolt of Linen Cloth', type: 'material', bankTab: 1, rarity: 'common', sell: 7, icon: `${WH}/inv_fabric_linen_02.jpg`, desc: 'Woven from Linen Cloth via Tailoring.' },
  bolt_wool: { id: 'bolt_wool', name: 'Bolt of Woolen Cloth', type: 'material', bankTab: 1, rarity: 'common', sell: 18, icon: `${WH}/inv_fabric_wool_03.jpg`, desc: 'Woven from Wool Cloth via Tailoring.' },
  bolt_silk: { id: 'bolt_silk', name: 'Bolt of Silk Cloth', type: 'material', bankTab: 1, rarity: 'common', sell: 38, icon: `${WH}/inv_fabric_silk_03.jpg`, desc: 'Woven from Silk Cloth via Tailoring.' },
  bolt_mageweave: { id: 'bolt_mageweave', name: 'Bolt of Mageweave', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 68, icon: `${WH}/inv_fabric_mageweave_03.jpg`, desc: 'Woven from Mageweave Cloth via Tailoring.' },
  bolt_runecloth: { id: 'bolt_runecloth', name: 'Bolt of Runecloth', type: 'material', bankTab: 1, rarity: 'rare', sell: 120, icon: `${WH}/inv_fabric_purplefire_02.jpg`, desc: 'Woven from Runecloth via Tailoring.' },
  mooncloth: { id: 'mooncloth', name: 'Mooncloth', type: 'material', bankTab: 1, rarity: 'epic', sell: 240, icon: `${WH}/inv_fabric_moonrag_01.jpg`, desc: 'Purified Felcloth woven at a Moonwell for Artisan Tailoring.' },

  // === CLASSIC BEAST MEATS (Dropped by Outdoor Zone Mobs for Cooking!) ===
  boar_meat: { id: 'boar_meat', name: 'Chunk of Boar Meat', type: 'material', bankTab: 2, rarity: 'common', sell: 3, icon: `${WH}/inv_misc_food_14.jpg`, desc: 'Dropped by Elwynn & Durotar boars.' },
  wolf_meat: { id: 'wolf_meat', name: 'Tender Wolf Meat', type: 'material', bankTab: 2, rarity: 'uncommon', sell: 16, icon: `${WH}/inv_misc_food_14.jpg`, desc: 'Dropped by mid-level wolves & STV beasts.' },
  sandworm_meat: { id: 'sandworm_meat', name: 'Sandworm Meat', type: 'material', bankTab: 2, rarity: 'rare', sell: 65, icon: `${WH}/inv_misc_food_51.jpg`, desc: 'Endgame Silithus & Plaguelands drop for Smoked Desert Dumplings (+Strength!).' },

  // === ENGINEERING PARTS, GADGETS & GEAR ===
  rough_powder: { id: 'rough_powder', name: 'Rough Blasting Powder', type: 'material', bankTab: 1, rarity: 'common', sell: 5, icon: `${WH}/inv_misc_dust_01.jpg`, desc: 'Ground from Rough Stone in Engineering.' },
  heavy_powder: { id: 'heavy_powder', name: 'Heavy Blasting Powder', type: 'material', bankTab: 1, rarity: 'common', sell: 18, icon: `${WH}/inv_misc_dust_06.jpg`, desc: 'Ground from Heavy Stone in Engineering.' },
  dense_powder: { id: 'dense_powder', name: 'Dense Blasting Powder', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 45, icon: `${WH}/inv_misc_ammo_gunpowder_01.jpg`, desc: 'Ground from Dense Stone for Artisan Engineering.' },
  flying_tiger_goggles: { id: 'flying_tiger_goggles', name: 'Flying Tiger Goggles', type: 'gear', slot: 'head', bankTab: 3, rarity: 'uncommon', sell: 48, icon: `${WH}/inv_helmet_47.jpg`, stats: { raidPower: 18, idleSpeed: 0.06, critChance: 0.03 }, desc: 'Apprentice Engineering goggles.' },
  green_lens: { id: 'green_lens', name: 'Green Lens of Power', type: 'gear', slot: 'head', bankTab: 3, rarity: 'rare', sell: 240, icon: `${WH}/inv_helmet_44.jpg`, stats: { raidPower: 52, critChance: 0.07, idleSpeed: 0.08 }, desc: 'Expert Engineering Classic iconic lens.' },
  gnomish_death_ray: { id: 'gnomish_death_ray', name: 'Gnomish Death Ray', type: 'gear', slot: 'trinket1', bankTab: 3, rarity: 'rare', sell: 290, icon: `${WH}/inv_gizmo_08.jpg`, stats: { raidPower: 60, critChance: 0.08 }, desc: 'Classic Engineering burst trinket!' },
  arcanite_dragonling: { id: 'arcanite_dragonling', name: 'Arcanite Dragonling', type: 'gear', slot: 'trinket2', bankTab: 4, rarity: 'epic', sell: 720, icon: `${WH}/inv_misc_head_dragon_01.jpg`, stats: { raidPower: 94, critChance: 0.11, idleSpeed: 0.08 }, desc: 'Artisan Engineering mechanical flame-breath trinket!' },
  force_reactive_disk: { id: 'force_reactive_disk', name: 'Force Reactive Disk', type: 'gear', slot: 'offHand', bankTab: 4, rarity: 'epic', sell: 780, icon: `${WH}/inv_shield_12.jpg`, stats: { raidPower: 112, idleSpeed: 0.1, resourceSave: 0.08 }, desc: 'Legendary Artisan Engineering shield!' },
  core_marksman_rifle: { id: 'core_marksman_rifle', name: 'Core Marksman Rifle', type: 'gear', slot: 'ranged', bankTab: 4, rarity: 'epic', sell: 860, icon: `${WH}/inv_weapon_rifle_05.jpg`, stats: { raidPower: 108, critChance: 0.12 }, desc: 'Artisan Engineering Molten Core rifle!' },

  // === TAILORING CLASSIC GEAR ===
  linen_cloak: { id: 'linen_cloak', name: 'Linen Cloak', type: 'gear', slot: 'back', bankTab: 3, rarity: 'common', sell: 18, icon: `${WH}/inv_misc_cape_14.jpg`, stats: { raidPower: 8, xpBonus: 0.03 }, desc: 'Apprentice Tailoring cloak.' },
  azure_silk_cloak: { id: 'azure_silk_cloak', name: 'Azure Silk Cloak', type: 'gear', slot: 'back', bankTab: 3, rarity: 'uncommon', sell: 75, icon: `${WH}/inv_misc_cape_11.jpg`, stats: { raidPower: 22, xpBonus: 0.06, idleSpeed: 0.05 }, desc: 'Journeyman Tailoring silk cape.' },
  dreamweave_gloves: { id: 'dreamweave_gloves', name: 'Dreamweave Gloves', type: 'gear', slot: 'hands', bankTab: 3, rarity: 'rare', sell: 175, icon: `${WH}/inv_gauntlets_18.jpg`, stats: { raidPower: 40, xpBonus: 0.08, idleSpeed: 0.07 }, desc: 'Expert Tailoring spell-infused gloves.' },
  felcloth_gloves: { id: 'felcloth_gloves', name: 'Felcloth Gloves', type: 'gear', slot: 'hands', bankTab: 3, rarity: 'rare', sell: 340, icon: `${WH}/inv_gauntlets_19.jpg`, stats: { raidPower: 66, critChance: 0.08, xpBonus: 0.08 }, desc: 'Artisan Tailoring Felcloth gloves.' },
  robe_archmage: { id: 'robe_archmage', name: 'Robe of the Archmage', type: 'gear', slot: 'chest', bankTab: 4, rarity: 'epic', sell: 740, icon: `${WH}/inv_chest_cloth_38.jpg`, stats: { raidPower: 108, critChance: 0.1, xpBonus: 0.14, idleSpeed: 0.1 }, desc: 'Iconic Artisan Tailoring BoP Epic chestpiece!' },
  bloodvine_leggings: { id: 'bloodvine_leggings', name: 'Bloodvine Leggings', type: 'gear', slot: 'legs', bankTab: 4, rarity: 'rare', sell: 520, icon: `${WH}/inv_pants_cloth_14.jpg`, stats: { raidPower: 84, critChance: 0.12, idleSpeed: 0.08 }, desc: 'Classic ZG-era Tailoring BiS pants!' },

  // === FIRST AID BANDAGES & EXTRA COOKING MEALS ===
  linen_bandage: { id: 'linen_bandage', name: 'Heavy Linen Bandage', type: 'consumable', consumeSlot: 'bandage', bankTab: 2, rarity: 'common', sell: 6, icon: `${WH}/inv_misc_bandage_18.jpg`, durationMin: 60, effects: { idleSpeed: 0.08, raidPower: 8 }, desc: 'First Aid recovery buff: +8% Idle/Combat Speed & +8 Raid Power for 60 min.' },
  wool_bandage: { id: 'wool_bandage', name: 'Heavy Wool Bandage', type: 'consumable', consumeSlot: 'bandage', bankTab: 2, rarity: 'common', sell: 14, icon: `${WH}/inv_misc_bandage_17.jpg`, durationMin: 90, effects: { idleSpeed: 0.12, raidPower: 16 }, desc: '+12% Idle/Combat Speed & +16 Raid Power for 90 min.' },
  silk_bandage: { id: 'silk_bandage', name: 'Heavy Silk Bandage', type: 'consumable', consumeSlot: 'bandage', bankTab: 2, rarity: 'uncommon', sell: 28, icon: `${WH}/inv_misc_bandage_02.jpg`, durationMin: 120, effects: { idleSpeed: 0.16, raidPower: 28, xpBonus: 0.06 }, desc: '+16% Speed, +28 Raid Power & +6% XP for 2h.' },
  mageweave_bandage: { id: 'mageweave_bandage', name: 'Heavy Mageweave Bandage', type: 'consumable', consumeSlot: 'bandage', bankTab: 2, rarity: 'rare', sell: 52, icon: `${WH}/inv_misc_bandage_20.jpg`, durationMin: 180, effects: { idleSpeed: 0.22, raidPower: 46, xpBonus: 0.1 }, desc: '+22% Speed, +46 Raid Power & +10% XP for 3h.' },
  runecloth_bandage: { id: 'runecloth_bandage', name: 'Heavy Runecloth Bandage', type: 'consumable', consumeSlot: 'bandage', bankTab: 2, rarity: 'epic', sell: 95, icon: `${WH}/inv_misc_bandage_12.jpg`, durationMin: 240, effects: { idleSpeed: 0.28, raidPower: 74, critChance: 0.08, xpBonus: 0.12 }, desc: 'Artisan First Aid peak recovery buff lasting 4 hours!' },
  roasted_boar: { id: 'roasted_boar', name: 'Roasted Boar', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'common', sell: 9, icon: `${WH}/inv_misc_food_14.jpg`, durationMin: 90, effects: { raidPower: 12, idleSpeed: 0.08 }, desc: '+12 Raid Power & +8% Speed for 90 min.' },
  wolf_steak: { id: 'wolf_steak', name: 'Tender Wolf Steak', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'uncommon', sell: 38, icon: `${WH}/inv_misc_food_47.jpg`, durationMin: 180, effects: { raidPower: 34, idleSpeed: 0.14, xpBonus: 0.1 }, desc: '+34 Raid Power, +14% Speed & +10% XP for 3h.' },
  desert_dumplings: { id: 'desert_dumplings', name: 'Smoked Desert Dumplings', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'epic', sell: 165, icon: `${WH}/inv_misc_food_64.jpg`, durationMin: 360, effects: { raidPower: 98, critChance: 0.12, idleSpeed: 0.2, xpBonus: 0.16 }, desc: 'Classic +20 Strength melee Raid BiS food lasting 6 hours!' },

  // === CLASSIC HERBALISM ===
  peacebloom: { id: 'peacebloom', name: 'Peacebloom', type: 'material', bankTab: 2, rarity: 'common', sell: 4, icon: `${WH}/inv_misc_flower_02.jpg`, desc: 'Starter meadow flower.' },
  silverleaf: { id: 'silverleaf', name: 'Silverleaf', type: 'material', bankTab: 2, rarity: 'common', sell: 6, icon: `${WH}/inv_misc_herb_10.jpg`, desc: 'Silvery leaf growing near trees.' },
  earthroot: { id: 'earthroot', name: 'Earthroot', type: 'material', bankTab: 2, rarity: 'common', sell: 10, icon: `${WH}/inv_misc_herb_07.jpg`, desc: 'Hardy cliffside root.' },
  briarthorn: { id: 'briarthorn', name: 'Briarthorn', type: 'material', bankTab: 2, rarity: 'common', sell: 14, icon: `${WH}/inv_misc_root_01.jpg`, desc: 'Thorny herb brewed into speed & strength potions.' },
  stranglekelp: { id: 'stranglekelp', name: 'Stranglekelp', type: 'material', bankTab: 2, rarity: 'uncommon', sell: 20, icon: `${WH}/inv_misc_herb_11.jpg`, desc: 'Coastal sea-herb.' },
  fadeleaf: { id: 'fadeleaf', name: 'Fadeleaf', type: 'material', bankTab: 2, rarity: 'uncommon', sell: 28, icon: `${WH}/inv_misc_herb_12.jpg`, desc: 'Pale herb prized by Rogues and Alchemists.' },
  sungrass: { id: 'sungrass', name: 'Sungrass', type: 'material', bankTab: 2, rarity: 'uncommon', sell: 36, icon: `${WH}/inv_misc_herb_18.jpg`, desc: 'Radiant golden herb.' },
  dreamfoil: { id: 'dreamfoil', name: 'Dreamfoil', type: 'material', bankTab: 2, rarity: 'rare', sell: 55, icon: `${WH}/inv_misc_herb_dreamfoil.jpg`, desc: 'Endgame herb of Un\'Goro & Plaguelands.' },
  plaguebloom: { id: 'plaguebloom', name: 'Plaguebloom', type: 'material', bankTab: 2, rarity: 'rare', sell: 65, icon: `${WH}/inv_misc_herb_plaguebloom.jpg`, desc: 'Key reagent for Elixir of the Mongoose.' },
  black_lotus: { id: 'black_lotus', name: 'Black Lotus', type: 'material', bankTab: 2, rarity: 'epic', sell: 190, icon: `${WH}/inv_misc_herb_blacklotus.jpg`, desc: 'Legendary Classic herb required for Flask of the Titans.' },

  // === CLASSIC SKINNING ===
  light_leather: { id: 'light_leather', name: 'Light Leather', type: 'material', bankTab: 1, rarity: 'common', sell: 5, icon: `${WH}/inv_misc_leatherscrap_03.jpg`, desc: 'Skinned from young beasts.' },
  medium_leather: { id: 'medium_leather', name: 'Medium Leather', type: 'material', bankTab: 1, rarity: 'common', sell: 11, icon: `${WH}/inv_misc_leatherscrap_05.jpg`, desc: 'Supple mid-tier hide.' },
  heavy_leather: { id: 'heavy_leather', name: 'Heavy Leather', type: 'material', bankTab: 1, rarity: 'common', sell: 22, icon: `${WH}/inv_misc_leatherscrap_07.jpg`, desc: 'Thick hide from Stranglethorn Vale.' },
  thick_leather: { id: 'thick_leather', name: 'Thick Leather', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 36, icon: `${WH}/inv_misc_leatherscrap_08.jpg`, desc: 'Tough hide from Feralas & Hinterlands.' },
  rugged_leather: { id: 'rugged_leather', name: 'Rugged Leather', type: 'material', bankTab: 1, rarity: 'uncommon', sell: 52, icon: `${WH}/inv_misc_leatherscrap_02.jpg`, desc: 'Endgame Classic leather.' },
  devilsaur_leather: { id: 'devilsaur_leather', name: 'Devilsaur Leather', type: 'material', bankTab: 1, rarity: 'rare', sell: 125, icon: `${WH}/inv_misc_pelt_03.jpg`, desc: 'Skinned from Un\'Goro Devilsaurs.' },
  black_dragonscale: { id: 'black_dragonscale', name: 'Black Dragonscale', type: 'material', bankTab: 1, rarity: 'epic', sell: 165, icon: `${WH}/inv_misc_monsterscales_07.jpg`, desc: 'Fire-resistant scale from Blackrock & Onyxia.' },

  // === CLASSIC FISHING ===
  raw_smallfish: { id: 'raw_smallfish', name: 'Raw Brilliant Smallfish', type: 'material', bankTab: 2, rarity: 'common', sell: 4, icon: `${WH}/inv_misc_fish_08.jpg`, desc: 'Starter coastal catch.' },
  deviate_fish: { id: 'deviate_fish', name: 'Deviate Fish', type: 'material', bankTab: 2, rarity: 'uncommon', sell: 18, icon: `${WH}/inv_misc_monsterhead_01.jpg`, desc: 'Caught in Wailing Caverns oases!' },
  raw_snapper: { id: 'raw_snapper', name: 'Raw Longjaw Mud Snapper', type: 'material', bankTab: 2, rarity: 'common', sell: 10, icon: `${WH}/inv_misc_fish_32.jpg`, desc: 'Hearty river fish.' },
  raw_sagefish: { id: 'raw_sagefish', name: 'Raw Greater Sagefish', type: 'material', bankTab: 2, rarity: 'uncommon', sell: 24, icon: `${WH}/inv_misc_fish_21.jpg`, desc: 'Prized for focus and stamina.' },
  raw_nightfin: { id: 'raw_nightfin', name: 'Raw Nightfin Snapper', type: 'material', bankTab: 2, rarity: 'rare', sell: 45, icon: `${WH}/inv_misc_fish_23.jpg`, desc: 'Caught at dusk in Moonglade.' },
  stonescale_eel: { id: 'stonescale_eel', name: 'Stonescale Eel', type: 'material', bankTab: 2, rarity: 'rare', sell: 68, icon: `${WH}/inv_misc_fish_11.jpg`, desc: 'Key ingredient for Flask of the Titans.' },
  winter_squid: { id: 'winter_squid', name: 'Winter Squid', type: 'material', bankTab: 2, rarity: 'epic', sell: 95, icon: `${WH}/inv_misc_fish_13.jpg`, desc: 'Cooks Grilled Squid — iconic Classic Raid food.' },

  // === AUTHENTIC CLASSIC ENCHANTING MATS (Earned via Disenchanting Gear & Dungeon Drops!) ===
  strange_dust: { id: 'strange_dust', name: 'Strange Dust', type: 'material', bankTab: 3, rarity: 'common', sell: 12, icon: `${WH}/inv_enchant_duststrange.jpg`, desc: 'Obtained by disenchanting Common/Uncommon gear (Skill 1–75).' },
  lesser_magic_essence: { id: 'lesser_magic_essence', name: 'Lesser Magic Essence', type: 'material', bankTab: 3, rarity: 'uncommon', sell: 22, icon: `${WH}/inv_enchant_essencemagicsmall.jpg`, desc: 'Disenchanted from low-level weapons & armor.' },
  vision_dust: { id: 'vision_dust', name: 'Vision Dust', type: 'material', bankTab: 3, rarity: 'uncommon', sell: 28, icon: `${WH}/inv_enchant_dustvision.jpg`, desc: 'Mid-tier Classic enchanting dust from disenchanting.' },
  greater_mystic_essence: { id: 'greater_mystic_essence', name: 'Greater Mystic Essence', type: 'material', bankTab: 3, rarity: 'uncommon', sell: 44, icon: `${WH}/inv_enchant_essencemysticallarge.jpg`, desc: 'Disenchanted from Journeyman/Expert gear.' },
  illusion_dust: { id: 'illusion_dust', name: 'Illusion Dust', type: 'material', bankTab: 3, rarity: 'rare', sell: 55, icon: `${WH}/inv_enchant_dustillusion.jpg`, desc: 'Endgame Lv. 60 enchanting dust.' },
  greater_eternal_essence: { id: 'greater_eternal_essence', name: 'Greater Eternal Essence', type: 'material', bankTab: 3, rarity: 'rare', sell: 85, icon: `${WH}/inv_enchant_essenceeternallarge.jpg`, desc: 'Disenchanted from high-level Classic weapons & armor.' },
  large_brilliant_shard: { id: 'large_brilliant_shard', name: 'Large Brilliant Shard', type: 'material', bankTab: 3, rarity: 'rare', sell: 95, icon: `${WH}/inv_enchant_shardbrilliantlarge.jpg`, desc: 'Dropped by dungeon bosses & disenchanted Rare/Epic gear.' },
  righteous_orb: { id: 'righteous_orb', name: 'Righteous Orb', type: 'material', bankTab: 3, rarity: 'rare', sell: 160, icon: `${WH}/inv_misc_gem_pearl_03.jpg`, desc: 'Stratholme Live drop required for Enchant Weapon: Crusader.' },

  // === RAID REAGENTS & KEYS ===
  fiery_core: { id: 'fiery_core', name: 'Fiery Core', type: 'material', bankTab: 4, rarity: 'epic', sell: 220, icon: `${WH}/spell_fire_flamebolt.jpg`, desc: 'Molten Core raid crafting reagent.' },
  elementium_ore: { id: 'elementium_ore', name: 'Elementium Ingot', type: 'material', bankTab: 4, rarity: 'legendary', sell: 450, icon: `${WH}/inv_ingot_thorium.jpg`, desc: 'Blackwing Lair legendary bar.' },
  scarlet_insignia: { id: 'scarlet_insignia', name: 'Scarlet Enclave Seal', type: 'material', bankTab: 4, rarity: 'epic', sell: 320, icon: `${WH}/inv_jewelry_talisman_07.jpg`, desc: 'Season of Discovery Phase 8 Scarlet Enclave raid token.' },
  raid_key: { id: 'raid_key', name: 'Classic Raid Key', type: 'material', bankTab: 4, rarity: 'rare', sell: 0, icon: `${WH}/inv_misc_key_14.jpg`, desc: 'Earned from clearing Dungeons. Unlocks a Raid Boss strike outside Week 4 (Hero Lv. 25+).' },

  // === CLASSIC & SoD WEAPONS ===
  copper_shortsword: { id: 'copper_shortsword', name: 'Copper Shortsword', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'common', sell: 28, icon: `${WH}/inv_sword_04.jpg`, stats: { raidPower: 12, critChance: 0.02 }, desc: 'Your trusty starter blade.' },
  cruel_barb: { id: 'cruel_barb', name: 'Cruel Barb', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'rare', sell: 85, icon: `${WH}/inv_sword_17.jpg`, stats: { raidPower: 32, critChance: 0.04 }, desc: 'Edwin VanCleef\'s Deadmines saber.' },
  deadly_strike_hydra: { id: 'deadly_strike_hydra', name: 'Deadly Strike of the Hydra', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 210, icon: `${WH}/inv_sword_25.jpg`, stats: { raidPower: 58, critChance: 0.08, xpBonus: 0.05 }, desc: 'Season of Discovery Lv. 25 BFD Epic greatsword from Aku\'mai!' },
  automatic_crowd_pummeler: { id: 'automatic_crowd_pummeler', name: 'Automatic Crowd Pummeler', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 360, icon: `${WH}/inv_mace_11.jpg`, stats: { raidPower: 92, critChance: 0.1, idleSpeed: 0.08 }, desc: 'Season of Discovery Lv. 40 Gnomeregan Raid Epic mace!' },
  dragon_cry: { id: 'dragon_cry', name: 'Dragon\'s Cry', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 540, icon: `${WH}/inv_sword_36.jpg`, stats: { raidPower: 126, critChance: 0.12, xpBonus: 0.06 }, desc: 'Season of Discovery Lv. 50 Sunken Temple Raid Epic blade!' },
  meteor_shard: { id: 'meteor_shard', name: 'Meteor Shard', type: 'gear', slot: 'offHand', bankTab: 3, rarity: 'rare', sell: 80, icon: `${WH}/inv_weapon_shortblade_04.jpg`, stats: { raidPower: 22, critChance: 0.05 }, desc: 'Archmage Arugal drop from Shadowfang Keep.' },
  whirlwind_axe: { id: 'whirlwind_axe', name: 'Whirlwind Axe', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'rare', sell: 175, icon: `${WH}/inv_axe_02.jpg`, stats: { raidPower: 58, critChance: 0.07 }, desc: 'Iconic Level 30 Warrior greataxe.' },
  ravager_axe: { id: 'ravager_axe', name: 'Ravager', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'rare', sell: 210, icon: `${WH}/inv_axe_17.jpg`, stats: { raidPower: 68, critChance: 0.08, xpBonus: 0.04 }, desc: 'Herod\'s whirlwind poleaxe from Scarlet Monastery.' },
  dal_rend_mh: { id: 'dal_rend_mh', name: 'Dal\'Rend\'s Sacred Charge', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'rare', sell: 340, icon: `${WH}/inv_sword_43.jpg`, stats: { raidPower: 96, critChance: 0.1 }, desc: 'UBRS pre-raid BiS blade.' },
  dal_rend_oh: { id: 'dal_rend_oh', name: 'Dal\'Rend\'s Tribal Guardian', type: 'gear', slot: 'offHand', bankTab: 3, rarity: 'rare', sell: 310, icon: `${WH}/inv_sword_40.jpg`, stats: { raidPower: 65, critChance: 0.06, idleSpeed: 0.06 }, desc: 'UBRS paired off-hand blade.' },
  ironfoe: { id: 'ironfoe', name: 'Ironfoe', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'epic', sell: 520, icon: `${WH}/inv_hammer_07.jpg`, stats: { raidPower: 122, critChance: 0.12, xpBonus: 0.06 }, desc: 'Ultra-rare epic mace from Emperor Thaurissan in BRD!' },
  arcanite_reaper: { id: 'arcanite_reaper', name: 'Arcanite Reaper', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'rare', sell: 460, icon: `${WH}/inv_axe_09.jpg`, stats: { raidPower: 118, critChance: 0.11 }, desc: 'ARCANITE REAPER HOOOO!' },
  viskag: { id: 'viskag', name: 'Vis\'kag the Bloodletter', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 750, icon: `${WH}/inv_sword_18.jpg`, stats: { raidPower: 158, critChance: 0.14 }, desc: 'Dropped by Onyxia in Onyxia\'s Lair.' },
  bonereavers_edge: { id: 'bonereavers_edge', name: 'Bonereaver\'s Edge', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 880, icon: `${WH}/inv_sword_12.jpg`, stats: { raidPower: 185, critChance: 0.15, xpBonus: 0.08 }, desc: 'Dropped by Ragnaros in Molten Core.' },
  ashkandi: { id: 'ashkandi', name: 'Ashkandi, Greatsword of the Brotherhood', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 1100, icon: `${WH}/inv_sword_50.jpg`, stats: { raidPower: 220, critChance: 0.16, xpBonus: 0.1 }, desc: 'Dropped by Nefarian in Blackwing Lair.' },
  sulfuras: { id: 'sulfuras', name: 'Sulfuras, Hand of Ragnaros', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'legendary', sell: 2400, icon: `${WH}/inv_hammer_unique_sulfuras.jpg`, stats: { raidPower: 290, critChance: 0.2, xpBonus: 0.14, idleSpeed: 0.08 }, desc: 'Legendary Firelord hammer forged with Fiery Cores & Arcanite.' },
  thunderfury: { id: 'thunderfury', name: 'Thunderfury, Blessed Blade of the Windseeker', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'legendary', sell: 2800, icon: `${WH}/inv_sword_39.jpg`, stats: { raidPower: 310, critChance: 0.22, idleSpeed: 0.15, xpBonus: 0.15 }, desc: 'Did someone say [Thunderfury, Blessed Blade of the Windseeker]?' },
  might_of_menethil: { id: 'might_of_menethil', name: 'Might of Menethil', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 1950, icon: `${WH}/inv_mace_25.jpg`, stats: { raidPower: 275, critChance: 0.19, xpBonus: 0.12 }, desc: 'Dropped by Kel\'Thuzad in Naxxramas.' },
  corrupted_ashbringer: { id: 'corrupted_ashbringer', name: 'Ashbringer, Light of the Enclave', type: 'gear', slot: 'mainHand', bankTab: 4, rarity: 'legendary', sell: 3600, icon: `${WH}/inv_sword_48.jpg`, stats: { raidPower: 360, critChance: 0.25, idleSpeed: 0.18, xpBonus: 0.2, resourceSave: 0.12 }, desc: 'Season of Discovery Phase 8 Scarlet Enclave mythic weapon!' },

  // === OFF-HANDS & RANGED ===
  aegis_scarlet: { id: 'aegis_scarlet', name: 'Aegis of the Scarlet Commander', type: 'gear', slot: 'offHand', bankTab: 3, rarity: 'rare', sell: 150, icon: `${WH}/inv_shield_19.jpg`, stats: { raidPower: 36, resourceSave: 0.05 }, desc: 'Scarlet Monastery Cathedral shield.' },
  draconian_deflector: { id: 'draconian_deflector', name: 'Draconian Deflector', type: 'gear', slot: 'offHand', bankTab: 3, rarity: 'rare', sell: 280, icon: `${WH}/inv_shield_05.jpg`, stats: { raidPower: 58, idleSpeed: 0.06, resourceSave: 0.06 }, desc: 'General Drakkisath shield from UBRS.' },
  maladath: { id: 'maladath', name: 'Maladath, Runed Blade of the Black Flight', type: 'gear', slot: 'offHand', bankTab: 4, rarity: 'epic', sell: 920, icon: `${WH}/inv_sword_49.jpg`, stats: { raidPower: 135, critChance: 0.11, idleSpeed: 0.08 }, desc: 'Blackwing Lair off-hand from Broodlord Lashlayer.' },
  venomstrike: { id: 'venomstrike', name: 'Venomstrike', type: 'gear', slot: 'ranged', bankTab: 3, rarity: 'rare', sell: 70, icon: `${WH}/inv_weapon_bow_04.jpg`, stats: { raidPower: 18, critChance: 0.03 }, desc: 'Wailing Caverns bow.' },
  satyr_bow: { id: 'satyr_bow', name: 'Satyr\'s Bow', type: 'gear', slot: 'ranged', bankTab: 3, rarity: 'rare', sell: 240, icon: `${WH}/inv_weapon_bow_08.jpg`, stats: { raidPower: 46, critChance: 0.06 }, desc: 'Dire Maul East pre-raid bow.' },
  striker_mark: { id: 'striker_mark', name: 'Striker\'s Mark', type: 'gear', slot: 'ranged', bankTab: 4, rarity: 'epic', sell: 680, icon: `${WH}/inv_weapon_bow_08.jpg`, stats: { raidPower: 82, critChance: 0.09 }, desc: 'Molten Core ranged BiS from Magmadar.' },
  ashjrethul: { id: 'ashjrethul', name: 'Ashjre\'thul, Crossbow of Smiting', type: 'gear', slot: 'ranged', bankTab: 4, rarity: 'epic', sell: 1050, icon: `${WH}/inv_weapon_crossbow_09.jpg`, stats: { raidPower: 118, critChance: 0.12 }, desc: 'Chromaggus drop from Blackwing Lair.' },

  // === ARMOR & JEWELRY (16 SLOTS) ===
  mask_unforgiven: { id: 'mask_unforgiven', name: 'Mask of the Unforgiven', type: 'gear', slot: 'head', bankTab: 3, rarity: 'rare', sell: 220, icon: `${WH}/inv_misc_bandana_01.jpg`, stats: { raidPower: 42, critChance: 0.06 }, desc: 'Stratholme pre-raid BiS mask.' },
  lionheart_helm: { id: 'lionheart_helm', name: 'Lionheart Helm', type: 'gear', slot: 'head', bankTab: 3, rarity: 'epic', sell: 680, icon: `${WH}/inv_helmet_36.jpg`, stats: { raidPower: 86, critChance: 0.1, xpBonus: 0.06 }, desc: 'Artisan Blacksmithing Classic BiS helm.' },
  crown_destruction: { id: 'crown_destruction', name: 'Crown of Destruction', type: 'gear', slot: 'head', bankTab: 4, rarity: 'epic', sell: 840, icon: `${WH}/inv_crown_02.jpg`, stats: { raidPower: 105, critChance: 0.12 }, desc: 'Dropped by Ragnaros in Molten Core.' },

  mark_fordring: { id: 'mark_fordring', name: 'Mark of Fordring', type: 'gear', slot: 'neck', bankTab: 3, rarity: 'rare', sell: 190, icon: `${WH}/inv_jewelry_talisman_07.jpg`, stats: { raidPower: 34, critChance: 0.04 }, desc: 'Tirion Fordring quest neck.' },
  onyxia_pendant: { id: 'onyxia_pendant', name: 'Onyxia Tooth Pendant', type: 'gear', slot: 'neck', bankTab: 4, rarity: 'epic', sell: 620, icon: `${WH}/inv_jewelry_necklace_09.jpg`, stats: { raidPower: 68, critChance: 0.08, xpBonus: 0.06 }, desc: 'Head of Onyxia quest reward.' },
  prestors_talisman: { id: 'prestors_talisman', name: 'Prestor\'s Talisman of Connivery', type: 'gear', slot: 'neck', bankTab: 4, rarity: 'epic', sell: 820, icon: `${WH}/inv_jewelry_necklace_17.jpg`, stats: { raidPower: 88, critChance: 0.1, idleSpeed: 0.08 }, desc: 'Dropped by Nefarian in Blackwing Lair.' },

  herods_shoulder: { id: 'herods_shoulder', name: 'Herod\'s Shoulder', type: 'gear', slot: 'shoulders', bankTab: 3, rarity: 'rare', sell: 155, icon: `${WH}/inv_shoulder_01.jpg`, stats: { raidPower: 32, critChance: 0.04 }, desc: 'Scarlet Monastery Armory icon.' },
  truestrike_shoulders: { id: 'truestrike_shoulders', name: 'Truestrike Shoulders', type: 'gear', slot: 'shoulders', bankTab: 3, rarity: 'rare', sell: 270, icon: `${WH}/inv_shoulder_13.jpg`, stats: { raidPower: 52, critChance: 0.06, idleSpeed: 0.05 }, desc: 'UBRS pre-raid BiS shoulders.' },
  drake_talon_pauldrons: { id: 'drake_talon_pauldrons', name: 'Drake Talon Pauldrons', type: 'gear', slot: 'shoulders', bankTab: 4, rarity: 'epic', sell: 780, icon: `${WH}/inv_shoulder_11.jpg`, stats: { raidPower: 94, critChance: 0.09 }, desc: 'Blackwing Lair epic shoulders.' },

  cape_black_baron: { id: 'cape_black_baron', name: 'Cape of the Black Baron', type: 'gear', slot: 'back', bankTab: 3, rarity: 'rare', sell: 250, icon: `${WH}/inv_misc_cape_20.jpg`, stats: { raidPower: 42, idleSpeed: 0.07 }, desc: 'Baron Rivendare drop from Stratholme.' },
  cloak_firemaw: { id: 'cloak_firemaw', name: 'Cloak of Firemaw', type: 'gear', slot: 'back', bankTab: 4, rarity: 'epic', sell: 640, icon: `${WH}/inv_misc_cape_18.jpg`, stats: { raidPower: 74, critChance: 0.06, idleSpeed: 0.08 }, desc: 'Firemaw drop from Blackwing Lair.' },

  tunic_westfall: { id: 'tunic_westfall', name: 'Tunic of Westfall', type: 'gear', slot: 'chest', bankTab: 3, rarity: 'rare', sell: 75, icon: `${WH}/inv_chest_leather_09.jpg`, stats: { raidPower: 24, idleSpeed: 0.05 }, desc: 'Deadmines quest chest.' },
  robes_arugal: { id: 'robes_arugal', name: 'Robes of Arugal', type: 'gear', slot: 'chest', bankTab: 3, rarity: 'rare', sell: 95, icon: `${WH}/inv_chest_cloth_23.jpg`, stats: { raidPower: 28, xpBonus: 0.06 }, desc: 'Shadowfang Keep classic drop.' },
  savage_gladiator: { id: 'savage_gladiator', name: 'Savage Gladiator Chain', type: 'gear', slot: 'chest', bankTab: 3, rarity: 'epic', sell: 580, icon: `${WH}/inv_chest_chain_15.jpg`, stats: { raidPower: 92, critChance: 0.1 }, desc: 'Legendary BRD Arena chestpiece!' },
  cadaverous_armor: { id: 'cadaverous_armor', name: 'Cadaverous Armor', type: 'gear', slot: 'chest', bankTab: 3, rarity: 'rare', sell: 290, icon: `${WH}/inv_chest_leather_05.jpg`, stats: { raidPower: 64, idleSpeed: 0.06 }, desc: 'Scholomance pre-raid BiS chest.' },
  breastplate_annihilation: { id: 'breastplate_annihilation', name: 'Breastplate of Annihilation', type: 'gear', slot: 'chest', bankTab: 4, rarity: 'epic', sell: 1120, icon: `${WH}/inv_chest_plate04.jpg`, stats: { raidPower: 138, critChance: 0.11, xpBonus: 0.08 }, desc: 'AQ40 chestplate from Prophet Skeram.' },

  blackmist_armguards: { id: 'blackmist_armguards', name: 'Blackmist Armguards', type: 'gear', slot: 'wrist', bankTab: 3, rarity: 'rare', sell: 185, icon: `${WH}/inv_bracer_07.jpg`, stats: { raidPower: 32, critChance: 0.04 }, desc: 'UBRS pre-raid wrists.' },
  wristguards_stability: { id: 'wristguards_stability', name: 'Wristguards of Stability', type: 'gear', slot: 'wrist', bankTab: 4, rarity: 'epic', sell: 540, icon: `${WH}/inv_bracer_17.jpg`, stats: { raidPower: 62, idleSpeed: 0.06 }, desc: 'Molten Core epic bracers.' },

  devilsaur_gauntlets: { id: 'devilsaur_gauntlets', name: 'Devilsaur Gauntlets', type: 'gear', slot: 'hands', bankTab: 3, rarity: 'rare', sell: 320, icon: `${WH}/inv_gauntlets_26.jpg`, stats: { raidPower: 56, critChance: 0.08, idleSpeed: 0.06 }, desc: 'Artisan Leatherworking pre-raid BiS gloves!' },
  edgemasters_handguards: { id: 'edgemasters_handguards', name: 'Edgemaster\'s Handguards', type: 'gear', slot: 'hands', bankTab: 4, rarity: 'epic', sell: 980, icon: `${WH}/inv_gauntlets_30.jpg`, stats: { raidPower: 88, critChance: 0.12, resourceSave: 0.08 }, desc: 'Fabled Classic world-drop mail gauntlets.' },

  omokk_girth: { id: 'omokk_girth', name: 'Omokk\'s Girth Restrainer', type: 'gear', slot: 'waist', bankTab: 3, rarity: 'rare', sell: 190, icon: `${WH}/inv_belt_13.jpg`, stats: { raidPower: 36, critChance: 0.04 }, desc: 'LBRS classic belt.' },
  onslaught_girdle: { id: 'onslaught_girdle', name: 'Onslaught Girdle', type: 'gear', slot: 'waist', bankTab: 4, rarity: 'epic', sell: 820, icon: `${WH}/inv_belt_29.jpg`, stats: { raidPower: 86, critChance: 0.09 }, desc: 'Ragnaros BiS belt from Molten Core.' },

  leggings_fang: { id: 'leggings_fang', name: 'Leggings of the Fang', type: 'gear', slot: 'legs', bankTab: 3, rarity: 'rare', sell: 68, icon: `${WH}/inv_pants_02.jpg`, stats: { raidPower: 22, idleSpeed: 0.04 }, desc: 'Wailing Caverns classic legs.' },
  devilsaur_leggings: { id: 'devilsaur_leggings', name: 'Devilsaur Leggings', type: 'gear', slot: 'legs', bankTab: 3, rarity: 'rare', sell: 360, icon: `${WH}/inv_pants_wolf.jpg`, stats: { raidPower: 68, critChance: 0.08, idleSpeed: 0.06 }, desc: 'Artisan Leatherworking classic legs.' },
  cloudkeeper_legplates: { id: 'cloudkeeper_legplates', name: 'Cloudkeeper Legplates', type: 'gear', slot: 'legs', bankTab: 4, rarity: 'epic', sell: 1100, icon: `${WH}/inv_pants_04.jpg`, stats: { raidPower: 112, critChance: 0.1, xpBonus: 0.08 }, desc: 'Iconic Classic epic legplates.' },

  bloodmail_boots: { id: 'bloodmail_boots', name: 'Bloodmail Boots', type: 'gear', slot: 'feet', bankTab: 3, rarity: 'rare', sell: 230, icon: `${WH}/inv_boots_01.jpg`, stats: { raidPower: 42, idleSpeed: 0.07 }, desc: 'Scholomance classic dungeon boots.' },
  chromatic_boots: { id: 'chromatic_boots', name: 'Chromatic Boots', type: 'gear', slot: 'feet', bankTab: 4, rarity: 'epic', sell: 780, icon: `${WH}/inv_boots_plate_09.jpg`, stats: { raidPower: 84, critChance: 0.07, idleSpeed: 0.09 }, desc: 'Chromaggus drop from Blackwing Lair.' },

  blackstone_ring: { id: 'blackstone_ring', name: 'Blackstone Ring', type: 'gear', slot: 'finger1', bankTab: 3, rarity: 'rare', sell: 220, icon: `${WH}/inv_jewelry_ring_35.jpg`, stats: { raidPower: 38, critChance: 0.05 }, desc: 'Princess Theradras drop from Maraudon.' },
  tarnished_elven_ring: { id: 'tarnished_elven_ring', name: 'Tarnished Elven Ring', type: 'gear', slot: 'finger2', bankTab: 3, rarity: 'rare', sell: 260, icon: `${WH}/inv_jewelry_ring_13.jpg`, stats: { raidPower: 42, critChance: 0.05, idleSpeed: 0.05 }, desc: 'Dire Maul Tribute ring.' },
  band_accuria: { id: 'band_accuria', name: 'Band of Accuria', type: 'gear', slot: 'finger1', bankTab: 4, rarity: 'epic', sell: 840, icon: `${WH}/inv_jewelry_ring_15.jpg`, stats: { raidPower: 76, critChance: 0.09 }, desc: 'Ragnaros drop from Molten Core.' },
  quick_strike_ring: { id: 'quick_strike_ring', name: 'Quick Strike Ring', type: 'gear', slot: 'finger2', bankTab: 4, rarity: 'epic', sell: 790, icon: `${WH}/inv_jewelry_ring_07.jpg`, stats: { raidPower: 72, critChance: 0.08, idleSpeed: 0.07 }, desc: 'Molten Core melee BiS ring.' },

  hand_of_justice: { id: 'hand_of_justice', name: 'Hand of Justice', type: 'gear', slot: 'trinket1', bankTab: 3, rarity: 'rare', sell: 380, icon: `${WH}/inv_jewelry_talisman_01.jpg`, stats: { raidPower: 52, critChance: 0.09 }, desc: 'Iconic BRD trinket!' },
  blackhands_breadth: { id: 'blackhands_breadth', name: 'Blackhand\'s Breadth', type: 'gear', slot: 'trinket2', bankTab: 3, rarity: 'rare', sell: 340, icon: `${WH}/inv_misc_armorkit_09.jpg`, stats: { raidPower: 46, critChance: 0.08, xpBonus: 0.05 }, desc: 'UBRS General Drakkisath trinket.' },
  drake_fang_talisman: { id: 'drake_fang_talisman', name: 'Drake Fang Talisman', type: 'gear', slot: 'trinket1', bankTab: 4, rarity: 'epic', sell: 1150, icon: `${WH}/inv_misc_bone_06.jpg`, stats: { raidPower: 98, critChance: 0.12, idleSpeed: 0.08 }, desc: 'Legendary BWL trinket from Ebonroc.' },
  slayers_crest: { id: 'slayers_crest', name: 'Slayer\'s Crest', type: 'gear', slot: 'trinket2', bankTab: 4, rarity: 'epic', sell: 1450, icon: `${WH}/inv_trinket_naxxramas03.jpg`, stats: { raidPower: 135, critChance: 0.13 }, desc: 'Dropped by Sapphiron in Naxxramas.' },
  scarlet_insignia_trinket: { id: 'scarlet_insignia_trinket', name: 'Insignia of the Scarlet Crusade', type: 'gear', slot: 'trinket2', bankTab: 4, rarity: 'epic', sell: 1650, icon: `${WH}/inv_jewelry_talisman_08.jpg`, stats: { raidPower: 155, critChance: 0.15, idleSpeed: 0.12 }, desc: 'Season of Discovery Scarlet Enclave Raid BiS Trinket!' },

  // === CRAFTED GEAR & TOOLS ===
  copper_chain_vest: { id: 'copper_chain_vest', name: 'Copper Chain Vest', type: 'gear', slot: 'chest', bankTab: 3, rarity: 'common', sell: 35, icon: `${WH}/inv_chest_chain.jpg`, stats: { raidPower: 14, xpBonus: 0.03 }, desc: 'Apprentice Blacksmithing chestpiece.' },
  bronze_warhammer: { id: 'bronze_warhammer', name: 'Bronze Warhammer', type: 'gear', slot: 'mainHand', bankTab: 3, rarity: 'uncommon', sell: 68, icon: `${WH}/inv_hammer_18.jpg`, stats: { raidPower: 28, critChance: 0.04 }, desc: 'Journeyman Blacksmithing weapon.' },
  iron_plate_helm: { id: 'iron_plate_helm', name: 'Shining Iron Helm', type: 'gear', slot: 'head', bankTab: 3, rarity: 'uncommon', sell: 115, icon: `${WH}/inv_helmet_03.jpg`, stats: { raidPower: 26, critChance: 0.03 }, desc: 'Expert Blacksmithing helm.' },
  mithril_scale_bracers: { id: 'mithril_scale_bracers', name: 'Mithril Scale Bracers', type: 'gear', slot: 'wrist', bankTab: 3, rarity: 'uncommon', sell: 140, icon: `${WH}/inv_bracer_03.jpg`, stats: { raidPower: 26, resourceSave: 0.04 }, desc: 'Tempered Mithril bracers.' },
  leather_helm_craft: { id: 'leather_helm_craft', name: 'Embossed Leather Hood', type: 'gear', slot: 'head', bankTab: 3, rarity: 'common', sell: 32, icon: `${WH}/inv_helmet_41.jpg`, stats: { raidPower: 10, idleSpeed: 0.05 }, desc: 'Apprentice Leatherworking hood.' },
  toughened_leather_gloves: { id: 'toughened_leather_gloves', name: 'Toughened Leather Gloves', type: 'gear', slot: 'hands', bankTab: 3, rarity: 'uncommon', sell: 75, icon: `${WH}/inv_gauntlets_05.jpg`, stats: { raidPower: 20, idleSpeed: 0.08 }, desc: 'Improves grip and idle speed.' },
  nightscape_boots: { id: 'nightscape_boots', name: 'Nightscape Boots', type: 'gear', slot: 'feet', bankTab: 3, rarity: 'uncommon', sell: 120, icon: `${WH}/inv_boots_05.jpg`, stats: { raidPower: 28, idleSpeed: 0.1 }, desc: 'Expert Leatherworking boots.' },
  black_dragonscale_shoulders: { id: 'black_dragonscale_shoulders', name: 'Black Dragonscale Shoulders', type: 'gear', slot: 'shoulders', bankTab: 3, rarity: 'rare', sell: 360, icon: `${WH}/inv_shoulder_01.jpg`, stats: { raidPower: 66, critChance: 0.07, idleSpeed: 0.06 }, desc: 'Artisan Leatherworking pauldrons.' },

  copper_toolset: { id: 'copper_toolset', name: 'Apprentice Gatherer\'s Kit', type: 'gear', slot: 'tool', bankTab: 3, rarity: 'common', sell: 35, icon: `${WH}/inv_pick_01.jpg`, stats: { idleSpeed: 0.1, xpBonus: 0.05 }, desc: 'Copper pick, skinning knife & fishing pole.' },
  iron_toolset: { id: 'iron_toolset', name: 'Journeyman Artisan Toolkit', type: 'gear', slot: 'tool', bankTab: 3, rarity: 'uncommon', sell: 115, icon: `${WH}/inv_pick_02.jpg`, stats: { idleSpeed: 0.18, xpBonus: 0.08, resourceSave: 0.06 }, desc: 'Iron gathering & crafting toolkit.' },
  mithril_toolset: { id: 'mithril_toolset', name: 'Expert Mithril Master Tools', type: 'gear', slot: 'tool', bankTab: 3, rarity: 'rare', sell: 320, icon: `${WH}/inv_pick_03.jpg`, stats: { idleSpeed: 0.28, xpBonus: 0.14, resourceSave: 0.12 }, desc: 'Mithril tools for blazing idle speed.' },
  arcanite_toolset: { id: 'arcanite_toolset', name: 'Artisan Arcanite Omni-Tools', type: 'gear', slot: 'tool', bankTab: 4, rarity: 'epic', sell: 980, icon: `${WH}/inv_pick_05.jpg`, stats: { idleSpeed: 0.42, xpBonus: 0.22, resourceSave: 0.2, raidPower: 40 }, desc: 'Pinnacle Lv. 300 artisan toolset.' },

  // === ALCHEMY & COOKING CONSUMABLES ===
  elixir_lion_strength: { id: 'elixir_lion_strength', name: 'Elixir of Lion\'s Strength', type: 'consumable', consumeSlot: 'potion', bankTab: 2, rarity: 'common', sell: 14, icon: `${WH}/inv_potion_56.jpg`, durationMin: 60, effects: { raidDmgMult: 0.18 }, desc: '+18% Dungeon & Raid Boss damage for 60 min.' },
  swiftness_potion: { id: 'swiftness_potion', name: 'Swiftness Potion', type: 'consumable', consumeSlot: 'potion', bankTab: 2, rarity: 'uncommon', sell: 24, icon: `${WH}/inv_potion_95.jpg`, durationMin: 120, effects: { idleSpeed: 0.22 }, desc: '+22% Idle Profession speed for 2 hours.' },
  elixir_giants: { id: 'elixir_giants', name: 'Elixir of Giants', type: 'consumable', consumeSlot: 'potion', bankTab: 2, rarity: 'uncommon', sell: 42, icon: `${WH}/inv_potion_61.jpg`, durationMin: 120, effects: { raidDmgMult: 0.28, raidPower: 25 }, desc: '+28% Boss damage & +25 Raid Power for 2 hours.' },
  elixir_mongoose: { id: 'elixir_mongoose', name: 'Elixir of the Mongoose', type: 'consumable', consumeSlot: 'potion', bankTab: 2, rarity: 'rare', sell: 78, icon: `${WH}/inv_potion_32.jpg`, durationMin: 180, effects: { critChance: 0.16, idleSpeed: 0.18, xpBonus: 0.16 }, desc: '+16% Crit, +18% Idle Speed & +16% XP for 3 hours.' },
  flask_titans: { id: 'flask_titans', name: 'Flask of the Titans', type: 'consumable', consumeSlot: 'potion', bankTab: 2, rarity: 'epic', sell: 220, icon: `${WH}/inv_potion_62.jpg`, durationMin: 120, effects: { raidDmgMult: 0.5, critChance: 0.2, resourceSave: 0.15 }, desc: '+50% Raid Boss Dmg & +20% Crit for 2 hours!' },

  cooked_smallfish: { id: 'cooked_smallfish', name: 'Brilliant Smallfish', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'common', sell: 10, icon: `${WH}/inv_misc_fish_08.jpg`, durationMin: 90, effects: { idleSpeed: 0.1, raidPower: 8 }, desc: '+10% Idle Speed & +8 Raid Power for 90 min.' },
  savory_deviate: { id: 'savory_deviate', name: 'Savory Deviate Delight', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'uncommon', sell: 36, icon: `${WH}/inv_misc_monsterhead_04.jpg`, durationMin: 180, effects: { idleSpeed: 0.16, xpBonus: 0.16, critChance: 0.05 }, desc: 'Ninja or Pirate buff! +16% Speed, +16% XP & +5% Crit for 3h.' },
  sagefish_delight: { id: 'sagefish_delight', name: 'Sagefish Delight', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'uncommon', sell: 42, icon: `${WH}/inv_misc_fish_21.jpg`, durationMin: 180, effects: { idleSpeed: 0.18, xpBonus: 0.14, raidPower: 26 }, desc: '+18% Speed, +14% XP & +26 Raid Power for 3h.' },
  nightfin_soup: { id: 'nightfin_soup', name: 'Nightfin Soup', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'rare', sell: 75, icon: `${WH}/inv_drink_17.jpg`, durationMin: 240, effects: { raidPower: 48, xpBonus: 0.18, idleSpeed: 0.16 }, desc: 'Classic Raid soup lasting 4 hours.' },
  grilled_squid: { id: 'grilled_squid', name: 'Grilled Squid', type: 'consumable', consumeSlot: 'food', bankTab: 2, rarity: 'epic', sell: 150, icon: `${WH}/inv_misc_fish_13.jpg`, durationMin: 360, effects: { raidPower: 85, critChance: 0.14, idleSpeed: 0.22, xpBonus: 0.18 }, desc: 'Iconic Classic Raid Agility food lasting 6 hours!' },

  // === CLASSIC ENCHANTS (Applied Directly to Equipped Gear for Enchanting Skill XP!) ===
  enchant_minor_health: { id: 'enchant_minor_health', name: 'Enchant Chest: Minor Health', type: 'enchant', targetSlot: 'chest', bankTab: 3, rarity: 'common', sell: 15, icon: `${WH}/spell_holy_greaterheal.jpg`, stats: { raidPower: 8, xpBonus: 0.03 }, desc: 'Starter Chest enchant (+8 Raid PWR, +3% XP).' },
  enchant_minor_striking: { id: 'enchant_minor_striking', name: 'Enchant Weapon: Minor Striking', type: 'enchant', targetSlot: 'mainHand', bankTab: 3, rarity: 'common', sell: 24, icon: `${WH}/spell_holy_blessingofstrength.jpg`, stats: { raidPower: 14, critChance: 0.02 }, desc: 'Apprentice Weapon enchant (+14 Raid PWR, +2% Crit).' },
  enchant_fiery_weapon: { id: 'enchant_fiery_weapon', name: 'Enchant Weapon: Fiery Weapon', type: 'enchant', targetSlot: 'mainHand', bankTab: 3, rarity: 'uncommon', sell: 65, icon: `${WH}/spell_fire_flameshock.jpg`, stats: { raidPower: 30, critChance: 0.05 }, desc: 'Iconic fiery glow (+30 Raid PWR, +5% Crit).' },
  enchant_minor_speed: { id: 'enchant_minor_speed', name: 'Enchant Boots: Minor Speed', type: 'enchant', targetSlot: 'feet', bankTab: 3, rarity: 'uncommon', sell: 90, icon: `${WH}/ability_rogue_sprint.jpg`, stats: { idleSpeed: 0.14, xpBonus: 0.05 }, desc: 'Essential Classic boot enchant (+14% Idle Speed, +5% XP).' },
  enchant_haste_tool: { id: 'enchant_haste_tool', name: 'Enchant Tool: Mithril Spurs & Haste', type: 'enchant', targetSlot: 'tool', bankTab: 3, rarity: 'rare', sell: 140, icon: `${WH}/inv_misc_enggizmos_01.jpg`, stats: { idleSpeed: 0.18, resourceSave: 0.1 }, desc: 'Tool enchant (+18% Speed, +10% Mat Save).' },
  enchant_greater_stats: { id: 'enchant_greater_stats', name: 'Enchant Chest: Greater Stats', type: 'enchant', targetSlot: 'chest', bankTab: 3, rarity: 'rare', sell: 155, icon: `${WH}/spell_holy_greaterblessingofkings.jpg`, stats: { raidPower: 38, xpBonus: 0.1, idleSpeed: 0.08 }, desc: '+4 All Stats Classic chest enchant.' },
  enchant_crusader: { id: 'enchant_crusader', name: 'Enchant Weapon: Crusader', type: 'enchant', targetSlot: 'mainHand', bankTab: 4, rarity: 'epic', sell: 320, icon: `${WH}/spell_holy_blessingofstrength.jpg`, stats: { raidPower: 92, critChance: 0.14, xpBonus: 0.1 }, desc: 'Legendary Classic Weapon enchant forged with Righteous Orbs!' },
};

export function getItem(id) {
  return ITEMS[id] || null;
}
