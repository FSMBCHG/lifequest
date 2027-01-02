
    function calcArtifactEffectValue(art, lv) {
      const safeLv = Math.min(getArtifactMaxLv(art), Math.max(0, lv || 0));
      const ocMult = getArtifactOverdriveSingleMult(getArtifactOverdriveLv(art && art.id));
      const lin = safeLv * art.perLv * ocMult;
      if (art && !(art.maxLv > 0) && safeLv > 60) {
        const over = safeLv - 60;
        const isRelicArt = art.id === 'art_18';
        const resBase = isRelicArt ? 1.008 : 1.022;
        const resCapLg = isRelicArt ? 25 : 60;
        const resMult = Math.pow(10, Math.min(resCapLg, over * Math.log10(resBase)));
        return safeMulCap(lin, resMult, 1e80);
      }
      return lin;
    }

    function getTrialBreakerBossBonus(lvOverride = null) {
      const art = ARTIFACT_CATALOG.find(a => a.id === 'art_27');
      if (!art) return 0;
      const rawLv = lvOverride !== null ? lvOverride : ((state && state.game && state.game.artifacts && state.game.artifacts.art_27) || 0);
      const safeLv = Math.min(getArtifactMaxLv(art), Math.max(0, rawLv || 0));
      if (safeLv <= 0) return 0;
      const ocMult = getArtifactOverdriveSingleMult(getArtifactOverdriveLv('art_27'));
      return safeLv * (art.bossPerLv || 0.10) * ocMult;
    }

    function getTrialBreakerBossMult() {
      return safeClampNum(1 + getTrialBreakerBossBonus(), 1e40);
    }

    function formatArtifactCurrentBonus(art, lv) {
      const val = calcArtifactEffectValue(art, lv);
      if (art.effect === 'trialBreaker') {
        const bossVal = getTrialBreakerBossBonus(lv);
        const riftPct = val * 100;
        const riftTxt = Math.abs(riftPct - Math.round(riftPct)) < 0.05 ? fmtNum(Math.round(riftPct)) : riftPct.toFixed(1);
        const bossTxt = bossVal >= 100 ? fmtMultCompact(1 + bossVal) : `+${fmtNum(Math.round(bossVal * 100))}%`;
        return `目前 裂隙 +${riftTxt}%/層 · 全頭目破界 ${bossTxt}`;
      }
      if (art.effect === 'overclockDur') { const lv = Math.round(val / 3); return `目前 居合 -${Number((lv * 0.6).toFixed(1))}s · 雙技 +${Math.round(val)}s`; }
      if (art.effect === 'bossTime') return `目前 +${Math.round(val)} 秒`;
      if (art.effect === 'costDown' || art.effect === 'cdr' || art.effect === 'mobHpDown') return `目前 -${(val * 100).toFixed(1)}%`;
      if (['critChance', 'doubleSlash', 'stageSkip', 'jackpot', 'bonusChest'].includes(art.effect)) return `目前 +${(val * 100).toFixed(1)}%`;
      if (art.effect === 'streakSynergy') return `目前 +${(val * 100).toFixed(1)}%/天`;
      if (val >= 100) return `目前 ${fmtMultCompact(1 + val)}`;
      return `目前 +${fmtNum(Math.round(val * 100))}%`;
    }

    function _getArtSumMap() {
      return _cached('artSumMap', String(_perfCacheEpoch), 500, () => {
        const map = Object.create(null);
        const arts = (state && state.game && state.game.artifacts) || {};
        ARTIFACT_CATALOG.forEach(a => {
          const lv = arts[a.id] || 0;
          if (lv <= 0) return;
          map[a.effect] = safeClampNum((map[a.effect] || 0) + calcArtifactEffectValue(a, lv), 1e80);
        });
        return map;
      });
    }
    function getArtSum(effect) {
      return _getArtSumMap()[effect] || 0;
    }

    function getSkillNodeVal(sk, lv, isSecond = false) {
      if (lv <= 0) return 0;
      const b1 = isSecond ? (sk.base2 || 0) : (sk.base1 || 0);
      const pl = isSecond ? (sk.perLv2 || 0) : (sk.perLv || 0);
      const lb = isSecond ? (sk.lateBonus2 || 0) : (sk.lateBonus || 0);
      return b1 + (lv - 1) * pl + (lv >= 7 ? (lv - 6) * lb : 0);
    }

    function getSkillUpgradeCost(sk, currentLv) {
      if (sk.fixedCost) return sk.fixedCost;
      let base = 1;
      if (sk.tier === 1) base = 1 + Math.floor(currentLv / 2);
      else if (sk.tier === 2) base = currentLv === 0 ? 2 : (1 + currentLv);
      else if (sk.tier === 3) base = 3 + Math.floor(currentLv * 1.6);
      else base = 5 + Math.floor(currentLv * 2.4 + currentLv * currentLv * 0.2);
      return sk.currency === 'ap' ? Math.ceil(base * 1.5) : base;
    }

    function getSkillNodeSpent(sk, lv) {
      let sum = 0;
      for (let i = 0; i < lv; i++) sum += getSkillUpgradeCost(sk, i);
      return sum;
    }

    function getBranchSpentPoints(branch) {
      return SKILL_TREE_CATALOG.filter(s => s.branch === branch)
        .reduce((sum, s) => sum + getSkillNodeSpent(s, state.game.skillsTree[s.id] || 0), 0);
    }

    function _getSkillTreeSumMap() {
      return _cached('skillTreeSumMap', String(_perfCacheEpoch), 500, () => {
        const map = Object.create(null);
        const st = (state && state.game && state.game.skillsTree) || {};
        SKILL_TREE_CATALOG.forEach(sk => {
          const lv = st[sk.id] || 0;
          if (lv <= 0) return;
          if (sk.effect) map[sk.effect] = (map[sk.effect] || 0) + getSkillNodeVal(sk, lv, false);
          if (sk.effect2) map[sk.effect2] = (map[sk.effect2] || 0) + getSkillNodeVal(sk, lv, true);
          if (sk.id === 'sk_d4') map.bonusChest = (map.bonusChest || 0) + lv * 0.025;
        });
        return map;
      });
    }
    function getSkillTreeSum(effect) {
      return _getSkillTreeSumMap()[effect] || 0;
    }

    function _calcInfPowMult(lv, linRate, pwr, piv, cap) {
      if (lv <= 0) return 1;
      const lg = Math.log10(1 + linRate * lv) + pwr * Math.log10(1 + lv / piv);
      return Math.pow(10, Math.min(Math.log10(cap), lg));
    }

    function _calcInfApPowMult(lv, linRate, expBase, cap) {
      if (lv <= 0) return 1;
      const lg = Math.log10(1 + linRate * lv)
        + Math.min(lv, 250) * Math.log10(expBase)
        + 1.2 * Math.log10(1 + Math.max(0, lv - 250) / 40);
      return Math.pow(10, Math.min(Math.log10(cap), lg));
    }

    function calcOverflowSkillNodeMults(skId, lv) {
      const l = Math.max(0, Math.floor(Number(lv) || 0));
      if (skId === 'sk_inf_sp') {
        return { dmg: _calcInfPowMult(l, 0.20, 0.75, 25, 1e35) };
      }
      if (skId === 'sk_d6') {
        return {
          dmg: _calcInfPowMult(l, 0.25, 0.75, 25, 1e35),
          relic: _calcInfPowMult(l, 0.15, 0.65, 30, 1e25)
        };
      }
      if (skId === 'sk_inf_looter') {
        return {
          gold: _calcInfPowMult(l, 0.25, 0.65, 25, 1e30),
          relic: _calcInfPowMult(l, 0.15, 0.65, 30, 1e25)
        };
      }
      if (skId === 'sk_inf_ap') {
        return {
          dmg: _calcInfApPowMult(l, 0.12, 1.028, 1e30),
          relic: _calcInfApPowMult(l, 0.10, 1.022, 1e20)
        };
      }
      return { dmg: 1, gold: 1, relic: 1 };
    }

    function getOverflowSkillMults() {
      return _cached('overflowSkillMults', String(_perfCacheEpoch), 500, () => {
        const t = (state && state.game && state.game.skillsTree) ? state.game.skillsTree : {};
        const infSp = calcOverflowSkillNodeMults('sk_inf_sp', t.sk_inf_sp || 0);
        const d6 = calcOverflowSkillNodeMults('sk_d6', t.sk_d6 || 0);
        const loot = calcOverflowSkillNodeMults('sk_inf_looter', t.sk_inf_looter || 0);
        const apInf = calcOverflowSkillNodeMults('sk_inf_ap', t.sk_inf_ap || 0);
        return {
          infSpDmgMult: infSp.dmg,
          d6DmgFullMult: d6.dmg,
          d6RelicFullMult: d6.relic,
          infLooterGoldMult: loot.gold,
          infLooterRelicMult: loot.relic,
          infApDmgMult: apInf.dmg,
          infApRelicMult: apInf.relic
        };
      });
    }

    function getApIndependentMults() {
      return _cached('apIndepMults', String(_perfCacheEpoch), 500, () => {
        const t = (state && state.game && state.game.skillsTree) ? state.game.skillsTree : {};
        const getVal = (id, isSecond = false) => {
          const sk = SKILL_TREE_CATALOG.find(s => s.id === id);
          const lv = t[id] || 0;
          return (sk && lv > 0) ? getSkillNodeVal(sk, lv, isSecond) : 0;
        };
        const d1Lv = t.sk_d1 || 0;
        const d4Lv = t.sk_d4 || 0;
        const lifeRewardFinalMult = 1 + getVal('sk_d1', false);
        const d1Lv15Mult = d1Lv >= 15 ? 1.35 : 1.0;
        const offlineFinalMult = 1 + getVal('sk_d2', true);
        const streakFinalMult = 1 + getVal('sk_d3', false);
        const abyssDustFinalMult = 1 + getVal('sk_d4', false);
        const goldFinalMult = 1 + getVal('sk_d4', true);
        const bonusChest = d4Lv * 0.025;
        const d5DmgMult = 1 + getVal('sk_d5', false);
        const d5RelicMult = 1 + getVal('sk_d5', true);
        const prestigeSpFinalMult = 1 + getVal('sk_d_t4', false);
        const dT4DmgMult = 1 + getVal('sk_d_t4', true);
        const ovSkill = getOverflowSkillMults();
        const infApDmgMult = ovSkill.infApDmgMult;
        const infApRelicMult = ovSkill.infApRelicMult;
        const apAllFinalDmgMult = safeMulCap(d1Lv15Mult * d5DmgMult * dT4DmgMult, infApDmgMult, 1e40);
        const apRelicFinalMult = safeMulCap(d5RelicMult, infApRelicMult, 1e30);
        return {
          lifeRewardFinalMult,
          d1Lv15Mult,
          offlineFinalMult,
          streakFinalMult,
          abyssDustFinalMult,
          goldFinalMult,
          bonusChest,
          d5DmgMult,
          d5RelicMult,
          prestigeSpFinalMult,
          dT4DmgMult,
          infApDmgMult,
          infApRelicMult,
          apAllFinalDmgMult,
          apRelicFinalMult,
          relicFinalMult: apRelicFinalMult
        };
      });
    }

    // =========================================================================
    // DISCIPLINE RANK (自律共鳴等級 — Compounding Cheat Perks from All Life Modules)
    // =========================================================================
    const DISCIPLINE_TIERS = [
      { minRank: 300, name: '超越律法者', cls: 'bg-gradient-to-r from-amber-400/30 via-fuchsia-400/30 to-cyan-400/30 text-amber-100 border-amber-300/80', bar: 'from-amber-400 via-fuchsia-400 to-cyan-300', badge: '👑' },
      { minRank: 160, name: '永恆共鳴者', cls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/70', bar: 'from-fuchsia-500 via-violet-400 to-cyan-400', badge: '✦' },
      { minRank: 80,  name: '星界自律師', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/65', bar: 'from-amber-500 via-yellow-300 to-emerald-400', badge: '◈' },
      { minRank: 30,  name: '鋼鐵核心',   cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60', bar: 'from-cyan-500 to-emerald-400', badge: '⚡' },
      { minRank: 10,  name: '霓虹行者',   cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/55', bar: 'from-emerald-500 to-teal-300', badge: '🌿' },
      { minRank: 1,   name: '見習自律者', cls: 'bg-slate-800/90 text-slate-200 border-slate-600/70', bar: 'from-teal-500 to-cyan-400', badge: '🌱' }
    ];

    const DISCIPLINE_PERK_DEFS = [
      { rank: 5,  key: 'cdCut60',      name: '極速刷新外掛', desc: '每次生活紀錄縮減主動技能剩餘冷卻強化為 -60%' },
      { rank: 10, key: 'bossSlayer',   name: '自律屠王外掛', desc: '超載或狂暴期間，對魔王／試煉王／深淵裂隙傷害額外獨立翻倍，且王戰時限 +15 秒' },
      { rank: 20, key: 'offlineCheat', name: '現實放置外掛', desc: '當日完成 ≥3 項生活紀錄時，離線自動巡航效率額外獨立 ×2.5' },
      { rank: 35, key: 'abyssMaster',  name: '深淵主宰外掛', desc: '深淵裂隙常駐全傷獨立翻倍，且虛空星塵獲取獨立 ×1.5' },
      { rank: 50, key: 'lifeDomain',   name: '雙倍自律領域', desc: '超載或狂暴期間怪物金幣獨立翻倍、主動技持續 +10 秒；四大連勝與共振加成再獨立 ×1.5' }
    ];

    let _pendingEngineWarnModal = false;

    function ensureDisciplineState() {
      if (!state || !state.game) return { exp: 0, rank: 1, claimedMilestoneRank: 0, dailyExpTracker: {}, expCurveV: 10, lastEngineWarnDate: '' };
      if (!state.game.discipline || typeof state.game.discipline !== 'object') {
        state.game.discipline = { exp: 0, rank: 1, claimedMilestoneRank: 0, dailyExpTracker: {}, expCurveV: 10, lastEngineWarnDate: '' };
      }
      const d = state.game.discipline;
      if (typeof d.exp !== 'number' || !isFinite(d.exp) || d.exp < 0) d.exp = 0;
      if (typeof d.rank !== 'number' || !isFinite(d.rank) || d.rank < 1) d.rank = 1;
      if (typeof d.claimedMilestoneRank !== 'number' || !isFinite(d.claimedMilestoneRank) || d.claimedMilestoneRank < 0) d.claimedMilestoneRank = 0;
      if (!d.dailyExpTracker || typeof d.dailyExpTracker !== 'object') d.dailyExpTracker = {};
      if (typeof d.lastEngineWarnDate !== 'string') d.lastEngineWarnDate = '';
      return d;
    }

    function getLifeModulesInfoForDate(ds) {
      const doneKeys = new Set();
      if (!state || !ds) return { count: 0, doneKeys };
      const d = (state.game && state.game.discipline) || {};
      const trk = (d.dailyExpTracker && d.dailyExpTracker[ds]) || {};
      const waterGoal = (state.settings && Number(state.settings.waterGoal)) || 2000;
      if ((state.waterLogs && Number(state.waterLogs[ds] || 0) >= waterGoal) || trk.water_goal > 0) doneKeys.add('water');
      if ((state.meals || []).some(m => m && m.date === ds) || trk.meal > 0) doneKeys.add('diet');
      if ((state.weights || []).some(w => w && w.date === ds) || trk.weight > 0) doneKeys.add('weight');
      if ((state.workouts || []).some(w => w && w.date === ds) || trk.workout > 0) doneKeys.add('workout');
      if ((state.habits || []).some(h => h && h.logs && h.logs[ds]) || trk.habit > 0) doneKeys.add('habits');
      if ((trk.goal_adv > 0 || trk.goal_done > 0) || (state.shortGoals || []).some(g => g && (g.lastProgressDate === ds || g.completedDate === ds))) doneKeys.add('goals');
      if ((state.transactions || []).some(t => t && t.date === ds) || !!(state.noSpendDates && state.noSpendDates[ds]) || trk.tx > 0) doneKeys.add('finance');
      if ((trk.cool_add > 0 || trk.cool_abandoned > 0 || trk.cool_purchased > 0) || (state.coolingItems || []).some(c => c && (c.createdDate === ds || c.decidedDate === ds))) doneKeys.add('cooling');
      if ((state.journals || []).some(j => j && j.date === ds) || trk.journal > 0) doneKeys.add('journal');
      return { count: doneKeys.size, doneKeys };
    }

    function getLifeModulesCountForDate(ds) {
      return getLifeModulesInfoForDate(ds).count;
    }

    function getDisciplineEngineHeat(todayStr = null) {
      const curToday = typeof getTodayStr === 'function' ? getTodayStr() : '';
      const today = todayStr || curToday;
      const useCache = !todayStr || todayStr === curToday;
      const compute = () => {
        const d = ensureDisciplineState();
        const todayInfo = getLifeModulesInfoForDate(today);
        const todayModules = todayInfo.count;
        const neededToday = Math.max(0, 2 - todayModules);
        const quickCandidates = [
          { key: 'water', icon: '💧', label: '飲水達標', tab: 'health', subtab: 'water_diet' },
          { key: 'diet', icon: '🍱', label: '飲食紀錄', tab: 'health', subtab: 'water_diet' },
          { key: 'workout', icon: '🔥', label: '運動打卡', tab: 'health', subtab: 'workout' },
          { key: 'habits', icon: '✅', label: '習慣打卡', tab: 'habits', subtab: 'habits' },
          { key: 'finance', icon: '💰', label: '記帳／零消費', tab: 'finance', subtab: 'tx' },
          { key: 'journal', icon: '📖', label: '每日日記', tab: 'review', subtab: null }
        ];
        const missingModules = quickCandidates.filter(c => !todayInfo.doneKeys.has(c.key)).slice(0, 4);

        if (!today || typeof shiftDateStr !== 'function') {
          return { heat: 1.0, heatPct: 100, status: 'full', idleDays: 0, todayModules, neededToday, lastQualifiedDate: today, needsWarning: false, missingModules };
        }

        let lastQualifiedDate = null;
        let idleDays = 30;
        let hasEarlierAnyModule = false;
        for (let off = 0; off <= 30; off++) {
          const ds = off === 0 ? today : shiftDateStr(today, -off);
          const cnt = off === 0 ? todayModules : getLifeModulesCountForDate(ds);
          if (off >= 1 && cnt >= 1) hasEarlierAnyModule = true;
          if (cnt >= 2) {
            lastQualifiedDate = ds;
            idleDays = off;
            break;
          }
        }

        if (!lastQualifiedDate && !hasEarlierAnyModule) {
          const hasTrackerBefore = Object.keys(d.dailyExpTracker || {}).some(ds => ds && ds < today);
          const hasWaterBefore = Object.keys(state.waterLogs || {}).some(ds => ds && ds < today && Number(state.waterLogs[ds] || 0) > 0);
          const hasNoSpendBefore = Object.keys(state.noSpendDates || {}).some(ds => ds && ds < today && !!state.noSpendDates[ds]);
          const hasArrBefore = (arr, fn) => Array.isArray(arr) && arr.some(item => item && fn(item));
          hasEarlierAnyModule = hasTrackerBefore || hasWaterBefore || hasNoSpendBefore
            || hasArrBefore(state.meals, m => m.date && m.date < today)
            || hasArrBefore(state.weights, w => w.date && w.date < today)
            || hasArrBefore(state.workouts, w => w.date && w.date < today)
            || hasArrBefore(state.transactions, t => t.date && t.date < today)
            || hasArrBefore(state.journals, j => j.date && j.date < today)
            || hasArrBefore(state.coolingItems, c => (c.createdDate && c.createdDate < today) || (c.decidedDate && c.decidedDate < today))
            || hasArrBefore(state.shortGoals, g => (g.lastProgressDate && g.lastProgressDate < today) || (g.completedDate && g.completedDate < today))
            || hasArrBefore(state.habits, h => h.logs && Object.keys(h.logs).some(ds => ds && ds < today && h.logs[ds]));
        }

        if (!lastQualifiedDate && !hasEarlierAnyModule) {
          return { heat: 1.0, heatPct: 100, status: 'fresh', idleDays: 0, todayModules, neededToday, lastQualifiedDate: null, needsWarning: false, missingModules };
        }

        let heat = 1.0, status = 'full', needsWarning = false;
        if (idleDays === 0) {
          heat = 1.0; status = 'full';
        } else if (idleDays === 1) {
          heat = 1.0; status = 'grace1';
        } else if (idleDays === 2) {
          heat = 1.0; status = 'grace2'; needsWarning = true;
        } else if (idleDays === 3) {
          heat = 0.50; status = 'cool1'; needsWarning = true;
        } else if (idleDays === 4) {
          heat = 0.25; status = 'cool2'; needsWarning = true;
        } else {
          heat = 0.10; status = 'dormant'; needsWarning = true;
        }
        return {
          heat,
          heatPct: Math.round(heat * 100),
          status,
          idleDays,
          todayModules,
          neededToday,
          lastQualifiedDate,
          needsWarning,
          missingModules
        };
      };
      return useCache ? _cached('discHeat', _getLifeCacheKey(), 2000, compute) : compute();
    }

    function getDisciplineTierInfo(rank = null) {
      const r = rank !== null ? Math.max(1, Math.floor(Number(rank) || 1)) : ensureDisciplineState().rank;
      return DISCIPLINE_TIERS.find(t => r >= t.minRank) || DISCIPLINE_TIERS[DISCIPLINE_TIERS.length - 1];
    }

    function getDisciplineDamageLog10(rank = null, heatOverride = null) {
      const r = rank !== null ? Math.max(1, Math.floor(Number(rank) || 1)) : ensureDisciplineState().rank;
      const h = heatOverride !== null ? Math.max(0, Math.min(1, Number(heatOverride))) : getDisciplineEngineHeat().heat;
      return Math.min(140, Math.max(0, r - 1) * 0.36) * h;
    }

    function getDisciplineDamageMult(rank = null, heatOverride = null) {
      const lg = getDisciplineDamageLog10(rank, heatOverride);
      return Math.pow(10, Math.min(140, Math.max(0, lg)));
    }

    function getDisciplineGoldLog10(rank = null, heatOverride = null) {
      const r = rank !== null ? Math.max(1, Math.floor(Number(rank) || 1)) : ensureDisciplineState().rank;
      const h = heatOverride !== null ? Math.max(0, Math.min(1, Number(heatOverride))) : getDisciplineEngineHeat().heat;
      return Math.min(100, Math.max(0, r - 1) * 0.25) * h;
    }

    function getDisciplineGoldMult(rank = null, heatOverride = null) {
      const lg = getDisciplineGoldLog10(rank, heatOverride);
      return Math.pow(10, Math.min(100, Math.max(0, lg)));
    }

    function getDisciplineRelicLog10(rank = null, heatOverride = null) {
      const r = rank !== null ? Math.max(1, Math.floor(Number(rank) || 1)) : ensureDisciplineState().rank;
      const h = heatOverride !== null ? Math.max(0, Math.min(1, Number(heatOverride))) : getDisciplineEngineHeat().heat;
      return Math.min(18, Math.max(0, r - 1) * 0.07) * h;
    }

    function getDisciplineRelicMult(rank = null, heatOverride = null) {
      const lg = getDisciplineRelicLog10(rank, heatOverride);
      return Math.pow(10, Math.min(18, Math.max(0, lg)));
    }

    function getDisciplineDustMult(rank = null, heatOverride = null) {
      const r = rank !== null ? Math.max(1, Math.floor(Number(rank) || 1)) : ensureDisciplineState().rank;
      const h = heatOverride !== null ? Math.max(0, Math.min(1, Number(heatOverride))) : getDisciplineEngineHeat().heat;
      return 1 + Math.max(0, r - 1) * 0.12 * h;
    }

    function getDisciplinePowerExp(rank = null, heatOverride = null) {
      const r = rank !== null ? Math.max(1, Math.floor(Number(rank) || 1)) : ensureDisciplineState().rank;
      const h = heatOverride !== null ? Math.max(0, Math.min(1, Number(heatOverride))) : getDisciplineEngineHeat().heat;
      return 1 + Math.min(0.60, Math.floor(Math.max(0, r - 1) / 5) * 0.015) * h;
    }

    function applyDisciplineHyperPower(rawVal, discMult, maxLog10 = 292) {
      const base = Math.max(1, Number(rawVal) || 1);
      if (!isFinite(base)) return Math.pow(10, maxLog10);
      const ocPowBonus = (typeof getArtifactOverdriveMilestones === 'function')
        ? (getArtifactOverdriveMilestones().powerExpBonus || 0)
        : 0;
      const powExp = getDisciplinePowerExp() + ocPowBonus;
      const dMult = Math.max(1, Number(discMult) || 1);
      const dLg = isFinite(dMult) ? Math.log10(dMult) : 140;
      const totalLg = Math.min(maxLog10, Math.log10(base) * powExp + dLg);
      return Math.pow(10, totalLg);
    }

    function getDisciplinePerks(rank = null) {
      const r = rank !== null ? Math.max(1, Math.floor(Number(rank) || 1)) : ensureDisciplineState().rank;
      return {
        rank: r,
        cdCut60: r >= 5,
        bossSlayer: r >= 10,
        offlineCheat: r >= 20,
        abyssMaster: r >= 35,
        lifeDomain: r >= 50
      };
    }

    function getDisciplineBossMult() {
      if (!getDisciplinePerks().bossSlayer) return 1.0;
      const lb = typeof getLifeBuffSummary === 'function' ? getLifeBuffSummary() : null;
      return (lb && lb.anyBoostActive) ? 2.0 : 1.0;
    }

    function getDisciplineBossTimeBonus() {
      if (!getDisciplinePerks().bossSlayer) return 0;
      const lb = typeof getLifeBuffSummary === 'function' ? getLifeBuffSummary() : null;
      return (lb && lb.anyBoostActive) ? 15 : 0;
    }

    function getPendingDisciplineMilestones() {
      const d = ensureDisciplineState();
      const maxMilestone = Math.floor(d.rank / 5) * 5;
      const start = Math.floor((d.claimedMilestoneRank || 0) / 5) * 5 + 5;
      let count = 0, ap = 0, chests = 0, dust = 0;
      const unlockedDust = ((state && state.game && state.game.maxStage) || 1) >= 1000;
      const bestTier = Math.max(1, (state && state.game && state.game.abyssRift && state.game.abyssRift.bestTier) || 1);
      const dustPer10 = (unlockedDust && typeof getRiftDailyRewardPreview === 'function')
        ? Math.max(50, getRiftDailyRewardPreview(bestTier).dust)
        : (unlockedDust ? 50 : 0);
      for (let m = start; m <= maxMilestone; m += 5) {
        count++;
        if (m % 10 === 0) {
          ap += 4;
          chests += 3;
          dust += dustPer10;
        } else {
          ap += 2;
          chests += 2;
        }
      }
      return { count, ap, chests, dust, upToRank: maxMilestone };
    }

    function claimDisciplineMilestones(silent = false) {
      const p = getPendingDisciplineMilestones();
      if (p.count <= 0) return false;
      const d = ensureDisciplineState();
      d.claimedMilestoneRank = p.upToRank;
      state.game.apEarned = (state.game.apEarned || 0) + p.ap;
      state.game.chests = (state.game.chests || 0) + p.chests;
      if (p.dust > 0) state.game.abyssDust = (state.game.abyssDust || 0) + p.dust;
      const parts = [`+${p.ap} AP`, `+${p.chests} 寶箱`];
      if (p.dust > 0) parts.push(`+${fmtNum(p.dust)} 星塵`);
      state.activityLog.unshift({
        id: uid('act'), date: getTodayStr(), time: new Date().toTimeString().slice(0, 5),
        reason: `自律共鳴階級補給（至 Lv.${p.upToRank}）：${parts.join('、')}`,
        gold: 0, chests: p.chests, relics: 0
      });
      if (state.activityLog.length > 80) state.activityLog.pop();
      saveState();
      if (p.upToRank >= 5 && typeof markOnboardingFlag === 'function') markOnboardingFlag('seenDisciplineMilestone');
      updateHUD(true);
      if (!silent) {
        if (typeof playSfx === 'function') playSfx('chest');
        if (state.settings && state.settings.confettiEnabled && typeof launchConfetti === 'function') launchConfetti();
        showToast(`✨ 自律共鳴補給入帳（至 Lv.${p.upToRank}）！${parts.join('、')}`, 'gold');
      }
      return true;
    }

    function grantDisciplineExp(amount, sourceKey, dailyCap = 1) {
      const amt = Math.max(0, Math.round(Number(amount) || 0));
      if (amt <= 0 || !state || !state.game) return false;
      const d = ensureDisciplineState();
      const today = getTodayStr();
      const prevHeat = getDisciplineEngineHeat(today);
      // Prune tracker entries older than 7 days
      const cutoff = shiftDateStr(today, -7);
      Object.keys(d.dailyExpTracker).forEach(k => { if (k < cutoff) delete d.dailyExpTracker[k]; });
      if (!d.dailyExpTracker[today] || typeof d.dailyExpTracker[today] !== 'object') d.dailyExpTracker[today] = {};
      const used = Number(d.dailyExpTracker[today][sourceKey] || 0);
      if (dailyCap > 0 && used >= dailyCap) return false;
      d.dailyExpTracker[today][sourceKey] = used + 1;

      const oldRank = d.rank;
      d.exp += amt;
      let leveled = false;
      while (d.exp >= calcDisciplineExpToNext(d.rank) && d.rank < 9999) {
        d.exp -= calcDisciplineExpToNext(d.rank);
        d.rank++;
        leveled = true;
      }
      invalidatePerfCaches();
      const nextHeat = getDisciplineEngineHeat(today);
      if (prevHeat.heat < 1.0 && nextHeat.heat >= 1.0) {
        if (typeof playSfx === 'function') playSfx('levelup');
        if (state.settings && state.settings.confettiEnabled && typeof launchConfetti === 'function') launchConfetti();
        showToast('🔥 外掛引擎 100% 滿血復活！全部自律倍率瞬間回歸滿載！', 'gold');
      } else if (prevHeat.status === 'grace2' && nextHeat.status === 'full') {
        showToast('🛡️ 今日已達 2 個自律模組，外掛引擎鎖定 100% 滿載！', 'success');
      }
      if (leveled) {
        const tier = getDisciplineTierInfo(d.rank);
        const dmgM = getDisciplineDamageMult(d.rank);
        const goldM = getDisciplineGoldMult(d.rank);
        const pwrE = getDisciplinePowerExp(d.rank);
        const newPerks = DISCIPLINE_PERK_DEFS.filter(pk => oldRank < pk.rank && d.rank >= pk.rank);
        if (typeof playSfx === 'function') playSfx('levelup');
        if (state.settings && state.settings.confettiEnabled && typeof launchConfetti === 'function') launchConfetti();
        const perkMsg = newPerks.length > 0 ? `｜解鎖特權：${newPerks.map(pk => `【${pk.name}】`).join('')}` : '';
        showToast(`🚀 自律共鳴升至 Lv.${d.rank}【${tier.name}】！終傷 ${fmtMultCompact(dmgM)} · 次方 ^${pwrE.toFixed(2)} · 金幣 ${fmtMultCompact(goldM)}${perkMsg}`, 'gold');
        const pending = getPendingDisciplineMilestones();
        if (pending.count > 0 && pending.count <= 2) {
          claimDisciplineMilestones(false);
        }
      }
      if (leveled || prevHeat.status !== nextHeat.status) {
        if (typeof updateAchBadges === 'function') updateAchBadges();
      }
      return true;
    }

    function getEngineHeatBadgeInfo(heatInfo) {
      const h = heatInfo || getDisciplineEngineHeat();
      if (h.status === 'fresh') return { text: h.todayModules > 0 ? `🌱 啟動中 (${h.todayModules}/2)` : '🌱 引擎就緒 (0/2)', cls: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200' };
      if (h.status === 'full') return { text: '🔥 滿載 100%', cls: 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200' };
      if (h.status === 'grace1') return { text: `🟢 寬限第1天 (${h.todayModules}/2)`, cls: 'bg-cyan-500/15 border-cyan-400/45 text-cyan-200' };
      if (h.status === 'grace2') return { text: `⚠️ 寬限最後1天 (${h.todayModules}/2)`, cls: 'bg-amber-500/25 border-amber-400/70 text-amber-200 animate-pulse' };
      if (h.status === 'cool1') return { text: `🧊 降載 50% (${h.todayModules}/2)`, cls: 'bg-rose-500/20 border-rose-400/60 text-rose-200 animate-pulse' };
      if (h.status === 'cool2') return { text: `🧊 降載 25% (${h.todayModules}/2)`, cls: 'bg-rose-600/25 border-rose-400/75 text-rose-100 animate-pulse' };
      return { text: `❄️ 休眠 10% (${h.todayModules}/2)`, cls: 'bg-rose-950/90 border-rose-500/80 text-rose-200 animate-pulse' };
    }

    function openDisciplineEngineWarnModal() {
      const d = ensureDisciplineState();
      const h = getDisciplineEngineHeat();
      const isGrace2 = h.status === 'grace2';
      const cmpHeat = isGrace2 ? 0.50 : h.heat;
      const fullDmgLg = getDisciplineDamageLog10(d.rank, 1.0);
      const cmpDmgLg = getDisciplineDamageLog10(d.rank, cmpHeat);
      const fullPow = getDisciplinePowerExp(d.rank, 1.0);
      const cmpPow = getDisciplinePowerExp(d.rank, cmpHeat);
      const fullGoldM = getDisciplineGoldMult(d.rank, 1.0);
      const cmpGoldM = getDisciplineGoldMult(d.rank, cmpHeat);
      const fullDmgM = Math.pow(10, fullDmgLg);
      const cmpDmgM = Math.pow(10, cmpDmgLg);
      const lostDigits = Math.max(0, fullDmgLg - cmpDmgLg);
      const firstTarget = h.missingModules[0] || { tab: 'health', subtab: 'water_diet' };
      const title = isGrace2 ? '⚠️ 外掛引擎即將降載！寬限期最後 1 天' : (h.status === 'dormant' ? '❄️ 外掛引擎已進入休眠（僅剩 10% 功率）' : `🧊 外掛引擎降載中（目前 ${h.heatPct}% 功率）`);
      const subtitle = isGrace2
        ? `你已連續 2 天未達標；若今日仍未完成 2 個不同生活模組，明日功率將直接腰斬至 50%！`
        : `你已連續 ${h.idleDays} 天未達標，自律外掛大幅折減中；只要今日補齊 2 個不同生活模組，立刻 100% 滿血喚醒！`;
      const jumpButtons = h.missingModules.map(m => {
        const subArg = m.subtab ? `'${m.subtab}'` : 'null';
        return `<button type="button" onclick="closeModal(); goToRewardTarget('${m.tab}', ${subArg})" class="px-2.5 py-2 rounded-xl bg-obsidian-950/90 hover:bg-slate-800 border border-emerald-400/45 text-emerald-200 text-xs font-bold transition">${m.icon} ${esc(m.label)} →</button>`;
      }).join('');
      openModal(`
        <div class="space-y-3.5 max-h-[84vh] overflow-y-auto pr-1">
          <div class="flex items-start justify-between gap-2 pb-2 border-b border-rose-500/40">
            <div>
              <div class="text-[10px] font-black uppercase tracking-widest text-rose-300">Discipline Engine Alert</div>
              <h3 class="text-base font-extrabold text-white mt-0.5">${title}</h3>
              <p class="text-[11px] text-slate-300 mt-1 leading-relaxed">${subtitle}</p>
            </div>
            <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white text-sm px-1">✕</button>
          </div>
          <div class="p-3 rounded-xl bg-rose-950/45 border border-rose-500/50 text-center space-y-1">
            <div class="text-[11px] text-rose-200 font-bold">${isGrace2 ? '明日一旦降載，將直接蒸發' : '與滿載狀態相比，目前正在損失'}</div>
            <div class="text-2xl font-black font-mono text-amber-300">-${lostDigits.toFixed(1)} 個位數終傷</div>
            <div class="text-[10px] text-slate-300">今日進度：<strong class="text-white font-mono">${h.todayModules} / 2</strong> 個不同生活模組（還差 <strong class="text-amber-300 font-mono">${h.neededToday}</strong> 個）</div>
          </div>
          <div class="grid grid-cols-2 gap-2 text-center">
            <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/45 space-y-1">
              <div class="text-[10px] font-bold text-emerald-300">🔥 滿載 100%</div>
              <div class="text-xs font-black font-mono text-white">終傷 ${fmtMultCompact(fullDmgM)}</div>
              <div class="text-[11px] font-mono text-fuchsia-300">次方 ^${fullPow.toFixed(2)}</div>
              <div class="text-[10px] font-mono text-amber-300">金幣 ${fmtMultCompact(fullGoldM)}</div>
            </div>
            <div class="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/60 space-y-1">
              <div class="text-[10px] font-bold text-rose-300">${isGrace2 ? '⚠️ 明日 50%' : `🧊 目前 ${h.heatPct}%`}</div>
              <div class="text-xs font-black font-mono text-rose-200">終傷 ${fmtMultCompact(cmpDmgM)}</div>
              <div class="text-[11px] font-mono text-rose-300/85">次方 ^${cmpPow.toFixed(2)}</div>
              <div class="text-[10px] font-mono text-amber-200/75">金幣 ${fmtMultCompact(cmpGoldM)}</div>
            </div>
          </div>
          ${jumpButtons ? `<div class="space-y-1.5"><div class="text-[11px] font-bold text-slate-300">一鍵補打卡（任選 ${h.neededToday} 項）：</div><div class="grid grid-cols-2 gap-1.5">${jumpButtons}</div></div>` : ''}
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="closeModal(); goToRewardTarget('${firstTarget.tab}', ${firstTarget.subtab ? `'${firstTarget.subtab}'` : 'null'})" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 text-obsidian-950 font-black text-xs shadow-lg">⚡ 立即前往自律滿血喚醒</button>
            <button type="button" onclick="closeModal()" class="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold">稍後</button>
          </div>
        </div>
      `);
    }

    function scheduleDisciplineEngineWarning(force = false) {
      if (!state || !state.game) return false;
      const d = ensureDisciplineState();
      if (d.rank < 2) return false;
      const today = getTodayStr();
      const h = getDisciplineEngineHeat(today);
      if (!h.needsWarning) return false;
      if (!force && d.lastEngineWarnDate === today) return false;
      const root = document.getElementById('modal-root');
      if (root && !root.classList.contains('hidden')) {
        _pendingEngineWarnModal = true;
        return false;
      }
      _pendingEngineWarnModal = false;
      d.lastEngineWarnDate = today;
      saveState();
      openDisciplineEngineWarnModal();
      return true;
    }

    function renderDisciplineRankCardHtml(compact = false) {
      const d = ensureDisciplineState();
      const tier = getDisciplineTierInfo(d.rank);
      const nextExp = calcDisciplineExpToNext(d.rank);
      const pct = Math.min(100, Math.round((d.exp / Math.max(1, nextExp)) * 100));
      const h = getDisciplineEngineHeat();
      const hBadge = getEngineHeatBadgeInfo(h);
      const dmgM = getDisciplineDamageMult(d.rank);
      const goldM = getDisciplineGoldMult(d.rank);
      const relicM = getDisciplineRelicMult(d.rank);
      const pwrE = getDisciplinePowerExp(d.rank);
      const pending = getPendingDisciplineMilestones();
      const unlockedPerks = DISCIPLINE_PERK_DEFS.filter(pk => d.rank >= pk.rank);
      const nextPerk = DISCIPLINE_PERK_DEFS.find(pk => d.rank < pk.rank) || null;
      const cardBorder = h.heat < 1.0 ? 'border-rose-500/55' : (h.status === 'grace2' ? 'border-amber-400/55' : 'border-emerald-500/35');
      return `
        <div class="glass-card rounded-2xl ${compact ? 'p-3' : 'p-3.5 sm:p-4'} ${cardBorder} space-y-2.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <button type="button" onclick="openDisciplineDetailModal()" class="flex items-center gap-2 min-w-0 text-left group">
              <span class="px-2 py-0.5 rounded-lg border text-[10px] font-extrabold shrink-0 ${tier.cls}">${tier.badge} ${tier.name}</span>
              <span class="font-black text-white ${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} font-mono group-hover:text-emerald-300 transition">Lv.${d.rank}</span>
              <span class="text-[10px] text-slate-400 font-mono shrink-0">${d.exp}/${nextExp} EXP</span>
            </button>
            <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
              <button type="button" onclick="${h.needsWarning ? 'openDisciplineEngineWarnModal()' : 'openDisciplineDetailModal()'}" class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold transition ${hBadge.cls}">${hBadge.text}</button>
              ${pending.count > 0 ? `<button type="button" onclick="claimDisciplineMilestones(false); renderCurrentView(); if (currentTab==='battle') renderBattleDrawer();" class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-300 text-obsidian-950 text-[10px] font-black shadow animate-pulse">✨ 領取補給 (${pending.count}階)</button>` : ''}
              <button type="button" onclick="openDisciplineDetailModal()" class="px-2 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-cyan-200 text-[10px] font-bold">特權詳情</button>
              ${infoTipBtn('discipline_engine')}
            </div>
          </div>
          <div class="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
            <div class="h-full rounded-full bg-gradient-to-r ${tier.bar} transition-all duration-300" style="width:${pct}%"></div>
          </div>
          <div class="flex items-center justify-between gap-2 flex-wrap text-[11px]">
            <div class="flex items-center gap-1.5 flex-wrap font-mono font-extrabold">
              <span class="text-rose-300">終傷 ${fmtMultCompact(dmgM)}</span>
              <span class="text-slate-600">·</span>
              <span class="text-fuchsia-300">次方 ^${pwrE.toFixed(2)}</span>
              <span class="text-slate-600">·</span>
              <span class="text-amber-300">金幣 ${fmtMultCompact(goldM)}</span>
              <span class="text-slate-600">·</span>
              <span class="text-violet-300">聖物 ${fmtMultCompact(relicM)}</span>
            </div>
            <div class="text-[10px] text-emerald-300 font-semibold truncate">
              ${unlockedPerks.length > 0 ? `已解鎖 ${unlockedPerks.length}/${DISCIPLINE_PERK_DEFS.length} 特權` : (nextPerk ? `Lv.${nextPerk.rank} 解鎖首項特權` : '')}
            </div>
          </div>
        </div>
      `;
    }

    function renderDisciplineHubBodyHtml() {
      const d = ensureDisciplineState();
      if (typeof markOnboardingFlag === 'function') {
        markOnboardingFlag('seenDisciplineEngine');
        if (d.rank >= 5) markOnboardingFlag('seenDisciplineMilestone');
      }
      const tier = getDisciplineTierInfo(d.rank);
      const nextExp = calcDisciplineExpToNext(d.rank);
      const pct = Math.min(100, Math.round((d.exp / Math.max(1, nextExp)) * 100));
      const h = getDisciplineEngineHeat();
      const hBadge = getEngineHeatBadgeInfo(h);
      const dmgM = getDisciplineDamageMult(d.rank);
      const goldM = getDisciplineGoldMult(d.rank);
      const relicM = getDisciplineRelicMult(d.rank);
      const dustM = getDisciplineDustMult(d.rank);
      const pwrE = getDisciplinePowerExp(d.rank);
      const nextDmgM = getDisciplineDamageMult(d.rank + 1);
      const pending = getPendingDisciplineMilestones();
      const jumpButtons = (h.missingModules || []).map(m => {
        const subArg = m.subtab ? `'${m.subtab}'` : 'null';
        return `<button type="button" onclick="closeModal(); goToRewardTarget('${m.tab}', ${subArg})" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950/90 hover:bg-slate-800 border border-emerald-400/45 text-emerald-200 text-[11px] font-bold transition">${m.icon} ${esc(m.label)} →</button>`;
      }).join('');
      const heatCardHtml = h.needsWarning ? `
        <div class="p-3 rounded-xl border ${h.heat < 1.0 ? 'border-rose-500/70 bg-rose-950/35' : 'border-amber-400/70 bg-amber-950/30'} space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="text-xs font-extrabold ${h.heat < 1.0 ? 'text-rose-200' : 'text-amber-200'}">外掛引擎熱度警示</div>
            <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${hBadge.cls}">${hBadge.text}</span>
          </div>
          <div class="text-[11px] text-slate-200 leading-relaxed">
            ${h.status === 'grace2'
              ? '寬限最後 1 天！今日補滿 <strong class="text-emerald-300">2 個不同生活模組</strong> 即可鎖定 100% 滿載。'
              : `目前僅剩 <strong class="text-rose-300">${h.heatPct}%</strong> 功率，今日補齊 <strong class="text-emerald-300">2 個不同生活模組</strong> 立刻 100% 滿血復活！`}
          </div>
          ${jumpButtons ? `<div class="flex flex-wrap gap-1.5">${jumpButtons}</div>` : ''}
          <button type="button" onclick="openDisciplineEngineWarnModal()" class="px-2.5 py-1.5 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white text-[10px] font-extrabold">⚡ 檢視降載震撼對比</button>
        </div>
      ` : `
        <div class="p-3 rounded-xl bg-obsidian-950/90 border border-cyan-500/35 space-y-1.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="text-xs font-bold text-white">外掛引擎熱度</div>
            <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${hBadge.cls}">${hBadge.text}</span>
          </div>
          <div class="text-[11px] text-slate-300 leading-relaxed">
            每日完成 <strong class="text-emerald-300">2 個不同生活模組</strong> 即可維持 100% 滿載；允許偶爾偷懶 1～2 天，連續 3 天以上將階梯降載（最低保留底盤），補滿 2 個模組立刻 100% 滿血復活。
          </div>
        </div>
      `;
      const summaryCardHtml = `
        <div class="p-3 rounded-xl bg-obsidian-950/90 border border-emerald-500/35 space-y-2.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-lg shrink-0">${tier.badge}</span>
              <div class="min-w-0">
                <div class="text-sm font-extrabold text-white">自律共鳴 Lv.${d.rank}</div>
                <div class="text-[11px] text-emerald-300 font-semibold">${tier.name} · 等級永不歸零</div>
              </div>
            </div>
            <div class="text-right font-mono text-[11px] shrink-0">
              <span class="text-emerald-300 font-bold">${d.exp} / ${nextExp}</span>
              <span class="text-slate-400"> (${pct}%)</span>
            </div>
          </div>
          <div class="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden">
            <div class="h-full bg-gradient-to-r ${tier.bar}" style="width:${pct}%"></div>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1 text-center">
            <div class="p-2 rounded-lg bg-rose-500/10 border border-rose-400/30">
              <div class="text-[10px] text-rose-200">全隊終傷指數複利</div>
              <div class="text-sm font-black font-mono text-rose-300">${fmtMultCompact(dmgM)}</div>
              <div class="text-[9px] text-slate-400 mt-0.5">升等後 ${fmtMultCompact(nextDmgM)}</div>
            </div>
            <div class="p-2 rounded-lg bg-fuchsia-500/10 border border-fuchsia-400/35">
              <div class="text-[10px] text-fuchsia-200">基礎戰力次方升維</div>
              <div class="text-sm font-black font-mono text-fuchsia-300">^${pwrE.toFixed(2)}</div>
              <div class="text-[9px] text-slate-400 mt-0.5">隨階級躍升升維</div>
            </div>
            <div class="p-2 rounded-lg bg-amber-500/10 border border-amber-400/30">
              <div class="text-[10px] text-amber-200">怪物金幣指數複利</div>
              <div class="text-sm font-black font-mono text-amber-300">${fmtMultCompact(goldM)}</div>
              <div class="text-[9px] text-slate-400 mt-0.5">獨立疊乘金幣獲取</div>
            </div>
            <div class="p-2 rounded-lg bg-violet-500/10 border border-violet-400/30">
              <div class="text-[10px] text-violet-200">聖物＆星塵膨脹</div>
              <div class="text-sm font-black font-mono text-violet-300">聖物 ${fmtMultCompact(relicM)}</div>
              <div class="text-[9px] text-cyan-300/90 mt-0.5">星塵 ${fmtMultCompact(dustM)}</div>
            </div>
          </div>
        </div>
      `;
      return `
        <div class="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          ${h.needsWarning ? `${heatCardHtml}${summaryCardHtml}` : `${summaryCardHtml}${heatCardHtml}`}
          ${pending.count > 0 ? `
            <button type="button" onclick="claimDisciplineMilestones(false); openProfileHubModal('discipline'); renderCurrentView(); if (currentTab==='battle') renderBattleDrawer();" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-obsidian-950 font-black text-xs shadow-lg">
              ✨ 一鍵領取待領補給（${pending.count} 階：+${pending.ap} AP、+${pending.chests} 寶箱${pending.dust > 0 ? `、+${fmtNum(pending.dust)} 星塵` : ''}）
            </button>
          ` : ''}
          <div class="space-y-2">
            <div class="text-xs font-bold text-cyan-300">階級破規特權</div>
            ${DISCIPLINE_PERK_DEFS.map(pk => {
              const on = d.rank >= pk.rank;
              return `
                <div class="p-2.5 rounded-xl border ${on ? 'bg-emerald-500/10 border-emerald-400/50' : 'bg-obsidian-950/70 border-slate-800 opacity-70'} flex items-start justify-between gap-2">
                  <div>
                    <div class="text-xs font-bold ${on ? 'text-emerald-200' : 'text-slate-300'}">${on ? '✓ ' : '🔒 '}${esc(pk.name)}</div>
                    <div class="text-[11px] text-slate-400 mt-0.5">${esc(pk.desc)}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${on ? 'bg-emerald-500/25 text-emerald-200' : 'bg-slate-800 text-slate-400'}">Lv.${pk.rank}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="p-2.5 rounded-xl bg-obsidian-950/80 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
            所有生活紀錄（飲水達標、飲食、體重、運動、習慣打卡、小目標推進與達標、記帳與零消費日、48H 冷卻決策、每日日記、每日全清、守月預算）都會累積自律經驗；每升 5 級領取 AP 與裝備寶箱，逢 10 級額外加碼（第 1,000 關後再加虛空星塵）。
          </div>
        </div>
      `;
    }

    function openDisciplineDetailModal() {
      openProfileHubModal('discipline');
    }

    function getSkillMilestoneFlags() {
      return _cached('skillMsFlags', String(_perfCacheEpoch), 500, () => {
        const t = (state && state.game && state.game.skillsTree) ? state.game.skillsTree : {};
        return {
          s4_lv5:  (t.sk_s4 || 0) >= 5,
          s4_lv12: (t.sk_s4 || 0) >= 12,
          h4_lv5:  (t.sk_h4 || 0) >= 5,
          h4_lv12: (t.sk_h4 || 0) >= 12,
          l3_lv5:  (t.sk_l3 || 0) >= 5,
          l3_lv12: (t.sk_l3 || 0) >= 12,
          l5_lv5:  (t.sk_l5 || 0) >= 5,
          l5_lv10: (t.sk_l5 || 0) >= 10,
          d1_lv5:  (t.sk_d1 || 0) >= 5,
          d1_lv15: (t.sk_d1 || 0) >= 15
        };
      });
    }

    function getSkillSynergyStatus() {
      return _cached('skillSynergy', String(_perfCacheEpoch), 500, () => {
        const sam = getBranchSpentPoints('武士疾風流');
        const leg = getBranchSpentPoints('軍團統帥流');
        const loot = getBranchSpentPoints('深淵掠奪流');
        const life = getBranchSpentPoints('自律覺醒流');
        return {
          sam, leg, loot, life,
          samLegion: sam >= 35 && leg >= 35,
          samLooter: sam >= 18 && loot >= 18,
          legionLife: leg >= 35 && life >= 20
        };
      });
    }

    const EQUIP_OVERLIMIT_TIER_BONUS = { B: 0.06, A: 0.08, S: 0.12, SR: 0.18, SSR: 0.25 };
    const EQUIP_AFFIX_TIER_MULT = { B: 1.0, A: 1.1, S: 1.2, SR: 1.35, SSR: 1.5 };
    const WARP_SURGE_SKIP_BY_TIER = { B: 1, A: 1, S: 1, SR: 2, SSR: 3 };

    const ASTRAL_AFFIX_META = {
      allFinalDmg:      { label: '全隊星界終傷',   mode: 'indep', bucket: 'allFinalDmg',     fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算全隊（武士＋英雄）最終傷害，不受其他詞條稀釋' },
      samuraiFinalDmg:  { label: '武士星界終傷',   mode: 'indep', bucket: 'samuraiFinalDmg', fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算武士斬擊與居合總傷害，不受稀釋' },
      heroFinalDmg:     { label: '英雄星界終傷',   mode: 'indep', bucket: 'heroFinalDmg',    fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算全體英雄總 DPS，不受稀釋' },
      bossFinalDmg:     { label: '對 Boss 星界終傷', mode: 'indep', bucket: 'bossFinalDmg',    fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算對魔王、試煉王與裂隙王傷害，不受稀釋' },
      critFinalDmg:     { label: '暴擊星界終傷',   mode: 'indep', bucket: 'critFinalDmg',    fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算暴擊傷害倍率，不受聖物稀釋' },
      goldFinalMult:    { label: '金幣星界倍率',   mode: 'indep', bucket: 'goldFinalMult',   fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算怪物與魔王金幣掉落倍率' },
      relicFinalMult:   { label: '聖物星界倍率',   mode: 'indep', bucket: 'relicFinalMult',  fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算轉生聖物點最終獲取量' },
      offlineFinalMult: { label: '離線星界倍率',   mode: 'indep', bucket: 'offlineFinalMult',fmt: v => `+${Math.round(v)}%`, desc: '獨立乘算離線推關與離線收益效率' }
    };

    const ASTRAL_TRAIT_META = {
      trait_execute:          { label: '斬神處決', fmt: v => `+${Math.round(v)}%`,     desc: 'Boss 戰常駐破防增傷，血量低於 40% 時觸發高額處決爆發（離線折算等價倍率）' },
      trait_thunder:          { label: '星雷連鎖', fmt: v => `+${Math.round(v)}%`,     desc: '武士暴擊附帶雷霆連鎖特效，並獨立放大武士總輸出（線上／離線等價）' },
      trait_astral_echo:      { label: '星界回響', fmt: v => `+${Number(v).toFixed(1)}%/件`, desc: '身上每件滿超限 ★+5 的生效裝備，皆提供全隊獨立終傷共鳴（含生活副槽）' },
      trait_boss_breaker:     { label: '魔王粉碎', fmt: v => `+${Math.round(v)}%`,     desc: '大幅獨立放大對主線魔王、裂隙王與試煉王傷害，並延長 Boss 決戰時間 +5 秒' },
      trait_legion_volley:    { label: '軍團齊射', fmt: v => `+${Math.round(v)}%`,     desc: '大幅獨立倍增全體賽博英雄總 DPS（線上／離線同步生效）' },
      trait_gold_singularity: { label: '黃金奇點', fmt: v => `+${Math.round(v)}%`,     desc: '獨立放大怪物金幣掉落與暴富金幣倍率，轉生衝刺經濟首選' },
      trait_relic_core:       { label: '輪迴星核', fmt: v => `+${Math.round(v)}%`,     desc: '獨立放大轉生聖物點最終獲取量，加快後期聖物超頻成形' },
      trait_warp_surge:       { label: '空間躍遷', fmt: v => `+${Math.round(v)}%`,     desc: '獨立放大離線效率，並提升 Boss 跳關率與溢傷跳關上限（線上／離線同步）' }
    };

    const COMBAT_AFFIX_RESONANCE_TIERS = [
      { tier: 6, needType: 'ssr', req: 8, label: '星界畢業共鳴 (8/8 SSR)', allFinalMult: 16.0, resMult: 2.0, offMult: 2.0, desc: '全隊獨立 ×16.0 · 金幣／聖物／離線 ×2.0' },
      { tier: 5, needType: 'ssr', req: 6, label: '巔峰星界共鳴 (6+ SSR)',  allFinalMult: 9.0,  resMult: 1.6, offMult: 1.0, desc: '全隊獨立 ×9.0 · 金幣／聖物 ×1.6' },
      { tier: 4, needType: 'ssr', req: 4, label: '星辰共鳴 (4+ SSR)',      allFinalMult: 5.5,  resMult: 1.3, offMult: 1.0, desc: '全隊獨立 ×5.5 · 金幣／聖物 ×1.3' },
      { tier: 3, needType: 'sr',  req: 6, label: '超維共鳴 (6+ SR+)',      allFinalMult: 3.5,  resMult: 1.0, offMult: 1.0, desc: '全隊獨立 ×3.5' },
      { tier: 2, needType: 'sr',  req: 4, label: '星界共鳴 (4+ SR+)',      allFinalMult: 2.2,  resMult: 1.0, offMult: 1.0, desc: '全隊獨立 ×2.2' },
      { tier: 1, needType: 's',   req: 4, label: '初階共鳴 (4+ S+)',       allFinalMult: 1.4,  resMult: 1.0, offMult: 1.0, desc: '全隊獨立 ×1.4' }
    ];

    const LEGACY_AFFIX_KEY_MAP = {
      samuraiDmg: 'samuraiFinalDmg',
      heroDmg: 'heroFinalDmg',
      bossDmg: 'bossFinalDmg',
      critDmg: 'critFinalDmg',
      gold: 'goldFinalMult',
      relicGain: 'relicFinalMult',
      offline: 'offlineFinalMult',
      heroRate: 'heroFinalDmg',
      critChance: 'critFinalDmg',
      doubleSlash: 'samuraiFinalDmg',
      cdr: 'allFinalDmg',
      mobHpDown: 'bossFinalDmg'
    };

    function isCombatEquipItem(item) {
      return !!(item && getEquipSetCategory(item.setId) !== 'life');
    }

    function getAffixMeta(key) {
      if (!key) return null;
      const mapped = LEGACY_AFFIX_KEY_MAP[key] || key;
      return ASTRAL_AFFIX_META[mapped] || null;
    }

    function getTraitMeta(key) {
      if (!key) return null;
      return ASTRAL_TRAIT_META[key] || null;
    }

    function getEquipAffixScale(item) {
      if (!item) return 1;
      const tierMult = EQUIP_AFFIX_TIER_MULT[item.tier] || 1;
      const ovMult = 1 + getEquipOverlimitLv(item.id) * 0.20;
      const ocAffixMult = (typeof getArtifactOverdriveMilestones === 'function')
        ? (getArtifactOverdriveMilestones().affixScaleMult || 1)
        : 1;
      return tierMult * ovMult * ocAffixMult;
    }

    function getEquipOverlimitLv(id) {
      if (!id || !state || !state.game || !state.game.equipOverlimit) return 0;
      return Math.max(0, Math.min(5, Number(state.game.equipOverlimit[id] || 0)));
    }

    function getEquipOverlimitMult(id) {
      return 1 + getEquipOverlimitLv(id) * 0.20;
    }

    function getEquipOverlimitPieceTeamBonus(item) {
      if (!item) return 0;
      const ovLv = getEquipOverlimitLv(item.id);
      if (ovLv <= 0) return 0;
      const perStar = EQUIP_OVERLIMIT_TIER_BONUS[item.tier] || 0.08;
      return ovLv * perStar;
    }

    function scoreLifeSubSlotItem(item, lv, ovLv = 0) {
      if (!item) return -1;
      const tierMult = (typeof TIER_INFO !== 'undefined' && TIER_INFO[item.tier]) ? TIER_INFO[item.tier].mult : 1;
      return tierMult * (1 + 0.12 * Math.max(0, (lv || 1) - 1)) * (1 + Math.max(0, ovLv || 0) * 0.20);
    }

    function getLifeSubSlotItems() {
      return _cached('lifeSubSlots', String(_perfCacheEpoch), 500, () => {
        const slots = { weapon: null, helmet: null, armor: null, aura: null };
        const owned = (state && state.game && state.game.ownedEquip) || {};
        if (typeof EQUIPMENT_CATALOG === 'undefined') return slots;
        ['weapon', 'helmet', 'armor', 'aura'].forEach(slot => {
          const cands = EQUIPMENT_CATALOG.filter(e => e.slot === slot && getEquipSetCategory(e.setId) === 'life' && (owned[e.id] || 0) > 0);
          if (cands.length === 0) return;
          cands.sort((a, b) => {
            const lvA = Number(owned[a.id] || 0);
            const lvB = Number(owned[b.id] || 0);
            const ovA = getEquipOverlimitLv(a.id);
            const ovB = getEquipOverlimitLv(b.id);
            const sDiff = scoreLifeSubSlotItem(b, lvB, ovB) - scoreLifeSubSlotItem(a, lvA, ovA);
            if (Math.abs(sDiff) > 1e-9) return sDiff;
            const tDiff = TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(a.tier);
            if (tDiff !== 0) return tDiff;
            if (lvB !== lvA) return lvB - lvA;
            if (ovB !== ovA) return ovB - ovA;
            return a.id.localeCompare(b.id);
          });
          const best = cands[0];
          const lv = Number(owned[best.id] || 1);
          const ovLv = getEquipOverlimitLv(best.id);
          slots[slot] = { ...best, lv, ovLv, affix: null, trait: null };
        });
        return slots;
      });
    }

    function getAllActiveEquipItems() {
      return _cached('allActiveEquips', _getCombatCacheKey(Date.now()), 500, () => {
        const items = [];
        const seen = new Set();
        ['weapon', 'helmet', 'armor', 'aura'].forEach(slot => {
          const cItem = getEquipItemObj(slot);
          if (cItem && !seen.has(cItem.id)) {
            seen.add(cItem.id);
            items.push(cItem);
          }
        });
        const lifeSlots = getLifeSubSlotItems();
        ['weapon', 'helmet', 'armor', 'aura'].forEach(slot => {
          const lItem = lifeSlots[slot];
          if (lItem && !seen.has(lItem.id)) {
            seen.add(lItem.id);
            items.push(lItem);
          }
        });
        return items;
      });
    }

    function getMaxOverlimitActiveCount() {
      let cnt = 0;
      getAllActiveEquipItems().forEach(it => {
        if (it && getEquipOverlimitLv(it.id) >= 5) cnt++;
      });
      return cnt;
    }

    function getEquipOverlimitTeamMult() {
      return _cached('eqOverlimitTeamMult', _getCombatCacheKey(Date.now()), 500, () => {
        let totalBonus = 0;
        getAllActiveEquipItems().forEach(item => {
          if (item) totalBonus += getEquipOverlimitPieceTeamBonus(item);
        });
        return 1 + totalBonus;
      });
    }

    function getEquipAffix(id) {
      if (!id || !state || !state.game || !state.game.equipAffix) return null;
      const cat = typeof EQUIPMENT_CATALOG !== 'undefined' ? EQUIPMENT_CATALOG.find(e => e.id === id) : null;
      if (cat && !isCombatEquipItem(cat)) return null;
      const af = state.game.equipAffix[id];
      if (!af || !af.key) return null;
      const mapped = LEGACY_AFFIX_KEY_MAP[af.key] || af.key;
      if (!ASTRAL_AFFIX_META[mapped]) return null;
      return { ...af, key: mapped };
    }

    function getEquipTrait(id) {
      if (!id || !state || !state.game || !state.game.equipTrait) return null;
      const cat = typeof EQUIPMENT_CATALOG !== 'undefined' ? EQUIPMENT_CATALOG.find(e => e.id === id) : null;
      if (cat && !isCombatEquipItem(cat)) return null;
      const tr = state.game.equipTrait[id];
      if (!tr || !tr.key || !ASTRAL_TRAIT_META[tr.key]) return null;
      return { ...tr };
    }

    function getCombatAffixResonance() {
      const combatItems = ['weapon', 'helmet', 'armor', 'aura'].map(s => getEquipItemObj(s)).filter(isCombatEquipItem);
      let sPlusCount = 0, srPlusCount = 0, ssrCount = 0, totalFilled = 0;
      const countEntry = (entry) => {
        if (!entry || !entry.tier) return;
        totalFilled++;
        const idx = TIER_ORDER.indexOf(entry.tier);
        if (idx >= 2) sPlusCount++;
        if (idx >= 3) srPlusCount++;
        if (idx >= 4) ssrCount++;
      };
      combatItems.forEach(it => {
        countEntry(it.affix);
        countEntry(it.trait);
      });
      const checkTier = (t) => {
        if (t.needType === 'ssr') return ssrCount >= t.req;
        if (t.needType === 'sr') return srPlusCount >= t.req;
        return sPlusCount >= t.req;
      };
      let active = null;
      for (let i = 0; i < COMBAT_AFFIX_RESONANCE_TIERS.length; i++) {
        if (checkTier(COMBAT_AFFIX_RESONANCE_TIERS[i])) { active = COMBAT_AFFIX_RESONANCE_TIERS[i]; break; }
      }
      // Next unachieved tier
      let nextTier = null;
      for (let i = COMBAT_AFFIX_RESONANCE_TIERS.length - 1; i >= 0; i--) {
        if (!checkTier(COMBAT_AFFIX_RESONANCE_TIERS[i])) { nextTier = COMBAT_AFFIX_RESONANCE_TIERS[i]; break; }
      }
      let nextTierHint = '已達最高 8/8 SSR 畢業共鳴！';
      let progressCur = 8, progressMax = 8;
      if (nextTier) {
        const cur = nextTier.needType === 'ssr' ? ssrCount : (nextTier.needType === 'sr' ? srPlusCount : sPlusCount);
        const typeLbl = nextTier.needType === 'ssr' ? 'SSR' : (nextTier.needType === 'sr' ? 'SR+' : 'S+');
        progressCur = cur;
        progressMax = nextTier.req;
        nextTierHint = `距【${nextTier.label}】還差 ${Math.max(0, nextTier.req - cur)} 條 ${typeLbl}`;
      }
      return {
        sPlusCount, srPlusCount, ssrCount, totalFilled,
        activeTier: active ? active.tier : 0,
        activeLabel: active ? active.label : '尚未啟動共鳴',
        activeDesc: active ? active.desc : '需 4 格戰鬥裝累計 4 條 S+ 以上星界詞條',
        nextTier,
        nextTierHint,
        progressCur,
        progressMax,
        allFinalMult: active ? active.allFinalMult : 1.0,
        resMult: active ? active.resMult : 1.0,
        offMult: active ? active.offMult : 1.0
      };
    }

    function getEquipAffixSummary() {
      return _cached('equipAffixSum', _getCombatCacheKey(Date.now()), 500, () => {
        let allFinalMult = 1, samuraiFinalMult = 1, heroFinalMult = 1, bossFinalMult = 1;
        let critFinalMult = 1, goldFinalMultVal = 1, relicFinalMultVal = 1, offlineFinalMultVal = 1;
        let executeBossBaseMult = 1, executeLowHpBonusMult = 1, executeOfflineBossMult = 1;
        let jackpotTraitMult = 1, bossTimeAdd = 0, skipCapAdd = 0, stageSkipAdd = 0;
        let hasThunderTrait = false;
        const traitLabels = [];
        const maxOvCount = getMaxOverlimitActiveCount();
        const effectiveEchoCount = Math.max(1, maxOvCount);
        const combatItems = ['weapon', 'helmet', 'armor', 'aura'].map(s => getEquipItemObj(s)).filter(isCombatEquipItem);

        combatItems.forEach(item => {
          const scale = getEquipAffixScale(item);
          if (item.affix) {
            const meta = getAffixMeta(item.affix.key);
            const eff = Math.max(0, Number(item.affix.val || 0)) * scale;
            const mult = 1 + eff / 100;
            if (meta && meta.bucket === 'allFinalDmg') allFinalMult = safeMulCap(allFinalMult, mult, 1e80);
            else if (meta && meta.bucket === 'samuraiFinalDmg') samuraiFinalMult = safeMulCap(samuraiFinalMult, mult, 1e80);
            else if (meta && meta.bucket === 'heroFinalDmg') heroFinalMult = safeMulCap(heroFinalMult, mult, 1e80);
            else if (meta && meta.bucket === 'bossFinalDmg') bossFinalMult = safeMulCap(bossFinalMult, mult, 1e80);
            else if (meta && meta.bucket === 'critFinalDmg') critFinalMult = safeMulCap(critFinalMult, mult, 1e80);
            else if (meta && meta.bucket === 'goldFinalMult') goldFinalMultVal = safeMulCap(goldFinalMultVal, mult, 1e80);
            else if (meta && meta.bucket === 'relicFinalMult') relicFinalMultVal = safeMulCap(relicFinalMultVal, mult, 1e80);
            else if (meta && meta.bucket === 'offlineFinalMult') offlineFinalMultVal = safeMulCap(offlineFinalMultVal, mult, 1e80);
          }
          if (item.trait) {
            const tKey = item.trait.key;
            const tMeta = getTraitMeta(tKey);
            const eff = Math.max(0, Number(item.trait.val || 0)) * scale;
            if (tMeta) traitLabels.push(tMeta.label);
            if (tKey === 'trait_execute') {
              executeBossBaseMult = safeMulCap(executeBossBaseMult, 1 + (eff * 0.60) / 100, 1e40);
              executeLowHpBonusMult = safeMulCap(executeLowHpBonusMult, 1 + (eff * 2.50) / 100, 1e40);
              executeOfflineBossMult = safeMulCap(executeOfflineBossMult, 1 + (eff * 1.40) / 100, 1e40);
            } else if (tKey === 'trait_thunder') {
              samuraiFinalMult = safeMulCap(samuraiFinalMult, 1 + eff / 100, 1e80);
              hasThunderTrait = true;
            } else if (tKey === 'trait_astral_echo') {
              allFinalMult = safeMulCap(allFinalMult, 1 + (eff * effectiveEchoCount) / 100, 1e80);
            } else if (tKey === 'trait_boss_breaker') {
              bossFinalMult = safeMulCap(bossFinalMult, 1 + eff / 100, 1e80);
              bossTimeAdd += 5;
            } else if (tKey === 'trait_legion_volley') {
              heroFinalMult = safeMulCap(heroFinalMult, 1 + eff / 100, 1e80);
            } else if (tKey === 'trait_gold_singularity') {
              goldFinalMultVal = safeMulCap(goldFinalMultVal, 1 + eff / 100, 1e80);
              jackpotTraitMult = safeMulCap(jackpotTraitMult, 1 + (eff * 0.40) / 100, 1e40);
            } else if (tKey === 'trait_relic_core') {
              relicFinalMultVal = safeMulCap(relicFinalMultVal, 1 + eff / 100, 1e80);
            } else if (tKey === 'trait_warp_surge') {
              offlineFinalMultVal = safeMulCap(offlineFinalMultVal, 1 + eff / 100, 1e80);
              skipCapAdd += (WARP_SURGE_SKIP_BY_TIER[item.trait.tier] || 1);
              stageSkipAdd += (eff * 0.25) / 100;
            }
          }
        });

        const res = getCombatAffixResonance();
        allFinalMult = safeMulCap(allFinalMult, res.allFinalMult, 1e80);
        goldFinalMultVal = safeMulCap(goldFinalMultVal, res.resMult, 1e80);
        relicFinalMultVal = safeMulCap(relicFinalMultVal, res.resMult, 1e80);
        offlineFinalMultVal = safeMulCap(offlineFinalMultVal, res.offMult, 1e80);

        return {
          allFinalDmg: allFinalMult - 1,
          samuraiFinalDmg: samuraiFinalMult - 1,
          heroFinalDmg: heroFinalMult - 1,
          bossFinalDmg: bossFinalMult - 1,
          critFinalDmg: critFinalMult - 1,
          goldFinalMult: goldFinalMultVal - 1,
          relicFinalMult: relicFinalMultVal - 1,
          offlineFinalMult: offlineFinalMultVal - 1,
          allFinalMult,
          samuraiFinalMult,
          heroFinalMult,
          bossFinalMult,
          critFinalMult,
          goldFinalMultVal,
          relicFinalMultVal,
          offlineFinalMultVal,
          executeBossBaseMult,
          executeLowHpBonusMult,
          executeOfflineBossMult,
          jackpotTraitMult,
          bossTimeAdd,
          skipCapAdd,
          stageSkipAdd,
          hasThunderTrait,
          traitLabels,
          resonance: res
        };
      });
    }

    function getEquipItemObj(slot) {
      const id = state.game.equipped[slot];
      if (!id) return null;
      const cat = EQUIPMENT_CATALOG.find(e => e.id === id);
      if (!cat) return null;
      const lv = state.game.ownedEquip[id] || 1;
      const ovLv = getEquipOverlimitLv(id);
      const affix = getEquipAffix(id);
      const trait = getEquipTrait(id);
      return { ...cat, lv, ovLv, affix, trait };
    }

    function getItemStatVal(statObj, lv, ovLv = 0) {
      const meta = STAT_META[statObj.key];
      const scale = meta ? meta.scale : 0.25;
      const ovMult = 1 + Math.max(0, Math.min(5, Number(ovLv || 0))) * 0.20;
      return statObj.base * (1 + (Math.max(1, lv) - 1) * scale) * ovMult;
    }

    function formatItemStatsHtml(item, lv) {
      if (!item || !item.stats) return '';
      const ovLv = getEquipOverlimitLv(item.id);
      const baseHtml = item.stats.map(st => {
        const meta = STAT_META[st.key];
        const val = getItemStatVal(st, lv, ovLv);
        const fStyle = STAT_FAMILY_STYLE[meta.fam] || STAT_FAMILY_STYLE.life;
        return `<span class="inline-block px-1.5 py-0.5 rounded-md ${fStyle.pill} text-[10px] font-bold mr-1 mb-0.5">${meta.label} ${meta.fmt(val)}</span>`;
      }).join('');
      const ovBonus = getEquipOverlimitPieceTeamBonus(item);
      const ovHtml = ovBonus > 0
        ? `<span class="inline-block px-1.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold mr-1 mb-0.5">★+${ovLv} 全隊獨立終傷 +${Math.round(ovBonus * 100)}%</span>`
        : '';
      if (!isCombatEquipItem(item)) return baseHtml + ovHtml;
      const scale = getEquipAffixScale(item);
      let affixHtml = '';
      const af = getEquipAffix(item.id);
      if (af) {
        const afMeta = getAffixMeta(af.key);
        if (afMeta) {
          const eff = af.val * scale;
          affixHtml += `<span class="inline-block px-1.5 py-0.5 rounded-md bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 text-[10px] font-bold mr-1 mb-0.5">✦ [${af.tier}] ${afMeta.label} ${afMeta.fmt(eff)}</span>`;
        }
      }
      const tr = getEquipTrait(item.id);
      if (tr) {
        const trMeta = getTraitMeta(tr.key);
        if (trMeta) {
          const eff = tr.val * scale;
          const skipTxt = tr.key === 'trait_warp_surge' ? ` · 跳+${WARP_SURGE_SKIP_BY_TIER[tr.tier] || 1}` : '';
          affixHtml += `<span class="inline-block px-1.5 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[10px] font-bold mr-1 mb-0.5">◈ [${tr.tier}] ${trMeta.label} ${trMeta.fmt(eff)}${skipTxt}</span>`;
        }
      }
      return baseHtml + ovHtml + affixHtml;
    }

    function formatItemStatsText(item, lv) {
      if (!item || !item.stats) return '';
      const ovLv = getEquipOverlimitLv(item.id);
      const parts = item.stats.map(st => {
        const meta = STAT_META[st.key];
        return `${meta.label} ${meta.fmt(getItemStatVal(st, lv, ovLv))}`;
      });
      const ovBonus = getEquipOverlimitPieceTeamBonus(item);
      if (ovBonus > 0) parts.push(`★+${ovLv} 全隊獨立終傷 +${Math.round(ovBonus * 100)}%`);
      if (isCombatEquipItem(item)) {
        const scale = getEquipAffixScale(item);
        const af = getEquipAffix(item.id);
        const afMeta = af ? getAffixMeta(af.key) : null;
        if (af && afMeta) parts.push(`✦${afMeta.label} ${afMeta.fmt(af.val * scale)}`);
        const tr = getEquipTrait(item.id);
        const trMeta = tr ? getTraitMeta(tr.key) : null;
        if (tr && trMeta) parts.push(`◈${trMeta.label} ${trMeta.fmt(tr.val * scale)}`);
      }
      return parts.join(' · ');
    }

    function _getEquipStatSumMap() {
      return _cached('equipStatSumMap', _getCombatCacheKey(Date.now()), 500, () => {
        const map = Object.create(null);
        getAllActiveEquipItems().forEach(item => {
          if (!item || !item.stats) return;
          const seenKeys = new Set();
          item.stats.forEach(st => {
            if (seenKeys.has(st.key)) return;
            seenKeys.add(st.key);
            map[st.key] = (map[st.key] || 0) + getItemStatVal(st, item.lv, item.ovLv || 0);
          });
        });
        return map;
      });
    }
    // Sum a specific stat across all active items (4 combat slots + 4 auto life sub-slots, deduplicated)
    function getEquipStatSum(key) {
      return _getEquipStatSumMap()[key] || 0;
    }

    // Named Combat Set Resonance (Life sets auto-apply via collection aura)
    function getActiveNamedSets() {
      const counts = {};
      ['weapon', 'helmet', 'armor', 'aura'].forEach(slot => {
        const item = getEquipItemObj(slot);
        if (item && item.setId && getEquipSetCategory(item.setId) !== 'life') {
          counts[item.setId] = (counts[item.setId] || 0) + 1;
        }
      });
      const active = [];
      Object.entries(counts).forEach(([setId, count]) => {
        if (count >= 2) {
          const setObj = EQUIPMENT_SET_MAP[setId];
          if (setObj) active.push({ set: setObj, count, pc2: count >= 2, pc4: count >= 4 });
        }
      });
      return active;
    }

    function hasSetBonus(setId, pieces) {
      const list = getActiveNamedSets();
      return list.some(a => a.set.id === setId && a.count >= pieces);
    }

    function getTodayLifeActionCount() {
      return _cached('todayLifeCnt', _getLifeCacheKey(), 2000, () => {
        const today = getTodayStr();
        let c = 0;
        state.habits.forEach(h => { if (h.logs && h.logs[today]) c++; });
        if ((state.waterLogs[today] || 0) >= (state.settings.waterGoal || 2000)) c++;
        c += state.meals.filter(m => m.date === today).length;
        c += state.workouts.filter(w => w.date === today).length;
        c += state.transactions.filter(t => t.date === today).length;
        c += state.journals.filter(j => j.date === today).length;
        return c;
      });
    }

    function getSetBonusSummary() {
      const nowMs = Date.now();
      return _cached('setBonusSum', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 250, () => {
        const bestLife = getBestOwnedLifeEquipSummary();
        const lc = bestLife.setCounts || {};
        const activeLists = getActiveNamedSets();
        const activeCounts = Object.create(null);
        activeLists.forEach(a => { activeCounts[a.set.id] = a.count; });
        const hasSet = (id, pc) => (activeCounts[id] || 0) >= pc;
        const res = {
          flatAps: 0, apsMult: 0, apsCap: 8.0,
          samuraiDmg: 0, heroDmg: 0, heroRate: 0, allDmg: 0,
          allDmgIndepMult: 1.0, heroDmgIndepMult: 1.0, cloneDmgIndepMult: 1.0,
          critChance: 0, critDmg: 0, doubleSlash: 0, bossDmg: 0,
          costDown: 0, goldMult: 0, jackpotChance: 0, jackpotMult: 10,
          relicGain: 0, offline: 0, mana: 0, cdr: 0, bossTime: 0, mobHpDown: 0,
          bonusChest: 0, bountyDoubleChest: 0, iaidoMult: 0,
          hackerExtraSec: 0, activeSkillExtraSec: 0, overloadExtraMins: 0, waveReduction: 0,
          chainLightningChance: 0, chainColor: '#C084FC', killCdrSec: 0,
          executeMult: 1.0, executeThreshold: 0,
          critPctHp: 0, heroPlasmaChance: 0, orbitalSalvo: false, omegaCannon: false,
          bossSkipChance: 0, bossSkipAmt: 1, skipCapAdd: 0,
          lifeRewardMult: 1.0, extraStreakPerDay: 0, ironFuryActive: false,
          waterHabitManaMult: 1.0, activeLists
        };

        // 5 Life Sets: Permanent collection-based auto-active aura (no equipping required, stackable!)
        if ((lc.set_b_init || 0) >= 2) res.offline += 0.25;
        if ((lc.set_b_init || 0) >= 4) res.waterHabitManaMult = 1.25;
        if ((lc.set_a_walker || 0) >= 2) { res.mana += 0.25; res.overloadExtraMins += 5; }
        if ((lc.set_a_walker || 0) >= 4) res.extraStreakPerDay += 0.02;
        if ((lc.set_s_iron || 0) >= 2) res.bonusChest += 0.10;
        if ((lc.set_s_iron || 0) >= 4 && getTodayLifeActionCount() >= 3) { res.allDmgIndepMult *= 1.6; res.ironFuryActive = true; }
        if ((lc.set_sr_will || 0) >= 2) res.relicGain += 0.30;
        if ((lc.set_sr_will || 0) >= 4) res.activeSkillExtraSec += 10;
        if ((lc.set_ssr_eternal || 0) >= 2) res.lifeRewardMult *= 2.0;
        if ((lc.set_ssr_eternal || 0) >= 4) res.extraStreakPerDay += 0.05;

        // Combat Sets — B Tier
        if (hasSet('set_b_ronin', 2)) res.flatAps += 0.15;
        if (hasSet('set_b_ronin', 4)) res.samuraiDmg += 0.35;
        if (hasSet('set_b_mech', 2)) res.heroRate += 0.15;
        if (hasSet('set_b_mech', 4)) res.heroDmg += 0.40;
        if (hasSet('set_b_scav', 2)) res.costDown += 0.05;
        if (hasSet('set_b_scav', 4)) { res.jackpotChance += 0.08; if (res.jackpotMult < 5) res.jackpotMult = 5; }
        if (hasSet('set_b_neuro', 2)) res.critChance += 0.06;
        if (hasSet('set_b_neuro', 4)) res.doubleSlash += 0.10;

        // A Tier
        if (hasSet('set_a_gale', 2)) res.apsMult += 0.15;
        if (hasSet('set_a_gale', 4)) res.doubleSlash += 0.15;
        if (hasSet('set_a_cmd', 2)) res.heroDmg += 0.45;
        if (hasSet('set_a_cmd', 4)) res.heroPlasmaChance += 0.10;
        if (hasSet('set_a_hack', 2)) res.jackpotChance += 0.05;
        if (hasSet('set_a_hack', 4)) res.hackerExtraSec += 10;
        if (hasSet('set_a_sniper', 2)) res.bossDmg += 0.35;
        if (hasSet('set_a_sniper', 4)) res.critPctHp += 0.03;

        // S Tier
        if (hasSet('set_s_volt', 2)) res.critDmg += 0.60;
        if (hasSet('set_s_volt', 4)) { res.chainLightningChance += 0.22; res.chainColor = '#C084FC'; res.killCdrSec += 0.8; }
        if (hasSet('set_s_legion', 2)) { res.bossTime += 8; res.bossDmg += 0.35; }
        if (hasSet('set_s_legion', 4)) res.orbitalSalvo = true;
        if (hasSet('set_s_vault', 2)) res.costDown += 0.10;
        if (hasSet('set_s_vault', 4)) res.bonusChest += 0.15;
        if (hasSet('set_s_mage', 2)) res.iaidoMult += 0.80;
        if (hasSet('set_s_mage', 4) && nowMs < mageSkillBuffUntil) res.allDmgIndepMult *= 2.0;

        // SR Tier
        if (hasSet('set_sr_asura', 2)) res.doubleSlash += 0.15;
        if (hasSet('set_sr_asura', 4)) { res.executeThreshold = 0.35; res.executeMult = 2.2; }
        if (hasSet('set_sr_quant', 2)) res.heroDmg += 1.20;
        if (hasSet('set_sr_quant', 4)) {
          if (nowMs < (state.game.activeSkills.overclock.activeUntil || 0)) res.heroDmgIndepMult *= 2.0;
          res.killCdrSec += 1.0;
        }
        if (hasSet('set_sr_tycoon', 2)) res.goldMult += 1.00;
        if (hasSet('set_sr_hunter', 2)) res.mobHpDown += 0.12;
        if (hasSet('set_sr_hunter', 4)) { res.bossSkipChance = Math.max(res.bossSkipChance, 0.35); res.bossSkipAmt = Math.max(res.bossSkipAmt, 2); res.skipCapAdd = Math.max(res.skipCapAdd, 2); }

        // SSR Tier
        if (hasSet('set_ssr_astral', 2)) { res.apsMult += 0.45; res.cloneDmgIndepMult *= 1.40; }
        if (hasSet('set_ssr_astral', 4)) { res.chainLightningChance += 0.40; res.chainColor = '#FBBF24'; res.executeThreshold = Math.max(res.executeThreshold, 0.30); res.executeMult = Math.max(res.executeMult, 2.5); res.killCdrSec += 1.5; }
        if (hasSet('set_ssr_omega', 2)) res.heroDmg += 2.50;
        if (hasSet('set_ssr_omega', 4)) { res.omegaCannon = true; res.offline += 2.0; }
        if (hasSet('set_ssr_gold', 2)) res.jackpotMult = 25;
        if (hasSet('set_ssr_gold', 4)) { res.relicGain += 0.70; res.bonusChest += 0.40; }
        if (hasSet('set_ssr_chrono', 2)) res.cdr += 0.20;
        if (hasSet('set_ssr_chrono', 4)) { res.bossSkipChance = Math.max(res.bossSkipChance, 0.50); res.bossSkipAmt = Math.max(res.bossSkipAmt, 3); res.waveReduction = Math.max(res.waveReduction, 4); res.skipCapAdd = Math.max(res.skipCapAdd, 4); }

        return res;
      });
    }

    function getBestOwnedLifeEquipSummary() {
      return _cached('bestLifeEqSum', `${_perfCacheEpoch}|${_getLifeCacheKey()}`, 500, () => {
        const owned = (state && state.game && state.game.ownedEquip) || {};
        const slots = getLifeSubSlotItems();
        const mountedIds = [];
        let lifeRewardPct = 0;
        ['weapon', 'helmet', 'armor', 'aura'].forEach(slot => {
          const it = slots[slot];
          if (!it) return;
          mountedIds.push(it.id);
          const st = it.stats && it.stats.find(s => s.key === 'lifeReward');
          if (st) lifeRewardPct += getItemStatVal(st, it.lv, it.ovLv || 0);
        });
        const setCounts = {};
        if (typeof EQUIPMENT_CATALOG !== 'undefined') {
          EQUIPMENT_CATALOG.forEach(item => {
            const lv = Number(owned[item.id] || 0);
            if (lv <= 0 || !item.setId) return;
            if (getEquipSetCategory(item.setId) === 'life') {
              setCounts[item.setId] = (setCounts[item.setId] || 0) + 1;
            }
          });
        }
        const lifeSetOrder = ['set_b_init', 'set_a_walker', 'set_s_iron', 'set_sr_will', 'set_ssr_eternal'];
        const lifeSets = lifeSetOrder
          .map(sid => {
            const setObj = (typeof EQUIPMENT_SET_MAP !== 'undefined') ? EQUIPMENT_SET_MAP[sid] : null;
            if (!setObj) return null;
            const count = setCounts[sid] || 0;
            return { set: setObj, count, pc2: count >= 2, pc4: count >= 4 };
          })
          .filter(Boolean);
        const activeLifeSets = lifeSets.filter(x => x.pc2);
        const eternalCnt = setCounts.set_ssr_eternal || 0;
        const initCnt = setCounts.set_b_init || 0;
        const walkerCnt = setCounts.set_a_walker || 0;
        const ironCnt = setCounts.set_s_iron || 0;
        const willCnt = setCounts.set_sr_will || 0;
        const ironFuryActive = ironCnt >= 4 && getTodayLifeActionCount() >= 3;
        return {
          slots,
          mountedIds,
          mountedCount: mountedIds.length,
          setCounts,
          lifeSets,
          activeLifeSets,
          lifeRewardPct,
          lifeRewardMult: eternalCnt >= 2 ? 2.0 : 1.0,
          hasEternal4: eternalCnt >= 4,
          waterHabitManaMult: initCnt >= 4 ? 1.25 : 1.0,
          hasWill4: willCnt >= 4,
          walkerOverloadExtraMins: walkerCnt >= 2 ? 5 : 0,
          ironFuryActive,
          ironFuryMult: ironFuryActive ? 1.6 : 1.0
        };
      });
    }

    function getMilestoneSummary() {
      const sLv = (state.game && state.game.samuraiLv) || 1;
      return _cached('milestoneSum', `${_perfCacheEpoch}|${sLv}`, 500, () => {
        const m = {
          flatAps: 0, apsMult: 0, apsCapBonus: 0,
          samuraiDmg: 0, heroDmg: 0, heroRate: 0, allDmg: 0,
          critChance: 0, critDmg: 0, doubleSlash: 0, bossDmg: 0,
          goldMult: 0, jackpotChance: 0, jackpotMultAdd: 0,
          costDown: 0, mana: 0, cdr: 0, killCdrSec: 0, critCdrSec: 0,
          bossTime: 0, mobHpDown: 0, stageSkip: 0, relicGain: 0, bonusChest: 0, iaidoMult: 0,
          execute30: 0, execute40: 1.0, overclockCrit: 0,
          autoMiniIaido: false, kunaiStorm: false, critArrowChase: false,
          skillGoldBurst: false, bossOpeningDouble: false, railgunSalvo: false,
          titanBeam: false, bossExtraGold20: false, voidExtraSkip: false,
          kill500Chest: false, causalityBurst: false, omegaSupernova: false
        };
        const addObj = (o) => {
          Object.keys(o).forEach(k => {
            if (k === 'lv' || k === 'name' || k === 'desc' || k === 'selfMult') return;
            if (typeof o[k] === 'boolean') { if (o[k]) m[k] = true; }
            else if (k === 'execute40') m[k] = Math.max(m[k], o[k]);
            else if (m[k] !== undefined) m[k] += o[k];
          });
        };
        SAMURAI_MILESTONES.forEach(ms => { if (sLv >= ms.lv) addObj(ms); });
        HERO_CATALOG.forEach(h => {
          const hLv = state.game.heroes[h.id] || 0;
          (HERO_MILESTONES[h.id] || []).forEach(ms => { if (hLv >= ms.lv) addObj(ms); });
        });
        return m;
      });
    }

    function getSelfMilestoneMult(list, lv, includeSamuraiLoop = false) {
      let mult = 1;
      (list || []).forEach(ms => { if (lv >= ms.lv && ms.selfMult) mult *= ms.selfMult; });
      if (includeSamuraiLoop && lv > 1000) mult *= Math.pow(5, Math.floor((lv - 1000) / 500));
      return mult;
    }

    function getLifeBuffSummary() {
      const now = Date.now();
      const lb = (state && state.game && state.game.lifeBuffs) || {};
      const overloadActive = (lb.overloadUntil || 0) > now;
      const furyActive = (lb.furyUntil || 0) > now;
      const goldRushActive = (lb.goldRushUntil || 0) > now;
      const r = typeof ensureDisciplineState === 'function' ? ensureDisciplineState().rank : 1;
      const h = typeof getDisciplineEngineHeat === 'function' ? getDisciplineEngineHeat().heat : 1.0;
      const ovLg = Math.min(6, 0.70 + Math.max(0, r - 1) * 0.045) * h;
      const overloadMult = overloadActive ? Math.pow(10, ovLg) : 1.0;
      const furyBase = Math.max(2.0, Number(lb.furyMult) || 3.0);
      const fuLg = Math.min(10, Math.max(0, r - 1) * 0.075) * h;
      const furyMult = furyActive ? safeMulCap(furyBase, Math.pow(10, fuLg), 1e12) : 1.0;
      const grLg = Math.min(8, 0.70 + Math.max(0, r - 1) * 0.06) * h;
      const goldRushMult = goldRushActive ? Math.pow(10, grLg) : 1.0;
      return {
        overloadActive,
        overloadSec: overloadActive ? Math.ceil((lb.overloadUntil - now) / 1000) : 0,
        overloadMult,
        furyActive,
        furySec: furyActive ? Math.ceil((lb.furyUntil - now) / 1000) : 0,
        furyBase,
        furyMult,
        goldRushActive,
        goldRushSec: goldRushActive ? Math.ceil((lb.goldRushUntil - now) / 1000) : 0,
        goldRushMult,
        anyBoostActive: overloadActive || furyActive,
        dmgMult: safeMulCap(overloadMult, furyMult, 1e20),
        goldMult: goldRushMult
      };
    }

    function addLifeBuff({ overloadMins = 0, furyMins = 0, furyMult = 3.0, goldRushMins = 0, resetSkills = false }) {
      invalidatePerfCaches();
      const now = Date.now();
      const maxCapMs = 12 * 3600 * 1000;
      if (!state.game.lifeBuffs) state.game.lifeBuffs = { overloadUntil: 0, furyUntil: 0, furyMult: 3.0, goldRushUntil: 0 };
      const lb = state.game.lifeBuffs;
      const agBuffDur = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().lifeBuffDurMult : 1;
      const durMult = (1 + getSkillTreeSum('buffDur')) * agBuffDur;
      if (overloadMins > 0) {
        const extraOvMins = (typeof getSetBonusSummary === 'function' ? (getSetBonusSummary().overloadExtraMins || 0) : 0);
        const nextOv = Math.max(now, lb.overloadUntil || 0) + Math.round((overloadMins + extraOvMins) * durMult) * 60000;
        lb.overloadUntil = Math.min(now + maxCapMs, nextOv);
      }
      if (furyMins > 0) {
        const wasActive = (lb.furyUntil || 0) > now;
        const nextFu = Math.max(now, lb.furyUntil || 0) + Math.round(furyMins * durMult) * 60000;
        lb.furyUntil = Math.min(now + maxCapMs, nextFu);
        lb.furyMult = wasActive
          ? Math.max(Number(lb.furyMult) || 2.0, Number(furyMult) || 3.0)
          : Math.max(2.0, Number(furyMult) || 3.0);
      }
      if (goldRushMins > 0) {
        const nextGr = Math.max(now, lb.goldRushUntil || 0) + Math.round(goldRushMins * durMult) * 60000;
        lb.goldRushUntil = Math.min(now + maxCapMs, nextGr);
      }
      if (resetSkills) {
        state.game.mana = getMaxMana();
        if (state.game.activeSkills) {
          ['iaido', 'overclock', 'hacker'].forEach(k => {
            if (state.game.activeSkills[k]) state.game.activeSkills[k].cdUntil = 0;
          });
        }
      } else if ((overloadMins > 0 || furyMins > 0 || goldRushMins > 0) && getSkillMilestoneFlags().d1_lv5) {
        state.game.mana = Math.min(getMaxMana(), (state.game.mana || 0) + Math.round(getMaxMana() * 0.20));
      }
    }

    function calcIdleGoldPerMin() {
      const dps = Math.max(1, getTotalCombinedDps());
      const hp = Math.max(10, calcMonsterMaxHp(state.game.stage, false));
      const killsPerMin = Math.min(600, Math.max(1, (dps * 60) / hp));
      const val = safeMulCap(killsPerMin, calcMonsterGold(state.game.stage, false), 1e290);
      return Math.max(10, val < 1e15 ? Math.round(val) : val);
    }

    function getTotalStreakDays() {
      return state.habits.reduce((sum, h) => sum + calcHabitStreak(h), 0);
    }

    function getStreakDamageMult() {
      const hb = getHealthStreakBuffs();
      const totalQuad = hb.waterDays + hb.dietDays + hb.workoutDays + hb.journalDays;
      const sb = getSetBonusSummary();
      const perDay = (sb.extraStreakPerDay || 0) + (getEquipStatSum('streakSynergy') / 100) + getArtSum('streakSynergy');
      const awStreak = (typeof getArtifactAwakeningSummary === 'function') ? getArtifactAwakeningSummary().streakAwakeMult : 1;
      return safeMulCap((1 + totalQuad * perDay) * getApIndependentMults().streakFinalMult, awStreak, 1e60);
    }

    function getIsoWeekKeyForDate(dateStr) {
      const p = String(dateStr || '').split('-').map(Number);
      if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return '';
      const tmp = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
      const dayNum = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
      return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
    }

    function calcWorkoutRestProtection(todayStr) {
      const curToday = getTodayStr();
      const today = todayStr || curToday;
      const useCache = !todayStr || todayStr === curToday;
      const compute = () => {
        const woDates = new Set((state.workouts || []).map(w => w && w.date).filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today));
        const restDates = new Set();
        const todayWk = getIsoWeekKeyForDate(today);
        if (woDates.size === 0) {
          return { woDates, restDates, restUsedThisWeek: 0, restLeftThisWeek: 2, todayRestAvailable: false, earliestWoDate: null };
        }
        const sorted = Array.from(woDates).sort();
        const earliestWoDate = sorted[0];
        const limitStart = shiftDateStr(today, -365);
        const startDate = earliestWoDate < limitStart ? limitStart : earliestWoDate;
        const weekRestUsed = {};
        let lastActualWoDate = null;
        let cur = startDate;
        let guard = 0;
        while (cur < today && guard < 400) {
          if (woDates.has(cur)) {
            lastActualWoDate = cur;
          } else if (lastActualWoDate && daysBetweenStr(lastActualWoDate, cur) <= 7) {
            const wk = getIsoWeekKeyForDate(cur);
            const used = weekRestUsed[wk] || 0;
            if (used < 2) {
              weekRestUsed[wk] = used + 1;
              restDates.add(cur);
            }
          }
          cur = shiftDateStr(cur, 1);
          guard++;
        }
        const usedThisWeek = weekRestUsed[todayWk] || 0;
        const todayRestAvailable = !woDates.has(today) && !!lastActualWoDate && daysBetweenStr(lastActualWoDate, today) <= 7 && usedThisWeek < 2;
        return {
          woDates,
          restDates,
          restUsedThisWeek: usedThisWeek,
          restLeftThisWeek: Math.max(0, 2 - usedThisWeek),
          todayRestAvailable,
          earliestWoDate
        };
      };
      return useCache ? _cached('workoutRest', _getLifeCacheKey(), 2000, compute) : compute();
    }

    function calcHealthStreaks() {
      const today = getTodayStr();
      const waterGoal = state.settings.waterGoal || 2000;
      const mealDates = new Set((state.meals || []).map(m => m.date));
      const woProt = calcWorkoutRestProtection(today);
      const woDates = woProt.woDates;
      const jrDates = new Set((state.journals || []).map(j => j.date));

      const countStreak = (checkFn) => {
        const doneToday = !!checkFn(today);
        let cur = doneToday ? today : shiftDateStr(today, -1);
        let days = 0;
        while (days < 365 && checkFn(cur)) {
          days++;
          cur = shiftDateStr(cur, -1);
        }
        return { days, doneToday };
      };

      const water = countStreak(d => (state.waterLogs && state.waterLogs[d] || 0) >= waterGoal);
      const diet = countStreak(d => mealDates.has(d));
      const workout = countStreak(d => woDates.has(d) || woProt.restDates.has(d));
      const journal = countStreak(d => jrDates.has(d));
      return {
        waterDays: water.days, waterDoneToday: water.doneToday,
        dietDays: diet.days, dietDoneToday: diet.doneToday,
        workoutDays: workout.days, workoutDoneToday: woDates.has(today),
        workoutRestUsedThisWeek: woProt.restUsedThisWeek,
        workoutRestLeftThisWeek: woProt.restLeftThisWeek,
        workoutRestProtectedToday: woProt.todayRestAvailable,
        journalDays: journal.days, journalDoneToday: journal.doneToday
      };
    }

    function calcQuadResonance() {
      const today = getTodayStr();
      const waterGoal = state.settings.waterGoal || 2000;
      const mealDates = new Set((state.meals || []).map(m => m.date));
      const woProt = calcWorkoutRestProtection(today);
      const woDates = woProt.woDates;
      const jrDates = new Set((state.journals || []).map(j => j.date));
      const isWater = d => (state.waterLogs && state.waterLogs[d] || 0) >= waterGoal;
      const isDiet = d => mealDates.has(d);
      const isWorkout = d => woDates.has(d) || woProt.restDates.has(d) || (d === today && woProt.todayRestAvailable);
      const isJournal = d => jrDates.has(d);
      const isAllSynced = d => isWater(d) && isDiet(d) && isWorkout(d) && isJournal(d);

      const allDates = [
        ...Object.keys(state.waterLogs || {}).filter(d => (state.waterLogs[d] || 0) >= waterGoal),
        ...Array.from(mealDates),
        ...Array.from(woDates),
        ...Array.from(jrDates)
      ].filter(d => typeof d === 'string' && d <= today && /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();

      const earliest = allDates.length ? allDates[0] : today;
      const limitStart = shiftDateStr(today, -365);
      const startDate = earliest < limitStart ? limitStart : earliest;
      const syncedToday = isAllSynced(today);
      const workoutRestSyncedToday = !woDates.has(today) && woProt.todayRestAvailable && isWater(today) && isDiet(today) && isJournal(today);
      const endDate = syncedToday ? today : shiftDateStr(today, -1);

      let charge7 = 0;
      let totalSyncedDays = 0;
      if (startDate <= endDate) {
        let cur = startDate;
        let guard = 0;
        while (cur <= endDate && guard < 400) {
          if (isAllSynced(cur)) {
            charge7 = Math.min(7, charge7 + 1);
            totalSyncedDays++;
          } else if (charge7 > 0) {
            charge7 = Math.max(0, charge7 - 1);
          }
          cur = shiftDateStr(cur, 1);
          guard++;
        }
      }

      const quadWeeks = Math.floor(totalSyncedDays / 7);
      const quadCycles21 = Math.floor(totalSyncedDays / 21);
      const quadActive = charge7 >= 7;
      const quadDormant = !quadActive && totalSyncedDays > 0 && charge7 < 7;
      const missDays = Math.max(0, 7 - charge7);
      const is21Full = quadCycles21 >= 1 && (quadWeeks % 3 === 0);
      const seg21Filled = is21Full ? 3 : (quadWeeks % 3);
      const rawQuadGoldBonus = quadWeeks * 0.10;     // +10% gold drop per 7 synced days, ∞ uncapped
      const rawQuadCritDmg = quadCycles21 * 0.15;    // +15% crit dmg per 21 synced days, ∞ uncapped
      return {
        charge7,
        totalSyncedDays,
        quadWeeks,
        quadCycles21,
        quadMonths: quadCycles21, // legacy alias
        quadActive,
        quadDormant,
        missDays,
        seg21Filled,
        is21Full,
        syncedToday,
        workoutRestSyncedToday,
        rawQuadGoldBonus,
        rawCritBonus: 0, // legacy alias
        rawQuadCritDmg,
        quadGoldBonus: quadActive ? rawQuadGoldBonus : 0,
        critBonus: 0,
        quadCritDmg: quadActive ? rawQuadCritDmg : 0
      };
    }

    function renderQuadResonancePanelHtml(hb, compact = false) {
      const woRestOn = !hb.workoutDoneToday && !!hb.workoutRestProtectedToday;
      const lights = [
        { label: '飲水', done: hb.waterDoneToday, on: 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)] border-cyan-200', txt: 'text-cyan-300' },
        { label: '飲食', done: hb.dietDoneToday, on: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)] border-amber-200', txt: 'text-amber-300' },
        { label: woRestOn ? '運動(休)' : '運動', done: hb.workoutDoneToday || woRestOn, on: woRestOn ? 'bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.75)] border-teal-200' : 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.85)] border-rose-200', txt: woRestOn ? 'text-teal-300' : 'text-rose-300' },
        { label: '日記', done: hb.journalDoneToday, on: 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.85)] border-orange-200', txt: 'text-orange-300' }
      ];
      const doneTodayCount = lights.filter(l => l.done).length;
      const segs7 = Array.from({ length: 7 }, (_, i) => {
        const filled = i < hb.charge7;
        if (filled && hb.quadActive) {
          return `<div class="h-2.5 rounded-sm bg-gradient-to-r from-emerald-400 to-teal-300 shadow-[0_0_8px_rgba(52,211,153,0.65)] border border-emerald-200/80 transition-all"></div>`;
        }
        if (filled) {
          return `<div class="h-2.5 rounded-sm bg-emerald-500/85 border border-emerald-300/60 transition-all"></div>`;
        }
        if (hb.quadDormant && hb.quadWeeks > 0) {
          return `<div class="h-2.5 rounded-sm bg-rose-950/60 border border-dashed border-rose-400/50 transition-all"></div>`;
        }
        return `<div class="h-2.5 rounded-sm bg-slate-900/90 border border-slate-700/80 transition-all"></div>`;
      }).join('');

      const segs21 = Array.from({ length: 3 }, (_, i) => {
        const filled = i < hb.seg21Filled;
        if (filled && hb.is21Full && hb.quadActive) {
          return `<div class="h-2.5 rounded-sm bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 shadow-[0_0_10px_rgba(217,70,239,0.75)] border border-fuchsia-200/90 transition-all"></div>`;
        }
        if (filled && hb.quadActive) {
          return `<div class="h-2.5 rounded-sm bg-gradient-to-r from-violet-500 to-fuchsia-400 border border-violet-300/70 transition-all"></div>`;
        }
        if (filled) {
          return `<div class="h-2.5 rounded-sm bg-violet-500/55 border border-violet-400/40 transition-all"></div>`;
        }
        return `<div class="h-2.5 rounded-sm bg-slate-900/90 border border-slate-700/80 transition-all"></div>`;
      }).join('');

      const curGoldLabel = fmtBonusLabel(hb.quadGoldBonus);
      const rawGoldLabel = fmtBonusLabel(hb.rawQuadGoldBonus);
      const curCritLabel = fmtBonusLabel(hb.quadCritDmg);
      const rawCritLabel = fmtBonusLabel(hb.rawQuadCritDmg);

      const badge7Text = hb.quadActive
        ? `⚡ 金幣掉落 ${curGoldLabel}`
        : (hb.rawQuadGoldBonus > 0
            ? `金幣掉落 +0%（休眠儲 ${rawGoldLabel}・補 ${hb.missDays} 天）`
            : `金幣掉落 +0%`);
      const badge7Cls = hb.quadActive
        ? 'bg-emerald-500/20 border-emerald-400/50 text-amber-300'
        : (hb.rawQuadGoldBonus > 0
            ? 'bg-rose-950/60 border-rose-400/40 text-rose-300'
            : 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200/75');

      const badge21Text = (hb.quadCycles21 > 0 && hb.quadActive)
        ? `✨ 暴擊傷害 ${curCritLabel}`
        : (hb.rawQuadCritDmg > 0
            ? `暴擊傷害 +0%（休眠儲 ${rawCritLabel}）`
            : `暴擊傷害 +0%`);
      const badge21Cls = (hb.quadCycles21 > 0 && hb.quadActive)
        ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
        : (hb.rawQuadCritDmg > 0
            ? 'bg-violet-950/60 border-violet-400/40 text-violet-300'
            : 'bg-fuchsia-500/10 border-fuchsia-400/25 text-fuchsia-200/75');

      return `
        <div class="${compact ? 'p-2.5' : 'p-3'} rounded-xl bg-obsidian-950/90 border ${hb.quadActive ? 'border-emerald-400/45 shadow-[0_0_16px_rgba(16,185,129,0.12)]' : (hb.quadWeeks > 0 ? 'border-rose-500/35' : 'border-slate-800')} space-y-2">
          <!-- 上方：4 項今日代表色燈號（每日刷新） -->
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold text-slate-300 shrink-0">今日同步</span>
              <div class="flex items-center gap-1.5">
                ${lights.map(l => `
                  <span title="${l.label}${l.done ? '（今日已完成）' : '（今日待完成）'}" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold border transition ${l.done ? 'bg-slate-900/90 border-slate-700/80 ' + l.txt : 'bg-slate-950/60 border-slate-800/80 text-slate-600'}">
                    <span class="w-2 h-2 rounded-full border ${l.done ? l.on : 'bg-slate-800 border-slate-700'}"></span>
                    ${l.label}
                  </span>
                `).join('')}
              </div>
            </div>
            <span class="text-[10px] font-mono ${doneTodayCount === 4 ? 'text-emerald-300 font-bold' : 'text-slate-500'} shrink-0">${doneTodayCount}/4</span>
          </div>

          <!-- 中間：7 天充能條（翡翠綠，無限成長金幣掉落） -->
          <div class="space-y-1">
            <div class="flex items-center justify-between flex-wrap gap-1.5 text-[10px]">
              <span class="font-bold text-emerald-300 shrink-0">7 天共振充能</span>
              <span class="px-1.5 py-0.5 rounded border font-mono font-bold text-[10px] whitespace-nowrap ${badge7Cls}">${badge7Text}</span>
            </div>
            <div class="grid grid-cols-7 gap-1">${segs7}</div>
          </div>

          <!-- 下方：21 天分段充能條（紫羅蘭/洋紅，3 段每段 7 天，無限成長暴傷） -->
          <div class="space-y-1">
            <div class="flex items-center justify-between flex-wrap gap-1.5 text-[10px]">
              <span class="font-bold text-fuchsia-300 shrink-0">21 天暴傷週期</span>
              <span class="px-1.5 py-0.5 rounded border font-mono font-bold text-[10px] whitespace-nowrap ${badge21Cls}">${badge21Text}</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5">${segs21}</div>
          </div>
        </div>
      `;
    }

    function getHealthStreakBuffs() {
      return _cached('healthStreakBuffs', _getLifeCacheKey(), 2000, () => {
        const s = calcHealthStreaks();
        const domainMult = (typeof getDisciplinePerks === 'function' && getDisciplinePerks().lifeDomain) ? 1.5 : 1.0;
        const calcTiered = (d, rate1, rate2) => ((Math.min(30, d) * rate1) + (Math.max(0, d - 30) * rate2)) * domainMult;
        const apsBonus = calcTiered(s.waterDays, 0.015, 0.005);          // kept smooth due to APS combat cap

        const woDays = Math.max(0, s.workoutDays || 0);
        const diDays = Math.max(0, s.dietDays || 0);
        const jrDays = Math.max(0, s.journalDays || 0);
        const workoutDmgMult = safeClampNum(
          Math.pow(1.06, Math.min(90, woDays) * domainMult) * Math.pow(1.03, Math.max(0, woDays - 90) * domainMult),
          1e30
        );
        const dietGoldMult = safeClampNum(
          Math.pow(1.055, Math.min(90, diDays) * domainMult) * Math.pow(1.028, Math.max(0, diDays - 90) * domainMult),
          1e25
        );
        const journalCritMult = safeClampNum(
          Math.pow(1.05, Math.min(90, jrDays) * domainMult) * Math.pow(1.025, Math.max(0, jrDays - 90) * domainMult),
          1e20
        );
        const dmgBonus = workoutDmgMult - 1;
        const dietGoldBonus = dietGoldMult - 1;
        const journalCritDmg = journalCritMult - 1;
        const minAll = Math.min(s.waterDays, s.dietDays, s.workoutDays, s.journalDays);
        const qr = calcQuadResonance();
        const rawQuadGoldMult = qr.quadWeeks > 0
          ? safeClampNum(
              Math.pow(2.5, Math.min(13, qr.quadWeeks) * domainMult) * Math.pow(1.6, Math.max(0, qr.quadWeeks - 13) * domainMult),
              1e25
            )
          : 1;
        const quadGoldMult = qr.quadActive ? rawQuadGoldMult : 1;
        const rawQuadCritMult = qr.quadCycles21 > 0
          ? safeClampNum(
              Math.pow(2.5, Math.min(6, qr.quadCycles21) * domainMult) * Math.pow(1.8, Math.max(0, qr.quadCycles21 - 6) * domainMult),
              1e15
            )
          : 1;
        const quadCritMult = qr.quadActive ? rawQuadCritMult : 1;

        const quadGoldBonus = quadGoldMult - 1;
        const quadCritDmg = quadCritMult - 1;
        const rawQuadGoldBonus = rawQuadGoldMult - 1;
        const rawQuadCritDmg = rawQuadCritMult - 1;
        const goldMult = safeMulCap(dietGoldMult, quadGoldMult, 1e40);
        const goldBonus = goldMult - 1;
        const critBonus = 0;
        const critDmgMult = safeMulCap(journalCritMult, quadCritMult, 1e30);
        const critDmgBonus = critDmgMult - 1;
        return {
          ...s, ...qr,
          quadGoldBonus, quadCritDmg, rawQuadGoldBonus, rawQuadCritDmg,
          quadGoldMult, rawQuadGoldMult, quadCritMult, rawQuadCritMult,
          workoutDmgMult, dietGoldMult, journalCritMult, goldMult, critDmgMult,
          domainMult, apsBonus, dietGoldBonus, goldBonus, dmgBonus, journalCritDmg,
          minAll, critBonus, critDmgBonus
        };
      });
    }

    function checkHealthStreakMilestones(kind) {
      invalidatePerfCaches();
      if (!state.healthStreakClaimed) state.healthStreakClaimed = { water: {}, diet: {}, workout: {}, journal: {} };
      if (!state.healthStreakClaimed[kind]) state.healthStreakClaimed[kind] = {};
      const claimed = state.healthStreakClaimed[kind];
      const s = calcHealthStreaks();
      const days = kind === 'water' ? s.waterDays : (kind === 'diet' ? s.dietDays : (kind === 'workout' ? s.workoutDays : s.journalDays));
      const label = kind === 'water' ? '飲水達標連勝' : (kind === 'diet' ? '飲食記錄連勝' : (kind === 'workout' ? '運動持續連勝' : '每日日記連勝'));
      const today = getTodayStr();
      const idlePerMin = calcIdleGoldPerMin();
      let triggered = false;

      const weekStep = Math.floor(days / 7) * 7;
      if (weekStep >= 7 && !claimed[`w_${weekStep}`]) {
        claimed[`w_${weekStep}`] = true;
        const gold = Math.max(40, Math.round(idlePerMin * 20));
        state.game.gold += gold;
        state.game.apEarned = (state.game.apEarned || 0) + 1;
        addLifeBuff({ overloadMins: 30 });
        state.activityLog.unshift({
          id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5),
          reason: `🔥 ${label} 達成 ${weekStep} 天週獎勵（+1 AP）`,
          gold, chests: 0, relics: 0
        });
        showToast(`🔥 ${label} 達成 ${weekStep} 天週獎勵！+${fmtNum(gold)} 金幣、+1 AP`);
        triggered = true;
      }

      const monthStep = Math.floor(days / 30) * 30;
      if (monthStep >= 30 && !claimed[`m_${monthStep}`]) {
        claimed[`m_${monthStep}`] = true;
        const gold = Math.max(200, Math.round(idlePerMin * 90));
        state.game.gold += gold;
        state.game.apEarned = (state.game.apEarned || 0) + 3;
        state.game.chests = (state.game.chests || 0) + 2;
        addLifeBuff({ overloadMins: 60 });
        state.activityLog.unshift({
          id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5),
          reason: `🏆 ${label} 達成 ${monthStep} 天月度大獎（+3 AP、+2 寶箱）`,
          gold, chests: 2, relics: 0
        });
        if (typeof launchConfetti === 'function') launchConfetti();
        showToast(`🏆 ${label} 達成 ${monthStep} 天月度大獎！+${fmtNum(gold)} 金幣、+3 AP、+2 裝備寶箱！`);
        triggered = true;
      }
      if (triggered) saveState();
    }

    function getStreakItemsMeta(hb) {
      const mkNext = (days) => {
        const nextW = (Math.floor(days / 7) + 1) * 7;
        const nextM = (Math.floor(days / 30) + 1) * 30;
        const chargePct = Math.min(100, Math.round((days / 7) * 100));
        return { remW: nextW - days, remM: nextM - days, chargePct, isMaxCharge: days >= 7 };
      };
      return [
        {
          key: 'water',
          shortTitle: '飲水',
          title: '飲水達標連勝',
          rule: '每日飲水量達標',
          rateDesc: '前 30 天 +1.5%/天，第 31 天起 +0.5%/天（無上限 ∞）',
          days: hb.waterDays,
          done: hb.waterDoneToday,
          buffLabel: `武士攻擊速度 +${(hb.apsBonus * 100).toFixed(1)}%`,
          ...mkNext(hb.waterDays),
          icon: 'droplets',
          accent: 'text-cyan-300',
          border: 'border-cyan-500/35 hover:border-cyan-400/70',
          fill: 'from-cyan-600/35 via-cyan-500/30 to-cyan-400/35',
          action: "closeModal(); switchTab('health'); setHealthSubtab('water_diet')"
        },
        {
          key: 'diet',
          shortTitle: '飲食',
          title: '飲食記錄連勝',
          rule: '每日持續記錄飲食',
          rateDesc: '指數複利無上限成長（前 90 天高速起飛，91 天起持續滾雪球 ∞）',
          days: hb.dietDays,
          done: hb.dietDoneToday,
          buffLabel: `金幣掉落 ${fmtBonusLabel(hb.dietGoldBonus)}`,
          ...mkNext(hb.dietDays),
          icon: 'utensils',
          accent: 'text-amber-300',
          border: 'border-amber-500/35 hover:border-amber-400/70',
          fill: 'from-amber-600/35 via-amber-500/30 to-yellow-400/35',
          action: "closeModal(); switchTab('health'); setHealthSubtab('water_diet')"
        },
        {
          key: 'workout',
          shortTitle: '運動',
          title: '運動持續連勝',
          rule: '連續天數運動打卡',
          rateDesc: '指數複利無上限成長（享每週 2 天自動休息保護 ∞）',
          days: hb.workoutDays,
          done: hb.workoutDoneToday,
          buffLabel: `全隊傷害 ${fmtBonusLabel(hb.dmgBonus)}`,
          ...mkNext(hb.workoutDays),
          icon: 'flame',
          accent: 'text-rose-300',
          border: 'border-rose-500/35 hover:border-rose-400/70',
          fill: 'from-rose-600/35 via-rose-500/30 to-rose-400/35',
          action: "closeModal(); switchTab('health'); setHealthSubtab('workout')"
        },
        {
          key: 'journal',
          shortTitle: '日記',
          title: '每日日記連勝',
          rule: '每日撰寫一篇日記',
          rateDesc: '獨立指數複利疊乘暴傷（無上限持續暴漲 ∞）',
          days: hb.journalDays,
          done: hb.journalDoneToday,
          buffLabel: `暴擊傷害 ${fmtBonusLabel(hb.journalCritDmg)}`,
          ...mkNext(hb.journalDays),
          icon: 'book-open',
          accent: 'text-orange-300',
          border: 'border-orange-500/35 hover:border-orange-400/70',
          fill: 'from-orange-600/35 via-orange-500/30 to-amber-400/35',
          action: "closeModal(); switchTab('review')"
        }
      ];
    }

    function openStreakDetailModal(focusKey = null) {
      const hb = getHealthStreakBuffs();
      const items = getStreakItemsMeta(hb);
      const quadActive = !!hb.quadActive;
      const ordered = focusKey ? [...items.filter(i => i.key === focusKey), ...items.filter(i => i.key !== focusKey)] : items;
      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div class="flex items-center gap-2">
              <i data-lucide="zap" class="w-4 h-4 text-cyan-400"></i>
              <h3 class="text-base font-extrabold text-white">四大自律連勝與 BUFF 細項</h3>
            </div>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm px-1">✕</button>
          </div>

          ${renderQuadResonancePanelHtml(hb, false)}
          <div class="text-[10px] text-slate-400 leading-relaxed px-1">
            每同步 7 天獲得金幣掉落 <span class="text-emerald-300 font-bold">+10%（無上限）</span>、每滿 21 天（3 段）額外獲得暴傷 <span class="text-fuchsia-300 font-bold">+15%（無上限）</span>。若不小心中斷，充能僅會依中斷天數遞減（不清除已解鎖層數），隔天繼續補回缺的天數即可立刻恢復所有共振加成！
          </div>

          <div class="space-y-2.5 max-h-[55vh] overflow-y-auto">
            ${ordered.map(c => `
              <div class="p-3 rounded-xl bg-obsidian-950/90 border ${c.key === focusKey ? 'border-cyan-400/60' : 'border-slate-800'} space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <i data-lucide="${c.icon}" class="w-4 h-4 ${c.accent}"></i>
                    <span class="font-bold text-white text-sm">${c.title}</span>
                    <span class="px-1.5 py-0.5 rounded-full text-[10px] ${c.done ? 'bg-emerald-500/20 text-emerald-300' : (c.key === 'workout' && hb.workoutRestProtectedToday ? 'bg-teal-500/20 text-teal-200' : 'bg-slate-800 text-slate-400')}">${c.done ? '今日已延續 ✓' : (c.key === 'workout' && hb.workoutRestProtectedToday ? '今日休息保護中' : '今日待點亮')}</span>
                  </div>
                  <span class="font-extrabold text-sm ${c.accent}">🔥 ${c.days} 天</span>
                </div>
                <div class="flex items-center justify-between text-xs">
                  <span class="text-white font-bold">目前增益：${c.buffLabel}${hb.domainMult > 1 ? ' <span class="text-[10px] text-amber-300">(領域×1.5)</span>' : ''}</span>
                  <span class="text-[10px] text-slate-400">週小獎剩 ${c.remW} 天 · 月大獎剩 ${c.remM} 天</span>
                </div>
                <div class="text-[11px] text-slate-400">${c.rule} · ${c.rateDesc}</div>
                ${c.key === 'workout' ? `<div class="text-[10px] text-teal-300 font-semibold">🛡️ 本週自動休息日保護：已用 ${hb.workoutRestUsedThisWeek || 0}/2 天（剩 ${hb.workoutRestLeftThisWeek ?? 2} 天）</div>` : ''}
                <button onclick="${c.action}" class="w-full py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-cyan-200 text-xs font-semibold">前往${c.shortTitle}打卡 →</button>
              </div>
            `).join('')}
          </div>

          <div class="text-[10px] text-slate-500 text-center">每滿 7 天週小獎（20分金幣＋1 AP）｜每滿 30 天月大獎（90分金幣＋3 AP＋2 寶箱）</div>
        </div>
      `);
    }

    const INFO_TIPS = {
      streaks: {
        guideId: 'rw_discipline',
        title: '自律連勝充能規則',
        items: [
          '橫條以 7 天為滿格，實際連勝天數無上限（∞），運動／飲食／日記與四項共振皆為指數複利疊乘成長。',
          '運動每週自動享有最多 2 天恢復休息日保護（近期有運動紀錄後生效），休 1～2 天不斷連勝也不扣共振充能。',
          '四項同步充能：每 7 天啟動金幣掉落指數共振；每 21 天額外啟動暴擊傷害獨立共振。中斷僅依缺天數衰減充能，補回即復活。',
          '外掛引擎熱度：每日完成 2 個不同生活模組即可維持 100% 滿載；允許偷懶 1～2 天，長期怠惰將階梯降載並跳出對比提醒，補滿 2 個模組立刻滿血喚醒。'
        ]
      },
      habits: {
        guideId: 'life_habits',
        title: '每日習慣打卡規則',
        items: [
          '每日完成打卡即自動發放金幣、魔力與自律經驗，並累積連擊（Streak）。',
          '單項習慣連續達 7 / 14 / 30 天將自動發放專屬裝備寶箱。'
        ]
      },
      short_goals: {
        guideId: 'life_habits',
        title: '短期小目標規則',
        items: [
          '每日首次推進進度自動發放打卡獎勵與自律經驗（防刷上限 1 次/日）。',
          '100% 達標時依目標天數發放掛機金幣、自律點 AP、限時狂暴祝福與滿魔零冷卻（≥15 天再加贈裝備寶箱與黃金狂潮）。'
        ]
      },
      water_diet: {
        guideId: 'life_diet',
        title: '飲水・飲食・體重快選',
        items: [
          '點擊常用餐點按鈕即可一鍵加入今日飲食紀錄；可從上方管理按鈕新增或編輯。',
          '飲水達標維持攻速連勝 Buff、記錄飲食維持金幣連勝 Buff、每日量體重自動領獎並累積自律經驗。',
          '生活套裝已改為專屬「生活副裝備槽」全自動生效，並保留 5 套生活光環永久疊加，無需手動換裝。'
        ]
      },
      finance_record: {
        guideId: 'life_finance',
        title: '收支記帳與冷卻規則',
        items: [
          '每日最多前 5 筆發放基礎記帳金幣與魔力，防刷同時維持記帳連勝。',
          '當天沒有支出時，可點擊頂部「今日零消費」按鈕延續記帳連勝、完成每日任務並計入月預算天數；若稍後新增當日支出會自動解除。',
          '於「分類與冷卻設定」標記 🧊 的支出類別，記帳時會出現「🧊 加入 48H 冷卻區」按鈕。'
        ]
      },
      finance_cooling: {
        guideId: 'life_cooling',
        title: '48H 衝動消費冷卻區',
        items: [
          '把猶豫想買的商品送進冷卻區即自動領自律小獎（每日上限 2 次）。',
          '鎖定滿 48 小時後，無論選擇「忍住不買」或「確認購買」皆自動發放金幣與 +1 AP；忍住不買還會額外引爆長時間狂暴＋黃金狂潮並重置主動技冷卻！'
        ]
      },
      finance_budget: {
        guideId: 'life_finance',
        title: '預算設定與自動固定收支',
        items: [
          '可透過按鈕開啟彈窗編輯每月總預算與各支出分類上限。',
          '固定收支支援設定每日、每週星期幾或每月固定日，時間到系統即自動寫入帳本。',
          '單月記帳（含零消費日）滿 15 天且總支出未超過月預算，跨月時系統將自動發放守預算大獎（含 AP、寶箱與高額自律經驗）。'
        ]
      },
      journal: {
        guideId: 'life_journal',
        title: '每日日記與連勝規則',
        items: [
          '僅「今日日記」為必填，五年願景與三個感恩皆可留白。',
          '每日撰寫可累積日記連勝，立即引爆狂暴祝福、滿魔零冷卻，並領取動態聖物點與自律經驗。',
          '點擊日曆上有標記的日期可開啟浮動詳情視窗回顧或編輯。'
        ]
      },
      battle_mp: {
        guideId: 'combat_auto',
        title: '魔力回復與自律爆發 Buff',
        items: [
          '每次生活紀錄都會回復戰場魔力、大幅縮短主動技冷卻，並啟動隨自律等級放大的「自律超載」。',
          '完成高價值自律（運動、日記、冷卻忍住不買、目標達標、每日全清）會立即引爆動態高倍率「自律狂暴／黃金狂潮」並補滿魔力、主動技冷卻歸零。'
        ]
      },
      battle_gear: {
        guideId: 'heroes_equip',
        title: '裝備套裝與生活副裝備槽',
        items: [
          '戰鬥 4 格專注於「輸出／金錢／速刷」三大流派，穿滿同套裝 2 件或 4 件即啟動專屬效果（支援 2+2 混搭）。',
          '5 套生活套裝擁有獨立的「🌿 生活副裝備槽」：每部位自動掛載最強生活裝並生效主詞條、超限與星界詞條，湊齊 2／4 件光環永久疊加生效，完全免佔戰鬥格。'
        ]
      },
      battle_sp: {
        guideId: 'prog_skills',
        title: '天賦點 (SP) 取得來源',
        items: [
          '推進最高關卡：歷史最高關卡每推進一段距離皆可獲得 SP，突破關鍵階段里程碑（100 / 1,000 / 3,000 / 5,000 / 8,000 關）再領大額首破 SP。',
          '輪迴轉生（第 100 關解鎖）：依轉生當下關卡大幅成長（首次轉生額外 +1），並受自律覺醒流「輪迴超覺」獨立倍率放大。',
          '每週魔王試煉 (Boss Rush)：突破 T1～T5 試煉王可額外領取高額 SP 獎勵。'
        ]
      },
      battle_ap: {
        guideId: 'rw_quests',
        title: '自律點 (AP) 取得來源',
        items: [
          '每日任務達成一半自動發放 +1 AP，全數完成再發放 +1 AP（每日合計 +2 AP）。',
          '自律共鳴等級每升 5 級領取 AP 與寶箱補給（逢 10 級額外加碼）。',
          '自律連勝每 7 天週獎（+1 AP）與每 30 天月大獎（+3 AP）。',
          '48H 冷卻區滿期決策（+1 AP）、短期小目標 100% 達標（+1～2 AP）、跨月守預算大獎（+2 AP）。'
        ]
      },
      discipline_engine: {
        guideId: 'rw_discipline',
        title: '自律共鳴等級與外掛引擎熱度',
        items: [
          '涵蓋 9 大生活模組（飲水達標、飲食、體重、運動、習慣、小目標、記帳／零消費、48H 冷卻、日記），等級永不歸零。',
          '雙引擎同步拉升全隊終傷、基礎戰力次方、金幣掉落、轉生聖物點與深淵星塵；每升 5 級領取 AP 與寶箱補給並陸續解鎖階級破規特權。',
          '每日完成 2 個不同生活模組即可鎖定 100% 滿載；允許寬限 1～2 天，若降載只需補滿 2 個模組瞬間滿血復活。'
        ]
      },
      equip_presets: {
        guideId: 'heroes_equip',
        title: '三大戰鬥流派預設組',
        items: [
          '輸出／金錢／速刷三大預設組支援 2+2 混搭與自動挑選出目前最強戰鬥組合。',
          '點「存現穿」可鎖定自訂 4 件配裝，點「↺」隨時重置回自動最強；戰場技能列下方可直接一鍵切套。',
          '5 套生活套裝已獨立至「🌿 生活副裝備槽」全自動生效並永久疊加光環，無需手動換裝或佔用戰鬥欄位。'
        ]
      },
      battle_heroes: {
        guideId: 'heroes_breakthrough',
        title: '英雄星界連續突破與一鍵開階',
        items: [
          '最高 DPS 的 4 位英雄上陣護衛，其餘已招募英雄仍全額提供總 DPS。',
          '英雄達 Lv.1000 後不再歸零重置，可一路連續升級至 Lv.6000（巔峰 ★5），每滿 1,000 級自動進階星等並提供全隊傷害共鳴。',
          '轉生 1 次後解鎖「一鍵開階」與「自動開階」，會依「武士 → 英雄由下而上」自動升級負擔得起的最高里程碑。'
        ]
      },
      battle_artifacts: {
        guideId: 'prog_prestige',
        title: '遠古聖物與聖物星界超頻 2.0',
        items: [
          '共 30 件不重複遠古聖物，依第 100／1,000／3,000 關分波開放抽取；已滿等聖物會自動沉底並可收合。',
          '突破第 5,000 關解鎖「聖物星界超頻殿堂」，以聖物點為主、少量星塵為鑰匙，越往高階增幅越強；每件達 OC+5 解鎖專屬覺醒與等級上限擴容，累積覺醒件數更可解鎖 6 階破規里程碑，轉生永久保留。'
        ]
      },
      health_workout: {
        guideId: 'life_workout',
        title: '運動課表與每週休息日保護',
        items: [
          '可自訂動作與課表快速紀錄，並追蹤近 7 天訓練部位均衡領取額外 AP 獎勵。',
          '近期有運動紀錄後，每週自動享有最多 2 天恢復休息日保護，休 1～2 天不會中斷運動連勝或扣減四項共振充能。'
        ]
      },
      endgame_abyss: {
        guideId: 'combat_rift',
        title: '深淵裂隙、星界超限與雙詞條重鑄',
        items: [
          '第 1,000 關解鎖「深淵裂隙」與「裝備星界超限」：每日挑戰異變詞綴累積虛空星塵，突破滿級裝備解鎖全隊獨立終傷倍率。',
          '第 3,000 關解鎖「雙星界詞條重鑄」：專屬於 4 格戰鬥裝備（生活副槽免洗），分「主獨立乘區」與「流派異能」雙槽獨立重鑄、隨品質與超限同步放大，內建雙軌高階保底與 4 件詞條共鳴，轉生永久保留。'
        ]
      },
      singularity_vault: {
        guideId: 'endgame_singularity',
        title: '星界奇點殿堂（萬關純經濟反哺）',
        items: [
          '第 10,000 關解鎖，轉生永久保留！除一次性 108 階常規鑄造外，達萬關即可進行「每轉奇點超熔」提煉星金核（轉生重置次數，完成 108 階後超熔產量額外提升）。',
          '四大核心純粹反哺聖物點、天賦點、金幣飛輪與換匯效率（不直接加傷害）；高維換匯站支援純星塵換聖物點、雙通貨換 SP 及每週限量 AP（引擎非休眠狀態即可兌換）。'
        ]
      },
      astral_gacha: {
        guideId: 'endgame_astral_gacha',
        title: '星界秘寶轉蛋機（滿裝無限轉蛋）',
        items: [
          '全部 100 件裝備達 Lv.10 滿級後永久啟用，轉生保留！可抽出 24 顆五階純經濟與機能秘寶晶片，重複自動轉碎片無上限升星，並湊齊 4 大陣營共鳴（不直接加傷害）。',
          '內建四條互不干擾的獨立保底，每抽必送 1 枚天井幣與基礎虛空星塵，並有機會觸發動態聖物點暴擊與萬關後的星金核大獎；天井商店可自選兌換指定陣營 SSR+ 箱、UR 與 EX 原核。'
        ]
      }
    };

    function infoTipBtn(key) {
      return `<button type="button" onclick="event.stopPropagation(); openInfoTipModal('${key}')" title="查看說明" class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-600/80 hover:border-cyan-400/60 text-[10px] font-extrabold text-slate-400 hover:text-cyan-300 transition align-middle shrink-0 ml-1">i</button>`;
    }

    function openInfoTipModal(key) {
      const tip = INFO_TIPS[key];
      if (!tip) return;
      const guideAction = tip.guideId
        ? `closeModal(); openGuideCardById('${tip.guideId}');`
        : `closeModal(); codexSubtab = 'guide'; switchTab('codex');`;
      openModal(`
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center text-xs font-extrabold">i</span>
            <h3 class="text-base font-extrabold text-white">${esc(tip.title)}</h3>
          </div>
          <ul class="space-y-2 text-xs text-slate-300 leading-relaxed">
            ${tip.items.map(t => `<li class="flex items-start gap-2"><span class="text-cyan-400 mt-0.5">•</span><span>${colorizeStatText(t)}</span></li>`).join('')}
          </ul>
          <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button onclick="${guideAction}" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs font-bold transition">查看完整系統指南 ▸</button>
            <button onclick="closeModal()" class="px-4 py-1.5 rounded-lg bg-cyan-500 text-obsidian-950 text-xs font-extrabold">了解</button>
          </div>
        </div>
      `);
    }

    function renderHealthStreaksCardHtml() {
      const hb = getHealthStreakBuffs();
      const items = getStreakItemsMeta(hb);
      const quadActive = !!hb.quadActive;
      return `
        <section class="glass-card rounded-2xl px-3.5 py-3 border-cyan-500/30 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1">
              <button onclick="openStreakDetailModal()" class="flex items-center gap-1.5 text-xs font-extrabold text-white hover:text-cyan-300 transition">
                <i data-lucide="zap" class="w-3.5 h-3.5 text-cyan-400"></i>
                <span>自律連勝充能</span>
              </button>
              ${infoTipBtn('streaks')}
            </div>
            <button onclick="openStreakDetailModal()" class="text-[10px] px-2 py-0.5 rounded-full font-mono ${hb.quadActive ? 'bg-obsidian-950/90 border border-emerald-400/60 text-emerald-300 font-bold' : (hb.quadWeeks > 0 ? 'bg-rose-950/70 border border-rose-400/50 text-rose-300 font-bold' : 'bg-slate-800/80 text-slate-300 border border-slate-700/70')}">
              ${hb.quadActive ? '⚡ ' : (hb.quadWeeks > 0 ? '⏸ ' : '')}總同步 ${hb.totalSyncedDays} 天
            </button>
          </div>
          <div onclick="openStreakDetailModal()" class="cursor-pointer">${renderQuadResonancePanelHtml(hb, true)}</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
            ${items.map(c => `
              <button onclick="openStreakDetailModal('${c.key}')" class="relative w-full h-9 rounded-xl bg-obsidian-950/90 border ${c.border} overflow-hidden text-left transition group">
                <div class="absolute inset-y-0 left-0 bg-gradient-to-r ${c.fill} transition-all duration-300" style="width:${c.chargePct}%"></div>
                <div class="relative z-10 h-full px-3 flex items-center justify-between gap-2 text-xs">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <i data-lucide="${c.icon}" class="w-3.5 h-3.5 ${c.accent} shrink-0"></i>
                    <span class="font-bold text-white shrink-0">${c.shortTitle}</span>
                    <span class="font-extrabold ${c.accent} shrink-0">🔥${c.days}天</span>
                    <span class="text-[10px] ${c.done ? 'text-emerald-300' : 'text-slate-500'} shrink-0">${c.done ? '✓' : '·'}</span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="px-1.5 py-0.5 rounded-md bg-obsidian-950/85 border border-slate-800/80 font-mono font-extrabold ${c.accent} text-[11px] shrink-0">${c.buffLabel}</span>
                    ${c.isMaxCharge ? `<span class="px-1 py-0.5 rounded bg-white/15 text-[9px] font-extrabold text-cyan-200">MAX</span>` : `<span class="text-[10px] text-slate-400 font-mono">${c.days}/7</span>`}
                  </div>
                </div>
              </button>
            `).join('')}
          </div>
        </section>
      `;
    }

    // Samurai Attack Speed (APS): Starts slow (0.60/s) and scales up with upgrades, gear, skills, artifacts!
    function getRawSamuraiAps() {
      const nowMs = Date.now();
      return _cached('rawSamuraiAps', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const lv = state.game.samuraiLv || 1;
        const base = 0.60 + Math.min(0.80, (lv - 1) * 0.008);
        const eqAps = getEquipStatSum('aps');
        const sb = getSetBonusSummary();
        const ms = getMilestoneSummary();
        const hb = getHealthStreakBuffs();
        const awAps = (typeof getArtifactAwakeningSummary === 'function') ? getArtifactAwakeningSummary().apsMult : 1;
        const mult = (1 + getArtSum('aps') + getSkillTreeSum('aps') + sb.apsMult + ms.apsMult + hb.apsBonus) * awAps;
        return (base + eqAps + sb.flatAps + ms.flatAps) * mult;
      });
    }

    function getCombatOverflowSummary() {
      const nowMs = Date.now();
      return _cached('combatOverflowSum', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 250, () => {
        const sb = getSetBonusSummary();
        const ms = getMilestoneSummary();
        const hb = getHealthStreakBuffs();
        const rawAps = getRawSamuraiAps();
        const apsCap = sb.apsCap + ms.apsCapBonus;
        const apsOver = Math.max(0, rawAps - apsCap);
        const rawDbl = getArtSum('doubleSlash') + getSkillTreeSum('doubleSlash') + (getEquipStatSum('doubleSlash') / 100) + sb.doubleSlash + ms.doubleSlash;
        const dblOver = Math.max(0, rawDbl - 0.90);
        const ocActive = nowMs < (state.game.activeSkills.overclock.activeUntil || 0);
        const ocCrit = ocActive ? ms.overclockCrit : 0;
        const skillActiveOvf = ocActive || nowMs < (state.game.activeSkills.hacker.activeUntil || 0);
        const baseRawCrit = 0.08 + (getEquipStatSum('critChance') / 100) + sb.critChance + ms.critChance + ocCrit + getArtSum('critChance') + getSkillTreeSum('critChance') + hb.critBonus;
        const rawCrit = (hasSetBonus('set_ssr_chrono', 4) && skillActiveOvf) ? Math.max(1.0, baseRawCrit + 0.35) : baseRawCrit;
        const critOver = Math.max(0, rawCrit - 0.95);
        const rawCostDown = getArtSum('costDown') + getSkillTreeSum('costDown') + (getEquipStatSum('costDown') / 100) + sb.costDown + ms.costDown;
        const costOver = Math.max(0, rawCostDown - 0.75);
        const rawCdr = getArtSum('cdr') + getSkillTreeSum('cdr') + (getEquipStatSum('cdr') / 100) + sb.cdr + ms.cdr;
        const cdrOver = Math.max(0, rawCdr - 0.75);
        const rawMobHpDown = getArtSum('mobHpDown') + (getEquipStatSum('mobHpDown') / 100) + sb.mobHpDown + ms.mobHpDown;
        const mobHpOver = Math.max(0, rawMobHpDown - 0.55);
        const rawBonusChest = getArtSum('bonusChest') + getSkillTreeSum('bonusChest') + (getEquipStatSum('bonusChest') / 100) + sb.bonusChest + ms.bonusChest;
        const bonusChestOver = Math.max(0, rawBonusChest - 1.0);
        return {
          apsOver: 0,
          apsToSamuraiDmg: 0,                                  // 攻速已移除數值上限，動畫獨立封頂 8.0/s
          dblOver,
          dblToCloneDmgMult: 1 + dblOver * 2.0,                // +1% 殘影率 -> 殘影獨立 ×1.02
          critOver,
          critToCritDmgMult: 1 + critOver * 2.5,               // +1% 暴擊率 -> 暴傷獨立 ×1.025
          costOver,
          costToGoldMult: 1 + costOver * 2.0,                  // +1% 折扣 -> 金幣獨立 ×1.02
          cdrOver,
          cdrToSkillDmgMult: 1 + cdrOver * 2.5,                // +1% 冷卻 -> 主動技獨立 ×1.025
          mobHpOver,
          mobHpToBossDmgMult: 1 + mobHpOver * 2.0,             // +1% 破甲 -> 對 Boss 獨立 ×1.02
          rawBonusChest,
          bonusChestOver,
          bonusChestToRelicMult: 1 + bonusChestOver * 1.5      // +1% 額外掉箱 -> 聖物點獨立 ×1.015
        };
      });
    }

    function getSamuraiAps() {
      const nowMs = Date.now();
      return _cached('samuraiAps', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const ocSpeed = nowMs < (state.game.activeSkills.overclock.activeUntil || 0) ? 1.35 : 1.0;
        return getRawSamuraiAps() * ocSpeed;
      });
    }

    const HERO_BASE_MAX_LV = 1000;
    const HERO_MAX_ASC = 5;
    const HERO_MAX_LV = 6000;
    const HERO_EXP_50 = Math.pow(1.165, 50);
    const HERO_EXP_999 = HERO_EXP_50 * Math.pow(1.055, 949);
    const SAMURAI_EXP_49 = Math.pow(1.16, 49);
    const HERO_ASC_RATIO = Math.pow(1e5, 1 / HERO_BASE_MAX_LV);

    function getHeroAscensionForLv(lv) {
      return Math.min(HERO_MAX_ASC, Math.floor(Math.max(0, Number(lv) || 0) / HERO_BASE_MAX_LV));
    }

    function getTotalAscensionCount() {
      return Object.values(state.game.heroAscension || {}).reduce((s, v) => s + (v || 0), 0);
    }

    function getAscensionTeamMult() {
      return 1 + getTotalAscensionCount() * (0.15 + getArtSum('ascendTeamBonus'));
    }

    function getSamuraiHeroResonanceRate() {
      const lv = state.game.samuraiLv || 1;
      let rate = 0;
      SAMURAI_MILESTONES.forEach(m => {
        if (lv >= m.lv && m.heroResonance) rate += m.heroResonance;
      });
      return Math.min(0.15, rate);
    }

    function getAbyssRiftResonanceMult() {
      const best = Math.max(0, (state && state.game && state.game.abyssRift && state.game.abyssRift.bestTier) || 0);
      const baseRes = best <= 100 ? (1 + best * 0.02) : (3.0 + (best - 100) * 0.005);
      const artPerTier = getArtSum('trialBreaker');
      if (best <= 0 || artPerTier <= 0) return baseRes;
      return safeClampNum(baseRes + best * artPerTier, 1e40);
    }

    function getSamuraiSlashDamage() {
      const nowMs = Date.now();
      return _cached('samuraiSlashDmg', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const lv = state.game.samuraiLv || 1;
        const ms25Lg = Math.floor(lv / 25) * Math.log10(2.35);
        const selfStatic = getSelfMilestoneMult(SAMURAI_MILESTONES, lv, false);
        const loop500Lg = lv > 1000 ? Math.floor((lv - 1000) / 500) * Math.log10(5) : 0;
        const baseLg = Math.log10(12 + lv * 6.0) + ms25Lg + Math.log10(Math.max(1, selfStatic)) + loop500Lg;
        const base = Math.pow(10, Math.min(280, baseLg));
        const eqDmg = getEquipStatSum('samuraiDmg') / 100;
        const sb = getSetBonusSummary();
        const ms = getMilestoneSummary();
        const lb = getLifeBuffSummary();
        const synS = getSkillSynergyStatus();
        const infSk = getOverflowSkillMults();
        const realRes = lb.overloadSec > 0 ? infSk.d6DmgFullMult : (synS.legionLife ? (1 + (infSk.d6DmgFullMult - 1) * 0.35) : 1);
        const hb = getHealthStreakBuffs();
        const ovfS = getCombatOverflowSummary();
        const riftMods = typeof getAbyssRiftCombatMods === 'function' ? getAbyssRiftCombatMods() : null;
        const afxS = getEquipAffixSummary();
        const apMultsS = getApIndependentMults();
        const ocTeamMultS = typeof getArtifactOverdriveTeamMult === 'function' ? getArtifactOverdriveTeamMult() : 1;
        const awS = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { allFinalMult: 1, samuraiMult: 1 };
        const samOnlyMult = safeMulCap(
          (1 + eqDmg + sb.samuraiDmg + ms.samuraiDmg) * (1 + getArtSum('samuraiDmg') + getSkillTreeSum('samuraiDmg') + ovfS.apsToSamuraiDmg),
          safeMulCap(afxS.samuraiFinalMult * (riftMods ? riftMods.samuraiMult : 1), awS.samuraiMult, 1e120),
          1e200
        );
        const nonDiscAllGlobalMult = safeMulCap(
          safeMulCap(
            safeMulCap(
              (1 + sb.allDmg + ms.allDmg + getSkillTreeSum('allDmg'))
                * (sb.allDmgIndepMult || 1)
                * (1 + getEquipCodexBonusSummary().allDmg),
              safeMulCap(apMultsS.apAllFinalDmgMult, infSk.infSpDmgMult, 1e80),
              1e160
            ),
            safeMulCap(getStreakDamageMult(), safeMulCap(lb.dmgMult, realRes, 1e120), 1e200),
            1e240
          ),
          safeMulCap(
            safeMulCap(hb.workoutDmgMult || (1 + hb.dmgBonus), getAscensionTeamMult() * getAchievementBonusSummary().dmgMult * (1 + getArtSum('allFinalDmg')), 1e180),
            safeMulCap(safeMulCap(ocTeamMultS, awS.allFinalMult, 1e140), getAbyssRiftResonanceMult() * getEquipOverlimitTeamMult(), 1e180),
            1e220
          ),
          1e280
        );
        const nonDiscAllFinalS = safeMulCap(nonDiscAllGlobalMult, afxS.allFinalMult, 1e280);
        const baseSamNoDisc = Math.max(1, safeMulCap(safeMulCap(base, nonDiscAllFinalS, 1e280), samOnlyMult, 1e280));
        const samHyper = applyDisciplineHyperPower(baseSamNoDisc, getDisciplineDamageMult(), 292);
        const resRate = getSamuraiHeroResonanceRate();
        const resonance = resRate > 0 ? getTotalHeroDps() * resRate : 0;
        return Math.max(1, safeClampNum(samHyper + safeMulCap(resonance, samOnlyMult, 1e292), 1e292));
      });
    }

    function getHeroSingleDps(hero, lv) {
      if (lv <= 0) return 0;
      const clampedLv = Math.min(HERO_MAX_LV, lv);
      if (clampedLv <= HERO_BASE_MAX_LV) {
        const milestone = Math.pow(2.2, Math.floor(clampedLv / 25)) * getSelfMilestoneMult(HERO_MILESTONES[hero.id], clampedLv, false);
        return hero.baseDps * clampedLv * milestone;
      }
      const base1000 = hero.baseDps * HERO_BASE_MAX_LV * Math.pow(2.2, 40) * getSelfMilestoneMult(HERO_MILESTONES[hero.id], HERO_BASE_MAX_LV, false);
      const extra = clampedLv - HERO_BASE_MAX_LV; // 1 .. 5000
      const starFactor = 1000 + getSkillTreeSum('ascendBoost');
      const smoothPart = Math.pow(starFactor, 0.60 * (extra / HERO_BASE_MAX_LV));
      const stepPart = Math.pow(starFactor, 0.40 * (Math.floor(extra / 200) / 5));
      return base1000 * smoothPart * stepPart;
    }

    function getHeroGlobalDpsMultNoDisc() {
      const nowMs = Date.now();
      return _cached('heroGlobalMultNoDisc', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const eqHero = getEquipStatSum('heroDmg') / 100;
        const eqRate = getEquipStatSum('heroRate') / 100;
        const sb = getSetBonusSummary();
        const ms = getMilestoneSummary();
        const lb = getLifeBuffSummary();
        const rateMult = 1 + getArtSum('heroRate') + getSkillTreeSum('heroRate') + eqRate + sb.heroRate + ms.heroRate;
        const synH = getSkillSynergyStatus();
        const infSkH = getOverflowSkillMults();
        const realRes = lb.overloadSec > 0 ? infSkH.d6DmgFullMult : (synH.legionLife ? (1 + (infSkH.d6DmgFullMult - 1) * 0.35) : 1);
        const hb = getHealthStreakBuffs();
        const riftMods = typeof getAbyssRiftCombatMods === 'function' ? getAbyssRiftCombatMods() : null;
        const afxH = getEquipAffixSummary();
        const apMultsH = getApIndependentMults();
        const ocTeamMultH = typeof getArtifactOverdriveTeamMult === 'function' ? getArtifactOverdriveTeamMult() : 1;
        const awH = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { allFinalMult: 1, heroMult: 1 };
        const dmgMult = safeMulCap(
          safeMulCap(
            safeMulCap(
              (1 + eqHero + sb.heroDmg + ms.heroDmg)
                * (1 + getArtSum('heroDmg') + getSkillTreeSum('heroDmg'))
                * (1 + sb.allDmg + ms.allDmg + getSkillTreeSum('allDmg'))
                * (sb.allDmgIndepMult || 1)
                * (sb.heroDmgIndepMult || 1)
                * (1 + getEquipCodexBonusSummary().allDmg),
              safeMulCap(apMultsH.apAllFinalDmgMult, infSkH.infSpDmgMult, 1e80),
              1e160
            ),
            getStreakDamageMult(),
            1e200
          ),
          safeMulCap(
            safeMulCap(lb.dmgMult * realRes, hb.workoutDmgMult || (1 + hb.dmgBonus), 1e200),
            safeMulCap(
              safeMulCap(
                getAscensionTeamMult() * getAchievementBonusSummary().dmgMult * (1 + getArtSum('allFinalDmg')),
                safeMulCap(ocTeamMultH, awH.allFinalMult, 1e140),
                1e180
              ),
              safeMulCap(
                getAbyssRiftResonanceMult() * getEquipOverlimitTeamMult() * (riftMods ? riftMods.heroMult : 1),
                safeMulCap(safeMulCap(afxH.allFinalMult, afxH.heroFinalMult, 1e120), awH.heroMult, 1e160),
                1e200
              ),
              1e240
            ),
            1e260
          ),
          1e280
        );
        const overclock = nowMs < (state.game.activeSkills.overclock.activeUntil || 0)
          ? (3.5 + getSkillTreeSum('overclockPower')) : 1.0;
        return safeMulCap(rateMult * overclock, dmgMult, 1e280);
      });
    }

    function getHeroGlobalDpsMult() {
      return safeMulCap(getHeroGlobalDpsMultNoDisc(), getDisciplineDamageMult(), 1e292);
    }

    function getTotalHeroDps() {
      const nowMs = Date.now();
      return _cached('totalHeroDps', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        let sum = 0;
        HERO_CATALOG.forEach(h => { sum += getHeroSingleDps(h, state.game.heroes[h.id] || 0); });
        if (sum <= 0) return 0;
        return applyDisciplineHyperPower(safeMulCap(sum, getHeroGlobalDpsMultNoDisc(), 1e280), getDisciplineDamageMult(), 292);
      });
    }

    function getTotalCombinedDps() {
      return safeClampNum(getSamuraiSlashDamage() * getSamuraiAps() + getTotalHeroDps(), 1e292);
    }

    function getCritChance() {
      const nowMs = Date.now();
      return _cached('critChance', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const sb = getSetBonusSummary();
        const ocActive = nowMs < (state.game.activeSkills.overclock.activeUntil || 0);
        const skillActive = ocActive || nowMs < (state.game.activeSkills.hacker.activeUntil || 0);
        const riftMods = typeof getAbyssRiftCombatMods === 'function' ? getAbyssRiftCombatMods() : null;
        const cap = Math.max(0.5, 0.95 - (riftMods ? riftMods.critCapPenalty : 0));
        if (hasSetBonus('set_ssr_chrono', 4) && skillActive) return Math.min(1.0, cap + 0.05);
        const ms = getMilestoneSummary();
        const ocCrit = ocActive ? ms.overclockCrit : 0;
        const hb = getHealthStreakBuffs();
        return Math.min(cap, 0.08 + (getEquipStatSum('critChance') / 100) + sb.critChance + ms.critChance + ocCrit + getArtSum('critChance') + getSkillTreeSum('critChance') + hb.critBonus);
      });
    }

    function getCritMult() {
      const nowMs = Date.now();
      return _cached('critMult', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const sb = getSetBonusSummary();
        const hb = getHealthStreakBuffs();
        const riftMods = typeof getAbyssRiftCombatMods === 'function' ? getAbyssRiftCombatMods() : null;
        const afxC = getEquipAffixSummary();
        const awC = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { critMult: 1 };
        const baseCrit = safeMulCap(
          3.0 * (1 + getArtSum('critDmg') + getSkillTreeSum('critDmg') + (getEquipStatSum('critDmg') / 100) + sb.critDmg + getMilestoneSummary().critDmg + getEquipCodexBonusSummary().critDmg + (riftMods ? riftMods.critDmgAdd : 0)) * getCombatOverflowSummary().critToCritDmgMult,
          safeMulCap(afxC.critFinalMult, awC.critMult, 1e60),
          1e120
        );
        return safeMulCap(baseCrit, hb.critDmgMult || (1 + hb.critDmgBonus), 1e120);
      });
    }

    function getGoldMult() {
      const nowMs = Date.now();
      return _cached('goldMult', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const sb = getSetBonusSummary();
        const eqGold = getEquipStatSum('gold') / 100;
        const hacker = nowMs < (state.game.activeSkills.hacker.activeUntil || 0) ? (5.0 + getArtSum('hackerGold')) : 1.0;
        const ms = getMilestoneSummary();
        const lb = getLifeBuffSummary();
        const hb = getHealthStreakBuffs();
        const afxG = getEquipAffixSummary();
        const awG = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { goldMult: 1 };
        const discGoldBoost = (getDisciplinePerks().lifeDomain && lb.anyBoostActive) ? 2.0 : 1.0;
        const singGoldM = (typeof getSingularitySummary === 'function') ? getSingularitySummary().goldMult : 1;
        const agGoldM = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().goldMult : 1;
        const infSkG = getOverflowSkillMults();
        const baseGold = safeMulCap(
          (1 + eqGold + sb.goldMult + ms.goldMult)
            * (1 + getArtSum('gold') + getSkillTreeSum('gold'))
            * getCombatOverflowSummary().costToGoldMult
            * hacker
            * getAchievementBonusSummary().goldMult
            * (1 + getEquipCodexBonusSummary().gold),
          safeMulCap(
            safeMulCap(afxG.goldFinalMultVal, awG.goldMult, 1e80),
            safeMulCap(
              safeMulCap(getApIndependentMults().goldFinalMult * discGoldBoost, infSkG.infLooterGoldMult, 1e60),
              safeMulCap(singGoldM, agGoldM, 1e100),
              1e140
            ),
            1e180
          ),
          1e240
        );
        const boostGold = safeMulCap(lb.goldMult, hb.goldMult || (1 + hb.goldBonus), 1e200);
        return safeMulCap(safeMulCap(baseGold, boostGold, 1e292), getDisciplineGoldMult(), 1e292);
      });
    }

    function getMaxMana() {
      const nowMs = Date.now();
      return _cached('maxMana', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const sb = getSetBonusSummary();
        const agManaM = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().manaMult : 1;
        return Math.round(60 * (1 + getArtSum('mana') + (getEquipStatSum('mana') / 100) + sb.mana + getMilestoneSummary().mana) * agManaM);
      });
    }

    function getCostDiscount() {
      const nowMs = Date.now();
      return _cached('costDiscount', `${_getCombatCacheKey(nowMs)}|${_getLifeCacheKey()}`, 200, () => {
        const sb = getSetBonusSummary();
        return Math.max(0.25, 1 - getArtSum('costDown') - getSkillTreeSum('costDown') - (getEquipStatSum('costDown') / 100) - sb.costDown - getMilestoneSummary().costDown);
      });
    }

    function getWavesPerStage() {
      const wr = (typeof getSetBonusSummary === 'function' ? (getSetBonusSummary().waveReduction || 0) : 0);
      return Math.max(4, 10 - wr);
    }

    function isBossWave() {
      return !state.game.bossFailed && state.game.wave >= getWavesPerStage();
    }

