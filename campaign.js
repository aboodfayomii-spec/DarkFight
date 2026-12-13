// campaign.js — 20 Progressive Campaign Stages, Boss Fights & Endless Survival Wave Generator
(function (global) {
  'use strict';

  const CAMPAIGN_STAGES = [
    // STAGES 1-4: ROOKIE ARC
    {
      stage: 1, arc: 'Rookie Arc', title: 'Dojo Initiate', mapId: 'dojo', diff: 'noob',
      objective: 'Defeat KJ Initiate (150 HP)', rewardCoins: 80, isBoss: false,
      enemies: [{ fighterId: 'kj', name: 'Dojo Initiate KJ', hp: 150 }]
    },
    {
      stage: 2, arc: 'Rookie Arc', title: 'Library Apprentice', mapId: 'library', diff: 'noob',
      objective: 'Defeat Void Apprentice (170 HP)', rewardCoins: 100, isBoss: false,
      enemies: [{ fighterId: 'void', name: 'Archive Void Apprentice', hp: 170 }]
    },
    {
      stage: 3, arc: 'Rookie Arc', title: 'Shinobi Scout', mapId: 'dojo', diff: 'noob',
      objective: 'Defeat Ninja Scout (185 HP)', rewardCoins: 120, isBoss: false,
      enemies: [{ fighterId: 'ninja', name: 'Shinobi Scout', hp: 185 }]
    },
    {
      stage: 4, arc: 'Rookie Arc', title: 'Archive Guardian', mapId: 'library', diff: 'noob',
      objective: 'Defeat Samurai Guardian (200 HP)', rewardCoins: 150, isBoss: false,
      enemies: [{ fighterId: 'samurai', name: 'Library Samurai', hp: 200 }]
    },
    // STAGE 5: MINI-BOSS
    {
      stage: 5, arc: 'Rookie Arc', title: 'Iron Dojo Master', mapId: 'dojo', diff: 'medium',
      objective: 'MINI-BOSS: Defeat Iron Dojo Master (300 HP)', rewardCoins: 300, isBoss: 'MINI-BOSS',
      enemies: [{ fighterId: 'oni', name: 'IRON DOJO MASTER', hp: 300, scaleMult: 1.26, cosmetics: { bodyColor: 'crimson' } }]
    },

    // STAGES 6-9: SHADOW GAUNTLET (1v2 & 45s Timed Duels)
    {
      stage: 6, arc: 'Shadow Gauntlet', title: '1v2 Twin Ninjas', mapId: 'library', diff: 'noob',
      objective: '1v2 HANDICAP: Defeat 2 Ninjas simultaneously', rewardCoins: 180, isBoss: false,
      enemies: [
        { fighterId: 'ninja', name: 'Shadow Ninja A', hp: 140 },
        { fighterId: 'ninja', name: 'Shadow Ninja B', hp: 140 }
      ]
    },
    {
      stage: 7, arc: 'Shadow Gauntlet', title: '45s Speed Trial', mapId: 'mall', diff: 'medium',
      objective: 'TIMED DUEL: Defeat Thunder Sovereign within 45s!', rewardCoins: 200, isBoss: false,
      timeLimit: 45, timeLimitLoss: true,
      enemies: [{ fighterId: 'thunder', name: 'Volt Sprinter', hp: 185 }]
    },
    {
      stage: 8, arc: 'Shadow Gauntlet', title: '1v2 Blade & Shadow', mapId: 'dojo', diff: 'medium',
      objective: '1v2 HANDICAP: Defeat Samurai & Ninja together', rewardCoins: 230, isBoss: false,
      enemies: [
        { fighterId: 'samurai', name: 'Ronin Guard', hp: 165 },
        { fighterId: 'ninja', name: 'Shinobi Flanker', hp: 150 }
      ]
    },
    {
      stage: 9, arc: 'Shadow Gauntlet', title: '45s Magma Blitz', mapId: 'volcanic', diff: 'medium',
      objective: 'TIMED DUEL: Defeat Crimson Oni within 45s!', rewardCoins: 260, isBoss: false,
      timeLimit: 45, timeLimitLoss: true,
      enemies: [{ fighterId: 'oni', name: 'Magma Challenger', hp: 200 }]
    },
    // STAGE 10: BOSS
    {
      stage: 10, arc: 'Shadow Gauntlet', title: 'Blade Phantom Samurai', mapId: 'dojo', diff: 'medium',
      objective: 'BOSS BATTLE: Blade Phantom Samurai (400 HP • 50% Awakening)', rewardCoins: 500, isBoss: 'BOSS',
      rewardItem: { type: 'wearable', id: 'samurai_kasa', label: 'Samurai Straw Hat' },
      enemies: [{
        fighterId: 'samurai', name: 'BLADE PHANTOM SAMURAI', hp: 400,
        scaleMult: 1.15, speedMultOverride: 1.18, initialAwakening: 50,
        cosmetics: { bodyColor: 'sky_blue', head: 'samurai_kasa' }
      }]
    },

    // STAGES 11-14: CYBER & SKY TRIALS (Smart AI)
    {
      stage: 11, arc: 'Cyber & Sky Trials', title: 'Cyber Rooftop Ambush', mapId: 'cyber', diff: 'medium',
      objective: 'Defeat Cyber Ninja (220 HP • Smart Guard & Dash)', rewardCoins: 270, isBoss: false,
      enemies: [{ fighterId: 'ninja', name: 'Cyber Assassin', hp: 220 }]
    },
    {
      stage: 12, arc: 'Cyber & Sky Trials', title: 'Sky Temple Sentinel', mapId: 'skytemple', diff: 'medium',
      objective: 'Defeat Celestial Valkyrie (240 HP)', rewardCoins: 300, isBoss: false,
      enemies: [{ fighterId: 'valkyrie', name: 'Temple Sentinel', hp: 240 }]
    },
    {
      stage: 13, arc: 'Cyber & Sky Trials', title: 'Singularity Protocol', mapId: 'cyber', diff: 'pro',
      objective: 'Defeat Void Sovereign AI (260 HP • Pro Tactics)', rewardCoins: 330, isBoss: false,
      enemies: [{ fighterId: 'void', name: 'Void Protocol', hp: 260 }]
    },
    {
      stage: 14, arc: 'Cyber & Sky Trials', title: 'Seraphim Trial', mapId: 'skytemple', diff: 'pro',
      objective: 'Defeat Awakened Valkyrie (280 HP)', rewardCoins: 360, isBoss: false,
      enemies: [{ fighterId: 'valkyrie', name: 'Archangel Valkyrie', hp: 280, initialAwakening: 35 }]
    },
    // STAGE 15: BOSS
    {
      stage: 15, arc: 'Cyber & Sky Trials', title: 'Thunder Sovereign', mapId: 'skytemple', diff: 'pro',
      objective: 'BOSS BATTLE: Thunder Sovereign (450 HP • Lightning Speed)', rewardCoins: 750, isBoss: 'BOSS',
      enemies: [{
        fighterId: 'thunder', name: 'THUNDER SOVEREIGN', hp: 450,
        scaleMult: 1.16, speedMultOverride: 1.24, initialAwakening: 50,
        cosmetics: { bodyColor: 'electric_yellow', head: 'golden_crown' }
      }]
    },

    // STAGES 16-19: ECLIPSE PRELUDE (1v2 Elite + 1v3 Wave Rush)
    {
      stage: 16, arc: 'Eclipse Prelude', title: '1v2 Concrete Titans', mapId: 'concrete', diff: 'medium',
      objective: '1v2 ELITE: Defeat KJ & Crimson Oni', rewardCoins: 400, isBoss: false,
      enemies: [
        { fighterId: 'kj', name: 'Elite KJ', hp: 210 },
        { fighterId: 'oni', name: 'Elite Oni', hp: 220 }
      ]
    },
    {
      stage: 17, arc: 'Eclipse Prelude', title: '1v2 Aurora Storm', mapId: 'snow', diff: 'pro',
      objective: '1v2 ELITE: Defeat Samurai & Thunder Sovereign', rewardCoins: 450, isBoss: false,
      enemies: [
        { fighterId: 'samurai', name: 'Frost Samurai', hp: 220 },
        { fighterId: 'thunder', name: 'Storm Herald', hp: 220 }
      ]
    },
    {
      stage: 18, arc: 'Eclipse Prelude', title: '1v3 Obsidian Wave Rush', mapId: 'volcanic', diff: 'medium',
      objective: '1v3 WAVE RUSH: Defeat 3 Challengers in sequence', rewardCoins: 500, isBoss: false,
      enemies: [{ fighterId: 'ninja', name: 'Wave 1: Obsidian Ninja', hp: 175 }],
      waveQueue: [
        [{ fighterId: 'samurai', name: 'Wave 2: Volcanic Ronin', hp: 195 }],
        [{ fighterId: 'oni', name: 'Wave 3: Magma Warden', hp: 220 }]
      ]
    },
    {
      stage: 19, arc: 'Eclipse Prelude', title: '1v3 Library Vanguard', mapId: 'library', diff: 'pro',
      objective: '1v3 WAVE RUSH: Defeat 3 Grand Library Guardians', rewardCoins: 600, isBoss: false,
      enemies: [{ fighterId: 'void', name: 'Wave 1: Void Keeper', hp: 190 }],
      waveQueue: [
        [{ fighterId: 'valkyrie', name: 'Wave 2: Golden Lancer', hp: 205 }],
        [{ fighterId: 'kj', name: 'Wave 3: Legend Vanguard', hp: 230 }]
      ]
    },
    // STAGE 20: FINAL BOSS
    {
      stage: 20, arc: 'Eclipse Finale', title: 'DARK GHOST: ECLIPSE LORD', mapId: 'library', diff: 'pro',
      objective: 'FINAL BOSS: DARK GHOST: ECLIPSE LORD (600 HP)', rewardCoins: 1500, isBoss: 'FINAL BOSS',
      rewardTitle: 'Eclipse Conqueror',
      enemies: [{
        fighterId: 'dark_ghost', name: 'DARK GHOST: ECLIPSE LORD', hp: 600,
        scaleMult: 1.24, speedMultOverride: 1.15, initialAwakening: 50, permanentDarkAura: true,
        cosmetics: { bodyColor: 'void_black', head: 'shadow_horns', coat: 'trench_coat' }
      }]
    }
  ];

  // Endless Survival Wave Generator (Boss every 5 waves!)
  function getSurvivalWaveEnemies(waveNum) {
    const roster = ['kj', 'samurai', 'ninja', 'thunder', 'void', 'oni', 'valkyrie'];
    if (waveNum % 5 === 0) {
      const bossPool = ['oni', 'samurai', 'thunder', 'dark_ghost'];
      const bId = bossPool[(Math.floor(waveNum / 5) - 1) % bossPool.length];
      const def = DF.getFighterById(bId);
      return {
        isBoss: true,
        diff: waveNum >= 10 ? 'pro' : 'medium',
        enemies: [{
          fighterId: bId,
          name: `WAVE ${waveNum} BOSS: ${def.name.toUpperCase()}`,
          hp: 260 + waveNum * 24,
          scaleMult: 1.20,
          initialAwakening: 40,
          permanentDarkAura: bId === 'dark_ghost',
          cosmetics: { bodyColor: bId === 'dark_ghost' ? 'void_black' : def.defaultBodyColor }
        }]
      };
    }

    const count = waveNum >= 3 ? 2 : 1;
    const enemies = [];
    for (let i = 0; i < count; i++) {
      const fId = roster[(waveNum + i * 2) % roster.length];
      const def = DF.getFighterById(fId);
      enemies.push({
        fighterId: fId,
        name: `Wave ${waveNum} ${def.name}`,
        hp: 130 + waveNum * 14
      });
    }
    return {
      isBoss: false,
      diff: waveNum >= 7 ? 'pro' : (waveNum >= 3 ? 'medium' : 'noob'),
      enemies
    };
  }

  global.DF = global.DF || {};
  global.DF.CAMPAIGN_STAGES = CAMPAIGN_STAGES;
  global.DF.getCampaignStage = function (num) {
    return CAMPAIGN_STAGES.find(s => s.stage === num) || CAMPAIGN_STAGES[0];
  };
  global.DF.getSurvivalWaveEnemies = getSurvivalWaveEnemies;
})(window);
