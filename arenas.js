// arenas.js — 8 Rich Multi-Layered 2D Parallax Arenas with Climbable Platforms & Destructible Props
(function (global) {
  'use strict';

  const ARENAS = [
    {
      id: 'library',
      name: 'Grand Battle Library',
      sub: 'المكتبة الكبيرة • Gothic Bookshelves, Balconies, Moonbeams & Destructible Lanterns',
      tag: 'ANIME BATTLEGROUND',
      bannerBg: 'linear-gradient(135deg, #2b1307, #7c2d12 55%, #1e1b4b)',
      skyTop: '#080714',
      skyBot: '#1d1224',
      floorColor: '#2c170b',
      floorTrim: '#b45309',
      accentColor: '#fbbf24',
      particleType: 'dust',
      particleColor: 'rgba(255, 224, 140, 0.85)',
      halfWidth: 740,
      platforms: [
        { x: -250, topY: 105, width: 175, height: 18, style: 'table', label: 'Oak Reading Table L' },
        { x: 250, topY: 105, width: 175, height: 18, style: 'table', label: 'Oak Reading Table R' },
        { x: -500, topY: 215, width: 225, height: 22, style: 'balcony', label: 'West Library Balcony' },
        { x: 500, topY: 215, width: 225, height: 22, style: 'balcony', label: 'East Library Balcony' },
        { x: 0, topY: 295, width: 260, height: 22, style: 'balcony', label: 'Grand Mezzanine Balcony' }
      ],
      props: [
        { id: 'lib_lan_1', x: -375, kind: 'lantern', hp: 18, width: 34, height: 68 },
        { id: 'lib_lan_2', x: -120, kind: 'lantern', hp: 18, width: 34, height: 68 },
        { id: 'lib_lan_3', x: 120, kind: 'lantern', hp: 18, width: 34, height: 68 },
        { id: 'lib_lan_4', x: 375, kind: 'lantern', hp: 18, width: 34, height: 68 }
      ]
    },
    {
      id: 'concrete',
      name: 'TSB Concrete Battleground',
      sub: 'Cracked Stone Arena, Raised Training Platforms & Crater Impacts',
      tag: 'DESTRUCTIBLE COVER',
      bannerBg: 'linear-gradient(135deg, #334155, #64748b 55%, #0f172a)',
      skyTop: '#162033',
      skyBot: '#334155',
      floorColor: '#3f4a59',
      floorTrim: '#94a3b8',
      accentColor: '#e2e8f0',
      particleType: 'dust',
      particleColor: 'rgba(226, 232, 240, 0.7)',
      halfWidth: 740,
      platforms: [
        { x: -410, topY: 125, width: 210, height: 24, style: 'stone', label: 'West Training Slab' },
        { x: 410, topY: 125, width: 210, height: 24, style: 'stone', label: 'East Training Slab' },
        { x: 0, topY: 225, width: 250, height: 24, style: 'stone', label: 'Center Pillar Deck' }
      ],
      props: [
        { id: 'con_w1', x: -220, kind: 'crate', hp: 32, width: 46, height: 110 },
        { id: 'con_w2', x: 220, kind: 'crate', hp: 32, width: 46, height: 110 }
      ]
    },
    {
      id: 'mall',
      name: 'Grand Shopping Mall',
      sub: 'Multi-Level Escalators, Neon Signs & Glass Railings',
      tag: 'MULTI-LEVEL ATRIUM',
      bannerBg: 'linear-gradient(135deg, #0e7490, #3b82f6 55%, #1e1b4b)',
      skyTop: '#091124',
      skyBot: '#162447',
      floorColor: '#1e293b',
      floorTrim: '#38bdf8',
      accentColor: '#00e5ff',
      particleType: 'dust',
      particleColor: 'rgba(103, 232, 249, 0.75)',
      halfWidth: 740,
      platforms: [
        { x: -210, topY: 95, width: 150, height: 18, style: 'glass', label: 'Escalator Step L' },
        { x: 210, topY: 95, width: 150, height: 18, style: 'glass', label: 'Escalator Step R' },
        { x: -475, topY: 185, width: 250, height: 20, style: 'glass', label: 'West Upper Balcony' },
        { x: 475, topY: 185, width: 250, height: 20, style: 'glass', label: 'East Upper Balcony' },
        { x: 0, topY: 270, width: 270, height: 20, style: 'glass', label: 'Atrium Skybridge' }
      ],
      props: [
        { id: 'mall_k1', x: -340, kind: 'kiosk', hp: 22, width: 40, height: 78 },
        { id: 'mall_k2', x: 340, kind: 'kiosk', hp: 22, width: 40, height: 78 }
      ]
    },
    {
      id: 'dojo',
      name: 'Kung Fu Dojo Temple',
      sub: 'Wooden Pagoda Roofs, Crimson Pillars & Falling Cherry Blossoms',
      tag: 'SAKURA DOJO',
      bannerBg: 'linear-gradient(135deg, #7f1d1d, #dc2626 50%, #450a0a)',
      skyTop: '#1f0c14',
      skyBot: '#3d1924',
      floorColor: '#4a2315',
      floorTrim: '#dc2626',
      accentColor: '#f472b6',
      particleType: 'sakura',
      particleColor: 'rgba(249, 168, 212, 0.9)',
      halfWidth: 740,
      platforms: [
        { x: -420, topY: 130, width: 205, height: 20, style: 'pagoda', label: 'West Veranda Roof' },
        { x: 420, topY: 130, width: 205, height: 20, style: 'pagoda', label: 'East Veranda Roof' },
        { x: 0, topY: 230, width: 280, height: 22, style: 'pagoda', label: 'Grand Pagoda Roof' }
      ],
      props: [
        { id: 'dojo_d1', x: -240, kind: 'lantern', hp: 20, width: 34, height: 76 },
        { id: 'dojo_d2', x: 240, kind: 'lantern', hp: 20, width: 34, height: 76 }
      ]
    },
    {
      id: 'cyber',
      name: 'Cyber Neon Rooftop',
      sub: 'City Skyline, Glowing Billboards & Rain Effects',
      tag: 'NEON RAIN',
      bannerBg: 'linear-gradient(135deg, #06b6d4, #6366f1 55%, #090d16)',
      skyTop: '#040712',
      skyBot: '#0f172a',
      floorColor: '#0f172a',
      floorTrim: '#00e5ff',
      accentColor: '#ff2a54',
      particleType: 'rain',
      particleColor: 'rgba(103, 232, 249, 0.72)',
      halfWidth: 740,
      platforms: [
        { x: -460, topY: 120, width: 195, height: 20, style: 'cyber', label: 'West AC Unit' },
        { x: 460, topY: 120, width: 195, height: 20, style: 'cyber', label: 'East AC Unit' },
        { x: -200, topY: 215, width: 180, height: 18, style: 'cyber', label: 'Neon Catwalk L' },
        { x: 200, topY: 215, width: 180, height: 18, style: 'cyber', label: 'Neon Catwalk R' }
      ],
      props: [
        { id: 'cy_b1', x: -310, kind: 'kiosk', hp: 24, width: 42, height: 74 },
        { id: 'cy_b2', x: 310, kind: 'kiosk', hp: 24, width: 42, height: 74 }
      ]
    },
    {
      id: 'volcanic',
      name: 'Volcanic Obsidian Core',
      sub: 'Floating Obsidian Rock Platforms Over Glowing Magma',
      tag: 'MOLTEN CORE',
      bannerBg: 'linear-gradient(135deg, #991b1b, #ea580c 55%, #1c0705)',
      skyTop: '#130403',
      skyBot: '#330c05',
      floorColor: '#1a1110',
      floorTrim: '#f97316',
      accentColor: '#fb923c',
      particleType: 'embers',
      particleColor: 'rgba(251, 146, 60, 0.9)',
      halfWidth: 740,
      platforms: [
        { x: -455, topY: 120, width: 195, height: 24, style: 'obsidian', label: 'West Obsidian Crag' },
        { x: 455, topY: 120, width: 195, height: 24, style: 'obsidian', label: 'East Obsidian Crag' },
        { x: -195, topY: 210, width: 165, height: 22, style: 'obsidian', label: 'Magma Spire L' },
        { x: 195, topY: 210, width: 165, height: 22, style: 'obsidian', label: 'Magma Spire R' },
        { x: 0, topY: 295, width: 190, height: 22, style: 'obsidian', label: 'Obsidian Crown' }
      ],
      props: [
        { id: 'vol_c1', x: -320, kind: 'crate', hp: 26, width: 44, height: 78 },
        { id: 'vol_c2', x: 320, kind: 'crate', hp: 26, width: 44, height: 78 }
      ]
    },
    {
      id: 'snow',
      name: 'Snowy Mountain Peak',
      sub: 'Falling Snow, Translucent Ice Ledges & Aurora Sky',
      tag: 'AURORA PEAKS',
      bannerBg: 'linear-gradient(135deg, #0ea5e9, #10b981 55%, #0f172a)',
      skyTop: '#061321',
      skyBot: '#0f2c42',
      floorColor: '#cbd5e1',
      floorTrim: '#7dd3fc',
      accentColor: '#34d399',
      particleType: 'snow',
      particleColor: 'rgba(255, 255, 255, 0.9)',
      halfWidth: 740,
      platforms: [
        { x: -435, topY: 125, width: 210, height: 22, style: 'ice', label: 'West Ice Ledge' },
        { x: 435, topY: 125, width: 210, height: 22, style: 'ice', label: 'East Ice Ledge' },
        { x: 0, topY: 230, width: 240, height: 22, style: 'ice', label: 'Glacier Crest' }
      ],
      props: [
        { id: 'sn_1', x: -240, kind: 'crate', hp: 20, width: 42, height: 75 },
        { id: 'sn_2', x: 240, kind: 'crate', hp: 20, width: 42, height: 75 }
      ]
    },
    {
      id: 'skytemple',
      name: 'Sky Temple Above Clouds',
      sub: 'Floating Marble Pillars, Cloud Sea & Golden Sunbeams',
      tag: 'CELESTIAL SANCTUM',
      bannerBg: 'linear-gradient(135deg, #f59e0b, #fde047 50%, #38bdf8)',
      skyTop: '#0c2442',
      skyBot: '#386ea8',
      floorColor: '#e2e8f0',
      floorTrim: '#fbbf24',
      accentColor: '#fde047',
      particleType: 'dust',
      particleColor: 'rgba(254, 240, 138, 0.9)',
      halfWidth: 740,
      platforms: [
        { x: -460, topY: 125, width: 190, height: 22, style: 'marble', label: 'West Marble Pillar' },
        { x: 460, topY: 125, width: 190, height: 22, style: 'marble', label: 'East Marble Pillar' },
        { x: -210, topY: 220, width: 175, height: 20, style: 'marble', label: 'Cloud Shrine L' },
        { x: 210, topY: 220, width: 175, height: 20, style: 'marble', label: 'Cloud Shrine R' },
        { x: 0, topY: 300, width: 220, height: 22, style: 'marble', label: 'Celestial Altar' }
      ],
      props: [
        { id: 'sky_p1', x: -330, kind: 'lantern', hp: 22, width: 34, height: 78 },
        { id: 'sky_p2', x: 330, kind: 'lantern', hp: 22, width: 34, height: 78 }
      ]
    }
  ];

  // =========================================================
  // ARENA INSTANCE STATE & PARALLAX 2D RENDERING
  // =========================================================
  class ArenaRuntime {
    constructor(arenaId) {
      this.def = ARENAS.find(a => a.id === arenaId) || ARENAS[0];
      this.platforms = this.def.platforms.map(p => ({ ...p }));
      this.props = (this.def.props || []).map(pr => ({ ...pr, maxHp: pr.hp, broken: false }));
      this.craters = [];
      this.particles = [];
      for (let i = 0; i < 65; i++) {
        this.particles.push(this.spawnAmbientParticle(true));
      }
    }

    spawnAmbientParticle(randomY = false) {
      const t = this.def.particleType;
      return {
        x: (Math.random() - 0.5) * 1600,
        y: randomY ? Math.random() * 620 : (t === 'embers' ? -10 : 620),
        vx: t === 'rain' ? -80 : (Math.random() - 0.5) * 32,
        vy: t === 'embers' ? (45 + Math.random() * 70)
          : t === 'rain' ? -720
          : t === 'snow' || t === 'sakura' ? -(35 + Math.random() * 45)
          : (Math.random() - 0.5) * 18,
        size: t === 'sakura' ? (4 + Math.random() * 3) : t === 'rain' ? 14 : (2 + Math.random() * 2.5),
        phase: Math.random() * Math.PI * 2
      };
    }

    addCrater(x) {
      this.craters.push({ x, width: 55 + Math.random() * 45, alpha: 0.9 });
      if (this.craters.length > 14) this.craters.shift();
    }

    update(dt, time) {
      for (const p of this.particles) {
        p.x += p.vx * dt + Math.sin(time * 2 + p.phase) * (this.def.particleType === 'sakura' ? 22 * dt : 4 * dt);
        p.y += p.vy * dt;
        if (p.y < -20 || p.y > 640) {
          Object.assign(p, this.spawnAmbientParticle(false));
        }
      }
      for (const c of this.craters) {
        c.alpha = Math.max(0.25, c.alpha - dt * 0.03);
      }
    }

    // Draw far + mid parallax layers BEFORE fighters
    drawBackground(ctx, width, height, camX, camY, groundScreenY, time, bwImpact) {
      if (bwImpact) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        return;
      }

      const d = this.def;
      // Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, d.skyTop);
      sky.addColorStop(1, d.skyBot);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const pFar = -camX * 0.16;
      const pMid = -camX * 0.45;
      const pyFar = camY * 0.12;
      const pyMid = camY * 0.35;

      ctx.save();
      if (d.id === 'library') {
        this.drawLibraryParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid, time);
      } else if (d.id === 'concrete') {
        this.drawConcreteParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid);
      } else if (d.id === 'mall') {
        this.drawMallParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid);
      } else if (d.id === 'dojo') {
        this.drawDojoParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid);
      } else if (d.id === 'cyber') {
        this.drawCyberParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid, time);
      } else if (d.id === 'volcanic') {
        this.drawVolcanicParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid, time);
      } else if (d.id === 'snow') {
        this.drawSnowParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid, time);
      } else if (d.id === 'skytemple') {
        this.drawSkyTempleParallax(ctx, cx, groundScreenY, pFar, pMid, pyFar, pyMid, time);
      }
      ctx.restore();
    }

    drawLibraryParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid, time) {
      // Far Stained-Glass Gothic Moonlit Windows
      [-380, 0, 380].forEach(wx => {
        const x = cx + wx + pFar;
        const y = gy - 410 + pyFar;
        // Arched Window Frame
        ctx.fillStyle = '#0e0c1b';
        ctx.beginPath();
        ctx.arc(x, y + 70, 62, Math.PI, 0);
        ctx.lineTo(x + 62, y + 320);
        ctx.lineTo(x - 62, y + 320);
        ctx.closePath();
        ctx.fill();

        // Stained Moonlit Glass
        const g = ctx.createLinearGradient(x, y, x, y + 320);
        g.addColorStop(0, 'rgba(147, 197, 253, 0.55)');
        g.addColorStop(1, 'rgba(59, 130, 246, 0.14)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y + 72, 52, Math.PI, 0);
        ctx.lineTo(x + 52, y + 310);
        ctx.lineTo(x - 52, y + 310);
        ctx.closePath();
        ctx.fill();

        // Gothic Mullion Crossbars
        ctx.strokeStyle = '#140e1c';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, y + 20); ctx.lineTo(x, y + 310);
        ctx.moveTo(x - 52, y + 140); ctx.lineTo(x + 52, y + 140);
        ctx.moveTo(x - 52, y + 225); ctx.lineTo(x + 52, y + 225);
        ctx.stroke();

        // Volumetric Slanted Moonlight Beam
        ctx.fillStyle = 'rgba(147, 197, 253, 0.065)';
        ctx.beginPath();
        ctx.moveTo(x - 52, y + 90);
        ctx.lineTo(x + 52, y + 90);
        ctx.lineTo(x + 210, gy);
        ctx.lineTo(x + 15, gy);
        ctx.closePath();
        ctx.fill();
      });

      // Mid-Ground Towering Gothic Bookshelves + Glowing Runes
      [-560, -210, 210, 560].forEach((bx, idx) => {
        const x = cx + bx + pMid;
        const topY = gy - 440 + pyMid;
        ctx.fillStyle = '#1b0e07';
        ctx.fillRect(x - 78, topY, 156, 440 - pyMid);
        ctx.strokeStyle = '#3d2010';
        ctx.lineWidth = 3;
        ctx.strokeRect(x - 78, topY, 156, 440 - pyMid);

        // Glowing Arcane Rune Strip
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(251, 191, 36, 0.55)' : 'rgba(56, 189, 248, 0.5)';
        ctx.fillRect(x - 72, topY + 26, 144, 5);

        // Book Rows
        const spineCols = ['#7f1d1d', '#1e3a8a', '#065f46', '#92400e', '#4c1d95', '#b45309'];
        for (let r = 0; r < 6; r++) {
          const ry = topY + 55 + r * 58;
          ctx.fillStyle = '#2d170b';
          ctx.fillRect(x - 70, ry + 38, 140, 6);
          for (let b = 0; b < 11; b++) {
            ctx.fillStyle = spineCols[(r * 3 + b) % spineCols.length];
            const bh = 24 + ((b * 7 + r) % 13);
            ctx.fillRect(x - 66 + b * 12, ry + 38 - bh, 10, bh);
          }
        }
      });

      // Hanging Warm Brass Chandeliers
      [-260, 260].forEach(chx => {
        const x = cx + chx + pMid * 1.15;
        const y = gy - 350 + pyMid;
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(x - 36, y, 72, 7);
        [-28, 0, 28].forEach(ox => {
          const glow = ctx.createRadialGradient(x + ox, y - 6, 2, x + ox, y - 6, 44);
          glow.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
          glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x + ox, y - 6, 44, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    drawConcreteParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid) {
      // Distant ruined battle towers
      [-450, -140, 180, 480].forEach((tx, i) => {
        const x = cx + tx + pFar;
        const h = 220 + (i % 2) * 85;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - 55, gy - h + pyFar, 110, h - pyFar);
      });
      // Sun rays
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.beginPath();
      ctx.moveTo(cx - 120 + pFar, 0); ctx.lineTo(cx + 90 + pFar, 0);
      ctx.lineTo(cx + 350 + pFar, gy); ctx.lineTo(cx - 20 + pFar, gy);
      ctx.fill();
      // Mid-ground concrete monoliths
      [-340, 340].forEach(mx => {
        const x = cx + mx + pMid;
        ctx.fillStyle = '#2b3648';
        ctx.fillRect(x - 40, gy - 260 + pyMid, 80, 260 - pyMid);
      });
    }

    drawMallParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid) {
      // Mall Glass Roof Beams
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.25)';
      ctx.lineWidth = 3;
      for (let i = -500; i <= 500; i += 140) {
        ctx.beginPath();
        ctx.moveTo(cx + i + pFar, 0);
        ctx.lineTo(cx + i * 1.1 + pMid, gy - 220);
        ctx.stroke();
      }
      // Neon Store Signs
      const signs = [
        { x: -340, y: 260, text: 'ECLIPSE', col: '#00e5ff' },
        { x: 0, y: 340, text: 'DARK MALL', col: '#ff2a54' },
        { x: 340, y: 260, text: 'ARCADE', col: '#a855f7' }
      ];
      signs.forEach(s => {
        const x = cx + s.x + pMid;
        const y = gy - s.y + pyMid;
        ctx.fillStyle = '#090d1a';
        ctx.fillRect(x - 85, y - 28, 170, 56);
        ctx.strokeStyle = s.col;
        ctx.lineWidth = 3;
        ctx.strokeRect(x - 85, y - 28, 170, 56);
        ctx.fillStyle = s.col;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.text, x, y);
      });
    }

    drawDojoParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid) {
      // Moon & Pagoda Silhouette
      const mx = cx + pFar;
      const my = gy - 320 + pyFar;
      ctx.fillStyle = 'rgba(255, 228, 230, 0.85)';
      ctx.beginPath(); ctx.arc(mx, my, 68, 0, Math.PI * 2); ctx.fill();

      // Shoji Screen Backdrop
      for (let sx = -450; sx <= 450; sx += 180) {
        const x = cx + sx + pMid;
        ctx.fillStyle = 'rgba(254, 243, 199, 0.14)';
        ctx.fillRect(x - 65, gy - 280 + pyMid, 130, 280 - pyMid);
        ctx.strokeStyle = '#5c1414';
        ctx.lineWidth = 4;
        ctx.strokeRect(x - 65, gy - 280 + pyMid, 130, 280 - pyMid);
      }
      // Crimson Dojo Pillars
      [-360, 0, 360].forEach(px => {
        const x = cx + px + pMid * 1.1;
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(x - 18, 0, 36, gy);
      });
    }

    drawCyberParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid, time) {
      // Far City Skyline
      for (let i = -7; i <= 7; i++) {
        const x = cx + i * 115 + pFar;
        const h = 180 + ((Math.abs(i * 47) % 190));
        ctx.fillStyle = '#090e1f';
        ctx.fillRect(x - 48, gy - h + pyFar, 96, h - pyFar);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 229, 255, 0.35)' : 'rgba(255, 42, 84, 0.35)';
        for (let wy = gy - h + 20 + pyFar; wy < gy - 30; wy += 24) {
          ctx.fillRect(x - 28, wy, 18, 8);
          ctx.fillRect(x + 8, wy, 18, 8);
        }
      }
      // Glowing Neon Billboards
      [-290, 290].forEach((bx, idx) => {
        const x = cx + bx + pMid;
        const y = gy - 280 + pyMid;
        const col = idx === 0 ? '#00e5ff' : '#ff2a54';
        ctx.fillStyle = 'rgba(10, 14, 28, 0.85)';
        ctx.fillRect(x - 95, y - 34, 190, 68);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.strokeRect(x - 95, y - 34, 190, 68);
        ctx.fillStyle = col;
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(idx === 0 ? 'SHADOW // NET' : 'OVERDRIVE 2D', x, y + 6);
      });
    }

    drawVolcanicParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid, time) {
      // Jagged Obsidian Spires
      [-450, -180, 150, 460].forEach((vx, idx) => {
        const x = cx + vx + pFar;
        const h = 230 + (idx % 2) * 110;
        ctx.fillStyle = '#1c0806';
        ctx.beginPath();
        ctx.moveTo(x - 90, gy);
        ctx.lineTo(x, gy - h + pyFar);
        ctx.lineTo(x + 90, gy);
        ctx.closePath();
        ctx.fill();
      });
      // Magma Glow at bottom
      const glow = ctx.createLinearGradient(0, gy - 120, 0, gy + 50);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0)');
      glow.addColorStop(1, `rgba(239, 68, 68, ${0.42 + Math.sin(time * 4) * 0.1})`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, gy - 120, cx * 2, 170);
    }

    drawSnowParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid, time) {
      // Shimmering Aurora Borealis Ribbons
      const ag = ctx.createLinearGradient(0, 40, cx * 2, 220);
      ag.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
      ag.addColorStop(0.5, 'rgba(56, 189, 248, 0.3)');
      ag.addColorStop(1, 'rgba(168, 85, 247, 0.22)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, 90);
      for (let x = 0; x <= cx * 2; x += 80) {
        ctx.lineTo(x, 120 + Math.sin(x * 0.008 + time * 1.3) * 38);
      }
      ctx.lineTo(cx * 2, 240);
      ctx.lineTo(0, 240);
      ctx.closePath();
      ctx.fill();

      // Mountain Crags
      [-450, -100, 260, 560].forEach((mx, i) => {
        const x = cx + mx + pFar;
        const h = 240 + (i % 2) * 95;
        ctx.fillStyle = '#0f2537';
        ctx.beginPath();
        ctx.moveTo(x - 160, gy); ctx.lineTo(x, gy - h + pyFar); ctx.lineTo(x + 160, gy);
        ctx.closePath();
        ctx.fill();
      });
    }

    drawSkyTempleParallax(ctx, cx, gy, pFar, pMid, pyFar, pyMid, time) {
      // Golden Sunbeams
      ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
      [-280, 40, 340].forEach(sx => {
        const x = cx + sx + pFar;
        ctx.beginPath();
        ctx.moveTo(x - 60, 0); ctx.lineTo(x + 40, 0);
        ctx.lineTo(x + 220, gy); ctx.lineTo(x + 50, gy);
        ctx.closePath();
        ctx.fill();
      });
      // Floating Cloud Banks
      for (let i = -4; i <= 4; i++) {
        const x = cx + i * 210 + pMid + Math.sin(time * 0.5 + i) * 14;
        const y = gy - 40 + pyMid;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath(); ctx.arc(x, y, 78, 0, Math.PI * 2); ctx.fill();
      }
      // Marble Background Columns
      [-340, 340].forEach(mx => {
        const x = cx + mx + pMid;
        ctx.fillStyle = 'rgba(241, 245, 249, 0.28)';
        ctx.fillRect(x - 24, 40, 48, gy - 40);
      });
    }

    // Draw combat-plane floor, platforms, craters, destructible props & ambient particles
    drawArenaPlane(ctx, width, height, toScreenX, toScreenY, bwImpact) {
      const d = this.def;
      const floorY = toScreenY(0);

      // Floor Slab
      ctx.fillStyle = bwImpact ? '#000000' : d.floorColor;
      ctx.fillRect(0, floorY, width, height - floorY + 200);
      ctx.fillStyle = bwImpact ? '#000000' : d.floorTrim;
      ctx.fillRect(0, floorY, width, 5);

      // Library Royal Crimson Runner Carpet on Floor
      if (d.id === 'library' && !bwImpact) {
        const rx1 = toScreenX(-640);
        const rx2 = toScreenX(640);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(rx1, floorY, rx2 - rx1, 9);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(rx1, floorY, rx2 - rx1, 2);
      }

      // Impact Craters on Floor
      for (const c of this.craters) {
        const cx = toScreenX(c.x);
        ctx.save();
        ctx.strokeStyle = bwImpact ? '#000' : `rgba(10, 12, 18, ${c.alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - c.width * 0.5, floorY + 2);
        ctx.lineTo(cx - c.width * 0.15, floorY + 9);
        ctx.lineTo(cx + c.width * 0.2, floorY + 5);
        ctx.lineTo(cx + c.width * 0.5, floorY + 2);
        ctx.stroke();
        ctx.restore();
      }

      // Climbable 2D Platforms (Tables, Balconies, Escalators, Pagoda Roofs, Ledges)
      for (const p of this.platforms) {
        const px = toScreenX(p.x - p.width * 0.5);
        const py = toScreenY(p.topY);
        const pw = toScreenX(p.x + p.width * 0.5) - px;
        const ph = p.height * (pw / p.width);

        if (bwImpact) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(px, py, pw, ph);
          continue;
        }

        if (p.style === 'table') {
          // Reading Table Legs
          ctx.fillStyle = '#3b1d0b';
          ctx.fillRect(px + pw * 0.12, py + ph, 10, floorY - (py + ph));
          ctx.fillRect(px + pw * 0.82, py + ph, 10, floorY - (py + ph));
          ctx.fillStyle = '#5c2d13';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(px, py, pw, 3);
        } else if (p.style === 'balcony') {
          // Library Balcony + Decorative Railings
          ctx.strokeStyle = 'rgba(120, 53, 15, 0.7)';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 6, py - 22, pw - 12, 22);
          for (let rx = px + 18; rx < px + pw - 12; rx += 22) {
            ctx.beginPath(); ctx.moveTo(rx, py - 22); ctx.lineTo(rx, py); ctx.stroke();
          }
          ctx.fillStyle = '#3b1c0a';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(px, py, pw, 3);
        } else if (p.style === 'cyber' || p.style === 'glass') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = d.floorTrim;
          ctx.fillRect(px, py, pw, 4);
        } else if (p.style === 'pagoda') {
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(px - 8, py, pw + 16, ph);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(px - 8, py, pw + 16, 3);
        } else if (p.style === 'ice') {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.78)';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px, py, pw, 4);
        } else {
          ctx.fillStyle = d.floorColor;
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = d.floorTrim;
          ctx.fillRect(px, py, pw, 4);
        }
      }

      // Destructible Wooden Props / Lanterns / Crates on Floor
      for (const pr of this.props) {
        if (pr.broken) continue;
        const sx = toScreenX(pr.x);
        const w = toScreenX(pr.x + pr.width * 0.5) - toScreenX(pr.x - pr.width * 0.5);
        const h = pr.height * (w / pr.width);
        const top = floorY - h;

        if (bwImpact) {
          ctx.fillStyle = '#000';
          ctx.fillRect(sx - w * 0.5, top, w, h);
          continue;
        }

        if (pr.kind === 'lantern') {
          // Wooden Stand + Glowing Brass Library Lantern
          ctx.fillStyle = '#4a2610';
          ctx.fillRect(sx - w * 0.38, top + h * 0.42, w * 0.76, h * 0.58);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(sx - w * 0.25, top + h * 0.12, w * 0.5, h * 0.32);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(sx - w * 0.16, top + h * 0.17, w * 0.32, h * 0.22);
        } else if (pr.kind === 'kiosk') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.fillRect(sx - w * 0.5, top, w, h);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - w * 0.5, top, w, h);
        } else {
          ctx.fillStyle = '#5c3317';
          ctx.fillRect(sx - w * 0.5, top, w, h);
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - w * 0.5, top, w, h);
        }
      }

      // Ambient Particles (Dust Motes, Sakura Petals, Rain, Snow, Embers)
      if (!bwImpact) {
        ctx.save();
        ctx.fillStyle = d.particleColor;
        ctx.strokeStyle = d.particleColor;
        for (const p of this.particles) {
          const sx = toScreenX(p.x);
          const sy = toScreenY(p.y);
          if (d.particleType === 'rain') {
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx - 3, sy + p.size);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    }
  }

  global.DF = global.DF || {};
  global.DF.ARENAS = ARENAS;
  global.DF.getArenaById = function (id) {
    return ARENAS.find(a => a.id === id) || ARENAS[0];
  };
  global.DF.ArenaRuntime = ArenaRuntime;
})(window);
