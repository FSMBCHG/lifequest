    // =========================================================================
    // 4. CORE FORMULAS: 100-STAGE PRESTIGE WALL -> 10,000+ ENDGAME SCALING
    // =========================================================================
    const ARTIFACT_HIDDEN_HARD_CAP = 100000;
    const ARTIFACT_OVERDRIVE_UNLOCK_STAGE = 5000;
    const ARTIFACT_OVERDRIVE_DUST_COSTS = [40, 75, 125, 195, 285];
    const ARTIFACT_OVERDRIVE_RELIC_COSTS = [1.5e6, 6e6, 2.5e7, 1e8, 4e8];
    const ARTIFACT_OVERDRIVE_SINGLE_MULTS = [1.0, 1.40, 2.00, 3.00, 4.50, 7.50];
    const ARTIFACT_OVERDRIVE_RES_PTS = [0, 1, 3, 6, 11, 20];
    const ARTIFACT_OVERDRIVE_RES_BASE = 1.022;

    const ARTIFACT_OC5_AWAKENINGS = {
      art_01: { name: '神經超頻解鎖', desc: '上限擴容至 Lv.60 · 武士攻速獨立 ×1.25 · 全隊終傷獨立 +45%', extraMaxLv: 20, apsMult: 1.25, allDmgAdd: 0.45 },
      art_02: { name: '高頻分子斷裂', desc: '武士斬擊終傷獨立 ×2.20', samuraiMult: 2.20 },
      art_05: { name: '鎖弱真視', desc: '上限擴容至 Lv.35 · 暴擊傷害獨立 ×1.60', extraMaxLv: 15, critMult: 1.60 },
      art_06: { name: '英靈戰吼', desc: '全體英雄總 DPS 獨立 ×2.20', heroMult: 2.20 },
      art_08: { name: '時間摺疊', desc: '離線效率獨立 ×2.00 · 全隊終傷獨立 +45%', offlineMult: 2.00, allDmgAdd: 0.45 },
      art_09: { name: '星界徵召令', desc: '上限擴容至 Lv.30 · 怪物金幣獨立 ×1.80', extraMaxLv: 12, goldMult: 1.80 },
      art_10: { name: '魔力過載爐心', desc: '上限擴容至 Lv.60 · 居合倍率獨立 ×2.00 · 全隊終傷獨立 +55%', extraMaxLv: 20, iaidoMult: 2.00, allDmgAdd: 0.55 },
      art_15: { name: '時停斬殺界', desc: '上限擴容至 Lv.25 · 對 Boss 獨立終傷 ×1.75', extraMaxLv: 10, bossMult: 1.75 },
      art_19: { name: '黃金煉成陣', desc: '怪物金幣獨立 ×2.50 · 全隊終傷獨立 +35%', goldMult: 2.50, allDmgAdd: 0.35 },
      art_22: { name: '純淨源流', desc: '上限擴容至 Lv.45 · 喝水獎勵再 ×2 · 常駐全隊終傷獨立 +60%', extraMaxLv: 15, waterMult: 2.0, allDmgAdd: 0.60 },
      art_24: { name: '不屈聖核', desc: '上限擴容至 Lv.45 · 運動／日記聖物再 ×2 · 轉生聖物點獨立 ×1.35 · 常駐全隊終傷獨立 +45%', extraMaxLv: 15, lifeRelicMult: 2.0, relicMult: 1.35, allDmgAdd: 0.45 },
      art_25: { name: '弱點標記', desc: '上限擴容至 Lv.40 · 怪物金幣獨立 ×1.50 · 全隊終傷獨立 +55%', extraMaxLv: 15, goldMult: 1.50, allDmgAdd: 0.55 },
      art_03: { name: '幻影三連', desc: '上限擴容至 Lv.35 · 殘影斬獨立 ×1.80 · 武士終傷獨立 +40%', extraMaxLv: 15, cloneMult: 1.80, samuraiAdd: 0.40 },
      art_04: { name: '修羅崩壞', desc: '暴擊傷害獨立 ×2.40', critMult: 2.40 },
      art_07: { name: '量子疊加態', desc: '上限擴容至 Lv.60 · 全體英雄總 DPS 獨立 ×1.65', extraMaxLv: 20, heroMult: 1.65 },
      art_11: { name: '次元居合', desc: '居合必殺倍率獨立 ×3.00 · 全隊終傷獨立 +50%', iaidoMult: 3.00, allDmgAdd: 0.50 },
      art_12: { name: '永動超頻', desc: '上限擴容至 Lv.30 · 超頻／駭客持續再加長 · 常駐全隊終傷獨立 +65%', extraMaxLv: 10, activeDurBonusSec: 15, allDmgAdd: 0.65 },
      art_13: { name: '零延遲運算', desc: '上限擴容至 Lv.22 · 全隊終傷獨立 +55%', extraMaxLv: 10, allDmgAdd: 0.55 },
      art_14: { name: '弑神王權', desc: '對魔王／裂隙王／試煉王獨立終傷 ×2.50', bossMult: 2.50 },
      art_16: { name: '裝甲融解', desc: '上限擴容至 Lv.28 · 對 Boss 獨立終傷 ×1.65', extraMaxLv: 13, bossMult: 1.65 },
      art_20: { name: '奇點藏寶圖', desc: '上限擴容至 Lv.26 · 暴富金幣倍率獨立 ×2.00 · 金幣獨立 ×1.40', extraMaxLv: 10, jackpotMult: 2.00, goldMult: 1.40 },
      art_26: { name: '雙核共鳴', desc: '上限擴容至 Lv.35 · 雙技連攜再 ×2 · 常駐全隊終傷獨立 +65%', extraMaxLv: 15, comboAwakeMult: 2.0, allDmgAdd: 0.65 },
      art_17: { name: '折躍引擎', desc: '上限擴容至 Lv.25 · 溢傷跳關上限 +3 關 · 離線效率獨立 ×1.50 · 全隊終傷獨立 +50%', extraMaxLv: 10, skipCapAdd: 3, offlineMult: 1.50, allDmgAdd: 0.50 },
      art_18: { name: '輪迴禁典', desc: '轉生聖物點獨立 ×2.50 · 全隊終傷獨立 +45%', relicMult: 2.50, allDmgAdd: 0.45 },
      art_21: { name: '命運千面骰', desc: '上限擴容至 Lv.25 · 轉生聖物點獨立 ×1.40 · 虛空星塵獨立 ×1.15', extraMaxLv: 10, relicMult: 1.40, dustMult: 1.15 },
      art_23: { name: '恆星紀律', desc: '上限擴容至 Lv.45 · 連勝傷害再 ×1.5 · 常駐全隊終傷獨立 +80%', extraMaxLv: 15, streakAwakeMult: 1.5, allDmgAdd: 0.80 },
      art_27: { name: '極限破界者', desc: '上限擴容至 Lv.40 · 對 Boss／裂隙王／試煉王獨立終傷 ×2.00 · 裂隙＆每週試煉星塵產出獨立 ×1.30', extraMaxLv: 15, bossMult: 2.00, trialRiftDustMult: 1.30 },
      art_28: { name: '星辰統帥', desc: '上限擴容至 Lv.35 · 全體英雄總 DPS 獨立 ×1.90', extraMaxLv: 15, heroMult: 1.90 },
      art_29: { name: '金融駭入協議', desc: '上限擴容至 Lv.35 · 怪物金幣獨立 ×2.00 · 全隊終傷獨立 +45%', extraMaxLv: 15, goldMult: 2.00, allDmgAdd: 0.45 },
      art_30: { name: '終焉奇點', desc: '全隊星界終傷獨立 ×3.00', allDmgMult: 3.00 }
    };

    const ARTIFACT_OVERDRIVE_MILESTONES = [
      { req: 1,  title: '星界覺醒啟明', desc: '全隊獨立終傷 ×1.80' },
      { req: 3,  title: '輪迴星流',     desc: '轉生聖物點獨立 ×2.50 · 轉生星塵 +25% · 轉生起始金幣大幅升級' },
      { req: 6,  title: '深淵裂解',     desc: '全隊獨立終傷 ×2.00 · 虛空星塵獨立 ×1.50 · 溢傷跳關上限 +4 關' },
      { req: 12, title: '星界鍛造共鳴', desc: '全隊獨立終傷 ×2.50 · 裝備雙星界詞條全局放大 ×1.50' },
      { req: 20, title: '高維聖域',     desc: '全隊基礎戰力永久次方升維（不受引擎熱度衰減影響）' },
      { req: 30, title: '終焉星界殿堂', desc: '全隊獨立終傷 ×12.0 · 離線自動推關上限提升至最高關 85%（至少 3,000 關）' }
    ];

    let ocMilestonesExpanded = true;
    function toggleOcMilestonesPanel() {
      ocMilestonesExpanded = !ocMilestonesExpanded;
      openArtifactOverdriveModal();
    }

    function getArtifactOverdriveLv(artId) {
      if (!artId || !state || !state.game || !state.game.artifactOverdrive) return 0;
      return Math.max(0, Math.min(5, Math.floor(Number(state.game.artifactOverdrive[artId] || 0))));
    }

    function getArtifactOverdriveSingleMult(ocLv) {
      const lv = Math.max(0, Math.min(5, Math.floor(Number(ocLv || 0))));
      return ARTIFACT_OVERDRIVE_SINGLE_MULTS[lv] || 1.0;
    }

    function getTotalArtifactOverdriveLv() {
      const map = (state && state.game && state.game.artifactOverdrive) ? state.game.artifactOverdrive : {};
      return Object.values(map).reduce((s, v) => s + Math.max(0, Math.min(5, Math.floor(Number(v || 0)))), 0);
    }

    function getTotalArtifactOverdriveResPts() {
      const g = state && state.game;
      if (!g || !g.artifactOverdrive) return 0;
      let pts = 0;
      ARTIFACT_CATALOG.forEach(a => {
        if ((g.artifacts && g.artifacts[a.id]) > 0) {
          pts += ARTIFACT_OVERDRIVE_RES_PTS[getArtifactOverdriveLv(a.id)] || 0;
        }
      });
      return pts;
    }

    function getAwakenedArtifactCount() {
      const g = state && state.game;
      if (!g || !g.artifactOverdrive) return 0;
      let cnt = 0;
      ARTIFACT_CATALOG.forEach(a => {
        if ((g.artifacts && g.artifacts[a.id]) > 0 && getArtifactOverdriveLv(a.id) >= 5) cnt++;
      });
      return cnt;
    }

    function getArtifactOverdriveMilestones() {
      return _cached('artOdMilestones', String(_perfCacheEpoch), 500, () => {
        const cnt = getAwakenedArtifactCount();
        let allFinalMult = 1;
        if (cnt >= 1) allFinalMult = safeMulCap(allFinalMult, 1.80, 1e120);
        if (cnt >= 6) allFinalMult = safeMulCap(allFinalMult, 2.00, 1e120);
        if (cnt >= 12) allFinalMult = safeMulCap(allFinalMult, 2.50, 1e120);
        if (cnt >= 30) allFinalMult = safeMulCap(allFinalMult, 12.0, 1e120);
        return {
          awakenedCount: cnt,
          allFinalMult,
          relicMult: cnt >= 3 ? 2.50 : 1.0,
          prestigeDustMult: cnt >= 3 ? 1.25 : 1.0,
          prestigeStartStageRatio: cnt >= 3 ? 0.50 : 0.35,
          dustMult: cnt >= 6 ? 1.50 : 1.0,
          skipCapAdd: cnt >= 6 ? 4 : 0,
          affixScaleMult: cnt >= 12 ? 1.50 : 1.0,
          powerExpBonus: cnt >= 20 ? 0.03 : 0,
          maxOfflineAdvance: cnt >= 30 ? 3000 : 2000,
          maxOfflineAdvanceRatio: cnt >= 30 ? 0.85 : 0.60
        };
      });
    }

    function getArtifactOverdriveExpMult() {
      return Math.pow(ARTIFACT_OVERDRIVE_RES_BASE, getTotalArtifactOverdriveResPts());
    }

    function getArtifactOverdriveTeamMult() {
      return _cached('artOdTeamMult', String(_perfCacheEpoch), 500, () =>
        safeMulCap(getArtifactOverdriveExpMult(), getArtifactOverdriveMilestones().allFinalMult, 1e120)
      );
    }

    function getArtifactAwakeningSummary() {
      return _cached('artAwakeningSum', String(_perfCacheEpoch), 500, () => {
        const g = state && state.game;
        const out = {
          awakenedCount: 0,
          allFinalMult: 1, samuraiMult: 1, heroMult: 1, bossMult: 1, critMult: 1,
          goldMult: 1, jackpotMult: 1, relicMult: 1, dustMult: 1, offlineMult: 1,
          apsMult: 1, cloneMult: 1, iaidoMult: 1, comboAwakeMult: 1,
          activeDurBonusSec: 0, skipCapAdd: 0, bossRushMult: 1, trialRiftDustMult: 1,
          waterMult: 1, lifeRelicMult: 1, streakAwakeMult: 1
        };
        if (!g || !g.artifactOverdrive) return out;
        let allDmgAdd = 0, allDmgMultProd = 1;
        let samuraiAdd = 0, samuraiMultProd = 1;
        ARTIFACT_CATALOG.forEach(a => {
          if (!((g.artifacts && g.artifacts[a.id]) > 0)) return;
          if (getArtifactOverdriveLv(a.id) < 5) return;
          const aw = ARTIFACT_OC5_AWAKENINGS[a.id];
          if (!aw) return;
          out.awakenedCount++;
          if (aw.allDmgAdd) allDmgAdd += aw.allDmgAdd;
          if (aw.allDmgMult) allDmgMultProd = safeMulCap(allDmgMultProd, aw.allDmgMult, 1e60);
          if (aw.samuraiAdd) samuraiAdd += aw.samuraiAdd;
          if (aw.samuraiMult) samuraiMultProd = safeMulCap(samuraiMultProd, aw.samuraiMult, 1e60);
          if (aw.heroMult) out.heroMult = safeMulCap(out.heroMult, aw.heroMult, 1e60);
          if (aw.bossMult) out.bossMult = safeMulCap(out.bossMult, aw.bossMult, 1e60);
          if (aw.critMult) out.critMult = safeMulCap(out.critMult, aw.critMult, 1e60);
          if (aw.goldMult) out.goldMult = safeMulCap(out.goldMult, aw.goldMult, 1e60);
          if (aw.jackpotMult) out.jackpotMult = safeMulCap(out.jackpotMult, aw.jackpotMult, 1e40);
          if (aw.relicMult) out.relicMult = safeMulCap(out.relicMult, aw.relicMult, 1e40);
          if (aw.dustMult) out.dustMult = safeMulCap(out.dustMult, aw.dustMult, 1e20);
          if (aw.offlineMult) out.offlineMult = safeMulCap(out.offlineMult, aw.offlineMult, 1e40);
          if (aw.apsMult) out.apsMult = safeMulCap(out.apsMult, aw.apsMult, 1e10);
          if (aw.cloneMult) out.cloneMult = safeMulCap(out.cloneMult, aw.cloneMult, 1e20);
          if (aw.iaidoMult) out.iaidoMult = safeMulCap(out.iaidoMult, aw.iaidoMult, 1e40);
          if (aw.comboAwakeMult) out.comboAwakeMult = safeMulCap(out.comboAwakeMult, aw.comboAwakeMult, 1e10);
          if (aw.activeDurBonusSec) out.activeDurBonusSec += aw.activeDurBonusSec;
          if (aw.skipCapAdd) out.skipCapAdd += aw.skipCapAdd;
          if (aw.bossRushMult) out.bossRushMult = safeMulCap(out.bossRushMult, aw.bossRushMult, 1e20);
          if (aw.trialRiftDustMult) out.trialRiftDustMult = safeMulCap(out.trialRiftDustMult, aw.trialRiftDustMult, 1e10);
          if (aw.waterMult) out.waterMult = safeMulCap(out.waterMult, aw.waterMult, 1e10);
          if (aw.lifeRelicMult) out.lifeRelicMult = safeMulCap(out.lifeRelicMult, aw.lifeRelicMult, 1e10);
          if (aw.streakAwakeMult) out.streakAwakeMult = safeMulCap(out.streakAwakeMult, aw.streakAwakeMult, 1e10);
        });
        out.allFinalMult = safeMulCap(1 + allDmgAdd, allDmgMultProd, 1e60);
        out.samuraiMult = safeMulCap(1 + samuraiAdd, samuraiMultProd, 1e60);
        return out;
      });
    }

    function getTotalAbyssDustMult() {
      const apDust = (typeof getApIndependentMults === 'function') ? getApIndependentMults().abyssDustFinalMult : 1;
      const perkMult = (typeof getDisciplinePerks === 'function' && getDisciplinePerks().abyssMaster) ? 1.5 : 1;
      const discDust = (typeof getDisciplineDustMult === 'function') ? getDisciplineDustMult() : 1;
      const awDust = getArtifactAwakeningSummary().dustMult || 1;
      const msDust = getArtifactOverdriveMilestones().dustMult || 1;
      const agDust = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().dustMult : 1;
      return safeMulCap(apDust * perkMult * discDust, safeMulCap(awDust * msDust, agDust, 1e12), 1e12);
    }

    function getTrialRiftDustMult() {
      const aw = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : null;
      return (aw && aw.trialRiftDustMult) ? aw.trialRiftDustMult : 1;
    }

    function getMaxStageSkipCap() {
      const setSkip = (typeof getSetBonusSummary === 'function') ? (getSetBonusSummary().skipCapAdd || 0) : 0;
      const afxSkip = (typeof getEquipAffixSummary === 'function') ? (getEquipAffixSummary().skipCapAdd || 0) : 0;
      const awSkip = getArtifactAwakeningSummary().skipCapAdd || 0;
      const msSkip = getArtifactOverdriveMilestones().skipCapAdd || 0;
      return Math.min(30, 15 + setSkip + afxSkip + awSkip + msSkip);
    }

    function getMaxOfflineAdvanceStages() {
      const ms = getArtifactOverdriveMilestones();
      const agSum = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary() : null;
      const minFloor = (ms.maxOfflineAdvance || 2000) + (agSum ? agSum.offlineCapFloorAdd : 0);
      const ratio = Math.min(0.97, (ms.maxOfflineAdvanceRatio || 0.60) + (agSum ? agSum.offlineCapRatioAdd : 0));
      const maxStg = Math.max(1, (state && state.game && state.game.maxStage) || 1);
      return Math.max(minFloor, Math.floor(maxStg * ratio));
    }

    function calcPrestigeDust(stage = state.game.stage) {
      const stg = Math.floor(Number(stage) || 0);
      if (stg < 3000) return 0;
      const base = 12 + Math.pow((stg - 2999) / 100, 0.85) * 6;
      const msDust = getArtifactOverdriveMilestones().prestigeDustMult || 1;
      const agPDust = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().prestigeDustMult : 1;
      return Math.max(1, Math.round(base * getTotalAbyssDustMult() * msDust * agPDust));
    }

    function getArtifactOverdriveCost(art, curLv) {
      if (!art || curLv < 0 || curLv >= 5) return null;
      const waveFactor = !art.unlockStage ? 1.0 : (art.unlockStage === 1000 ? 1.5 : 2.5);
      const disc = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().overdriveCostDisc : 1;
      return {
        dust: Math.max(1, Math.round(ARTIFACT_OVERDRIVE_DUST_COSTS[curLv] * disc)),
        relics: Math.max(1, Math.round(ARTIFACT_OVERDRIVE_RELIC_COSTS[curLv] * waveFactor * disc))
      };
    }

    function upgradeArtifactOverdrive(artId, reopenModal = false) {
      if ((state.game.maxStage || 1) < ARTIFACT_OVERDRIVE_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${ARTIFACT_OVERDRIVE_UNLOCK_STAGE.toLocaleString()} 關解鎖「聖物星界超頻」`, 'info');
        return;
      }
      const art = ARTIFACT_CATALOG.find(a => a.id === artId);
      if (!art) return;
      if (!((state.game.artifacts && state.game.artifacts[artId]) > 0)) {
        showToast('請先探索取得此聖物後再進行超頻！', 'info');
        return;
      }
      if (!state.game.artifactOverdrive || typeof state.game.artifactOverdrive !== 'object') {
        state.game.artifactOverdrive = {};
      }
      const curLv = getArtifactOverdriveLv(artId);
      if (curLv >= 5) {
        showToast(`【${art.name}】已達星界超頻最高階（OC+5）！`, 'info');
        return;
      }
      const cost = getArtifactOverdriveCost(art, curLv);
      if ((state.game.abyssDust || 0) < cost.dust) {
        showToast(`虛空星塵不足（需要 ✦ ${fmtNum(cost.dust)}）`, 'danger');
        return;
      }
      if ((state.game.relics || 0) < cost.relics) {
        showToast(`聖物點不足（需要 ${fmtNum(cost.relics)}）`, 'danger');
        return;
      }
      const prevAwakened = getAwakenedArtifactCount();
      state.game.abyssDust -= cost.dust;
      state.game.relics -= cost.relics;
      const nextLv = curLv + 1;
      state.game.artifactOverdrive[artId] = nextLv;
      const nextMult = getArtifactOverdriveSingleMult(nextLv);
      const nextAwakened = getAwakenedArtifactCount();
      if (typeof playSfx === 'function') playSfx(nextLv === 5 ? 'gacha_rare' : 'levelup');
      saveState();
      updateHUD();
      if (currentTab === 'battle') renderBattleDrawer();
      updateBattleHudLive(true);
      if (nextLv === 5) {
        const aw = ARTIFACT_OC5_AWAKENINGS[artId];
        if (state.settings && state.settings.confettiEnabled && typeof confetti === 'function') {
          try { confetti({ particleCount: 75, spread: 72, origin: { y: 0.55 } }); } catch (_) {}
        }
        showToast(`✨ 【${art.name}】OC+5 覺醒「${aw ? aw.name : '星界覺醒'}」！（單件 ×${nextMult.toFixed(2)} · ${aw ? aw.desc : ''}）`, 'gold');
        const hitMs = ARTIFACT_OVERDRIVE_MILESTONES.find(m => prevAwakened < m.req && nextAwakened >= m.req);
        if (hitMs) {
          setTimeout(() => showToast(`🌌 突破聖物覺醒里程碑【${hitMs.title}（${hitMs.req}/30）】！${hitMs.desc}`, 'gold'), 450);
        }
      } else {
        const ptDelta = (ARTIFACT_OVERDRIVE_RES_PTS[nextLv] || 0) - (ARTIFACT_OVERDRIVE_RES_PTS[curLv] || 0);
        showToast(`⚡ 【${art.name}】超頻突破至 OC+${nextLv}（單件 ×${nextMult.toFixed(2)} · 共鳴點 +${ptDelta}）！`, 'gold');
      }
      if (reopenModal) openArtifactOverdriveModal();
    }

    function openArtifactOverdriveModal() {
      const maxStg = (state && state.game && state.game.maxStage) || 1;
      if (maxStg < ARTIFACT_OVERDRIVE_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${ARTIFACT_OVERDRIVE_UNLOCK_STAGE.toLocaleString()} 關解鎖「聖物星界超頻」（目前最高第 ${fmtNum(maxStg)} 關）`, 'info');
        return;
      }
      if (!state.game.artifactOverdrive || typeof state.game.artifactOverdrive !== 'object') {
        state.game.artifactOverdrive = {};
      }
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('seenArtifactOverdrive');
      const g = state.game;
      const owned = ARTIFACT_CATALOG.filter(a => (g.artifacts[a.id] || 0) > 0);
      const totalOc = getTotalArtifactOverdriveLv();
      const totalPts = getTotalArtifactOverdriveResPts();
      const awakenedCnt = getAwakenedArtifactCount();
      const teamMult = getArtifactOverdriveTeamMult();
      const nextMs = ARTIFACT_OVERDRIVE_MILESTONES.find(m => awakenedCnt < m.req) || null;
      const dust = g.abyssDust || 0;
      const relics = g.relics || 0;
      openModal(`
        <div class="space-y-3 max-h-[85vh] overflow-y-auto pr-0.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-lg font-extrabold text-white flex items-center gap-2"><span class="text-cyan-400">⚡</span> 聖物星界超頻殿堂</h3>
              <p class="text-[11px] text-slate-400">以聖物點為主、少量星塵為鑰匙，越往高階增幅越強！OC+5 解鎖專屬覺醒與上限擴容（轉生永久保留）</p>
            </div>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>

          <div class="grid grid-cols-3 gap-1.5 text-center">
            <div class="p-2 rounded-xl bg-obsidian-950/90 border border-amber-400/40">
              <div class="text-[10px] text-slate-400">已覺醒 OC+5</div>
              <div class="font-mono font-black text-amber-300 text-xs mt-0.5">${awakenedCnt} / ${ARTIFACT_CATALOG.length}</div>
              <div class="text-[9px] text-slate-500">共鳴 ${totalPts} 點 (${totalOc}/${ARTIFACT_CATALOG.length * 5})</div>
            </div>
            <div class="p-2 rounded-xl bg-obsidian-950/90 border border-fuchsia-400/40">
              <div class="text-[10px] text-slate-400">指數共鳴終傷</div>
              <div class="font-mono font-black text-fuchsia-300 text-xs mt-0.5">${fmtMultCompact(teamMult)}</div>
              <div class="text-[9px] text-fuchsia-200/80">獨立乘區・加速疊乘</div>
            </div>
            <div class="p-2 rounded-xl bg-obsidian-950/90 border border-cyan-400/40">
              <div class="text-[10px] text-slate-400">星塵 / 聖物點</div>
              <div class="font-mono font-black text-cyan-300 text-[11px] mt-0.5">✦${fmtNum(dust)}</div>
              <div class="text-[9px] font-mono text-violet-300">${fmtNum(relics)} 聖物</div>
            </div>
          </div>

          <!-- 6-Tier Awakening Milestones -->
          <div class="rounded-xl bg-obsidian-950/90 border border-amber-500/35 overflow-hidden">
            <button type="button" onclick="toggleOcMilestonesPanel()" class="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-amber-500/5 transition">
              <div class="text-[11px] font-extrabold text-amber-300 truncate">
                👑 OC+5 破規里程碑（${awakenedCnt}/30）${nextMs ? `<span class="text-slate-400 font-semibold ml-1">・下一階還差 ${nextMs.req - awakenedCnt} 件</span>` : `<span class="text-emerald-300 font-semibold ml-1">・已全數覺醒！</span>`}
              </div>
              <span class="text-[10px] text-slate-400 shrink-0">${ocMilestonesExpanded ? '收合 ▾' : '展開 ▸'}</span>
            </button>
            ${ocMilestonesExpanded ? `
              <div class="px-2.5 pb-2.5 pt-1 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                ${ARTIFACT_OVERDRIVE_MILESTONES.map(m => {
                  const done = awakenedCnt >= m.req;
                  return `<div class="p-2 rounded-lg border text-[10px] ${done ? 'bg-amber-500/15 border-amber-400/50 text-amber-100' : 'bg-obsidian-900/80 border-slate-800 text-slate-400'}">
                    <div class="flex items-center justify-between gap-1 font-extrabold">
                      <span class="${done ? 'text-amber-300' : 'text-slate-300'}">${done ? '✓ ' : ''}${m.req} 件・${esc(m.title)}</span>
                      <span class="font-mono text-[9px] ${done ? 'text-emerald-300' : 'text-slate-500'}">${done ? '已生效' : `${awakenedCnt}/${m.req}`}</span>
                    </div>
                    <div class="mt-0.5 leading-snug ${done ? 'text-amber-100/90' : 'text-slate-400'}">${esc(m.desc)}</div>
                  </div>`;
                }).join('')}
              </div>
            ` : ''}
          </div>

          <div class="space-y-2 max-h-[48vh] overflow-y-auto pr-1">
            ${(() => {
              if (owned.length === 0) return `<div class="p-4 text-center text-xs text-slate-400">尚未持有任何聖物，請先抽取聖物！</div>`;
              const ocUpgradable = owned.filter(a => getArtifactOverdriveLv(a.id) < 5);
              const ocMaxed = owned.filter(a => getArtifactOverdriveLv(a.id) >= 5);
              const renderOcRow = (a, isMaxedRow = false) => {
                const ocLv = getArtifactOverdriveLv(a.id);
                const isMax = ocLv >= 5;
                const cost = getArtifactOverdriveCost(a, ocLv);
                const canAfford = !isMax && cost && dust >= cost.dust && relics >= cost.relics;
                const waveLabel = !a.unlockStage ? '第一波' : (a.unlockStage === 1000 ? '第二波' : '第三波');
                const curMult = getArtifactOverdriveSingleMult(ocLv);
                const nxtMult = !isMax ? getArtifactOverdriveSingleMult(ocLv + 1) : curMult;
                const ptDelta = !isMax ? ((ARTIFACT_OVERDRIVE_RES_PTS[ocLv + 1] || 0) - (ARTIFACT_OVERDRIVE_RES_PTS[ocLv] || 0)) : 0;
                const aw = ARTIFACT_OC5_AWAKENINGS[a.id];
                return `
                  <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${isMax ? 'border-amber-400/55 bg-amber-950/15' : (ocLv > 0 ? 'border-cyan-500/45' : 'border-slate-800')} space-y-1.5 ${isMaxedRow ? 'opacity-90' : ''}">
                    <div class="flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] text-slate-300">${waveLabel}</span>
                          <span class="text-xs font-extrabold text-white truncate">${esc(a.name)}</span>
                          <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-extrabold ${isMax ? 'bg-amber-500/25 text-amber-300 border border-amber-400/40' : ocLv > 0 ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'}">${isMax ? '✨ OC+5' : `OC+${ocLv}/5`}</span>
                        </div>
                        <div class="text-[10px] text-slate-300 mt-0.5">單件倍率：<strong class="text-cyan-300">×${curMult.toFixed(2)}</strong>${!isMax ? ` → <strong class="text-amber-300">×${nxtMult.toFixed(2)}</strong> · 共鳴點 +${ptDelta}` : ` · 共鳴點 ${ARTIFACT_OVERDRIVE_RES_PTS[5]}`}</div>
                        ${!isMax && cost ? `<div class="text-[10px] font-mono mt-0.5 ${canAfford ? 'text-amber-300' : 'text-slate-400'}">消耗：${fmtNum(cost.relics)} 聖物點 ＋ ✦${fmtNum(cost.dust)} 星塵</div>` : ''}
                      </div>
                      <button onclick="upgradeArtifactOverdrive('${a.id}', true)" ${isMax ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg text-[11px] font-extrabold shrink-0 transition ${isMax ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : canAfford ? 'bg-cyan-500 hover:bg-cyan-400 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">
                        ${isMax ? '已覺醒' : `⚡ OC+${ocLv + 1}`}
                      </button>
                    </div>
                    ${aw ? `
                      <div class="px-2 py-1 rounded-lg text-[10px] leading-snug ${isMax ? 'bg-amber-500/15 border border-amber-400/35 text-amber-200' : 'bg-slate-900/90 border border-slate-800/80 text-slate-400'}">
                        <span class="font-extrabold ${isMax ? 'text-amber-300' : 'text-fuchsia-300'}">${isMax ? '✨ 覺醒生效中' : '🔒 OC+5 覺醒'}｜${esc(aw.name)}：</span>${esc(aw.desc)}
                      </div>
                    ` : ''}
                  </div>
                `;
              };
              let html = ocUpgradable.map(a => renderOcRow(a, false)).join('');
              if (ocMaxed.length > 0) {
                html += `<div class="mt-2 px-2.5 py-1 rounded-lg bg-amber-950/30 border border-amber-500/30 text-[10px] font-semibold text-amber-300">已覺醒 OC+5 (${ocMaxed.length})</div>`;
                html += ocMaxed.map(a => renderOcRow(a, true)).join('');
              }
              return html;
            })()}
          </div>
        </div>
      `);
    }

    // =========================================================================
    // 4B. SINGULARITY VAULT (10,000+ PURE-ECONOMY FEEDBACK CORE & EXCHANGE)
    // =========================================================================
    const SINGULARITY_UNLOCK_STAGE = 10000;
    const SINGULARITY_LADDER_MAX_TIER = 108;
    const SINGULARITY_CAP_SMELT_REQ_GOLD = 1e290;
    const SINGULARITY_CAP_SMELT_DUST = 150;
    const SINGULARITY_OVERMELT_DUST = SINGULARITY_CAP_SMELT_DUST;
    const SINGULARITY_CAP_SMELT_BASE_CORES = 12;
    const SINGULARITY_CAP_SMELT_BASE_DAILY = 5;
    const SINGULARITY_OVERMELT_BASE_PER_PRESTIGE = 3;
    const SINGULARITY_OVERMELT_LADDER_BONUS = 1.50;
    const SINGULARITY_RELIC_EXCH_DUST = 100;
    const SINGULARITY_RELIC_EXCH_RATIO = 0.08;
    const SINGULARITY_AP_BASE_WEEKLY_CAP = 10;

    const SINGULARITY_AXES = [
      {
        id: 'relic',
        name: '輪迴聖源核心',
        tilt: '主吃星塵 · 輕量星金核',
        tiltCls: 'bg-violet-500/15 border-violet-400/40 text-violet-200',
        borderCls: 'border-violet-500/35',
        icon: 'sparkles',
        color: 'text-violet-300',
        desc: '獨立放大轉生聖物點倍率（同步影響換匯與日常動態聖物點）'
      },
      {
        id: 'sp',
        name: '神經算力核心',
        tilt: '星塵 ＋ 星金核雙驅動',
        tiltCls: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-200',
        borderCls: 'border-indigo-500/35',
        icon: 'cpu',
        color: 'text-indigo-300',
        desc: '獨立放大轉生 SP 倍率，且每 8 級使換匯站單次 SP 產量 +1'
      },
      {
        id: 'gold',
        name: '奇點煉金核心',
        tilt: '主吃星金核 · 輕量星塵',
        tiltCls: 'bg-amber-500/15 border-amber-400/40 text-amber-200',
        borderCls: 'border-amber-500/35',
        icon: 'coins',
        color: 'text-amber-300',
        desc: '獨立放大怪物金幣倍率，並提升階梯鑄造、每轉超熔與星界轉蛋彩蛋的星金核產量'
      },
      {
        id: 'arbitrage',
        name: '高維套利核心',
        tilt: '星塵 ＋ 星金核雙驅動',
        tiltCls: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200',
        borderCls: 'border-cyan-500/35',
        icon: 'repeat',
        color: 'text-cyan-300',
        desc: '放大換匯站聖物點產出倍率，並平滑降低 SP／AP 換匯的星塵消耗'
      }
    ];

    const SINGULARITY_MILESTONES = [
      { req: 10,  title: '輪迴自動鑄金',   desc: '執行轉生時，自動將當局跨越下階門檻的溢出金幣免費鑄造為星金核' },
      { req: 25,  title: '超熔爐心擴容 I', desc: '每轉奇點超熔上限 +2 次（基礎 3 → 5 次／轉）' },
      { req: 50,  title: '自律脈絡擴容 I', desc: '每週限量 AP 兌換上限 +2 次（基礎 10 → 12 點／週）' },
      { req: 100, title: '黃金奇點共振',   desc: '全部階梯鑄造與超熔／轉蛋彩蛋的星金核產量獨立 ×1.50' },
      { req: 200, title: '永恆套利聖殿',   desc: '每轉奇點超熔再 +3 次（共 8 次／轉）· 每週 AP 兌換再 +3 次（共 15 點／週）' }
    ];

    let singularityVaultTab = 'core';
    let singularityCoreBuyMult = 1;
    let singularityRelicExchMult = 1;
    let singularitySpExchMult = 1;
    let singularityMilestonesExpanded = false;

    function ensureSingularityState() {
      const today = typeof getTodayStr === 'function' ? getTodayStr() : '';
      const wk = typeof getIsoWeekKey === 'function' ? getIsoWeekKey() : '';
      if (!state || !state.game) {
        return {
          cores: 0, smeltTier: 0, capSmeltDay: today, capSmeltCount: 0, prestigeSmeltCount: 0,
          axes: { relic: 0, sp: 0, gold: 0, arbitrage: 0 },
          spExchangedTotal: 0, apWeekKey: wk, apWeekCount: 0,
          totalSmeltedCores: 0, totalDustSpent: 0
        };
      }
      const g = state.game;
      const toInt = (v) => (typeof v === 'number' && isFinite(v) && v > 0) ? Math.floor(v) : 0;
      if (!g.singularity || typeof g.singularity !== 'object' || Array.isArray(g.singularity)) {
        g.singularity = {
          cores: 0, smeltTier: 0, capSmeltDay: today, capSmeltCount: 0, prestigeSmeltCount: 0,
          axes: { relic: 0, sp: 0, gold: 0, arbitrage: 0 },
          spExchangedTotal: 0, apWeekKey: wk, apWeekCount: 0,
          totalSmeltedCores: 0, totalDustSpent: 0
        };
      }
      const sg = g.singularity;
      sg.cores = toInt(sg.cores);
      sg.smeltTier = Math.min(SINGULARITY_LADDER_MAX_TIER, toInt(sg.smeltTier));
      if (!sg.axes || typeof sg.axes !== 'object' || Array.isArray(sg.axes)) {
        sg.axes = { relic: 0, sp: 0, gold: 0, arbitrage: 0 };
      }
      sg.axes.relic = toInt(sg.axes.relic);
      sg.axes.sp = toInt(sg.axes.sp);
      sg.axes.gold = toInt(sg.axes.gold);
      sg.axes.arbitrage = toInt(sg.axes.arbitrage);
      sg.spExchangedTotal = toInt(sg.spExchangedTotal);
      sg.totalSmeltedCores = toInt(sg.totalSmeltedCores);
      sg.totalDustSpent = toInt(sg.totalDustSpent);
      sg.capSmeltCount = toInt(sg.capSmeltCount);
      sg.prestigeSmeltCount = toInt(sg.prestigeSmeltCount);
      sg.apWeekCount = toInt(sg.apWeekCount);
      if (typeof sg.capSmeltDay !== 'string') sg.capSmeltDay = '';
      if (today && sg.capSmeltDay !== today) {
        sg.capSmeltDay = today;
        sg.capSmeltCount = 0;
      }
      if (typeof sg.apWeekKey !== 'string') sg.apWeekKey = '';
      if (wk && sg.apWeekKey !== wk) {
        sg.apWeekKey = wk;
        sg.apWeekCount = 0;
      }
      return sg;
    }

    function getSingularityLadderCost(tier) {
      const t = Math.max(0, Math.floor(Number(tier) || 0));
      return Math.pow(10, 75 + t * 2);
    }

    function getSingularityLadderBaseYield(tier) {
      const t = Math.max(0, Math.floor(Number(tier) || 0));
      return 2 + Math.floor(t / 10);
    }

    function getSingularityOvermeltGoldReq() {
      const maxStg = Math.max(SINGULARITY_UNLOCK_STAGE, (state && state.game && state.game.maxStage) || SINGULARITY_UNLOCK_STAGE);
      const startG = (typeof calcPrestigeStartGold === 'function') ? calcPrestigeStartGold(maxStg) : 1e75;
      return Math.min(1e290, Math.max(1e75, safeMulCap(startG, 1e4, 1e290)));
    }

    function getSingularityOvermeltBaseCores(gold, ladderDone = false) {
      const gLg = Math.log10(Math.max(1e75, Number(gold) || 1e75));
      const base = Math.floor(6 + Math.max(0, gLg - 75) * 0.16);
      return Math.max(1, Math.round(base * (ladderDone ? SINGULARITY_OVERMELT_LADDER_BONUS : 1.0)));
    }

    function previewSingularityOvermelt(meltAll = false) {
      const sum = getSingularitySummary();
      const curStage = (state && state.game && state.game.stage) || 1;
      const gold = Number((state && state.game && state.game.gold) || 0);
      const dust = Number((state && state.game && state.game.abyssDust) || 0);
      const goldReq = getSingularityOvermeltGoldReq();
      const stageOk = curStage >= SINGULARITY_UNLOCK_STAGE;
      const goldOk = gold >= goldReq;
      const rem = sum.overmeltRem;
      const maxByDust = Math.floor(dust / SINGULARITY_OVERMELT_DUST);
      const batches = meltAll ? Math.min(rem, maxByDust) : (rem > 0 && maxByDust >= 1 ? 1 : 0);
      const displayBatches = batches > 0 ? batches : (meltAll ? Math.max(1, rem) : 1);
      const perMeltCores = Math.max(1, Math.round(getSingularityOvermeltBaseCores(Math.max(gold, goldReq), sum.ladderDone) * sum.coreYieldMult));
      const totalCores = perMeltCores * displayBatches;
      const totalDust = displayBatches * SINGULARITY_OVERMELT_DUST;
      const canMelt = sum.unlocked && stageOk && goldOk && batches > 0;
      return {
        batches: displayBatches,
        affordableBatches: batches,
        perMeltCores,
        totalCores,
        totalDust,
        goldReq,
        stageOk,
        goldOk,
        dustOk: dust >= totalDust,
        canMelt
      };
    }

    function getSingularityAxisCost(axisId, lv) {
      const l = Math.max(0, Math.floor(Number(lv) || 0));
      const cleanCost = (raw) => {
        const clamped = safeClampNum(raw, 1e290);
        return Math.max(1, clamped < 1e15 ? Math.round(clamped) : clamped);
      };
      if (axisId === 'relic') {
        return {
          dust: cleanCost((160 + l * 95 + l * l * 14) * Math.pow(1.025, l)),
          cores: cleanCost(1 + l * 0.45 + Math.pow(l, 1.35) * 0.12)
        };
      }
      if (axisId === 'sp') {
        return {
          dust: cleanCost((140 + l * 85 + l * l * 12) * Math.pow(1.022, l)),
          cores: cleanCost(2 + l * 0.90 + Math.pow(l, 1.40) * 0.20)
        };
      }
      if (axisId === 'gold') {
        return {
          dust: cleanCost((60 + l * 35 + l * l * 5) * Math.pow(1.018, l)),
          cores: cleanCost(3 + l * 1.40 + Math.pow(l, 1.45) * 0.28)
        };
      }
      return {
        dust: cleanCost((120 + l * 75 + l * l * 10) * Math.pow(1.022, l)),
        cores: cleanCost(2 + l * 0.80 + Math.pow(l, 1.38) * 0.18)
      };
    }

    function getSingularitySummary() {
      const maxStg = (state && state.game && state.game.maxStage) || 1;
      const unlocked = maxStg >= SINGULARITY_UNLOCK_STAGE;
      const dayKey = typeof getTodayStr === 'function' ? getTodayStr() : '';
      const wkKey = typeof getIsoWeekKey === 'function' ? getIsoWeekKey() : '';
      return _cached('singularitySum', `${_perfCacheEpoch}|${unlocked ? 1 : 0}|${dayKey}|${wkKey}`, 500, () => {
        if (!unlocked) {
          return {
            unlocked: false, cores: 0, smeltTier: 0, ladderDone: false, totalCoreLv: 0,
            axes: { relic: 0, sp: 0, gold: 0, arbitrage: 0 },
            relicMult: 1, spMult: 1, spBatchAmt: 1, goldMult: 1, coreYieldMult: 1,
            arbitrageRelicMult: 1, arbitrageDustDisc: 1,
            overmeltLimit: SINGULARITY_OVERMELT_BASE_PER_PRESTIGE, overmeltUsed: 0, overmeltRem: SINGULARITY_OVERMELT_BASE_PER_PRESTIGE,
            capSmeltLimit: SINGULARITY_OVERMELT_BASE_PER_PRESTIGE, capSmeltUsed: 0, capSmeltRem: SINGULARITY_OVERMELT_BASE_PER_PRESTIGE,
            apWeeklyCap: SINGULARITY_AP_BASE_WEEKLY_CAP, apWeekUsed: 0, apWeekRem: SINGULARITY_AP_BASE_WEEKLY_CAP,
            autoSmeltOnPrestige: false
          };
        }
        const sg = ensureSingularityState();
        const relicLv = sg.axes.relic || 0;
        const spLv = sg.axes.sp || 0;
        const goldLv = sg.axes.gold || 0;
        const arbLv = sg.axes.arbitrage || 0;
        const totalCoreLv = relicLv + spLv + goldLv + arbLv;
        const relicLg = Math.log10(1 + 0.35 * relicLv)
          + Math.min(relicLv, 250) * Math.log10(1.06)
          + Math.max(0, relicLv - 250) * Math.log10(1.025);
        const relicMult = Math.pow(10, Math.min(40, relicLg));
        const spMult = safeClampNum(1 + 0.12 * spLv, 1e4);
        const spBatchAmt = 1 + Math.floor(spLv / 8);
        const goldLg = Math.min(goldLv, 500) * Math.log10(1.32);
        const goldMult = Math.pow(10, Math.min(60, goldLg));
        const agSing = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary() : null;
        const coreYieldMult = (1 + 0.08 * goldLv) * (totalCoreLv >= 100 ? 1.50 : 1.0) * (1 + (agSing ? agSing.singCoreYieldAdd : 0));
        const arbitrageRelicMult = (1 + 0.15 * arbLv) * (agSing ? agSing.singArbRelicMult : 1);
        const arbitrageDustDisc = Math.max(0.20, (1 / (1 + 0.04 * arbLv)) * (agSing ? agSing.singArbDustDisc : 1));
        const overmeltLimit = SINGULARITY_OVERMELT_BASE_PER_PRESTIGE + (totalCoreLv >= 25 ? 2 : 0) + (totalCoreLv >= 200 ? 3 : 0);
        const overmeltUsed = sg.prestigeSmeltCount || 0;
        const overmeltRem = Math.max(0, overmeltLimit - overmeltUsed);
        const apWeeklyCap = SINGULARITY_AP_BASE_WEEKLY_CAP + (totalCoreLv >= 50 ? 2 : 0) + (totalCoreLv >= 200 ? 3 : 0);
        const apWeekUsed = sg.apWeekCount || 0;
        return {
          unlocked: true,
          cores: sg.cores,
          smeltTier: sg.smeltTier,
          ladderDone: sg.smeltTier >= SINGULARITY_LADDER_MAX_TIER,
          totalCoreLv,
          axes: { relic: relicLv, sp: spLv, gold: goldLv, arbitrage: arbLv },
          relicMult,
          spMult,
          spBatchAmt,
          goldMult,
          coreYieldMult,
          arbitrageRelicMult,
          arbitrageDustDisc,
          overmeltLimit,
          overmeltUsed,
          overmeltRem,
          capSmeltLimit: overmeltLimit,
          capSmeltUsed: overmeltUsed,
          capSmeltRem: overmeltRem,
          apWeeklyCap,
          apWeekUsed,
          apWeekRem: Math.max(0, apWeeklyCap - apWeekUsed),
          autoSmeltOnPrestige: totalCoreLv >= 10
        };
      });
    }

    function getSingularitySpExchangeCost(index, dustDisc) {
      const idx = Math.max(0, Math.floor(Number(index) || 0));
      const disc = (typeof dustDisc === 'number' && isFinite(dustDisc)) ? Math.max(0.20, Math.min(1, dustDisc)) : 1;
      return {
        cores: Math.max(2, Math.round(3 + idx * 0.65 + Math.pow(idx, 1.25) * 0.12)),
        dust: Math.max(50, Math.round((150 + idx * 45 + Math.pow(idx, 1.35) * 8) * disc))
      };
    }

    function getSingularityApExchangeCost(weekIdx, dustDisc) {
      const idx = Math.max(0, Math.floor(Number(weekIdx) || 0));
      const disc = (typeof dustDisc === 'number' && isFinite(dustDisc)) ? Math.max(0.20, Math.min(1, dustDisc)) : 1;
      return {
        cores: Math.round(5 + idx * 2.5),
        dust: Math.max(100, Math.round((300 + idx * 140) * disc))
      };
    }

    function getSingularityRelicExchangeUnit() {
      const maxStg = Math.max(SINGULARITY_UNLOCK_STAGE, (state && state.game && state.game.maxStage) || SINGULARITY_UNLOCK_STAGE);
      const anchor = calcPrestigeRelicsForStage(maxStg);
      const sum = getSingularitySummary();
      const val = safeMulCap(safeMulCap(anchor, SINGULARITY_RELIC_EXCH_RATIO, 1e292), sum.arbitrageRelicMult, 1e292);
      return Math.max(1, val < 1e15 ? Math.round(val) : val);
    }

    function previewSingularityLadderSmelt(goldPool = null, maxSteps = Infinity) {
      const sum = getSingularitySummary();
      if (!sum.unlocked || sum.ladderDone) return { tiers: 0, totalGoldCost: 0, totalCores: 0, nextTier: sum.smeltTier };
      let remGold = goldPool !== null ? Number(goldPool || 0) : Number((state && state.game && state.game.gold) || 0);
      let cursor = sum.smeltTier;
      let tiers = 0;
      let totalGoldCost = 0;
      let totalCores = 0;
      while (cursor < SINGULARITY_LADDER_MAX_TIER && tiers < maxSteps) {
        const cost = getSingularityLadderCost(cursor);
        if (!isFinite(cost) || remGold < cost) break;
        remGold -= cost;
        totalGoldCost += cost;
        totalCores += Math.max(1, Math.round(getSingularityLadderBaseYield(cursor) * sum.coreYieldMult));
        cursor++;
        tiers++;
      }
      return { tiers, totalGoldCost, totalCores, nextTier: cursor };
    }

    function smeltSingularityLadder(allAffordable = false) {
      if ((state.game.maxStage || 1) < SINGULARITY_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${SINGULARITY_UNLOCK_STAGE.toLocaleString()} 關解鎖「星界奇點殿堂」`, 'info');
        return;
      }
      const sg = ensureSingularityState();
      if (sg.smeltTier >= SINGULARITY_LADDER_MAX_TIER) {
        showToast('已完成全部 108 階常規鑄造，請改用「🔥 封頂超熔」！', 'info');
        return;
      }
      const plan = previewSingularityLadderSmelt(state.game.gold, allAffordable ? Infinity : 1);
      if (plan.tiers <= 0) {
        const nextCost = getSingularityLadderCost(sg.smeltTier);
        showToast(`金幣不足（下一階需要 ${fmtNum(nextCost)} G）`, 'danger');
        return;
      }
      state.game.gold = Math.max(0, state.game.gold - plan.totalGoldCost);
      sg.smeltTier = Math.min(SINGULARITY_LADDER_MAX_TIER, sg.smeltTier + plan.tiers);
      sg.cores += plan.totalCores;
      sg.totalSmeltedCores += plan.totalCores;
      invalidatePerfCaches();
      if (typeof playSfx === 'function') playSfx(sg.smeltTier >= SINGULARITY_LADDER_MAX_TIER ? 'gacha_rare' : 'levelup');
      saveState();
      updateHUD();
      if (currentTab === 'battle' && battleDrawerTab === 'artifacts') renderBattleDrawer();
      updateBattleHudLive(true);
      if (sg.smeltTier >= SINGULARITY_LADDER_MAX_TIER) {
        if (state.settings && state.settings.confettiEnabled && typeof confetti === 'function') {
          try { confetti({ particleCount: 70, spread: 70, origin: { y: 0.55 } }); } catch (_) {}
        }
        showToast(`🔥 鑄造達標 108/108！獲得 🪙 +${fmtNum(plan.totalCores)} 星金核，每轉奇點超熔產量額外 ×1.50！`, 'gold');
      } else {
        showToast(`🪙 鑄造成功！跨越 ${plan.tiers} 階，獲得 +${fmtNum(plan.totalCores)} 星金核（進度 ${sg.smeltTier}/${SINGULARITY_LADDER_MAX_TIER}）`, 'gold');
      }
      openSingularityVaultModal('core', { preserveScroll: true });
    }

    function executeSingularityCapOvermelt(meltAll = false) {
      if ((state.game.maxStage || 1) < SINGULARITY_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${SINGULARITY_UNLOCK_STAGE.toLocaleString()} 關解鎖「星界奇點殿堂」`, 'info');
        return;
      }
      const sg = ensureSingularityState();
      const sum = getSingularitySummary();
      const plan = previewSingularityOvermelt(!!meltAll);
      if ((state.game.stage || 1) < SINGULARITY_UNLOCK_STAGE) {
        showToast(`本輪需推進至第 ${SINGULARITY_UNLOCK_STAGE.toLocaleString()} 關以上才可進行奇點超熔！`, 'danger');
        return;
      }
      if (sum.overmeltRem <= 0) {
        showToast(`本輪奇點超熔次數已用盡（${sum.overmeltUsed}/${sum.overmeltLimit}），轉生後自動重置！`, 'info');
        return;
      }
      if ((state.game.gold || 0) < plan.goldReq) {
        showToast(`金幣尚未達本輪超熔門檻（需要 ${fmtNum(plan.goldReq)} G）`, 'danger');
        return;
      }
      if (plan.affordableBatches <= 0) {
        showToast(`虛空星塵不足（每次需 ✦ ${fmtNum(SINGULARITY_OVERMELT_DUST)}）`, 'danger');
        return;
      }
      state.game.gold = Math.min(Math.floor(state.game.gold * 0.001), 1e287);
      state.game.abyssDust -= plan.totalDust;
      sg.totalDustSpent += plan.totalDust;
      sg.prestigeSmeltCount = (sg.prestigeSmeltCount || 0) + plan.affordableBatches;
      sg.cores += plan.totalCores;
      sg.totalSmeltedCores += plan.totalCores;
      invalidatePerfCaches();
      if (typeof playSfx === 'function') playSfx('gacha_rare');
      if (state.settings && state.settings.confettiEnabled && typeof confetti === 'function') {
        try { confetti({ particleCount: plan.affordableBatches > 1 ? 80 : 55, spread: 70, origin: { y: 0.55 } }); } catch (_) {}
      }
      saveState();
      updateHUD();
      if (currentTab === 'battle' && battleDrawerTab === 'artifacts') renderBattleDrawer();
      updateBattleHudLive(true);
      showToast(`🔥 奇點超熔 ×${plan.affordableBatches} 完成！金庫已壓縮，獲得 🪙 +${fmtNum(plan.totalCores)} 星金核（本輪 ${sg.prestigeSmeltCount}/${sum.overmeltLimit}）`, 'gold');
      openSingularityVaultModal('core', { preserveScroll: true });
    }

    function autoSmeltLadderOnPrestige() {
      const sum = getSingularitySummary();
      if (!sum.unlocked || !sum.autoSmeltOnPrestige || sum.ladderDone) return null;
      const plan = previewSingularityLadderSmelt(state.game.gold, Infinity);
      if (plan.tiers <= 0) return null;
      const sg = ensureSingularityState();
      state.game.gold = Math.max(0, state.game.gold - plan.totalGoldCost);
      sg.smeltTier = Math.min(SINGULARITY_LADDER_MAX_TIER, sg.smeltTier + plan.tiers);
      sg.cores += plan.totalCores;
      sg.totalSmeltedCores += plan.totalCores;
      invalidatePerfCaches();
      return { tiers: plan.tiers, cores: plan.totalCores };
    }

    function calcSingularityAxisBulk(axisId, mult = 1) {
      const sg = ensureSingularityState();
      const curLv = sg.axes[axisId] || 0;
      const dustPool = Number((state && state.game && state.game.abyssDust) || 0);
      const corePool = Number(sg.cores || 0);
      if (mult === 1) {
        const c = getSingularityAxisCost(axisId, curLv);
        return { levels: 1, dust: c.dust, cores: c.cores, canAfford: dustPool >= c.dust && corePool >= c.cores };
      }
      if (mult === 10) {
        let dust = 0, cores = 0;
        for (let i = 0; i < 10; i++) {
          const c = getSingularityAxisCost(axisId, curLv + i);
          dust = safeClampNum(dust + c.dust, 1e290);
          cores = safeClampNum(cores + c.cores, 1e290);
        }
        return { levels: 10, dust, cores, canAfford: dustPool >= dust && corePool >= cores };
      }
      // MAX mode: up to 200 levels per click
      let dust = 0, cores = 0, count = 0;
      while (count < 200) {
        const c = getSingularityAxisCost(axisId, curLv + count);
        if (dust + c.dust > dustPool || cores + c.cores > corePool) break;
        dust += c.dust;
        cores += c.cores;
        count++;
      }
      if (count === 0) {
        const c1 = getSingularityAxisCost(axisId, curLv);
        return { levels: 1, dust: c1.dust, cores: c1.cores, canAfford: false };
      }
      return { levels: count, dust, cores, canAfford: true };
    }

    function upgradeSingularityAxis(axisId) {
      if ((state.game.maxStage || 1) < SINGULARITY_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${SINGULARITY_UNLOCK_STAGE.toLocaleString()} 關解鎖「星界奇點殿堂」`, 'info');
        return;
      }
      const axis = SINGULARITY_AXES.find(a => a.id === axisId);
      if (!axis) return;
      const sg = ensureSingularityState();
      const prevTotal = sg.axes.relic + sg.axes.sp + sg.axes.gold + sg.axes.arbitrage;
      const bulk = calcSingularityAxisBulk(axisId, singularityCoreBuyMult);
      if (bulk.levels <= 0 || !bulk.canAfford) {
        if ((state.game.abyssDust || 0) < bulk.dust) {
          showToast(`虛空星塵不足（需要 ✦ ${fmtNum(bulk.dust)}）`, 'danger');
        } else {
          showToast(`星金核不足（需要 🪙 ${fmtNum(bulk.cores)}）`, 'danger');
        }
        return;
      }
      state.game.abyssDust -= bulk.dust;
      sg.cores -= bulk.cores;
      sg.totalDustSpent += bulk.dust;
      sg.axes[axisId] = (sg.axes[axisId] || 0) + bulk.levels;
      const nextTotal = sg.axes.relic + sg.axes.sp + sg.axes.gold + sg.axes.arbitrage;
      invalidatePerfCaches();
      const hitMs = SINGULARITY_MILESTONES.filter(m => prevTotal < m.req && nextTotal >= m.req);
      if (typeof playSfx === 'function') playSfx(hitMs.length > 0 ? 'gacha_rare' : 'node_up');
      saveState();
      updateHUD();
      if (currentTab === 'battle' && battleDrawerTab === 'artifacts') renderBattleDrawer();
      updateBattleHudLive(true);
      if (hitMs.length > 0) {
        if (state.settings && state.settings.confettiEnabled && typeof confetti === 'function') {
          try { confetti({ particleCount: 70, spread: 72, origin: { y: 0.55 } }); } catch (_) {}
        }
        const lastMs = hitMs[hitMs.length - 1];
        showToast(`🌌 【${axis.name}】+${bulk.levels} 級！突破奇點里程碑「${lastMs.title}（${lastMs.req} 階）」：${lastMs.desc}`, 'gold');
      } else {
        showToast(`⚡ 【${axis.name}】升級 +${bulk.levels} 級（Lv.${sg.axes[axisId]}）`, 'gold');
      }
      openSingularityVaultModal('core', { preserveScroll: true });
    }

    function exchangeSingularityRelics() {
      if ((state.game.maxStage || 1) < SINGULARITY_UNLOCK_STAGE) return;
      const sg = ensureSingularityState();
      const dustPool = Number(state.game.abyssDust || 0);
      const maxBatches = Math.min(500, Math.floor(dustPool / SINGULARITY_RELIC_EXCH_DUST));
      const batches = singularityRelicExchMult === 'MAX' ? maxBatches : singularityRelicExchMult;
      const totalDust = batches * SINGULARITY_RELIC_EXCH_DUST;
      if (batches <= 0 || dustPool < totalDust) {
        showToast(`虛空星塵不足（每次需 ✦ ${SINGULARITY_RELIC_EXCH_DUST}）`, 'danger');
        return;
      }
      const unitRelics = getSingularityRelicExchangeUnit();
      const totalRelics = safeMulCap(unitRelics, batches, 1e292);
      state.game.abyssDust -= totalDust;
      sg.totalDustSpent += totalDust;
      state.game.relics = safeClampNum((state.game.relics || 0) + totalRelics, 1e292);
      invalidatePerfCaches();
      if (typeof playSfx === 'function') playSfx('chest');
      saveState();
      updateHUD();
      if (currentTab === 'battle' && battleDrawerTab === 'artifacts') renderBattleDrawer();
      updateBattleHudLive(true);
      showToast(`💎 換匯成功！消耗 ✦ ${fmtNum(totalDust)} 星塵，獲得 +${fmtNum(totalRelics)} 聖物點（${batches} 批）`, 'gold');
      openSingularityVaultModal('exchange', { preserveScroll: true });
    }

    function calcSingularitySpExchPlan(batches) {
      const sg = ensureSingularityState();
      const sum = getSingularitySummary();
      let totalCores = 0, totalDust = 0;
      for (let i = 0; i < batches; i++) {
        const c = getSingularitySpExchangeCost(sg.spExchangedTotal + i, sum.arbitrageDustDisc);
        totalCores += c.cores;
        totalDust += c.dust;
      }
      const totalSp = batches * sum.spBatchAmt;
      const canAfford = sg.cores >= totalCores && (state.game.abyssDust || 0) >= totalDust;
      return { batches, totalCores, totalDust, totalSp, canAfford };
    }

    function exchangeSingularitySp() {
      if ((state.game.maxStage || 1) < SINGULARITY_UNLOCK_STAGE) return;
      const sg = ensureSingularityState();
      const plan = calcSingularitySpExchPlan(singularitySpExchMult);
      if (!plan.canAfford) {
        if (sg.cores < plan.totalCores) showToast(`星金核不足（需要 🪙 ${fmtNum(plan.totalCores)}）`, 'danger');
        else showToast(`虛空星塵不足（需要 ✦ ${fmtNum(plan.totalDust)}）`, 'danger');
        return;
      }
      sg.cores -= plan.totalCores;
      state.game.abyssDust -= plan.totalDust;
      sg.totalDustSpent += plan.totalDust;
      sg.spExchangedTotal += plan.batches;
      state.game.skillPointsEarned = (state.game.skillPointsEarned || 0) + plan.totalSp;
      invalidatePerfCaches();
      if (typeof playSfx === 'function') playSfx('levelup');
      saveState();
      updateHUD();
      if (currentTab === 'battle' && (battleDrawerTab === 'skills' || battleDrawerTab === 'artifacts')) renderBattleDrawer();
      updateBattleHudLive(true);
      showToast(`🧠 精煉成功！獲得 +${fmtNum(plan.totalSp)} 天賦點 (SP)（共 ${plan.batches} 批）`, 'gold');
      openSingularityVaultModal('exchange', { preserveScroll: true });
    }

    function exchangeSingularityAp() {
      if ((state.game.maxStage || 1) < SINGULARITY_UNLOCK_STAGE) return;
      const heat = typeof getDisciplineEngineHeat === 'function' ? getDisciplineEngineHeat() : { status: 'full' };
      if (heat.status === 'dormant') {
        showToast('自律外掛引擎目前休眠中！請先完成 2 個不同生活模組喚醒引擎後再兌換 AP', 'danger');
        return;
      }
      const sg = ensureSingularityState();
      const sum = getSingularitySummary();
      if (sum.apWeekRem <= 0) {
        showToast(`本週 AP 兌換配額已滿（${sum.apWeekUsed}/${sum.apWeeklyCap}），每週一重置！`, 'info');
        return;
      }
      const cost = getSingularityApExchangeCost(sg.apWeekCount, sum.arbitrageDustDisc);
      if (sg.cores < cost.cores) {
        showToast(`星金核不足（需要 🪙 ${fmtNum(cost.cores)}）`, 'danger');
        return;
      }
      if ((state.game.abyssDust || 0) < cost.dust) {
        showToast(`虛空星塵不足（需要 ✦ ${fmtNum(cost.dust)}）`, 'danger');
        return;
      }
      sg.cores -= cost.cores;
      state.game.abyssDust -= cost.dust;
      sg.totalDustSpent += cost.dust;
      sg.apWeekCount += 1;
      state.game.apEarned = (state.game.apEarned || 0) + 1;
      invalidatePerfCaches();
      if (typeof playSfx === 'function') playSfx('levelup');
      saveState();
      updateHUD();
      if (currentTab === 'battle' && (battleDrawerTab === 'skills' || battleDrawerTab === 'artifacts')) renderBattleDrawer();
      updateBattleHudLive(true);
      showToast(`🌿 兌換成功！獲得 +1 自律點 (AP)（本週 ${sg.apWeekCount}/${sum.apWeeklyCap}）`, 'gold');
      openSingularityVaultModal('exchange', { preserveScroll: true });
    }

    function setSingularityVaultTab(tab) {
      singularityVaultTab = tab === 'exchange' ? 'exchange' : 'core';
      openSingularityVaultModal(singularityVaultTab);
    }
    function setSingularityCoreBuyMult(m) {
      singularityCoreBuyMult = m;
      openSingularityVaultModal('core', { preserveScroll: true });
    }
    function setSingularityRelicExchMult(m) {
      singularityRelicExchMult = m;
      openSingularityVaultModal('exchange', { preserveScroll: true });
    }
    function setSingularitySpExchMult(m) {
      singularitySpExchMult = m;
      openSingularityVaultModal('exchange', { preserveScroll: true });
    }
    function toggleSingularityMilestonesPanel() {
      singularityMilestonesExpanded = !singularityMilestonesExpanded;
      openSingularityVaultModal('core', { preserveScroll: true });
    }

    function formatSingularityAxisEffect(axisId, sum) {
      if (axisId === 'relic') return `轉生聖物點 ${fmtMultCompact(sum.relicMult)}`;
      if (axisId === 'sp') return `轉生 SP ${fmtMultCompact(sum.spMult)} · 換匯 +${fmtNum(sum.spBatchAmt)} SP/批`;
      if (axisId === 'gold') return `怪物金幣 ${fmtMultCompact(sum.goldMult)} · 核產量 ${fmtMultCompact(sum.coreYieldMult)}`;
      return `換匯聖物 ${fmtMultCompact(sum.arbitrageRelicMult)} · 星塵省 ${Math.round((1 - sum.arbitrageDustDisc) * 100)}%`;
    }

    function openSingularityVaultModal(tab = null, opts = {}) {
      const maxStg = (state && state.game && state.game.maxStage) || 1;
      if (maxStg < SINGULARITY_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${SINGULARITY_UNLOCK_STAGE.toLocaleString()} 關解鎖「星界奇點殿堂」（目前最高第 ${fmtNum(maxStg)} 關）`, 'info');
        return;
      }
      if (tab === 'core' || tab === 'exchange') singularityVaultTab = tab;
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('seenSingularityVault');
      const sg = ensureSingularityState();
      const sum = getSingularitySummary();
      const g = state.game;
      const dust = g.abyssDust || 0;
      const gold = g.gold || 0;
      const relics = g.relics || 0;
      const nextMs = SINGULARITY_MILESTONES.find(m => sum.totalCoreLv < m.req) || null;
      const modalPanel = document.getElementById('modal-panel');
      const savedScrollTop = (opts && opts.preserveScroll && modalPanel) ? (modalPanel.scrollTop || 0) : null;

      let bodyHtml = '';
      if (singularityVaultTab === 'core') {
        const goldMatched = typeof isEquipPresetMatched === 'function' ? isEquipPresetMatched('gold') : true;
        let ladderHtml = '';
        if (!sum.ladderDone) {
          const nextCost = getSingularityLadderCost(sg.smeltTier);
          const onePlan = previewSingularityLadderSmelt(gold, 1);
          const allPlan = previewSingularityLadderSmelt(gold, Infinity);
          const pct = Math.min(100, Math.round((sg.smeltTier / SINGULARITY_LADDER_MAX_TIER) * 100));
          ladderHtml = `
            <div class="rounded-2xl p-3 bg-gradient-to-br from-amber-500/12 via-obsidian-950/95 to-fuchsia-500/10 border border-amber-400/45 space-y-2.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">🪙 金幣壓縮反應爐｜常規階梯首破鑄造</div>
                <span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-[10px] font-mono font-bold text-amber-200">${sg.smeltTier} / ${SINGULARITY_LADDER_MAX_TIER} 階</span>
              </div>
              <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-fuchsia-400 transition-all" style="width:${pct}%"></div>
              </div>
              <div class="flex items-center justify-between gap-2 text-[11px] flex-wrap">
                <span class="text-slate-300">下階門檻：<strong class="font-mono text-amber-200">${fmtNum(nextCost)} G</strong></span>
                <span class="text-slate-300">可鑄：<strong class="font-mono text-emerald-300">${allPlan.tiers > 0 ? `+${allPlan.tiers} 階 / 🪙${fmtNum(allPlan.totalCores)}` : '金幣尚未達標'}</strong></span>
              </div>
              <div class="flex gap-2">
                <button type="button" onclick="smeltSingularityLadder(false)" ${onePlan.tiers <= 0 ? 'disabled' : ''} class="flex-1 py-2 px-2 rounded-xl text-xs font-extrabold transition ${onePlan.tiers > 0 ? 'bg-amber-500 hover:bg-amber-400 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">
                  ${onePlan.tiers > 0 ? `鑄造 1 階 (+🪙${fmtNum(onePlan.totalCores)})` : '金幣不足'}
                </button>
                <button type="button" onclick="smeltSingularityLadder(true)" ${allPlan.tiers <= 0 ? 'disabled' : ''} class="flex-1 py-2 px-2 rounded-xl text-xs font-extrabold transition ${allPlan.tiers > 0 ? 'bg-gradient-to-r from-amber-400 to-fuchsia-400 hover:brightness-110 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">
                  ${allPlan.tiers > 0 ? `一鍵全鑄 (+${allPlan.tiers} 階)` : '尚無可鑄階'}
                </button>
              </div>
              <div class="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                <span>永久一次性首破獎勵；完成 108 階後每轉超熔產量額外 ×1.50</span>
                ${!goldMatched ? `<button type="button" onclick="applyEquipPreset('gold', { silent: true }); openSingularityVaultModal('core', { preserveScroll: true });" class="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-200 font-bold shrink-0">💰 切金錢套</button>` : ''}
              </div>
            </div>
          `;
        } else {
          ladderHtml = `
            <div class="rounded-xl px-3 py-2 bg-gradient-to-r from-emerald-500/15 via-amber-500/12 to-fuchsia-500/15 border border-emerald-400/45 text-[11px] font-extrabold text-emerald-200 flex items-center justify-between gap-2 flex-wrap">
              <span>👑 常規階梯 108/108 已畢業｜每轉奇點超熔產量額外 ×1.50</span>
              <span class="font-mono text-[10px] text-amber-200">永久生效</span>
            </div>
          `;
        }
        const omOne = previewSingularityOvermelt(false);
        const omAll = previewSingularityOvermelt(true);
        const overmeltHtml = `
          <div class="rounded-2xl p-3 bg-gradient-to-br from-rose-500/15 via-obsidian-950/95 to-amber-500/12 border border-rose-400/45 space-y-2.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="text-xs font-extrabold text-rose-300 flex items-center gap-1.5">🔥 每轉奇點超熔（轉生重置次數）</div>
              <span class="px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${sum.overmeltRem > 0 ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200' : 'bg-rose-500/20 border-rose-400/45 text-rose-200'}">本輪 ${sum.overmeltUsed} / ${sum.overmeltLimit}</span>
            </div>
            <div class="text-[11px] text-slate-300 leading-snug">
              依當局金幣數量級壓縮提煉 <strong class="font-mono text-amber-300">🪙 +${fmtNum(omOne.perMeltCores)} 星金核／次</strong>（轉生後次數自動補滿；一鍵全熔不重複壓縮損失產量）。
            </div>
            <div class="flex items-center justify-between gap-x-2.5 gap-y-1 text-[10px] flex-wrap">
              <span class="${omOne.stageOk ? 'text-emerald-300' : 'text-rose-300'} font-bold">${omOne.stageOk ? '✓' : '✕'} 當局 ≥ 10,000 關</span>
              <span class="${omOne.goldOk ? 'text-emerald-300' : 'text-rose-300'} font-bold">${omOne.goldOk ? '✓' : '✕'} 金幣 ≥ ${fmtNum(omOne.goldReq)} G</span>
              <span class="${dust >= SINGULARITY_OVERMELT_DUST ? 'text-emerald-300' : 'text-rose-300'} font-bold">${dust >= SINGULARITY_OVERMELT_DUST ? '✓' : '✕'} 星塵 ✦${SINGULARITY_OVERMELT_DUST}/次</span>
              ${!goldMatched ? `<button type="button" onclick="applyEquipPreset('gold', { silent: true }); openSingularityVaultModal('core', { preserveScroll: true });" class="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-200 font-bold">💰 切金錢套</button>` : ''}
            </div>
            <div class="flex gap-2">
              <button type="button" onclick="executeSingularityCapOvermelt(false)" ${!omOne.canMelt ? 'disabled' : ''} class="flex-1 py-2 px-2 rounded-xl text-xs font-extrabold transition ${omOne.canMelt ? 'bg-rose-500 hover:bg-rose-400 text-white' : 'bg-slate-800 text-slate-500'}">
                ${sum.overmeltRem <= 0 ? '本輪次數已滿' : `超熔 1 次 (+🪙${fmtNum(omOne.totalCores)})`}
              </button>
              <button type="button" onclick="executeSingularityCapOvermelt(true)" ${!omAll.canMelt ? 'disabled' : ''} class="flex-1 py-2 px-2 rounded-xl text-xs font-extrabold transition ${omAll.canMelt ? 'bg-gradient-to-r from-rose-500 via-amber-400 to-fuchsia-400 hover:brightness-110 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">
                ${sum.overmeltRem <= 0 ? '轉生後重置' : `一鍵全熔 ×${omAll.batches} (+🪙${fmtNum(omAll.totalCores)})`}
              </button>
            </div>
          </div>
        `;
        const reactorHtml = `${ladderHtml}${overmeltHtml}`;

        const milestonesHtml = `
          <div class="rounded-xl bg-obsidian-950/90 border border-fuchsia-500/35 overflow-hidden">
            <button type="button" onclick="toggleSingularityMilestonesPanel()" class="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-fuchsia-500/5 transition">
              <div class="text-[11px] font-extrabold text-fuchsia-300 truncate">
                👑 奇點純經濟里程碑（總 ${sum.totalCoreLv} 階）${nextMs ? `<span class="text-slate-400 font-semibold ml-1">・距下階還差 ${nextMs.req - sum.totalCoreLv} 階</span>` : `<span class="text-emerald-300 font-semibold ml-1">・已全數啟用！</span>`}
              </div>
              <span class="text-[10px] text-slate-400 shrink-0">${singularityMilestonesExpanded ? '收合 ▾' : '展開 ▸'}</span>
            </button>
            ${singularityMilestonesExpanded ? `
              <div class="px-2.5 pb-2.5 pt-1 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                ${SINGULARITY_MILESTONES.map(m => {
                  const done = sum.totalCoreLv >= m.req;
                  return `<div class="p-2 rounded-lg border text-[10px] ${done ? 'bg-fuchsia-500/15 border-fuchsia-400/45 text-fuchsia-100' : 'bg-obsidian-900/80 border-slate-800 text-slate-400'}">
                    <div class="flex items-center justify-between gap-1 font-extrabold">
                      <span class="${done ? 'text-fuchsia-200' : 'text-slate-300'}">${done ? '✓ ' : ''}${m.req} 階・${esc(m.title)}</span>
                      <span class="font-mono text-[9px] ${done ? 'text-emerald-300' : 'text-slate-500'}">${done ? '已生效' : `${sum.totalCoreLv}/${m.req}`}</span>
                    </div>
                    <div class="mt-0.5 leading-snug ${done ? 'text-fuchsia-100/90' : 'text-slate-400'}">${esc(m.desc)}</div>
                  </div>`;
                }).join('')}
              </div>
            ` : ''}
          </div>
        `;

        const axesHtml = SINGULARITY_AXES.map(axis => {
          const lv = sum.axes[axis.id] || 0;
          const bulk = calcSingularityAxisBulk(axis.id, singularityCoreBuyMult);
          const effectStr = formatSingularityAxisEffect(axis.id, sum);
          return `
            <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${axis.borderCls} flex items-center justify-between gap-2.5">
              <div class="min-w-0 space-y-1 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <i data-lucide="${axis.icon}" class="w-3.5 h-3.5 ${axis.color} shrink-0"></i>
                  <span class="font-extrabold text-xs text-white">${esc(axis.name)}</span>
                  <span class="text-[10px] font-mono font-bold text-slate-300">Lv.${fmtNum(lv)}</span>
                  <span class="px-1.5 py-0.5 rounded border text-[9px] font-bold ${axis.tiltCls}">${esc(axis.tilt)}</span>
                </div>
                <div class="text-[10px] text-slate-400 leading-snug">${esc(axis.desc)}</div>
                <div class="text-[10px] font-bold text-emerald-300 font-mono">${effectStr}</div>
              </div>
              <button type="button" onclick="upgradeSingularityAxis('${axis.id}')" ${!bulk.canAfford ? 'disabled' : ''} class="px-2.5 py-2 rounded-xl text-[10px] font-extrabold shrink-0 text-right leading-tight transition ${bulk.canAfford ? 'bg-gradient-to-br from-cyan-500 to-fuchsia-500 hover:brightness-110 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">
                <div>+${bulk.levels} 級</div>
                <div class="font-mono mt-0.5">✦${fmtNum(bulk.dust)}</div>
                <div class="font-mono">🪙${fmtNum(bulk.cores)}</div>
              </button>
            </div>
          `;
        }).join('');

        bodyHtml = `
          <div class="space-y-2.5">
            ${reactorHtml}
            ${milestonesHtml}
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-slate-300">無上限純經濟核心（零直接加傷）</span>
              <div class="inline-flex gap-1 bg-obsidian-950 p-0.5 rounded-lg border border-slate-800">
                ${[1, 10, 'MAX'].map(m => `<button type="button" onclick="setSingularityCoreBuyMult(${typeof m === 'string' ? `'${m}'` : m})" class="px-2 py-0.5 rounded text-[10px] font-bold transition ${singularityCoreBuyMult === m ? 'bg-fuchsia-500 text-white' : 'text-slate-400 hover:text-slate-200'}">${m === 'MAX' ? 'MAX' : `×${m}`}</button>`).join('')}
              </div>
            </div>
            <div class="space-y-2">${axesHtml}</div>
          </div>
        `;
      } else {
        // Exchange Tab (3-lane anti-deadlock, NO chests)
        const maxRelicBatches = Math.min(500, Math.floor(dust / SINGULARITY_RELIC_EXCH_DUST));
        const rBatches = singularityRelicExchMult === 'MAX' ? Math.max(1, maxRelicBatches) : singularityRelicExchMult;
        const rCostDust = rBatches * SINGULARITY_RELIC_EXCH_DUST;
        const rUnit = getSingularityRelicExchangeUnit();
        const rTotal = safeMulCap(rUnit, rBatches, 1e292);
        const rCanAfford = maxRelicBatches >= 1 && dust >= rCostDust;

        const spPlan = calcSingularitySpExchPlan(singularitySpExchMult);

        const heat = typeof getDisciplineEngineHeat === 'function' ? getDisciplineEngineHeat() : { status: 'full', heatPct: 100 };
        const heatBadge = typeof getEngineHeatBadgeInfo === 'function' ? getEngineHeatBadgeInfo(heat) : { text: '🔥 滿載 100%', cls: 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200' };
        const apCost = getSingularityApExchangeCost(sg.apWeekCount, sum.arbitrageDustDisc);
        const apDormant = heat.status === 'dormant';
        const apCanAfford = !apDormant && sum.apWeekRem > 0 && sg.cores >= apCost.cores && dust >= apCost.dust;
        const apPct = Math.min(100, Math.round((sum.apWeekUsed / Math.max(1, sum.apWeeklyCap)) * 100));

        bodyHtml = `
          <div class="space-y-2.5">
            <!-- Lane A: Pure Dust -> Relics -->
            <div class="rounded-2xl p-3 bg-obsidian-950/90 border border-violet-500/40 space-y-2">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-xs font-extrabold text-violet-300">💎 通道 A｜純星塵 → 動態聖物點</div>
                <div class="inline-flex gap-1 bg-obsidian-900 p-0.5 rounded-lg border border-slate-800">
                  ${[1, 10, 'MAX'].map(m => `<button type="button" onclick="setSingularityRelicExchMult(${typeof m === 'string' ? `'${m}'` : m})" class="px-2 py-0.5 rounded text-[10px] font-bold transition ${singularityRelicExchMult === m ? 'bg-violet-500 text-white' : 'text-slate-400 hover:text-slate-200'}">${m === 'MAX' ? 'MAX' : `×${m}`}</button>`).join('')}
                </div>
              </div>
              <div class="text-[10px] text-slate-400 leading-snug">不需星金核、隨時即換即用！錨定最高關轉生聖物點並享套利核心放大（目前 ${fmtMultCompact(sum.arbitrageRelicMult)}）。</div>
              <div class="flex items-center justify-between gap-2 text-[11px]">
                <span class="text-slate-300">預估獲得：<strong class="font-mono text-violet-200">+${fmtNum(rTotal)} 聖物點</strong></span>
                <span class="font-mono text-amber-200 font-bold">✦ ${fmtNum(rCostDust)}</span>
              </div>
              <button type="button" onclick="exchangeSingularityRelics()" ${!rCanAfford ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-extrabold transition ${rCanAfford ? 'bg-violet-600 hover:bg-violet-500 text-white' : 'bg-slate-800 text-slate-500'}">
                ${rCanAfford ? `兌換 ${singularityRelicExchMult === 'MAX' ? `${maxRelicBatches} 批` : `${rBatches} 批`}聖物點` : '虛空星塵不足'}
              </button>
            </div>

            <!-- Lane B: Dual -> SP -->
            <div class="rounded-2xl p-3 bg-obsidian-950/90 border border-indigo-500/40 space-y-2">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-xs font-extrabold text-indigo-300">🧠 通道 B｜星金核＋星塵 → 天賦點 SP</div>
                <div class="inline-flex gap-1 bg-obsidian-900 p-0.5 rounded-lg border border-slate-800">
                  ${[1, 10].map(m => `<button type="button" onclick="setSingularitySpExchMult(${m})" class="px-2 py-0.5 rounded text-[10px] font-bold transition ${singularitySpExchMult === m ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-200'}">×${m}</button>`).join('')}
                </div>
              </div>
              <div class="text-[10px] text-slate-400 leading-snug">永久保留、無硬上限（已累計兌換 ${fmtNum(sg.spExchangedTotal)} 批）；目前每批產出 <strong class="text-indigo-200">+${fmtNum(sum.spBatchAmt)} SP</strong>，星塵享套利折扣省 ${Math.round((1 - sum.arbitrageDustDisc) * 100)}%。</div>
              <div class="flex items-center justify-between gap-2 text-[11px] flex-wrap">
                <span class="text-slate-300">獲得：<strong class="font-mono text-indigo-200">+${fmtNum(spPlan.totalSp)} SP</strong></span>
                <span class="font-mono font-bold text-amber-200">🪙 ${fmtNum(spPlan.totalCores)} ＋ ✦ ${fmtNum(spPlan.totalDust)}</span>
              </div>
              <button type="button" onclick="exchangeSingularitySp()" ${!spPlan.canAfford ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-extrabold transition ${spPlan.canAfford ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-slate-800 text-slate-500'}">
                ${spPlan.canAfford ? `精煉 +${fmtNum(spPlan.totalSp)} SP` : '星金核或星塵不足'}
              </button>
            </div>

            <!-- Lane C: Dual -> Weekly AP -->
            <div class="rounded-2xl p-3 bg-obsidian-950/90 border border-emerald-500/40 space-y-2">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-xs font-extrabold text-emerald-300">🌿 通道 C｜星金核＋星塵 → 每週限量 AP</div>
                <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${heatBadge.cls}">${heatBadge.text}</span>
              </div>
              <div class="space-y-1">
                <div class="flex justify-between text-[10px] text-slate-400">
                  <span>本週配額（每週一重置）</span>
                  <span class="font-mono font-bold text-emerald-300">${sum.apWeekUsed} / ${sum.apWeeklyCap} 點</span>
                </div>
                <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all" style="width:${apPct}%"></div>
                </div>
              </div>
              ${apDormant ? `
                <div class="p-2 rounded-xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-between gap-2 text-[10px] text-rose-200">
                  <span>引擎休眠中，請先完成 2 個生活模組喚醒即可兌換</span>
                  <button type="button" onclick="closeModal(); switchTab('dashboard');" class="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold shrink-0">前往打卡</button>
                </div>
              ` : `
                <div class="flex items-center justify-between gap-2 text-[11px] flex-wrap">
                  <span class="text-slate-300">單次獲得：<strong class="font-mono text-emerald-200">+1 AP</strong></span>
                  <span class="font-mono font-bold text-amber-200">${sum.apWeekRem > 0 ? `🪙 ${fmtNum(apCost.cores)} ＋ ✦ ${fmtNum(apCost.dust)}` : '本週已滿'}</span>
                </div>
                <button type="button" onclick="exchangeSingularityAp()" ${!apCanAfford ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-extrabold transition ${apCanAfford ? 'bg-emerald-500 hover:bg-emerald-400 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">
                  ${sum.apWeekRem <= 0 ? '本週 AP 配額已滿（週一重置）' : apCanAfford ? '兌換 +1 自律點 (AP)' : '星金核或星塵不足'}
                </button>
              `}
            </div>
          </div>
        `;
      }

      openModal(`
        <div id="singularity-vault-root" class="space-y-3 -my-1 -mx-0.5 sm:m-0">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <h3 class="text-base sm:text-lg font-extrabold text-white flex items-center gap-1.5">
                <span>🌌</span><span class="truncate">星界奇點殿堂</span>${infoTipBtn('singularity_vault')}
              </h3>
              <p class="text-[10px] text-slate-400">萬關專屬純經濟反哺・金幣壓縮提煉 × 無上限核心 × 三軌換匯（轉生永久保留）</p>
            </div>
            <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white shrink-0"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>

          <div class="grid grid-cols-4 gap-1.5 text-center">
            <div class="p-1.5 rounded-xl bg-obsidian-950/90 border border-amber-400/40">
              <div class="text-[9px] text-slate-400">星金核</div>
              <div class="font-mono font-black text-amber-300 text-[11px] mt-0.5 truncate">🪙${fmtNum(sg.cores)}</div>
            </div>
            <div class="p-1.5 rounded-xl bg-obsidian-950/90 border border-cyan-400/40">
              <div class="text-[9px] text-slate-400">虛空星塵</div>
              <div class="font-mono font-black text-cyan-300 text-[11px] mt-0.5 truncate">✦${fmtNum(dust)}</div>
            </div>
            <div class="p-1.5 rounded-xl bg-obsidian-950/90 border border-yellow-500/35">
              <div class="text-[9px] text-slate-400">當前金幣</div>
              <div class="font-mono font-black text-yellow-200 text-[11px] mt-0.5 truncate">${fmtNum(gold)}</div>
            </div>
            <div class="p-1.5 rounded-xl bg-obsidian-950/90 border border-violet-400/40">
              <div class="text-[9px] text-slate-400">聖物點</div>
              <div class="font-mono font-black text-violet-300 text-[11px] mt-0.5 truncate">${fmtNum(relics)}</div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-obsidian-950 border border-slate-800">
            <button type="button" onclick="setSingularityVaultTab('core')" class="py-1.5 rounded-lg text-xs font-extrabold transition ${singularityVaultTab === 'core' ? 'bg-gradient-to-r from-amber-500/90 to-fuchsia-500/90 text-obsidian-950' : 'text-slate-400 hover:text-white'}">⚡ 奇點核心</button>
            <button type="button" onclick="setSingularityVaultTab('exchange')" class="py-1.5 rounded-lg text-xs font-extrabold transition ${singularityVaultTab === 'exchange' ? 'bg-gradient-to-r from-cyan-500/90 to-violet-500/90 text-obsidian-950' : 'text-slate-400 hover:text-white'}">💱 高維換匯</button>
          </div>

          ${bodyHtml}
        </div>
      `);
      if (modalPanel) modalPanel.scrollTop = savedScrollTop !== null ? savedScrollTop : 0;
    }

