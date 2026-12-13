// engine2d.js — Pure 2D HTML5 Canvas Combat Gods / KJ Anime Stickman Engine
(function (global) {
  'use strict';

  const DF = global.DF;

  // =========================================================
  // PROCEDURAL COMBAT GODS / KJ WEB AUDIO SYNTHESIZER
  // =========================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.distCurve = null;
    }

    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx && !this.distCurve) {
        const n = 256;
        this.distCurve = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const x = (i * 2) / n - 1;
          this.distCurve[i] = ((3 + 18) * x * 20 * (Math.PI / 180)) / (Math.PI + 18 * Math.abs(x));
        }
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    tone(freqStart, freqEnd, duration, type = 'sine', vol = 0.2, saturate = false) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(18, freqEnd), now + duration);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      if (saturate && this.distCurve) {
        const shaper = ctx.createWaveShaper();
        shaper.curve = this.distCurve;
        osc.connect(shaper);
        shaper.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    noise(duration, filterFreq = 900, vol = 0.18, filterType = 'bandpass', q = 1.2) {
      const ctx = this.ensure();
      if (!ctx) return;
      const bufSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = filterFreq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    playClick() { this.tone(540, 780, 0.05, 'triangle', 0.08); }
    playWhoosh(heavy = false) {
      this.noise(heavy ? 0.16 : 0.10, heavy ? 1100 : 1850, heavy ? 0.22 : 0.16, 'bandpass', 0.9);
      this.tone(heavy ? 310 : 240, 65, heavy ? 0.14 : 0.09, 'sine', heavy ? 0.16 : 0.11);
    }
    playHit(heavy = false, weaponStyle = 'barehanded') {
      if (heavy) {
        this.tone(135, 30, 0.32, 'sine', 0.44, true);
        this.tone(240, 48, 0.18, 'triangle', 0.28, true);
        this.noise(0.16, 850, 0.28, 'lowpass', 0.8);
      } else {
        this.tone(185, 45, 0.13, 'sine', 0.30, true);
        this.noise(0.07, 1450, 0.18, 'bandpass', 1.1);
      }
      if (weaponStyle === 'katana' || weaponStyle === 'ninjato' || weaponStyle === 'scythe') {
        this.tone(1480, 520, 0.14, 'sawtooth', 0.11);
        this.noise(0.09, 3600, 0.14, 'highpass', 1.0);
      }
    }
    playBlock() {
      this.tone(720, 410, 0.16, 'square', 0.15);
      this.tone(1140, 860, 0.18, 'triangle', 0.14);
      this.noise(0.08, 2800, 0.14, 'highpass', 1.2);
    }
    playGuardBreak() {
      this.tone(120, 34, 0.42, 'sawtooth', 0.34, true);
      this.noise(0.36, 2400, 0.28, 'bandpass', 1.5);
      this.tone(860, 140, 0.32, 'square', 0.18);
    }
    playDash() {
      this.noise(0.15, 2200, 0.2, 'bandpass', 0.8);
      this.tone(420, 95, 0.13, 'sine', 0.18);
    }
    playJump(isDouble) {
      if (isDouble) {
        this.tone(280, 740, 0.16, 'triangle', 0.16);
        this.noise(0.11, 2000, 0.14);
      } else {
        this.tone(175, 360, 0.11, 'sine', 0.14);
      }
    }
    playSlash() {
      this.tone(1320, 320, 0.14, 'sawtooth', 0.14);
      this.noise(0.14, 3400, 0.20, 'highpass', 0.9);
      this.tone(160, 48, 0.14, 'sine', 0.22);
    }
    playLightning() {
      this.noise(0.32, 3200, 0.26, 'bandpass', 1.1);
      this.tone(920, 80, 0.30, 'sawtooth', 0.22, true);
      this.tone(110, 35, 0.34, 'sine', 0.34, true);
    }
    playAwaken() {
      this.tone(90, 28, 0.78, 'sine', 0.46, true);
      this.tone(140, 38, 0.65, 'sawtooth', 0.24, true);
      this.noise(0.45, 700, 0.24, 'lowpass', 0.9);
      setTimeout(() => this.tone(330, 880, 0.55, 'triangle', 0.18), 110);
    }
    playFinisher() {
      this.tone(100, 26, 0.95, 'sine', 0.48, true);
      this.tone(180, 35, 0.75, 'sawtooth', 0.26, true);
      this.noise(0.50, 800, 0.28, 'lowpass', 0.8);
      setTimeout(() => this.tone(620, 120, 0.55, 'square', 0.22), 300);
    }
    playVictory() {
      [523, 659, 784, 1046].forEach((f, idx) => {
        setTimeout(() => this.tone(f, f * 1.02, 0.24, 'triangle', 0.16), idx * 110);
      });
    }
  }

  // =========================================================
  // FLUID 2D BEZIER-CURVE VECTOR STICKMAN SOLVER & RENDERER
  // =========================================================
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rotPt(x, y, rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return { x: x * c - y * s, y: x * s + y * c };
  }

  // Compute organic 2D stickman joint keypoints (in local px, Y+ is UP from feet at 0)
  function solveStickmanPose(f, time) {
    const st = f.state;
    const dir = f.facing;
    const p = Math.min(1, f.animProgress || 0);
    const moveRatio = Math.min(1, Math.abs(f.vx) / 300);

    // Joint offsets relative to ground at (0,0)
    let hip = { x: 0, y: 48 };
    let spineBend = 0.14; // Forward lean angle (positive = lean toward facing)
    let spineArch = 6;    // Organic Bezier curve arch
    let headTilt = 0.05;

    let shL = { x: -3, y: 80 }, elL = { x: 14, y: 74 }, handL = { x: 24, y: 84 };
    let shR = { x: 3, y: 80 }, elR = { x: -8, y: 68 }, handR = { x: 12, y: 70 };

    let kneeF = { x: 18, y: 26 }, footF = { x: 22, y: 0 };
    let kneeB = { x: -16, y: 24 }, footB = { x: -24, y: 0 };

    if (st === 'finisherVictim' || st === 'hitstun' || st === 'stun' || st === 'guardBreak') {
      // Flexible whipping spine arch backwards on impact!
      const rec = st === 'guardBreak' ? 1.0 : (st === 'stun' ? 0.45 : 0.82);
      hip = { x: -6, y: 45 };
      spineBend = -0.52 * rec;
      spineArch = -14 * rec;
      headTilt = -0.4;
      shL = { x: -14, y: 76 }; elL = { x: -26, y: 82 }; handL = { x: -30, y: 94 };
      shR = { x: -12, y: 75 }; elR = { x: -22, y: 62 }; handR = { x: -28, y: 50 };
      kneeF = { x: 10, y: 25 }; footF = { x: 16, y: 0 };
      kneeB = { x: -18, y: 24 }; footB = { x: -24, y: 0 };
    } else if (st === 'awakenPose') {
      const pulse = Math.sin(time * 24) * 2;
      hip = { x: 0, y: 43 };
      spineBend = -0.18;
      spineArch = -10;
      headTilt = -0.35;
      shL = { x: -4, y: 76 }; elL = { x: -24, y: 88 + pulse }; handL = { x: -34, y: 106 + pulse };
      shR = { x: 4, y: 76 }; elR = { x: 26, y: 88 - pulse }; handR = { x: 36, y: 106 - pulse };
      kneeF = { x: 22, y: 24 }; footF = { x: 28, y: 0 };
      kneeB = { x: -22, y: 24 }; footB = { x: -28, y: 0 };
    } else if (st === 'block') {
      hip = { x: -3, y: 44 };
      spineBend = 0.22;
      spineArch = 8;
      shL = { x: 6, y: 74 }; elL = { x: 20, y: 68 }; handL = { x: 18, y: 90 };
      shR = { x: 2, y: 74 }; elR = { x: 18, y: 64 }; handR = { x: 22, y: 84 };
      kneeF = { x: 20, y: 24 }; footF = { x: 26, y: 0 };
      kneeB = { x: -18, y: 24 }; footB = { x: -24, y: 0 };
    } else if (st === 'dash') {
      hip = { x: 4, y: 40 };
      spineBend = 0.72;
      spineArch = 16;
      headTilt = -0.3;
      shL = { x: 22, y: 66 }; elL = { x: -4, y: 58 }; handL = { x: -28, y: 52 };
      shR = { x: 20, y: 66 }; elR = { x: -8, y: 62 }; handR = { x: -32, y: 58 };
      kneeF = { x: 30, y: 24 }; footF = { x: 16, y: 4 };
      kneeB = { x: -18, y: 22 }; footB = { x: -44, y: 10 };
    } else if (st === 'attack') {
      const sw = Math.sin(p * Math.PI);
      if (f.attackAnim === 'm1_1') {
        // Fast Left Jab
        hip = { x: 4 * sw, y: 46 };
        spineBend = 0.34 * sw;
        spineArch = 10 * sw;
        shL = { x: 12 * sw, y: 78 }; elL = { x: 28 * sw, y: 80 }; handL = { x: 54 * sw + 16, y: 82 };
        shR = { x: 4, y: 76 }; elR = { x: -10, y: 66 }; handR = { x: 4, y: 72 };
      } else if (f.attackAnim === 'm1_2') {
        // Heavy Right Cross with torso rotation
        hip = { x: 6 * sw, y: 45 };
        spineBend = 0.45 * sw;
        spineArch = 14 * sw;
        shR = { x: 14 * sw, y: 78 }; elR = { x: 34 * sw, y: 78 }; handR = { x: 60 * sw + 18, y: 78 };
        shL = { x: 2, y: 76 }; elL = { x: -12, y: 68 }; handL = { x: -8, y: 74 };
      } else if (f.attackAnim === 'm1_3') {
        // High Spinning Roundhouse Kick!
        hip = { x: 0, y: 52 };
        spineBend = -0.35 * sw;
        spineArch = -12 * sw;
        kneeF = { x: 28 * sw + 10, y: 72 * sw + 22 };
        footF = { x: 56 * sw + 14, y: 94 * sw + 6 };
        kneeB = { x: -4, y: 26 }; footB = { x: -6, y: 0 };
        shL = { x: -10, y: 76 }; elL = { x: -24, y: 84 }; handL = { x: -20, y: 92 };
        shR = { x: -4, y: 76 }; elR = { x: 12, y: 68 }; handR = { x: 20, y: 72 };
      } else if (f.attackAnim === 'm1_4' || f.attackAnim === 'slam') {
        // Heavy Downward Overhead Slam / Uppercut Finisher
        const slamY = lerp(112, 34, p);
        hip = { x: 6, y: 40 };
        spineBend = lerp(-0.2, 0.7, p);
        spineArch = lerp(-10, 18, p);
        shR = { x: 18, y: 72 }; elR = { x: 34, y: slamY + 12 }; handR = { x: 46, y: slamY };
        shL = { x: 14, y: 74 }; elL = { x: 30, y: slamY + 14 }; handL = { x: 42, y: slamY + 4 };
        kneeF = { x: 26, y: 24 }; footF = { x: 28, y: 0 };
        kneeB = { x: -20, y: 22 }; footB = { x: -30, y: 0 };
      } else {
        // Skill Slash / Cast Strike
        hip = { x: 6 * sw, y: 45 };
        spineBend = lerp(-0.25, 0.55, p);
        spineArch = 14 * sw;
        const arcY = lerp(108, 46, p);
        shR = { x: 14, y: 76 }; elR = { x: 36, y: arcY + 8 }; handR = { x: 56, y: arcY };
        shL = { x: 4, y: 76 }; elL = { x: -14, y: 68 }; handL = { x: -22, y: 60 };
      }
    } else if (!f.onGround) {
      // Airborne Martial Arts Tuck
      hip = { x: 0, y: 50 };
      spineBend = 0.25;
      spineArch = 10;
      kneeF = { x: 24, y: 46 }; footF = { x: 12, y: 24 };
      kneeB = { x: -12, y: 36 }; footB = { x: -24, y: 18 };
      shL = { x: 8, y: 78 }; elL = { x: 22, y: 84 }; handL = { x: 26, y: 96 };
      shR = { x: 4, y: 78 }; elR = { x: -12, y: 72 }; handR = { x: -18, y: 82 };
    } else if (moveRatio > 0.12) {
      // Fluid Sprint Cycle (Combat Gods forward lean!)
      const cy = time * 15;
      const s = Math.sin(cy);
      const c = Math.cos(cy);
      hip = { x: 0, y: 44 + Math.abs(c) * 5 };
      spineBend = 0.44 * moveRatio;
      spineArch = 11 * moveRatio;
      kneeF = { x: 18 + s * 20, y: 28 + Math.max(0, -c) * 14 };
      footF = { x: 12 + s * 28, y: Math.max(0, -s * 16 + 4) };
      kneeB = { x: 18 - s * 20, y: 28 + Math.max(0, c) * 14 };
      footB = { x: 12 - s * 28, y: Math.max(0, s * 16 + 4) };
      shL = { x: 14, y: 74 }; elL = { x: 4 - s * 18, y: 66 }; handL = { x: 16 - s * 24, y: 76 };
      shR = { x: 14, y: 74 }; elR = { x: 4 + s * 18, y: 66 }; handR = { x: 16 + s * 24, y: 76 };
    } else {
      // Permanent Martial Arts Combat Stance (Never straight/stiff!)
      const bob = Math.sin(time * 4.5) * 2.5;
      hip = { x: 0, y: 42 + bob };
      spineBend = 0.20;
      spineArch = 7;
      // Front guard fist near chin, rear fist guarding chest
      shL = { x: 6, y: 74 + bob }; elL = { x: 20, y: 68 + bob }; handL = { x: 28, y: 84 + bob };
      shR = { x: 3, y: 74 + bob }; elR = { x: -8, y: 62 + bob }; handR = { x: 12, y: 70 + bob };
      // Wide bent-knee martial stance
      kneeF = { x: 22, y: 24 + bob * 0.5 }; footF = { x: 24, y: 0 };
      kneeB = { x: -16, y: 24 + bob * 0.5 }; footB = { x: -24, y: 0 };
    }

    // Compute curved spine points from hip + spineBend + spineArch
    const spineLen = 34;
    const chest = {
      x: hip.x + Math.sin(spineBend) * spineLen,
      y: hip.y + Math.cos(spineBend) * spineLen
    };
    const midSpine = {
      x: (hip.x + chest.x) * 0.5 - spineArch * 0.45,
      y: (hip.y + chest.y) * 0.5 + 2
    };
    const headCenter = {
      x: chest.x + Math.sin(spineBend + headTilt) * 18,
      y: chest.y + Math.cos(spineBend + headTilt) * 18
    };

    // Align shoulder bases onto chest
    const shOffsetX = chest.x - 2;
    const shOffsetY = chest.y - 4;
    shL = { x: shOffsetX + (shL.x - 2) * 0.25, y: shOffsetY };
    shR = { x: shOffsetX + (shR.x + 2) * 0.25, y: shOffsetY };

    // Apply Double-Jump 360 Somersault rotation around hip center of mass!
    const flipRad = f.flipAngle || 0;
    const mapPt = (pt) => {
      let lx = pt.x;
      let ly = pt.y;
      if (flipRad !== 0) {
        const rx = lx - hip.x;
        const ry = ly - hip.y;
        const r = rotPt(rx, ry, flipRad);
        lx = hip.x + r.x;
        ly = hip.y + r.y;
      }
      return { x: lx * dir, y: ly };
    };

    return {
      hip: mapPt(hip),
      midSpine: mapPt(midSpine),
      chest: mapPt(chest),
      head: mapPt(headCenter),
      shL: mapPt(shL), elL: mapPt(elL), handL: mapPt(handL),
      shR: mapPt(shR), elR: mapPt(elR), handR: mapPt(handR),
      kneeF: mapPt(kneeF), footF: mapPt(footF),
      kneeB: mapPt(kneeB), footB: mapPt(footB),
      spineBend,
      flipRad
    };
  }

  function drawCurvedLimb(ctx, p0, p1, p2, width, strokeColor, rimColor) {
    // Organic Bezier limb curve (no sharp robotic joints!)
    const ctrl = {
      x: p1.x + (p1.x - (p0.x + p2.x) * 0.5) * 0.28,
      y: p1.y + (p1.y - (p0.y + p2.y) * 0.5) * 0.28
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (rimColor) {
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = width + 3.2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(ctrl.x, ctrl.y, p2.x, p2.y);
      ctx.stroke();
    }

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.quadraticCurveTo(ctrl.x, ctrl.y, p2.x, p2.y);
    ctx.stroke();
  }

  function drawStickman(ctx, f, toScreenX, toScreenY, scale, time, opts = {}) {
    const bw = !!opts.bwImpact;
    const alpha = opts.alpha !== undefined ? opts.alpha : 1.0;
    const eyesOnly = !!opts.eyesOnly;

    const pose = solveStickmanPose(f, time);
    const fMult = f.scaleMult || 1.0;
    const sx = (lx) => toScreenX(f.x + lx * fMult);
    const sy = (ly) => toScreenY(f.y + ly * fMult);
    scale = scale * fMult;

    const P = {};
    for (const k of ['hip', 'midSpine', 'chest', 'head', 'shL', 'elL', 'handL', 'shR', 'elR', 'handR', 'kneeF', 'footF', 'kneeB', 'footB']) {
      P[k] = { x: sx(pose[k].x), y: sy(pose[k].y) };
    }

    // If victim is blinded inside Total Eclipse Domain, draw ONLY Dark Ghost's glowing white anime eyes!
    if (eyesOnly) {
      ctx.save();
      const ex = P.head.x + f.facing * 5 * scale;
      const ey = P.head.y - 2 * scale;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(ex - 6 * f.facing * scale, ey - 3 * scale);
      ctx.quadraticCurveTo(ex + 2 * f.facing * scale, ey - 5 * scale, ex + 8 * f.facing * scale, ey - 1 * scale);
      ctx.quadraticCurveTo(ex, ey + 2 * scale, ex - 6 * f.facing * scale, ey - 3 * scale);
      ctx.fill();
      ctx.restore();
      return;
    }

    const colDef = DF.getBodyColorById(f.cosmetics?.bodyColor || f.def.defaultBodyColor);
    let bodyFill = bw ? '#000000' : colDef.color;
    let rimCol = bw ? null : (f.awakened ? f.def.auraColor : colDef.rim);
    if (!bw && colDef.isGalaxy) {
      const grad = ctx.createLinearGradient(P.head.x - 30, P.head.y - 20, P.footF.x + 30, P.footF.y);
      grad.addColorStop(0, '#f472b6');
      grad.addColorStop(0.5, '#4f46e5');
      grad.addColorStop(1, '#090d1e');
      bodyFill = grad;
    }

    ctx.save();
    ctx.globalAlpha = alpha;

    // Awakening / Dark Ghost / Final Boss Permanent Dark Aura Tendrils behind fighter
    if (!bw && alpha === 1 && (f.awakened || f.def.id === 'dark_ghost' || f.permanentDarkAura)) {
      const auraCol = f.def.auraColor;
      const tendrilCount = f.awakened || f.permanentDarkAura ? 6 : 3;
      for (let i = 0; i < tendrilCount; i++) {
        const wave = Math.sin(time * 8 + i * 1.6) * 18 * scale;
        const rise = (38 + (i % 3) * 24) * scale;
        ctx.strokeStyle = f.def.id === 'dark_ghost' && !f.awakened ? 'rgba(15, 18, 28, 0.72)' : auraCol;
        ctx.globalAlpha = f.awakened ? 0.55 : 0.45;
        ctx.lineWidth = (f.awakened ? 6 : 4) * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(P.hip.x + (i - 2) * 8 * scale, P.hip.y + 10 * scale);
        ctx.quadraticCurveTo(P.chest.x + wave, P.chest.y - 12 * scale, P.head.x - wave * 0.7, P.head.y - rise);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
    }

    // Long Trench Coat / Cloak (معطف طويل) behind body
    if (f.cosmetics?.coat === 'trench_coat' && !bw) {
      const flutter = Math.sin(time * 9) * 8 * scale - (f.vx * 0.05) * scale;
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(P.chest.x - 4 * f.facing * scale, P.chest.y);
      ctx.quadraticCurveTo(P.hip.x - 16 * f.facing * scale + flutter, P.hip.y + 8 * scale, P.footB.x - 14 * f.facing * scale + flutter * 1.4, P.hip.y + 32 * scale);
      ctx.lineTo(P.hip.x + 8 * f.facing * scale, P.hip.y + 24 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    const limbW = 7.2 * scale;
    const spineW = 9.2 * scale;

    // Back Leg & Back Arm
    drawCurvedLimb(ctx, P.hip, P.kneeB, P.footB, limbW, bodyFill, rimCol);
    drawCurvedLimb(ctx, P.shR, P.elR, P.handR, limbW * 0.9, bodyFill, rimCol);

    // Flexible Bending Spine
    if (rimCol) {
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = spineW + 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(P.hip.x, P.hip.y);
      ctx.quadraticCurveTo(P.midSpine.x, P.midSpine.y, P.chest.x, P.chest.y);
      ctx.lineTo(P.head.x, P.head.y);
      ctx.stroke();
    }
    ctx.strokeStyle = bodyFill;
    ctx.lineWidth = spineW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(P.hip.x, P.hip.y);
    ctx.quadraticCurveTo(P.midSpine.x, P.midSpine.y, P.chest.x, P.chest.y);
    ctx.lineTo(P.head.x, P.head.y);
    ctx.stroke();

    // Front Leg
    drawCurvedLimb(ctx, P.hip, P.kneeF, P.footF, limbW, bodyFill, rimCol);

    // Flowing Scarf (وشاح/لفحة)
    if (f.cosmetics?.neck === 'flowing_scarf' && !bw) {
      const sw = Math.sin(time * 10) * 9 * scale - (f.vx * 0.06) * scale;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 7 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(P.chest.x, P.chest.y - 2 * scale);
      ctx.quadraticCurveTo(P.chest.x - 22 * f.facing * scale + sw, P.chest.y + 2 * scale, P.chest.x - 42 * f.facing * scale + sw * 1.4, P.chest.y + 10 * scale);
      ctx.stroke();
    }

    // Sleek Round Head + Expressive Glowing Anime Eyes
    const headR = 13.5 * scale;
    if (rimCol) {
      ctx.fillStyle = rimCol;
      ctx.beginPath(); ctx.arc(P.head.x, P.head.y, headR + 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = bodyFill;
    ctx.beginPath(); ctx.arc(P.head.x, P.head.y, headR, 0, Math.PI * 2); ctx.fill();

    // Glowing Expressive Anime Eyes (slanted crescent streak!)
    if (!bw || f.def.id === 'dark_ghost') {
      ctx.save();
      ctx.shadowColor = f.def.eyeColor;
      ctx.shadowBlur = f.awakened ? 14 : 8;
      ctx.fillStyle = f.def.eyeColor;
      const ex = P.head.x + f.facing * 5 * scale;
      const ey = P.head.y - 1 * scale;
      ctx.beginPath();
      ctx.moveTo(ex - 4 * f.facing * scale, ey - 2.5 * scale);
      ctx.quadraticCurveTo(ex + 2 * f.facing * scale, ey - 4.5 * scale, ex + 7 * f.facing * scale, ey - 1 * scale);
      ctx.quadraticCurveTo(ex + 1 * f.facing * scale, ey + 1.8 * scale, ex - 4 * f.facing * scale, ey - 2.5 * scale);
      ctx.fill();
      ctx.restore();
    }

    // Head Wearables
    if (!bw && f.cosmetics?.head) {
      const hx = P.head.x, hy = P.head.y;
      const hId = f.cosmetics.head;
      if (hId === 'santa_hat') {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(hx - 13 * scale, hy - 8 * scale);
        ctx.quadraticCurveTo(hx, hy - 34 * scale, hx - 16 * f.facing * scale, hy - 22 * scale);
        ctx.lineTo(hx + 13 * scale, hy - 8 * scale);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(hx - 14 * scale, hy - 11 * scale, 28 * scale, 5 * scale);
        ctx.beginPath(); ctx.arc(hx - 16 * f.facing * scale, hy - 21 * scale, 4.5 * scale, 0, Math.PI * 2); ctx.fill();
      } else if (hId === 'samurai_kasa') {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(hx - 28 * scale, hy - 7 * scale);
        ctx.lineTo(hx, hy - 22 * scale);
        ctx.lineTo(hx + 28 * scale, hy - 7 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (hId === 'ninja_headband') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(hx - 13 * scale, hy - 9 * scale, 26 * scale, 5 * scale);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(hx + 4 * f.facing * scale, hy - 9 * scale, 7 * f.facing * scale, 5 * scale);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3 * scale;
        ctx.beginPath();
        ctx.moveTo(hx - 12 * f.facing * scale, hy - 6 * scale);
        ctx.quadraticCurveTo(hx - 26 * f.facing * scale, hy - 2 * scale, hx - 32 * f.facing * scale, hy + 6 * scale);
        ctx.stroke();
      } else if (hId === 'shadow_horns') {
        ctx.fillStyle = '#090b10';
        ctx.strokeStyle = '#ff2a54';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hx + 2 * f.facing * scale, hy - 11 * scale);
        ctx.quadraticCurveTo(hx + 12 * f.facing * scale, hy - 26 * scale, hx + 4 * f.facing * scale, hy - 30 * scale);
        ctx.lineTo(hx - 4 * f.facing * scale, hy - 12 * scale);
        ctx.fill();
        ctx.stroke();
      } else if (hId === 'golden_crown') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(hx - 11 * scale, hy - 11 * scale);
        ctx.lineTo(hx - 12 * scale, hy - 24 * scale);
        ctx.lineTo(hx - 5 * scale, hy - 17 * scale);
        ctx.lineTo(hx, hy - 27 * scale);
        ctx.lineTo(hx + 5 * scale, hy - 17 * scale);
        ctx.lineTo(hx + 12 * scale, hy - 24 * scale);
        ctx.lineTo(hx + 11 * scale, hy - 11 * scale);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Weapons: ONLY Samurai (Curved Katana), Ninja (Long Straight Ninjato Dagger), or Dark Ghost (Conjured Ornate Scythe during skills & Awakening!)
    const weapon = f.def.weapon;
    const showScythe = f.def.id === 'dark_ghost' && (f.awakened || f.scytheTimer > 0);
    if (weapon === 'katana') {
      // Curved Katana in hand
      const hx = P.handR.x, hy = P.handR.y;
      const ang = (f.state === 'attack' ? 0.55 : -0.45);
      const tipX = hx + Math.cos(ang) * 58 * f.facing * scale;
      const tipY = hy + Math.sin(ang) * 58 * scale;
      const ctrlX = (hx + tipX) * 0.5 + 8 * scale * f.facing;
      const ctrlY = (hy + tipY) * 0.5 - 8 * scale;
      ctx.strokeStyle = bw ? '#000' : '#00d4ff';
      ctx.lineWidth = 4.2 * scale;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8 * scale;
      ctx.stroke();
    } else if (weapon === 'ninjato') {
      // Sleek Long Straight Ninjato Dagger (خنجر طويل مستقيم)
      const hx = P.handR.x, hy = P.handR.y;
      const ang = (f.state === 'attack' ? 0.25 : -0.35);
      const tipX = hx + Math.cos(ang) * 44 * f.facing * scale;
      const tipY = hy + Math.sin(ang) * 44 * scale;
      ctx.strokeStyle = bw ? '#000' : '#c084fc';
      ctx.lineWidth = 4.2 * scale;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.strokeStyle = '#f3e8ff';
      ctx.lineWidth = 1.8 * scale;
      ctx.stroke();
    } else if (showScythe) {
      // Ornate Curved 2D Shadow Scythe!
      const hx = P.handR.x, hy = P.handR.y;
      const sMult = f.awakened ? 1.32 : 1.05;
      const ang = f.state === 'attack' ? 0.45 : -0.55;
      const shaftEndX = hx + Math.cos(ang) * 76 * sMult * f.facing * scale;
      const shaftEndY = hy + Math.sin(ang) * 76 * sMult * scale;
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 4.5 * scale;
      ctx.beginPath();
      ctx.moveTo(hx - Math.cos(ang) * 18 * f.facing * scale, hy - Math.sin(ang) * 18 * scale);
      ctx.lineTo(shaftEndX, shaftEndY);
      ctx.stroke();

      // Curved Crescent Scythe Blade
      const bladeTipX = shaftEndX - 38 * f.facing * sMult * scale;
      const bladeTipY = shaftEndY + 34 * sMult * scale;
      ctx.fillStyle = '#090b10';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.moveTo(shaftEndX, shaftEndY);
      ctx.quadraticCurveTo(shaftEndX + 24 * f.facing * sMult * scale, shaftEndY - 22 * sMult * scale, bladeTipX, bladeTipY);
      ctx.quadraticCurveTo(shaftEndX + 2 * f.facing * sMult * scale, shaftEndY - 4 * sMult * scale, shaftEndX - 8 * f.facing * scale, shaftEndY + 6 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Front Arm (drawn over torso for crisp silhouette depth)
    drawCurvedLimb(ctx, P.shL, P.elL, P.handL, limbW * 0.92, bodyFill, rimCol);

    // Energy Guard Shield Dome when holding F
    if (f.state === 'block' && !bw) {
      const shX = P.chest.x + f.facing * 20 * scale;
      const shY = P.chest.y + 8 * scale;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.arc(shX, shY, 44 * scale, -Math.PI * 0.55, Math.PI * 0.55, f.facing < 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // =========================================================
  // MAIN 2D GAME ENGINE
  // =========================================================
  class GameEngine2D {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.sound = new SoundEngine();

      this.mode = 'lobby';
      this.matchType = 'ai';
      this.aiDifficulty = 'noob';
      this.time = 0;
      this.timeScale = 1.0;
      this.hitStopTimer = 0;
      this.impactFrames = 0;
      this.impactOrigin = { x: 0, y: 60 };
      this.shakeTrauma = 0;

      // Camera in world coordinates
      this.cam = { x: 0, y: 80, zoom: 1.0 };

      // Lobby Preview Fighter
      this.lobbyPreview = {
        x: 0, y: 0, vx: 0, vy: 0, facing: 1, onGround: true,
        state: 'idle', animProgress: 0, flipAngle: 0, awakened: false, scytheTimer: 0,
        def: DF.getFighterById('dark_ghost'),
        cosmetics: { bodyColor: 'void_black', head: null, neck: null, coat: null }
      };

      // Match Entities & VFX
      this.arena = null;
      this.fighters = [];
      this.smearArcs = [];
      this.afterimages = [];
      this.particles = [];
      this.shockRings = [];
      this.projectiles = [];
      this.chains = [];
      this.dangerZones = [];
      this.beams = [];
      this.eclipseAura = null;
      this.finisherState = null;
      this.matchTimer = 180;
      this.timeLimitLoss = false;
      this.waveQueue = [];
      this.survivalWave = 1;
      this.waveDelayTimer = 0;
      this.matchEnded = false;
      this.matchStats = { dmgDealt: 0, maxCombo: 0, finisherUsed: '' };

      // Inputs
      this.keys = {};
      this.p1ActionQueue = [];
      this.p2ActionQueue = [];
      this.remoteInputs = {};
      this.tutorial = null;
      this.callbacks = {};

      this.onResize();
      window.addEventListener('resize', () => this.onResize());
      this.setupInputs();

      this.lastFrame = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }

    onResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(window.innerWidth * dpr);
      this.canvas.height = Math.floor(window.innerHeight * dpr);
      this.dpr = dpr;
    }

    setupInputs() {
      this.canvas.addEventListener('mousedown', (e) => {
        this.sound.ensure();
        if (this.mode === 'match' && e.button === 0) {
          this.p1ActionQueue.push('m1');
        }
      });

      window.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        this.sound.ensure();
        const code = e.code;
        if (!this.keys[code] && this.mode === 'match') {
          this.handleMatchKeyDown(code);
        }
        this.keys[code] = true;
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code) && this.mode === 'match') {
          e.preventDefault();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });
    }

    handleMatchKeyDown(code) {
      if (code === 'Space' || code === 'KeyW') this.p1ActionQueue.push('jump');
      if (code === 'KeyS') this.p1ActionQueue.push('drop');
      if (code === 'KeyE') this.p1ActionQueue.push('m1');
      if (code === 'KeyQ' || code === 'ShiftLeft') this.p1ActionQueue.push('dash');
      if (code === 'Digit1') this.p1ActionQueue.push('skill1');
      if (code === 'Digit2') this.p1ActionQueue.push('skill2');
      if (code === 'Digit3') this.p1ActionQueue.push('skill3');
      if (code === 'Digit4') this.p1ActionQueue.push('skill4');
      if (code === 'KeyG') this.p1ActionQueue.push('awaken');

      if (this.matchType !== 'local1v1') {
        if (code === 'ArrowUp') this.p1ActionQueue.push('jump');
        if (code === 'ArrowDown') this.p1ActionQueue.push('drop');
      } else {
        if (code === 'ArrowUp') this.p2ActionQueue.push('jump');
        if (code === 'ArrowDown') this.p2ActionQueue.push('drop');
        if (code === 'KeyK') this.p2ActionQueue.push('m1');
        if (code === 'Semicolon') this.p2ActionQueue.push('dash');
        if (code === 'KeyU') this.p2ActionQueue.push('skill1');
        if (code === 'KeyI') this.p2ActionQueue.push('skill2');
        if (code === 'KeyO') this.p2ActionQueue.push('skill3');
        if (code === 'KeyP') this.p2ActionQueue.push('skill4');
        if (code === 'KeyH') this.p2ActionQueue.push('awaken');
      }
    }

    triggerPlayerAction(actionName) {
      if (this.mode === 'match') this.p1ActionQueue.push(actionName);
    }

    // =========================================================
    // LOBBY LIVE 2D STICKMAN PREVIEW
    // =========================================================
    enterLobbyShowcase(fighterId, cosmetics) {
      this.mode = 'lobby';
      this.timeScale = 1.0;
      this.eclipseAura = null;
      this.updateShowcaseFighter(fighterId, cosmetics);
      if (this.callbacks.onEclipseBlindUpdate) {
        this.callbacks.onEclipseBlindUpdate({ p1Blinded: false, enemyBlinded: false });
      }
    }

    updateShowcaseFighter(fighterId, cosmetics) {
      this.lobbyPreview.def = DF.getFighterById(fighterId);
      this.lobbyPreview.cosmetics = { ...(cosmetics || {}) };
    }

    // =========================================================
    // MATCH START
    // =========================================================
    startMatch(config) {
      this.mode = 'match';
      this.matchType = config.matchType || 'ai';
      this.aiDifficulty = config.aiDifficulty || 'noob';
      this.timeScale = 1.0;
      this.hitStopTimer = 0;
      this.impactFrames = 0;
      this.shakeTrauma = 0;
      this.finisherState = null;
      this.eclipseAura = null;
      this.matchEnded = false;
      this.matchTimer = config.timeLimit || (this.matchType === 'tutorial' ? 999 : 180);
      this.timeLimitLoss = !!config.timeLimitLoss;
      this.waveQueue = (config.waveQueue || []).map(w => w.slice());
      this.survivalWave = config.survivalWave || 1;
      this.waveDelayTimer = 0;
      this.matchStats = { dmgDealt: 0, maxCombo: 0, finisherUsed: '', stageNum: config.stageNum || 0 };
      this.p1ActionQueue = [];
      this.p2ActionQueue = [];
      this.smearArcs = [];
      this.afterimages = [];
      this.particles = [];
      this.shockRings = [];
      this.projectiles = [];
      this.chains = [];
      this.dangerZones = [];
      this.beams = [];

      this.arena = new DF.ArenaRuntime(config.arenaId || 'library');

      this.fighters = [];
      const slots = config.slots || [
        { team: 0, fighterId: 'dark_ghost', cosmetics: null, control: 'p1', name: 'Player 1' },
        { team: 1, fighterId: 'samurai', cosmetics: null, control: 'ai', name: 'Opponent' }
      ];
      const spawnXs = [-250, 250, -430, 430];
      slots.forEach((slot, idx) => {
        this.fighters.push(this.createFighterEntity(DF.getFighterById(slot.fighterId), slot, idx, spawnXs[idx] || 0));
      });

      if (this.matchType === 'tutorial') this.initTutorial();
      else this.tutorial = null;

      this.cam = { x: 0, y: 80, zoom: 1.0 };
      if (this.callbacks.onMatchStart) this.callbacks.onMatchStart(this);
    }

    createFighterEntity(def, slot, idx, spawnX) {
      const maxHp = slot.hp || DF.CONSTANTS.MAX_HP;
      return {
        index: idx,
        team: slot.team,
        control: slot.control,
        remoteId: slot.remoteId || null,
        name: slot.name || def.name,
        def,
        cosmetics: slot.cosmetics || { bodyColor: def.defaultBodyColor, head: null, neck: null, coat: null },
        scaleMult: slot.scaleMult || 1.0,
        speedMultOverride: slot.speedMultOverride || 1.0,
        permanentDarkAura: !!slot.permanentDarkAura,
        x: spawnX,
        y: 0,
        vx: 0,
        vy: 0,
        facing: slot.team === 0 ? 1 : -1,
        onGround: true,
        jumpsUsed: 0,
        flipAngle: 0,
        flipTimer: 0,
        dropThroughTimer: 0,

        hp: maxHp,
        maxHp,
        guardHp: 100,
        blockTimeLeft: 2.0,
        blockCooldown: 0,
        scytheTimer: 0,
        speedBoostTimer: 0,
        skyDiveState: null,
        blindedByEclipse: false,

        awakeningCharge: slot.initialAwakening || 0,
        awakened: false,
        awakeningTimer: 0,

        state: 'idle',
        stateTimer: 0,
        attackAnim: '',
        animProgress: 0,
        attackDuration: 0.25,
        m1Step: 0,
        m1ResetTimer: 0,
        cooldowns: [0, 0, 0, 0],
        invulnTimer: 0,
        comboCount: 0,
        comboDecay: 0,
        aiThinkTimer: 0.4,
        aiIntent: 'approach'
      };
    }

    // =========================================================
    // BEGINNER'S TUTORIAL (دليل المبتدئ)
    // =========================================================
    initTutorial() {
      const dummy = this.fighters[1];
      if (dummy) {
        dummy.control = 'dummy';
        dummy.name = 'Training Dummy';
      }
      this.tutorial = {
        stepIndex: 0,
        steps: [
          { id: 'move', title: '1. Sprint Left & Right', desc: 'Press A and D to sprint across the arena floor.', done: false },
          { id: 'doubleJump', title: '2. Jump & 360° Somersault Flip', desc: 'Press SPACE twice (x2) to flip onto a balcony/table!', done: false },
          { id: 'dash', title: '3. Flash Dash', desc: 'Press Q or Shift for a Flash Dash with fading afterimages.', done: false },
          { id: 'block', title: '4. Energy Guard (F - 2s Max)', desc: 'Hold F to guard the Dummy punch! Watch the 3s cooldown after release.', done: false },
          { id: 'm1', title: '5. 4-Hit M1 Combo', desc: 'Left-Click (or press E) 4 times in a row for the Heavy Slam!', done: false },
          { id: 'skill', title: '6. Cast Any Skill (1-4)', desc: 'Press 1, 2, 3, or 4 to unleash a signature skill.', done: false },
          { id: 'awaken', title: '7. Awakening (G - 3x Power)', desc: 'Gauge at 100%! Press G to transform for 15s of 3x Power.', done: false },
          { id: 'finisher', title: '8. 10% HP Finisher Cutscene', desc: 'Dummy set to 20 HP (10%). Hit them with ANY Skill (1-4) to trigger Execution!', done: false }
        ]
      };
    }

    advanceTutorialStep(stepId) {
      if (!this.tutorial) return;
      const cur = this.tutorial.steps[this.tutorial.stepIndex];
      if (!cur || cur.id !== stepId || cur.done) return;
      cur.done = true;
      this.sound.playClick();
      if (this.tutorial.stepIndex < this.tutorial.steps.length - 1) {
        this.tutorial.stepIndex++;
        const next = this.tutorial.steps[this.tutorial.stepIndex];
        const p1 = this.fighters[0];
        const dummy = this.fighters[1];
        if (next.id === 'awaken' && p1) p1.awakeningCharge = 100;
        if (next.id === 'finisher' && dummy && p1) {
          dummy.hp = 20;
          dummy.state = 'idle';
          dummy.guardHp = 100;
          p1.cooldowns = [0, 0, 0, 0];
        }
      }
      if (this.callbacks.onTutorialUpdate) this.callbacks.onTutorialUpdate(this.tutorial);
    }

    skipTutorialStep() {
      if (!this.tutorial) return;
      const cur = this.tutorial.steps[this.tutorial.stepIndex];
      if (cur) this.advanceTutorialStep(cur.id);
    }

    resetTutorialDummyHp() {
      const dummy = this.fighters[1];
      if (dummy) { dummy.hp = dummy.maxHp; dummy.state = 'idle'; }
    }

    // =========================================================
    // MAIN LOOP
    // =========================================================
    loop(now) {
      requestAnimationFrame((t) => this.loop(t));
      const rawDt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;

      if (this.mode === 'lobby') {
        this.time += rawDt;
        this.renderLobby();
        return;
      }

      if (this.mode === 'match') {
        if (this.impactFrames > 0) {
          this.impactFrames--;
          this.renderMatch(true);
          return;
        }
        if (this.hitStopTimer > 0) {
          this.hitStopTimer -= rawDt;
          this.updateCamera(rawDt);
          this.renderMatch(false);
          return;
        }
        const dt = rawDt * this.timeScale;
        this.time += dt;
        this.updateMatch(dt, rawDt);
        this.renderMatch(false);
      }
    }

    // =========================================================
    // MATCH UPDATE & PHYSICS
    // =========================================================
    updateMatch(dt, rawDt) {
      if (this.arena) this.arena.update(dt, this.time);

      if (!this.matchEnded && !this.finisherState && this.matchType !== 'tutorial' && this.matchType !== 'survival') {
        this.matchTimer = Math.max(0, this.matchTimer - dt);
        if (this.matchTimer <= 0) this.finishMatchByTime();
      }

      // Tutorial Dummy periodic attack on 'block' step
      if (this.tutorial && this.fighters[1]) {
        const cur = this.tutorial.steps[this.tutorial.stepIndex];
        const dummy = this.fighters[1];
        const p1 = this.fighters[0];
        if (cur && cur.id === 'block' && p1 && dummy.state === 'idle') {
          const dist = Math.abs(dummy.x - p1.x);
          if (dist > 85) {
            dummy.facing = p1.x > dummy.x ? 1 : -1;
            dummy.vx = dummy.facing * 200;
          } else {
            dummy.vx = 0;
            dummy.aiThinkTimer -= dt;
            if (dummy.aiThinkTimer <= 0) {
              dummy.aiThinkTimer = 1.45;
              this.performM1(dummy);
            }
          }
        } else if (cur && cur.id !== 'finisher' && dummy.hp < 50) {
          dummy.hp = 200;
        }
      }

      // Total Eclipse Domain Active Aura (5s Blackout + High Speed + Rapid Slashes)
      for (const f of this.fighters) f.blindedByEclipse = false;
      if (this.eclipseAura) {
        this.eclipseAura.timeLeft -= dt;
        const owner = this.eclipseAura.owner;
        this.eclipseAura.slashTick -= dt;
        const doSlash = this.eclipseAura.slashTick <= 0;
        if (doSlash) this.eclipseAura.slashTick = 0.42;

        for (const e of this.fighters) {
          if (e.team !== owner.team && e.hp > 0 && e.state !== 'ko') {
            const d = Math.hypot(e.x - owner.x, e.y - owner.y);
            if (d <= this.eclipseAura.radius) {
              e.blindedByEclipse = true;
              if (doSlash && !this.finisherState) {
                this.spawnSmearArc(e.x, e.y + 52, Math.random() > 0.5 ? 1 : -1, '#ffffff', 1.3);
                this.applyHit(owner, e, 8, 60, 0.2, true, this.eclipseAura.skill, false);
              }
            }
          }
        }
        if (this.eclipseAura.timeLeft <= 0 || !owner || owner.hp <= 0) {
          this.eclipseAura = null;
        }
      }

      if (this.callbacks.onEclipseBlindUpdate) {
        const p1 = this.fighters[0];
        const enemyBlinded = this.fighters.some(f => f.team === 1 && f.blindedByEclipse);
        const owner = this.eclipseAura ? this.eclipseAura.owner : null;
        this.callbacks.onEclipseBlindUpdate({
          p1Blinded: !!(p1 && p1.blindedByEclipse),
          enemyBlinded,
          timeLeft: this.eclipseAura ? this.eclipseAura.timeLeft : 0,
          ownerPresent: !!owner
        });
      }

      if (this.finisherState) this.updateFinisherCutscene(rawDt);

      for (const f of this.fighters) this.updateFighter(f, dt);
      this.updateProjectiles(dt);
      this.updateVFX(dt);
      this.updateCamera(rawDt);

      if (!this.matchEnded && !this.finisherState && this.matchType !== 'tutorial') {
        const t0 = this.fighters.some(f => f.team === 0 && f.hp > 0);
        const t1 = this.fighters.some(f => f.team === 1 && f.hp > 0);
        if (!t0) {
          this.endMatch(1, this.matchType === 'survival' ? `Survived ${this.survivalWave - 1} Waves` : '');
        } else if (!t1) {
          if (this.matchType === 'survival' || this.waveQueue.length > 0) {
            this.handleWaveCleared(dt);
          } else {
            this.endMatch(0, '');
          }
        }
      }

      if (this.callbacks.onMatchTick) this.callbacks.onMatchTick(this);
    }

    updateFighter(f, dt) {
      if (f.state === 'ko') return;

      for (let i = 0; i < 4; i++) {
        if (f.cooldowns[i] > 0) f.cooldowns[i] = Math.max(0, f.cooldowns[i] - dt);
      }
      if (f.blockCooldown > 0) f.blockCooldown = Math.max(0, f.blockCooldown - dt);
      if (f.scytheTimer > 0) f.scytheTimer = Math.max(0, f.scytheTimer - dt);
      if (f.speedBoostTimer > 0) f.speedBoostTimer = Math.max(0, f.speedBoostTimer - dt);
      if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
      if (f.dropThroughTimer > 0) f.dropThroughTimer = Math.max(0, f.dropThroughTimer - dt);
      if (f.m1ResetTimer > 0) {
        f.m1ResetTimer -= dt;
        if (f.m1ResetTimer <= 0) f.m1Step = 0;
      }
      if (f.comboDecay > 0) {
        f.comboDecay -= dt;
        if (f.comboDecay <= 0) f.comboCount = 0;
      }

      if (f.state !== 'block' && f.state !== 'guardBreak' && f.blockCooldown <= 0) {
        f.guardHp = Math.min(100, f.guardHp + dt * 18);
        f.blockTimeLeft = Math.min(2.0, f.blockTimeLeft + dt * 2.5);
      }

      // Sky Dive Slam update (Dark Ghost Skill 3 — locked target X at launch!)
      if (f.skyDiveState) {
        const sd = f.skyDiveState;
        sd.elapsed += dt;
        if (sd.elapsed < sd.hangTime) {
          const p = sd.elapsed / sd.hangTime;
          f.x += (sd.lockedX - f.x) * Math.min(1, dt * 8);
          f.y = sd.startY + Math.sin(p * Math.PI * 0.5) * 230;
          f.vy = 0;
          f.vx = 0;
          f.attackAnim = 'slam';
        } else if (!sd.slammed) {
          sd.slammed = true;
          f.x = sd.lockedX;
          f.vy = -1250;
        }
        if (sd.slammed && (f.onGround || sd.elapsed > sd.hangTime + 0.45)) {
          f.skyDiveState = null;
          this.sound.playHit(true, 'barehanded');
          this.shakeTrauma = 0.78;
          this.triggerImpactFrame(f.x, f.y + 15);
          if (this.arena) this.arena.addCrater(f.x);
          this.spawnShockRing(f.x, f.y + 8, sd.skill.color, 130);
          this.spawnHitSplatter(f.x, f.y + 16, 1, '#94a3b8', 12, true);
          for (const e of this.fighters) {
            if (e.team !== f.team && e.hp > 0 && Math.abs(e.x - sd.lockedX) <= 95 && Math.abs(e.y - f.y) <= 115) {
              this.applyHit(f, e, sd.skill.dmg, sd.skill.knockback, sd.skill.hitstun, true, sd.skill, true);
            }
          }
        }
      }

      // 15s Awakening countdown
      if (f.awakened) {
        f.awakeningTimer -= dt;
        f.awakeningCharge = Math.max(0, (f.awakeningTimer / f.def.awakeningDuration) * 100);
        if (f.awakeningTimer <= 0) {
          f.awakened = false;
          f.awakeningCharge = 0;
          f.awakeningTimer = 0;
        }
      }

      // Double-Jump 360 Somersault
      if (f.flipTimer > 0) {
        f.flipTimer -= dt;
        const p = 1 - Math.max(0, f.flipTimer / 0.38);
        f.flipAngle = p * Math.PI * 2;
      } else {
        f.flipAngle = 0;
      }

      // State Timer Transitions
      if (f.stateTimer > 0) {
        f.stateTimer -= dt;
        if (f.state === 'attack') {
          f.animProgress = 1 - Math.max(0, f.stateTimer / (f.attackDuration || 0.25));
        }
        if (f.stateTimer <= 0 && !['finisherVictim', 'ko'].includes(f.state)) {
          f.state = 'idle';
          f.animProgress = 0;
        }
      }

      if (!this.finisherState && f.state !== 'finisherVictim') {
        if (f.control === 'p1') this.processHumanControl(f, 'p1', dt);
        else if (f.control === 'p2') this.processHumanControl(f, 'p2', dt);
        else if (f.control === 'ai') this.processAIControl(f, dt);
        else if (f.control === 'remote' && this.remoteInputs[f.index]) {
          this.applyRemoteState(f, this.remoteInputs[f.index]);
        }
      }

      // 2D Physics & Multi-Tier Platform Collisions
      f.vy -= 1750 * dt;
      const prevY = f.y;
      f.x += f.vx * dt;
      f.y += f.vy * dt;

      // Sprint dust trails
      if (f.onGround && Math.abs(f.vx) > 220 && Math.random() < 0.35) {
        this.particles.push({
          x: f.x - f.facing * 12, y: f.y + 4,
          vx: -f.facing * (40 + Math.random() * 50), vy: 25 + Math.random() * 35,
          life: 0.25, maxLife: 0.25, size: 4, color: 'rgba(226, 232, 240, 0.55)', isDust: true
        });
      }

      if (f.state === 'idle' || f.state === 'block') {
        if (f.control === 'dummy' || f.state === 'block') f.vx *= Math.pow(0.005, dt);
      } else if (f.state === 'hitstun' || f.state === 'stun' || f.state === 'guardBreak') {
        f.vx *= Math.pow(0.04, dt);
      }

      const hw = this.arena ? this.arena.def.halfWidth - 24 : 710;
      f.x = Math.max(-hw, Math.min(hw, f.x));

      f.onGround = false;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
        f.onGround = true;
        f.jumpsUsed = 0;
      } else if (f.vy <= 0 && f.dropThroughTimer <= 0 && this.arena) {
        for (const p of this.arena.platforms) {
          const halfW = p.width * 0.5 + 12;
          if (Math.abs(f.x - p.x) <= halfW && prevY >= p.topY - 12 && f.y <= p.topY) {
            f.y = p.topY;
            f.vy = 0;
            f.onGround = true;
            f.jumpsUsed = 0;
            break;
          }
        }
      }
    }

    processHumanControl(f, playerKey, dt) {
      const canAct = !['hitstun', 'stun', 'guardBreak', 'awakenPose', 'dash'].includes(f.state);
      const canMove = canAct && f.state !== 'attack' && f.state !== 'block' && !f.skyDiveState;

      const moveLeft = playerKey === 'p1'
        ? (this.keys.KeyA || (this.matchType !== 'local1v1' && this.keys.ArrowLeft))
        : this.keys.ArrowLeft;
      const moveRight = playerKey === 'p1'
        ? (this.keys.KeyD || (this.matchType !== 'local1v1' && this.keys.ArrowRight))
        : this.keys.ArrowRight;
      const holdBlock = playerKey === 'p1' ? this.keys.KeyF : this.keys.KeyL;

      if (this.tutorial && playerKey === 'p1' && (moveLeft || moveRight)) {
        this.advanceTutorialStep('move');
      }

      // Energy Guard (F Hold) — Strict 2.0s Max + 3.0s Cooldown on Release/Timeout!
      if (holdBlock && canAct && f.state !== 'attack' && f.blockCooldown <= 0) {
        f.state = 'block';
        f.vx *= 0.7;
        f.blockTimeLeft = Math.max(0, f.blockTimeLeft - dt);
        if (f.blockTimeLeft <= 0) {
          f.state = 'idle';
          f.blockCooldown = 3.0;
          f.blockTimeLeft = 2.0;
          this.emitPopup(f.x, f.y + 100, 'SHIELD COOLDOWN (3s)', '#fbbf24', false, 'blocked');
        }
      } else if (f.state === 'block') {
        f.state = 'idle';
        f.blockCooldown = 3.0;
        f.blockTimeLeft = 2.0;
      }

      const speed = 340 * f.def.speedMult * (f.speedMultOverride || 1.0) * (f.awakened ? 1.25 : 1.0) * (f.speedBoostTimer > 0 ? 1.55 : 1.0);
      if (canMove) {
        let dir = 0;
        if (moveLeft) dir -= 1;
        if (moveRight) dir += 1;
        f.vx = dir * speed;
        if (dir !== 0) f.facing = dir;
      }

      const queue = playerKey === 'p1' ? this.p1ActionQueue : this.p2ActionQueue;
      while (queue.length > 0) {
        const act = queue.shift();
        if (!canAct && act !== 'jump') continue;

        if (act === 'jump') this.performJump(f);
        else if (act === 'drop') { if (f.y > 5) f.dropThroughTimer = 0.25; }
        else if (act === 'dash' && f.state !== 'dash') this.performDash(f);
        else if (act === 'm1' && f.state !== 'attack' && f.state !== 'block') this.performM1(f);
        else if (act === 'awaken') this.performAwakening(f);
        else if (act.startsWith('skill')) {
          this.performSkill(f, parseInt(act.replace('skill', ''), 10) - 1);
        }
      }
    }

    processAIControl(f, dt) {
      if (['hitstun', 'stun', 'guardBreak', 'awakenPose', 'dash', 'attack'].includes(f.state) || f.skyDiveState) return;
      if (f.blindedByEclipse) {
        f.vx = Math.sin(this.time * 6 + f.index) * 140;
        return;
      }

      const target = this.getNearestEnemy(f);
      if (!target) { f.vx = 0; return; }

      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const dist = Math.abs(dx);
      f.facing = dx >= 0 ? 1 : -1;

      const diff = this.aiDifficulty;
      const speedMult = diff === 'noob' ? 0.52 : (diff === 'medium' ? 0.85 : 1.08);
      const thinkCadence = diff === 'noob' ? 0.65 : (diff === 'medium' ? 0.30 : 0.14);

      f.aiThinkTimer -= dt;
      if (f.aiThinkTimer > 0) {
        if (f.aiIntent === 'approach' && dist > 80) f.vx = f.facing * 310 * speedMult;
        else f.vx = 0;
        return;
      }
      f.aiThinkTimer = thinkCadence * (0.8 + Math.random() * 0.4);

      if (f.state === 'block') {
        f.state = 'idle';
        f.blockCooldown = 3.0;
        f.blockTimeLeft = 2.0;
      }
      const blockChance = diff === 'noob' ? 0.04 : (diff === 'medium' ? 0.25 : 0.56);
      if (target.state === 'attack' && dist < 140 && f.blockCooldown <= 0 && Math.random() < blockChance) {
        f.state = 'block';
        f.stateTimer = 0.65;
        return;
      }

      if (!f.awakened && f.awakeningCharge >= 100 && (diff !== 'noob' || Math.random() < 0.45)) {
        this.performAwakening(f);
        return;
      }

      if (dy > 75 && f.jumpsUsed < 2 && Math.random() < (diff === 'noob' ? 0.3 : 0.75)) {
        this.performJump(f);
      }

      if (target.hp <= DF.CONSTANTS.FINISHER_HP_THRESHOLD && diff !== 'noob') {
        const readySkill = [0, 1, 2, 3].find(i => f.cooldowns[i] <= 0);
        if (readySkill !== undefined && dist < 350) {
          this.performSkill(f, readySkill);
          return;
        }
      }

      if (dist > 250) {
        f.aiIntent = 'approach';
        const dashChance = diff === 'noob' ? 0.05 : (diff === 'medium' ? 0.25 : 0.45);
        if (Math.random() < dashChance) this.performDash(f);
        else if (diff !== 'noob' && Math.random() < 0.28) this.performSkill(f, Math.floor(Math.random() * 4));
      } else if (dist > 95) {
        f.aiIntent = 'approach';
        const skillChance = diff === 'noob' ? 0.14 : (diff === 'medium' ? 0.36 : 0.55);
        if (Math.random() < skillChance) {
          const ready = [0, 1, 2, 3].filter(i => f.cooldowns[i] <= 0);
          if (ready.length) this.performSkill(f, ready[Math.floor(Math.random() * ready.length)]);
        }
      } else {
        f.aiIntent = 'hold';
        const m1Chance = diff === 'noob' ? 0.38 : (diff === 'medium' ? 0.65 : 0.85);
        if (Math.random() < m1Chance) this.performM1(f);
        else if (diff !== 'noob' && Math.random() < 0.3) {
          const ready = [0, 1, 2, 3].filter(i => f.cooldowns[i] <= 0);
          if (ready.length) this.performSkill(f, ready[Math.floor(Math.random() * ready.length)]);
        }
      }
    }

    // =========================================================
    // MOVEMENT, FLASH DASH, 4-HIT M1, AWAKENING & SKILLS
    // =========================================================
    performJump(f) {
      if (f.jumpsUsed >= 2) return;
      const isDouble = f.jumpsUsed === 1;
      f.jumpsUsed++;
      f.onGround = false;
      f.vy = isDouble ? 715 : 680;
      this.sound.playJump(isDouble);

      if (isDouble) {
        f.flipTimer = 0.38;
        this.spawnShockRing(f.x, f.y + 18, '#ffffff', 52);
        if (f.control === 'p1') this.advanceTutorialStep('doubleJump');
      } else {
        this.spawnShockRing(f.x, f.y + 4, '#94a3b8', 32);
      }
    }

    performDash(f) {
      f.state = 'dash';
      f.stateTimer = 0.20;
      f.invulnTimer = 0.18;
      f.vx = f.facing * (f.awakened ? 960 : 820);
      f.vy = Math.max(0, f.vy);
      this.sound.playDash();

      // Leave 3 fading afterimage silhouettes!
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          if (this.mode === 'match') {
            this.afterimages.push({
              snapshot: { ...f, cosmetics: f.cosmetics },
              life: 0.28,
              maxLife: 0.28
            });
          }
        }, i * 45);
      }

      if (f.control === 'p1') this.advanceTutorialStep('dash');
    }

    performM1(f) {
      f.m1Step = (f.m1Step % 4) + 1;
      f.m1ResetTimer = 1.15;
      f.state = 'attack';
      f.attackDuration = f.m1Step === 4 ? 0.30 : 0.19;
      f.stateTimer = f.attackDuration;
      f.attackAnim = 'm1_' + f.m1Step;
      f.vx = f.facing * (f.m1Step === 4 ? 220 : 130);

      const isHeavy = f.m1Step === 4;
      this.sound.playWhoosh(isHeavy);
      this.spawnSmearArc(
        f.x + f.facing * 42,
        f.y + (f.m1Step === 3 ? 64 : 58),
        f.facing,
        isHeavy ? f.def.auraColor : '#ffffff',
        f.m1Step === 3 ? 1.35 : 0.95
      );

      if (f.control === 'p1' && f.m1Step === 4) {
        this.advanceTutorialStep('m1');
      }

      // 3x Power during Awakening!
      const dmg = DF.CONSTANTS.M1_DAMAGE * (f.awakened ? 3 : 1);
      const reach = isHeavy ? 115 : 102;
      this.checkMeleeHit(f, reach, dmg, isHeavy ? 460 : 150, isHeavy ? 0.5 : 0.3, false, null, isHeavy);
    }

    performAwakening(f) {
      if (f.awakened || f.awakeningCharge < 100) return;
      f.awakened = true;
      f.awakeningTimer = f.def.awakeningDuration;
      f.state = 'awakenPose';
      f.stateTimer = 0.65;
      f.invulnTimer = 0.8;
      f.vx = 0;
      f.cooldowns = [0, 0, 0, 0];

      this.sound.playAwaken();
      this.shakeTrauma = 0.8;
      this.triggerImpactFrame(f.x, f.y + 60);
      this.spawnShockRing(f.x, f.y + 20, f.def.auraColor, 150);
      this.emitPopup(f.x, f.y + 115, f.def.awakeningName + ' (3X POWER)!', f.def.auraColor, true);

      if (f.control === 'p1') this.advanceTutorialStep('awaken');
    }

    performSkill(f, slotIdx) {
      if (slotIdx < 0 || slotIdx > 3) return;
      if (f.cooldowns[slotIdx] > 0) return;

      const list = f.awakened ? f.def.awakenedSkills : f.def.skills;
      const skill = list[slotIdx];
      if (!skill) return;

      f.cooldowns[slotIdx] = skill.cd;
      f.state = 'attack';
      f.attackDuration = 0.36;
      f.stateTimer = 0.36;
      f.attackAnim = 'skill';

      if (f.control === 'p1') this.advanceTutorialStep('skill');
      this.emitPopup(f.x, f.y + 102, skill.name.toUpperCase(), skill.color, false);

      const target = this.getNearestEnemy(f);

      switch (skill.type) {
        case 'ambushBehind':
          if (target && Math.hypot(target.x - f.x, target.y - f.y) <= skill.range) {
            this.sound.playDash();
            this.afterimages.push({ snapshot: { ...f }, life: 0.3, maxLife: 0.3 });
            const hw = this.arena ? this.arena.def.halfWidth - 24 : 710;
            f.x = Math.max(-hw, Math.min(hw, target.x - target.facing * 56));
            f.y = target.y;
            f.vy = 0;
            f.facing = target.x >= f.x ? 1 : -1;
            if (skill.conjureScythe) f.scytheTimer = 0.55;
            this.spawnSmearArc(target.x, target.y + 54, f.facing, skill.color, 1.45);
            this.applyHit(f, target, skill.dmg, skill.knockback, skill.hitstun, true, skill, true, true);
          } else {
            this.sound.playWhoosh(false);
            f.vx = f.facing * 540;
            f.cooldowns[slotIdx] = skill.cd * 0.4;
            this.emitPopup(f.x, f.y + 100, 'OUT OF RANGE', '#94a3b8', false);
          }
          break;

        case 'chainScythe':
          this.sound.playSlash();
          this.chains.push({ x: f.x, y: f.y + 52, facing: f.facing, len: skill.range, life: 0.32, maxLife: 0.32, color: skill.color });
          {
            let grabbed = null;
            for (const e of this.fighters) {
              if (e.team !== f.team && e.hp > 0 && e.state !== 'ko') {
                const dx = (e.x - f.x) * f.facing;
                if (dx >= -20 && dx <= skill.range && Math.abs(e.y - f.y) <= 110) {
                  grabbed = e;
                  break;
                }
              }
            }
            if (grabbed) {
              const hw = this.arena ? this.arena.def.halfWidth - 24 : 710;
              grabbed.x = Math.max(-hw, Math.min(hw, f.x + f.facing * 64));
              grabbed.y = f.y;
              grabbed.vx = 0;
              grabbed.state = 'stun';
              grabbed.stateTimer = 0.35;
              f.scytheTimer = 0.65;
              setTimeout(() => {
                if (this.mode !== 'match' || f.hp <= 0 || this.finisherState) return;
                this.sound.playSlash();
                this.spawnSmearArc(grabbed.x, grabbed.y + 54, f.facing, '#ffffff', 1.85);
                this.applyHit(f, grabbed, skill.dmg, skill.knockback, skill.hitstun, true, skill, true);
              }, 185);
            }
          }
          break;

        case 'skyDive':
          this.sound.playJump(true);
          {
            const hw = this.arena ? this.arena.def.halfWidth - 24 : 710;
            const lockedX = target ? target.x : Math.max(-hw, Math.min(hw, f.x + f.facing * 240));
            this.dangerZones.push({ x: lockedX, y: target ? target.y : 0, life: 0.48, maxLife: 0.48 });
            f.skyDiveState = { lockedX, startY: f.y, elapsed: 0, hangTime: 0.34, slammed: false, skill };
          }
          break;

        case 'godsBarrage':
          this.sound.playWhoosh(true);
          f.vx = f.facing * 280;
          for (let h = 0; h < 5; h++) {
            setTimeout(() => {
              if (this.mode !== 'match' || f.hp <= 0 || this.finisherState) return;
              f.attackAnim = h === 4 ? 'm1_4' : ('m1_' + ((h % 3) + 1));
              f.state = 'attack';
              f.stateTimer = 0.16;
              this.afterimages.push({ snapshot: { ...f }, life: 0.25, maxLife: 0.25 });
              this.spawnSmearArc(f.x + f.facing * 48, f.y + 52 + (h % 2) * 14, f.facing, skill.color, h === 4 ? 1.8 : 1.15);
              this.checkMeleeHit(f, skill.range, Math.round(skill.dmg / 5), h === 4 ? skill.knockback : 50, skill.hitstun, true, skill, h === 4);
            }, h * 75);
          }
          break;

        case 'totalEclipse':
          this.sound.playAwaken();
          this.triggerImpactFrame(f.x, f.y + 55);
          f.speedBoostTimer = skill.domainDuration || 5.0;
          f.scytheTimer = skill.domainDuration || 5.0;
          this.eclipseAura = {
            owner: f,
            radius: skill.range,
            timeLeft: skill.domainDuration || 5.0,
            slashTick: 0.24,
            skill
          };
          this.spawnShockRing(f.x, f.y + 20, '#ffffff', 180);
          break;

        case 'dashSlash':
          this.sound.playSlash();
          f.vx = f.facing * 900;
          f.invulnTimer = 0.25;
          for (let i = 0; i < 3; i++) {
            this.afterimages.push({ snapshot: { ...f, x: f.x - f.facing * i * 32 }, life: 0.28, maxLife: 0.28 });
          }
          this.spawnSmearArc(f.x + f.facing * 60, f.y + 56, f.facing, skill.color, 1.5);
          setTimeout(() => {
            if (this.mode === 'match' && !this.finisherState) {
              this.checkMeleeHit(f, skill.range, skill.dmg, skill.knockback, skill.hitstun, true, skill, true);
            }
          }, 90);
          break;

        case 'projectile':
          this.sound.playSlash();
          this.projectiles.push({
            owner: f, skill, x: f.x + f.facing * 44, y: f.y + 54,
            vx: f.facing * 780, life: 0.9, color: skill.color
          });
          break;

        case 'skyBolt':
          this.sound.playLightning();
          {
            const sx = target && Math.abs(target.x - f.x) <= skill.range ? target.x : f.x + f.facing * 200;
            this.beams.push({ x: sx, y: 0, w: 46, h: 480, vertical: true, color: skill.color, life: 0.35, maxLife: 0.35 });
            if (target && Math.abs(target.x - sx) < 92) {
              this.applyHit(f, target, skill.dmg, skill.knockback, skill.hitstun, true, skill, true);
            }
          }
          break;

        case 'blackHole':
          this.sound.playAwaken();
          {
            const bx = f.x + f.facing * 180;
            const by = f.y + 60;
            this.spawnShockRing(bx, by, skill.color, 120);
            for (const e of this.fighters) {
              if (e.team !== f.team && e.hp > 0 && Math.abs(e.x - bx) <= skill.range) {
                e.x += (bx - e.x) * 0.68;
                e.y += (by - 50 - e.y) * 0.5;
                this.applyHit(f, e, skill.dmg, 80, skill.hitstun, true, skill, true);
              }
            }
          }
          break;

        case 'groundSlam':
          this.sound.playHit(true, 'barehanded');
          this.shakeTrauma = 0.6;
          if (this.arena) this.arena.addCrater(f.x);
          this.spawnShockRing(f.x, f.y + 8, skill.color, 130);
          this.checkMeleeHit(f, skill.range, skill.dmg, skill.knockback, skill.hitstun, true, skill, true);
          break;

        case 'beam':
          this.sound.playLightning();
          this.beams.push({ x: f.x + f.facing * (skill.range * 0.5), y: f.y + 56, w: skill.range, h: 36, vertical: false, color: skill.color, life: 0.35, maxLife: 0.35 });
          for (const e of this.fighters) {
            if (e.team !== f.team && e.hp > 0) {
              const dx = (e.x - f.x) * f.facing;
              if (dx > -20 && dx <= skill.range && Math.abs(e.y - f.y) < 95) {
                this.applyHit(f, e, skill.dmg, skill.knockback, skill.hitstun, true, skill, true);
              }
            }
          }
          break;
      }
    }

    // =========================================================
    // MELEE HIT CHECK, GUARD, SPLATTER, B&W IMPACT & 10% FINISHER
    // =========================================================
    checkMeleeHit(attacker, range, dmg, knockback, hitstun, isSkill, skillObj, heavy = false, snare = false) {
      // Check destructible props in arena (library lanterns, crates, kiosks)
      if (this.arena && this.arena.props) {
        for (const pr of this.arena.props) {
          if (!pr.broken && Math.abs(pr.x - (attacker.x + attacker.facing * (range * 0.5))) <= range * 0.72) {
            pr.hp -= dmg;
            this.spawnHitSplatter(pr.x, 36, attacker.facing, '#d97706', 6, false);
            if (pr.hp <= 0) {
              pr.broken = true;
              this.spawnShockRing(pr.x, 36, '#fbbf24', 70);
              this.spawnHitSplatter(pr.x, 42, attacker.facing, '#92400e', 16, true);
              this.sound.playGuardBreak();
            }
          }
        }
      }

      for (const target of this.fighters) {
        if (target.team === attacker.team || target.hp <= 0 || target.state === 'ko') continue;
        const dx = (target.x - attacker.x) * attacker.facing;
        const dy = Math.abs(target.y - attacker.y);
        if (dx >= -36 && dx <= range && dy <= 105) {
          this.applyHit(attacker, target, dmg, knockback, hitstun, isSkill, skillObj, heavy, snare);
        }
      }
    }

    applyHit(attacker, target, dmg, knockback, hitstun, isSkill, skillObj, heavy = false, snare = false) {
      if (target.invulnTimer > 0 || target.state === 'ko' || this.finisherState) return;

      // 10% HP FINISHER CUTSCENE (<= 20 HP out of 200) — SKILL HITS ONLY!
      if (isSkill && skillObj && target.hp <= DF.CONSTANTS.FINISHER_HP_THRESHOLD) {
        this.triggerFinisherCutscene(attacker, target, skillObj);
        return;
      }

      // Energy Guard Check (F Hold)
      if (target.state === 'block') {
        if (!isSkill) {
          target.guardHp = Math.max(0, target.guardHp - 12);
          this.sound.playBlock();
          this.spawnShockRing(target.x + target.facing * 20, target.y + 56, '#38bdf8', 42);
          this.emitPopup(target.x, target.y + 92, 'BLOCKED', '#67e8f9', false, 'blocked');
          if (target.control === 'p1') this.advanceTutorialStep('block');
          if (target.guardHp <= 0) this.triggerGuardBreak(target);
          return;
        } else {
          const reduced = Math.max(1, Math.round(dmg * 0.25));
          target.guardHp = Math.max(0, target.guardHp - 35);
          target.hp = Math.max(0, target.hp - reduced);
          this.sound.playBlock();
          this.emitPopup(target.x, target.y + 92, `-${reduced} (GUARD)`, '#67e8f9', false, 'blocked');
          if (target.guardHp <= 0) this.triggerGuardBreak(target);
          return;
        }
      }

      target.hp = Math.max(0, target.hp - dmg);
      target.state = snare ? 'stun' : 'hitstun';
      target.stateTimer = hitstun;
      target.vx = attacker.facing * knockback;
      if (heavy) target.vy = 220;

      if (!attacker.awakened) attacker.awakeningCharge = Math.min(100, attacker.awakeningCharge + (isSkill ? 14 : 7));
      if (!target.awakened) target.awakeningCharge = Math.min(100, target.awakeningCharge + 8);

      attacker.comboCount++;
      attacker.comboDecay = 2.2;
      if (attacker.control === 'p1') {
        this.matchStats.dmgDealt += dmg;
        this.matchStats.maxCombo = Math.max(this.matchStats.maxCombo, attacker.comboCount);
      }

      if (heavy) {
        this.hitStopTimer = 0.068;
        this.shakeTrauma = Math.min(1.0, this.shakeTrauma + 0.45);
        this.triggerImpactFrame(target.x, target.y + 56);
      }

      const weaponStyle = (attacker.scytheTimer > 0 || (attacker.def.id === 'dark_ghost' && attacker.awakened))
        ? 'scythe' : attacker.def.weapon;
      this.sound.playHit(heavy, weaponStyle);
      this.spawnShockRing(target.x, target.y + 56, isSkill && skillObj ? skillObj.color : '#ffffff', heavy ? 72 : 42);
      this.spawnHitSplatter(target.x, target.y + 56, attacker.facing, isSkill && skillObj ? skillObj.color : '#ff1e42', heavy ? 16 : 9, heavy);
      this.emitPopup(target.x, target.y + 92, `-${dmg}`, heavy ? '#ffde59' : '#ffffff', heavy);

      if (target.hp <= 0) {
        target.state = 'ko';
        this.spawnShockRing(target.x, target.y + 45, '#ff2a54', 110);
      }
    }

    triggerGuardBreak(target) {
      target.state = 'guardBreak';
      target.stateTimer = 1.6;
      target.blockCooldown = 3.0;
      target.blockTimeLeft = 2.0;
      target.guardHp = 100;
      this.sound.playGuardBreak();
      this.shakeTrauma = 0.55;
      this.triggerImpactFrame(target.x, target.y + 56);
      this.spawnShockRing(target.x, target.y + 56, '#ff2a54', 85);
      this.emitPopup(target.x, target.y + 106, 'GUARD BREAK!', '#ff3b5c', true, 'guard-break');
    }

    triggerImpactFrame(wx, wy) {
      this.impactFrames = 2; // Crisp 2-frame B&W manga flash!
      this.impactOrigin = { x: wx, y: wy };
    }

    // =========================================================
    // 10% HP FINISHER CUTSCENE
    // =========================================================
    triggerFinisherCutscene(attacker, victim, skillObj) {
      this.finisherState = { attacker, victim, skill: skillObj, elapsed: 0, duration: 2.5, finished: false };
      victim.state = 'finisherVictim';
      victim.vx = 0; victim.vy = 0;
      attacker.vx = 0; attacker.vy = 0;
      attacker.invulnTimer = 3.0;
      if (attacker.def.id === 'dark_ghost') attacker.scytheTimer = 2.5;
      this.timeScale = 0.25;
      this.shakeTrauma = 0.9;
      this.triggerImpactFrame(victim.x, victim.y + 56);
      this.matchStats.finisherUsed = skillObj.finisherName;
      this.sound.playFinisher();

      const hw = this.arena ? this.arena.def.halfWidth - 24 : 710;
      attacker.x = Math.max(-hw, Math.min(hw, victim.x - victim.facing * 88));
      attacker.y = victim.y;
      attacker.facing = victim.x >= attacker.x ? 1 : -1;

      if (this.callbacks.onFinisherStart) this.callbacks.onFinisherStart(attacker, victim, skillObj);
      if (attacker.control === 'p1') this.advanceTutorialStep('finisher');
    }

    updateFinisherCutscene(rawDt) {
      const fs = this.finisherState;
      fs.elapsed += rawDt;

      if (fs.elapsed > 0.48 && !fs.midBurst) {
        fs.midBurst = true;
        this.triggerImpactFrame(fs.victim.x, fs.victim.y + 58);
        this.spawnSmearArc(fs.victim.x, fs.victim.y + 56, fs.attacker.facing, fs.skill.color, 2.8);
        this.spawnHitSplatter(fs.victim.x, fs.victim.y + 56, fs.attacker.facing, fs.skill.color, 26, true);
        this.spawnShockRing(fs.victim.x, fs.victim.y + 56, fs.skill.color, 180);
        this.shakeTrauma = 1.0;
      }

      if (fs.elapsed >= fs.duration && !fs.finished) {
        fs.finished = true;
        this.timeScale = 1.0;
        if (this.matchType === 'tutorial') {
          fs.victim.hp = 200;
          fs.victim.state = 'idle';
        } else {
          fs.victim.hp = 0;
          fs.victim.state = 'ko';
          this.matchStats.dmgDealt += 20;
        }
        this.finisherState = null;
        if (this.callbacks.onFinisherEnd) this.callbacks.onFinisherEnd();
      }
    }

    // =========================================================
    // 2D VFX & PROJECTILES
    // =========================================================
    spawnSmearArc(x, y, facing, color, scale = 1.0) {
      this.smearArcs.push({
        x, y, facing, color, scale,
        rot: (Math.random() - 0.5) * 0.7,
        life: 0.16, maxLife: 0.16
      });
    }

    spawnShockRing(x, y, color, maxRadius = 60) {
      this.shockRings.push({ x, y, color, maxRadius, life: 0.26, maxLife: 0.26 });
    }

    spawnHitSplatter(x, y, dir, color, count = 10, heavy = false) {
      for (let i = 0; i < count; i++) {
        const isBlood = i < Math.ceil(count * 0.72);
        this.particles.push({
          x, y,
          vx: dir * (160 + Math.random() * (heavy ? 360 : 220)) + (Math.random() - 0.5) * 140,
          vy: (Math.random() * 260 + (heavy ? 110 : 40)),
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          size: isBlood ? (3 + Math.random() * 3.5) : 4,
          color: isBlood ? (i % 2 === 0 ? '#dc2626' : '#991b1b') : color,
          isDust: false
        });
      }
      // Sharp white slash spark lines
      const lines = heavy ? 3 : 2;
      for (let l = 0; l < lines; l++) {
        this.beams.push({
          x: x + dir * 8, y, w: heavy ? 86 : 52, h: 3.5,
          angle: (Math.random() - 0.5) * 2.2,
          color: '#ffffff', life: 0.12, maxLife: 0.12
        });
      }
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        let hit = false;
        for (const t of this.fighters) {
          if (t.team !== p.owner.team && t.hp > 0 && Math.abs(t.x - p.x) < 42 && Math.abs((t.y + 48) - p.y) < 58) {
            this.applyHit(p.owner, t, p.skill.dmg, p.skill.knockback, p.skill.hitstun, true, p.skill, true);
            hit = true;
            break;
          }
        }
        if (hit || p.life <= 0) this.projectiles.splice(i, 1);
      }
    }

    updateVFX(dt) {
      for (let i = this.smearArcs.length - 1; i >= 0; i--) {
        if ((this.smearArcs[i].life -= dt) <= 0) this.smearArcs.splice(i, 1);
      }
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        if ((this.afterimages[i].life -= dt) <= 0) this.afterimages.splice(i, 1);
      }
      for (let i = this.shockRings.length - 1; i >= 0; i--) {
        if ((this.shockRings[i].life -= dt) <= 0) this.shockRings.splice(i, 1);
      }
      for (let i = this.chains.length - 1; i >= 0; i--) {
        if ((this.chains[i].life -= dt) <= 0) this.chains.splice(i, 1);
      }
      for (let i = this.dangerZones.length - 1; i >= 0; i--) {
        if ((this.dangerZones[i].life -= dt) <= 0) this.dangerZones.splice(i, 1);
      }
      for (let i = this.beams.length - 1; i >= 0; i--) {
        if ((this.beams[i].life -= dt) <= 0) this.beams.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (!pt.isDust) pt.vy -= 920 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
    }

    // =========================================================
    // 2D CAMERA & CANVAS RENDERING
    // =========================================================
    updateCamera(rawDt) {
      let tx = 0, ty = 85, tz = 1.0;

      if (this.finisherState) {
        tx = (this.finisherState.attacker.x + this.finisherState.victim.x) * 0.5;
        ty = this.finisherState.victim.y + 65;
        tz = 1.75;
      } else if (this.fighters.length > 0) {
        const alive = this.fighters.filter(f => f.hp > 0);
        const list = alive.length ? alive : this.fighters;
        let minX = 9999, maxX = -9999, minY = 9999, maxY = -9999;
        list.forEach(f => {
          minX = Math.min(minX, f.x); maxX = Math.max(maxX, f.x);
          minY = Math.min(minY, f.y); maxY = Math.max(maxY, f.y);
        });
        tx = (minX + maxX) * 0.5;
        ty = Math.max(70, (minY + maxY) * 0.5 + 65);
        const span = Math.max(380, (maxX - minX) + 260);
        tz = Math.max(0.75, Math.min(1.25, (window.innerWidth * 0.85) / span));
      }

      const k = 1 - Math.pow(0.002, rawDt);
      this.cam.x += (tx - this.cam.x) * k;
      this.cam.y += (ty - this.cam.y) * k;
      this.cam.zoom += (tz - this.cam.zoom) * k;

      if (this.shakeTrauma > 0) {
        this.shakeTrauma = Math.max(0, this.shakeTrauma - rawDt * 2.5);
      }
    }

    getScreenTransforms(w, h) {
      const mag = this.shakeTrauma * this.shakeTrauma * 22;
      const sx = (Math.random() - 0.5) * mag;
      const sy = (Math.random() - 0.5) * mag;
      const scale = this.cam.zoom;
      const groundScreenY = h * 0.78 + this.cam.y * scale * 0.45 + sy;
      const toScreenX = (wx) => w * 0.5 + (wx - this.cam.x) * scale + sx;
      const toScreenY = (wy) => groundScreenY - wy * scale;
      return { scale, groundScreenY, toScreenX, toScreenY };
    }

    renderLobby() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const vw = w / this.dpr;
      const vh = h / this.dpr;

      // Sleek Dark Lobby Backdrop
      const bg = ctx.createRadialGradient(vw * 0.5, vh * 0.52, 20, vw * 0.5, vh * 0.52, vw * 0.65);
      bg.addColorStop(0, '#171f36');
      bg.addColorStop(0.55, '#0b0e18');
      bg.addColorStop(1, '#05060b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, vw, vh);

      // Glowing Pedestal Disc
      const pedX = vw * 0.5;
      const pedY = vh * 0.72;
      const auraCol = this.lobbyPreview.def.auraColor;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(pedX, pedY, 125, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = auraCol;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(pedX, pedY, 125, 22, 0, 0, Math.PI * 2); ctx.stroke();

      // Render Live 2D Animated Stickman Wearing Equipped Cosmetics
      const scale = 2.1;
      const toSX = (wx) => pedX + wx * scale;
      const toSY = (wy) => pedY - 6 - wy * scale;
      drawStickman(ctx, this.lobbyPreview, toSX, toSY, scale, this.time, { bwImpact: false });

      ctx.restore();
    }

    renderMatch(bwImpact) {
      const ctx = this.ctx;
      const vw = this.canvas.width / this.dpr;
      const vh = this.canvas.height / this.dpr;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      const { scale, groundScreenY, toScreenX, toScreenY } = this.getScreenTransforms(vw, vh);

      // Arena Parallax & Combat Plane
      if (this.arena) {
        this.arena.drawBackground(ctx, vw, vh, this.cam.x, this.cam.y, groundScreenY, this.time, bwImpact);
        this.arena.drawArenaPlane(ctx, vw, vh, toScreenX, toScreenY, bwImpact);
      }

      // Black-and-White Manga Radial Speed Lines during Impact Frames!
      if (bwImpact) {
        const ix = toScreenX(this.impactOrigin.x);
        const iy = toScreenY(this.impactOrigin.y);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 36; i++) {
          const ang = (i / 36) * Math.PI * 2 + this.time;
          ctx.beginPath();
          ctx.moveTo(ix + Math.cos(ang) * 45, iy + Math.sin(ang) * 45);
          ctx.lineTo(ix + Math.cos(ang) * 1400, iy + Math.sin(ang) * 1400);
          ctx.stroke();
        }
      }

      // Total Eclipse Domain Dome (Pitch-black aura sphere around Dark Ghost)
      if (this.eclipseAura && !bwImpact) {
        const ox = toScreenX(this.eclipseAura.owner.x);
        const oy = toScreenY(this.eclipseAura.owner.y + 45);
        const r = this.eclipseAura.radius * scale;
        const grad = ctx.createRadialGradient(ox, oy, r * 0.15, ox, oy, r);
        grad.addColorStop(0, 'rgba(3, 3, 8, 0.85)');
        grad.addColorStop(0.85, 'rgba(5, 5, 12, 0.72)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Sky Dive Ground Danger Zones
      for (const dz of this.dangerZones) {
        const alpha = dz.life / dz.maxLife;
        const dx = toScreenX(dz.x);
        const dy = toScreenY(dz.y);
        ctx.strokeStyle = `rgba(255, 42, 84, ${alpha})`;
        ctx.fillStyle = `rgba(255, 42, 84, ${alpha * 0.25})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(dx, dy, 75 * scale, 16 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Fading Flash Dash Afterimages
      for (const ai of this.afterimages) {
        drawStickman(ctx, ai.snapshot, toScreenX, toScreenY, scale, this.time, {
          alpha: (ai.life / ai.maxLife) * 0.42,
          bwImpact
        });
      }

      // Fighters
      const p1 = this.fighters[0];
      const p1Blinded = !!(p1 && p1.blindedByEclipse);

      for (const f of this.fighters) {
        if (f.state === 'ko') continue;
        drawStickman(ctx, f, toScreenX, toScreenY, scale, this.time, { bwImpact });
      }

      // Shadow Chains
      for (const ch of this.chains) {
        const alpha = ch.life / ch.maxLife;
        const sx = toScreenX(ch.x);
        const sy = toScreenY(ch.y);
        const ex = toScreenX(ch.x + ch.facing * ch.len);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 7 * scale;
        ctx.setLineDash([14 * scale, 6 * scale]);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, sy); ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2 * scale;
        ctx.stroke();
        ctx.restore();
      }

      // Combat Gods Curved Anime Smear Arcs
      for (const sm of this.smearArcs) {
        const alpha = sm.life / sm.maxLife;
        const sx = toScreenX(sm.x);
        const sy = toScreenY(sm.y);
        const r = 46 * sm.scale * scale;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sm.rot * sm.facing);
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = bwImpact ? '#000000' : sm.color;
        ctx.beginPath();
        ctx.arc(0, 0, r, -0.95, 0.95, sm.facing < 0);
        ctx.arc(-10 * sm.facing * scale, 0, r * 0.72, 0.95, -0.95, sm.facing >= 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Projectiles & Beams
      for (const pr of this.projectiles) {
        const px = toScreenX(pr.x), py = toScreenY(pr.y);
        ctx.save();
        ctx.fillStyle = bwImpact ? '#000' : pr.color;
        ctx.shadowColor = pr.color; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(px, py, 14 * scale, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      for (const b of this.beams) {
        const alpha = b.life / b.maxLife;
        const bx = toScreenX(b.x), by = toScreenY(b.y);
        ctx.save();
        ctx.translate(bx, by);
        if (b.angle) ctx.rotate(b.angle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = bwImpact ? '#000' : b.color;
        if (b.vertical) {
          ctx.fillRect(-b.w * 0.5 * scale, -b.h * scale, b.w * scale, b.h * scale);
        } else {
          ctx.fillRect(-b.w * 0.5 * scale, -b.h * 0.5 * scale, b.w * scale, b.h * scale);
        }
        ctx.restore();
      }

      // Shockwave Rings & Hit Blood/Crimson Splatter Particles
      for (const sr of this.shockRings) {
        const p = 1 - sr.life / sr.maxLife;
        const sx = toScreenX(sr.x), sy = toScreenY(sr.y);
        ctx.strokeStyle = bwImpact ? '#000' : sr.color;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 4 * (1 - p) * scale;
        ctx.beginPath(); ctx.arc(sx, sy, (10 + p * sr.maxRadius) * scale, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      for (const pt of this.particles) {
        const sx = toScreenX(pt.x), sy = toScreenY(pt.y);
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = bwImpact ? '#000' : pt.color;
        ctx.beginPath(); ctx.arc(sx, sy, pt.size * scale, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // TOTAL ECLIPSE DOMAIN BLINDNESS (Pitch-black screen showing ONLY Dark Ghost's blazing white eyes & slashes!)
      if (p1Blinded && this.eclipseAura) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, vw, vh);
        // Render ONLY Dark Ghost's glowing white eyes & white slash arcs!
        drawStickman(ctx, this.eclipseAura.owner, toScreenX, toScreenY, scale, this.time, { eyesOnly: true });
        for (const sm of this.smearArcs) {
          const alpha = sm.life / sm.maxLife;
          const sx = toScreenX(sm.x), sy = toScreenY(sm.y);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 46 * sm.scale * scale, -0.95, 0.95, sm.facing < 0);
          ctx.arc(-10 * sm.facing * scale, 0, 34 * sm.scale * scale, 0.95, -0.95, sm.facing >= 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();
    }

    worldToScreen(wx, wy) {
      const vw = this.canvas.width / this.dpr;
      const vh = this.canvas.height / this.dpr;
      const { toScreenX, toScreenY } = this.getScreenTransforms(vw, vh);
      return { x: toScreenX(wx), y: toScreenY(wy) };
    }

    emitPopup(wx, wy, text, color, crit = false, extraClass = '') {
      if (this.callbacks.onPopup) {
        const pt = this.worldToScreen(wx, wy);
        this.callbacks.onPopup(pt.x, pt.y, text, color, crit, extraClass);
      }
    }

    getNearestEnemy(f) {
      let best = null;
      let bestDist = Infinity;
      for (const other of this.fighters) {
        if (other.team !== f.team && other.hp > 0 && other.state !== 'ko') {
          const d = Math.hypot(other.x - f.x, other.y - f.y);
          if (d < bestDist) { bestDist = d; best = other; }
        }
      }
      return best;
    }

    handleWaveCleared(dt) {
      if (this.waveDelayTimer <= 0) {
        this.waveDelayTimer = 1.4;
        const p1 = this.fighters[0];
        if (this.matchType === 'survival' && p1 && p1.hp > 0) {
          p1.hp = Math.min(p1.maxHp, p1.hp + 30);
          this.emitPopup(p1.x, p1.y + 115, `WAVE ${this.survivalWave} CLEARED! +30 HP`, '#34d399', true);
          this.sound.playVictory();
        }
        return;
      }
      this.waveDelayTimer -= dt;
      if (this.waveDelayTimer > 0) return;
      this.waveDelayTimer = 0;

      // Remove defeated enemies, keep Player 1
      this.fighters = this.fighters.filter(f => f.team === 0);

      let nextEnemies = [];
      if (this.matchType === 'survival') {
        this.survivalWave++;
        const waveData = DF.getSurvivalWaveEnemies(this.survivalWave);
        this.aiDifficulty = waveData.diff;
        nextEnemies = waveData.enemies;
        if (this.callbacks.onWaveStart) {
          this.callbacks.onWaveStart(this.survivalWave, waveData.isBoss);
        }
      } else if (this.waveQueue.length > 0) {
        nextEnemies = this.waveQueue.shift();
        if (this.callbacks.onWaveStart) {
          this.callbacks.onWaveStart(0, false, nextEnemies[0]?.name || 'NEXT WAVE');
        }
      }

      const spawnXs = [260, 440, -340];
      nextEnemies.forEach((en, idx) => {
        const def = DF.getFighterById(en.fighterId);
        const slot = {
          team: 1,
          fighterId: en.fighterId,
          name: en.name,
          hp: en.hp,
          scaleMult: en.scaleMult,
          speedMultOverride: en.speedMultOverride,
          initialAwakening: en.initialAwakening,
          permanentDarkAura: en.permanentDarkAura,
          cosmetics: en.cosmetics,
          control: 'ai'
        };
        this.fighters.push(this.createFighterEntity(def, slot, this.fighters.length, spawnXs[idx] || 300));
      });
    }

    finishMatchByTime() {
      if (this.timeLimitLoss) {
        this.endMatch(1, 'Time Limit Expired (45s)');
        return;
      }
      const hp0 = this.fighters.filter(f => f.team === 0).reduce((s, f) => s + f.hp, 0);
      const hp1 = this.fighters.filter(f => f.team === 1).reduce((s, f) => s + f.hp, 0);
      this.endMatch(hp0 >= hp1 ? 0 : 1, 'Time Limit Decision');
    }

    endMatch(winningTeam, reason) {
      if (this.matchEnded) return;
      this.matchEnded = true;
      this.sound.playVictory();
      if (this.callbacks.onMatchEnd) {
        this.callbacks.onMatchEnd(winningTeam, {
          ...this.matchStats,
          survivalWavesCleared: this.matchType === 'survival' ? Math.max(0, this.survivalWave - 1) : 0,
          reason: reason || (this.matchStats.finisherUsed ? `Executed with ${this.matchStats.finisherUsed}` : 'Knockout Victory')
        });
      }
    }

    exportLocalPlayerState() {
      const p1 = this.fighters[0];
      if (!p1) return null;
      return {
        x: p1.x, y: p1.y, vx: p1.vx, vy: p1.vy, facing: p1.facing,
        hp: p1.hp, guardHp: p1.guardHp, state: p1.state, awakened: p1.awakened,
        scytheTimer: p1.scytheTimer, attackAnim: p1.attackAnim, animProgress: p1.animProgress, flipAngle: p1.flipAngle
      };
    }

    applyRemoteState(f, st) {
      f.x += (st.x - f.x) * 0.45;
      f.y += (st.y - f.y) * 0.45;
      f.vx = st.vx; f.vy = st.vy; f.facing = st.facing;
      f.hp = st.hp; f.guardHp = st.guardHp; f.state = st.state;
      f.awakened = st.awakened; f.scytheTimer = st.scytheTimer || 0;
      f.attackAnim = st.attackAnim; f.animProgress = st.animProgress; f.flipAngle = st.flipAngle;
    }
  }

  global.DF = global.DF || {};
  global.DF.GameEngine2D = GameEngine2D;
})(window);
