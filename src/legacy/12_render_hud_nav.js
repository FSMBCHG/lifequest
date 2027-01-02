    // =========================================================================
    // 9. HUD, TOASTS & NAVIGATION
    // =========================================================================
    function showToast(msg, type = 'info') {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      const styles = {
        reward: 'bg-indigo-950/95 border-indigo-400/40 text-indigo-100',
        gold: 'bg-amber-950/95 border-amber-400/50 text-amber-200',
        success: 'bg-emerald-950/95 border-emerald-400/40 text-emerald-100',
        danger: 'bg-rose-950/95 border-rose-400/40 text-rose-100',
        info: 'bg-slate-900/95 border-slate-700 text-slate-200'
      };
      el.className = `pointer-events-auto px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium shadow-xl backdrop-blur-md animate-pop flex items-center gap-2 ${styles[type] || styles.info}`;
      el.innerHTML = `<span class="w-2 h-2 rounded-full shrink-0 ${type === 'gold' ? 'bg-amber-400' : type === 'success' ? 'bg-emerald-400' : type === 'danger' ? 'bg-rose-400' : 'bg-cyan-400'}"></span><span>${esc(msg)}</span>`;
      while (container.children.length >= 4) {
        container.firstElementChild.remove();
      }
      container.appendChild(el);
      setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s'; setTimeout(() => el.remove(), 260); }, 2800);
    }

    function openModal(html, opts = {}) {
      const root = document.getElementById('modal-root');
      document.getElementById('modal-panel').innerHTML = html;
      root.classList.toggle('lq-modal-sheet', !!(opts && opts.sheet));
      root.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
      if (typeof window.__syncAiFabVisibility === 'function') window.__syncAiFabVisibility();
    }
    function closeModal() {
      window._pendingReforge = null;
      if (typeof window.__cleanupCaptureModal === 'function') window.__cleanupCaptureModal();
      const root = document.getElementById('modal-root');
      root.classList.remove('lq-modal-sheet');
      root.classList.add('hidden');
      if (typeof window.__syncAiFabVisibility === 'function') window.__syncAiFabVisibility();
      if (typeof _pendingGuideModal !== 'undefined' && _pendingGuideModal && typeof flushPendingGuideModal === 'function') {
        setTimeout(flushPendingGuideModal, 90);
      } else if (typeof _pendingEngineWarnModal !== 'undefined' && _pendingEngineWarnModal && typeof scheduleDisciplineEngineWarning === 'function') {
        _pendingEngineWarnModal = false;
        setTimeout(() => scheduleDisciplineEngineWarning(false), 120);
      } else if (typeof window.__hasPendingUpdateCard === 'function' && window.__hasPendingUpdateCard() && typeof window.__flushPendingUpdateCard === 'function') {
        setTimeout(() => { if (typeof window.__flushPendingUpdateCard === 'function') window.__flushPendingUpdateCard(); }, 120);
      }
    }
    function showTwoStepDelete(wrapId, confirmFn, cancelFn, itemId, confirmLabel = '確定刪除') {
      const wrap = document.getElementById(wrapId);
      if (!wrap) return;
      const safeId = esc(itemId);
      wrap.innerHTML = `<button type="button" onclick="${confirmFn}('${safeId}')" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold">${esc(confirmLabel)}</button> <button type="button" onclick="${cancelFn}('${safeId}')" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]">取消</button>`;
    }
    function bindModalRootClick() {
      const el = document.getElementById('modal-root');
      if (el && !el.dataset.lqClickBound) {
        el.dataset.lqClickBound = '1';
        el.addEventListener('click', (e) => { if (e.target.id === 'modal-root') closeModal(); });
      }
    }
    bindModalRootClick();

    function _setTxtIfDiff(el, txt) {
      if (el && el.textContent !== txt) el.textContent = txt;
    }
    function updateHUD(forceAch = false) {
      const g = state.game;
      const t = getEquippedTitleObj();
      _setTxtIfDiff(document.getElementById('sidebar-stage-badge'), String(g.stage));
      _setTxtIfDiff(document.getElementById('sidebar-player-name'), state.player.name);
      const tMeta = TITLE_TIERS[t.tier] || TITLE_TIERS.C;
      const sTitleEl = document.getElementById('sidebar-title-text');
      if (sTitleEl) {
        _setTxtIfDiff(sTitleEl, `${t.tier === 'SSR' ? '✦ ' : t.tier === 'S' ? '◈ ' : ''}「${t.name}」`);
        const sCls = `text-xs truncate block max-w-full text-left transition ${tMeta.fx}`;
        if (sTitleEl.className !== sCls) sTitleEl.className = sCls;
      }

      const profBtn = document.getElementById('header-profile-btn');
      const lvLabelEl = document.getElementById('header-lv-label');
      const lvBadgeEl = document.getElementById('header-lv-badge');
      const lvExpFillEl = document.getElementById('header-lv-exp-fill');
      if (profBtn || lvBadgeEl || lvExpFillEl) {
        const dState = typeof ensureDisciplineState === 'function' ? ensureDisciplineState() : { rank: 1, exp: 0 };
        const dRank = Math.max(1, Math.floor(Number(dState.rank) || 1));
        const dTier = typeof getDisciplineTierInfo === 'function'
          ? getDisciplineTierInfo(dRank)
          : { name: '見習自律者', bar: 'from-teal-500 to-cyan-400' };
        const nextExp = typeof calcDisciplineExpToNext === 'function' ? Math.max(1, calcDisciplineExpToNext(dRank)) : 100;
        const expPct = Math.min(100, Math.max(0, Math.round(((Number(dState.exp) || 0) / nextExp) * 100)));
        const dHeat = typeof getDisciplineEngineHeat === 'function' ? getDisciplineEngineHeat() : { heat: 1.0, heatPct: 100, status: 'full' };
        let outerGrad = `bg-gradient-to-br ${dTier.bar}`;
        let fillGrad = dTier.bar;
        let lvLabelCls = 'text-[7px] font-bold tracking-wider text-slate-400';
        let lvTextTone = dRank >= 300 ? 'text-amber-200'
          : dRank >= 160 ? 'text-fuchsia-200'
          : dRank >= 80 ? 'text-amber-300'
          : dRank >= 30 ? 'text-cyan-200'
          : dRank >= 10 ? 'text-emerald-200'
          : 'text-teal-200';
        let heatTip = `熱度 ${dHeat.heatPct}%`;
        if (dHeat.heat < 1.0) {
          outerGrad = 'bg-gradient-to-br from-rose-500 via-red-400 to-orange-400 lq-lv-warn-cool';
          fillGrad = 'from-rose-500 to-orange-400';
          lvLabelCls = 'text-[7px] font-bold tracking-wider text-rose-300';
          lvTextTone = 'text-rose-300';
          heatTip = `降載 ${dHeat.heatPct}%`;
        } else if (dHeat.status === 'grace2') {
          outerGrad = 'bg-gradient-to-br from-amber-400 via-orange-400 to-yellow-300 lq-lv-warn-grace';
          fillGrad = 'from-amber-400 to-yellow-300';
          lvLabelCls = 'text-[7px] font-bold tracking-wider text-amber-300';
          lvTextTone = 'text-amber-200';
          heatTip = '寬限最後 1 天';
        }
        const lvSizeCls = dRank >= 1000 ? 'text-[9px]' : (dRank >= 100 ? 'text-[10px]' : 'text-[11px]');
        if (profBtn) {
          const pCls = `relative w-9 h-9 rounded-lg ${outerGrad} p-[1.5px] shrink-0 hover:scale-105 transition`;
          if (profBtn.className !== pCls) profBtn.className = pCls;
          const pTitle = `個人中樞｜自律 Lv.${dRank}【${dTier.name}】（${heatTip}）・稱號・成就`;
          if (profBtn.title !== pTitle) profBtn.title = pTitle;
        }
        if (lvLabelEl && lvLabelEl.className !== lvLabelCls) lvLabelEl.className = lvLabelCls;
        if (lvBadgeEl) {
          _setTxtIfDiff(lvBadgeEl, String(dRank));
          const bCls = `${lvSizeCls} font-extrabold ${lvTextTone}`;
          if (lvBadgeEl.className !== bCls) lvBadgeEl.className = bCls;
        }
        if (lvExpFillEl) {
          const wStr = `${expPct}%`;
          if (lvExpFillEl._lastW !== wStr) { lvExpFillEl._lastW = wStr; lvExpFillEl.style.width = wStr; }
          const fCls = `block h-full bg-gradient-to-r ${fillGrad} transition-all duration-300`;
          if (lvExpFillEl.className !== fCls) lvExpFillEl.className = fCls;
        }
      }

      const goldTxt = `${fmtNum(g.gold)} G`;
      _setTxtIfDiff(document.getElementById('sidebar-gold-label'), goldTxt);
      _setTxtIfDiff(document.getElementById('sidebar-relics-label'), g.prestiges >= 1 ? `${fmtNum(g.relics)} 聖物點` : '100關解鎖');
      _setTxtIfDiff(document.getElementById('header-gold'), goldTxt);
      if (typeof syncSoundButtons === 'function') syncSoundButtons();

      const cb = document.getElementById('header-chest-btn');
      if ((g.chests || 0) > 0) {
        cb.classList.remove('hidden'); cb.classList.add('flex');
        _setTxtIfDiff(document.getElementById('header-chests'), `${fmtNum(g.chests)} 寶箱`);
      } else { cb.classList.add('hidden'); cb.classList.remove('flex'); }

      const rb = document.getElementById('header-relics-btn');
      if (rb) {
        if (g.prestiges >= 1 || (g.relics || 0) > 0) {
          rb.classList.remove('hidden'); rb.classList.add('flex');
          _setTxtIfDiff(document.getElementById('header-relics'), `${fmtNum(g.relics)} 聖物點`);
        } else {
          rb.classList.add('hidden'); rb.classList.remove('flex');
        }
      }

      const spHdr = getAvailableSkillPoints();
      const spBtn = document.getElementById('header-sp-btn');
      if (spBtn) {
        if ((spHdr.free || 0) > 0) {
          spBtn.classList.remove('hidden'); spBtn.classList.add('flex');
          _setTxtIfDiff(document.getElementById('header-sp'), `${fmtNum(spHdr.free)} SP`);
        } else {
          spBtn.classList.add('hidden'); spBtn.classList.remove('flex');
        }
      }
      const apBtn = document.getElementById('header-ap-btn');
      if (apBtn) {
        if ((spHdr.apFree || 0) > 0) {
          apBtn.classList.remove('hidden'); apBtn.classList.add('flex');
          _setTxtIfDiff(document.getElementById('header-ap'), `${fmtNum(spHdr.apFree)} AP`);
        } else {
          apBtn.classList.add('hidden'); apBtn.classList.remove('flex');
        }
      }

      const now = new Date();
      const wd = ['日', '一', '二', '三', '四', '五', '六'];
      _setTxtIfDiff(document.getElementById('header-date-pill'), `${now.getMonth() + 1}/${now.getDate()} (週${wd[now.getDay()]})`);
      updateIdleTopBar();
      if (forceAch || (Date.now() - _lastAchBadgeTs >= 1500)) updateAchBadges();
    }

    function updateIdleTopBar() {
      const bar = document.getElementById('top-idle-bar');
      if (!bar) return;
      if (currentTab === 'battle') { bar.classList.add('hidden'); return; }
      bar.classList.remove('hidden');
      const g = state.game;
      document.getElementById('idle-bar-stage').textContent = `關卡 ${g.stage} (${g.bossFailed ? '農怪中' : isBossWave() ? 'BOSS' : `${g.wave}/${getWavesPerStage()}`})`;
      document.getElementById('idle-bar-dps').textContent = `總 DPS: ${fmtNum(getTotalCombinedDps())}/s · 攻速 ${getSamuraiAps().toFixed(2)}/s`;
      document.getElementById('idle-bar-earned').textContent = sessionIdleGold > 0 ? `已掛機 +${fmtNum(sessionIdleGold)} G` : '賽博武士自動討伐中';
    }

    let _lastBattleHudHeavyTs = 0;
    function updateBattleHudLive(forceFull = false) {
      if (currentTab !== 'battle') return;
      const g = state.game;
      const goldTxt = `${fmtNum(g.gold)} G`;
      _setTxtIfDiff(document.getElementById('header-gold'), goldTxt);
      _setTxtIfDiff(document.getElementById('sidebar-gold-label'), goldTxt);

      const hpBar = document.getElementById('battle-hp-bar');
      const hpText = document.getElementById('battle-hp-text');
      const hpLabel = document.getElementById('battle-hp-label');
      const stageEl = document.getElementById('battle-stage-label');
      const waveEl = document.getElementById('battle-wave-label');
      const mpBar = document.getElementById('battle-mp-bar');
      const mpText = document.getElementById('battle-mp-text');
      const setBarW = (el, wStr) => { if (el && el._lastW !== wStr) { el._lastW = wStr; el.style.width = wStr; } };
      const setCls = (el, cls) => { if (el && el._lastCls !== cls) { el._lastCls = cls; el.className = cls; } };

      if (window._bossRushActive && typeof getCurrentBossRushSpriteObj === 'function') {
        const curTier = getCurrentBossRushSpriteObj();
        const dmg = window._bossRushDamage || 0;
        const rem = Math.max(0, window._bossRushRemain || 0);
        const reached = typeof getBossRushReachedTierForDamage === 'function' ? getBossRushReachedTierForDamage(dmg) : 0;
        const maxTier = 5 + (typeof BOSS_RUSH_EX_MAX !== 'undefined' ? BOSS_RUSH_EX_MAX : 21);
        const nextTier = typeof getBossRushTierObj === 'function' ? getBossRushTierObj(Math.min(maxTier, reached + 1)) : curTier;
        const prevFloor = (reached > 0 && typeof getBossRushTierObj === 'function') ? getBossRushTierObj(reached).dmg : 0;
        const ratio = (nextTier.dmg > prevFloor)
          ? Math.min(100, Math.max(0, (Math.log10(Math.max(1, dmg)) - Math.log10(Math.max(1, prevFloor))) / (Math.log10(nextTier.dmg) - Math.log10(Math.max(1, prevFloor))) * 100))
          : 100;
        setBarW(hpBar, `${(rem / 60) * 100}%`);
        setCls(hpBar, `h-full rounded-full ${rem <= 10 ? 'bg-gradient-to-r from-rose-600 to-red-400 animate-pulse' : 'bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300'}`);
        _setTxtIfDiff(hpLabel, '試煉倒數 / 總傷害'); setCls(hpLabel, 'text-amber-300');
        _setTxtIfDiff(hpText, `剩餘 ${rem.toFixed(1)}s · 總傷 ${fmtNum(dmg)}`);
        _setTxtIfDiff(stageEl, `🔥 Boss Rush · ${curTier.label}`);
        _setTxtIfDiff(waveEl, reached >= maxTier ? '👑 已達成 EX 終焉極限！' : `目標：${nextTier.label} (${fmtNum(nextTier.dmg)})`);
        setBarW(document.getElementById('br-arena-tier-fill'), `${Math.max(4, ratio)}%`);
        const brSegs = document.getElementById('br-arena-segs');
        if (brSegs) {
          let segCls = 'grid grid-cols-5 gap-1';
          let segHtml = '';
          if (reached < 5) {
            segHtml = BOSS_RUSH_TIERS.map(t => `<div class="h-1.5 rounded-full transition-all ${dmg >= t.dmg ? 'shadow-[0_0_8px_rgba(251,191,36,0.75)]' : 'bg-slate-800'}" style="${dmg >= t.dmg ? `background:${t.color}` : ''}"></div>`).join('');
          } else {
            segCls = 'space-y-1';
            const tagNow = typeof formatBossRushTierTag === 'function' ? formatBossRushTierTag(reached) : `EX-${reached - 5}`;
            const nextTxt = reached >= maxTier ? '👑 EX 終焉極限達成' : `下一階 ${nextTier.shortLabel || nextTier.label}`;
            const barCol = nextTier.color || '#FBBF24';
            segHtml = `<div class="flex items-center justify-between text-[10px] font-bold"><span style="color:${barCol}">⚡ EX 破界模式（已破 ${tagNow}）</span><span class="text-slate-300 font-mono">${nextTxt}</span></div><div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full transition-all" style="width:${Math.max(4, ratio).toFixed(1)}%;background:${barCol};box-shadow:0 0 8px ${nextTier.glow || 'rgba(251,191,36,0.75)'}"></div></div>`;
          }
          if (brSegs._lastCls !== segCls) { brSegs._lastCls = segCls; brSegs.className = segCls; }
          if (brSegs._lastHtml !== segHtml) { brSegs._lastHtml = segHtml; brSegs.innerHTML = segHtml; }
        }
        _setTxtIfDiff(document.getElementById('br-arena-dmg-label'), `總傷害 ${fmtNum(dmg)}`);
      } else if (window._abyssRiftActive) {
        const tier = window._abyssRiftTier || 1;
        const targetHp = Math.max(1, window._abyssRiftTargetHp || 1);
        const dmg = Math.max(0, window._abyssRiftDamage || 0);
        const remainHp = Math.max(0, targetHp - dmg);
        const rem = Math.max(0, window._abyssRiftRemain || 0);
        const pct = Math.max(0, Math.min(100, (remainHp / targetHp) * 100));
        setBarW(hpBar, `${pct}%`);
        setCls(hpBar, `h-full rounded-full ${rem <= 8 ? 'bg-gradient-to-r from-fuchsia-600 to-rose-400 animate-pulse' : 'bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400'}`);
        _setTxtIfDiff(hpLabel, `深淵裂隙 第 ${tier} 層`); setCls(hpLabel, 'text-fuchsia-300');
        _setTxtIfDiff(hpText, `剩餘 ${rem.toFixed(1)}s · ${fmtNum(remainHp)} / ${fmtNum(targetHp)} HP`);
        _setTxtIfDiff(stageEl, `🌀 深淵裂隙 · 第 ${tier} 層`);
        if (waveEl) {
          const aff = typeof getDailyRiftAffixes === 'function' ? getDailyRiftAffixes() : null;
          _setTxtIfDiff(waveEl, aff ? `恩賜：${aff.boon.name} · 異變：${aff.curse.name}` : '深淵討伐進行中...');
        }
        _setTxtIfDiff(document.getElementById('rift-arena-prog-label'), `進度 ${Math.min(100, (dmg / targetHp) * 100).toFixed(1)}% · 剩餘 ${rem.toFixed(1)}s`);
      } else {
        const pct = Math.max(0, Math.min(100, (monsterHp / (monsterMaxHp || 1)) * 100));
        const bossNow = isBossWave();
        _setTxtIfDiff(hpLabel, bossNow ? 'BOSS 血量' : '怪物血量'); setCls(hpLabel, bossNow ? 'text-rose-400' : 'text-slate-300');
        setBarW(hpBar, `${pct}%`); setCls(hpBar, `h-full rounded-full ${bossNow ? 'boss-bar-fill' : 'hp-bar-fill'}`);
        _setTxtIfDiff(hpText, `${fmtNum(Math.max(0, monsterHp))} / ${fmtNum(monsterMaxHp)} HP`);
        _setTxtIfDiff(stageEl, `第 ${g.stage} 關 · 最高 ${g.maxStage} 關`);
        if (waveEl) {
          const mObj = getStageMonsterObj(g.stage, bossNow);
          const mName = mObj.name;
          _setTxtIfDiff(waveEl, bossNow ? `BOSS ${mName} (${Math.ceil(bossTimer)}s)` : `${mName} (${g.bossFailed ? '農怪中' : `${g.wave}/${getWavesPerStage()}`})`);
        }
      }
      const maxMp = getMaxMana();
      const mpNow = Math.floor(g.mana || 0);
      setBarW(mpBar, `${Math.min(100, (mpNow / maxMp) * 100)}%`);
      _setTxtIfDiff(mpText, `MP ${mpNow} / ${maxMp}`);

      const nowTs = Date.now();
      if (!forceFull && (nowTs - _lastBattleHudHeavyTs) < 300) return;
      _lastBattleHudHeavyTs = nowTs;

      _setTxtIfDiff(document.getElementById('battle-stat-samurai-dps'), `${fmtNum(getSamuraiSlashDamage() * getSamuraiAps())}`);
      _setTxtIfDiff(document.getElementById('battle-stat-hero-dps'), `${fmtNum(getTotalHeroDps())}`);
      _setTxtIfDiff(document.getElementById('battle-stat-aps'), `${getSamuraiAps().toFixed(2)}`);
      _setTxtIfDiff(document.getElementById('battle-stat-crit-chance'), `${Math.round(getCritChance() * 100)}%`);
      _setTxtIfDiff(document.getElementById('battle-stat-crit-mult'), fmtMultCompact(getCritMult()));
      _setTxtIfDiff(document.getElementById('battle-stat-gold'), fmtMultCompact(getGoldMult()));
      if (battleDrawerTab === 'heroes') updateHeroUpgradeButtonsLive();
      updateBattleBuffBadgesLive();
      updateBattleSquadBadgeLive();
    }

    function fmtShortSec(sec) {
      const s = Math.max(0, Math.ceil(sec));
      if (s >= 60) {
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
      }
      return `${s}s`;
    }

    function updateBattleSquadBadgeLive() {
      const box = document.getElementById('battle-squad-badge');
      if (!box) return;
      const unlocked = HERO_CATALOG.filter(hr => (state.game.heroes[hr.id] || 0) > 0);
      const topIds = new Set(getTopActiveHeroes(4).map(hr => hr.id));
      const pips = unlocked.map(hr => {
        const isGuard = topIds.has(hr.id);
        return `<span class="inline-block rounded-full ${isGuard ? 'w-2 h-2 ring-1 ring-white/80' : 'w-1.5 h-1.5 opacity-60'}" style="background:${hr.color || '#38BDF8'}"></span>`;
      }).join('');
      const label = unlocked.length > 4
        ? `護衛 4 · 全隊 ${unlocked.length}/12`
        : `小隊 ${unlocked.length}/12 在線`;
      const html = `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/70 border border-slate-700/80 text-[10px] font-bold text-slate-200 backdrop-blur-sm"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span><span class="flex items-center gap-0.5">${pips}</span><span>${label}</span></span>`;
      if (box._lastHtml !== html) { box._lastHtml = html; box.innerHTML = html; }
    }

    function updateBattleBuffBadgesLive() {
      const box = document.getElementById('battle-buff-badges');
      const wrap = document.getElementById('battle-canvas-wrap');
      if (!box) return;
      const nowMs = Date.now();
      const pills = [];
      const lb = typeof getLifeBuffSummary === 'function' ? getLifeBuffSummary() : { overloadActive: false, overloadSec: 0, overloadMult: 1, furyActive: false, furySec: 0, furyMult: 1, goldRushActive: false, goldRushSec: 0, goldRushMult: 1 };
      const ocRem = (state.game.activeSkills.overclock.activeUntil || 0) - nowMs;
      const hkRem = (state.game.activeSkills.hacker.activeUntil || 0) - nowMs;
      if (lb.furyActive) {
        pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/90 border border-orange-400/75 text-amber-200 text-[10px] font-extrabold shadow-[0_0_12px_rgba(251,146,60,0.55)] flex items-center gap-1">⚡ 自律狂暴 ${fmtMultCompact(lb.furyMult)} <span class="font-mono text-orange-200">${fmtShortSec(lb.furySec)}</span></span>`);
      }
      if (lb.overloadActive) pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/85 border border-rose-400/60 text-rose-300 text-[10px] font-extrabold shadow-[0_0_10px_rgba(244,63,94,0.45)] flex items-center gap-1">🔥 自律超載 ${fmtMultCompact(lb.overloadMult)} <span class="font-mono text-rose-200">${fmtShortSec(lb.overloadSec)}</span></span>`);
      if (lb.goldRushActive) pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/85 border border-amber-400/65 text-amber-300 text-[10px] font-extrabold shadow-[0_0_10px_rgba(251,191,36,0.45)] flex items-center gap-1">💰 黃金狂潮 ${fmtMultCompact(lb.goldRushMult)} <span class="font-mono text-amber-200">${fmtShortSec(lb.goldRushSec)}</span></span>`);
      if (ocRem > 0) pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/85 border border-sky-400/60 text-sky-300 text-[10px] font-extrabold shadow-[0_0_10px_rgba(56,189,248,0.45)] flex items-center gap-1">⚡ 超頻疾風 英雄×3.5 <span class="font-mono text-sky-200">${fmtShortSec(ocRem / 1000)}</span></span>`);
      if (hkRem > 0) pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/85 border border-amber-400/60 text-amber-300 text-[10px] font-extrabold shadow-[0_0_10px_rgba(251,191,36,0.45)] flex items-center gap-1">💰 黃金駭客 ×5 <span class="font-mono text-amber-200">${fmtShortSec(hkRem / 1000)}</span></span>`);

      const heatInfo = typeof getDisciplineEngineHeat === 'function' ? getDisciplineEngineHeat() : null;
      if (heatInfo && heatInfo.heat < 1.0) {
        pills.push(`<button type="button" onclick="openDisciplineEngineWarnModal()" class="px-2 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/75 text-rose-200 text-[10px] font-extrabold animate-pulse">🧊 引擎降載 ${heatInfo.heatPct}%</button>`);
      }

      const hb = typeof getHealthStreakBuffs === 'function' ? getHealthStreakBuffs() : null;
      if (hb) {
        const activeCount = [hb.waterDays, hb.dietDays, hb.workoutDays, hb.journalDays].filter(d => d > 0).length;
        if (hb.quadActive) {
          pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/85 border border-emerald-400/60 text-emerald-300 text-[10px] font-bold">✨ 四項共振 Lv.${hb.quadWeeks}</span>`);
        } else if (hb.quadWeeks > 0 && hb.quadDormant) {
          pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/85 border border-rose-400/50 text-rose-300 text-[10px] font-bold">⏸ 共振補 ${hb.missDays} 天</span>`);
        } else if (activeCount > 0) {
          pills.push(`<span class="px-2 py-0.5 rounded-full bg-obsidian-950/85 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold">⚡ 連勝 ${activeCount}/4</span>`);
        }
      }
      const html = pills.join('');
      if (box._lastHtml !== html) { box._lastHtml = html; box.innerHTML = html; }
      if (wrap) {
        const nextShadow = lb.furyActive ? 'inset 0 0 34px rgba(251,146,60,0.42)'
          : lb.overloadActive ? 'inset 0 0 28px rgba(244,63,94,0.28)'
          : hkRem > 0 ? 'inset 0 0 28px rgba(251,191,36,0.24)'
          : ocRem > 0 ? 'inset 0 0 28px rgba(56,189,248,0.26)' : '';
        if (wrap._lastShadow !== nextShadow) { wrap._lastShadow = nextShadow; wrap.style.boxShadow = nextShadow; }
      }
    }

    function updateHeroUpgradeButtonsLive() {
      const g = state.game;
      const disc = getCostDiscount();
      const sBtn = document.getElementById('btn-upgrade-samurai');
      if (sBtn) {
        const sTargetLv = buyMult === 'MS' ? getMilestoneTargetForBulk(getSamuraiCost, g.samuraiLv, SAMURAI_MILESTONES, g.gold, Infinity, disc, true, sumSamuraiCostRange) : getNextMilestoneLv(g.samuraiLv, SAMURAI_MILESTONES, true);
        const sBulk = calcBulkCost(getSamuraiCost, g.samuraiLv, buyMult, g.gold, Infinity, disc, sTargetLv, sumSamuraiCostRange);
        const ok = g.gold >= sBulk.cost ? '1' : '0';
        if (sBtn.dataset.canAfford !== ok) {
          sBtn.dataset.canAfford = ok;
          sBtn.className = `px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${ok === '1' ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.45)]' : 'bg-slate-800 text-slate-500'}`;
        }
        const sLvEl = document.getElementById('btn-samurai-lv');
        const sCostEl = document.getElementById('btn-samurai-cost');
        const nextLvTxt = (buyMult === 'MS' && sBulk.targetLv) ? `Lv.${sBulk.targetLv}` : `+${sBulk.levels} 級`;
        const nextCostTxt = `${fmtNum(sBulk.cost)} G`;
        if (sLvEl && sLvEl.textContent !== nextLvTxt) sLvEl.textContent = nextLvTxt;
        if (sCostEl && sCostEl.textContent !== nextCostTxt) sCostEl.textContent = nextCostTxt;
      }
      HERO_CATALOG.forEach(h => {
        const hBtn = document.getElementById(`btn-upgrade-hero-${h.id}`);
        if (!hBtn) return;
        const lv = g.heroes[h.id] || 0;
        if (lv >= HERO_MAX_LV) {
          if (hBtn.dataset.canAfford !== 'max') {
            hBtn.dataset.canAfford = 'max';
            hBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold transition bg-slate-800/80 border border-amber-500/30 text-amber-300/80 cursor-default';
          }
          const hLvEl = document.getElementById(`btn-hero-lv-${h.id}`);
          const hCostEl = document.getElementById(`btn-hero-cost-${h.id}`);
          if (hLvEl && hLvEl.textContent !== '巔峰') hLvEl.textContent = '巔峰';
          if (hCostEl && hCostEl.textContent !== `Lv.${HERO_MAX_LV}`) hCostEl.textContent = `Lv.${HERO_MAX_LV}`;
          return;
        }
        const hSumFn = (a, b, dd) => sumHeroCostRange(h, a, b, dd);
        const hTargetLv = buyMult === 'MS' ? getMilestoneTargetForBulk((l, d) => getHeroCost(h, l, d), lv, HERO_MILESTONES[h.id] || [], g.gold, HERO_MAX_LV, disc, false, hSumFn) : getNextMilestoneLv(lv, HERO_MILESTONES[h.id] || [], false);
        const bulk = calcBulkCost((l, d) => getHeroCost(h, l, d), lv, buyMult, g.gold, HERO_MAX_LV, disc, hTargetLv, hSumFn);
        const ok = g.gold >= bulk.cost ? '1' : '0';
        if (hBtn.dataset.canAfford !== ok) {
          hBtn.dataset.canAfford = ok;
          hBtn.className = `px-3 py-1.5 rounded-xl text-xs font-bold transition ${ok === '1' ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.45)]' : 'bg-slate-800 text-slate-500'}`;
        }
        const hLvEl = document.getElementById(`btn-hero-lv-${h.id}`);
        const hCostEl = document.getElementById(`btn-hero-cost-${h.id}`);
        const nextLvTxt = (buyMult === 'MS' && bulk.targetLv) ? `Lv.${bulk.targetLv}` : (lv === 0 ? '招募' : `+${bulk.levels}`);
        const nextCostTxt = `${fmtNum(bulk.cost)} G`;
        if (hLvEl && hLvEl.textContent !== nextLvTxt) hLvEl.textContent = nextLvTxt;
        if (hCostEl && hCostEl.textContent !== nextCostTxt) hCostEl.textContent = nextCostTxt;
      });

      const msBtn = document.getElementById('btn-auto-ms-once');
      if (msBtn) {
        const plan = previewMilestoneUpgradePass(g.gold, disc);
        const cntTxt = plan.totalSteps > 0 ? `一鍵開階 (${plan.totalSteps})` : '一鍵開階';
        if (msBtn.textContent !== cntTxt) msBtn.textContent = cntTxt;
        const canRun = plan.totalSteps > 0 ? '1' : '0';
        if (msBtn.dataset.canRun !== canRun) {
          msBtn.dataset.canRun = canRun;
          msBtn.className = `px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${canRun === '1' ? 'bg-gradient-to-r from-emerald-500 to-cyan-400 text-obsidian-950 shadow-[0_0_10px_rgba(16,185,129,0.4)] hover:brightness-110' : 'bg-slate-800/80 text-slate-500 cursor-default'}`;
        }
      }
      const now = Date.now();
      const unlockMap = { iaido: 1, overclock: 20, hacker: 50 };
      const costMap = { iaido: '18 MP', overclock: '25 MP', hacker: '22 MP' };
      ['iaido', 'overclock', 'hacker'].forEach(k => {
        const btn = document.getElementById(`skill-btn-${k}`);
        const cdEl = document.getElementById(`skill-cd-${k}`);
        if (!btn || !cdEl) return;
        if (g.maxStage < unlockMap[k]) { _setTxtIfDiff(cdEl, `第 ${unlockMap[k]} 關解鎖`); return; }
        const sk = g.activeSkills[k];
        if (sk.activeUntil && now < sk.activeUntil) {
          _setTxtIfDiff(cdEl, `生效 ${Math.ceil((sk.activeUntil - now) / 1000)}s`);
          btn.classList.add('ring-2', 'ring-cyan-400');
        } else if (now < sk.cdUntil) {
          const remSec = Math.ceil((sk.cdUntil - now) / 1000);
          const cdTxt = remSec >= 60 ? `${Math.floor(remSec / 60)}:${String(remSec % 60).padStart(2, '0')}` : `${remSec}s`;
          _setTxtIfDiff(cdEl, `冷卻 ${cdTxt}`);
          btn.classList.remove('ring-2', 'ring-cyan-400');
        } else {
          _setTxtIfDiff(cdEl, costMap[k]);
          btn.classList.remove('ring-2', 'ring-cyan-400');
        }
      });
    }

    function destroyCharts() { Object.values(chartInstances).forEach(c => { try { c.destroy(); } catch (_) {} }); chartInstances = {}; }

    const TAB_TITLES = {
      battle: '賽博戰場',
      dashboard: '總覽',
      habits: '習慣與目標',
      health: '飲食與運動',
      finance: '個人收支記帳',
      review: '每日日記',
      notes: '筆記與靈感庫',
      codex: '系統指南與圖鑑'
    };

    const TAB_THEMES = {
      battle:    { c1: '#22D3EE', c2: '#A855F7', g: 'rgba(34,211,238,0.18)',  b: 'rgba(34,211,238,0.45)',  icon: 'swords' },
      dashboard: { c1: '#818CF8', c2: '#38BDF8', g: 'rgba(129,140,248,0.18)', b: 'rgba(129,140,248,0.45)', icon: 'layout-dashboard' },
      habits:    { c1: '#2DD4BF', c2: '#818CF8', g: 'rgba(45,212,191,0.18)',  b: 'rgba(45,212,191,0.45)',  icon: 'target' },
      health:    { c1: '#34D399', c2: '#22D3EE', g: 'rgba(52,211,153,0.18)',  b: 'rgba(52,211,153,0.45)',  icon: 'heart-pulse' },
      finance:   { c1: '#FBBF24', c2: '#FB923C', g: 'rgba(251,191,36,0.18)',  b: 'rgba(251,191,36,0.45)',  icon: 'wallet' },
      review:    { c1: '#C084FC', c2: '#F472B6', g: 'rgba(192,132,252,0.18)', b: 'rgba(192,132,252,0.45)', icon: 'book-text' },
      codex:     { c1: '#38BDF8', c2: '#818CF8', g: 'rgba(56,189,248,0.18)',  b: 'rgba(56,189,248,0.45)',  icon: 'book-open' }
    };

    function applyHeaderTheme(tab) {
      const th = TAB_THEMES[tab] || TAB_THEMES.battle;
      const hdr = document.getElementById('main-header');
      if (hdr) {
        hdr.style.setProperty('--hc1', th.c1);
        hdr.style.setProperty('--hc2', th.c2);
        hdr.style.setProperty('--hg', th.g);
        hdr.style.setProperty('--hb', th.b);
      }
      const tw = document.getElementById('page-title-wrap');
      if (tw) { tw.classList.remove('title-pop-anim'); void tw.offsetWidth; tw.classList.add('title-pop-anim'); }
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }

    function getSeenTodayMap() {
      const today = getTodayStr();
      if (!state.seenTabsToday || typeof state.seenTabsToday !== 'object') state.seenTabsToday = {};
      Object.keys(state.seenTabsToday).forEach(k => { if (k !== today) delete state.seenTabsToday[k]; });
      if (!state.seenTabsToday[today] || typeof state.seenTabsToday[today] !== 'object') state.seenTabsToday[today] = {};
      return state.seenTabsToday[today];
    }
    function markTabSeenToday(key) {
      try {
        const m = getSeenTodayMap();
        if (!m[key]) {
          m[key] = true;
          saveState();
        }
      } catch (_) {}
    }
    function setElBadge(el, cls, text = '') {
      if (!el) return;
      const old = el.querySelector('.lq-nav-badge');
      if (!cls) { if (old) old.remove(); return; }
      if (old && old.className === `lq-nav-badge ${cls}` && old.textContent === text) return;
      if (old) old.remove();
      const sp = document.createElement('span');
      sp.className = `lq-nav-badge ${cls}`;
      sp.textContent = text;
      el.appendChild(sp);
    }
    function hasAnyAffordableSkillNode() {
      try {
        if (!state || !state.game || typeof SKILL_TREE_CATALOG === 'undefined' || typeof getAvailableSkillPoints !== 'function') return false;
        const availSp = getAvailableSkillPoints();
        const availAp = typeof getAvailableAP === 'function' ? getAvailableAP() : 0;
        if (availSp <= 0 && availAp <= 0) return false;
        const lvMap = state.game.skillTree || {};
        for (const sk of SKILL_TREE_CATALOG) {
          const cur = Number(lvMap[sk.id] || 0);
          if (sk.maxLv > 0 && cur >= sk.maxLv) continue;
          const isAp = sk.branch === '自律覺醒流';
          const avail = isAp ? availAp : availSp;
          const cost = Number(sk.cost || 1);
          if (avail >= cost) return isAp ? 'ap' : 'sp';
        }
      } catch (_) {}
      return null;
    }
    function canDrawNewArtifact() {
      try {
        if (!state || !state.game || (state.game.prestiges || 0) < 1) return false;
        if (typeof ARTIFACT_CATALOG === 'undefined' || typeof getNextArtifactCost !== 'function') return false;
        const unlocked = typeof getUnlockedArtifactPool === 'function'
          ? getUnlockedArtifactPool()
          : ARTIFACT_CATALOG.filter(a => !a.unlockStage || (state.game.maxStage || 1) >= a.unlockStage);
        const owned = state.game.artifacts || {};
        const hasUnowned = unlocked.some(a => !owned[a.id]);
        return hasUnowned && (state.game.relics || 0) >= getNextArtifactCost();
      } catch (_) {}
      return false;
    }
    function updateNavBadges() {
      try {
        const enabled = state && state.settings && state.settings.showNavBadges !== false;
        const allNavBtns = document.querySelectorAll('.nav-btn, .mob-nav-btn, .bd-tab, [data-hsub]');
        if (!enabled) {
          allNavBtns.forEach(el => setElBadge(el, null));
          return;
        }
        const today = getTodayStr();
        const seen = getSeenTodayMap();
        const g = state.game || {};

        // Tier 1: Life tabs (red dot, cleared immediately once visited today)
        const habitsPending = (state.habits || []).some(h => !(h.logs && h.logs[today])) ||
          (state.shortGoals || []).some(sg => !sg.completed && !(sg.dailyRewarded && sg.dailyRewarded[today]));
        const dotHabits = habitsPending && !seen['habits_habits'] && !seen['habits_goals'] && !seen['health_habits'];

        const waterNow = (state.waterLogs && state.waterLogs[today]) || 0;
        const waterGoal = (state.settings && state.settings.waterGoal) || 2000;
        const hasMealToday = (state.meals || []).some(m => m.date === today);
        const hasWeightToday = (state.weights || []).some(w => w.date === today);
        const dotWaterDiet = (waterNow < waterGoal || !hasMealToday || !hasWeightToday) && !seen['health_water_diet'];

        const hasWorkoutToday = (state.workouts || []).some(w => w.date === today);
        const dotWorkout = !hasWorkoutToday && !seen['health_workout'];

        const dotHealth = dotWaterDiet || dotWorkout;

        const hasTxToday = (state.transactions || []).some(t => t.date === today);
        const hasReadyCooling = (state.coolingItems || []).some(it => Number(it.unlockAt || 0) <= Date.now());
        const dotFinance = !hasTxToday && !seen['finance'];

        const hasJournalToday = (state.journals || []).some(j => j.date === today);
        const dotReview = !hasJournalToday && !seen['review'];

        // Tier 2: Reward badges (stay visible until claimed/used)
        const chestCnt = Math.floor(Number(g.chests || 0));
        const chestText = chestCnt > 99 ? '99+' : String(chestCnt);
        const relicReady = canDrawNewArtifact();
        const skillReady = hasAnyAffordableSkillNode(); // 'ap' | 'sp' | null

        document.querySelectorAll('.nav-btn, .mob-nav-btn').forEach(btn => {
          const tab = btn.dataset.tab;
          if (tab === 'battle') {
            if (chestCnt > 0) setElBadge(btn, 'lq-badge-chest', chestText);
            else if (relicReady) setElBadge(btn, 'lq-dot-relic');
            else if (skillReady === 'ap') setElBadge(btn, 'lq-dot-ap');
            else if (skillReady === 'sp') setElBadge(btn, 'lq-dot-sp');
            else setElBadge(btn, null);
          } else if (tab === 'habits') {
            setElBadge(btn, dotHabits ? 'lq-dot-life' : null);
          } else if (tab === 'health') {
            setElBadge(btn, dotHealth ? 'lq-dot-life' : null);
          } else if (tab === 'finance') {
            if (hasReadyCooling) setElBadge(btn, 'lq-dot-cool');
            else if (dotFinance) setElBadge(btn, 'lq-dot-life');
            else setElBadge(btn, null);
          } else if (tab === 'review') {
            setElBadge(btn, dotReview ? 'lq-dot-life' : null);
          } else {
            setElBadge(btn, null);
          }
        });

        document.querySelectorAll('.bd-tab').forEach(btn => {
          const sub = btn.dataset.sub;
          if (sub === 'equip') {
            setElBadge(btn, chestCnt > 0 ? 'lq-badge-chest' : null, chestCnt > 0 ? chestText : '');
          } else if (sub === 'artifacts') {
            setElBadge(btn, relicReady ? 'lq-dot-relic' : null);
          } else if (sub === 'skills') {
            setElBadge(btn, skillReady === 'ap' ? 'lq-dot-ap' : (skillReady === 'sp' ? 'lq-dot-sp' : null));
          } else {
            setElBadge(btn, null);
          }
        });

        document.querySelectorAll('[data-hsub]').forEach(btn => {
          const sub = btn.getAttribute('data-hsub');
          if (sub === 'habits') setElBadge(btn, dotHabits ? 'lq-dot-life' : null);
          else if (sub === 'water_diet') setElBadge(btn, dotWaterDiet ? 'lq-dot-life' : null);
          else if (sub === 'workout') setElBadge(btn, dotWorkout ? 'lq-dot-life' : null);
          else setElBadge(btn, null);
        });
      } catch (_) {}
    }

    function switchTab(tab) {
      if (typeof isFeatureLocked === 'function' && isFeatureLocked(tab)) {
        const gate = FEATURE_GATES[tab];
        showToast(`🔒 完成主線引導第 ${gate.step} 步即可解鎖「${gate.label}」（或點上方全部解鎖）`, 'info');
        return;
      }
      if (currentTab !== tab) playSfx('tab');
      currentTab = tab;
      if (tab === 'habits') markTabSeenToday(`habits_${currentHabitsSubtab || 'habits'}`);
      else if (tab === 'health') markTabSeenToday(`health_${currentHealthSubtab || 'water_diet'}`);
      else if (tab === 'finance') markTabSeenToday('finance');
      else if (tab === 'review') markTabSeenToday('review');
      document.getElementById('page-title').textContent = TAB_TITLES[tab] || 'LifeQuest OS';
      applyHeaderTheme(tab);
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('nav-active-desktop', b.dataset.tab === tab));
      document.querySelectorAll('.mob-nav-btn').forEach(b => {
        const a = b.dataset.tab === tab;
        b.classList.toggle('nav-active-mobile', a); b.classList.toggle('text-slate-400', !a);
      });
      updateIdleTopBar();
      renderCurrentView();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function quickJumpRecord(target) {
      const cfgMap = {
        water:   { tab: 'health', sub: 'water_diet', sel: 'button[onclick="addWater(250)"]' },
        diet:    { tab: 'health', sub: 'water_diet', sel: 'form[onsubmit="addMeal(event)"]', focus: '#meal-content' },
        weight:  { tab: 'health', sub: 'water_diet', sel: 'form[onsubmit="addWeight(event)"]', focus: '#weight-kg' },
        workout: { tab: 'health', sub: 'workout',    sel: 'form[onsubmit="addWorkout(event)"]' },
        habits:  { tab: 'habits' },
        finance: { tab: 'finance',                   sel: 'form[onsubmit="addTransaction(event)"]' }
      };
      const cfg = cfgMap[target];
      if (!cfg) return;
      if (typeof isFeatureLocked === 'function' && isFeatureLocked(cfg.tab)) {
        const gate = FEATURE_GATES[cfg.tab];
        showToast(`🔒 完成主線引導第 ${gate.step} 步即可解鎖「${gate.label}」（或點上方全部解鎖）`, 'info');
        return;
      }
      if (cfg.tab === 'health' && cfg.sub) currentHealthSubtab = cfg.sub;
      switchTab(cfg.tab);
      if (cfg.sel) {
        setTimeout(() => {
          const el = document.querySelector(cfg.sel);
          if (!el) return;
          const card = el.closest('.glass-card') || el;
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.classList.add('ring-2', 'ring-cyan-400/70', 'transition');
          setTimeout(() => card.classList.remove('ring-2', 'ring-cyan-400/70'), 1400);
          if (cfg.focus) {
            const inp = document.querySelector(cfg.focus);
            if (inp && typeof inp.focus === 'function') {
              try { inp.focus({ preventScroll: true }); } catch (_) { inp.focus(); }
            }
          }
        }, 60);
      }
    }

    function renderCurrentView() {
      invalidatePerfCaches();
      checkAutoClaimRewards();
      destroyCharts();
      const root = document.getElementById('main-content');
      if (currentTab === 'battle') renderBattleView(root);
      else if (currentTab === 'dashboard') renderDashboard(root);
      else if (currentTab === 'habits') renderHabits(root);
      else if (currentTab === 'health') renderHealth(root);
      else if (currentTab === 'finance') renderFinance(root);
      else if (currentTab === 'review') renderReview(root);
      else if (currentTab === 'codex') renderCodex(root);
      if (typeof checkOnboardingProgress === 'function') checkOnboardingProgress(true);
      if (typeof updateOnboardingUI === 'function') updateOnboardingUI();
      if (typeof isMainGuideActive === 'function' && isMainGuideActive() && Number(state.onboarding.mainStep || 1) === 1 && !((state.onboarding.flags || {}).welcomed)) {
        setTimeout(() => { if (typeof openWelcomeOnboardingModal === 'function') openWelcomeOnboardingModal(); }, 180);
      }
      if (window.lucide) lucide.createIcons();
      if (typeof updateNavBadges === 'function') updateNavBadges();
    }

