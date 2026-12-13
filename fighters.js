// fighters.js — 8 Fighters (Barehanded except Samurai & Ninja), Dark Ghost Rework, 3x Awakening & Cosmetics Shop
(function (global) {
  'use strict';

  const MAX_HP = 200;
  const M1_DAMAGE = 8;
  const FINISHER_HP_THRESHOLD = 20; // 10% of 200 HP

  const FIGHTERS = [
    {
      id: 'kj',
      name: 'KJ',
      title: 'The Legend',
      tier: 'starter',
      tierLabel: 'STARTER',
      auraColor: '#ff2a54',
      eyeColor: '#ff4d6d',
      defaultBodyColor: 'crimson',
      weapon: 'barehanded',
      weaponLabel: 'Barehanded Martial Arts',
      awakeningName: '20 SERIES MODE',
      awakeningDuration: 15,
      speedMult: 1.05,
      desc: 'Martial arts legend unleashing relentless red shockwaves, smear-frame combos, and 20-Series barrages.',
      skills: [
        {
          id: 'kj_ravage', name: 'Ravage Flurry', icon: '🥊', cd: 5.5, dmg: 24, range: 145,
          type: 'godsBarrage', hitstun: 0.75, knockback: 380, color: '#ff2a54',
          finisherName: '20-SERIES BARRAGE', finisherStyle: 'barrage20',
          desc: 'Rapid 5-hit martial barrage ending in a heavy crimson gut blow.'
        },
        {
          id: 'kj_swift', name: 'Swift Sweep', icon: '💨', cd: 6.0, dmg: 22, range: 230,
          type: 'dashSlash', hitstun: 0.55, knockback: 440, color: '#ff5277',
          finisherName: 'CRIMSON SNAP KICK', finisherStyle: 'crescentSlice',
          desc: 'Explosive forward dash into a spinning roundhouse shockwave.'
        },
        {
          id: 'kj_collateral', name: 'Collateral Ruin', icon: '💥', cd: 8.0, dmg: 28, range: 175,
          type: 'groundSlam', hitstun: 0.75, knockback: 520, color: '#ff1e42',
          finisherName: 'COLLATERAL EARTHSHATTER', finisherStyle: 'magmaCrush',
          desc: 'Leaps and slams the ground, erupting a red crater shockwave.'
        },
        {
          id: 'kj_dropkick', name: '20-Series Dropkick', icon: '⚡', cd: 9.5, dmg: 27, range: 290,
          type: 'dashSlash', hitstun: 0.7, knockback: 580, color: '#ff8a00',
          finisherName: 'FIVE SEASONS IMPACT', finisherStyle: 'barrage20',
          desc: 'High-velocity flying dropkick with sonic boom impact frames.'
        }
      ],
      awakenedSkills: [
        {
          id: 'kj_ult_20', name: 'Unlimited Flex Works', icon: '🔥', cd: 5.0, dmg: 65, range: 195,
          type: 'godsBarrage', hitstun: 1.0, knockback: 620, color: '#ff0033',
          finisherName: '20-SERIES UNLIMITED RUIN', finisherStyle: 'barrage20',
          desc: '3x Power blinding martial arts barrage shattering the screen.'
        },
        {
          id: 'kj_ult_stoic', name: 'Stoic Bomb', icon: '☄️', cd: 6.5, dmg: 70, range: 240,
          type: 'groundSlam', hitstun: 0.9, knockback: 680, color: '#ff3b30',
          finisherName: 'STOIC METEOR CRATER', finisherStyle: 'magmaCrush',
          desc: 'Cataclysmic seismic slam blasting shockwaves across platforms.'
        },
        {
          id: 'kj_ult_five', name: 'Five Seasons', icon: '🌪️', cd: 8.0, dmg: 75, range: 430,
          type: 'beam', hitstun: 0.9, knockback: 720, color: '#ff9500',
          finisherName: 'FIVE SEASONS ANNIHILATION', finisherStyle: 'barrage20',
          desc: 'Overwhelming crimson shockwave beam sweeping the arena.'
        },
        {
          id: 'kj_ult_legend', name: 'Legend Flash Counter', icon: '👑', cd: 6.5, dmg: 62, range: 340,
          type: 'ambushBehind', hitstun: 1.0, knockback: 260, color: '#ff2a54',
          finisherName: 'FINAL LEGEND K.O.', finisherStyle: 'barrage20',
          desc: 'Instant flash-step behind target with devastating palm blast.'
        }
      ]
    },

    {
      id: 'samurai',
      name: 'Samurai',
      title: 'Blue Blade Master',
      tier: 'starter',
      tierLabel: 'STARTER',
      auraColor: '#00d4ff',
      eyeColor: '#7df9ff',
      defaultBodyColor: 'blue',
      weapon: 'katana',
      weaponLabel: 'Curved 3D/Vector Katana',
      awakeningName: 'BLADE PHANTOM',
      awakeningDuration: 15,
      speedMult: 1.02,
      desc: 'Disciplined swordsman wielding a razor-sharp curved Katana with sheath dashes and crescent slashes.',
      skills: [
        {
          id: 'sam_crescent', name: 'Crescent Slash', icon: '🌙', cd: 5.0, dmg: 23, range: 360,
          type: 'projectile', hitstun: 0.5, knockback: 300, color: '#00d4ff',
          finisherName: 'AZURE MOON BISECT', finisherStyle: 'crescentSlice',
          desc: 'Fires a sweeping cyan crescent blade wave across the stage.'
        },
        {
          id: 'sam_sheath', name: 'Iai Sheath Dash', icon: '⚔️', cd: 6.5, dmg: 26, range: 280,
          type: 'dashSlash', hitstun: 0.65, knockback: 420, color: '#38bdf8',
          finisherName: 'PHANTOM IAIDO CUT', finisherStyle: 'decapitate',
          desc: 'Sheathes katana and flashes forward in a lethal horizontal draw.'
        },
        {
          id: 'sam_whirl', name: 'Tempest Cut', icon: '🌀', cd: 7.5, dmg: 25, range: 165,
          type: 'godsBarrage', hitstun: 0.7, knockback: 380, color: '#0ea5e9',
          finisherName: 'BLADE TEMPEST EXECUTION', finisherStyle: 'crescentSlice',
          desc: 'Rapid multi-angle katana arcs slicing everything in front.'
        },
        {
          id: 'sam_parry', name: 'Dragon Rising Fang', icon: '🐉', cd: 8.5, dmg: 28, range: 185,
          type: 'groundSlam', hitstun: 0.75, knockback: 480, color: '#60a5fa',
          finisherName: 'AZURE DRAGON CLEAVE', finisherStyle: 'crescentSlice',
          desc: 'Rising uppercut slash followed by a crashing downward cleave.'
        }
      ],
      awakenedSkills: [
        {
          id: 'sam_ult_judg', name: 'Judgment Cut', icon: '💠', cd: 5.5, dmg: 68, range: 340,
          type: 'ambushBehind', hitstun: 1.0, knockback: 260, color: '#00f5ff',
          finisherName: 'DIMENSIONAL BLADE PHANTOM', finisherStyle: 'decapitate',
          desc: 'Vanishes into phantom afterimages and slices space behind target.'
        },
        {
          id: 'sam_ult_wave', name: 'Twin Moon Torrent', icon: '🌊', cd: 6.0, dmg: 64, range: 460,
          type: 'projectile', hitstun: 0.7, knockback: 480, color: '#38bdf8',
          finisherName: 'ETERNAL TIDE SLASH', finisherStyle: 'crescentSlice',
          desc: 'Launches massive azure sword waves with piercing speed.'
        },
        {
          id: 'sam_ult_zen', name: 'Zero Flash Sever', icon: '⚡', cd: 6.5, dmg: 72, range: 360,
          type: 'dashSlash', hitstun: 0.85, knockback: 580, color: '#e0f2fe',
          finisherName: 'SILENT PHANTOM SEVER', finisherStyle: 'decapitate',
          desc: 'Crosses the arena in a flash of steel leaving ice-blue smears.'
        },
        {
          id: 'sam_ult_storm', name: 'Blade Storm Domain', icon: '❄️', cd: 8.5, dmg: 76, range: 260,
          type: 'godsBarrage', hitstun: 1.0, knockback: 600, color: '#00d4ff',
          finisherName: 'THOUSAND PHANTOM CUTS', finisherStyle: 'decapitate',
          desc: 'Unleashes phantom katana slashes from every angle.'
        }
      ]
    },

    {
      id: 'ninja',
      name: 'Ninja',
      title: 'Phantom Shinobi',
      tier: 'starter',
      tierLabel: 'STARTER',
      auraColor: '#a855f7',
      eyeColor: '#d8b4fe',
      defaultBodyColor: 'violet',
      weapon: 'ninjato',
      weaponLabel: 'Long Straight Ninjato Dagger (خنجر مستقيم)',
      awakeningName: 'SHADOW ASSASSIN',
      awakeningDuration: 15,
      speedMult: 1.12,
      desc: 'Ultra-agile shinobi wielding a sleek straight Ninjato dagger, shurikens, and shadow swaps.',
      skills: [
        {
          id: 'nin_shuriken', name: 'Triple Shuriken', icon: '✴️', cd: 4.5, dmg: 21, range: 420,
          type: 'projectile', hitstun: 0.45, knockback: 260, color: '#c084fc',
          finisherName: 'PHANTOM SHURIKEN PIERCE', finisherStyle: 'pillarImpale',
          desc: 'Throws high-speed spinning violet shurikens at long range.'
        },
        {
          id: 'nin_swap', name: 'Shadow Swap Ambush', icon: '👥', cd: 6.5, dmg: 25, range: 330,
          type: 'ambushBehind', hitstun: 0.85, knockback: 180, color: '#a855f7',
          finisherName: 'SHINOBI BACKSTAB', finisherStyle: 'decapitate',
          desc: 'Substitutes with smoke and teleports directly behind the enemy.'
        },
        {
          id: 'nin_flurry', name: 'Ninjato Dance', icon: '🗡️', cd: 6.5, dmg: 24, range: 165,
          type: 'godsBarrage', hitstun: 0.7, knockback: 360, color: '#9333ea',
          finisherName: 'NIGHTBLADE ASSASSINATION', finisherStyle: 'barrage20',
          desc: 'Rapid straight-dagger blitz slicing with violet smear trails.'
        },
        {
          id: 'nin_snare', name: 'Caltrop Wire Bind', icon: '🕸️', cd: 8.0, dmg: 23, range: 230,
          type: 'chainScythe', hitstun: 0.9, knockback: 280, color: '#7e22ce',
          finisherName: 'SHADOW LOTUS SEAL', finisherStyle: 'pillarImpale',
          desc: 'Launches shinobi wire to yank enemies into a Ninjato slash.'
        }
      ],
      awakenedSkills: [
        {
          id: 'nin_ult_clone', name: 'Shadow Clone Blitz', icon: '🥷', cd: 5.5, dmg: 65, range: 360,
          type: 'ambushBehind', hitstun: 1.0, knockback: 220, color: '#c084fc',
          finisherName: 'ETERNAL SHINOBI ECLIPSE', finisherStyle: 'decapitate',
          desc: 'Shadow clones ambush behind target with lethal Ninjato thrusts.'
        },
        {
          id: 'nin_ult_fan', name: 'Giant Demon Shuriken', icon: '✳️', cd: 6.0, dmg: 64, range: 460,
          type: 'projectile', hitstun: 0.75, knockback: 520, color: '#a855f7',
          finisherName: 'DEMON SHURIKEN OBLITERATION', finisherStyle: 'voidCollapse',
          desc: 'Hurls a massive spinning violet vortex shuriken.'
        },
        {
          id: 'nin_ult_assass', name: 'Assassination Arts', icon: '🌑', cd: 7.5, dmg: 74, range: 240,
          type: 'godsBarrage', hitstun: 1.0, knockback: 540, color: '#6b21a8',
          finisherName: 'SHADOW ASSASSIN REQUIEM', finisherStyle: 'decapitate',
          desc: 'Blinding shinobi executions with crisp B&W impact frames.'
        },
        {
          id: 'nin_ult_dive', name: 'Moonfall Sky Dive', icon: '☄️', cd: 7.0, dmg: 70, range: 360,
          type: 'skyDive', hitstun: 0.9, knockback: 540, color: '#d8b4fe',
          finisherName: 'NIGHTFALL IMPACT', finisherStyle: 'pillarImpale',
          desc: 'Leaps high and plunges with explosive kunai shockwaves.'
        }
      ]
    },

    {
      id: 'thunder',
      name: 'Thunder Sovereign',
      title: 'Storm Monarch',
      tier: 'starter',
      tierLabel: 'STARTER',
      auraColor: '#facc15',
      eyeColor: '#fef08a',
      defaultBodyColor: 'gold',
      weapon: 'barehanded',
      weaponLabel: 'Barehanded Lightning Arts',
      awakeningName: 'STORM OVERLOAD',
      awakeningDuration: 15,
      speedMult: 1.1,
      desc: 'Blistering barehanded speedster riding zigzag thunder dashes and calling sky lightning bolts.',
      skills: [
        {
          id: 'th_dash', name: 'Volt Zigzag Dash', icon: '⚡', cd: 5.0, dmg: 24, range: 310,
          type: 'dashSlash', hitstun: 0.55, knockback: 420, color: '#facc15',
          finisherName: 'THUNDERCLAP FLASH', finisherStyle: 'skyLightning',
          desc: 'Zips forward as a crackling bolt of pure yellow lightning.'
        },
        {
          id: 'th_bolt', name: 'Sky Thunder Strike', icon: '🌩️', cd: 7.0, dmg: 27, range: 360,
          type: 'skyBolt', hitstun: 0.8, knockback: 460, color: '#fde047',
          finisherName: 'HEAVENLY RAIJIN SMITE', finisherStyle: 'skyLightning',
          desc: 'Calls a vertical lightning pillar straight down onto target.'
        },
        {
          id: 'th_orb', name: 'Plasma Spark', icon: '🔆', cd: 5.5, dmg: 22, range: 400,
          type: 'projectile', hitstun: 0.5, knockback: 300, color: '#eab308',
          finisherName: 'SUPERCELL DETONATION', finisherStyle: 'skyLightning',
          desc: 'Fires a crackling sphere of high-voltage plasma.'
        },
        {
          id: 'th_surge', name: 'Storm Surge', icon: '💥', cd: 8.5, dmg: 26, range: 170,
          type: 'godsBarrage', hitstun: 0.75, knockback: 450, color: '#fef08a',
          finisherName: 'MILLION VOLT OVERDRIVE', finisherStyle: 'skyLightning',
          desc: 'Electrified martial barrage discharging lightning sparks.'
        }
      ],
      awakenedSkills: [
        {
          id: 'th_ult_godspeed', name: 'Godspeed Flash', icon: '⚡', cd: 5.0, dmg: 68, range: 390,
          type: 'ambushBehind', hitstun: 1.0, knockback: 260, color: '#fef08a',
          finisherName: 'GODSPEED SKY JUDGMENT', finisherStyle: 'skyLightning',
          desc: 'Instantaneous teleportation lightning strike behind foes.'
        },
        {
          id: 'th_ult_kirin', name: 'Sovereign Kirin', icon: '🐉', cd: 7.5, dmg: 78, range: 420,
          type: 'skyBolt', hitstun: 1.0, knockback: 620, color: '#facc15',
          finisherName: 'KIRIN SKY ANNIHILATION', finisherStyle: 'skyLightning',
          desc: 'Summons a colossal golden thunderbolt obliterating the arena.'
        },
        {
          id: 'th_ult_rail', name: 'Thunder Railgun', icon: '🔱', cd: 6.5, dmg: 72, range: 480,
          type: 'beam', hitstun: 0.85, knockback: 680, color: '#fde047',
          finisherName: 'STORM OVERLOAD RAILBEAM', finisherStyle: 'skyLightning',
          desc: 'Fires a blinding horizontal beam of golden storm energy.'
        },
        {
          id: 'th_ult_tempest', name: 'Overload Discharge', icon: '🌟', cd: 7.0, dmg: 66, range: 230,
          type: 'groundSlam', hitstun: 0.9, knockback: 600, color: '#ffffff',
          finisherName: 'STORM EMPEROR NOVA', finisherStyle: 'skyLightning',
          desc: 'Slams storm energy into the ground, shocking all enemies.'
        }
      ]
    },

    {
      id: 'void',
      name: 'Void Warrior',
      title: 'Gravity Sovereign',
      tier: 'starter',
      tierLabel: 'STARTER',
      auraColor: '#10b981',
      eyeColor: '#6ee7b7',
      defaultBodyColor: 'emerald',
      weapon: 'barehanded',
      weaponLabel: 'Barehanded Gravity Arts',
      awakeningName: 'VOID EMPEROR',
      awakeningDuration: 15,
      speedMult: 1.0,
      desc: 'Barehanded master of emerald gravity who pulls enemies into black holes and fires void beams.',
      skills: [
        {
          id: 'void_pull', name: 'Black Hole Pull', icon: '🕳️', cd: 7.0, dmg: 24, range: 370,
          type: 'blackHole', hitstun: 0.85, knockback: -220, color: '#10b981',
          finisherName: 'SINGULARITY COLLAPSE', finisherStyle: 'voidCollapse',
          desc: 'Spawns a gravitational vortex dragging enemies inward.'
        },
        {
          id: 'void_beam', name: 'Void Resonance Beam', icon: '🟩', cd: 7.5, dmg: 27, range: 430,
          type: 'beam', hitstun: 0.65, knockback: 490, color: '#34d399',
          finisherName: 'VOID EMPEROR BEAM', finisherStyle: 'voidCollapse',
          desc: 'Channels a concentrated emerald void beam across the stage.'
        },
        {
          id: 'void_crush', name: 'Gravity Crush', icon: '🪨', cd: 6.5, dmg: 25, range: 195,
          type: 'groundSlam', hitstun: 0.75, knockback: 470, color: '#059669',
          finisherName: 'ABYSSAL GRAVITY CRUSH', finisherStyle: 'magmaCrush',
          desc: 'Slams heavy gravity fields downward to flatten foes.'
        },
        {
          id: 'void_lance', name: 'Void Rift Lance', icon: '❇️', cd: 5.5, dmg: 23, range: 400,
          type: 'projectile', hitstun: 0.55, knockback: 360, color: '#6ee7b7',
          finisherName: 'DIMENSIONAL RIFT PIERCE', finisherStyle: 'pillarImpale',
          desc: 'Launches an emerald void projectile tearing through space.'
        }
      ],
      awakenedSkills: [
        {
          id: 'void_ult_bh', name: 'Supermassive Singularity', icon: '🌌', cd: 7.0, dmg: 74, range: 450,
          type: 'blackHole', hitstun: 1.1, knockback: -300, color: '#10b981',
          finisherName: 'EVENT HORIZON COLLAPSE', finisherStyle: 'voidCollapse',
          desc: 'Spawns a giant emerald black hole crushing everything nearby.'
        },
        {
          id: 'void_ult_erasure', name: 'Dimensional Erasure', icon: '☢️', cd: 7.5, dmg: 78, range: 490,
          type: 'beam', hitstun: 0.9, knockback: 700, color: '#34d399',
          finisherName: 'VOID EMPEROR ERASURE', finisherStyle: 'voidCollapse',
          desc: 'Cataclysmic full-arena emerald void beam.'
        },
        {
          id: 'void_ult_warp', name: 'Spatial Warp Strike', icon: '🌀', cd: 6.0, dmg: 65, range: 350,
          type: 'ambushBehind', hitstun: 0.95, knockback: 260, color: '#6ee7b7',
          finisherName: 'WARP REALITY SHATTER', finisherStyle: 'voidCollapse',
          desc: 'Teleports through a void rift behind enemy with palm slam.'
        },
        {
          id: 'void_ult_star', name: 'Emerald Meteor', icon: '☄️', cd: 7.5, dmg: 70, range: 260,
          type: 'groundSlam', hitstun: 0.95, knockback: 620, color: '#059669',
          finisherName: 'COSMIC VOID METEOR', finisherStyle: 'magmaCrush',
          desc: 'Detonates a dense void shockwave across platforms.'
        }
      ]
    },

    {
      id: 'dark_ghost',
      name: 'DARK GHOST',
      title: 'Signature Shadow Reaper',
      tier: 'signature',
      tierLabel: 'SPECIAL • 1,200 COINS',
      coinPrice: 1200,
      auraColor: '#e2e8f0',
      eyeColor: '#ffffff',
      defaultBodyColor: 'void_black',
      weapon: 'barehanded',
      weaponLabel: 'Barehanded + Conjured Shadow Scythe',
      awakeningName: 'ABSOLUTE DUSK ECLIPSE',
      awakeningDuration: 15,
      speedMult: 1.08,
      desc: 'Pitch-black shadow stickman with glowing white eyes and dark aura tendrils. Barehanded by default; conjures an ornate Shadow Scythe during skills & Awakening.',
      skills: [
        {
          id: 'dg_ambush', name: 'Shadow Ambush Behind', icon: '👤', cd: 5.5, dmg: 20, range: 260,
          type: 'ambushBehind', hitstun: 1.0, knockback: 0, color: '#e2e8f0',
          finisherName: 'SHADOW BACKSTAB EXECUTION', finisherStyle: 'decapitate',
          desc: 'Close/mid-range shadow teleport behind opponent + back strike stunning for 1.0s for M1 combo setup (20 dmg).'
        },
        {
          id: 'dg_chain', name: 'Shadow Chain & Scythe', icon: '⛓️', cd: 7.0, dmg: 26, range: 380,
          type: 'chainScythe', hitstun: 0.7, knockback: 420, color: '#cbd5e1',
          finisherName: 'CHAIN REAP DECAPITATION', finisherStyle: 'decapitate',
          desc: 'Mid-range dark chain pulls enemy in, conjures ornate Shadow Scythe for massive cleave, then vanishes (26 dmg).'
        },
        {
          id: 'dg_skydive', name: 'Sky Dive Slam', icon: '☄️', cd: 7.5, dmg: 28, range: 430,
          type: 'skyDive', hitstun: 0.75, knockback: 520, color: '#94a3b8',
          finisherName: 'SHADOW METEOR CRUSH', finisherStyle: 'magmaCrush',
          desc: 'High leap toward opponent’s locked X position and ground slam — dodgeable if they move away in time (28 dmg).'
        },
        {
          id: 'dg_gods', name: 'Combat Gods Barrage', icon: '💥', cd: 8.5, dmg: 30, range: 185,
          type: 'godsBarrage', hitstun: 0.9, knockback: 490, color: '#ffffff',
          finisherName: 'COMBAT GODS FINAL PALM', finisherStyle: 'barrage20',
          desc: 'Rapid KJ-style flashing punches, spinning kicks, afterimage clones, and heavy palm blast (30 dmg).'
        }
      ],
      awakenedSkills: [
        {
          id: 'dg_ult_ambush', name: 'Eclipse Shadow Ambush', icon: '👤', cd: 4.5, dmg: 60, range: 360,
          type: 'ambushBehind', hitstun: 1.3, knockback: 0, color: '#ffffff', conjureScythe: true,
          finisherName: 'ECLIPSE AMBUSH DECAPITATION', finisherStyle: 'decapitate',
          desc: '3x Power shadow teleport behind enemy with giant scythe strike stunning for 1.3s (60 dmg).'
        },
        {
          id: 'dg_ult_chain', name: 'Abyssal Chain Reap', icon: '⛓️', cd: 5.5, dmg: 75, range: 470,
          type: 'chainScythe', hitstun: 0.85, knockback: 560, color: '#f8fafc',
          finisherName: 'ABYSSAL SCYTHE DECAPITATION', finisherStyle: 'decapitate',
          desc: 'Twin shadow chain grab pulling enemies into a colossal Dusk Scythe cleave (75 dmg).'
        },
        {
          id: 'dg_ult_skydive', name: 'Eclipse Sky Dive', icon: '🌑', cd: 6.0, dmg: 78, range: 500,
          type: 'skyDive', hitstun: 0.9, knockback: 640, color: '#e2e8f0',
          finisherName: 'DUSK METEOR OBLITERATION', finisherStyle: 'magmaCrush',
          desc: 'Soars into the eclipse sky and crashes onto locked target X with massive shockwave (78 dmg).'
        },
        {
          id: 'dg_ult_eclipse', name: 'Total Eclipse Domain', icon: '👁️', cd: 10.0, dmg: 84, range: 440,
          type: 'totalEclipse', hitstun: 1.1, knockback: 560, color: '#ffffff', domainDuration: 5.0,
          finisherName: 'ABSOLUTE DUSK ECLIPSE FINALE', finisherStyle: 'decapitate',
          desc: '5s pitch-black aura with high speed; blinds enemies inside to pure black—seeing only glowing white eyes slashing around them!'
        }
      ]
    },

    {
      id: 'oni',
      name: 'Crimson Oni',
      title: 'Magma Juggernaut',
      tier: 'special',
      tierLabel: 'SPECIAL • 800 COINS',
      coinPrice: 800,
      auraColor: '#ff4500',
      eyeColor: '#ff9e00',
      defaultBodyColor: 'crimson',
      weapon: 'barehanded',
      weaponLabel: 'Barehanded Seismic Brawling',
      awakeningName: 'INFERNAL ONI KING',
      awakeningDuration: 15,
      speedMult: 0.97,
      desc: 'Heavy red/black barehanded brawler crushing foes with seismic ground slams and magma shockwaves.',
      skills: [
        {
          id: 'oni_slam', name: 'Seismic Ground Slam', icon: '🌋', cd: 6.5, dmg: 27, range: 195,
          type: 'groundSlam', hitstun: 0.8, knockback: 540, color: '#ff4500',
          finisherName: 'VOLCANIC CORE CRUSH', finisherStyle: 'magmaCrush',
          desc: 'Smashes both fists into the arena erupting molten shockwaves.'
        },
        {
          id: 'oni_charge', name: 'Hellhorn Rush', icon: '👹', cd: 6.5, dmg: 25, range: 270,
          type: 'dashSlash', hitstun: 0.65, knockback: 560, color: '#ef4444',
          finisherName: 'ONI BULLDOZER IMPACT', finisherStyle: 'magmaCrush',
          desc: 'Armored bull-rush slamming opponents across platforms.'
        },
        {
          id: 'oni_pummel', name: 'Infernal Pummel', icon: '🔥', cd: 6.0, dmg: 26, range: 150,
          type: 'godsBarrage', hitstun: 0.8, knockback: 440, color: '#f97316',
          finisherName: 'MAGMA FIST OBLITERATION', finisherStyle: 'barrage20',
          desc: 'Heavy haymaker flurry blasting molten sparks.'
        },
        {
          id: 'oni_meteor', name: 'Molten Boulder', icon: '☄️', cd: 7.0, dmg: 24, range: 370,
          type: 'projectile', hitstun: 0.6, knockback: 460, color: '#fb923c',
          finisherName: 'CALDERA SHATTER', finisherStyle: 'magmaCrush',
          desc: 'Hurls a burning volcanic shockwave sphere across the arena.'
        }
      ],
      awakenedSkills: [
        {
          id: 'oni_ult_quake', name: 'Tectonic Hellquake', icon: '🌋', cd: 6.5, dmg: 76, range: 260,
          type: 'groundSlam', hitstun: 1.0, knockback: 720, color: '#ff3300',
          finisherName: 'APOCALYPSE MAGMA CRUSH', finisherStyle: 'magmaCrush',
          desc: 'Shatters the entire arena tier in blazing magma waves.'
        },
        {
          id: 'oni_ult_rampage', name: 'Oni King Rampage', icon: '💢', cd: 6.0, dmg: 72, range: 190,
          type: 'godsBarrage', hitstun: 0.95, knockback: 580, color: '#ff6600',
          finisherName: 'DEMON KING PUMMEL', finisherStyle: 'barrage20',
          desc: 'Unstoppable magma punches pummeling targets senseless.'
        },
        {
          id: 'oni_ult_eruption', name: 'Obsidian Pillar', icon: '🔥', cd: 7.0, dmg: 70, range: 400,
          type: 'skyBolt', hitstun: 0.9, knockback: 580, color: '#ea580c',
          finisherName: 'INFERNO GEYSER', finisherStyle: 'magmaCrush',
          desc: 'Calls up an erupting spire of molten flame beneath enemies.'
        },
        {
          id: 'oni_ult_leap', name: 'Cataclysmic Dive', icon: '💥', cd: 7.0, dmg: 74, range: 430,
          type: 'skyDive', hitstun: 0.9, knockback: 660, color: '#dc2626',
          finisherName: 'CRIMSON ONI METEOR', finisherStyle: 'magmaCrush',
          desc: 'Soars up and crashes down like a volcanic meteor.'
        }
      ]
    },

    {
      id: 'valkyrie',
      name: 'Celestial Valkyrie',
      title: 'Radiant Winged Lancer',
      tier: 'special',
      tierLabel: 'SPECIAL • 800 COINS',
      coinPrice: 800,
      auraColor: '#fef08a',
      eyeColor: '#ffffff',
      defaultBodyColor: 'gold',
      weapon: 'barehanded',
      weaponLabel: 'Barehanded + Conjured Light Spears',
      awakeningName: 'SERAPHIM ASCENSION',
      awakeningDuration: 15,
      speedMult: 1.08,
      desc: 'Radiant golden-white aerial duelist fighting barehanded in M1s and conjuring celestial light spears on skills.',
      skills: [
        {
          id: 'val_thrust', name: 'Radiant Wing Dash', icon: '🔱', cd: 5.0, dmg: 24, range: 290,
          type: 'dashSlash', hitstun: 0.55, knockback: 420, color: '#fde047',
          finisherName: 'CELESTIAL HEART PIERCE', finisherStyle: 'valkyrieJudgment',
          desc: 'Propels forward on radiant light with a piercing spear thrust.'
        },
        {
          id: 'val_spears', name: 'Holy Spear Volley', icon: '✨', cd: 5.5, dmg: 23, range: 420,
          type: 'projectile', hitstun: 0.5, knockback: 310, color: '#fef08a',
          finisherName: 'SOLAR LANCE IMPALE', finisherStyle: 'pillarImpale',
          desc: 'Launches radiant golden energy spears across the arena.'
        },
        {
          id: 'val_dive', name: 'Heavenly Dive', icon: '🪽', cd: 7.0, dmg: 26, range: 420,
          type: 'skyDive', hitstun: 0.75, knockback: 480, color: '#fbbf24',
          finisherName: 'VALKYRIE SKY DROP', finisherStyle: 'valkyrieJudgment',
          desc: 'Soars upward and plunges onto target ground with radiant explosion.'
        },
        {
          id: 'val_judgment', name: 'Solar Pillar', icon: '☀️', cd: 8.5, dmg: 27, range: 360,
          type: 'skyBolt', hitstun: 0.85, knockback: 420, color: '#fffbeb',
          finisherName: 'LIGHT OF VALHALLA', finisherStyle: 'valkyrieJudgment',
          desc: 'Calls down a sacred column of golden light from the sky.'
        }
      ],
      awakenedSkills: [
        {
          id: 'val_ult_beam', name: 'Seraphim Judgment Beam', icon: '🌟', cd: 7.0, dmg: 76, range: 480,
          type: 'beam', hitstun: 0.9, knockback: 680, color: '#fef08a',
          finisherName: 'SERAPHIM FINAL JUDGMENT', finisherStyle: 'valkyrieJudgment',
          desc: 'Unleashes an angelic beam of pure golden light across the stage.'
        },
        {
          id: 'val_ult_blitz', name: 'Winged Halo Blitz', icon: '🪽', cd: 5.5, dmg: 68, range: 390,
          type: 'ambushBehind', hitstun: 0.95, knockback: 260, color: '#ffffff',
          finisherName: 'ARCHANGEL FLASH PIERCE', finisherStyle: 'valkyrieJudgment',
          desc: 'Flashes behind the enemy in radiant light with spear strike.'
        },
        {
          id: 'val_ult_rain', name: 'Gungnir Skyfall', icon: '🔱', cd: 7.0, dmg: 74, range: 430,
          type: 'skyBolt', hitstun: 0.95, knockback: 600, color: '#fbbf24',
          finisherName: 'HEAVENLY SPEAR RAIN', finisherStyle: 'valkyrieJudgment',
          desc: 'Summons colossal golden spears falling from the heavens.'
        },
        {
          id: 'val_ult_nova', name: 'Aureole Nova', icon: '☀️', cd: 7.5, dmg: 70, range: 260,
          type: 'groundSlam', hitstun: 0.9, knockback: 620, color: '#fde047',
          finisherName: 'GOLDEN DAWN SUPERNOVA', finisherStyle: 'valkyrieJudgment',
          desc: 'Detonates a blazing golden halo shockwave.'
        }
      ]
    }
  ];

  // =========================================================
  // IN-GAME COIN STORE: VIP BUNDLE + FREE STARTER + SPECIAL
  // =========================================================
  const VIP_PASS = {
    id: 'vip_pass',
    name: 'VIP Cosmetics Bundle',
    priceCoins: 1500,
    benefits: [
      'Pure Void Black (الأسود الملكي)',
      'Crimson Red (الأحمر القرمزي)',
      'Electric Yellow (الأصفر الناري)',
      'Cosmic Galaxy (لون الجلاكسي المتحرك بنجوم)',
      'Royal Gold (الذهبي)',
      'Santa Hat, Long Trench Coat, Flowing Scarf, Shadow Horns & Golden Crown'
    ]
  };

  const BODY_COLORS = [
    // FREE STARTER COLORS
    {
      id: 'classic_white',
      name: 'Classic White',
      sub: 'Free Starter — Crisp martial arts white',
      color: '#f8fafc',
      rim: '#94a3b8',
      requiresVip: false,
      priceCoins: 0,
      swatchBg: 'linear-gradient(135deg, #ffffff, #cbd5e1)'
    },
    {
      id: 'slate_grey',
      name: 'Slate Grey',
      sub: 'Free Starter — Clean shadow slate',
      color: '#64748b',
      rim: '#cbd5e1',
      requiresVip: false,
      priceCoins: 0,
      swatchBg: 'linear-gradient(135deg, #94a3b8, #334155)'
    },
    {
      id: 'sky_blue',
      name: 'Basic Sky Blue',
      sub: 'Free Starter — Azure combat silhouette',
      color: '#38bdf8',
      rim: '#e0f2fe',
      requiresVip: false,
      priceCoins: 0,
      swatchBg: 'linear-gradient(135deg, #7dd3fc, #0284c7)'
    },
    // VIP BODY COLORS (UNLOCKABLE WITH COINS OR VIP BUNDLE)
    {
      id: 'void_black',
      name: 'Pure Void Black (الأسود الملكي)',
      sub: 'VIP Style — Pitch-black Combat Gods silhouette',
      color: '#07070b',
      rim: '#f8fafc',
      requiresVip: true,
      priceCoins: 400,
      vipBadge: '400 ◈',
      swatchBg: 'linear-gradient(135deg, #020203, #181822)'
    },
    {
      id: 'crimson',
      name: 'Crimson Red (الأحمر القرمزي)',
      sub: 'VIP Style — Blood-forged scarlet sheen',
      color: '#dc2626',
      rim: '#fca5a5',
      requiresVip: true,
      priceCoins: 350,
      vipBadge: '350 ◈',
      swatchBg: 'linear-gradient(135deg, #ef4444, #7f1d1d)'
    },
    {
      id: 'electric_yellow',
      name: 'Electric Yellow (الأصفر الناري)',
      sub: 'VIP Style — High-voltage thunder glow',
      color: '#facc15',
      rim: '#fef08a',
      requiresVip: true,
      priceCoins: 350,
      vipBadge: '350 ◈',
      swatchBg: 'linear-gradient(135deg, #fef08a, #eab308)'
    },
    {
      id: 'galaxy',
      name: 'Cosmic Galaxy (لون الجلاكسي المتحرك بنجوم)',
      sub: 'VIP Style — Animated starry nebula',
      color: '#312e81',
      rim: '#f472b6',
      isGalaxy: true,
      requiresVip: true,
      priceCoins: 600,
      vipBadge: '600 ◈',
      swatchBg: 'radial-gradient(circle at 30% 30%, #f472b6, #4338ca 45%, #090d1e 90%)'
    },
    {
      id: 'gold',
      name: 'Royal Gold (الذهبي)',
      sub: 'VIP Style — Polished sovereign gold',
      color: '#eab308',
      rim: '#fef9c3',
      requiresVip: true,
      priceCoins: 500,
      vipBadge: '500 ◈',
      swatchBg: 'linear-gradient(135deg, #fef08a, #b45309)'
    }
  ];

  const WEARABLES = [
    {
      id: 'ninja_headband',
      slot: 'head',
      name: 'Ninja Headband',
      sub: 'Free Starter — Steel forehead plate & ribbons',
      icon: '🥷',
      requiresVip: false
    },
    {
      id: 'samurai_kasa',
      slot: 'head',
      name: 'Samurai Straw Hat',
      sub: 'Stage 10 Boss Reward — Wide conical ronin hat',
      icon: '👒',
      requiresVip: false,
      stageUnlock: 10
    },
    {
      id: 'santa_hat',
      slot: 'head',
      name: 'Santa Hat (قبعة بابا نويل)',
      sub: 'VIP Style — Festive red cap & pom-pom',
      icon: '🎅',
      requiresVip: true,
      priceCoins: 300
    },
    {
      id: 'shadow_horns',
      slot: 'head',
      name: 'Shadow Horns',
      sub: 'VIP Style — Curved obsidian demon horns',
      icon: '😈',
      requiresVip: true,
      priceCoins: 400
    },
    {
      id: 'golden_crown',
      slot: 'head',
      name: 'Golden Crown',
      sub: 'VIP Style — Royal sovereign spiked crown',
      icon: '👑',
      requiresVip: true,
      priceCoins: 500
    },
    {
      id: 'flowing_scarf',
      slot: 'neck',
      name: 'Flowing Red/Black Scarf (وشاح)',
      sub: 'VIP Style — Dynamic animated cloth scarf',
      icon: '🧣',
      requiresVip: true,
      priceCoins: 350
    },
    {
      id: 'trench_coat',
      slot: 'coat',
      name: 'Long Trench Coat / Cloak (معطف طويل)',
      sub: 'VIP Style — Flowing dark hunter cloak',
      icon: '🧥',
      requiresVip: true,
      priceCoins: 450
    }
  ];

  function getFighterById(id) {
    return FIGHTERS.find(f => f.id === id) || FIGHTERS[5];
  }

  function getBodyColorById(id) {
    const alias = { blue: 'sky_blue', emerald: 'sky_blue', violet: 'slate_grey' };
    const target = alias[id] || id;
    return BODY_COLORS.find(c => c.id === target) || BODY_COLORS[0];
  }

  global.DF = global.DF || {};
  global.DF.CONSTANTS = {
    MAX_HP,
    M1_DAMAGE,
    FINISHER_HP_THRESHOLD
  };
  global.DF.VIP_PASS = VIP_PASS;
  global.DF.FIGHTERS = FIGHTERS;
  global.DF.BODY_COLORS = BODY_COLORS;
  global.DF.WEARABLES = WEARABLES;
  global.DF.getFighterById = getFighterById;
  global.DF.getBodyColorById = getBodyColorById;
})(window);
