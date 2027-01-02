    // =========================================================================
    // QUEST CENTER (任務中心：每日任務 + 兩層式新手引導：主線 7 步核心循環 + 全長線條件解鎖 13 項)
    // =========================================================================
    let currentQuestCenterTab = 'daily';
    let _onboardingChecking = false;

    const MAIN_GUIDE_TOTAL = 7;
    let _pendingGuideModal = null;

    function isMainGuideActive() {
      if (!state || !state.onboarding) return false;
      return !state.onboarding.skipped && Number(state.onboarding.mainStep || 1) <= MAIN_GUIDE_TOTAL;
    }

    function isOnboardingActive() {
      return isMainGuideActive();
    }

    // Single source of truth for feature locks — add 1 line here for future features!
    // Codex (指南與圖鑑) is always unlocked from Step 1 so operators can read anytime.
    const FEATURE_GATES = {
      health:    { step: 4, label: '健康管理' },
      habits:    { step: 4, label: '習慣與目標' },
      finance:   { step: 4, label: '收支記帳' },
      review:    { step: 4, label: '每日日記' },
      dashboard: { step: 7, label: '總覽' }
    };

    function isFeatureLocked(key) {
      const gate = FEATURE_GATES[key];
      if (!gate || !isMainGuideActive()) return false;
      return Number(state.onboarding.mainStep || 1) < gate.step;
    }

    let _guidePopTimer = null;
    function showGuideCompletePopup(title, rewardText, nextLabel) {
      try {
        const old = document.getElementById('lq-step-complete-pop');
        if (old) old.remove();
        if (_guidePopTimer) clearTimeout(_guidePopTimer);
        const pop = document.createElement('div');
        pop.id = 'lq-step-complete-pop';
        pop.className = 'rounded-2xl px-3.5 py-2.5 border-2 border-emerald-400/90 bg-gradient-to-r from-emerald-950/95 via-obsidian-900/98 to-cyan-950/95 shadow-[0_8px_30px_rgba(16,185,129,0.4)] flex items-center gap-2.5';
        pop.innerHTML = `
          <div class="text-xl sm:text-2xl shrink-0">🎉</div>
          <div class="min-w-0 flex-1">
            <div class="text-xs sm:text-sm font-black text-emerald-300 leading-tight">${esc(title)}</div>
            <div class="text-[11px] text-amber-300 font-bold mt-0.5">獲得獎勵：${esc(rewardText)}</div>
            ${nextLabel ? `<div class="text-[10px] text-cyan-200 mt-0.5 truncate">下一站：${esc(nextLabel)}</div>` : ''}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${nextLabel ? `<button type="button" onclick="this.closest('#lq-step-complete-pop')?.remove(); goToActiveGuideTarget();" class="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-obsidian-950 text-[11px] font-black transition">下一步 ▸</button>` : ''}
            <button type="button" onclick="this.closest('#lq-step-complete-pop')?.remove();" title="關閉" class="w-6 h-6 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center justify-center transition">✕</button>
          </div>
        `;
        document.body.appendChild(pop);
        _guidePopTimer = setTimeout(() => { try { pop.remove(); } catch (_) {} }, 6500);
      } catch (_) {}
    }

    function openGuideStepCompleteModal(doneTitle, rewardText, nextObj, isAllDone = false) {
      const overlay = document.getElementById('modal-root');
      const modalIsOpen = overlay && !overlay.classList.contains('hidden');
      if (modalIsOpen) {
        _pendingGuideModal = { doneTitle, rewardText, nextObj, isAllDone };
        return;
      }
      _pendingGuideModal = null;
      if (isAllDone) {
        openModal(`
          <div class="space-y-4 text-center">
            <div class="text-4xl">🏆</div>
            <h3 class="text-xl font-black text-emerald-300">新手核心引導 ${MAIN_GUIDE_TOTAL} 步全數完成！</h3>
            <p class="text-xs text-slate-300 leading-relaxed">
              所有主分頁皆已解鎖！之後每日只需完成 <strong>2 個不同生活模組</strong>即可維持外掛引擎 100% 滿載，照著頂部<strong>「任務 → 每日任務」</strong>打卡即可穩定拿 <strong>+2 AP</strong> 與爆發祝福；後續中後期系統（主動技、天賦、自律 Lv.5、試煉王、轉生、聖物、深淵裂隙、詞條重鑄、聖物超頻）解鎖時也會自動單一排隊教學。
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button type="button" onclick="closeModal(); openQuestCenterModal('daily');" class="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-obsidian-950 text-xs sm:text-sm font-black transition">開啟每日任務</button>
              <button type="button" onclick="closeModal(); codexSubtab = 'guide'; guideRoadmapExpanded = true; switchTab('codex');" class="py-2.5 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-bold transition">查看成長路線圖</button>
              <button type="button" onclick="closeModal();" class="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition">開始遊玩</button>
            </div>
          </div>
        `);
        return;
      }
      showGuideCompletePopup(doneTitle, rewardText, nextObj ? (nextObj.isTriggered ? nextObj.title : `第 ${nextObj.step} 步：${nextObj.title}`) : '');
    }

    function flushPendingGuideModal() {
      if (!_pendingGuideModal) return;
      const p = _pendingGuideModal;
      _pendingGuideModal = null;
      openGuideStepCompleteModal(p.doneTitle, p.rewardText, p.nextObj, p.isAllDone);
    }

    function markOnboardingFlag(flagKey) {
      if (!state || !state.onboarding) return;
      if (!state.onboarding.flags) state.onboarding.flags = {};
      if (!state.onboarding.flags[flagKey]) {
        state.onboarding.flags[flagKey] = true;
        saveState();
        if (typeof checkOnboardingProgress === 'function') checkOnboardingProgress(true);
      }
    }

    function getMainGuideSteps() {
      const flags = (state.onboarding && state.onboarding.flags) || {};
      const g = state.game || {};
      const heroCount = Object.values(g.heroes || {}).filter(lv => Number(lv || 0) > 0).length;
      const totalEquipLv = Object.values(g.ownedEquip || {}).reduce((a, b) => a + Number(b || 0), 0);
      const samLv = Number(g.samuraiLv || 1);
      const hasWater = Object.values(state.waterLogs || {}).some(v => Number(v || 0) > 0);
      const hasMeals = (state.meals || []).length > 0;
      const hasWeight = (state.weights || []).length > 0;
      const hasWorkout = (state.workouts || []).length > 0;
      const anyHabitLogged = (state.habits || []).some(h => h && h.logs && Object.keys(h.logs).length > 0);
      const anyGoalAdvanced = (state.shortGoals || []).some(sg => sg && (sg.lastProgressDate || sg.completedDate || Number(sg.progress || 0) > 0));
      const hasTx = (state.transactions || []).length > 0;
      const hasNoSpend = Object.keys(state.noSpendDates || {}).some(k => !!state.noSpendDates[k]);
      const hasCooling = (state.coolingItems || []).length > 0;
      const hasJournal = (state.journals || []).length > 0;
      const chestOpened = totalEquipLv > 2 || !!flags.openedChest;

      return [
        {
          step: 1, group: '武士', title: '升級武士達 Lv.5',
          desc: '點擊「賽博龐克武士」右側的強化按鈕升級武士至 Lv.5，提升主斬擊戰力。',
          rewardText: '300 金幣',
          isDone: () => samLv >= 5,
          grant: () => { state.game.gold = Number(state.game.gold || 0) + 300; },
          target: { tab: 'battle', sub: 'heroes' },
          focusSelector: '#btn-upgrade-samurai'
        },
        {
          step: 2, group: '英雄', title: '招募第 1 位英雄',
          desc: '點擊「見習機忍 艾倫」右側的「招募」按鈕，夥伴將自動協戰輸出。',
          rewardText: '寶箱 ×2',
          isDone: () => heroCount >= 1,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 2; },
          target: { tab: 'battle', sub: 'heroes' },
          focusSelector: '#btn-upgrade-hero-h_01'
        },
        {
          step: 3, group: '裝備', title: '開啟寶箱並體驗流派切套',
          desc: '先開啟 1 個裝備寶箱，再點選「流派套裝預設組」或「一鍵最強」體驗配裝切換，完成立即解鎖全部生活分頁！',
          rewardText: '400 金幣 · 寶箱 ×2 · 解鎖全部生活頁',
          isDone: () => chestOpened && (!!flags.equippedOnce || !!flags.openedBestEquip),
          grant: () => {
            state.game.gold = Number(state.game.gold || 0) + 400;
            state.game.chests = Number(state.game.chests || 0) + 2;
          },
          target: { tab: 'battle', sub: 'equip' },
          focusSelector: chestOpened ? '#equip-presets-card' : '#btn-open-chest'
        },
        {
          step: 4, group: '健康 → 飲水', title: '記錄第 1 筆飲水',
          desc: '在「健康 → 飲水飲食」點「+250ml」記錄飲水，體驗即時回復戰場魔力與縮短技能冷卻。',
          rewardText: '魔力補滿 · 200 金幣',
          isDone: () => hasWater,
          grant: () => {
            state.game.mana = typeof getMaxMana === 'function' ? getMaxMana() : 100;
            state.game.gold = Number(state.game.gold || 0) + 200;
          },
          target: { tab: 'health', hsub: 'water_diet' },
          focusSelector: 'button[onclick="addWater(250)"]'
        },
        {
          step: 5, group: '生活自律', title: '任選完成 1 項生活紀錄',
          desc: '從飲食、體重、運動、習慣打卡、記帳／今日零消費、或每日日記中任選完成 1 筆（日常只要任做 2 個不同模組，就能讓外掛引擎 100% 滿載）。',
          rewardText: '300 金幣 · 寶箱 ×2',
          isDone: () => hasMeals || hasWeight || hasWorkout || anyHabitLogged || anyGoalAdvanced || hasTx || hasNoSpend || hasCooling || hasJournal,
          grant: () => {
            state.game.gold = Number(state.game.gold || 0) + 300;
            state.game.chests = Number(state.game.chests || 0) + 2;
          },
          target: { tab: 'health', hsub: 'water_diet' },
          focusSelector: 'form[onsubmit="addMeal(event)"]'
        },
        {
          step: 6, group: '自律引擎', title: '查看「BUFF 來源」確認自律引擎',
          desc: '切到戰場「BUFF 來源」查看剛啟動的「自律共鳴等級」與「外掛引擎熱度」，認識現實紀錄如何轉化為永久戰力與爆發祝福。',
          rewardText: '200 金幣 · 寶箱 ×2 · 解鎖：總覽',
          isDone: () => !!flags.seenDisciplineEngine,
          grant: () => {
            state.game.gold = Number(state.game.gold || 0) + 200;
            state.game.chests = Number(state.game.chests || 0) + 2;
          },
          target: { tab: 'battle', sub: 'bounty' },
          focusSelector: '.bd-tab[data-sub="bounty"]'
        },
        {
          step: 7, group: '任務中心', title: '打開「任務 → 每日任務」',
          desc: '每天完成一半日常任務自動拿 +1 AP、全清共拿 +2 AP（與高倍率爆發祝福），確認後全分頁解鎖！',
          rewardText: '+1 自律專屬點 (AP) · 全部解鎖',
          isDone: () => !!flags.seenDailyQuests,
          grant: () => { state.game.apEarned = Number(state.game.apEarned || 0) + 1; },
          target: { action: 'daily_quests' },
          focusSelector: '#header-quests-btn'
        }
      ];
    }

    function getTriggeredGuides() {
      const flags = (state.onboarding && state.onboarding.flags) || {};
      const g = state.game || {};
      const spInfo = typeof getAvailableSkillPoints === 'function' ? getAvailableSkillPoints() : { total: 0, spent: 0, apTotal: 0, apSpent: 0 };
      const eqCx = typeof getEquipCodexBonusSummary === 'function' ? getEquipCodexBonusSummary() : { totalLv: 0 };
      const hasArt = Object.values(g.artifacts || {}).some(v => Number(v || 0) > 0);
      const discState = typeof ensureDisciplineState === 'function' ? ensureDisciplineState() : { rank: 1, claimedMilestoneRank: 0 };
      const maxStage = Number(g.maxStage || 1);
      const prestiges = Number(g.prestiges || 0);

      return [
        {
          id: 'trig_skills',
          title: '主動技能教學',
          desc: '點擊戰場正下方任一主動技能體驗爆發（生活紀錄會回復魔力並縮短冷卻）。',
          rewardText: '魔力補滿',
          isUnlocked: () => Number(g.samuraiLv || 1) >= 3 || maxStage >= 2,
          isDone: () => !!flags.castActiveSkill,
          grant: () => { state.game.mana = typeof getMaxMana === 'function' ? getMaxMana() : 100; },
          target: { tab: 'battle' },
          focusSelector: '#skill-btn-iaido'
        },
        {
          id: 'trig_sp',
          title: '天賦點 (SP) 教學',
          desc: '已取得天賦點 (SP)，前往「天賦」分頁投資第 1 個戰鬥節點（隨時免費重置）。',
          rewardText: '寶箱 ×2',
          isUnlocked: () => Number(spInfo.total || 0) >= 1,
          isDone: () => Number(spInfo.spent || 0) >= 1,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 2; },
          target: { tab: 'battle', sub: 'skills' },
          focusSelector: '.bd-tab[data-sub="skills"]'
        },
        {
          id: 'trig_ap',
          title: '自律專屬點 (AP) 教學',
          desc: '每日任務過半 +1 AP、全清合計 +2 AP！前往「天賦」投資自律覺醒流獨立乘區節點。',
          rewardText: '寶箱 ×2',
          isUnlocked: () => Number(spInfo.apTotal || 0) >= 1,
          isDone: () => Number(spInfo.apSpent || 0) >= 1,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 2; },
          target: { tab: 'battle', sub: 'skills' },
          focusSelector: '.bd-tab[data-sub="skills"]'
        },
        {
          id: 'trig_disc_lv5',
          title: '自律共鳴階級補給',
          desc: '自律共鳴達 Lv.5！前往「BUFF 來源」或「總覽」領取首份階級補給（AP 與寶箱），之後每升 5 級皆可領取。',
          rewardText: '寶箱 ×1',
          isUnlocked: () => Number(discState.rank || 1) >= 5,
          isDone: () => Number(discState.claimedMilestoneRank || 0) >= 5 || !!flags.seenDisciplineMilestone,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 1; },
          target: { tab: 'battle', sub: 'bounty' },
          focusSelector: '.bd-tab[data-sub="bounty"]'
        },
        {
          id: 'trig_boss_rush',
          title: '每週 Boss Rush 試煉',
          desc: '點開戰場頂部「試煉」認識每週 60 秒超巨型 3D 試煉王，依最高傷害領取大量聖物點、寶箱與 SP（不影響主線進度）。',
          rewardText: '寶箱 ×1',
          isUnlocked: () => maxStage >= 50 || prestiges >= 1,
          isDone: () => !!flags.seenBossRush || Number((g.bossRush && g.bossRush.allTimeBestDamage) || 0) > 0,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 1; },
          target: { tab: 'battle' },
          focusSelector: '#btn-boss-rush'
        },
        {
          id: 'trig_prestige',
          title: '首次轉生教學',
          desc: '達成轉生條件！轉生會重置關卡與金幣，換取永久聖物點與成長倍率。',
          rewardText: '15 聖物點',
          isUnlocked: () => Number(g.stage || 1) >= 100 || maxStage >= 100 || prestiges >= 1,
          isDone: () => prestiges >= 1,
          grant: () => { state.game.relics = Number(state.game.relics || 0) + 15; },
          target: { tab: 'battle', sub: 'artifacts' },
          focusSelector: '.bd-tab[data-sub="artifacts"]'
        },
        {
          id: 'trig_artifacts',
          title: '聖物系統教學',
          desc: '已取得聖物點！前往「聖物」分頁抽取或強化第 1 件聖物。',
          rewardText: '寶箱 ×3',
          isUnlocked: () => Number(g.relics || 0) > 0 || hasArt,
          isDone: () => hasArt,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 3; },
          target: { tab: 'battle', sub: 'artifacts' },
          focusSelector: '.bd-tab[data-sub="artifacts"]'
        },
        {
          id: 'trig_auto_ms',
          title: '一鍵／自動開階',
          desc: '轉生 1 次已解鎖「一鍵開階」與「自動開階」！在武士英雄頁頂部點一下即可自動升級已負擔得起的最高里程碑。',
          rewardText: '寶箱 ×1',
          isUnlocked: () => prestiges >= 1,
          isDone: () => !!flags.usedAutoMilestone || !!(state.settings && state.settings.autoMilestone),
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 1; },
          target: { tab: 'battle', sub: 'heroes' },
          focusSelector: '#btn-auto-ms-once'
        },
        {
          id: 'trig_codex_eq',
          title: '裝備圖鑑里程碑',
          desc: '裝備圖鑑總等級突破 Lv.50！點擊「圖鑑加成」查看已解鎖的永久加成。',
          rewardText: '寶箱 ×2',
          isUnlocked: () => Number(eqCx.totalLv || 0) >= 50,
          isDone: () => !!flags.seenCodexMilestone50,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 2; },
          target: { tab: 'battle', sub: 'equip' },
          focusSelector: '#btn-open-equip-codex'
        },
        {
          id: 'trig_hero_break',
          title: '英雄星界連續突破',
          desc: '有英雄突破 Lv.1000！現在英雄可一路連續升至 Lv.6000（★5），不重置等級、不遺失技能，每升星再提供全隊傷害共鳴。',
          rewardText: '寶箱 ×1',
          isUnlocked: () => Object.values(g.heroes || {}).some(lv => Number(lv || 0) >= 1000),
          isDone: () => !!flags.seenHeroBreakthrough || Object.values(g.heroes || {}).some(lv => Number(lv || 0) >= 1200),
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 1; },
          target: { tab: 'battle', sub: 'heroes', markFlag: 'seenHeroBreakthrough' },
          focusSelector: '.bd-tab[data-sub="heroes"]'
        },
        {
          id: 'trig_abyss_1k',
          title: '深淵裂隙＆裝備星界超限',
          desc: '突破第 1,000 關！點開戰場頂部「裂隙」體驗每日異變討伐並取得「虛空星塵」，可於裝備頁進行星界超限突破。',
          rewardText: '20 虛空星塵',
          isUnlocked: () => maxStage >= ABYSS_RIFT_UNLOCK_STAGE,
          isDone: () => !!flags.seenAbyssRift || Number((g.abyssRift && g.abyssRift.totalClears) || 0) > 0,
          grant: () => { state.game.abyssDust = Number(state.game.abyssDust || 0) + 20; },
          target: { tab: 'battle' },
          focusSelector: '#btn-abyss-rift'
        },
        {
          id: 'trig_reforge_3k',
          title: '裝備星界詞條重鑄',
          desc: '突破第 3,000 關！前往裝備頁點「✦ 超限重鑄」，消耗虛空星塵為任意裝備附加獨立乘區星界詞條（可對比二選一）。',
          rewardText: '25 虛空星塵',
          isUnlocked: () => maxStage >= EQUIP_REFORGE_UNLOCK_STAGE,
          isDone: () => !!flags.seenEquipReforge || Object.keys(g.equipAffix || {}).length > 0,
          grant: () => { state.game.abyssDust = Number(state.game.abyssDust || 0) + 25; },
          target: { tab: 'battle', sub: 'equip' },
          focusSelector: '#btn-equip-forge'
        },
        {
          id: 'trig_overdrive_5k',
          title: '聖物星界超頻',
          desc: '突破第 5,000 關！前往聖物頁點「⚡ 超頻殿堂」，消耗星塵與聖物點為聖物注入 1～5 階超頻能量，拉升全隊獨立終傷共鳴。',
          rewardText: '30 虛空星塵',
          isUnlocked: () => maxStage >= ARTIFACT_OVERDRIVE_UNLOCK_STAGE,
          isDone: () => !!flags.seenArtifactOverdrive || Object.values(g.artifactOverdrive || {}).some(v => Number(v || 0) > 0),
          grant: () => { state.game.abyssDust = Number(state.game.abyssDust || 0) + 30; },
          target: { tab: 'battle', sub: 'artifacts' },
          focusSelector: '#btn-artifact-overdrive'
        },
        {
          id: 'trig_singularity_10k',
          title: '星界奇點殿堂',
          desc: '突破第 10,000 關！點擊戰場頂部「奇點」開啟殿堂，將溢出金幣壓縮提煉成「星金核」，搭配虛空星塵培育純經濟核心與高維換匯。',
          rewardText: '30 虛空星塵',
          isUnlocked: () => maxStage >= SINGULARITY_UNLOCK_STAGE,
          isDone: () => !!flags.seenSingularityVault || ((g.singularity && g.singularity.totalSmeltedCores) || 0) > 0,
          grant: () => { state.game.abyssDust = Number(state.game.abyssDust || 0) + 30; },
          target: { tab: 'battle' },
          focusSelector: '#btn-singularity-vault'
        },
        {
          id: 'trig_astral_gacha_unlock',
          title: '星界秘寶轉蛋機解鎖',
          desc: '全部 100 件裝備皆已 Lv.10 滿級！寶箱已永久晉升為【星界秘寶轉蛋機】，抽 24 顆純經濟／機能秘寶晶片、湊齊 4 大陣營共鳴並享四軌保底與天井自選商店。',
          rewardText: '10 裝備寶箱',
          isUnlocked: () => typeof isAstralGachaUnlocked === 'function' && isAstralGachaUnlocked(),
          isDone: () => !!flags.seenAstralGacha || ((g.astralGacha && g.astralGacha.totalDraws) || 0) > 0,
          grant: () => { state.game.chests = Number(state.game.chests || 0) + 10; },
          target: { tab: 'battle', sub: 'equip' },
          focusSelector: '#btn-open-chest'
        }
      ];
    }

    // Single-slot queue rule: at most 1 guide active at any time.
    // Strict priority: MAIN_GUIDE_STEPS > TRIGGERED_GUIDES.
    function getActiveGuideSlot() {
      if (!state || !state.onboarding) return null;
      if (isMainGuideActive()) {
        const cur = Number(state.onboarding.mainStep || 1);
        const sObj = getMainGuideSteps().find(x => x.step === cur);
        if (sObj) return { layer: 'main', item: sObj };
      }
      const tDone = state.onboarding.triggeredDone || {};
      const nextTrig = getTriggeredGuides().find(t => t.isUnlocked() && !tDone[t.id]);
      if (nextTrig) return { layer: 'triggered', item: nextTrig };
      return null;
    }

    function openWelcomeOnboardingModal() {
      if (!isMainGuideActive()) return;
      const s1 = getMainGuideSteps()[0];
      markOnboardingFlag('welcomed');
      openModal(`
        <div class="space-y-4">
          <div class="text-center space-y-1.5">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold">
              <span>🧭 精簡核心引導</span><span>·</span><span>共 ${MAIN_GUIDE_TOTAL} 步（約 3 分鐘）</span>
            </div>
            <h3 class="text-xl font-black text-white">歡迎來到 LifeQuest OS</h3>
            <p class="text-xs text-slate-300 leading-relaxed">
              這是一款結合<strong class="text-cyan-300">「生活紀錄 → 自律引擎 → 武士變強」</strong>的放置 RPG。<br/>
              只要 7 步就能打通核心循環並解鎖全部分頁；<strong>「指南與圖鑑」隨時開放查閱</strong>，後續中後期系統解鎖時也會自動單一排隊教學！
            </p>
          </div>
          <div class="rounded-xl p-3 bg-cyan-950/25 border border-cyan-400/40 space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-white">第 1/${MAIN_GUIDE_TOTAL} 步：${esc(s1.title)}</span>
              <span class="text-amber-300 font-bold">${esc(s1.rewardText)}</span>
            </div>
            <p class="text-[11px] text-slate-300">${esc(s1.desc)}</p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2">
            <button type="button" onclick="closeModal(); goToActiveGuideTarget();" class="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold transition">開始第 1 步 ▸</button>
            <button type="button" onclick="closeModal(); skipOnboardingAll();" class="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition">全部解鎖直接玩</button>
          </div>
        </div>
      `);
    }

    function checkOnboardingProgress(fromLive = true) {
      if (_onboardingChecking || !state || !state.onboarding) return;
      _onboardingChecking = true;
      let changed = false;
      let lastCompleted = null;
      let nextStepObj = null;
      let allMainDoneNow = false;
      try {
        // 1. Advance MAIN_GUIDE_STEPS sequentially
        if (isMainGuideActive()) {
          const steps = getMainGuideSteps();
          let cur = Number(state.onboarding.mainStep || 1);
          while (cur <= MAIN_GUIDE_TOTAL) {
            const sObj = steps.find(x => x.step === cur);
            if (!sObj || !sObj.isDone()) break;
            if (!state.onboarding.claimedSteps.includes(cur)) {
              state.onboarding.claimedSteps.push(cur);
              try { sObj.grant(); } catch (_) {}
              lastCompleted = { title: `主線 ${cur}/${MAIN_GUIDE_TOTAL}「${sObj.title}」完成`, rewardText: sObj.rewardText };
            }
            cur += 1;
            state.onboarding.mainStep = cur;
            changed = true;
          }
          if (cur > MAIN_GUIDE_TOTAL && changed) {
            allMainDoneNow = true;
          } else if (changed) {
            nextStepObj = steps.find(x => x.step === cur) || null;
          }
        }
        // 2. When main is finished (or skipped), auto-complete any unlocked triggered guides that are already done
        if (!isMainGuideActive()) {
          if (!state.onboarding.triggeredDone || typeof state.onboarding.triggeredDone !== 'object') {
            state.onboarding.triggeredDone = {};
          }
          const trigs = getTriggeredGuides();
          for (const t of trigs) {
            if (!state.onboarding.triggeredDone[t.id] && t.isUnlocked() && t.isDone()) {
              state.onboarding.triggeredDone[t.id] = true;
              try { t.grant(); } catch (_) {}
              lastCompleted = { title: `解鎖教學「${t.title}」完成`, rewardText: t.rewardText };
              changed = true;
            }
          }
          if (changed && !nextStepObj) {
            const nextTrig = trigs.find(x => x.isUnlocked() && !state.onboarding.triggeredDone[x.id]);
            if (nextTrig) {
              nextStepObj = {
                isTriggered: true,
                step: '★',
                group: '解鎖教學',
                title: nextTrig.title,
                desc: nextTrig.desc,
                rewardText: nextTrig.rewardText,
                target: nextTrig.target
              };
            }
          }
        }
        if (changed) {
          saveState();
          if (typeof updateOnboardingUI === 'function') updateOnboardingUI();
          if (lastCompleted && fromLive) {
            if (allMainDoneNow) {
              openGuideStepCompleteModal(lastCompleted.title, lastCompleted.rewardText, nextStepObj, true);
            } else {
              showGuideCompletePopup(
                lastCompleted.title,
                lastCompleted.rewardText,
                nextStepObj ? (nextStepObj.isTriggered ? nextStepObj.title : `第 ${nextStepObj.step} 步：${nextStepObj.title}`) : ''
              );
            }
          }
        }
      } finally {
        _onboardingChecking = false;
      }
    }

    function skipOnboardingAll() {
      openConfirmModal({
        title: '全部解鎖／略過主線引導',
        desc: `確定要跳過主線 ${MAIN_GUIDE_TOTAL} 步核心引導並解鎖全部主分頁嗎？隨時可在「任務中心」或「設定」重看。`,
        confirmLabel: '確定全部解鎖',
        onConfirm: () => {
          state.onboarding.skipped = true;
          state.onboarding.mainStep = MAIN_GUIDE_TOTAL + 1;
          saveState();
          renderCurrentView();
          updateOnboardingUI();
          showToast('已全部解鎖並收起主線引導（隨時可於設定重看）', 'info');
        }
      });
    }

    function dismissActiveTriggeredGuide(id) {
      if (!state || !state.onboarding) return;
      if (!state.onboarding.triggeredDone) state.onboarding.triggeredDone = {};
      state.onboarding.triggeredDone[id] = true;
      saveState();
      updateOnboardingUI();
      showToast('已略過此項條件教學', 'info');
    }

    function resetOnboardingGuide() {
      state.onboarding = {
        version: 2,
        skipped: false,
        mainStep: 1,
        claimedSteps: (state.onboarding && Array.isArray(state.onboarding.claimedSteps)) ? state.onboarding.claimedSteps : [],
        triggeredDone: {},
        flags: {}
      };
      _pendingGuideModal = null;
      saveState();
      closeModal();
      renderCurrentView();
      updateOnboardingUI();
      showToast('已重新開啟新手核心引導（存檔完整保留，已領獎勵不重複發放）', 'info');
    }

    function scrollToActiveGuideFocus() {
      const slot = getActiveGuideSlot();
      if (!slot || !slot.item.focusSelector) return;
      try {
        const el = document.querySelector(slot.item.focusSelector);
        if (el) {
          el.classList.add('lq-focus-target');
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        }
      } catch (_) {}
    }

    function goToGuideTarget(t) {
      if (!t) return;
      closeModal();
      if (t.markFlag && typeof markOnboardingFlag === 'function') markOnboardingFlag(t.markFlag);
      if (t.action === 'settings') { markOnboardingFlag('visitedSettings'); openSettingsModal(); return; }
      if (t.action === 'daily_quests') { openQuestCenterModal('daily'); return; }
      if (t.action === 'all_stats') { if (typeof openAllStatsModal === 'function') openAllStatsModal(); return; }
      if (t.action === 'discipline_detail') { if (typeof openDisciplineDetailModal === 'function') openDisciplineDetailModal(); return; }
      if (t.action === 'boss_rush') { switchTab('battle'); if (typeof openBossRushModal === 'function') openBossRushModal(); return; }
      if (t.action === 'abyss_rift') { switchTab('battle'); if (typeof openAbyssRiftModal === 'function') openAbyssRiftModal(); return; }
      if (t.action === 'equip_forge') { switchTab('battle'); setBattleDrawer('equip'); if (typeof openEquipForgeModal === 'function') openEquipForgeModal(); return; }
      if (t.action === 'artifact_overdrive') { switchTab('battle'); setBattleDrawer('artifacts'); if (typeof openArtifactOverdriveModal === 'function') openArtifactOverdriveModal(); return; }
      if (t.action === 'singularity_vault') { switchTab('battle'); if (typeof openSingularityVaultModal === 'function') openSingularityVaultModal(); return; }
      if (t.sub) setBattleDrawer(t.sub);
      if (t.hsub) currentHealthSubtab = t.hsub;
      if (t.habsub) currentHabitsSubtab = t.habsub;
      if (t.fsub) currentFinanceSubtab = t.fsub;
      if (t.tab) switchTab(t.tab);
      setTimeout(scrollToActiveGuideFocus, 160);
    }

    function goToActiveGuideTarget() {
      const slot = getActiveGuideSlot();
      if (!slot) return;
      goToGuideTarget(slot.item.target);
    }

    function goToOnboardingStep(stepNum) {
      const sObj = getMainGuideSteps().find(x => x.step === stepNum);
      if (!sObj) return;
      goToGuideTarget(sObj.target);
    }

    function updateOnboardingUI() {
      // Clear previous focus highlights
      document.querySelectorAll('.lq-focus-target').forEach(el => el.classList.remove('lq-focus-target'));

      // 1. Scheme A: Keep ALL nav buttons in place — dim & lock via .lq-locked
      document.querySelectorAll('.nav-btn, .mob-nav-btn').forEach(btn => {
        const tab = btn.dataset.tab;
        btn.classList.remove('hidden');
        if (!tab) return;
        const locked = isFeatureLocked(tab);
        btn.classList.toggle('lq-locked', locked);
        if (locked && FEATURE_GATES[tab]) {
          btn.title = `完成主線引導第 ${FEATURE_GATES[tab].step} 步解鎖「${FEATURE_GATES[tab].label}」`;
        } else {
          btn.title = '';
        }
      });
      const mobGrid = document.getElementById('mob-nav-grid');
      if (mobGrid) mobGrid.className = 'grid grid-cols-7 items-end gap-0.5 px-1 sm:px-2 pt-1.5 pb-1.5';

      const slot = getActiveGuideSlot();
      const activeMain = isMainGuideActive();
      const dailyRemaining = getUnclaimedDailyRewards().length;

      // Apply focus highlight ONLY to the single active slot's target
      if (slot && slot.item.focusSelector) {
        try {
          const el = document.querySelector(slot.item.focusSelector);
          if (el && !el.classList.contains('lq-locked')) el.classList.add('lq-focus-target');
        } catch (_) {}
      }

      // 2. Update top-bar quest center pill
      const qBtnEl = document.getElementById('header-quests-btn');
      const qCountEl = document.getElementById('header-quests-count');
      if (qBtnEl) {
        qBtnEl.classList.toggle('ring-2', !!slot);
        qBtnEl.classList.toggle('ring-cyan-400/70', activeMain);
        qBtnEl.classList.toggle('ring-amber-400/70', !activeMain && !!slot);
        qBtnEl.classList.toggle('animate-pulse', activeMain);
      }
      if (qCountEl) {
        if (activeMain) {
          qCountEl.textContent = `${Number(state.onboarding.mainStep || 1)}/${MAIN_GUIDE_TOTAL}`;
          qCountEl.className = 'px-1 rounded bg-cyan-500/30 text-cyan-100 text-[10px] leading-tight font-extrabold';
        } else if (slot && slot.layer === 'triggered') {
          qCountEl.textContent = '★';
          qCountEl.className = 'px-1 rounded bg-amber-500/35 text-amber-100 text-[10px] leading-tight font-extrabold';
        } else {
          qCountEl.textContent = dailyRemaining > 0 ? String(dailyRemaining) : '✓';
          qCountEl.className = dailyRemaining > 0
            ? 'px-1 rounded bg-amber-500/25 text-amber-200 text-[10px] leading-tight'
            : 'px-1 rounded bg-emerald-500/25 text-emerald-200 text-[10px] leading-tight';
        }
      }

      // 3. Slim non-blocking single-slot banner above main-content
      const banner = document.getElementById('onboarding-banner');
      if (!banner) return;
      if (!slot) {
        banner.classList.add('hidden');
        banner.innerHTML = '';
        return;
      }
      banner.classList.remove('hidden');
      if (slot.layer === 'main') {
        const s = slot.item;
        banner.innerHTML = `
          <div class="rounded-2xl px-3.5 py-2.5 border border-cyan-400/70 bg-gradient-to-r from-cyan-950/85 via-obsidian-900/95 to-indigo-950/85 shadow-[0_0_20px_rgba(34,211,238,0.18)] flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded-lg bg-cyan-500/25 border border-cyan-400/60 text-cyan-100 text-[10px] font-extrabold shrink-0">🎯 主線 ${s.step}/${MAIN_GUIDE_TOTAL}</span>
              <span class="text-xs sm:text-sm font-bold text-white truncate">${esc(s.group)}：${esc(s.title)}</span>
              <span class="text-[10px] text-amber-300 font-bold shrink-0 hidden sm:inline">(${esc(s.rewardText)})</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button onclick="goToActiveGuideTarget()" class="px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-obsidian-950 text-[11px] font-black transition">前往 ▸</button>
              <button onclick="openQuestCenterModal('onboarding')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-[11px] font-semibold transition">總覽</button>
              <button onclick="skipOnboardingAll()" class="px-2 py-1 rounded-lg text-slate-400 hover:text-amber-300 text-[10px] transition">全部解鎖</button>
            </div>
          </div>
        `;
      } else {
        const t = slot.item;
        banner.innerHTML = `
          <div class="rounded-2xl px-3.5 py-2.5 border border-amber-400/70 bg-gradient-to-r from-amber-950/80 via-obsidian-900/95 to-indigo-950/80 shadow-[0_0_18px_rgba(251,191,36,0.18)] flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded-lg bg-amber-500/25 border border-amber-400/60 text-amber-100 text-[10px] font-extrabold shrink-0">✨ 解鎖教學</span>
              <span class="text-xs sm:text-sm font-bold text-white truncate">${esc(t.title)}：${esc(t.desc)}</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button onclick="goToActiveGuideTarget()" class="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-obsidian-950 text-[11px] font-black transition">前往 ▸</button>
              <button onclick="dismissActiveTriggeredGuide('${t.id}')" class="px-2 py-1 rounded-lg text-slate-400 hover:text-slate-200 text-[10px] transition">略過</button>
            </div>
          </div>
        `;
      }
    }

    function openQuestCenterModal(tab) {
      if (tab === 'daily' || tab === 'onboarding') {
        currentQuestCenterTab = tab;
      } else if (isMainGuideActive()) {
        currentQuestCenterTab = 'onboarding';
      } else {
        currentQuestCenterTab = 'daily';
      }
      if (currentQuestCenterTab === 'daily') markOnboardingFlag('seenDailyQuests');
      checkOnboardingProgress(false);
      updateOnboardingUI();

      const today = getTodayStr();
      const items = getUnclaimedDailyRewards();
      const dqSum = getDailyQuestProgressSummary();
      const halfApClaimed = !!(state.dailyHalfClearedApClaimed && state.dailyHalfClearedApClaimed[today]);
      const apClaimed = !!(state.dailyAllClearedApClaimed && state.dailyAllClearedApClaimed[today]);
      const steps = getMainGuideSteps();
      const trigs = getTriggeredGuides();
      const curStep = Number((state.onboarding && state.onboarding.mainStep) || 1);
      const tDone = (state.onboarding && state.onboarding.triggeredDone) || {};
      const activeMain = isMainGuideActive();
      const activeSlot = getActiveGuideSlot();

      const dailyHtml = `
        <div class="space-y-2.5">
          ${items.length === 0 ? `
            <div class="rounded-2xl p-6 text-center bg-emerald-950/25 border border-emerald-500/35 space-y-2">
              <div class="text-3xl">🎉</div>
              <div class="text-base font-extrabold text-emerald-300">今日每日任務已全數完成！</div>
              <div class="text-xs text-slate-300">${apClaimed ? '已自動發放今日全部 AP 獎勵：共 +2 自律專屬點 (AP)！' : '明日 00:00 自動刷新。'}</div>
            </div>
          ` : `
            <div class="text-xs text-slate-300">今日進度 <strong class="text-cyan-300">${dqSum.done}/${dqSum.total}</strong>（剩 <strong class="text-amber-300">${items.length} 項</strong>）。完成一半（${dqSum.halfTarget} 項）<strong class="${halfApClaimed ? 'text-emerald-300' : 'text-amber-300'}">${halfApClaimed ? '✓ 已領 +1 AP' : '+1 AP'}</strong>，全清再 <strong class="text-emerald-300">+1 AP</strong>（合計 +2 AP）。</div>
            <div class="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
              ${items.map(it => `
                <button onclick="goToRewardTarget('${it.tab}', ${it.subtab ? `'${it.subtab}'` : 'null'})" class="w-full text-left rounded-xl p-3 bg-obsidian-950/85 hover:bg-slate-800/80 border border-slate-700/70 hover:border-amber-400/50 transition flex items-center justify-between gap-3 group">
                  <div class="flex items-start gap-2.5 min-w-0">
                    <span class="text-xl leading-none mt-0.5 shrink-0">${it.icon}</span>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded border ${it.badgeCls}">${it.badge}</span>
                        <span class="text-sm font-bold text-white truncate">${esc(it.title)}</span>
                      </div>
                      <div class="text-[11px] text-slate-400 mt-0.5 truncate">${esc(it.sub)}</div>
                      <div class="text-[11px] font-semibold text-amber-300 mt-1">${esc(it.reward)}</div>
                    </div>
                  </div>
                  <span class="text-xs font-bold text-cyan-300 group-hover:translate-x-0.5 transition shrink-0">前往 ›</span>
                </button>
              `).join('')}
            </div>
          `}
        </div>
      `;

      const onboardingHtml = `
        <div class="space-y-3 max-h-[58vh] overflow-y-auto pr-1">
          <div class="flex items-center justify-between gap-2 text-xs text-slate-300">
            <span>${activeMain ? `核心主線：<strong class="text-cyan-300">第 ${curStep} / ${MAIN_GUIDE_TOTAL} 步</strong>` : '<strong class="text-emerald-300">✅ 核心主線已完成或已全部解鎖</strong>'}</span>
            ${activeMain ? `<button onclick="skipOnboardingAll()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-semibold">全部解鎖</button>` : ''}
          </div>
          <div class="space-y-1.5">
            ${steps.map(s => {
              const done = !activeMain || s.step < curStep;
              const isCur = activeMain && s.step === curStep;
              return `
                <div class="rounded-xl px-3 py-2 border ${done ? 'bg-emerald-950/20 border-emerald-500/30 opacity-80' : (isCur ? 'bg-cyan-950/30 border-cyan-400/60' : 'bg-obsidian-950/60 border-slate-800 opacity-60')} flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold ${done ? 'bg-emerald-500/20 text-emerald-300' : (isCur ? 'bg-cyan-500/25 text-cyan-100' : 'bg-slate-800 text-slate-400')}">${s.step}</span>
                      <span class="text-[10px] text-slate-400">${esc(s.group)}</span>
                      <span class="text-xs font-bold ${done ? 'text-emerald-300 line-through' : 'text-white'} truncate">${esc(s.title)}</span>
                    </div>
                    ${isCur ? `<div class="text-[11px] text-slate-300 mt-0.5">${esc(s.desc)}</div>` : ''}
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="text-[10px] font-bold ${done ? 'text-emerald-300' : 'text-amber-300'}">${done ? '已完成' : esc(s.rewardText)}</span>
                    ${isCur ? `<button onclick="goToOnboardingStep(${s.step})" class="px-2 py-0.5 rounded bg-cyan-500 text-obsidian-950 text-[10px] font-black">前往</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="pt-2 border-t border-slate-800 space-y-1.5">
            <div class="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <span>✨ 全長線條件解鎖教學（共 ${trigs.length} 項 · 單一排隊不重疊）</span>
            </div>
            ${trigs.map(t => {
              const done = !!tDone[t.id];
              const unlocked = t.isUnlocked();
              const isActiveTrig = !!(activeSlot && activeSlot.layer === 'triggered' && activeSlot.item.id === t.id);
              const statusTxt = done ? '已完成' : (isActiveTrig ? '進行中' : (unlocked ? '排隊中' : '未解鎖'));
              const statusCls = done ? 'bg-emerald-500/20 text-emerald-300' : (isActiveTrig ? 'bg-amber-500/30 text-amber-100 border border-amber-400/50' : (unlocked ? 'bg-amber-500/15 text-amber-200' : 'bg-slate-800 text-slate-400'));
              return `
                <div class="rounded-xl px-3 py-2 border ${isActiveTrig ? 'border-amber-400/55 bg-amber-950/20' : 'border-slate-800/90 bg-obsidian-950/70'} flex items-center justify-between gap-2 text-xs">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="font-bold ${done ? 'text-emerald-300 line-through' : 'text-slate-200'}">${esc(t.title)}</span>
                      <span class="text-[10px] text-amber-300/90">${esc(t.rewardText)}</span>
                    </div>
                    ${isActiveTrig ? `<div class="text-[11px] text-slate-300 mt-0.5">${esc(t.desc)}</div>` : ''}
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${statusCls}">${statusTxt}</span>
                    ${isActiveTrig ? `<button onclick="goToActiveGuideTarget()" class="px-2 py-0.5 rounded bg-amber-400 text-obsidian-950 text-[10px] font-black">前往</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-lg font-black text-white flex items-center gap-2">
              <i data-lucide="clipboard-list" class="w-5 h-5 text-cyan-300"></i>
              <span>任務中心</span>
            </h3>
            <div class="inline-flex rounded-xl bg-obsidian-950/90 border border-slate-800 p-0.5 text-xs">
              <button type="button" onclick="openQuestCenterModal('daily')" class="px-3 py-1 rounded-lg font-bold transition ${currentQuestCenterTab === 'daily' ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40' : 'text-slate-400 hover:text-slate-200 border border-transparent'}">每日任務 (${items.length})</button>
              <button type="button" onclick="openQuestCenterModal('onboarding')" class="px-3 py-1 rounded-lg font-bold transition ${currentQuestCenterTab === 'onboarding' ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40' : 'text-slate-400 hover:text-slate-200 border border-transparent'}">新手引導</button>
            </div>
          </div>
          ${currentQuestCenterTab === 'daily' ? dailyHtml : onboardingHtml}
          <div class="flex justify-end pt-1">
            <button onclick="closeModal()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">關閉</button>
          </div>
        </div>
      `);
    }

    function openUnclaimedRewardsModal() { openQuestCenterModal('daily'); }

    function renderDailySlamCardHtml() {
      const unclaimedCount = getUnclaimedDailyRewards().length;
      return `
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold text-slate-400 font-mono">${getTodayStr()}</span>
          <button onclick="openQuestCenterModal('daily')" class="px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition shrink-0 ${
            unclaimedCount > 0
              ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-obsidian-950 shadow-[0_0_14px_rgba(251,191,36,0.6)] hover:brightness-110 active:scale-95 slam-float'
              : 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/25'
          }">
            <span>${unclaimedCount > 0 ? '📋 每日任務' : '✅ 任務全清 (+2 AP)'}</span>
            ${unclaimedCount > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-obsidian-950/90 text-amber-300 font-mono text-[10px]">${unclaimedCount}</span>` : ''}
          </button>
        </div>
      `;
    }
    // --- PERSONAL PROJECT MISSIONS ---
    const PROJECT_SIZE_INFO = {
      small:  { label: '小型專案 (A)', badge: 'bg-cyan-500/20 text-cyan-300', chests: 1, hours: 4,  fury: 2.0, stat: 2, goldRush: false, relics: 10 },
      medium: { label: '中型專案 (S)', badge: 'bg-purple-500/25 text-purple-300', chests: 3, hours: 12, fury: 2.5, stat: 4, goldRush: false, relics: 30 },
      large:  { label: '史詩專案 (SSR)', badge: 'bg-amber-500/25 text-amber-300', chests: 6, hours: 24, fury: 3.0, stat: 8, goldRush: true,  relics: 80 }
    };

    function openNewProjectModal() {
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">建立個人專案任務</h3>
        <form onsubmit="createProject(event)" class="space-y-3">
          <input id="np-title" type="text" required placeholder="專案名稱（例：30 天減脂計畫 / 準備面試）" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          <select id="np-size" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
            <option value="small">小型專案 (A) — 結案贈 1 寶箱 ＋ 4小時傷害×2</option>
            <option value="medium">中型專案 (S) — 結案贈 3 寶箱 ＋ 12小時傷害×2.5</option>
            <option value="large">史詩專案 (SSR) — 結案贈 6 寶箱 ＋ 24小時傷害×3＆金幣×2</option>
          </select>
          <textarea id="np-steps" rows="4" required placeholder="每行輸入一個子步驟，例如：&#10;完成履歷初稿&#10;整理 5 個代表作品案例&#10;模擬面試 2 次" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white"></textarea>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm">建立專案</button>
          </div>
        </form>
      `);
    }

    function createProject(e) {
      e.preventDefault();
      const title = document.getElementById('np-title').value.trim();
      const size = document.getElementById('np-size').value;
      const lines = document.getElementById('np-steps').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!title || lines.length === 0) return;
      state.projects.unshift({
        id: uid('proj'), title, size, completed: false, completedAt: null,
        steps: lines.map(t => ({ id: uid('ps'), text: t, done: false }))
      });
      saveState(); closeModal(); renderCurrentView();
      showToast(`已建立專案「${title}」（共 ${lines.length} 個步驟）！`, 'success');
    }

    function toggleProjectStep(projId, stepId) {
      const p = (state.projects || []).find(x => x.id === projId);
      if (!p || p.completed) return;
      const st = p.steps.find(s => s.id === stepId);
      if (!st) return;
      if (st.done) { st.done = false; saveState(); renderCurrentView(); return; }
      st.done = true;
      const bagGold = Math.round(calcIdleGoldPerMin() * 20);
      state.game.gold += bagGold;
      addLifeBuff({ overloadMins: 30 });
      ['vit', 'dis', 'wea', 'spi', 'wis'].forEach(k => { state.player.stats[k] = (state.player.stats[k] || 10) + 1; });
      saveState(); updateHUD(); renderCurrentView();
      showToast(`完成專案步驟「${st.text}」：+${fmtNum(bagGold)} G · 30分超載 Buff！`, 'gold');
    }

    function completeProject(projId) {
      const p = (state.projects || []).find(x => x.id === projId);
      if (!p || p.completed) return;
      if (!p.steps.every(s => s.done)) { showToast('請先完成專案內所有子步驟再結案！', 'info'); return; }
      p.completed = true;
      p.completedAt = getTodayStr();
      const info = PROJECT_SIZE_INFO[p.size] || PROJECT_SIZE_INFO.small;
      const projAp = p.size === 'large' ? 8 : (p.size === 'medium' ? 4 : 2);
      state.game.apEarned = (state.game.apEarned || 0) + projAp;
      state.game.chests = (state.game.chests || 0) + info.chests;
      addLifeBuff({ furyMins: info.hours * 60, furyMult: info.fury, goldRushMins: info.goldRush ? info.hours * 60 : 0 });
      ['vit', 'dis', 'wea', 'spi', 'wis'].forEach(k => { state.player.stats[k] = (state.player.stats[k] || 10) + info.stat; });
      let rGain = 0;
      if (state.game.prestiges >= 1) { rGain = info.relics; state.game.relics += rGain; }
      saveState(); updateHUD();
      if (state.settings.confettiEnabled && typeof confetti === 'function') { try { confetti({ particleCount: 120, spread: 85, origin: { y: 0.55 } }); } catch (_) {} }
      openModal(`
        <div class="text-center py-2 space-y-3">
          <p class="text-xs uppercase tracking-widest text-amber-400 font-bold">PROJECT MISSION CLEARED!</p>
          <h3 class="text-xl font-extrabold text-white">專案結案慶典：${esc(p.title)}</h3>
          <div class="p-3.5 rounded-xl bg-obsidian-950/90 border border-amber-500/40 space-y-1.5 text-xs text-left">
            <div class="text-orange-400 font-bold">🎁 +${info.chests} 個裝備寶箱</div>
            <div class="text-rose-300 font-bold">🔥 ${info.hours} 小時全隊傷害 ×${info.fury}${info.goldRush ? ' ＆ 金幣 ×2' : ''} 祝福</div>
            <div class="text-emerald-300 font-bold">🌿 +${projAp} 點自律專屬天賦點 (AP)</div>
            ${rGain > 0 ? `<div class="text-violet-300 font-bold">💎 +${rGain} 聖物點</div>` : ''}
          </div>
          <button onclick="closeModal(); renderCurrentView()" class="w-full py-2.5 rounded-xl bg-amber-500 text-obsidian-950 font-extrabold text-sm">載入專案榮譽殿堂</button>
        </div>
      `);
    }

    function deleteProject(projId) { state.projects = (state.projects || []).filter(p => p.id !== projId); saveState(); renderCurrentView(); }
    function openEditProjectModal(projId) {
      const p = (state.projects || []).find(x => x.id === projId);
      if (!p) return;
      const stepsTxt = (p.steps || []).map(s => s.text).join('\n');
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">編輯個人專案</h3>
        <form onsubmit="saveEditProject(event, '${p.id}')" class="space-y-3">
          <div>
            <label class="text-xs text-slate-400">專案名稱</label>
            <input id="edit-proj-title" type="text" required value="${esc(p.title)}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          </div>
          ${!p.completed ? `
          <div>
            <label class="text-xs text-slate-400">子步驟（每行一項，既有已完成狀態會依文字保留）</label>
            <textarea id="edit-proj-steps" rows="5" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white">${esc(stepsTxt)}</textarea>
          </div>` : ''}
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="confirmDeleteProject('${p.id}')" class="px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-sm font-semibold">刪除</button>
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">儲存</button>
          </div>
        </form>
      `);
    }
    function saveEditProject(e, projId) {
      e.preventDefault();
      const title = document.getElementById('edit-proj-title').value.trim();
      if (!title) return;
      const p = (state.projects || []).find(x => x.id === projId);
      if (p) {
        p.title = title;
        const stepsEl = document.getElementById('edit-proj-steps');
        if (!p.completed && stepsEl) {
          const oldDone = new Map((p.steps || []).map(s => [s.text, s]));
          const lines = stepsEl.value.split('\n').map(x => x.trim()).filter(Boolean);
          if (lines.length > 0) {
            p.steps = lines.map(txt => oldDone.get(txt) || { id: uid('ps'), text: txt, done: false });
          }
        }
        saveState(); renderCurrentView(); showToast('已更新個人專案', 'success');
      }
      closeModal();
    }
    let _pendingConfirmCallback = null;
    function openConfirmModal(opts) {
      _pendingConfirmCallback = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
      const title = esc(opts.title || '確認操作');
      const desc = esc(opts.desc || '確定要執行這個操作嗎？此操作無法復原。');
      const confirmLabel = esc(opts.confirmLabel || '確定刪除');
      openModal(`
        <div class="space-y-4">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0">
              <i data-lucide="alert-triangle" class="w-5 h-5 text-rose-300"></i>
            </div>
            <div>
              <h3 class="text-base font-bold text-white">${title}</h3>
              <p class="text-xs text-slate-400 mt-0.5">${desc}</p>
            </div>
          </div>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="_pendingConfirmCallback = null; closeModal();" class="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition">取消</button>
            <button type="button" onclick="executePendingConfirm()" class="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition">${confirmLabel}</button>
          </div>
        </div>
      `);
    }
    function executePendingConfirm() {
      const fn = _pendingConfirmCallback;
      _pendingConfirmCallback = null;
      closeModal();
      if (typeof fn === 'function') fn();
    }

    function confirmDeleteProject(projId) {
      const p = (state.projects || []).find(x => x.id === projId);
      if (!p) return;
      openConfirmModal({
        title: '刪除個人專案',
        desc: `確定要刪除「${p.title}」嗎？`,
        confirmLabel: '確定刪除',
        onConfirm: () => { deleteProject(projId); showToast('已刪除個人專案', 'info'); }
      });
    }

    function renderProjectsListHtml(compact = false) {
      const list = state.projects || [];
      if (list.length === 0) return `<div class="text-center py-4 text-xs text-slate-500">尚未建立專案，點擊「+ 建案」把人生或工作大目標變成高獎勵任務吧！</div>`;
      return `<div class="space-y-2.5">${list.map(p => {
        const info = PROJECT_SIZE_INFO[p.size] || PROJECT_SIZE_INFO.small;
        const doneCnt = p.steps.filter(s => s.done).length;
        const pct = p.steps.length ? Math.round((doneCnt / p.steps.length) * 100) : 0;
        const readyToClaim = !p.completed && p.steps.length > 0 && doneCnt === p.steps.length;
        return `
          <div class="p-3 rounded-xl border ${p.completed ? 'bg-emerald-500/10 border-emerald-500/35' : 'bg-obsidian-950/85 border-slate-800'} space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${info.badge}">${info.label}</span>
                  <span class="text-xs font-extrabold ${p.completed ? 'text-emerald-300' : 'text-white'}">${esc(p.title)}</span>
                  ${p.completed ? `<span class="text-[10px] text-emerald-400 font-bold">🏆 ${p.completedAt} 結案</span>` : `<span class="text-[10px] text-cyan-300 font-bold">${doneCnt}/${p.steps.length} (${pct}%)</span>`}
                </div>
                <div class="text-[10px] text-amber-300/90 mt-0.5">結案獎勵：${info.chests} 寶箱 · ${info.hours}h 傷×${info.fury}</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                ${readyToClaim ? `<button onclick="completeProject('${p.id}')" class="px-2.5 py-1 rounded-lg bg-amber-500 text-obsidian-950 text-[11px] font-extrabold animate-pulse">結案領大獎!</button>` : ''}
                <button onclick="openEditProjectModal('${p.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800/70 transition" title="編輯 / 刪除"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
              </div>
            </div>
            ${!p.completed ? `
              <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-indigo-500 rounded-full" style="width:${pct}%"></div></div>
              <div class="space-y-1">
                ${p.steps.map(s => `
                  <label class="flex items-center gap-2 text-xs cursor-pointer py-0.5">
                    <input type="checkbox" ${s.done ? 'checked' : ''} onchange="toggleProjectStep('${p.id}','${s.id}')" class="rounded border-slate-600 bg-slate-900 text-indigo-500" />
                    <span class="${s.done ? 'line-through text-slate-500' : 'text-slate-200'}">${esc(s.text)}</span>
                  </label>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}</div>`;
    }

