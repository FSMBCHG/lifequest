    // Calibrated 6-Stage Curve (log10-safe): 1-100 / 101-1000 / 1001-3000 / 3001-5000 / 5001-8000 / 8001+
    function calcMonsterMaxHp(stage, boss) {
      const stg = Math.max(1, Math.floor(Number(stage) || 1));
      let hpLg = Math.log10(35);
      if (stg <= 100) {
        hpLg += (stg - 1) * Math.log10(1.182);
      } else if (stg <= 1000) {
        hpLg += 99 * Math.log10(1.182) + (stg - 100) * Math.log10(1.044);
      } else if (stg <= 3000) {
        hpLg += 99 * Math.log10(1.182) + 900 * Math.log10(1.044) + (stg - 1000) * Math.log10(1.022);
      } else if (stg <= 5000) {
        hpLg += 99 * Math.log10(1.182) + 900 * Math.log10(1.044) + 2000 * Math.log10(1.022) + (stg - 3000) * Math.log10(1.018);
      } else if (stg <= 8000) {
        hpLg += 99 * Math.log10(1.182) + 900 * Math.log10(1.044) + 2000 * Math.log10(1.022) + 2000 * Math.log10(1.018) + (stg - 5000) * Math.log10(1.015);
      } else {
        hpLg += 99 * Math.log10(1.182) + 900 * Math.log10(1.044) + 2000 * Math.log10(1.022) + 2000 * Math.log10(1.018) + 3000 * Math.log10(1.015) + (stg - 8000) * Math.log10(1.012);
      }
      const sb = getSetBonusSummary();
      const hpRed = getArtSum('mobHpDown') + (getEquipStatSum('mobHpDown') / 100) + sb.mobHpDown + getMilestoneSummary().mobHpDown;
      if (!boss) hpLg += Math.log10(Math.max(0.45, 1 - hpRed));
      else hpLg += Math.log10(4.5);
      const hp = Math.pow(10, Math.min(296, hpLg));
      return Math.max(10, hp < 1e15 ? Math.round(hp) : hp);
    }

    function calcMonsterGold(stage, boss) {
      const stg = Math.max(1, Math.floor(Number(stage) || 1));
      let gLg = Math.log10(4);
      if (stg <= 100) {
        gLg += (stg - 1) * Math.log10(1.148);
      } else if (stg <= 1000) {
        gLg += 99 * Math.log10(1.148) + (stg - 100) * Math.log10(1.037);
      } else if (stg <= 3000) {
        gLg += 99 * Math.log10(1.148) + 900 * Math.log10(1.037) + (stg - 1000) * Math.log10(1.0185);
      } else if (stg <= 5000) {
        gLg += 99 * Math.log10(1.148) + 900 * Math.log10(1.037) + 2000 * Math.log10(1.0185) + (stg - 3000) * Math.log10(1.015);
      } else if (stg <= 8000) {
        gLg += 99 * Math.log10(1.148) + 900 * Math.log10(1.037) + 2000 * Math.log10(1.0185) + 2000 * Math.log10(1.015) + (stg - 5000) * Math.log10(1.0125);
      } else {
        gLg += 99 * Math.log10(1.148) + 900 * Math.log10(1.037) + 2000 * Math.log10(1.0185) + 2000 * Math.log10(1.015) + 3000 * Math.log10(1.0125) + (stg - 8000) * Math.log10(1.010);
      }
      if (boss) gLg += Math.log10(4.5);
      const mobGoldMult = boss ? 1 : (1 + getArtSum('mobGold'));
      const baseG = Math.pow(10, Math.min(292, gLg));
      const g = safeMulCap(baseG, safeMulCap(getGoldMult(), mobGoldMult, 1e292), 1e292);
      return Math.max(1, g < 1e15 ? Math.round(g) : g);
    }

    function getSamuraiCost(lv, disc = null) {
      const d = disc !== null ? disc : getCostDiscount();
      if (lv <= 50) {
        return Math.max(1, Math.round(15 * Math.pow(1.16, lv - 1) * d));
      }
      const costLg = Math.log10(15 * d) + 49 * Math.log10(1.16) + (lv - 50) * Math.log10(1.075);
      if (!isFinite(costLg) || costLg >= 304) return Infinity;
      const v = Math.pow(10, costLg);
      return Math.max(1, v < 1e15 ? Math.round(v) : v);
    }
    function getHeroCost(hero, lv, disc = null) {
      const d = disc !== null ? disc : getCostDiscount();
      let exp;
      if (lv <= 50) {
        exp = Math.pow(1.165, lv);
      } else if (lv < HERO_BASE_MAX_LV) {
        exp = HERO_EXP_50 * Math.pow(1.055, lv - 50);
      } else {
        exp = HERO_EXP_999 * Math.pow(1e5, (lv - (HERO_BASE_MAX_LV - 1)) / HERO_BASE_MAX_LV);
      }
      return Math.max(1, Math.round(hero.baseCost * exp * d));
    }

    function sumSamuraiCostRange(fromLv, toLv, disc = null) {
      if (toLv <= fromLv) return 0;
      const d = disc !== null ? disc : getCostDiscount();
      let total = 0;
      const loEnd = Math.min(toLv, 51);
      for (let lv = fromLv; lv < loEnd; lv++) total += getSamuraiCost(lv, d);
      const hiStart = Math.max(fromLv, 51);
      if (toLv > hiStart) {
        const n = toLv - hiStart;
        const firstLg = Math.log10(15 * d) + 49 * Math.log10(1.16) + (hiStart - 50) * Math.log10(1.075);
        const endLg = firstLg + n * Math.log10(1.075);
        if (!isFinite(endLg) || endLg >= 304) return Infinity;
        if (n <= 8 || (endLg < 14 && n <= 400)) {
          for (let lv = hiStart; lv < toLv; lv++) total += getSamuraiCost(lv, d);
        } else {
          const geo = (Math.pow(10, endLg) - Math.pow(10, firstLg)) / 0.075;
          total += geo < 1e15 ? Math.round(geo) : geo;
        }
      }
      return total;
    }

    function sumHeroCostRange(hero, fromLv, toLv, disc = null) {
      if (toLv <= fromLv) return 0;
      const d = disc !== null ? disc : getCostDiscount();
      let total = 0;
      const s1End = Math.min(toLv, 51);
      for (let lv = fromLv; lv < s1End; lv++) total += getHeroCost(hero, lv, d);
      const s2Start = Math.max(fromLv, 51);
      const s2End = Math.min(toLv, HERO_BASE_MAX_LV);
      if (s2End > s2Start) {
        const n = s2End - s2Start;
        const first = hero.baseCost * HERO_EXP_50 * Math.pow(1.055, s2Start - 50) * d;
        const geo = first * (Math.pow(1.055, n) - 1) / 0.055;
        if (n <= 8 || (geo < 1e14 && n <= 400)) {
          for (let lv = s2Start; lv < s2End; lv++) total += getHeroCost(hero, lv, d);
        } else {
          total += geo < 1e15 ? Math.round(geo) : geo;
        }
      }
      const s3Start = Math.max(fromLv, HERO_BASE_MAX_LV);
      if (toLv > s3Start) {
        const n = toLv - s3Start;
        const first = hero.baseCost * HERO_EXP_999 * Math.pow(1e5, (s3Start - (HERO_BASE_MAX_LV - 1)) / HERO_BASE_MAX_LV) * d;
        const geo = first * (Math.pow(1e5, n / HERO_BASE_MAX_LV) - 1) / (HERO_ASC_RATIO - 1);
        if (n <= 8 || (geo < 1e14 && n <= 400)) {
          for (let lv = s3Start; lv < toLv; lv++) total += getHeroCost(hero, lv, d);
        } else {
          total += geo < 1e15 ? Math.round(geo) : geo;
        }
      }
      return total;
    }

    function calcPrestigeStartGold(stageAtPrestige) {
      const stg = Math.max(1, Number(stageAtPrestige) || 1);
      const ratio = (typeof getArtifactOverdriveMilestones === 'function')
        ? (getArtifactOverdriveMilestones().prestigeStartStageRatio || 0.35)
        : 0.35;
      const refStage = Math.max(1, Math.floor(stg * ratio));
      const agStartM = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().prestigeStartGoldMult : 1;
      const baseGold = safeMulCap(calcMonsterGold(refStage, false), 10, 1e292);
      const val = safeMulCap(baseGold, agStartM, 1e292);
      return Math.max(150, val < 1e15 ? Math.round(val) : safeClampNum(val, 1e292));
    }

    function getNextMilestoneLv(currentLv, milestones, isSamurai = false) {
      const nextMs = (milestones || []).find(m => currentLv < m.lv);
      if (nextMs) return nextMs.lv;
      if (isSamurai) return (Math.floor(currentLv / 25) + 1) * 25;
      if (currentLv >= HERO_BASE_MAX_LV && currentLv < HERO_MAX_LV) {
        return Math.min(HERO_MAX_LV, (Math.floor(currentLv / 200) + 1) * 200);
      }
      return null;
    }

    function getHighestAffordableMilestone(costFn, currentLv, milestones, maxGold, maxLv = Infinity, disc = null, isSamurai = false, sumRangeFn = null) {
      if (currentLv >= maxLv || maxGold <= 0) return null;
      const d = disc !== null ? disc : getCostDiscount();
      const maxJump = isSamurai ? 2000 : 1000;
      const candidates = [];
      (milestones || []).forEach(m => {
        if (m.lv > currentLv && m.lv <= maxLv) candidates.push(m.lv);
      });
      if (isSamurai) {
        const startLoop = Math.max(1025, (Math.floor(currentLv / 25) + 1) * 25);
        const capLoop = currentLv + maxJump;
        for (let lv = startLoop; lv <= capLoop && lv <= maxLv; lv += 25) {
          if (!candidates.includes(lv)) candidates.push(lv);
        }
      } else {
        const startLoop = Math.max(1200, (Math.floor(currentLv / 200) + 1) * 200);
        const capLoop = Math.min(maxLv, currentLv + maxJump);
        for (let lv = startLoop; lv <= capLoop; lv += 200) {
          if (!candidates.includes(lv)) candidates.push(lv);
        }
      }
      candidates.sort((a, b) => a - b);
      let cursor = currentLv;
      let spent = 0;
      let best = null;
      let steps = 0;
      for (let i = 0; i < candidates.length; i++) {
        const target = candidates[i];
        if (target - currentLv > maxJump) break;
        let seg = 0;
        let affordable = true;
        if (sumRangeFn) {
          seg = sumRangeFn(cursor, target, d);
          if (!isFinite(seg) || spent + seg > maxGold) affordable = false;
        } else {
          for (let lv = cursor; lv < target; lv++) {
            seg += costFn(lv, d);
            if (spent + seg > maxGold) { affordable = false; break; }
          }
        }
        if (!affordable) break;
        spent += seg;
        cursor = target;
        steps++;
        best = { targetLv: target, levels: target - currentLv, cost: spent, steps };
      }
      return best;
    }

    function getMilestoneTargetForBulk(costFn, currentLv, milestones, maxGold, maxLv = Infinity, disc = null, isSamurai = false, sumRangeFn = null) {
      const best = getHighestAffordableMilestone(costFn, currentLv, milestones, maxGold, maxLv, disc, isSamurai, sumRangeFn);
      if (best) return best.targetLv;
      return getNextMilestoneLv(currentLv, milestones, isSamurai);
    }

    function applyHeroLvAndSyncAscension(heroId, targetLv) {
      if (!state.game.heroAscension || typeof state.game.heroAscension !== 'object') {
        state.game.heroAscension = {};
      }
      const oldLv = Math.max(0, Math.floor(Number(state.game.heroes[heroId] || 0)));
      const oldAsc = getHeroAscensionForLv(oldLv);
      const newLv = Math.max(0, Math.min(HERO_MAX_LV, Math.floor(Number(targetLv) || 0)));
      state.game.heroes[heroId] = newLv;
      const newAsc = getHeroAscensionForLv(newLv);
      if (newAsc > 0) state.game.heroAscension[heroId] = newAsc;
      else delete state.game.heroAscension[heroId];
      invalidatePerfCaches();
      return { oldLv, newLv, oldAsc, newAsc, reachedPinnacle: oldLv < HERO_MAX_LV && newLv >= HERO_MAX_LV };
    }

    function triggerHeroBreakthroughFx(heroEvents, fromAuto = false) {
      if (!Array.isArray(heroEvents) || heroEvents.length === 0) return;
      if (typeof playSfx === 'function') playSfx('ascend', { fromAuto });
      if (typeof checkTitleUnlocks === 'function') checkTitleUnlocks();
      const canvas = typeof document !== 'undefined' ? document.getElementById('battle-canvas') : null;
      if (canvas && currentTab === 'battle' && typeof getBattleBox === 'function' && typeof getGuardSlotPos === 'function') {
        const { w: bw, h: bh } = getBattleBox(canvas);
        const guards = getTopActiveHeroes(4);
        const capped = heroEvents.slice(0, 4);
        capped.forEach((ev, idx) => {
          const h = ev.hero;
          if (!h) return;
          const guardIdx = guards.findIndex(x => x.id === h.id);
          const gp = getGuardSlotPos(guardIdx >= 0 ? guardIdx : (idx % 4), bw, Math.round(bh * 0.78), Date.now() / 1000);
          const cx = gp.x + 11, cy = gp.y + 11;
          if (shockwaves.length < 24) {
            shockwaves.push({ x: cx, y: cy, r: 8, maxR: 118, color: h.color || '#FBBF24', life: 0.95, lineWidth: 4 });
            shockwaves.push({ x: cx, y: cy, r: 4, maxR: 72, color: h.weapon || '#FFFFFF', life: 0.85, lineWidth: 2.2 });
          }
          const burstCnt = capped.length > 1 ? 8 : 16;
          for (let i = 0; i < burstCnt && particles.length < 130; i++) {
            const ang = (Math.PI * 2 * i) / burstCnt;
            const spd = 2.0 + Math.random() * 3.8;
            particles.push({
              x: cx, y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 0.7,
              color: i % 3 === 0 ? '#FFFFFF' : (i % 2 === 0 ? h.weapon : h.color),
              size: 2.8, life: 0.95
            });
          }
        });
        screenShake = Math.max(screenShake, 4);
      }
    }

    function previewMilestoneUpgradePass(goldPool = null, discOverride = null) {
      const d = discOverride !== null ? discOverride : getCostDiscount();
      let remGold = goldPool !== null ? goldPool : (state.game.gold || 0);
      let totalSteps = 0;
      let totalSpent = 0;
      let samuraiTarget = null;
      const heroTargets = [];

      // Priority 1: Samurai
      const sLv = state.game.samuraiLv || 1;
      const sBest = getHighestAffordableMilestone(getSamuraiCost, sLv, SAMURAI_MILESTONES, remGold, Infinity, d, true, sumSamuraiCostRange);
      if (sBest) {
        remGold -= sBest.cost;
        totalSpent += sBest.cost;
        totalSteps += sBest.steps;
        samuraiTarget = sBest.targetLv;
      }

      // Priority 2: Heroes from bottom of HERO_CATALOG upwards (with seamless star breakthrough!)
      for (let i = HERO_CATALOG.length - 1; i >= 0; i--) {
        const h = HERO_CATALOG[i];
        const lv = state.game.heroes[h.id] || 0;
        if (lv >= HERO_MAX_LV) continue;
        const hBest = getHighestAffordableMilestone((l, dd) => getHeroCost(h, l, dd), lv, HERO_MILESTONES[h.id] || [], remGold, HERO_MAX_LV, d, false, (a, b, dd) => sumHeroCostRange(h, a, b, dd));
        if (hBest) {
          remGold -= hBest.cost;
          totalSpent += hBest.cost;
          totalSteps += hBest.steps;
          heroTargets.push({ id: h.id, name: h.name, targetLv: hBest.targetLv, steps: hBest.steps });
        }
      }
      return { totalSteps, totalSpent, samuraiTarget, heroTargets };
    }

    function runMilestoneUpgradePass(silent = false) {
      const plan = previewMilestoneUpgradePass();
      if (plan.totalSteps <= 0) {
        if (!silent) showToast('目前金幣暫無可開啟的里程碑', 'info');
        return plan;
      }
      state.game.gold = Math.max(0, state.game.gold - plan.totalSpent);
      if (plan.samuraiTarget !== null) {
        state.game.samuraiLv = plan.samuraiTarget;
      }
      const breakthroughs = [];
      plan.heroTargets.forEach(t => {
        const res = applyHeroLvAndSyncAscension(t.id, Math.min(HERO_MAX_LV, t.targetLv));
        if (res.newAsc > res.oldAsc || res.reachedPinnacle) {
          const hero = HERO_CATALOG.find(x => x.id === t.id);
          if (hero) breakthroughs.push({ hero, ...res });
        }
      });
      invalidatePerfCaches();
      if (breakthroughs.length > 0) {
        triggerHeroBreakthroughFx(breakthroughs, !!silent);
        const first = breakthroughs[0];
        if (breakthroughs.length === 1) {
          showToast(
            first.reachedPinnacle
              ? `👑 星界巔峰！【${first.hero.name}】自動突破至 Lv.${HERO_MAX_LV}（巔峰 ★${HERO_MAX_ASC}）！`
              : `★ 星界突破！【${first.hero.name}】自動進階 ★${first.newAsc}（Lv.${first.newLv}）！`,
            'gold'
          );
        } else {
          showToast(`★ 星界突破！【${first.hero.name}】★${first.newAsc} 等共 ${breakthroughs.length} 位英雄自動進階！`, 'gold');
        }
      } else if (!silent) {
        const parts = [];
        if (plan.samuraiTarget !== null) parts.push(`武士 Lv.${plan.samuraiTarget}`);
        if (plan.heroTargets.length > 0) parts.push(`${plan.heroTargets.length} 位英雄`);
        showToast(`⚡ 已開階：${parts.join(' ＋ ')}（共 ${plan.totalSteps} 階，耗 ${fmtNum(plan.totalSpent)} G）`, 'gold');
        playSfx('levelup');
      }
      if (silent) { invalidatePerfCaches(); saveStateThrottled(); } else { saveState(); }
      if (!silent && typeof markOnboardingFlag === 'function') markOnboardingFlag('usedAutoMilestone');
      updateHUD();
      if (currentTab === 'battle' && battleDrawerTab === 'heroes') renderBattleDrawer();
      updateBattleHudLive(true);
      return plan;
    }

    function toggleAutoMilestone() {
      state.settings.autoMilestone = !state.settings.autoMilestone;
      saveState();
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('usedAutoMilestone');
      if (state.settings.autoMilestone) {
        const res = runMilestoneUpgradePass(true);
        if (res.totalSteps > 0) {
          const parts = [];
          if (res.samuraiTarget !== null) parts.push(`武士 Lv.${res.samuraiTarget}`);
          if (res.heroTargets.length > 0) parts.push(`${res.heroTargets.length} 位英雄`);
          showToast(`已開啟自動開階，立即升級：${parts.join(' ＋ ')}（共 ${res.totalSteps} 階）`, 'gold');
        } else {
          showToast('已開啟「自動開階」（含自動星界突破）', 'info');
        }
      } else {
        showToast('已關閉「自動開階」', 'info');
      }
      renderBattleDrawer();
    }

    function calcBulkCost(costFn, currentLv, mult, maxGold, maxLv = Infinity, disc = null, targetLv = null, sumRangeFn = null) {
      const rem = Math.max(0, maxLv - currentLv);
      if (rem === 0) return { levels: 0, cost: 0, maxed: true };
      const d = disc !== null ? disc : getCostDiscount();
      if (mult === 'MS' && targetLv !== null && targetLv > currentLv) {
        const clampedTarget = Math.min(maxLv, targetLv);
        const n = clampedTarget - currentLv;
        let total = 0;
        if (sumRangeFn) {
          total = sumRangeFn(currentLv, clampedTarget, d);
        } else {
          for (let i = 0; i < n; i++) total += costFn(currentLv + i, d);
        }
        return { levels: n, cost: total, maxed: false, targetLv: clampedTarget };
      }
      if (mult === 1) return { levels: 1, cost: costFn(currentLv, d), maxed: false };
      if (mult === 10) {
        const n = Math.min(10, rem);
        let total = 0;
        for (let i = 0; i < n; i++) total += costFn(currentLv + i, d);
        return { levels: n, cost: total, maxed: false };
      }
      const cap = Math.min(1000, rem);
      if (sumRangeFn) {
        const c1 = costFn(currentLv, d);
        if (c1 > maxGold) return { levels: 1, cost: c1, maxed: false };
        let lo = 1, hi = cap, best = 1, bestCost = c1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          const cost = sumRangeFn(currentLv, currentLv + mid, d);
          if (isFinite(cost) && cost <= maxGold) {
            best = mid;
            bestCost = cost;
            lo = mid + 1;
          } else {
            hi = mid - 1;
          }
        }
        return { levels: best, cost: bestCost, maxed: false };
      }
      let total = 0, count = 0;
      while (count < cap) {
        const next = costFn(currentLv + count, d);
        if (total + next > maxGold) break;
        total += next; count++;
      }
      if (count === 0) return { levels: 1, cost: costFn(currentLv, d), maxed: false };
      return { levels: count, cost: total, maxed: false };
    }

    // Prestige unlocked at Stage 100!
    function calcPrestigeRelicsForStage(targetStage) {
      const stg = Math.max(100, Number(targetStage) || 100);
      let base;
      if (stg <= 3000) {
        base = Math.floor(15 + Math.pow(stg - 99, 1.52) * 1.4);
      } else {
        const base3000 = 15 + Math.pow(2901, 1.52) * 1.4;
        let baseLg = Math.log10(base3000) + 1.62 * Math.log10((stg - 99) / 2901);
        if (stg > 10000) baseLg += (stg - 10000) * Math.log10(1.0012);
        const rawBase = Math.pow(10, Math.min(120, baseLg));
        base = rawBase < 1e15 ? Math.floor(rawBase) : rawBase;
      }
      const lbR = getLifeBuffSummary();
      const infSkR = getOverflowSkillMults();
      const realRelic = lbR.overloadSec > 0 ? infSkR.d6RelicFullMult : (getSkillSynergyStatus().legionLife ? (1 + (infSkR.d6RelicFullMult - 1) * 0.35) : 1);
      const apMults = getApIndependentMults();
      const ovf = getCombatOverflowSummary();
      const awR = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { relicMult: 1 };
      const msR = typeof getArtifactOverdriveMilestones === 'function' ? getArtifactOverdriveMilestones() : { relicMult: 1 };
      const singR = (typeof getSingularitySummary === 'function') ? getSingularitySummary().relicMult : 1;
      const agR = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().relicMult : 1;
      const mult = safeMulCap(
        safeMulCap(
          1 + getArtSum('relicGain') + getSkillTreeSum('relicGain') + (getEquipStatSum('relicGain') / 100) + getSetBonusSummary().relicGain + getMilestoneSummary().relicGain + getEquipCodexBonusSummary().relicGain,
          safeMulCap(realRelic, infSkR.infLooterRelicMult, 1e60),
          1e120
        ),
        safeMulCap(
          safeMulCap(getEquipAffixSummary().relicFinalMultVal, apMults.relicFinalMult * ovf.bonusChestToRelicMult, 1e120),
          safeMulCap(safeMulCap(awR.relicMult, msR.relicMult, 1e40), safeMulCap(singR, agR, 1e70), 1e80),
          1e140
        ),
        1e160
      );
      const val = safeMulCap(safeMulCap(base, mult, 1e180), getDisciplineRelicMult(), 1e180);
      return Math.max(1, val < 1e15 ? Math.round(val) : val);
    }

    function calcPrestigeRelics() {
      if (state.game.stage < 100) return 0;
      return calcPrestigeRelicsForStage(state.game.stage);
    }

    function calcPrestigeSp(stage = state.game.stage, prestiges = state.game.prestiges) {
      if ((stage || 1) < 100) return 0;
      const base = 3 + Math.floor(Math.pow((stage - 100) / 40, 0.68) * 2.0) + ((prestiges || 0) === 0 ? 1 : 0);
      const singSpM = (typeof getSingularitySummary === 'function') ? getSingularitySummary().spMult : 1;
      const agSpM = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().spMult : 1;
      const raw = base * getApIndependentMults().prestigeSpFinalMult * singSpM * agSpM;
      return Math.min(1e9, Math.max(1, isFinite(raw) ? Math.round(raw) : 1e9));
    }

    function getAvailableSkillPoints() {
      const maxStg = state.game.maxStage || 1;
      let stageSp = Math.floor(maxStg / 50);
      const PHASE_SP = [[100, 5], [1000, 15], [3000, 30], [5000, 50], [8000, 80]];
      PHASE_SP.forEach(([stg, sp]) => { if (maxStg >= stg) stageSp += sp; });
      const prestigeSp = 0;
      const bonusSp = state.game.skillPointsEarned || 0;
      const totalSp = stageSp + bonusSp;
      const spentSp = SKILL_TREE_CATALOG.filter(s => s.currency === 'sp')
        .reduce((sum, s) => sum + getSkillNodeSpent(s, state.game.skillsTree[s.id] || 0), 0);
      const totalAp = state.game.apEarned || 0;
      const spentAp = SKILL_TREE_CATALOG.filter(s => s.currency === 'ap')
        .reduce((sum, s) => sum + getSkillNodeSpent(s, state.game.skillsTree[s.id] || 0), 0);
      const nextStageIn = 50 - (maxStg % 50);
      return {
        total: totalSp, spent: spentSp, free: Math.max(0, totalSp - spentSp),
        stageSp, prestigeSp, bonusSp, nextStageIn,
        apTotal: totalAp, apSpent: spentAp, apFree: Math.max(0, totalAp - spentAp)
      };
    }

    function spawnMonster() {
      const boss = isBossWave();
      monsterMaxHp = calcMonsterMaxHp(state.game.stage, boss);
      monsterHp = monsterMaxHp;
      monsterKillLock = 0;
      bossTimer = 30 + getArtSum('bossTime') + getSkillTreeSum('bossTime') + getEquipStatSum('bossTime') + getSetBonusSummary().bossTime + getMilestoneSummary().bossTime + getDisciplineBossTimeBonus() + (getEquipAffixSummary().bossTimeAdd || 0);
      bossSpawnTs = Date.now();
      monsterSpawnAnim = 1.0;
      if (boss && !window._bossRushActive && currentTab === 'battle') playSfx('boss_warn');
    }

    function grantLifeReward({ gold = 0, mana = 8, stat = null, statGain = 1, chests = 0, relics = 0, reason = '' }) {
      invalidatePerfCaches();
      const sb = getSetBonusSummary();
      const bestLife = getBestOwnedLifeEquipSummary();
      const apMults = getApIndependentMults();
      const agLife = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary() : null;
      const lifeMult = (1 + (bestLife.lifeRewardPct / 100)) * bestLife.lifeRewardMult * apMults.lifeRewardFinalMult * (agLife ? agLife.lifeRewardMult : 1);
      // Real-life rewards scaled by Idle Gold/min with balanced caps on diet (15/day) & journal (1/day)
      const _tdKey = getTodayStr();
      if (!state.game.dailyRewardCounts) state.game.dailyRewardCounts = {};
      if (!state.game.dailyRewardCounts[_tdKey]) state.game.dailyRewardCounts[_tdKey] = { diet: 0, journal: 0, workoutRelic: 0, journalRelic: 0, workoutFury: 0 };
      const _drc = state.game.dailyRewardCounts[_tdKey];

      const idlePerMin = calcIdleGoldPerMin();
      const isWorkout = reason.includes('運動');
      const isJournal = reason.includes('日記');
      let idleMins = 0;
      let triggeredFuryMsg = '';
      if (isWorkout) {
        const mCnt = reason.match(/完成課表\s*(\d+)\s*項/);
        const actionCount = mCnt ? Math.max(1, parseInt(mCnt[1], 10)) : 1;
        idleMins = actionCount * 3;
      } else if (isJournal) {
        if ((_drc.journal || 0) >= 1) {
          showToast('今日日記獎勵已領取（每天限 1 次），內容已儲存！', 'info');
          return;
        }
        _drc.journal = (_drc.journal || 0) + 1;
        idleMins = 10;
        state.game.apEarned = (state.game.apEarned || 0) + 1;
      } else if (reason.includes('習慣') || reason.includes('短期目標')) {
        idleMins = 6;
      } else if (reason.includes('飲食')) {
        if ((_drc.diet || 0) >= 15) {
          showToast('今日飲食獎勵已達 15 筆上限，紀錄已儲存！', 'info');
          return;
        }
        _drc.diet = (_drc.diet || 0) + 1;
        idleMins = 5;
      } else if (gold > 0) {
        idleMins = Math.max(4, Math.round(gold / 6));
      }
      const scaledGoldRaw = safeMulCap(safeMulCap(idlePerMin, idleMins, 1e292), lifeMult, 1e292);
      const scaledGold = scaledGoldRaw < 1e15 ? Math.round(scaledGoldRaw) : scaledGoldRaw;
      let manaGain = Math.round(mana * Math.min(1e6, lifeMult));
      if ((reason.includes('喝水') || reason.includes('飲水') || reason.includes('習慣')) && bestLife.waterHabitManaMult > 1) {
        manaGain = Math.round(manaGain * bestLife.waterHabitManaMult);
      }
      state.game.gold = safeClampNum(state.game.gold + scaledGold, 1e292);
      state.game.mana = Math.min(getMaxMana(), (state.game.mana || 0) + manaGain);
      // Every real-life action triggers +15m Self-Discipline Overload (x2 dmg) & cuts remaining skill CD (30% or 60% with Lv.5 perk)!
      addLifeBuff({ overloadMins: 15 });
      const cdNow = Date.now();
      const hasCdCut60 = getDisciplinePerks().cdCut60;
      ['iaido', 'overclock', 'hacker'].forEach(k => {
        const sk = state.game.activeSkills[k];
        if (sk && sk.cdUntil > cdNow) {
          const rem = sk.cdUntil - cdNow;
          const cut = hasCdCut60
            ? Math.max(60000, Math.round(rem * 0.60))
            : Math.max(45000, Math.round(rem * 0.30));
          sk.cdUntil = Math.max(cdNow, sk.cdUntil - cut);
        }
      });
      // High-value daily fury burst + full MP & skill CD reset
      if (isWorkout && !_drc.workoutFury) {
        _drc.workoutFury = 1;
        addLifeBuff({ furyMins: 30, furyMult: 3.0, resetSkills: true });
        triggeredFuryMsg = ` · ⚡ 狂暴${fmtMultCompact(getLifeBuffSummary().furyMult)}＆滿魔零CD`;
      } else if (isJournal && !_drc.journalFury) {
        _drc.journalFury = 1;
        addLifeBuff({ furyMins: 30, furyMult: 3.0, resetSkills: true });
        triggeredFuryMsg = ` · ⚡ 狂暴${fmtMultCompact(getLifeBuffSummary().furyMult)}＆滿魔零CD`;
      }
      // Bounty double chest chance from equipment/sets
      if (chests > 0) {
        const dblBountyChance = (getEquipStatSum('bountyDoubleChest') / 100) + sb.bountyDoubleChest + getSkillTreeSum('bountyDoubleChest');
        if (dblBountyChance > 0 && Math.random() < dblBountyChance) chests *= 2;
        state.game.chests = (state.game.chests || 0) + chests;
      }
      // Dynamic Relics for daily first workout & daily journal (fixes art_24 on journal + late-game scaling)
      if (state.game.prestiges >= 1) {
        const refRelics = calcPrestigeRelicsForStage(Math.max(100, state.game.maxStage || 100));
        const agLifeRelic = agLife ? agLife.lifeRelicMult : 1;
        const relicCap = Math.max(20, Math.round(safeMulCap(refRelics, Math.min(1.0, 0.25 * agLifeRelic), 1e292)));
        const awLifeRelic = (typeof getArtifactAwakeningSummary === 'function') ? getArtifactAwakeningSummary().lifeRelicMult : 1;
        if (isWorkout) {
          if (!_drc.workoutRelic) {
            _drc.workoutRelic = 1;
            const baseR = Math.max(5, Math.round(refRelics * 0.03)) + (bestLife.hasWill4 ? Math.max(4, Math.round(refRelics * 0.02)) : 0);
            const rGain = Math.min(relicCap, Math.round(safeMulCap(baseR, (1 + getArtSum('lifeRelicSynergy')) * awLifeRelic * bestLife.lifeRewardMult * apMults.lifeRewardFinalMult * agLifeRelic, 1e292)));
            state.game.relics = safeClampNum((state.game.relics || 0) + rGain, 1e292);
            relics = rGain;
          } else {
            relics = 0; // Daily cap: prevent repeated workout entries from farming dynamic relics
          }
        } else if (isJournal) {
          if (!_drc.journalRelic) {
            _drc.journalRelic = 1;
            const baseR = Math.max(5, Math.round(refRelics * 0.03)) + (bestLife.hasWill4 ? Math.max(4, Math.round(refRelics * 0.02)) : 0);
            const rGain = Math.min(relicCap, Math.round(safeMulCap(baseR, (1 + getArtSum('lifeRelicSynergy')) * awLifeRelic * bestLife.lifeRewardMult * apMults.lifeRewardFinalMult * agLifeRelic, 1e292)));
            state.game.relics = safeClampNum((state.game.relics || 0) + rGain, 1e292);
            relics = rGain;
          } else {
            relics = 0;
          }
        } else {
          if (bestLife.hasWill4 && (reason.includes('復盤') || reason.includes('懸賞'))) relics += 4;
          if (relics > 0) {
            const rGain = Math.round(safeMulCap(relics, (1 + getArtSum('lifeRelicSynergy')) * awLifeRelic * bestLife.lifeRewardMult * apMults.lifeRewardFinalMult * agLifeRelic, 1e292));
            state.game.relics = safeClampNum((state.game.relics || 0) + rGain, 1e292);
            relics = rGain;
          }
        }
      } else {
        relics = 0; // Relics unlock after 1st Prestige!
      }
      if (scaledGold > 0 || chests > 0 || relics > 0) {
        state.activityLog.unshift({ id: uid('act'), date: getTodayStr(), time: new Date().toTimeString().slice(0, 5), reason: reason || '自律獎勵', gold: scaledGold, chests, relics });
        if (state.activityLog.length > 80) state.activityLog.pop();
      }
      checkTitleUnlocks();
      saveState();
      updateHUD();
      const parts = [];
      if (scaledGold > 0) parts.push(`+${fmtNum(scaledGold)} G`);
      if (manaGain > 0 && !triggeredFuryMsg) parts.push(`+${manaGain} MP`);
      if (chests > 0) parts.push(`+${chests} 寶箱`);
      if (relics > 0) parts.push(`+${fmtNum(relics)} 聖物點`);
      if (parts.length || triggeredFuryMsg) showToast(`${reason ? reason + ' · ' : ''}${parts.join(' ')}${triggeredFuryMsg}`, (chests > 0 || triggeredFuryMsg) ? 'gold' : 'reward');
    }

    function ensureAchievementsState() {
      if (!state.achievements || typeof state.achievements !== 'object') state.achievements = { unlocked: {} };
      if (!state.achievements.unlocked || typeof state.achievements.unlocked !== 'object') state.achievements.unlocked = {};
      return state.achievements;
    }
    function getAchievementBonusSummary() {
      return _cached('achBonusSum', String(_perfCacheEpoch), 500, () => {
        const ach = ensureAchievementsState();
        let dmgTiers = 0, goldTiers = 0, totalTiers = 0;
        ACHIEVEMENTS_CATALOG.forEach(a => {
          totalTiers += a.tiers.length;
          const done = Number(ach.unlocked[a.id] || 0);
          if (a.bonusType === 'dmg') dmgTiers += done;
          else goldTiers += done;
        });
        return {
          dmgTiers,
          goldTiers,
          unlockedTiers: dmgTiers + goldTiers,
          totalTiers,
          dmgMult: 1 + dmgTiers * 0.02,
          goldMult: 1 + goldTiers * 0.02
        };
      });
    }
    function formatAchRewardText(r) {
      const parts = [];
      if (r.chests) parts.push(`${r.chests} 寶箱`);
      if (r.relics) parts.push(`${r.relics} 聖物點`);
      if (r.sp) parts.push(`${r.sp} SP`);
      if (r.ap) parts.push(`${r.ap} AP`);
      return parts.join(' ＋ ');
    }
    let _lastAchCheckTs = 0;
    const _notifiedAchLevels = {};
    function getClaimableAchievements() {
      const ach = ensureAchievementsState();
      let totalClaimable = 0;
      const byId = {};
      ACHIEVEMENTS_CATALOG.forEach(a => {
        const curProg = a.progress(state);
        const claimed = Number(ach.unlocked[a.id] || 0);
        let readyCount = 0;
        while (claimed + readyCount < a.tiers.length && curProg >= a.tiers[claimed + readyCount].target) {
          readyCount++;
        }
        if (readyCount > 0) {
          byId[a.id] = { readyCount, curProg, claimed };
          totalClaimable += readyCount;
        }
      });
      return { totalClaimable, byId };
    }
    let _lastAchBadgeTs = 0;
    function updateAchBadges() {
      _lastAchBadgeTs = Date.now();
      const { totalClaimable } = getClaimableAchievements();
      const discPending = (typeof getPendingDisciplineMilestones === 'function')
        ? (getPendingDisciplineMilestones().count || 0)
        : 0;
      const totalBadge = totalClaimable + discPending;
      ['sidebar-ach-badge', 'header-ach-badge'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (totalBadge > 0) {
          el.textContent = totalBadge > 99 ? '99+' : String(totalBadge);
          el.classList.remove('hidden');
        } else {
          el.classList.add('hidden');
        }
      });
    }
    function checkAchievements(force = false) {
      const now = Date.now();
      if (!force && now - _lastAchCheckTs < 1200) return 0;
      _lastAchCheckTs = now;
      const { totalClaimable, byId } = getClaimableAchievements();
      if (!force) {
        ACHIEVEMENTS_CATALOG.forEach(a => {
          const info = byId[a.id];
          if (!info) return;
          const highestReady = info.claimed + info.readyCount;
          if ((_notifiedAchLevels[a.id] || info.claimed) < highestReady) {
            _notifiedAchLevels[a.id] = highestReady;
            const style = ACH_TIER_STYLES[Math.min(highestReady - 1, ACH_TIER_STYLES.length - 1)];
            showToast(`成就已達成！【${a.name} · ${style.label}】點左上角自律徽章前往「成就系統」領取獎勵！`, 'gold');
          }
        });
      }
      updateAchBadges();
      return totalClaimable;
    }
    function openAchRewardModal(claimedEntries, totals) {
      const bonusParts = [];
      if (totals.dmgTiers > 0) bonusParts.push(`<span class="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 font-bold text-xs">全隊傷害 +${totals.dmgTiers * 2}%</span>`);
      if (totals.goldTiers > 0) bonusParts.push(`<span class="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 font-bold text-xs">金幣掉落 +${totals.goldTiers * 2}%</span>`);
      const rewardTiles = [];
      if (totals.chests > 0) rewardTiles.push(`<div class="p-3 rounded-xl bg-orange-500/20 border border-orange-500/55 text-center"><div class="text-[11px] text-orange-200">裝備寶箱</div><div class="text-xl font-extrabold font-mono text-white mt-0.5">+${totals.chests}</div></div>`);
      if (totals.relics > 0) rewardTiles.push(`<div class="p-3 rounded-xl bg-violet-500/15 border border-violet-400/45 text-center"><div class="text-[11px] text-violet-300">聖物點</div><div class="text-xl font-extrabold font-mono text-white mt-0.5">+${fmtNum(totals.relics)}</div></div>`);
      if (totals.sp > 0) rewardTiles.push(`<div class="p-3 rounded-xl bg-indigo-500/15 border border-indigo-400/45 text-center"><div class="text-[11px] text-indigo-300">天賦點 (SP)</div><div class="text-xl font-extrabold font-mono text-white mt-0.5">+${totals.sp}</div></div>`);
      if (totals.ap > 0) rewardTiles.push(`<div class="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-center"><div class="text-[11px] text-emerald-200">自律點 (AP)</div><div class="text-xl font-extrabold font-mono text-white mt-0.5">+${totals.ap}</div></div>`);

      openModal(`
        <div class="text-center space-y-3.5 py-1">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-300 to-cyan-400 shadow-lg shadow-amber-500/30 text-obsidian-950 text-2xl font-black mx-auto">🏆</div>
          <div>
            <div class="text-[11px] font-bold tracking-widest uppercase text-amber-300">Achievement Unlocked</div>
            <h3 class="text-xl font-extrabold text-white mt-0.5">成就獎勵入帳！</h3>
            <p class="text-xs text-slate-400 mt-1">本次共領取 <span class="text-amber-300 font-bold">${totals.totalCount} 階</span> 成就里程碑</p>
          </div>
          ${rewardTiles.length > 0 ? `<div class="grid ${rewardTiles.length >= 3 ? 'grid-cols-2 sm:grid-cols-4' : rewardTiles.length === 2 ? 'grid-cols-2' : 'grid-cols-1'} gap-2">${rewardTiles.join('')}</div>` : ''}
          ${bonusParts.length > 0 ? `<div class="flex flex-wrap items-center justify-center gap-2 pt-0.5">${bonusParts.join('')}</div>` : ''}
          <div class="text-left space-y-1.5 max-h-52 overflow-y-auto pr-1 pt-2 border-t border-slate-800">
            ${claimedEntries.map(e => `
              <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-amber-400/35 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${e.style.cls}">${e.style.label}</span>
                    <span class="font-bold text-xs text-white truncate">${esc(e.name)}</span>
                  </div>
                  <div class="text-[10px] text-slate-400 mt-0.5">${esc(e.desc)}（達 ${fmtNum(e.curProg)} ${esc(e.unit)}）</div>
                </div>
                <span class="text-[10px] font-bold text-amber-300 shrink-0">${esc(e.rewardText)}</span>
              </div>
            `).join('')}
          </div>
          <button onclick="setTitlesModalTab('achievements')" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:from-amber-300 hover:to-yellow-200 text-obsidian-950 font-extrabold text-sm shadow-lg transition">收下獎勵・返回成就</button>
        </div>
      `);
    }
    function claimAchievement(achId) {
      const a = ACHIEVEMENTS_CATALOG.find(x => x.id === achId);
      if (!a) return;
      const ach = ensureAchievementsState();
      const curProg = a.progress(state);
      const startLv = Number(ach.unlocked[a.id] || 0);
      let nextLv = startLv;
      const totals = { chests: 0, relics: 0, sp: 0, ap: 0, dmgTiers: 0, goldTiers: 0, totalCount: 0 };
      const claimedEntries = [];
      while (nextLv < a.tiers.length && curProg >= a.tiers[nextLv].target) {
        const t = a.tiers[nextLv];
        if (t.chests) { state.game.chests = (state.game.chests || 0) + t.chests; totals.chests += t.chests; }
        if (t.relics) { state.game.relics = (state.game.relics || 0) + t.relics; totals.relics += t.relics; }
        if (t.sp) { state.game.skillPointsEarned = (state.game.skillPointsEarned || 0) + t.sp; totals.sp += t.sp; }
        if (t.ap) { state.game.apEarned = (state.game.apEarned || 0) + t.ap; totals.ap += t.ap; }
        if (a.bonusType === 'dmg') totals.dmgTiers++; else totals.goldTiers++;
        const style = ACH_TIER_STYLES[Math.min(nextLv, ACH_TIER_STYLES.length - 1)];
        claimedEntries.push({ name: a.name, desc: a.desc, unit: a.unit, curProg, style, rewardText: formatAchRewardText(t) });
        nextLv++; totals.totalCount++;
      }
      if (totals.totalCount === 0) return;
      ach.unlocked[a.id] = nextLv;
      _notifiedAchLevels[a.id] = nextLv;
      if (typeof playSfx === 'function') playSfx('levelup');
      if (typeof launchConfetti === 'function') launchConfetti();
      saveState();
      updateHUD(true);
      openAchRewardModal(claimedEntries, totals);
    }
    function claimAllAchievements() {
      const ach = ensureAchievementsState();
      const totals = { chests: 0, relics: 0, sp: 0, ap: 0, dmgTiers: 0, goldTiers: 0, totalCount: 0 };
      const claimedEntries = [];
      ACHIEVEMENTS_CATALOG.forEach(a => {
        const curProg = a.progress(state);
        const startLv = Number(ach.unlocked[a.id] || 0);
        let nextLv = startLv;
        while (nextLv < a.tiers.length && curProg >= a.tiers[nextLv].target) {
          const t = a.tiers[nextLv];
          if (t.chests) { state.game.chests = (state.game.chests || 0) + t.chests; totals.chests += t.chests; }
          if (t.relics) { state.game.relics = (state.game.relics || 0) + t.relics; totals.relics += t.relics; }
          if (t.sp) { state.game.skillPointsEarned = (state.game.skillPointsEarned || 0) + t.sp; totals.sp += t.sp; }
          if (t.ap) { state.game.apEarned = (state.game.apEarned || 0) + t.ap; totals.ap += t.ap; }
          if (a.bonusType === 'dmg') totals.dmgTiers++; else totals.goldTiers++;
          const style = ACH_TIER_STYLES[Math.min(nextLv, ACH_TIER_STYLES.length - 1)];
          claimedEntries.push({ name: a.name, desc: a.desc, unit: a.unit, curProg, style, rewardText: formatAchRewardText(t) });
          nextLv++; totals.totalCount++;
        }
        if (nextLv > startLv) {
          ach.unlocked[a.id] = nextLv;
          _notifiedAchLevels[a.id] = nextLv;
        }
      });
      if (totals.totalCount === 0) return;
      if (typeof playSfx === 'function') playSfx('levelup');
      if (typeof launchConfetti === 'function') launchConfetti();
      saveState();
      updateHUD(true);
      openAchRewardModal(claimedEntries, totals);
    }
    function checkTitleUnlocks() {
      TITLES_CATALOG.forEach(t => {
        if (!state.player.unlockedTitles.includes(t.id) && t.check(state)) {
          state.player.unlockedTitles.push(t.id);
          showToast(`解鎖榮譽稱號：「${t.name}」！`, 'gold');
        }
      });
      checkAchievements(false);
    }
    function getEquippedTitleObj() { return TITLES_CATALOG.find(t => t.id === state.player.equippedTitle) || TITLES_CATALOG[0]; }
    function calcHabitStreak(habit) {
      let streak = 0; const d = new Date();
      if (!habit.logs[getTodayStr()]) d.setDate(d.getDate() - 1);
      for (let i = 0; i < 365; i++) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (habit.logs[key]) { streak++; d.setDate(d.getDate() - 1); } else break;
      }
      return streak;
    }

