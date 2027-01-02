    function setCodexSubtab(sub) { codexSubtab = sub; renderCurrentView(); }
    let lastRenderedGuideSections = [];
    let guideCategoryFilter = 'all';
    let guideSearchQuery = '';
    let guideRoadmapExpanded = true;
    const ROADMAP_STAGES = [
      {
        key: 'newbie', title: '新手期', badge: 'Stage 1–100', minStage: 1, nextStage: 101,
        accent: 'border-cyan-400/60', pill: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45', bar: 'from-cyan-400 to-sky-400',
        unlocks: '自動戰鬥與主動技、12 位賽博英雄、裝備寶箱與四流派切套、9 大生活模組與自律共鳴外掛引擎、每週試煉王（50 關）',
        desc: '建立每日 2 個不同生活模組的自律節奏，推向第 100 關開啟首次輪迴轉生。',
        jump: { tab: 'battle', sub: 'heroes', label: '前往戰場' }
      },
      {
        key: 'early', title: '前期', badge: 'Stage 101–1,000', minStage: 101, nextStage: 1001,
        accent: 'border-emerald-400/60', pill: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45', bar: 'from-emerald-400 to-cyan-400',
        unlocks: '輪迴轉生與 Wave 1–2 遠古聖物、一鍵／自動開階、高階裝備卡池（SSR 800 關登場）、四流派天賦樹深化',
        desc: '透過轉生累積聖物與天賦，快速突破百關並挑戰千關大門。',
        jump: { tab: 'battle', sub: 'artifacts', label: '前往聖物與轉生' }
      },
      {
        key: 'mid', title: '中期', badge: 'Stage 1,001–3,000', minStage: 1001, nextStage: 3001,
        accent: 'border-fuchsia-400/60', pill: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45', bar: 'from-fuchsia-400 to-purple-400',
        unlocks: '深淵裂隙（每日異變討伐與星塵）、裝備星界超限、四大自律滿貫星塵禮包、英雄星界連續突破（直通 Lv.6000）',
        desc: '每日挑戰裂隙累積虛空星塵，為滿級裝備開啟不被稀釋的星界超限。',
        jump: { action: 'abyss_rift', label: '前往深淵裂隙' }
      },
      {
        key: 'late1', title: '後期・上', badge: 'Stage 3,001–5,000', minStage: 3001, nextStage: 5001,
        accent: 'border-violet-400/60', pill: 'bg-violet-500/20 text-violet-200 border-violet-400/45', bar: 'from-violet-400 to-indigo-400',
        unlocks: 'Wave 3 終極聖物、戰鬥裝雙星界詞條重鑄（主獨立乘區＋流派異能、雙軌保底、4 件詞條共鳴）、3,000+ 轉生星塵',
        desc: '精煉 4 格戰鬥裝雙星界詞條並啟動共鳴，收齊 30 件聖物邁向五千關。',
        jump: { action: 'equip_forge', label: '前往超限重鑄' }
      },
      {
        key: 'late2', title: '後期・下', badge: 'Stage 5,001–8,000', minStage: 5001, nextStage: 8001,
        accent: 'border-amber-400/60', pill: 'bg-amber-500/20 text-amber-200 border-amber-400/45', bar: 'from-amber-400 to-orange-400',
        unlocks: '聖物星界超頻 2.0（加速共鳴、30 件專屬 OC+5 覺醒與擴容、6 階破規里程碑）',
        desc: '突破聖物 OC+5 專屬覺醒並解鎖跨系統破規里程碑，開啟長線指數推關。',
        jump: { action: 'artifact_overdrive', label: '前往超頻殿堂' }
      },
      {
        key: 'end', title: '大後期', badge: 'Stage 8,001+', minStage: 8001, nextStage: null,
        accent: 'border-rose-400/60', pill: 'bg-rose-500/20 text-rose-200 border-rose-400/45', bar: 'from-rose-400 to-amber-400',
        unlocks: '長線萬關推進、第 10,000 關「星界奇點殿堂」（金幣提煉星金核、純經濟核心與高維換匯）、四流派 ∞ 無上限天賦核心、無上限深淵裂隙共鳴與巔峰稱號挑戰',
        desc: '一年以上長線自律陪伴，突破萬關後開啟奇點殿堂承接溢出金幣與星塵，持續推進深淵與自律共鳴巔峰。',
        jump: { tab: 'battle', sub: 'skills', label: '前往天賦樹' }
      }
    ];
    function toggleGuideRoadmap() {
      guideRoadmapExpanded = !guideRoadmapExpanded;
      renderCurrentView();
    }
    function renderGuideRoadmapHtml() {
      const maxStg = Math.max(1, Number((state && state.game && state.game.maxStage) || 1));
      const curStageObj = ROADMAP_STAGES.find(s => maxStg >= s.minStage && (!s.nextStage || maxStg < s.nextStage)) || ROADMAP_STAGES[0];
      const remToNext = curStageObj.nextStage ? Math.max(0, curStageObj.nextStage - maxStg) : 0;
      const cardsHtml = guideRoadmapExpanded ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2.5 border-t border-slate-800/80">
          ${ROADMAP_STAGES.map(s => {
            const isDone = s.nextStage !== null && maxStg >= s.nextStage;
            const isCur = s.key === curStageObj.key;
            const isFuture = maxStg < s.minStage;
            const pct = isCur && s.nextStage
              ? Math.max(2, Math.min(99, Math.round(((maxStg - s.minStage + 1) / (s.nextStage - s.minStage)) * 100)))
              : (isDone ? 100 : 0);
            const cardCls = isDone
              ? 'border-emerald-500/45 bg-emerald-950/15'
              : (isCur ? `${s.accent} bg-obsidian-950/90 ring-1 ring-cyan-400/40 shadow-[0_0_18px_rgba(34,211,238,0.14)]` : 'border-slate-800/80 bg-obsidian-950/55 opacity-70');
            const statusHtml = isDone
              ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold shrink-0">✓ 已達成</span>`
              : (isCur
                ? `<span class="px-1.5 py-0.5 rounded border ${s.pill} text-[10px] font-extrabold shrink-0">📍 目前所在</span>`
                : `<span class="px-1.5 py-0.5 rounded bg-slate-800/90 border border-slate-700 text-slate-400 text-[10px] font-bold shrink-0">🔒 第 ${s.minStage.toLocaleString()} 關（差 ${(s.minStage - maxStg).toLocaleString()}）</span>`);
            return `
              <div class="rounded-xl p-3 border ${cardCls} flex flex-col justify-between gap-2">
                <div class="space-y-1.5">
                  <div class="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-xs sm:text-sm font-black ${isFuture ? 'text-slate-300' : 'text-white'}">${esc(s.title)}</span>
                        <span class="text-[10px] font-mono text-slate-400">${esc(s.badge)}</span>
                      </div>
                    </div>
                    ${statusHtml}
                  </div>
                  <div class="text-[11px] leading-snug ${isFuture ? 'text-slate-400' : 'text-slate-200'}"><span class="text-slate-500 font-bold">解鎖：</span>${esc(s.unlocks)}</div>
                  <div class="text-[10px] leading-snug text-slate-400">${esc(s.desc)}</div>
                  ${isCur && s.nextStage ? `
                    <div class="space-y-1 pt-0.5">
                      <div class="flex justify-between text-[10px] font-mono text-cyan-300">
                        <span>階段進度 ${pct}%</span>
                        <span>距下一階段差 ${remToNext.toLocaleString()} 關</span>
                      </div>
                      <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r ${s.bar}" style="width:${pct}%"></div></div>
                    </div>
                  ` : ''}
                </div>
                ${!isFuture && s.jump ? `
                  <button type="button" onclick='goToGuideTarget(${JSON.stringify(s.jump)})' class="w-full py-1.5 rounded-lg bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-cyan-200 text-[11px] font-bold transition">${esc(s.jump.label)} ▸</button>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : '';
      return `
        <div class="glass-card rounded-2xl p-3 sm:p-3.5 border-cyan-500/30 space-y-2.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-sm font-black text-white flex items-center gap-1.5"><span>🗺️</span><span>六階段成長與解鎖路線圖</span></h3>
                <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${curStageObj.pill}">目前第 ${fmtNum(maxStg)} 關 · ${esc(curStageObj.title)}</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-0.5">${curStageObj.nextStage ? `距離「${esc((ROADMAP_STAGES.find(x => x.minStage === curStageObj.nextStage) || {}).title || '下一階段')}」（第 ${curStageObj.nextStage.toLocaleString()} 關）尚差 <strong class="text-cyan-300 font-mono">${remToNext.toLocaleString()}</strong> 關` : '已踏入大後期無盡征途，持續拓展深淵與自律巔峰！'}</p>
            </div>
            <button type="button" onclick="toggleGuideRoadmap()" class="px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-200 shrink-0 transition">${guideRoadmapExpanded ? '收合' : '展開'} ${guideRoadmapExpanded ? '▴' : '▾'}</button>
          </div>
          ${cardsHtml}
        </div>
      `;
    }
    function setGuideCategory(cat) {
      guideCategoryFilter = cat || 'all';
      renderGuideFilteredResults();
      document.querySelectorAll('[data-guide-cat-btn]').forEach(btn => {
        const active = btn.getAttribute('data-guide-cat-btn') === guideCategoryFilter;
        btn.className = active
          ? 'px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap shrink-0 bg-cyan-500 text-obsidian-950 border border-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.35)] transition'
          : 'px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 bg-obsidian-900/80 text-slate-300 border border-slate-700/80 hover:border-cyan-400/50 hover:text-white transition';
      });
    }
    function onGuideSearchInput(val) {
      guideSearchQuery = (val || '').trim();
      renderGuideFilteredResults();
    }
    function clearGuideFilters() {
      guideCategoryFilter = 'all';
      guideSearchQuery = '';
      const inp = document.getElementById('guide-search-input');
      if (inp) inp.value = '';
      setGuideCategory('all');
    }
    function renderGuideFilteredResults() {
      const box = document.getElementById('guide-results-box');
      if (!box) return;
      const q = guideSearchQuery.toLowerCase();
      const filtered = lastRenderedGuideSections
        .filter(sec => guideCategoryFilter === 'all' || sec.key === guideCategoryFilter)
        .map((sec, _) => {
          const origSi = lastRenderedGuideSections.indexOf(sec);
          const cards = sec.cards
            .map((c, ci) => ({ c, ci, origSi }))
            .filter(({ c }) => {
              if (!q) return true;
              const hay = `${sec.secTitle} ${c.title} ${c.summary || ''} ${(c.points || []).join(' ')}`.toLowerCase();
              return hay.includes(q);
            });
          return { sec, cards };
        })
        .filter(x => x.cards.length > 0);
      if (filtered.length === 0) {
        box.innerHTML = `<div class="glass-card rounded-2xl p-6 text-center space-y-2"><div class="text-sm font-bold text-slate-300">找不到符合「${esc(guideSearchQuery)}」的說明</div><button onclick="clearGuideFilters()" class="px-3 py-1.5 rounded-lg bg-cyan-600/25 border border-cyan-400/40 text-cyan-200 text-xs font-bold">清除篩選</button></div>`;
        return;
      }
      box.innerHTML = filtered.map(({ sec, cards }) => `
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2 px-1 pt-1">
            <div class="flex items-center gap-2 min-w-0">
              <i data-lucide="${sec.secIcon}" class="w-4 h-4 ${sec.secColor} shrink-0"></i>
              <h3 class="text-sm font-extrabold text-white truncate">${sec.secTitle}</h3>
            </div>
            <span class="text-[10px] font-mono text-slate-400 shrink-0">${cards.length} 則</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            ${cards.map(({ c, ci, origSi }) => `
              <button onclick="openGuideDetailModal(${origSi}, ${ci})" class="glass-card rounded-xl p-3 flex flex-col gap-1.5 text-left hover:border-cyan-400/60 transition group">
                <div class="flex items-center justify-between gap-2 w-full">
                  <span class="flex items-center gap-2 font-extrabold text-xs sm:text-sm text-white min-w-0">
                    <i data-lucide="${c.icon}" class="w-4 h-4 ${c.color} shrink-0"></i>
                    <span class="truncate">${esc(c.title)}</span>
                  </span>
                  <i data-lucide="chevron-right" class="w-4 h-4 text-slate-500 group-hover:text-cyan-300 shrink-0 transition"></i>
                </div>
                <div class="text-[11px] text-slate-400 leading-snug line-clamp-2">${colorizeStatText(c.summary || '')}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `).join('');
      if (window.lucide) lucide.createIcons();
    }
    function goToGuideCardTarget(si, ci) {
      const sec = lastRenderedGuideSections[si];
      const item = sec && sec.cards[ci];
      if (!item || !item.jump) return;
      if (typeof goToGuideTarget === 'function') goToGuideTarget(item.jump);
    }
    function openGuideCardById(cardId) {
      codexSubtab = 'guide';
      switchTab('codex');
      if (!Array.isArray(lastRenderedGuideSections) || lastRenderedGuideSections.length === 0) return;
      for (let si = 0; si < lastRenderedGuideSections.length; si++) {
        const cards = lastRenderedGuideSections[si].cards || [];
        const ci = cards.findIndex(c => c.id === cardId);
        if (ci >= 0) {
          openGuideDetailModal(si, ci);
          return;
        }
      }
    }
    function openGuideDetailModal(si, ci) {
      const sec = lastRenderedGuideSections[si];
      const item = sec && sec.cards[ci];
      if (!item) return;
      const bodyHtml = Array.isArray(item.points) && item.points.length > 0
        ? `<ul class="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed">${item.points.map(pt => `<li class="flex items-start gap-2"><span class="text-cyan-400 font-bold shrink-0 mt-0.5">▸</span><span>${colorizeStatText(pt)}</span></li>`).join('')}</ul>`
        : `<p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${colorizeStatText(item.desc || '')}</p>`;
      let jumpBtnHtml = '';
      if (item.jump) {
        const maxStg = Number((state && state.game && state.game.maxStage) || 1);
        const stageLocked = !!(item.jump.unlockStage && maxStg < item.jump.unlockStage);
        const tabLocked = !!(item.jump.tab && typeof isFeatureLocked === 'function' && isFeatureLocked(item.jump.tab));
        if (stageLocked) {
          jumpBtnHtml = `<span class="flex-1 py-2.5 px-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 font-bold text-xs text-center">🔒 第 ${item.jump.unlockStage.toLocaleString()} 關解鎖</span>`;
        } else if (tabLocked) {
          const gate = FEATURE_GATES[item.jump.tab];
          jumpBtnHtml = `<span class="flex-1 py-2.5 px-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 font-bold text-xs text-center">🔒 完成主線第 ${gate ? gate.step : ''} 步解鎖</span>`;
        } else {
          jumpBtnHtml = `<button type="button" onclick="goToGuideCardTarget(${si}, ${ci})" class="flex-1 py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-obsidian-950 font-black text-xs sm:text-sm transition">${esc(item.jump.label || '前往該功能')} ▸</button>`;
        }
      }
      openModal(`
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div class="space-y-1 min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">${esc(sec.secTitle)}</div>
              <h3 class="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                <i data-lucide="${item.icon}" class="w-5 h-5 ${item.color} shrink-0"></i>
                <span>${esc(item.title)}</span>
              </h3>
            </div>
            <button onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white shrink-0"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="p-3.5 rounded-xl bg-obsidian-950/90 border border-cyan-500/25 max-h-[60vh] overflow-y-auto">${bodyHtml}</div>
          <div class="flex flex-col sm:flex-row gap-2">
            ${jumpBtnHtml}
            <button onclick="closeModal()" class="${jumpBtnHtml ? 'sm:w-28' : 'w-full'} py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm">關閉說明</button>
          </div>
        </div>
      `);
    }
    function setCodexEquipTierFilter(t) { codexEquipTierFilter = t; renderCurrentView(); }
    function setCodexArtCatFilter(c) { codexArtCatFilter = c; renderCurrentView(); }

    const CHANGELOG_ENTRIES = [
      {
        ver: 'v7.4', date: '2027-01-02', title: 'AI 語音寫日記（雙軌入口、輕度順稿、日記⇄快記一鍵互換與安全接續附加）',
        highlights: [
          '<strong>中央 AI 鈕自動辨別日記</strong>：心情抒發、生活回顧或感恩願景自動歸為每日日記，並可與飲食／記帳／快記同時拆卡',
          '<strong>日記頁專屬「語音寫日記」</strong>：對應日曆選定日期（支援補寫過去日期），專注收成單篇日記不亂拆其他卡片，離線也能直存',
          '<strong>日記⇄快記一鍵互換</strong>：確認卡保留已編輯內容隨時切換類型，感恩／願景欄位有偵測到才自動展開',
          '<strong>同日安全接續附加</strong>：已有日記時預設接在原文後方並自動補感恩空位，亦可手動改選覆蓋（獎勵與連勝規則完全不變）'
        ],
        items: [
          '<strong>中央 AI 快記自動辨識每日日記</strong>：說話內容屬於個人今日回顧、心情感受、感恩願景或明說「記日記」時自動拆出日記卡片，靈感與待辦則維持快速筆記，且仍可同時拆出飲食、記帳、飲水與運動卡片',
          '<strong>日記頁新增「🎙️ 語音寫日記」專注入口</strong>：自動綁定目前日曆所選日期（含補寫過去日期），專注將整段口述「輕度順稿」（去除口語贅字、補上標點分段並保留原話語氣），自動抽離三個感恩與五年願景；無網路或未設金鑰時仍可直接語音轉文字存入日記',
          '<strong>確認卡 1 鍵互換與智慧展開</strong>：日記與快記卡片皆可一鍵「⇄ 改存快記／改存日記」並保留已編輯內容；五年願景與三個感恩有偵測到時自動展開，未提及時收合維持單手精簡版面',
          '<strong>同日已有日記安全保護</strong>：預設採「接續附加（保留原文）」接在當日日記後方、感恩自動補空位、不覆蓋原本願景，並提供切換「覆蓋當日日記內容」選項；遊戲獎勵與連勝完全沿用既有規則，同日附加／覆蓋絕不重複領獎'
        ]
      },
      {
        ver: 'v7.3.0', date: '2027-01-02', title: '重製聖物「試煉破壞者核心」並開放每週 Boss Rush EX 無盡破界階',
        highlights: [
          '<strong>聖物「試煉破壞者核心」全面重製</strong>：改為上限型雙軌核心，同時強化深淵裂隙全隊常駐共鳴與對所有頭目（主線 Boss／裂隙王／試煉王）的獨立破界傷害',
          '<strong>星界超頻覺醒強化</strong>：OC+5「極限破界者」擴充等級上限、強化全頭目終傷，並額外加成深淵裂隙與每週試煉的虛空星塵產出',
          '<strong>每週 Boss Rush 開放 EX 無盡破界階</strong>：突破 T5 後無縫進入破界魔王輪戰，每階發放動態聖物點、寶箱、星塵與萬關後星金核，並新增兩枚 SSR 破界稱號',
          '<strong>舊存檔無損自動退還</strong>：原本等級超過新上限的存檔會自動封頂並全額退還超額聖物點，同時保留並回填歷史最高破界紀錄'
        ],
        items: [
          '<strong>重製「試煉破壞者核心」（第 3,000 關解鎖）</strong>：由原本僅限每週試煉的無上限聖物，改造為有等級上限的功能／共鳴型雙軌核心。每一級都會放大深淵裂隙歷史最高層提供的常駐全隊共鳴，並額外賦予對主線 Boss、深淵裂隙王與每週試煉王的獨立破界傷害（離線推關同步生效）',
          '<strong>OC+5 覺醒「極限破界者」同步升級</strong>：達超頻滿階後可進一步擴充等級上限、大幅提升全頭目獨立終傷，並讓深淵裂隙（首通、每日結算、四大自律滿貫星塵禮包）與每週試煉的虛空星塵產出獲得額外獨立加成',
          '<strong>每週 Boss Rush 新增「EX 無盡破界階」</strong>：完整保留 T1～T5 既有門檻、獎勵與稱號；突破 T5 後將自動切換為 EX 破界模式，輪換 5 隻超巨型 3D 魔王並套用破界光環與強化進場演出。每階可領取動態聖物點、裝備寶箱、虛空星塵與萬關後星金核（不額外發放 SP），並新增「破界試煉者」與「奇點終焉者」兩枚 SSR 稱號同步顯示於炫耀卡',
          '<strong>舊存檔自動遷移與全額退點</strong>：升級後若舊存檔的試煉破壞者核心超過新上限，將自動壓回新上限並全額退還超額花費的聖物點，同時記錄於活動日誌與非阻塞提示；每週重置後仍會永久保留歷史最高破界階紀錄'
        ]
      },
      {
        ver: 'v7.2.2', date: '2027-01-02', title: '頂部左上角改版為「自律等級 LV 徽章」、極簡化頁首與統一「個人中樞」視窗',
        highlights: [
          '<strong>左上角升級為自律等級徽章</strong>：原本重複顯示的關卡方塊改為長期成長的自律共鳴等級，搭配階級漸層外框、底部超細經驗條與外掛引擎降載警示脈衝',
          '<strong>合併待領紅點與智慧切頁</strong>：右上角角標合併顯示自律補給與成就的待領數量；點擊後依當下狀態自動切至最需要處理的分頁',
          '<strong>極簡頁首更省空間</strong>：移除左側重複發光的頁籤圖示方塊與手機版第二列稱號文字，讓資源列完整舒展，並統一整合為「自律等級｜稱號炫耀｜成就」三頁籤個人中樞'
        ],
        items: [
          '<strong>左上角改為「自律等級 LV 徽章」</strong>：移除與戰場、掛機狀態條重複的關卡小方塊，改為即時呈現自律共鳴等級與階級色外框，方塊底緣嵌入超細經驗條；當外掛引擎進入寬限最後一天或降載時，外框會自動轉為橘／紅警示脈衝提醒',
          '<strong>頂部頁首極簡省空間</strong>：移除緊鄰徽章的頁籤圖示方塊，左側只保留俐落徽章與霓虹標題；並移除手機版第二列的稱號文字，將完整橫幅寬度讓給任務、金幣、寶箱、聖物、SP 與 AP 資源列',
          '<strong>整合三頁籤「個人中樞」視窗</strong>：將原本分散的自律等級詳情、稱號與炫耀卡、成就系統整合成單一視窗；右上角角標合併統計自律補給與成就的待領總數，點擊左上角徽章會自動智慧切頁（有待領自律補給或引擎警示優先開「自律等級」、否則若有待領成就直達「成就」），引擎警示期間也會將補救捷徑置頂且不擋住切換分頁'
        ]
      },
      {
        ver: 'v7.2.1', date: '2027-01-02', title: '升級 Gemini 模型清單、強化 API 連線診斷與新版 AQ. 金鑰引導',
        highlights: [
          '<strong>升級內建 Gemini 模型清單</strong>：新增支援 Gemini 3.5 Flash-Lite、Gemini 3.8 Flash 與 Gemini Helium，舊設定會自動無縫切換',
          '<strong>強化 API 連線測試診斷</strong>：直接顯示 Google 錯誤代碼與具體排查建議，並加入逾時保護與金鑰引號／換行自動清理',
          '<strong>更新免費金鑰取得提示</strong>：說明改為 Google AI Studio 新版 <code class="text-cyan-200">AQ.</code> 授權金鑰流程與約 1 分鐘生效提醒'
        ],
        items: [
          '<strong>升級內建 Gemini 模型清單</strong>：移除已停用／受限的舊版 2.5 模型選項，改提供免費額度充沛且支援語音與拍照多模態辨識的 Gemini 3.5 Flash-Lite（推薦）、Gemini 3.8 Flash 與 Gemini Helium；原本已儲存舊模型的裝置會自動無縫切換至推薦模型',
          '<strong>強化 API 連線測試診斷</strong>：連線測試失敗時不再只顯示籠統的狀態碼，改為明確呈現 Google 回傳的錯誤原因代碼與對應處理步驟，同時加入 15 秒連線逾時保護、提高回覆額度避免推理型模型回覆被截斷，並自動清除貼上時不小心帶入的引號或換行符號',
          '<strong>更新「ⓘ 如何取得免費金鑰？」提示</strong>：同步更新為 Google AI Studio 新版 <code class="text-cyan-200">AQ.</code> 授權金鑰建立步驟，提醒避開 Vertex AI 金鑰、新建後等待約 1 分鐘生效，以及若持續 401 可透過建立新專案重產金鑰排查'
        ]
      },
      {
        ver: 'v7.2', date: '2027-01-02', title: '移除更新懸浮列，改為開啟 App 自動顯示版本更新字卡',
        highlights: [
          '<strong>移除底部更新懸浮按鈕</strong>：新版改於背景靜默自動下載套用，不再遮擋畫面操作',
          '<strong>開啟 App 自動彈出更新字卡</strong>：每次升級僅顯示一次版本號、重點摘要與「完整更新日誌」捷徑',
          '<strong>智慧讓位不打擾</strong>：若當下正在檢視離線戰報、自律提醒、新手引導或使用快記捷徑，會延後至視窗關閉後再呈現',
          '<strong>設定頁版本資訊與安全更新</strong>：更新檢查按鈕直接顯示目前版本號，全程保留所有本地存檔'
        ],
        items: [
          '<strong>背景自動更新，移除底部懸浮按鈕</strong>：徹底移除先前容易遮擋畫面的「有新版更新」底部懸浮提示列，開啟或切回前景時自動檢查並套用最新版本',
          '<strong>開啟 App 自動顯示「版本更新字卡」</strong>：升級後首次開啟將跳出精簡版本更新字卡，一眼掌握新版本號與改動重點，並支援一鍵前往「指南與圖鑑 → 更新日誌」檢視完整內容（每個版本僅顯示一次）',
          '<strong>智慧排隊不搶視窗焦點</strong>：若啟動當下有離線自動巡航戰報、自律引擎提醒、首次新手引導，或是透過桌面長按捷徑直接進入 AI 快記，更新字卡會自動延後至當前視窗關閉後才出現',
          '<strong>設定頁顯示目前版本</strong>：「設定 → 資料與系統」的更新按鈕同步標示目前版本號，手動強制重新載入靜態資源時依然完整保留所有本地存檔與進度'
        ]
      },
      {
        ver: 'v7.1', date: '2027-01-02', title: '全裝置統一底部對稱 Dock（中央 AI 快記）、一鍵直錄底部抽屜與金鑰小提示',
        items: [
          '<strong>全裝置統一底部對稱導覽 Dock</strong>：移除容易跑位遮擋的右下角懸浮球與左側欄，Z Fold 7 摺疊／展開與桌面版全面改採一致的「戰場・習慣・日記｜中央凸起 AI 快記｜總覽・健康・記帳」右手單手排版；稱號與炫耀卡（含成就角標）、音效、指南與設定整合至頂部狀態列',
          '<strong>一鍵直錄「底部單手抽屜」</strong>：點中央凸起 AI 鈕即從正下方滑出抽屜並於同手勢內直接開始收音；講完點一下大按鈕即自動停錄並送出 AI 解析，大幅縮短操作步數',
          '<strong>拍照即自動解析與離線順暢流程</strong>：拍飲食／拍收據／選相片會自動安全停止錄音並直接送出 AI 解析；無金鑰或離線時則保留即時語音轉文字草稿於抽屜內供檢視後一鍵存入快速筆記',
          '<strong>設定頁金鑰取得小提示</strong>：Gemini API Key 欄位旁新增「ⓘ 如何取得免費金鑰？」就地展開提示卡（附 Google AI Studio 直達連結與 4 步驟說明，不中斷設定編輯）'
        ]
      },
      {
        ver: 'v7.0', date: '2027-01-02', title: '萬用 AI 語音拍照快記、批次預填確認卡與快速筆記靈感匣',
        items: [
          '<strong>右下角懸浮 AI 快捷球</strong>：短按開啟「萬用 AI 紀錄中心」，長按直接啟動語音輸入；並於健康飲食、記帳、日記與總覽頁加入一鍵拍照／語音捷徑，同時打通 PWA 桌面長按捷徑與系統分享入口',
          '<strong>雙軌智慧語音輸入</strong>：預設直錄語音交給 Google Gemini 一次精準轉錄並拆解多筆內容；未填入 API Key 或離線時自動降級瀏覽器即時語音轉文字，照樣可離線記下靈感',
          '<strong>零落地拍照辨識與雙卡聯動</strong>：拍攝食物或收據時於前端等比壓縮解析，完成後立即清除暫存圖片不佔空間；餐點含價格或餐飲發票可自動拆出「飲食＋記帳」兩張確認卡，可微調後一鍵批次存入',
          '<strong>快速筆記與靈感匣（純生活工具）</strong>：整合於「日記」頁頂部子分頁切換與「總覽」靈感收件匣，支援搜尋、標籤篩選、置頂、「✎ 編輯／兩段式刪除」、一鍵轉短期小目標與併入今日日記（不額外發放遊戲資源、不影響既有平衡）；API Key 獨立存放於本機，絕不隨存檔備份匯出'
        ]
      },
      {
        ver: 'v6.84', date: '2027-01-02', title: '標準離線 PWA 升級、桌面長按捷徑與架構模組化優化',
        items: [
          '<strong>升級為標準可安裝 PWA</strong>：所有核心視覺、圖表與圖示資源全面改為本機打包與離線快取，大幅加速 Z Fold 7 與桌面版冷啟動，無網路時仍可正常開啟與紀錄；有新版本時改於畫面底部顯示非阻塞更新提示列',
          '<strong>新增桌面長按捷徑與分享入口</strong>：安裝至桌面後，長按 App 圖示即可看到「語音快記／拍飲食紀錄／拍收據記帳／快速筆記」四大快捷入口（將於下個版本接上完整 AI 語音與拍照引擎）',
          '<strong>架構模組化與自動化回歸驗證</strong>：將核心程式拆分為獨立領域模組，並建立自動化數值、存檔遷移與全分頁啟動測試，完整保留既有網址、本地存檔與全部遊戲數值平衡（零變動、零遺失）'
        ]
      },
      {
        ver: 'v6.83', date: '2027-01-02', title: '萬關長線成長管線全面打通、每轉奇點超熔、∞ 天賦快捷升級與大數字緊湊排版',
        items: [
          '<strong>聖物星界高階共鳴與萬關轉生反哺</strong>：無上限聖物於高階後自動啟動平滑共鳴成長，並補強萬關以上的轉生聖物點推進曲線，讓奇點核心、高維換匯與星界秘寶晶片帶來的聖物點倍率持續轉化為有感推關戰力（前中期體驗與既有存檔完全無損銜接）',
          '<strong>奇點殿堂「每轉奇點超熔」全面解鎖</strong>：無需等待 108 階與封頂金庫即可在萬關進行循環超熔提煉星金核，支援「超熔 1 次」與「一鍵全熔」（次數隨轉生自動重置，里程碑同步擴容每轉次數，完成 108 階後額外提升超熔產量）；轉生確認視窗新增未用超熔次數提醒，星界秘寶轉蛋機的星金核彩蛋亦同步受奇點核心產量加成',
          '<strong>四顆 ∞ 無上限天賦核心全面升級與快捷鈕</strong>：「∞ 超限核心／∞ 現實共鳴／∞ 深淵超限／∞ 自律超限」全數獨立乘算並採平滑複利成長（不再被舊加法桶稀釋），卡片底部直接新增「+1／+10／MAX」快捷升級按鈕，高關卡轉生配點一次到位',
          '<strong>武士自動開階細化與大數字防爆版優化</strong>：細化武士高階自動開階與「下階」步進，避免金幣倍率卡階斷層並強化超高階安全保護；全面修復戰場金幣／暴傷倍率、總數值表、頂部列 SP／AP／寶箱、奇點殿堂、聖物與轉蛋晶片等大數字緊湊顯示與排版防溢出'
        ]
      },
      {
        ver: 'v6.82', date: '2027-01-01', title: '滿裝後無限轉蛋「星界秘寶轉蛋機」：24 顆純經濟晶片、四軌保底與天井商店',
        items: [
          '<strong>寶箱永久晉升「星界秘寶轉蛋機」</strong>：全部 100 件裝備達 Lv.10 滿級後，裝備抽屜頂部寶箱卡自動進化為紫金星界轉蛋機（連抽途中剛好補滿時會自動停抽裝備並保留剩餘寶箱），並同步新增條件教學引導（贈送 10 寶箱）、系統指南與總數值表摘要；原寶箱掉落來源與數量維持不變',
          '<strong>24 顆五階純經濟／機能秘寶晶片與 4 大陣營共鳴</strong>：涵蓋 R／SR／SSR／UR／EX 幻彩原核五階稀有度與「黃金財閥／輪迴聖殿／虛空工坊／自律共鳴」四大陣營，重複抽到自動轉碎片無上限平滑升星，聚焦金幣、聖物點、虛空星塵、轉生 SP、各類消耗折扣、離線與生活便利（不直接增加傷害倍率，轉生永久保留）',
          '<strong>四軌獨立保底與單抽／10 連／全開體驗</strong>：內建 SR+／SSR+／UR+／EX 四條互不干擾的獨立保底計數器，支援「單抽／10 連／全開」切換與「⚡ 略過動畫」開關，讓大後期一次開數十～數百箱依舊爽快',
          '<strong>必得星塵、歐氣彩蛋與天井自選商店</strong>：每抽必送 1 枚星界天井幣並保留基礎虛空星塵，有機會開出動態聖物點暴擊與（第 10,000 關後）稀有的星金核大獎；天井商店可兩段式確認兌換指定陣營 SSR+ 秘寶箱、自選 UR 與自選 EX 原核'
        ]
      },
      {
        ver: 'v6.81', date: '2027-01-01', title: '第 10,000 關「星界奇點殿堂」：金幣壓縮提煉、純經濟核心與高維換匯',
        items: [
          '<strong>全新萬關系統「星界奇點殿堂」（歷史最高第 10,000 關解鎖）</strong>：於戰場頂部「裂隙」旁與聖物頁新增專屬入口，採單屏雙分頁設計方便單手操作，所有進度於輪迴轉生時永久保留；同步補齊條件教學引導、路線圖與總數值面板展示',
          '<strong>金幣雙段壓縮提煉「星金核」</strong>：大後期溢出金幣可透過 108 階常規階梯鑄造壓縮為永久通貨「星金核」（轉生不重置進度，杜絕重複刷階）；完成 108 階後自動解鎖「每日封頂超熔」，可清空高水位金庫搭配少量虛空星塵提煉額外星金核，讓金錢套裝與黃金駭客在萬關後重獲核心價值',
          '<strong>4 條無上限純經濟核心與 5 階便利里程碑</strong>：完全不直接增加傷害倍率，改為專注反哺聖物點、天賦點 (SP)、金幣飛輪與換匯效率（含轉生自動鑄金、每日超熔擴容、星金核產量加成與每週 AP 配額擴充）',
          '<strong>三軌防卡死「高維換匯站」</strong>：開放純虛空星塵批量直換動態聖物點（即刻消化囤積星塵），並支援星金核搭配虛空星塵精煉永久天賦點 (SP) 與每週限量自律點 (AP，外掛引擎非休眠狀態即可兌換，每週一重置)'
        ]
      },
      {
        ver: 'v6.80', date: '2026-12-31', title: '爬關節奏重校、速刷流派差異化與動態離線推關上限',
        items: [
          '<strong>爬關節奏重校與戰鬥演出流暢化</strong>：線上與離線統一怪物最低擊殺節奏，避免單瞬連秒多波導致轉生後秒衝萬關與畫面一閃而過；同步收緊溢傷跳關煞車門檻，接近極限關卡時會自然減速進入推關硬仗（維持轉生起始金幣與自動開階順暢體驗，完全不影響每週試煉王與深淵裂隙輸出）',
          '<strong>明確拉開「⚡ 速刷流派」價值</strong>：基礎碾壓跳關上限調整為 15 關，並將額外跳關上限分散至「時空織者」「破界獵殺者」4 件套裝、空間躍遷詞條與聖物超頻（最高 30 關）；一般輸出／金錢裝回歸穩健放置節奏，切換速刷流派可明顯提速 2～3 倍',
          '<strong>動態離線推關上限</strong>：單次離線自動推關上限改為隨歷史最高關動態擴充（基礎至少 2,000 關、聖物全覺醒至少 3,000 關並享有更高比例），大後期轉生後離線巡航更有感'
        ]
      },
      {
        ver: 'v6.79', date: '2026-12-31', title: '高關卡效能全面優化：零卡頓數值快取、極速升級試算與 3D 怪物複用池',
        items: [
          '<strong>全系統數值快取與即時失效機制</strong>：將連勝共振、自律引擎熱度、裝備／套裝／雙詞條、聖物覺醒與天賦彙總改為智慧快取（數值與平衡完全不變）；任何生活紀錄、裝備切換、升級或技能施放皆會立即同步刷新',
          '<strong>極速批量升級試算</strong>：重構武士與英雄的升級成本試算（支援「下階」與「MAX」模式），高關卡且持有大量金幣時不再逐級迴圈累加',
          '<strong>戰鬥介面節流、DOM 差異更新與 3D 模型快取池</strong>：精簡高攻速斬擊時重複的 HUD 更新，僅在內容變動時重寫徽章與按鈕；頭像改採離線畫布快取；戰場 3D 怪物與魔王改以快取池切換顯隱，大幅降低高速跳關時的換怪微卡與耗電'
        ]
      },
      {
        ver: 'v6.78', date: '2026-12-31', title: '「雙星界詞條重鑄」與「聖物星界超頻 2.0」全面重製、大後期星塵經濟理順',
        items: [
          '<strong>3,000 關「雙星界詞條重鑄」全面重製（專屬於 4 格戰鬥裝）</strong>：直接開放「槽 1：8 種主獨立乘區」與「槽 2：8 種流派異能（斬神處決／星雷連鎖／星界回響／魔王粉碎／軍團齊射／黃金奇點／輪迴星核／空間躍遷，線上／離線等價生效）」雙獨立槽，各自按鈕重鑄零誤洗風險；數值隨裝備品質與超限星數同步放大、彼此獨立疊乘不稀釋，內建雙軌高階保底與 6 階「4 件戰鬥裝詞條共鳴」（生活副槽免洗雙詞條）；重鑄視窗改採單屏槽 1／槽 2 分頁切換、原／新詞條雙欄並排對比與捲動位置記憶，並提供一鍵保留再洗（抽中 SR／SSR 自動保護不誤跳過）',
          '<strong>5,000 關「聖物星界超頻 2.0」質變登場</strong>：大幅降低星塵門檻（改以聖物點為主、少量星塵為鑰匙），單件倍率與全隊共鳴改採加速疊乘，徹底扭轉高階性價比；全部 30 件聖物皆解鎖專屬 OC+5 覺醒效果（20 件封頂聖物同步擴容上限，機能與生活聖物補齊常駐戰鬥底薪），並新增 6 階「已覺醒件數」破規里程碑（涵蓋轉生加速、星塵倍增、跳關上限擴容、雙詞條全局放大、高維戰力升維與離線上限提升）',
          '<strong>純遊戲星塵經濟拓寬與舊存檔友善補差</strong>：新增第 3,000+ 關輪迴轉生星塵獎勵、第 1,000+ 關每週試煉王星塵獎勵、深淵裂隙高層階梯加速與滿池寶箱星塵動態縮放；既有存檔升版自動將戰鬥裝舊詞條升級至新主詞條區間、退還生活裝舊詞條星塵，並全額退還已點聖物超頻的新舊星塵差額至虛空星塵'
        ]
      },
      {
        ver: 'v6.77', date: '2026-12-31', title: '「🌿 生活副裝備槽」全自動生效光環、三大戰鬥流派精簡與全 25 套裝備體檢重製',
        items: [
          '<strong>全新「🌿 生活副裝備槽」醒目光環卡</strong>：裝備抽屜新增獨立翡翠綠「生活副裝備槽」卡片，常駐顯示亮燈狀態、總生活獎勵倍率與已點亮套裝徽章；點擊即可展開檢視 4 個部位各自自動掛載的最強生活裝，以及全部 5 套生活套裝的 2／4 件光環點燈進度（支援從副槽卡片點擊 ✦ 直開超限重鑄，視窗內亦可按 ⇄ 換件，刷詞條不擋視線）',
          '<strong>5 套生活套裝 100% 自動生效＋收藏永久疊加</strong>：持有任一生活套裝即自動掛載主詞條、星界超限與重鑄詞條，湊齊 2／4 件更會永久點亮疊加生效，升階不倒退；同步強化「晨間行者」2 件（每次打卡自律超載額外延長）與「鋼鐵紀律」4 件（當日完成 3 項紀錄後全隊最終傷害獨立放大）；舊存檔若原本穿著生活裝將自動無痛替換為最強戰鬥裝',
          '<strong>預設組與換裝精簡為三大戰鬥流派</strong>：移除重複的「生活」切換鈕，戰場快速列與裝備抽屜專注「⚔️ 輸出／💰 金錢／⚡ 速刷」三大流派；單件換裝與「一鍵最強」僅排列戰鬥裝，軍械庫與裝備圖鑑內的生活裝統一標註「🌿 自動生效中／副槽啟用中／收藏光環」',
          '<strong>救活速刷流派與修補 4 處戰鬥套裝弱點</strong>：套裝與裝備跳關率改為疊加於碾壓跳關之上（單殺上限提高至 65 關，線上／離線同步）；「時空織者」4 件新增減少每關小怪波數並修復開技暴擊溢出倒扣問題；「超頻魔導」4 件與「量子統帥」4 件改為真正獨立翻倍；「星界永夜」2 件移除過時攻速上限說明並補上二段殘影斬獨立增傷；「深淵大亨」4 件改掉 Boss 本身 10 倍金幣（可觸發暴富）；「重裝軍團」2 件補上對 Boss 增傷；同步修復「BUFF 來源」抽屜套裝敘述空白問題'
        ]
      },
      {
        ver: 'v6.76', date: '2026-12-31', title: '三層引導架構重構：7 步核心引導、動態六階段路線圖、全長線條件教學與 ⓘ 串接',
        items: [
          '<strong>7 步核心循環新手引導（3 分鐘打通全系統）</strong>：大幅精簡重複與純瀏覽步驟，改以「戰場 → 裝備切套 → 飲水 → 任選生活紀錄 → 自律引擎 → 每日任務」為核心動線；「指南與圖鑑」改為第 1 步永遠開放不鎖定，單步完成改採輕量浮條提示不打斷操作（獎勵總量守恆），並修復新玩家首日只做 1 項紀錄時誤判為休眠的問題',
          '<strong>全長線條件解鎖教學（共 13 項・單一排隊）</strong>：修正主動技能與每日任務 AP 文案，並補齊自律共鳴 Lv.5 補給、每週 Boss Rush 試煉、一鍵／自動開階、英雄 Lv.1000 連續突破，以及第 1,000／3,000／5,000 關深淵裂隙、詞條重鑄與聖物超頻教學；既有玩家已達標項目靜默標記完成不轟炸',
          '<strong>動態「六階段解鎖路線圖」＋指南直達按鈕</strong>：「系統指南」上方新增可收合的六階段路線圖，自動高亮所在關卡階段與下一項解鎖目標（零劇透）；每張指南詳情視窗補上「前往該功能 ▸」按鈕，同步修正離線推關上限為 2,000 關並補齊「數值說明」新詞條',
          '<strong>補齊 6 組新系統 ⓘ 微提示並三層串通</strong>：新增自律共鳴與外掛引擎、四流派預設組、英雄連續突破與開階、聖物與超頻、運動每週休息保護、深淵裂隙與超限重鑄 ⓘ 提示，所有 ⓘ 彈窗皆可直接跳開對應的完整系統指南卡片'
        ]
      },
      {
        ver: 'v6.75', date: '2026-12-31', title: '「數值超級膨脹」雙引擎升維、指數連勝共振、引擎熱度降載提醒與 Boss 溢傷跳關',
        items: [
          '<strong>雙引擎超級膨脹重構（等級永不歸零）</strong>：全面平緩自律共鳴升級門檻，既有玩家登入自動無損換算升級（保留里程碑補給可領）；改採「超高指數倍率 × 基礎戰力次方升維」雙引擎疊乘，並同步拉升金幣、轉生聖物點與深淵星塵獲取量級，全線導入大位數防溢位顯示',
          '<strong>四大連勝／四項共振指數化＋動態即時爆發</strong>：運動傷害、飲食金幣、日記暴傷與 7 天／21 天四項共振全部升級為無上限指數複利（暴傷連勝獨立乘區計算）；自律超載、狂暴與黃金狂潮倍率現隨自律等級動態大幅放大',
          '<strong>外掛引擎熱度（2 模組維護）與降載震撼提醒</strong>：每日完成 2 個不同生活模組即可維持 100% 滿載；允許偶爾偷懶 1～2 天，若連續怠惰第 3 天起將階梯降載（最低保留底盤），並於寬限最後 1 天及降載期間開啟 App 時彈出震撼對比視窗與一鍵補救捷徑，補齊 2 個模組瞬間滿血復活',
          '<strong>Boss 溢傷高速跳關（單殺最高 +50 關）</strong>：小怪維持 10 波節奏，擊敗魔王時若輸出大幅碾壓將依溢傷位數直接連跳最高 50 關（線上與離線巡航同步支援），並自動補發沿途所有百關 Boss 裝備寶箱；全面優化總表、英雄卡、戰場徽章、BUFF 抽屜與炫耀圖卡之指數倍率排版'
        ]
      },
      {
        ver: 'v6.74', date: '2026-12-30', title: '「自律即外掛」自律共鳴等級、爆發祝福重構、休息保護與生活套裝免換裝',
        items: [
          '<strong>全新「自律共鳴等級」複利成長系統</strong>：全面整合所有生活紀錄（飲水達標、飲食、體重、運動、習慣、小目標、記帳／零消費日、48H 冷卻決策、日記、每日全清、守月預算）累積永不歸零的自律等級，升等永久大幅強化全隊終傷與金幣掉落，每 5 級領取 AP 與裝備寶箱補給（逢 10 級再加碼，千關後加贈星塵）；既有玩家登入自動依歷史紀錄溯及既往換算並開放一鍵領取補給',
          '<strong>階級破規特權與高價值即時爆發</strong>：隨自律等級解鎖冷卻極速刷新、自律屠王增傷與時限延長、現實放置加速、深淵裂隙主宰與雙倍自律領域；每次生活紀錄強化為自律超載，運動、日記、冷卻忍住不買、短期目標達標與每日任務全清更會直接引爆強力「自律狂暴／黃金狂潮」並補滿魔力、重置主動技冷卻',
          '<strong>生活套裝免切裝＋動態聖物點</strong>：生活獎勵倍率與永恆自律者每日首登寶箱改為已持有自動套用最高效果，不再需要來回切裝；修復鋼鐵意志核心對日記無效問題，運動與日記每日首次改為動態發放聖物點',
          '<strong>科學容錯與操作修補</strong>：運動連勝／四大共振／星塵禮包新增「每週最多 2 天自動休息日保護」；收支記帳新增一鍵「今日零消費」延續連勝並計入每日任務與月預算天數；修復「自律行者」稱號無法解鎖問題，並於戰場、卡王提示條（新增未完成日常快跳與爆發提醒）、BUFF 抽屜、總數值總表與炫耀圖卡完整同步顯示'
        ]
      },
      {
        ver: 'v6.73', date: '2026-12-29', title: '沉穩賽博電漿重低音音效引擎重製、分頁靜音隔離與設定頁試聽面板',
        items: [
          '<strong>全新沉穩賽博電漿重低音母帶</strong>：徹底移除刺耳高頻金屬聲與電流嘶嘶聲，改以溫厚紮實的電漿低頻脈衝為核心（兼顧手機喇叭外放彈性與耳機下潛感），久聽舒壓不搶聽覺',
          '<strong>四拍律動重音與電影級爆發層次</strong>：高攻速連打自動縮短尾音並形成律動韻律，暴擊改以拍點重音帶出厚實拳勁；小怪擊殺改為柔和氣泡與微光五聲單音；居合必殺、魔王擊破與終焉超新星加入短暫能量內吸與震撼重低音釋放',
          '<strong>分頁靜音隔離與音效細節修補</strong>：切離「賽博戰場」分頁時自動靜音所有自動戰鬥音效（保留打卡、開箱、換裝、升級等主動操作音）；修正聖物與天賦升級誤用揮刀音（改為專屬微動確認音），並補齊禮包開箱音效',
          '<strong>設定頁控音與即時試聽面板</strong>：新增總音量滑桿（預設柔和 65%）、獨立「戰場背景打擊音」開關，以及一鍵即時試聽按鈕（連打 4 拍、暴擊重拳、擊殺、居合、破王、開箱），靜音狀態也能安心試聽'
        ]
      },
      {
        ver: 'v6.72', date: '2026-12-29', title: '聖物滿等自動沉底、英雄星界連續突破（直通 Lv.6000）與四流派一鍵切套',
        items: [
          '<strong>聖物列表與超頻殿堂穩定排序</strong>：已達滿等的聖物會自動排到下方「已滿等聖物」區塊（預設展開並支援手動收合），讓仍可升級的聖物固定留在最上方，連點強化不再跳位；5,000 關「聖物星界超頻」殿堂亦同步將已達 OC+5 的聖物自動沉底',
          '<strong>英雄星界連續突破（不再重置等級與輸出）</strong>：英雄自 Lv.1000 起可一路連續升級至 Lv.6000（巔峰 ★5），8 階里程碑與專屬技能永久保留，跨過每千級門檻自動進階 ★1～★5（沿途每 +200 級設有星界突破點）並融入「一鍵／自動開階」；取消阻塞式慶典彈窗，改以戰場同色光波與輕量提示呈現，舊存檔自動無損轉換',
          '<strong>四流派混合套裝預設組與戰場常駐切套列</strong>：戰場主動技下方新增「輸出／金錢／速刷／生活」四顆單指快切膠囊；預設依超限、詞條與 2+2／4 件套裝智慧挑選最佳搭配，裝備分頁亦可隨時「存現穿」鎖定自訂混搭或重置回自動最強',
          '<strong>關鍵時機智慧切套捷徑</strong>：轉生視窗偵測非金錢套時顯示預估聖物點差異與「一鍵切金錢套」；每週試煉與深淵裂隙視窗附「一鍵切輸出套」；卡王提示條內建「切金錢農怪」與「切輸出重戰 Boss」雙快捷鈕'
        ]
      },
      {
        ver: 'v6.71', date: '2026-12-27', title: '飲食相關記帳支援提示視窗一鍵帶入「飲食」板塊',
        items: [
          '<strong>記帳 × 飲食連動提示</strong>：在收支記帳記錄「餐飲」等飲食相關支出時，會自動彈出提示視窗詢問是否加入飲食紀錄；點「是」即自動跳轉至「飲食」板塊並帶入剛輸入的品項名稱與時段餐別，只需補填熱量與蛋白質即可完成飲食紀錄'
        ]
      },
      {
        ver: 'v6.70', date: '2026-12-26', title: '六階段萬關節奏重構、自律覺醒獨立乘區與 5,000 關「聖物星界超頻」登場',
        items: [
          '<strong>六階段關卡節奏重整與三段式系統解鎖</strong>：全面平滑化從新手期到大後期的怪物、金幣、聖物點與 SP 成長曲線（新增階段首破大額 SP 與魔王試煉 SP 大幅調升）；深淵裂隙與裝備星界超限調整為第 1,000 關解鎖、星界詞條重鑄為第 3,000 關解鎖，並於第 5,000 關開放全新「聖物星界超頻」',
          '<strong>5,000 關全新系統「聖物星界超頻」</strong>：消耗虛空星塵與聖物點，為已持有的遠古聖物注入 1～5 階超頻能量，同時放大單件聖物效果與全隊獨立終傷共鳴（轉生永久保留）',
          '<strong>自律覺醒流全獨立乘區化＋新增 T4「輪迴超覺」</strong>：自律專屬點 (AP) 全面改為不被稀釋的獨立乘區（生活獎勵、離線收益、連勝傷害、深淵星塵、金幣、全隊終傷、聖物點與轉生 SP 獨立倍率），並於每日完成四大自律後新增「四大自律滿貫星塵禮包」',
          '<strong>溢出轉化全獨立乘區化＋詞條重鑄新舊二選一</strong>：所有超出上限的戰鬥數值皆轉為獨立乘區（新增額外掉箱溢出轉聖物點）；滿池開箱於 1,000 關後額外產出虛空星塵；星界詞條重鑄支援原詞條與新詞條並列對比，自由決定套用或保留'
        ]
      },
      {
        ver: 'v6.69', date: '2026-12-26', title: '星界超限與詞條重鑄重製為「獨立乘區」，新增詞條圖鑑與即時 DPS 預覽',
        items: [
          '<strong>星界超限全面去稀釋</strong>：突破星界超限（★+1～★+5）除強化裝備基礎詞條外，現在會依裝備品階額外提供<strong>不被稀釋的全隊獨立終傷倍率</strong>，高階 SSR 套裝升滿超限後戰力躍升一目了然',
          '<strong>星界詞條改為獨立乘區＋高階功能強化</strong>：8 大核心傷害與收益詞條改為獨立乘算（不再被聖物或里程碑稀釋），4 大功能詞條同步強化並支援溢出轉增傷；既有已洗出的詞條會自動升級套用新乘區',
          '<strong>新增「📖 詞條圖鑑」與即時戰力面板</strong>：在「裝備超限重鑄」視窗內新增完整詞條圖鑑（分類說明所有可洗詞條、獨立乘區效果與品階數值區間），並於頂部即時顯示「超限獨立終傷」與「即時綜合 DPS」，總數值面板亦同步補齊'
        ]
      },
      {
        ver: 'v6.68', date: '2026-12-26', title: '大後期雙系統上線：深淵裂隙（每日隨機詞綴）與裝備星界超限重鑄',
        items: [
          '<strong>全新玩法「深淵裂隙」</strong>：歷史最高關卡達第 500 關解鎖（戰場頂部列「裂隙」按鈕），每日自動輪替一組「正面恩賜＋深淵異變」詞綴，接管主戰場展開限時爬層討伐且不影響主線推關進度；支援首通獎勵、每日一鍵掃蕩結算與常駐全隊深淵共鳴',
          '<strong>全新養成「裝備星界超限 & 詞條重鑄」</strong>：消耗深淵裂隙產出的「虛空星塵」，可將滿級 Lv.10 裝備突破星界超限（最高 ★+5）大幅放大基礎詞條，並為任意已持有裝備重鑄額外星界附加詞條（含高階保底與自由決定保留／套用機制，轉生永久保留）',
          '<strong>總數值與裝備介面整合</strong>：已穿戴欄位、套裝清單與「總數值」面板同步呈現星界超限徽章、星界附加詞條、深淵常駐共鳴與虛空星塵持有量'
        ]
      },
      {
        ver: 'v6.67', date: '2026-12-26', title: '武士與 12 英雄頭像金屬重繪、啟動動畫、分頁圖示翻新與指南全面校對',
        items: [
          '<strong>武士與 12 位英雄頭像全面重繪</strong>：對齊現有 3D 寫實金屬與柔和光暈風格，為賽博武士（曲面斗笠＋黃金前立＋電漿太刀，隨裝備武器階級變色）與 12 位英雄打造專屬拉絲金屬質感與柔和光暈頭像（覺醒後額外呈現黃金星耀光環與 ★ 徽章）',
          '<strong>全新賽博浪人啟動動畫（Splash Screen）</strong>：開啟 App 時呈現雙環全息旋轉、電漿充能條、賽博浪人徽章與居合光斬退場特效，零外部依賴且秒開流暢',
          '<strong>Chrome 分頁縮圖與 PWA 圖示翻新</strong>：全面重繪高對比賽博浪人斗笠＋黃金新月＋斜劈電漿太刀專屬徽章，並同步套用於瀏覽器分頁與桌面安裝圖示',
          '<strong>遊戲指南全面校對補齊</strong>：補上真 2.5D 3D 戰場與 5 大區域氣象、超巨型 3D 試煉王進場、一鍵／自動開階（不自動覺醒）、轉生初始金幣動態放大、總覽原地快捷條、日記折疊面板與頂部一鍵音效開關說明'
        ]
      },
      {
        ver: 'v6.66', date: '2026-12-26', title: '全站介面直覺化與去冗餘升級：戰鬥快捷動線、一鍵音效開關與總覽原地打卡',
        items: [
          '<strong>戰鬥頁動線精簡與黏性升級條</strong>：將 MP 條與 3 招主動技能移至 3D 戰場正下方，開招更就手；同時將 DPS 與 4 項戰術數據整合為緊湊雙行資訊條，大幅縮短手機滑動距離；英雄清單的批量倍率與「一鍵開階」控制列升級為捲動置頂（Sticky）',
          '<strong>Header 快捷化與去重複</strong>：於頂部列新增一鍵音效靜音／開啟喇叭按鈕（桌機與手機同步高亮），修正點擊頂部「金幣」膠囊改為直達「武士英雄」升級頁，並移除側邊欄重複的資源顯示',
          '<strong>總覽頁原地互動與習慣／日記清爽化</strong>：移除總覽頁與 KPI 卡重複的純跳轉列，改為「一鍵飲水 +250ml」「一鍵打卡下一個未完成習慣」「快速記一筆收支」原地操作條；移除目標頁重複的新增按鈕，並將日記主內容欄移至第一屏、選填的五年願景與三個感恩改為可展開折疊區'
        ]
      },
      {
        ver: 'v6.65', date: '2026-12-26', title: '全面重製電影級立體音效引擎：真實刀劍金屬碰撞、試煉王轟鳴與全系統音效補完',
        items: [
          '<strong>全新 18 種程序化立體音效引擎</strong>：徹底淘汰舊版單調 8-bit 波形，改以非諧波金屬共鳴、濾波破風雜訊、超低音衝擊與動態壓縮防破音架構重新合成——揮刀具備破風氣流＋精鋼刃鳴（帶隨機微音高變化不疲勞）、暴擊呈現重金屬鏗鏘碰撞＋電漿火花裂響與重低音打擊感',
          '<strong>大招、魔王與試煉王專屬史詩音效</strong>：實裝居合必殺「拔刀清鳴 → 空間撕裂 → 延遲重斬」、超頻／駭客渦輪充能、終焉超新星引力內吸核爆、魔王登場機械號角警報、魔王擊破反應爐大爆炸，以及試煉王 2 秒進場專屬「天裂呼嘯降臨 → 地震級巨像砸地」雙段轟鳴',
          '<strong>全程式養成與日常互動音效補齊</strong>：全面補上開箱 SR／SSR 傳說金光禮樂、穿裝／換套裝精鋼扣合聲、英雄星界覺醒聖潔鐘弦、時空轉生折疊新生音效、每日習慣打卡愉悅提示音與分頁微動開關點擊聲（仍維持背景自動暫停音訊保護）'
        ]
      },
      {
        ver: 'v6.64', date: '2026-12-26', title: '試煉王史詩重製：5 尊超巨型專屬 3D 神機、2 秒降臨演出與超廣角運鏡',
        items: [
          '<strong>5 階試煉王獨立超巨型 3D 重塑</strong>：魔王試煉（Boss Rush）不再共用一般魔王，全面打造 5 尊高細節專屬巨像——雙肩飛彈匣＋四聯軌道砲盾「T1 新星處刑者・零式」、六血刃輪＋雙鋸齒太刀「T2 深淵影刃・夜叉」、三面六臂雙斧長戟烈日輪「T3 修羅炎核・阿修羅」、六翼多羽＋審判聖槍星盤「T4 星界審判・熾天使」、胸口雙黑洞＋六觸鬚巨腕＋吞噬星環「T5 終焉吞星者・歐米茄」',
          '<strong>約 2 秒史詩降臨進場演出</strong>：開戰與試煉升階換王時將觸發電影黑邊、天裂降臨光柱、巨像自高空轟然墜地、強烈震動閃白與 3D 地面衝擊波光環，同步打出高對比試煉王降臨警告橫幅',
          '<strong>超廣角巨像拉遠運鏡</strong>：進入試煉王戰鬥時鏡頭會自動平滑拉遠並轉為仰視構圖，強烈突顯試煉王遮天蔽日的龐大體型與壓迫感（完全不更動原有介面與獎勵倍率）'
        ]
      },
      {
        ver: 'v6.63', date: '2026-12-26', title: '柔光體積光暈、12 位英雄護衛精雕與 5 大區域專屬 3D 場景',
        items: [
          '<strong>全戰場光環升級為柔和體積光暈</strong>：將武士裝備光環、SSR 頭頂光環、魔王腳下威壓法陣與英雄覺醒光環全面改為柔和放射光暈盤、半透明氣焰能量幕與持續上升的光粒微塵，徹底告別生硬細線圓環',
          '<strong>12 位 3D 英雄護衛全面寫實精雕重繪</strong>：全部升級為帶 PBR 金屬反射與倒角裝甲的專屬立體機體（四刃精鋼手裏劍、複合電漿長弓、星盤魔導水晶、重裝雷射盾艦、雙軌電磁砲台、雙翼影刃機、堡壘加農泰坦、反物質奇點、虛空雙鐮、機械龍翼、黃金時鐘星盤與六翼黃金機神）',
          '<strong>5 大區域專屬 3D 地標與動態氣象</strong>：強化摩天樓退縮屋頂、尖塔信標與立體招牌，並為 5 個區域分別打造專屬 3D 場景與動態效果——雨夜霓虹雨絲與燈箱、商業區高空飛車流與全息稜塔、伺服器海機櫃巨塔與光纖柱、軌道天梯主塔與上升離子環、琥珀虛空浮岩與飄升餘燼'
        ]
      },
      {
        ver: 'v6.62', date: '2026-12-26', title: '3D 寫實精雕升級：金屬質感反射、多層武士甲冑與 15 隻高細節機甲怪物',
        items: [
          '<strong>寫實 PBR 金屬質感與環境反射</strong>：導入程序化拉絲裝甲刻線、碳纖維編織、生物六角鱗甲與潮濕柏油路面凹凸貼圖，並建立賽博棚燈環境反射系統，讓所有金屬裝甲、鍍鉻關節與武器呈現真實冷暖高光層次，告別塑膠積木感',
          '<strong>賽博武士全面精雕重製</strong>：升級為真實曲面浪人斗笠（帶放射精鋼肋骨與額前立物）、鬼面護顎、三層大袖肩甲、分節腹甲與草摺垂甲、背部雙推進噴口、左腰弧形刀鞘與副手架勢，並將武器重塑為帶真實反弧與刀鍔的電漿日本刀',
          '<strong>10 種區域機兵與 5 大魔王解剖級翻新</strong>：全面改以倒角裝甲片、彎曲機械脊骨與球形關節雕塑——包含反曲關節獠牙獵犬、八肋傘蓋水母、涵道渦輪隱形刃機、裂殼重力球、巨鐮死神、肋骨骸骨劍士、精密光圈獨眼機、多骨蝠翼石像鬼、六角壁壘巨盾泰坦、六足複眼機蛛，以及雙顎獠牙機龍、齒輪神罰處刑機神、多層甲板天啟母艦、螯肢百足巨蟒與黑洞吸積盤奇點核心'
        ]
      },
      {
        ver: 'v6.61', date: '2026-12-26', title: '真 2.5D 賽博 3D 戰場實裝：全角色／怪物立體機甲與動態運鏡',
        items: [
          '<strong>真 2.5D 3D 戰場與動態運鏡</strong>：戰鬥畫布正式升級為雙層 2.5D 架構（底層 3D 立體戰場＋頂層高對比刀光與傷害特效），支援金屬反光路面、多層立體霓虹摩天樓、全息旋轉月環與動態光源；施放居合必殺、擊敗魔王與觸發超新星時會自動帶出拉近運鏡特寫',
          '<strong>全角色、12 位英雄與 15 隻怪物魔王 3D 立體重製</strong>：主角武士（隨裝備階級即時變化斗笠、鬼角、光環、刀刃與羽翼）、4 席浮游英雄護衛、10 種區域機兵與 5 大魔王全面升級為多關節 3D 模型，具備真實前傾連斬、物理飄帶、後座力、傳送進場與受擊發光回饋',
          '<strong>零 UI 更動與自動降級保護</strong>：完全保留原版介面與操作體驗；離線環境或開啟「低耗電模式」時將自動無縫切換回高對比 2D 畫布，維持穩定流暢'
        ]
      },
      {
        ver: 'v6.60', date: '2026-12-26', title: '高對比剪影動作風全面翻新：武士揮刀、凌厲刀光與霓虹都市景深',
        items: [
          '<strong>賽博武士重繪與動態連斬</strong>：全面升級主角剪影比例、弧線浪人斗笠、多段分岔飄逸圍巾與戰術羽織，新增正反手交替揮刀、真實手臂突刺、刀刃拖影、眼部流光尾跡與雙色高速殘影',
          '<strong>凌厲彎月刀光與暗場大招演出</strong>：將斬擊升級為兩端漸細的銳利彎月劍氣、空間切痕、落地反彈金屬火花與擊殺碎片＋彈跳金幣；居合必殺、魔王擊破與終焉超新星加入高對比暗場特寫與貫穿光柱',
          '<strong>多層霓虹夜景與英雄護衛強化</strong>：新增切片全息月環、遠近多層都市天際線、高空車流與潮濕路面霓虹倒影，並為各區域加入雨滴水花／資料柱／光梯等氛圍；英雄護衛新增開火後座力、槍口閃光與專屬分型彈幕，怪物新增傳送進場與受擊變形色差回饋'
        ]
      },
      {
        ver: 'v6.59', date: '2026-12-25', title: '轉生起始金幣與「自動開階」智慧里程碑升級',
        items: [
          '<strong>轉生起始金幣隨進度縮放</strong>：轉生後不再只給固定 150 G，改為依據當次轉生關卡給予一筆起始資金，省去前期慢速起步',
          '<strong>新增「一鍵開階」與「自動開階」開關</strong>：轉生解鎖後，可一鍵或自動依 <strong>「武士 → 英雄清單由下而上」</strong> 順序把金幣夠開的里程碑一次升到位（<strong>不會自動觸發星界覺醒</strong>，覺醒永遠保留手動確認）',
          '<strong>「下階」模式直達最高可買里程碑</strong>：單點英雄或武士的 <code>下階</code> 按鈕現在會直接跳到目前金幣夠買的最高里程碑，不必再連點多次'
        ]
      },
      {
        ver: 'v6.58', date: '2026-12-25', title: '聖物抽取節奏調整與聖物點套裝加成收斂',
        items: [
          '<strong>聖物探索門檻優化</strong>：依波次分階段拉高新聖物探索消耗，讓突破 1,000／3,000 關後保有逐步解鎖聖物的節奏，不再單次轉生直接抽空整個聖物池',
          '<strong>聖物點套裝加成微調</strong>：適度下修 SR／SSR 財富與自律套裝的轉生聖物點加成（含兩件套與四件套效果），讓聖物點獲取曲線與升級成長更均衡'
        ]
      },
      {
        ver: 'v6.57', date: '2026-12-24', title: '寶箱掉落節奏調整（每 100 關掉箱）與重複圖示瘦身',
        items: [
          '<strong>寶箱掉落重平衡</strong>：在線與離線推關改為 <strong>每 100 關 Boss</strong> 掉落 1 個裝備寶箱，避免單輪轉生爆量稀釋每週試煉王與日常自律獎勵',
          '<strong>額外寶箱率上限與套裝微調</strong>：額外寶箱率新增 <strong>+100% 上限</strong>（每隻百關 Boss 最多掉 2 箱），並同步下修金錢／生活套裝的額外寶箱率數值與圖鑑／指南說明',
          '<strong>小幅瘦身整理</strong>：將 HTML 檔頭重複的內嵌 SVG 圖示改為共用單一來源，減少約 28 KB 體積'
        ]
      },
      {
        ver: 'v6.56', date: '2026-12-24', title: '全站主要列表統一為「編輯按鈕＋視窗內兩段式刪除」',
        items: [
          '<strong>防誤觸操作全面一致</strong>：將 <strong>運動紀錄、記帳收支明細、購物冷卻區項目、固定收支規則</strong> 外露的 <code>✕</code> 刪除按鈕全部收進編輯視窗底部（兩段式確認），與飲食、體重紀錄手感完全統一',
          '<strong>新增獨立編輯彈窗</strong>：運動紀錄與購物冷卻區項目現在皆可直接點擊 <strong>✎</strong> 修改內容與日期／金額'
        ]
      },
      {
        ver: 'v6.55', date: '2026-12-24', title: '中段推關曲線平滑化、SSR 提前解鎖與轉生聖物點強化',
        items: [
          '<strong>平滑化怪物血量與金幣曲線</strong>：修正 101～1,000 關過於陡峭的血量斷層，改為更順暢的分段成長，讓 500～1,000 關推進節奏更合理，並讓 1,000～10,000 關後期與大後期的金幣回饋維持健康比例',
          '<strong>SSR 裝備提前解鎖</strong>：第 <strong>800 關</strong>起搶先開放 SSR 級裝備（3%），第 <strong>2,000 關</strong>起進一步提升 SR／SSR 抽取權重（16%／8%），並同步更新寶箱機率表與卡池說明',
          '<strong>衝關轉生收益強化</strong>：提高 100 關後轉生聖物點的關卡成長幅度，讓多推關再轉生的回饋更明顯（同步放大每週試煉王動態倍率獎勵的成長感）'
        ]
      },
      {
        ver: 'v6.54', date: '2026-12-23', title: '總覽新增「快速紀錄」快捷列並設為預設首頁',
        items: [
          '<strong>總覽一鍵直達紀錄</strong>：最上方新增 6 顆精簡快捷按鈕（飲水／飲食／體重／運動／習慣／記帳），點擊後自動切到對應分頁並捲動高亮輸入區塊；今日已紀錄的項目會亮起小綠點',
          '<strong>啟動分流</strong>：完成（或跳過）新手主線引導後，每次開啟 App 將預設進入 <strong>總覽</strong>；引導進行中仍維持開在戰鬥頁以利完成第一步教學'
        ]
      },
      {
        ver: 'v6.53', date: '2026-12-23', title: '體重紀錄改為編輯按鈕，刪除移至編輯視窗內',
        items: [
          '<strong>防誤觸優化</strong>：體重紀錄右側改為 <strong>✎ 編輯</strong> 按鈕，可在彈窗內修改日期、體重與備註，並將 <strong>刪除紀錄</strong>（兩段式確認）移入編輯視窗底部'
        ]
      },
      {
        ver: 'v6.52', date: '2026-12-23', title: '記帳板塊預設顯示「今日」明細',
        items: [
          '<strong>記帳檢視調整</strong>：進入記帳板塊時，明細列表預設改為顯示 <strong>今日</strong>（仍可隨時點擊切換為 <strong>本月明細</strong>）'
        ]
      },
      {
        ver: 'v6.51', date: '2026-12-23', title: '裝備分頁「單件裝備更換」改為可收合板塊',
        items: [
          '<strong>介面更清爽聚焦套裝</strong>：4 個單件裝備切換格改為預設收合的 <strong>單件裝備更換</strong> 板塊，摺疊時仍會顯示目前已穿戴的件數與等級摘要，讓上方套裝特效與下方套裝切換更直覺',
          '<strong>新手引導相容</strong>：需要認識裝備切換時，該板塊會自動展開方便直接操作'
        ]
      },
      {
        ver: 'v6.50', date: '2026-12-23', title: '測試員面板新增「修改最大關卡數」控制項',
        items: [
          '<strong>測試員工具強化</strong>：面板上方同步顯示「目前／最高關卡」，並新增 <strong>修改最大關卡數</strong> 輸入框與套用按鈕（零原生彈窗），方便測試每週試煉王動態轉生倍率獎勵'
        ]
      },
      {
        ver: 'v6.49', date: '2026-12-22', title: '每週試煉王改為「最高關卡轉生倍率」動態大獎',
        items: [
          '<strong>動態轉生倍率獎勵</strong>：將固定聖物點改為依歷史最高關卡計算的單次轉生聖物點倍率（<strong>T1 3×／T2 7×／T3 12×／T4 20×／T5 35×</strong>，五階合計 <strong>77× 最高關卡轉生聖物點</strong>）',
          '<strong>每週額外 SP 獎勵</strong>：五階分別加碼 <strong>+1／+2／+3／+4／+6 SP</strong>（全通合計 <strong>+16 SP／週</strong>）＋ <strong>59 裝備寶箱</strong>；不發放 AP，維持自律專屬點純粹性',
          '<strong>即時預估顯示</strong>：試煉王面板直接顯示基準關卡與當下換算的實際聖物點數值'
        ]
      },
      {
        ver: 'v6.48', date: '2026-12-22', title: '飲食紀錄整合「★ 存為常用」共用輸入框與單鍵收藏',
        items: [
          '<strong>共用輸入框更順手</strong>：移除右上角重複的「+ 新增常用餐點」彈窗按鈕，將 <strong>★ 存為常用</strong> 整合到「記錄飲食」旁共用同一組輸入欄位（存完仍保留輸入內容，可順手按下記錄）',
          '<strong>已記錄餐點一鍵存常用</strong>：「今日飲食紀錄」每筆明細右側新增 <strong>★</strong> 按鈕（已存在常用清單會亮起琥珀色，再次點擊可同步更新熱量與蛋白質）'
        ]
      },
      {
        ver: 'v6.47', date: '2026-12-22', title: '修正系統指南文字顯示（移除殘留 HTML 標籤）',
        items: [
          '<strong>修復指南純文字渲染</strong>：移除指南條目內被轉義顯示的 <code>&lt;strong&gt;</code> 標籤與 <code>&amp;gt;</code> 符號（共 73 處），恢復乾淨閱讀體驗'
        ]
      },
      {
        ver: 'v6.46', date: '2026-12-22', title: '系統指南全面重構：五大板塊分類、關鍵字搜尋與卡片重點預覽',
        items: [
          '<strong>分類與即時搜尋</strong>：指南拆分為「<strong>戰鬥與輸出</strong>／<strong>英雄與裝備</strong>／<strong>轉生與天賦</strong>／<strong>生活紀錄</strong>／<strong>獎勵與設定</strong>」五大板塊，新增分類篩選膠囊與即時關鍵字搜尋框',
          '<strong>直覺預覽與條列詳情</strong>：每張卡片直接顯示一句重點摘要，點擊後改以條列式呈現，閱讀更清爽',
          '<strong>全面同步最新機制</strong>：更新每日 AP 分階發放（一半 +1／全清 +2、飲水 70%、習慣／目標任 1 項）、20 步新手引導、天賦質變與 3 組雙流派共鳴、離線技能同步與統一詞條'
        ]
      },
      {
        ver: 'v6.45', date: '2026-12-22', title: '調整暴擊機率成長曲線（聖物與中後期裝備平衡）',
        items: [
          '<strong>聖物調整</strong>：「精準瞄準義眼」每級暴擊機率由 <strong>+2.5%</strong> 下修至 <strong>+1.0%</strong>（滿級 Lv.20 合計 <strong>+20%</strong>）',
          '<strong>裝備詞條平衡</strong>：微調 S／SR／SSR 裝備的單件基礎暴擊機率（<strong>S 級 3.0% → 2.0%</strong>、<strong>SR 級 5.5% → 3.5%</strong>、<strong>SSR 級 8.0% → 5.0%</strong>），讓前中期暴擊成長更有層次，後期全滿仍能突破 95% 觸發溢出暴傷'
        ]
      },
      {
        ver: 'v6.44', date: '2026-12-22', title: '全站數值詞條統一、補齊總數值面板缺失列與修正顯示漏算',
        items: [
          '<strong>全站詞條統一</strong>：統一武士／英雄里程碑、裝備套裝、聖物與指南的相同數值名稱（<strong>英雄攻速</strong>、<strong>Boss 時間</strong>、<strong>升級折扣</strong>、<strong>破甲削血</strong>、<strong>暴富金幣機率／倍率</strong>、<strong>技能冷卻</strong>、<strong>額外寶箱率</strong>、<strong>全隊傷害</strong>），並將武士共振改寫為直覺的「武士單刀額外＋英雄總 DPS 的 X%」',
          '<strong>補齊總數值面板與圖鑑說明</strong>：新增 <strong>英雄攻速</strong>、<strong>全隊傷害</strong>、<strong>處決傷害</strong>、<strong>暴擊／擊殺縮冷卻</strong>、<strong>居合必殺倍率</strong> 與武士共振標示',
          '<strong>修正面板顯示漏算</strong>：補齊總數值面板中 <strong>Boss 時間</strong>（天賦加成）、<strong>Boss 跳關率</strong>（深淵收割者／Boss 破盾 Lv.10）與 <strong>暴富金幣倍率</strong>（暴富演算法 Lv.12 ×1.5）'
        ]
      },
      {
        ver: 'v6.43', date: '2026-12-22', title: '天賦質變白話化與「? 名詞說明」彈窗',
        items: [
          '<strong>白話化質變與共鳴說明</strong>：改寫節點 Lv.5／滿級質變與雙流派共鳴卡片文字，移除晦澀專有名詞',
          '<strong>新增「? 名詞說明」按鈕</strong>：點擊天賦板右上角按鈕或任一共鳴膠囊，即可一覽所有 T4 終極核心、∞ 無上限核心與雙流派共鳴的完整效果'
        ]
      },
      {
        ver: 'v6.42', date: '2026-12-22', title: '天賦節點 Lv.5／滿級質變與 3 組雙流派共鳴上線',
        items: [
          '<strong>節點 Lv.5／滿級質變</strong>：為 <strong>影分身連斬</strong>、<strong>星界紫雷</strong>、<strong>暴富演算法</strong>、<strong>Boss 破盾</strong> 與 <strong>生活增幅器</strong> 新增階段質變效果（如三段殘影斬、英雄暴率／雙倍紫雷、暴富縮冷卻、Boss 開場增傷與跳關、Buff 回魔與全隊常駐增傷），並同步計入離線期望 DPS',
          '<strong>3 組雙流派共鳴</strong>：於天賦面板上方新增 <strong>人機合一</strong>（武士×軍團）、<strong>一閃收割</strong>（武士×掠奪）、<strong>真實超載</strong>（軍團×自律），達成門檻自動點亮並與線上／離線完整連動'
        ]
      },
      {
        ver: 'v6.41', date: '2026-12-22', title: '四大流派 T4 無限核心補齊（∞ 現實共鳴／∞ 深淵超限）',
        items: [
          '<strong>∞ 現實共鳴（軍團統帥流）</strong>：改為與其他無限節點相同的<strong>無上限溢出核心</strong>（固定 <strong>5 SP／級</strong>，線性成長）',
          '<strong>∞ 深淵超限（深淵掠奪流）</strong>：新增專屬無上限溢出核心（固定 <strong>5 SP／級</strong>，強化<strong>金幣掉落</strong>與<strong>轉生聖物點</strong>）'
        ]
      },
      {
        ver: 'v6.40', date: '2026-12-22', title: '離線傷害與天賦／英雄里程碑技能同步、調整天賦節點配置',
        items: [
          '<strong>離線傷害完整同步</strong>：補齊天賦樹 <strong>劍聖領域</strong>、<strong>星界紫雷</strong>、<strong>星界齊射</strong> 與 <strong>Boss 破盾時限</strong>，以及英雄 <strong>Lv.1000 里程碑獨特週期技能</strong>（苦無風暴／電磁貫穿／軌道光束／因果崩解／終焉超新星）的離線期望 DPS 折算',
          '<strong>天賦樹節點位置調整</strong>：將 <strong>∞ 超限核心（SP）</strong> 移入<strong>武士疾風流</strong> T4、將 <strong>現實共鳴</strong> 移入<strong>軍團統帥流</strong> T4 並改消耗 <strong>SP</strong>；優化雙 T4 節點排版間距'
        ]
      },
      {
        ver: 'v6.39', date: '2026-12-22', title: '調整每日任務門檻並改為 AP 分階發放（一半 +1 / 全清 +2）',
        items: [
          '<strong>放寬每日任務單項門檻</strong>：習慣打卡改為<strong>任 1 項</strong>即過關、短期小目標改為<strong>推進任 1 項</strong>即過關、飲水目標改為達 <strong>70%</strong> 即過關',
          '<strong>AP 分階自動發放</strong>：每日任務完成達<strong>一半</strong>即自動發放 <strong>+1 自律專屬點 (AP)</strong>，<strong>全清</strong>再自動發放 <strong>+1 AP</strong>（每日合計 <strong>+2 AP</strong>）'
        ]
      },
      {
        ver: 'v6.38', date: '2026-12-21', title: '拆分裝備切換與一鍵最強教學、精簡第 2 步名稱',
        items: [
          '<strong>精簡任務名稱</strong>：第 1 步分類改為「武士」、第 2 步簡化為<strong>「英雄：招募英雄」</strong>（移除冗餘「武士英雄」字樣）',
          '<strong>拆分裝備教學（共 20 步）</strong>：將「認識裝備切換」（第 4 步，打開任一裝備格確認即可）與「認識『一鍵最強』按鈕」（第 5 步）拆為兩個獨立步驟，維持開箱純粹隨機性不干擾掉落'
        ]
      },
      {
        ver: 'v6.37', date: '2026-12-21', title: '賽博龐克內嵌高亮框、修正分析頁遮擋與穩定自動彈出任務面板',
        items: [
          '<strong>賽博龐克純視覺高亮框</strong>：移除「這裡填寫」「點這裡」文字與手勢圖示，改為<strong>內嵌式青金雙色霓虹脈衝框線</strong>（零文字、零外凸），解決「飲食分析」卡片因 <code>overflow-hidden</code> 遮擋指示的問題',
          '<strong>修正任務面板偶發未自動彈出</strong>：將 <code>renderCurrentView()</code> 改為預設即時觸發完成判定，確保任何操作完成時都能穩定彈出下一步面板',
          '<strong>條件解鎖教學支援自動串接</strong>：主線結束後完成任一條件解鎖教學時，自動抓取下一項排隊中的解鎖教學並顯示「前往下一步 ▸」'
        ]
      },
      {
        ver: 'v6.36', date: '2026-12-21', title: '全面校對新手教學定位，直達實際區塊與填寫表單',
        items: [
          '<strong>全步驟區塊精準定位</strong>：盤點全部 19 步主線引導，將飲水、飲食紀錄、體重追蹤、運動紀錄、分析圖表、新增習慣、新增短期目標、收支記帳與每日日記從「僅框選子分頁」升級為<strong>自動捲動並框選實際操作區塊／表單／按鈕</strong>，並為表單加上「👇 這裡填寫」提示標籤'
        ]
      },
      {
        ver: 'v6.35', date: '2026-12-21', title: '修正開箱自動穿裝跳過主線第 4 步的問題',
        items: [
          '<strong>重設計主線第 4 步</strong>：不再因開箱自動穿裝而跳過；改為依序框選<strong>任一裝備格</strong>（認識手動切換）與<strong>「一鍵最強」按鈕</strong>（認識自動配裝），兩者皆點開看過後才完成並進入下一步'
        ]
      },
      {
        ver: 'v6.34', date: '2026-12-21', title: '精準按鈕框選、完成自動跳出下一站面板與清空記帳預設資料',
        items: [
          '<strong>精準目標框選</strong>：強化武士直接框選 <strong>「+1 級」強化按鈕</strong>，招募英雄直接框選第一隻英雄「見習機忍 艾倫」的 <strong>「招募」按鈕</strong>，開箱與裝備亦精準框選實際按鈕',
          '<strong>清空記帳預設資料</strong>：一併清空新存檔預填的 <code>txPresets</code>（常用模板）、<code>recurringTx</code>（固定收支）與示範專案，避免干擾新手體驗',
          '<strong>完成即自動跳出下一站任務面板</strong>：每次達成任務後自動跳出說明面板顯示獎勵與下一步要做什麼（若當下正開啟設定視窗，將於關閉該視窗後立即自動彈出）',
          '<strong>補齊常用設定模塊導覽＋校對用詞</strong>：新增運動「課表／動作／類別」、記帳「模板／分類／CSV」與「預算」介紹（共 19 步），所有名稱嚴格與實際按鈕文字一致'
        ]
      },
      {
        ver: 'v6.33', date: '2026-12-21', title: '新手引導自動定位捲動、即時完成彈窗與清空預設範例紀錄',
        items: [
          '<strong>自動捲動定位＋指標提示</strong>：點擊引導「前往 ▸」後自動平滑捲動至目標按鈕置中，並在高亮按鈕上方加上<strong>「👆 點這裡」</strong>浮動指標，手機小螢幕也能一眼找到',
          '<strong>即時完成偵測＋醒目完成彈窗</strong>：改為在狀態變動當下立即偵測任務完成（免重新打開任務中心），完成即於畫面上方跳出醒目慶祝橫幅顯示獎勵與下一步「前往 ▸」按鈕',
          '<strong>清空預設範例紀錄</strong>：移除新存檔內預填的飲水、飲食、運動、習慣、短期目標與收支範例紀錄，避免未操作就自動完成新手任務（保留快捷範本與初始戰鬥裝備）'
        ]
      },
      {
        ver: 'v6.32', date: '2026-12-21', title: '兩層式一步步新手引導（主線 16 步＋條件解鎖 6 項）與單一佇列防重疊',
        items: [
          '<strong>兩層式引導架構</strong>：將啟動協議升級為 <strong>16 步「一步一任務」主線引導</strong>（戰場核心 → 健康管理 → 習慣與目標 → 收支與日記 → 任務中心收尾），搭配 <strong>6 項條件解鎖教學</strong>（主動技能、首個 SP、首個 AP、首次轉生、聖物、裝備圖鑑里程碑）',
          '<strong>單一佇列防重疊規則</strong>：任何時刻畫面最多只顯示 1 個教學任務（優先順序：主線 ＞ 條件解鎖）；條件解鎖若於主線進行中達成會靜默排隊，輪到前若已完成則自動領獎略過，絕不跳多個視窗干擾',
          '<strong>焦點高亮與反灰鎖定並存</strong>：保留方案 A 所有主分頁固定在原位反灰鎖定，並為當前步驟對應按鈕加上微光脈衝提示（<code>.lq-focus-target</code>）'
        ]
      },
      {
        ver: 'v6.31', date: '2026-12-21', title: '啟動協議改為「反灰鎖定＋設定表」並新增首次進入引導卡',
        items: [
          '<strong>方案 A：反灰鎖定（不再隱藏按鈕）</strong>：所有主分頁固定在原位不跳動，未解鎖時呈反灰＋小鎖頭（點擊提示解鎖階段）；鎖定條件集中於單一 <code>FEATURE_GATES</code> 設定表，未來新增功能只需補 1 行即可套用',
          '<strong>強化初始任務能見度</strong>：全新開始（或從設定重看啟動協議）時自動跳出一次精簡歡迎卡顯示 Phase 1 三個任務，頂部任務橫條升級為高對比霓虹樣式，且頂部「任務」按鈕於引導期間微光提示'
        ]
      },
      {
        ver: 'v6.30', date: '2026-12-20', title: '獨立「任務中心」與啟動協議、修復紅點與確認視窗、清除殘留 shadowBlur',
        items: [
          '<strong>新增獨立「任務中心」</strong>：頂部狀態列新增任務入口，整合<strong>「每日任務」</strong>（原強化路徑，全清額外 +1 AP）與<strong>「啟動協議」</strong>（5 階段初始設定引導，<strong>依階段漸進解鎖主分頁，隨時可點擊「收起／全部解鎖」或於舊存檔自動略過</strong>，並於設定提供重看入口）',
          '<strong>修復短期目標紅點錯誤</strong>：修正 <code>dailyRewardDates</code> 誤寫為實際欄位 <code>dailyRewarded</code>',
          '<strong>統一站內雙步確認視窗</strong>：移除最後 3 處原生 <code>confirm()</code> 與 5 處外露 <code>✕</code> 快刪，改由共用確認視窗處理',
          '<strong>戰鬥效能優化</strong>：清除主畫布殘留的 6 處每幀 <code>ctx.shadowBlur</code>'
        ]
      },
      {
        ver: 'v6.28', date: '2026-12-20', title: '修正「強化路徑」習慣與目標跳轉指向',
        items: [
          '<strong>修正導覽指向</strong>：「強化路徑」內的「每日習慣打卡」改為直達<strong>習慣與目標 → 習慣</strong>，「推進短期小目標」改為直達<strong>習慣與目標 → 目標</strong>',
          '<strong>標籤同步</strong>：同步將飲水／飲食／體重／運動項目分類標籤更新為「健康管理」，習慣與目標更新為「習慣與目標」'
        ]
      },
      {
        ver: 'v6.27', date: '2026-12-20', title: '健康分析全部 4 張圖表統一為預設收合設計',
        items: [
          '<strong>統一收合互動</strong>：將「分析」頁籤中的「飲食熱量與營養分析」、「運動量與類別分布分析」、「訓練部位均衡分布」全部改為預設收合，與「體重變化圖表」保持一致',
          '<strong>收合摘要資訊</strong>：收合時於標題列顯示關鍵摘要數據，點擊即可展開完整數據卡片與互動圖表，讓分析頁更清爽易讀'
        ]
      },
      {
        ver: 'v6.26', date: '2026-12-20', title: '新增可收合的體重變化圖表（支援日體重與週平均切換）',
        items: [
          '<strong>可縮小／展開設計</strong>：於「健康管理」內的「飲食」與「分析」頁籤皆配置可收合的「體重變化圖表」卡片（預設收合顯示最新體重與週平均摘要，點擊即可展開完整互動圖表）',
          '<strong>雙模式追蹤趨勢</strong>：展開後支援切換<strong>「日＋週平均」</strong>（近 30 筆日體重曲線疊加 7 日滾動週平均線）與<strong>「每週平均」</strong>（依每週一至週日彙整週均趨勢，最多近 12 週）'
        ]
      },
      {
        ver: 'v6.25', date: '2026-12-20', title: '精簡體重追蹤卡片並新增週平均體重',
        items: [
          '<strong>精簡顯示資訊</strong>：移除「體重追蹤」卡片內的「較上次」與「距目標」欄位，減少單日浮動造成的干擾',
          '<strong>新增週平均體重</strong>：改為「最新體重」＋「週平均體重」（近 7 日平均，保留至小數點後兩位）雙欄呈現，搭配輸入欄與近期紀錄'
        ]
      },
      {
        ver: 'v6.24', date: '2026-12-20', title: '將「習慣與目標」獨立為頂層主頁籤（修正紅點清除錯誤）',
        items: [
          '<strong>導覽架構重整</strong>：將原本位於「健康」內的「習慣」拆出為獨立主頁籤<strong>「習慣與目標」</strong>（內含「習慣」與「目標」兩個子頁籤，後者為原短期目標）；原「健康管理」保留「飲水飲食／運動／健康分析」3 個頁籤',
          '<strong>修正切換錯誤</strong>：使用既有的 <code>setElBadge(btn, null)</code> 清除紅點，確保切換頁籤順暢無錯誤',
          '<strong>資料與連動完整保留</strong>：所有習慣與短期目標資料、獎勵、連勝與紅點提醒皆維持完全不變，總覽卡片捷徑亦同步指向新頁籤'
        ]
      },
      {
        ver: 'v6.23', date: '2026-12-20', title: '離線推關補齊怪物刷新時間下限（對齊在線 0.1 秒節奏）',
        items: [
          '<strong>修正 DPS 溢出秒衝關卡問題</strong>：離線推關與農怪結算新增每隻怪至少 <code>0.1 秒</code> 的擊殺／刷新下限（每關 10 隻怪最少 <code>1.0 秒</code>），與在線 <code>100ms</code> 戰鬥迴圈（單次判定不跨怪繼承溢出傷害）一致',
          '<strong>同步系統指南</strong>：更新「離線自動推關巡航」說明文字'
        ]
      },
      {
        ver: 'v6.22', date: '2026-12-20', title: '精簡「數值說明」分類標題',
        items: [
          '<strong>移除冗餘顏色字樣</strong>：刪除「數值說明」7 大分類標題旁括號內的顏色標註，讓標題更清爽'
        ]
      },
      {
        ver: 'v6.21', date: '2026-12-20', title: '飲食板塊防誤觸：刪除按鈕全數收納至編輯視窗內',
        items: [
          '<strong>統一防誤觸設計</strong>：移除「常用餐點快選」、「今日飲食紀錄」與「餐別設定」列表上的直接刪除 <code>✕</code> 按鈕，統一收納至各自編輯視窗內並附二次確認按鈕'
        ]
      },
      {
        ver: 'v6.20', date: '2026-12-20', title: '飲食板塊新增自訂「餐別設定」與已記錄餐點編輯功能',
        items: [
          '<strong>自訂餐別類別（零原生彈窗）</strong>：於飲食區新增「餐別設定 ⚙」按鈕，支援新增、行內改名（同步更新既有紀錄與常用餐點）、上下排序與二次確認刪除，不再寫死早餐／午餐／晚餐／點心',
          '<strong>開放編輯已記錄餐點</strong>：今日飲食清單每一筆新增 <code>✎</code> 編輯按鈕，可直接修改類別、熱量、蛋白質與內容，並移除殘留的舊版「● 均衡」標籤'
        ]
      },
      {
        ver: 'v6.19', date: '2026-12-20', title: '修正「總數值」面板暴富金幣顯示',
        items: [
          '<strong>面板與實戰同步</strong>：「總數值」彈窗中的「暴富金幣」現已補齊天賦樹機率、英雄里程碑機率與倍率加成（實際戰鬥與離線結算原本即已生效）'
        ]
      },
      {
        ver: 'v6.18', date: '2026-12-20', title: '修復離線推關漏算暴擊、二段殘影斬、對 Boss 傷與暴富金幣',
        items: [
          '<strong>離線期望 DPS 全面對齊常駐面板</strong>：<code>checkOfflineEarnings()</code> 現已完整納入 <strong>暴擊率／暴擊傷害期望值</strong>（含日記連勝／共振／圖鑑／溢出暴傷）、<strong>武士二段殘影斬期望傷害</strong>（含溢出殘影傷），以及挑戰魔王時的 <strong>對 Boss 傷害倍率</strong>（含溢出破甲轉 Boss 傷與圖鑑 Boss 傷）',
          '<strong>離線金幣補齊暴富期望值</strong>：同步套用 <code>暴富金幣</code> 期望倍率，不再讓離線收益明顯低於在線掛機',
          '<strong>同步系統指南</strong>：更新「離線自動推關巡航」說明文字'
        ]
      },
      {
        ver: 'v6.17', date: '2026-12-19', title: '頂部資源列新增未使用的 SP／AP 小圖示提醒',
        items: [
          '<strong>頂部列即時提示</strong>：比照寶箱與聖物點樣式，只要尚有未使用的 <strong>SP</strong>（靛藍）或 <strong>AP</strong>（翠綠），頂部資源列就會自動顯示對應小圖示與剩餘點數，點擊直接前往天賦頁'
        ]
      },
      {
        ver: 'v6.16', date: '2026-12-19', title: '調整寶箱抽卡梯度、新增「裝備圖鑑節點強化」與抽取機率小提示',
        items: [
          '<strong>保留已解鎖低階卡池</strong>：500～1,999 關改為 <code>B 35% / A 30% / S 25% / SR 10%</code>，2,000+ 關改為 <code>B 30% / A 28% / S 24% / SR 13% / SSR 5%</code>；滿 Lv.10 移出抽池後自動等比例轉移權重（2,000+ 關 B／A／S 全滿後自動轉為 SR 72.2%／SSR 27.8%）',
          '<strong>新增「裝備圖鑑節點強化」</strong>：每階裝備總等級達 <code>50 / 100 / 150 / 200 級</code> 永久啟動全員加成（獨立全隊總傷害、金幣掉落、暴擊傷害、Boss 傷害與轉生聖物點，舊存檔自動追溯且不穿在身上也生效）',
          '<strong>新增抽取規則小提示</strong>：於「裝備寶箱」標題旁加入 <code>i</code> 小提示按鈕，即時顯示當下實際機率、剩餘未滿件數與完整抽卡規則'
        ]
      },
      {
        ver: 'v6.15', date: '2026-12-19', title: '全面校對系統指南：移除舊攻速溢出說明、補齊詞條互動與最新數量',
        items: [
          '<strong>移除過時溢出規則</strong>：清除「溢出數值轉換計算公式」指南卡片中已不再適用的「武士攻速超過上限每 +0.1/s → 武士斬擊傷 +2%」舊文字',
          '<strong>補齊技能與詞條互動說明</strong>：於指南中補充「武士專屬傷害倍率同步放大基礎刀傷＋英雄總 DPS 加成（零重複疊乘）」、居合必殺連動規則，以及【超載極斬】／【掠奪居合】與連攜聖物倍率的計算關係',
          '<strong>同步最新稱號與成就數量</strong>：將指南內舊版「20 款稱號／15 項成就」更新為目前的 <code>23 款稱號／18 項成就</code>'
        ]
      },
      {
        ver: 'v6.14', date: '2026-12-19', title: '武士專屬傷害倍率同步套用至「英雄總 DPS 加成」',
        items: [
          '<strong>全期有效放大</strong>：將 <code>getSamuraiSlashDamage()</code> 的武士專屬倍率（裝備武士傷害、套裝與英雄里程碑武士加成、聖物 <code>art_02</code>、天賦 <code>sk_s2</code>）移至括號外，與基礎傷害及來自英雄總 DPS 的加成一併乘算，確保後期相關詞條持續發揮價值（且 <code>getTotalHeroDps()</code> 不含任何武士專屬詞條，零重複疊乘）'
        ]
      },
      {
        ver: 'v6.13', date: '2026-12-19', title: '精簡武士里程碑文案',
        items: [
          '<strong>移除冗餘字樣</strong>：武士里程碑（Lv.50～1000）移除「軍團共鳴」與累計備註，並同步移除已無作用的 Lv.1000「攻速上限 +1.5/s」文字，統一簡寫為 <code>+X% 英雄總 DPS</code>'
        ]
      },
      {
        ver: 'v6.12', date: '2026-12-19', title: '精簡屬性總覽武士攻速顯示並將說明移至系統指南',
        items: [
          '<strong>介面維持簡潔</strong>：屬性總覽「武士攻擊速度」欄位簡化為純數值 <code>刀/秒</code>，移除多餘括號備註',
          '<strong>同步系統指南</strong>：將武士攻速無上限與動畫封頂 <code>8.0/s</code> 等比例換算的說明移至「自動戰鬥、主動技與雙重連攜」指南卡片內'
        ]
      },
      {
        ver: 'v6.11', date: '2026-12-19', title: '移除武士攻速數值上限，動畫速度與數值計算正式解耦',
        items: [
          '<strong>武士攻速無上限</strong>：移除 <code>getSamuraiAps()</code> 的硬上限，所有攻速加成都會 100% 反映在武士攻速與 DPS 上（並保留軍團共鳴與居合必殺完整吃進收益）',
          '<strong>動畫與數值解耦</strong>：揮刀動畫與音效頻率獨立封頂於 <code>8.0/s</code>，超過部分會以 <code>realAps / 8.0</code> 精準等比例換算進每刀傷害，手機順暢不卡頓',
          '<strong>屬性總覽同步更新</strong>：標示改為「無上限 · 動畫封頂 8.0/s」'
        ]
      },
      {
        ver: 'v6.10', date: '2026-12-19', title: '主武士里程碑新增「軍團共鳴」，讓普攻與居合必殺隨全隊持續成長',
        items: [
          '<strong>新增「軍團共鳴」武士里程碑</strong>：於武士 Lv.50／100／200／400／800／1000 依序解鎖 <code>2% → 4% → 6% → 9% → 12% → 15%</code> 軍團共鳴（單刀傷害後置加上全隊英雄總 DPS 的對應比例），保留原本所有里程碑效果且不重複疊乘',
          '<strong>武士卡片同步標示</strong>：解鎖後會在武士攻速後方顯示目前累計的 <code>共鳴 +X%</code>'
        ]
      },
      {
        ver: 'v6.09', date: '2026-12-19', title: '英雄卡片改為顯示套用全部倍率後的真實 DPS 與全隊占比',
        items: [
          '<strong>統一英雄 DPS 計算來源</strong>：抽取共用 <code>getHeroGlobalDpsMult()</code>，每張英雄卡片現與上方「全隊英雄 DPS」完全同步（包含裝備、套裝、聖物、天賦、成就、連勝、自律超載與超頻疾風），且全域倍率僅於列表渲染前計算一次，零額外效能負擔',
          '<strong>新增輸出占比標示</strong>：已解鎖英雄卡片會一併顯示該英雄佔全隊英雄 DPS 的百分比（<code>%</code>）'
        ]
      },
      {
        ver: 'v6.08', date: '2026-12-19', title: '調整英雄解鎖與中後期升級節奏（A+C 方案）',
        items: [
          '<strong>拉開 12 位夥伴解鎖節奏</strong>：重新校準中後段英雄解鎖費用，保留前期順暢開局的同時，讓後段強力夥伴更有長期解鎖目標感（不影響已解鎖英雄）',
          '<strong>調整英雄中後期升級斜率</strong>：優化 Lv.50 以後的升級費用成長幅度，讓日常紀錄帶來的資源與超載爆發更有體感價值，且純離線掛機依然能穩定推進'
        ]
      },
      {
        ver: 'v6.07', date: '2026-12-18', title: '離線自動推關改為 100% 完整 DPS（無減益）並提升單次上限至 500 關',
        items: [
          '<strong>移除離線 65% 減益</strong>：離線推關與掛機收益由原本 <code>35%</code> DPS 提升為 <strong><code>100%</code> 完整 DPS × 離線加成倍率</strong>，不用一直開著 App 也能穩定推進進度',
          '<strong>放寬單次離線推關上限</strong>：由 <code>200 關</code> 提升至 <strong><code>500 關</code></strong>（時間上限維持 24 小時），鎖屏切回前景若已跨關會同步刷新當前怪物',
          '<strong>同步系統指南</strong>：更新「離線自動推關巡航」說明文字'
        ]
      },
      {
        ver: 'v6.06', date: '2026-12-18', title: '縮短生活成就門檻、大幅提升獎勵，並修復手機關螢幕無離線收益問題',
        items: [
          '<strong>成就門檻更務實、獎勵大幅加碼</strong>：全面移除過長的 365 天與 12 個月門檻（生活類上限縮短為 45～60 天／6 個月），並將 AP 與寶箱獎勵調高至每階 <code>2～10 AP</code> ＋ <code>1～8 寶箱</code>（運動同步加贈聖物點）',
          '<strong>修復關螢幕／切到背景返回無離線收益的錯誤</strong>：過去離線收益只在重新整理網頁時計算，且背景存檔會覆蓋最後活躍時間。現已在鎖屏／切回前景時自動結算 30 秒以上的離線收益，且背景不再誤覆蓋時間戳記'
        ]
      },
      {
        ver: 'v6.05', date: '2026-12-18', title: '強化「生活紀錄 → 角色變強」現實里程碑成就、稱號與進度條',
        items: [
          '<strong>新增 3 項現實成果成就（提供自律專屬點 AP＋寶箱）</strong>：<code>部位均衡者</code>（近 7 天不重複大訓練部位 2/3/5/7 個）、<code>體態紀錄家</code>（體重追蹤 7/30/100/365 天）、<code>預算守門員</code>（單月記帳滿 15 天且守住月預算 1/3/6/12 個月）',
          '<strong>新增 3 個對應稱號</strong>：<code>體態掌控者</code>（最新體重進入目標 ±0.5 kg 區間）、<code>全能鍛鍊者</code>（近 7 天涵蓋 5 個以上大部位）、<code>預算守門員</code>',
          '<strong>新增極簡里程碑進度條</strong>：於飲水飲食、運動、收支頁頂部直接顯示距離下一個現實里程碑的進度'
        ]
      },
      {
        ver: 'v6.04', date: '2026-12-18', title: '升級「一鍵最強」支援流派選擇、套裝優先與即時預覽',
        items: [
          '<strong>一鍵最強配裝設定彈窗</strong>：點擊「一鍵最強」現可選擇「綜合最強／輸出／金錢／速刷／生活」目標流派，並預設勾選「優先湊滿 2 / 4 件套裝」（2 件 +30%、4 件 +80% 加權），避免自動把套裝拆成散裝',
          '<strong>套用前即時預覽</strong>：可先確認即將更換的 4 個部位與啟動中的套裝特效再一鍵套用'
        ]
      },
      {
        ver: 'v6.03', date: '2026-12-18', title: '新增裝備定位分類標籤與篩選（輸出／金錢／速刷／生活）',
        items: [
          '<strong>新增四大定位分類篩選</strong>：全部 25 套裝備現已依實際詞條與特效歸類為「<strong>⚔️ 輸出</strong>（武士斬擊／暴擊／攻速／英雄軍團）」、「<strong>💰 金錢</strong>（金幣／暴富／省錢／聖物／寶箱）」、「<strong>⚡ 速刷</strong>（冷卻／魔力／跳關／削血）」與「<strong>🌿 生活</strong>（離線放置／生活獎勵／連勝複利）」',
          '<strong>同步套裝列表與單部位切換視窗</strong>：裝備頁套裝列表與 4 個部位的單件切換彈窗皆可搭配階級／定位進行篩選，每套裝備與單件也都會顯示定位色標'
        ]
      },
      {
        ver: 'v6.02', date: '2026-12-18', title: '開放點擊裝備欄 4 個部位卡片直接切換單件裝備',
        items: [
          '<strong>部位卡片改為可點擊切換</strong>：原本上方「武器／頭盔／護甲／配件」4 張卡片僅作顯示用途，現已加上 <code>⇄</code> 切換入口；點擊任一部位即可開啟該部位已取得裝備清單（依穿戴中 → 階級 → 等級排序，並顯示所屬套裝與目前件數），單件換裝更直覺'
        ]
      },
      {
        ver: 'v6.01', date: '2026-12-18', title: '支援體重與目標體重輸入至小數點後兩位',
        items: [
          '<strong>體重輸入精度升級</strong>：今日體重、目標體重彈窗與設定頁目標體重欄位皆改為 <code>step="0.01"</code>，儲存與差值計算（與前次差、距離目標、累計變化）同步支援小數點後兩位'
        ]
      },
      {
        ver: 'v6.00', date: '2026-12-18', title: '修正「超頻疾風」武士攻速重複疊乘錯誤，並精簡飲食紀錄勾選',
        items: [
          '<strong>修正「超頻疾風」武士攻速異常暴衝</strong>：移除 <code>getRawSamuraiAps()</code> 內誤留的舊版 <code>3.5×</code> 倍率，現在施放超頻疾風會精準套用「英雄 DPS ×3.5」與「武士攻速 +35%（不受攻速上限限制）」，並確認「居合必殺 60×」與「黃金駭客 ×5」皆正確生效',
          '<strong>移除飲食「均衡健康」勾選與比例統計</strong>：精簡飲食紀錄與常用餐點表單為類別／熱量／蛋白質三欄，健康分析卡片同步改為「近 14 天紀錄筆數」'
        ]
      },
      {
        ver: 'v5.99', date: '2026-12-18', title: '校對並同步主動技能按鈕、狀態標籤與運動類別舊文案',
        items: [
          '<strong>同步主動技能按鈕副標</strong>：修正「居合必殺」（25x → 60× 斬擊爆發）、「超頻疾風」（全員攻速 2x → 英雄3.5× / 武士+35%）與「黃金駭客」（金幣 3x → 5× 掉落）',
          '<strong>同步戰場狀態浮動標籤</strong>：將執行中的「超頻疾風 ×2」更新為「英雄×3.5」、「黃金駭客 ×3」更新為「×5」',
          '<strong>同步運動類別視窗提示</strong>：移除「管理運動類別」說明中已精簡的「時長／」字樣'
        ]
      },
      {
        ver: 'v5.98', date: '2026-12-18', title: '「未領取獎勵」更名為「強化路徑」',
        items: [
          '<strong>統一更新提示文案</strong>：將總覽頂部按鈕、彈窗標題、全清通知、微提示說明與系統指南中的「未領取獎勵」全面更名為「強化路徑」（完成時顯示「✅ 路徑全清 (+1 AP)」）'
        ]
      },
      {
        ver: 'v5.97', date: '2026-12-18', title: '移除電腦側欄多餘裝飾小點並垂直置中提示燈',
        items: [
          '<strong>移除重複呼吸小點</strong>：取消電腦左側導覽列目前頁籤右側與字卡同色的裝飾呼吸點，僅保留左側亮條與發光圖示作為選取標記，不再與提醒紅點打架',
          '<strong>統一垂直置中對齊</strong>：將側欄的紅色霓虹呼吸燈與各類獎勵指示點統一置中對齊於右側（<code>top: 50%</code>），與寶箱數字角標在同一條垂直線上'
        ]
      },
      {
        ver: 'v5.96', date: '2026-12-18', title: '升級紅色霓虹呼吸燈紅點與修正手機寶箱角標裁切',
        items: [
          '<strong>紅色霓虹呼吸燈</strong>：將日常檢視紅點升級為漸層亮心 8px 紅色霓虹呼吸燈（附柔和外圈擴散光暈），辨識度更高且維持簡潔質感',
          '<strong>修正手機版寶箱角標裁切</strong>：調整底部導覽列與戰場「裝備」分頁的橘色數字角標位置至安全邊界內，避免右上角在手機窄螢幕被切掉'
        ]
      },
      {
        ver: 'v5.95', date: '2026-12-18', title: '新增分級提示系統（生活紅點看過即消＋獎勵彩色角標）',
        items: [
          '<strong>日常檢視小紅點</strong>：習慣與健康（含子分頁）、收支記帳、日記當天尚有未完成項目且尚未檢視時顯示小紅點，點開看過即刻消失，每日 00:00 自動重置',
          '<strong>獎勵彩色角標（用完才消）</strong>：有裝備寶箱時顯示橘色數字角標與微呼吸光暈；聖物可抽顯示紫羅蘭點、天賦可點顯示靛藍／翠綠點、48H 冷卻區到期顯示青色微閃點',
          '<strong>新增設定開關</strong>：於「設定 → 戰鬥與視覺特效」內加入「分頁提示紅點與獎勵角標」開關，可隨時一鍵開啟或隱藏全部提示'
        ]
      },
      {
        ver: 'v5.94', date: '2026-12-18', title: '連動清理訓練分類與部位刪除，並補齊備份匯出欄位',
        items: [
          '<strong>大分類刪除連動清理細項</strong>：刪除任一訓練大分類時，將一併刪除底下所屬細項，並於確認列顯示實際會移除的細項數量',
          '<strong>清除孤兒關聯標籤</strong>：刪除大分類或單一細項後，自動同步清除常用動作與運動紀錄內的已刪部位標籤，確保圖表、徽章與 CSV 匯出不會殘留無效資料',
          '<strong>補齊生活備份欄位與類別防呆</strong>：將 <code>workoutPartGroupList</code>、<code>workoutBodyParts</code>、<code>workoutBodyPartGroups</code> 納入「僅匯出／匯入生活設定」清單；刪除運動類別時同步將關聯常用動作與課表切回預設類別'
        ]
      },
      {
        ver: 'v5.93', date: '2026-12-18', title: '修正訓練大分類改名與刪除按鈕無反應問題',
        items: [
          '<strong>改為視窗內即時編輯／確認</strong>：移除容易被內嵌視窗與部分手機瀏覽器阻擋的原生 <code>prompt()</code> 與 <code>confirm()</code>，改為在管理視窗內直接顯示「改名輸入框」與「確定刪除」確認列，並放大按鈕觸控範圍'
        ]
      },
      {
        ver: 'v5.92', date: '2026-12-18', title: '移除「其他」並開放自訂／改名／刪除訓練大分類',
        items: [
          '<strong>移除「其他」分類</strong>：預設拆分為胸部、背部、腿部、肩部、手臂、核心、有氧、伸展 8 個明確大分類，不再有混雜的「其他」欄位',
          '<strong>大分類完整自由編輯</strong>：在「訓練部位 ⚙」新增大分類管理區，支援隨時新增、改名（✎）與刪除（例如建立「皮拉提斯」或「球類運動」分類並歸入細項），改名後既有細項歸屬會自動同步'
        ]
      },
      {
        ver: 'v5.91', date: '2026-12-18', title: '訓練部位均衡圖表改為「大分類 → 細項」兩層式檢視',
        items: [
          '<strong>簡潔大分類總覽</strong>：健康分析先以胸部、背部、腿部、肩部、手臂、核心、其他大分類卡片與橫條圖呈現總次數與細項涵蓋率，畫面更清爽',
          '<strong>點擊下鑽查看細項</strong>：點擊任一大分類卡片或圖表長條，即可切換檢視該部位底下的所有細項分布（例如上胸／中胸／下胸）並提示尚未訓練的細項，支援隨時返回大分類'
        ]
      },
      {
        ver: 'v5.90', date: '2026-12-18', title: '運動單項精簡改為備註，新增可自訂複選「訓練部位」與部位均衡圖表',
        items: [
          '<strong>移除時長與消耗熱量，強化備註欄位</strong>：單個動作不再強制填寫時長與消耗熱量（舊紀錄資料完整保留不影響讀取），常用動作與自由新增皆改以「備註」搭配結構化訓練欄位記錄',
          '<strong>新增「訓練部位」自訂管理與複選標籤</strong>：預設內建 18 個細分肌群（含上胸／中胸／下胸、背闊肌、前中後三角等），可隨時新增／刪除自訂部位，並支援於單次紀錄與常用動作內複選',
          '<strong>全面同步圖表、統計與 CSV 匯出</strong>：總覽、訓練日曆與 14 日長條圖改以「動作數（項）」與「涵蓋部位」呈現；健康分析新增「訓練部位均衡分布」橫條圖（可切近 7／30 天）並自動列出尚未訓練的部位提醒'
        ]
      },
      {
        ver: 'v5.89', date: '2026-12-18', title: '修正切到背景時 Chrome 持續顯示音效／媒體通知',
        items: [
          '<strong>背景自動暫停音訊引擎</strong>：新增 <code>visibilitychange</code> 與 <code>pagehide</code> 偵測，當分頁隱藏或手機切換至背景時自動停止播放音效並暫停 <code>AudioContext</code>，避免 Chrome 通知列與分頁喇叭圖示持續掛載',
          '<strong>回到前景無縫恢復</strong>：切回遊戲畫面且音效開關為開啟狀態時，會自動恢復音效引擎（全程不影響背景／離線放置收益計算）'
        ]
      },
      {
        ver: 'v5.88', date: '2026-12-18', title: '升級手機主畫面 App 圖示為上半身賽博武士造型',
        items: [
          '<strong>全新上半身賽博武士圖示</strong>：重繪 Chrome「加到主畫面」與瀏覽器分頁圖示，改為半身賽博武士胸像（金色前立角兜、電光青粉雙色護目鏡、面頰鎧甲氣孔、肩甲與胸口能量核心、背後斜切光刃與四角 HUD 邊框）',
          '<strong>強化 Android／iOS 桌面相容性</strong>：同時內建 `any` 與圓形／圓角裁切專用 `maskable` 雙版本圖示，並自動轉出 180／192／512px 高解析 PNG 供 Chrome 建立主畫面捷徑使用'
        ]
      },
      {
        ver: 'v5.87', date: '2026-12-18', title: '強化武士 DPS 成長曲線與賽博 HiDPI 縮圖大升級',
        items: [
          '<strong>大幅提升武士強化價值</strong>：武士基礎斬擊提升（5 + Lv×2.4 → 12 + Lv×6.0）、每 25 級里程碑指數由 2.0 升至 2.35，並平滑化 50 級後升級費用曲線（1.112 → 1.075）',
          '<strong>武士與 12 位英雄縮圖全面升級</strong>：升級為 HiDPI 72×72（44px 框體）賽博頭像，加入專屬發光徑向背景、掃描線、四角瞄準框與角色色光環（覺醒英雄另附金色輝光角框）'
        ]
      },
      {
        ver: 'v5.86', date: '2026-12-18', title: '系統指南全面同步 v5.69～v5.85 所有新功能與數值',
        items: [
          '<strong>同步戰鬥與技能說明</strong>：補齊 10 隻向量小怪與 5 隻輪替大 Boss、三大主動技能新版倍率與冷卻、「超頻時序核心」滿級效果與卡王日常提醒',
          '<strong>同步介面與養成說明</strong>：更新英雄「下階」升級模式與紫色框線、5 階 20 款動態稱號系統、防誤觸刪除視窗收納',
          '<strong>同步自律獎勵與備援說明</strong>：更新飲食（5 分鐘／日限 15 筆）、運動（每動作 3 分鐘）、日記（10 分鐘＋1 AP／日限 1 次）、技能減冷卻 25%（至少 -45 秒）及三層存檔自動滾動備援（入口統一於「設定 → 本地備份 / 同步」）'
        ]
      },
      {
        ver: 'v5.85', date: '2026-12-18', title: '精簡卡王提示條文字',
        items: [
          '簡化戰場卡王時的提示條，移除多餘獎勵按鈕，改為簡潔提醒玩家先去做日常記錄'
        ]
      },
      {
        ver: 'v5.84', date: '2026-12-18', title: '校準飲食／日記／運動獎勵與每日防刷上限',
        items: [
          '<strong>飲食獎勵統一與防刷上限</strong>：不再區分健康餐或一般餐，一律發放 5 分鐘掛機金幣，每日上限 15 筆（超過仍可正常記錄，不重複領獎）',
          '<strong>日記每日限領一次</strong>：維持 10 分鐘掛機金幣＋1 AP，同日重複編輯或新增不重複領獎',
          '<strong>運動改為「按動作計獎」並平衡數值</strong>：取消單筆 15 分鐘金幣與寶箱，改為每完成 1 個運動動作發放 3 分鐘掛機金幣（整組課表依動作數等比計算），鼓勵多元訓練又不致獎勵膨脹'
        ]
      },
      {
        ver: 'v5.83', date: '2026-12-18', title: '外部記錄「合法開掛」全面升級：掛機分鐘金幣＋大額減冷卻＋卡王引導條',
        items: [
          '<strong>即時獎勵改採掛機分鐘數發放（無防刷上限）</strong>：飲水／體重／記帳給 4 分鐘掛機金幣、飲食給 3～5 分鐘、習慣／短期目標給 6 分鐘、日記給 10 分鐘＋1 AP、運動給 15 分鐘＋1 裝備寶箱',
          '<strong>真實行動強力縮減技能冷卻</strong>：每次外部記錄改為縮減三個主動技能剩餘冷卻的 25%（至少 -45 秒），並持續疊加 +10 分鐘自律超載',
          '<strong>修復並啟用專案／成就狂暴與黃金 Buff</strong>：addLifeBuff() 正式套用 furyMins 與 goldRushMins，讓全隊傷倍增與金幣 ×2 完整生效',
          '<strong>戰場新增「卡王破壁提示條」</strong>：處於 bossFailed 農怪狀態時，血條下方會自動列出今日尚未完成的飲食／飲水／運動／日記／習慣捷徑按鈕，一鍵跳轉補紀錄破關'
        ]
      },
      {
        ver: 'v5.82', date: '2026-12-18', title: '聖物更名「超頻時序核心」並全面強化三大主動技能',
        items: [
          '<strong>聖物更名與全技能連動</strong>：「疾風延長模組」更名為「超頻時序核心」（上限 20 級），每級同時提供【居合必殺】冷卻 -0.6 秒（滿級可 3 秒一發）與【超頻疾風】／【黃金駭客】持續時間 +3 秒（滿級 90 秒無縫常駐）',
          '<strong>三大技能大幅強化</strong>：【居合必殺】爆發倍率 25× → 60×（基礎冷卻 60 秒）；【超頻疾風】英雄 DPS 2× → 3.5× 並額外加武士攻速 +35%（基礎持續 30 秒／冷卻 6 分鐘）；【黃金駭客】金幣倍率 300% → 500%（基礎持續 30 秒／冷卻 6 分鐘）'
        ]
      },
      {
        ver: 'v5.81', date: '2026-12-18', title: '「疾風延長模組」改為雙技能共用，對齊滿級剛好無縫銜接',
        items: [
          '<strong>聖物「疾風延長模組」雙效化</strong>：改為同時延長【超頻疾風】與【黃金駭客】持續時間（每級 +0.6 秒，滿 20 級共 +12 秒）',
          '<strong>精準無縫門檻校準</strong>：基礎持續時間統一調整為 8 秒，黃金駭客／超頻疾風基礎冷卻為 80 秒（滿 75% CDR → 20 秒）；純靠聖物需點滿 20 級（8 + 12 = 20 秒）才能剛好達到無縫常駐（19 級為 19.4 秒）'
        ]
      },
      {
        ver: 'v5.80', date: '2026-12-18', title: '微調主動技能冷卻，確保滿 CDR 可全部壓進 20 秒內',
        items: [
          '<strong>重新校準基礎冷卻</strong>：居合必殺改為 32 秒（滿 CDR 8 秒）、黃金駭客改為 64 秒（滿 CDR 16 秒）、超頻疾風改為 76 秒（滿 CDR 19 秒），保留居合必殺較短的單擊節奏並確保後期滿 CDR 全數壓在 20 秒以內'
        ]
      },
      {
        ver: 'v5.79', date: '2026-12-18', title: '調整主動技能冷卻為 10～20 分鐘並優化倒數顯示',
        items: [
          '<strong>拉長主動技能基礎冷卻</strong>：居合必殺改為 10 分鐘、黃金駭客改為 15 分鐘、超頻疾風改為 20 分鐘，讓技能施放更有戰術感，冷卻縮減（CDR）與爆擊減冷卻的效果也更有感',
          '<strong>優化冷卻倒數格式</strong>：剩餘時間超過 60 秒時自動顯示為 mm:ss（例如 19:45），低於 60 秒顯示秒數'
        ]
      },
      {
        ver: 'v5.78', date: '2026-12-18', title: '怪物全面向量重製：10 隻賽博小怪＋5 隻輪替大 Boss',
        items: [
          '<strong>告別 12×12 像素方塊</strong>：全面重製為與主角武士同級的分層向量賽博造型（零額外 shadowBlur，低耗電流暢 60fps），每隻怪物皆具備專屬待機動態',
          '<strong>怪物擴充至 15 種</strong>：新增 10 隻造型鮮明的賽博小怪與 5 隻每 10 關輪替的專屬大 Boss（星界暗黑機龍、猩紅處刑機神、量子天啟母艦、深淵百足巨蟒、零號奇點核心）',
          '<strong>小 Boss 與週王同步升級</strong>：一般關卡的小 Boss 自動加載霓虹雙角光飾，每週 Boss Rush 五階亦同步換上 5 隻新向量大 Boss 造型'
        ]
      },
      {
        ver: 'v5.77', date: '2026-12-18', title: '平滑化前期關卡怪物血量曲線',
        items: [
          '依實際遊玩體感適度下調前期關卡怪物血量成長斜率，並維持後續關卡平滑銜接，大幅減輕中段推關卡牆感'
        ]
      },
      {
        ver: 'v5.76', date: '2026-12-18', title: '防誤觸優化：刪除按鈕統一收納進「編輯」視窗',
        items: [
          '<strong>短期小目標、每日習慣、個人專案字卡防誤刪</strong>：移除卡片上外露的垃圾桶刪除按鈕，統一改為點選「編輯（鉛筆）」進入彈窗後才能刪除，並加上二次確認提示',
          '同時補齊每日習慣與個人專案的編輯視窗，可直接修改名稱或步驟內容'
        ]
      },
      {
        ver: 'v5.75', date: '2026-12-18', title: '精簡「下階」按鈕顯示文字',
        items: [
          '移除「下階」升級按鈕上的「目標」與「直達」前綴字樣，統一精簡顯示為 Lv.X'
        ]
      },
      {
        ver: 'v5.74', date: '2026-12-18', title: '英雄與武士批量升級新增「下階」里程碑對齊模式',
        items: [
          '<strong>新增「下階」升級切換選項</strong>：批量升級列改為 x1 / x10 / 下階 / MAX 四選一；選中「下階」時會自動對齊下一個里程碑等級（10/25/50/100/200/400/800/1000，武士突破 1,000 級後對齊每 500 級倍數）',
          '<strong>防止停在零碎等級</strong>：「下階」模式下金幣不足時按鈕維持暗色不可點擊並顯示目標等級與總花費，達標後立即亮燈，點一下就能精準直達下一個整數里程碑'
        ]
      },
      {
        ver: 'v5.73', date: '2026-12-18', title: '英雄框線改紫色、提示數量上限 4 個與修復 BOSS 血量標籤殘留',
        items: [
          '<strong>英雄區塊改為紫色霓虹風格</strong>：外框線與左上角「英雄」標籤改為紫色，與戰場「英雄總 DPS」主色一致',
          '<strong>系統浮動提示上限 4 個</strong>：連按觸發多筆提示時自動移除最舊一則，維持最多同時顯示 4 則，畫面更清爽',
          '<strong>修復「BOSS 血量」文字卡住未更新</strong>：補上 #battle-hp-label 動態更新，打完 Boss 或切換回小怪波次時會即時切換回「怪物血量」（週王試煉中亦同步顯示「試煉倒數 / 總傷害」）'
        ]
      },
      {
        ver: 'v5.72', date: '2026-12-18', title: '英雄升級列表新增專屬框線與「英雄」標籤',
        items: [
          '於賽博戰場「英雄」升級頁中，將所有夥伴英雄以獨立霓虹框線區塊包覆，並在左上角加上醒目的「英雄」標籤與招募進度，與上方主角武士卡片清楚區隔'
        ]
      },
      {
        ver: 'v5.71', date: '2026-12-18', title: '移除「今日零消費打卡」功能',
        items: [
          '依需求移除「今日零消費打卡」按鈕、狀態標籤與未領取獎勵中的零消費提示，並同步更新指南說明',
          '記帳連勝改為純粹依據每日實際記帳紀錄計算（既有存檔欄位保留相容性，不影響歷史資料）'
        ]
      },
      {
        ver: 'v5.70', date: '2026-12-18', title: '徹底根治存檔歸零風險與三層自動滾動備援',
        items: [
          '<strong>根治全部 TDZ 初始化順序錯誤</strong>：將 state = loadState() 移至 DATA_SCHEMA_VERSION、STATE_MIGRATIONS 與所有讀寫函式完整初始化之後，徹底消除重新整理時誤判為空白存檔的可能',
          '<strong>新增防覆寫保護閘門</strong>：saveState() 自動阻擋空白初始進度覆寫已有進度的主存檔（僅手動「重置」可放行），異常原始字串會另存於獨立保留鍵供除錯',
          '<strong>新增雙層滾動備援槽與一鍵還原</strong>：每 5 分鐘自動於 localStorage 與 IndexedDB 保存上一份健康快照，並於「設定 → 本地備份 / 同步」顯示最近備份時間與最高關卡，支援一鍵還原',
          '<strong>修正測試快照還原漏跑遷移</strong>：restoreTesterSnapshot() 改為套用完整 deepMergeState + runStateMigrations，避免遺失新版設定欄位'
        ]
      },
      {
        ver: 'v5.69', date: '2026-12-18', title: '緊急修復：重新整理進度歸零的重大存檔錯誤',
        items: [
          '<strong>修復 TDZ 初始化錯誤</strong>：修正 _loadedFromLocalStorage 宣告晚於 loadState() 呼叫，導致已有存檔的玩家在重新整理時觸發 ReferenceError 並回退為初始空白存檔的重大 bug',
          '<strong>新增 IndexedDB 還原競態保護</strong>：新增 _idbRestoreDone 保護旗標，在備援資料庫完成檢查前禁止 saveState() 覆寫 localStorage 與 IndexedDB，確保任何情況都不會用空白存檔蓋掉真實進度'
        ]
      },
      {
        ver: 'v5.68', date: '2026-12-17', title: '稱號系統大改版：五階稀有度、動態流光特效與 20 個稱號',
        items: [
          '<strong>五階稀有度分級</strong>：全面劃分為 C 見習、B 精銳、A 稀有、S 史詩（雙色紫流光）與 SSR 神話（虹彩流光＋星芒光暈＋專屬發光框線）',
          '<strong>全站即時流光呈現</strong>：裝備後，側邊欄與手機版頂部列稱號直接顯示對應稀有度動態光效，裝備 S／SSR 稱號另附慶祝音效與煙火回饋',
          '<strong>新增 6 個高榮譽稱號</strong>：擴編至 20 個稱號，補齊聖物蒐藏家／大宗師、星界喚靈師、自律行者與 Boss Rush 試煉稱號，並支援稀有度篩選與高階優先排序'
        ]
      },
      {
        ver: 'v5.67', date: '2026-12-17', title: '修正手機版頂部大標題遭資源列擠壓裁切',
        items: [
          '<strong>手機雙列頁首排版</strong>：於手機／摺疊螢幕窄版改為「上列：關卡徽章＋完整霓虹大標題＋指南／設定；下列：稱號＋金幣／寶箱／聖物點資源列」，徹底解決標題被擠壓縮排的問題，桌面與展開寬螢幕維持單列緊湊佈局'
        ]
      },
      {
        ver: 'v5.66', date: '2026-12-17', title: '頂部主標題聯動霓虹漸層與光效邊線',
        items: [
          '<strong>動態主題大標題</strong>：頂部頁面標題改為對應各主頁籤的雙色霓虹漸層字體與發光圖示徽章（賽博戰場青紫、總覽靛藍、健康翠綠、記帳琥珀橙、日記幻紫粉、指南天藍靛）',
          '<strong>頂部光條與切換動態</strong>：頁首底部新增對應色 1.5px 漸層光線、日期膠囊自動跟隨主題色，切換分頁時附帶俐落的滑入淡現動畫'
        ]
      },
      {
        ver: 'v5.65', date: '2026-12-17', title: '六大主頁籤專屬霓虹配色與動態光效',
        items: [
          '<strong>專屬主題色</strong>：賽博戰場（電光青）、總覽（星雲靛）、習慣與健康（翠綠）、收支記帳（流金琥珀）、日記（幻紫）、指南與圖鑑（天藍）各自擁有獨立霓虹色系與圖示發光',
          '<strong>電腦側邊欄動態特效</strong>：啟用分頁顯示發光左側色條、漸層底色、右側呼吸光點與輕量光掃特效，滑鼠移入亦帶微幅位移動畫',
          '<strong>手機底部導覽列升級</strong>：Z Fold 7 與手機版底部列移除單一舊底色，改為頂部霓虹發光指示條與對應色徑向光暈'
        ]
      },
      {
        ver: 'v5.64', date: '2026-12-17', title: '設定選單大整併、完整特效開關與主畫面精簡',
        items: [
          '<strong>補齊 3 項特效與省電開關</strong>：新增「精簡跳字模式」、「畫面震動與全螢幕閃光」與「省電戰鬥模式（減少粒子與拖尾殘影）」，並修復先前遺漏定義的 launchConfetti() 慶祝函式',
          '<strong>分離系統提示跳字</strong>：「+G」金幣掠奪與 Boss Rush「TIER BREAK!」不再因關閉武士跳字而被一併隱藏',
          '<strong>補齊日常目標與系統捷徑</strong>：設定內新增「每日熱量目標」、「目標體重」、「本地備份 / 同步」與「指南與圖鑑」捷徑，保留測試員模式隱藏入口',
          '<strong>精簡主畫面頂部列與側邊欄</strong>：將「本地備份 / 同步」收進設定內並移除頂部列重複的「炫耀戰績」按鈕，讓摺疊螢幕與手機版更清爽'
        ]
      },
      {
        ver: 'v5.63', date: '2026-12-17', title: '全面補齊系統指南與新增「溢出數值轉換」公式說明',
        items: [
          '<strong>新增「溢出數值轉換計算公式」指南卡片</strong>：完整列出 6 項戰鬥硬上限溢出比例與滿池寶箱動態聖物轉換規則',
          '<strong>新增「每週 Boss Rush 極限試煉」指南卡片</strong>：補齊 60 秒接管戰場、5 階進化魔王與每週重置獎勵說明',
          '<strong>全站功能比對補漏</strong>：同步補上主動技雙重連攜（超載極斬／掠奪居合／雙重連攜）、殘影跳字配色、一鍵最佳裝備、天賦樹 ∞ 超限核心、離線寶箱套用額外寶箱率、目標設定按鈕、15 項成就手動領獎，以及 JSON／CSV 匯出功能說明'
        ]
      },
      {
        ver: 'v5.62', date: '2026-12-17', title: '全系統溢出轉換、天賦 ∞ 超限核心與離線寶箱同步',
        items: [
          '<strong>戰鬥數值溢出轉換</strong>：超出硬上限的屬性不再浪費！殘影率溢位自動轉為殘影傷害、暴擊率轉暴傷、攻速轉武士斬傷、升級折扣轉金幣掉落、技能冷卻轉主動技爆發、破甲削血轉對 Boss 傷害',
          '<strong>動態寶箱溢位獎勵</strong>：當前卡池裝備全數滿級時，多餘寶箱改為提供「Boss 金幣 ×5」＋依目前轉生進度動態計算的聖物點（保底 10 點）',
          '<strong>天賦樹 ∞ 溢出核心</strong>：於深淵掠奪流新增「∞ 超限核心（SP）」與自律覺醒流新增「∞ 自律超限（AP）」，讓全滿後持續獲得的 SP／AP 仍有無限強化去處',
          '<strong>離線掉箱與數值表同步</strong>：離線自動推關每 10 關寶箱現已套用「額外寶箱率」無上限多掉箱，並修正「總數值」面板技能冷卻上限顯示'
        ]
      },
      {
        ver: 'v5.61', date: '2026-12-17', title: '統一殘影跳字名稱（以顏色與字級區分暴擊）',
        items: [
          '<strong>統一前綴</strong>：二段殘影斬無論是否暴擊皆統一顯示「殘影 <傷害>」，暴擊時以較大字級（21px）與電光青色直覺區分，一般命中維持亮紫粉（15px）'
        ]
      },
      {
        ver: 'v5.60', date: '2026-12-17', title: '修正殘影傷害超出邊界、週王主角傷害計算與移除劇透提示',
        items: [
          '<strong>浮動傷害邊界保護</strong>：全部戰鬥跳字改為置中對齊並自動依畫布寬度夾限，並將「雙影／殘影」傷害起始位置拉回中央安全區，徹底解決長文字超出畫面右側的問題',
          '<strong>修復週王試煉主角傷害</strong>：補齊武士斬擊、劍聖領域與連鎖閃電在 Boss Rush 期間寫入總傷害的邏輯，並防止試煉期間誤扣主線怪物血量',
          '<strong>探索感優化</strong>：移除每週 Boss Rush 怪物名稱中的關卡暗示，並清理指南與更新日誌內不必要的數值曲線與培養提示，保留明確的系統解鎖條件'
        ]
      },
      {
        ver: 'v5.59', date: '2026-12-17', title: '雙影殘像分身突進動畫與專屬傷害配色',
        items: [
          '<strong>分身突進演出</strong>：觸發「雙影殘像」時本體短暫維持收刀姿勢，並於前方生成紫粉主分身（#E879F9）與青紫殘影軌跡向前突進斬擊（零 shadowBlur）',
          '<strong>雙色交叉斬擊</strong>：殘像斬擊改為紫粉 × 電光青的 X 型雙弧斬波與專屬衝擊波環，一眼就能和普通斬擊區分',
          '<strong>獨立傷害數字樣式</strong>：一般殘像傷害改用亮紫粉「殘影」+ 深紫描邊向右上方飄移；暴擊殘像改用電光青「雙影暴擊!」，避免與本體黃字暴擊重疊混淆',
          '<strong>Boss 挑戰相容</strong>：確保週王挑戰模式期間也能正常觸發雙影殘像追擊'
        ]
      },
      {
        ver: 'v5.58', date: '2026-12-17', title: '修正聖物鎖定畫面「24 件」殘留與指南敘述同步',
        items: [
          '修正聖物殿堂鎖定畫面、圖鑑標題、首次轉生提示與新手說明中的舊數量「24 件」，全面動態對齊 30 件（100 / 1,000 / 3,000 關分波解鎖）。',
          '修正「指南與圖鑑」內過時的四項共振說明（同步更新為 7 天翡翠條金幣掉落 +10%/週無上限、21 天紫羅蘭條暴傷 +15%/21天無上限與中斷補天機制）與「金幣掉落」詞條敘述。'
        ]
      },
      {
        ver: 'v5.57', date: '2026-12-17', title: '聖物系統擴編至 30 件＋前中後期 3 波解鎖（100 / 1,000 / 3,000 關）',
        items: [
          '新增 6 件全新聖物並正式接線至戰鬥與經濟公式：霓虹戰術目鏡（小怪金幣）、雙核連攜電容器（連攜倍率）、試煉破壞者核心（Boss Rush 傷害）、星界覺醒增幅器（覺醒共鳴）、黃金駭客超載器、終焉虛空核心（全隊終傷）。',
          '將 30 件聖物分為 100 / 1,000 / 3,000 關三波開放，舊存檔已持有聖物全部完整保留。',
          '探索花費曲線微調為 6 × 1.56^n，並將聖物按鈕改為動態顯示下一波解鎖關卡（1,000 關／3,000 關）。'
        ]
      },
      {
        ver: 'v5.56', date: '2026-12-17', title: '聖物「寶箱幸運骰」設為第 2,000 關解鎖（對齊 SSR 裝備卡池）',
        items: [
          '調整部分聖物的卡池開放門檻。',
          '新增聖物卡池防呆機制：若在 2,000 關前已抽完其餘 23 件聖物，抽取按鈕會安全鎖定並顯示「2,000關解鎖剩餘」提示（不誤扣聖物點）；舊存檔若已持有則完整保留。'
        ]
      },
      {
        ver: 'v5.55', date: '2026-12-17', title: '超頻神經晶片曲線平滑化（Lv.40 滿級、總加成不變）',
        items: [
          '將聖物「超頻神經晶片」（art_01）調整為上限 Lv.40、每級 +10%（滿級維持 +400% 武士攻速不變），總升級花費由 7,786 萬大幅降至 310.8 萬聖物點，與魔力反應爐／量子核心畢業曲線一致。',
          '資料版本升至 schemaVersion 5：舊存檔若 art_01 曾超過 Lv.40，自動調回 Lv.40 並全額退還多花的聖物點。'
        ]
      },
      {
        ver: 'v5.54', date: '2026-12-17', title: '每週 Boss Rush 門檻與獎勵精準校準（對標 100～7,000 關轉生曲線）',
        items: [
          '重新調整每週 Boss Rush T1～T5 五階段挑戰門檻與獎勵梯度。',
          '大幅提升每週挑戰各階段的裝備寶箱與聖物點獎勵。'
        ]
      },
      {
        ver: 'v5.53', date: '2026-12-17', title: '每週 Boss Rush 方案 B 全面重製：接管主戰場＋5 隻專屬巨型魔王進化',
        items: [
          '開始 60 秒試煉後直接接管賽博戰場畫布，武士、英雄、居合必殺與主動技連攜 Combo 的真實傷害全部計入試煉（完全不影響主線關卡血量與進度）。',
          '全新設計 T1～T5 共 5 隻 14×14 像素專屬魔王（新星處刑者、深淵影刃・夜叉、修羅炎核・阿修羅、星界審判・熾天使、終焉吞星者・歐米茄），突破門檻時即時震動閃光進化。',
          '上調 5 階獎勵門檻（T1 5e7 ～ T5 1e68）並微調獎勵（最高 6 寶箱＋3,000 聖物點），最後 10 秒觸發紅光脈衝警戒倒數，結算卡新增歷史新高皇冠標記與炫耀卡直達鍵。'
        ]
      },
      {
        ver: 'v5.52', date: '2026-12-17', title: '全域巡檢與細節拋光：修復無效樣式與統一寶箱掉率文本',
        items: [
          '修復全檔 8 處無效 Tailwind 樣式（py-0.2 → py-0.5），套裝標籤、MAX 徽章、冷卻數量與週期收支標籤現在具備正確上下內距。',
          '統一裝備詞條、套裝說明、里程碑、聖物「寶箱幸運骰」、天賦「深淵收割者」與「寶箱獵手」文本為「額外寶箱率／額外掉箱」，與 v5.49 多段溢出掉箱機制一致。',
          '完成全檔 119 組按鈕事件綁定檢查（零失效按鈕）。'
        ]
      },
      {
        ver: 'v5.51', date: '2026-12-17', title: '習慣與健康頂部導覽統一升級：獨立框線卡片分頁＋精簡工具列',
        items: [
          '套用與收支記帳頁一致的單排等寬框線卡片分頁：「習慣／飲食／運動／分析」（各自搭配專屬圖示與發光啟用外框）。',
          '將「習慣／目標」與「課表／動作／類別」管理操作精簡為低調細框工具列，視覺層次與手機體驗全面統一。'
        ]
      },
      {
        ver: 'v5.50', date: '2026-12-17', title: '收支記帳頂部導覽重設計：獨立框線卡片分頁＋精簡工具列',
        items: [
          '將記帳頁 4 大分頁精簡為「記帳／冷卻／預算／分析」單排等寬卡片，每格補上獨立邊框與專屬圖示，啟用時呈現對應色系發光外框，手機與摺疊機一眼好辨識。',
          '將「模板／分類／CSV」管理鈕改為低調細框工具列並精簡文字，降低視覺干擾，主副層次更分明。'
        ]
      },
      {
        ver: 'v5.49', date: '2026-12-17', title: '裝備寶箱機率溢出改為多段保底掉落（每滿 100% 多掉 1 箱）',
        items: [
          '每 10 關 Boss 的額外寶箱掉落改為無上限多段判定：每滿 100% 保底多掉 1 個裝備寶箱，剩餘溢出機率繼續骰再多 1 個（例如 145% = 保底 2 箱＋45% 機率第 3 箱）。',
          '屬性面板移除 100% 顯示封頂並更名為「額外寶箱率」，達 100% 以上時自動標註保底額外箱數，所有裝備、聖物與天賦投資零浪費。'
        ]
      },
      {
        ver: 'v5.48', date: '2026-12-17', title: '修復天賦雙倍寶箱未接線、覺醒共鳴數值與說明錯亂及移除死代碼',
        items: [
          '修復深淵掠奪流大絕「深淵收割者」副詞條名稱錯誤（doubleChest → bonusChest），並將天賦樹 bonusChest 正式接入 Boss 掉箱判定與屬性面板（「寶箱獵手」sk_d4 與「深淵收割者」sk_l6 現在皆完整生效）。',
          '修正軍團統帥流天賦「覺醒共鳴」sk_h5：配合現行英雄每星 ×1,000 覺醒倍率，數值調整為每級 +100 / +75（Lv.10 達 ×1,975）並同步修正顯示文字。',
          '移除 v5.44 改回線性計算後已無引用的死代碼常數 ARTIFACT_ASYMPTOTIC_CAPS。'
        ]
      },
      {
        ver: 'v5.47', date: '2026-12-17', title: '四項共振充能條版面精簡：移除重複文字計數、完整顯示 Buff 數值',
        items: [
          '移除「7 天共振充能」與「21 天暴傷週期」右側重複的文字計數（X/7 天、X/3 段），直接以分段充能格視覺判讀。',
          '移除截斷樣式並改為完整換行保護徽章（py-0.5 whitespace-nowrap），確保「金幣掉落 +X%」與「暴擊傷害 +X%」在手機與摺疊機寬度下都能清楚完整顯示。'
        ]
      },
      {
        ver: 'v5.46', date: '2026-12-17', title: '四項共振 7 天獎勵改為金幣掉落（無上限）＋標題直顯 Buff 與總同步天數',
        items: [
          '7 天共振獎勵由暴擊機率改為「金幣掉落 +10%／每 7 天」（無上限 ∞），與原本飲食連勝金幣加成疊加計算。',
          '「7 天共振充能」與「21 天暴傷週期」標題旁直接嵌入當前生效 Buff 徽章（休眠中會另標儲存加成）。',
          '大標題右上角改顯示「總同步 X 天」（累計所有四項同時完成的總天數）。'
        ]
      },
      {
        ver: 'v5.45', date: '2026-12-17', title: '四項共振全面重製：分段充能條＋斷幾天補幾天＋雙Buff無限成長',
        items: [
          '重構「四項共振」判定引擎：改以「7 天充能條」作為共振開關，偶爾中斷 1 天只需隔天補同步 1 天即可恢復（中斷 2 天補 2 天），已累積的共振層數永不歸零。',
          '取消 7 天共振暴擊機率上限，改為每同步滿 7 天 +1.5% 無限成長；原 30 天暴傷週期縮短為每 21 天 +15% 無上限。',
          '全新三層視覺面板：最上方顯示今日 4 項代表色燈號（飲水青／飲食黃／運動紅／日記橘，每日刷新），中間為翡翠綠 7 格充能條，下方為紫羅蘭 3 段 21 天週期條，一眼看清今日待補與生效加成。'
        ]
      },
      {
        ver: 'v5.44', date: '2026-12-17', title: '修復聖物上限未生效與遞減顯示不符 Bug（全面改回線性＋嚴格鎖定 maxLv）',
        items: [
          '修復 upgradeArtifact() 與 calcArtifactBulkCost() 忽略 maxLv 的問題，所有含上限的聖物（如暴擊率 Lv.20、二段殘影 Lv.20、冷卻壓縮 Lv.12 等）現在嚴格鎖定於 maxLv 並顯示 MAX。',
          '移除 8 件機率／減免聖物的漸進遞減公式，全面改為純線性計算（例：精準瞄準義眼 Lv.20 精準提供 +50.0% 暴擊率），文字說明與實際數值 100% 一致。',
          '資料版本升至 schemaVersion 4：舊存檔若曾突破上限等級，會自動校正回 maxLv 並將多花的聖物點全額退還。'
        ]
      },
      {
        ver: 'v5.43', date: '2026-12-17', title: '每週 Boss Rush 極限試煉、主動技連攜 Combo 與 Level 1 賽博場景升級',
        items: [
          '新增「每週 60 秒 Boss Rush 極限試煉」（戰場右上「試煉」按鈕）：含 5 階獎勵門檻、獨立不中斷主線推關，歷史巔峰總傷害同步寫入社群炫耀卡。',
          '實裝主動技連攜 Combo：「超頻疾風」期間施放「居合必殺」觸發【超載極斬】（傷害額外 ×1.5＋雙重十字電漿斬痕）；「黃金駭客」期間施放觸發【掠奪居合】（額外噴發 20 倍金幣）。',
          'Level 1 HD-2D 視覺升級：每 50 關輪替 5 種賽博城區色調，Boss 戰切換警示紅黑夜空、脈衝掃描線、雙層危險光環並放大約 30% 體型。'
        ]
      },
      {
        ver: 'v5.42', date: '2026-12-17', title: '聖物介面精簡：聖物點移至頂部資源列並移除抽取說明文字',
        items: [
          '頂部資源列（金幣與寶箱旁）新增「聖物點」即時數量顯示（紫羅蘭色 violet-300，點擊可直接切至聖物分頁）。',
          '移除聖物面板中「必出未擁有 · 抽取成本隨已持有數遞增 · 剩餘：X」說明列，畫面更俐落清爽。'
        ]
      },
      {
        ver: 'v5.41', date: '2026-12-17', title: '裝備寶箱升級「大抽獎鈕＋單抽/全開切換＋蓄力開箱動畫」',
        items: [
          '移除十抽與三顆小按鈕，改為單一寬版大抽獎按鈕，右上角可即時切換「單抽 ⇄ 全開」。',
          '雙模式採高對比色區隔：單抽為深暖橘漸層，全開為熾熱金橘紅漸層並帶脈衝發光。',
          '開箱時新增 0.72 秒「賽博寶箱震動蓄力＋最高品階光芒」過場動畫，並依抽到 SR／SSR 灑出慶祝彩帶。'
        ]
      },
      {
        ver: 'v5.40', date: '2026-12-17', title: '全站資源色系大統一：裝備寶箱（橘）、聖物點（紫羅蘭）、天賦點 SP（靛藍）',
        items: [
          '裝備寶箱全站統一綁定深暖橘色系（orange-500/400/200），涵蓋成就結算彈窗、頂部提示按鈕、裝備頁抽獎區、離線獎勵與測試員模式。',
          '聖物點全站統一綁定紫羅蘭色（violet-300），天賦點 (SP) 全站（含天賦頁面）統一綁定靛藍色（indigo-300），與武士系（cyan-300）清楚區隔。'
        ]
      },
      {
        ver: 'v5.39', date: '2026-12-17', title: '成就領獎升級「專屬慶祝結算彈窗」（手動確認關閉）',
        items: [
          '點擊單項領取或「一鍵領取全部成就獎勵」時，不再只閃過一行提示，改為開啟專屬「成就獎勵入帳」慶祝彈窗。',
          '大字卡完整呈現獲得的寶箱、聖物點、天賦點 (SP)、自律點 (AP)、永久加成總計與逐項達成的階級明細，確認完畢再自行點擊返回成就列表。'
        ]
      },
      {
        ver: 'v5.38', date: '2026-12-17', title: '成就系統改為「手動領獎」（顯示達成內容＋一鍵全領＋待領徽章）',
        items: [
          '成就達成後不再靜默自動發獎，改由玩家親自點擊「領取獎勵」，清楚檢視自己完成的條件與獲得的獎勵內容。',
          '成就列表會將「可領取」項目自動置頂並以金框高亮，支援單項領取與「一鍵領取全部成就獎勵」。',
          '側邊欄「稱號與炫耀卡」、頂部「炫耀戰績」按鈕與「成就系統」分頁同步顯示即時待領階數徽章；領獎時附帶音效與慶祝特效。'
        ]
      },
      {
        ver: 'v5.37', date: '2026-12-17', title: '新增「成就系統」獨立分頁（15 項多階成就＋自動發獎＋微幅永久加成）',
        items: [
          '於「稱號與炫耀卡」視窗內新增「成就系統」獨立分頁，保持左側選單精簡俐落。',
          '收錄 4 大分類共 15 項多階成就（賽博戰場、收藏與養成、習慣與健康、理財與自律；依需求不包含「零消費忍者」），採銅／銀／金／賽博階級進度條追蹤。',
          '達成成就階級即自動發放寶箱、聖物點、天賦點 (SP) 或自律專屬點 (AP)，並永久提供每階 +2% 全隊傷害或 +2% 金幣掉落加成。',
          '資料結構版本升至 schemaVersion 2，舊存檔自動遷移並相容。'
        ]
      },
      {
        ver: 'v5.36', date: '2026-12-17', title: '徹底移除殘留的「五維屬性」介面字樣與習慣屬性選單',
        items: [
          '移除「習慣與目標」打卡卡片上的「屬性」欄位，以及「新增每日習慣」彈窗中的五維屬性下拉選單（自律 DIS／體能 VIT 等）。',
          '清除連勝獎勵視窗底部「＋屬性」文字與舊版專案程式碼中殘留的「五維／全屬性」提示字樣。'
        ]
      },
      {
        ver: 'v5.35', date: '2026-12-17', title: '存檔備援強化、深層合併匯入、局部圖示重繪與大數防溢位保護',
        items: [
          'IndexedDB 改為單例連線快取，新增 localStorage 異常／空白時自動從 IndexedDB 備援還原與儲存空間上限提醒。',
          '載入存檔與匯入 JSON 改用深層合併（deepMergeState），舊備份檔缺少新版巢狀欄位時可自動補齊預設值並重繪英雄縮圖。',
          '新增局部圖示重繪函式（refreshIcons），切換戰場分頁、批量倍率、里程碑與裝備篩選時僅掃描抽屜區域。',
          '強化 fmtNum() 浮點數溢位保護，極端數值超出上限時改顯示 MAX 而非歸零。'
        ]
      },
      {
        ver: 'v5.34', date: '2026-12-17', title: '全站名詞統一、PWA 手機桌面捷徑、生活設定分離備份與一鍵最強套裝',
        items: [
          '統一全站專有名詞：全面採用「武士」、「英雄」、「設定」，更新過時重置提示並清除已下架之筆記死碼。',
          '加入 PWA 全螢幕網頁應用標籤（manifest 與專屬賽博武士 SVG 圖示），手機加到主畫面可像原生 App 般全螢幕啟動。',
          '本地備份／同步新增「僅匯出／匯入生活與習慣設定（不動到遊戲進度）」，方便開新局或切換設定時保留生活資料。',
          '裝備面板新增「一鍵最強」按鈕，自動為四個裝備部位換上目前戰力最高的裝備。',
          '建立資料結構版本號（schemaVersion）與統一遷移管線，提升後續功能擴充穩定度。'
        ]
      },
      {
        ver: 'v5.33',
        date: '2026-12-17',
        title: '全 12 英雄技能體檢通過 · Lv.1000 終極大招華麗度全面升級',
        tag: '視覺升級',
        tagCls: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        items: [
          '完成全部 12 位英雄 1000 級里程碑技能體檢，確認僅「終焉超新星」先前存在負半徑問題，其餘 11 位技能運作完全正常。',
          '在零 shadowBlur 高效架構下全面升級五大 Lv.1000 週期大招視覺：艾倫「苦無風暴」五連扇形飛鏢齊射、諾亞「電磁貫穿砲」雙軌電漿光束＋衝擊波、泰坦「軌道光束」雙衛星天基轟炸、艾拉「因果崩解」雙色時空共振環、歐米茄「終焉超新星」金紫雙重核爆環＋對角星閃＋16 顆星塵噴發。'
        ]
      },
      {
        ver: 'v5.32',
        date: '2026-12-17',
        title: '徹底修復 12 秒「終焉超新星」觸發時負半徑導致戰場畫布凍結的錯誤',
        tag: '關鍵修復',
        tagCls: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        items: [
          '修復第 12 隻英雄 Lv.1000 技能「終焉超新星」（每 12 秒觸發，life = 1.1）計算衝擊波半徑時產生負值（-16.98），導致 Canvas ctx.arc() 拋出 IndexSizeError 並中斷動畫迴圈、造成「關卡照推但戰鬥畫面凍結」的真正元兇。',
          '為戰場渲染迴圈加上 try/catch/finally 保護與半徑安全下限，確保動畫迴圈永不因單幀異常而停止。'
        ]
      },
      {
        ver: 'v5.31',
        date: '2026-12-17',
        title: '移除高耗能戰場陰影模糊 · 全特效陣列上限保護 · 音效節流',
        tag: '效能修復',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '移除斬擊波、衝擊波、閃電鏈、星芒與全螢幕閃光迴圈內的高耗能 shadowBlur 高斯模糊，改用輕量化雙層疊加發光，徹底解決後期多招式（含 12 秒終焉超新星等週期大招）同時觸發時 GPU 阻塞卡死的問題。',
          '為所有戰場特效陣列加上幀首上限保護，並對高頻斬擊與擊殺音效加入 75ms 節流，確保長時間掛機與高攻速推關皆穩定維持流暢幀率。'
        ]
      },
      {
        ver: 'v5.30',
        date: '2026-12-17',
        title: '修復終局秒怪時戰鬥畫面卡頓（擊殺存檔節流與粒子上限保護）',
        tag: '效能修復',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '修復終局秒殺怪物（每秒擊殺 10 次以上）時，每次擊殺都觸發 localStorage 同步寫入與 IndexedDB 連線導致的戰場卡頓，改為擊殺自動存檔每 3 秒節流一次（升級、覺醒、轉生等主動操作仍即時寫入，關閉頁面時亦自動存檔）。',
          '為戰場擊殺粒子、衝擊波與跳字加入數量上限保護，確保高速秒怪推關時畫面依舊絲滑流暢。'
        ]
      },
      {
        ver: 'v5.29',
        date: '2026-12-17',
        title: '修復切換 MAX 批量升級時介面卡頓（預先快取折扣係數）',
        tag: '效能修復',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '修復 MAX 模式在每次戰鬥更新時重複呼叫 13,000 次全隊折扣掃描（聖物／裝備／套裝／天賦／里程碑）導致的介面卡頓，改為單次預先計算折扣係數，切換 MAX 與連點升級完全流暢零延遲。'
        ]
      },
      {
        ver: 'v5.28',
        date: '2026-12-17',
        title: 'MAX 批量升級上限提升至 1,000 級 · 測試員新增 +1e60 金幣選項',
        tag: '操作優化',
        tagCls: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        items: [
          '將武士與英雄的「MAX」批量升級單次上限由 100 級提升至 1,000 級，金幣足夠時可一鍵直衝滿等 Lv.1000。',
          '於隱藏測試員面板新增「+1e60 金幣」選項，方便一鍵測試第 12 隻「歐米茄」升至 ★5 滿覺醒與 Lv.1000 滿級。'
        ]
      },
      {
        ver: 'v5.27',
        date: '2026-12-17',
        title: '5 次覺醒封頂（★5）· 每星 ×1,000 倍戰力／×100,000 花費 · 第 7,000 關終局數值校準',
        tag: '終局平衡',
        tagCls: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
        items: [
          '設定英雄星界覺醒上限為 5 次（HERO_MAX_ASC = 5，對應 ★1～★5 五階同色進化），滿星後顯示「巔峰 ★5」。',
          '每次覺醒提供自身 DPS ×1,000 倍爆發，同時該英雄升級金幣花費提升 ×100,000 倍（避免覺醒後瞬間點滿），並保留全隊共鳴每星 +15% 總傷。',
          '重新校準高關卡區域的怪物強度與金幣掉落節奏。'
        ]
      },
      {
        ver: 'v5.26',
        date: '2026-12-17',
        title: '滿等（Lv.1000）覺醒重構 · 花費曲線對齊最後一隻 Lv.100 · ×50 倍與全隊共鳴 +15%',
        tag: '系統平衡',
        tagCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        items: [
          '調整英雄 50 級後花費成長率為 1.0305，讓第 1 隻英雄升至 Lv.1000 滿等所需的累積金幣，精準對齊最後一隻「歐米茄」升至 Lv.100 的金幣量（保留前 50 級與全部 8 階里程碑）。',
          '鎖定僅「Lv.1000 滿等」方可進行星界覺醒，滿等後升級按鈕鎖定顯示「已滿等」，避免誤花金幣。',
          '單次覺醒自身倍率由 ×12 提升為 ×50，並新增「全隊覺醒共鳴」（每顆星永久賦予全隊總傷害 +15%）；按下覺醒時觸發戰場同色衝擊波、星塵粒子爆開與覺醒慶典對比彈窗。'
        ]
      },
      {
        ver: 'v5.25',
        date: '2026-12-17',
        title: '星界覺醒 ★1～★5+ 同色五階進化特效（戰場與縮圖同步）',
        tag: '視覺升級',
        tagCls: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
        items: [
          '將星界覺醒光環由統一黃色改為「該英雄專屬同色霓虹發光」，並將所有特效收斂在半徑 17px 內，確保 4 席護衛站位清晰不擁擠。',
          '實作 ★1～★5+ 五階覺醒進化：★1 同色旋轉弧環與星芒、★2 雙向共振環＋白芯高光彈幕尾跡、★3 動態同色能量光翼、★4 四顆環繞衛星光球、★5+ 白金聖輝外環與星塵粒子；右側英雄列表縮圖與 ★ 徽章同步套用。'
        ]
      },
      {
        ver: 'v5.24',
        date: '2026-12-17',
        title: '英雄升級列表縮圖與戰場 100% 同步 · 修復升級按鈕頻繁重繪導致連點漏觸發',
        tag: '體驗修復',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '將右側「武士英雄」列表的通用盾牌圖示替換為與戰場畫布完全一致的即時微縮畫布（含主角武士即時裝備造型、12 位夥伴專屬機體輪廓與覺醒金色光環）。',
          '修復升級按鈕即時高亮檢查時每幀重建按鈕 innerHTML 導致手指／滑鼠點擊中途被 DOM 替換取消的問題，改為僅在文字或可購買狀態實際變化時更新屬性與 textContent，達成零延遲一按即升。'
        ]
      },
      {
        ver: 'v5.23',
        date: '2026-12-17',
        title: '戰場「精銳 4 席護衛」重設計 · 12 位英雄專屬機體與覺醒進化 · 右下小隊在線標記',
        tag: '視覺升級',
        tagCls: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        items: [
          '修正舊版僅顯示前 6 位英雄的限制，改為自動依單體 DPS 派出最高的前 4 位夥伴組成「精銳 4 席護衛」登場，確保後期招募的高階主力穩定現身武士身後。',
          '為全部 12 位英雄繪製專屬賽博機體／武器輪廓（手裏劍翼、電漿長弓、數據魔導環、重裝大盾、雙軌磁軌砲、緋紅光刃、雙肩機甲、反物質雙球、虛空鐮刀、機械龍翼、時鐘光環、六翼機神）與差異化攻擊彈幕，完成「星界覺醒 ★」後還會進化金色旋轉光環。',
          '畫布右下角新增「小隊全體在線標記」，以動態燈號與 12 色微光點即時顯示所有已招募夥伴的在線狀態（其餘夥伴仍在後台全額提供 DPS）。'
        ]
      },
      {
        ver: 'v5.22',
        date: '2026-12-16',
        title: '轉生天賦點 (SP) 關卡階梯公式 · 統一「天賦點 (SP)／聖物點」名詞 · 精簡轉生按鈕',
        tag: '平衡與名詞統一',
        tagCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        items: [
          '重構輪迴轉生天賦點 (SP) 結算公式：第 100 關轉生基礎 +2 天賦點 (SP)，超過第 100 關每 +50 關額外 +1（首次轉生額外 +1），並保留歷史最高關卡每 50 關 +1 天賦點 (SP)，讓一年內點滿三大戰鬥流派成為明確可達的目標。',
          '全面統一全站名詞：將「神經天賦點／戰鬥天賦點／戰鬥點」統一為「天賦點 (SP)」，與「自律專屬點 (AP)」明確區隔；將「聖物碎片／即時聖物／聖物（貨幣）」統一為「聖物點」。',
          '精簡戰場頂部轉生按鈕顯示為純粹的「轉生」，詳細「聖物點」與「天賦點 (SP)」結算數值於確認彈窗與完成提示中呈現。'
        ]
      },
      {
        ver: 'v5.21',
        date: '2026-12-16',
        title: '英雄總 DPS 改為紫色顯示 · 戰鬥天賦點說明改為 ⓘ 微提示',
        tag: '介面調整',
        tagCls: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        items: [
          '戰場下方「英雄總 DPS」雙核主卡改為紫色霓虹風格，與主角青色做出明確視覺區隔。',
          '天賦樹「戰鬥天賦點 (SP)」卡片比照「自律專屬點 (AP)」改為精簡的「取得方式 ⓘ」微提示彈窗。'
        ]
      },
      {
        ver: 'v5.20',
        date: '2026-12-16',
        title: '戰場數值面板「風格 B」重設計（雙核 DPS 主卡＋4 格數據帶）',
        tag: '視覺升級',
        tagCls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        items: [
          '採用雙區分層「風格 B」：上方為帶霓虹光條的「主角 DPS」與「英雄總 DPS」雙核主卡（移除 /s 單位），下方為「武士攻速」、「暴擊機率」、「暴擊傷害」、「金幣掉落」4 格賽博數據帶。',
          '將「武士攻速」由畫布左下角移入下方數據帶並僅顯示純數值，同時將暴擊機率與暴擊傷害分開顯示、移除離線收益欄位（完整數值仍可於右上「總數值」查閱）。'
        ]
      },
      {
        ver: 'v5.19',
        date: '2026-12-16',
        title: '天賦樹將最早開放的「自律覺醒流」移至最左側',
        tag: '介面調整',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '依解鎖順序將第 1 天即可使用的「自律覺醒流」移至天賦流派切換列最左側第一位，並同步更新提示文字。'
        ]
      },
      {
        ver: 'v5.18',
        date: '2026-12-16',
        title: '精簡天賦流派大標題列：移除旁側說明小字並修正截斷',
        tag: '介面精簡',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '移除技能樹 4 大流派標題旁的說明小字，並鎖定標題不縮排截斷，讓「自律覺醒流」等流派名稱完整俐落顯示。'
        ]
      },
      {
        ver: 'v5.17',
        date: '2026-12-16',
        title: '戰場畫布左下角標示精簡為「武士攻速」',
        tag: '介面調整',
        tagCls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        items: [
          '將賽博戰場畫布左下角的速度標籤由「全自動攻速斬擊」調整為更簡潔的「武士攻速」。'
        ]
      },
      {
        ver: 'v5.16',
        date: '2026-12-16',
        title: '移除戰場數值列下方重複的自律超載字樣',
        tag: '介面精簡',
        tagCls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        items: [
          '移除戰場數值面板下方重複的「自律超載」文字條，統一由畫布左上角即時 Buff 徽章與右側「BUFF 來源」面板顯示。'
        ]
      },
      {
        ver: 'v5.15',
        date: '2026-12-16',
        title: '戰場 Buff 氛圍連動特效 ＋ 即時倒數徽章（方案 C）',
        tag: '視覺體驗',
        tagCls: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        items: [
          '啟動「自律超載」、「超頻疾風」或「黃金駭客」時，戰場天空、霓虹城市、地平線雷射與透視網格會即時切換成對應色調，主角腳下出現脈衝光環，「自律超載」另帶輕量上升餘燼粒子（零額外模糊濾鏡，低耗電流暢運行）。',
          '畫布左上角新增即時 Buff 膠囊徽章，直接顯示生效中的限時增益與剩餘秒數，並同步顯示「連勝／四項共振」常駐狀態。'
        ]
      },
      {
        ver: 'v5.14',
        date: '2026-12-16',
        title: '修正英雄／主角升級按鈕即時亮燈與升級專屬音效',
        tag: 'BUG 修復',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '修復掛機金幣達標時主角與夥伴升級按鈕不會即時亮起的問題，現在金幣足夠的瞬間按鈕就會自動亮燈發光（MAX 模式下可升幾級也會即時跳動）。',
          '修正主角與英雄升級音效與揮砍重疊的問題，改為清脆的雙音階上升升級提示音。'
        ]
      },
      {
        ver: 'v5.13',
        date: '2026-12-16',
        title: '介面淨化：隱藏開發者測試入口',
        tag: '介面精簡',
        tagCls: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
        items: [
          '移除設定面板、側邊欄與手機頂部列的公開「測試員模式」開關與按鈕，讓正式使用介面更純粹乾淨。'
        ]
      },
      {
        ver: 'v5.12',
        date: '2026-12-16',
        title: '精簡總覽看板：移除「48H 冷卻區」與「今日日記」卡片',
        tag: '介面精簡',
        tagCls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        items: [
          '依使用回饋移除總覽的「48H 冷卻區」與「今日日記」監控卡片，頂部 KPI 看板改為俐落的 4 格對稱排版（今日飲水／今日飲食／運動・體重／本月支出）。',
          '同步將「48H 冷卻區待決策」從總覽「🎁 未領取獎勵」清單移除，徹底貫徹「忘了就忘了」的防衝動消費理念（完整冷卻清單與決策獎勵仍保留於「收支記帳 → 48H 冷卻區」）。',
          '同步更新「系統指南」對應說明。'
        ]
      },
      {
        ver: 'v5.11',
        date: '2026-12-16',
        title: '每日全清「未領取獎勵」自動贈送 +1 自律專屬點 (AP)',
        tag: '獎勵平衡',
        tagCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        items: [
          '新增每日全清獎勵：當總覽「🎁 未領取獎勵」清單所有項目皆完成歸零時，系統將自動發放 +1 自律專屬點 (AP) 並寫入近期動態與跳出慶祝提示（每日上限 1 次，00:00 自動刷新）。',
          '優化「未領取獎勵」彈窗與頂部狀態按鈕：未完成時顯示「全數完成額外獎勵 +1 AP」橫幅，達成後按鈕轉為「✅ 今日全清 (+1 AP)」並顯示已自動入帳標記。',
          '同步更新「系統指南」與天賦樹「自律點 (AP) 取得來源」ⓘ 小提示。'
        ]
      },
      {
        ver: 'v5.10',
        date: '2026-12-16',
        title: '徹底移除「自律狂熱」「黃金衝刺」與裝備／聖物內殘留懸賞機制',
        items: [
          '依方案 B 徹底移除「自律狂熱」與「黃金衝刺」，全站限時自律增益精簡為單一「自律超載（全隊傷害 ×1.5）」，同步更新戰場 HUD、BUFF 來源面板、總數值總表、系統指南與測試員模式。',
          '全面清理裝備套裝（鋼鐵紀律、意志超載、永恆自律者）與遠古聖物（鋼鐵意志核心）內殘留的「每日懸賞」與「懸賞雙倍寶箱」舊詞條，無縫轉換為有效「雙倍寶箱率」與「運動／日記」加成。'
        ]
      },
      {
        ver: 'v5.9',
        date: '2026-12-16',
        title: '全站 6 色詞條色彩規範 ＋ 數值表名詞完全統一',
        items: [
          '導入全站統一的 6 大詞條色系（主角武士青、英雄夥伴天藍、全隊與王戰烈焰紅、暴擊爆發熾熱橘、經濟金幣純金黃、魔力聖物賽博紫），並一律搭配深黑底高對比微膠囊，確保文字絕不與介面底色混淆。',
          '將裝備詞條、套裝特效、遠古聖物、電路板天賦、戰場 HUD、BUFF 來源、總數值總表、四大連勝橫條、系統指南彈窗與 ⓘ 微提示內的詞條名稱全面統一為數值表標準名詞並自動套色。',
          '順手修復 BUFF 來源中運動連勝顯示數值的欄位名稱錯誤。'
        ]
      },
      {
        ver: 'v5.8',
        date: '2026-12-16',
        title: '徹底移除「習慣連擊增傷」與「現實五維屬性」舊系統',
        items: [
          '移除賽博戰場「BUFF 來源」面板中的「習慣連擊與現實屬性」區塊，並從戰鬥公式、總數值總表、社群炫耀卡、系統指南與數值說明全面清理五維（VIT/DIS/WEA/SPI/WIS）與習慣連擊增傷。',
          '原裝備套裝、聖物與天賦樹「自律覺醒流」對應節點同步無縫升級為「四大自律連勝增幅」、「Boss 雙倍寶箱獵手」與「自律全傷」，確保已投入的 AP 與收藏戰力完整延續。'
        ]
      },
      {
        ver: 'v5.7',
        date: '2026-12-16',
        title: '精簡頁面標題 ＋ 戰場「懸賞專案」全面改版為「BUFF 來源」總覽',
        items: [
          '頂部標題精簡為「總覽」與「賽博戰場」。',
          '徹底移除賽博戰場右側殘留的「懸賞專案」分頁，改版為「BUFF 來源」即時面板：一眼掌握限時自律增益倒數、四大自律連勝 BUFF 與共振、習慣連擊／五維屬性，以及裝備套裝、天賦與聖物加成，並同步更新系統指南。'
        ]
      },
      {
        ver: 'v5.6',
        date: '2026-12-16',
        title: '修復連勝微提示跑位、預算按鈕化、固定收支自動週期填入＆指南全面校對',
        items: [
          '修復總覽「自律連勝充能」因按鈕巢狀導致 ⓘ 小圖示跑到中間的跑版 Bug，精準緊貼於標題右側。',
          '收支記帳「預算管理」精簡為「🎯 每月總預算」與「📊 分類上限設定」按鈕彈窗編輯，並僅顯示已設上限之分類進度條。',
          '固定收支全面升級支援設定「每日／每週星期幾／每月幾號」自動填入週期與開關，時間到即自動寫入帳本（含防重複保護）。',
          '全面校對並同步「指南與圖鑑」：移除過時的「今日自律大滿貫充能」與「日記復盤／筆記」舊字樣，補齊「未領取獎勵與全自動發獎」、「純監控總覽」、「7 天充能連勝條」、「自動週期固定收支」、「日記月曆詳情視窗」與「全站 ⓘ 微提示」完整條目。'
        ]
      },
      {
        ver: 'v5.5',
        date: '2026-12-16',
        title: '全站介面減脂 ＋ ⓘ 輕量規則提示系統',
        items: [
          '新增統一的「ⓘ」微提示按鈕與精簡規則彈窗（並附一鍵前往完整指南），全面移除總覽、習慣與健康、收支記帳、日記與賽博戰場中的長段解釋性副標題。',
          '同步精簡卡片標題、按鈕與狀態文字，並修正賽博戰場天賦頁過時的自律點 AP 取得說明。'
        ]
      },
      {
        ver: 'v5.4.2',
        date: '2026-12-16',
        title: '移除總覽「今日自律充能」板塊',
        items: [
          '依使用回饋完整移除總覽的「今日自律充能」進度條區塊與對應觸發，改於頂部保留極簡日期列與高亮「🎁 未領取獎勵」按鈕，畫面更俐落直覺。'
        ]
      },
      {
        ver: 'v5.4.1',
        date: '2026-12-16',
        title: '修復今日自律充能進度字樣遮擋問題',
        items: [
          '重新調整「今日自律充能」進度條與 Checkpoint 節點容器高度與左右留白（pt-3 pb-7 mx-6），徹底解決 30% / 60% / 100% 進度字樣被裁切或擠壓的問題，並移除標題列多餘提示文字。'
        ]
      },
      {
        ver: 'v5.4',
        date: '2026-12-16',
        title: '「未領取獎勵」引導中樞 ＋ 全自動領獎機制',
        items: [
          '總覽頂部新增高亮「🎁 未領取獎勵」按鈕，點開即可一覽今日所有尚未完成且可領獎的項目（含冷卻區待決策、習慣、飲水、飲食、體重、運動、短期目標、記帳／零消費、日記），點擊任一項目直接跳轉至對應分頁與子分頁。',
          '清單項目完成後即自動消失，每日 00:00 自動刷新；全部完成時顯示「✅ 今日獎勵全數達成」。',
          '全站獎勵改為達標自動直接發放（包含今日自律充能 30% / 60% / 100% 節點與過去月份守預算大獎），免去手動按領取的步驟。'
        ]
      },
      {
        ver: 'v5.3.2',
        date: '2026-12-16',
        title: '自律充能節點高亮領獎動效升級',
        items: [
          '今日自律充能的可領取 Checkpoint 節點升級為放大金色發光圓鈕，加入擴散光環、晃動禮物／獎盃圖示與底部跳動「✨ 領獎」膠囊標籤，並搭配卡片金邊高亮與「快點！」提示。',
          '點擊尚未達標的節點可即時跳出獎勵預覽；領取 30% 與 60% 節點同步追加輕量慶祝彩帶回饋。'
        ]
      },
      {
        ver: 'v5.3.1', date: '2026-12-16', title: '總覽再精簡：自律充能節點條化＆移除個人專案進度卡',
        items: [
          '將「今日自律充能」大區塊改為超精簡單行進度條搭配 30%／60%／100% 互動式 Checkpoint 節點（達標發光點擊即領獎，已領顯示綠勾）。',
          '移除總覽內的「個人專案進度」卡片，進度監控區精簡為「每日習慣進度」與「短期小目標監控」雙欄併排。'
        ]
      },
      {
        ver: 'v5.3', date: '2026-12-16', title: '「總覽」純監控化瘦身：移除懸賞與五維雷達圖、進度精簡呈現',
        items: [
          '將側邊欄「總覽與懸賞」改名為「總覽」，並移除總覽內的高價值日常懸賞與五維人生屬性雷達圖。',
          '將每日習慣、短期小目標與個人專案收斂為三欄併排的精簡進度條監控卡（不展開冗長清單），點擊即可跳轉對應板塊操作。',
          '總覽聚焦為純監控儀表板：大滿貫充能、四大連勝充能橫條、6 張即時 KPI、3 張進度監控卡、雙核心圖表（7 日自律節奏＋本月支出占比）與獎勵日誌。'
        ]
      },
      {
        ver: 'v5.2.1', date: '2026-12-16', title: '總覽連勝區精簡化：7 天滿格充能橫條＋點擊浮現細項',
        items: [
          '將總覽的「四大自律連勝」由四張大方框精簡為四條緊湊霓虹充能橫條（7 天達成 100% 滿格 MAX，BUFF 仍維持無上限持續成長），直接在橫條上直觀顯示連勝天數與當前 BUFF 數值。',
          '點擊任一充能橫條即可彈出浮現視窗檢視完整增益規則、週／月獎倒數、四合一共振與快速打卡入口，總覽視覺更乾淨俐落。'
        ]
      },
      {
        ver: 'v5.2', date: '2026-12-16', title: '「總覽與懸賞」戰情指揮中心全面升級＆移除筆記靈感庫',
        items: [
          '依需求移除「筆記靈感庫」分頁與導覽入口，手機底部導覽列精簡為 5 格（戰場／總覽／健康／記帳／日記），操作更俐落。',
          '全面升級「總覽與懸賞」為整合戰情指揮中心：頂部整合大滿貫充能、四大自律連勝 BUFF 與 6 張跨板塊即時 KPI（含飲水快加、飲食熱量蛋白、運動體重、月預算、48H 冷卻區待決定警戒、今日日記與五年願景）。',
          '中段雙欄整合今日習慣快打卡、短期小目標一鍵推進、日常懸賞與個人專案；下段新增三圖表戰情儀表板（近 7 日自律節奏長條圖、本月支出分類圓餅圖與五維人生雷達圖）及可用 AP／寶箱狀態日誌。'
        ]
      },
      {
        ver: 'v5.1.1', date: '2026-12-16', title: '日記月曆點擊浮現詳情視窗（完整呈現願景、感恩與日記全文）',
        items: [
          '點擊日記月曆上有紀錄的日期或近期日記卡片時，改為彈出專屬「日記詳情視窗」，分區完整顯示當天的「五年內的願景」、「三個感恩的事情」與「日記內容」，並提供「編輯這篇日記」與「刪除」按鈕；點擊空白日期則直接切換至該日撰寫。'
        ]
      },
      {
        ver: 'v5.1', date: '2026-12-16', title: '「日記」板塊精簡專注改版＋納入總覽四大自律連勝 BUFF',
        items: [
          '全面移除「復盤」字樣並改名為「日記」，專注於純粹的每日書寫：僅保留選填的「五年內的願景」（支援一鍵帶入上次願景）、選填的「三個感恩的事情」與必填的「日記內容」，搭配互動月曆點選任一天查閱與編輯。',
          '新增「每日日記連勝」並與飲水、飲食、運動併排整合於總覽為「四大自律連勝與無上限 BUFF」：日記連勝無上限提升全隊暴擊傷害（前 30 天 +3%/天，第 31 天起 +1.2%/天），同享每 7 天週小獎、每 30 天月大獎與四合一共振加成。',
          '同步更新「系統指南」內的四大自律連勝與每日日記條目。'
        ]
      },
      {
        ver: 'v5.0.1', date: '2026-12-16', title: '系統指南同步補齊至 v5.0 全功能說明',
        items: [
          '於「系統指南」補齊「健康三連勝（無上限 BUFF＋週／月里程碑）」專屬卡片，並將健康與記帳說明細分為「飲水、飲食與體重追蹤」、「運動課表、動態欄位與訓練日曆」、「收支記帳、預算與財務分析」與「48H 衝動消費冷卻區」獨立條目。'
        ]
      },
      {
        ver: 'v5.0', date: '2026-12-16', title: '「收支記帳」全面升級與「48H 衝動消費冷卻區」實裝',
        items: [
          '重構收支記帳為四大分頁：「快速記帳與明細」、「48H 冷卻區」、「預算與固定收支」與「財務分析圖表」，並將常用模板與自訂分類管理收納至上方按鈕彈窗。',
          '實裝「48H 消費冷卻區」：可於「分類與冷卻設定」自訂哪些支出類別顯示「🧊 加入 48H 冷卻區」按鈕；物品鎖定 48 小時並顯示即時倒數，加入即可領自律防衝動小獎，滿 48 小時後無論選擇「忍住不買」或「確認購買」皆可領取獎勵。',
          '新增常用消費快選按鈕列、付款方式標籤、固定月收支一鍵匯入、月份切換、明細搜尋／編輯、分類子預算與三張財務分析圖表（支出圓餅圖、每日花費對照預算線、近 6 個月收支結餘趨勢）。',
          '平衡記帳獎勵並防刷：每日首次記帳贈 WEA +1、每日最多前 5 筆發放基礎金幣與魔力，並新增「記帳連勝（支援今日零消費打卡）」週／月里程碑與「月末守預算結算大獎」。'
        ]
      },
      {
        ver: 'v4.10', date: '2026-12-16', title: '健康三連勝 BUFF 改為無上限成長＋每週小獎／每月大獎里程碑',
        items: [
          '移除飲水／飲食／運動三連勝 BUFF 上限，改採前 30 天高速成長、第 31 天起穩健無上限持續累進的長線曲線；三合一共振同步每 7 天提升暴擊率、每 30 天無上限提升暴擊傷害。',
          '實裝週期性連勝里程碑獎勵：每滿 7 天發放週小獎（20 分鐘掛機金幣＋1 AP＋屬性＋超載 Buff）；每滿 30 天發放月大獎（90 分鐘掛機金幣＋3 AP＋2 裝備寶箱＋煙火慶祝）。',
          '總覽三連勝卡片同步改為顯示「無上限成長 ∞」與距離下次週小獎／月大獎的即時倒數進度條。'
        ]
      },
      {
        ver: 'v4.9', date: '2026-12-16', title: '「健康三連勝」併排紀錄與實戰連勝 BUFF（總覽即時顯示）',
        items: [
          '新增飲水達標連勝、飲食記錄連勝與運動持續連勝三大追蹤機制，並以三欄併排卡片顯示於「總覽與懸賞」頁面（點擊可直達打卡）。',
          '連勝天數將即時轉化為常駐戰鬥 BUFF：飲水連勝提升攻速（+1.5%/天，上限 +30%）、飲食連勝提升金幣倍率（+2%/天，上限 +40%）、運動連勝提升全隊傷害（+2.5%/天，上限 +50%）。',
          '新增「三合一健康共振」：三項連勝同時達 3／7／14 天，額外啟動全隊暴擊率 +3%／+5%／+8%，鼓勵均衡維持三大健康習慣。'
        ]
      },
      {
        ver: 'v4.8', date: '2026-12-16', title: '課表一鍵展開逐項紀錄與獎勵公平化、修復體重輸入框跑版',
        items: [
          '點擊自訂課表按鈕時，改為直接把課表內的每個運動項目逐筆獨立寫入當日紀錄（不再顯示外層課表標題），並依實際項目數量完整發放同等單項獎勵，與逐一手動記錄完全公平一致。',
          '修復「體重追蹤」卡片內「記錄體重」按鈕因輸入框寬度溢出而跑出卡片邊界的排版問題，改為全裝置自適應網格排列。'
        ]
      },
      {
        ver: 'v4.7', date: '2026-12-16', title: '運動板塊精簡化：課表快選按鈕、彈窗管理與日曆查閱紀錄',
        items: [
          '將「管理課表群組」、「管理常用動作」與「類別與欄位管理」整合為上方功能按鈕與彈窗管理，主畫面更俐落清爽。',
          '於紀錄區上方新增「自訂課表一鍵加入」專屬按鈕列，點擊即可秒速將整套課表寫入選定日期。',
          '訓練紀錄改為預設僅顯示今日紀錄，並新增互動式運動月曆（標記有訓練的日期），點擊任一天即可回顧過往紀錄，同時移除紀錄內所有括號，呈現純淨易讀的訓練明細。'
        ]
      },
      {
        ver: 'v4.6', date: '2026-12-16', title: '運動類別自訂動態欄位與獨立規格欄位升級',
        items: [
          '移除「綁定規格」純文字欄位，將重量（kg）、次數（下）、組數（組）、時長（分）、距離（km）、坡度（%）、速度（km/h）、熱量（kcal）全面拆分為獨立結構化欄位與霓虹標籤顯示。',
          '「管理運動類別」支援為每個運動類別自由勾選要帶出的欄位（例如重訓類帶出重量／次數／組數，跑步有氧帶出距離／坡度／速度，不再出現突兀的組數欄位）。',
          '「新增／編輯常用動作」與「自由新增單次運動」表單皆會隨所選類別即時動態切換對應欄位，課表群組與歷史紀錄同步呈現結構化數據。'
        ]
      },
      {
        ver: 'v4.5', date: '2026-12-16', title: '「習慣與健康」板塊全面升級（短期目標、體重、自訂動作／課表群組與圖表分析）',
        items: [
          '「習慣與目標」新增每日習慣完成進度條與「短期小目標」系統：支援量化目標（頁／分鐘／次／題）、一鍵推進與防刷每日獎勵上限，達標依天數發放掛機分鐘金幣、自律點（AP）與 ≥15 天達標寶箱。',
          '「飲水・飲食・體重」加入近 7 日飲水達標點、可新增／編輯／刪除的「常用餐點快選」、蛋白質（g）欄位、熱量目標進度條與「體重追蹤」（含目標體重、差值比較與每日首筆體重打卡獎勵）。',
          '「運動與課表」實裝「自訂運動類別（新增／刪除）」、「自訂常用動作庫（新增／編輯／刪除，可綁定重量／次數／組數規格並一鍵記錄）」與「自訂運動群組課表（綁定多個動作、一鍵匯入本日單筆紀錄，嚴守獎勵平衡防膨脹）」。',
          '新增「健康數據分析」分頁：內建近 14 天熱量與目標對照圖、健康飲食／蛋白質指標、運動時長與類別分布圓餅圖，以及體重變化趨勢折線圖。'
        ]
      },
      {
        ver: 'v4.4', date: '2026-12-16', title: '全站賽博龐克 HUD 外觀革新、按鈕光掃特效與指南浮現視窗',
        items: [
          '全面升級整體 UI 為賽博龐克霓虹 HUD 風格：加入深空青紫光暈網格底紋、極淡掃描線質感、霓虹邊框玻璃面板、科技感標題字體與發光側邊欄導覽列。',
          '為全站按鈕加入斜向霓虹光束掃描（Hover Light Sweep）、對應色系霓虹外光暈微浮效果與按壓回饋。',
          '將「系統指南」各條目改為點擊彈出浮現說明視窗，徹底避免展開時把相鄰條目一起拉長的問題。'
        ]
      },
      {
        ver: 'v4.3', date: '2026-12-16', title: '系統指南收合按鈕化介面優化',
        items: [
          '將「指南與圖鑑 → 系統指南」內全部 18 項細分條目改為精簡收合按鈕，點擊任一條目才展開全文，並附「全部展開／全部收合」快速鍵。'
        ]
      },
      {
        ver: 'v4.2', date: '2026-12-16', title: '修正戰場下方四格數值即時同步更新',
        items: [
          '修復強化天賦、聖物、裝備或英雄時，戰場畫布下方「金幣 / 離線倍率」、「主角 DPS」、「英雄 DPS」與「暴擊率 / 暴擊傷害」未即時同步刷新顯示的問題。'
        ]
      },
      {
        ver: 'v4.1', date: '2026-12-16', title: '四流派霓虹電路板天賦樹與 SP／AP 雙軌長線曲線',
        items: [
          '重構天賦系統為 4 大流派 × 4 階層金字塔（共 24 顆天賦），採賽博電路板（PCB）視覺設計，各流派擁有專屬霓虹色系（青／紫／金／翠綠）與動態導通線路。',
          '導入雙軌天賦點與透明來源面板：戰鬥點（SP）由推關每 50 關、首次轉生 +3 及每 2 次轉生 +1 取得；自律專屬點（AP）由每日大滿貫 60%/100%、全清懸賞、專案結案與週／月復盤獲得，第 1 天即可強化「自律覺醒流」。',
          '實裝每級費用遞增與高上限（Lv.10～15）長線強化曲線，並新增四大終極大招（劍聖領域、星界齊射、深淵收割者、現實共鳴）；測試員面板同步加入 +20 自律點（AP）按鈕。'
        ]
      },
      {
        ver: 'v4.0', date: '2026-12-16', title: '賽博戰場視覺大升級（HiDPI 霓虹夜景、動態武士與發光特效）',
        items: [
          '導入 HiDPI 高解析畫布渲染、多層視差賽博夜景天際線、透視霓虹網格地板與漂浮雨絲光塵，魔王戰會自動切換紅紫警戒氣場。',
          '全面重製主角「賽博龐克武士」為流暢分層造型：飄動貝茲霓虹圍巾、旋轉電漿武士刀、斗笠／鬼角頭盔與高階光翼／陣法光環。',
          '升級戰鬥特效引擎：導入發光疊加刀氣弧、暴擊十字星芒與衝擊波、受擊擊退彈跳、擊殺爆裂碎塊、英雄浮空作戰單位與居合必殺全螢幕斜切閃光。'
        ]
      },
      {
        ver: 'v3.9', date: '2026-12-16', title: '細分系統指南、英雄紫色暴擊、捲動定位修正與聖物批量強化',
        items: [
          '全面擴充並細分「系統指南」為四大分類、18 張子功能卡片，詳細說明賽博戰場各小區塊（含英雄「星界覺醒 x12」、里程碑、離線推關等）與人生管理各功能玩法。',
          '英雄夥伴新增暴擊判定與「紫色放大」暴擊跳字，與主角亮黃色暴擊及英雄淺藍色普攻清楚區分。',
          '修復強化下方英雄或聖物時清單自動跳回頂部的捲動重設問題，連續點擊強化不再跑版。',
          '聖物頁籤新增「x1 / x10 / x100 / MAX」多次批量強化選項，後期升級聖物更省力。'
        ]
      },
      {
        ver: 'v3.8', date: '2026-12-16', title: '暴擊簡潔亮黃字、英雄淺藍跳字特效與「測試員模式」',
        items: [
          '暴擊跳字改為放大的亮黃色純數字並移除 CRIT 字樣，戰鬥畫面更俐落直覺。',
          '強化英雄夥伴攻擊光彈與命中火花特效，並新增「淺藍色」英雄傷害跳字，可於「設定」中獨立開關主角與英雄跳字。',
          '於「設定」新增「測試員模式」，開啟後可從左下角呼叫「測試員面板」，支援測試前存檔快照／還原、快速跳關、資源與寶箱補給、全英雄解鎖與離線 4 小時自動推關模擬。'
        ]
      },
      {
        ver: 'v3.7', date: '2026-12-16', title: '跳字傷害特效優化與獨立「設定」中心',
        items: [
          '拉長戰鬥跳字傷害特效停留時間（約 2.5 倍）並加入彈跳緩動效果，打擊感更鮮明。',
          '於左下角側邊欄與手機頂部新增獨立「設定」按鈕，整合跳字傷害開關、戰鬥音效、煙火慶祝、角色暱稱、每日飲水目標與每月支出預算設定。'
        ]
      },
      {
        ver: 'v3.6', date: '2026-12-16', title: '賽博戰場核心數值列微調',
        items: [
          '將賽博戰場畫布下方數值列調整為 4 格顯示：「主角 DPS」、「英雄 DPS」、「暴擊率 / 暴擊傷害」與「金幣 / 離線倍率」。'
        ]
      },
      {
        ver: 'v3.5', date: '2026-12-16', title: '離線自動推關、英雄 8 階里程碑與自律大滿貫＆專案系統',
        items: [
          '新增「離線自動推關巡航」與重登戰報，火力足夠時離線自動推關並收取沿途每 10 關魔王寶箱。',
          '實裝主角與 12 位夥伴 8 階里程碑（10/25/50/100/200/400/800/1000 級，100 級前純傷害、100 級後開功能、最後兩位全傷害主力），並於 50 級後放緩升級費用曲線。',
          '新增「今日自律大滿貫充能（30%/60%/100%）」、即時「自律超載／狂熱 Buff」、可拆解步驟與結案慶典的「個人專案任務」，並收斂寶箱產出維持珍稀度。',
          '於「指南與圖鑑」新增「更新日誌」分頁，方便追蹤歷次版本改動。'
        ]
      },
      {
        ver: 'v3.4', date: '2026-12-16', title: '獨立功能指南、精簡數值說明與「總數值」面板',
        items: [
          '「系統指南」拆分為 13 張獨立功能卡片，並將「數值說明」精簡為一行直覺對照格式。',
          '賽博戰場上方新增「總數值」按鈕，點擊即可查看整合全系統後的完整數值與套裝特效。'
        ]
      },
      {
        ver: 'v3.3', date: '2026-12-16', title: '聖物無限成長與「指南與圖鑑」專區',
        items: [
          '新增「指南與圖鑑」專區，未解鎖的裝備與聖物呈現 ??? 神秘狀態。',
          '裝備分頁隱藏未取得套裝，並將 4 件套裝說明改為垂直排版於 2 件下方。',
          '全部 24 件聖物改為無上限無限成長（底層含漸近防爆保護），抽取成本隨持有數量遞增。'
        ]
      },
      {
        ver: 'v3.2', date: '2026-12-16', title: '25 套同名主題裝備（100 件）與寶箱一鍵連抽',
        items: [
          '移除「減傷」屬性，擴充為 5 階 × 5 套＝25 套同名主題裝備（B→SSR 依序 1～5 條一致詞條，支援 4 件專精與 2+2 混搭）。',
          '新增寶箱「單抽 ×1」、「十連 ×10」、「全部抽完」連抽結算視窗與「一鍵穿套」功能。'
        ]
      },
      {
        ver: 'v3.1', date: '2026-12-16', title: '3 天百關數值重校與獨立遊戲重置',
        items: [
          '調整初期關卡的戰鬥與養成節奏。',
          '本地備份視窗新增「僅重置遊戲進度至第 1 關（完整保留生活紀錄）」。'
        ]
      },
      {
        ver: 'v3.0', date: '2026-12-15', title: '賽博龐克武士視覺升級與萬關長線架構',
        items: [
          '移除手動點擊改為純攻速（APS）自動斬擊，實裝 B～SSR 分層像素造型、動態全息光環與揮刀殘影。',
          '導入第 100 關轉生牆、24 件無階級聖物探索、3 系免費重置天賦樹與萬關長線推進架構。'
        ]
      },
      {
        ver: 'v1.0–v2.0', date: '2026-12-15', title: 'LifeQuest OS 本地優先人生管理系統誕生',
        items: [
          '建置相容 Z Fold 7 與電腦大螢幕的本地資料庫應用，整合習慣打卡、飲水、飲食、運動、收支記帳、日記復盤、筆記靈感庫、稱號炫耀卡與像素放置戰場。'
        ]
      }
    ];

    function renderCodex(root) {
      const g = state.game;
      const ownedEquipCount = Object.values(g.ownedEquip || {}).filter(v => v > 0).length;
      const ownedSetCount = EQUIPMENT_SETS.filter(set =>
        EQUIPMENT_CATALOG.some(e => e.setId === set.id && (g.ownedEquip[e.id] || 0) > 0)
      ).length;
      const ownedArtCount = getOwnedArtifactCount();

      let contentHtml = '';
      if (codexSubtab === 'guide') {
        const guideSections = [
          {
            key: 'combat',
            short: '戰鬥與輸出',
            secTitle: '戰鬥與輸出',
            secIcon: 'swords',
            secColor: 'text-cyan-400',
            cards: [
              {
                id: 'combat_auto',
                icon: 'crosshair', color: 'text-cyan-300', title: '自動戰鬥與主動技能',
                summary: '武士自動揮刀，主動技消耗魔力施放並支援雙重連攜爆發。',
                jump: { tab: 'battle', label: '前往賽博戰場' },
                points: [
                  '真 2.5D 賽博 3D 戰場：支援 5 大區域專屬立體場景與動態氣象（離線或開啟「省電戰鬥模式」會自動切換為輕量 2D 畫面）；魔力條與三招主動技配置於戰場正下方，方便即時開招。',
                  '純自動揮刀：武士攻速數值無上限；畫面動畫封頂 8.0 刀/秒，超過的部分自動折算進每刀傷害，完整保留總 DPS。',
                  '限時 Boss 戰：擊敗小怪後自動挑戰魔王，超時自動退回農怪存錢，隨時可點「重戰 Boss」。',
                  '三招主動技能：「居合必殺」（爆發斬擊）、「超頻疾風」（英雄總 DPS ×3.5＋武士攻速 +35%）與「黃金駭客」（金幣掉落 500%）；超頻或駭客期間開居合可觸發【超載極斬】／【掠奪居合】／【雙重連攜・黃金極斬】。'
                ]
              },
              {
                id: 'combat_stats',
                icon: 'bar-chart-3', color: 'text-sky-300', title: '總數值面板與跳字顏色',
                summary: '右上角「總數值」彙整全部詞條，不同跳字顏色區分來源。',
                jump: { action: 'all_stats', label: '開啟總數值面板' },
                points: [
                  '總數值面板：點擊戰場右上角「總數值」可檢視整合後的武士、英雄、套裝、聖物、天賦與自律加成（含英雄攻速、全隊傷害、處決傷害、暴擊／擊殺縮冷卻與居合必殺倍率）。',
                  '跳字顏色區分：武士暴擊為亮黃色、二段殘影斬統一顯示「殘影」（一般亮紫粉／暴擊電光青）、英雄普攻為淺藍色、英雄暴擊為紫色。'
                ]
              },
              {
                id: 'combat_bossrush',
                icon: 'flame', color: 'text-rose-400', title: '每週 Boss Rush 試煉',
                summary: '獨立 60 秒超巨型 3D 試煉王決戰，突破 T5 後解鎖 EX 無盡破界階。',
                jump: { action: 'boss_rush', label: '開啟每週試煉' },
                points: [
                  '點擊戰場內「試煉」按鈕即可展開 60 秒限時決戰，不影響主線關卡進度；5 階試煉王皆為獨立超巨型 3D 魔王並附帶降臨進場演出與廣角運鏡。',
                  '獎勵依歷史最高關卡的單次轉生聖物點動態放大（T1～T5 合計 77× 聖物點、59 寶箱與 +83 SP），每週自動重置；突破 T5 後將無縫進入「EX 無盡破界階」，持續發放動態聖物點、寶箱、虛空星塵與（萬關後）星金核（不額外發放 SP）。',
                  '歷史最高突破階數會永久保留於試煉紀錄、稱號解鎖與社群炫耀卡，不受每週重置影響。'
                ]
              },
              {
                id: 'combat_rift',
                icon: 'orbit', color: 'text-fuchsia-300', title: '深淵裂隙（每日隨機詞綴）',
                summary: '第 1,000 關解鎖的爬層討伐玩法，產出「虛空星塵」並提供永久全隊共鳴。',
                jump: { action: 'abyss_rift', unlockStage: 1000, label: '開啟深淵裂隙' },
                points: [
                  '每日自動輪替一組「正面恩賜＋深淵異變」詞綴，點擊戰場頂部「裂隙」即可接管主戰場限時討伐，不影響主線推關進度。',
                  '突破新層數可獲得首通虛空星塵並永久提升深淵常駐共鳴（第 100 層起仍持續無上限成長）；每日可領取一次結算獎勵或一鍵掃蕩，完成四大自律另可領取星塵禮包。'
                ]
              },
              {
                id: 'combat_offline',
                icon: 'moon', color: 'text-blue-300', title: '離線自動推關巡航',
                summary: '關閉頁面後自動推關與開箱，並完整同步天賦與英雄大招。',
                jump: { tab: 'battle', label: '前往賽博戰場' },
                points: [
                  '完整期望 DPS 同步：離線已同步計算暴擊期望、二段殘影斬、對 Boss 傷害、Boss 時間、暴富金幣，以及天賦（劍聖領域／星界紫雷／星界齊射）與 5 項英雄 Lv.1000 週期獨特技能。',
                  '結算上限與寶箱：離開超過 30 秒自動彈出戰報（單次最多 24 小時，推關上限隨歷史最高關動態擴充、至少 2,000 關，並與線上同步 Boss 溢傷連跳），沿途每 100 關自動收取魔王寶箱（套用額外寶箱率，上限 +100%）。'
                ]
              },
              {
                id: 'combat_overflow',
                icon: 'infinity', color: 'text-violet-300', title: '上限與獨立溢出轉換規則',
                summary: '超過硬上限的戰鬥數值不會浪費，全部以「獨立乘區」自動轉化為終傷或收益。',
                jump: { action: 'all_stats', label: '查看總數值溢出' },
                points: [
                  '二段殘影斬超過上限：溢出部分轉化為殘影獨立傷害倍率。',
                  '暴擊機率超過上限：溢出部分轉化為暴擊傷害獨立倍率。',
                  '升級折扣超過上限：溢出部分轉化為金幣掉落獨立倍率。',
                  '技能冷卻超過上限：溢出部分轉化為居合必殺獨立倍率。',
                  '破甲削血超過上限：溢出部分轉化為對 Boss 獨立終傷倍率。',
                  '額外掉箱超過上限：溢出部分轉化為轉生聖物點獨立倍率。'
                ]
              }
            ]
          },
          {
            key: 'heroes',
            short: '英雄與裝備',
            secTitle: '英雄與裝備',
            secIcon: 'shield',
            secColor: 'text-orange-400',
            cards: [
              {
                id: 'heroes_roster',
                icon: 'users', color: 'text-emerald-300', title: '武士與 12 位賽博英雄',
                summary: '最高 DPS 的 4 位英雄上陣護衛，其餘英雄仍全額提供傷害。',
                jump: { tab: 'battle', sub: 'heroes', label: '前往武士與英雄' },
                points: [
                  '支援 x1／x10／下階／MAX 批量升級（捲動時固定於頂部）；「下階」會自動對齊目前金幣買得起的最高里程碑。',
                  '轉生 1 次後解鎖「一鍵開階」與「自動開階」，會依「武士 → 英雄由下而上」自動開通已負擔得起的里程碑（含自動星界突破）。',
                  '點擊「里程碑」可檢視 Lv.10～1000 共 8 階強化；武士 Lv.50～1000 可將最高 15% 英雄總 DPS 額外併入武士單刀傷害。',
                  '12 位英雄升至 Lv.1000 可解鎖專屬獨特技能（苦無風暴、電磁貫穿砲、軌道光束、因果崩解、終焉超新星等）。'
                ]
              },
              {
                id: 'heroes_breakthrough',
                icon: 'star', color: 'text-amber-300', title: '英雄星界連續突破（直通 Lv.6000）',
                summary: 'Lv.1000 起每滿 1,000 級無縫進階 ★1～★5，不重置等級且戰力持續攀升。',
                jump: { tab: 'battle', sub: 'heroes', label: '查看英雄等級' },
                points: [
                  '英雄達 Lv.1000 後不再重置回 Lv.1，可一路連續升級至 Lv.6000（巔峰 ★5），8 階里程碑與專屬技能永久保留。',
                  '跨過 Lv.1000／2000／3000／4000／5000 時自動進階星等並觸發光波提示，沿途每 +200 級設有星界突破節點，並提供每星「全隊傷害 +15%」共鳴（輪迴轉生時等級與星等一併重置）。'
                ]
              },
              {
                id: 'heroes_equip',
                icon: 'package-open', color: 'text-orange-300', title: '裝備寶箱與 2+2 套裝',
                summary: '三大戰鬥流派預設組、獨立生活副裝備槽（自動生效）與圖鑑節點永久加成。',
                jump: { tab: 'battle', sub: 'equip', label: '前往裝備與切套' },
                points: [
                  '每 100 關魔王、連勝月大獎、習慣連擊、≥15 天短期目標、每週試煉王與跨月守預算皆可取得寶箱。',
                  '重複裝備自動升等，滿級 Lv.10 後移出抽池；未解鎖全卡池前暫時滿池時會自動轉為金幣、聖物點與虛空星塵，而當全部 100 件裝備皆達 Lv.10 時，寶箱將永久晉升為【星界秘寶轉蛋機】。',
                  '戰場技能列下方常駐「輸出／金錢／速刷」三大戰鬥流派一鍵切套列；裝備分頁可將目前 4 件存為自訂配置或隨時重置回自動最強，且轉生、試煉、深淵裂隙與卡王提示條皆附智慧切套捷徑。',
                  '5 套生活套裝專屬獨立「🌿 生活副裝備槽」：每部位自動掛載最強生活裝並生效主詞條、超限與星界詞條，湊齊 2／4 件光環永久疊加、完全免佔戰鬥格；戰鬥 4 格亦支援 2+2 混搭與圖鑑節點強化。'
                ]
              },
              {
                id: 'heroes_forge',
                icon: 'sparkles', color: 'text-fuchsia-300', title: '裝備星界超限與雙詞條重鑄',
                summary: '消耗虛空星塵解鎖獨立乘區、雙槽星界詞條與 4 件詞條共鳴，轉生永久保留。',
                jump: { action: 'equip_forge', unlockStage: 1000, label: '開啟超限重鑄' },
                points: [
                  '星界超限（第 1,000 關解鎖，★+1～★+5）：滿級 Lv.10 裝備消耗虛空星塵突破後，除放大裝備基礎主詞條外，更會依裝備品階提供不被稀釋的全隊獨立終傷倍率，並同步放大戰鬥裝雙星界詞條。',
                  '雙星界詞條重鑄（第 3,000 關解鎖・僅 4 格戰鬥裝）：每件戰鬥裝直接開放「槽 1：8 種主獨立乘區」與「槽 2：8 種流派異能（線上／離線等價）」雙獨立重鑄槽，內建雙軌高階保底、新舊對比二選一與 6 階「4 件戰鬥裝詞條共鳴」；生活副槽維持超限與光環，免洗雙詞條。'
                ]
              }
            ]
          },
          {
            key: 'progression',
            short: '轉生與天賦',
            secTitle: '轉生與天賦',
            secIcon: 'git-branch',
            secColor: 'text-purple-400',
            cards: [
              {
                id: 'prog_prestige',
                icon: 'sparkles', color: 'text-fuchsia-300', title: '輪迴轉生、30 件聖物與星界超頻 2.0',
                summary: '第 100 關開放轉生，第 3,000 關轉生加贈星塵，第 5,000 關開啟「聖物星界超頻 2.0」。',
                jump: { tab: 'battle', sub: 'artifacts', label: '前往聖物與轉生' },
                points: [
                  '轉生會回到第 1 關，但完整保留裝備、聖物、天賦、稱號與全部生活紀錄；轉生後的初始金幣依關卡進度動態提升，且當次達第 3,000 關以上轉生還會額外獲得虛空星塵。',
                  '30 件不重複遠古聖物依 100／1,000／3,000 關分波開放抽取，支援 x1／x10／x100／MAX 強化；無上限聖物於高階後自動啟動星界高階共鳴，讓聖物點倍率持續轉為有感戰力！已滿等聖物會自動排至底部並支援收合（超頻殿堂已達 OC+5 亦會自動沉底）。',
                  '聖物星界超頻 2.0（第 5,000 關解鎖）：以聖物點為主、少量星塵為鑰匙，越往高階增幅越強！每件聖物達 OC+5 皆解鎖專屬覺醒與上限擴容（含機能與生活聖物的常駐戰鬥增益），並依已覺醒件數解鎖 6 階破規里程碑（轉生永久保留）。'
                ]
              },
              {
                id: 'endgame_singularity',
                icon: 'atom', color: 'text-amber-300', title: '星界奇點殿堂（萬關經濟反哺）',
                summary: '第 10,000 關解鎖，將溢出的金幣與虛空星塵轉化為聖物點、SP、AP 與純經濟飛輪。',
                jump: { action: 'singularity_vault', unlockStage: 10000, label: '前往奇點殿堂' },
                points: [
                  '雙軌提煉星金核：保留一次性 108 階常規階梯首破鑄造（轉生永久保留進度）；達萬關後即可同步使用「每轉奇點超熔」（支援一鍵全熔，轉生重置次數，完成 108 階後超熔產量額外提升）。',
                  '4 條無上限純經濟核心與 5 階里程碑：完全不直接加傷害，改為放大轉生聖物點、轉生 SP 與換匯批產、怪物金幣與星金核產量（含轉蛋彩蛋）、以及換匯效率折扣；達成總階數門檻可解鎖轉生自動鑄金、每轉超熔擴容、星金核倍增與每週 AP 配額提升。',
                  '三軌防卡死高維換匯站：提供純星塵無限批量直換動態聖物點（即刻消化囤積星塵），以及星金核搭配星塵精煉永久 SP 與每週限量 AP（需外掛引擎非休眠狀態，每週一重置）。'
                ]
              },
              {
                id: 'endgame_astral_gacha',
                icon: 'gem', color: 'text-fuchsia-300', title: '星界秘寶轉蛋機（滿裝後的無限轉蛋）',
                summary: '全部 100 件裝備 Lv.10 滿級後自動啟用，轉生永久保留純經濟與機能成長。',
                jump: { tab: 'battle', sub: 'equip', label: '前往星界秘寶轉蛋機' },
                points: [
                  '24 顆五階秘寶晶片與無限升星：涵蓋 R／SR／SSR／UR／EX 幻彩原核五階稀有度，重複抽到自動轉為碎片無上限升星；全數聚焦金幣、聖物點、虛空星塵、轉生 SP、費用折扣、離線與生活便利（不直接加傷害）。',
                  '4 大陣營共鳴與四軌獨立保底：依「黃金財閥／輪迴聖殿／虛空工坊／自律共鳴」總星數點亮 5 階共鳴加成；內建 SR+／SSR+／UR+／EX 四條互不干擾的獨立保底，支援單抽／10 連／全開與略過動畫開關。',
                  '必得星塵、歐氣彩蛋與天井自選：每抽必送 1 枚天井幣並保留基礎虛空星塵，有機率觸發動態聖物點暴擊與（萬關後）星金核大獎（同步受奇點核心產量強化）；天井商店可用積分兌換指定陣營 SSR+ 箱、自選 UR 與自選 EX 原核。'
                ]
              },
              {
                id: 'prog_skills',
                icon: 'git-branch', color: 'text-indigo-300', title: '四流派天賦樹（SP／AP）',
                summary: '3 個戰鬥流派用 SP，自律覺醒流用 AP（全獨立乘區），隨時免費重置。',
                jump: { tab: 'battle', sub: 'skills', label: '前往四流派天賦樹' },
                points: [
                  '雙軌點數：武士疾風／軍團統帥／深淵掠奪使用推關、階段里程碑、轉生與試煉獲得的 SP；自律覺醒流使用生活紀錄獲得的 AP（第 1 天即可開點，全面以獨立乘區計算）。',
                  '四大終極核心與四顆 ∞ 無上限核心：武士「劍聖領域 / ∞ 超限核心」、軍團「星界齊射 / ∞ 現實共鳴」、掠奪「深淵收割者 / ∞ 深淵超限」、自律「輪迴超覺（獨立放大轉生 SP 與全隊終傷）/ ∞ 自律超限」。全部 ∞ 核心皆為獨立乘區平滑複利成長，並提供 +1／+10／MAX 快捷升級鈕。',
                  '點擊電路板右上角「? 名詞說明」可隨時查閱每個終極核心與無限核心的白話效果。'
                ]
              },
              {
                id: 'prog_synergy',
                icon: 'zap', color: 'text-purple-300', title: '節點質變與雙流派共鳴',
                summary: '關鍵節點在 Lv.5／滿級質變，跨流派達標自動點亮共鳴。',
                jump: { tab: 'battle', sub: 'skills', label: '前往天賦樹' },
                points: [
                  '階段質變：影分身連斬、星界紫雷、暴富演算法、Boss 破盾與生活增幅器在 Lv.5 與滿級時解鎖額外特效（晶片內以 ✦ 標示）。',
                  '3 組雙流派共鳴：人機合一（武士×軍團：暴擊縮短英雄大招冷卻）、一閃收割（武士×掠奪：超殺小怪金幣 +50%）、真實超載（軍團×自律：沒開超載 Buff 也常駐吃 35% 現實共鳴）。'
                ]
              }
            ]
          },
          {
            key: 'life',
            short: '生活紀錄',
            secTitle: '生活紀錄',
            secIcon: 'heart-pulse',
            secColor: 'text-emerald-400',
            cards: [
              {
                id: 'life_habits',
                icon: 'check-circle-2', color: 'text-teal-300', title: '總覽原地打卡、習慣與小目標',
                summary: '總覽頁可一鍵飲水與打卡，習慣連擊與小目標再領寶箱、AP 與狂暴。',
                jump: { tab: 'habits', habsub: 'habits', label: '前往習慣與目標' },
                points: [
                  '總覽頁快捷動作：不用切換分頁就能原地「飲水 +250ml」、「一鍵打卡下一個未完成習慣」或快速記一筆收支。',
                  '習慣連擊達 7／14／30 天自動發放專屬寶箱；3～60 天短期目標 100% 達標發放金幣、AP、限時狂暴與滿魔零冷卻（≥15 天再送寶箱與黃金狂潮）。',
                  '刪除功能收納於各項目「編輯（鉛筆）」視窗內並附二次確認，避免誤觸。'
                ]
              },
              {
                id: 'life_diet',
                icon: 'droplets', color: 'text-sky-300', title: '飲水、飲食與體重追蹤',
                summary: '記錄飲水回魔與餐食營養，搭配 14 日熱量與體重趨勢圖。',
                jump: { tab: 'health', hsub: 'water_diet', label: '前往飲水與飲食' },
                points: [
                  '一鍵記錄飲水並回魔，飲食支援自訂餐別與常用餐點快選，體重紀錄自動繪製趨勢曲線。',
                  '生活套裝已獨立為「🌿 生活副裝備槽」全自動生效並疊加 5 套生活光環（含永恆自律者每日首登寶箱），完全免佔戰鬥格。',
                  '右上目標按鈕與設定頁皆可調整每日飲水、熱量與目標體重。'
                ]
              },
              {
                id: 'life_workout',
                icon: 'dumbbell', color: 'text-emerald-300', title: '運動課表與部位分析',
                summary: '自訂動作與訓練部位，支援自動休息日保護與細項分析。',
                jump: { tab: 'health', hsub: 'workout', label: '前往運動課表' },
                points: [
                  '單個動作記錄重量／次數／組數／距離／坡度／速度與備註，並可複選訓練部位標籤。',
                  '每週自動享有最多 2 天恢復休息日保護（近期有運動紀錄後生效），不斷運動連勝、不扣共振充能。',
                  '健康分析點擊任一運動大分類即可展開細項分布與未訓練部位提醒。'
                ]
              },
              {
                id: 'life_finance',
                icon: 'wallet', color: 'text-amber-300', title: '收支記帳與固定收支',
                summary: '模板快選、今日零消費打卡、預算管理、CSV 匯出與自動入帳。',
                jump: { tab: 'finance', fsub: 'record', label: '前往收支記帳' },
                points: [
                  '支援付款方式、月份切換、明細搜尋編輯與 3 張趨勢圖；記錄「餐飲」等飲食相關支出時會彈出詢問視窗，點「是」自動帶入品項名稱跳轉至飲食板塊補填熱量與蛋白質。',
                  '當日無支出時可一鍵點擊「今日零消費」延續記帳連勝、完成每日任務並計入月預算天數；若同日稍後新增支出會自動解除標記。',
                  '固定收支可設每日／每週／每月到期自動入帳；每日最多前 5 筆發放記帳基礎金幣防刷，跨月守預算自動發大獎。'
                ]
              },
              {
                id: 'life_cooling',
                icon: 'snowflake', color: 'text-cyan-300', title: '48H 衝動消費冷卻區',
                summary: '把想買的東西先鎖 48 小時，倒數後做決定即可領 AP。',
                jump: { tab: 'finance', fsub: 'cooling', label: '前往 48H 冷卻區' },
                points: [
                  '可於分類設定自訂哪些支出類別顯示「加入 48H 冷卻區」按鈕。',
                  '加入即領自律小獎（每日限 2 次）；48 小時後選擇「忍住不買」或「確認購買」皆有金幣與 +1 AP，忍住不買還會引爆長時間狂暴＋黃金狂潮並重置主動技冷卻。'
                ]
              },
              {
                id: 'life_journal',
                icon: 'book-text', color: 'text-violet-300', title: '每日日記與互動月曆',
                summary: '主日記區直覺開寫，願景與感恩可折疊展開，累積暴傷連勝。',
                jump: { tab: 'review', label: '前往每日日記' },
                points: [
                  '主日記內容欄置於最上方方便立即輸入；選填的「五年內的願景」與「三個感恩的事情」收納於可展開折疊面板中。',
                  '點擊互動月曆上有紀錄的日期可檢視或編輯；每日撰寫除了累積無上限暴傷連勝，還會領取動態聖物點並引爆狂暴祝福與滿魔零冷卻。'
                ]
              },
              {
                id: 'life_ai_capture',
                icon: 'mic', color: 'text-cyan-300', title: 'AI 語音拍照快記與快速筆記',
                summary: '一句話或一張照片自動拆解多筆紀錄，搭配純生活靈感匣。',
                jump: { tab: 'review', label: '前往日記與快速筆記' },
                points: [
                  '底部對稱 Dock 中央「AI 快記」：Z Fold 7 摺疊／展開與桌面版統一位置，點一下從正下方滑出單手抽屜並同步開始收音，講完點大按鈕即刻自動 AI 解析；安裝 PWA 後也可長按桌面圖示直達。',
                  '雙軌語音與零落地照片：填入 Google Gemini API Key 後可直錄語音與拍飲食／拍收據（拍完直接自動解析、完成後立即清除暫存圖片不佔空間）；未設金鑰或離線時會自動降級瀏覽器語音轉文字並可存入快速筆記。',
                  '批次確認與雙卡聯動：餐點含價格或餐飲發票會自動拆成飲食與記帳兩張卡片，可就地微調後一鍵存入；快速筆記為純生活工具，不發放額外遊戲資源，可一鍵轉小目標或併入今日日記。',
                  '安全隱私與金鑰小提示：API Key 獨立存放於本機瀏覽器設定中（絕不進遊戲存檔或備份）；設定頁金鑰旁附「ⓘ 如何取得免費金鑰？」4 步驟教學。'
                ]
              }
            ]
          },
          {
            key: 'rewards',
            short: '獎勵與設定',
            secTitle: '獎勵與設定',
            secIcon: 'settings',
            secColor: 'text-slate-300',
            cards: [
              {
                id: 'rw_quests',
                icon: 'gift', color: 'text-amber-300', title: '任務中心與每日 AP 發放',
                summary: '習慣／目標任 1 項與飲水 70% 即算達標，每日最高 +2 AP。',
                jump: { action: 'daily_quests', label: '開啟每日任務' },
                points: [
                  '放寬單項門檻：習慣打卡任 1 項、短期小目標推進任 1 項、飲水達目標 70% 即算該項完成。',
                  '分階自動領 AP：完成達一半自動發放 +1 AP，全清再自動發放 +1 AP（每日合計 +2 AP），全清再啟動強力狂暴與黃金狂潮並重置主動技冷卻。',
                  '新手引導：精簡 7 步核心循環（3 分鐘打通戰場與自律引擎），後續依進度自動銜接全長線 13 項條件教學，隨時可在設定內重看。'
                ]
              },
              {
                id: 'rw_discipline',
                icon: 'award', color: 'text-cyan-300', title: '自律共鳴等級、連勝與爆發祝福',
                summary: '全生活模組累積永不歸零的自律等級，解鎖雙引擎超級膨脹與破規特權。',
                jump: { tab: 'battle', sub: 'bounty', label: '前往 BUFF 來源' },
                points: [
                  '雙引擎超級膨脹：所有日常紀錄都會累積自律經驗（等級永不歸零），升等同時拉升指數倍率與基礎戰力次方升維，並同步膨脹金幣、聖物點與星塵；每升 5 級領 AP 與寶箱補給（逢 10 級加碼）。',
                  '外掛引擎熱度與降載提醒：每日完成 2 個不同生活模組即可維持 100% 滿載；允許偶爾偷懶 1～2 天，連續怠惰 3 天以上將階梯降載並跳出對比提醒，補滿 2 個模組瞬間滿血復活。',
                  '階級破規特權與 Boss 溢傷跳關：隨等級解鎖冷卻極速刷新、自律屠王、現實放置加速、深淵主宰與自律領域；輸出大幅碾壓魔王時，擊敗 Boss 可依流派與詞條配置連跳（基礎上限 15 關、頂配速刷最高 30 關）並補發百關寶箱。',
                  '指數連勝與動態爆發：運動／飲食／日記與 7 天／21 天共振全為無上限指數複利（運動享每週 2 天自動休息保護）；自律超載、狂暴與黃金狂潮倍率現隨自律等級動態大幅放大並支援滿魔零冷卻。'
                ]
              },
              {
                id: 'rw_settings',
                icon: 'sliders', color: 'text-sky-300', title: '設定、音效、稱號與本地備份',
                summary: '頂部一鍵開關音效，設定頁可調音量、背景打擊音與即時試聽。',
                jump: { action: 'settings', label: '開啟系統設定' },
                points: [
                  '頂部列內建「一鍵音效開關」喇叭按鈕（全新沉穩賽博重低音音效，切離戰場分頁時自動靜音所有戰鬥音效）；設定頁提供總音量滑桿、背景打擊音獨立開關與即時試聽按鈕，並可管理跳字顯示、省電戰鬥模式、暱稱與各項生活目標。',
                  '點擊左上角自律等級徽章即可開啟「個人中樞」（自律等級・稱號與炫耀卡・成就系統）；內建 25 款 5 階稱號（可下載 PNG 炫耀卡）與 18 項多階成就。',
                  '資料完全儲存在本地並啟用三層自動備援；可隨時匯出／匯入 JSON，或將帳本與運動紀錄匯出 CSV。'
                ]
              }
            ]
          }
        ];
        lastRenderedGuideSections = guideSections;
        const cats = [{ key: 'all', short: '全部' }, ...guideSections.map(s => ({ key: s.key, short: s.short }))];
        contentHtml = `
          <div class="space-y-3">
            ${renderGuideRoadmapHtml()}
            <div class="glass-card rounded-2xl p-2.5 space-y-2 border-cyan-500/25">
              <div class="relative">
                <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                <input id="guide-search-input" type="text" value="${esc(guideSearchQuery)}" oninput="onGuideSearchInput(this.value)" placeholder="搜尋說明關鍵字（例如：離線、自律、星塵、超頻、AP、寶箱）" class="w-full pl-8 pr-3 py-2 rounded-xl bg-obsidian-950/90 border border-slate-700/80 focus:border-cyan-400 focus:outline-none text-xs text-white placeholder-slate-500" />
              </div>
              <div class="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                ${cats.map(cat => {
                  const act = guideCategoryFilter === cat.key;
                  return `<button type="button" data-guide-cat-btn="${cat.key}" onclick="setGuideCategory('${cat.key}')" class="${act ? 'px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap shrink-0 bg-cyan-500 text-obsidian-950 border border-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.35)] transition' : 'px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 bg-obsidian-900/80 text-slate-300 border border-slate-700/80 hover:border-cyan-400/50 hover:text-white transition'}">${cat.short}</button>`;
                }).join('')}
              </div>
            </div>
            <div id="guide-results-box" class="space-y-4"></div>
          </div>
        `;
        setTimeout(renderGuideFilteredResults, 0);
      } else if (codexSubtab === 'stats') {
        const statGroups = [
          {
            title: '賽博武士系', icon: 'sword', color: 'text-cyan-300', fam: 'samurai',
            items: [
              { name: '武士斬擊傷害', desc: '每次揮刀基礎傷害' },
              { name: '武士攻擊速度', desc: '每秒自動揮刀次數（飲水連勝可持續提升）' },
              { name: '二段殘影斬', desc: '揮刀追加一次殘影攻擊機率' }
            ]
          },
          {
            title: '英雄系統', icon: 'users', color: 'text-sky-300', fam: 'hero',
            items: [
              { name: '英雄總 DPS', desc: '英雄每秒自動總傷害' },
              { name: '英雄攻速', desc: '英雄攻擊頻率加成' },
              { name: '星界覺醒', desc: '英雄自 Lv.1000 起每滿 1,000 級無縫進階 ★1～★5（直通 Lv.6000 巔峰，不重置等級），每星提供全隊 +15% 增傷' }
            ]
          },
          {
            title: '全隊傷害＆王戰', icon: 'flame', color: 'text-rose-300', fam: 'allDmg',
            items: [
              { name: '全隊傷害', desc: '同時增幅武士與所有英雄（運動連勝／自律超載）' },
              { name: '對 Boss 傷害', desc: '攻擊魔王時傷害 × 加成' },
              { name: 'Boss 時間', desc: '挑戰魔王的額外倒數秒數' },
              { name: '破甲削血', desc: '普通怪物血量 -%' },
              { name: '處決傷害', desc: '對低血量敵人（如 30%／40% 血以下）額外增傷' },
              { name: 'Boss 跳關率', desc: '擊敗魔王依機率跳關；戰力大幅碾壓魔王時還會觸發溢傷連跳（基礎上限 15 關，可透過速刷套裝、空間躍遷詞條與聖物超頻擴充至最高 30 關並補發沿途百關寶箱）' }
            ]
          },
          {
            title: '暴擊爆發系', icon: 'sparkles', color: 'text-orange-300', fam: 'crit',
            items: [
              { name: '暴擊機率', desc: '普攻觸發暴擊的機率（裝備、套裝、天賦與聖物可提升）' },
              { name: '暴擊傷害', desc: '暴擊時傷害 × 倍率（日記連勝與 21 天四項共振皆採無上限指數複利成長）' }
            ]
          },
          {
            title: '經濟與金幣系', icon: 'coins', color: 'text-amber-300', fam: 'economy',
            items: [
              { name: '金幣掉落', desc: '打怪金幣 × 倍率（飲食連勝、7 天四項共振與自律共鳴等級皆可持續疊乘放大）' },
              { name: '暴富金幣', desc: '擊殺機率掉落超高倍金幣' },
              { name: '升級折扣', desc: '武士與英雄升級花費 -%' },
              { name: '離線收益', desc: '關閉頁面掛機收益 × 倍率' }
            ]
          },
          {
            title: '魔力、技能＆聖物系', icon: 'wand-2', color: 'text-violet-300', fam: 'magic',
            items: [
              { name: '魔力上限／回魔', desc: '施放主動技的能量上限與回復速度' },
              { name: '技能冷卻', desc: '主動技能等待時間 -%' },
              { name: '暴擊／擊殺縮冷卻', desc: '武士暴擊或擊殺怪物時直接扣除主動技能剩餘秒數' },
              { name: '居合必殺倍率', desc: '主動技【居合必殺】的額外傷害倍率加成' },
              { name: '轉生聖物點', desc: '轉生獲取聖物點 × 倍率' },
              { name: '額外寶箱率', desc: '每 100 關 Boss 多掉 1 個寶箱的機率（上限 +100%，最多每隻掉 2 箱）' },
              { name: '虛空星塵', desc: '深淵裂隙（1,000+）、每週試煉王（1,000+）、輪迴轉生（3,000+）、滿池寶箱溢出與四大自律禮包產出，用於裝備星界超限、雙詞條重鑄與聖物超頻' },
              { name: '雙星界詞條', desc: '第 3,000 關解鎖（僅限 4 格戰鬥裝），分主獨立乘區與流派異能雙獨立槽，隨品質與超限放大並提供 6 階 4 件詞條共鳴' },
              { name: '聖物星界超頻', desc: '第 5,000 關解鎖，以聖物點為主、星塵為鑰匙，採加速共鳴疊乘、30 件專屬 OC+5 覺醒擴容與 6 階破規里程碑' },
              { name: '星金核與奇點殿堂', desc: '第 10,000 關解鎖，透過溢出金幣鑄造與每日封頂超熔凝煉星金核，驅動 4 條無上限純經濟核心與三軌高維換匯（聖物點、SP、每週限量 AP）' }
            ]
          },
          {
            title: '自律連動系', icon: 'heart-pulse', color: 'text-emerald-300', fam: 'life',
            items: [
              { name: '生活獎勵倍率', desc: '日常打卡獲得的金幣／回魔 × 倍率' },
              { name: '自律共鳴等級', desc: '所有生活紀錄累積的永不歸零等級，雙引擎同步拉升終傷、基礎戰力次方、金幣、聖物點與星塵' },
              { name: '外掛引擎熱度', desc: '每日完成 2 個不同生活模組即鎖定 100% 滿載，寬限 1～2 天，補滿 2 模組瞬間滿血復活' },
              { name: '階級破規特權', desc: '隨自律共鳴等級解鎖的永久特殊能力（冷卻極速刷新、自律屠王、現實放置加速、深淵主宰、自律領域）' }
            ]
          }
        ];

        contentHtml = `
          <div class="space-y-3.5">
            ${statGroups.map(grp => `
              <div class="glass-card rounded-2xl p-4 space-y-2.5">
                <div class="flex items-center gap-2 font-extrabold text-sm text-white">
                  <i data-lucide="${grp.icon}" class="w-4 h-4 ${grp.color} shrink-0"></i>
                  <span>${grp.title}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  ${grp.items.map(it => `
                    <div class="px-3 py-2 rounded-xl bg-obsidian-950/80 border border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                      <span class="px-2 py-0.5 rounded-md ${(STAT_FAMILY_STYLE[grp.fam] || STAT_FAMILY_STYLE.life).pill} font-extrabold text-[11px] shrink-0">${it.name}</span>
                      <span class="text-slate-300 text-right">${colorizeStatText(it.desc)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (codexSubtab === 'equip') {
        const sets = EQUIPMENT_SETS.filter(s => codexEquipTierFilter === 'ALL' || s.tier === codexEquipTierFilter);
        const pct = Math.round((ownedEquipCount / EQUIPMENT_CATALOG.length) * 100);
        contentHtml = `
          <div class="glass-card rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 class="text-sm font-extrabold text-white">賽博套裝裝備圖鑑</h3>
                <p class="text-xs text-slate-400 mt-0.5">已收集 <strong class="text-cyan-300">${ownedEquipCount} / ${EQUIPMENT_CATALOG.length}</strong> 件裝備（${ownedSetCount} / 25 套已發掘）</p>
              </div>
              <div class="flex gap-1 flex-wrap">
                ${['ALL', 'B', 'A', 'S', 'SR', 'SSR'].map(t => `
                  <button onclick="setCodexEquipTierFilter('${t}')" class="px-2.5 py-1 rounded-lg text-xs font-bold ${codexEquipTierFilter === t ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}">${t === 'ALL' ? '全部' : t + '級'}</button>
                `).join('')}
              </div>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${sets.map(set => {
              const tInfo = TIER_INFO[set.tier];
              const items = EQUIPMENT_CATALOG.filter(e => e.setId === set.id);
              const ownedCnt = items.filter(e => (g.ownedEquip[e.id] || 0) > 0).length;
              const stageUnlocked = g.maxStage >= tInfo.unlockStage;
              const isDiscovered = ownedCnt > 0;

              if (!isDiscovered) {
                return `
                  <div class="glass-card rounded-2xl p-4 border border-slate-800/90 bg-obsidian-950/70 space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2">
                        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${tInfo.badge}">${set.tier} 級</span>
                        <span class="text-sm font-extrabold text-slate-400 flex items-center gap-1.5"><i data-lucide="lock" class="w-3.5 h-3.5"></i>【???】</span>
                      </div>
                      <span class="text-[11px] text-slate-500 font-semibold">0 / 4 件</span>
                    </div>
                    <div class="space-y-1 text-[11px] text-slate-500">
                      <div><span class="px-1 rounded bg-slate-800 text-[10px] mr-1">2件</span>???</div>
                      <div><span class="px-1 rounded bg-slate-800 text-[10px] mr-1">4件</span>???</div>
                    </div>
                    <div class="grid grid-cols-2 gap-1.5 pt-1">
                      ${items.map(e => `
                        <div class="p-2 rounded-lg bg-obsidian-900/70 border border-slate-800/60 text-[11px] text-slate-500 flex items-center gap-1.5">
                          <i data-lucide="${EQUIP_SLOTS[e.slot].icon}" class="w-3 h-3 shrink-0"></i>
                          <span>??? (${EQUIP_SLOTS[e.slot].label})</span>
                        </div>
                      `).join('')}
                    </div>
                    <div class="pt-2 border-t border-slate-800/80 text-[11px] flex items-center gap-1.5 ${stageUnlocked ? 'text-emerald-400' : 'text-amber-400/90'}">
                      <i data-lucide="${stageUnlocked ? 'unlock' : 'key-round'}" class="w-3.5 h-3.5 shrink-0"></i>
                      <span>${getTierUnlockText(set.tier)}${stageUnlocked ? '（已達卡池關卡門檻）' : `（目前最高第 ${g.maxStage} 關）`}</span>
                    </div>
                  </div>
                `;
              }

              return `
                <div class="glass-card rounded-2xl p-4 border ${tInfo.cls} space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold ${tInfo.badge}">${set.tier} 級</span>
                      <span class="text-sm font-extrabold text-white">【${esc(set.name)}】</span>
                      <span class="text-[11px] text-slate-400">${esc(set.role)}</span>
                      ${getEquipSetCategory(set.id) === 'life' ? `<span class="px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold">🌿 自動生效</span>` : ''}
                    </div>
                    <span class="text-[11px] text-cyan-300 font-bold shrink-0">${ownedCnt} / 4 件</span>
                  </div>
                  <div class="space-y-1 text-[11px] leading-snug">
                    <div class="text-cyan-300"><span class="px-1 rounded bg-slate-800 text-slate-300 text-[10px] mr-1">2件</span><span class="text-slate-200">${colorizeStatText(set.desc2)}</span></div>
                    <div class="text-amber-300"><span class="px-1 rounded bg-slate-800 text-[10px] mr-1">4件</span>${esc(set.desc4)}</div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                    ${items.map(e => {
                      const lv = g.ownedEquip[e.id] || 0;
                      const sInfo = EQUIP_SLOTS[e.slot];
                      if (lv === 0) {
                        return `
                          <div class="p-2 rounded-lg bg-obsidian-950/70 border border-slate-800/70 text-[11px] text-slate-500">
                            <div class="flex items-center gap-1 font-semibold"><i data-lucide="lock" class="w-3 h-3"></i>???（${sInfo.label}）</div>
                            <div class="text-[10px] mt-0.5">${getTierUnlockText(e.tier)}</div>
                          </div>
                        `;
                      }
                      return `
                        <div class="p-2 rounded-lg bg-obsidian-950/90 border border-slate-800">
                          <div class="flex items-center justify-between gap-1 text-[11px]">
                            <span class="font-bold text-white truncate">${esc(e.name)}</span>
                            <span class="text-[10px] ${lv === 10 ? 'text-amber-300' : 'text-indigo-300'} font-bold shrink-0">Lv.${lv}${lv === 10 ? ' MAX' : ''}</span>
                          </div>
                          <div class="mt-1 flex flex-wrap">${formatItemStatsHtml(e, lv)}</div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else if (codexSubtab === 'changelog') {
        const formatChangelogItemHtml = (it) => esc(it)
          .replace(/&lt;strong&gt;/g, '<strong class="text-white font-bold">')
          .replace(/&lt;\/strong&gt;/g, '</strong>')
          .replace(/&lt;code&gt;/g, '<code class="px-1 py-0.5 rounded bg-slate-800/90 text-cyan-300 font-mono text-[11px]">')
          .replace(/&lt;\/code&gt;/g, '</code>');
        contentHtml = `
          <div class="space-y-3">
            ${CHANGELOG_ENTRIES.map((log, idx) => `
              <div class="glass-card rounded-2xl p-4 ${idx === 0 ? 'border-cyan-500/45' : 'border-slate-800'} space-y-2">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-lg text-xs font-extrabold ${idx === 0 ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-300'}">${esc(log.ver)}</span>
                    <span class="text-sm font-extrabold text-white">${esc(log.title)}</span>
                  </div>
                  <span class="text-[11px] font-mono text-slate-400">${esc(log.date)}</span>
                </div>
                <ul class="space-y-1 text-xs text-slate-300 leading-relaxed">
                  ${log.items.map(it => `<li class="flex items-start gap-2"><span class="text-cyan-400 mt-0.5">•</span><span>${formatChangelogItemHtml(it)}</span></li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        const cats = ['ALL', ...new Set(ARTIFACT_CATALOG.map(a => a.cat))];
        const list = ARTIFACT_CATALOG.filter(a => codexArtCatFilter === 'ALL' || a.cat === codexArtCatFilter);
        const pct = Math.round((ownedArtCount / ARTIFACT_CATALOG.length) * 100);
        const prestigeUnlocked = g.prestiges >= 1;
        contentHtml = `
          <div class="glass-card rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 class="text-sm font-extrabold text-white">遠古聖物圖鑑（共 ${ARTIFACT_CATALOG.length} 件 · 分三波解鎖）</h3>
                <p class="text-xs text-slate-400 mt-0.5">已發現 <strong class="text-purple-300">${ownedArtCount} / ${ARTIFACT_CATALOG.length}</strong> 件聖物</p>
              </div>
              <div class="flex gap-1 flex-wrap">
                ${cats.map(c => `
                  <button onclick="setCodexArtCatFilter('${c}')" class="px-2.5 py-1 rounded-lg text-xs font-bold ${codexArtCatFilter === c ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}">${c === 'ALL' ? '全部' : c}</button>
                `).join('')}
              </div>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-purple-500 to-amber-400 rounded-full" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${list.map(a => {
              const lv = g.artifacts[a.id] || 0;
              if (lv === 0) {
                return `
                  <div class="glass-card rounded-2xl p-3.5 border border-slate-800/90 bg-obsidian-950/70 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-semibold">${esc(a.cat)}</span>
                      <span class="text-[10px] text-slate-500">尚未抽取</span>
                    </div>
                    <div class="flex items-center gap-2.5">
                      <div class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                        <i data-lucide="help-circle" class="w-4 h-4"></i>
                      </div>
                      <div>
                        <div class="text-sm font-extrabold text-slate-400">???</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">效果：???</div>
                      </div>
                    </div>
                  </div>
                `;
              }
              return `
                <div class="glass-card rounded-2xl p-3.5 border border-purple-500/40 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold">${esc(a.cat)}</span>
                    <span class="text-xs font-extrabold text-amber-300">Lv.${fmtNum(lv)}</span>
                  </div>
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-300 shrink-0">
                      <i data-lucide="${a.icon}" class="w-4 h-4"></i>
                    </div>
                    <div class="min-w-0">
                      <div class="text-sm font-extrabold text-white truncate">${esc(a.name)}</div>
                      <div class="text-[11px] text-slate-300 mt-0.5">${colorizeStatText(a.desc)}</div>
                      <div class="text-[10px] text-emerald-300 font-semibold mt-0.5">${formatArtifactCurrentBonus(a, lv)}</div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      root.innerHTML = `
        <div class="space-y-4">
          <div class="glass-card rounded-2xl p-1.5 grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            <button onclick="setCodexSubtab('guide')" class="py-2 rounded-xl text-xs sm:text-sm font-bold transition ${codexSubtab === 'guide' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}">系統指南</button>
            <button onclick="setCodexSubtab('stats')" class="py-2 rounded-xl text-xs sm:text-sm font-bold transition ${codexSubtab === 'stats' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}">數值說明</button>
            <button onclick="setCodexSubtab('equip')" class="py-2 rounded-xl text-xs sm:text-sm font-bold transition ${codexSubtab === 'equip' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'}">裝備圖鑑 (${ownedEquipCount}/100)</button>
            <button onclick="setCodexSubtab('artifacts')" class="py-2 rounded-xl text-xs sm:text-sm font-bold transition ${codexSubtab === 'artifacts' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}">聖物圖鑑 (${ownedArtCount}/${ARTIFACT_CATALOG.length})</button>
            <button onclick="setCodexSubtab('changelog')" class="col-span-2 sm:col-span-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${codexSubtab === 'changelog' ? 'bg-amber-500 text-obsidian-950' : 'text-slate-400 hover:text-white'}">更新日誌</button>
          </div>
          ${contentHtml}
        </div>
      `;
    }
    function openEquipSlotModal(slot, catFilter = 'ALL') {
      if (catFilter === 'life') catFilter = 'ALL';
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedEquipSlot');
      const sInfo = EQUIP_SLOTS[slot];
      if (!sInfo) return;
      const g = state.game;
      const tierRank = { SSR: 5, SR: 4, S: 3, A: 2, B: 1 };
      const allSlotItems = EQUIPMENT_CATALOG.filter(e => e.slot === slot && getEquipSetCategory(e.setId) !== 'life');
      const ownedAll = allSlotItems.filter(e => (g.ownedEquip[e.id] || 0) > 0);
      const owned = ownedAll
        .filter(e => catFilter === 'ALL' || getEquipSetCategory(e.setId) === catFilter)
        .sort((a, b) => {
          const aEq = g.equipped[slot] === a.id ? 1 : 0;
          const bEq = g.equipped[slot] === b.id ? 1 : 0;
          if (aEq !== bEq) return bEq - aEq;
          const tr = (tierRank[b.tier] || 0) - (tierRank[a.tier] || 0);
          if (tr !== 0) return tr;
          return (g.ownedEquip[b.id] || 0) - (g.ownedEquip[a.id] || 0);
        });
      const curId = g.equipped[slot];
      openModal(`
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <div class="flex items-center gap-2 min-w-0">
            <i data-lucide="${sInfo.icon}" class="w-5 h-5 text-indigo-400 shrink-0"></i>
            <h3 class="text-base sm:text-lg font-bold text-white truncate">切換${esc(sInfo.label)}</h3>
            <span class="text-[11px] text-slate-400 shrink-0">已取得 ${ownedAll.length}/${allSlotItems.length}</span>
          </div>
        </div>
        <div class="flex gap-1 flex-wrap mb-3">
          ${EQUIP_CATEGORIES.filter(c => c.id !== 'life').map(c => `
            <button type="button" onclick="openEquipSlotModal('${slot}', '${c.id}')" class="px-2 py-1 rounded-lg text-[10px] font-bold border transition ${catFilter === c.id ? c.cls : 'bg-slate-800/80 border-slate-700/70 text-slate-400 hover:text-white'}">${c.label}</button>
          `).join('')}
        </div>
        ${owned.length === 0
          ? `<div class="py-8 text-center text-xs text-slate-400">${ownedAll.length === 0 ? `尚未取得任何${esc(sInfo.label)}，快開啟裝備寶箱解鎖吧！` : '此分類目前沒有已取得的裝備'}</div>`
          : `<div class="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
              ${owned.map(e => {
                const lv = g.ownedEquip[e.id] || 0;
                const isEq = curId === e.id;
                const tInfo = TIER_INFO[e.tier];
                const catObj = EQUIP_CATEGORY_MAP[getEquipSetCategory(e.setId)] || EQUIP_CATEGORIES[1];
                const setEqCount = EQUIPMENT_CATALOG.filter(x => x.setId === e.setId && g.equipped[x.slot] === x.id).length;
                return `
                  <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${isEq ? 'border-emerald-500/60' : 'border-slate-800'} flex items-center justify-between gap-2">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${tInfo.badge}">${e.tier}</span>
                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${catObj.badge}">${catObj.short}</span>
                        <span class="text-xs font-bold text-white truncate">${esc(e.name)}</span>
                        <span class="text-[10px] ${lv === 10 ? 'text-amber-300' : 'text-indigo-300'} font-bold">Lv.${lv}${lv === 10 ? ' MAX' : '/10'}</span>
                      </div>
                      <div class="text-[10px] text-slate-400 mt-0.5">
                        【${esc(e.setName)}】${setEqCount > 0 ? `<span class="text-cyan-300"> · 已穿 ${setEqCount}/4</span>` : ''}
                      </div>
                      <div class="mt-1 flex flex-wrap">${formatItemStatsHtml(e, lv)}</div>
                    </div>
                    <button type="button" onclick="equipOwnedItem('${e.id}'); closeModal();" class="px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 transition active:scale-95 ${isEq ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}">${isEq ? '穿戴中' : '換裝'}</button>
                  </div>
                `;
              }).join('')}
            </div>`
        }
        <button type="button" onclick="closeModal()" class="mt-3 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">關閉</button>
      `);
      if (window.lucide) lucide.createIcons();
    }
    function toggleSetCard(setId) {
      const items = EQUIPMENT_CATALOG.filter(e => e.setId === setId);
      const owned = items.filter(e => (state.game.ownedEquip[e.id] || 0) > 0).length;
      const eq = items.filter(e => state.game.equipped[e.slot] === e.id).length;
      const cur = expandedSetIds[setId] !== undefined ? expandedSetIds[setId] : (owned > 0 && eq > 0);
      expandedSetIds[setId] = !cur;
      renderBattleDrawer();
      if (window.lucide) lucide.createIcons();
    }

