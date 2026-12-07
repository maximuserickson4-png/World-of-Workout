// Classic WoW Dungeons (Lv. 1–60) & Season of Discovery + Classic Raids Ordered by Release Phase!
// Phase 1 (Lv.25): Blackfathom Deeps -> Phase 2 (Lv.40): Gnomeregan -> Phase 3 (Lv.50): Sunken Temple
// -> Phase 4 (Lv.60): Onyxia & Molten Core -> Phase 5: ZG & BWL -> Phase 6: AQ20 & AQ40
// -> Phase 7: Naxxramas -> Phase 8 (SoD Finale): Scarlet Enclave!

const WH = 'https://wow.zamimg.com/images/wow/icons/large';

export const DUNGEONS = [
  {
    id: 'rfc', name: 'Ragefire Chasm', zone: 'Orgrimmar', levelRange: '13–18', minLevel: 1,
    art: `${WH}/achievement_boss_taragaman.jpg`, fallbackIcon: 'flame',
    desc: 'Volcanic caverns beneath Orgrimmar where Searing Blade cultists summon fire elementals.',
    encounters: [
      { name: 'Oggleflint', hp: 120, art: `${WH}/inv_misc_head_troll_01.jpg` },
      { name: 'Jergosh the Invoker', hp: 160, art: `${WH}/spell_fire_fireball02.jpg` },
      { name: 'Taragaman the Hungerer', hp: 230, isBoss: true, art: `${WH}/spell_shadow_summonfelguard.jpg` },
    ],
    rewards: {
      gold: [35, 60], charXp: 85,
      guaranteed: { strange_dust: 2, linen_cloth: 4, raid_key: 1 },
      dropTable: [
        { itemId: 'copper_ore', qty: 4, chance: 0.6 },
        { itemId: 'peacebloom', qty: 4, chance: 0.5 },
        { itemId: 'elixir_lion_strength', qty: 1, chance: 0.35 },
      ],
    },
  },
  {
    id: 'wc', name: 'Wailing Caverns', zone: 'The Barrens', levelRange: '17–24', minLevel: 3,
    art: `${WH}/achievement_boss_mutanus_the_devourer.jpg`, fallbackIcon: 'leaf',
    desc: 'Twisting Emerald Nightmare caves held by the Druids of the Fang.',
    encounters: [
      { name: 'Lord Cobrahn', hp: 170, art: `${WH}/ability_hunter_pet_windserpent.jpg` },
      { name: 'Lady Anacondra', hp: 210, art: `${WH}/spell_nature_sleep.jpg` },
      { name: 'Mutanus the Devourer', hp: 310, isBoss: true, art: `${WH}/inv_misc_monsterhead_02.jpg` },
    ],
    rewards: {
      gold: [55, 85], charXp: 120,
      guaranteed: { strange_dust: 3, raid_key: 1 },
      dropTable: [
        { itemId: 'leggings_fang', qty: 1, chance: 0.3 },
        { itemId: 'venomstrike', qty: 1, chance: 0.25 },
        { itemId: 'deviate_fish', qty: 3, chance: 0.6 },
      ],
    },
  },
  {
    id: 'dm', name: 'The Deadmines', zone: 'Westfall', levelRange: '17–26', minLevel: 5,
    art: `${WH}/achievement_boss_edwinvancleef.jpg`, fallbackIcon: 'sword',
    desc: 'Deep beneath Moonbrook lies the Defias Brotherhood\'s dreadnought juggernaut.',
    encounters: [
      { name: 'Rhahk\'Zor', hp: 210, art: `${WH}/inv_hammer_09.jpg` },
      { name: 'Mr. Smite', hp: 270, art: `${WH}/inv_hammer_16.jpg` },
      { name: 'Edwin VanCleef', hp: 380, isBoss: true, art: `${WH}/inv_helmet_66.jpg` },
    ],
    rewards: {
      gold: [75, 115], charXp: 155,
      guaranteed: { strange_dust: 3, lesser_magic_essence: 1, wool_cloth: 4, raid_key: 1 },
      dropTable: [
        { itemId: 'cruel_barb', qty: 1, chance: 0.3 },
        { itemId: 'tunic_westfall', qty: 1, chance: 0.28 },
        { itemId: 'linen_cloth', qty: 5, chance: 0.65 },
        { itemId: 'tin_ore', qty: 4, chance: 0.55 },
      ],
    },
  },
  {
    id: 'sfk', name: 'Shadowfang Keep', zone: 'Silverpine Forest', levelRange: '22–30', minLevel: 8,
    art: `${WH}/achievement_boss_archmagearugal.jpg`, fallbackIcon: 'skull',
    desc: 'Haunted fortress overrun by Worgen summoned by the mad Archmage Arugal.',
    encounters: [
      { name: 'Razorclaw the Butcher', hp: 260, art: `${WH}/ability_druid_rake.jpg` },
      { name: 'Commander Springvale', hp: 320, art: `${WH}/inv_shield_06.jpg` },
      { name: 'Archmage Arugal', hp: 440, isBoss: true, art: `${WH}/spell_shadow_shadowbolt.jpg` },
    ],
    rewards: {
      gold: [95, 145], charXp: 190,
      guaranteed: { strange_dust: 4, lesser_magic_essence: 2, raid_key: 1 },
      dropTable: [
        { itemId: 'robes_arugal', qty: 1, chance: 0.3 },
        { itemId: 'meteor_shard', qty: 1, chance: 0.3 },
        { itemId: 'medium_leather', qty: 5, chance: 0.55 },
      ],
    },
  },
  {
    id: 'stockade', name: 'The Stockade', zone: 'Stormwind City', levelRange: '24–32', minLevel: 12,
    art: `${WH}/achievement_boss_bazilthredd.jpg`, fallbackIcon: 'shield',
    desc: 'Stormwind\'s high-security prison erupted into a violent Defias riot.',
    encounters: [
      { name: 'Targorr the Dread', hp: 320, art: `${WH}/inv_axe_09.jpg` },
      { name: 'Dextren Ward', hp: 400, art: `${WH}/ability_warrior_revenge.jpg` },
      { name: 'Bazil Thredd', hp: 540, isBoss: true, art: `${WH}/inv_sword_18.jpg` },
    ],
    rewards: {
      gold: [135, 195], charXp: 245,
      guaranteed: { vision_dust: 2, raid_key: 1 },
      dropTable: [
        { itemId: 'iron_ore', qty: 5, chance: 0.6 },
        { itemId: 'silver_ore', qty: 3, chance: 0.45 },
      ],
    },
  },
  {
    id: 'rfk', name: 'Razorfen Kraul', zone: 'The Barrens', levelRange: '29–38', minLevel: 17,
    art: `${WH}/achievement_boss_charlgarazorflank.jpg`, fallbackIcon: 'claw',
    desc: 'Massive thorny briars housing the Death\'s Head Quilboar tribe.',
    encounters: [
      { name: 'Roogug', hp: 440, art: `${WH}/inv_misc_head_boar_01.jpg` },
      { name: 'Overlord Ramtusk', hp: 540, art: `${WH}/inv_axe_11.jpg` },
      { name: 'Charlga Razorflank', hp: 710, isBoss: true, art: `${WH}/spell_nature_thorns.jpg` },
    ],
    rewards: {
      gold: [185, 265], charXp: 330,
      guaranteed: { vision_dust: 3, greater_mystic_essence: 1, raid_key: 1 },
      dropTable: [
        { itemId: 'briarthorn', qty: 6, chance: 0.6 },
        { itemId: 'heavy_leather', qty: 5, chance: 0.55 },
        { itemId: 'whirlwind_axe', qty: 1, chance: 0.22 },
      ],
    },
  },
  {
    id: 'sm', name: 'Scarlet Monastery', zone: 'Tirisfal Glades', levelRange: '26–45', minLevel: 22,
    art: `${WH}/achievement_boss_highinquisitorwhitemane.jpg`, fallbackIcon: 'shield',
    desc: 'The four wings of the fanatic Scarlet Crusade: Graveyard, Library, Armory & Cathedral.',
    encounters: [
      { name: 'Arcanist Doan', hp: 520, art: `${WH}/spell_fire_selfdestruct.jpg` },
      { name: 'Herod, Scarlet Champion', hp: 660, art: `${WH}/inv_helmet_03.jpg` },
      { name: 'Mograine & High Inquisitor Whitemane', hp: 860, isBoss: true, art: `${WH}/spell_holy_resurrection.jpg` },
    ],
    rewards: {
      gold: [230, 325], charXp: 390,
      guaranteed: { vision_dust: 4, greater_mystic_essence: 2, silk_cloth: 6, raid_key: 1 },
      dropTable: [
        { itemId: 'herods_shoulder', qty: 1, chance: 0.28 },
        { itemId: 'ravager_axe', qty: 1, chance: 0.26 },
        { itemId: 'aegis_scarlet', qty: 1, chance: 0.28 },
      ],
    },
  },
  {
    id: 'rfd', name: 'Razorfen Downs', zone: 'The Barrens', levelRange: '37–46', minLevel: 28,
    art: `${WH}/achievement_boss_amnennar_the_coldbringer.jpg`, fallbackIcon: 'skull',
    desc: 'Scourge-infested thorn citadel ruled by the lich Amnennar the Coldbringer.',
    encounters: [
      { name: 'Tuten\'kash', hp: 620, art: `${WH}/ability_hunter_pet_spider.jpg` },
      { name: 'Mordresh Fire Eye', hp: 740, art: `${WH}/spell_fire_soulburn.jpg` },
      { name: 'Amnennar the Coldbringer', hp: 960, isBoss: true, art: `${WH}/spell_frost_frostnova.jpg` },
    ],
    rewards: {
      gold: [275, 390], charXp: 450,
      guaranteed: { vision_dust: 5, greater_mystic_essence: 2, raid_key: 1 },
      dropTable: [
        { itemId: 'mithril_ore', qty: 6, chance: 0.6 },
        { itemId: 'fadeleaf', qty: 5, chance: 0.5 },
      ],
    },
  },
  {
    id: 'uldaman', name: 'Uldaman', zone: 'Badlands', levelRange: '41–51', minLevel: 33,
    art: `${WH}/achievement_boss_archaedas.jpg`, fallbackIcon: 'anvil',
    desc: 'Ancient Titan vault guarding the Discs of Norgannon and Archaedas.',
    encounters: [
      { name: 'Ironaya', hp: 700, art: `${WH}/inv_stone_04.jpg` },
      { name: 'Grimlok', hp: 820, art: `${WH}/spell_nature_chainlightning.jpg` },
      { name: 'Archaedas', hp: 1080, isBoss: true, art: `${WH}/ability_golemthunderclap.jpg` },
    ],
    rewards: {
      gold: [315, 450], charXp: 510,
      guaranteed: { vision_dust: 5, large_brilliant_shard: 1, raid_key: 1 },
      dropTable: [
        { itemId: 'mithril_bar', qty: 4, chance: 0.55 },
        { itemId: 'truesilver_ore', qty: 3, chance: 0.4 },
      ],
    },
  },
  {
    id: 'zf', name: 'Zul\'Farrak', zone: 'Tanaris', levelRange: '44–54', minLevel: 38,
    art: `${WH}/achievement_boss_chiefukorzsandscalp.jpg`, fallbackIcon: 'sword',
    desc: 'Sun-scorched Sandfury troll city famed for the Pyramid stairs event and Gahz\'rilla.',
    encounters: [
      { name: 'Gahz\'rilla', hp: 840, art: `${WH}/inv_misc_head_dragon_blue.jpg` },
      { name: 'Shadowpriest Sezz\'ziz', hp: 960, art: `${WH}/spell_shadow_psychicscream.jpg` },
      { name: 'Chief Ukorz Sandscalp', hp: 1240, isBoss: true, art: `${WH}/inv_sword_43.jpg` },
    ],
    rewards: {
      gold: [365, 510], charXp: 580,
      guaranteed: { illusion_dust: 3, large_brilliant_shard: 1, mageweave_cloth: 6, raid_key: 1 },
      dropTable: [
        { itemId: 'sungrass', qty: 5, chance: 0.55 },
        { itemId: 'thick_leather', qty: 6, chance: 0.55 },
        { itemId: 'elixir_giants', qty: 1, chance: 0.4 },
      ],
    },
  },
  {
    id: 'maraudon', name: 'Maraudon', zone: 'Desolace', levelRange: '46–55', minLevel: 43,
    art: `${WH}/achievement_boss_princesstheradras.jpg`, fallbackIcon: 'leaf',
    desc: 'Sacred cavernous oasis corrupted by the earth elemental Princess Theradras.',
    encounters: [
      { name: 'Noxxion', hp: 950, art: `${WH}/spell_nature_acid_01.jpg` },
      { name: 'Celebras the Cursed', hp: 1100, art: `${WH}/spell_nature_starfall.jpg` },
      { name: 'Princess Theradras', hp: 1420, isBoss: true, art: `${WH}/spell_nature_earthquake.jpg` },
    ],
    rewards: {
      gold: [420, 580], charXp: 650,
      guaranteed: { illusion_dust: 4, large_brilliant_shard: 1, raid_key: 1 },
      dropTable: [
        { itemId: 'blackstone_ring', qty: 1, chance: 0.3 },
        { itemId: 'mithril_ore', qty: 8, chance: 0.55 },
      ],
    },
  },
  {
    id: 'brd', name: 'Blackrock Depths', zone: 'Blackrock Mountain', levelRange: '52–60', minLevel: 48,
    art: `${WH}/achievement_boss_emperordagranthaurissan.jpg`, fallbackIcon: 'flame',
    desc: 'Sprawling Dark Iron capital housing the Ring of Law, Black Forge, and Emperor Thaurissan.',
    encounters: [
      { name: 'General Angerforge', hp: 1320, art: `${WH}/ability_warrior_sunder.jpg` },
      { name: 'Ambassador Flamelash', hp: 1500, art: `${WH}/spell_fire_immolation.jpg` },
      { name: 'Emperor Dagran Thaurissan', hp: 1920, isBoss: true, art: `${WH}/inv_crown_01.jpg` },
    ],
    rewards: {
      gold: [560, 780], charXp: 860,
      guaranteed: { illusion_dust: 6, greater_eternal_essence: 2, large_brilliant_shard: 2, raid_key: 2 },
      dropTable: [
        { itemId: 'hand_of_justice', qty: 1, chance: 0.25 },
        { itemId: 'savage_gladiator', qty: 1, chance: 0.16 },
        { itemId: 'ironfoe', qty: 1, chance: 0.12 },
        { itemId: 'dark_iron_ore', qty: 5, chance: 0.5 },
      ],
    },
  },
  {
    id: 'lbrs', name: 'Lower Blackrock Spire', zone: 'Blackrock Mountain', levelRange: '55–60', minLevel: 52,
    art: `${WH}/achievement_boss_overlord_wyrmthalak.jpg`, fallbackIcon: 'claw',
    desc: 'Ogre, troll, and orc strongholds clinging to the lower ledges of Blackrock Spire.',
    encounters: [
      { name: 'Highlord Omokk', hp: 1480, art: `${WH}/inv_mace_09.jpg` },
      { name: 'Shadow Hunter Vosh\'gajin', hp: 1680, art: `${WH}/spell_shadow_hex.jpg` },
      { name: 'Overlord Wyrmthalak', hp: 2150, isBoss: true, art: `${WH}/inv_misc_head_dragon_black.jpg` },
    ],
    rewards: {
      gold: [620, 860], charXp: 950,
      guaranteed: { illusion_dust: 6, greater_eternal_essence: 2, large_brilliant_shard: 2, raid_key: 2 },
      dropTable: [
        { itemId: 'omokk_girth', qty: 1, chance: 0.3 },
        { itemId: 'rugged_leather', qty: 6, chance: 0.6 },
      ],
    },
  },
  {
    id: 'ubrs', name: 'Upper Blackrock Spire', zone: 'Blackrock Mountain', levelRange: '55–60', minLevel: 54,
    art: `${WH}/achievement_boss_generaldrakkisath.jpg`, fallbackIcon: 'sword',
    desc: 'Classic 10-man pre-raid gauntlet featuring Rend Blackhand, The Beast & General Drakkisath.',
    encounters: [
      { name: 'Warchief Rend Blackhand', hp: 1680, art: `${WH}/inv_sword_39.jpg` },
      { name: 'The Beast', hp: 1920, art: `${WH}/ability_hunter_pet_corehound.jpg` },
      { name: 'General Drakkisath', hp: 2450, isBoss: true, art: `${WH}/spell_fire_fireball.jpg` },
    ],
    rewards: {
      gold: [720, 980], charXp: 1100,
      guaranteed: { illusion_dust: 7, greater_eternal_essence: 2, large_brilliant_shard: 3, raid_key: 2 },
      dropTable: [
        { itemId: 'dal_rend_mh', qty: 1, chance: 0.24 },
        { itemId: 'dal_rend_oh', qty: 1, chance: 0.24 },
        { itemId: 'truestrike_shoulders', qty: 1, chance: 0.25 },
        { itemId: 'blackhands_breadth', qty: 1, chance: 0.24 },
        { itemId: 'draconian_deflector', qty: 1, chance: 0.24 },
        { itemId: 'blackmist_armguards', qty: 1, chance: 0.25 },
      ],
    },
  },
  {
    id: 'dm_tribute', name: 'Dire Maul', zone: 'Feralas', levelRange: '55–60', minLevel: 54,
    art: `${WH}/achievement_boss_kinggordok.jpg`, fallbackIcon: 'trophy',
    desc: 'Ruined Highborne city of Eldre\'Thalas — home to Gordok Tribute runs.',
    encounters: [
      { name: 'Alzzin the Wildshaper', hp: 1650, art: `${WH}/ability_druid_catform.jpg` },
      { name: 'Prince Tortheldrin', hp: 1880, art: `${WH}/spell_arcane_arcane01.jpg` },
      { name: 'King Gordok (Tribute Chest)', hp: 2380, isBoss: true, art: `${WH}/inv_crown_02.jpg` },
    ],
    rewards: {
      gold: [700, 960], charXp: 1080,
      guaranteed: { illusion_dust: 7, large_brilliant_shard: 3, raid_key: 2 },
      dropTable: [
        { itemId: 'tarnished_elven_ring', qty: 1, chance: 0.28 },
        { itemId: 'satyr_bow', qty: 1, chance: 0.28 },
        { itemId: 'arcane_crystal', qty: 1, chance: 0.25 },
      ],
    },
  },
  {
    id: 'stratholme', name: 'Stratholme', zone: 'Eastern Plaguelands', levelRange: '58–60', minLevel: 56,
    art: `${WH}/achievement_boss_baronrivendare.jpg`, fallbackIcon: 'skull',
    desc: 'Burning ruins split between the Scarlet Bastion and Baron Rivendare\'s Slaughterhouse.',
    encounters: [
      { name: 'Balnazzar', hp: 1850, art: `${WH}/spell_shadow_vampiricaura.jpg` },
      { name: 'Ramstein the Gorger', hp: 2120, art: `${WH}/inv_misc_bone_skull_01.jpg` },
      { name: 'Baron Rivendare', hp: 2720, isBoss: true, art: `${WH}/spell_deathknight_classicon.jpg` },
    ],
    rewards: {
      gold: [820, 1140], charXp: 1250,
      guaranteed: { illusion_dust: 8, greater_eternal_essence: 3, large_brilliant_shard: 3, righteous_orb: 1, runecloth: 8, raid_key: 2 },
      dropTable: [
        { itemId: 'mask_unforgiven', qty: 1, chance: 0.28 },
        { itemId: 'cape_black_baron', qty: 1, chance: 0.28 },
        { itemId: 'mark_fordring', qty: 1, chance: 0.25 },
        { itemId: 'felcloth', qty: 2, chance: 0.35 },
      ],
    },
  },
  {
    id: 'scholomance', name: 'Scholomance', zone: 'Western Plaguelands', levelRange: '58–60', minLevel: 56,
    art: `${WH}/achievement_boss_darkmastergandling.jpg`, fallbackIcon: 'spark',
    desc: 'Necromantic academy beneath Caer Darrow run by Darkmaster Gandling.',
    encounters: [
      { name: 'Rattlegore', hp: 1880, art: `${WH}/inv_misc_bone_01.jpg` },
      { name: 'Ras Frostwhisper', hp: 2150, art: `${WH}/spell_frost_chillingblast.jpg` },
      { name: 'Darkmaster Gandling', hp: 2760, isBoss: true, art: `${WH}/spell_shadow_raisedead.jpg` },
    ],
    rewards: {
      gold: [820, 1150], charXp: 1260,
      guaranteed: { illusion_dust: 8, greater_eternal_essence: 3, large_brilliant_shard: 3, raid_key: 2 },
      dropTable: [
        { itemId: 'cadaverous_armor', qty: 1, chance: 0.28 },
        { itemId: 'bloodmail_boots', qty: 1, chance: 0.28 },
        { itemId: 'plaguebloom', qty: 6, chance: 0.55 },
      ],
    },
  },
];

// === ALL 11 RAIDS IN STRICT RELEASE-PHASE ORDER (SoD P1–P3 + Classic P4–P7 + SoD P8 Scarlet Enclave!) ===
export const CLASSIC_RAIDS = [
  {
    id: 'bfd_raid',
    phase: 1,
    phaseLabel: 'Phase 1 · SoD Level 25 Raid',
    name: 'Blackfathom Deeps (SoD 10-Man)',
    minLevel: 25,
    prereq: null, // First raid unlocks at Lv. 25!
    art: `${WH}/achievement_boss_akumai.jpg`,
    desc: 'Season of Discovery Phase 1 Raid! Seven bosses culminating in the three-headed hydra Aku\'mai.',
    bosses: [
      { id: 'bfd_aquanis', name: 'Baron Aquanis', hp: 900, art: `${WH}/spell_frost_summonwaterelemental.jpg`, lore: 'Tidal elemental guarding the flooded entrance.', rewards: { gold: [180, 260], charXp: 260, guaranteed: { vision_dust: 3 }, loot: [{ itemId: 'swiftness_potion', chance: 0.55 }] } },
      { id: 'bfd_ghamoora', name: 'Ghamoo-ra', hp: 1050, art: `${WH}/ability_hunter_pet_turtle.jpg`, lore: 'Crack the giant turtle\'s bubble shield!', rewards: { gold: [210, 300], charXp: 300, guaranteed: { stranglekelp: 6 }, loot: [{ itemId: 'savory_deviate', chance: 0.55 }] } },
      { id: 'bfd_sarevess', name: 'Lady Sarevess', hp: 1180, art: `${WH}/spell_frost_frostbolt02.jpg`, lore: 'Naga sea witch commanding frost arrows.', rewards: { gold: [240, 340], charXp: 340, guaranteed: { vision_dust: 4, greater_mystic_essence: 1 }, loot: [{ itemId: 'venomstrike', chance: 0.35 }] } },
      { id: 'bfd_gelihast', name: 'Gelihast', hp: 1320, art: `${WH}/inv_misc_monsterhead_02.jpg`, lore: 'Dodge the marching Murlocs in the Shadow Realm!', rewards: { gold: [270, 380], charXp: 380, guaranteed: { raw_sagefish: 5 }, loot: [{ itemId: 'sagefish_delight', chance: 0.5 }] } },
      { id: 'bfd_lorgus', name: 'Lorgus Jett', hp: 1450, art: `${WH}/spell_nature_lightning.jpg`, lore: 'Twilight shaman summoning Windfury & Molten totems.', rewards: { gold: [300, 420], charXp: 410, guaranteed: { iron_bar: 5 }, loot: [{ itemId: 'enchant_fiery_weapon', chance: 0.35 }] } },
      { id: 'bfd_kelris', name: 'Twilight Lord Kelris', hp: 1680, art: `${WH}/spell_shadow_mindflay.jpg`, lore: 'The notorious Phase 1 guild-breaker! Kick Mind Blast!', rewards: { gold: [360, 490], charXp: 480, guaranteed: { large_brilliant_shard: 1, vision_dust: 6 }, loot: [{ itemId: 'elixir_giants', chance: 0.55 }] } },
      { id: 'bfd_akumai', name: 'Aku\'mai', hp: 2100, art: `${WH}/achievement_boss_akumai.jpg`, lore: 'Defeat Aku\'mai to clear Phase 1 and unlock Gnomeregan Raid (Lv. 40)!', rewards: { gold: [520, 740], charXp: 680, guaranteed: { large_brilliant_shard: 2, greater_mystic_essence: 3 }, loot: [{ itemId: 'deadly_strike_hydra', chance: 0.55 }, { itemId: 'enchant_minor_speed', chance: 0.45 }] } },
    ],
  },
  {
    id: 'gnomer_raid',
    phase: 2,
    phaseLabel: 'Phase 2 · SoD Level 40 Raid',
    name: 'Gnomeregan (SoD 10-Man)',
    minLevel: 40,
    prereq: { raidId: 'bfd_raid', bossId: 'bfd_akumai', label: 'Defeat Aku\'mai in Blackfathom Deeps' },
    art: `${WH}/achievement_boss_mekgineer_thermaplugg.jpg`,
    desc: 'Season of Discovery Phase 2 Raid! Six irradiated mechanical bosses ending with Mekgineer Thermaplugg.',
    bosses: [
      { id: 'gnom_grubbis', name: 'Grubbis', hp: 1650, art: `${WH}/inv_misc_head_troll_01.jpg`, lore: 'Defend the caves from trogg waves & Chomper.', rewards: { gold: [360, 500], charXp: 460, guaranteed: { mithril_bar: 4 }, loot: [{ itemId: 'elixir_giants', chance: 0.55 }] } },
      { id: 'gnom_viscous', name: 'Viscous Fallout', hp: 1850, art: `${WH}/spell_nature_acid_01.jpg`, lore: 'Irradiated ooze dripping with toxic sludge.', rewards: { gold: [400, 550], charXp: 510, guaranteed: { fadeleaf: 6 }, loot: [{ itemId: 'sagefish_delight', chance: 0.6 }] } },
      { id: 'gnom_pummeler', name: 'Crowd Pummeler 9-60', hp: 2150, art: `${WH}/inv_mace_11.jpg`, lore: 'Watch the knockback! Iconic home of the Automatic Crowd Pummeler.', rewards: { gold: [460, 640], charXp: 580, guaranteed: { mithril_bar: 6 }, loot: [{ itemId: 'automatic_crowd_pummeler', chance: 0.45 }] } },
      { id: 'gnom_electro', name: 'Electrocutioner 6000', hp: 2350, art: `${WH}/spell_nature_lightning.jpg`, lore: 'Static Arc rotation check!', rewards: { gold: [510, 710], charXp: 640, guaranteed: { large_brilliant_shard: 2 }, loot: [{ itemId: 'enchant_haste_tool', chance: 0.35 }] } },
      { id: 'gnom_menagerie', name: 'Mechanical Menagerie', hp: 2600, art: `${WH}/inv_misc_enggizmos_01.jpg`, lore: 'Squirrel, Sheep, Chicken & Dragonling council fight!', rewards: { gold: [560, 780], charXp: 700, guaranteed: { truesilver_bar: 3 }, loot: [{ itemId: 'nightfin_soup', chance: 0.55 }] } },
      { id: 'gnom_thermaplugg', name: 'Mekgineer Thermaplugg', hp: 3150, art: `${WH}/achievement_boss_mekgineer_thermaplugg.jpg`, lore: 'Click the bomb buttons! Clear Phase 2 to unlock Sunken Temple Raid (Lv. 50)!', rewards: { gold: [780, 1080], charXp: 950, guaranteed: { large_brilliant_shard: 3, truesilver_bar: 4 }, loot: [{ itemId: 'automatic_crowd_pummeler', chance: 0.55 }, { itemId: 'whirlwind_axe', chance: 0.45 }] } },
    ],
  },
  {
    id: 'st_raid',
    phase: 3,
    phaseLabel: 'Phase 3 · SoD Level 50 Raid',
    name: 'The Sunken Temple (SoD 20-Man)',
    minLevel: 50,
    prereq: { raidId: 'gnomer_raid', bossId: 'gnom_thermaplugg', label: 'Defeat Mekgineer Thermaplugg in Gnomeregan' },
    art: `${WH}/achievement_boss_shadeoferanikus.jpg`,
    desc: 'Season of Discovery Phase 3 Raid! Eight bosses culminating in Shade of Eranikus & Avatar of Hakkar.',
    bosses: [
      { id: 'st_atal', name: 'Atal\'alarion', hp: 2300, art: `${WH}/inv_stone_04.jpg`, lore: 'Guardian of the sunken pillars.', rewards: { gold: [500, 700], charXp: 640, guaranteed: { thorium_bar: 4 }, loot: [{ itemId: 'nightfin_soup', chance: 0.6 }] } },
      { id: 'st_rotslime', name: 'Festering Rotslime', hp: 2500, art: `${WH}/spell_nature_acid_01.jpg`, lore: 'Kite the corrosive ooze down the corridor!', rewards: { gold: [540, 750], charXp: 680, guaranteed: { dreamfoil: 5 }, loot: [{ itemId: 'elixir_mongoose', chance: 0.45 }] } },
      { id: 'st_defenders', name: 'Atal\'ai Defenders', hp: 2750, art: `${WH}/inv_shield_06.jpg`, lore: 'Six ancient troll champions in sequence.', rewards: { gold: [600, 820], charXp: 740, guaranteed: { illusion_dust: 5 }, loot: [{ itemId: 'arcane_crystal', chance: 0.35 }] } },
      { id: 'st_drakes', name: 'Dreamscythe & Weaver', hp: 3000, art: `${WH}/inv_misc_head_dragon_green.jpg`, lore: 'Twin corrupted emerald drakes.', rewards: { gold: [660, 900], charXp: 800, guaranteed: { large_brilliant_shard: 2 }, loot: [{ itemId: 'grilled_squid', chance: 0.5 }] } },
      { id: 'st_jammalan', name: 'Jammal\'an & Ogom', hp: 3250, art: `${WH}/spell_holy_powerwordshield.jpg`, lore: 'Prophet of Hakkar and his wretched disciple.', rewards: { gold: [720, 980], charXp: 860, guaranteed: { greater_eternal_essence: 2 }, loot: [{ itemId: 'elixir_mongoose', chance: 0.6 }] } },
      { id: 'st_morphaz', name: 'Morphaz & Hazzas', hp: 3500, art: `${WH}/inv_misc_head_dragon_green.jpg`, lore: 'Emerald nightmare twin dragons.', rewards: { gold: [780, 1060], charXp: 920, guaranteed: { thorium_bar: 6 }, loot: [{ itemId: 'enchant_greater_stats', chance: 0.35 }] } },
      { id: 'st_eranikus', name: 'Shade of Eranikus', hp: 3900, art: `${WH}/achievement_boss_shadeoferanikus.jpg`, lore: 'The slumbering green dragon aspect\'s shade.', rewards: { gold: [880, 1200], charXp: 1050, guaranteed: { large_brilliant_shard: 3, dreamfoil: 6 }, loot: [{ itemId: 'dragon_cry', chance: 0.5 }] } },
      { id: 'st_avatar', name: 'Avatar of Hakkar', hp: 4400, art: `${WH}/achievement_boss_hakkar.jpg`, lore: 'Banish the Avatar to unlock Level 60 Classic Raids (Onyxia & Molten Core)!', rewards: { gold: [1100, 1500], charXp: 1300, guaranteed: { large_brilliant_shard: 4, black_lotus: 1 }, loot: [{ itemId: 'dragon_cry', chance: 0.6 }, { itemId: 'flask_titans', chance: 0.45 }] } },
    ],
  },
  {
    id: 'onyxia',
    phase: 4,
    phaseLabel: 'Phase 4 · Level 60 Classic Raid',
    name: 'Onyxia\'s Lair',
    minLevel: 60,
    prereq: { raidId: 'st_raid', bossId: 'st_avatar', label: 'Defeat Avatar of Hakkar in Sunken Temple' },
    art: `${WH}/achievement_boss_onyxia.jpg`,
    desc: 'Face the Broodmother of the Black Dragonflight in Dustwallow Marsh.',
    bosses: [
      { id: 'onyxia_boss', name: 'Onyxia', hp: 4600, art: `${WH}/achievement_boss_onyxia.jpg`, lore: 'More dots! Handle the whelps and claim her Head.', rewards: { gold: [1200, 1650], charXp: 1400, guaranteed: { black_dragonscale: 5, large_brilliant_shard: 4 }, loot: [{ itemId: 'onyxia_pendant', chance: 0.5 }, { itemId: 'viskag', chance: 0.4 }] } },
    ],
  },
  {
    id: 'mc',
    phase: 4,
    phaseLabel: 'Phase 4 · Level 60 Classic Raid',
    name: 'Molten Core (40-Man)',
    minLevel: 60,
    prereq: { raidId: 'st_raid', bossId: 'st_avatar', label: 'Defeat Avatar of Hakkar in Sunken Temple' },
    art: `${WH}/achievement_boss_ragnaros.jpg`,
    desc: 'Ten legendary bosses deep inside Blackrock Mountain culminating in Ragnaros.',
    bosses: [
      { id: 'mc_lucifron', name: 'Lucifron', hp: 3200, art: `${WH}/spell_fire_flamebolt.jpg`, lore: 'First Flamewaker guardian of Molten Core.', rewards: { gold: [650, 900], charXp: 780, guaranteed: { fiery_core: 1 }, loot: [{ itemId: 'wristguards_stability', chance: 0.4 }] } },
      { id: 'mc_magmadar', name: 'Magmadar', hp: 3500, art: `${WH}/ability_hunter_pet_corehound.jpg`, lore: 'Massive Core Hound patriarch.', rewards: { gold: [700, 960], charXp: 840, guaranteed: { fiery_core: 1 }, loot: [{ itemId: 'striker_mark', chance: 0.42 }] } },
      { id: 'mc_gehennas', name: 'Gehennas', hp: 3700, art: `${WH}/spell_fire_rainoffire.jpg`, lore: 'Flamewaker curse-bringer.', rewards: { gold: [740, 1020], charXp: 880, guaranteed: { fiery_core: 1 }, loot: [{ itemId: 'quick_strike_ring', chance: 0.35 }] } },
      { id: 'mc_garr', name: 'Garr', hp: 3900, art: `${WH}/inv_stone_15.jpg`, lore: 'Keeper of the Right Binding of the Windseeker.', rewards: { gold: [780, 1080], charXp: 920, guaranteed: { fiery_core: 2 }, loot: [{ itemId: 'thunderfury', chance: 0.16 }] } },
      { id: 'mc_geddon', name: 'Baron Geddon', hp: 4100, art: `${WH}/spell_fire_burnout.jpg`, lore: 'You are the Living Bomb!', rewards: { gold: [820, 1140], charXp: 960, guaranteed: { fiery_core: 2 }, loot: [{ itemId: 'thunderfury', chance: 0.16 }] } },
      { id: 'mc_shazzrah', name: 'Shazzrah', hp: 4200, art: `${WH}/spell_arcane_blink.jpg`, lore: 'Arcane-wielding Flamewaker.', rewards: { gold: [840, 1160], charXp: 980, guaranteed: { fiery_core: 2, illusion_dust: 8 }, loot: [{ itemId: 'elixir_mongoose', chance: 0.7 }] } },
      { id: 'mc_sulfuron', name: 'Sulfuron Harbinger', hp: 4500, art: `${WH}/inv_spear_05.jpg`, lore: 'Herald of the Firelord.', rewards: { gold: [900, 1240], charXp: 1040, guaranteed: { fiery_core: 2 }, loot: [{ itemId: 'dark_iron_bar', chance: 0.65 }] } },
      { id: 'mc_golemagg', name: 'Golemagg the Incinerator', hp: 4800, art: `${WH}/spell_fire_lavaspawn.jpg`, lore: 'Colossal molten giant.', rewards: { gold: [960, 1320], charXp: 1120, guaranteed: { fiery_core: 3 }, loot: [{ itemId: 'arcanite_bar', chance: 0.6 }] } },
      { id: 'mc_majordomo', name: 'Majordomo Executus', hp: 5100, art: `${WH}/inv_box_01.jpg`, lore: 'Defeat the Majordomo to summon Ragnaros!', rewards: { gold: [1040, 1420], charXp: 1200, guaranteed: { fiery_core: 3, large_brilliant_shard: 4 }, loot: [{ itemId: 'flask_titans', chance: 0.6 }] } },
      { id: 'mc_ragnaros', name: 'Ragnaros, The Firelord', hp: 6200, art: `${WH}/achievement_boss_ragnaros.jpg`, lore: '"TOO SOON!" Defeat Ragnaros to unlock Phase 5 (Zul\'Gurub & Blackwing Lair)!', rewards: { gold: [1650, 2250], charXp: 1850, guaranteed: { fiery_core: 5, arcanite_bar: 3 }, loot: [{ itemId: 'bonereavers_edge', chance: 0.45 }, { itemId: 'onslaught_girdle', chance: 0.45 }, { itemId: 'band_accuria', chance: 0.45 }, { itemId: 'crown_destruction', chance: 0.4 }, { itemId: 'sulfuras', chance: 0.25 }] } },
    ],
  },
  {
    id: 'zg',
    phase: 5,
    phaseLabel: 'Phase 5 · Level 60 Classic Raid',
    name: 'Zul\'Gurub (20-Man)',
    minLevel: 60,
    prereq: { raidId: 'mc', bossId: 'mc_ragnaros', label: 'Defeat Ragnaros in Molten Core' },
    art: `${WH}/achievement_boss_hakkar.jpg`,
    desc: 'Ancient Gurubashi jungle temple of the Soulflayer, Hakkar.',
    bosses: [
      { id: 'zg_jeklik', name: 'High Priestess Jeklik', hp: 3800, art: `${WH}/ability_hunter_pet_bat.jpg`, lore: 'Aspect of the Bat.', rewards: { gold: [720, 980], charXp: 880, guaranteed: { illusion_dust: 6 }, loot: [{ itemId: 'elixir_mongoose', chance: 0.6 }] } },
      { id: 'zg_venoxis', name: 'High Priest Venoxis', hp: 4100, art: `${WH}/ability_hunter_pet_windserpent.jpg`, lore: 'Aspect of the Serpent.', rewards: { gold: [780, 1050], charXp: 940, guaranteed: { dreamfoil: 6 }, loot: [{ itemId: 'savory_deviate', chance: 0.65 }] } },
      { id: 'zg_marli', name: 'High Priestess Mar\'li', hp: 4400, art: `${WH}/ability_hunter_pet_spider.jpg`, lore: 'Aspect of the Spider.', rewards: { gold: [840, 1140], charXp: 1000, guaranteed: { large_brilliant_shard: 3 }, loot: [{ itemId: 'nightfin_soup', chance: 0.65 }] } },
      { id: 'zg_mandokir', name: 'Bloodlord Mandokir', hp: 4800, art: `${WH}/ability_mount_raptor.jpg`, lore: 'DING! Grats! Defeat the Raptor Lord.', rewards: { gold: [920, 1260], charXp: 1100, guaranteed: { devilsaur_leather: 4 }, loot: [{ itemId: 'cloudkeeper_legplates', chance: 0.3 }] } },
      { id: 'zg_jindo', name: 'Jin\'do the Hexxer', hp: 5100, art: `${WH}/spell_shadow_hex.jpg`, lore: 'Master of dark troll curses.', rewards: { gold: [980, 1340], charXp: 1180, guaranteed: { righteous_orb: 2 }, loot: [{ itemId: 'flask_titans', chance: 0.5 }] } },
      { id: 'zg_hakkar', name: 'Hakkar the Soulflayer', hp: 6000, art: `${WH}/achievement_boss_hakkar.jpg`, lore: 'Heart of Hakkar awaits!', rewards: { gold: [1350, 1850], charXp: 1550, guaranteed: { black_lotus: 2, large_brilliant_shard: 4 }, loot: [{ itemId: 'edgemasters_handguards', chance: 0.38 }] } },
    ],
  },
  {
    id: 'bwl',
    phase: 5,
    phaseLabel: 'Phase 5 · Level 60 Classic Raid',
    name: 'Blackwing Lair (40-Man)',
    minLevel: 60,
    prereq: { raidId: 'mc', bossId: 'mc_ragnaros', label: 'Defeat Ragnaros in Molten Core' },
    art: `${WH}/achievement_boss_nefarion.jpg`,
    desc: 'Ascend Blackrock Spire to confront Vaelastrasz, Chromaggus, and Nefarian.',
    bosses: [
      { id: 'bwl_razorgore', name: 'Razorgore the Untamed', hp: 4800, art: `${WH}/inv_egg_05.jpg`, lore: 'Destroy the black dragon eggs.', rewards: { gold: [880, 1200], charXp: 1050, guaranteed: { black_dragonscale: 4 }, loot: [{ itemId: 'drake_talon_pauldrons', chance: 0.35 }] } },
      { id: 'bwl_vael', name: 'Vaelastrasz the Corrupt', hp: 5200, art: `${WH}/spell_fire_firearmor.jpg`, lore: 'Burning Adrenaline! The ultimate DPS race.', rewards: { gold: [960, 1300], charXp: 1150, guaranteed: { fiery_core: 3 }, loot: [{ itemId: 'grilled_squid', chance: 0.7 }] } },
      { id: 'bwl_broodlord', name: 'Broodlord Lashlayer', hp: 5600, art: `${WH}/ability_warrior_cleave.jpg`, lore: 'Through the Suppression Room.', rewards: { gold: [1040, 1400], charXp: 1220, guaranteed: { black_dragonscale: 5 }, loot: [{ itemId: 'maladath', chance: 0.42 }] } },
      { id: 'bwl_firemaw', name: 'Firemaw', hp: 6000, art: `${WH}/spell_fire_fireball02.jpg`, lore: 'Wing Buffet & Flame Buffet.', rewards: { gold: [1100, 1480], charXp: 1300, guaranteed: { elementium_ore: 1 }, loot: [{ itemId: 'cloak_firemaw', chance: 0.45 }] } },
      { id: 'bwl_ebonroc', name: 'Ebonroc', hp: 6300, art: `${WH}/spell_shadow_shadowform.jpg`, lore: 'Keeper of the coveted Drake Fang Talisman.', rewards: { gold: [1160, 1560], charXp: 1360, guaranteed: { elementium_ore: 1 }, loot: [{ itemId: 'drake_fang_talisman', chance: 0.45 }] } },
      { id: 'bwl_flamegor', name: 'Flamegor', hp: 6500, art: `${WH}/spell_fire_incinerate.jpg`, lore: 'Tranquilizing Shot ready!', rewards: { gold: [1200, 1620], charXp: 1400, guaranteed: { elementium_ore: 1, black_dragonscale: 5 }, loot: [{ itemId: 'flask_titans', chance: 0.65 }] } },
      { id: 'bwl_chromaggus', name: 'Chromaggus', hp: 7200, art: `${WH}/inv_misc_head_dragon_01.jpg`, lore: 'Five dragonflight breaths fused into one nightmare.', rewards: { gold: [1380, 1850], charXp: 1580, guaranteed: { elementium_ore: 2 }, loot: [{ itemId: 'chromatic_boots', chance: 0.45 }, { itemId: 'ashjrethul', chance: 0.4 }] } },
      { id: 'bwl_nefarian', name: 'Nefarian', hp: 8200, art: `${WH}/achievement_boss_nefarion.jpg`, lore: 'Defeat Nefarian to unlock Phase 6 (AQ20 & AQ40)!', rewards: { gold: [1900, 2600], charXp: 2150, guaranteed: { elementium_ore: 3, black_dragonscale: 8 }, loot: [{ itemId: 'ashkandi', chance: 0.45 }, { itemId: 'prestors_talisman', chance: 0.45 }] } },
    ],
  },
  {
    id: 'aq20',
    phase: 6,
    phaseLabel: 'Phase 6 · Level 60 Classic Raid',
    name: 'Ruins of Ahn\'Qiraj (AQ20)',
    minLevel: 60,
    prereq: { raidId: 'bwl', bossId: 'bwl_nefarian', label: 'Defeat Nefarian in Blackwing Lair' },
    art: `${WH}/achievement_boss_ossirian.jpg`,
    desc: 'Qiraji ruins in Silithus guarded by Ossirian the Unscarred.',
    bosses: [
      { id: 'aq20_kurinnaxx', name: 'Kurinnaxx', hp: 5600, art: `${WH}/inv_misc_monsterclaw_04.jpg`, lore: 'Sand-trap guardian.', rewards: { gold: [950, 1300], charXp: 1150, guaranteed: { thorium_bar: 6 }, loot: [{ itemId: 'grilled_squid', chance: 0.65 }] } },
      { id: 'aq20_rajaxx', name: 'General Rajaxx', hp: 6100, art: `${WH}/inv_axe_24.jpg`, lore: 'Commander of the Qiraji waves.', rewards: { gold: [1040, 1420], charXp: 1240, guaranteed: { large_brilliant_shard: 4 }, loot: [{ itemId: 'arcane_crystal', chance: 0.6 }] } },
      { id: 'aq20_moam', name: 'Moam', hp: 6500, art: `${WH}/spell_shadow_siphonmana.jpg`, lore: 'Obsidian destroyer.', rewards: { gold: [1120, 1520], charXp: 1320, guaranteed: { illusion_dust: 10 }, loot: [{ itemId: 'elixir_mongoose', chance: 0.75 }] } },
      { id: 'aq20_buru', name: 'Buru the Gorger', hp: 6900, art: `${WH}/inv_egg_03.jpg`, lore: 'Shatter the eggs to crack his shell!', rewards: { gold: [1200, 1620], charXp: 1400, guaranteed: { devilsaur_leather: 5 }, loot: [{ itemId: 'black_lotus', chance: 0.55 }] } },
      { id: 'aq20_ayamiss', name: 'Ayamiss the Hunter', hp: 7300, art: `${WH}/ability_hunter_pet_wasp.jpg`, lore: 'Winged silithid hive queen.', rewards: { gold: [1280, 1740], charXp: 1500, guaranteed: { righteous_orb: 3 }, loot: [{ itemId: 'flask_titans', chance: 0.55 }] } },
      { id: 'aq20_ossirian', name: 'Ossirian the Unscarred', hp: 8200, art: `${WH}/achievement_boss_ossirian.jpg`, lore: 'Lord of the Ruins of Ahn\'Qiraj.', rewards: { gold: [1650, 2200], charXp: 1900, guaranteed: { arcanite_bar: 4, black_lotus: 2 }, loot: [{ itemId: 'cloudkeeper_legplates', chance: 0.45 }] } },
    ],
  },
  {
    id: 'aq40',
    phase: 6,
    phaseLabel: 'Phase 6 · Level 60 Classic Raid',
    name: 'Temple of Ahn\'Qiraj (AQ40)',
    minLevel: 60,
    prereq: { raidId: 'bwl', bossId: 'bwl_nefarian', label: 'Defeat Nefarian in Blackwing Lair' },
    art: `${WH}/achievement_boss_cthun.jpg`,
    desc: 'Descend into the subterranean hive to challenge Twin Emperors and C\'Thun.',
    bosses: [
      { id: 'aq40_skeram', name: 'The Prophet Skeram', hp: 6800, art: `${WH}/spell_shadow_mindsteal.jpg`, lore: 'First herald of C\'Thun.', rewards: { gold: [1250, 1700], charXp: 1450, guaranteed: { arcanite_bar: 3 }, loot: [{ itemId: 'breastplate_annihilation', chance: 0.45 }] } },
      { id: 'aq40_sartura', name: 'Battleguard Sartura', hp: 7400, art: `${WH}/ability_whirlwind.jpg`, lore: 'Relentless whirlwind warrior.', rewards: { gold: [1350, 1820], charXp: 1560, guaranteed: { black_lotus: 2 }, loot: [{ itemId: 'grilled_squid', chance: 0.75 }] } },
      { id: 'aq40_fankriss', name: 'Fankriss the Unyielding', hp: 7900, art: `${WH}/inv_misc_monsterclaw_01.jpg`, lore: 'Armored silithid colossus.', rewards: { gold: [1450, 1950], charXp: 1680, guaranteed: { righteous_orb: 3 }, loot: [{ itemId: 'flask_titans', chance: 0.7 }] } },
      { id: 'aq40_huhuran', name: 'Princess Huhuran', hp: 8500, art: `${WH}/spell_nature_corrosivebreath.jpg`, lore: 'Nature resist check!', rewards: { gold: [1580, 2120], charXp: 1800, guaranteed: { elementium_ore: 2 }, loot: [{ itemId: 'elixir_mongoose', chance: 0.8 }] } },
      { id: 'aq40_twins', name: 'The Twin Emperors', hp: 9400, art: `${WH}/inv_sword_59.jpg`, lore: 'Vek\'lor & Vek\'nilash — true raid coordination.', rewards: { gold: [1800, 2420], charXp: 2050, guaranteed: { elementium_ore: 3, arcanite_bar: 4 }, loot: [{ itemId: 'enchant_crusader', chance: 0.45 }] } },
      { id: 'aq40_ouro', name: 'Ouro the Sandworm', hp: 9900, art: `${WH}/spell_nature_earthquake.jpg`, lore: 'Colossal subterranean sandworm.', rewards: { gold: [1920, 2580], charXp: 2180, guaranteed: { black_lotus: 3 }, loot: [{ itemId: 'cloudkeeper_legplates', chance: 0.4 }] } },
      { id: 'aq40_cthun', name: 'C\'Thun, Old God of Madness', hp: 11800, art: `${WH}/achievement_boss_cthun.jpg`, lore: 'Slay C\'Thun to unlock Phase 7: Naxxramas!', rewards: { gold: [2600, 3500], charXp: 2850, guaranteed: { elementium_ore: 5, black_lotus: 4 }, loot: [{ itemId: 'ashkandi', chance: 0.45 }, { itemId: 'thunderfury', chance: 0.25 }] } },
    ],
  },
  {
    id: 'naxx',
    phase: 7,
    phaseLabel: 'Phase 7 · Level 60 Classic Raid',
    name: 'Naxxramas (40-Man)',
    minLevel: 60,
    prereq: { raidId: 'aq40', bossId: 'aq40_cthun', label: 'Defeat C\'Thun in Temple of Ahn\'Qiraj' },
    art: `${WH}/achievement_boss_kelthuzad_01.jpg`,
    desc: 'The floating Dread Citadel — Patchwerk, Four Horsemen, Sapphiron & Kel\'Thuzad.',
    bosses: [
      { id: 'naxx_anub', name: 'Anub\'Rekhan', hp: 8800, art: `${WH}/achievement_boss_anubrekhan.jpg`, lore: 'Arachnid Quarter opener.', rewards: { gold: [1750, 2350], charXp: 1980, guaranteed: { righteous_orb: 3 }, loot: [{ itemId: 'flask_titans', chance: 0.75 }] } },
      { id: 'naxx_patchwerk', name: 'Patchwerk', hp: 9900, art: `${WH}/achievement_boss_patchwerk.jpg`, lore: '"Patchwerk want to play!" Pure strength & volume check.', rewards: { gold: [2000, 2700], charXp: 2250, guaranteed: { arcanite_bar: 4 }, loot: [{ itemId: 'grilled_squid', chance: 0.85 }] } },
      { id: 'naxx_razuvious', name: 'Instructor Razuvious', hp: 10600, art: `${WH}/achievement_boss_instructorrazuvious.jpg`, lore: 'Master of the Death Knights.', rewards: { gold: [2150, 2900], charXp: 2400, guaranteed: { elementium_ore: 3 }, loot: [{ itemId: 'enchant_crusader', chance: 0.5 }] } },
      { id: 'naxx_loatheb', name: 'Loatheb', hp: 11200, art: `${WH}/achievement_boss_loatheb.jpg`, lore: 'Plague Quarter nightmare.', rewards: { gold: [2300, 3100], charXp: 2550, guaranteed: { black_lotus: 4 }, loot: [{ itemId: 'elixir_mongoose', chance: 0.9 }] } },
      { id: 'naxx_horsemen', name: 'The Four Horsemen', hp: 12400, art: `${WH}/achievement_boss_fourhorsemen.jpg`, lore: 'Thane Korth\'azz, Lady Blaumeux, Sir Zeliek & Highlord Mograine.', rewards: { gold: [2650, 3550], charXp: 2900, guaranteed: { elementium_ore: 4, righteous_orb: 4 }, loot: [{ itemId: 'drake_fang_talisman', chance: 0.45 }] } },
      { id: 'naxx_sapphiron', name: 'Sapphiron', hp: 13800, art: `${WH}/achievement_boss_sapphiron_01.jpg`, lore: 'Frost Wyrm guardian of the Frostwyrm Lair.', rewards: { gold: [3050, 4100], charXp: 3300, guaranteed: { elementium_ore: 5, black_lotus: 4 }, loot: [{ itemId: 'slayers_crest', chance: 0.55 }] } },
      { id: 'naxx_kt', name: 'Kel\'Thuzad', hp: 16200, art: `${WH}/achievement_boss_kelthuzad_01.jpg`, lore: 'Defeat Kel\'Thuzad to unlock the Phase 8 SoD Finale: Scarlet Enclave!', rewards: { gold: [4200, 5600], charXp: 4600, guaranteed: { elementium_ore: 8, black_lotus: 6, arcanite_bar: 6 }, loot: [{ itemId: 'might_of_menethil', chance: 0.6 }, { itemId: 'sulfuras', chance: 0.3 }, { itemId: 'thunderfury', chance: 0.3 }] } },
    ],
  },
  {
    id: 'scarlet_enclave',
    phase: 8,
    phaseLabel: 'Phase 8 · SoD Level 60 Finale Raid',
    name: 'Scarlet Enclave (SoD Endgame)',
    minLevel: 60,
    prereq: { raidId: 'naxx', bossId: 'naxx_kt', label: 'Defeat Kel\'Thuzad in Naxxramas' },
    art: `${WH}/spell_holy_ashbringer.jpg`,
    desc: 'Season of Discovery Phase 8 Finale! Storm New Avalon and confront Balnazzar, Lillian Voss, and Grand Crusader Caldoran.',
    bosses: [
      { id: 'se_balnazzar', name: 'Balnazzar, Dreadlord Usurper', hp: 12800, art: `${WH}/spell_shadow_vampiricaura.jpg`, lore: 'The Nathrezim pulling the Scarlet Crusade\'s strings.', rewards: { gold: [2800, 3750], charXp: 3200, guaranteed: { scarlet_insignia: 2, righteous_orb: 4 }, loot: [{ itemId: 'flask_titans', chance: 0.85 }] } },
      { id: 'se_beatrix', name: 'High Commander Beatrix', hp: 13800, art: `${WH}/ability_paladin_artofwar.jpg`, lore: 'Hold the New Avalon ramparts against the Scarlet phalanx!', rewards: { gold: [3100, 4150], charXp: 3500, guaranteed: { scarlet_insignia: 2, elementium_ore: 4 }, loot: [{ itemId: 'grilled_squid', chance: 0.9 }] } },
      { id: 'se_solistrasza', name: 'Solistrasza', hp: 14800, art: `${WH}/inv_misc_head_dragon_red.jpg`, lore: 'Captive Red Dragonflame guardian.', rewards: { gold: [3400, 4550], charXp: 3800, guaranteed: { scarlet_insignia: 3, black_lotus: 4 }, loot: [{ itemId: 'scarlet_insignia_trinket', chance: 0.45 }] } },
      { id: 'se_mason', name: 'Mason the Echo', hp: 15800, art: `${WH}/inv_sword_48.jpg`, lore: 'Spectral blademaster haunting the harbor.', rewards: { gold: [3700, 4950], charXp: 4100, guaranteed: { scarlet_insignia: 3, arcanite_bar: 5 }, loot: [{ itemId: 'enchant_crusader', chance: 0.65 }] } },
      { id: 'se_voss', name: 'Lillian Voss', hp: 17200, art: `${WH}/ability_rogue_shadowdance.jpg`, lore: 'Unleash violet shadowflame in the Monastery crypts.', rewards: { gold: [4200, 5600], charXp: 4600, guaranteed: { scarlet_insignia: 4, elementium_ore: 6 }, loot: [{ itemId: 'scarlet_insignia_trinket', chance: 0.6 }] } },
      { id: 'se_caldoran', name: 'Grand Crusader Caldoran', hp: 21000, art: `${WH}/spell_holy_ashbringer.jpg`, lore: 'The ultimate Season of Discovery confrontation for the Light of the Ashbringer!', rewards: { gold: [6000, 8500], charXp: 6500, guaranteed: { scarlet_insignia: 8, elementium_ore: 10, black_lotus: 8 }, loot: [{ itemId: 'corrupted_ashbringer', chance: 0.55 }, { itemId: 'scarlet_insignia_trinket', chance: 0.7 }] } },
    ],
  },
];

export function getDungeon(id) {
  return DUNGEONS.find((d) => d.id === id) || DUNGEONS[0];
}

export function getRaid(id) {
  return CLASSIC_RAIDS.find((r) => r.id === id) || CLASSIC_RAIDS[0];
}

export function getActiveRaidBoss(raidId, bossIndex = 0) {
  const raid = getRaid(raidId);
  const idx = Math.max(0, Math.min(bossIndex, raid.bosses.length - 1));
  return { raid, boss: raid.bosses[idx], bossIndex: idx };
}

export function isRaidUnlocked(state, raid) {
  if (state.character.level < raid.minLevel) {
    return { unlocked: false, reason: `Requires Hero Level ${raid.minLevel}` };
  }
  if (raid.prereq) {
    const kills = state.combat.raidProgress?.[raid.prereq.raidId]?.kills?.[raid.prereq.bossId] || 0;
    if (kills < 1) {
      return { unlocked: false, reason: raid.prereq.label };
    }
  }
  return { unlocked: true, reason: '' };
}

// === OUTDOOR CLASSIC QUESTING ZONES (Idle Mob Farming: Cloths, Meats, Random Drops & Much Reduced XP!) ===
export const QUESTING_ZONES = [
  {
    id: 'elwynn_durotar',
    name: 'Elwynn Forest / Durotar',
    levelRange: '1–10',
    minLevel: 1,
    art: `${WH}/inv_misc_head_boar_01.jpg`,
    desc: 'Starter outdoor zones. Farm Defias Thugs, Kobolds & Boars for Linen Cloth and Boar Meat.',
    mobs: [
      { name: 'Defias Cutpurse', hp: 55, xp: 4, gold: [2, 5], art: `${WH}/inv_helmet_66.jpg` },
      { name: 'Kobold Geomancer', hp: 60, xp: 5, gold: [2, 6], art: `${WH}/spell_fire_fireball.jpg` },
      { name: 'Stonetusk Boar', hp: 50, xp: 4, gold: [1, 4], art: `${WH}/inv_misc_head_boar_01.jpg` },
    ],
    drops: [
      { itemId: 'linen_cloth', qty: 2, chance: 0.58 },
      { itemId: 'boar_meat', qty: 1, chance: 0.45 },
      { itemId: 'light_leather', qty: 1, chance: 0.3 },
      { itemId: 'rough_stone', qty: 1, chance: 0.22 },
      { itemId: 'linen_cloak', qty: 1, chance: 0.04 },
    ],
  },
  {
    id: 'westfall_barrens',
    name: 'Westfall / The Barrens',
    levelRange: '10–20',
    minLevel: 8,
    art: `${WH}/ability_hunter_pet_hyena.jpg`,
    desc: 'Sunlit plains teeming with Defias Pillagers, Quilboar & Savanna Beasts. Great for Linen & Wool Cloth.',
    mobs: [
      { name: 'Defias Pillager', hp: 105, xp: 8, gold: [5, 10], art: `${WH}/spell_fire_firebolt02.jpg` },
      { name: 'Razormane Quilboar', hp: 115, xp: 8, gold: [5, 11], art: `${WH}/inv_misc_head_boar_01.jpg` },
      { name: 'Savanna Prowler', hp: 100, xp: 7, gold: [4, 9], art: `${WH}/ability_mount_jungletiger.jpg` },
    ],
    drops: [
      { itemId: 'wool_cloth', qty: 2, chance: 0.55 },
      { itemId: 'linen_cloth', qty: 2, chance: 0.4 },
      { itemId: 'medium_leather', qty: 1, chance: 0.32 },
      { itemId: 'wolf_meat', qty: 1, chance: 0.35 },
      { itemId: 'strange_dust', qty: 1, chance: 0.18 },
    ],
  },
  {
    id: 'hillsbrad_duskwood',
    name: 'Hillsbrad / Duskwood',
    levelRange: '20–30',
    minLevel: 18,
    art: `${WH}/spell_shadow_raisedead.jpg`,
    desc: 'Misty Syndicate camps & haunted crypts yielding Silk Cloth, Heavy Leather & Vision Dust.',
    mobs: [
      { name: 'Syndicate Assassin', hp: 185, xp: 12, gold: [9, 18], art: `${WH}/ability_stealth.jpg` },
      { name: 'Skeletal Fiend', hp: 195, xp: 13, gold: [10, 19], art: `${WH}/inv_misc_bone_skull_01.jpg` },
      { name: 'Elder Shadowmaw Wolf', hp: 180, xp: 12, gold: [8, 16], art: `${WH}/ability_hunter_pet_wolf.jpg` },
    ],
    drops: [
      { itemId: 'silk_cloth', qty: 2, chance: 0.58 },
      { itemId: 'wool_cloth', qty: 2, chance: 0.35 },
      { itemId: 'wolf_meat', qty: 2, chance: 0.38 },
      { itemId: 'heavy_leather', qty: 1, chance: 0.3 },
      { itemId: 'vision_dust', qty: 1, chance: 0.2 },
    ],
  },
  {
    id: 'stv',
    name: 'Stranglethorn Vale',
    levelRange: '30–40',
    minLevel: 28,
    art: `${WH}/ability_mount_raptor.jpg`,
    desc: 'Wild jungle of Bloodsail Buccaneers & Gurubashi Trolls. Rich in Silk, Mageweave & rare Macaw pets!',
    mobs: [
      { name: 'Bloodsail Buccaneer', hp: 310, xp: 17, gold: [16, 28], art: `${WH}/inv_sword_17.jpg` },
      { name: 'Kurzen Medicine Man', hp: 325, xp: 18, gold: [17, 30], art: `${WH}/spell_nature_healingtouch.jpg` },
      { name: 'Stranglethorn Tiger', hp: 300, xp: 16, gold: [14, 24], art: `${WH}/ability_druid_catform.jpg` },
    ],
    drops: [
      { itemId: 'mageweave_cloth', qty: 2, chance: 0.55 },
      { itemId: 'silk_cloth', qty: 3, chance: 0.45 },
      { itemId: 'thick_leather', qty: 2, chance: 0.3 },
      { itemId: 'wolf_meat', qty: 2, chance: 0.35 },
      { itemId: 'azure_silk_cloak', qty: 1, chance: 0.03 },
    ],
  },
  {
    id: 'tanaris_hinterlands',
    name: 'Tanaris / The Hinterlands',
    levelRange: '40–50',
    minLevel: 38,
    art: `${WH}/achievement_boss_chiefukorzsandscalp.jpg`,
    desc: 'Sun-bleached Wastewander camps & Troll mesas dropping Mageweave, Runecloth & Solid Stone.',
    mobs: [
      { name: 'Wastewander Bandit', hp: 470, xp: 22, gold: [24, 42], art: `${WH}/inv_misc_bandana_01.jpg` },
      { name: 'Vilebranch Headhunter', hp: 500, xp: 24, gold: [26, 45], art: `${WH}/inv_axe_11.jpg` },
      { name: 'Dune Sandstalker', hp: 460, xp: 22, gold: [22, 38], art: `${WH}/inv_misc_monsterclaw_04.jpg` },
    ],
    drops: [
      { itemId: 'runecloth', qty: 2, chance: 0.52 },
      { itemId: 'mageweave_cloth', qty: 3, chance: 0.45 },
      { itemId: 'rugged_leather', qty: 2, chance: 0.3 },
      { itemId: 'sandworm_meat', qty: 1, chance: 0.22 },
      { itemId: 'solid_stone', qty: 2, chance: 0.22 },
    ],
  },
  {
    id: 'plaguelands_felwood',
    name: 'Plaguelands & Felwood',
    levelRange: '50–60',
    minLevel: 48,
    art: `${WH}/spell_shadow_blackplague.jpg`,
    desc: 'Endgame outdoor zones! Farm Jadefire Satyrs & Scarlet Zealots for Runecloth, Felcloth & Sandworm Meat.',
    mobs: [
      { name: 'Jadefire Satyr', hp: 720, xp: 28, gold: [38, 66], art: `${WH}/spell_shadow_shadowbolt.jpg` },
      { name: 'Scarlet Archmage', hp: 760, xp: 30, gold: [42, 72], art: `${WH}/spell_fire_selfdestruct.jpg` },
      { name: 'Silithid Hive Ravager', hp: 740, xp: 29, gold: [40, 68], art: `${WH}/ability_hunter_pet_wasp.jpg` },
    ],
    drops: [
      { itemId: 'runecloth', qty: 3, chance: 0.65 },
      { itemId: 'felcloth', qty: 1, chance: 0.25 },
      { itemId: 'sandworm_meat', qty: 1, chance: 0.35 },
      { itemId: 'illusion_dust', qty: 1, chance: 0.22 },
      { itemId: 'edgemasters_handguards', qty: 1, chance: 0.008 },
    ],
  },
];

export function getQuestingZone(id) {
  return QUESTING_ZONES.find((z) => z.id === id) || QUESTING_ZONES[0];
}
