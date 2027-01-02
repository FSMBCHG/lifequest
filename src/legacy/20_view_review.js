    function setReviewSubtab(s) { currentReviewSubtab = s; renderCurrentView(); }
    function selectJournalDate(ds) {
      selectedJournalDate = ds;
      const p = ds.split('-').map(Number);
      journalCalYear = p[0];
      journalCalMonth = p[1] - 1;
      renderCurrentView();
    }
    function onJournalCalDayClick(ds) {
      const entry = (state.journals || []).find(j => j.date === ds);
      if (entry) {
        openJournalDetailModal(ds);
      } else {
        selectJournalDate(ds);
      }
    }
    function openJournalDetailModal(ds) {
      const j = (state.journals || []).find(x => x.date === ds);
      if (!j) { selectJournalDate(ds); return; }
      const grats = Array.isArray(j.gratitudes) ? j.gratitudes.map(s => (s || '').trim()).filter(Boolean) : [];
      const bodyText = j.content !== undefined ? j.content : [j.wins, j.reflect, j.next].filter(Boolean).join('\n\n');
      openModal(`
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div class="flex items-center gap-2">
              <i data-lucide="book-open" class="w-4 h-4 text-violet-400"></i>
              <h3 class="text-base sm:text-lg font-extrabold text-white">${esc(j.date)} 日記詳情</h3>
            </div>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm px-1">✕</button>
          </div>
          ${j.vision && j.vision.trim() ? `
            <div class="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 space-y-1">
              <div class="text-xs font-bold text-cyan-300">五年內的願景</div>
              <div class="text-sm text-slate-100 whitespace-pre-line leading-relaxed">${esc(j.vision)}</div>
            </div>
          ` : ''}
          ${grats.length > 0 ? `
            <div class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
              <div class="text-xs font-bold text-amber-300">感恩的事情</div>
              <ol class="space-y-1 text-sm text-slate-100 list-decimal list-inside">
                ${grats.map(g => `<li>${esc(g)}</li>`).join('')}
              </ol>
            </div>
          ` : ''}
          <div class="p-3.5 rounded-xl bg-obsidian-950/90 border border-violet-500/30 space-y-1.5">
            <div class="text-xs font-bold text-violet-300">日記內容</div>
            <div class="text-sm text-slate-100 whitespace-pre-line leading-relaxed max-h-64 overflow-y-auto">${esc(bodyText)}</div>
          </div>
          <div class="flex gap-2 pt-1">
            <button onclick="closeModal(); selectJournalDate('${esc(j.date)}');" class="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-semibold">✎ 編輯這篇日記</button>
            <button onclick="deleteJournal('${j.id}'); closeModal();" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-600/30 text-rose-300 text-xs sm:text-sm">刪除</button>
            <button onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs sm:text-sm">關閉</button>
          </div>
        </div>
      `);
    }
    function shiftJournalCalMonth(delta) {
      const base = (selectedJournalDate || getTodayStr()).split('-').map(Number);
      let y = journalCalYear !== null ? journalCalYear : base[0];
      let m = (journalCalMonth !== null ? journalCalMonth : (base[1] - 1)) + delta;
      if (m < 0) { m = 11; y -= 1; }
      else if (m > 11) { m = 0; y += 1; }
      journalCalYear = y;
      journalCalMonth = m;
      renderCurrentView();
    }
    function fillLastVision() {
      const prev = (state.journals || []).find(j => j.vision && j.vision.trim());
      const el = document.getElementById('j-vision');
      if (prev && el) { el.value = prev.vision; showToast('已帶入上次寫下的五年願景'); }
      else showToast('尚無歷史願景可帶入');
    }

    function renderReview(root) {
      const today = getTodayStr();
      const activeDate = selectedJournalDate || today;
      const parts = activeDate.split('-').map(Number);
      const calY = journalCalYear !== null ? journalCalYear : parts[0];
      const calM = journalCalMonth !== null ? journalCalMonth : (parts[1] - 1);
      const firstDow = new Date(calY, calM, 1).getDay();
      const daysInMonth = new Date(calY, calM + 1, 0).getDate();
      const calCells = [];
      for (let i = 0; i < firstDow; i++) calCells.push(null);
      for (let d = 1; d <= daysInMonth; d++) {
        calCells.push(`${calY}-${String(calM + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      }

      const journalDatesSet = new Set((state.journals || []).map(j => j.date));
      const existing = (state.journals || []).find(j => j.date === activeDate) || null;
      const hasAnyVision = (state.journals || []).some(j => j.vision && j.vision.trim());
      const hb = getHealthStreakBuffs();
      const grat = (existing && Array.isArray(existing.gratitudes)) ? existing.gratitudes : ['', '', ''];
      const diaryText = existing ? (existing.content !== undefined ? existing.content : [existing.wins, existing.reflect, existing.next].filter(Boolean).join('\n\n')) : '';
      const sortedList = [...(state.journals || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      const noteCount = Array.isArray(state.notes) ? state.notes.length : 0;
      const reviewTabsHtml = `
        <div class="inline-flex p-1 rounded-xl bg-obsidian-900 border border-slate-800 gap-1">
          <button type="button" onclick="setReviewSubtab('daily')" class="px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${currentReviewSubtab !== 'notes' ? 'bg-violet-600 text-white shadow' : 'text-slate-400 hover:text-white'}">每日日記</button>
          <button type="button" onclick="setReviewSubtab('notes')" class="px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${currentReviewSubtab === 'notes' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white'}">快速筆記 (${noteCount})</button>
        </div>
      `;

      if (currentReviewSubtab === 'notes') {
        const notesHtml = typeof window.renderQuickNotesPanelHtml === 'function' ? window.renderQuickNotesPanelHtml() : '';
        root.innerHTML = `<div class="space-y-4">${reviewTabsHtml}${notesHtml}</div>`;
        return;
      }

      root.innerHTML = `
        <div class="space-y-4">
          ${reviewTabsHtml}
          <!-- Top Diary Streak Banner -->
          <div class="glass-card rounded-2xl p-4 border-violet-500/35 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-400/40 flex items-center justify-center text-violet-300 text-lg font-extrabold">🔥</div>
              <div>
                <div class="text-sm font-extrabold text-white">每日日記連勝 <span class="text-violet-300 text-base">${hb.journalDays} 天</span></div>
                <div class="text-[11px] text-slate-400 flex items-center">暴擊傷害 <strong class="text-violet-300 ml-1">${fmtBonusLabel(hb.journalCritDmg)}</strong>${infoTipBtn('journal')}</div>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="openCaptureModal({ mode: 'journal', autoStartVoice: true, targetDate: '${esc(activeDate)}' })" class="px-2.5 py-1 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/45 text-violet-100 text-xs font-bold">🎙️ 語音寫日記</button>
              <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${hb.journalDoneToday ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300' : 'bg-slate-800 text-slate-300'}">${hb.journalDoneToday ? '今日日記已完成 ✓' : '今日尚未撰寫'}</span>
              ${activeDate !== today ? `<button onclick="selectJournalDate('${today}')" class="px-2.5 py-1 rounded-lg bg-violet-600/80 text-white text-xs font-semibold">回今日</button>` : ''}
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <!-- Left: Simple Focused Daily Diary Form -->
            <div class="lg:col-span-7 glass-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                  <i data-lucide="book-open" class="w-4 h-4 text-violet-400"></i>
                  <span>${activeDate === today ? '今日日記' : `${esc(activeDate)} 日記`}</span>
                </h3>
                ${existing ? `<button onclick="deleteJournal('${existing.id}')" class="text-xs text-slate-500 hover:text-rose-400">刪除此篇</button>` : ''}
              </div>

              <form onsubmit="saveJournal(event)" class="space-y-3.5">
                <input id="j-date" type="hidden" value="${esc(activeDate)}" />

                <!-- 1. Daily Diary Content (Required — First Fold for Fast Daily Check-in) -->
                <div>
                  <label class="text-xs font-semibold text-violet-300 block mb-1">日記內容 <span class="text-rose-400 font-normal">*</span></label>
                  <textarea id="j-content" rows="6" required placeholder="寫下今天發生的事、想法或任何想對自己說的話..." class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white leading-relaxed">${esc(diaryText)}</textarea>
                </div>

                <!-- 2. Optional Vision & Three Gratitudes (Collapsible to Keep First Fold Clean) -->
                <details ${(existing && ((existing.vision && existing.vision.trim()) || grat.some(x => x && x.trim()))) ? 'open' : ''} class="rounded-xl bg-obsidian-950/65 border border-slate-800/90 px-3.5 py-2.5">
                  <summary class="cursor-pointer select-none text-xs font-semibold text-slate-300 hover:text-cyan-300 flex items-center justify-between">
                    <span>展開選填：五年願景與三個感恩</span>
                    <span class="text-[10px] text-slate-500">選填</span>
                  </summary>
                  <div class="mt-3 pt-3 border-t border-slate-800/80 space-y-3.5">
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="text-xs font-semibold text-cyan-300">五年內的願景 <span class="text-slate-500 font-normal">（選填）</span></label>
                        ${hasAnyVision ? `<button type="button" onclick="fillLastVision()" class="text-[11px] text-cyan-400 hover:text-cyan-300">帶入上次願景</button>` : ''}
                      </div>
                      <textarea id="j-vision" rows="2" placeholder="五年後的自己想過什麼樣的生活、達成什麼目標？（可留空）" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">${esc(existing && existing.vision ? existing.vision : '')}</textarea>
                    </div>

                    <div class="space-y-2">
                      <label class="text-xs font-semibold text-amber-300 block">三個感恩的事情 <span class="text-slate-500 font-normal">（皆可留空）</span></label>
                      <input id="j-grat-1" type="text" value="${esc(grat[0] || '')}" placeholder="1. 今天感謝的一件事..." class="w-full px-3.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
                      <input id="j-grat-2" type="text" value="${esc(grat[1] || '')}" placeholder="2. 今天感謝的第二件事..." class="w-full px-3.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
                      <input id="j-grat-3" type="text" value="${esc(grat[2] || '')}" placeholder="3. 今天感謝的第三件事..." class="w-full px-3.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
                    </div>
                  </div>
                </details>

                <button type="submit" class="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm">${existing ? '更新日記' : '儲存日記並延續連勝'}</button>
              </form>
            </div>

            <!-- Right: Calendar + Recent Entries -->
            <div class="lg:col-span-5 space-y-4">
              <!-- Interactive Diary Calendar -->
              <div class="glass-card rounded-2xl p-4 sm:p-5">
                <div class="flex items-center justify-between mb-3">
                  <h3 class="font-bold text-white text-sm flex items-center gap-1.5"><i data-lucide="calendar" class="w-4 h-4 text-violet-400"></i>日記月曆</h3>
                  <div class="flex items-center gap-1.5">
                    <button onclick="shiftJournalCalMonth(-1)" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs">‹</button>
                    <span class="text-xs font-bold text-slate-100 min-w-[76px] text-center">${calY} / ${String(calM + 1).padStart(2, '0')}</span>
                    <button onclick="shiftJournalCalMonth(1)" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs">›</button>
                  </div>
                </div>
                <div class="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500 mb-1.5">
                  <div>日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div>六</div>
                </div>
                <div class="grid grid-cols-7 gap-1 text-center">
                  ${calCells.map(ds => {
                    if (!ds) return `<div></div>`;
                    const dayNum = Number(ds.slice(8));
                    const isSel = ds === activeDate;
                    const isToday = ds === today;
                    const hasJ = journalDatesSet.has(ds);
                    return `
                      <button onclick="onJournalCalDayClick('${ds}')" title="${hasJ ? '點擊查看當日日記詳情' : '點擊切換至此日期撰寫'}" class="py-1.5 rounded-lg text-xs font-medium border transition ${
                        isSel
                          ? 'bg-violet-500/30 border-violet-400 text-white font-bold'
                          : hasJ
                            ? 'bg-violet-500/12 border-violet-500/35 text-violet-200 hover:bg-violet-500/20'
                            : isToday
                              ? 'bg-slate-800/80 border-slate-600 text-white'
                              : 'bg-obsidian-950/60 border-slate-800/70 text-slate-400 hover:border-slate-600'
                      }">
                        <div>${dayNum}</div>
                        ${hasJ ? `<span class="block mx-auto mt-0.5 w-1.5 h-1.5 rounded-full ${isSel ? 'bg-violet-200' : 'bg-violet-400'}"></span>` : `<span class="block mx-auto mt-0.5 w-1.5 h-1.5"></span>`}
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="flex items-center justify-between text-[10px] text-slate-400 mt-3 pt-2.5 border-t border-slate-800">
                  <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-violet-400 inline-block"></span>有紀錄可點開看詳情</span>
                  <span>累計撰寫 ${state.journals.length} 篇</span>
                </div>
              </div>

              <!-- Recent Diary List -->
              <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-2.5">
                <h3 class="font-bold text-white text-sm">近期日記</h3>
                <div class="space-y-2 max-h-64 overflow-y-auto">
                  ${sortedList.length === 0 ? `<div class="text-xs text-slate-500 text-center py-6">尚未撰寫日記</div>` : sortedList.slice(0, 15).map(j => {
                    const preview = j.content !== undefined ? j.content : (j.wins || '');
                    const gCount = Array.isArray(j.gratitudes) ? j.gratitudes.filter(Boolean).length : 0;
                    return `
                      <div onclick="openJournalDetailModal('${esc(j.date)}')" class="p-3 rounded-xl bg-obsidian-950/80 border ${j.date === activeDate ? 'border-violet-400/60' : 'border-slate-800 hover:border-slate-700'} cursor-pointer space-y-1">
                        <div class="flex items-center justify-between text-xs">
                          <span class="font-bold text-violet-300">${esc(j.date)}</span>
                          <div class="flex items-center gap-1.5 text-[10px] text-slate-400">
                            ${j.vision ? `<span class="text-cyan-300">願景</span>` : ''}
                            ${gCount > 0 ? `<span class="text-amber-300">感恩×${gCount}</span>` : ''}
                          </div>
                        </div>
                        <div class="text-xs text-slate-200 line-clamp-2 whitespace-pre-line">${esc(preview)}</div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function saveJournal(e) {
      e.preventDefault();
      const content = document.getElementById('j-content').value.trim();
      if (!content) return;
      const date = document.getElementById('j-date').value || getTodayStr();
      const vision = document.getElementById('j-vision').value.trim();
      const gratitudes = [
        document.getElementById('j-grat-1').value.trim(),
        document.getElementById('j-grat-2').value.trim(),
        document.getElementById('j-grat-3').value.trim()
      ];
      if (!Array.isArray(state.journals)) state.journals = [];
      if (!state.journalRewarded) state.journalRewarded = {};

      const existing = state.journals.find(j => j.date === date);
      if (existing) {
        existing.vision = vision;
        existing.gratitudes = gratitudes;
        existing.content = content;
        existing.wins = content;
        saveState();
        showToast(`已更新 ${date} 的日記`);
      } else {
        state.journals.unshift({ id: uid('jr'), kind: 'daily', date, vision, gratitudes, content, wins: content, reflect: '', next: '' });
        if (!state.journalRewarded[date]) {
          state.journalRewarded[date] = true;
          grantDisciplineExp(20, 'journal', 1);
          grantLifeReward({ gold: 50, mana: 15, stat: 'spi', statGain: 1, reason: `撰寫每日日記 (${date})` });
          checkHealthStreakMilestones('journal');
        } else {
          saveState();
          showToast(`已儲存 ${date} 的日記`);
        }
      }
      renderCurrentView();
    }
    function deleteJournal(id) { state.journals = state.journals.filter(j => j.id !== id); saveState(); renderCurrentView(); }

