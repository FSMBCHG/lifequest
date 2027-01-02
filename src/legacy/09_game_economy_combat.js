    // =========================================================================
    // 5. EQUIPMENT CHEST (STAGE-GATED B/A/S/SR/SSR + DUPE AUTO-UPGRADE + MAX KNOCKOUT)
    // =========================================================================
    const EQUIP_CODEX_MILESTONES = {
      B: [
        { lv: 50,  allDmg: 0.10, desc: '全隊傷害 +10%' },
        { lv: 100, gold: 0.15,   desc: '金幣掉落 +15%' },
        { lv: 150, allDmg: 0.20, desc: '全隊傷害 +20%' },
        { lv: 200, allDmg: 0.30, gold: 0.25, desc: '全隊傷害 +30%、金幣 +25%' }
      ],
      A: [
        { lv: 50,  allDmg: 0.15, desc: '全隊傷害 +15%' },
        { lv: 100, critDmg: 0.25, desc: '暴擊傷害 +25%' },
        { lv: 150, allDmg: 0.25, desc: '全隊傷害 +25%' },
        { lv: 200, allDmg: 0.40, critDmg: 0.50, desc: '全隊傷害 +40%、暴傷 +50%' }
      ],
      S: [
        { lv: 50,  allDmg: 0.25, desc: '全隊傷害 +25%' },
        { lv: 100, relicGain: 0.15, desc: '轉生聖物點 +15%' },
        { lv: 150, allDmg: 0.35, desc: '全隊傷害 +35%' },
        { lv: 200, allDmg: 0.60, relicGain: 0.25, desc: '全隊傷害 +60%、聖物點 +25%' }
      ],
      SR: [
        { lv: 50,  allDmg: 0.40, desc: '全隊傷害 +40%' },
        { lv: 100, bossDmg: 0.30, desc: '對 Boss 傷害 +30%' },
        { lv: 150, allDmg: 0.60, desc: '全隊傷害 +60%' },
        { lv: 200, allDmg: 1.00, bossDmg: 0.50, desc: '全隊傷害 +100%、Boss 傷 +50%' }
      ],
      SSR: [
        { lv: 50,  allDmg: 0.60, desc: '全隊傷害 +60%' },
        { lv: 100, relicGain: 0.30, desc: '轉生聖物點 +30%' },
        { lv: 150, allDmg: 0.90, desc: '全隊傷害 +90%' },
        { lv: 200, allDmg: 1.50, critDmg: 1.00, desc: '全隊傷害 +150%、暴傷 +100%' }
      ]
    };

    function getEquipCodexBonusSummary() {
      return _cached('equipCodexBonusSum', String(_perfCacheEpoch), 500, () => {
        const owned = (state && state.game && state.game.ownedEquip) || {};
        const byTier = { B: 0, A: 0, S: 0, SR: 0, SSR: 0 };
        const maxByTier = { B: 0, A: 0, S: 0, SR: 0, SSR: 0 };
        EQUIPMENT_CATALOG.forEach(e => {
          if (byTier[e.tier] === undefined) return;
          maxByTier[e.tier] += 10;
          byTier[e.tier] += Math.min(10, owned[e.id] || 0);
        });
        let allDmg = 0, gold = 0, critDmg = 0, bossDmg = 0, relicGain = 0;
        let totalLv = 0, totalMax = 0, unlockedNodes = 0;
        ['B', 'A', 'S', 'SR', 'SSR'].forEach(t => {
          const lv = byTier[t];
          totalLv += lv;
          totalMax += maxByTier[t];
          (EQUIP_CODEX_MILESTONES[t] || []).forEach(m => {
            if (lv >= m.lv) {
              unlockedNodes++;
              if (m.allDmg) allDmg += m.allDmg;
              if (m.gold) gold += m.gold;
              if (m.critDmg) critDmg += m.critDmg;
              if (m.bossDmg) bossDmg += m.bossDmg;
              if (m.relicGain) relicGain += m.relicGain;
            }
          });
        });
        return { byTier, maxByTier, totalLv, totalMax, unlockedNodes, allDmg, gold, critDmg, bossDmg, relicGain };
      });
    }

    function openEquipCodexModal() {
      if (typeof markOnboardingFlag === 'function') { markOnboardingFlag('openedEquipCodex'); if (getEquipCodexBonusSummary().totalLv >= 50) markOnboardingFlag('seenCodexMilestone50'); }
      const cx = getEquipCodexBonusSummary();
      const tierMeta = {
        B:   { name: 'B 級',   bar: 'from-slate-400 to-cyan-400',    badge: 'bg-slate-700/80 text-slate-200 border-slate-500/40' },
        A:   { name: 'A 級',   bar: 'from-emerald-500 to-teal-300',  badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' },
        S:   { name: 'S 級',   bar: 'from-sky-500 to-violet-400',    badge: 'bg-sky-500/20 text-sky-200 border-sky-400/40' },
        SR:  { name: 'SR 級',  bar: 'from-fuchsia-500 to-rose-400',  badge: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40' },
        SSR: { name: 'SSR 級', bar: 'from-amber-400 to-orange-500',  badge: 'bg-amber-500/20 text-amber-200 border-amber-400/50' }
      };
      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="library" class="w-4 h-4 text-cyan-300"></i>
                <span>裝備圖鑑節點強化</span>
              </h3>
              <p class="text-[11px] text-slate-400 mt-0.5">總等級 ${cx.totalLv} / ${cx.totalMax} · 已啟動 ${cx.unlockedNodes} / 20 個節點（不穿在身上也永久生效）</p>
            </div>
            <button onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
            <div class="rounded-lg bg-obsidian-950/80 border border-slate-700/70 px-2.5 py-1.5"><span class="text-slate-400">全隊總傷</span> <strong class="text-rose-300">+${Math.round(cx.allDmg * 100)}%</strong></div>
            <div class="rounded-lg bg-obsidian-950/80 border border-slate-700/70 px-2.5 py-1.5"><span class="text-slate-400">金幣掉落</span> <strong class="text-amber-300">+${Math.round(cx.gold * 100)}%</strong></div>
            <div class="rounded-lg bg-obsidian-950/80 border border-slate-700/70 px-2.5 py-1.5"><span class="text-slate-400">暴擊傷害</span> <strong class="text-orange-300">+${Math.round(cx.critDmg * 100)}%</strong></div>
            <div class="rounded-lg bg-obsidian-950/80 border border-slate-700/70 px-2.5 py-1.5"><span class="text-slate-400">Boss 傷害</span> <strong class="text-red-300">+${Math.round(cx.bossDmg * 100)}%</strong></div>
            <div class="rounded-lg bg-obsidian-950/80 border border-slate-700/70 px-2.5 py-1.5"><span class="text-slate-400">聖物點</span> <strong class="text-violet-300">+${Math.round(cx.relicGain * 100)}%</strong></div>
          </div>
          <div class="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
            ${['B', 'A', 'S', 'SR', 'SSR'].map(t => {
              const lv = cx.byTier[t];
              const max = cx.maxByTier[t] || 200;
              const pct = Math.min(100, Math.round(lv / max * 100));
              const meta = tierMeta[t];
              return `
                <div class="rounded-xl bg-obsidian-950/80 border border-slate-700/70 p-3 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${meta.badge}">${meta.name}</span>
                    <span class="text-xs font-mono font-bold text-slate-200">${lv} / ${max} 級 (${pct}%)</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div class="h-full rounded-full bg-gradient-to-r ${meta.bar}" style="width:${pct}%"></div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    ${EQUIP_CODEX_MILESTONES[t].map(m => {
                      const ok = lv >= m.lv;
                      return `<div class="rounded-lg px-2 py-1 text-[10px] border flex items-center justify-between gap-2 ${ok ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200' : 'bg-slate-900/60 border-slate-800 text-slate-400'}">
                        <span class="font-bold">Lv.${m.lv}</span>
                        <span class="truncate">${m.desc}${ok ? ' ✓' : ''}</span>
                      </div>`;
                    }).join('')}
                  </div>
                </div>`;
            }).join('')}
          </div>
          <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs">關閉</button>
        </div>
      `);
    }

    function openChestOddsModal() {
      const tiers = getUnlockedTiers();
      const eligible = tiers.map(tw => ({
        t: tw.t, w: tw.w,
        left: EQUIPMENT_CATALOG.filter(e => e.tier === tw.t && (state.game.ownedEquip[e.id] || 0) < 10).length
      })).filter(g => g.left > 0);
      const totalW = eligible.reduce((a, b) => a + b.w, 0);
      const liveRows = ['B', 'A', 'S', 'SR', 'SSR'].map(t => {
        const g = eligible.find(x => x.t === t);
        const pct = g && totalW > 0 ? (g.w / totalW * 100).toFixed(1) + '%' : '—';
        const left = g ? g.left : 0;
        return `<div class="rounded-lg px-2 py-1.5 border ${g ? 'bg-obsidian-950/90 border-cyan-500/30 text-white' : 'bg-slate-900/60 border-slate-800 text-slate-500'} text-center">
          <div class="text-[10px] font-extrabold">${t} 級</div>
          <div class="text-xs font-mono font-bold ${g ? 'text-cyan-300' : 'text-slate-600'}">${pct}</div>
          <div class="text-[9px] text-slate-400">${g ? `剩 ${left} 件` : '未開／已滿'}</div>
        </div>`;
      }).join('');
      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="info" class="w-4 h-4 text-orange-300"></i>
                <span>裝備寶箱抽取規則與機率</span>
              </h3>
              <p class="text-[11px] text-slate-400 mt-0.5">目前最高關卡：第 ${state.game.maxStage} 關</p>
            </div>
            <button onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-cyan-300">你當下的實際抽取機率（已自動扣除滿級裝備）</div>
            <div class="grid grid-cols-5 gap-1.5">${liveRows}</div>
          </div>
          <div class="overflow-x-auto rounded-xl border border-slate-700/70">
            <table class="w-full text-[11px] text-center">
              <thead class="bg-slate-800/80 text-slate-300">
                <tr><th class="py-1.5 px-2 text-left">最高關卡</th><th>B</th><th>A</th><th>S</th><th>SR</th><th>SSR</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800 text-slate-200 font-mono">
                <tr><td class="py-1.5 px-2 text-left font-sans">1～99</td><td>68%</td><td>32%</td><td>—</td><td>—</td><td>—</td></tr>
                <tr><td class="py-1.5 px-2 text-left font-sans">100～499</td><td>35%</td><td>45%</td><td>20%</td><td>—</td><td>—</td></tr>
                <tr><td class="py-1.5 px-2 text-left font-sans">500～799</td><td>35%</td><td>30%</td><td>25%</td><td>10%</td><td>—</td></tr>
                <tr><td class="py-1.5 px-2 text-left font-sans">800～1,999</td><td>32%</td><td>28%</td><td>24%</td><td>13%</td><td>3%</td></tr>
                <tr><td class="py-1.5 px-2 text-left font-sans">2,000+</td><td>28%</td><td>26%</td><td>22%</td><td>16%</td><td>8%</td></tr>
              </tbody>
            </table>
          </div>
          <div class="rounded-xl bg-obsidian-950/90 border border-slate-700/70 p-3 space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
            <div>• <strong class="text-white">滿級自動移出</strong>：單件升至 <strong>Lv.10</strong> 後不會再重複抽到；某稀有度整階滿級時，權重會等比例轉給剩餘未滿階級（B／A／S 全滿後於 800～1,999 關為 <strong>SR 81.3%／SSR 18.8%</strong>，2,000+ 關為 <strong>SR 66.7%／SSR 33.3%</strong>）。</div>
            <div>• <strong class="text-white">圖鑑永久強化</strong>：每階共 20 件（滿分 200 級），每達 <strong>50／100／150／200 級</strong>會永久啟動全員加成，不穿在身上也生效。</div>
            <div>• <strong class="text-white">全滿溢位補償</strong>：當前卡池全部 Lv.10 時，多開寶箱改給「當前關卡 Boss 金幣 ×5」；已轉生至少 1 次會額外給「目前轉生可得聖物點 ×2%（保底 10 點）」，推進至第 1,000 關後還會額外獲得「虛空星塵」。</div>
          </div>
          <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs">了解，關閉說明</button>
        </div>
      `);
    }

    function getUnlockedTiers() {
      const ms = state.game.maxStage;
      if (ms >= 2000) return [{ t: 'B', w: 28 }, { t: 'A', w: 26 }, { t: 'S', w: 22 }, { t: 'SR', w: 16 }, { t: 'SSR', w: 8 }];
      if (ms >= 800)  return [{ t: 'B', w: 32 }, { t: 'A', w: 28 }, { t: 'S', w: 24 }, { t: 'SR', w: 13 }, { t: 'SSR', w: 3 }];
      if (ms >= 500)  return [{ t: 'B', w: 35 }, { t: 'A', w: 30 }, { t: 'S', w: 25 }, { t: 'SR', w: 10 }];
      if (ms >= 100)  return [{ t: 'B', w: 35 }, { t: 'A', w: 45 }, { t: 'S', w: 20 }];
      return [{ t: 'B', w: 68 }, { t: 'A', w: 32 }];
    }

    let chestDrawMode = 'one'; // 'one' | 'ten' | 'all'
    function setChestDrawMode(mode) {
      chestDrawMode = (mode === 'all' || mode === 'ten') ? mode : 'one';
      renderBattleDrawer();
      refreshIcons(document.getElementById('battle-drawer-content'));
    }
    function toggleChestDrawMode() {
      chestDrawMode = chestDrawMode === 'one' ? 'ten' : (chestDrawMode === 'ten' ? 'all' : 'one');
      renderBattleDrawer();
      refreshIcons(document.getElementById('battle-drawer-content'));
    }
    function triggerChestDraw() {
      const arg = chestDrawMode === 'all' ? 'all' : (chestDrawMode === 'ten' ? 10 : 1);
      if (isAstralGachaUnlocked()) {
        openAstralGacha(arg);
        return;
      }
      openChests(arg);
    }
    function openChest() {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedChest');
      if (isAstralGachaUnlocked()) {
        openAstralGacha(1);
        return;
      }
      openChests(1);
    }

    function openChests(countOrAll = 1) {
      if (isAstralGachaUnlocked()) {
        openAstralGacha(countOrAll);
        return;
      }
      const available = state.game.chests || 0;
      if (available <= 0) {
        showToast('目前沒有裝備寶箱，擊敗每 100 關 Boss、每週試煉王、連勝月大獎或習慣里程碑可獲得！', 'info');
        return;
      }
      const totalToOpen = countOrAll === 'all' ? available : Math.min(available, Math.max(1, Number(countOrAll) || 1));
      state.game.chests -= totalToOpen;

      const tierWeights = getUnlockedTiers();
      const resultsMap = {}; // id -> { item, prevLv, newLv, pulls, isNew, hitMax }
      let overflowGold = 0;
      let overflowRelics = 0;
      let overflowDust = 0;
      let hasHighTier = false;
      let bestPulledBySlot = {};
      let justUnlockedAstral = false;
      let refundedChests = 0;
      let openedActual = totalToOpen;

      for (let i = 0; i < totalToOpen; i++) {
        const eligibleByTier = tierWeights.map(tw => ({
          tier: tw.t,
          w: tw.w,
          items: EQUIPMENT_CATALOG.filter(e => e.tier === tw.t && (state.game.ownedEquip[e.id] || 0) < 10)
        })).filter(g => g.items.length > 0);

        if (eligibleByTier.length === 0) {
          const bonusGold = calcMonsterGold(state.game.stage, true) * 5;
          state.game.gold += bonusGold;
          overflowGold += bonusGold;
          if (state.game.prestiges >= 1) {
            const dynRel = Math.max(10, Math.round(calcPrestigeRelics() * 0.02));
            state.game.relics += dynRel;
            overflowRelics += dynRel;
          }
          if ((state.game.maxStage || 1) >= 1000) {
            const dynDust = Math.round((8 + Math.floor((state.game.maxStage || 1) / 1000) * 2) * getTotalAbyssDustMult());
            state.game.abyssDust = (state.game.abyssDust || 0) + dynDust;
            overflowDust += dynDust;
          }
          continue;
        }

        const totalW = eligibleByTier.reduce((a, b) => a + b.w, 0);
        let roll = Math.random() * totalW;
        let chosenGroup = eligibleByTier[0];
        for (const grp of eligibleByTier) {
          roll -= grp.w;
          if (roll <= 0) { chosenGroup = grp; break; }
        }
        const picked = chosenGroup.items[Math.floor(Math.random() * chosenGroup.items.length)];
        const prevLv = state.game.ownedEquip[picked.id] || 0;
        const newLv = Math.min(10, prevLv + 1);
        state.game.ownedEquip[picked.id] = newLv;

        if (picked.tier === 'SSR' || picked.tier === 'SR') hasHighTier = true;
        if (getEquipSetCategory(picked.setId) !== 'life' && !state.game.equipped[picked.slot]) {
          state.game.equipped[picked.slot] = picked.id;
        }
        const curBest = bestPulledBySlot[picked.slot];
        if (!curBest || TIER_ORDER.indexOf(picked.tier) > TIER_ORDER.indexOf(curBest.tier)) {
          bestPulledBySlot[picked.slot] = picked;
        }

        if (!resultsMap[picked.id]) {
          resultsMap[picked.id] = { item: picked, prevLv, newLv, pulls: 1, isNew: prevLv === 0, hitMax: newLv === 10 };
        } else {
          resultsMap[picked.id].newLv = newLv;
          resultsMap[picked.id].pulls += 1;
          if (newLv === 10) resultsMap[picked.id].hitMax = true;
        }

        if (newLv === 10 && isAstralGachaUnlocked()) {
          const remaining = totalToOpen - (i + 1);
          if (remaining > 0) state.game.chests += remaining;
          justUnlockedAstral = true;
          refundedChests = remaining;
          openedActual = i + 1;
          break;
        }
      }

      invalidatePerfCaches();
      saveState();
      updateHUD();

      const merged = Object.values(resultsMap).sort((a, b) => {
        const td = TIER_ORDER.indexOf(b.item.tier) - TIER_ORDER.indexOf(a.item.tier);
        return td !== 0 ? td : b.newLv - a.newLv;
      });

      if (merged.length === 0) {
        playSfx('gacha');
        renderCurrentView();
        showToast(`當前已解鎖裝備全數滿級！${totalToOpen} 個寶箱轉化為 +${fmtNum(overflowGold)} G${overflowRelics > 0 ? ` 與 +${fmtNum(overflowRelics)} 聖物點` : ''}${overflowDust > 0 ? `、✦ +${fmtNum(overflowDust)} 虛空星塵` : ''}`, 'gold');
        return;
      }

      const bestTierObj = TIER_INFO[merged[0].item.tier] || TIER_INFO.B;
      const chargeColor = hasHighTier ? bestTierObj.color : '#FB923C';
      const unlockBannerHtml = justUnlockedAstral ? `
        <div class="p-3 rounded-xl astral-ex-card text-center space-y-1">
          <div class="text-xs font-black text-amber-200">🌌 恭喜！全部 100 件裝備皆已 Lv.10 滿級</div>
          <div class="text-[11px] font-bold text-fuchsia-200">已正式解鎖【星界秘寶轉蛋機】！${refundedChests > 0 ? `剩餘 <strong class="text-amber-300">${refundedChests} 個寶箱</strong>已自動保留，快來開啟星界轉蛋！` : '後續獲得的裝備寶箱都將升級為星界秘寶轉蛋！'}</div>
        </div>
      ` : '';
      openModal(`
        <div class="text-center py-6 space-y-4">
          <div class="text-[11px] font-bold tracking-widest uppercase text-orange-300">Unboxing Cyber Crate</div>
          <div class="w-24 h-24 mx-auto rounded-3xl border-2 flex items-center justify-center bg-obsidian-950 chest-shake-anim" style="border-color:${chargeColor}; box-shadow:0 0 36px ${chargeColor}66;">
            <span class="text-5xl select-none">🎁</span>
          </div>
          <div class="text-sm font-extrabold text-white">${openedActual > 1 ? `正在一次開啟 ${openedActual} 個裝備寶箱…` : '正在蓄力開啟裝備寶箱…'}</div>
          <div class="w-40 h-1.5 mx-auto rounded-full bg-slate-800 overflow-hidden">
            <div class="h-full animate-pulse" style="width:100%; background:${chargeColor};"></div>
          </div>
        </div>
      `);

      setTimeout(() => {
        playSfx((hasHighTier || justUnlockedAstral) ? 'gacha_rare' : 'gacha');
        if ((hasHighTier || justUnlockedAstral) && state.settings.confettiEnabled && typeof confetti === 'function') {
          try { confetti({ particleCount: (openedActual > 1 || justUnlockedAstral) ? 115 : 80, spread: 85, origin: { y: 0.55 } }); } catch (_) {}
        }

      if (openedActual === 1 && merged.length === 1) {
        const r = merged[0];
        const tInfo = TIER_INFO[r.item.tier];
        const sInfo = EQUIP_SLOTS[r.item.slot];
        openModal(`
          <div class="text-center py-2 space-y-3">
            ${unlockBannerHtml}
            <div>
              <p class="text-xs uppercase tracking-widest text-cyan-400 font-bold">${r.isNew ? '獲得全新套裝裝備' : '重複裝備自動突破升級！'}</p>
              <div class="w-16 h-16 mx-auto mt-3 rounded-2xl border-2 flex items-center justify-center bg-obsidian-950 ${tInfo.cls}" style="color:${tInfo.color}">
                <i data-lucide="${sInfo.icon}" class="w-8 h-8"></i>
              </div>
              <div class="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full text-xs font-bold ${tInfo.badge}">${tInfo.label} · ${sInfo.label}</span>
                <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300">Lv.${r.newLv} / 10${r.hitMax ? ' (MAX 移出卡池)' : ''}</span>
              </div>
              <h3 class="text-xl font-extrabold text-white mt-2">${esc(r.item.name)}</h3>
              <p class="text-[11px] text-slate-400 mt-0.5">所屬套裝：【${esc(r.item.setName)}】</p>
              <div class="mt-2.5 flex flex-wrap justify-center">${formatItemStatsHtml(r.item, r.newLv)}</div>
            </div>
            <div class="flex gap-2">
              <button onclick="closeModal(); renderCurrentView()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">${justUnlockedAstral ? '前往轉蛋機' : '確認'}</button>
              <button onclick="equipOwnedItem('${r.item.id}'); closeModal()" class="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold">立即換裝</button>
            </div>
          </div>
        `);
        return;
      }

      // Multi-Pull Summary Modal
      const newCount = merged.filter(r => r.isNew).length;
      const maxCount = merged.filter(r => r.hitMax).length;
      openModal(`
        <div class="py-1 space-y-2.5">
          ${unlockBannerHtml}
          <div class="text-center">
            <p class="text-xs uppercase tracking-widest text-amber-400 font-bold">連抽開箱結算總覽</p>
            <h3 class="text-lg font-extrabold text-white mt-1">共開啟 ${openedActual} 個裝備寶箱${refundedChests > 0 ? `（保留 ${refundedChests}）` : ''}</h3>
            <p class="text-[11px] text-slate-400 mt-0.5">
              新解鎖 <strong class="text-cyan-300">${newCount}</strong> 件 · 涵蓋 <strong class="text-white">${merged.length}</strong> 種裝備${maxCount > 0 ? ` · <strong class="text-amber-300">${maxCount} 件滿級移出卡池</strong>` : ''}
              ${overflowGold > 0 ? `<br><span class="text-amber-300">滿池溢出轉換：+${fmtNum(overflowGold)} G${overflowRelics > 0 ? ` / +${fmtNum(overflowRelics)} 聖物點` : ''}${overflowDust > 0 ? ` / ✦ +${fmtNum(overflowDust)} 星塵` : ''}</span>` : ''}
            </p>
          </div>
          <div class="space-y-1.5 max-h-80 overflow-y-auto pr-1">
            ${merged.map(r => {
              const tInfo = TIER_INFO[r.item.tier];
              const sInfo = EQUIP_SLOTS[r.item.slot];
              const lvBadge = r.isNew
                ? `<span class="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">NEW Lv.${r.newLv}</span>`
                : `<span class="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">Lv.${r.prevLv}→${r.newLv}</span>`;
              return `
                <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${tInfo.cls} flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${tInfo.badge}">${r.item.tier}</span>
                      <span class="text-xs font-bold text-white truncate">${esc(r.item.name)}</span>
                      ${lvBadge}
                      ${r.hitMax ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">MAX</span>` : ''}
                      ${r.pulls > 1 ? `<span class="text-[10px] text-slate-400">×${r.pulls}</span>` : ''}
                    </div>
                    <div class="text-[10px] text-emerald-300/90 mt-0.5 truncate">${formatItemStatsText(r.item, r.newLv)}</div>
                  </div>
                  <button onclick="equipOwnedItem('${r.item.id}')" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-[10px] text-slate-200 font-semibold shrink-0">穿戴</button>
                </div>
              `;
            }).join('')}
          </div>
          <div class="flex gap-2 pt-1">
            ${justUnlockedAstral && refundedChests > 0 ? `<button onclick="openAstralGacha(Math.min(${refundedChests}, 10))" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-white text-sm font-extrabold">體驗星界轉蛋</button>` : ''}
            <button onclick="closeModal(); renderCurrentView()" class="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-sm font-extrabold">收下戰利品</button>
          </div>
        </div>
      `);
      }, 720);
    }

    function equipOwnedItem(id) {
      const cat = EQUIPMENT_CATALOG.find(e => e.id === id);
      if (!cat || !state.game.ownedEquip[id]) return;
      if (getEquipSetCategory(cat.setId) === 'life') {
        showToast(`「${cat.name}」屬於生活副裝備槽，持有即自動生效，無須佔用戰鬥欄位！`, 'info');
        return;
      }
      state.game.equipped[cat.slot] = id;
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('equippedOnce');
      playSfx('equip');
      saveState();
      showToast(`已換裝「${cat.name}」（${cat.setName}套）！`, 'success');
      renderCurrentView();
      if (typeof updateBattlePresetBarLive === 'function') updateBattlePresetBarLive();
    }

    function equipNamedSet(setId) {
      const setObj = EQUIPMENT_SET_MAP[setId];
      if (!setObj) return;
      if (getEquipSetCategory(setId) === 'life') {
        showToast(`「${setObj.name}」屬於生活副裝備槽，持有即自動生效，無須佔用戰鬥欄位！`, 'info');
        return;
      }
      const pieces = EQUIPMENT_CATALOG.filter(e => e.setId === setId && (state.game.ownedEquip[e.id] || 0) > 0);
      if (pieces.length === 0) {
        showToast(`尚未擁有「${setObj.name}」套裝的任何部位`, 'info');
        return;
      }
      pieces.forEach(p => { state.game.equipped[p.slot] = p.id; });
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('equippedOnce');
      playSfx('equip');
      saveState();
      showToast(`已一鍵換穿「${setObj.name}」套裝（${pieces.length}/4 部位）！`, 'gold');
      renderCurrentView();
      if (typeof updateBattlePresetBarLive === 'function') updateBattlePresetBarLive();
    }

    // =========================================================================
    // 6. ARTIFACTS (30 DIVERSE, 3 STAGE-GATED WAVES — TT2 DISCOVERY + DIRECT UPGRADE)
    // =========================================================================
    function getOwnedArtifactCount() {
      return ARTIFACT_CATALOG.filter(a => (state.game.artifacts && state.game.artifacts[a.id] > 0)).length;
    }

    function getDiscoverArtifactCost() {
      const owned = getOwnedArtifactCount();
      const disc = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().artifactCostDisc : 1;
      if (owned < 12) return Math.max(1, Math.round(6 * Math.pow(1.80, owned) * disc));
      const base12 = Math.round(6 * Math.pow(1.80, 12));
      if (owned < 22) return Math.max(1, Math.round(base12 * Math.pow(1.62, owned - 12) * disc));
      const base22 = Math.round(base12 * Math.pow(1.62, 10));
      return Math.max(1, Math.round(base22 * Math.pow(1.48, owned - 22) * disc));
    }

    function getUpgradeArtifactCost(art, lv) {
      const disc = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().artifactCostDisc : 1;
      return Math.max(1, Math.round(art.baseCost * Math.pow(1.38, lv) * disc));
    }

    function isArtifactUnlocked(art) {
      if (!art || !art.unlockStage) return true;
      return (state.game.maxStage || 1) >= art.unlockStage;
    }

    function getAvailableUnownedArtifacts() {
      return ARTIFACT_CATALOG.filter(a => !(state.game.artifacts[a.id] > 0) && isArtifactUnlocked(a));
    }

    function discoverNewArtifact() {
      if (state.game.prestiges < 1) {
        showToast('請先推至第 100 關並完成首次轉生，即可解鎖聖物系統！', 'info');
        return;
      }
      const allUnowned = ARTIFACT_CATALOG.filter(a => !(state.game.artifacts[a.id] > 0));
      if (allUnowned.length === 0) {
        showToast(`你已收集全部 ${ARTIFACT_CATALOG.length} 件遠古聖物！可直接點下方升級強化。`, 'gold');
        return;
      }
      const unowned = allUnowned.filter(isArtifactUnlocked);
      if (unowned.length === 0) {
        const nextStage = Math.min(...allUnowned.map(a => a.unlockStage || 2000));
        showToast(`目前已開放聖物皆已收集！剩餘 ${allUnowned.length} 件將於第 ${nextStage.toLocaleString()} 關開放抽取。`, 'info');
        return;
      }
      const cost = getDiscoverArtifactCost();
      if (state.game.relics < cost) {
        showToast(`聖物點不足！探索新聖物需要 ${cost} 聖物點`, 'danger');
        return;
      }
      state.game.relics -= cost;
      const picked = unowned[Math.floor(Math.random() * unowned.length)];
      state.game.artifacts[picked.id] = 1;
      invalidatePerfCaches();
      playSfx('gacha');
      saveState();
      updateHUD();
      if (state.settings.confettiEnabled && typeof confetti === 'function') {
        try { confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } }); } catch (_) {}
      }
      openModal(`
        <div class="text-center py-2">
          <p class="text-xs uppercase tracking-widest text-purple-400 font-bold">發現全新遠古聖物 (${getOwnedArtifactCount()}/${ARTIFACT_CATALOG.length})</p>
          <div class="w-16 h-16 mx-auto mt-3 rounded-2xl border border-purple-400/50 bg-purple-500/15 flex items-center justify-center text-purple-300">
            <i data-lucide="${picked.icon}" class="w-8 h-8"></i>
          </div>
          <span class="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-slate-800 text-xs text-slate-300">${esc(picked.cat)}</span>
          <h3 class="text-xl font-extrabold text-white mt-1.5">${esc(picked.name)}</h3>
          <p class="text-sm text-cyan-300 font-medium mt-1">${esc(picked.desc)}</p>
          <button onclick="closeModal(); renderCurrentView()" class="mt-5 w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm">收入聖物殿堂</button>
        </div>
      `);
    }

    function calcArtifactBulkCost(art, currentLv, mult, maxRelics) {
      const capRem = Math.max(0, getArtifactMaxLv(art) - currentLv);
      if (capRem <= 0) return { levels: 0, cost: 0 };
      if (mult === 1) return { levels: 1, cost: getUpgradeArtifactCost(art, currentLv) };
      if (typeof mult === 'number') {
        const target = Math.min(mult, capRem);
        let total = 0;
        for (let i = 0; i < target; i++) total += getUpgradeArtifactCost(art, currentLv + i);
        return { levels: target, cost: total };
      }
      // MAX mode: buy as many affordable levels as possible (up to 1000 per click)
      let total = 0, count = 0;
      const limit = Math.min(1000, capRem);
      while (count < limit) {
        const next = getUpgradeArtifactCost(art, currentLv + count);
        if (total + next > maxRelics) break;
        total += next;
        count++;
      }
      if (count === 0) return { levels: 1, cost: getUpgradeArtifactCost(art, currentLv) };
      return { levels: count, cost: total };
    }

    function upgradeArtifact(artId) {
      const art = ARTIFACT_CATALOG.find(a => a.id === artId);
      if (!art) return;
      const lv = state.game.artifacts[artId] || 0;
      if (lv <= 0) return;
      const aMax = getArtifactMaxLv(art);
      if (lv >= aMax) {
        showToast(art.maxLv > 0 ? `此聖物已達滿級（Lv.${aMax}）！` : '此聖物已達傳說極限境界！', 'gold');
        return;
      }
      const bulk = calcArtifactBulkCost(art, lv, artBuyMult, state.game.relics);
      if (bulk.levels <= 0 || state.game.relics < bulk.cost) {
        showToast(`聖物點不足（需要 ${fmtNum(bulk.cost)} 聖物點）`, 'danger');
        return;
      }
      state.game.relics -= bulk.cost;
      state.game.artifacts[artId] = lv + bulk.levels;
      invalidatePerfCaches();
      playSfx('node_up');
      saveState();
      updateHUD();
      renderBattleDrawer();
      updateBattleHudLive(true);
      updateCoolingCountdownsLive();
    }

    function selectSkillBranch(br) {
      selectedSkillBranch = br;
      renderBattleDrawer();
    }

    function upgradeSkillNode(skId, mult = 1) {
      const sk = SKILL_TREE_CATALOG.find(s => s.id === skId);
      if (!sk) return;
      if (sk.currency === 'sp' && state.game.prestiges < 1) {
        showToast('戰鬥天賦流派需完成第 100 關首次轉生後解鎖（自律覺醒流可立即使用！）', 'info');
        return;
      }
      const lv = state.game.skillsTree[skId] || 0;
      if (sk.maxLv > 0 && lv >= sk.maxLv) { showToast('此天賦已達滿級！', 'info'); return; }

      const reqPts = SKILL_TIER_REQ[sk.tier] || 0;
      const brSpent = getBranchSpentPoints(sk.branch);
      if (brSpent < reqPts) {
        showToast(`需先於【${sk.branch}】累計投入 ${reqPts} 點才能解鎖 T${sk.tier}（目前 ${brSpent} 點）`, 'info');
        return;
      }

      const sp = getAvailableSkillPoints();
      const avail = sk.currency === 'ap' ? sp.apFree : sp.free;
      const unit = sk.currency === 'ap' ? '自律點 (AP)' : '天賦點 (SP)';
      if (sk.isOverflow) {
        const unitCost = sk.fixedCost || 5;
        const maxAff = Math.floor(avail / unitCost);
        const want = mult === 'MAX' ? maxAff : Math.max(1, Math.floor(Number(mult) || 1));
        if (maxAff <= 0 || avail < want * unitCost) {
          const need = (mult === 'MAX' ? 1 : want) * unitCost;
          showToast(`${unit}不足（升級需 ${fmtNum(need)} 點，目前剩餘 ${fmtNum(avail)} 點）`, 'danger');
          return;
        }
        const levels = mult === 'MAX' ? maxAff : want;
        state.game.skillsTree[skId] = lv + levels;
        invalidatePerfCaches();
        playSfx('node_up');
        saveState();
        updateHUD();
        renderBattleDrawer();
        updateBattleHudLive(true);
        showToast(`【${sk.name}】+${fmtNum(levels)} 級（Lv.${fmtNum(lv + levels)}）！`, 'success');
        return;
      }
      const cost = getSkillUpgradeCost(sk, lv);
      if (avail < cost) {
        showToast(`${unit}不足（升級需 ${cost} 點，目前剩餘 ${avail} 點）`, 'danger');
        return;
      }
      state.game.skillsTree[skId] = lv + 1;
      invalidatePerfCaches();
      playSfx('node_up');
      saveState();
      updateHUD();
      renderBattleDrawer();
      updateBattleHudLive(true);
      showToast(`【${sk.name}】升至 Lv.${lv + 1}！`, 'success');
    }

    function openSkillGlossaryModal() {
      const syn = getSkillSynergyStatus();
      openModal(`
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-extrabold text-white">天賦名詞與共鳴說明</h3>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white text-lg leading-none">×</button>
          </div>
          <div class="space-y-2 text-[11px] leading-relaxed max-h-[65vh] overflow-y-auto pr-1">
            <div class="text-[10px] font-bold text-cyan-300 uppercase tracking-wider">T4 終極核心（各流派底部）</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border border-cyan-500/30"><strong class="text-cyan-300">劍聖領域</strong>（武士 T4）：武士每次暴擊時，有機率額外劈出一道高倍率劍氣斬擊（離線同算）。</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border border-purple-500/30"><strong class="text-purple-300">星界齊射</strong>（軍團 T4）：英雄每次攻擊時，有機率額外射出一道協同光束造成倍率傷害（離線同算）。</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border border-amber-500/30"><strong class="text-amber-300">深淵收割者</strong>（掠奪 T4）：擊殺 Boss 時有機率直接跳關，並提高額外掉落寶箱機率。</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border border-emerald-500/30"><strong class="text-emerald-300">輪迴超覺</strong>（自律 T4）：獨立放大每次轉生獲得的天賦點 (SP) 與全隊終傷。</div>
            <div class="text-[10px] font-bold text-emerald-300 uppercase tracking-wider pt-1">∞ 無上限溢出核心（全數獨立乘區，支援 +1 / +10 / MAX）</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border border-slate-700">
              <div><strong class="text-cyan-300">∞ 超限核心</strong>（武士 SP）：每級固定 5 SP，以獨立乘區平滑複利放大全隊終傷。</div>
              <div class="mt-1"><strong class="text-purple-300">∞ 現實共鳴</strong>（軍團 SP）：每級固定 5 SP，在「生活超載 Buff」期間以獨立乘區平滑複利放大全隊終傷與轉生聖物點。</div>
              <div class="mt-1"><strong class="text-amber-300">∞ 深淵超限</strong>（掠奪 SP）：每級固定 5 SP，獨立乘區平滑複利放大金幣掉落與轉生聖物點（不再受聖物加法稀釋）。</div>
              <div class="mt-1"><strong class="text-emerald-300">∞ 自律超限</strong>（自律 AP）：每級固定 3 AP，以獨立乘區高階複利放大全隊終傷與轉生聖物點。</div>
            </div>
            <div class="text-[10px] font-bold text-fuchsia-300 uppercase tracking-wider pt-1">3 組雙流派共鳴（達門檻自動點亮）</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border ${syn.samLegion ? 'border-purple-400/60' : 'border-slate-700'}"><strong class="text-purple-300">${syn.samLegion ? '⚡' : '🔒'} 人機合一</strong>（武士 ≥35 SP × 軍團 ≥35 SP）：武士每次暴擊，會縮短所有英雄 <strong>Lv.1000 獨特技能</strong>（苦無風暴／電磁貫穿／軌道光束／因果崩解／終焉超新星）冷卻 <strong>0.35 秒</strong>；離線則折算為週期技能 <strong>1.25×</strong> 期望傷害。</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border ${syn.samLooter ? 'border-amber-400/60' : 'border-slate-700'}"><strong class="text-amber-300">${syn.samLooter ? '⚡' : '🔒'} 一閃收割</strong>（武士 ≥18 SP × 掠奪 ≥18 SP）：單擊大幅超殺小怪（溢傷超過怪物 25% HP）時，該隻小怪金幣掉落額外 <strong>+50%</strong>。</div>
            <div class="rounded-lg p-2 bg-obsidian-900 border ${syn.legionLife ? 'border-emerald-400/60' : 'border-slate-700'}"><strong class="text-emerald-300">${syn.legionLife ? '⚡' : '🔒'} 真實超載</strong>（軍團 ≥35 SP × 自律 ≥20 AP）：即使目前<strong>沒有</strong>開啟生活超載 Buff，也會常駐吃到 <strong>∞ 現實共鳴 35%</strong> 的終傷與聖物加成。</div>
          </div>
          <button onclick="closeModal()" class="w-full py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold">知道了</button>
        </div>
      `);
    }

    function resetSkillTree(currency = 'all') {
      if (currency === 'all') {
        state.game.skillsTree = {};
      } else {
        SKILL_TREE_CATALOG.filter(s => s.currency === currency).forEach(s => { delete state.game.skillsTree[s.id]; });
      }
      invalidatePerfCaches();
      saveState();
      updateHUD();
      renderBattleDrawer();
      updateBattleHudLive(true);
      const lbl = currency === 'ap' ? '自律覺醒流 (AP)' : currency === 'sp' ? '戰鬥三大流派 (SP)' : '全流派天賦';
      showToast(`已免費重置${lbl}！`, 'info');
    }

    function executePrestige() {
      invalidatePerfCaches();
      const gain = calcPrestigeRelics();
      if (gain <= 0) { showToast('需推進至第 100 關才能執行轉生！', 'danger'); return; }
      const isFirst = state.game.prestiges === 0;
      const prestigeFromStage = state.game.stage;
      const spGain = calcPrestigeSp(prestigeFromStage, state.game.prestiges);
      const startGold = calcPrestigeStartGold(prestigeFromStage);
      const dustGain = typeof calcPrestigeDust === 'function' ? calcPrestigeDust(prestigeFromStage) : 0;
      const autoSmeltRes = typeof autoSmeltLadderOnPrestige === 'function' ? autoSmeltLadderOnPrestige() : null;
      if (typeof ensureSingularityState === 'function') ensureSingularityState().prestigeSmeltCount = 0;
      state.game.relics = safeClampNum((state.game.relics || 0) + gain, 1e292);
      state.game.skillPointsEarned = (state.game.skillPointsEarned || 0) + spGain;
      if (dustGain > 0) state.game.abyssDust = (state.game.abyssDust || 0) + dustGain;
      state.game.prestiges += 1;
      state.game.stage = 1;
      state.game.wave = 1;
      state.game.bossFailed = false;
      state.game.gold = startGold;
      state.game.samuraiLv = 1;
      state.game.heroes = { h_01: 1 };
      state.game.heroAscension = {};
      spawnMonster();
      let autoNote = '';
      if (state.settings.autoMilestone) {
        const res = runMilestoneUpgradePass(true);
        if (res.totalSteps > 0) {
          const parts = [];
          if (res.samuraiTarget !== null) parts.push(`武士 Lv.${res.samuraiTarget}`);
          if (res.heroTargets.length > 0) parts.push(`${res.heroTargets.length} 位英雄`);
          autoNote = `；自動開階：${parts.join(' ＋ ')}（${res.totalSteps} 階）`;
        }
      }
      checkTitleUnlocks();
      playSfx('prestige');
      saveState();
      updateHUD();
      closeModal();
      if (state.settings.confettiEnabled && typeof confetti === 'function') {
        try { confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } }); } catch (_) {}
      }
      const dustNote = dustGain > 0 ? `、✦ +${fmtNum(dustGain)} 虛空星塵` : '';
      const autoSmeltNote = (autoSmeltRes && autoSmeltRes.cores > 0) ? `、🪙 自動鑄金 +${fmtNum(autoSmeltRes.cores)} 星金核` : '';
      showToast(isFirst ? `首次轉生成功！起始金幣 ${fmtNum(startGold)} G，獲得 +${fmtNum(gain)} 聖物點、+${fmtNum(spGain)} 天賦點 (SP)！已解鎖聖物與天賦樹${autoNote}` : `轉生成功！起始金幣 ${fmtNum(startGold)} G，獲得 +${fmtNum(gain)} 聖物點、+${fmtNum(spGain)} SP${dustNote}${autoSmeltNote}${autoNote}`, 'gold');
      battleDrawerTab = 'artifacts';
      renderCurrentView();
    }

    // =========================================================================
    // 7. AUTO-COMBAT ENGINE (NO MANUAL TAP — APS AUTO SLASH + AFTERIMAGES)
    // =========================================================================
    function performSamuraiSlash(isBonusSlash = false, speedScale = 1) {
      const sb = getSetBonusSummary();
      const ms = getMilestoneSummary();
      const ovfP = getCombatOverflowSummary();
      const afxS = getEquipAffixSummary();
      const awS = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { cloneMult: 1, bossMult: 1, bossRushMult: 1 };
      let dmg = getSamuraiSlashDamage() * (isBonusSlash ? (ovfP.dblToCloneDmgMult * (sb.cloneDmgIndepMult || 1) * (awS.cloneMult || 1)) : 1) * speedScale;
      let isCrit = Math.random() < getCritChance();
      if (isCrit) {
        dmg *= getCritMult();
        if (sb.critPctHp > 0 && monsterHp > 0) {
          dmg += monsterHp * (isBossWave() ? sb.critPctHp * 0.5 : sb.critPctHp);
        }
        if (ms.critArrowChase && Math.random() < 0.25) dmg *= 1.5;
        if (ms.critCdrSec > 0) {
          ['iaido', 'overclock', 'hacker'].forEach(k => {
            if (state.game.activeSkills[k].cdUntil > Date.now()) state.game.activeSkills[k].cdUntil -= ms.critCdrSec * 1000;
          });
        }
        if (isCrit && getSkillSynergyStatus().samLegion) {
          kunaiTimer += 0.35; railgunTimer += 0.35; titanBeamTimer += 0.35; causalityTimer += 0.35; supernovaTimer += 0.35;
        }
      }
      if (window._bossRushActive || window._abyssRiftActive || isBossWave()) {
        const tbMult = typeof getTrialBreakerBossMult === 'function' ? getTrialBreakerBossMult() : 1;
        const bossChain = safeMulCap(
          (1 + getArtSum('bossDmg') + getSkillTreeSum('bossDmg') + (getEquipStatSum('bossDmg') / 100) + sb.bossDmg + ms.bossDmg + getEquipCodexBonusSummary().bossDmg) * ovfP.mobHpToBossDmgMult,
          safeMulCap(safeMulCap(afxS.bossFinalMult, safeMulCap(awS.bossMult || 1, tbMult, 1e100), 1e100), afxS.executeBossBaseMult * getDisciplineBossMult(), 1e100),
          1e180
        );
        dmg = safeMulCap(dmg, bossChain, 1e294);
        if (!window._bossRushActive && !window._abyssRiftActive && ms.bossOpeningDouble && (Date.now() - bossSpawnTs) <= 5000) dmg *= 2.0;
        if (!window._bossRushActive && !window._abyssRiftActive && getSkillMilestoneFlags().l5_lv5 && (Date.now() - bossSpawnTs) <= 8000) dmg *= 1.4;
      }
      const hpRatio = monsterMaxHp > 0 ? (monsterHp / monsterMaxHp) : 1;
      if (sb.executeThreshold > 0 && hpRatio <= sb.executeThreshold) dmg *= sb.executeMult;
      if (ms.execute30 > 0 && hpRatio <= 0.30) dmg *= (1 + ms.execute30);
      if (ms.execute40 > 1.0 && hpRatio <= 0.40) dmg *= ms.execute40;
      if (!window._bossRushActive && !window._abyssRiftActive && isBossWave() && hpRatio <= 0.40 && afxS.executeLowHpBonusMult > 1) {
        dmg = safeMulCap(dmg, afxS.executeLowHpBonusMult, 1e294);
      }
      // Samurai Lv.1000: Every 10th slash triggers free mini-Iaido (8x)!
      if (!isBonusSlash && ms.autoMiniIaido) {
        samuraiSlashCounter++;
        if (samuraiSlashCounter >= 10) { samuraiSlashCounter = 0; dmg *= 8; }
      }

      dmg = safeClampNum(dmg, 1e294);
      if (window._bossRushActive) {
        window._bossRushDamage = safeClampNum((window._bossRushDamage || 0) + dmg, 1e296);
        if (typeof checkBossRushTierBreak === 'function') checkBossRushTierBreak();
      } else if (window._abyssRiftActive) {
        if (typeof recordAbyssRiftDamage === 'function') recordAbyssRiftDamage(dmg);
      } else {
        monsterHp -= dmg;
      }
      hitFlash = 1.0;
      if (!isBonusSlash) {
        swordSwing = 1.0;
        slashComboDir = -slashComboDir;
      }
      if (isCrit) {
        screenShake = Math.max(screenShake, 6.5);
        hitStopVisual = Math.max(hitStopVisual, 2);
      }
      playSfx(isCrit ? 'crit' : 'slash');

      const canvas = document.getElementById('battle-canvas');
      if (canvas && currentTab === 'battle') {
        const { w, h } = getBattleBox(canvas);
        const floorY = Math.round(h * 0.78);
        const wEq = getEquipItemObj('weapon');
        const tierIdx = wEq ? TIER_ORDER.indexOf(wEq.tier) : 0;
        const slashColor = wEq ? TIER_INFO[wEq.tier].color : '#38BDF8';
        const hitX = w * 0.67;
        const hitY = floorY - 48;
        monsterRecoil = isCrit ? 15 : 7;
        // Visual-only thunder FX when trait_thunder is equipped (damage already folded into samuraiFinalMult for online/offline parity)
        if (isCrit && afxS.hasThunderTrait && lightningBolts.length < 18) {
          lightningBolts.push({ x1: w * 0.34, y1: floorY - 56, x2: hitX, y2: hitY, color: '#38BDF8', life: 0.85 });
        }

        if (isBonusSlash) {
          // Katana ZERO Chromatic Split Clone Dash (Magenta + Cyan + Violet high-speed silhouettes)
          afterimages.push({
            x: Math.round(w * 0.44),
            y: Math.round(floorY - 74),
            vx: 3.1,
            vy: -0.22,
            color: '#E879F9',
            alpha: 0.95,
            decay: 0.032,
            swing: 0.92,
            dir: -slashComboDir
          });
          afterimages.push({
            x: Math.round(w * 0.35),
            y: Math.round(floorY - 72),
            vx: 2.2,
            vy: -0.1,
            color: '#22D3EE',
            alpha: 0.72,
            decay: 0.042,
            swing: 0.72,
            dir: slashComboDir
          });
          afterimages.push({
            x: Math.round(w * 0.27),
            y: Math.round(floorY - 70),
            vx: 1.2,
            vy: 0,
            color: '#A855F7',
            alpha: 0.48,
            decay: 0.052,
            swing: 0.52,
            dir: -slashComboDir
          });

          // Twin X-Cross Tapered Crescent Slashes + Lingering X Cut Scars
          const bRad = 48 + tierIdx * 8 + (isCrit ? 14 : 0);
          slashTrails.push({
            x: hitX, y: hitY,
            radius: bRad,
            color: '#E879F9',
            angleOffset: -0.72,
            life: 1.08,
            width: 7 + tierIdx * 1.4 + (isCrit ? 3 : 0),
            isCrit,
            dir: 1
          });
          slashTrails.push({
            x: hitX - 3, y: hitY + 2,
            radius: bRad - 4,
            color: '#22D3EE',
            angleOffset: 0.72,
            life: 1.04,
            width: 6 + tierIdx * 1.2 + (isCrit ? 2.5 : 0),
            isCrit,
            dir: -1
          });
          slashScars.push({
            x: hitX, y: hitY,
            len: 68 + tierIdx * 8 + (isCrit ? 18 : 0),
            angle: -0.58 + (Math.random() - 0.5) * 0.2,
            color: '#E879F9',
            life: 1.0,
            width: isCrit ? 4.2 : 3.0
          });
          slashScars.push({
            x: hitX, y: hitY,
            len: 62 + tierIdx * 7 + (isCrit ? 16 : 0),
            angle: 0.58 + (Math.random() - 0.5) * 0.2,
            color: '#22D3EE',
            life: 0.95,
            width: isCrit ? 3.8 : 2.6
          });

          impactFlares.push({
            x: hitX + (Math.random() * 14 - 7),
            y: hitY + (Math.random() * 14 - 7),
            size: isCrit ? 40 : 26,
            color: '#E879F9',
            life: 1.05
          });
          shockwaves.push({
            x: hitX, y: hitY,
            r: 8, maxR: isCrit ? (76 + tierIdx * 8) : (52 + tierIdx * 6),
            color: isCrit ? '#22D3EE' : '#E879F9',
            life: 1.0, lineWidth: isCrit ? 3.6 : 2.4
          });

          if (state.settings.showDamageNumbers !== false) {
            floatTexts.push({
              x: w * 0.56 + (Math.random() * 18 - 9),
              y: h * 0.28 + (Math.random() * 14 - 7),
              vx: 0.08,
              vy: 1.25,
              text: `殘影 ${fmtNum(dmg)}`,
              color: isCrit ? '#67E8F9' : '#F0ABFC',
              strokeColor: isCrit ? '#581C87' : '#3B0764',
              size: isCrit ? 21 : 15,
              life: isCrit ? 1.25 : 1.12,
              source: 'samurai'
            });
          }

          const pCount = isCrit ? 12 : 8;
          for (let i = 0; i < pCount; i++) {
            const ang = (Math.random() - 0.5) * 2.2 - 0.25;
            const spd = 4.2 + Math.random() * (isCrit ? 7.2 : 5.0);
            particles.push({
              type: 'spark',
              x: hitX, y: hitY,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 1.5,
              color: i % 3 === 0 ? '#FFFFFF' : (i % 2 === 0 ? '#E879F9' : '#22D3EE'),
              size: isCrit ? 3.2 : 2.4,
              life: 0.95
            });
          }
        } else {
          // Katana ZERO Chromatic Dash Afterimages behind samurai on every slash
          const ghostCount = Math.min(4, 2 + Math.floor(tierIdx / 2));
          for (let g = 0; g < ghostCount; g++) {
            const isChroma = g % 2 === 1;
            afterimages.push({
              x: Math.round(w * 0.22 + (ghostCount - g) * 16),
              y: Math.round(floorY - 70),
              vx: 0.35,
              color: isCrit ? (isChroma ? '#22D3EE' : '#FDE047') : (isChroma ? '#F43F5E' : slashColor),
              alpha: 0.62 - g * 0.12,
              decay: 0.055,
              swing: Math.max(0.2, 0.9 - g * 0.22),
              dir: slashComboDir
            });
          }

          // Tapered Razor Crescent Slash Wave
          const slashTilt = slashComboDir > 0 ? (-0.32 + (Math.random() - 0.5) * 0.35) : (0.36 + (Math.random() - 0.5) * 0.35);
          slashTrails.push({
            x: hitX - 4, y: hitY,
            radius: 44 + tierIdx * 8 + (isCrit ? 16 : 0),
            color: isCrit ? '#FDE047' : slashColor,
            angleOffset: slashTilt,
            life: 1.0,
            width: 6.5 + tierIdx * 1.5 + (isCrit ? 3.5 : 0),
            isCrit,
            dir: slashComboDir
          });

          // Razor Cut Scar across monster (always crisp on crit, sleek thin line on normal)
          slashScars.push({
            x: hitX + (Math.random() * 12 - 6),
            y: hitY + (Math.random() * 14 - 7),
            len: isCrit ? (84 + tierIdx * 10) : (48 + tierIdx * 5),
            angle: slashComboDir > 0 ? (-0.48 + (Math.random() - 0.5) * 0.26) : (0.48 + (Math.random() - 0.5) * 0.26),
            color: isCrit ? '#FDE047' : slashColor,
            life: isCrit ? 1.15 : 0.72,
            width: isCrit ? 4.5 : 2.2
          });

          // Cross-star impact glint & crit shockwave ring
          impactFlares.push({
            x: hitX + (Math.random() * 14 - 7),
            y: hitY + (Math.random() * 14 - 7),
            size: isCrit ? 38 : 18,
            color: isCrit ? '#FDE047' : slashColor,
            life: 1.0
          });
          if (isCrit) {
            shockwaves.push({
              x: hitX, y: hitY,
              r: 8, maxR: 72 + tierIdx * 9,
              color: '#FDE047', life: 1.0, lineWidth: 3.8
            });
          }

          if (state.settings.showDamageNumbers !== false) {
            floatTexts.push({
              x: w * 0.65 + (Math.random() * 34 - 17),
              y: h * 0.38 + (Math.random() * 20 - 10),
              text: `${fmtNum(dmg)}`,
              color: isCrit ? '#FDE047' : slashColor,
              size: isCrit ? 21 : 13,
              life: isCrit ? 1.15 : 1.0,
              source: 'samurai'
            });
          }

          // Directional metallic velocity sparks flying along slash angle
          const pCount = isCrit ? 12 : 5 + tierIdx;
          const baseAng = slashComboDir > 0 ? -0.35 : 0.25;
          for (let i = 0; i < pCount; i++) {
            const ang = baseAng + (Math.random() - 0.5) * 1.45;
            const spd = 3.5 + Math.random() * (isCrit ? 7.8 : 4.8);
            particles.push({
              type: 'spark',
              x: hitX, y: hitY,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 1.2,
              color: i % 3 === 0 ? '#FFFFFF' : (isCrit ? '#FDE047' : slashColor),
              size: isCrit ? 3.2 : 2.2,
              life: isCrit ? 1.0 : 0.8
            });
          }
        }

        // Keystone: 劍聖領域 (Samurai Crit Bonus Blade Wave!)
        const ssChance = getSkillTreeSum('swordSaintChance');
        if (isCrit && (!isBonusSlash || getSkillMilestoneFlags().s4_lv5) && ssChance > 0 && Math.random() < ssChance) {
          const ssMult = Math.max(1.5, getSkillTreeSum('swordSaintMult'));
          const ssDmg = dmg * ssMult;
          if (window._bossRushActive) {
            window._bossRushDamage = safeClampNum((window._bossRushDamage || 0) + ssDmg, 1e296);
            if (typeof checkBossRushTierBreak === 'function') checkBossRushTierBreak();
          } else if (window._abyssRiftActive) {
            if (typeof recordAbyssRiftDamage === 'function') recordAbyssRiftDamage(ssDmg);
          } else {
            monsterHp -= ssDmg;
          }
          slashTrails.push({ x: hitX, y: hitY, radius: 74, color: '#22D3EE', angleOffset: 0.4, life: 1.18, width: 9.5, isCrit: true, dir: -slashComboDir });
          slashScars.push({ x: hitX, y: hitY, len: 112, angle: -0.18, color: '#22D3EE', life: 1.2, width: 4.8 });
          if (state.settings.showDamageNumbers !== false) {
            floatTexts.push({ x: w * 0.62, y: h * 0.28, text: `劍聖 ${fmtNum(ssDmg)}`, color: '#22D3EE', size: 17, life: 1.15, source: 'samurai' });
          }
        }

        // Named Set 4pc Chain Lightning!
        if (sb.chainLightningChance > 0 && Math.random() < sb.chainLightningChance) {
          const boltDmg = dmg * 1.4;
          if (window._bossRushActive) {
            window._bossRushDamage = safeClampNum((window._bossRushDamage || 0) + boltDmg, 1e296);
            if (typeof checkBossRushTierBreak === 'function') checkBossRushTierBreak();
          } else if (window._abyssRiftActive) {
            if (typeof recordAbyssRiftDamage === 'function') recordAbyssRiftDamage(boltDmg);
          } else {
            monsterHp -= boltDmg;
          }
          lightningBolts.push({ x1: w * 0.35, y1: floorY - 45, x2: w * 0.68, y2: floorY - 48, color: sb.chainColor, life: 1.0 });
          floatTexts.push({ x: w * 0.68, y: h * 0.28, text: `⚡${fmtNum(boltDmg)}`, color: sb.chainColor, size: 14, life: 1.1 });
        }
      }

      if (!window._bossRushActive && !window._abyssRiftActive && monsterHp <= 0) {
        if (monsterKillLock <= 0) onMonsterKilled();
      } else if (!isBonusSlash) {
        // Double Slash Afterimage Chance (Artifact + Skill Tree)
        const dblChance = Math.min(0.90, getArtSum('doubleSlash') + getSkillTreeSum('doubleSlash') + (getEquipStatSum('doubleSlash') / 100) + sb.doubleSlash + ms.doubleSlash);
        if (dblChance > 0 && Math.random() < dblChance) {
          setTimeout(() => { if (monsterHp > 0 || window._bossRushActive || window._abyssRiftActive) performSamuraiSlash(true); }, 95);
          if (getSkillMilestoneFlags().s4_lv12 && Math.random() < 0.25) {
            setTimeout(() => { if (monsterHp > 0 || window._bossRushActive || window._abyssRiftActive) performSamuraiSlash(true); }, 185);
          }
        }
      }
    }

    function applyHeroDamage(dmg) {
      if (dmg <= 0) return;
      const sbH = getSetBonusSummary(); const msH = getMilestoneSummary();
      const afxH = getEquipAffixSummary();
      const awH = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { bossMult: 1, bossRushMult: 1 };
      if (window._bossRushActive || window._abyssRiftActive || isBossWave()) {
        const tbMultH = typeof getTrialBreakerBossMult === 'function' ? getTrialBreakerBossMult() : 1;
        const bossChainH = safeMulCap(
          (1 + getArtSum('bossDmg') + getSkillTreeSum('bossDmg') + (getEquipStatSum('bossDmg') / 100) + sbH.bossDmg + msH.bossDmg + getEquipCodexBonusSummary().bossDmg) * getCombatOverflowSummary().mobHpToBossDmgMult,
          safeMulCap(safeMulCap(afxH.bossFinalMult, safeMulCap(awH.bossMult || 1, tbMultH, 1e100), 1e100), afxH.executeBossBaseMult * getDisciplineBossMult(), 1e100),
          1e180
        );
        dmg = safeMulCap(dmg, bossChainH, 1e294);
        if (!window._bossRushActive && !window._abyssRiftActive && msH.bossOpeningDouble && (Date.now() - bossSpawnTs) <= 5000) dmg *= 2.0;
        if (!window._bossRushActive && !window._abyssRiftActive && getSkillMilestoneFlags().l5_lv5 && (Date.now() - bossSpawnTs) <= 8000) dmg *= 1.4;
        const hpRatioH = monsterMaxHp > 0 ? (monsterHp / monsterMaxHp) : 1;
        if (!window._bossRushActive && !window._abyssRiftActive && isBossWave() && hpRatioH <= 0.40 && afxH.executeLowHpBonusMult > 1) {
          dmg = safeMulCap(dmg, afxH.executeLowHpBonusMult, 1e294);
        }
      }
      dmg = safeClampNum(dmg, 1e294);
      if (window._bossRushActive) {
        window._bossRushDamage = safeClampNum((window._bossRushDamage || 0) + dmg, 1e296);
        if (typeof checkBossRushTierBreak === 'function') checkBossRushTierBreak();
        return;
      }
      if (window._abyssRiftActive) {
        if (typeof recordAbyssRiftDamage === 'function') recordAbyssRiftDamage(dmg);
        return;
      }
      monsterHp -= dmg;
      if (monsterHp <= 0 && monsterKillLock <= 0) onMonsterKilled();
    }

    function onMonsterKilled() {
      if (monsterKillLock > 0) return;
      const boss = isBossWave();
      const sb = getSetBonusSummary();
      let goldDrop = calcMonsterGold(state.game.stage, boss);
      const ms = getMilestoneSummary();
      const afxK = getEquipAffixSummary();
      const awK = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { jackpotMult: 1 };
      const agK = typeof getAstralGachaSummary === 'function' ? getAstralGachaSummary() : null;
      const jpChance = Math.min(1, getArtSum('jackpot') + getSkillTreeSum('jackpot') + (getEquipStatSum('jackpot') / 100) + sb.jackpotChance + ms.jackpotChance + (agK ? agK.jackpotChanceAdd : 0));
      const isJackpot = Math.random() < jpChance;
      const skMsK = getSkillMilestoneFlags();
      const jpMult = safeMulCap((sb.jackpotMult + ms.jackpotMultAdd) * (skMsK.l3_lv12 ? 1.5 : 1), safeMulCap(awK.jackpotMult || 1, safeMulCap(afxK.jackpotTraitMult || 1, agK ? agK.jackpotMult : 1, 1e20), 1e25), 1e30);
      if (isJackpot) {
        goldDrop = safeMulCap(goldDrop, jpMult, 1e292);
        if (skMsK.l3_lv5) {
          ['iaido', 'overclock', 'hacker'].forEach(k => {
            if (state.game.activeSkills[k].cdUntil > Date.now()) state.game.activeSkills[k].cdUntil -= 1500;
          });
        }
      }
      if (!boss && getSkillSynergyStatus().samLooter && monsterHp <= -calcMonsterMaxHp(state.game.stage, false) * 0.25) {
        goldDrop = safeMulCap(goldDrop, 1.5, 1e292);
      }
      if (boss && ms.bossExtraGold20) goldDrop = safeClampNum(goldDrop + safeMulCap(calcMonsterGold(state.game.stage, false), 20, 1e292), 1e292);

      // SR 深淵大亨 4pc: Boss kill drops extra 10x Boss gold (eligible for jackpot) + 30% mana
      if (boss && hasSetBonus('set_sr_tycoon', 4)) {
        const tycoonBase = safeMulCap(calcMonsterGold(state.game.stage, true), 10, 1e292);
        const tycoonDrop = isJackpot ? safeMulCap(tycoonBase, jpMult, 1e292) : tycoonBase;
        goldDrop = safeClampNum(goldDrop + tycoonDrop, 1e292);
        state.game.mana = Math.min(getMaxMana(), (state.game.mana || 0) + Math.round(getMaxMana() * 0.30));
      }

      state.game.gold = safeClampNum(state.game.gold + goldDrop, 1e292);
      sessionIdleGold = safeClampNum(sessionIdleGold + goldDrop, 1e292);
      state.game.totalKills = (state.game.totalKills || 0) + 1;
      playSfx(boss ? 'boss_kill' : 'kill');

      // Named Set 4pc CDR on kill
      const totalKillCdr = sb.killCdrSec + ms.killCdrSec;
      if (totalKillCdr > 0) {
        ['iaido', 'overclock', 'hacker'].forEach(k => {
          if (state.game.activeSkills[k].cdUntil > Date.now()) state.game.activeSkills[k].cdUntil -= totalKillCdr * 1000;
        });
      }
      if (ms.kill500Chest && state.game.totalKills % 500 === 0) {
        state.game.chests = (state.game.chests || 0) + 1;
        showToast('【星界龍騎】累計 500 擊殺觸發「獵龍寶藏」：+1 裝備寶箱！', 'gold');
      }

      const canvas = document.getElementById('battle-canvas');
      if (canvas && currentTab === 'battle') {
        const { w: kw, h: kh } = getBattleBox(canvas);
        const kFloor = Math.round(kh * 0.78);
        const kx = kw * 0.68, ky = kFloor - 48;
        if (shockwaves.length < 12) {
          shockwaves.push({
            x: kx, y: ky,
            r: 10, maxR: boss ? 128 : 80,
            color: boss ? '#F43F5E' : '#38BDF8',
            life: 1.0, lineWidth: boss ? 5.5 : 3.2
          });
        }
        // Final finishing slash cut across dying monster
        slashScars.push({
          x: kx, y: ky,
          len: boss ? 138 : 82,
          angle: (Math.random() - 0.5) * 0.9,
          color: boss ? '#F43F5E' : '#FFFFFF',
          life: boss ? 1.3 : 0.9,
          width: boss ? 5.2 : 3.2
        });
        if (boss) {
          screenFlashes.push({ life: 0.72, color: '#F43F5E', darkDim: 0.42, diagonal: true });
          hitStopVisual = Math.max(hitStopVisual, 3);
          screenShake = Math.max(screenShake, 9);
          cameraImpulse3D = Math.max(cameraImpulse3D, 0.75);
        }
        if (particles.length < 130) {
          // Sharp angular disintegration shards
          const sCnt = boss ? 18 : 10;
          for (let k = 0; k < sCnt; k++) {
            const ang = (Math.PI * 2 * k) / sCnt + (Math.random() - 0.5) * 0.35;
            const spd = 2.6 + Math.random() * (boss ? 6.8 : 4.6);
            particles.push({
              type: 'shard',
              x: kx + (Math.random() * 18 - 9), y: ky + (Math.random() * 18 - 9),
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.6,
              rot: Math.random() * Math.PI * 2,
              vrot: (Math.random() - 0.5) * 0.35,
              color: k % 3 === 0 ? '#FFFFFF' : (boss ? '#FB7185' : '#38BDF8'),
              size: boss ? (4.5 + Math.random() * 3.5) : (3 + Math.random() * 2.5),
              life: boss ? 1.25 : 1.0
            });
          }
          // Bouncing cyber gold coins bursting out on kill
          const coinCnt = boss ? 8 : (isJackpot ? 7 : 3);
          for (let c = 0; c < coinCnt; c++) {
            particles.push({
              type: 'coin',
              x: kx + (Math.random() * 16 - 8), y: ky - 4,
              vx: (Math.random() - 0.5) * 5.2,
              vy: -3.2 - Math.random() * 3.8,
              color: '#FBBF24',
              size: boss ? 4.2 : 3.4,
              life: 1.35 + Math.random() * 0.35,
              phase: Math.random() * Math.PI * 2
            });
          }
        }
        if (floatTexts.length < 24) {
          floatTexts.push({
            x: kw * 0.66, y: kh * 0.24,
            text: `${isJackpot ? `暴富x${jpMult}! ` : ''}+${fmtNum(goldDrop)} G`,
            color: '#FBBF24', size: isJackpot ? 16 : 14, life: 1.2
          });
        }
      }

      if (boss) {
        const clearedStage = state.game.stage;
        let bonusSkip = 0;
        const baseSkipChance = Math.max(0, getArtSum('stageSkip') + getSkillTreeSum('stageSkip') + (getEquipStatSum('stageSkip') / 100) + ms.stageSkip + (getSkillMilestoneFlags().l5_lv10 ? 0.15 : 0) + (afxK.stageSkipAdd || 0));
        if (sb.bossSkipChance > 0 && Math.random() < sb.bossSkipChance) {
          bonusSkip += sb.bossSkipAmt;
        }
        const guaranteedSkip = Math.floor(baseSkipChance);
        bonusSkip += guaranteedSkip + (Math.random() < (baseSkipChance - guaranteedSkip) ? 1 : 0);
        if (ms.voidExtraSkip && Math.random() < 0.30) bonusSkip += 1;

        const maxSkipCap = typeof getMaxStageSkipCap === 'function' ? getMaxStageSkipCap() : 15;
        let overkillSkip = 1;
        const effBossDps = safeMulCap(getTotalCombinedDps(), getDisciplineBossMult(), 1e294);
        if (effBossDps >= monsterMaxHp * 10) {
          let maxExtra = 0;
          const extraLimit = Math.max(0, maxSkipCap - 1);
          for (let extra = 1; extra <= extraLimit; extra++) {
            if (calcMonsterMaxHp(clearedStage + extra, true) <= effBossDps * 0.1) {
              maxExtra = extra;
            } else {
              break;
            }
          }
          overkillSkip = 1 + maxExtra;
        }
        const skip = Math.min(maxSkipCap, overkillSkip + bonusSkip);
        state.game.stage += skip;
        state.game.wave = 1;
        if (skip >= 3 && (overkillSkip > 1 || bonusSkip >= 2) && floatTexts.length < 24 && currentTab === 'battle') {
          const _skC = document.getElementById('battle-canvas');
          if (_skC) {
            const _w = _skC.clientWidth || 360;
            const _h = _skC.clientHeight || 220;
            floatTexts.push({
              x: _w * 0.54, y: _h * 0.16,
              text: bonusSkip > 0 ? `⚡ 極速跳關 +${skip}！` : `⚡ 碾壓跳關 +${skip}！`,
              color: '#F472B6', size: 17, life: 1.45
            });
          }
        }
        if (state.game.stage > state.game.maxStage) {
          const prevMax = state.game.maxStage;
          state.game.maxStage = state.game.stage;
          checkTitleUnlocks();
          if (prevMax < 20 && state.game.maxStage >= 20) showToast('解鎖主動技能：【超頻疾風】！', 'gold');
          if (prevMax < 50 && state.game.maxStage >= 50) showToast('解鎖主動技能：【黃金駭客】！', 'gold');
          if (prevMax < 100 && state.game.maxStage >= 100) showToast('突破第 100 關！已解鎖【輪迴轉生】與【S 級裝備】！', 'gold');
          if (prevMax < 500 && state.game.maxStage >= 500) showToast('突破第 500 關！卡池解鎖【SR 級修羅裝備】！', 'gold');
          if (prevMax < 800 && state.game.maxStage >= 800) showToast('突破第 800 關！卡池搶先解鎖【SSR 級星界裝備】（3%）！', 'gold');
          if (prevMax < 1000 && state.game.maxStage >= 1000) showToast('突破第 1,000 關！解鎖【深淵裂隙】、【裝備星界超限】與第二波聖物！', 'gold');
          if (prevMax < 2000 && state.game.maxStage >= 2000) showToast('突破第 2,000 關！【SSR 級星界裝備】機率提升至 8%！', 'gold');
          if (prevMax < 3000 && state.game.maxStage >= 3000) showToast('突破第 3,000 關！解鎖【星界詞條重鑄】與第三波聖物！', 'gold');
          if (prevMax < 5000 && state.game.maxStage >= 5000) showToast('突破第 5,000 關！解鎖【聖物星界超頻】新系統！', 'gold');
        }
        // Every 100th stage Boss crossed drops an Equipment Chest (+ extra chance capped at +100%)
        const crossed100 = Math.floor((state.game.stage - 1) / 100) - Math.floor((clearedStage - 1) / 100);
        if (crossed100 > 0) {
          const extraChance = Math.min(1.0, Math.max(0, getArtSum('bonusChest') + getSkillTreeSum('bonusChest') + (getEquipStatSum('bonusChest') / 100) + sb.bonusChest + ms.bonusChest));
          const guaranteedExtra = Math.floor(extraChance);
          const remChance = extraChance - guaranteedExtra;
          let totalChests = 0;
          for (let c = 0; c < crossed100; c++) {
            totalChests += 1 + guaranteedExtra + (Math.random() < remChance ? 1 : 0);
          }
          state.game.chests = (state.game.chests || 0) + totalChests;
          if (skip > 1) {
            showToast(`⚡ 碾壓跳關 +${skip} 關！沿途擊破 ${crossed100} 座百關 Boss，掉落 ${totalChests} 個裝備寶箱！`, 'gold');
          } else {
            showToast(`擊敗第 ${clearedStage} 關 Boss！掉落 ${totalChests} 個裝備寶箱！`, 'gold');
          }
        }
      } else if (!state.game.bossFailed) {
        state.game.wave += 1;
      }

      spawnMonster();
      monsterKillLock = MONSTER_MIN_KILL_SEC;
      saveStateThrottled();
      updateHUD();
    }

    function retryBoss() {
      state.game.bossFailed = false;
      state.game.wave = getWavesPerStage();
      spawnMonster();
      renderCurrentView();
    }

    function castActiveSkill(key) {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('castActiveSkill');
      const unlockMap = { iaido: 1, overclock: 20, hacker: 50 };
      if (state.game.maxStage < unlockMap[key]) {
        showToast(`推進至第 ${unlockMap[key]} 關即可解鎖此技能！`, 'info');
        return;
      }
      const now = Date.now();
      const sk = state.game.activeSkills[key];
      if (!sk || now < sk.cdUntil) return;

      const costs = { iaido: 18, overclock: 25, hacker: 22 };
      const baseCds = { iaido: 60000, overclock: 360000, hacker: 360000 }; // 1m / 6m / 6m (滿75% CDR → 15s / 90s / 90s)
      const sb = getSetBonusSummary();
      const ms = getMilestoneSummary();
      const riftModsCd = typeof getAbyssRiftCombatMods === 'function' ? getAbyssRiftCombatMods() : null;
      const cdrFloor = (riftModsCd && riftModsCd.extraCdr > 0) ? 0.18 : 0.25;
      const cdrMult = Math.max(cdrFloor, 1 - getArtSum('cdr') - getSkillTreeSum('cdr') - (getEquipStatSum('cdr') / 100) - sb.cdr - ms.cdr - (riftModsCd ? riftModsCd.extraCdr : 0));
      if ((state.game.mana || 0) < costs[key]) {
        showToast(`魔力不足（需要 ${costs[key]} MP，喝水與打卡可快速回魔）`, 'danger');
        return;
      }
      state.game.mana -= costs[key];
      invalidatePerfCaches();
      const coreLv = Math.round(getArtSum('overclockDur') / 3);
      const iaidoFlatCutMs = key === 'iaido' ? coreLv * 600 : 0; // 滿20級再減 12s → 15s - 12s = 3.0s!
      const finalCdMs = Math.max(key === 'iaido' ? 3000 : 1000, Math.round(baseCds[key] * cdrMult) - iaidoFlatCutMs);
      sk.cdUntil = now + finalCdMs;
      if (hasSetBonus('set_s_mage', 4)) mageSkillBuffUntil = now + 8000;
      if (ms.skillGoldBurst) { const bg = calcMonsterGold(state.game.stage, false) * 15; state.game.gold += bg; }

      const awAct = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { iaidoMult: 1, comboAwakeMult: 1, bossRushMult: 1, activeDurBonusSec: 0 };
      if (key === 'iaido') {
        const ocActive = now < (state.game.activeSkills.overclock.activeUntil || 0);
        const hkActive = now < (state.game.activeSkills.hacker.activeUntil || 0);
        const comboArt = (1 + getArtSum('comboMult')) * (awAct.comboAwakeMult || 1);
        const comboMult = ocActive ? (1 + 0.5 * comboArt) : 1.0;
        const ovfI = getCombatOverflowSummary();
        const mult = safeMulCap(60 * (1 + getArtSum('iaido') + getSkillTreeSum('iaido') + sb.iaidoMult + ms.iaidoMult) * ovfI.cdrToSkillDmgMult * comboMult, awAct.iaidoMult || 1, 1e60);
        const burst = safeMulCap(getSamuraiSlashDamage(), mult, 1e294);
        let bonusGold = 0;
        if (hkActive) {
          bonusGold = safeMulCap(calcMonsterGold(state.game.stage, false), Math.round(20 * comboArt), 1e292);
          state.game.gold = safeClampNum(state.game.gold + bonusGold, 1e292);
        }
        screenShake = ocActive ? 16 : 12;
        hitStopVisual = ocActive ? 4 : 3;
        if (window._bossRushActive || window._abyssRiftActive || isBossWave()) {
          const tbMultI = typeof getTrialBreakerBossMult === 'function' ? getTrialBreakerBossMult() : 1;
          const iaidoDmg = safeMulCap(burst, tbMultI, 1e294);
          if (window._bossRushActive) {
            window._bossRushDamage = safeClampNum((window._bossRushDamage || 0) + iaidoDmg, 1e296);
            if (typeof checkBossRushTierBreak === 'function') checkBossRushTierBreak();
          } else if (window._abyssRiftActive) {
            if (typeof recordAbyssRiftDamage === 'function') recordAbyssRiftDamage(iaidoDmg);
          } else {
            monsterHp -= iaidoDmg;
          }
        } else {
          monsterHp -= burst;
        }
        hitFlash = 1.0;
        swordSwing = 1.0;
        playSfx('iaido');
        const slashColor = ocActive && hkActive ? '#FBBF24' : (ocActive ? '#F43F5E' : (hkActive ? '#FBBF24' : '#22D3EE'));
        const comboTitle = ocActive && hkActive ? '雙重連攜・黃金極斬' : (ocActive ? '連攜【超載極斬】' : (hkActive ? '連攜【掠奪居合】' : '居合必殺'));
        const canvas = document.getElementById('battle-canvas');
        if (canvas && currentTab === 'battle') {
          const { w: iw, h: ih } = getBattleBox(canvas);
          const iFloor = Math.round(ih * 0.78);
          monsterRecoil = ocActive ? 26 : 20;
          // Katana ZERO Dark-Dim Screen Split Cut-in!
          screenFlashes.push({ life: 1.15, color: slashColor, diagonal: true, darkDim: 0.65, multiCut: ocActive });
          cameraImpulse3D = Math.max(cameraImpulse3D, ocActive ? 1.15 : 0.95);
          // Full-dash ghost line across battlefield
          for (let g = 0; g < 5; g++) {
            afterimages.push({
              x: Math.round(iw * (0.20 + g * 0.12)),
              y: Math.round(iFloor - 72),
              vx: 1.4,
              color: g % 2 === 0 ? slashColor : '#FFFFFF',
              alpha: 0.82 - g * 0.12,
              decay: 0.032,
              swing: 0.95 - g * 0.15,
              dir: 1
            });
          }
          shockwaves.push({ x: iw * 0.68, y: ih * 0.52, r: 12, maxR: ocActive ? 178 : 145, color: slashColor, life: 1.05, lineWidth: ocActive ? 6.5 : 5 });
          shockwaves.push({ x: iw * 0.68, y: ih * 0.52, r: 6, maxR: ocActive ? 115 : 92, color: '#FFFFFF', life: 0.9, lineWidth: 2.5 });
          slashTrails.push({ x: iw * 0.66, y: ih * 0.52, radius: ocActive ? 98 : 84, color: slashColor, angleOffset: -0.25, life: 1.38, width: ocActive ? 15 : 12, isCrit: true, dir: 1 });
          if (ocActive) {
            slashTrails.push({ x: iw * 0.66, y: ih * 0.52, radius: 90, color: '#22D3EE', angleOffset: 0.65, life: 1.28, width: 11, isCrit: true, dir: -1 });
          }
          // Massive spatial cut scars
          slashScars.push({ x: iw * 0.67, y: ih * 0.50, len: ocActive ? 180 : 150, angle: -0.42, color: slashColor, life: 1.35, width: 6.5 });
          slashScars.push({ x: iw * 0.67, y: ih * 0.52, len: ocActive ? 140 : 105, angle: 0.34, color: '#FFFFFF', life: 1.15, width: 4.0 });
          impactFlares.push({ x: iw * 0.68, y: ih * 0.50, size: ocActive ? 72 : 58, color: slashColor, life: 1.25 });
          for (let sp = 0; sp < 18; sp++) {
            const ang = -0.45 + (Math.random() - 0.5) * 1.8;
            const spd = 4.5 + Math.random() * 8.5;
            particles.push({
              type: 'spark',
              x: iw * 0.67, y: ih * 0.50,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.5,
              color: sp % 3 === 0 ? '#FFFFFF' : slashColor,
              size: 3.6, life: 1.2
            });
          }
          floatTexts.push({ x: iw * 0.50, y: ih * 0.30, text: `${comboTitle} ${fmtNum(burst)}!`, color: slashColor, size: ocActive ? 22 : 21, life: 1.4 });
          if (bonusGold > 0) {
            floatTexts.push({ x: iw * 0.62, y: ih * 0.22, text: `+${fmtNum(bonusGold)} G`, color: '#FBBF24', size: 16, life: 1.2, source: 'system' });
          }
        }
        if (!window._bossRushActive && !window._abyssRiftActive && monsterHp <= 0 && monsterKillLock <= 0) onMonsterKilled();
        const extraMsg = bonusGold > 0 ? `，並掠奪 +${fmtNum(bonusGold)} G！` : '！';
        showToast(`施放${comboTitle}造成 ${fmtNum(burst)} 爆發傷害${extraMsg}`, 'gold');
      } else if (key === 'overclock') {
        const discExtraSec = (getDisciplinePerks().lifeDomain && getLifeBuffSummary().anyBoostActive) ? 10 : 0;
        const agActDur = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().activeDurBonusSec : 0;
        const dur = (30 + getArtSum('overclockDur') + sb.activeSkillExtraSec + discExtraSec + (awAct.activeDurBonusSec || 0) + agActDur) * 1000;
        sk.activeUntil = now + dur;
        playSfx('buff');
        showToast(`施放【超頻疾風】英雄 ×3.5 ＆ 武士攻速 +35%（${Number((dur / 1000).toFixed(1))}秒）！`, 'reward');
      } else if (key === 'hacker') {
        const discExtraSecH = (getDisciplinePerks().lifeDomain && getLifeBuffSummary().anyBoostActive) ? 10 : 0;
        const agActDurH = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().activeDurBonusSec : 0;
        const hDur = (30 + getArtSum('overclockDur') + sb.hackerExtraSec + sb.activeSkillExtraSec + discExtraSecH + (awAct.activeDurBonusSec || 0) + agActDurH) * 1000;
        sk.activeUntil = now + hDur;
        playSfx('buff');
        showToast(`施放【黃金駭客】金幣掉落 500%（${Number((hDur / 1000).toFixed(1))}秒）！`, 'gold');
      }
      saveState();
      updateBattleHudLive(true);
    }

    let _autoMilestoneTickAcc = 0;
    function startIdleEngine() {
      if (tickIntervalId) clearInterval(tickIntervalId);
      tickIntervalId = setInterval(() => {
        const dt = 0.1; // 100ms tick for crisp high-APS auto-slashing!
        if (monsterKillLock > 0) {
          monsterKillLock = Math.max(0, +(monsterKillLock - dt).toFixed(4));
        }
        if (!window._bossRushActive && !window._abyssRiftActive && monsterHp <= 0 && monsterKillLock <= 0) {
          onMonsterKilled();
        }
        // 1. Samurai Auto-Attack by APS
        samuraiCooldown -= dt;
        if (samuraiCooldown <= 0) {
          const realAps = Math.max(0.2, getSamuraiAps());
          const visualAps = Math.min(8.0, realAps);
          performSamuraiSlash(false, realAps / visualAps);
          samuraiCooldown = 1 / visualAps;
        }

        // 2. Hero Companions Auto-DPS
        const hDps = getTotalHeroDps();
        if (hDps > 0) {
          const tickHeroDmg = hDps * dt;
          applyHeroDamage(tickHeroDmg);
          heroVisualTimer += dt;
          heroVisualDmgAcc += tickHeroDmg;
          const canvas = document.getElementById('battle-canvas');
          if (canvas && currentTab === 'battle') {
            const { w: bw, h: bh } = getBattleBox(canvas);
            if (Math.random() < 0.52) {
              const guards = getTopActiveHeroes(4);
              if (guards.length > 0 && projectiles.length < 20) {
                const gIdx = Math.floor(Math.random() * guards.length);
                const h = guards[gIdx];
                const gp = getGuardSlotPos(gIdx, bw, Math.round(bh * 0.78), Date.now() / 1000);
                const isBeam = (h.id === 'h_02' || h.id === 'h_05' || h.id === 'h_07');
                const hAsc = state.game.heroAscension[h.id] || 0;
                guardFireTimers[gIdx] = 1.0;
                projectiles.push({
                  x: gp.x + 15,
                  y: gp.y + 10,
                  tx: bw * 0.68 + (Math.random() * 22 - 11),
                  ty: bh * (0.44 + Math.random() * 0.20),
                  color: h.weapon || '#7DD3FC',
                  accent: h.color || '#38BDF8',
                  style: h.id,
                  awakened: hAsc >= 2,
                  arc: isBeam ? 0 : (Math.random() - 0.5) * 32,
                  t: 0
                });
              }
            }
            if (heroVisualTimer >= 0.45) {
              let displayDmg = heroVisualDmgAcc;
              heroVisualTimer = 0;
              heroVisualDmgAcc = 0;
              if (displayDmg > 0) {
                const skMsHC = getSkillMilestoneFlags();
                const heroCrit = Math.random() < Math.min(0.95, getCritChance() + (skMsHC.h4_lv5 ? 0.10 : 0));
                if (heroCrit) {
                  const cMult = getCritMult() * (1 + getSkillTreeSum('heroCritMult'));
                  const extraCritDmg = displayDmg * Math.max(0, cMult - 1);
                  if (extraCritDmg > 0) applyHeroDamage(extraCritDmg);
                  if (skMsHC.h4_lv12 && Math.random() < 0.20) {
                    applyHeroDamage(displayDmg * cMult);
                    floatTexts.push({ x: bw * 0.62, y: bh * 0.34, text: `雙倍紫雷!`, color: '#E879F9', size: 15, life: 1.0, source: 'hero' });
                  }
                  displayDmg *= cMult;
                  impactFlares.push({ x: bw * 0.70, y: bh * 0.50, size: 22, color: '#C084FC', life: 0.9 });
                  shockwaves.push({ x: bw * 0.70, y: bh * 0.50, r: 6, maxR: 46, color: '#C084FC', life: 0.9, lineWidth: 2.5 });
                }
                const avChance = getSkillTreeSum('astralVolleyChance');
                if (avChance > 0 && Math.random() < avChance) {
                  const avDmg = displayDmg * Math.max(2.0, getSkillTreeSum('astralVolleyMult'));
                  applyHeroDamage(avDmg);
                  lightningBolts.push({ x1: bw * 0.14, y1: bh * 0.42, x2: bw * 0.70, y2: bh * 0.50, color: '#C084FC', life: 1.0 });
                  if (state.settings.showHeroDamageNumbers !== false) {
                    floatTexts.push({ x: bw * 0.64, y: bh * 0.28, text: `齊射 ${fmtNum(avDmg)}`, color: '#C084FC', size: 16, life: 1.15, source: 'hero' });
                  }
                }
                if (state.settings.showHeroDamageNumbers !== false) {
                  floatTexts.push({
                    x: bw * 0.72 + (Math.random() * 26 - 13),
                    y: bh * 0.46 + (Math.random() * 22 - 11),
                    text: `${fmtNum(displayDmg)}`,
                    color: heroCrit ? '#C084FC' : '#7DD3FC',
                    size: heroCrit ? 19 : 13,
                    life: heroCrit ? 1.15 : 1.0,
                    source: 'hero'
                  });
                }
              }
            }
          }
        }

        // 2b. Set 4pc Orbital Salvo / Floating Cannon
        const sbTick = getSetBonusSummary();
        if ((sbTick.orbitalSalvo || sbTick.omegaCannon) && hDps > 0) {
          orbitalSalvoTimer += dt;
          const interval = sbTick.omegaCannon ? 3.5 : 5.0;
          if (orbitalSalvoTimer >= interval) {
            orbitalSalvoTimer = 0;
            const salvoDmg = hDps * (sbTick.omegaCannon ? 8 : 5);
            applyHeroDamage(salvoDmg);
            const canvas = document.getElementById('battle-canvas');
            if (canvas && currentTab === 'battle') {
              const { w: sw, h: sh } = getBattleBox(canvas);
              const bCol = sbTick.omegaCannon ? '#FBBF24' : '#38BDF8';
              beamEffects.push({ x1: sw * 0.68, y1: 0, x2: sw * 0.68, y2: sh * 0.74, width: sbTick.omegaCannon ? 24 : 16, color: bCol, life: 1.0 });
              lightningBolts.push({ x1: sw * 0.68, y1: 8, x2: sw * 0.68, y2: sh * 0.62, color: bCol, life: 1.2 });
              shockwaves.push({ x: sw * 0.68, y: sh * 0.58, r: 10, maxR: 88, color: bCol, life: 1.0, lineWidth: 3.5 });
              if (state.settings.showHeroDamageNumbers !== false) floatTexts.push({ x: sw * 0.62, y: sh * 0.24, text: `軌道齊射 ${fmtNum(salvoDmg)}!`, color: '#7DD3FC', size: 15, life: 1.2, source: 'hero' });
            }
          }
        }

        // 2c. Lv.1000 Hero Ultimate Periodic Triggers
        const msTick = getMilestoneSummary();
        const cvUlt = document.getElementById('battle-canvas');
        const ultBox = cvUlt ? getBattleBox(cvUlt) : { w: 440, h: 230 };
        if (msTick.kunaiStorm) {
          kunaiTimer += dt;
          if (kunaiTimer >= 8.0) {
            kunaiTimer = 0;
            const d = getSamuraiSlashDamage() * 10;
            applyHeroDamage(d);
            if (cvUlt && currentTab === 'battle') {
              for (let k = 0; k < 5; k++) {
                if (projectiles.length < 20) {
                  projectiles.push({
                    x: ultBox.w * 0.16, y: ultBox.h * (0.28 + k * 0.08),
                    tx: ultBox.w * 0.69, ty: ultBox.h * (0.45 + (k - 2) * 0.04),
                    color: '#22D3EE', accent: '#06B6D4', style: 'h_01', awakened: true, arc: (k - 2) * 10, t: 0
                  });
                }
              }
              slashScars.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.50, len: 74, angle: -0.3, color: '#22D3EE', life: 0.9, width: 3.0 });
              impactFlares.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.50, size: 30, color: '#38BDF8', life: 0.95 });
              if (state.settings.showHeroDamageNumbers !== false) floatTexts.push({ x: ultBox.w * 0.64, y: ultBox.h * 0.30, text: `苦無風暴 ${fmtNum(d)}`, color: '#7DD3FC', size: 14, life: 1.1, source: 'hero' });
            }
          }
        }
        if (msTick.railgunSalvo) {
          railgunTimer += dt;
          if (railgunTimer >= 12.0 && monsterHp > 0) {
            railgunTimer = 0;
            const d = monsterHp * (isBossWave() ? 0.05 : 0.15);
            applyHeroDamage(d);
            if (cvUlt && currentTab === 'battle') {
              beamEffects.push({ x1: ultBox.w * 0.08, y1: ultBox.h * 0.46, x2: ultBox.w * 0.98, y2: ultBox.h * 0.50, width: 18, color: '#FB7185', life: 1.05 });
              lightningBolts.push({ x1: ultBox.w * 0.10, y1: ultBox.h * 0.42, x2: ultBox.w * 0.72, y2: ultBox.h * 0.48, color: '#FB7185', life: 1.0 });
              lightningBolts.push({ x1: ultBox.w * 0.10, y1: ultBox.h * 0.49, x2: ultBox.w * 0.72, y2: ultBox.h * 0.52, color: '#38BDF8', life: 1.0 });
              shockwaves.push({ x: ultBox.w * 0.70, y: ultBox.h * 0.50, r: 8, maxR: 84, color: '#FB7185', life: 0.95, lineWidth: 3.5 });
              screenShake = Math.max(screenShake, 5);
              if (state.settings.showHeroDamageNumbers !== false) floatTexts.push({ x: ultBox.w * 0.65, y: ultBox.h * 0.26, text: `電磁貫穿 ${fmtNum(d)}`, color: '#7DD3FC', size: 14, life: 1.1, source: 'hero' });
            }
          }
        }
        if (msTick.titanBeam && hDps > 0) {
          titanBeamTimer += dt;
          if (titanBeamTimer >= 10.0) {
            titanBeamTimer = 0;
            const d = hDps * 6;
            applyHeroDamage(d);
            if (cvUlt && currentTab === 'battle') {
              beamEffects.push({ x1: ultBox.w * 0.69, y1: 0, x2: ultBox.w * 0.69, y2: ultBox.h * 0.76, width: 32, color: '#22D3EE', life: 1.15 });
              lightningBolts.push({ x1: ultBox.w * 0.66, y1: 0, x2: ultBox.w * 0.68, y2: ultBox.h * 0.68, color: '#22D3EE', life: 1.0 });
              lightningBolts.push({ x1: ultBox.w * 0.72, y1: 0, x2: ultBox.w * 0.70, y2: ultBox.h * 0.68, color: '#06B6D4', life: 1.0 });
              shockwaves.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.62, r: 8, maxR: 96, color: '#22D3EE', life: 1.0, lineWidth: 4 });
              impactFlares.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.54, size: 42, color: '#22D3EE', life: 1.0 });
              screenShake = Math.max(screenShake, 4.5);
              if (state.settings.showHeroDamageNumbers !== false) floatTexts.push({ x: ultBox.w * 0.63, y: ultBox.h * 0.22, text: `軌道光束 ${fmtNum(d)}`, color: '#7DD3FC', size: 14, life: 1.1, source: 'hero' });
            }
          }
        }
        if (msTick.causalityBurst && hDps > 0) {
          causalityTimer += dt;
          if (causalityTimer >= 6.0) {
            causalityTimer = 0;
            const d = hDps * 10;
            applyHeroDamage(d);
            if (cvUlt && currentTab === 'battle') {
              shockwaves.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.52, r: 8, maxR: 108, color: '#38BDF8', life: 1.0, lineWidth: 3.5 });
              shockwaves.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.52, r: 16, maxR: 68, color: '#C084FC', life: 0.9, lineWidth: 2.5 });
              slashScars.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.52, len: 118, angle: -0.62, color: '#38BDF8', life: 1.05, width: 3.8 });
              slashScars.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.52, len: 118, angle: 0.62, color: '#C084FC', life: 1.05, width: 3.8 });
              impactFlares.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.52, size: 36, color: '#E0F2FE', life: 1.0 });
              if (state.settings.showHeroDamageNumbers !== false) floatTexts.push({ x: ultBox.w * 0.62, y: ultBox.h * 0.20, text: `因果崩解 ${fmtNum(d)}!`, color: '#7DD3FC', size: 15, life: 1.2, source: 'hero' });
            }
          }
        }
        if (msTick.omegaSupernova) {
          supernovaTimer += dt;
          if (supernovaTimer >= 12.0) {
            supernovaTimer = 0;
            const d = getTotalCombinedDps() * 20;
            applyHeroDamage(d);
            if (cvUlt && currentTab === 'battle') {
              playSfx('supernova');
              screenFlashes.push({ life: 1.0, color: '#FBBF24', diagonal: true, darkDim: 0.52, multiCut: true });
              cameraImpulse3D = Math.max(cameraImpulse3D, 0.88);
              beamEffects.push({ x1: ultBox.w * 0.69, y1: 0, x2: ultBox.w * 0.69, y2: ultBox.h * 0.78, width: 38, color: '#FDE047', life: 1.1 });
              shockwaves.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.52, r: 12, maxR: 162, color: '#FDE047', life: 1.0, lineWidth: 5 });
              shockwaves.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.52, r: 6, maxR: 112, color: '#C084FC', life: 0.95, lineWidth: 3.5 });
              slashScars.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.50, len: 165, angle: -0.35, color: '#FDE047', life: 1.25, width: 5.5 });
              impactFlares.push({ x: ultBox.w * 0.69, y: ultBox.h * 0.50, size: 62, color: '#FEF08A', life: 1.05 });
              if (particles.length < 110) {
                for (let sp = 0; sp < 16; sp++) {
                  const ang = (Math.PI * 2 * sp) / 16;
                  const spd = 3.5 + Math.random() * 5.2;
                  particles.push({
                    type: 'spark',
                    x: ultBox.w * 0.69, y: ultBox.h * 0.50,
                    vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.8,
                    color: sp % 3 === 0 ? '#FFFFFF' : (sp % 2 === 0 ? '#FDE047' : '#C084FC'),
                    size: 3.6, life: 1.0
                  });
                }
              }
              screenShake = Math.max(screenShake, 7.5);
              hitStopVisual = Math.max(hitStopVisual, 2);
              if (state.settings.showHeroDamageNumbers !== false) floatTexts.push({ x: ultBox.w * 0.58, y: ultBox.h * 0.18, text: `終焉超新星 ${fmtNum(d)}!`, color: '#FDE047', size: 17, life: 1.4, source: 'hero' });
            }
          }
        }

        // 3. Mana Regen
        const maxMp = getMaxMana();
        if ((state.game.mana || 0) < maxMp) {
          const riftMpMult = (typeof getAbyssRiftCombatMods === 'function' && window._abyssRiftActive) ? getAbyssRiftCombatMods().mpRegenMult : 1;
          const agMpMult = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().manaMult : 1;
          state.game.mana = Math.min(maxMp, (state.game.mana || 0) + 0.55 * (1 + getArtSum('mana') + (getEquipStatSum('mana') / 100) + sbTick.mana) * agMpMult * riftMpMult * dt);
        }

        // 4. Boss Countdown
        if (isBossWave() && monsterHp > 0 && !window._bossRushActive && !window._abyssRiftActive) {
          bossTimer -= dt;
          if (bossTimer <= 0) {
            state.game.bossFailed = true;
            state.game.wave = Math.max(1, getWavesPerStage() - 1);
            spawnMonster();
            showToast('Boss 超時，自動切換為農怪累積金幣（隨時可點擊重戰 Boss）', 'info');
            if (currentTab === 'battle') renderCurrentView();
          }
        }
        _autoMilestoneTickAcc += dt;
        if (_autoMilestoneTickAcc >= 1.0) {
          _autoMilestoneTickAcc = 0;
          if (state.game.prestiges >= 1 && state.settings.autoMilestone && !window._bossRushActive && !window._abyssRiftActive) {
            runMilestoneUpgradePass(true);
          }
        }
        updateBattleHudLive();
        updateIdleTopBar();
      }, 100);
    }

    function checkOfflineEarnings() {
      const now = Date.now();
      const diffSec = Math.floor((now - (state.game.lastActiveTs || now)) / 1000);
      const sbOff = getSetBonusSummary();
      const msOff = getMilestoneSummary();
      const ovfOff = getCombatOverflowSummary();
      const cxOff = getEquipCodexBonusSummary();
      const samSlash = getSamuraiSlashDamage();
      const samAps = getSamuraiAps();
      const heroDps = getTotalHeroDps();
      const critChance = getCritChance();
      const critMult = getCritMult();
      const dblChance = Math.min(0.90, getArtSum('doubleSlash') + getSkillTreeSum('doubleSlash') + (getEquipStatSum('doubleSlash') / 100) + sbOff.doubleSlash + msOff.doubleSlash);
      const skMsOff = getSkillMilestoneFlags();
      const synOff = getSkillSynergyStatus();
      const awOff = typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary() : { cloneMult: 1, offlineMult: 1, bossMult: 1, jackpotMult: 1 };
      const samExpectedMult = 1 + dblChance * (1 + (skMsOff.s4_lv12 ? 0.25 : 0)) * ovfOff.dblToCloneDmgMult * (sbOff.cloneDmgIndepMult || 1) * (awOff.cloneMult || 1);
      // 劍聖領域 (T4): 暴擊追加劍氣期望倍率（s4_lv5 殘影亦觸發）
      const ssChance = getSkillTreeSum('swordSaintChance');
      const ssMult = ssChance > 0 ? Math.max(1.5, getSkillTreeSum('swordSaintMult')) : 0;
      const samCritExpected = 1 + critChance * (critMult * (1 + ssChance * ssMult) - 1);
      // 星界紫雷 (T2) + 星界齊射 (T4): 英雄暴率/暴傷/雙倍紫雷與協同光束期望倍率
      const heroCritChance = Math.min(0.95, critChance + (skMsOff.h4_lv5 ? 0.10 : 0));
      const heroCritMult = critMult * (1 + getSkillTreeSum('heroCritMult'));
      const heroCritExpected = 1 + heroCritChance * (heroCritMult * (skMsOff.h4_lv12 ? 1.20 : 1) - 1);
      const avChance = getSkillTreeSum('astralVolleyChance');
      const avMult = avChance > 0 ? Math.max(2.0, getSkillTreeSum('astralVolleyMult')) : 0;
      const heroVolleyExpected = 1 + avChance * avMult;
      // 英雄 Lv.1000 里程碑週期獨特技能折算每秒期望 DPS（samLegion 共鳴加速 1.25×）
      const ultDps = ((msOff.kunaiStorm ? (samSlash * 10) / 8.0 : 0)
        + (msOff.titanBeam && heroDps > 0 ? (heroDps * 6) / 10.0 : 0)
        + (msOff.causalityBurst && heroDps > 0 ? (heroDps * 10) / 6.0 : 0)
        + (msOff.omegaSupernova ? (getTotalCombinedDps() * 20) / 12.0 : 0)) * (synOff.samLegion ? 1.25 : 1);
      const dps = safeClampNum(
        safeMulCap(samSlash * samAps, samExpectedMult * samCritExpected, 1e292)
          + safeMulCap(heroDps, heroCritExpected * heroVolleyExpected, 1e292)
          + ultDps,
        1e292
      );
      if (diffSec >= 30 && dps > 0) {
        const capped = Math.min(diffSec, 86400);
        const afxOff = getEquipAffixSummary();
        const discOffMult = (getDisciplinePerks().offlineCheat && getTodayLifeActionCount() >= 3) ? 2.5 : 1.0;
        const agOff = typeof getAstralGachaSummary === 'function' ? getAstralGachaSummary() : null;
        const offMult = safeMulCap(
          (1 + getArtSum('offline') + getSkillTreeSum('offline') + (getEquipStatSum('offline') / 100) + sbOff.offline) * getApIndependentMults().offlineFinalMult * discOffMult,
          safeMulCap(afxOff.offlineFinalMultVal, safeMulCap(awOff.offlineMult || 1, agOff ? agOff.offlineMult : 1, 1e50), 1e60),
          1e120
        );
        const effDps = safeMulCap(dps, offMult, 1e292);
        const tbOff = typeof getTrialBreakerBossMult === 'function' ? getTrialBreakerBossMult() : 1;
        const bossDmgMult = safeMulCap(
          (1 + getArtSum('bossDmg') + getSkillTreeSum('bossDmg') + (getEquipStatSum('bossDmg') / 100) + sbOff.bossDmg + msOff.bossDmg + cxOff.bossDmg) * ovfOff.mobHpToBossDmgMult,
          safeMulCap(safeMulCap(afxOff.bossFinalMult, safeMulCap(awOff.bossMult || 1, tbOff, 1e100), 1e100), afxOff.executeOfflineBossMult * getDisciplineBossMult(), 1e100),
          1e180
        );
        const bossEffDps = safeMulCap(effDps, bossDmgMult, 1e294);
        const jpChance = Math.min(1, getArtSum('jackpot') + getSkillTreeSum('jackpot') + (getEquipStatSum('jackpot') / 100) + sbOff.jackpotChance + msOff.jackpotChance + (agOff ? agOff.jackpotChanceAdd : 0));
        const jpMult = safeMulCap((sbOff.jackpotMult + msOff.jackpotMultAdd) * (skMsOff.l3_lv12 ? 1.5 : 1), safeMulCap(awOff.jackpotMult || 1, safeMulCap(afxOff.jackpotTraitMult || 1, agOff ? agOff.jackpotMult : 1, 1e20), 1e25), 1e30);
        const jpExpected = 1 + jpChance * Math.max(0, jpMult - 1);
        const bossTimeCap = 30 + getArtSum('bossTime') + getSkillTreeSum('bossTime') + getEquipStatSum('bossTime') + sbOff.bossTime + msOff.bossTime + getDisciplineBossTimeBonus() + (afxOff.bossTimeAdd || 0);

        const startStage = state.game.stage;
        let remSec = capped;
        let totalGold = 0;
        let offlineChests = 0;
        let stagesCleared = 0;
        const maxOfflineAdvance = typeof getMaxOfflineAdvanceStages === 'function' ? getMaxOfflineAdvanceStages() : 2000;
        const offMaxSkipCap = typeof getMaxStageSkipCap === 'function' ? getMaxStageSkipCap() : 15;

        // Offline Auto-Stage Progression (matches online 0.20s kill floor + dynamic Boss overkill skip cap)
        const minKillSec = MONSTER_MIN_KILL_SEC;
        while (remSec > 0 && stagesCleared < maxOfflineAdvance) {
          const prevStage = state.game.stage;
          const mobHp = calcMonsterMaxHp(prevStage, false);
          const bossHp = calcMonsterMaxHp(prevStage, true);
          // 電磁貫穿 (Lv.1000 百分比扣血，保守以平均剩餘 50% HP 折算每秒期望 DPS)
          const mobRailgunDps = msOff.railgunSalvo ? (mobHp * 0.5 * 0.15) / 12.0 : 0;
          const bossRailgunDps = msOff.railgunSalvo ? (bossHp * 0.5 * 0.05) / 12.0 : 0;
          const timeToKillMob = Math.max(minKillSec, mobHp / Math.max(1, effDps + mobRailgunDps));
          const timeToKillBoss = Math.max(minKillSec, bossHp / Math.max(1, bossEffDps + bossRailgunDps));
          const offMobWaves = Math.max(1, getWavesPerStage() - 1);
          const timeToClearStage = timeToKillMob * offMobWaves + timeToKillBoss;

          if (timeToKillBoss <= bossTimeCap && remSec >= timeToClearStage) {
            remSec -= timeToClearStage;
            const stageGold = safeMulCap(calcMonsterGold(prevStage, false) * offMobWaves + calcMonsterGold(prevStage, true), jpExpected, 1e292);
            totalGold = safeClampNum(totalGold + stageGold, 1e292);
            let offBonusSkip = 0;
            const baseSkipChanceOff = Math.max(0, getArtSum('stageSkip') + getSkillTreeSum('stageSkip') + (getEquipStatSum('stageSkip') / 100) + msOff.stageSkip + (skMsOff.l5_lv10 ? 0.15 : 0) + (afxOff.stageSkipAdd || 0));
            if (sbOff.bossSkipChance > 0 && Math.random() < sbOff.bossSkipChance) {
              offBonusSkip += sbOff.bossSkipAmt;
            }
            const guaranteedSkipOff = Math.floor(baseSkipChanceOff);
            offBonusSkip += guaranteedSkipOff + (Math.random() < (baseSkipChanceOff - guaranteedSkipOff) ? 1 : 0);
            if (msOff.voidExtraSkip && Math.random() < 0.30) offBonusSkip += 1;

            let offOverkillSkip = 1;
            if (bossEffDps >= bossHp * 10) {
              let maxExtra = 0;
              const offExtraLimit = Math.max(0, offMaxSkipCap - 1);
              for (let extra = 1; extra <= offExtraLimit; extra++) {
                if (calcMonsterMaxHp(prevStage + extra, true) <= bossEffDps * 0.1) {
                  maxExtra = extra;
                } else {
                  break;
                }
              }
              offOverkillSkip = 1 + maxExtra;
            }
            const offSkip = Math.min(maxOfflineAdvance - stagesCleared, Math.min(offMaxSkipCap, offOverkillSkip + offBonusSkip));
            state.game.stage += offSkip;
            stagesCleared += offSkip;
            const crossed100 = Math.floor((state.game.stage - 1) / 100) - Math.floor((prevStage - 1) / 100);
            if (crossed100 > 0) {
              const offExtra = Math.min(1.0, Math.max(0, getArtSum('bonusChest') + getSkillTreeSum('bonusChest') + (getEquipStatSum('bonusChest') / 100) + sbOff.bonusChest + msOff.bonusChest));
              for (let c = 0; c < crossed100; c++) {
                offlineChests += 1 + Math.floor(offExtra) + (Math.random() < (offExtra % 1) ? 1 : 0);
              }
            }
            if (state.game.stage > state.game.maxStage) state.game.maxStage = state.game.stage;
          } else {
            // Spend remaining time farming gold at current stage (capped by online 0.1s kill floor)
            const kills = Math.max(1, Math.floor(remSec / timeToKillMob));
            const farmGold = safeMulCap(kills * calcMonsterGold(prevStage, false), jpExpected, 1e292);
            totalGold = safeClampNum(totalGold + farmGold, 1e292);
            remSec = 0;
            break;
          }
        }

        if (totalGold > 0 || stagesCleared > 0 || offlineChests > 0) {
          state.game.gold = safeClampNum((state.game.gold || 0) + totalGold, 1e292);
          if (offlineChests > 0) state.game.chests = (state.game.chests || 0) + offlineChests;
          if (stagesCleared > 0) {
            state.game.wave = 1;
            state.game.bossFailed = false;
            checkTitleUnlocks();
          }
          saveState();
          const mins = Math.max(1, Math.floor(capped / 60));
          setTimeout(() => {
            openModal(`
              <div class="text-center py-2 space-y-3">
                <p class="text-xs uppercase tracking-widest text-cyan-400 font-bold">離線自動巡航戰報</p>
                <h3 class="text-lg font-extrabold text-white">離線掛機 ${mins >= 60 ? `${Math.floor(mins/60)} 小時 ${mins%60} 分鐘` : `${mins} 分鐘`}</h3>
                <div class="grid grid-cols-2 gap-2 text-left">
                  <div class="p-3 rounded-xl bg-obsidian-950/90 border border-slate-800">
                    <div class="text-[10px] text-slate-400">自動推進關卡</div>
                    <div class="text-sm font-extrabold text-cyan-300 mt-0.5">${stagesCleared > 0 ? `第 ${startStage} → ${state.game.stage} 關 (+${stagesCleared})` : `第 ${state.game.stage} 關農怪`}</div>
                  </div>
                  <div class="p-3 rounded-xl bg-obsidian-950/90 border border-slate-800">
                    <div class="text-[10px] text-slate-400">收穫戰利金幣</div>
                    <div class="text-sm font-extrabold text-amber-300 mt-0.5">+${fmtNum(totalGold)} G</div>
                  </div>
                </div>
                ${offlineChests > 0 ? `<div class="p-2.5 rounded-xl bg-orange-500/20 border border-orange-500/55 text-xs font-bold text-orange-200">沿途擊敗里程碑魔王：額外掉落 +${offlineChests} 個裝備寶箱！</div>` : ''}
                <button onclick="closeModal(); updateHUD(); renderCurrentView()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold">領取離線收穫</button>
              </div>
            `);
          }, 450);
        }
      }
      state.game.lastActiveTs = now;
      if (getBestOwnedLifeEquipSummary().hasEternal4) {
        const today = getTodayStr();
        if (state.game.lastEternalChestDate !== today) {
          state.game.lastEternalChestDate = today;
          state.game.chests = (state.game.chests || 0) + 1;
          saveState();
          setTimeout(() => showToast('【永恆自律者】4 件套每日首登贈送 +1 裝備寶箱！（已持有自動生效）', 'gold'), 900);
        }
      }
    }

