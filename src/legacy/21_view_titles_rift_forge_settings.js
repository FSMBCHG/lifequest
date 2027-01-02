    // =========================================================================
    // 12. TITLES, SOCIAL FLEX CARD PNG & LOCAL BACKUP
    // =========================================================================
    let titlesModalTab = 'discipline';
    let achCatFilter = '全部';
    function setTitlesModalTab(tab) { titlesModalTab = tab; openProfileHubModal(tab); }
    function setAchCatFilter(cat) { achCatFilter = cat; openProfileHubModal('achievements'); }
    function openTitlesAndFlexModal(tab = null) {
      if (tab === 'discipline' || tab === 'titles' || tab === 'achievements' || tab === 'smart') {
        openProfileHubModal(tab);
        return;
      }
      openProfileHubModal(titlesModalTab === 'discipline' ? 'titles' : titlesModalTab);
    }
    function openProfileHubModal(tab = null) {
      checkTitleUnlocks();
      const p = state.player, g = state.game, t = getEquippedTitleObj();
      const achSum = getAchievementBonusSummary();
      const { totalClaimable, byId } = getClaimableAchievements();
      const pendingDisc = typeof getPendingDisciplineMilestones === 'function' ? getPendingDisciplineMilestones() : { count: 0 };
      const heatInfo = typeof getDisciplineEngineHeat === 'function' ? getDisciplineEngineHeat() : { needsWarning: false, heatPct: 100 };
      if (tab === 'smart') {
        if (pendingDisc.count > 0 || heatInfo.needsWarning) titlesModalTab = 'discipline';
        else if (totalClaimable > 0) titlesModalTab = 'achievements';
        else titlesModalTab = 'discipline';
      } else if (tab === 'discipline' || tab === 'titles' || tab === 'achievements') {
        titlesModalTab = tab;
      } else if (titlesModalTab !== 'discipline' && titlesModalTab !== 'titles' && titlesModalTab !== 'achievements') {
        titlesModalTab = 'discipline';
      }
      const achPct = achSum.totalTiers > 0 ? Math.round((achSum.unlockedTiers / achSum.totalTiers) * 100) : 0;
      const achCats = ['全部', '賽博戰場', '收藏與養成', '習慣與健康', '理財與自律'];
      const filteredAch = (achCatFilter === '全部' ? ACHIEVEMENTS_CATALOG : ACHIEVEMENTS_CATALOG.filter(a => a.cat === achCatFilter))
        .slice()
        .sort((a, b) => ((byId[b.id] ? 1 : 0) - (byId[a.id] ? 1 : 0)));

      const discTabBadge = pendingDisc.count > 0
        ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-400 text-obsidian-950 text-[9px] font-extrabold leading-none">待領 ${pendingDisc.count}</span>`
        : (heatInfo.needsWarning
          ? `<span class="px-1.5 py-0.5 rounded-full ${heatInfo.heat < 1.0 ? 'bg-rose-500 text-white' : 'bg-amber-400 text-obsidian-950'} text-[9px] font-extrabold leading-none animate-pulse">${heatInfo.heat < 1.0 ? `${heatInfo.heatPct}%` : '⚠️'}</span>`
          : '');
      const tabsHtml = `
        <div class="flex gap-1 p-1 rounded-xl bg-obsidian-950/90 border border-slate-800 mb-3">
          <button type="button" onclick="setTitlesModalTab('discipline')" class="flex-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 whitespace-nowrap ${titlesModalTab === 'discipline' ? 'bg-emerald-500 text-obsidian-950' : 'text-slate-400 hover:text-white'}">
            <span>自律等級</span>
            ${discTabBadge}
          </button>
          <button type="button" onclick="setTitlesModalTab('titles')" class="flex-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 whitespace-nowrap ${titlesModalTab === 'titles' ? 'bg-amber-500 text-obsidian-950' : 'text-slate-400 hover:text-white'}">
            <span>稱號炫耀</span>
          </button>
          <button type="button" onclick="setTitlesModalTab('achievements')" class="flex-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 whitespace-nowrap ${titlesModalTab === 'achievements' ? 'bg-cyan-500 text-obsidian-950' : 'text-slate-400 hover:text-white'}">
            <span>成就</span>
            <span class="hidden sm:inline font-mono text-[10px] opacity-85">(${achSum.unlockedTiers}/${achSum.totalTiers})</span>
            ${totalClaimable > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-400 text-obsidian-950 text-[9px] font-extrabold leading-none"><span class="hidden sm:inline">待領 </span>${totalClaimable}</span>` : ''}
          </button>
        </div>
      `;

      let bodyHtml = '';
      if (titlesModalTab === 'discipline') {
        bodyHtml = typeof renderDisciplineHubBodyHtml === 'function' ? renderDisciplineHubBodyHtml() : '';
      } else if (titlesModalTab === 'titles') {
        bodyHtml = `
          <div class="p-3.5 rounded-xl bg-gradient-to-br from-obsidian-950 via-indigo-950/70 to-purple-950/60 border border-amber-500/35 mb-4">
            <div class="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
              <div class="flex items-center gap-2 flex-wrap"><input type="text" value="${esc(p.name)}" onchange="updatePlayerName(this.value)" class="w-28 px-2 py-1 rounded-lg bg-black/40 border border-slate-700 text-sm font-bold text-white" /><span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">${esc(t.name)}</span>${(() => { const dR = ensureDisciplineState().rank, dT = getDisciplineTierInfo(dR); return `<span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${dT.cls}">${dT.badge} 自律 Lv.${dR}【${dT.name}】</span>`; })()}</div>
              <span class="text-xs font-mono text-cyan-300">最高第 ${g.maxStage} 關</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center text-[11px] mb-3">
              <div class="p-1.5 rounded bg-black/30"><div class="text-slate-400">武士攻速</div><div class="font-bold text-cyan-300">${getSamuraiAps().toFixed(2)}/s</div></div>
              <div class="p-1.5 rounded bg-black/30"><div class="text-slate-400">總 DPS</div><div class="font-bold text-emerald-300">${fmtNum(getTotalCombinedDps())}/s</div></div>
              <div class="p-1.5 rounded bg-black/30"><div class="text-slate-400">聖物收藏</div><div class="font-bold text-purple-300">${getOwnedArtifactCount()}/${ARTIFACT_CATALOG.length}</div></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="downloadFlexCardPNG()" class="py-2 rounded-xl bg-amber-500 text-obsidian-950 font-bold text-xs">下載炫耀圖卡 PNG</button>
              <button onclick="copyFlexText()" class="py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs">複製戰績文案</button>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 text-[11px] mb-2">
            <div class="flex flex-wrap gap-1">
              ${['ALL', 'SSR', 'S', 'A', 'B', 'C'].map(tr => `<button onclick="setTitleTierFilter('${tr}')" class="px-2 py-0.5 rounded-lg font-bold transition ${titleTierFilter === tr ? 'bg-cyan-500 text-obsidian-950' : 'bg-slate-800/80 text-slate-400 hover:text-white'}">${tr === 'ALL' ? '全部' : tr}</button>`).join('')}
            </div>
            <span class="font-mono text-slate-400 shrink-0">${p.unlockedTitles.length}/${TITLES_CATALOG.length}</span>
          </div>
          <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
            ${TITLES_CATALOG
              .filter(tl => titleTierFilter === 'ALL' || tl.tier === titleTierFilter)
              .slice()
              .sort((a, b) => ((TITLE_TIERS[b.tier]?.rank || 0) - (TITLE_TIERS[a.tier]?.rank || 0)))
              .map(tl => {
                const unl = p.unlockedTitles.includes(tl.id), eq = p.equippedTitle === tl.id;
                const tm = TITLE_TIERS[tl.tier] || TITLE_TIERS.C;
                const cardCls = unl ? (tm.card || 'bg-obsidian-950/80 border-slate-800') : 'bg-obsidian-950/30 border-slate-800/40 opacity-50';
                return `<div class="p-2.5 rounded-xl border flex justify-between items-center gap-2 transition ${cardCls} ${eq ? 'ring-1 ring-amber-300/80' : ''}">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="text-[10px] px-1.5 py-0.5 rounded font-extrabold ${tm.badge}">${tm.label}</span>
                      <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-300">${tl.group}</span>
                      <span class="text-sm ${unl ? tm.fx : 'text-slate-400 font-bold'}">${tl.tier === 'SSR' && unl ? '✦ ' : tl.tier === 'S' && unl ? '◈ ' : ''}${esc(tl.name)}</span>
                    </div>
                    <div class="text-[11px] text-slate-400 mt-0.5">${esc(tl.desc)}</div>
                  </div>
                  ${unl ? `<button onclick="equipTitle('${tl.id}')" class="px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 transition ${eq ? 'bg-amber-400 text-obsidian-950 shadow' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}">${eq ? '已裝備' : '裝備'}</button>` : `<span class="text-[11px] text-slate-500 shrink-0">未解鎖</span>`}
                </div>`;
              }).join('')}
          </div>
        `;
      } else {
        const achMap = ensureAchievementsState().unlocked;
        bodyHtml = `
          <div class="p-3.5 rounded-xl bg-obsidian-950/90 border border-cyan-500/35 mb-3">
            <div class="flex items-center justify-between text-xs mb-1.5">
              <span class="font-bold text-cyan-200">成就已領進度</span>
              <span class="font-mono text-white font-bold">${achSum.unlockedTiers} / ${achSum.totalTiers} 階 (${achPct}%)</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-2.5">
              <div class="h-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all" style="width:${achPct}%"></div>
            </div>
            <div class="grid grid-cols-2 gap-2 text-[11px]">
              <div class="px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-400/30 flex justify-between"><span class="text-rose-200">全隊傷害</span><span class="font-mono font-bold text-rose-300">+${achSum.dmgTiers * 2}%</span></div>
              <div class="px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/30 flex justify-between"><span class="text-amber-200">金幣掉落</span><span class="font-mono font-bold text-amber-300">+${achSum.goldTiers * 2}%</span></div>
            </div>
            ${totalClaimable > 0 ? `<button onclick="claimAllAchievements()" class="w-full mt-2.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-obsidian-950 font-extrabold text-xs transition shadow-lg">✨ 一鍵領取全部成就獎勵 (${totalClaimable} 階)</button>` : ''}
          </div>
          <div class="flex flex-wrap gap-1.5 mb-2.5">
            ${achCats.map(c => `<button onclick="setAchCatFilter('${c}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold ${achCatFilter === c ? 'bg-cyan-500 text-obsidian-950' : 'bg-slate-800/80 text-slate-400 hover:text-white'}">${c}</button>`).join('')}
          </div>
          <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
            ${filteredAch.map(a => {
              const curVal = a.progress(state);
              const done = Number(achMap[a.id] || 0);
              const claimInfo = byId[a.id];
              const readyCount = claimInfo ? claimInfo.readyCount : 0;
              const isMax = done >= a.tiers.length;
              const displayIdx = readyCount > 0 ? done : (isMax ? a.tiers.length - 1 : done);
              const targetTier = a.tiers[displayIdx];
              const pct = (isMax || readyCount > 0) ? 100 : Math.min(100, Math.round((curVal / Math.max(1, targetTier.target)) * 100));
              const badgeIdx = readyCount > 0 ? (done + readyCount - 1) : (isMax ? a.tiers.length - 1 : Math.max(0, done - 1));
              const badgeStyle = (done > 0 || readyCount > 0) ? ACH_TIER_STYLES[Math.min(badgeIdx, ACH_TIER_STYLES.length - 1)] : { label: '未達成', cls: 'bg-slate-800 border-slate-700 text-slate-400' };
              const bonusLabel = a.bonusType === 'dmg' ? '傷+2%/階' : '金+2%/階';

              let pendingChests = 0, pendingRelics = 0, pendingSp = 0, pendingAp = 0;
              for (let k = done; k < done + readyCount; k++) {
                const rt = a.tiers[k];
                if (rt.chests) pendingChests += rt.chests;
                if (rt.relics) pendingRelics += rt.relics;
                if (rt.sp) pendingSp += rt.sp;
                if (rt.ap) pendingAp += rt.ap;
              }
              const pendingRewardStr = formatAchRewardText({ chests: pendingChests, relics: pendingRelics, sp: pendingSp, ap: pendingAp });

              return `
                <div class="p-2.5 rounded-xl border ${readyCount > 0 ? 'bg-amber-500/10 border-amber-400/70' : isMax ? 'bg-cyan-500/10 border-cyan-400/50' : done > 0 ? 'bg-obsidian-950/80 border-slate-700' : 'bg-obsidian-950/50 border-slate-800/70'}">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${badgeStyle.cls}">${badgeStyle.label}</span>
                      <span class="font-bold text-xs text-white truncate">${esc(a.name)}</span>
                      <span class="text-[10px] text-slate-500 shrink-0">${done}/${a.tiers.length}</span>
                    </div>
                    <span class="text-[10px] font-semibold ${a.bonusType === 'dmg' ? 'text-rose-300' : 'text-amber-300'} shrink-0">${bonusLabel}</span>
                  </div>
                  <div class="text-[10px] ${readyCount > 0 ? 'text-amber-200 font-semibold' : 'text-slate-400'} mt-0.5">${readyCount > 0 ? `已達成：${esc(a.desc)}（達 ${fmtNum(curVal)} ${esc(a.unit)}）` : esc(a.desc)}</div>
                  <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-1.5">
                    <div class="h-full ${readyCount > 0 ? 'bg-amber-400' : isMax ? 'bg-cyan-400' : 'bg-indigo-400'}" style="width:${pct}%"></div>
                  </div>
                  <div class="flex justify-between items-center gap-2 text-[10px] mt-1.5">
                    <span class="font-mono text-slate-300">${fmtNum(curVal)} / ${fmtNum(targetTier.target)} ${esc(a.unit)}</span>
                    ${readyCount > 0
                      ? `<button onclick="claimAchievement('${a.id}')" class="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-obsidian-950 font-extrabold text-[10px] shrink-0">領取 ${pendingRewardStr}${readyCount > 1 ? ` (${readyCount}階)` : ''}</button>`
                      : `<span class="${isMax ? 'text-cyan-300 font-bold' : 'text-amber-300/90'}">${isMax ? '已完成全部階級' : `下一階：${formatAchRewardText(targetTier)}`}</span>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      openModal(`
        <div class="flex justify-between items-center mb-3"><h3 class="text-lg font-bold text-white">個人中樞</h3><button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white" aria-label="關閉"><i data-lucide="x" class="w-5 h-5"></i></button></div>
        ${tabsHtml}
        ${bodyHtml}
      `);
    }

    // ---- Weekly Boss Rush (60s Extreme Challenge) ----
    function getIsoWeekKey() {
      const d = new Date();
      const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const dayNum = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
      return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
    }
    function ensureBossRushState() {
      const wk = getIsoWeekKey();
      if (!state.game.bossRush || typeof state.game.bossRush !== 'object') {
        state.game.bossRush = { weekKey: wk, bestDamage: 0, bestTier: 0, allTimeBestDamage: 0, allTimeBestTier: 0, claimedTier: 0 };
      }
      const br = state.game.bossRush;
      if (typeof br.allTimeBestTier !== 'number' || !isFinite(br.allTimeBestTier)) {
        br.allTimeBestTier = Math.max(0, Math.floor(Number(br.bestTier || 0)));
      }
      br.allTimeBestTier = Math.max(br.allTimeBestTier || 0, Math.floor(Number(br.bestTier || 0)));
      if (br.weekKey !== wk) {
        br.weekKey = wk;
        br.bestDamage = 0;
        br.bestTier = 0;
        br.claimedTier = 0;
      }
      return br;
    }
    const BOSS_RUSH_TIERS = [
      {
        tier: 1, dmg: 5e15, chests: 3, prestigeMult: 3, sp: 4, dustBase: 40, label: 'T1 新星處刑者',
        color: '#22D3EE', glow: 'rgba(34,211,238,0.34)',
        sprite: {
          name: '新星處刑者・零式',
          palette: { '1': '#0F172A', '2': '#334155', '3': '#22D3EE', '4': '#67E8F9', '5': '#E2E8F0', '6': '#3B82F6' },
          grid: [
            '....111111....',
            '...12333321...',
            '..1234444321..',
            '.112231132211.',
            '15612222221651',
            '15611233211651',
            '15122544522151',
            '.112223322211.',
            '..1221221221..',
            '..1212222121..',
            '..151.11.151..',
            '..11..11..11..',
            '.131......131.',
            '.111......111.'
          ]
        }
      },
      {
        tier: 2, dmg: 2e25, chests: 6, prestigeMult: 7, sp: 8, dustBase: 90, label: 'T2 深淵影刃・夜叉',
        color: '#F43F5E', glow: 'rgba(244,63,94,0.38)',
        sprite: {
          name: '深淵影刃・夜叉',
          palette: { '1': '#18050A', '2': '#4C0519', '3': '#9F1239', '4': '#FB7185', '5': '#FFFFFF', '6': '#FACC15' },
          grid: [
            '11..........11',
            '141..1111..141',
            '.131122221131.',
            '.122333333221.',
            '12234622643221',
            '12234522543221',
            '.122233332221.',
            '14122211222141',
            '14212344321241',
            '.111224422111.',
            '...12122121...',
            '..121.11.121..',
            '..131....131..',
            '..11......11..'
          ]
        }
      },
      {
        tier: 3, dmg: 5e40, chests: 10, prestigeMult: 12, sp: 14, dustBase: 180, label: 'T3 修羅炎核・阿修羅',
        color: '#F97316', glow: 'rgba(249,115,22,0.40)',
        sprite: {
          name: '修羅炎核・阿修羅',
          palette: { '1': '#1C0D05', '2': '#7C2D12', '3': '#EA580C', '4': '#FBBF24', '5': '#FEF08A', '6': '#DC2626' },
          grid: [
            '..41.1441.14..',
            '.143114411341.',
            '14322233222341',
            '13226522562231',
            '12226622662221',
            '.122233332221.',
            '14321244212341',
            '15422455422451',
            '14322244222341',
            '.122222222221.',
            '..1231221321..',
            '..121.11.121..',
            '.1431....1341.',
            '.1111....1111.'
          ]
        }
      },
      {
        tier: 4, dmg: 2e56, chests: 15, prestigeMult: 20, sp: 22, dustBase: 320, label: 'T4 星界審判・熾天使',
        color: '#C084FC', glow: 'rgba(192,132,252,0.40)',
        sprite: {
          name: '星界審判・熾天使',
          palette: { '1': '#140826', '2': '#581C87', '3': '#9333EA', '4': '#D8B4FE', '5': '#FFFFFF', '6': '#22D3EE' },
          grid: [
            '11..145541..11',
            '1411.1441.1141',
            '15431233213451',
            '15432266223451',
            '14332655623341',
            '.143226622341.',
            '..1322332231..',
            '.143215512341.',
            '15422544522451',
            '14212244221241',
            '.11.123321.11.',
            '....12..21....',
            '...141..141...',
            '...11....11...'
          ]
        }
      },
      {
        tier: 5, dmg: 1e73, chests: 25, prestigeMult: 35, sp: 35, dustBase: 520, label: 'T5 終焉吞星者・歐米茄',
        color: '#FBBF24', glow: 'rgba(251,191,36,0.45)',
        sprite: {
          name: '終焉吞星者・歐米茄',
          palette: { '1': '#0B0614', '2': '#4A044E', '3': '#DB2777', '4': '#FBBF24', '5': '#FFFFFF', '6': '#38BDF8' },
          grid: [
            '451..4554..154',
            '14311455411341',
            '14322344322341',
            '.123265562321.',
            '14232255223241',
            '15322233222351',
            '14321644612341',
            '14226544562241',
            '.122234432221.',
            '14312233221341',
            '15412122121451',
            '.11.12..21.11.',
            '...145..541...',
            '...111..111...'
          ]
        }
      }
    ];
    const BOSS_RUSH_EX_MAX = 21;
    const BOSS_RUSH_EX_THEMES = [
      { prefix: '破界處刑者・零式', color: '#38BDF8', glow: 'rgba(56,189,248,0.45)' },
      { prefix: '混沌影刃・夜叉',   color: '#FB7185', glow: 'rgba(251,113,133,0.48)' },
      { prefix: '超新星炎核・阿修羅', color: '#FBBF24', glow: 'rgba(251,191,36,0.48)' },
      { prefix: '虛空審判・熾天使', color: '#E879F9', glow: 'rgba(232,121,249,0.48)' },
      { prefix: '奇點吞星者・歐米茄', color: '#FDE047', glow: 'rgba(253,224,71,0.52)' }
    ];
    let _brTimerId = null;

    function formatBossRushTierTag(tier) {
      const t = Math.floor(Number(tier) || 0);
      if (t <= 0) return '尚未突破';
      if (t <= 5) return `T${t}`;
      return `EX-${t - 5}`;
    }

    function getBossRushTierObj(tier) {
      const t = Math.max(1, Math.floor(Number(tier) || 1));
      if (t <= 5) return BOSS_RUSH_TIERS[t - 1];
      const exIdx = Math.min(BOSS_RUSH_EX_MAX, t - 5);
      const cycle = (exIdx - 1) % BOSS_RUSH_TIERS.length;
      const baseRef = BOSS_RUSH_TIERS[cycle];
      const theme = BOSS_RUSH_EX_THEMES[cycle];
      const shortLabel = `EX-${exIdx}`;
      const fullName = `${shortLabel} ${theme.prefix}`;
      return {
        tier: 5 + exIdx,
        exIndex: exIdx,
        isEx: true,
        dmg: Math.pow(10, 73 + exIdx * 10),
        chests: 10,
        prestigeMult: 20,
        sp: 0,
        dustBase: 260 + exIdx * 40,
        coresBase: 6 + exIdx * 2,
        shortLabel,
        label: fullName,
        color: theme.color,
        glow: theme.glow,
        sprite: Object.assign({}, baseRef.sprite, { name: fullName })
      };
    }

    function getBossRushReachedTierForDamage(dmg) {
      const d = Number(dmg) || 0;
      if (!(d > 0) || !isFinite(d)) return 0;
      let highest = 0;
      for (let i = 0; i < BOSS_RUSH_TIERS.length; i++) {
        if (d >= BOSS_RUSH_TIERS[i].dmg) highest = BOSS_RUSH_TIERS[i].tier;
      }
      if (highest === 5 && d >= 1e83 * (1 - 1e-12)) {
        let ex = Math.min(BOSS_RUSH_EX_MAX, Math.floor((Math.log10(d) - 73 + 1e-9) / 10));
        while (ex > 0 && d < Math.pow(10, 73 + ex * 10) * (1 - 1e-12)) ex--;
        highest = 5 + Math.max(0, ex);
      }
      return highest;
    }

    function getCurrentBossRushSpriteObj() {
      const reached = getBossRushReachedTierForDamage(window._bossRushDamage || 0);
      return getBossRushTierObj(Math.min(5 + BOSS_RUSH_EX_MAX, reached + 1));
    }

    function checkBossRushTierBreak() {
      const highest = getBossRushReachedTierForDamage(window._bossRushDamage || 0);
      if (highest > (window._bossRushReachedTier || 0)) {
        window._bossRushReachedTier = highest;
        const tObj = getBossRushTierObj(highest);
        screenShake = 16;
        hitFlash = 1.0;
        if (typeof playSfx === 'function') playSfx('levelup');
        if (typeof launchConfetti === 'function') launchConfetti();
        const canvas = document.getElementById('battle-canvas');
        if (canvas && currentTab === 'battle') {
          const { w: bw, h: bh } = getBattleBox(canvas);
          shockwaves.push({ x: bw * 0.68, y: bh * 0.45, r: 16, maxR: 160, color: tObj.color, life: 1.0, lineWidth: 6 });
          floatTexts.push({ x: bw * 0.5, y: bh * 0.25, vy: -1.1, text: tObj.isEx ? `⚡ EX-${tObj.exIndex} BREAK!` : `⚡ TIER ${highest} BREAK!`, color: tObj.color, size: 22, life: 1.6, bold: true, source: 'system' });
        }
        showToast(`突破 ${tObj.label}！魔王已進化！`, 'gold');
      }
    }

    function getBossRushTierReward(t) {
      const refStage = Math.max(100, (state.game && state.game.maxStage) || 100);
      const onePrestige = calcPrestigeRelicsForStage(refStage);
      const mult = t.prestigeMult || 1;
      const rawRel = safeMulCap(onePrestige, mult, 1e292);
      const relics = rawRel < 1e15 ? Math.round(rawRel) : rawRel;
      const trialDustMult = typeof getTrialRiftDustMult === 'function' ? getTrialRiftDustMult() : 1;
      const dust = (refStage >= 1000 && t.dustBase)
        ? Math.round(t.dustBase * (typeof getTotalAbyssDustMult === 'function' ? getTotalAbyssDustMult() : 1) * trialDustMult)
        : 0;
      const singUnlock = typeof SINGULARITY_UNLOCK_STAGE !== 'undefined' ? SINGULARITY_UNLOCK_STAGE : 10000;
      const coreYield = typeof getSingularitySummary === 'function' ? (getSingularitySummary().coreYieldMult || 1) : 1;
      const cores = (refStage >= singUnlock && t.coresBase)
        ? Math.max(1, Math.round(t.coresBase * coreYield))
        : 0;
      return {
        chests: t.chests || 0,
        relics,
        sp: t.sp || 0,
        dust,
        cores,
        prestigeMult: mult,
        refStage
      };
    }

    function openBossRushModal() {
      const br = ensureBossRushState();
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('seenBossRush');
      const claimedTier = br.claimedTier || 0;
      const maxTotalTier = 5 + BOSS_RUSH_EX_MAX;
      const exClaimedLabel = claimedTier > 5 ? `本週已領至 EX-${claimedTier - 5}` : '';
      const startExTier = Math.min(maxTotalTier, Math.max(6, claimedTier + 1));
      const exPreviewTiers = [];
      for (let tier = startExTier; tier <= Math.min(maxTotalTier, startExTier + 2); tier++) {
        exPreviewTiers.push(getBossRushTierObj(tier));
      }
      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-extrabold text-white flex items-center gap-2"><span class="text-rose-400">🔥</span> 每週 Boss Rush 極限試煉</h3>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>
          <div class="p-3 rounded-xl bg-obsidian-950/90 border border-rose-500/40 text-xs space-y-1.5">
            <div class="flex justify-between"><span class="text-slate-400">本週期數</span><span class="font-mono text-rose-300 font-bold">${br.weekKey}</span></div>
            <div class="flex justify-between"><span class="text-slate-400">本週最高輸出</span><span class="font-mono text-amber-300 font-bold">${fmtNum(br.bestDamage || 0)}</span></div>
            <div class="flex justify-between"><span class="text-slate-400">歷史巔峰輸出</span><span class="font-mono text-cyan-300 font-bold">${fmtNum(br.allTimeBestDamage || 0)}</span></div>
            <div class="flex justify-between"><span class="text-slate-400">本週最高突破</span><span class="font-mono text-amber-200 font-bold">${formatBossRushTierTag(br.bestTier || 0)}</span></div>
            <div class="flex justify-between"><span class="text-slate-400">歷史最高破界</span><span class="font-mono text-fuchsia-300 font-bold">${formatBossRushTierTag(br.allTimeBestTier || 0)}</span></div>
            <div class="flex justify-between pt-1 border-t border-slate-800/80"><span class="text-slate-400">獎勵基準關卡</span><span class="font-mono text-emerald-300 font-bold">最高第 ${fmtNum(Math.max(100, state.game.maxStage || 100))} 關（1× = ${fmtNum(calcPrestigeRelicsForStage(state.game.maxStage || 100))} 聖物點）</span></div>
          </div>
          <div class="space-y-1.5 max-h-[45vh] overflow-y-auto pr-0.5">
            ${BOSS_RUSH_TIERS.map(t => {
              const hit = (br.bestTier || 0) >= t.tier;
              const claimed = claimedTier >= t.tier;
              const rw = getBossRushTierReward(t);
              return `<div class="p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${claimed ? 'bg-emerald-500/10 border-emerald-400/40' : hit ? 'bg-amber-500/10 border-amber-400/50' : 'bg-obsidian-950/60 border-slate-800'}">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-2.5 h-8 rounded-full shrink-0" style="background:${t.color};box-shadow:0 0 8px ${t.glow}"></span>
                  <div class="min-w-0">
                    <div class="font-bold text-white truncate">${t.label}</div>
                    <div class="text-[10px] text-slate-400 font-mono">門檻 ${fmtNum(t.dmg)} 總傷</div>
                  </div>
                </div>
                <div class="text-right text-[10px] font-bold shrink-0 leading-snug">${claimed ? '<span class="text-emerald-300">本週已領</span>' : `<div class="text-violet-300">${rw.prestigeMult}× 轉生（${fmtNum(rw.relics)} 聖物）</div><div class="text-orange-400">${rw.chests} 寶箱 · <span class="text-indigo-300">+${rw.sp} SP</span>${rw.dust > 0 ? ` · <span class="text-amber-300">✦${fmtNum(rw.dust)}</span>` : ''}</div>`}</div>
              </div>`;
            }).join('')}
            <div class="pt-2 mt-2 border-t border-fuchsia-500/35 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-extrabold text-fuchsia-300">⚡ EX 無盡破界階</span>
                ${exClaimedLabel ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">${exClaimedLabel}</span>` : `<span class="text-[10px] text-slate-400">突破 T5 後自動解鎖</span>`}
              </div>
              <p class="text-[10px] text-slate-400 leading-relaxed">突破 T5 後將持續進化為破界魔王，每階發放動態聖物點、寶箱、星塵與（萬關後）星金核（不額外發放 SP）。</p>
              ${exPreviewTiers.map(t => {
                const claimed = claimedTier >= t.tier;
                const hit = (br.bestTier || 0) >= t.tier;
                const rw = getBossRushTierReward(t);
                return `<div class="p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${claimed ? 'bg-emerald-500/10 border-emerald-400/40' : hit ? 'bg-fuchsia-500/15 border-fuchsia-400/50' : 'bg-obsidian-950/60 border-fuchsia-900/60'}">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-2.5 h-8 rounded-full shrink-0" style="background:${t.color};box-shadow:0 0 8px ${t.glow}"></span>
                    <div class="min-w-0">
                      <div class="font-bold text-white truncate">${t.label}</div>
                      <div class="text-[10px] text-slate-400 font-mono">門檻 ${fmtNum(t.dmg)} 總傷</div>
                    </div>
                  </div>
                  <div class="text-right text-[10px] font-bold shrink-0 leading-snug">${claimed ? '<span class="text-emerald-300">本週已領</span>' : `<div class="text-violet-300">${rw.prestigeMult}× 轉生（${fmtNum(rw.relics)} 聖物）</div><div class="text-orange-400">${rw.chests} 寶箱${rw.dust > 0 ? ` · <span class="text-amber-300">✦${fmtNum(rw.dust)}</span>` : ''}${rw.cores > 0 ? ` · <span class="text-yellow-300">🪙${fmtNum(rw.cores)}</span>` : ''}</div>`}</div>
                </div>`;
              }).join('')}
            </div>
          </div>
          <p class="text-[11px] text-slate-400 leading-relaxed">點擊開始後直接接管主戰場進行 60 秒決戰！突破階段會進化成下一隻專屬巨型魔王（不影響主線推關進度），支援主動技與連攜爆發。</p>
          ${(() => {
            const dpsOk = typeof isEquipPresetMatched === 'function' ? isEquipPresetMatched('dps') : true;
            return dpsOk
              ? `<div class="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 flex items-center gap-1.5"><span>✓ 已穿戴【⚔️ 輸出】套裝</span></div>`
              : `<div class="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-400/40 flex items-center justify-between gap-2">
                  <span class="text-[11px] font-semibold text-rose-200">目前非輸出預設組，建議切換以衝刺最高傷害</span>
                  <button type="button" onclick="applyEquipPreset('dps', { silent: true }); openBossRushModal();" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold shrink-0 transition">⚔️ 一鍵切輸出套</button>
                </div>`;
          })()}
          <button onclick="startBossRush()" class="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 via-orange-500 to-amber-400 hover:from-rose-500 hover:to-amber-300 text-white font-extrabold text-sm shadow-lg transition">🔥 接管戰場・開始 60 秒挑戰</button>
        </div>
      `);
    }

    function startBossRush() {
      if (window._abyssRiftActive && typeof finishAbyssRift === 'function') finishAbyssRift(false);
      if (_brTimerId) { clearInterval(_brTimerId); _brTimerId = null; }
      closeModal();
      window._bossRushActive = true;
      window._bossRushDamage = 0;
      window._bossRushRemain = 60.0;
      window._bossRushReachedTier = 0;
      if (currentTab !== 'battle') switchTab('battle');
      else renderCurrentView();
      screenShake = 10;
      if (typeof playSfx === 'function') playSfx('crit', { forceAccent: true });
      showToast('🔥 Boss Rush 開始！60 秒全力輸出！', 'gold');
      _brTimerId = setInterval(() => {
        if (!window._bossRushActive) return;
        window._bossRushRemain = Math.max(0, (window._bossRushRemain || 0) - 0.1);
        if (window._bossRushRemain <= 0) finishBossRush();
      }, 100);
    }

    function finishBossRush() {
      if (_brTimerId) { clearInterval(_brTimerId); _brTimerId = null; }
      const wasActive = !!window._bossRushActive;
      window._bossRushActive = false;
      const total = Math.max(0, window._bossRushDamage || 0);
      const br = ensureBossRushState();
      const prevAllTime = br.allTimeBestDamage || 0;
      const isNewRecord = total > prevAllTime && total > 0;
      if (total > (br.bestDamage || 0)) br.bestDamage = total;
      if (total > prevAllTime) br.allTimeBestDamage = total;
      const reachedTier = getBossRushReachedTierForDamage(total);
      let addChests = 0, addRelics = 0, addSp = 0, addDust = 0, addCores = 0;
      for (let tier = Math.max(1, (br.claimedTier || 0) + 1); tier <= reachedTier; tier++) {
        const tObj = getBossRushTierObj(tier);
        const rw = getBossRushTierReward(tObj);
        addChests += rw.chests;
        addRelics = safeClampNum(addRelics + rw.relics, 1e292);
        addSp += rw.sp;
        addDust += rw.dust || 0;
        addCores += rw.cores || 0;
        br.claimedTier = tier;
      }
      if (reachedTier > (br.bestTier || 0)) br.bestTier = reachedTier;
      if (reachedTier > (br.allTimeBestTier || 0)) br.allTimeBestTier = reachedTier;
      if (addChests > 0) state.game.chests = (state.game.chests || 0) + addChests;
      if (addRelics > 0) state.game.relics = safeClampNum((state.game.relics || 0) + addRelics, 1e292);
      if (addSp > 0) state.game.skillPointsEarned = (state.game.skillPointsEarned || 0) + addSp;
      if (addDust > 0) state.game.abyssDust = (state.game.abyssDust || 0) + addDust;
      if (addCores > 0 && typeof ensureSingularityState === 'function') {
        const sg = ensureSingularityState();
        sg.cores += addCores;
        sg.totalSmeltedCores += addCores;
      }
      if (typeof checkTitleUnlocks === 'function') checkTitleUnlocks();
      saveState();
      if (wasActive && currentTab === 'battle') renderCurrentView();
      updateHUD();
      if (reachedTier > 0 && typeof playSfx === 'function') playSfx('levelup');
      if (reachedTier > 0 && typeof launchConfetti === 'function') launchConfetti();
      const reachedObj = reachedTier > 0 ? getBossRushTierObj(reachedTier) : null;
      openModal(`
        <div class="text-center space-y-3.5 py-2">
          <div class="text-4xl">${isNewRecord ? '👑' : '🔥'}</div>
          <div>
            <h3 class="text-xl font-extrabold text-white">Boss Rush 結算！</h3>
            ${isNewRecord ? `<span class="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/60 text-amber-300 text-[10px] font-extrabold tracking-wide">NEW RECORD 歷史新高！</span>` : ''}
          </div>
          <div class="p-3.5 rounded-2xl bg-obsidian-950/90 border border-amber-400/50 space-y-1">
            <div class="text-[11px] text-slate-400">本次 60 秒總傷害</div>
            <div class="text-3xl font-black font-mono text-amber-300">${fmtNum(total)}</div>
            <div class="text-xs font-bold mt-1" style="color:${reachedObj ? reachedObj.color : '#94A3B8'}">${reachedObj ? `突破 ${reachedObj.label}！` : '再強化武士與英雄即可突破 T1！'}</div>
            <div class="text-[10px] text-slate-500 pt-1">本週最高 ${fmtNum(br.bestDamage || 0)} · 歷史巔峰 ${fmtNum(br.allTimeBestDamage || 0)} · 歷史最高突破 ${formatBossRushTierTag(br.allTimeBestTier || 0)}</div>
          </div>
          ${(addChests > 0 || addRelics > 0 || addSp > 0 || addDust > 0 || addCores > 0) ? `<div class="flex flex-wrap justify-center gap-2 text-xs font-bold"><span class="px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/50 text-orange-200">+${addChests} 裝備寶箱</span><span class="px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/50 text-violet-300">+${fmtNum(addRelics)} 聖物點</span>${addSp > 0 ? `<span class="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/50 text-indigo-200">+${addSp} SP</span>` : ''}${addDust > 0 ? `<span class="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200">✦ +${fmtNum(addDust)} 虛空星塵</span>` : ''}${addCores > 0 ? `<span class="px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-400/50 text-yellow-200">🪙 +${fmtNum(addCores)} 星金核</span>` : ''}</div>` : ''}
          <div class="grid grid-cols-2 gap-2">
            <button onclick="openProfileHubModal('titles')" class="py-2.5 rounded-xl bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-400/50 text-cyan-200 font-bold text-xs">炫耀卡</button>
            <button onclick="openBossRushModal()" class="py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-obsidian-950 font-extrabold text-xs">返回試煉</button>
          </div>
        </div>
      `);
    }

    // =========================================================================
    // 14. ABYSSAL RIFT (DAILY RANDOM AFFIXES) & EQUIPMENT OVERLIMIT / REFORGE
    // =========================================================================
    const ABYSS_RIFT_UNLOCK_STAGE = 1000;
    const EQUIP_REFORGE_UNLOCK_STAGE = 3000;
    const EQUIP_OVERLIMIT_COSTS = [40, 85, 150, 240, 360];
    const EQUIP_REFORGE_COST = 25;
    const EQUIP_REFORGE_PITY = 8;
    const EQUIP_REFORGE_SSR_PITY = 20;

    const ABYSS_BOONS = [
      { id: 'plasma_res',  name: '電漿共鳴', desc: '裂隙內武士斬擊傷害大幅提升', tag: '武士強化' },
      { id: 'astral_cmd',  name: '星界號令', desc: '裂隙內全體英雄總 DPS 大幅提升', tag: '英雄強化' },
      { id: 'time_fract',  name: '時空裂解', desc: '裂隙內主動技能冷卻額外縮短', tag: '技能速轉' },
      { id: 'fatal_sight', name: '致命洞悉', desc: '裂隙內暴擊傷害大幅強化', tag: '暴傷爆發' },
      { id: 'life_echo',   name: '自律迴響', desc: '依今日已完成的生活紀錄提供裂隙額外增傷', tag: '生活加速' }
    ];

    const ABYSS_CURSES = [
      { id: 'heavy_armor', name: '厚重裝甲', desc: '深淵魔王具備減傷裝甲，考驗破防與爆發', tag: '減傷壓制' },
      { id: 'mana_drain',  name: '魔力枯竭', desc: '裂隙內魔力自然回復速度減半', tag: '回魔受限' },
      { id: 'time_warp',   name: '時間壓縮', desc: '決戰時間縮短，但命中傷害獲得增幅補償', tag: '極速決戰' },
      { id: 'frenzy_jam',  name: '狂躁干擾', desc: '裂隙內暴擊率上限暫時下修', tag: '暴率干擾' },
      { id: 'titan_press', name: '巨像威壓', desc: '開戰初期輸出受壓抑，後段轉為反擊爆發', tag: '後段反擊' }
    ];

    const EQUIP_AFFIX_POOL = [
      { key: 'allFinalDmg',      min: 12, max: 45, dec: 0 },
      { key: 'samuraiFinalDmg',  min: 18, max: 60, dec: 0 },
      { key: 'heroFinalDmg',     min: 18, max: 60, dec: 0 },
      { key: 'bossFinalDmg',     min: 18, max: 62, dec: 0 },
      { key: 'critFinalDmg',     min: 15, max: 52, dec: 0 },
      { key: 'goldFinalMult',    min: 22, max: 80, dec: 0 },
      { key: 'relicFinalMult',   min: 14, max: 50, dec: 0 },
      { key: 'offlineFinalMult', min: 22, max: 80, dec: 0 }
    ];

    const EQUIP_TRAIT_POOL = [
      { key: 'trait_execute',          min: 15,  max: 50,  dec: 0 },
      { key: 'trait_thunder',          min: 18,  max: 58,  dec: 0 },
      { key: 'trait_astral_echo',      min: 2.5, max: 8.0, dec: 1 },
      { key: 'trait_boss_breaker',     min: 18,  max: 60,  dec: 0 },
      { key: 'trait_legion_volley',    min: 18,  max: 60,  dec: 0 },
      { key: 'trait_gold_singularity', min: 22,  max: 75,  dec: 0 },
      { key: 'trait_relic_core',       min: 14,  max: 52,  dec: 0 },
      { key: 'trait_warp_surge',       min: 20,  max: 70,  dec: 0 }
    ];

    let _abyssTimerId = null;
    window._pendingReforge = null; // { itemId, slot: 'affix'|'trait', oldEntry, newEntry }

    function ensureAbyssState() {
      if (!state.game) return { bestTier: 0, dayKey: '', dayBestTier: 0, dayClaimed: false, totalClears: 0 };
      if (typeof state.game.abyssDust !== 'number' || !isFinite(state.game.abyssDust)) state.game.abyssDust = 0;
      if (!state.game.abyssRift || typeof state.game.abyssRift !== 'object') {
        state.game.abyssRift = { bestTier: 0, dayKey: '', dayBestTier: 0, dayClaimed: false, totalClears: 0 };
      }
      if (!state.game.equipOverlimit || typeof state.game.equipOverlimit !== 'object') state.game.equipOverlimit = {};
      if (!state.game.equipAffix || typeof state.game.equipAffix !== 'object') state.game.equipAffix = {};
      if (!state.game.equipTrait || typeof state.game.equipTrait !== 'object') state.game.equipTrait = {};
      if (typeof state.game.reforgePity !== 'number' || !isFinite(state.game.reforgePity)) state.game.reforgePity = 0;
      if (typeof state.game.reforgeSsrPity !== 'number' || !isFinite(state.game.reforgeSsrPity)) state.game.reforgeSsrPity = 0;
      if (!state.game.artifactOverdrive || typeof state.game.artifactOverdrive !== 'object') state.game.artifactOverdrive = {};
      if (typeof state.game.dailyLifeDustDate !== 'string') state.game.dailyLifeDustDate = '';
      const today = getTodayStr();
      if (state.game.abyssRift.dayKey !== today) {
        state.game.abyssRift.dayKey = today;
        state.game.abyssRift.dayBestTier = 0;
        state.game.abyssRift.dayClaimed = false;
      }
      return state.game.abyssRift;
    }

    function getDailyRiftAffixes(dayStr) {
      const key = dayStr || getTodayStr();
      let h = 2166136261;
      for (let i = 0; i < key.length; i++) {
        h ^= key.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      const bIdx = Math.abs(h) % ABYSS_BOONS.length;
      const cIdx = Math.abs((h >>> 7) ^ (h * 31)) % ABYSS_CURSES.length;
      return { dayKey: key, boon: ABYSS_BOONS[bIdx], curse: ABYSS_CURSES[cIdx] };
    }

    function getAbyssRiftCombatMods() {
      const def = { samuraiMult: 1, heroMult: 1, critDmgAdd: 0, critCapPenalty: 0, extraCdr: 0, mpRegenMult: 1, dmgTakenMult: 1, durationSec: 45 };
      if (!window._abyssRiftActive) return def;
      const aff = getDailyRiftAffixes();
      const b = aff.boon.id;
      const c = aff.curse.id;
      if (b === 'plasma_res') def.samuraiMult = 1.5;
      if (b === 'astral_cmd') def.heroMult = 1.5;
      if (b === 'time_fract') def.extraCdr = 0.25;
      if (b === 'fatal_sight') def.critDmgAdd = 1.2;
      if (b === 'life_echo') {
        const cnt = typeof getTodayLifeActionCount === 'function' ? getTodayLifeActionCount() : 0;
        def.dmgTakenMult *= (1 + Math.min(1.2, cnt * 0.12));
      }
      if (c === 'heavy_armor') def.dmgTakenMult *= 0.80;
      if (c === 'mana_drain') def.mpRegenMult = 0.50;
      if (c === 'time_warp') { def.durationSec = 35; def.dmgTakenMult *= 1.25; }
      if (c === 'frenzy_jam') def.critCapPenalty = 0.15;
      if (c === 'titan_press') {
        const elapsed = (window._abyssRiftDuration || 45) - (window._abyssRiftRemain || 0);
        def.dmgTakenMult *= (elapsed < 10 ? 0.75 : 1.25);
      }
      if (typeof getDisciplinePerks === 'function' && getDisciplinePerks().abyssMaster) {
        def.dmgTakenMult *= 2.0;
      }
      return def;
    }

    function calcRiftTargetHp(tier) {
      const t = Math.max(1, Math.floor(Number(tier) || 1));
      const eqStage = 1000 + (t - 1) * 75;
      return Math.max(1000, Math.round(calcMonsterMaxHp(eqStage, true) * 2.2));
    }

    function calcRiftFirstClearDust(tier) {
      const t = Math.max(1, Math.floor(Number(tier) || 1));
      const base = 20 + t * 6 + Math.max(0, t - 25) * 4;
      const agRiftD = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary().riftDustMult : 1;
      const trialRiftM = (typeof getTrialRiftDustMult === 'function') ? getTrialRiftDustMult() : 1;
      return Math.round(base * getTotalAbyssDustMult() * agRiftD * trialRiftM);
    }

    function getRiftDailyRewardPreview(tier) {
      const t = Math.max(1, Math.floor(Number(tier) || 1));
      const base = 25 + t * 10 + Math.max(0, t - 25) * 6 + Math.max(0, t - 60) * 8;
      const agRift = (typeof getAstralGachaSummary === 'function') ? getAstralGachaSummary() : null;
      const trialRiftM = (typeof getTrialRiftDustMult === 'function') ? getTrialRiftDustMult() : 1;
      const dust = Math.round(base * getTotalAbyssDustMult() * (agRift ? agRift.riftDustMult : 1) * trialRiftM);
      const refStage = Math.max(ABYSS_RIFT_UNLOCK_STAGE, (state && state.game && state.game.maxStage) || ABYSS_RIFT_UNLOCK_STAGE);
      const relicMult = Math.min(1.5, 0.5 + t * 0.02);
      const rawRel = safeMulCap(calcPrestigeRelicsForStage(refStage) * relicMult, agRift ? agRift.lifeRelicMult : 1, 1e292);
      const relics = Math.max(10, rawRel < 1e15 ? Math.round(rawRel) : rawRel);
      return { dust, relics, tier: t };
    }

    function getDailyLifeDustPackStatus() {
      const today = getTodayStr();
      const maxStg = (state && state.game && state.game.maxStage) || 1;
      const unlocked = maxStg >= ABYSS_RIFT_UNLOCK_STAGE;
      const hb = typeof calcHealthStreaks === 'function' ? calcHealthStreaks() : { waterDoneToday: false, dietDoneToday: false, workoutDoneToday: false, workoutRestProtectedToday: false, journalDoneToday: false };
      const workoutEffective = !!(hb.workoutDoneToday || (hb.workoutRestProtectedToday && hb.waterDoneToday && hb.dietDoneToday && hb.journalDoneToday));
      const doneCount = [hb.waterDoneToday, hb.dietDoneToday, workoutEffective, hb.journalDoneToday].filter(Boolean).length;
      const allDone = doneCount === 4;
      const usedWorkoutRest = !hb.workoutDoneToday && workoutEffective;
      const claimed = !!(state && state.game && state.game.dailyLifeDustDate === today);
      const bestTier = Math.max(1, (state && state.game && state.game.abyssRift && state.game.abyssRift.bestTier) || 1);
      const dustAmt = Math.max(20, Math.round(getRiftDailyRewardPreview(bestTier).dust * 0.5));
      return { today, unlocked, hb, doneCount, allDone, usedWorkoutRest, claimed, dustAmt };
    }

    function claimDailyLifeDustPack(isAuto = false) {
      const st = getDailyLifeDustPackStatus();
      if (!st.unlocked) {
        if (!isAuto) showToast(`歷史最高關卡達第 ${ABYSS_RIFT_UNLOCK_STAGE.toLocaleString()} 關解鎖「四大自律星塵禮包」`, 'info');
        return false;
      }
      if (!st.allDone) {
        if (!isAuto) showToast(`需完成今日四大自律（飲水達標＋飲食＋運動＋日記），目前 ${st.doneCount}/4`, 'info');
        return false;
      }
      if (st.claimed) {
        if (!isAuto) showToast('今日四大自律星塵禮包已領取！', 'info');
        return false;
      }
      ensureAbyssState();
      state.game.dailyLifeDustDate = st.today;
      state.game.abyssDust = (state.game.abyssDust || 0) + st.dustAmt;
      const restNote = st.usedWorkoutRest ? '（含運動休息保護）' : '';
      state.activityLog.unshift({
        id: uid('act'),
        date: st.today,
        time: new Date().toTimeString().slice(0, 5),
        reason: `✦ 四大自律滿貫星塵禮包${restNote}（+${st.dustAmt} 虛空星塵）`,
        gold: 0, chests: 0, relics: 0
      });
      if (state.activityLog.length > 80) state.activityLog.pop();
      saveState();
      updateHUD();
      if (typeof playSfx === 'function') playSfx('chest');
      showToast(`✦ 四大自律滿貫${restNote}！獲得 +${st.dustAmt} 虛空星塵！`, 'gold');
      return true;
    }

    function recordAbyssRiftDamage(rawDmg) {
      if (!window._abyssRiftActive || rawDmg <= 0) return;
      const mods = getAbyssRiftCombatMods();
      const dmg = rawDmg * mods.dmgTakenMult;
      window._abyssRiftDamage = (window._abyssRiftDamage || 0) + dmg;
      if (window._abyssRiftDamage >= (window._abyssRiftTargetHp || 1)) {
        finishAbyssRift(true);
      }
    }

    function openAbyssRiftModal(selectedTier) {
      const maxStg = state.game.maxStage || 1;
      if (maxStg < ABYSS_RIFT_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${ABYSS_RIFT_UNLOCK_STAGE.toLocaleString()} 關解鎖「深淵裂隙」（目前最高第 ${fmtNum(maxStg)} 關）`, 'info');
        return;
      }
      const rf = ensureAbyssState();
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('seenAbyssRift');
      const aff = getDailyRiftAffixes();
      const maxSelectable = Math.max(1, (rf.bestTier || 0) + 1);
      const pickTier = Math.max(1, Math.min(maxSelectable, Number(selectedTier) || maxSelectable));
      const targetHp = calcRiftTargetHp(pickTier);
      const isNewTier = pickTier > (rf.bestTier || 0);
      const firstClearDust = calcRiftFirstClearDust(pickTier);
      const claimTier = rf.dayBestTier > 0 ? rf.dayBestTier : (rf.bestTier >= 1 ? Math.max(1, rf.bestTier - 1) : 0);
      const dailyRw = claimTier > 0 ? getRiftDailyRewardPreview(claimTier) : null;
      const lifeCount = typeof getTodayLifeActionCount === 'function' ? getTodayLifeActionCount() : 0;
      const resMult = getAbyssRiftResonanceMult();
      const resPctRaw = (resMult - 1) * 100;
      const resonanceLabel = resMult >= 100 ? fmtMultCompact(resMult) : `+${Math.abs(resPctRaw - Math.round(resPctRaw)) < 0.05 ? fmtNum(Math.round(resPctRaw)) : resPctRaw.toFixed(1)}%`;
      const dp = getDailyLifeDustPackStatus();

      openModal(`
        <div class="space-y-3.5 max-h-[82vh] overflow-y-auto pr-0.5">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-extrabold text-white flex items-center gap-2"><span class="text-fuchsia-400">🌀</span> 深淵裂隙・每日異變討伐${infoTipBtn('endgame_abyss')}</h3>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>

          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-fuchsia-500/35">
              <div class="text-[10px] text-slate-400">歷史最高層</div>
              <div class="text-base font-black font-mono text-fuchsia-300">第 ${rf.bestTier || 0} 層</div>
            </div>
            <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-violet-500/35">
              <div class="text-[10px] text-slate-400">虛空星塵</div>
              <div class="text-base font-black font-mono text-amber-300">✦ ${fmtNum(state.game.abyssDust || 0)}</div>
            </div>
            <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-cyan-500/35">
              <div class="text-[10px] text-slate-400">深淵常駐共鳴</div>
              <div class="text-base font-black font-mono text-cyan-300">${resonanceLabel}</div>
            </div>
          </div>

          <!-- Daily Affixes -->
          <div class="p-3 rounded-xl bg-obsidian-950/90 border border-fuchsia-500/40 space-y-2">
            <div class="flex items-center justify-between text-[11px]">
              <span class="font-bold text-fuchsia-200">今日裂隙詞綴（${aff.dayKey}）</span>
              <span class="text-slate-400">每日 00:00 自動輪替</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div class="p-2 rounded-lg bg-emerald-500/10 border border-emerald-400/35">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-extrabold text-emerald-300">▲ 恩賜：${aff.boon.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[9px] text-emerald-200 font-bold">${aff.boon.tag}</span>
                </div>
                <div class="text-[11px] text-slate-300 mt-1">${aff.boon.desc}${aff.boon.id === 'life_echo' ? `（今日已完成 ${lifeCount} 項）` : ''}</div>
              </div>
              <div class="p-2 rounded-lg bg-rose-500/10 border border-rose-400/35">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-extrabold text-rose-300">▼ 異變：${aff.curse.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-[9px] text-rose-200 font-bold">${aff.curse.tag}</span>
                </div>
                <div class="text-[11px] text-slate-300 mt-1">${aff.curse.desc}</div>
              </div>
            </div>
          </div>

          <!-- Daily Settlement / Quick Sweep -->
          <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 flex items-center justify-between gap-2 flex-wrap">
            <div class="min-w-0">
              <div class="text-xs font-bold text-white">每日裂隙結算 ${rf.dayClaimed ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">今日已領</span>' : ''}</div>
              <div class="text-[11px] text-slate-400 mt-0.5">
                ${rf.dayClaimed
                  ? '明日跨日後可再次領取虛空星塵與聖物點'
                  : (dailyRw
                    ? `${rf.dayBestTier > 0 ? `依今日最高第 ${rf.dayBestTier} 層結算` : `一鍵掃蕩第 ${claimTier} 層`}：✦ ${dailyRw.dust} 星塵 ＋ ${fmtNum(dailyRw.relics)} 聖物點`
                    : '首次通關第 1 層後即可領取每日結算獎勵')}
              </div>
            </div>
            ${!rf.dayClaimed && dailyRw ? `
              <button onclick="claimAbyssDailyReward(${rf.dayBestTier <= 0})" class="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-obsidian-950 text-xs font-extrabold shrink-0 transition">
                ${rf.dayBestTier > 0 ? '領取今日結算' : '一鍵掃蕩領取'}
              </button>
            ` : ''}
          </div>

          <!-- Daily 4-Pillar Life Dust Pack -->
          <div class="p-3 rounded-xl bg-obsidian-950/80 border ${dp.claimed ? 'border-emerald-500/35' : (dp.allDone ? 'border-fuchsia-400/55' : 'border-slate-800')} flex items-center justify-between gap-2 flex-wrap">
            <div class="min-w-0">
              <div class="text-xs font-bold text-fuchsia-200">四大自律滿貫星塵禮包 <span class="font-mono text-[10px] ${dp.allDone ? 'text-emerald-300' : 'text-slate-400'}">(${dp.doneCount}/4)</span></div>
              <div class="text-[11px] text-slate-400 mt-0.5">
                ${dp.claimed
                  ? `今日已領取 ✦ +${dp.dustAmt} 虛空星塵`
                  : `今日完成飲水達標＋飲食＋運動＋日記：✦ +${dp.dustAmt} 虛空星塵${dp.usedWorkoutRest ? '（已啟用本週運動休息日保護）' : ''}`}
              </div>
            </div>
            <button onclick="if (claimDailyLifeDustPack(false)) openAbyssRiftModal(${pickTier})" class="px-3 py-1.5 rounded-lg text-xs font-extrabold shrink-0 transition ${dp.claimed ? 'bg-emerald-500/20 text-emerald-300' : (dp.allDone ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white' : 'bg-slate-800 text-slate-400')}">
              ${dp.claimed ? '✓ 今日已領' : (dp.allDone ? `領取 ✦${dp.dustAmt}` : `還差 ${4 - dp.doneCount} 項`)}
            </button>
          </div>

          <!-- Tier Selector -->
          <div class="p-3 rounded-xl bg-obsidian-950/90 border border-slate-800 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-200">選擇挑戰層數</span>
              <div class="flex items-center gap-1.5">
                <button onclick="openAbyssRiftModal(${Math.max(1, pickTier - 1)})" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold ${pickTier <= 1 ? 'opacity-40 pointer-events-none' : ''}">−</button>
                <span class="px-3 py-1 rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 font-mono font-extrabold text-xs">第 ${pickTier} 層</span>
                <button onclick="openAbyssRiftModal(${Math.min(maxSelectable, pickTier + 1)})" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold ${pickTier >= maxSelectable ? 'opacity-40 pointer-events-none' : ''}">＋</button>
              </div>
            </div>
            <div class="flex items-center justify-between text-[11px] text-slate-300">
              <span>魔王目標血量：<strong class="font-mono text-fuchsia-300">${fmtNum(targetHp)}</strong></span>
              <span>${isNewTier ? `<span class="text-amber-300 font-bold">首通獎 ✦ +${firstClearDust} 星塵</span>` : '<span class="text-slate-400">已首通（可刷新今日層數）</span>'}</span>
            </div>
          </div>

          ${(() => {
            const dpsOk = typeof isEquipPresetMatched === 'function' ? isEquipPresetMatched('dps') : true;
            return dpsOk
              ? `<div class="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 flex items-center gap-1.5"><span>✓ 已穿戴【⚔️ 輸出】套裝</span></div>`
              : `<div class="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-400/40 flex items-center justify-between gap-2">
                  <span class="text-[11px] font-semibold text-rose-200">目前非輸出預設組，建議切換以提升通關率</span>
                  <button type="button" onclick="applyEquipPreset('dps', { silent: true }); openAbyssRiftModal(${pickTier});" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold shrink-0 transition">⚔️ 一鍵切輸出套</button>
                </div>`;
          })()}

          <div class="grid grid-cols-2 gap-2">
            <button onclick="openEquipForgeModal()" class="py-2.5 rounded-xl bg-violet-600/25 hover:bg-violet-600/40 border border-violet-400/50 text-violet-200 font-bold text-xs transition">✦ 裝備超限重鑄</button>
            <button onclick="startAbyssRift(${pickTier})" class="py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 hover:from-fuchsia-500 hover:to-cyan-400 text-white font-extrabold text-xs shadow-lg transition">🌀 進入第 ${pickTier} 層</button>
          </div>
        </div>
      `);
    }

    function startAbyssRift(tier) {
      if ((state.game.maxStage || 1) < ABYSS_RIFT_UNLOCK_STAGE) return;
      if (window._bossRushActive && typeof finishBossRush === 'function') finishBossRush();
      if (_abyssTimerId) { clearInterval(_abyssTimerId); _abyssTimerId = null; }
      const rf = ensureAbyssState();
      const maxSelectable = Math.max(1, (rf.bestTier || 0) + 1);
      const t = Math.max(1, Math.min(maxSelectable, Math.floor(Number(tier) || maxSelectable)));
      closeModal();
      window._abyssRiftActive = true;
      window._abyssRiftTier = t;
      window._abyssRiftTargetHp = calcRiftTargetHp(t);
      window._abyssRiftDamage = 0;
      const aff = getDailyRiftAffixes();
      const dur = aff.curse.id === 'time_warp' ? 35.0 : 45.0;
      window._abyssRiftDuration = dur;
      window._abyssRiftRemain = dur;
      if (currentTab !== 'battle') switchTab('battle');
      else renderCurrentView();
      screenShake = 9;
      if (typeof playSfx === 'function') playSfx('boss_warn');
      showToast(`🌀 進入深淵裂隙第 ${t} 層！限時 ${dur} 秒擊破深淵魔王！`, 'info');
      _abyssTimerId = setInterval(() => {
        if (!window._abyssRiftActive) return;
        window._abyssRiftRemain = Math.max(0, (window._abyssRiftRemain || 0) - 0.1);
        if (window._abyssRiftRemain <= 0) finishAbyssRift(false);
      }, 100);
    }

    function finishAbyssRift(cleared) {
      if (_abyssTimerId) { clearInterval(_abyssTimerId); _abyssTimerId = null; }
      const wasActive = !!window._abyssRiftActive;
      if (!wasActive) return;
      window._abyssRiftActive = false;
      const tier = window._abyssRiftTier || 1;
      const targetHp = Math.max(1, window._abyssRiftTargetHp || 1);
      const dmg = Math.max(0, window._abyssRiftDamage || 0);
      const rf = ensureAbyssState();
      let firstClearDust = 0;
      let isNewRecord = false;
      if (cleared) {
        rf.totalClears = (rf.totalClears || 0) + 1;
        if (tier > (rf.dayBestTier || 0)) rf.dayBestTier = tier;
        if (tier > (rf.bestTier || 0)) {
          rf.bestTier = tier;
          isNewRecord = true;
          firstClearDust = calcRiftFirstClearDust(tier);
          state.game.abyssDust = (state.game.abyssDust || 0) + firstClearDust;
        }
      }
      saveState();
      if (currentTab === 'battle') renderCurrentView();
      updateHUD();
      if (cleared) {
        if (typeof playSfx === 'function') playSfx('levelup');
        if (isNewRecord && typeof launchConfetti === 'function') launchConfetti({ particleCount: 70, spread: 70 });
      }
      const pct = Math.min(100, (dmg / targetHp) * 100).toFixed(1);
      openModal(`
        <div class="text-center space-y-3.5 py-2">
          <div class="text-4xl">${cleared ? (isNewRecord ? '🌌' : '🌀') : '⚡'}</div>
          <div>
            <h3 class="text-xl font-extrabold text-white">${cleared ? `深淵裂隙第 ${tier} 層通關！` : `深淵裂隙第 ${tier} 層挑戰結束`}</h3>
            ${isNewRecord ? `<span class="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/60 text-fuchsia-200 text-[10px] font-extrabold">突破新紀錄・全隊常駐共鳴提升！</span>` : ''}
          </div>
          <div class="p-3.5 rounded-2xl bg-obsidian-950/90 border border-fuchsia-500/45 space-y-1">
            <div class="text-[11px] text-slate-400">累計傷害 / 目標血量（${pct}%）</div>
            <div class="text-2xl font-black font-mono text-fuchsia-300">${fmtNum(dmg)} / ${fmtNum(targetHp)}</div>
            ${firstClearDust > 0 ? `<div class="pt-1.5"><span class="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-extrabold">首通獲得 ✦ +${firstClearDust} 虛空星塵</span></div>` : ''}
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="openEquipForgeModal()" class="py-2.5 rounded-xl bg-violet-600/25 hover:bg-violet-600/40 border border-violet-400/50 text-violet-200 font-bold text-xs">✦ 前往超限重鑄</button>
            <button onclick="openAbyssRiftModal(${cleared ? tier + 1 : tier})" class="py-2.5 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-white font-extrabold text-xs">${cleared ? `挑戰第 ${tier + 1} 層` : '返回裂隙'}</button>
          </div>
        </div>
      `);
    }

    function claimAbyssDailyReward(isSweep) {
      const rf = ensureAbyssState();
      if (rf.dayClaimed) { showToast('今日裂隙結算已領取！', 'info'); return; }
      const tier = isSweep ? Math.max(1, (rf.bestTier || 1) - 1) : (rf.dayBestTier || 0);
      if (tier <= 0) { showToast('請先通關至少 1 層深淵裂隙！', 'info'); return; }
      const rw = getRiftDailyRewardPreview(tier);
      rf.dayClaimed = true;
      state.game.abyssDust = (state.game.abyssDust || 0) + rw.dust;
      state.game.relics = (state.game.relics || 0) + rw.relics;
      saveState();
      updateHUD();
      if (typeof playSfx === 'function') playSfx('chest');
      showToast(`${isSweep ? '深淵掃蕩完成' : '每日裂隙結算'}！獲得 ✦ +${rw.dust} 虛空星塵、+${fmtNum(rw.relics)} 聖物點`, 'gold');
      openAbyssRiftModal();
    }

    // --- Equipment Overlimit (+1..+5 @ 1,000+) & Astral Affix Reforge (@ 3,000+) ---
    function canAccessEquipForge() {
      return (state.game.maxStage || 1) >= ABYSS_RIFT_UNLOCK_STAGE;
    }

    function rollRandomEntryFromPool(pool, srPityTriggered, ssrPityTriggered) {
      const entry = pool[Math.floor(Math.random() * pool.length)];
      let tier = 'B';
      const r = Math.random();
      if (ssrPityTriggered) {
        tier = 'SSR';
      } else if (srPityTriggered) {
        tier = r < 0.35 ? 'SSR' : 'SR';
      } else {
        if (r < 0.06) tier = 'SSR';
        else if (r < 0.20) tier = 'SR';
        else if (r < 0.45) tier = 'S';
        else if (r < 0.75) tier = 'A';
        else tier = 'B';
      }
      const bands = { B: [0.0, 0.25], A: [0.25, 0.48], S: [0.48, 0.72], SR: [0.72, 0.90], SSR: [0.90, 1.0] };
      const [lo, hi] = bands[tier];
      const frac = lo + Math.random() * (hi - lo);
      const raw = entry.min + (entry.max - entry.min) * frac;
      const val = entry.dec > 0 ? Number(raw.toFixed(entry.dec)) : Math.round(raw);
      return { key: entry.key, val, tier };
    }

    function rollRandomEquipAffix(srPityTriggered, ssrPityTriggered = false) {
      return rollRandomEntryFromPool(EQUIP_AFFIX_POOL, srPityTriggered, ssrPityTriggered);
    }

    function openAffixCatalogModal(returnEqId) {
      const renderAffixRow = (entry) => {
        const m = getAffixMeta(entry.key);
        if (!m) return '';
        return `
          <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-slate-800/90 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-xs font-extrabold text-white truncate">${m.label}</span>
                <span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[9px] font-bold shrink-0">獨立乘區</span>
              </div>
              <span class="font-mono text-[11px] font-extrabold text-fuchsia-300 shrink-0">${m.fmt(entry.min)} ～ ${m.fmt(entry.max)}</span>
            </div>
            <div class="text-[11px] text-slate-400 leading-snug">${m.desc}</div>
          </div>
        `;
      };
      const renderTraitRow = (entry) => {
        const m = getTraitMeta(entry.key);
        if (!m) return '';
        return `
          <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-cyan-500/25 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-xs font-extrabold text-white truncate">${m.label}</span>
                <span class="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[9px] font-bold shrink-0">流派異能</span>
              </div>
              <span class="font-mono text-[11px] font-extrabold text-cyan-300 shrink-0">${m.fmt(entry.min)} ～ ${m.fmt(entry.max)}</span>
            </div>
            <div class="text-[11px] text-slate-400 leading-snug">${m.desc}</div>
          </div>
        `;
      };
      openModal(`
        <div class="space-y-3.5 max-h-[84vh] overflow-y-auto pr-0.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2"><span class="text-fuchsia-400">📖</span> 雙星界詞條圖鑑與共鳴說明</h3>
              <p class="text-[11px] text-slate-400">僅 4 格戰鬥裝備享有雙詞條槽（隨裝備品質與星界超限同步放大），生活副槽免刷雙詞條</p>
            </div>
            <button onclick="openEquipForgeModal('${returnEqId || ''}')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold shrink-0">返回重鑄</button>
          </div>

          <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35 text-[11px] text-amber-100 leading-relaxed">
            <strong class="text-amber-300">雙槽獨立重鑄・雙軌保底</strong><br>
            槽 1（主獨立乘區）與槽 2（流派異能）各自獨立按鈕重鑄，零誤洗風險；兩槽數值皆會隨裝備品質與超限星數同步放大，彼此獨立疊乘不稀釋，並支援線上／離線等價生效！基礎區間如下：
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-extrabold text-fuchsia-300 tracking-wide">✦ 槽 1：主獨立乘區（8 種・基礎區間）</div>
            <div class="space-y-1.5">${EQUIP_AFFIX_POOL.map(renderAffixRow).join('')}</div>
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-extrabold text-cyan-300 tracking-wide">◈ 槽 2：星界異能特效（8 種・線上／離線等價）</div>
            <div class="space-y-1.5">${EQUIP_TRAIT_POOL.map(renderTraitRow).join('')}</div>
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-extrabold text-amber-300 tracking-wide">👑 4 件戰鬥裝詞條共鳴（6 階・只看品階總條數）</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${[...COMBAT_AFFIX_RESONANCE_TIERS].reverse().map(t => `
                <div class="p-2 rounded-lg bg-obsidian-950/90 border border-amber-500/30 text-[10px]">
                  <div class="font-extrabold text-amber-300">${t.label}</div>
                  <div class="text-slate-300 mt-0.5">${t.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <button onclick="openEquipForgeModal('${returnEqId || ''}')" class="w-full py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-extrabold text-xs transition">返回裝備超限重鑄</button>
        </div>
      `);
    }

    let equipForgePickerOpen = false;
    let equipForgeActiveSlot = 'affix';
    let equipForgeResonanceOpen = false;
    function toggleEquipForgePicker(eqId) {
      equipForgePickerOpen = !equipForgePickerOpen;
      openEquipForgeModal(eqId, true);
    }
    function toggleEquipForgeResonance(eqId) {
      equipForgeResonanceOpen = !equipForgeResonanceOpen;
      openEquipForgeModal(eqId, equipForgePickerOpen);
    }
    function setEquipForgeActiveSlot(eqId, slotType) {
      const nextSlot = slotType === 'trait' ? 'trait' : 'affix';
      if (window._pendingReforge && window._pendingReforge.itemId === eqId && window._pendingReforge.slot !== nextSlot) {
        showToast('請先決定「保留原詞條」或「套用新詞條」再切換詞條槽！', 'info');
        return;
      }
      equipForgeActiveSlot = nextSlot;
      openEquipForgeModal(eqId, equipForgePickerOpen);
    }
    function keepAndRerollEquipAffixSlot(eqId, slotType) {
      ensureAbyssState();
      if (window._pendingReforge && window._pendingReforge.itemId === eqId) {
        const rolledTier = window._pendingReforge.newEntry && window._pendingReforge.newEntry.tier;
        if (rolledTier === 'SR' || rolledTier === 'SSR') {
          showToast('高階 SR/SSR 詞條保護中，請手動點選保留或套用！', 'info');
          return;
        }
        const rfCost = getEquipReforgeCost();
        if ((state.game.abyssDust || 0) < rfCost) {
          showToast(`虛空星塵不足（需要 ${rfCost}）`, 'danger');
          return;
        }
        window._pendingReforge = null;
      }
      rollEquipAffixSlot(eqId, slotType);
    }

    function openEquipForgeModal(targetEqId, keepPicker = false) {
      if (!canAccessEquipForge()) {
        showToast(`歷史最高關卡達第 ${ABYSS_RIFT_UNLOCK_STAGE.toLocaleString()} 關解鎖「裝備星界超限」`, 'info');
        return;
      }
      if (!keepPicker) equipForgePickerOpen = false;
      ensureAbyssState();
      const g = state.game;
      if ((g.maxStage || 1) >= EQUIP_REFORGE_UNLOCK_STAGE && typeof markOnboardingFlag === 'function') markOnboardingFlag('seenEquipReforge');
      const ownedList = EQUIPMENT_CATALOG.filter(e => (g.ownedEquip[e.id] || 0) > 0);
      if (ownedList.length === 0) { showToast('尚未持有任何裝備！', 'info'); return; }
      const defaultId = targetEqId && g.ownedEquip[targetEqId] ? targetEqId : (g.equipped.weapon || g.equipped.helmet || g.equipped.armor || g.equipped.aura || ownedList[0].id);
      const eq = EQUIPMENT_CATALOG.find(e => e.id === defaultId) || ownedList[0];
      if (window._pendingReforge && window._pendingReforge.itemId !== eq.id) {
        window._pendingReforge = null;
      }
      const isCombatEq = isCombatEquipItem(eq);
      const lv = g.ownedEquip[eq.id] || 1;
      const ovLv = getEquipOverlimitLv(eq.id);
      const nextOvCost = ovLv < 5 ? getEquipOverlimitCost(ovLv) : null;
      const reforgeCost = getEquipReforgeCost();
      const perStarTeamPct = Math.round((EQUIP_OVERLIMIT_TIER_BONUS[eq.tier] || 0.08) * 100);
      const curPieceTeamPct = Math.round(getEquipOverlimitPieceTeamBonus(eq) * 100);
      const totalOvTeamMult = getEquipOverlimitTeamMult();
      const affixScale = getEquipAffixScale(eq);
      const liveDps = getTotalCombinedDps();
      const curAffix = getEquipAffix(eq.id);
      const curTrait = getEquipTrait(eq.id);
      const pendingObj = (window._pendingReforge && window._pendingReforge.itemId === eq.id) ? window._pendingReforge : null;
      const activeSlot = pendingObj ? (pendingObj.slot === 'trait' ? 'trait' : 'affix') : (equipForgeActiveSlot === 'trait' ? 'trait' : 'affix');
      if (pendingObj) equipForgeActiveSlot = activeSlot;
      const reforgeUnlocked = (g.maxStage || 1) >= EQUIP_REFORGE_UNLOCK_STAGE;
      const dust = g.abyssDust || 0;
      const srPity = g.reforgePity || 0;
      const ssrPity = g.reforgeSsrPity || 0;
      const tInfo = TIER_INFO[eq.tier] || TIER_INFO.B;
      const slotInfo = EQUIP_SLOTS[eq.slot] || { label: '裝備' };
      const res = getCombatAffixResonance();
      const resPct = Math.min(100, Math.round((res.progressCur / Math.max(1, res.progressMax)) * 100));
      const fallbackCombatId = g.equipped.weapon || g.equipped.helmet || g.equipped.armor || g.equipped.aura || (ownedList.find(isCombatEquipItem) || {}).id || '';

      const baseStatsLine = (eq.stats || []).map(st => {
        const meta = STAT_META[st.key];
        if (!meta) return '';
        const val = getItemStatVal(st, lv, ovLv);
        const fStyle = STAT_FAMILY_STYLE[meta.fam] || STAT_FAMILY_STYLE.life;
        return `<span class="inline-block px-1.5 py-0.5 rounded-md ${fStyle.pill} text-[9px] font-bold">${meta.label} ${meta.fmt(val)}</span>`;
      }).filter(Boolean).join('');

      const fmtSlotTabSummary = (entry, slotType) => {
        if (!entry) return '<span class="text-slate-500">尚未重鑄</span>';
        const m = slotType === 'trait' ? getTraitMeta(entry.key) : getAffixMeta(entry.key);
        if (!m) return '<span class="text-slate-500">無效詞條</span>';
        const effVal = Math.max(0, Number(entry.val || 0)) * affixScale;
        const ti = TIER_INFO[entry.tier] || TIER_INFO.A;
        return `<span class="inline-flex items-center gap-1 min-w-0 max-w-full"><span class="px-1 py-0 rounded text-[9px] font-extrabold shrink-0 ${ti.badge}">${entry.tier}</span><span class="truncate">${m.label} ${m.fmt(effVal)}</span></span>`;
      };

      const fmtEntryBadge = (entry, slotType, compact = false) => {
        if (!entry) return `<span class="text-slate-500 ${compact ? 'text-[11px]' : 'text-xs'}">${slotType === 'trait' ? '尚未重鑄星界異能' : '尚未重鑄主獨立乘區'}</span>`;
        const m = slotType === 'trait' ? getTraitMeta(entry.key) : getAffixMeta(entry.key);
        if (!m) return `<span class="text-slate-500 ${compact ? 'text-[11px]' : 'text-xs'}">無效詞條</span>`;
        const ti = TIER_INFO[entry.tier] || TIER_INFO.A;
        const effVal = Math.max(0, Number(entry.val || 0)) * affixScale;
        const accentTxt = slotType === 'trait' ? 'text-cyan-200' : 'text-fuchsia-200';
        const iconSym = slotType === 'trait' ? '◈' : '✦';
        if (compact) {
          const skipShort = slotType === 'trait' && entry.key === 'trait_warp_surge'
            ? `<div class="text-[9px] font-bold text-cyan-300">跳關上限 +${WARP_SURGE_SKIP_BY_TIER[entry.tier] || 1}</div>`
            : '';
          return `<div class="space-y-1">
            <div class="flex items-center gap-1 flex-wrap">
              <span class="px-1 py-0 rounded text-[9px] font-extrabold ${ti.badge}">${entry.tier}</span>
              <span class="text-[11px] font-extrabold leading-tight ${accentTxt}">${iconSym} ${m.label} ${m.fmt(effVal)}</span>
            </div>
            ${skipShort}
            <div class="text-[9px] text-slate-400 leading-snug">${m.desc}</div>
          </div>`;
        }
        const extraTag = slotType === 'trait' && entry.key === 'trait_warp_surge'
          ? `<span class="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[9px] font-bold">跳關上限 +${WARP_SURGE_SKIP_BY_TIER[entry.tier] || 1}</span>`
          : (slotType === 'trait'
            ? `<span class="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[9px] font-bold">異能</span>`
            : `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[9px] font-bold">獨立乘區</span>`);
        return `<div class="space-y-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold ${ti.badge}">${entry.tier}</span>
            <span class="text-xs font-extrabold ${accentTxt}">${iconSym} ${m.label} ${m.fmt(effVal)}</span>
            ${extraTag}
          </div>
          <div class="text-[10px] text-slate-400 leading-snug">${m.desc}${affixScale > 1.01 ? ` <span class="text-amber-300/85">（基礎 ${m.fmt(entry.val)} × 放大 ${affixScale.toFixed(2)}）</span>` : ''}</div>
        </div>`;
      };

      const renderSlotCard = (slotType, curEntry) => {
        const isTrait = slotType === 'trait';
        const title = isTrait ? '◈ 槽 2・星界異能特效' : '✦ 槽 1・主獨立乘區';
        const borderCls = isTrait ? 'border-cyan-500/40' : 'border-fuchsia-500/40';
        const titleCls = isTrait ? 'text-cyan-300' : 'text-fuchsia-300';
        const btnCls = dust >= reforgeCost
          ? (isTrait ? 'bg-gradient-to-r from-cyan-600 to-sky-500 hover:from-cyan-500 hover:to-sky-400 text-white shadow-md' : 'bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 text-white shadow-md')
          : 'bg-slate-800 text-slate-500 cursor-not-allowed';
        const isPendingHere = !!(pendingObj && pendingObj.slot === slotType);
        const isHighRoll = !!(isPendingHere && pendingObj.newEntry && (pendingObj.newEntry.tier === 'SR' || pendingObj.newEntry.tier === 'SSR'));
        if (isPendingHere) {
          return `
            <div class="p-2 rounded-xl ${isTrait ? 'bg-cyan-500/10 border-cyan-400/60' : 'bg-fuchsia-500/10 border-fuchsia-400/60'} border space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-extrabold ${titleCls}">${title} · 二選一對比</span>
                <span class="text-[9px] text-slate-400 shrink-0">關閉視窗預設保留原詞條</span>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <div class="p-2 rounded-lg bg-obsidian-950/90 border border-slate-700 space-y-0.5 min-w-0">
                  <div class="text-[9px] font-bold text-slate-400">原詞條</div>
                  ${fmtEntryBadge(pendingObj.oldEntry || curEntry, slotType, true)}
                </div>
                <div class="p-2 rounded-lg bg-obsidian-950/90 border ${isTrait ? 'border-cyan-400/60' : 'border-fuchsia-400/60'} space-y-0.5 min-w-0">
                  <div class="text-[9px] font-bold ${titleCls}">新詞條</div>
                  ${fmtEntryBadge(pendingObj.newEntry, slotType, true)}
                </div>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <button type="button" onclick="discardPendingEquipAffix('${eq.id}')" class="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold">保留原詞條</button>
                <button type="button" onclick="applyPendingEquipAffix('${eq.id}')" class="py-2 rounded-lg ${isTrait ? 'bg-cyan-500 hover:bg-cyan-400 text-obsidian-950' : 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white'} text-[11px] font-extrabold">套用新詞條</button>
              </div>
              ${isHighRoll ? `
                <div class="px-2 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/45 text-[10px] font-bold text-amber-200 text-center">
                  ✨ 抽中稀有 [${pendingObj.newEntry.tier}] 詞條！請由上方手動選擇保留或套用
                </div>
              ` : (dust >= reforgeCost ? `
                <button type="button" onclick="keepAndRerollEquipAffixSlot('${eq.id}','${slotType}')" class="w-full py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-200 text-[11px] font-bold transition">
                  ↻ 不滿意？保留並再洗一次（✦ ${reforgeCost} 星塵）
                </button>
              ` : '')}
            </div>
          `;
        }
        return `
          <div class="p-2.5 rounded-xl bg-obsidian-900/90 border ${borderCls} space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-extrabold ${titleCls}">${title}</span>
              <span class="text-[10px] text-slate-400">${isTrait ? '線上／離線等價' : '獨立疊乘不稀釋'}</span>
            </div>
            <div class="p-2 rounded-lg bg-obsidian-950/90 border border-slate-800/90">
              ${fmtEntryBadge(curEntry, slotType, false)}
            </div>
            ${!reforgeUnlocked ? `
              <button type="button" onclick="rollEquipAffixSlot('${eq.id}','${slotType}')" class="lq-locked w-full py-2 rounded-lg text-[11px] font-extrabold bg-slate-800/85 border border-slate-700 text-slate-400">
                🔒 第 3,000 關解鎖重鑄
              </button>
            ` : `
              <button type="button" onclick="rollEquipAffixSlot('${eq.id}','${slotType}')" class="w-full py-2 rounded-lg text-[11px] font-extrabold transition ${btnCls}">
                ✦ 消耗 ${reforgeCost} 星塵重鑄${isTrait ? '星界異能' : '主詞條'}
              </button>
            `}
          </div>
        `;
      };

      const equippedItems = ['weapon', 'helmet', 'armor', 'aura'].map(s => getEquipItemObj(s)).filter(Boolean);
      const lifeSlotsForge = getLifeSubSlotItems();
      const lifeMountedItems = ['weapon', 'helmet', 'armor', 'aura'].map(s => lifeSlotsForge[s]).filter(Boolean);

      const modalPanel = document.getElementById('modal-panel');
      const prevRoot = modalPanel && typeof modalPanel.querySelector === 'function' ? modalPanel.querySelector('#equip-forge-root') : null;
      const sameItemRefresh = !!(prevRoot && prevRoot.dataset && prevRoot.dataset.eqId === eq.id);
      const savedScrollTop = sameItemRefresh ? (modalPanel.scrollTop || 0) : null;

      openModal(`
        <div id="equip-forge-root" data-eq-id="${eq.id}" class="space-y-2 -my-1.5 -mx-1 sm:m-0">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5 min-w-0"><span class="text-fuchsia-400">✦</span><span class="truncate">裝備星界超限 &amp; 雙詞條重鑄</span>${infoTipBtn('endgame_abyss')}</h3>
            <button type="button" onclick="closeModal()" class="text-slate-400 hover:text-white shrink-0"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>

          <!-- Compact Live Power & Dust Strip -->
          <div class="grid grid-cols-3 gap-1.5 text-center">
            <button type="button" onclick="openAbyssRiftModal()" class="p-1.5 rounded-xl bg-obsidian-950/90 border border-amber-400/35 hover:border-fuchsia-400/60 transition cursor-pointer">
              <div class="text-[9px] text-slate-400 leading-tight">虛空星塵 <span class="text-fuchsia-300 font-bold">🌀裂隙</span></div>
              <div class="font-mono font-black text-amber-300 text-xs mt-0.5">✦ ${fmtNum(dust)}</div>
            </button>
            <div class="p-1.5 rounded-xl bg-obsidian-950/90 border border-fuchsia-400/35 flex flex-col justify-center">
              <div class="text-[9px] text-slate-400 leading-tight">超限獨立終傷</div>
              <div class="font-mono font-black text-fuchsia-300 text-xs mt-0.5">${fmtMultCompact(totalOvTeamMult)}</div>
            </div>
            <div class="p-1.5 rounded-xl bg-obsidian-950/90 border border-cyan-400/35 flex flex-col justify-center">
              <div class="text-[9px] text-slate-400 leading-tight">即時 DPS</div>
              <div class="font-mono font-black text-cyan-300 text-xs mt-0.5">${fmtNum(liveDps)}/s</div>
            </div>
          </div>

          <!-- Collapsible 4-Piece Combat Affix Resonance Bar -->
          <div class="px-2.5 py-1.5 rounded-xl bg-obsidian-950/90 border ${res.activeTier > 0 ? 'border-amber-400/45' : 'border-slate-800'} space-y-1">
            <button type="button" onclick="toggleEquipForgeResonance('${eq.id}')" aria-expanded="${equipForgeResonanceOpen}" class="w-full flex items-center justify-between gap-2 text-[10px] text-left">
              <span class="font-extrabold truncate ${res.activeTier > 0 ? 'text-amber-300' : 'text-slate-300'}">👑 ${res.activeLabel}</span>
              <span class="font-mono text-[9px] text-slate-300 shrink-0">S+:${res.sPlusCount} · SR+:${res.srPlusCount} · SSR:${res.ssrCount}/8 ${equipForgeResonanceOpen ? '▴' : '▾'}</span>
            </button>
            <div class="h-1 rounded-full bg-slate-800 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-fuchsia-500 via-cyan-400 to-amber-400 transition-all" style="width:${resPct}%"></div>
            </div>
            ${equipForgeResonanceOpen ? `
              <div class="flex items-center justify-between gap-2 text-[10px] flex-wrap pt-0.5">
                <span class="text-amber-200/90 font-semibold">${res.activeDesc}</span>
                <span class="text-slate-400">${res.nextTierHint}</span>
              </div>
            ` : ''}
          </div>

          <!-- Compact Selected Item Card -->
          <div class="px-2.5 py-2 rounded-xl bg-obsidian-950/90 border ${tInfo.cls} space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${tInfo.badge}">${eq.tier}</span>
                <span class="text-xs sm:text-sm font-extrabold text-white truncate">${esc(eq.name)}</span>
                <span class="text-[10px] text-slate-400 shrink-0">(${slotInfo.label})</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="text-[11px] font-mono font-extrabold ${ovLv > 0 ? 'text-fuchsia-300' : 'text-amber-300'}">Lv.${lv}${ovLv > 0 ? ` ★+${ovLv}` : '/10'}</span>
                <button type="button" onclick="toggleEquipForgePicker('${eq.id}')" aria-expanded="${equipForgePickerOpen}" class="px-2 py-0.5 rounded-lg border text-[10px] font-bold transition ${equipForgePickerOpen ? 'bg-fuchsia-500/25 border-fuchsia-400 text-white' : 'bg-slate-800/90 hover:bg-slate-700 border-slate-600/80 text-slate-200'}">${equipForgePickerOpen ? '收合' : '⇄ 換件'}</button>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-1">
              ${baseStatsLine}
              ${ovLv >= 5 ? `<span class="inline-block px-1.5 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/45 text-emerald-300 text-[9px] font-bold">✨ ★+5 滿階 · 主×${(1 + ovLv * 0.20).toFixed(2)} · 終傷 +${curPieceTeamPct}%</span>` : ''}
            </div>
            ${equipForgePickerOpen ? `
              <div class="pt-2 border-t border-slate-800/90 space-y-2">
                <div class="space-y-1">
                  <div class="text-[10px] font-bold text-slate-400 tracking-wider">已穿戴戰鬥裝備（支援雙詞條）</div>
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    ${equippedItems.map(it => {
                      const active = it.id === eq.id;
                      const ov = getEquipOverlimitLv(it.id);
                      return `<button type="button" onclick="openEquipForgeModal('${it.id}')" class="p-1.5 rounded-lg border text-left transition ${active ? 'bg-fuchsia-500/20 border-fuchsia-400 text-white' : 'bg-obsidian-900/90 border-slate-800 text-slate-300 hover:border-slate-600'}">
                        <div class="text-[9px] text-slate-400 flex items-center justify-between"><span>${EQUIP_SLOTS[it.slot].label}</span><span class="font-mono text-amber-300">Lv.${it.lv}${ov > 0 ? ` ★+${ov}` : ''}</span></div>
                        <div class="text-[10px] font-bold truncate mt-0.5">${esc(it.name)}</div>
                      </button>`;
                    }).join('')}
                  </div>
                </div>
                ${lifeMountedItems.length > 0 ? `
                  <div class="space-y-1">
                    <div class="text-[10px] font-bold text-emerald-300 tracking-wider">🌿 生活副槽裝備（僅星界超限）</div>
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      ${lifeMountedItems.map(it => {
                        const active = it.id === eq.id;
                        const ov = getEquipOverlimitLv(it.id);
                        return `<button type="button" onclick="openEquipForgeModal('${it.id}')" class="p-1.5 rounded-lg border text-left transition ${active ? 'bg-emerald-500/25 border-emerald-400 text-white' : 'bg-emerald-950/25 border-emerald-500/35 text-emerald-100 hover:border-emerald-400/70'}">
                          <div class="text-[9px] text-emerald-300/80 flex items-center justify-between"><span>${EQUIP_SLOTS[it.slot].label}</span><span class="font-mono text-amber-300">Lv.${it.lv}${ov > 0 ? ` ★+${ov}` : ''}</span></div>
                          <div class="text-[10px] font-bold truncate mt-0.5">${esc(it.name)}</div>
                        </button>`;
                      }).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>
            ` : ''}
          </div>

          <!-- Section A: Astral Overlimit (shown only while below max ★+5) -->
          ${ovLv < 5 ? `
            <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-amber-500/35 space-y-1.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-xs font-extrabold text-amber-300">★ 星界超限突破（${ovLv} / 5 階）</div>
                <div class="text-[10px] text-slate-300 font-mono">主詞條 ×${(1 + ovLv * 0.20).toFixed(2)} · 獨立終傷 +${curPieceTeamPct}%</div>
              </div>
              <div class="grid grid-cols-5 gap-1">
                ${[1,2,3,4,5].map(step => `<div class="h-1.5 rounded-full ${ovLv >= step ? 'bg-gradient-to-r from-amber-400 to-fuchsia-400' : 'bg-slate-800'}"></div>`).join('')}
              </div>
              ${lv < 10
                ? `<div class="text-[10px] text-slate-400">需先透過寶箱升至滿級 <strong class="text-amber-300">Lv.10</strong> 後開啟星界超限（每星全隊獨立終傷 <strong class="text-amber-300">+${perStarTeamPct}%</strong>、主詞條與雙詞條 +20%）。</div>`
                : `<div class="flex items-center justify-between gap-2 pt-0.5">
                    <div class="text-[10px] text-slate-300">突破至 <strong class="text-fuchsia-300">★+${ovLv + 1}</strong>：終傷 <strong class="text-amber-300">+${perStarTeamPct}%</strong>、雙詞條同步放大</div>
                    <button type="button" onclick="upgradeEquipOverlimit('${eq.id}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold shrink-0 transition ${dust >= nextOvCost ? 'bg-amber-400 hover:bg-amber-300 text-obsidian-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">✦ ${nextOvCost} 超限突破</button>
                  </div>`}
            </div>
          ` : ''}

          <!-- Section B: Dual Astral Affix Reforge (3,000+, Combat gear only) -->
          <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${reforgeUnlocked ? (isCombatEq ? 'border-fuchsia-500/35' : 'border-emerald-500/35') : 'border-slate-700/80'} space-y-2">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-extrabold ${reforgeUnlocked ? (isCombatEq ? 'text-fuchsia-300' : 'text-emerald-300') : 'text-slate-300'}">✦ 雙星界詞條重鑄</span>
                <button type="button" onclick="openAffixCatalogModal('${eq.id}')" class="px-1.5 py-0.5 rounded-md bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/45 text-fuchsia-200 text-[9px] font-bold transition">📖 圖鑑</button>
              </div>
              <div class="text-[10px] text-slate-400 font-mono">
                ${reforgeUnlocked
                  ? (isCombatEq ? `SR+ <span class="text-fuchsia-200 font-bold">${srPity}/${EQUIP_REFORGE_PITY}</span> · SSR <span class="text-amber-300 font-bold">${ssrPity}/${EQUIP_REFORGE_SSR_PITY}</span> · <span class="text-cyan-300 font-bold">×${affixScale.toFixed(2)}</span>` : '🌿 生活副槽專用說明')
                  : '第 3,000 關解鎖'}
              </div>
            </div>
            ${!isCombatEq ? `
              <div class="p-3 rounded-xl bg-emerald-950/25 border border-emerald-500/35 space-y-2 text-[11px] text-emerald-100 leading-relaxed">
                <div>🌿 <strong>生活副槽裝備免洗雙詞條</strong>：為避免雙倍刷裝負擔，雙星界詞條重鑄僅對 <strong>4 格戰鬥裝備</strong>生效；生活副槽持續享有<strong>星界超限（★+1～+5）＋主詞條＋收藏光環</strong>自動生效！</div>
                ${fallbackCombatId ? `<button type="button" onclick="openEquipForgeModal('${fallbackCombatId}')" class="w-full py-2 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/50 text-emerald-200 font-extrabold text-xs transition">切換至目前戰鬥裝備 ▸</button>` : ''}
              </div>
            ` : `
              <div class="grid grid-cols-2 gap-1.5">
                <button type="button" onclick="setEquipForgeActiveSlot('${eq.id}','affix')" aria-pressed="${activeSlot === 'affix'}" class="px-2 py-1.5 rounded-xl border text-left transition min-w-0 ${activeSlot === 'affix' ? 'bg-fuchsia-500/20 border-fuchsia-400 text-white shadow-sm' : (pendingObj ? 'bg-obsidian-900/60 border-slate-800 text-slate-400 opacity-65' : 'bg-obsidian-900/90 border-slate-700/80 text-slate-300 hover:border-fuchsia-400/50')}">
                  <div class="flex items-center justify-between gap-1 text-[10px] font-extrabold ${activeSlot === 'affix' ? 'text-fuchsia-300' : 'text-slate-400'}">
                    <span class="truncate">✦ 槽 1・主乘區</span>
                    ${pendingObj && pendingObj.slot === 'affix' ? '<span class="px-1 py-0 rounded bg-fuchsia-500/30 border border-fuchsia-400/60 text-fuchsia-100 text-[8px] shrink-0">待選</span>' : ''}
                  </div>
                  <div class="text-[10px] font-bold truncate mt-0.5">${fmtSlotTabSummary(curAffix, 'affix')}</div>
                </button>
                <button type="button" onclick="setEquipForgeActiveSlot('${eq.id}','trait')" aria-pressed="${activeSlot === 'trait'}" class="px-2 py-1.5 rounded-xl border text-left transition min-w-0 ${activeSlot === 'trait' ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-sm' : (pendingObj ? 'bg-obsidian-900/60 border-slate-800 text-slate-400 opacity-65' : 'bg-obsidian-900/90 border-slate-700/80 text-slate-300 hover:border-cyan-400/50')}">
                  <div class="flex items-center justify-between gap-1 text-[10px] font-extrabold ${activeSlot === 'trait' ? 'text-cyan-300' : 'text-slate-400'}">
                    <span class="truncate">◈ 槽 2・星界異能</span>
                    ${pendingObj && pendingObj.slot === 'trait' ? '<span class="px-1 py-0 rounded bg-cyan-500/30 border border-cyan-400/60 text-cyan-100 text-[8px] shrink-0">待選</span>' : ''}
                  </div>
                  <div class="text-[10px] font-bold truncate mt-0.5">${fmtSlotTabSummary(curTrait, 'trait')}</div>
                </button>
              </div>
              ${renderSlotCard(activeSlot, activeSlot === 'trait' ? curTrait : curAffix)}
            `}
          </div>
        </div>
      `);
      if (modalPanel) modalPanel.scrollTop = savedScrollTop !== null ? savedScrollTop : 0;
    }

    function upgradeEquipOverlimit(eqId) {
      if ((state.game.maxStage || 1) < ABYSS_RIFT_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${ABYSS_RIFT_UNLOCK_STAGE.toLocaleString()} 關解鎖「裝備星界超限」`, 'info');
        return;
      }
      ensureAbyssState();
      const lv = state.game.ownedEquip[eqId] || 0;
      if (lv < 10) { showToast('需達 Lv.10 滿級才能進行星界超限！', 'danger'); return; }
      const curOv = getEquipOverlimitLv(eqId);
      if (curOv >= 5) { showToast('此裝備已達星界超限最高階！', 'info'); return; }
      const cost = getEquipOverlimitCost(curOv);
      if (cost === null) return;
      if ((state.game.abyssDust || 0) < cost) { showToast(`虛空星塵不足（需要 ${cost}）`, 'danger'); return; }
      state.game.abyssDust -= cost;
      state.game.equipOverlimit[eqId] = curOv + 1;
      saveState();
      updateHUD();
      if (currentTab === 'battle') renderCurrentView();
      if (typeof playSfx === 'function') playSfx('levelup');
      showToast(`★ 星界超限成功！已突破至 ★+${curOv + 1}（獨立終傷與雙詞條同步放大）`, 'gold');
      openEquipForgeModal(eqId);
    }

    function rollEquipAffixSlot(eqId, slotType = 'affix') {
      if ((state.game.maxStage || 1) < EQUIP_REFORGE_UNLOCK_STAGE) {
        showToast(`歷史最高關卡達第 ${EQUIP_REFORGE_UNLOCK_STAGE.toLocaleString()} 關解鎖「雙星界詞條重鑄」`, 'info');
        return;
      }
      ensureAbyssState();
      const cat = EQUIPMENT_CATALOG.find(e => e.id === eqId);
      if (!cat || !(state.game.ownedEquip[eqId] > 0)) return;
      if (!isCombatEquipItem(cat)) {
        showToast('雙星界詞條僅對 4 格戰鬥裝備生效，生活副槽免洗詞條！', 'info');
        return;
      }
      const rfCost = getEquipReforgeCost();
      if ((state.game.abyssDust || 0) < rfCost) { showToast(`虛空星塵不足（需要 ${rfCost}）`, 'danger'); return; }
      const isTrait = slotType === 'trait';
      equipForgeActiveSlot = isTrait ? 'trait' : 'affix';
      state.game.abyssDust -= rfCost;
      const nextSrPity = (state.game.reforgePity || 0) + 1;
      const nextSsrPity = (state.game.reforgeSsrPity || 0) + 1;
      const ssrPityHit = nextSsrPity >= EQUIP_REFORGE_SSR_PITY;
      const srPityHit = nextSrPity >= EQUIP_REFORGE_PITY;
      const pool = isTrait ? EQUIP_TRAIT_POOL : EQUIP_AFFIX_POOL;
      const rolled = rollRandomEntryFromPool(pool, srPityHit, ssrPityHit);
      state.game.reforgePity = (rolled.tier === 'SR' || rolled.tier === 'SSR') ? 0 : nextSrPity;
      state.game.reforgeSsrPity = rolled.tier === 'SSR' ? 0 : nextSsrPity;
      const rMeta = isTrait ? getTraitMeta(rolled.key) : getAffixMeta(rolled.key);
      const oldEntry = isTrait ? getEquipTrait(eqId) : getEquipAffix(eqId);
      const scale = getEquipAffixScale(cat);
      if (!oldEntry) {
        if (isTrait) state.game.equipTrait[eqId] = rolled;
        else state.game.equipAffix[eqId] = rolled;
        window._pendingReforge = null;
        showToast(`${isTrait ? '◈' : '✦'} 獲得${isTrait ? '星界異能' : '星界主詞條'} [${rolled.tier}] ${rMeta ? `${rMeta.label} ${rMeta.fmt(rolled.val * scale)}` : rolled.key}！`, 'gold');
      } else {
        window._pendingReforge = { itemId: eqId, slot: slotType, oldEntry: { ...oldEntry }, newEntry: rolled };
      }
      saveState();
      updateHUD();
      if (currentTab === 'battle') renderCurrentView();
      if (typeof playSfx === 'function') playSfx(rolled.tier === 'SSR' ? 'gacha_rare' : 'equip');
      openEquipForgeModal(eqId);
    }

    function rollEquipAffix(eqId) {
      rollEquipAffixSlot(eqId, 'affix');
    }

    function applyPendingEquipAffix(eqId) {
      if (!window._pendingReforge || window._pendingReforge.itemId !== eqId) return;
      ensureAbyssState();
      const isTrait = window._pendingReforge.slot === 'trait';
      const entry = window._pendingReforge.newEntry || window._pendingReforge.newAffix;
      if (entry) {
        if (isTrait) state.game.equipTrait[eqId] = entry;
        else state.game.equipAffix[eqId] = entry;
      }
      window._pendingReforge = null;
      saveState();
      updateHUD();
      if (currentTab === 'battle') renderCurrentView();
      if (typeof playSfx === 'function') playSfx('equip');
      showToast(isTrait ? '◈ 已套用新星界異能！' : '✦ 已套用新星界主詞條！', 'gold');
      openEquipForgeModal(eqId);
    }

    function discardPendingEquipAffix(eqId) {
      const isTrait = window._pendingReforge && window._pendingReforge.slot === 'trait';
      window._pendingReforge = null;
      showToast(isTrait ? '已保留原有星界異能' : '已保留原有星界主詞條', 'info');
      openEquipForgeModal(eqId);
    }

    function updatePlayerName(v) { state.player.name = v.trim() || '賽博浪人'; saveState(); updateHUD(); }
    function equipTitle(id) {
      state.player.equippedTitle = id;
      const tObj = TITLES_CATALOG.find(x => x.id === id);
      if (tObj && (tObj.tier === 'SSR' || tObj.tier === 'S')) {
        if (typeof playSfx === 'function') playSfx('levelup');
        if (tObj.tier === 'SSR' && typeof launchConfetti === 'function') launchConfetti({ particleCount: 55, spread: 60 });
        showToast(`已裝備 ${TITLE_TIERS[tObj.tier].label} 稱號：「${tObj.name}」！`, 'gold');
      }
      saveState();
      updateHUD();
      openProfileHubModal('titles');
    }
    function copyFlexText() {
      const g = state.game, t = getEquippedTitleObj();
      const dRank = ensureDisciplineState().rank, dTier = getDisciplineTierInfo(dRank);
      const dPow = getDisciplinePowerExp(dRank);
      const powTxt = dPow > 1 ? ` · 次方 ^${dPow.toFixed(2)}` : '';
      const brAllTier = Math.max((g.bossRush && g.bossRush.allTimeBestTier) || 0, (g.bossRush && g.bossRush.bestTier) || 0);
      const brTag = typeof formatBossRushTierTag === 'function' ? formatBossRushTierTag(brAllTier) : `T${brAllTier}`;
      const txt = `⚔️【LifeQuest OS 賽博武士戰績】\n冒險者：${state.player.name}｜稱號：《${t.name}》\n🌿 自律共鳴：Lv.${dRank}【${dTier.name}】（終傷 ${fmtMultCompact(getDisciplineDamageMult(dRank))}${powTxt}）\n🏰 最高推關：第 ${g.maxStage} 關（已轉生 ${g.prestiges} 次）｜🔥 試煉最高：${brTag}\n⚡ 總輸出：${fmtNum(getTotalCombinedDps())}/s｜武士攻速：${getSamuraiAps().toFixed(2)} 刀/秒\n💎 遠古聖物：${getOwnedArtifactCount()}/${ARTIFACT_CATALOG.length}｜解鎖稱號：${state.player.unlockedTitles.length}/${TITLES_CATALOG.length}\n自律每一天，現實與賽博深淵同步進化！`;
      try { if (navigator.clipboard) navigator.clipboard.writeText(txt); else { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } } catch (_) {}
      showToast('已複製社群炫耀文案！', 'success');
    }
    function downloadFlexCardPNG() {
      const c = document.createElement('canvas'); c.width = 900; c.height = 500;
      const ctx = c.getContext('2d'), g = state.game, t = getEquippedTitleObj();
      const dRank = ensureDisciplineState().rank, dTier = getDisciplineTierInfo(dRank);
      const dPow = getDisciplinePowerExp(dRank);
      const powTxt = dPow > 1 ? ` · ^${dPow.toFixed(2)}` : '';
      const bg = ctx.createLinearGradient(0, 0, 900, 500); bg.addColorStop(0, '#05070E'); bg.addColorStop(0.5, '#0F172A'); bg.addColorStop(1, '#1E1038');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 900, 500);
      ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 5; ctx.strokeRect(18, 18, 864, 464);
      ctx.fillStyle = '#22D3EE'; ctx.font = '700 18px sans-serif'; ctx.fillText('LIFEQUEST OS · CYBERPUNK SAMURAI IDLE RPG', 52, 70);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px sans-serif'; ctx.fillText(state.player.name, 52, 130);
      ctx.fillStyle = '#FBBF24'; ctx.font = '700 24px sans-serif'; ctx.fillText(`《 ${t.name} 》  ·  自律共鳴 Lv.${dRank}【${dTier.name}】`, 52, 174);
      ctx.save(); ctx.scale(2.2, 2.2); drawCyberSamurai(ctx, 315, 34, 1.2, 0.4, 1.0, null); ctx.restore();
      const boxes = [
        { k: '最高推關', v: `STAGE ${g.maxStage}`, c: '#FBBF24' },
        { k: '武士攻速', v: `${getSamuraiAps().toFixed(2)}/s`, c: '#22D3EE' },
        { k: '總輸出 DPS', v: `${fmtNum(getTotalCombinedDps())}`, c: '#34D399' },
        { k: '遠古聖物', v: `${getOwnedArtifactCount()}/${ARTIFACT_CATALOG.length}`, c: '#C084FC' }
      ];
      boxes.forEach((b, i) => {
        const bx = 52 + i * 202; ctx.fillStyle = 'rgba(10,15,29,0.88)'; ctx.fillRect(bx, 240, 186, 110);
        ctx.strokeStyle = 'rgba(148,163,184,0.25)'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, 240, 186, 110);
        ctx.fillStyle = '#94A3B8'; ctx.font = '600 15px sans-serif'; ctx.fillText(b.k, bx + 16, 274);
        ctx.fillStyle = b.c; ctx.font = '800 26px monospace'; ctx.fillText(b.v, bx + 16, 320);
      });
      const hbCard = getHealthStreakBuffs();
      ctx.fillStyle = '#CBD5E1'; ctx.font = '600 18px sans-serif';
      ctx.fillText(`四大自律連勝｜飲水 ${hbCard.waterDays}天 · 飲食 ${hbCard.dietDays}天 · 運動 ${hbCard.workoutDays}天 · 日記 ${hbCard.journalDays}天`, 52, 408);
      ctx.fillStyle = '#64748B'; ctx.font = '500 14px sans-serif';
      const brBest = (g.bossRush && g.bossRush.allTimeBestDamage) || 0;
      const brAllTier = Math.max((g.bossRush && g.bossRush.allTimeBestTier) || 0, (g.bossRush && g.bossRush.bestTier) || 0);
      const brTag = typeof formatBossRushTierTag === 'function' ? formatBossRushTierTag(brAllTier) : `T${brAllTier}`;
      ctx.fillText(`Boss Rush 巔峰：${fmtNum(brBest)} (${brTag}) · 輪迴轉生 ${g.prestiges} 次 · 自律終傷 ${fmtMultCompact(getDisciplineDamageMult(dRank))}${powTxt} · ${getTodayStr()}`, 52, 444);
      c.toBlob(blob => { if (blob) { downloadBlob(blob, `LifeQuest_CyberSamurai_Stage${g.maxStage}.png`); showToast('已下載賽博武士炫耀圖卡 PNG！', 'gold'); } });
    }

    function openSettingsModal() {
      const s = state.settings;
      const p = state.player;
      const toggleRow = (id, title, sub, checked) => `
        <label class="flex items-center justify-between gap-3 p-3 rounded-xl bg-obsidian-950/85 border border-slate-800 cursor-pointer">
          <div>
            <div class="text-xs font-bold text-white">${title}</div>
            <div class="text-[11px] text-slate-400 mt-0.5">${sub}</div>
          </div>
          <input id="${id}" type="checkbox" ${checked ? 'checked' : ''} class="w-4 h-4 rounded border-slate-600 bg-slate-900 text-cyan-500" />
        </label>
      `;

      openModal(`
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 onclick="secretTesterTap()" class="text-lg font-extrabold text-white flex items-center gap-2 select-none"><i data-lucide="settings" class="w-5 h-5 text-cyan-400"></i>設定</h3>
            <button onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <form onsubmit="saveAllSettings(event)" class="space-y-3">
            <div class="space-y-2">
              <div class="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">戰鬥與視覺特效</div>
              ${toggleRow('set-dmg-num', '武士傷害跳字特效', '顯示武士斬擊、殘影與暴擊數字（不影響 +G 與試煉突破提示）', s.showDamageNumbers !== false)}
              ${toggleRow('set-hero-dmg-num', '英雄傷害跳字特效（淺藍／紫暴擊）', '顯示英雄淺藍普攻與紫色放大暴擊跳字', s.showHeroDamageNumbers !== false)}
              ${toggleRow('set-compact-dmg', '精簡跳字模式', '僅保留暴擊、殘影與技能大招跳字，隱藏一般小字', !!s.compactDamageNumbers)}
              ${toggleRow('set-screen-fx', '畫面震動與全螢幕閃光', '關閉後停用所有暴擊／大招震動與閃白效果', s.screenEffectsEnabled !== false)}
              ${toggleRow('set-low-power', '省電戰鬥模式', '關閉粒子碎片並大幅減少拖尾殘影，適合長時間掛機', !!s.lowPowerBattle)}
              <div class="p-3 rounded-xl bg-obsidian-950/85 border border-cyan-500/30 space-y-2.5">
                <label class="flex items-center justify-between gap-3 cursor-pointer">
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-white">沉穩賽博重低音音效</div>
                    <div class="text-[10px] text-slate-400 mt-0.5">暖低通電漿重低音母帶；切離戰場分頁時自動靜音所有戰鬥音效</div>
                  </div>
                  <input id="set-sound" type="checkbox" ${s.soundEnabled ? 'checked' : ''} class="w-4 h-4 accent-cyan-400 shrink-0" />
                </label>
                <div class="space-y-1 pt-1.5 border-t border-slate-800/80">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="text-slate-300 font-semibold">總音量</span>
                    <span id="set-sfx-vol-label" class="font-mono font-bold text-cyan-300">${Math.round((typeof getSfxVolume === 'function' ? getSfxVolume() : 0.65) * 100)}%</span>
                  </div>
                  <input id="set-sfx-vol" type="range" min="10" max="100" step="5" value="${Math.round((typeof getSfxVolume === 'function' ? getSfxVolume() : 0.65) * 100)}" oninput="onSfxVolInput(this.value)" class="w-full accent-cyan-400 cursor-pointer" />
                </div>
                <label class="flex items-center justify-between gap-3 pt-1.5 border-t border-slate-800/80 cursor-pointer">
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold text-slate-200">戰場背景打擊音</div>
                    <div class="text-[10px] text-slate-400 mt-0.5">關閉時仍保留主動技、破王、開箱、換裝與生活打卡音效</div>
                  </div>
                  <input id="set-combat-hit-sfx" type="checkbox" ${s.combatHitSfxEnabled !== false ? 'checked' : ''} class="w-4 h-4 accent-cyan-400 shrink-0" />
                </label>
                <div class="pt-1.5 border-t border-slate-800/80 space-y-1.5">
                  <div class="text-[10px] text-slate-400 font-semibold">即時試聽（不更動目前靜音設定）</div>
                  <div class="grid grid-cols-3 gap-1.5">
                    <button type="button" onclick="previewSfx('combo')" class="py-1.5 px-2 rounded-lg bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-slate-200 transition">連打4拍</button>
                    <button type="button" onclick="previewSfx('crit')" class="py-1.5 px-2 rounded-lg bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-slate-200 transition">暴擊重拳</button>
                    <button type="button" onclick="previewSfx('kill')" class="py-1.5 px-2 rounded-lg bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-slate-200 transition">擊殺</button>
                    <button type="button" onclick="previewSfx('iaido')" class="py-1.5 px-2 rounded-lg bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-slate-200 transition">居合必殺</button>
                    <button type="button" onclick="previewSfx('boss_kill')" class="py-1.5 px-2 rounded-lg bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-slate-200 transition">魔王擊破</button>
                    <button type="button" onclick="previewSfx('chest')" class="py-1.5 px-2 rounded-lg bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-slate-200 transition">禮包開箱</button>
                  </div>
                </div>
              </div>
              ${toggleRow('set-confetti', '里程碑與開箱煙火慶祝', '連勝里程碑、冷卻區忍住不買、成就領獎與高階抽裝煙火', s.confettiEnabled !== false)}
              ${toggleRow('set-nav-badges', '分頁提示紅點與獎勵角標', '未檢視的日常板塊顯示紅點（點開即消），寶箱／聖物／天賦／到期冷卻顯示彩色角標', s.showNavBadges !== false)}
            </div>

            <div class="space-y-2 pt-1">
              <div class="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">個人資料與日常目標</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label class="block text-[11px] text-slate-400 mb-1">角色暱稱</label>
                  <input id="set-name" type="text" required value="${esc(p.name || '賽博浪人')}" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                </div>
                <div>
                  <label class="block text-[11px] text-slate-400 mb-1">每日飲水目標 (ml)</label>
                  <input id="set-water" type="number" min="500" max="6000" step="100" required value="${s.waterGoal || 2000}" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                </div>
                <div>
                  <label class="block text-[11px] text-slate-400 mb-1">每日熱量目標 (kcal)</label>
                  <input id="set-cal" type="number" min="1000" max="5000" step="50" required value="${s.calorieTarget || 2000}" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                </div>
                <div>
                  <label class="block text-[11px] text-slate-400 mb-1">目標體重 (kg)</label>
                  <input id="set-weight" type="number" min="30" max="200" step="0.01" value="${s.targetWeight || ''}" placeholder="未設定" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-[11px] text-slate-400 mb-1">每月支出預算上限 (NT$)</label>
                  <input id="set-budget" type="number" min="1000" step="500" required value="${s.monthlyBudget || 25000}" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                </div>
              </div>
            </div>

            ${typeof window.renderAiSettingsSectionHtml === 'function' ? window.renderAiSettingsSectionHtml() : ''}

            <div class="space-y-2 pt-1">
              <div class="text-[11px] font-bold text-sky-300 uppercase tracking-wider">資料與系統</div>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="openBackupModal()" class="py-2.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"><i data-lucide="hard-drive-download" class="w-3.5 h-3.5"></i>本地備份 / 同步</button>
                <button type="button" onclick="closeModal(); switchTab('codex');" class="py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"><i data-lucide="book-open" class="w-3.5 h-3.5"></i>指南與圖鑑</button>
              </div>
              <button type="button" onclick="forceCheckAppUpdate()" class="w-full py-2 px-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/35 text-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>檢查並載入最新版本（目前 ${typeof CHANGELOG_ENTRIES !== 'undefined' && CHANGELOG_ENTRIES[0] ? esc(CHANGELOG_ENTRIES[0].ver) : ''}・不清除任何存檔）</button>
              <button type="button" onclick="resetOnboardingGuide()" class="w-full py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"><i data-lucide="compass" class="w-3.5 h-3.5"></i>重看啟動協議（新手引導，不清除任何存檔）</button>
            </div>

            <div class="flex gap-2 pt-2">
              <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
              <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm">儲存設定</button>
            </div>
          </form>
        </div>
      `);
    }

    let _secretTapCount = 0;
    let _secretTapTimer = null;
    function secretTesterTap() {
      _secretTapCount++;
      clearTimeout(_secretTapTimer);
      _secretTapTimer = setTimeout(() => { _secretTapCount = 0; }, 2800);
      if (_secretTapCount >= 5) {
        _secretTapCount = 0;
        clearTimeout(_secretTapTimer);
        state.settings.testerMode = true;
        saveState();
        updateHUD();
        closeModal();
        renderCurrentView();
        openTesterModal();
      }
    }

    function disableTesterMode() {
      state.settings.testerMode = false;
      saveState();
      updateHUD();
      closeModal();
      renderCurrentView();
      showToast('已關閉並隱藏測試員模式', 'info');
    }

    function saveAllSettings(e) {
      e.preventDefault();
      state.settings.showDamageNumbers = document.getElementById('set-dmg-num').checked;
      state.settings.showHeroDamageNumbers = document.getElementById('set-hero-dmg-num').checked;
      state.settings.compactDamageNumbers = document.getElementById('set-compact-dmg').checked;
      state.settings.screenEffectsEnabled = document.getElementById('set-screen-fx').checked;
      state.settings.lowPowerBattle = document.getElementById('set-low-power').checked;
      state.settings.soundEnabled = document.getElementById('set-sound').checked;
      const volEl = document.getElementById('set-sfx-vol');
      if (volEl) {
        const nextVol = Math.max(0.05, Math.min(1, (Number(volEl.value) || 65) / 100));
        if (typeof updateSfxMasterVolume === 'function') updateSfxMasterVolume(nextVol);
        else state.settings.sfxVolume = nextVol;
      }
      const chEl = document.getElementById('set-combat-hit-sfx');
      if (chEl) state.settings.combatHitSfxEnabled = chEl.checked;
      if (typeof syncSoundButtons === 'function') syncSoundButtons();
      state.settings.confettiEnabled = document.getElementById('set-confetti').checked;
      const nbEl = document.getElementById('set-nav-badges');
      if (nbEl) state.settings.showNavBadges = nbEl.checked;
      if (typeof updateNavBadges === 'function') updateNavBadges();
      if (!state.settings.screenEffectsEnabled) { screenShake = 0; screenFlashes.length = 0; }
      if (state.settings.lowPowerBattle) { particles.length = 0; }
      const newName = document.getElementById('set-name').value.trim();
      if (newName) state.player.name = newName;
      state.settings.waterGoal = Math.max(500, Number(document.getElementById('set-water').value) || 2000);
      state.settings.calorieTarget = Math.max(1000, Number(document.getElementById('set-cal').value) || 2000);
      const twRaw = document.getElementById('set-weight').value.trim();
      if (twRaw !== '') state.settings.targetWeight = +Math.max(30, Math.min(200, Number(twRaw) || 70)).toFixed(2);
      state.settings.monthlyBudget = Math.max(1000, Number(document.getElementById('set-budget').value) || 25000);
      if (!state.settings.showDamageNumbers && !state.settings.showHeroDamageNumbers) floatTexts.length = 0;
      if (typeof window.saveAiSettingsFromModal === 'function') window.saveAiSettingsFromModal();
      saveState();
      updateHUD();
      closeModal();
      renderCurrentView();
      showToast('已更新並儲存所有設定！', 'success');
    }

    const TESTER_SNAPSHOT_KEY = 'lifequest_tester_snapshot_v1';
    function openTesterModal() {
      const g = state.game;
      const hasSnap = !!localStorage.getItem(TESTER_SNAPSHOT_KEY);
      openModal(`
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-extrabold text-fuchsia-300 flex items-center gap-2"><i data-lucide="flask-conical" class="w-5 h-5"></i>測試員面板（DEV）</h3>
            <button onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div class="p-2 rounded-xl bg-obsidian-950 border border-slate-800"><div class="text-[10px] text-slate-400">目前 / 最高關卡</div><div class="text-xs font-extrabold text-white">${g.stage} / ${g.maxStage || 1}</div></div>
            <div class="p-2 rounded-xl bg-obsidian-950 border border-slate-800"><div class="text-[10px] text-slate-400">金幣</div><div class="text-xs font-extrabold text-amber-300">${fmtNum(g.gold)} G</div></div>
            <div class="p-2 rounded-xl bg-obsidian-950 border border-slate-800"><div class="text-[10px] text-slate-400">聖物 / 寶箱</div><div class="text-xs font-extrabold text-purple-300">${fmtNum(g.relics)} / ${g.chests}</div></div>
            <div class="p-2 rounded-xl bg-obsidian-950 border border-slate-800"><div class="text-[10px] text-slate-400">天賦 SP / 自律 AP</div><div class="text-xs font-extrabold text-cyan-300">${getAvailableSkillPoints().free} SP / ${getAvailableSkillPoints().apFree} AP</div></div>
          </div>

          <div class="p-3 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/30 space-y-2">
            <div class="text-[11px] font-bold text-fuchsia-200">存檔安全快照（測試完可一鍵還原真實進度）</div>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="testerSaveSnapshot()" class="py-2 px-2.5 rounded-lg bg-fuchsia-600/80 hover:bg-fuchsia-500 text-white text-xs font-bold">建立測試前快照</button>
              <button onclick="testerRestoreSnapshot()" ${hasSnap ? '' : 'disabled'} class="py-2 px-2.5 rounded-lg ${hasSnap ? 'bg-emerald-600/80 hover:bg-emerald-500 text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'} text-xs font-bold">${hasSnap ? '還原測試前快照' : '尚無快照'}</button>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">關卡跳轉與系統解鎖</div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button onclick="testerAction('stage_add', 10)" class="py-2 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold">+10 關</button>
              <button onclick="testerAction('stage_add', 50)" class="py-2 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold">+50 關</button>
              <button onclick="testerAction('stage_set', 100)" class="py-2 px-2 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 hover:bg-cyan-500/30 text-xs font-bold">直達 100 關</button>
              <button onclick="testerAction('stage_set', 250)" class="py-2 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold">直達 250 關</button>
              <button onclick="testerAction('stage_set', 500)" class="py-2 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold">直達 500 關</button>
              <button onclick="testerAction('unlock_prestige')" class="py-2 px-2 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-200 hover:bg-purple-500/30 text-xs font-bold">解鎖轉生/聖物/天賦</button>
            </div>
            <div class="flex gap-2 pt-1">
              <input id="tester-max-stage-input" type="number" min="1" value="${g.maxStage || 1}" placeholder="輸入最大關卡數" class="flex-1 px-3 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white font-mono" />
              <button onclick="testerSetMaxStage()" class="px-3 py-1.5 rounded-lg bg-emerald-600/85 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap shrink-0">修改最大關卡數</button>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-[11px] font-bold text-amber-300 uppercase tracking-wider">資源與抽箱補給</div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button onclick="testerAction('gold', 1e6)" class="py-2 px-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200 hover:bg-amber-500/25 text-xs font-semibold">+1M 金幣</button>
              <button onclick="testerAction('gold', 1e12)" class="py-2 px-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200 hover:bg-amber-500/25 text-xs font-semibold">+1T 金幣</button>
              <button onclick="testerAction('gold', 1e24)" class="py-2 px-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200 hover:bg-amber-500/25 text-xs font-semibold">+1e24 金幣</button>
              <button onclick="testerAction('gold', 1e60)" class="py-2 px-2 rounded-lg bg-amber-500/25 border border-amber-400/50 text-amber-100 hover:bg-amber-500/35 text-xs font-extrabold">+1e60 金幣</button>
              <button onclick="testerAction('relics', 5000)" class="py-2 px-2 rounded-lg bg-violet-500/15 border border-violet-400/45 text-violet-300 hover:bg-violet-500/25 text-xs font-semibold">+5,000 聖物點</button>
              <button onclick="testerAction('chests', 50)" class="py-2 px-2 rounded-lg bg-orange-500/20 border border-orange-500/50 text-orange-200 hover:bg-orange-500/30 text-xs font-semibold">+50 裝備寶箱</button>
              <button onclick="testerAction('chests', 100)" class="py-2 px-2 rounded-lg bg-orange-500/25 border border-orange-400/60 text-orange-100 hover:bg-orange-500/35 text-xs font-bold">+100 裝備寶箱</button>
              <button onclick="testerAction('max_all_equip')" class="py-2 px-2 rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/55 text-fuchsia-200 hover:bg-fuchsia-500/30 text-xs font-bold">裝備全滿 Lv.10</button>
              <button onclick="testerAction('sp', 20)" class="py-2 px-2 rounded-lg bg-indigo-500/15 border border-indigo-400/45 text-indigo-300 hover:bg-indigo-500/25 text-xs font-semibold">+20 天賦點 (SP)</button>
              <button onclick="testerAction('ap', 20)" class="py-2 px-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/25 text-xs font-semibold">+20 自律點 (AP)</button>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-[11px] font-bold text-sky-300 uppercase tracking-wider">武士、英雄與系統模擬</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button onclick="testerAction('samurai_lv', 100)" class="py-2 px-2.5 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-200 hover:bg-sky-500/25 text-xs font-semibold">武士等級 +100</button>
              <button onclick="testerAction('unlock_all_heroes')" class="py-2 px-2.5 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-200 hover:bg-sky-500/25 text-xs font-semibold">解鎖全部 12 英雄（+50 級）</button>
              <button onclick="testerAction('all_heroes_lv', 100)" class="py-2 px-2.5 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-200 hover:bg-sky-500/25 text-xs font-semibold">已擁有英雄全體 +100 級</button>
              <button onclick="testerAction('buffs_full')" class="py-2 px-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/25 text-xs font-semibold">補滿 MP ＋ 觸發全部自律 Buff</button>
              <button onclick="testerAction('sim_offline')" class="sm:col-span-2 py-2.5 px-3 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold">模擬離線 4 小時（立即觸發離線自動推關戰報）</button>
            </div>
          </div>

          <div class="flex gap-2 pt-2 border-t border-slate-800">
            <button onclick="disableTesterMode()" class="flex-1 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-200 text-xs font-bold">關閉測試員模式</button>
            <button onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold">僅關閉視窗</button>
          </div>
        </div>
      `);
    }

    function testerSaveSnapshot() {
      try {
        localStorage.setItem(TESTER_SNAPSHOT_KEY, JSON.stringify(state));
        showToast('已建立測試前完整存檔快照！', 'success');
        openTesterModal();
      } catch (e) { showToast('建立快照失敗', 'danger'); }
    }

    function testerSetMaxStage() {
      const inp = document.getElementById('tester-max-stage-input');
      const v = Math.max(1, Math.floor(Number(inp ? inp.value : 0) || 0));
      if (!v) return showToast('請輸入有效的關卡數（≥ 1）', 'info');
      state.game.maxStage = v;
      saveState();
      updateHUD();
      renderCurrentView();
      showToast(`已將最大關卡數設為第 ${fmtNum(v)} 關`, 'success');
      openTesterModal();
    }

    function testerRestoreSnapshot() {
      try {
        const raw = localStorage.getItem(TESTER_SNAPSHOT_KEY);
        if (!raw) return showToast('尚未建立測試前快照', 'info');
        state = runStateMigrations(deepMergeState(createDefaultState(true), JSON.parse(raw)));
        state.settings.testerMode = true;
        spawnMonster();
        saveState();
        updateHUD();
        renderCurrentView();
        showToast('已還原至測試前存檔快照！', 'success');
        openTesterModal();
      } catch (e) { showToast('還原快照失敗', 'danger'); }
    }

    function testerAction(type, val) {
      const g = state.game;
      if (type === 'stage_add') {
        g.stage = Math.max(1, g.stage + val);
        g.maxStage = Math.max(g.maxStage, g.stage);
        g.wave = 1; g.bossFailed = false;
        spawnMonster();
        showToast(`已跳至第 ${g.stage} 關！`, 'info');
      } else if (type === 'stage_set') {
        g.stage = val;
        g.maxStage = Math.max(g.maxStage, val);
        g.wave = 1; g.bossFailed = false;
        spawnMonster();
        showToast(`已直達第 ${g.stage} 關！`, 'info');
      } else if (type === 'unlock_prestige') {
        g.maxStage = Math.max(g.maxStage, 100);
        g.prestiges = Math.max(1, g.prestiges);
        g.relics = (g.relics || 0) + 500;
        g.skillPointsEarned = (g.skillPointsEarned || 0) + 10;
        showToast('已解鎖轉生、聖物與天賦系統（+500 聖物點、+10 天賦點 (SP)）！', 'reward');
      } else if (type === 'gold') {
        g.gold += val;
        showToast(`已補給 +${fmtNum(val)} G！`, 'gold');
      } else if (type === 'relics') {
        g.relics = (g.relics || 0) + val;
        showToast(`已補給 +${fmtNum(val)} 聖物點！`, 'reward');
      } else if (type === 'chests') {
        g.chests = (g.chests || 0) + val;
        showToast(`已補給 +${val} 個裝備寶箱！`, 'reward');
      } else if (type === 'max_all_equip') {
        EQUIPMENT_CATALOG.forEach(e => { g.ownedEquip[e.id] = 10; });
        g.maxStage = Math.max(g.maxStage || 1, 1000);
        invalidatePerfCaches();
        showToast('已將全部 100 件裝備升滿 Lv.10，解鎖【星界秘寶轉蛋機】！', 'gold');
      } else if (type === 'sp') {
        g.skillPointsEarned = (g.skillPointsEarned || 0) + val;
        showToast(`已補給 +${val} 天賦點 (SP)！`, 'success');
      } else if (type === 'ap') {
        g.apEarned = (g.apEarned || 0) + val;
        showToast(`已補給 +${val} 自律專屬點 (AP)！`, 'success');
      } else if (type === 'samurai_lv') {
        g.samuraiLv = (g.samuraiLv || 1) + val;
        showToast(`武士等級 +${val}（目前 Lv.${g.samuraiLv}）！`, 'success');
      } else if (type === 'unlock_all_heroes') {
        HERO_CATALOG.forEach(h => { g.heroes[h.id] = (g.heroes[h.id] || 0) + 50; });
        showToast('已解鎖全部 12 位英雄並各提升 50 級！', 'reward');
      } else if (type === 'all_heroes_lv') {
        let cnt = 0;
        HERO_CATALOG.forEach(h => { if ((g.heroes[h.id] || 0) > 0) { g.heroes[h.id] += val; cnt++; } });
        if (cnt === 0) HERO_CATALOG.forEach(h => { g.heroes[h.id] = val; });
        showToast(`英雄全體 +${val} 級！`, 'success');
      } else if (type === 'buffs_full') {
        g.mana = getMaxMana();
        const until = Date.now() + 2 * 3600 * 1000;
        g.lifeBuffs = { overloadUntil: until };
        showToast('已補滿 MP 並啟動 2 小時全自律 Buff！', 'success');
      } else if (type === 'sim_offline') {
        g.lastActiveTs = Date.now() - 4 * 3600 * 1000;
        saveState();
        closeModal();
        checkOfflineEarnings();
        updateHUD();
        renderCurrentView();
        return;
      }
      saveState();
      updateHUD();
      renderCurrentView();
      openTesterModal();
    }

    const LIFE_SETTINGS_KEYS = [
      'settings', 'habits', 'shortGoals', 'waterLogs', 'waterGoalRewarded',
      'weights', 'weightRewarded', 'healthStreakClaimed', 'journalRewarded',
      'mealTypes', 'mealPresets', 'meals', 'workoutCategories', 'workoutCategoryFields', 'workoutPartGroupList', 'workoutBodyParts', 'workoutBodyPartGroups',
      'workoutPresets', 'workoutGroups', 'workouts', 'financeCategories',
      'coolingEnabledCats', 'txPresets', 'recurringTx', 'recurringImported',
      'categoryBudgets', 'coolingItems', 'txRewardTracker', 'coolingAddTracker',
      'noSpendDates', 'noSpendRewarded', 'financeStreakClaimed', 'budgetRewardClaimed',
      'transactions', 'journals', 'activityLog'
    ];
    function openBackupModal() {
      const rbInfo = getRollingBackupInfo();
      const rbTime = rbInfo && rbInfo.ts ? new Date(rbInfo.ts).toLocaleString('zh-TW', { hour12: false }) : '尚未產生';
      openModal(`
        <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">本地資料庫與跨裝置同步</h3><button onclick="closeModal()" class="text-slate-400 hover:text-white"><i data-lucide="x" class="w-5 h-5"></i></button></div>
        <p class="text-xs text-slate-400 mb-4">所有賽博裝備、聖物、天賦與生活紀錄皆存在本地端，透過 JSON 即可在 Z Fold 7 與電腦間無損同步。</p>
        <div class="space-y-3">
          <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/35 flex items-center justify-between gap-2 text-xs">
          <div class="min-w-0">
            <div class="font-bold text-emerald-300">自動滾動備援存檔（每 5 分鐘雙層保護）</div>
            <div class="text-[10px] text-slate-400 mt-0.5 truncate">${rbInfo ? `最高第 ${rbInfo.stage} 關 · ${rbTime}` : '有進度後自動產生備份槽'}</div>
          </div>
          <button onclick="restoreRollingBackup()" ${rbInfo ? '' : 'disabled'} class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 ${rbInfo ? 'bg-emerald-500 hover:bg-emerald-400 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">一鍵還原</button>
        </div>
        <button onclick="exportJSONBackup()" class="w-full flex justify-between p-3.5 rounded-xl bg-sky-500/15 border border-sky-500/35 text-sky-200 text-sm font-bold"><span>匯出完整 JSON 備份檔</span><i data-lucide="download" class="w-4 h-4"></i></button>
          <label class="w-full flex justify-between p-3.5 rounded-xl bg-indigo-500/15 border border-indigo-500/35 text-indigo-200 text-sm font-bold cursor-pointer"><span>匯入完整 JSON 備份檔（同步／還原）</span><input type="file" accept=".json,application/json" onchange="importJSONBackup(event)" class="hidden" /><i data-lucide="upload" class="w-4 h-4"></i></label>
          <div class="pt-3 border-t border-slate-800 space-y-2">
            <div class="text-[11px] font-bold text-emerald-300">生活習慣與設定專用備份（不動到遊戲進度）</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button onclick="exportLifeSettingsJSON()" class="flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-xs font-bold"><span>僅匯出生活與習慣</span><i data-lucide="download" class="w-3.5 h-3.5"></i></button>
              <label class="flex items-center justify-between px-3 py-2.5 rounded-xl bg-teal-500/15 border border-teal-500/35 text-teal-200 text-xs font-bold cursor-pointer"><span>僅匯入生活與習慣</span><input type="file" accept=".json,application/json" onchange="importLifeSettingsJSON(event)" class="hidden" /><i data-lucide="upload" class="w-3.5 h-3.5"></i></label>
            </div>
          </div>
          <div class="space-y-2 pt-3 border-t border-slate-800">
            <button onclick="resetGameProgressOnly()" class="w-full py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 text-xs font-bold">僅重置遊戲進度至第 1 關（完整保留所有生活紀錄）</button>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="confirmReset(true)" class="py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold">全部清空（空白開始）</button>
              <button onclick="confirmReset(false)" class="py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">全部重置預設範本</button>
            </div>
          </div>
        </div>
      `);
    }
    function exportJSONBackup() { downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), `LifeQuest_CyberRPG_${getTodayStr()}.json`); showToast('已匯出本地 JSON 備份檔', 'success'); }
    function exportLifeSettingsJSON() {
      const payload = { lifeSettingsOnly: true, schemaVersion: DATA_SCHEMA_VERSION, exportedAt: new Date().toISOString() };
      LIFE_SETTINGS_KEYS.forEach(k => { if (state[k] !== undefined) payload[k] = state[k]; });
      downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `LifeQuest_LifeSettings_${getTodayStr()}.json`);
      showToast('已匯出生活習慣與設定檔（不含遊戲進度）', 'success');
    }
    function importLifeSettingsJSON(ev) {
      const f = ev.target.files && ev.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = (e) => {
        try {
          const p = JSON.parse(e.target.result);
          if (!p || (!p.lifeSettingsOnly && !p.habits && !p.settings)) { showToast('非有效生活設定檔格式', 'danger'); return; }
          const def = createDefaultState(true);
          LIFE_SETTINGS_KEYS.forEach(k => {
            if (p[k] !== undefined) {
              state[k] = (k === 'settings') ? { ...def.settings, ...p.settings, testerMode: state.settings.testerMode } : p[k];
            }
          });
          saveState(); updateHUD(); closeModal(); renderCurrentView();
          showToast('已匯入生活與習慣設定（目前遊戲進度完整保留）！', 'success');
        } catch (_) { showToast('JSON 解析失敗', 'danger'); }
      };
      r.readAsText(f);
    }
    function importJSONBackup(ev) {
      const f = ev.target.files && ev.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = (e) => {
        try {
          const p = JSON.parse(e.target.result);
          if (!p || !p.game || !p.player) { showToast('檔案格式不符', 'danger'); return; }
          state = runStateMigrations(deepMergeState(createDefaultState(true), p));
          spawnMonster(); saveState(); updateHUD(); closeModal(); renderCurrentView();
          if (typeof renderHeroThumbnails === 'function') renderHeroThumbnails();
          showToast('同步匯入成功！', 'success');
        } catch (_) { showToast('JSON 解析失敗', 'danger'); }
      };
      r.readAsText(f);
    }
    function confirmReset(clean) { openModal(`<h3 class="text-lg font-bold text-white mb-2">${clean ? '確定清空範例、從零開始？' : '確定重置回預設範本？'}</h3><p class="text-xs text-slate-400 mb-4">此操作會覆蓋目前本地資料。</p><div class="flex gap-2"><button onclick="openBackupModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">返回</button><button onclick="executeReset(${clean})" class="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold">確認執行</button></div>`); }
    function executeReset(clean) { _allowResetOverwrite = true; _idbRestoreDone = true; state = createDefaultState(clean); spawnMonster(); saveState(); _allowResetOverwrite = false; updateHUD(); closeModal(); renderCurrentView(); showToast('已完成重置', 'success'); }
    function resetGameProgressOnly() {
      const fresh = createDefaultState(false);
      state.game = fresh.game;
      state.player.equippedTitle = 't_stg1';
      state.player.unlockedTitles = ['t_stg1'];
      checkTitleUnlocks();
      spawnMonster(); saveState(); updateHUD(); closeModal(); renderCurrentView();
      showToast('已重置遊戲進度至第 1 關（生活紀錄已完整保留）！', 'gold');
    }
    function downloadBlob(blob, fn) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = fn; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 200); }
    function exportFinanceCSV() {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedFinanceTools'); const h = '\uFEFF日期,類型,分類,金額,備註\n'; const rows = state.transactions.map(t => `${t.date},${t.type === 'income' ? '收入' : '支出'},"${(t.category || '').replace(/"/g, '""')}",${t.amount},"${(t.note || '').replace(/"/g, '""')}"`).join('\n'); downloadBlob(new Blob([h + rows], { type: 'text/csv;charset=utf-8;' }), `LifeQuest_Finance_${getTodayStr()}.csv`); }
    function exportWorkoutsCSV() { const h = '\uFEFF日期,運動類型,訓練部位,重量(kg),次數,組數,距離(km),坡度(%),速度(km/h),備註\n'; const rows = state.workouts.map(w => `${w.date},"${(w.type || '').replace(/"/g, '""')}","${(Array.isArray(w.parts) ? w.parts.join(' / ') : '').replace(/"/g, '""')}",${w.weight ?? ''},${w.reps ?? ''},${w.sets ?? ''},${w.distance ?? ''},${w.incline ?? ''},${w.speed ?? ''},"${(w.note || '').replace(/"/g, '""')}"`).join('\n'); downloadBlob(new Blob([h + rows], { type: 'text/csv;charset=utf-8;' }), `LifeQuest_Workouts_${getTodayStr()}.csv`); }

