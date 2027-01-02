    // =========================================================================
    // 10. VIEW: CYBERPUNK SAMURAI AUTO-BATTLE ARENA
    // =========================================================================
    function setBattleDrawer(sub) {
      battleDrawerTab = sub;
      renderBattleDrawer();
      document.querySelectorAll('.bd-tab').forEach(b => {
        const a = b.dataset.sub === sub;
        b.className = `bd-tab flex-1 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition ${a ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`;
      });
      refreshIcons(document.getElementById('battle-drawer-content'));
      if (sub === 'bounty' && typeof markOnboardingFlag === 'function') markOnboardingFlag('seenDisciplineEngine');
      if (typeof updateNavBadges === 'function') updateNavBadges();
    }
    function refreshIcons(scope) {
      if (!window.lucide) return;
      try {
        if (scope && typeof scope.querySelectorAll === 'function') {
          const nodes = scope.querySelectorAll('[data-lucide]');
          if (nodes.length > 0) lucide.createIcons({ nodes: Array.from(nodes) });
          return;
        }
        lucide.createIcons();
      } catch (_) {
        try { lucide.createIcons(); } catch (__) {}
      }
    }
    function setBuyMult(m) { buyMult = m; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function setArtBuyMult(m) { artBuyMult = m; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function toggleMilestonePanel(id) { expandedMilestoneIds[id] = !expandedMilestoneIds[id]; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function setEquipTierFilter(t) { equipTierFilter = t; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function toggleEquipSlotsPanel() { equipSlotsExpanded = !equipSlotsExpanded; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function toggleLifeAuraPanel() { lifeAuraExpanded = !lifeAuraExpanded; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function toggleMaxedArtifactsSection() { maxedArtifactsExpanded = !maxedArtifactsExpanded; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function setEquipCatFilter(c) { equipCatFilter = c; renderBattleDrawer(); refreshIcons(document.getElementById('battle-drawer-content')); }
    function scoreEquipItem(item, lv, mode = 'ALL') {
      const tierIdx = TIER_ORDER.indexOf(item.tier);
      const ovLv = typeof getEquipOverlimitLv === 'function' ? getEquipOverlimitLv(item.id) : 0;
      const ovBonus = typeof getEquipOverlimitPieceTeamBonus === 'function' ? getEquipOverlimitPieceTeamBonus(item) : 0;
      const baseRaw = (TIER_INFO[item.tier]?.mult || 1) * (1 + 0.12 * (lv - 1)) * (1 + tierIdx * 0.01) * (1 + ovLv * 0.20);
      const modeMult = mode === 'ALL' ? 1 : (getEquipSetCategory(item.setId) === mode ? 1 : 0.15);
      const ovWeight = (mode === 'ALL' || mode === 'dps') ? 1.4 : 0.25;
      let affixFactor = 1;
      if (typeof isCombatEquipItem === 'function' ? isCombatEquipItem(item) : (getEquipSetCategory(item.setId) !== 'life')) {
        const scale = typeof getEquipAffixScale === 'function' ? getEquipAffixScale(item) : 1;
        const af = typeof getEquipAffix === 'function' ? getEquipAffix(item.id) : null;
        if (af && af.key && af.val) {
          let w = 0.1;
          if (mode === 'ALL' || mode === 'dps') {
            if (af.key === 'allFinalDmg') w = 1.6;
            else if (af.key === 'samuraiFinalDmg' || af.key === 'heroFinalDmg' || af.key === 'bossFinalDmg' || af.key === 'critFinalDmg') w = 1.25;
            else w = mode === 'ALL' ? 0.6 : 0.15;
          } else if (mode === 'gold') {
            if (af.key === 'goldFinalMult' || af.key === 'relicFinalMult') w = 1.8;
            else if (af.key === 'allFinalDmg' || af.key === 'bossFinalDmg') w = 0.25;
          } else if (mode === 'utility') {
            if (af.key === 'offlineFinalMult' || af.key === 'allFinalDmg') w = 1.3;
            else if (af.key === 'bossFinalDmg') w = 0.8;
            else w = 0.25;
          }
          const tierBonus = af.tier === 'SSR' ? 0.35 : (af.tier === 'SR' ? 0.16 : 0);
          affixFactor *= 1 + (Math.max(0, Number(af.val) || 0) * scale / 100) * w + tierBonus;
        }
        const tr = typeof getEquipTrait === 'function' ? getEquipTrait(item.id) : null;
        if (tr && tr.key && tr.val) {
          let tw = 0.15;
          if (mode === 'ALL' || mode === 'dps') {
            if (tr.key === 'trait_astral_echo') tw = 3.0;
            else if (['trait_execute', 'trait_thunder', 'trait_boss_breaker', 'trait_legion_volley'].includes(tr.key)) tw = 1.35;
            else tw = mode === 'ALL' ? 0.6 : 0.2;
          } else if (mode === 'gold') {
            if (tr.key === 'trait_gold_singularity' || tr.key === 'trait_relic_core') tw = 1.85;
            else tw = 0.25;
          } else if (mode === 'utility') {
            if (tr.key === 'trait_warp_surge') tw = 2.2;
            else if (tr.key === 'trait_execute' || tr.key === 'trait_boss_breaker') tw = 0.7;
            else tw = 0.25;
          }
          const tierBonusT = tr.tier === 'SSR' ? 0.35 : (tr.tier === 'SR' ? 0.16 : 0);
          affixFactor *= 1 + (Math.max(0, Number(tr.val) || 0) * scale / 100) * tw + tierBonusT;
        }
      }
      return baseRaw * modeMult * (1 + ovBonus * ovWeight) * affixFactor;
    }

    function computeBestEquipLoadout(mode = 'ALL', preferSet = true) {
      if (mode === 'life') mode = 'ALL';
      const g = state.game;
      const slots = Object.keys(EQUIP_SLOTS);
      const indBest = {};
      slots.forEach(slot => {
        const cands = EQUIPMENT_CATALOG.filter(e => e.slot === slot && getEquipSetCategory(e.setId) !== 'life' && (g.ownedEquip[e.id] || 0) > 0);
        if (cands.length === 0) return;
        let best = cands[0], bestS = -1;
        cands.forEach(item => {
          const s = scoreEquipItem(item, g.ownedEquip[item.id] || 1, mode);
          if (s > bestS) { bestS = s; best = item; }
        });
        indBest[slot] = best;
      });

      const evalLoadout = (loadout) => {
        let sum = 0;
        const setCounts = {};
        const setMaxScore = {};
        slots.forEach(slot => {
          const item = loadout[slot];
          if (!item) return;
          const s = scoreEquipItem(item, g.ownedEquip[item.id] || 1, mode);
          sum += s;
          setCounts[item.setId] = (setCounts[item.setId] || 0) + 1;
          setMaxScore[item.setId] = Math.max(setMaxScore[item.setId] || 0, s);
        });
        if (preferSet) {
          Object.entries(setCounts).forEach(([sid, cnt]) => {
            const matchMode = mode === 'ALL' || getEquipSetCategory(sid) === mode;
            const bonusMult = cnt >= 4 ? 0.80 : (cnt >= 2 ? 0.30 : 0);
            if (bonusMult > 0 && matchMode) {
              sum += (setMaxScore[sid] || 0) * bonusMult;
            }
          });
        }
        return sum;
      };

      let bestLoadout = { ...indBest };
      let bestTotal = evalLoadout(bestLoadout);

      if (preferSet) {
        const ownedSetsWith2 = [];
        EQUIPMENT_SETS.forEach(set => {
          if (getEquipSetCategory(set.id) === 'life') return;
          const pieces = EQUIPMENT_CATALOG.filter(e => e.setId === set.id && (g.ownedEquip[e.id] || 0) > 0);
          if (pieces.length < 2) return;
          const cand = { ...indBest };
          pieces.forEach(p => { cand[p.slot] = p; });
          const t = evalLoadout(cand);
          if (t > bestTotal) { bestTotal = t; bestLoadout = cand; }
          const bySlot = {};
          let setScore = 0;
          pieces.forEach(p => {
            bySlot[p.slot] = p;
            setScore += scoreEquipItem(p, g.ownedEquip[p.id] || 1, mode);
          });
          ownedSetsWith2.push({ set, pieces, bySlot, score: setScore });
        });

        // Evaluate 2+2 hybrid set pairs among matching-category sets (or top 8 by score for ALL)
        const pool = mode === 'ALL'
          ? [...ownedSetsWith2].sort((a, b) => b.score - a.score).slice(0, 8)
          : ownedSetsWith2.filter(x => getEquipSetCategory(x.set.id) === mode).sort((a, b) => b.score - a.score).slice(0, 8);
        for (let i = 0; i < pool.length; i++) {
          const a = pool[i];
          for (let j = i + 1; j < pool.length; j++) {
            const b = pool[j];
            for (let p1 = 0; p1 < a.pieces.length; p1++) {
              for (let p2 = p1 + 1; p2 < a.pieces.length; p2++) {
                const it1 = a.pieces[p1];
                const it2 = a.pieces[p2];
                const remSlots = slots.filter(sl => sl !== it1.slot && sl !== it2.slot);
                const b1 = b.bySlot[remSlots[0]];
                const b2 = b.bySlot[remSlots[1]];
                if (!b1 || !b2) continue;
                const cand = { [it1.slot]: it1, [it2.slot]: it2, [remSlots[0]]: b1, [remSlots[1]]: b2 };
                const t = evalLoadout(cand);
                if (t > bestTotal) { bestTotal = t; bestLoadout = cand; }
              }
            }
          }
        }
      }
      return bestLoadout;
    }

    const EQUIP_PRESET_DEFS = [
      { id: 'dps',     emoji: '⚔️', short: '輸出', activeBtn: 'bg-rose-600 text-white border-rose-400/80 shadow-[0_0_8px_rgba(244,63,94,0.35)]', activeBorder: 'border-rose-400/65' },
      { id: 'gold',    emoji: '💰', short: '金錢', activeBtn: 'bg-amber-500 text-obsidian-950 border-amber-300/90 shadow-[0_0_8px_rgba(245,158,11,0.35)]', activeBorder: 'border-amber-400/65' },
      { id: 'utility', emoji: '⚡', short: '速刷', activeBtn: 'bg-cyan-600 text-white border-cyan-400/80 shadow-[0_0_8px_rgba(34,211,238,0.35)]', activeBorder: 'border-cyan-400/65' }
    ];

    function ensureEquipPresets() {
      if (!state.game.equipPresets || typeof state.game.equipPresets !== 'object') {
        state.game.equipPresets = { dps: null, gold: null, utility: null };
      } else {
        ['dps', 'gold', 'utility'].forEach(k => {
          if (state.game.equipPresets[k] === undefined) state.game.equipPresets[k] = null;
        });
        delete state.game.equipPresets.life;
      }
      if (!['dps', 'gold', 'utility'].includes(state.game.lastEquipPreset)) state.game.lastEquipPreset = 'dps';
      return state.game.equipPresets;
    }

    function getEquipPresetResolved(roleId) {
      const g = state.game;
      const presets = ensureEquipPresets();
      const saved = presets[roleId];
      if (saved && typeof saved === 'object') {
        const loadout = {};
        let validCount = 0;
        Object.keys(EQUIP_SLOTS).forEach(slot => {
          const eid = saved[slot];
          if (eid && (g.ownedEquip[eid] || 0) > 0) {
            const cat = EQUIPMENT_CATALOG.find(e => e.id === eid);
            if (cat && cat.slot === slot && getEquipSetCategory(cat.setId) !== 'life') {
              loadout[slot] = cat;
              validCount++;
            }
          }
        });
        if (validCount > 0) return { mode: 'custom', loadout };
      }
      return { mode: 'auto', loadout: computeBestEquipLoadout(roleId, true) };
    }

    function isEquipPresetMatched(roleId) {
      const g = state.game;
      const resolved = getEquipPresetResolved(roleId);
      const slots = Object.keys(EQUIP_SLOTS);
      let anyTarget = false;
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        const target = resolved.loadout[slot];
        if (!target) continue;
        anyTarget = true;
        if (g.equipped[slot] !== target.id) return false;
      }
      return anyTarget;
    }

    function getActiveEquipPresetId() {
      const pref = state.game.lastEquipPreset;
      const order = ['dps', 'gold', 'utility'];
      if (pref && order.includes(pref) && isEquipPresetMatched(pref)) return pref;
      for (let i = 0; i < order.length; i++) {
        if (isEquipPresetMatched(order[i])) return order[i];
      }
      return null;
    }

    function formatLoadoutSetBrief(loadout) {
      if (!loadout) return '無可用裝備';
      const counts = {};
      let pieceCnt = 0;
      Object.values(loadout).forEach(it => {
        if (!it) return;
        pieceCnt++;
        counts[it.setId] = (counts[it.setId] || 0) + 1;
      });
      if (pieceCnt === 0) return '無可用裝備';
      const sets = Object.entries(counts)
        .filter(([, cnt]) => cnt >= 2)
        .sort((a, b) => b[1] - a[1])
        .map(([sid, cnt]) => {
          const s = EQUIPMENT_SET_MAP[sid];
          return s ? `${s.name} ${cnt}` : '';
        }).filter(Boolean);
      if (sets.length > 0) return sets.join('＋') + '件';
      return `散裝 ${pieceCnt}件`;
    }

    function calcPrestigeRelicsWithLoadout(loadout) {
      const g = state.game;
      if (!loadout) return calcPrestigeRelics();
      const backup = { ...g.equipped };
      try {
        Object.keys(EQUIP_SLOTS).forEach(slot => {
          if (loadout[slot]) g.equipped[slot] = loadout[slot].id;
        });
        return calcPrestigeRelics();
      } finally {
        g.equipped = backup;
      }
    }

    function renderBattlePresetBarHtml() {
      const activeId = typeof getActiveEquipPresetId === 'function' ? getActiveEquipPresetId() : null;
      const presets = (state && state.game && state.game.equipPresets) || {};
      return EQUIP_PRESET_DEFS.map(def => {
        const isActive = activeId === def.id;
        const isCustom = !!(presets[def.id] && typeof presets[def.id] === 'object');
        return `<button type="button" onclick="applyEquipPreset('${def.id}')" title="${isCustom ? `自訂【${def.short}】配裝` : `自動最強【${def.short}】配裝`}" class="py-1.5 px-1 rounded-lg border text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-0.5 truncate transition active:scale-[0.97] ${isActive ? def.activeBtn : 'bg-obsidian-950/90 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'}"><span>${def.emoji}</span><span class="truncate">${def.short}</span>${isCustom ? `<span class="w-1 h-1 rounded-full ${isActive ? 'bg-white' : 'bg-amber-400'} shrink-0"></span>` : ''}</button>`;
      }).join('');
    }

    function renderBattleStuckBarHtml() {
      const lb = typeof getLifeBuffSummary === 'function' ? getLifeBuffSummary() : null;
      const boostOn = !!(lb && lb.anyBoostActive);
      const pending = typeof getUnclaimedDailyRewards === 'function' ? getUnclaimedDailyRewards().slice(0, 3) : [];
      const shortLabels = { habits: '習慣', water: '飲水', diet: '飲食', weight: '體重', workout: '運動', short_goals: '目標', finance: '記帳', journal: '日記' };
      const topMsg = boostOn
        ? `<div class="text-amber-200 font-extrabold">🔥 自律爆發啟動中（全隊傷害 ${fmtMultCompact(lb.dmgMult)}）— 趁現在切輸出重戰 Boss！</div>`
        : `<div>暫時卡關了，不妨先去完成今天的日常記錄，拿完外掛加成再回來挑戰！</div>`;
      const pendingHtml = pending.length > 0
        ? `<div class="flex items-center justify-center gap-1 flex-wrap pt-0.5">${pending.map(it => `<button type="button" onclick="goToRewardTarget('${it.tab}', ${it.subtab ? `'${it.subtab}'` : 'null'})" class="px-2 py-0.5 rounded-full bg-obsidian-950/90 hover:bg-slate-800 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold transition">${it.icon} ${shortLabels[it.id] || it.badge} →</button>`).join('')}</div>`
        : `<div class="text-[10px] text-emerald-300/80">今日日常任務已全清 ✓</div>`;
      return `
        ${topMsg}
        <div class="flex items-center justify-center gap-1.5 flex-wrap">
          <button type="button" onclick="applyEquipPreset('gold')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-[10px] font-bold transition">${isEquipPresetMatched('gold') ? '✓ 金錢農怪中' : '💰 切金錢農怪'}</button>
          <button type="button" onclick="applyEquipPreset('dps', { silent: true }); retryBoss();" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-extrabold transition">⚔️ 切輸出重戰 Boss</button>
        </div>
        ${pendingHtml}
      `;
    }

    function updateBattlePresetBarLive() {
      const bar = document.getElementById('battle-preset-bar');
      if (bar) bar.innerHTML = renderBattlePresetBarHtml();
      const badgeWrap = document.getElementById('battle-active-set-badges');
      if (badgeWrap) {
        badgeWrap.innerHTML = getActiveNamedSets().map(a => `<span class="px-2 py-0.5 rounded bg-black/65 border border-slate-700/70 text-[10px] font-bold" style="color:${TIER_INFO[a.set.tier].color}">【${esc(a.set.name)}】${a.count}件</span>`).join('');
      }
      const stuck = document.getElementById('battle-stuck-bar');
      if (stuck && state.game.bossFailed) {
        stuck.innerHTML = renderBattleStuckBarHtml();
      }
    }

    function applyEquipPreset(roleId, opts = {}) {
      const def = EQUIP_PRESET_DEFS.find(d => d.id === roleId);
      if (!def) return;
      const g = state.game;
      const resolved = getEquipPresetResolved(roleId);
      let changed = 0;
      Object.keys(EQUIP_SLOTS).forEach(slot => {
        const item = resolved.loadout[slot];
        if (!item) return;
        if (g.equipped[slot] !== item.id) {
          g.equipped[slot] = item.id;
          changed++;
        }
      });
      g.lastEquipPreset = roleId;
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('equippedOnce');
      if (typeof playSfx === 'function') playSfx('equip');
      saveState();
      updateHUD();
      updateBattleHudLive(true);
      updateBattlePresetBarLive();
      if (currentTab === 'battle') {
        if (battleDrawerTab === 'equip' || battleDrawerTab === 'bounty') {
          renderBattleDrawer();
          refreshIcons(document.getElementById('battle-drawer-content'));
        } else if (battleDrawerTab === 'heroes' && typeof renderHeroThumbnails === 'function') {
          renderHeroThumbnails();
        }
      }
      if (!opts.silent) {
        const brief = formatLoadoutSetBrief(resolved.loadout);
        const modeTxt = resolved.mode === 'custom' ? '自訂' : '自動';
        showToast(changed > 0 ? `已切換至【${def.emoji} ${def.short}（${modeTxt}）】${brief}` : `目前已穿戴【${def.emoji} ${def.short}】配裝`, changed > 0 ? 'gold' : 'info');
      }
    }

    function saveCurrentToEquipPreset(roleId) {
      const def = EQUIP_PRESET_DEFS.find(d => d.id === roleId);
      if (!def) return;
      const g = state.game;
      const presets = ensureEquipPresets();
      const snapshot = {};
      let cnt = 0;
      Object.keys(EQUIP_SLOTS).forEach(slot => {
        const eid = g.equipped[slot];
        if (eid && (g.ownedEquip[eid] || 0) > 0) {
          snapshot[slot] = eid;
          cnt++;
        } else {
          snapshot[slot] = null;
        }
      });
      if (cnt === 0) { showToast('目前尚未穿戴任何裝備', 'info'); return; }
      presets[roleId] = snapshot;
      g.lastEquipPreset = roleId;
      if (typeof playSfx === 'function') playSfx('equip');
      saveState();
      updateBattlePresetBarLive();
      if (currentTab === 'battle' && battleDrawerTab === 'equip') {
        renderBattleDrawer();
        refreshIcons(document.getElementById('battle-drawer-content'));
      }
      showToast(`已將現穿 4 件鎖定為【${def.emoji} ${def.short}】自訂預設組！`, 'gold');
    }

    function resetEquipPresetToAuto(roleId) {
      const def = EQUIP_PRESET_DEFS.find(d => d.id === roleId);
      if (!def) return;
      const presets = ensureEquipPresets();
      presets[roleId] = null;
      saveState();
      updateBattlePresetBarLive();
      if (currentTab === 'battle' && battleDrawerTab === 'equip') {
        renderBattleDrawer();
        refreshIcons(document.getElementById('battle-drawer-content'));
      }
      showToast(`已將【${def.emoji} ${def.short}】重置為自動最強配裝`, 'info');
    }

    let bestEquipMode = 'ALL';
    let bestEquipPreferSet = true;

    function openBestEquipModal(modeOverride = null, preferSetOverride = null) {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedBestEquip');
      if (modeOverride !== null) bestEquipMode = modeOverride;
      else if (equipCatFilter) bestEquipMode = equipCatFilter;
      if (bestEquipMode === 'life') bestEquipMode = 'ALL';
      if (preferSetOverride !== null) bestEquipPreferSet = preferSetOverride;

      const g = state.game;
      const preview = computeBestEquipLoadout(bestEquipMode, bestEquipPreferSet);
      const setCounts = {};
      Object.values(preview).forEach(item => {
        if (!item) return;
        setCounts[item.setId] = (setCounts[item.setId] || 0) + 1;
      });
      const activePreviewSets = Object.entries(setCounts)
        .filter(([, cnt]) => cnt >= 2)
        .map(([sid, cnt]) => {
          const s = EQUIPMENT_SET_MAP[sid];
          return s ? `${s.name}（${cnt}/4 件）` : '';
        }).filter(Boolean);

      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-base sm:text-lg font-bold text-white flex items-center gap-2">⚡ 一鍵最強配裝設定</h3>
          </div>
          <div class="space-y-1.5">
            <div class="text-[11px] text-slate-400 font-semibold">目標戰鬥流派（生活裝已獨立自動生效）</div>
            <div class="flex gap-1.5 flex-wrap">
              ${EQUIP_CATEGORIES.filter(c => c.id !== 'life').map(c => {
                const label = c.id === 'ALL' ? '綜合最強' : c.label;
                return `<button type="button" onclick="openBestEquipModal('${c.id}', ${bestEquipPreferSet})" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${bestEquipMode === c.id ? c.cls : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'}">${label}</button>`;
              }).join('')}
            </div>
          </div>
          <label class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-obsidian-950/80 border border-slate-800 cursor-pointer">
            <div>
              <div class="text-xs font-bold text-white">優先湊滿 2 / 4 件套裝</div>
              <div class="text-[10px] text-slate-400 mt-0.5">計算時給予 2 件 +30%、4 件 +80% 套裝加權，避免拆成散裝</div>
            </div>
            <input type="checkbox" ${bestEquipPreferSet ? 'checked' : ''} onchange="openBestEquipModal('${bestEquipMode}', this.checked)" class="w-4 h-4 accent-amber-400 shrink-0" />
          </label>
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-slate-400 font-semibold">配裝預覽</span>
              <span class="text-cyan-300 font-semibold">${activePreviewSets.length > 0 ? activePreviewSets.join(' · ') : '散裝搭配'}</span>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              ${Object.entries(EQUIP_SLOTS).map(([slot, sInfo]) => {
                const item = preview[slot];
                if (!item) return `<div class="p-2 rounded-lg bg-obsidian-950/70 border border-slate-800 text-[10px] text-slate-500">${sInfo.label}：無</div>`;
                const lv = g.ownedEquip[item.id] || 1;
                const tInfo = TIER_INFO[item.tier];
                const catObj = EQUIP_CATEGORY_MAP[getEquipSetCategory(item.setId)] || EQUIP_CATEGORIES[1];
                const isDiff = g.equipped[slot] !== item.id;
                return `
                  <div class="p-2 rounded-lg bg-obsidian-950/90 border ${isDiff ? 'border-amber-400/60' : 'border-slate-800'}">
                    <div class="flex items-center justify-between text-[9px] text-slate-400">
                      <span>${sInfo.label}</span>
                      <span class="px-1 rounded ${tInfo.badge} font-bold">${item.tier} Lv.${lv}</span>
                    </div>
                    <div class="text-[11px] font-bold text-white truncate mt-0.5">${esc(item.name)}</div>
                    <div class="flex items-center gap-1 mt-0.5">
                      <span class="px-1 rounded border text-[9px] font-bold ${catObj.badge}">${catObj.short}</span>
                      ${isDiff ? '<span class="text-[9px] text-amber-300 font-bold">將更換</span>' : '<span class="text-[9px] text-emerald-400">已穿戴</span>'}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold">取消</button>
            <button type="button" onclick="equipBestSet('${bestEquipMode}', ${bestEquipPreferSet}); closeModal();" class="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-obsidian-950 text-xs font-extrabold">套用配裝</button>
          </div>
        </div>
      `);
    }

    function equipBestSet(mode = 'ALL', preferSet = true) {
      if (mode === 'life') mode = 'ALL';
      const g = state.game;
      const bestLoadout = computeBestEquipLoadout(mode, preferSet);
      let changed = 0;
      Object.keys(EQUIP_SLOTS).forEach(slot => {
        const best = bestLoadout[slot];
        if (!best) return;
        if (g.equipped[slot] !== best.id) { g.equipped[slot] = best.id; changed++; }
      });
      if (['dps', 'gold', 'utility'].includes(mode)) g.lastEquipPreset = mode;
      if (typeof playSfx === 'function') playSfx('equip');
      saveState();
      renderBattleDrawer();
      updateHUD();
      updateBattleHudLive(true);
      updateBattlePresetBarLive();
      refreshIcons(document.getElementById('battle-drawer-content'));
      const modeName = mode === 'ALL' ? '綜合最強' : (EQUIP_CATEGORY_MAP[mode]?.short || '') + '流';
      showToast(changed > 0 ? `已套用「${modeName}」配裝（更新 ${changed} 個部位）！` : `目前已是「${modeName}」最佳配裝！`, changed > 0 ? 'gold' : 'info');
    }
    function getTierUnlockText(tier) {
      const stg = TIER_INFO[tier].unlockStage;
      if (stg <= 1) return '解鎖條件：第 1 關起透過裝備寶箱抽取解鎖';
      return `解鎖條件：推進至第 ${stg.toLocaleString()} 關解鎖 ${tier} 級卡池後，開啟裝備寶箱抽取`;
    }
