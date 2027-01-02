    // =========================================================================
    // 8. PIXEL-ART CYBERPUNK SAMURAI, LAYERED B/A/S/SR/SSR GEAR, AURA & AFTERIMAGES
    // =========================================================================
    function drawPixelSprite(ctx, grid, palette, x, y, pixelSize, flashWhite = false) {
      const r = Math.max(1.5, pixelSize * 0.26);
      ctx.save();
      for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
          const ch = grid[row][col];
          if (ch === '.' || !palette[ch]) continue;
          const px = x + col * pixelSize;
          const py = y + row * pixelSize;
          ctx.fillStyle = flashWhite ? '#FFFFFF' : palette[ch];
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(px + 0.4, py + 0.4, pixelSize - 0.8, pixelSize - 0.8, r);
          else ctx.rect(px + 0.4, py + 0.4, pixelSize - 0.8, pixelSize - 0.8);
          ctx.fill();
          // Subtle cyber-crystal top specular highlight
          if (!flashWhite && pixelSize >= 5) {
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(px + 1.2, py + 1.0, pixelSize - 2.4, Math.max(1.2, pixelSize * 0.22));
          }
        }
      }
      ctx.restore();
    }

    // Katana ZERO Style High-Contrast Silhouette Cyber Samurai (Zero shadowBlur, 60fps!)
    function drawCyberSamurai(ctx, x, y, now, swing, ghostAlpha = 1.0, ghostColor = null, slashDir = 1) {
      const wEq = getEquipItemObj('weapon');
      const hEq = getEquipItemObj('helmet');
      const aEq = getEquipItemObj('armor');
      const uEq = getEquipItemObj('aura');

      const wCol = ghostColor || (wEq ? TIER_INFO[wEq.tier].color : '#38BDF8');
      const hCol = ghostColor || (hEq ? TIER_INFO[hEq.tier].color : '#22D3EE');
      const aCol = ghostColor || (aEq ? TIER_INFO[aEq.tier].color : '#6366F1');
      const wTier = wEq ? TIER_ORDER.indexOf(wEq.tier) : 0;
      const hTier = hEq ? TIER_ORDER.indexOf(hEq.tier) : 0;
      const aTier = aEq ? TIER_ORDER.indexOf(aEq.tier) : 0;
      const isMain = ghostAlpha >= 0.99 && !ghostColor;

      // Kinetic attack pose parameters (smooth anticipation -> explosive dash -> follow-through)
      const atk = Math.max(0, Math.min(1, swing || 0));
      const dashPeak = atk > 0.04 ? Math.sin(atk * Math.PI) : 0;
      const slashProg = atk > 0.04 ? (1 - atk) : 0;
      const idleBreath = Math.sin(now * 3.8);
      const bodyDark = ghostColor || '#050814';
      const bodyMid = ghostColor || '#0D1528';
      const rimCol = ghostColor || aCol;

      ctx.save();
      ctx.globalAlpha = ghostAlpha;

      // 1. Holographic Ground Sigil & Orbiting Runes (Aura, anchored to ground)
      if (isMain && uEq) {
        const uCol = TIER_INFO[uEq.tier].color;
        const uTier = TIER_ORDER.indexOf(uEq.tier);
        const cx = x + 22, cy = y + 66;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const radGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38 + uTier * 7);
        radGrad.addColorStop(0, uCol + '48');
        radGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 38 + uTier * 7, 11 + uTier * 1.8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = uCol;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([10, 5]);
        ctx.lineDashOffset = -now * 34;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 29 + uTier * 4, 8 + uTier * 1.1, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (uTier >= 2) {
          ctx.globalAlpha = 0.42;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 8]);
          ctx.lineDashOffset = now * 22;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 41 + uTier * 5, 11.5 + uTier * 1.4, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const orbCount = 3 + uTier * 2;
        for (let i = 0; i < orbCount; i++) {
          const ang = now * (2.8 + uTier * 0.45) + (i * Math.PI * 2) / orbCount;
          const ox = cx + Math.cos(ang) * (27 + uTier * 4);
          const oy = y + 36 + Math.sin(ang * 1.35) * 15;
          ctx.fillStyle = uCol;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(ox, oy - (uTier >= 3 ? 3.8 : 2.8));
          ctx.lineTo(ox + 2.2, oy);
          ctx.lineTo(ox, oy + (uTier >= 3 ? 3.8 : 2.8));
          ctx.lineTo(ox - 2.2, oy);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(ox, oy, 1.0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 2. Dynamic Kinetic Leg Stance (Athletic Crouch -> Explosive Lunge)
      const hipX = x + 20 + dashPeak * 6;
      const hipY = y + 42 + dashPeak * 3 + idleBreath * 1.2;
      const backFootX = x + 4 - dashPeak * 10;
      const backFootY = y + 66;
      const backKneeX = (hipX + backFootX) * 0.52 - 3;
      const backKneeY = y + 53 + dashPeak * 2;
      const frontFootX = x + 34 + dashPeak * 9;
      const frontFootY = y + 66;
      const frontKneeX = (hipX + frontFootX) * 0.56 + 4;
      const frontKneeY = y + 52 + dashPeak * 1.5;

      // Back leg silhouette
      ctx.fillStyle = bodyDark;
      ctx.beginPath();
      ctx.moveTo(hipX - 5, hipY - 1);
      ctx.lineTo(hipX + 1, hipY + 1);
      ctx.lineTo(backKneeX + 4, backKneeY);
      ctx.lineTo(backFootX + 5, backFootY);
      ctx.lineTo(backFootX - 1, backFootY);
      ctx.lineTo(backKneeX - 3, backKneeY - 1);
      ctx.closePath();
      ctx.fill();

      // Front leg silhouette (sharp armored hakama + greave)
      ctx.beginPath();
      ctx.moveTo(hipX - 1, hipY - 1);
      ctx.lineTo(hipX + 6, hipY);
      ctx.lineTo(frontKneeX + 4, frontKneeY);
      ctx.lineTo(frontFootX + 4, frontFootY);
      ctx.lineTo(frontFootX - 2, frontFootY);
      ctx.lineTo(frontKneeX - 3, frontKneeY + 2);
      ctx.closePath();
      ctx.fill();

      // Razor neon leg trim & boot accents
      if (isMain) {
        ctx.strokeStyle = aCol;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(frontKneeX + 3, frontKneeY);
        ctx.lineTo(frontFootX + 3, frontFootY - 2);
        ctx.moveTo(backKneeX - 2, backKneeY);
        ctx.lineTo(backFootX, backFootY - 2);
        ctx.stroke();
        ctx.fillStyle = aCol;
        ctx.fillRect(frontFootX - 2, frontFootY - 3, 7, 2);
        ctx.fillRect(backFootX - 1, backFootY - 3, 6, 2);
      }

      // 3. Upper Body Transform (Athletic Forward Lean + Pivot at Hips)
      ctx.save();
      ctx.translate(hipX, hipY);
      const leanAngle = 0.08 + dashPeak * 0.24 + (atk > 0.04 ? (slashDir > 0 ? 0.06 : -0.05) : idleBreath * 0.02);
      ctx.rotate(leanAngle);

      // 3a. Billowing Tactical Haori / Coat Tails behind hips
      const coatWave = Math.sin(now * 8.2) * 3.5;
      const coatStretch = dashPeak * 15;
      ctx.fillStyle = bodyMid;
      ctx.beginPath();
      ctx.moveTo(-5, -3);
      ctx.lineTo(4, -2);
      ctx.quadraticCurveTo(-8 - coatStretch * 0.4, 10 + coatWave * 0.3, -19 - coatStretch, 18 + coatWave);
      ctx.lineTo(-24 - coatStretch, 14 + coatWave * 0.8);
      ctx.quadraticCurveTo(-13 - coatStretch * 0.4, 6, -5, -3);
      ctx.closePath();
      ctx.fill();
      if (isMain) {
        ctx.strokeStyle = aCol;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-5, -2);
        ctx.quadraticCurveTo(-12 - coatStretch * 0.4, 8, -23 - coatStretch, 14 + coatWave * 0.8);
        ctx.stroke();
      }

      // 3b. SSR / SR Swept-Back Razor Cyber Wings (Flare open during slash!)
      if (isMain && (wTier >= 3 || aTier >= 3)) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const wingCol = wTier >= 4 ? '#FDE047' : wCol;
        const flare = dashPeak * 9 + Math.sin(now * 5.5) * 3;
        ctx.strokeStyle = wingCol;
        ctx.fillStyle = wingCol + '38';
        ctx.lineWidth = 1.5;
        for (let f = 0; f < 3; f++) {
          const angOff = f * 8;
          ctx.beginPath();
          ctx.moveTo(-4, -18 + f * 4);
          ctx.lineTo(-32 - f * 4 - flare * 0.5, -34 + angOff - flare * (1 - f * 0.35));
          ctx.lineTo(-14 - f * 2, -14 + angOff * 0.7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3c. Flowing Multi-Tail Tapered Cyber Scarf (Katana ZERO signature!)
      ctx.save();
      const sLen = 30 + aTier * 6 + dashPeak * 20;
      const wv1 = Math.sin(now * 10.5) * (5 - dashPeak * 2.5);
      const wv2 = Math.cos(now * 8.4) * (7 - dashPeak * 3.5);
      const scarfCol = ghostColor || (aTier >= 2 ? aCol : '#F43F5E');
      if (isMain) {
        ctx.save();
        ctx.globalAlpha *= 0.25;
        ctx.strokeStyle = scarfCol;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-2, -21);
        ctx.bezierCurveTo(-sLen * 0.35, -24 + wv1, -sLen * 0.72, -16 - wv1 * 0.7, -sLen, -20 + wv2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = scarfCol;
      ctx.beginPath();
      ctx.moveTo(-1, -23.5);
      ctx.quadraticCurveTo(-sLen * 0.48, -26 + wv1, -sLen, -20 + wv2);
      ctx.quadraticCurveTo(-sLen * 0.45, -18 + wv1, -2, -18.5);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha *= 0.78;
      ctx.beginPath();
      ctx.moveTo(-2, -21);
      ctx.quadraticCurveTo(-sLen * 0.4, -19 - wv1 * 0.6, -sLen * 0.82, -12 + wv2 * 0.8);
      ctx.quadraticCurveTo(-sLen * 0.36, -15 - wv1 * 0.5, -3, -18);
      ctx.closePath();
      ctx.fill();
      if (isMain) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-3, -21.5);
        ctx.quadraticCurveTo(-sLen * 0.46, -23.5 + wv1, -sLen * 0.85, -19.5 + wv2 * 0.85);
        ctx.stroke();
      }
      ctx.restore();

      // 3d. Tapered High-Contrast Armored Torso & High Tactical Collar
      ctx.fillStyle = bodyDark;
      ctx.beginPath();
      ctx.moveTo(-8, -22);
      ctx.lineTo(9, -22);
      ctx.lineTo(6, 1);
      ctx.lineTo(-5, 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(9, -22);
      ctx.lineTo(6, 0);
      ctx.moveTo(-8, -22);
      ctx.lineTo(-5, 0);
      ctx.stroke();

      if (isMain) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = aCol;
        ctx.beginPath(); ctx.arc(3, -11, 7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = aCol;
        ctx.beginPath();
        ctx.moveTo(3, -16); ctx.lineTo(6.5, -11); ctx.lineTo(3, -6); ctx.lineTo(-0.5, -11);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(3, -11, 1.5, 0, Math.PI * 2); ctx.fill();
      }

      // Layered Angular Samurai Shoulder Pauldron (Sode)
      ctx.fillStyle = bodyMid;
      ctx.beginPath();
      ctx.moveTo(-11, -20);
      ctx.lineTo(-1, -24);
      ctx.lineTo(1, -13);
      ctx.lineTo(-10, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // 3e. Sleek Head, Piercing Visor + Eye-Light Speed Trail & Curved Ronin Kasa
      ctx.fillStyle = bodyDark;
      ctx.beginPath();
      ctx.moveTo(-5, -24);
      ctx.lineTo(-4, -34);
      ctx.lineTo(6, -34);
      ctx.lineTo(8, -26);
      ctx.lineTo(4, -22);
      ctx.closePath();
      ctx.fill();

      if (isMain) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (dashPeak > 0.12) {
          ctx.strokeStyle = hCol;
          ctx.globalAlpha = dashPeak * 0.78;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(7, -29);
          ctx.lineTo(-16 - dashPeak * 16, -31);
          ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.globalAlpha = dashPeak * 0.6;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(7, -29);
          ctx.lineTo(-8 - dashPeak * 10, -30.5);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = hCol;
        ctx.fillRect(0, -31.5, 11, 5.5);
        ctx.restore();
      }
      ctx.fillStyle = hCol;
      ctx.beginPath();
      ctx.moveTo(1, -30.5); ctx.lineTo(9.5, -29.8); ctx.lineTo(8, -27.2); ctx.lineTo(1, -28);
      ctx.closePath();
      ctx.fill();
      if (isMain) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(3, -29.6, 5, 1.2);
      }

      // Curved Razor Ronin Kasa (Conical Hat with Arched Brim & Neon Edge)
      const kSpan = 21 + hTier * 1.4;
      const kPeak = -44 - (hTier >= 2 ? 2.5 : 0);
      ctx.fillStyle = bodyDark;
      ctx.beginPath();
      ctx.moveTo(1, kPeak);
      ctx.quadraticCurveTo(10, -35, kSpan + 2, -31.5);
      ctx.quadraticCurveTo(1, -33.5, -kSpan + 1, -31);
      ctx.quadraticCurveTo(-8, -35, 1, kPeak);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = hCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-kSpan + 1, -31);
      ctx.quadraticCurveTo(1, -33.8, kSpan + 2, -31.5);
      ctx.stroke();

      if (isMain) {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(1, kPeak + 1);
        ctx.lineTo(kSpan * 0.72, -33);
        ctx.stroke();
      }

      if (hTier >= 2) {
        ctx.strokeStyle = hCol;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-4, -36); ctx.quadraticCurveTo(-11, -43, -9, -49);
        ctx.moveTo(6, -36);  ctx.quadraticCurveTo(13, -43, 12, -49);
        ctx.stroke();
      }
      if (hTier >= 4 && isMain) {
        const hyOff = Math.sin(now * 6) * 2;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#FDE047';
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(1, kPeak - 6 + hyOff, 14, 3.2, -0.08, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(1, kPeak - 6 + hyOff, 14, 3.2, -0.08, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // 3f. Articulated Sword Arm + Curved Plasma Katana + Live Blade Smear
      const shX = 6, shY = -18;
      const easeOutExpo = slashProg > 0 ? (1 - Math.pow(2, -9 * slashProg)) : 0;
      let armAngle, bladeAngle;
      if (atk > 0.04) {
        if (slashDir > 0) {
          armAngle = -1.35 + easeOutExpo * 2.15;
          bladeAngle = -1.75 + easeOutExpo * 2.95;
        } else {
          armAngle = 0.85 - easeOutExpo * 2.05;
          bladeAngle = 1.15 - easeOutExpo * 2.75;
        }
      } else {
        armAngle = 0.35 + idleBreath * 0.06;
        bladeAngle = -0.82 + idleBreath * 0.07;
      }

      const handX = shX + Math.cos(armAngle) * 11;
      const handY = shY + Math.sin(armAngle) * 11;

      ctx.strokeStyle = bodyDark;
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.lineTo(handX, handY);
      ctx.stroke();
      if (isMain) {
        ctx.strokeStyle = aCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(shX + 1, shY - 1);
        ctx.lineTo(handX, handY - 1);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(bladeAngle);
      const bladeLen = 38 + wTier * 7;

      if (isMain && atk > 0.18) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const smearSpan = (slashDir > 0 ? -1 : 1) * (0.45 + atk * 0.85);
        const s0 = smearSpan < 0 ? smearSpan : 0;
        const s1 = smearSpan < 0 ? 0 : smearSpan;
        ctx.fillStyle = wCol;
        ctx.globalAlpha = atk * 0.36;
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.arc(0, 0, bladeLen + 7, s0, s1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = atk * 0.55;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, bladeLen + 5, s0, s1);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = '#070B16';
      ctx.fillRect(-11, -2.0, 12, 4.0);
      if (isMain) {
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(-0.5, -5.2, 3.0, 10.4);
      }

      if (isMain) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = wCol;
        ctx.beginPath();
        ctx.moveTo(2, -4.8);
        ctx.quadraticCurveTo(bladeLen * 0.55, -6.5, bladeLen + 11, -2.2);
        ctx.quadraticCurveTo(bladeLen * 0.55, 3.8, 2, 4.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = wCol;
      ctx.beginPath();
      ctx.moveTo(2.5, -2.6);
      ctx.quadraticCurveTo(bladeLen * 0.55, -4.0, bladeLen + 7, -2.0);
      ctx.lineTo(bladeLen + 1, 1.4);
      ctx.quadraticCurveTo(bladeLen * 0.5, 1.4, 2.5, 2.0);
      ctx.closePath();
      ctx.fill();

      if (isMain) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(3, -0.4);
        ctx.quadraticCurveTo(bladeLen * 0.55, -1.5, bladeLen + 5, -1.6);
        ctx.lineTo(bladeLen + 1, 0.7);
        ctx.quadraticCurveTo(bladeLen * 0.5, 0.5, 3, 1.1);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore(); // end katana
      ctx.restore(); // end upper body
      ctx.restore(); // end samurai
    }

    function getTopActiveHeroes(limit = 4) {
      const full = _cached('topActiveHeroes', String(_perfCacheEpoch), 500, () =>
        HERO_CATALOG
          .filter(hr => (state.game.heroes[hr.id] || 0) > 0)
          .map(hr => ({ hr, dps: getHeroSingleDps(hr, state.game.heroes[hr.id] || 0) }))
          .sort((a, b) => b.dps - a.dps)
          .map(x => x.hr)
      );
      return full.slice(0, limit);
    }

    function getGuardSlotPos(idx, w, floorY, now) {
      const slots = [
        { xr: 0.165, yo: -78 },
        { xr: 0.075, yo: -94 },
        { xr: 0.145, yo: -38 },
        { xr: 0.060, yo: -52 }
      ];
      const s = slots[idx] || slots[0];
      return {
        x: Math.round(w * s.xr),
        y: Math.round(floorY + s.yo + Math.sin(now * 3.8 + idx * 1.45) * 3.5)
      };
    }

    function drawUniqueHeroGuard(ctx, hr, hx, hy, now, ascCount, isFlagship, firePulse = 0) {
      const hc = hr.color || '#38BDF8';
      const wc = hr.weapon || '#7DD3FC';
      const recoilX = firePulse > 0.02 ? -firePulse * 5.2 : 0;
      const cx = hx + 11 + recoilX, cy = hy + 11;
      ctx.save();

      // Soft thruster/energy aura + hovering plasma jet plume (no shadowBlur)
      ctx.globalCompositeOperation = 'lighter';
      const auraBoost = Math.min(ascCount, 5) * 1.4 + firePulse * 4.5;
      const auraR = (isFlagship ? 18 : 15) + auraBoost;
      const hg = ctx.createRadialGradient(cx, cy + 1, 1, cx, cy + 1, auraR);
      hg.addColorStop(0, hc + (firePulse > 0.2 ? 'CC' : (ascCount > 0 ? '99' : '77')));
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(cx, cy + 1, auraR, 0, Math.PI * 2); ctx.fill();
      // Pulsing thruster tail flame underneath floating unit
      const jetLen = 6 + Math.sin(now * 24 + hx) * 2.5 + firePulse * 4;
      ctx.fillStyle = wc;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(cx - 3, cy + 9);
      ctx.lineTo(cx + 3, cy + 9);
      ctx.lineTo(cx, cy + 9 + jetLen);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // Awakening 5-Tier Evolution (Hero-Colored, compact r <= 17px so guards never overlap)
      if (ascCount >= 1) {
        // ★3+: Subtle translucent hero-colored energy wings behind unit
        if (ascCount >= 3) {
          const flap = Math.sin(now * 4.0) * 1.4;
          ctx.save();
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = hc;
          ctx.strokeStyle = wc;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(cx - 4, cy - 2);
          ctx.lineTo(cx - 16.5, cy - 8 - flap);
          ctx.lineTo(cx - 13, cy + 2);
          ctx.lineTo(cx - 4, cy + 4);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx + 4, cy - 2);
          ctx.lineTo(cx + 16.5, cy - 8 - flap);
          ctx.lineTo(cx + 13, cy + 2);
          ctx.lineTo(cx + 4, cy + 4);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        // ★1+: Hero-colored rotating primary arc ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(now * 1.5);
        ctx.strokeStyle = hc;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // ★2+: Counter-rotating inner weapon-colored resonance ring
        if (ascCount >= 2) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-now * 2.2);
          ctx.globalAlpha = 0.72;
          ctx.strokeStyle = wc;
          ctx.lineWidth = 1.0;
          ctx.setLineDash([4, 5]);
          ctx.beginPath(); ctx.arc(0, 0, 12.0, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // ★4+: 4 orbiting satellite light pips
        if (ascCount >= 4) {
          ctx.save();
          ctx.fillStyle = wc;
          for (let s = 0; s < 4; s++) {
            const ang = now * 3.2 + (s * Math.PI) / 2;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(ang) * 15.8, cy + Math.sin(ang) * 15.8, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // ★5+: Platinum-white outer halo + 2 subtle rising stardust sparks
        if (ascCount >= 5) {
          ctx.save();
          ctx.strokeStyle = '#F8FAFC';
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.arc(cx, cy, 17.0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = wc;
          for (let sp = 0; sp < 2; sp++) {
            const syOff = ((now * 18 + sp * 9) % 18);
            const sxOff = (sp === 0 ? -7 : 7) + Math.sin(now * 3 + sp) * 2;
            ctx.globalAlpha = 1 - syOff / 18;
            ctx.fillRect(cx + sxOff, cy + 8 - syOff, 1.6, 1.6);
          }
          ctx.restore();
        }

        // Compact row of star pips above unit (up to 5, hero weapon-colored)
        const pipCount = Math.min(ascCount, 5);
        const pipSpan = (pipCount - 1) * 4;
        ctx.fillStyle = wc;
        for (let p = 0; p < pipCount; p++) {
          ctx.fillRect(cx - pipSpan / 2 + p * 4 - 1, hy - 5, 2.2, 2.2);
        }
      }

      ctx.fillStyle = '#0B1324';
      ctx.strokeStyle = hc;
      ctx.lineWidth = 1.7;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      switch (hr.id) {
        case 'h_01': { // 機忍：旋轉手裏劍翼＋雙苦無
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(now * 4.5);
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
            ctx.lineTo(Math.cos(a + 0.45) * 5, Math.sin(a + 0.45) * 5);
          }
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
          ctx.fillStyle = wc;
          ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_02': { // 遊俠：霓虹電漿長弓
          ctx.beginPath();
          ctx.arc(cx - 2, cy, 11, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          ctx.strokeStyle = wc;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(cx + 1, cy - 10);
          ctx.lineTo(cx - 4, cy);
          ctx.lineTo(cx + 1, cy + 10);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx - 4, cy);
          ctx.lineTo(cx + 12, cy);
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.moveTo(cx + 13, cy); ctx.lineTo(cx + 8, cy - 2.5); ctx.lineTo(cx + 8, cy + 2.5); ctx.closePath(); ctx.fill();
          break;
        }
        case 'h_03': { // 法師：六角數據魔導環
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-now * 1.8);
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = Math.cos(a) * 10, py = Math.sin(a) * 10;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
          ctx.fillStyle = wc;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 5); ctx.lineTo(cx + 5, cy); ctx.lineTo(cx, cy + 5); ctx.lineTo(cx - 5, cy);
          ctx.closePath(); ctx.fill();
          break;
        }
        case 'h_04': { // 騎士：重裝六角盾＋大劍
          ctx.beginPath();
          ctx.moveTo(cx - 6, cy - 10); ctx.lineTo(cx + 7, cy - 7); ctx.lineTo(cx + 9, cy + 3);
          ctx.lineTo(cx, cy + 11); ctx.lineTo(cx - 8, cy + 4); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = wc; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(cx - 1, cy + 6); ctx.lineTo(cx + 9, cy - 10); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx - 3, cy - 2, 5, 3);
          break;
        }
        case 'h_05': { // 砲手：長管雙軌電磁砲
          ctx.fillRect(cx - 9, cy - 6, 12, 12);
          ctx.strokeRect(cx - 9, cy - 6, 12, 12);
          ctx.strokeStyle = wc; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(cx + 3, cy - 3); ctx.lineTo(cx + 15, cy - 3);
          ctx.moveTo(cx + 3, cy + 3); ctx.lineTo(cx + 15, cy + 3);
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(cx - 3, cy, 2.5, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_06': { // 影刃：雙弧月緋紅光刃翼
          ctx.strokeStyle = hc; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(cx - 2, cy - 3, 10, -Math.PI * 0.65, Math.PI * 0.25); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx - 2, cy + 3, 10, -Math.PI * 0.25, Math.PI * 0.65); ctx.stroke();
          ctx.fillStyle = wc;
          ctx.beginPath(); ctx.moveTo(cx + 10, cy); ctx.lineTo(cx, cy - 4); ctx.lineTo(cx + 2, cy); ctx.lineTo(cx, cy + 4); ctx.closePath(); ctx.fill();
          break;
        }
        case 'h_07': { // 泰坦：重裝雙肩砲機甲
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - 8); ctx.lineTo(cx + 10, cy - 8); ctx.lineTo(cx + 8, cy + 9); ctx.lineTo(cx - 8, cy + 9);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = wc;
          ctx.fillRect(cx - 12, cy - 11, 5, 6);
          ctx.fillRect(cx + 7, cy - 11, 5, 6);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx - 4, cy - 2, 9, 3);
          break;
        }
        case 'h_08': { // 蘇菲：反物質雙環繞球
          ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          const a1 = now * 3.6, a2 = a1 + Math.PI;
          ctx.strokeStyle = wc; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(cx, cy, 12, 5, 0.4, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = wc;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a1) * 11, cy + Math.sin(a1) * 5, 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + Math.cos(a2) * 11, cy + Math.sin(a2) * 5, 2.8, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_09': { // 維克：虛空裂縫翼＋鐮刀
          ctx.beginPath();
          ctx.moveTo(cx - 11, cy - 9); ctx.lineTo(cx - 2, cy - 2); ctx.lineTo(cx - 11, cy + 9);
          ctx.lineTo(cx, cy + 4); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy - 4);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = wc; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx + 3, cy, 9, -Math.PI * 0.6, Math.PI * 0.35); ctx.stroke();
          break;
        }
        case 'h_10': { // 奧瑞安：星界機械龍翼＋星核
          ctx.beginPath();
          ctx.moveTo(cx - 12, cy - 10); ctx.lineTo(cx + 2, cy - 4); ctx.lineTo(cx + 12, cy - 1);
          ctx.lineTo(cx + 4, cy + 4); ctx.lineTo(cx - 10, cy + 10); ctx.lineTo(cx - 5, cy);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = wc;
          ctx.beginPath(); ctx.arc(cx + 2, cy, 3.4, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_11': { // 艾拉：雙向時鐘光環
          ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = wc; ctx.lineWidth = 1.5;
          const hAng = now * 1.5, mAng = now * 5.0;
          ctx.beginPath();
          ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * 5, cy + Math.sin(hAng) * 5);
          ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * 8, cy + Math.sin(mAng) * 8);
          ctx.stroke();
          break;
        }
        case 'h_12': { // 歐米茄：六翼黃金機神光輪
          ctx.strokeStyle = hc; ctx.lineWidth = 1.8;
          for (let wIdx = -1; wIdx <= 1; wIdx++) {
            const wy = cy + wIdx * 5;
            ctx.beginPath();
            ctx.moveTo(cx - 3, wy); ctx.lineTo(cx - 13, wy - 3);
            ctx.moveTo(cx + 3, wy); ctx.lineTo(cx + 13, wy - 3);
            ctx.stroke();
          }
          ctx.fillStyle = '#1E1B4B';
          ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + 7, cy); ctx.lineTo(cx, cy + 9); ctx.lineTo(cx - 7, cy); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = wc;
          ctx.beginPath(); ctx.arc(cx, cy, 3.3, 0, Math.PI * 2); ctx.fill();
          break;
        }
        default: {
          ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      // Crisp Muzzle Flash Star + Shock Ring on fire!
      if (firePulse > 0.12) {
        const mx = cx + 13, my = cy;
        const mSz = 6 + firePulse * 11;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, firePulse * 1.15);
        ctx.fillStyle = wc;
        ctx.beginPath();
        ctx.moveTo(mx - mSz * 0.4, my); ctx.lineTo(mx, my - mSz * 0.25);
        ctx.lineTo(mx + mSz, my); ctx.lineTo(mx, my + mSz * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(mx, my - mSz * 0.75); ctx.lineTo(mx + mSz * 0.2, my);
        ctx.lineTo(mx, my + mSz * 0.75); ctx.lineTo(mx - mSz * 0.2, my);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(mx, my, 2.2 * firePulse, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = wc;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(mx + 2, my, 2.5, 5 + (1 - firePulse) * 6, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

