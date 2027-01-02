    function drawTaperedCrescent(ctx, cx, cy, radius, startA, endA, maxThick) {
      const steps = 14;
      const outer = [];
      const inner = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = startA + (endA - startA) * t;
        const taper = Math.pow(Math.sin(t * Math.PI), 0.72);
        const rOut = radius + maxThick * 0.35 * taper;
        const rIn = Math.max(2, radius - maxThick * 0.85 * taper);
        outer.push([cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut]);
        inner.push([cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn]);
      }
      ctx.beginPath();
      ctx.moveTo(outer[0][0], outer[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(outer[i][0], outer[i][1]);
      for (let i = steps; i >= 0; i--) ctx.lineTo(inner[i][0], inner[i][1]);
      ctx.closePath();
      ctx.fill();
    }

    function renderBattleLoop() {
      const canvas = document.getElementById('battle-canvas');
      if (!canvas || currentTab !== 'battle') { animFrameId = null; return; }
      const ctx = canvas.getContext('2d');
      try {

      if (slashTrails.length > 14) slashTrails.splice(0, slashTrails.length - 14);
      if (slashScars.length > 12) slashScars.splice(0, slashScars.length - 12);
      if (beamEffects.length > 6) beamEffects.splice(0, beamEffects.length - 6);
      if (shockwaves.length > 12) shockwaves.splice(0, shockwaves.length - 12);
      if (impactFlares.length > 14) impactFlares.splice(0, impactFlares.length - 14);
      if (lightningBolts.length > 10) lightningBolts.splice(0, lightningBolts.length - 10);
      const screenFxOn = state.settings.screenEffectsEnabled !== false;
      const lowPower = !!state.settings.lowPowerBattle;
      if (!screenFxOn) { screenShake = 0; screenFlashes.length = 0; hitStopVisual = 0; }
      else if (screenFlashes.length > 3) screenFlashes.splice(0, screenFlashes.length - 3);
      if (projectiles.length > 22) projectiles.splice(0, projectiles.length - 22);
      if (lowPower) {
        if (afterimages.length > 3) afterimages.splice(0, afterimages.length - 3);
        particles.length = 0;
      } else {
        if (afterimages.length > 16) afterimages.splice(0, afterimages.length - 16);
        if (particles.length > 130) particles.splice(0, particles.length - 130);
      }
      if (floatTexts.length > 24) floatTexts.splice(0, floatTexts.length - 24);

      // Purely visual micro hit-stop damping for crisp impact punch
      const inHitStop = hitStopVisual > 0;
      if (hitStopVisual > 0) hitStopVisual--;
      const dtScale = inHitStop ? 0.35 : 1.0;

      const cw = Math.floor(canvas.clientWidth);
      const ch = Math.floor(canvas.clientHeight);
      if (cw > 0 && ch > 0) { _cachedBattleBox.w = cw; _cachedBattleBox.h = ch; _cachedBattleBox.el = canvas; }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cw > 0 && ch > 0 && (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr))) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      const w = cw || 440, h = ch || 230;
      const now = Date.now() / 1000;
      const inRush = !!window._bossRushActive;
      const inRift = !!window._abyssRiftActive;
      const boss = inRush || inRift || isBossWave();
      const rushTierObj = inRush && typeof getCurrentBossRushSpriteObj === 'function' ? getCurrentBossRushSpriteObj() : null;
      const nowMs = Date.now();
      const ocActive = nowMs < (state.game.activeSkills.overclock.activeUntil || 0);
      const hkActive = nowMs < (state.game.activeSkills.hacker.activeUntil || 0);
      const ovActive = nowMs < ((state.game.lifeBuffs && state.game.lifeBuffs.overloadUntil) || 0);
      const buffTheme = ovActive ? 'overload' : (hkActive ? 'hacker' : (ocActive ? 'overclock' : null));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.save();

      const floorY = Math.round(h * 0.78);

      // 1. High-Contrast Katana ZERO Atmospheric Sky (5 Distinct Zones + Dramatic Boss/Buff Shift)
      const ZONE_PALETTES = [
        { name: '雨夜貧民窟', top: '#030612', mid: '#09142B', bot: '#13274A', accent: '#22D3EE', sub: '#F43F5E', rgba: 'rgba(34,211,238,0.28)' },
        { name: '霓虹商業區', top: '#0E0418', mid: '#1E0934', bot: '#311152', accent: '#E879F9', sub: '#22D3EE', rgba: 'rgba(232,121,249,0.30)' },
        { name: '紫紅伺服器海', top: '#13030D', mid: '#26071D', bot: '#3B0E2D', accent: '#FB7185', sub: '#A855F7', rgba: 'rgba(251,113,133,0.28)' },
        { name: '軌道天梯', top: '#030B18', mid: '#091E36', bot: '#123659', accent: '#38BDF8', sub: '#818CF8', rgba: 'rgba(56,189,248,0.30)' },
        { name: '琥珀虛空核心', top: '#100902', mid: '#221506', bot: '#382209', accent: '#FBBF24', sub: '#F43F5E', rgba: 'rgba(251,191,36,0.28)' }
      ];
      const zoneIdx = Math.floor((Math.max(1, state.game.stage || 1) - 1) / 50) % ZONE_PALETTES.length;
      const zone = ZONE_PALETTES[zoneIdx];
      const accentMain = rushTierObj ? rushTierObj.color : (inRift ? '#D946EF' : (boss ? '#F43F5E' : (buffTheme === 'overload' ? '#FB7185' : (buffTheme === 'hacker' ? '#FBBF24' : (buffTheme === 'overclock' ? '#38BDF8' : zone.accent)))));
      const accentSub = inRift ? '#A855F7' : (boss ? '#FBBF24' : zone.sub);
      const accentRgba = rushTierObj ? rushTierObj.glow : (inRift ? 'rgba(217,70,239,0.42)' : (boss ? 'rgba(244,63,94,0.42)' : (buffTheme === 'overload' ? 'rgba(251,113,133,0.34)' : (buffTheme === 'hacker' ? 'rgba(251,191,36,0.32)' : (buffTheme === 'overclock' ? 'rgba(56,189,248,0.34)' : zone.rgba)))));

      const activeGuards = getTopActiveHeroes(4);
      const monster = rushTierObj
        ? Object.assign({}, BIG_BOSSES[(Math.max(1, rushTierObj.tier) - 1) % BIG_BOSSES.length], { accent: rushTierObj.color || '#22D3EE', glow: rushTierObj.glow })
        : getStageMonsterObj(state.game.stage, boss);

      // Try True 2.5D Three.js WebGL Layer (automatically falls back to 2D if offline or Low-Power mode)
      const wrapEl = document.getElementById('battle-canvas-wrap');
      const use3D = !lowPower && Battle3DEngine.renderFrame({
        wrap: wrapEl, overlayCanvas: canvas, w, h, now, boss, rushTierObj, zone, zoneIdx, accentMain, buffTheme, ocActive, monster, activeGuards, screenFxOn, inHitStop
      });
      if (!use3D) Battle3DEngine.hide();

      if (use3D) {
        ctx.clearRect(0, 0, w, h);
      }

      if (screenFxOn && screenShake > 0.2) {
        ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
        screenShake *= 0.80;
      }

      if (!use3D) {
      const bg = ctx.createLinearGradient(0, 0, 0, floorY);
      if (boss) {
        bg.addColorStop(0, '#120208');
        bg.addColorStop(0.52, '#290616');
        bg.addColorStop(1, '#480B24');
      } else if (buffTheme === 'overload') {
        bg.addColorStop(0, '#16030C');
        bg.addColorStop(0.55, '#2C0A1C');
        bg.addColorStop(1, '#45102C');
      } else if (buffTheme === 'hacker') {
        bg.addColorStop(0, '#120B02');
        bg.addColorStop(0.55, '#271A06');
        bg.addColorStop(1, '#3D290A');
      } else if (buffTheme === 'overclock') {
        bg.addColorStop(0, '#02101C');
        bg.addColorStop(0.55, '#07223B');
        bg.addColorStop(1, '#0F3659');
      } else {
        bg.addColorStop(0, zone.top);
        bg.addColorStop(0.58, zone.mid);
        bg.addColorStop(1, zone.bot);
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, floorY);

      // 1b. Synthwave / Katana ZERO Sliced Holographic Moon + Horizon Backlight (Pops dark silhouettes!)
      ctx.save();
      const moonX = w * 0.50, moonY = floorY * 0.36, moonR = Math.min(w, h) * 0.30;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.15, moonX, moonY, moonR * 2.1);
      moonGlow.addColorStop(0, accentRgba);
      moonGlow.addColorStop(0.48, boss ? 'rgba(244,63,94,0.18)' : 'rgba(99,102,241,0.12)');
      moonGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath(); ctx.arc(moonX, moonY, moonR * 2.1, 0, Math.PI * 2); ctx.fill();

      // Sliced luminous moon disc
      ctx.save();
      ctx.beginPath(); ctx.arc(moonX, moonY, moonR * 0.72, 0, Math.PI * 2); ctx.clip();
      const mDisc = ctx.createLinearGradient(0, moonY - moonR * 0.72, 0, moonY + moonR * 0.72);
      mDisc.addColorStop(0, accentMain + 'AA');
      mDisc.addColorStop(0.60, accentSub + '55');
      mDisc.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mDisc;
      ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
      // Retro-cyber horizontal slice gaps through lower moon
      ctx.fillStyle = boss ? '#1E040F' : zone.mid;
      for (let sl = 0; sl < 5; sl++) {
        const syLine = moonY + moonR * (0.04 + sl * 0.14);
        ctx.fillRect(moonX - moonR, syLine, moonR * 2, 1.5 + sl * 0.85);
      }
      ctx.restore();

      // Thin rotating outer orbital ring around moon
      ctx.strokeStyle = accentRgba;
      ctx.lineWidth = buffTheme ? 1.8 : 1.3;
      ctx.setLineDash([14, 8]);
      ctx.lineDashOffset = -now * 16;
      ctx.beginPath(); ctx.arc(moonX, moonY, moonR * 0.88, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 2. Multi-Layer Parallax Cyberpunk Skyline (Far Mega-Towers + Mid Neon City + Sky Traffic)
      const scrollMult = ocActive ? 2.4 : 1.0;

      // 2a. Far Mega-Tower Layer (Slow, misty silhouettes — leaves upper sky open for the sliced moon)
      if (!lowPower) {
        const farStep = 56;
        const farCount = Math.ceil(w / farStep) + 2;
        const farShift = (now * 5 * scrollMult) % farStep;
        ctx.fillStyle = boss ? '#140516' : '#070E20';
        for (let i = 0; i < farCount; i++) {
          const seed = (i * 53 + 17) % 100;
          const fw = 36 + (seed % 26);
          const fh = Math.round(floorY * (0.30 + (seed % 32) / 100));
          const fx = i * farStep - farShift - 20;
          const fy = floorY - fh;
          ctx.fillRect(fx, fy, fw, fh);
          if (seed % 3 === 0) {
            ctx.fillRect(fx + fw * 0.48, fy - 14, 1.5, 14);
            ctx.fillStyle = (Math.sin(now * 4 + i) > 0) ? accentMain : accentSub;
            ctx.fillRect(fx + fw * 0.48 - 1, fy - 15, 3, 2);
            ctx.fillStyle = boss ? '#140516' : '#070E20';
          }
        }
        // Distant flying cyber traffic streaks across skyline
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let t = 0; t < 4; t++) {
          const dirT = t % 2 === 0 ? 1 : -1;
          const ty = floorY * (0.24 + t * 0.14);
          const tx = dirT > 0 ? ((now * (42 + t * 14) + t * 130) % (w + 80)) - 40 : w - (((now * (36 + t * 12) + t * 110) % (w + 80)) - 40);
          ctx.strokeStyle = dirT > 0 ? accentMain : accentSub;
          ctx.globalAlpha = 0.32;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - dirT * 22, ty); ctx.stroke();
        }
        ctx.restore();
      }

      // 2b. Midground Detailed Cyberpunk Skyline + Lit Window Grids & Vertical Neon Signs
      const bldStep = 44;
      const bldCount = Math.ceil(w / bldStep) + 2;
      const bldShift = (now * 14 * scrollMult) % bldStep;
      const bldColors = boss ? ['#0C0412', '#13071E'] : ['#050914', '#091124'];
      const signStrips = [];
      for (let i = 0; i < bldCount; i++) {
        const seed = (i * 73 + 19) % 100;
        const bw = 26 + (seed % 22);
        const bh = 32 + ((seed * 3) % Math.max(36, Math.floor(floorY * 0.56)));
        const bx = Math.round(i * bldStep - bldShift - 18);
        const by = floorY - bh;
        ctx.fillStyle = bldColors[i % 2];
        if (seed % 5 === 0) {
          ctx.beginPath();
          ctx.moveTo(bx, floorY); ctx.lineTo(bx, by + 9); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, floorY);
          ctx.closePath(); ctx.fill();
        } else {
          ctx.fillRect(bx, by, bw, bh);
        }
        const neonCol = (i % 3 === 0) ? accentMain : (i % 3 === 1 ? accentSub : (buffTheme === 'hacker' ? '#F59E0B' : '#818CF8'));
        const neonAlpha = (buffTheme ? 0.50 : 0.38) + Math.sin(now * 2.8 + i * 1.3) * 0.14;
        ctx.fillStyle = neonCol;
        ctx.globalAlpha = neonAlpha;
        ctx.fillRect(bx, by, bw, 1.5);
        ctx.fillRect(bx + 3, by + 6, 2.2, Math.max(10, bh * 0.52));
        if (!lowPower && i % 2 === 0) {
          signStrips.push({ x: bx + 4, w: bw * 0.45, col: neonCol, a: neonAlpha * 0.24 });
          ctx.globalAlpha = 0.22;
          for (let wy = by + 10; wy < floorY - 12; wy += 9) {
            for (let wx = bx + 8; wx < bx + bw - 5; wx += 6) {
              if (((wx + wy + seed) % 7) > 2) ctx.fillRect(wx, wy, 3, 2);
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // 2c. Zone-Specific Background Ambience (Server Data Pillars / Orbital Beams / Void Shards)
      if (!lowPower && !boss) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (zoneIdx === 2) {
          for (let i = 0; i < 6; i++) {
            const dx = ((i * 89 + 30) % w);
            ctx.fillStyle = i % 2 === 0 ? '#FB7185' : '#A855F7';
            ctx.globalAlpha = 0.08 + Math.sin(now * 3 + i) * 0.04;
            ctx.fillRect(dx, 0, 3, floorY);
          }
        } else if (zoneIdx === 3) {
          for (let i = 0; i < 5; i++) {
            const ux = ((i * 97 + 45) % w);
            const uy = floorY - ((now * 130 + i * 67) % floorY);
            ctx.strokeStyle = '#38BDF8';
            ctx.globalAlpha = 0.28;
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(ux, uy + 24); ctx.stroke();
          }
        } else if (zoneIdx === 4) {
          for (let i = 0; i < 6; i++) {
            const vx = ((i * 79 + now * 10) % w);
            const vy = floorY * (0.22 + (i % 3) * 0.20) + Math.sin(now * 2.2 + i) * 7;
            ctx.strokeStyle = '#FBBF24';
            ctx.globalAlpha = 0.28;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(vx, vy - 5); ctx.lineTo(vx + 4, vy); ctx.lineTo(vx, vy + 5); ctx.lineTo(vx - 4, vy);
            ctx.closePath(); ctx.stroke();
          }
        }
        ctx.restore();
      }

      // 3. Wet Neon Asphalt Reflective Floor + Sleek Perspective Speed Grid
      const flGrad = ctx.createLinearGradient(0, floorY, 0, h);
      flGrad.addColorStop(0, boss ? '#1E0822' : (buffTheme === 'overload' ? '#240918' : (buffTheme === 'hacker' ? '#221706' : (buffTheme === 'overclock' ? '#081D33' : '#0B162C'))));
      flGrad.addColorStop(1, '#03050B');
      ctx.fillStyle = flGrad;
      ctx.fillRect(0, floorY, w, h - floorY);

      if (!lowPower && signStrips.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < signStrips.length; i++) {
          const ss = signStrips[i];
          const refH = (h - floorY) * 0.85;
          const rGrad = ctx.createLinearGradient(0, floorY, 0, floorY + refH);
          rGrad.addColorStop(0, ss.col);
          rGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rGrad;
          ctx.globalAlpha = ss.a;
          ctx.fillRect(ss.x, floorY + 2, ss.w, refH);
        }
        ctx.restore();
      }

      ctx.save();
      ctx.strokeStyle = accentRgba;
      ctx.lineWidth = 1;
      for (let r = 1; r <= 4; r++) {
        const t = (r * r) / 16;
        const gy = floorY + t * (h - floorY);
        ctx.globalAlpha = 0.14 + t * 0.28;
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }
      const drift = (now * 34 * scrollMult) % 42;
      const vpX = w * 0.5;
      for (let gx = -w * 0.4; gx <= w * 1.4; gx += 42) {
        const topX = vpX + (gx - drift - vpX) * 0.42;
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        ctx.moveTo(topX, floorY);
        ctx.lineTo(gx - drift, h);
        ctx.stroke();
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = accentMain;
      ctx.lineWidth = buffTheme ? 7 : 5;
      ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(w, floorY); ctx.stroke();
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(w, floorY); ctx.stroke();
      ctx.restore();
      ctx.restore();
      } // end 2D background (!use3D)

      // Boss cinematic danger vignette & pulsing alert bars
      if (boss) {
        const urgent = inRush && (window._bossRushRemain || 60) <= 10;
        const speed = urgent ? 13.5 : 5.2;
        const pulse = (urgent ? 0.26 : 0.14) + Math.sin(now * speed) * (urgent ? 0.14 : 0.08);
        ctx.fillStyle = `rgba(244,63,94,${(pulse * (urgent ? 0.85 : 0.42)).toFixed(3)})`;
        ctx.fillRect(0, 0, w, urgent ? 14 : 10);
        ctx.fillRect(0, h - (urgent ? 12 : 8), w, urgent ? 12 : 8);
        if (urgent) {
          ctx.fillRect(0, 0, 7, h);
          ctx.fillRect(w - 7, 0, 7, h);
        }
      }

      // 4. Atmospheric Cyber Rain (+ Wet Floor Ripples), Hacker Matrix & Overclock Speedlines
      ctx.save();
      if (hkActive) {
        ctx.font = '700 10px monospace';
        ctx.fillStyle = '#FBBF24';
        for (let i = 0; i < 16; i++) {
          const rx = ((i * 37 + Math.floor(now * 2)) % 100) / 100 * w;
          const ry = ((now * 95 + i * 43) % (floorY + 20));
          ctx.globalAlpha = 0.36;
          ctx.fillText(i % 2 === 0 ? '01' : '$G', rx, ry);
        }
      }
      if (ocActive) {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 12; i++) {
          const ly = ((i * 27) % Math.max(40, floorY - 10)) + 8;
          const lx = w - ((now * 520 + i * 97) % (w + 140));
          ctx.globalAlpha = 0.36;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 68, ly); ctx.stroke();
        }
      }
      if (ovActive) {
        for (let i = 0; i < 14; i++) {
          const px = ((i * 53 + Math.sin(now * 1.4 + i) * 14) % w + w) % w;
          const py = floorY - ((now * 46 + i * 27) % Math.max(40, floorY - 8));
          ctx.fillStyle = i % 2 === 0 ? '#FB7185' : '#FDA4AF';
          ctx.globalAlpha = 0.50;
          ctx.beginPath(); ctx.arc(px, py, (i % 2) + 1.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (!use3D && (ovActive || ocActive || hkActive)) {
        const ax = w * 0.27, ay = floorY + 2;
        const pulse = 1 + Math.sin(now * 5) * 0.08;
        ctx.strokeStyle = accentMain;
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.ellipse(ax, ay, 30 * pulse, 7 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.24;
        ctx.beginPath(); ctx.ellipse(ax, ay, 44 * pulse, 10 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
      }
      if (!lowPower) {
        ambientDust.forEach((d, idx) => {
          d.x += d.vx * dtScale;
          d.y += d.vy * dtScale;
          if (d.x < 0) d.x = 1;
          if (d.y > 0.80) {
            if (!use3D && zoneIdx === 0 && idx % 3 === 0) {
              ctx.strokeStyle = d.cyan ? '#38BDF8' : '#E879F9';
              ctx.globalAlpha = 0.28;
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.ellipse(d.x * w, floorY + 3 + (idx % 12), 5, 1.5, 0, 0, Math.PI * 2); ctx.stroke();
            }
            d.y = 0; d.x = Math.random();
          }
          ctx.strokeStyle = d.cyan ? accentMain : accentSub;
          ctx.globalAlpha = use3D ? d.alpha * 0.72 : d.alpha;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(d.x * w, d.y * h);
          ctx.lineTo(d.x * w - 3.5, d.y * h + d.len);
          ctx.stroke();
        });
      }
      ctx.restore();

      if (!use3D) {
      // 5. Top-4 Elite Hero Guards (Unique Silhouettes + Awakening Evolution + Firing Recoil & Muzzle Flash!)
      activeGuards.forEach((hr, idx) => {
        const pos = getGuardSlotPos(idx, w, floorY, now);
        const asc = state.game.heroAscension[hr.id] || 0;
        const fp = guardFireTimers[idx] || 0;
        drawUniqueHeroGuard(ctx, hr, pos.x, pos.y, now, asc, idx === 0, fp);
      });

      // 6. Katana ZERO Chromatic Dash Afterimages + Horizontal Speed Lines
      for (let i = afterimages.length - 1; i >= 0; i--) {
        const af = afterimages[i];
        if (af.vx) af.x += af.vx * dtScale;
        if (af.vy) af.y += af.vy * dtScale;
        if (af.swing !== undefined && af.swing > 0) af.swing *= 0.88;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = af.color || '#22D3EE';
        ctx.globalAlpha = Math.max(0, af.alpha * 0.45);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(af.x - 16, af.y + 24); ctx.lineTo(af.x + 18, af.y + 24);
        ctx.moveTo(af.x - 24, af.y + 42); ctx.lineTo(af.x + 12, af.y + 42);
        ctx.stroke();
        ctx.restore();
        drawCyberSamurai(ctx, af.x, af.y, now, af.swing !== undefined ? af.swing : 0.55, af.alpha, af.color, af.dir || 1);
        af.alpha -= (af.decay || 0.055) * dtScale;
        if (af.alpha <= 0) afterimages.splice(i, 1);
      }

      // 7. Main Cyberpunk Samurai + Wet Floor Reflection + Explosive Kinetic Lunge
      const lunge = swordSwing > 0.02 ? Math.pow(Math.sin(swordSwing * Math.PI), 0.72) * 58 : 0;
      const sx = Math.round(w * 0.22 + lunge);
      const sy = Math.round(floorY - 68 + Math.sin(now * 3.8) * 1.8);
      ctx.fillStyle = 'rgba(0,0,0,0.62)';
      ctx.beginPath(); ctx.ellipse(sx + 22, floorY + 1, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      if (!lowPower) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.14;
        const wEqS = getEquipItemObj('weapon');
        ctx.fillStyle = wEqS ? TIER_INFO[wEqS.tier].color : '#38BDF8';
        ctx.beginPath(); ctx.ellipse(sx + 22, floorY + 8, 18, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      drawCyberSamurai(ctx, sx, sy, now, swordSwing, 1.0, null, slashComboDir);

      // 8. High-Contrast Cyber Monster / Boss + Chromatic Hit Echo + Spawn Warp
      const mw = rushTierObj
        ? Math.max(96, Math.min(132, Math.floor(w / 3.4)))
        : (boss ? Math.max(92, Math.min(126, Math.floor(w / 3.6))) : Math.max(62, Math.min(84, Math.floor(w / 5.3))));
      const mx = Math.round(w * 0.68 - mw / 2 + monsterRecoil);
      const my = Math.round(floorY - mw + 6 + Math.sin(now * (boss ? 2.6 : 4.2)) * 4.2);

      const mCx = mx + mw / 2, mCy = my + mw / 2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const auraGrad = ctx.createRadialGradient(mCx, mCy, mw * 0.1, mCx, mCy, mw * (boss ? 0.96 : 0.75));
      auraGrad.addColorStop(0, monster.glow || (boss ? 'rgba(244,63,94,0.38)' : 'rgba(99,102,241,0.24)'));
      auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath(); ctx.arc(mCx, mCy, mw * (boss ? 0.96 : 0.75), 0, Math.PI * 2); ctx.fill();

      if (boss) {
        ctx.strokeStyle = rushTierObj ? rushTierObj.color : 'rgba(244,63,94,0.85)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([12, 6]);
        ctx.lineDashOffset = now * 44;
        ctx.beginPath(); ctx.ellipse(mCx, floorY, mw * 0.62, 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(251,191,36,0.48)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 10]);
        ctx.lineDashOffset = -now * 30;
        ctx.beginPath(); ctx.ellipse(mCx, floorY, mw * 0.74, 13, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();

      ctx.fillStyle = 'rgba(0,0,0,0.60)';
      ctx.beginPath(); ctx.ellipse(mCx, floorY + 1, mw * 0.40, 5.5, 0, 0, Math.PI * 2); ctx.fill();

      if (!lowPower && hitFlash > 0.42) {
        ctx.save();
        ctx.globalAlpha = (hitFlash - 0.35) * 0.55;
        ctx.globalCompositeOperation = 'lighter';
        drawCyberMonster(ctx, { ...monster, accent: '#22D3EE', accent2: '#22D3EE' }, mCx - 5, mCy, mw * 0.92, now, boss, false, monsterSpawnAnim, monsterRecoil);
        drawCyberMonster(ctx, { ...monster, accent: '#F43F5E', accent2: '#F43F5E' }, mCx + 5, mCy, mw * 0.92, now, boss, false, monsterSpawnAnim, monsterRecoil);
        ctx.restore();
      }
      drawCyberMonster(ctx, monster, mCx, mCy, mw * 0.92, now, boss, hitFlash > 0.50, monsterSpawnAnim, monsterRecoil);
      } else {
        // In 3D mode, keep sleek horizontal dash streaks from afterimages without drawing duplicate 2D samurai sprites
        for (let i = afterimages.length - 1; i >= 0; i--) {
          const af = afterimages[i];
          if (af.vx) af.x += af.vx * dtScale;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = af.color || '#22D3EE';
          ctx.globalAlpha = Math.max(0, af.alpha * 0.55);
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(af.x - 22, af.y + 24); ctx.lineTo(af.x + 26, af.y + 24);
          ctx.moveTo(af.x - 30, af.y + 42); ctx.lineTo(af.x + 18, af.y + 42);
          ctx.stroke();
          ctx.restore();
          af.alpha -= (af.decay || 0.065) * dtScale;
          if (af.alpha <= 0) afterimages.splice(i, 1);
        }
      }

      // Shared animation state decays (used by both 3D & 2D modes)
      for (let gi = 0; gi < 4; gi++) {
        if (guardFireTimers[gi] > 0.01) guardFireTimers[gi] *= 0.78;
        else guardFireTimers[gi] = 0;
      }
      if (swordSwing > 0) swordSwing *= (inHitStop ? 0.94 : 0.78);
      if (swordSwing < 0.01) swordSwing = 0;
      if (monsterRecoil > 0.2) monsterRecoil *= (inHitStop ? 0.92 : 0.78); else monsterRecoil = 0;
      if (monsterSpawnAnim > 0.01) monsterSpawnAnim = Math.max(0, monsterSpawnAnim - 0.095);
      if (hitFlash > 0) hitFlash *= (inHitStop ? 0.92 : 0.76);
      if (hitFlash < 0.02) hitFlash = 0;

      // 9. Additive Glow VFX Layer (Beams, Tapered Crescent Slashes, Cut Scars, Shockwaves, Flares, Lightning, Projectiles, Particles)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 9a. Orbital / Railgun / Supernova High-Energy Beams
      for (let i = beamEffects.length - 1; i >= 0; i--) {
        const bm = beamEffects[i];
        const a = Math.max(0, bm.life);
        const bwCur = bm.width * (0.35 + a * 0.95);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalAlpha = a * 0.28;
        ctx.strokeStyle = bm.color;
        ctx.lineWidth = bwCur * 2.1;
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.globalAlpha = a * 0.78;
        ctx.lineWidth = bwCur;
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.globalAlpha = Math.min(1, a * 1.1);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, bwCur * 0.38);
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.restore();
        bm.life -= 0.068 * dtScale;
        if (bm.life <= 0) beamEffects.splice(i, 1);
      }

      // 9b. Tapered Razor Crescent Slash Trails (Needle-Sharp Tips!)
      for (let i = slashTrails.length - 1; i >= 0; i--) {
        const sl = slashTrails[i];
        const a = Math.max(0, Math.min(1, sl.life));
        const prog = Math.max(0, 1 - a);
        const slR = Math.max(6, sl.radius + prog * 18);
        const dir = sl.dir || 1;
        const sStart = (dir > 0 ? -1.32 : -0.95) + sl.angleOffset;
        const sEnd = (dir > 0 ? 1.15 : 1.32) + sl.angleOffset;
        const thick = sl.width * (0.45 + a * 0.95);
        ctx.save();
        ctx.globalAlpha = a * 0.30;
        ctx.fillStyle = sl.color;
        drawTaperedCrescent(ctx, sl.x, sl.y, slR + 2, sStart - 0.06, sEnd + 0.06, thick * 2.1);
        ctx.globalAlpha = a * 0.92;
        ctx.fillStyle = sl.color;
        drawTaperedCrescent(ctx, sl.x, sl.y, slR, sStart, sEnd, thick);
        ctx.globalAlpha = Math.min(1, a * 1.15);
        ctx.fillStyle = '#FFFFFF';
        drawTaperedCrescent(ctx, sl.x, sl.y, Math.max(4, slR - 1.2), sStart + 0.14, sEnd - 0.14, Math.max(2.0, thick * 0.38));
        ctx.restore();
        sl.life -= 0.072 * dtScale;
        if (sl.life <= 0) slashTrails.splice(i, 1);
      }

      // 9c. Katana ZERO Signature Lingering Cut Scars across Target
      for (let i = slashScars.length - 1; i >= 0; i--) {
        const sc = slashScars[i];
        const a = Math.max(0, Math.min(1, sc.life));
        const halfL = sc.len * (0.52 + (1 - a) * 0.16);
        const curW = Math.max(0.8, sc.width * Math.pow(a, 1.35));
        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(sc.angle);
        ctx.globalAlpha = a * 0.42;
        ctx.fillStyle = sc.color;
        ctx.beginPath();
        ctx.moveTo(-halfL, 0); ctx.lineTo(0, -curW * 2.1); ctx.lineTo(halfL, 0); ctx.lineTo(0, curW * 2.1);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = Math.min(1, a * 1.1);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-halfL * 0.92, 0); ctx.lineTo(0, -curW * 0.65); ctx.lineTo(halfL * 0.92, 0); ctx.lineTo(0, curW * 0.65);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        sc.life -= 0.058 * dtScale;
        if (sc.life <= 0) slashScars.splice(i, 1);
      }

      // 9d. Expanding Neon Shockwave Rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        const prog = Math.max(0, Math.min(1, 1 - sw.life));
        const curR = Math.max(1, sw.r + (sw.maxR - sw.r) * (1 - Math.pow(1 - prog, 2.4)));
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.life * 0.85);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = Math.max(1, sw.lineWidth * sw.life);
        ctx.beginPath(); ctx.arc(sw.x, sw.y, curR, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        sw.life -= 0.058 * dtScale;
        if (sw.life <= 0) shockwaves.splice(i, 1);
      }

      // 9e. Razor Cross-Star Impact Glints
      for (let i = impactFlares.length - 1; i >= 0; i--) {
        const fl = impactFlares[i];
        const sz = fl.size * (0.45 + fl.life * 0.78);
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.globalAlpha = Math.max(0, fl.life);
        ctx.fillStyle = fl.color;
        for (let arm = 0; arm < 2; arm++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(-sz, 0); ctx.lineTo(0, -sz * 0.12);
          ctx.lineTo(sz, 0); ctx.lineTo(0, sz * 0.12);
          ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(0, 0, sz * 0.16, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        fl.life -= 0.088 * dtScale;
        if (fl.life <= 0) impactFlares.splice(i, 1);
      }

      // 9f. Multi-Segment Jagged Chain Lightning
      for (let i = lightningBolts.length - 1; i >= 0; i--) {
        const lb = lightningBolts[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, lb.life);
        const pts = [];
        const segs = 6;
        for (let s = 0; s <= segs; s++) {
          const f = s / segs;
          const jx = (s === 0 || s === segs) ? 0 : (Math.random() - 0.5) * 18;
          const jy = (s === 0 || s === segs) ? 0 : (Math.random() - 0.5) * 18;
          pts.push([lb.x1 + (lb.x2 - lb.x1) * f + jx, lb.y1 + (lb.y2 - lb.y1) * f + jy]);
        }
        ctx.strokeStyle = lb.color; ctx.lineWidth = 4.6;
        ctx.beginPath(); pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6;
        ctx.beginPath(); pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
        ctx.restore();
        lb.life -= 0.085 * dtScale;
        if (lb.life <= 0) lightningBolts.splice(i, 1);
      }

      // 9g. Upgraded Distinct Hero Archetype Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        const prevT = Math.max(0, pr.t - 0.22);
        pr.t += 0.105 * dtScale;
        const arcH = pr.arc || -18;
        const px = pr.x + (pr.tx - pr.x) * pr.t;
        const py = pr.y + (pr.ty - pr.y) * pr.t + Math.sin(pr.t * Math.PI) * arcH;
        const prevPx = pr.x + (pr.tx - pr.x) * prevT;
        const prevPy = pr.y + (pr.ty - pr.y) * prevT + Math.sin(prevT * Math.PI) * arcH;
        const ang = Math.atan2(py - prevPy, px - prevPx);
        ctx.save();
        const col = pr.color || '#7DD3FC';
        const st = pr.style || 'h_01';
        ctx.lineCap = 'round';
        if (pr.awakened) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.moveTo(prevPx, prevPy); ctx.lineTo(px, py); ctx.stroke();
        }

        if (st === 'h_02' || st === 'h_05' || st === 'h_07') {
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.4;
          ctx.lineWidth = st === 'h_07' ? 7.5 : 5.2;
          ctx.beginPath(); ctx.moveTo(prevPx, prevPy); ctx.lineTo(px, py); ctx.stroke();
          ctx.globalAlpha = 0.95;
          ctx.lineWidth = st === 'h_07' ? 3.8 : 2.5;
          ctx.beginPath(); ctx.moveTo(prevPx, prevPy); ctx.lineTo(px, py); ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(prevPx, prevPy); ctx.lineTo(px, py); ctx.stroke();
        } else if (st === 'h_01' || st === 'h_06') {
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(prevPx, prevPy); ctx.lineTo(px, py); ctx.stroke();
          ctx.translate(px, py);
          ctx.rotate(now * 26 + i);
          ctx.globalAlpha = 1;
          ctx.fillStyle = col;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const ka = (k * Math.PI) / 2;
            ctx.lineTo(Math.cos(ka) * 6.5, Math.sin(ka) * 6.5);
            ctx.lineTo(Math.cos(ka + 0.55) * 2.2, Math.sin(ka + 0.55) * 2.2);
          }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, Math.PI * 2); ctx.fill();
        } else if (st === 'h_03' || st === 'h_08' || st === 'h_11') {
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(prevPx, prevPy); ctx.lineTo(px, py); ctx.stroke();
          ctx.globalAlpha = 0.95;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(px, py, 5.2, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.48;
          ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(prevPx, prevPy); ctx.lineTo(px, py); ctx.stroke();
          ctx.translate(px, py);
          ctx.rotate(ang);
          ctx.globalAlpha = 1;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(9, 0); ctx.lineTo(-4, -3.4); ctx.lineTo(-1, 0); ctx.lineTo(-4, 3.4);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(7, 0); ctx.lineTo(-2, -1.2); ctx.lineTo(-2, 1.2);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        if (pr.t >= 1) {
          if (!lowPower && particles.length < 120) {
            for (let s = 0; s < 3; s++) {
              const sAng = (Math.random() - 0.5) * 2.5;
              const sSpd = 2.5 + Math.random() * 3.8;
              particles.push({
                type: 'spark',
                x: pr.tx, y: pr.ty,
                vx: Math.cos(sAng) * sSpd,
                vy: Math.sin(sAng) * sSpd - 1.0,
                color: s === 0 ? '#FFFFFF' : (pr.color || '#7DD3FC'),
                size: 2.2, life: 0.68
              });
            }
          }
          projectiles.splice(i, 1);
        }
      }

      // 9h. Typed Physics Particles (Velocity Sparks, Shatter Shards, Bouncing Gold Coins)
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        const pType = pt.type || 'spark';
        pt.x += pt.vx * dtScale;
        pt.y += pt.vy * dtScale;
        pt.vy += (pType === 'coin' ? 0.28 : 0.20) * dtScale;
        if (pt.y > floorY - 1 && pt.vy > 0 && !pt.bounced) {
          pt.y = floorY - 1;
          pt.vy *= (pType === 'coin' ? -0.52 : -0.38);
          pt.vx *= 0.72;
          pt.bounced = true;
        }
        pt.life -= (pType === 'coin' ? 0.028 : 0.042) * dtScale;
        const a = Math.max(0, Math.min(1, pt.life));
        ctx.globalAlpha = a;

        if (pType === 'spark') {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = Math.max(1.1, pt.size * 0.6);
          ctx.beginPath();
          ctx.moveTo(pt.x - pt.vx * 2.1, pt.y - pt.vy * 2.1);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        } else if (pType === 'shard') {
          pt.rot = (pt.rot || 0) + (pt.vrot || 0.2) * dtScale;
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          const sz = pt.size * (0.4 + a * 0.6);
          ctx.beginPath();
          ctx.moveTo(sz, 0); ctx.lineTo(-sz * 0.6, -sz * 0.55); ctx.lineTo(-sz * 0.4, sz * 0.65);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        } else if (pType === 'coin') {
          pt.phase = (pt.phase || 0) + 0.35 * dtScale;
          const spinW = Math.max(0.8, Math.abs(Math.cos(pt.phase)) * pt.size);
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath(); ctx.ellipse(pt.x, pt.y, spinW, pt.size, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath(); ctx.ellipse(pt.x - spinW * 0.2, pt.y - pt.size * 0.2, spinW * 0.45, pt.size * 0.45, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1, pt.size * 0.65), 0, Math.PI * 2); ctx.fill();
        }
        if (pt.life <= 0) particles.splice(i, 1);
      }

      ctx.restore(); // end lighter composite

      // 9i. Katana ZERO Cinematic Dark-Dim Screen Split Cut-in (Iaido / Boss Kill / Supernova)
      for (let i = screenFlashes.length - 1; i >= 0; i--) {
        const sf = screenFlashes[i];
        const a = Math.max(0, Math.min(1, sf.life));
        ctx.save();
        if (sf.darkDim) {
          ctx.globalAlpha = a * sf.darkDim;
          ctx.fillStyle = '#02040C';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.18;
        ctx.fillStyle = sf.color;
        ctx.fillRect(0, 0, w, h);
        if (sf.diagonal) {
          const drawSplitCut = (x1, y1, x2, y2, thickness, col) => {
            const dx = x2 - x1, dy = y2 - y1;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len;
            const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
            ctx.fillStyle = col;
            ctx.globalAlpha = a * 0.55;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(mx + nx * thickness * 2.2, my + ny * thickness * 2.2);
            ctx.lineTo(x2, y2);
            ctx.lineTo(mx - nx * thickness * 2.2, my - ny * thickness * 2.2);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.globalAlpha = Math.min(1, a * 1.15);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(mx + nx * thickness * 0.65, my + ny * thickness * 0.65);
            ctx.lineTo(x2, y2);
            ctx.lineTo(mx - nx * thickness * 0.65, my - ny * thickness * 0.65);
            ctx.closePath(); ctx.fill();
          };
          drawSplitCut(w * 0.04, h * 0.90, w * 0.96, h * 0.08, 9 * a, sf.color);
          if (sf.multiCut) {
            drawSplitCut(w * 0.14, h * 0.14, w * 0.92, h * 0.86, 6 * a, '#22D3EE');
          }
        }
        ctx.restore();
        sf.life -= 0.062 * dtScale;
        if (sf.life <= 0) screenFlashes.splice(i, 1);
      }

      // 10. Crisp Floating Damage & Gold Numbers (respecting Protagonist & Hero toggles)
      const showMainDmg = state.settings.showDamageNumbers !== false;
      const showHeroDmg = state.settings.showHeroDamageNumbers !== false;
      const compactDmg = !!state.settings.compactDamageNumbers;
      for (let i = floatTexts.length - 1; i >= 0; i--) {
        const ft = floatTexts[i];
        if (ft.source === 'hero' && !showHeroDmg) { floatTexts.splice(i, 1); continue; }
        if (ft.source !== 'hero' && ft.source !== 'system' && !showMainDmg) { floatTexts.splice(i, 1); continue; }
        if (compactDmg && ft.source !== 'system' && ft.size < 15 && !/殘影|雙影|暴擊|連攜|劍聖|齊射|居合|超新星|因果|風暴|軌道|電磁|BREAK|⚡|\+.*G/.test(String(ft.text || ''))) {
          floatTexts.splice(i, 1); continue;
        }
        if (ft.maxLife === undefined) {
          ft.maxLife = ft.life || 1.0;
          if (ft.vy === undefined) ft.vy = 1.65;
          if (ft.vx === undefined) ft.vx = (Math.random() - 0.5) * 0.55;
        }
        ft.x += ft.vx;
        ft.y -= ft.vy;
        ft.vy = Math.max(0.28, ft.vy * 0.96);
        ft.life -= 0.011;
        const age = Math.max(0, 1 - (ft.life / ft.maxLife));
        const popScale = age < 0.14 ? (1.0 + Math.sin((age / 0.14) * Math.PI) * 0.28) : 1.0;
        const alpha = ft.life > 0.35 ? 1.0 : Math.max(0, ft.life / 0.35);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `800 ${ft.size}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        const halfW = (ctx.measureText(ft.text).width * popScale) / 2 + 8;
        const clampedX = Math.max(halfW, Math.min(w - halfW, ft.x));
        ctx.translate(Math.round(clampedX), Math.round(ft.y));
        ctx.scale(popScale, popScale);
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = ft.strokeColor || 'rgba(5,7,14,0.92)';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
        if (ft.life <= 0) floatTexts.splice(i, 1);
      }

      // 11. Trial Boss 2.1-Second Cinematic Descent Overlay (Letterbox + Slam Flash + Warning Banner, zero DOM/shadowBlur)
      if (inRush && window._trialIntroTs) {
        const tElapsed = performance.now() - window._trialIntroTs;
        const tDur = 2100;
        if (tElapsed >= 0 && tElapsed < tDur) {
          const tp = tElapsed / tDur;
          const tCol = window._trialIntroColor || '#22D3EE';
          const tLabel = window._trialIntroLabel || 'TRIAL BOSS';
          const barEase = tp < 0.14 ? (tp / 0.14) : (tp > 0.84 ? (1 - (tp - 0.84) / 0.16) : 1);
          const barH = Math.round(h * 0.105 * Math.max(0, Math.min(1, barEase)));

          ctx.save();
          // Ground-slam white impact flash at ~1.18s (tp = 0.56)
          if (tp >= 0.55 && tp < 0.72) {
            const flA = (1 - (tp - 0.55) / 0.17) * 0.65;
            ctx.fillStyle = '#FFFFFF';
            ctx.globalAlpha = Math.max(0, flA);
            ctx.fillRect(0, 0, w, h);
          }

          // Top & Bottom Cinematic Letterbox Bars
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = '#03050C';
          ctx.fillRect(0, 0, w, barH);
          ctx.fillRect(0, h - barH, w, barH);

          // Glowing accent edge lines along letterbox
          ctx.fillStyle = tCol;
          ctx.globalAlpha = 0.85 * barEase;
          ctx.fillRect(0, barH - 2, w, 2);
          ctx.fillRect(0, h - barH, w, 2);

          // Center-top high-contrast Trial Boss title banner
          const banA = tp < 0.16 ? (tp / 0.16) : (tp > 0.82 ? (1 - (tp - 0.82) / 0.18) : 1);
          if (banA > 0.02) {
            const by = Math.round(h * 0.24);
            const bh = 44;
            ctx.globalAlpha = 0.78 * banA;
            ctx.fillStyle = '#040712';
            ctx.fillRect(0, by - bh / 2, w, bh);
            ctx.fillStyle = tCol;
            ctx.globalAlpha = 0.9 * banA;
            ctx.fillRect(0, by - bh / 2, w, 2);
            ctx.fillRect(0, by + bh / 2 - 2, w, 2);

            ctx.globalAlpha = banA;
            ctx.textAlign = 'center';
            ctx.font = '800 10px Inter, sans-serif';
            ctx.fillStyle = tCol;
            ctx.fillText('⚠ WARNING // COLOSSAL TRIAL BOSS DESCENDS ⚠', w * 0.5, by - 5);
            ctx.font = '900 16px Inter, sans-serif';
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(tLabel, w * 0.5, by + 13);
          }
          ctx.restore();
        }
      }

      ctx.restore();
      } catch (err) {
        try { ctx.restore(); } catch (_) {}
        console.error('renderBattleLoop error:', err);
      } finally {
        if (currentTab === 'battle' && document.getElementById('battle-canvas')) {
          animFrameId = requestAnimationFrame(renderBattleLoop);
        } else {
          animFrameId = null;
        }
      }
    }

