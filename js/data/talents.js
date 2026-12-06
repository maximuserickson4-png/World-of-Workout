// Authentic Classic World of Warcraft 3-Tree Talent Trees for all 9 Classes
// Unlocks at Hero Level 10 (1 talent point per level up to 51 points at Level 60!)

const WH = 'https://wow.zamimg.com/images/wow/icons/large';

// Helper to build a clean 4-tier tree (Tier 0: 0 pts, Tier 1: 5 pts, Tier 2: 10 pts, Tier 3 Capstone: 15 pts)
function tree(id, name, color, iconUrl, nodes) {
  return { id, name, color, iconUrl, nodes };
}

function node(id, name, tier, maxRank, iconUrl, desc, effectPerRank) {
  return { id, name, tier, reqPoints: tier * 5, maxRank, iconUrl, desc, effectPerRank };
}

export const TALENT_TREES = {
  warrior: [
    tree('arms', 'Arms', '#e07a5f', `${WH}/ability_rogue_eviscerate.jpg`, [
      node('w_a1', 'Improved Heroic Strike', 0, 5, `${WH}/ability_rogue_ambush.jpg`, '+4% Weighted Lift Boss Damage per rank.', { weightedDmgMult: 0.04 }),
      node('w_a2', 'Deflection', 0, 5, `${WH}/ability_parry.jpg`, '+3% Blacksmithing & Mining Speed per rank.', { idleSpeed: 0.03 }),
      node('w_a3', 'Deep Wounds', 1, 5, `${WH}/ability_backstab.jpg`, '+2% Critical Strike Chance per rank.', { critChance: 0.02 }),
      node('w_a4', 'Impale', 2, 5, `${WH}/ability_searingarrow.jpg`, '+8% PR / 1RM Boss Shatter Damage per rank.', { prCritMult: 0.08 }),
      node('w_a5', 'Mortal Strike', 3, 1, `${WH}/ability_warrior_savageblow.jpg`, 'Capstone: +45 Raid Power & +10% Global Boss Damage.', { raidPower: 45, raidDmgMult: 0.1 }),
    ]),
    tree('fury', 'Fury', '#ef4444', `${WH}/ability_warrior_innerrage.jpg`, [
      node('w_f1', 'Cruelty', 0, 5, `${WH}/ability_rogue_eviscerate.jpg`, '+2% Critical Strike Chance per rank.', { critChance: 0.02 }),
      node('w_f2', 'Booming Voice', 0, 5, `${WH}/spell_nature_purge.jpg`, '+4% Workout & Quest XP per rank.', { xpBonus: 0.04 }),
      node('w_f3', 'Enrage', 1, 5, `${WH}/spell_shadow_unholyfrenzy.jpg`, '+10 Raid Power per rank.', { raidPower: 10 }),
      node('w_f4', 'Flurry', 2, 5, `${WH}/ability_ghoulfrenzy.jpg`, '+4% Idle Profession Speed per rank.', { idleSpeed: 0.04 }),
      node('w_f5', 'Bloodthirst', 3, 1, `${WH}/spell_nature_bloodlust.jpg`, 'Capstone: +12% Crit Chance & +15% Double Loot chance.', { critChance: 0.12, doubleLoot: 0.15 }),
    ]),
    tree('prot_w', 'Protection', '#60a5fa', `${WH}/inv_shield_06.jpg`, [
      node('w_p1', 'Anticipation', 0, 5, `${WH}/spell_nature_mirrorimage.jpg`, '+3% Crafting Material Preservation per rank.', { resourceSave: 0.03 }),
      node('w_p2', 'Toughness', 0, 5, `${WH}/spell_holy_devotion.jpg`, '+4 hours Extra Rest Grace per rank.', { extraRestHours: 4 }),
      node('w_p3', 'Iron Will', 1, 5, `${WH}/spell_magic_magearmor.jpg`, '+5% Gold from Dungeons, Raids & Quests per rank.', { goldBonus: 0.05 }),
      node('w_p4', 'One-Handed Mastery', 2, 5, `${WH}/inv_sword_20.jpg`, '+12 Raid Power & +2% Rare Drop Luck per rank.', { raidPower: 12, rareLuck: 0.02 }),
      node('w_p5', 'Shield Slam', 3, 1, `${WH}/inv_shield_05.jpg`, 'Capstone: +24h Extra Rest Grace & +15% Mat Preservation.', { extraRestHours: 24, resourceSave: 0.15 }),
    ]),
  ],

  rogue: [
    tree('assassination', 'Assassination', '#22c55e', `${WH}/ability_rogue_eviscerate.jpg`, [
      node('r_a1', 'Malice', 0, 5, `${WH}/ability_racial_bloodrage.jpg`, '+2% Critical Strike Chance per rank.', { critChance: 0.02 }),
      node('r_a2', 'Ruthlessness', 0, 5, `${WH}/ability_druid_disembowel.jpg`, '+4% Calisthenics Boss Damage per rank.', { calisthenicsDmgMult: 0.04 }),
      node('r_a3', 'Lethality', 1, 5, `${WH}/ability_criticalstrike.jpg`, '+8% PR / 1RM Crit Multiplier per rank.', { prCritMult: 0.08 }),
      node('r_a4', 'Vile Poisons', 2, 5, `${WH}/ability_rogue_feigndeath.jpg`, '+10 Raid Power & +3% Rare Drop Luck per rank.', { raidPower: 10, rareLuck: 0.03 }),
      node('r_a5', 'Cold Blood', 3, 1, `${WH}/spell_ice_lament.jpg`, 'Capstone: +15% Crit Chance & +40 Raid Power.', { critChance: 0.15, raidPower: 40 }),
    ]),
    tree('combat', 'Combat', '#facc15', `${WH}/ability_backstab.jpg`, [
      node('r_c1', 'Precision', 0, 5, `${WH}/ability_marksmanship.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('r_c2', 'Dual Wield Spec', 0, 5, `${WH}/ability_dualwield.jpg`, '+10 Raid Power per rank.', { raidPower: 10 }),
      node('r_c3', 'Blade Flurry', 1, 5, `${WH}/ability_warrior_punishingblow.jpg`, '+4% Global Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('r_c4', 'Weapon Expertise', 2, 5, `${WH}/spell_holy_blessingofstrength.jpg`, '+4% Workout & Profession XP per rank.', { xpBonus: 0.04 }),
      node('r_c5', 'Adrenaline Rush', 3, 1, `${WH}/spell_shadow_shadowworddominate.jpg`, 'Capstone: +20% Idle Speed & +15% Boss Damage.', { idleSpeed: 0.2, raidDmgMult: 0.15 }),
    ]),
    tree('subtlety', 'Subtlety', '#a855f7', `${WH}/ability_stealth.jpg`, [
      node('r_s1', 'Master of Deception', 0, 5, `${WH}/spell_shadow_charm.jpg`, '+3% Double Loot Chance per rank.', { doubleLoot: 0.03 }),
      node('r_s2', 'Sleight of Hand', 0, 5, `${WH}/ability_rogue_feint.jpg`, '+6% Gold Find per rank.', { goldBonus: 0.06 }),
      node('r_s3', 'Initiative', 1, 5, `${WH}/spell_shadow_fumble.jpg`, '+3% Material Preservation per rank.', { resourceSave: 0.03 }),
      node('r_s4', 'Serrated Blades', 2, 5, `${WH}/inv_sword_17.jpg`, '+3% Rare Pet & Drop Luck per rank.', { rareLuck: 0.03 }),
      node('r_s5', 'Preparation', 3, 1, `${WH}/spell_shadow_antishadow.jpg`, 'Capstone: +18% Double Loot & +20% Rare Drop Luck.', { doubleLoot: 0.18, rareLuck: 0.2 }),
    ]),
  ],

  hunter: [
    tree('bm', 'Beast Mastery', '#4ade80', `${WH}/ability_hunter_beasttaming.jpg`, [
      node('h_b1', 'Endurance Training', 0, 5, `${WH}/spell_nature_reincarnation.jpg`, '+4% Cardio & Endurance Boss Damage per rank.', { cardioDmgMult: 0.04 }),
      node('h_b2', 'Swift Aspects', 0, 5, `${WH}/ability_mount_jungletiger.jpg`, '+4% Global Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('h_b3', 'Ferocity', 1, 5, `${WH}/inv_misc_monsterclaw_04.jpg`, '+2% Crit Chance & +2% Pet Drop Luck per rank.', { critChance: 0.02, rareLuck: 0.02 }),
      node('h_b4', 'Frenzy', 2, 5, `${WH}/inv_misc_monsterclaw_03.jpg`, '+12 Raid Power per rank.', { raidPower: 12 }),
      node('h_b5', 'Bestial Wrath', 3, 1, `${WH}/ability_druid_ferociousbite.jpg`, 'Capstone: +50 Raid Power & +20% Rare Pet/Drop Luck.', { raidPower: 50, rareLuck: 0.2 }),
    ]),
    tree('mm', 'Marksmanship', '#38bdf8', `${WH}/ability_marksmanship.jpg`, [
      node('h_m1', 'Lethal Shots', 0, 5, `${WH}/ability_searingarrow.jpg`, '+2% Critical Strike Chance per rank.', { critChance: 0.02 }),
      node('h_m2', 'Efficiency', 0, 5, `${WH}/spell_frost_wizardmark.jpg`, '+3% Material Preservation per rank.', { resourceSave: 0.03 }),
      node('h_m3', 'Aimed Shot', 1, 5, `${WH}/inv_spear_07.jpg`, '+8% PR / 1RM Crit Damage per rank.', { prCritMult: 0.08 }),
      node('h_m4', 'Mortal Shots', 2, 5, `${WH}/ability_piercedamage.jpg`, '+4% Global Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('h_m5', 'Trueshot Aura', 3, 1, `${WH}/ability_trueshot.jpg`, 'Capstone: +55 Raid Power & +10% Crit Chance.', { raidPower: 55, critChance: 0.1 }),
    ]),
    tree('surv', 'Survival', '#f59e0b', `${WH}/ability_hunter_swiftstrike.jpg`, [
      node('h_s1', 'Monster Slaying', 0, 5, `${WH}/inv_misc_head_dragon_black.jpg`, '+4% Workout & Profession XP per rank.', { xpBonus: 0.04 }),
      node('h_s2', 'Savage Strikes', 0, 5, `${WH}/ability_racial_bloodrage.jpg`, '+3% Double Loot Chance per rank.', { doubleLoot: 0.03 }),
      node('h_s3', 'Survivalist', 1, 5, `${WH}/spell_shadow_twilight.jpg`, '+5h Extra Rest Grace per rank.', { extraRestHours: 5 }),
      node('h_s4', 'Lightning Reflexes', 2, 5, `${WH}/spell_nature_invisibilty.jpg`, '+4% Idle Speed & +5% Gold per rank.', { idleSpeed: 0.04, goldBonus: 0.05 }),
      node('h_s5', 'Wyvern Sting', 3, 1, `${WH}/inv_spear_02.jpg`, 'Capstone: +15% XP, +15% Double Loot & +15% Idle Speed.', { xpBonus: 0.15, doubleLoot: 0.15, idleSpeed: 0.15 }),
    ]),
  ],

  mage: [
    tree('arcane', 'Arcane', '#69ccf0', `${WH}/spell_holy_magicalsentry.jpg`, [
      node('m_a1', 'Arcane Focus', 0, 5, `${WH}/spell_holy_devotion.jpg`, '+4% Workout & Profession XP per rank.', { xpBonus: 0.04 }),
      node('m_a2', 'Arcane Concentration', 0, 5, `${WH}/spell_shadow_manaburn.jpg`, '+4% Material Preservation per rank.', { resourceSave: 0.04 }),
      node('m_a3', 'Arcane Mind', 1, 5, `${WH}/spell_shadow_charm.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('m_a4', 'Arcane Instability', 2, 5, `${WH}/spell_shadow_teleport.jpg`, '+2% Crit & +3% Boss Damage per rank.', { critChance: 0.02, raidDmgMult: 0.03 }),
      node('m_a5', 'Arcane Power', 3, 1, `${WH}/spell_nature_lightning.jpg`, 'Capstone: +20% Boss Damage & +15% Mat Preservation.', { raidDmgMult: 0.2, resourceSave: 0.15 }),
    ]),
    tree('fire', 'Fire', '#f97316', `${WH}/spell_fire_firebolt02.jpg`, [
      node('m_f1', 'Ignite', 0, 5, `${WH}/spell_fire_incinerate.jpg`, '+9% PR / 1RM Boss Shatter Damage per rank.', { prCritMult: 0.09 }),
      node('m_f2', 'Flame Throwing', 0, 5, `${WH}/spell_fire_flare.jpg`, '+10 Raid Power per rank.', { raidPower: 10 }),
      node('m_f3', 'Critical Mass', 1, 5, `${WH}/spell_nature_wispheal.jpg`, '+3% Crit Chance per rank.', { critChance: 0.03 }),
      node('m_f4', 'Fire Power', 2, 5, `${WH}/spell_fire_immolation.jpg`, '+4% Global Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('m_f5', 'Combustion', 3, 1, `${WH}/spell_fire_sealoffire.jpg`, 'Capstone: +15% Crit & +35% PR Shatter Multiplier.', { critChance: 0.15, prCritMult: 0.35 }),
    ]),
    tree('frost', 'Frost', '#38bdf8', `${WH}/spell_frost_frostbolt02.jpg`, [
      node('m_i1', 'Elemental Precision', 0, 5, `${WH}/spell_ice_magicdamage.jpg`, '+3% Double Loot per rank.', { doubleLoot: 0.03 }),
      node('m_i2', 'Permafrost', 0, 5, `${WH}/spell_frost_wisp.jpg`, '+5h Extra Rest Grace per rank.', { extraRestHours: 5 }),
      node('m_i3', 'Shatter', 1, 5, `${WH}/spell_frost_frostshock.jpg`, '+3% Rare Drop Luck per rank.', { rareLuck: 0.03 }),
      node('m_i4', 'Ice Shards', 2, 5, `${WH}/spell_frost_iceshard.jpg`, '+12 Raid Power & +5% Gold per rank.', { raidPower: 12, goldBonus: 0.05 }),
      node('m_i5', 'Ice Barrier', 3, 1, `${WH}/spell_ice_lament.jpg`, 'Capstone: +24h Rest Grace & +18% Idle Speed.', { extraRestHours: 24, idleSpeed: 0.18 }),
    ]),
  ],

  paladin: [
    tree('holy_p', 'Holy', '#facc15', `${WH}/spell_holy_holybolt.jpg`, [
      node('p_h1', 'Divine Strength', 0, 5, `${WH}/ability_golemthunderclap.jpg`, '+10 Raid Power per rank.', { raidPower: 10 }),
      node('p_h2', 'Divine Intellect', 0, 5, `${WH}/spell_nature_sleep.jpg`, '+4% Workout & Profession XP per rank.', { xpBonus: 0.04 }),
      node('p_h3', 'Illumination', 1, 5, `${WH}/spell_holy_greaterheal.jpg`, '+4% Material Preservation per rank.', { resourceSave: 0.04 }),
      node('p_h4', 'Holy Power', 2, 5, `${WH}/spell_holy_power.jpg`, '+2% Crit & +4% Idle Speed per rank.', { critChance: 0.02, idleSpeed: 0.04 }),
      node('p_h5', 'Holy Shock', 3, 1, `${WH}/spell_holy_searinglight.jpg`, 'Capstone: +20% XP & +15% Material Preservation.', { xpBonus: 0.2, resourceSave: 0.15 }),
    ]),
    tree('prot_p', 'Protection', '#60a5fa', `${WH}/spell_holy_devotionaura.jpg`, [
      node('p_p1', 'Redoubt', 0, 5, `${WH}/ability_defend.jpg`, '+5h Extra Rest Grace per rank.', { extraRestHours: 5 }),
      node('p_p2', 'Precision', 0, 5, `${WH}/ability_rogue_ambush.jpg`, '+3% Double Loot per rank.', { doubleLoot: 0.03 }),
      node('p_p3', 'Blessing of Sanctuary', 1, 5, `${WH}/spell_nature_lightningshield.jpg`, '+6% Gold Find per rank.', { goldBonus: 0.06 }),
      node('p_p4', 'One-Handed Spec', 2, 5, `${WH}/inv_sword_20.jpg`, '+4% Global Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('p_p5', 'Holy Shield', 3, 1, `${WH}/spell_holy_blessingofprotection.jpg`, 'Capstone: +36h Rest Grace & +18% Rare Drop Luck.', { extraRestHours: 36, rareLuck: 0.18 }),
    ]),
    tree('ret', 'Retribution', '#f472b6', `${WH}/spell_holy_auraoflight.jpg`, [
      node('p_r1', 'Benediction', 0, 5, `${WH}/spell_frost_windwalkon.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('p_r2', 'Conviction', 0, 5, `${WH}/spell_holy_retributionaura.jpg`, '+2% Crit Chance per rank.', { critChance: 0.02 }),
      node('p_r3', 'Sanctity Aura', 1, 5, `${WH}/spell_holy_mindvision.jpg`, '+4% Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('p_r4', 'Vengeance', 2, 5, `${WH}/ability_racial_avatar.jpg`, '+8% PR Shatter Multiplier per rank.', { prCritMult: 0.08 }),
      node('p_r5', 'Repentance', 3, 1, `${WH}/spell_holy_prayerofhealing.jpg`, 'Capstone: +50 Raid Power & +12% Crit Chance.', { raidPower: 50, critChance: 0.12 }),
    ]),
  ],

  priest: [
    tree('disc', 'Discipline', '#e2e8f0', `${WH}/spell_holy_wordfortitude.jpg`, [
      node('pr_d1', 'Unbreakable Will', 0, 5, `${WH}/spell_magic_magearmor.jpg`, '+5h Extra Rest Grace per rank.', { extraRestHours: 5 }),
      node('pr_d2', 'Mental Agility', 0, 5, `${WH}/ability_hibernation.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('pr_d3', 'Mental Strength', 1, 5, `${WH}/spell_nature_enchantarmor.jpg`, '+4% XP Bonus per rank.', { xpBonus: 0.04 }),
      node('pr_d4', 'Force of Will', 2, 5, `${WH}/spell_nature_slowingtotem.jpg`, '+3% Boss Damage & +2% Crit per rank.', { raidDmgMult: 0.03, critChance: 0.02 }),
      node('pr_d5', 'Power Infusion', 3, 1, `${WH}/spell_holy_powerinfusion.jpg`, 'Capstone: +20% Idle Speed & +20% XP Bonus.', { idleSpeed: 0.2, xpBonus: 0.2 }),
    ]),
    tree('holy_pr', 'Holy', '#fde047', `${WH}/spell_holy_holybolt.jpg`, [
      node('pr_h1', 'Inspiration', 0, 5, `${WH}/spell_holy_layonhands.jpg`, '+3% Material Preservation per rank.', { resourceSave: 0.03 }),
      node('pr_h2', 'Divine Fury', 0, 5, `${WH}/spell_holy_sealofwrath.jpg`, '+10 Raid Power per rank.', { raidPower: 10 }),
      node('pr_h3', 'Spiritual Guidance', 1, 5, `${WH}/spell_holy_spiritualguidence.jpg`, '+3% Double Loot & +5% Gold per rank.', { doubleLoot: 0.03, goldBonus: 0.05 }),
      node('pr_h4', 'Searing Light', 2, 5, `${WH}/spell_holy_searinglightpriest.jpg`, '+3% Rare Drop Luck per rank.', { rareLuck: 0.03 }),
      node('pr_h5', 'Spirit of Redemption', 3, 1, `${WH}/inv_enchant_essenceeternallarge.jpg`, 'Capstone: +18% Double Loot & +18% Mat Save.', { doubleLoot: 0.18, resourceSave: 0.18 }),
    ]),
    tree('shadow', 'Shadow', '#a855f7', `${WH}/spell_shadow_shadowwordpain.jpg`, [
      node('pr_s1', 'Spirit Tap', 0, 5, `${WH}/spell_shadow_requiem.jpg`, '+4% XP Bonus per rank.', { xpBonus: 0.04 }),
      node('pr_s2', 'Shadow Focus', 0, 5, `${WH}/spell_shadow_burningspirit.jpg`, '+2% Crit Chance per rank.', { critChance: 0.02 }),
      node('pr_s3', 'Darkness', 1, 5, `${WH}/spell_shadow_twilight.jpg`, '+4% Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('pr_s4', 'Shadow Weaving', 2, 5, `${WH}/spell_shadow_blackplague.jpg`, '+12 Raid Power per rank.', { raidPower: 12 }),
      node('pr_s5', 'Shadowform', 3, 1, `${WH}/spell_shadow_shadowform.jpg`, 'Capstone: +55 Raid Power & +18% Boss Damage.', { raidPower: 55, raidDmgMult: 0.18 }),
    ]),
  ],

  warlock: [
    tree('affliction', 'Affliction', '#84cc16', `${WH}/spell_shadow_deathcoil.jpg`, [
      node('wl_a1', 'Suppression', 0, 5, `${WH}/spell_shadow_unsummonbuilding.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('wl_a2', 'Improved Corruption', 0, 5, `${WH}/spell_shadow_abominationexplosion.jpg`, '+4% Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('wl_a3', 'Nightfall', 1, 5, `${WH}/spell_shadow_twilight.jpg`, '+3% Double Loot per rank.', { doubleLoot: 0.03 }),
      node('wl_a4', 'Shadow Mastery', 2, 5, `${WH}/spell_shadow_shadetruesight.jpg`, '+12 Raid Power per rank.', { raidPower: 12 }),
      node('wl_a5', 'Dark Pact', 3, 1, `${WH}/spell_shadow_darkritual.jpg`, 'Capstone: +18% Idle Speed & +15% Double Loot.', { idleSpeed: 0.18, doubleLoot: 0.15 }),
    ]),
    tree('demo', 'Demonology', '#a855f7', `${WH}/spell_shadow_metamorphosis.jpg`, [
      node('wl_d1', 'Demonic Embrace', 0, 5, `${WH}/spell_shadow_metamorphosis.jpg`, '+5h Extra Rest Grace per rank.', { extraRestHours: 5 }),
      node('wl_d2', 'Master Conjurer', 0, 5, `${WH}/inv_ammo_firetar.jpg`, '+4% Material Preservation per rank.', { resourceSave: 0.04 }),
      node('wl_d3', 'Master Demonologist', 1, 5, `${WH}/spell_shadow_shadowpact.jpg`, '+3% Rare Pet & Drop Luck per rank.', { rareLuck: 0.03 }),
      node('wl_d4', 'Unholy Power', 2, 5, `${WH}/spell_shadow_shadowworddominate.jpg`, '+4% XP & +6% Gold per rank.', { xpBonus: 0.04, goldBonus: 0.06 }),
      node('wl_d5', 'Soul Link', 3, 1, `${WH}/spell_shadow_gathershadows.jpg`, 'Capstone: +24h Rest Grace & +20% Rare Drop Luck.', { extraRestHours: 24, rareLuck: 0.2 }),
    ]),
    tree('destro', 'Destruction', '#ef4444', `${WH}/spell_shadow_rainoffire.jpg`, [
      node('wl_x1', 'Bane', 0, 5, `${WH}/spell_shadow_deathpact.jpg`, '+2% Crit Chance per rank.', { critChance: 0.02 }),
      node('wl_x2', 'Devastation', 0, 5, `${WH}/spell_fire_flameshock.jpg`, '+2% Crit Chance per rank.', { critChance: 0.02 }),
      node('wl_x3', 'Ruin', 1, 5, `${WH}/spell_shadow_shadowwordpain.jpg`, '+9% PR / 1RM Boss Shatter Damage per rank.', { prCritMult: 0.09 }),
      node('wl_x4', 'Emberstorm', 2, 5, `${WH}/spell_fire_selfdestruct.jpg`, '+4% Global Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('wl_x5', 'Conflagrate', 3, 1, `${WH}/spell_fire_fireball.jpg`, 'Capstone: +55 Raid Power & +30% PR Shatter Dmg.', { raidPower: 55, prCritMult: 0.3 }),
    ]),
  ],

  druid: [
    tree('balance', 'Balance', '#fbbf24', `${WH}/spell_nature_starfall.jpg`, [
      node('d_b1', 'Nature\'s Grasp', 0, 5, `${WH}/spell_nature_natureswrath.jpg`, '+4% Workout & Profession XP per rank.', { xpBonus: 0.04 }),
      node('d_b2', 'Vengeance', 0, 5, `${WH}/spell_nature_purge.jpg`, '+8% PR Shatter Multiplier per rank.', { prCritMult: 0.08 }),
      node('d_b3', 'Moonglow', 1, 5, `${WH}/spell_nature_sentinal.jpg`, '+4% Material Preservation per rank.', { resourceSave: 0.04 }),
      node('d_b4', 'Moonfury', 2, 5, `${WH}/spell_nature_moonglow.jpg`, '+4% Global Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('d_b5', 'Moonkin Form', 3, 1, `${WH}/spell_nature_forceofnature.jpg`, 'Capstone: +15% Crit & +15% XP Bonus.', { critChance: 0.15, xpBonus: 0.15 }),
    ]),
    tree('feral', 'Feral Combat', '#f97316', `${WH}/ability_racial_bearform.jpg`, [
      node('d_f1', 'Ferocity', 0, 5, `${WH}/ability_hunter_pet_hyena.jpg`, '+10 Raid Power per rank.', { raidPower: 10 }),
      node('d_f2', 'Feline Swiftness', 0, 5, `${WH}/spell_druid_feralchargecat.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('d_f3', 'Sharpened Claws', 1, 5, `${WH}/inv_misc_monsterclaw_04.jpg`, '+2% Crit Chance per rank.', { critChance: 0.02 }),
      node('d_f4', 'Heart of the Wild', 2, 5, `${WH}/spell_holy_blessingofagility.jpg`, '+12 Raid Power & +2% Double Loot per rank.', { raidPower: 12, doubleLoot: 0.02 }),
      node('d_f5', 'Leader of the Pack', 3, 1, `${WH}/spell_nature_unyeildingstamina.jpg`, 'Capstone: +50 Raid Power & +18% Idle Speed.', { raidPower: 50, idleSpeed: 0.18 }),
    ]),
    tree('resto_d', 'Restoration', '#22c55e', `${WH}/spell_nature_healingtouch.jpg`, [
      node('d_r1', 'Improved Mark', 0, 5, `${WH}/spell_nature_regeneration.jpg`, '+5h Extra Rest Grace per rank.', { extraRestHours: 5 }),
      node('d_r2', 'Furor', 0, 5, `${WH}/spell_holy_blessingofstamina.jpg`, '+3% Double Loot per rank.', { doubleLoot: 0.03 }),
      node('d_r3', 'Naturalist', 1, 5, `${WH}/spell_nature_healingtouch.jpg`, '+6% Gold & +2% Rare Drop Luck per rank.', { goldBonus: 0.06, rareLuck: 0.02 }),
      node('d_r4', 'Gift of Nature', 2, 5, `${WH}/spell_nature_protectionformnature.jpg`, '+4% Mat Preservation per rank.', { resourceSave: 0.04 }),
      node('d_r5', 'Swiftmend', 3, 1, `${WH}/inv_relics_idolofrejuvenation.jpg`, 'Capstone: +24h Rest Grace & +18% Double Loot.', { extraRestHours: 24, doubleLoot: 0.18 }),
    ]),
  ],

  shaman: [
    tree('ele', 'Elemental', '#38bdf8', `${WH}/spell_nature_lightning.jpg`, [
      node('s_e1', 'Concussion', 0, 5, `${WH}/spell_fire_fireball.jpg`, '+4% Global Boss Damage per rank.', { raidDmgMult: 0.04 }),
      node('s_e2', 'Call of Thunder', 0, 5, `${WH}/spell_nature_callstorm.jpg`, '+2% Crit Chance per rank.', { critChance: 0.02 }),
      node('s_e3', 'Elemental Fury', 1, 5, `${WH}/spell_fire_volcano.jpg`, '+9% PR / 1RM Boss Shatter Damage per rank.', { prCritMult: 0.09 }),
      node('s_e4', 'Lightning Mastery', 2, 5, `${WH}/spell_lightning_lightningbolt01.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('s_e5', 'Elemental Mastery', 3, 1, `${WH}/spell_nature_wispheal.jpg`, 'Capstone: +15% Crit & +20% Boss Damage.', { critChance: 0.15, raidDmgMult: 0.2 }),
    ]),
    tree('enh', 'Enhancement', '#3b82f6', `${WH}/spell_nature_lightningshield.jpg`, [
      node('s_n1', 'Ancestral Knowledge', 0, 5, `${WH}/spell_shadow_grimward.jpg`, '+4% Workout & Profession XP per rank.', { xpBonus: 0.04 }),
      node('s_n2', 'Thundering Strikes', 0, 5, `${WH}/ability_thunderbolt.jpg`, '+2% Crit Chance per rank.', { critChance: 0.02 }),
      node('s_n3', 'Flurry', 1, 5, `${WH}/ability_ghoulfrenzy.jpg`, '+4% Idle Speed per rank.', { idleSpeed: 0.04 }),
      node('s_n4', 'Weapon Mastery', 2, 5, `${WH}/ability_hunter_swiftstrike.jpg`, '+12 Raid Power per rank.', { raidPower: 12 }),
      node('s_n5', 'Stormstrike', 3, 1, `${WH}/ability_shaman_stormstrike.jpg`, 'Capstone: +60 Raid Power & +15% Idle Speed.', { raidPower: 60, idleSpeed: 0.15 }),
    ]),
    tree('resto_s', 'Restoration', '#22c55e', `${WH}/spell_nature_magicimmunity.jpg`, [
      node('s_r1', 'Tidal Focus', 0, 5, `${WH}/spell_frost_manarecharge.jpg`, '+4% Material Preservation per rank.', { resourceSave: 0.04 }),
      node('s_r2', 'Totemic Focus', 0, 5, `${WH}/spell_nature_moonglow.jpg`, '+5h Extra Rest Grace per rank.', { extraRestHours: 5 }),
      node('s_r3', 'Nature\'s Guidance', 1, 5, `${WH}/spell_frost_stun.jpg`, '+3% Double Loot & +5% Gold per rank.', { doubleLoot: 0.03, goldBonus: 0.05 }),
      node('s_r4', 'Purification', 2, 5, `${WH}/spell_frost_wizardmark.jpg`, '+3% Rare Pet & Drop Luck per rank.', { rareLuck: 0.03 }),
      node('s_r5', 'Mana Tide Totem', 3, 1, `${WH}/spell_frost_summonwaterelemental.jpg`, 'Capstone: +20% Mat Save & +18% Double Loot.', { resourceSave: 0.2, doubleLoot: 0.18 }),
    ]),
  ],
};

export function getTotalTalentPointsForLevel(heroLevel) {
  if (heroLevel < 10) return 0;
  return Math.min(51, heroLevel - 9); // Lv. 10 = 1 pt ... Lv. 60 = 51 pts!
}

export function getSpentTalentPoints(state) {
  return Object.values(state.talents || {}).reduce((s, v) => s + (Number(v) || 0), 0);
}

export function getPointsInTree(state, treeObj) {
  return treeObj.nodes.reduce((s, n) => s + (Number(state.talents?.[n.id]) || 0), 0);
}

export function computeTalentBonuses(state) {
  const bonuses = {
    raidPower: 0,
    critChance: 0,
    idleSpeed: 0,
    xpBonus: 0,
    resourceSave: 0,
    doubleLoot: 0,
    raidDmgMult: 0,
    weightedDmgMult: 0,
    calisthenicsDmgMult: 0,
    cardioDmgMult: 0,
    prCritMult: 0,
    extraRestHours: 0,
    goldBonus: 0,
    rareLuck: 0,
  };

  const trees = TALENT_TREES[state.character.classId] || [];
  for (const t of trees) {
    for (const n of t.nodes) {
      const rank = Number(state.talents?.[n.id]) || 0;
      if (rank <= 0) continue;
      for (const [k, val] of Object.entries(n.effectPerRank)) {
        bonuses[k] = (bonuses[k] || 0) + val * rank;
      }
    }
  }
  return bonuses;
}
