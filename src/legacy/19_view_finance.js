    function renderFinance(root) {
      const today = getTodayStr();
      const curMKey = getMonthStr(today);
      const mKey = selectedFinanceMonth || curMKey;
      const [mY, mM] = mKey.split('-').map(Number);
      const daysInMonth = new Date(mY, mM, 0).getDate();
      const passedDays = mKey === curMKey ? Number(today.slice(8)) : daysInMonth;

      const mTx = state.transactions.filter(t => t.date && t.date.startsWith(mKey));
      const exp = mTx.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);
      const inc = mTx.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0);
      const net = inc - exp;
      const saveRate = inc > 0 ? Math.round(((inc - exp) / inc) * 100) : 0;
      const budget = state.settings.monthlyBudget || 25000;
      const pct = Math.min(100, Math.round((exp / (budget || 1)) * 100));
      const dailyAvgExp = passedDays > 0 ? Math.round(exp / passedDays) : 0;
      const projectedExp = Math.round(dailyAvgExp * daysInMonth);

      const fStreak = calcFinanceStreak();

      const expCats = (state.financeCategories && state.financeCategories.expense) || ['餐飲', '交通', '生活日用', '娛樂休閒', '購物血拼', '學習投資', '健康醫療', '固定帳單', '其他'];
      const incCats = (state.financeCategories && state.financeCategories.income) || ['薪資', '獎金', '投資收益', '副業/其他'];
      const activeCats = financeTypeInput === 'expense' ? expCats : incCats;
      const coolingCats = state.coolingEnabledCats || [];
      const presets = state.txPresets || [];
      const recurring = state.recurringTx || [];
      const catBudgets = state.categoryBudgets || {};

      const coolingAll = state.coolingItems || [];
      const activeCooling = coolingAll.filter(c => c.status === 'cooling');
      const readyCooling = activeCooling.filter(c => Date.now() >= Number(c.unlockAt || 0));
      const abandonedCooling = coolingAll.filter(c => c.status === 'abandoned');
      const purchasedCooling = coolingAll.filter(c => c.status === 'purchased');
      const totalSavedCooling = abandonedCooling.reduce((a, b) => a + Number(b.amount || 0), 0);
      const activeCoolingTotal = activeCooling.reduce((a, b) => a + Number(b.amount || 0), 0);

      // Filtered transaction list
      const baseList = financeListScope === 'today' ? state.transactions.filter(t => t.date === today) : mTx;
      const filteredTx = baseList.filter(t => {
        if (financeFilterType !== 'all' && t.type !== financeFilterType) return false;
        if (financeFilterCat !== '全部' && t.category !== financeFilterCat) return false;
        if (financeSearchQuery) {
          const q = financeSearchQuery.toLowerCase();
          if (!`${t.category || ''} ${t.note || ''} ${t.pay || ''}`.toLowerCase().includes(q)) return false;
        }
        return true;
      });

      const loggedDaySet = new Set(mTx.map(t => t.date));
      Object.keys(state.noSpendDates || {}).forEach(ds => {
        if (state.noSpendDates[ds] && ds && ds.startsWith(mKey)) loggedDaySet.add(ds);
      });
      const loggedDaysInMonth = loggedDaySet.size;
      const hasExpenseToday = (state.transactions || []).some(t => t && t.date === today && t.type === 'expense');
      const noSpendTodayOn = !!(state.noSpendDates && state.noSpendDates[today]);
      const canClaimBudget = mKey < curMKey && loggedDaysInMonth >= 15 && exp <= budget && !(state.budgetRewardClaimed && state.budgetRewardClaimed[mKey]);
      const alreadyClaimedBudget = !!(state.budgetRewardClaimed && state.budgetRewardClaimed[mKey]);

      const initCat = activeCats[0] || '其他';
      const initCoolingAllowed = financeTypeInput === 'expense' && coolingCats.includes(initCat);

      root.innerHTML = `
        <div class="space-y-4">
          <!-- Top Bar: Crisp Framed 4-Tab Bar + Low-Key Utility Strip -->
          <div class="space-y-2">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="grid grid-cols-4 gap-1.5 sm:gap-2 w-full sm:w-auto sm:min-w-[360px]">
                <button data-fsub="record" onclick="setFinanceSubtab('record')" class="relative px-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentFinanceSubtab === 'record' ? 'bg-indigo-600/25 border-indigo-400/80 text-indigo-100 shadow-[0_0_14px_rgba(99,102,241,0.3)]' : 'bg-obsidian-950/85 border-slate-700/80 text-slate-400 hover:border-indigo-400/45 hover:text-slate-200'}">
                  <i data-lucide="receipt" class="w-3.5 h-3.5 shrink-0 ${currentFinanceSubtab === 'record' ? 'text-indigo-300' : 'text-slate-500'}"></i>
                  <span>記帳</span>
                </button>
                <button data-fsub="cooling" onclick="setFinanceSubtab('cooling')" class="relative px-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentFinanceSubtab === 'cooling' ? 'bg-cyan-600/25 border-cyan-400/80 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.28)]' : 'bg-obsidian-950/85 border-slate-700/80 text-slate-400 hover:border-cyan-400/45 hover:text-slate-200'}">
                  <i data-lucide="snowflake" class="w-3.5 h-3.5 shrink-0 ${currentFinanceSubtab === 'cooling' ? 'text-cyan-300' : 'text-slate-500'}"></i>
                  <span>冷卻</span>
                  ${activeCooling.length > 0 ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-tight ${readyCooling.length > 0 ? 'bg-amber-400 text-obsidian-950' : 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/40'}">${activeCooling.length}</span>` : ''}
                </button>
                <button data-fsub="budget" onclick="setFinanceSubtab('budget')" class="relative px-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentFinanceSubtab === 'budget' ? 'bg-amber-600/25 border-amber-400/80 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.25)]' : 'bg-obsidian-950/85 border-slate-700/80 text-slate-400 hover:border-amber-400/45 hover:text-slate-200'}">
                  <i data-lucide="wallet" class="w-3.5 h-3.5 shrink-0 ${currentFinanceSubtab === 'budget' ? 'text-amber-300' : 'text-slate-500'}"></i>
                  <span>預算</span>
                </button>
                <button onclick="setFinanceSubtab('analytics')" class="relative px-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentFinanceSubtab === 'analytics' ? 'bg-violet-600/25 border-violet-400/80 text-violet-100 shadow-[0_0_14px_rgba(167,139,250,0.28)]' : 'bg-obsidian-950/85 border-slate-700/80 text-slate-400 hover:border-violet-400/45 hover:text-slate-200'}">
                  <i data-lucide="bar-chart-3" class="w-3.5 h-3.5 shrink-0 ${currentFinanceSubtab === 'analytics' ? 'text-violet-300' : 'text-slate-500'}"></i>
                  <span>分析</span>
                </button>
              </div>
              <div class="flex items-center justify-end gap-1.5">
                <button onclick="openManageTxPresetsModal()" title="常用模板管理" class="px-2.5 py-1.5 rounded-lg bg-obsidian-900/90 hover:bg-slate-800 border border-slate-700/75 text-slate-300 hover:text-indigo-200 text-[11px] font-semibold flex items-center gap-1 transition">
                  <i data-lucide="bookmark" class="w-3 h-3 text-indigo-300"></i>
                  <span>模板</span>
                </button>
                <button id="btn-fin-cats" onclick="openManageFinanceCatsModal()" title="分類與冷卻設定" class="px-2.5 py-1.5 rounded-lg bg-obsidian-900/90 hover:bg-slate-800 border border-slate-700/75 text-slate-300 hover:text-cyan-200 text-[11px] font-semibold flex items-center gap-1 transition">
                  <i data-lucide="tags" class="w-3 h-3 text-cyan-300"></i>
                  <span>分類</span>
                </button>
                <button onclick="exportFinanceCSV()" title="匯出 CSV" class="px-2.5 py-1.5 rounded-lg bg-obsidian-900/90 hover:bg-slate-800 border border-slate-700/75 text-slate-300 hover:text-emerald-200 text-[11px] font-semibold flex items-center gap-1 transition">
                  <i data-lucide="download" class="w-3 h-3 text-emerald-300"></i>
                  <span>CSV</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Month Switcher & Summary Strip -->
          <div class="flex flex-wrap items-center justify-between gap-2 px-1">
            <div class="flex items-center gap-1.5">
              <button onclick="shiftFinanceMonth(-1)" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs">‹ 上月</button>
              <span class="text-sm font-extrabold text-white px-2">${mY} 年 ${String(mM).padStart(2, '0')} 月</span>
              <button onclick="shiftFinanceMonth(1)" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs">下月 ›</button>
              ${mKey !== curMKey ? `<button onclick="resetFinanceMonth()" class="px-2 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 text-xs ml-1">回本月</button>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-xs">
              <span class="px-2.5 py-1 rounded-lg bg-obsidian-900 border ${exp <= budget ? 'border-emerald-500/35 text-emerald-300' : 'border-rose-500/40 text-rose-300'} font-bold">🛡️ 預算守護 ${loggedDaysInMonth}/15天${exp <= budget ? ' (達標中)' : ' (已超支)'}</span>
              <span class="px-2.5 py-1 rounded-lg bg-obsidian-900 border border-amber-500/35 text-amber-300 font-bold">🔥 記帳連勝 ${fStreak.days} 天</span>
              ${!hasExpenseToday ? `<button type="button" onclick="toggleNoSpendToday()" class="px-2.5 py-1 rounded-lg border font-bold transition ${noSpendTodayOn ? 'bg-teal-500/25 border-teal-400/65 text-teal-200' : 'bg-obsidian-900 hover:bg-slate-800 border-teal-500/35 text-teal-300'}">🛡️ 今日零消費${noSpendTodayOn ? ' ✓' : ''}</button>` : ''}
            </div>
          </div>

          ${currentFinanceSubtab === 'record' ? `
            <!-- 4 KPI Cards -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div class="glass-card rounded-2xl p-3.5">
                <div class="flex justify-between text-[11px] text-slate-400"><span>${mM}月支出</span><button onclick="openBudgetModal()" class="text-amber-400">預算 ${budget.toLocaleString()} ✎</button></div>
                <div class="text-xl sm:text-2xl font-extrabold text-rose-400 mt-1">NT$ ${exp.toLocaleString()}</div>
                <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden"><div class="h-full ${pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-400'}" style="width:${pct}%"></div></div>
              </div>
              <div class="glass-card rounded-2xl p-3.5">
                <div class="text-[11px] text-slate-400">${mM}月收入</div>
                <div class="text-xl sm:text-2xl font-extrabold text-emerald-400 mt-1">NT$ ${inc.toLocaleString()}</div>
                <div class="text-[10px] text-slate-400 mt-2">儲蓄率 <strong class="text-cyan-300">${saveRate}%</strong></div>
              </div>
              <div class="glass-card rounded-2xl p-3.5">
                <div class="text-[11px] text-slate-400">${mM}月結餘</div>
                <div class="text-xl sm:text-2xl font-extrabold ${net >= 0 ? 'text-sky-300' : 'text-rose-400'} mt-1">NT$ ${net.toLocaleString()}</div>
                <div class="text-[10px] text-slate-400 mt-2">日均花費 NT$ ${dailyAvgExp.toLocaleString()}</div>
              </div>
              <div onclick="setFinanceSubtab('cooling')" class="glass-card rounded-2xl p-3.5 cursor-pointer border-cyan-500/35 hover:border-cyan-400/60">
                <div class="text-[11px] text-cyan-300">🧊 48H 冷卻區防線</div>
                <div class="text-xl sm:text-2xl font-extrabold text-cyan-200 mt-1">省 NT$ ${totalSavedCooling.toLocaleString()}</div>
                <div class="text-[10px] text-slate-400 mt-2">${readyCooling.length > 0 ? `<span class="text-amber-300 font-bold">⏰ ${readyCooling.length} 件待決定！</span>` : `冷卻中 ${activeCooling.length} 件`}</div>
              </div>
            </div>

            <!-- Quick Preset Bar -->
            ${presets.length > 0 ? `
              <div class="glass-card rounded-2xl p-3.5 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-white flex items-center gap-1.5"><i data-lucide="zap" class="w-3.5 h-3.5 text-amber-400"></i>常用快捷記帳（一鍵入帳）</span>
                  <button onclick="openManageTxPresetsModal()" class="text-[11px] text-indigo-300">編輯模板 ⚙</button>
                </div>
                <div class="flex flex-wrap gap-2">
                  ${presets.map(p => `
                    <button onclick="quickLogTxPreset('${p.id}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${p.type === 'income' ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/25' : 'bg-indigo-500/15 border-indigo-400/35 text-indigo-100 hover:bg-indigo-500/25'}">
                      ${p.type === 'income' ? '+' : '-'}${Number(p.amount).toLocaleString()} · ${esc(p.note || p.category)}
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <!-- Add Form + Transaction List -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div class="lg:col-span-5 glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div class="flex flex-wrap items-center gap-2">
                  <button type="button" onclick="openCaptureModal({ mode: 'receipt' })" class="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold transition">🧾 拍收據</button>
                  <button type="button" onclick="openCaptureModal({ mode: 'receipt', autoStartVoice: true })" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-bold transition">🎙️ 說記帳</button>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" onclick="setFinanceType('expense')" class="py-2 rounded-xl text-sm font-semibold border ${financeTypeInput === 'expense' ? 'bg-rose-500/20 border-rose-500/50 text-rose-300' : 'bg-obsidian-950 border-slate-800 text-slate-400'}">支出</button>
                  <button type="button" onclick="setFinanceType('income')" class="py-2 rounded-xl text-sm font-semibold border ${financeTypeInput === 'income' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-obsidian-950 border-slate-800 text-slate-400'}">收入</button>
                </div>
                <form onsubmit="addTransaction(event)" class="space-y-3">
                  <div class="grid grid-cols-2 gap-2.5">
                    <div>
                      <label class="text-[11px] text-slate-400">金額 (NT$)</label>
                      <input id="tx-amount" type="number" min="1" required placeholder="輸入金額" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-white text-sm" />
                    </div>
                    <div>
                      <label class="text-[11px] text-slate-400">分類</label>
                      <select id="tx-cat" onchange="onFinanceCatChange()" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-white text-sm">
                        ${activeCats.map(c => `<option value="${esc(c)}">${esc(c)}${financeTypeInput === 'expense' && coolingCats.includes(c) ? ' 🧊' : ''}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-2.5">
                    <div>
                      <label class="text-[11px] text-slate-400">付款方式</label>
                      <select id="tx-pay" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-white text-sm">
                        <option>行動支付</option><option>信用卡</option><option>現金</option><option>轉帳</option>
                      </select>
                    </div>
                    <div>
                      <label class="text-[11px] text-slate-400">日期</label>
                      <input id="tx-date" type="date" value="${today}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-white text-sm" />
                    </div>
                  </div>
                  <div>
                    <label class="text-[11px] text-slate-400">品項／備註</label>
                    <input id="tx-note" type="text" placeholder="買了什麼或收入來源？" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-white text-sm" />
                  </div>
                  <div class="flex flex-col sm:flex-row gap-2 pt-1">
                    <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm">立即記帳</button>
                    <button id="tx-cooling-btn" type="button" onclick="addFormItemToCooling()" class="${initCoolingAllowed ? '' : 'hidden'} flex-1 py-2.5 rounded-xl bg-cyan-600/90 hover:bg-cyan-500 border border-cyan-300/40 text-white font-semibold text-sm">🧊 加入 48H 冷卻區</button>
                  </div>
                  <div class="flex items-center justify-end text-[11px] text-slate-400">記帳與冷卻規則${infoTipBtn('finance_record')}</div>
                </form>
              </div>

              <!-- Transactions List with Filters -->
              <div class="lg:col-span-7 glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <button onclick="financeListScope='today'; renderCurrentView();" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${financeListScope === 'today' ? 'bg-indigo-600 text-white' : 'bg-obsidian-950 border border-slate-800 text-slate-400'}">今日</button>
                    <button onclick="financeListScope='month'; renderCurrentView();" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${financeListScope === 'month' ? 'bg-indigo-600 text-white' : 'bg-obsidian-950 border border-slate-800 text-slate-400'}">本月明細 (${mTx.length})</button>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <select onchange="financeFilterType=this.value; renderCurrentView();" class="px-2 py-1 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-slate-200">
                      <option value="all" ${financeFilterType === 'all' ? 'selected' : ''}>全部收支</option>
                      <option value="expense" ${financeFilterType === 'expense' ? 'selected' : ''}>僅支出</option>
                      <option value="income" ${financeFilterType === 'income' ? 'selected' : ''}>僅收入</option>
                    </select>
                    <select onchange="financeFilterCat=this.value; renderCurrentView();" class="px-2 py-1 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-slate-200">
                      <option value="全部">全部分類</option>
                      ${[...new Set([...expCats, ...incCats])].map(c => `<option value="${esc(c)}" ${financeFilterCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <input type="text" value="${esc(financeSearchQuery)}" oninput="financeSearchQuery=this.value; renderCurrentView();" placeholder="搜尋備註、分類或付款方式..." class="w-full px-3 py-1.5 rounded-xl bg-obsidian-950 border border-slate-800 text-xs text-white" />
                <div class="space-y-2 max-h-80 overflow-y-auto">
                  ${filteredTx.length === 0 ? `<div class="text-xs text-slate-500 text-center py-8">無符合條件的收支紀錄</div>` : filteredTx.slice(0, 60).map(t => `
                    <div class="flex justify-between items-center gap-2 p-2.5 rounded-xl bg-obsidian-950/80 border border-slate-800 text-xs">
                      <div class="min-w-0 space-y-0.5">
                        <div class="flex flex-wrap items-center gap-1.5">
                          <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px]">${esc(t.category)}</span>
                          <span class="text-slate-100 font-medium truncate">${esc(t.note || t.category)}</span>
                          ${t.pay ? `<span class="text-[10px] text-slate-500">${esc(t.pay)}</span>` : ''}
                        </div>
                        <div class="text-[10px] text-slate-500">${esc(t.date)}</div>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <span class="font-bold text-sm ${t.type === 'income' ? 'text-emerald-400' : 'text-rose-300'}">${t.type === 'income' ? '+' : '-'}${Number(t.amount).toLocaleString()}</span>
                        <button onclick="openEditTxModal('${t.id}')" class="p-1 text-slate-400 hover:text-cyan-300" title="編輯">✎</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

          ` : currentFinanceSubtab === 'cooling' ? `
            <!-- 48H Impulse-Buy Cooling Zone -->
            <div class="grid grid-cols-3 gap-3">
              <div class="glass-card rounded-2xl p-3.5 text-center border-cyan-500/35">
                <div class="text-[11px] text-slate-400">冷卻中物品</div>
                <div class="text-xl font-extrabold text-cyan-300 mt-0.5">${activeCooling.length} 件</div>
                <div class="text-[10px] text-slate-400 mt-0.5">總額 NT$ ${activeCoolingTotal.toLocaleString()}</div>
              </div>
              <div class="glass-card rounded-2xl p-3.5 text-center border-emerald-500/35">
                <div class="text-[11px] text-slate-400">成功忍住省下</div>
                <div class="text-xl font-extrabold text-emerald-400 mt-0.5">NT$ ${totalSavedCooling.toLocaleString()}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">共擋下 ${abandonedCooling.length} 次衝動</div>
              </div>
              <div class="glass-card rounded-2xl p-3.5 text-center">
                <div class="text-[11px] text-slate-400">深思後購入</div>
                <div class="text-xl font-extrabold text-amber-300 mt-0.5">${purchasedCooling.length} 次</div>
                <div class="text-[10px] text-slate-400 mt-0.5">理性確認真正需求</div>
              </div>
            </div>

            <!-- Direct Add to Cooling Zone -->
            <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-3 border-cyan-500/30">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-bold text-white text-sm flex items-center gap-1.5"><span>🧊</span>48H 衝動冷卻區${infoTipBtn('finance_cooling')}</h3>
                </div>
                <button onclick="openManageFinanceCatsModal()" class="text-xs text-cyan-300">設定哪些類別顯示冷卻按鈕 ⚙</button>
              </div>
              <form onsubmit="addDirectCoolingItem(event)" class="grid grid-cols-12 gap-2">
                <input id="cool-name" type="text" required placeholder="想買什麼？（例：新耳機、聯名外套）" class="col-span-12 sm:col-span-4 min-w-0 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                <input id="cool-amount" type="number" min="1" required placeholder="金額 NT$" class="col-span-5 sm:col-span-2 min-w-0 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                <select id="cool-cat" class="col-span-7 sm:col-span-3 min-w-0 px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white">
                  ${expCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
                </select>
                <button type="submit" class="col-span-12 sm:col-span-3 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold">🧊 鎖定 48 小時</button>
              </form>
            </div>

            <!-- Active Cooling Items -->
            <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
              <h3 class="font-bold text-white text-sm">冷卻倒數中／待決定清單（${activeCooling.length}）</h3>
              ${activeCooling.length === 0 ? `<div class="text-xs text-slate-500 text-center py-8">目前冷卻區空空的，下次心動想亂買時記得先丟進來冷凍 48 小時！</div>` : `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  ${activeCooling.map(item => {
                    const now = Date.now();
                    const unlocked = now >= Number(item.unlockAt || 0);
                    const elapsedPct = Math.min(100, Math.max(0, Math.round(((now - Number(item.createdAt || now)) / (48 * 3600 * 1000)) * 100)));
                    return `
                      <div class="p-4 rounded-xl bg-obsidian-950/90 border ${unlocked ? 'border-amber-400/60 shadow-[0_0_16px_rgba(251,191,36,0.15)]' : 'border-cyan-500/35'} space-y-2.5">
                        <div class="flex items-start justify-between gap-2">
                          <div>
                            <div class="flex items-center gap-2 flex-wrap">
                              <span class="font-bold text-white text-sm">${esc(item.name)}</span>
                              <span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">${esc(item.category)}</span>
                            </div>
                            <div class="text-base font-extrabold text-cyan-300 mt-0.5">NT$ ${Number(item.amount).toLocaleString()}</div>
                          </div>
                          <button onclick="openEditCoolingModal('${item.id}')" class="text-slate-500 hover:text-cyan-300 text-xs p-1" title="編輯">✎</button>
                        </div>
                        <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div class="h-full rounded-full ${unlocked ? 'bg-amber-400' : 'bg-gradient-to-r from-cyan-500 to-sky-300'}" style="width:${elapsedPct}%"></div>
                        </div>
                        <div class="flex items-center justify-between text-[11px]">
                          <span data-cool-unlock="${item.unlockAt}" data-cool-locked="${unlocked ? '0' : '1'}" class="font-mono font-bold ${unlocked ? 'text-amber-300' : 'text-cyan-300'}">${formatCoolingCountdown(item.unlockAt)}</span>
                          <span class="text-slate-500">${elapsedPct}%</span>
                        </div>
                        ${unlocked ? `
                          <div class="grid grid-cols-2 gap-2 pt-1">
                            <button onclick="decideCoolingItem('${item.id}', 'abandoned')" class="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">🛡️ 忍住不買！</button>
                            <button onclick="decideCoolingItem('${item.id}', 'purchased')" class="py-2 rounded-xl bg-amber-600 text-white text-xs font-bold">🛍️ 確認購買記帳</button>
                          </div>
                        ` : `
                          <div class="flex items-center justify-between gap-2 pt-1">
                            <span class="text-[11px] text-slate-400">🔒 冷卻鎖定中</span>
                            ${state.settings && state.settings.testerMode ? `<button onclick="fastForwardCoolingItem('${item.id}')" class="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-bold">⏩ 測試解鎖</button>` : ''}
                          </div>
                        `}
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>

            <!-- Cooling History -->
            ${(abandonedCooling.length + purchasedCooling.length) > 0 ? `
              <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-2.5">
                <h3 class="font-bold text-white text-sm">冷卻區決策紀錄</h3>
                <div class="space-y-1.5 max-h-56 overflow-y-auto">
                  ${coolingAll.filter(c => c.status !== 'cooling').slice(0, 25).map(item => `
                    <div class="flex justify-between items-center p-2.5 rounded-xl bg-obsidian-950/75 border border-slate-800 text-xs">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'abandoned' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">${item.status === 'abandoned' ? '🛡️ 忍住省下' : '🛍️ 理性購入'}</span>
                        <span class="text-slate-100">${esc(item.name)}</span>
                        <span class="text-slate-500 text-[10px]">${esc(item.category)}</span>
                      </div>
                      <span class="font-bold ${item.status === 'abandoned' ? 'text-emerald-400' : 'text-amber-300'}">NT$ ${Number(item.amount).toLocaleString()}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

          ` : currentFinanceSubtab === 'budget' ? `
            <!-- Budget & Auto-Recurring Sub-tab -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <!-- Total & Category Budgets (Button-Driven) -->
              <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-3.5">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="font-bold text-white text-sm flex items-center">每月預算管理${infoTipBtn('finance_budget')}</h3>
                  ${alreadyClaimedBudget ? `<span class="text-emerald-400 text-xs font-bold">守預算大獎已領 ✓</span>` : ''}
                </div>
                <div class="p-3.5 rounded-xl bg-obsidian-950/85 border border-slate-800 space-y-2">
                  <div class="flex justify-between text-xs">
                    <span class="text-slate-300">${mM}月總預算使用率</span>
                    <span class="font-bold ${pct >= 90 ? 'text-rose-400' : 'text-emerald-300'}">NT$ ${exp.toLocaleString()} / ${budget.toLocaleString()} (${pct}%)</span>
                  </div>
                  <div class="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full ${pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-400'}" style="width:${pct}%"></div></div>
                  <div class="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                    <span>本月已記帳 ${loggedDaysInMonth} 天</span>
                    <span>已設 ${Object.keys(catBudgets).filter(k => Number(catBudgets[k]) > 0).length} 個分類上限</span>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                  <button onclick="openBudgetModal()" class="py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 transition">
                    <span>🎯</span><span>每月總預算</span>
                  </button>
                  <button onclick="openManageCategoryBudgetsModal('${mKey}')" class="py-2.5 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 transition">
                    <span>📊</span><span>分類上限設定</span>
                  </button>
                </div>
                ${Object.keys(catBudgets).filter(k => Number(catBudgets[k]) > 0).length > 0 ? `
                  <div class="space-y-1.5 pt-1">
                    ${Object.keys(catBudgets).filter(k => Number(catBudgets[k]) > 0).map(c => {
                      const spent = mTx.filter(t => t.type === 'expense' && t.category === c).reduce((a, b) => a + Number(b.amount || 0), 0);
                      const lim = Number(catBudgets[c]);
                      const cpct = Math.min(100, Math.round((spent / lim) * 100));
                      return `
                        <div class="flex items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-obsidian-950/60 border border-slate-800/80">
                          <span class="text-slate-200 font-medium shrink-0">${esc(c)}</span>
                          <div class="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden mx-1"><div class="h-full ${cpct >= 100 ? 'bg-rose-500' : cpct >= 80 ? 'bg-amber-400' : 'bg-cyan-400'}" style="width:${cpct}%"></div></div>
                          <span class="font-mono shrink-0 ${spent > lim ? 'text-rose-400 font-bold' : 'text-slate-300'}">${spent.toLocaleString()} / ${lim.toLocaleString()}</span>
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </div>

              <!-- Auto-Fill Recurring Templates -->
              <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="font-bold text-white text-sm flex items-center">固定收支（自動填入）${infoTipBtn('finance_budget')}</h3>
                  <button onclick="openRecurringTxModal()" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">+ 新增固定項</button>
                </div>
                <div class="space-y-2 max-h-80 overflow-y-auto">
                  ${recurring.length === 0 ? `<div class="text-xs text-slate-500 text-center py-6">尚無固定收支，點擊右上方新增並設定自動週期</div>` : recurring.map(r => `
                    <div class="flex justify-between items-center gap-2 p-2.5 rounded-xl bg-obsidian-950/80 border border-slate-800 text-xs">
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">${esc(r.category)}</span>
                          <span class="text-slate-100 font-semibold truncate">${esc(r.note || r.category)}</span>
                        </div>
                        <div class="flex items-center gap-1.5 mt-1">
                          <span class="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono">${formatRecurringCycleLabel(r)}</span>
                          <button onclick="toggleRecurringAutoFill('${r.id}')" class="px-1.5 py-0.5 rounded text-[10px] font-bold border transition ${r.autoFill !== false ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-slate-800 border-slate-700 text-slate-500'}">${r.autoFill !== false ? '自動 ON' : '已暫停'}</button>
                        </div>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <span class="font-bold font-mono ${r.type === 'income' ? 'text-emerald-400' : 'text-rose-300'}">${r.type === 'income' ? '+' : '-'}${Number(r.amount).toLocaleString()}</span>
                        <button onclick="openRecurringTxModal('${r.id}')" class="p-1 text-slate-400 hover:text-cyan-300" title="編輯">✎</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

          ` : `
            <!-- Finance Analytics Sub-tab -->
            <div class="space-y-4">
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="glass-card rounded-2xl p-3.5 text-center">
                  <div class="text-[11px] text-slate-400">本月日均支出</div>
                  <div class="text-lg font-extrabold text-amber-300 mt-0.5">NT$ ${dailyAvgExp.toLocaleString()}</div>
                </div>
                <div class="glass-card rounded-2xl p-3.5 text-center">
                  <div class="text-[11px] text-slate-400">月底預估總支出</div>
                  <div class="text-lg font-extrabold ${projectedExp > budget ? 'text-rose-400' : 'text-emerald-400'} mt-0.5">NT$ ${projectedExp.toLocaleString()}</div>
                </div>
                <div class="glass-card rounded-2xl p-3.5 text-center">
                  <div class="text-[11px] text-slate-400">本月儲蓄率</div>
                  <div class="text-lg font-extrabold text-cyan-300 mt-0.5">${saveRate}%</div>
                </div>
                <div class="glass-card rounded-2xl p-3.5 text-center">
                  <div class="text-[11px] text-slate-400">冷卻區累計省下</div>
                  <div class="text-lg font-extrabold text-emerald-400 mt-0.5">NT$ ${totalSavedCooling.toLocaleString()}</div>
                </div>
              </div>

              <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div class="glass-card rounded-2xl p-4 sm:p-5">
                  <h3 class="font-bold text-white text-sm mb-2">${mM}月支出分類占比</h3>
                  <div class="relative h-60"><canvas id="finance-pie-chart"></canvas></div>
                </div>
                <div class="glass-card rounded-2xl p-4 sm:p-5">
                  <h3 class="font-bold text-white text-sm mb-2">${mM}月每日支出 vs 每日平均預算線</h3>
                  <div class="relative h-60"><canvas id="finance-daily-chart"></canvas></div>
                </div>
              </div>

              <div class="glass-card rounded-2xl p-4 sm:p-5">
                <h3 class="font-bold text-white text-sm mb-2">近 6 個月收入、支出與結餘趨勢</h3>
                <div class="relative h-64"><canvas id="finance-6m-chart"></canvas></div>
              </div>
            </div>
          `}
        </div>
      `;

      if (currentFinanceSubtab === 'analytics') {
        renderFinanceAnalyticsCharts(mKey, daysInMonth, budget);
      }
    }

    function renderFinanceAnalyticsCharts(mKey, daysInMonth, budget) {
      if (typeof Chart === 'undefined') return;
      const mTx = state.transactions.filter(t => t.date && t.date.startsWith(mKey));
      const gridCol = 'rgba(148,163,184,0.12)';
      const tickCol = '#94a3b8';

      // 1. Category Doughnut
      const pieCtx = document.getElementById('finance-pie-chart');
      if (pieCtx) {
        const map = {};
        mTx.filter(t => t.type === 'expense').forEach(t => map[t.category] = (map[t.category] || 0) + Number(t.amount || 0));
        const labels = Object.keys(map).length ? Object.keys(map) : ['尚無支出'];
        const data = Object.values(map).length ? Object.values(map) : [1];
        chartInstances.fin_pie = new Chart(pieCtx, {
          type: 'doughnut',
          data: { labels, datasets: [{ data, backgroundColor: labels[0] === '尚無支出' ? ['#1E293B'] : ['#22D3EE', '#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#A855F7', '#14B8A6', '#FB7185', '#64748B'], borderColor: '#0A0F1D', borderWidth: 2 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'right', labels: { color: '#CBD5E1', boxWidth: 11, font: { size: 11 } } } } }
        });
      }

      // 2. Daily Expense Bar + Daily Budget Line
      const dayCtx = document.getElementById('finance-daily-chart');
      if (dayCtx) {
        const labels = [], vals = [];
        const dailyLimit = Math.round(budget / Math.max(1, daysInMonth));
        for (let d = 1; d <= daysInMonth; d++) {
          const ds = `${mKey}-${String(d).padStart(2, '0')}`;
          labels.push(`${d}日`);
          vals.push(mTx.filter(t => t.type === 'expense' && t.date === ds).reduce((a, b) => a + Number(b.amount || 0), 0));
        }
        chartInstances.fin_daily = new Chart(dayCtx, {
          type: 'bar',
          data: {
            labels,
            datasets: [
              { label: '當日支出', data: vals, backgroundColor: vals.map(v => v > dailyLimit * 1.5 ? 'rgba(244,63,94,0.8)' : 'rgba(99,102,241,0.75)'), borderRadius: 4 },
              { label: '日均預算', data: labels.map(() => dailyLimit), type: 'line', borderColor: '#fbbf24', borderDash: [5, 4], borderWidth: 2, pointRadius: 0, fill: false }
            ]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } }, scales: { x: { ticks: { color: tickCol, font: { size: 9 } }, grid: { display: false } }, y: { ticks: { color: tickCol, font: { size: 10 } }, grid: { color: gridCol } } } }
        });
      }

      // 3. Last 6 Months Income vs Expense + Net Line
      const m6Ctx = document.getElementById('finance-6m-chart');
      if (m6Ctx) {
        const [y, m] = mKey.split('-').map(Number);
        const months = [];
        for (let i = 5; i >= 0; i--) {
          const dt = new Date(y, m - 1 - i, 1);
          months.push(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
        }
        const incArr = months.map(mk => state.transactions.filter(t => t.type === 'income' && t.date && t.date.startsWith(mk)).reduce((a, b) => a + Number(b.amount || 0), 0));
        const expArr = months.map(mk => state.transactions.filter(t => t.type === 'expense' && t.date && t.date.startsWith(mk)).reduce((a, b) => a + Number(b.amount || 0), 0));
        const netArr = months.map((_, i) => incArr[i] - expArr[i]);
        chartInstances.fin_6m = new Chart(m6Ctx, {
          type: 'bar',
          data: {
            labels: months,
            datasets: [
              { label: '收入', data: incArr, backgroundColor: 'rgba(16,185,129,0.75)', borderRadius: 5 },
              { label: '支出', data: expArr, backgroundColor: 'rgba(244,63,94,0.75)', borderRadius: 5 },
              { label: '淨結餘', data: netArr, type: 'line', borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.15)', borderWidth: 2.5, tension: 0.25, pointRadius: 3 }
            ]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } }, scales: { x: { ticks: { color: tickCol, font: { size: 10 } }, grid: { display: false } }, y: { ticks: { color: tickCol, font: { size: 10 } }, grid: { color: gridCol } } } }
        });
      }
    }

    function isDietRelatedFinanceCat(cat) {
      if (!cat) return false;
      return /餐飲|飲食|食物|外食|早餐|午餐|晚餐|宵夜|點心|飲料|咖啡|聚餐|吃|food|meal|diet/i.test(String(cat));
    }
    function getDefaultMealTypeByTime(opts) {
      const list = Array.isArray(opts) && opts.length ? opts : ['早餐', '午餐', '晚餐', '點心'];
      const hr = new Date().getHours();
      const pick = (kw) => list.find(x => x.includes(kw));
      if (hr < 10) return pick('早') || list[0];
      if (hr < 15) return pick('午') || list[0];
      if (hr < 21) return pick('晚') || list[0];
      return pick('點心') || pick('宵') || list[list.length - 1];
    }
    let _txDietCandidate = null;
    function openTxToDietConfirmModal({ name, category, amount }) {
      const mealName = (name || '').trim() || category || '餐飲';
      _txDietCandidate = { name: mealName, category, amount };
      openModal(`
        <div class="space-y-3.5 text-center py-1">
          <div class="text-3xl">🍱</div>
          <div>
            <h3 class="text-lg font-extrabold text-white">要加入「飲食紀錄」嗎？</h3>
            <p class="text-xs text-slate-300 mt-1.5 leading-relaxed">
              剛剛記帳了 <strong class="text-emerald-300">「${esc(mealName)}」</strong>（NT$ ${Number(amount || 0).toLocaleString()}）<br>
              點「是」會自動跳轉到飲食板塊並帶入名稱，只需補填熱量與蛋白質即可！
            </p>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" onclick="_txDietCandidate=null; closeModal()" class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold">不用了</button>
            <button type="button" onclick="confirmTxToDietRedirect()" class="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold">是，加入飲食紀錄</button>
          </div>
        </div>
      `);
    }
    function confirmTxToDietRedirect() {
      const cand = _txDietCandidate;
      _txDietCandidate = null;
      closeModal();
      if (!cand) return;
      const mealTypes = typeof getMealTypes === 'function' ? getMealTypes() : ['早餐', '午餐', '晚餐', '點心'];
      const defType = getDefaultMealTypeByTime(mealTypes);
      currentHealthSubtab = 'water_diet';
      switchTab('health');
      setTimeout(() => {
        const typeEl = document.getElementById('meal-type');
        const contentEl = document.getElementById('meal-content');
        const calEl = document.getElementById('meal-cal');
        if (typeEl && mealTypes.includes(defType)) typeEl.value = defType;
        if (contentEl) contentEl.value = cand.name;
        if (calEl) {
          calEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          calEl.focus();
        }
        showToast(`已帶入「${cand.name}」，請填入熱量與蛋白質後點擊「記錄飲食」`, 'info');
      }, 60);
    }
    function setFinanceType(t) { financeTypeInput = t; renderCurrentView(); }
    function onFinanceCatChange() {
      const sel = document.getElementById('tx-cat');
      const btn = document.getElementById('tx-cooling-btn');
      if (!sel || !btn) return;
      const allow = financeTypeInput === 'expense' && (state.coolingEnabledCats || []).includes(sel.value);
      btn.classList.toggle('hidden', !allow);
    }

    function grantBalancedTxReward(amount, label) {
      const today = getTodayStr();
      if (!state.txRewardTracker) state.txRewardTracker = {};
      if (!state.txRewardTracker[today]) state.txRewardTracker[today] = { count: 0, firstWea: false };
      const tr = state.txRewardTracker[today];
      const weaGain = tr.firstWea ? 0 : 1;
      tr.firstWea = true;
      grantDisciplineExp(5, 'tx', 3);
      if (tr.count < 5) {
        tr.count += 1;
        grantLifeReward({ gold: 25, mana: 5, stat: 'wea', statGain: weaGain, reason: label || `記帳 NT$${amount}` });
      } else {
        saveState();
        showToast('已記錄收支（今日 5 筆記帳獎勵上限已領滿）');
      }
      checkFinanceStreakMilestones();
    }

    function toggleNoSpendToday() {
      const today = getTodayStr();
      if (!state.noSpendDates || typeof state.noSpendDates !== 'object') state.noSpendDates = {};
      if (!state.noSpendRewarded || typeof state.noSpendRewarded !== 'object') state.noSpendRewarded = {};
      const hasExpenseToday = (state.transactions || []).some(t => t && t.date === today && t.type === 'expense');
      if (hasExpenseToday) {
        showToast('今日已有支出紀錄，無法標記為零消費日！', 'info');
        return;
      }
      if (state.noSpendDates[today]) {
        delete state.noSpendDates[today];
        saveState();
        renderCurrentView();
        showToast('已取消「今日零消費」標記', 'info');
        return;
      }
      state.noSpendDates[today] = true;
      if (typeof playSfx === 'function') playSfx('habit');
      if (!state.noSpendRewarded[today]) {
        state.noSpendRewarded[today] = true;
        grantBalancedTxReward(0, '今日零消費自律打卡');
      } else {
        saveState();
        checkFinanceStreakMilestones();
        showToast('🛡️ 已標記為「今日零消費」（連勝已延續）', 'success');
      }
      renderCurrentView();
    }

    function addTransaction(e) {
      e.preventDefault();
      const a = Number(document.getElementById('tx-amount').value); if (!a || a <= 0) return;
      const date = document.getElementById('tx-date').value || getTodayStr();
      const today = getTodayStr();
      const category = document.getElementById('tx-cat').value;
      const pay = document.getElementById('tx-pay') ? document.getElementById('tx-pay').value : '行動支付';
      const note = document.getElementById('tx-note').value.trim();
      state.transactions.unshift({ id: uid('tx'), date, type: financeTypeInput, category, amount: a, pay, note });
      if (financeTypeInput === 'expense' && date === today && state.noSpendDates && state.noSpendDates[today]) {
        delete state.noSpendDates[today];
        showToast('今日已新增支出，已自動解除「今日零消費」標記', 'info');
      }
      grantBalancedTxReward(a, `記帳：${note || category} NT$${a}`);
      renderCurrentView();
      if (financeTypeInput === 'expense' && isDietRelatedFinanceCat(category)) {
        openTxToDietConfirmModal({ name: note || category, category, amount: a });
      }
    }
    function deleteTransaction(id) { state.transactions = state.transactions.filter(t => t.id !== id); saveState(); renderCurrentView(); }

    function openEditTxModal(id) {
      const t = state.transactions.find(x => x.id === id); if (!t) return;
      const cats = (state.financeCategories && state.financeCategories[t.type]) || ['餐飲', '其他'];
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">編輯收支紀錄</h3>
        <form onsubmit="saveEditedTx(event, '${id}')" class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <input id="etx-amt" type="number" min="1" required value="${t.amount}" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
            <select id="etx-cat" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">${cats.map(c => `<option value="${esc(c)}" ${t.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <select id="etx-pay" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">${['行動支付', '信用卡', '現金', '轉帳'].map(p => `<option ${t.pay === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
            <input id="etx-date" type="date" value="${t.date}" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          </div>
          <input id="etx-note" type="text" value="${esc(t.note || '')}" placeholder="備註" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          <div class="flex gap-2">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">儲存修改</button>
          </div>
        </form>
        <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-500">需移除這筆收支紀錄？</span>
          <div id="etx-del-wrap">
            <button type="button" onclick="showTwoStepDelete('etx-del-wrap', 'confirmDeleteTxFromModal', 'openEditTxModal', '${esc(id)}', '確定刪除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">刪除紀錄</button>
          </div>
        </div>
      `);
    }
    function confirmDeleteTxFromModal(id) { deleteTransaction(id); closeModal(); showToast('已刪除收支紀錄', 'info'); }
    function saveEditedTx(e, id) {
      e.preventDefault();
      const t = state.transactions.find(x => x.id === id); if (!t) return;
      t.amount = Math.max(1, Number(document.getElementById('etx-amt').value) || t.amount);
      t.category = document.getElementById('etx-cat').value;
      t.pay = document.getElementById('etx-pay').value;
      t.date = document.getElementById('etx-date').value || t.date;
      t.note = document.getElementById('etx-note').value.trim();
      saveState(); closeModal(); renderCurrentView();
    }

    // ---- 48H Cooling Zone Handlers ----
    function pushCoolingItem(name, category, amount) {
      const now = Date.now();
      const today = getTodayStr();
      if (!Array.isArray(state.coolingItems)) state.coolingItems = [];
      state.coolingItems.unshift({
        id: uid('cool'),
        name: name || category,
        category,
        amount: Math.max(1, Number(amount) || 0),
        createdAt: now,
        createdDate: today,
        unlockAt: now + 48 * 3600 * 1000,
        status: 'cooling',
        decidedAt: null
      });
      if (!state.coolingAddTracker) state.coolingAddTracker = {};
      const cnt = state.coolingAddTracker[today] || 0;
      if (cnt < 2) {
        state.coolingAddTracker[today] = cnt + 1;
        const goldRaw = Math.max(20, safeMulCap(calcIdleGoldPerMin(), 10, 1e292));
        const gold = goldRaw < 1e15 ? Math.round(goldRaw) : goldRaw;
        state.game.gold = safeClampNum((state.game.gold || 0) + gold, 1e292);
        state.game.mana = Math.min(getMaxMana(), (state.game.mana || 0) + 15);
        grantDisciplineExp(5, 'cool_add', 2);
        state.activityLog.unshift({ id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5), reason: `🧊 加入 48H 冷卻區：${name || category}`, gold, chests: 0, relics: 0 });
        showToast(`🧊 已鎖定 48 小時冷靜！獲得自律小獎 +${fmtNum(gold)} 金幣`);
      } else {
        showToast(`🧊 已鎖定「${name || category}」48 小時（今日加入冷卻獎 2 次已領滿）`);
      }
      saveState();
      renderCurrentView();
    }
    function addFormItemToCooling() {
      const amt = Number(document.getElementById('tx-amount').value);
      const cat = document.getElementById('tx-cat').value;
      const note = document.getElementById('tx-note').value.trim();
      if (!amt || amt <= 0) { showToast('請先輸入金額再加入冷卻區！'); return; }
      pushCoolingItem(note || `${cat}商品`, cat, amt);
    }
    function addDirectCoolingItem(e) {
      e.preventDefault();
      const name = document.getElementById('cool-name').value.trim();
      const amt = Number(document.getElementById('cool-amount').value);
      const cat = document.getElementById('cool-cat').value;
      if (!name || !amt || amt <= 0) return;
      pushCoolingItem(name, cat, amt);
    }
    function fastForwardCoolingItem(id) {
      const it = (state.coolingItems || []).find(x => x.id === id); if (!it) return;
      it.unlockAt = Date.now() - 1000;
      saveState();
      renderCurrentView();
    }
    function decideCoolingItem(id, decision) {
      const it = (state.coolingItems || []).find(x => x.id === id);
      if (!it || it.status !== 'cooling') return;
      if (Date.now() < Number(it.unlockAt || 0)) { showToast('尚未滿 48 小時冷卻期，請再冷靜一下！'); return; }
      const today = getTodayStr();
      it.status = decision;
      it.decidedAt = Date.now();
      it.decidedDate = today;
      const idlePerMin = calcIdleGoldPerMin();
      if (decision === 'abandoned') {
        const goldRaw = Math.max(60, safeMulCap(idlePerMin, 25, 1e292));
        const gold = goldRaw < 1e15 ? Math.round(goldRaw) : goldRaw;
        state.game.gold = safeClampNum(state.game.gold + gold, 1e292);
        state.game.apEarned = (state.game.apEarned || 0) + 1;
        addLifeBuff({ furyMins: 45, furyMult: 4.0, goldRushMins: 45, resetSkills: true });
        grantDisciplineExp(30, 'cool_abandoned', 10);
        const _lbCool = getLifeBuffSummary();
        state.activityLog.unshift({ id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5), reason: `🛡️ 48H 冷卻成功忍住不買「${it.name}」省下 NT$${Number(it.amount).toLocaleString()}（+1 AP · 45分狂暴${fmtMultCompact(_lbCool.furyMult)}＆黃金${fmtMultCompact(_lbCool.goldRushMult)}）`, gold, chests: 0, relics: 0 });
        if (typeof launchConfetti === 'function') launchConfetti();
        showToast(`🛡️ 漂亮！忍住不買省下 NT$${Number(it.amount).toLocaleString()}，+${fmtNum(gold)} 金幣、+1 AP · 45分狂暴${fmtMultCompact(_lbCool.furyMult)}＆黃金${fmtMultCompact(_lbCool.goldRushMult)}＋滿魔零CD！`, 'gold');
      } else {
        state.transactions.unshift({ id: uid('tx'), date: today, type: 'expense', category: it.category, amount: it.amount, pay: '行動支付', note: `${it.name}（48H冷卻確認購入）` });
        if (state.noSpendDates && state.noSpendDates[today]) delete state.noSpendDates[today];
        const goldRaw = Math.max(40, safeMulCap(idlePerMin, 15, 1e292));
        const gold = goldRaw < 1e15 ? Math.round(goldRaw) : goldRaw;
        state.game.gold = safeClampNum(state.game.gold + gold, 1e292);
        state.game.apEarned = (state.game.apEarned || 0) + 1;
        grantDisciplineExp(15, 'cool_purchased', 10);
        state.activityLog.unshift({ id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5), reason: `🛍️ 48H 冷卻後理性購入「${it.name}」（+1 AP）`, gold, chests: 0, relics: 0 });
        showToast(`🛍️ 經過 48 小時深思後確認購入並已記帳！獲得理性決策獎 +${fmtNum(gold)} 金幣、+1 AP`);
      }
      checkAchievements(true);
      saveState();
      renderCurrentView();
    }
    function deleteCoolingItem(id) { state.coolingItems = (state.coolingItems || []).filter(x => x.id !== id); saveState(); renderCurrentView(); }
    function openEditCoolingModal(id) {
      const it = (state.coolingItems || []).find(x => x.id === id);
      if (!it) return;
      const cats = (state.financeCategories && state.financeCategories.expense) || ['餐飲', '購物', '其他'];
      const opts = cats.includes(it.category) ? cats : [it.category, ...cats];
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">編輯冷卻區項目</h3>
        <form onsubmit="saveEditedCooling(event, '${id}')" class="space-y-3">
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">商品名稱</label>
            <input id="ecool-name" type="text" required value="${esc(it.name || '')}" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">分類</label>
              <select id="ecool-cat" class="w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white">${opts.map(c => `<option value="${esc(c)}" ${it.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
            </div>
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">金額 (NT$)</label>
              <input id="ecool-amt" type="number" min="1" required value="${it.amount || 1}" class="w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            </div>
          </div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 text-white font-semibold text-sm">儲存變更</button>
            <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
          </div>
        </form>
        <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-500">需移除這個冷卻項目？</span>
          <div id="ecool-del-wrap">
            <button type="button" onclick="showTwoStepDelete('ecool-del-wrap', 'confirmDeleteCoolingFromModal', 'openEditCoolingModal', '${esc(id)}', '確定移除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">移除項目</button>
          </div>
        </div>
      `);
    }
    function confirmDeleteCoolingFromModal(id) { deleteCoolingItem(id); closeModal(); showToast('已移除冷卻項目', 'info'); }
    function saveEditedCooling(e, id) {
      e.preventDefault();
      const it = (state.coolingItems || []).find(x => x.id === id);
      if (!it) return;
      const name = (document.getElementById('ecool-name').value || '').trim();
      const amt = Math.max(1, Number(document.getElementById('ecool-amt').value) || 0);
      if (!name || !amt) return;
      it.name = name;
      it.category = document.getElementById('ecool-cat').value;
      it.amount = amt;
      saveState();
      closeModal();
      showToast('已更新冷卻項目');
      renderCurrentView();
    }

    // ---- Finance Presets, Categories, Budgets & Recurring Handlers ----
    function openManageTxPresetsModal() {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedFinanceTools');
      const presets = state.txPresets || [];
      openModal(`
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-lg font-bold text-white">常用記帳模板管理</h3>
          <button onclick="openTxPresetFormModal()" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold">+ 新增模板</button>
        </div>
        <div class="space-y-2 max-h-[55vh] overflow-y-auto mb-3">
          ${presets.length === 0 ? `<div class="text-xs text-slate-400 text-center py-6">尚無常用模板</div>` : presets.map(p => `
            <div class="flex justify-between items-center p-2.5 rounded-xl bg-obsidian-950 border border-slate-800 text-xs">
              <div>
                <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">${esc(p.category)}</span>
                <span class="text-slate-100 font-semibold ml-1">${esc(p.note || p.category)}</span>
                <span class="ml-1.5 font-bold ${p.type === 'income' ? 'text-emerald-400' : 'text-rose-300'}">${p.type === 'income' ? '+' : '-'}${Number(p.amount).toLocaleString()}</span>
              </div>
              <div class="flex gap-2">
                <button onclick="openTxPresetFormModal('${p.id}')" class="text-cyan-300">編輯</button>
                <button onclick="deleteTxPreset('${p.id}'); openManageTxPresetsModal();" class="text-slate-500 hover:text-rose-400">刪除</button>
              </div>
            </div>
          `).join('')}
        </div>
        <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm">完成</button>
      `);
    }
    function openTxPresetFormModal(editId = null) {
      const p = editId ? (state.txPresets || []).find(x => x.id === editId) : null;
      const allCats = [...new Set([...((state.financeCategories && state.financeCategories.expense) || []), ...((state.financeCategories && state.financeCategories.income) || [])])];
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">${p ? '編輯常用模板' : '新增常用模板'}</h3>
        <form onsubmit="saveTxPreset(event, '${editId || ''}')" class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <select id="tp-type" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
              <option value="expense" ${!p || p.type === 'expense' ? 'selected' : ''}>支出</option>
              <option value="income" ${p && p.type === 'income' ? 'selected' : ''}>收入</option>
            </select>
            <select id="tp-cat" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
              ${allCats.map(c => `<option value="${esc(c)}" ${p && p.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input id="tp-amt" type="number" min="1" required value="${p ? p.amount : 100}" placeholder="金額 NT$" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
            <select id="tp-pay" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">${['行動支付', '信用卡', '現金', '轉帳'].map(m => `<option ${p && p.pay === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
          </div>
          <input id="tp-note" type="text" required value="${esc(p ? (p.note || '') : '')}" placeholder="按鈕顯示名稱（例：早餐、拿鐵）" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          <div class="flex gap-2">
            <button type="button" onclick="openManageTxPresetsModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">返回</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">儲存</button>
          </div>
        </form>
      `);
    }
    function saveTxPreset(e, editId) {
      e.preventDefault();
      const obj = {
        id: editId || uid('tp'),
        type: document.getElementById('tp-type').value,
        category: document.getElementById('tp-cat').value,
        amount: Math.max(1, Number(document.getElementById('tp-amt').value) || 1),
        pay: document.getElementById('tp-pay').value,
        note: document.getElementById('tp-note').value.trim()
      };
      if (!Array.isArray(state.txPresets)) state.txPresets = [];
      if (editId) { const i = state.txPresets.findIndex(x => x.id === editId); if (i >= 0) state.txPresets[i] = obj; }
      else state.txPresets.push(obj);
      saveState(); openManageTxPresetsModal(); renderCurrentView();
    }
    function deleteTxPreset(id) { state.txPresets = (state.txPresets || []).filter(x => x.id !== id); saveState(); renderCurrentView(); }
    function quickLogTxPreset(id) {
      const p = (state.txPresets || []).find(x => x.id === id); if (!p) return;
      const today = getTodayStr();
      state.transactions.unshift({ id: uid('tx'), date: today, type: p.type, category: p.category, amount: p.amount, pay: p.pay || '行動支付', note: p.note || p.category });
      if (p.type === 'expense' && state.noSpendDates && state.noSpendDates[today]) {
        delete state.noSpendDates[today];
        showToast('今日已新增支出，已自動解除「今日零消費」標記', 'info');
      }
      grantBalancedTxReward(p.amount, `快選記帳：${p.note || p.category} NT$${p.amount}`);
      renderCurrentView();
    }

    function openManageFinanceCatsModal() {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedFinanceTools');
      const expCats = (state.financeCategories && state.financeCategories.expense) || [];
      const incCats = (state.financeCategories && state.financeCategories.income) || [];
      const coolSet = new Set(state.coolingEnabledCats || []);
      openModal(`
        <h3 class="text-lg font-bold text-white mb-1.5">自訂收支分類與冷卻區按鈕設定</h3>
        <p class="text-xs text-slate-400 mb-3">勾選 🧊 的支出分類會在記帳表單顯示「加入 48H 冷卻區」按鈕，幫你擋下衝動消費</p>
        <form onsubmit="addFinanceCategory(event)" class="flex gap-2 mb-3">
          <select id="fc-type" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white"><option value="expense">支出</option><option value="income">收入</option></select>
          <input id="fc-name" type="text" required placeholder="新分類名稱" class="flex-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
          <button type="submit" class="px-3.5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold">新增</button>
        </form>
        <div class="space-y-3 max-h-[55vh] overflow-y-auto mb-3">
          <div>
            <div class="text-xs font-bold text-rose-300 mb-1.5">支出分類（可勾選啟用 48H 冷卻區按鈕）</div>
            <div class="space-y-1.5">
              ${expCats.map(c => `
                <div class="flex justify-between items-center px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-800 text-xs">
                  <span class="text-slate-100">${esc(c)}</span>
                  <div class="flex items-center gap-3">
                    <label class="inline-flex items-center gap-1 text-[11px] text-cyan-300 cursor-pointer">
                      <input type="checkbox" onchange="toggleCoolingCat('${esc(c)}')" ${coolSet.has(c) ? 'checked' : ''} class="accent-cyan-500" />
                      <span>🧊 冷卻按鈕</span>
                    </label>
                    ${expCats.length > 1 ? `<button onclick="deleteFinanceCategory('expense','${esc(c)}')" class="text-slate-500 hover:text-rose-400">刪除</button>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="text-xs font-bold text-emerald-300 mb-1.5">收入分類</div>
            <div class="space-y-1.5">
              ${incCats.map(c => `
                <div class="flex justify-between items-center px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-800 text-xs">
                  <span class="text-slate-100">${esc(c)}</span>
                  ${incCats.length > 1 ? `<button onclick="deleteFinanceCategory('income','${esc(c)}')" class="text-slate-500 hover:text-rose-400">刪除</button>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm">完成</button>
      `);
    }
    function addFinanceCategory(e) {
      e.preventDefault();
      const type = document.getElementById('fc-type').value;
      const name = document.getElementById('fc-name').value.trim();
      if (!name) return;
      if (!state.financeCategories) state.financeCategories = { expense: [], income: [] };
      if (!state.financeCategories[type].includes(name)) state.financeCategories[type].push(name);
      saveState(); openManageFinanceCatsModal(); renderCurrentView();
    }
    function deleteFinanceCategory(type, name) {
      if ((state.financeCategories[type] || []).length <= 1) return;
      state.financeCategories[type] = state.financeCategories[type].filter(c => c !== name);
      if (type === 'expense') state.coolingEnabledCats = (state.coolingEnabledCats || []).filter(c => c !== name);
      saveState(); openManageFinanceCatsModal(); renderCurrentView();
    }
    function toggleCoolingCat(cat) {
      if (!Array.isArray(state.coolingEnabledCats)) state.coolingEnabledCats = [];
      if (state.coolingEnabledCats.includes(cat)) state.coolingEnabledCats = state.coolingEnabledCats.filter(c => c !== cat);
      else state.coolingEnabledCats.push(cat);
      saveState(); renderCurrentView();
    }

    function openBudgetModal() { openModal(`<h3 class="text-lg font-bold text-white mb-3">每月支出預算 (NT$)</h3><form onsubmit="saveBudget(event)" class="space-y-3"><input id="bg-input" type="number" min="1000" step="500" value="${state.settings.monthlyBudget}" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-white" required /><div class="flex gap-2"><button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button><button type="submit" class="flex-1 py-2.5 rounded-xl bg-amber-500 text-obsidian-950 font-bold text-sm">儲存</button></div></form>`); }
    function saveBudget(e) { e.preventDefault(); state.settings.monthlyBudget = Math.max(1000, Number(document.getElementById('bg-input').value) || 25000); saveState(); closeModal(); renderCurrentView(); }

    function openCategoryBudgetModal(cat) {
      const cur = (state.categoryBudgets && state.categoryBudgets[cat]) || '';
      openModal(`<h3 class="text-lg font-bold text-white mb-2">設定「${esc(cat)}」月預算上限</h3><p class="text-xs text-slate-400 mb-3">輸入 0 或留空可移除上限</p><form onsubmit="saveCategoryBudget(event, '${esc(cat)}')" class="space-y-3"><input id="cb-input" type="number" min="0" step="100" value="${cur}" placeholder="金額 NT$" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-white" /><div class="flex gap-2"><button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button><button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-semibold">儲存</button></div></form>`);
    }
    function saveCategoryBudget(e, cat) {
      e.preventDefault();
      if (!state.categoryBudgets) state.categoryBudgets = {};
      const val = Number(document.getElementById('cb-input').value) || 0;
      if (val > 0) state.categoryBudgets[cat] = val; else delete state.categoryBudgets[cat];
      saveState(); closeModal(); renderCurrentView();
    }

    function openManageCategoryBudgetsModal(mKey) {
      const expCats = (state.financeCategories && state.financeCategories.expense) || [];
      const catBudgets = state.categoryBudgets || {};
      const mk = mKey || getMonthStr(getTodayStr());
      const mTx = (state.transactions || []).filter(t => t.type === 'expense' && t.date && t.date.startsWith(mk));
      openModal(`
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-extrabold text-white">📊 各分類月預算上限</h3>
            <button onclick="closeModal()" class="text-slate-400 hover:text-white text-sm">✕</button>
          </div>
          <form onsubmit="saveAllCategoryBudgets(event)" class="space-y-3">
            <div class="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
              ${expCats.map((c, idx) => {
                const spent = mTx.filter(t => t.category === c).reduce((a, b) => a + Number(b.amount || 0), 0);
                const lim = Number(catBudgets[c] || 0);
                return `
                  <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-obsidian-950 border border-slate-800 text-xs">
                    <div class="min-w-0">
                      <div class="font-bold text-slate-100">${esc(c)}</div>
                      <div class="text-[10px] text-slate-400">本月已支 NT$ ${spent.toLocaleString()}</div>
                    </div>
                    <input type="number" min="0" step="100" data-cat-budget="${esc(c)}" value="${lim > 0 ? lim : ''}" placeholder="無上限" class="w-28 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-right font-mono text-white text-xs" />
                  </div>
                `;
              }).join('')}
            </div>
            <div class="flex gap-2 pt-1">
              <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
              <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold">儲存全部上限</button>
            </div>
          </form>
        </div>
      `);
    }
    function saveAllCategoryBudgets(e) {
      e.preventDefault();
      if (!state.categoryBudgets) state.categoryBudgets = {};
      document.querySelectorAll('[data-cat-budget]').forEach(inp => {
        const cat = inp.getAttribute('data-cat-budget');
        const val = Number(inp.value) || 0;
        if (val > 0) state.categoryBudgets[cat] = val;
        else delete state.categoryBudgets[cat];
      });
      saveState(); closeModal(); renderCurrentView();
      showToast('已更新各分類月預算上限', 'success');
    }

    const WEEKDAY_LABELS = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    function formatRecurringCycleLabel(r) {
      const cycle = r.cycle || 'monthly';
      if (cycle === 'daily') return '每日自動';
      if (cycle === 'weekly') return `每${WEEKDAY_LABELS[Number(r.dayOfWeek ?? 1)] || '週一'}`;
      return `每月 ${Number(r.dayOfMonth || 1)} 號`;
    }

    function onRecurringCycleChange() {
      const c = document.getElementById('rt-cycle')?.value || 'monthly';
      const domWrap = document.getElementById('rt-dom-wrap');
      const dowWrap = document.getElementById('rt-dow-wrap');
      if (domWrap) domWrap.classList.toggle('hidden', c !== 'monthly');
      if (dowWrap) dowWrap.classList.toggle('hidden', c !== 'weekly');
    }

    function openRecurringTxModal(editId = null) {
      const r = editId ? (state.recurringTx || []).find(x => x.id === editId) : null;
      const allCats = [...new Set([...((state.financeCategories && state.financeCategories.expense) || []), ...((state.financeCategories && state.financeCategories.income) || [])])];
      const cycle = (r && r.cycle) || 'monthly';
      const dom = (r && r.dayOfMonth) || 1;
      const dow = r && r.dayOfWeek !== undefined ? Number(r.dayOfWeek) : 1;
      const autoOn = !r || r.autoFill !== false;
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">${r ? '編輯固定收支' : '新增固定收支'}</h3>
        <form onsubmit="saveRecurringTx(event, '${editId || ''}')" class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <select id="rt-type" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white"><option value="expense" ${!r || r.type === 'expense' ? 'selected' : ''}>固定支出</option><option value="income" ${r && r.type === 'income' ? 'selected' : ''}>固定收入</option></select>
            <select id="rt-cat" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">${allCats.map(c => `<option value="${esc(c)}" ${r && r.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input id="rt-amt" type="number" min="1" required value="${r ? r.amount : 1000}" placeholder="金額 NT$" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
            <select id="rt-pay" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">${['轉帳', '信用卡', '行動支付', '現金'].map(m => `<option ${r && r.pay === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
          </div>
          <input id="rt-note" type="text" required value="${esc(r ? (r.note || '') : '')}" placeholder="名稱（例：房租、月薪、電信費）" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          <div class="grid grid-cols-2 gap-2">
            <select id="rt-cycle" onchange="onRecurringCycleChange()" class="px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
              <option value="monthly" ${cycle === 'monthly' ? 'selected' : ''}>每月固定日</option>
              <option value="weekly" ${cycle === 'weekly' ? 'selected' : ''}>每週固定日</option>
              <option value="daily" ${cycle === 'daily' ? 'selected' : ''}>每日自動</option>
            </select>
            <div id="rt-dom-wrap" class="${cycle === 'monthly' ? '' : 'hidden'}">
              <select id="rt-dom" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
                ${Array.from({ length: 28 }, (_, i) => i + 1).map(d => `<option value="${d}" ${Number(dom) === d ? 'selected' : ''}>每月 ${d} 號</option>`).join('')}
              </select>
            </div>
            <div id="rt-dow-wrap" class="${cycle === 'weekly' ? '' : 'hidden'}">
              <select id="rt-dow" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
                ${WEEKDAY_LABELS.map((lb, idx) => `<option value="${idx}" ${dow === idx ? 'selected' : ''}>每${lb}</option>`).join('')}
              </select>
            </div>
          </div>
          <label class="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-0.5">
            <input id="rt-auto" type="checkbox" ${autoOn ? 'checked' : ''} class="accent-emerald-500 w-4 h-4" />
            <span>啟用到期自動填入帳本</span>
          </label>
          <div class="flex gap-2">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold">儲存</button>
          </div>
        </form>
        ${r ? `
          <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-500">需刪除這條固定收支？</span>
            <div id="ert-del-wrap">
              <button type="button" onclick="showTwoStepDelete('ert-del-wrap', 'confirmDeleteRecurringFromModal', 'openRecurringTxModal', '${esc(r.id)}', '確定刪除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">刪除規則</button>
            </div>
          </div>
        ` : ''}
      `);
    }
    function confirmDeleteRecurringFromModal(id) { deleteRecurringTx(id); closeModal(); showToast('已刪除固定收支規則', 'info'); }
    function saveRecurringTx(e, editId) {
      e.preventDefault();
      const prev = editId ? (state.recurringTx || []).find(x => x.id === editId) : null;
      const obj = {
        id: editId || uid('rt'),
        type: document.getElementById('rt-type').value,
        category: document.getElementById('rt-cat').value,
        amount: Math.max(1, Number(document.getElementById('rt-amt').value) || 1),
        pay: document.getElementById('rt-pay').value,
        note: document.getElementById('rt-note').value.trim(),
        cycle: document.getElementById('rt-cycle').value || 'monthly',
        dayOfMonth: Math.min(28, Math.max(1, Number(document.getElementById('rt-dom').value) || 1)),
        dayOfWeek: Number(document.getElementById('rt-dow').value || 0),
        autoFill: document.getElementById('rt-auto').checked,
        startDate: (prev && prev.startDate) || getTodayStr()
      };
      if (!Array.isArray(state.recurringTx)) state.recurringTx = [];
      if (editId) { const i = state.recurringTx.findIndex(x => x.id === editId); if (i >= 0) state.recurringTx[i] = obj; }
      else state.recurringTx.push(obj);
      saveState(); closeModal();
      processAutoRecurringTransactions();
      renderCurrentView();
    }
    function toggleRecurringAutoFill(id) {
      const r = (state.recurringTx || []).find(x => x.id === id);
      if (!r) return;
      r.autoFill = r.autoFill === false ? true : false;
      saveState();
      if (r.autoFill) processAutoRecurringTransactions();
      renderCurrentView();
    }
    function deleteRecurringTx(id) { state.recurringTx = (state.recurringTx || []).filter(x => x.id !== id); saveState(); renderCurrentView(); }

    function processAutoRecurringTransactions() {
      const list = state.recurringTx || [];
      if (list.length === 0) return;
      if (!state.recurringAutoApplied) state.recurringAutoApplied = {};
      const today = getTodayStr();
      const [ty, tm, td] = today.split('-').map(Number);
      const monthStart = `${ty}-${String(tm).padStart(2, '0')}-01`;
      let added = 0;

      list.forEach(r => {
        if (r.autoFill === false) return;
        const cycle = r.cycle || 'monthly';
        const startDate = r.startDate || monthStart;
        const fromDate = startDate > monthStart ? startDate : monthStart;
        const startDay = Number(fromDate.slice(8)) || 1;
        for (let d = startDay; d <= td; d++) {
          const ds = `${ty}-${String(tm).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          if (ds < fromDate) continue;
          let match = false;
          if (cycle === 'daily') match = true;
          else if (cycle === 'weekly') {
            const dow = new Date(ty, tm - 1, d).getDay();
            match = dow === Number(r.dayOfWeek ?? 1);
          } else {
            match = d === Number(r.dayOfMonth || 1);
          }
          if (!match) continue;
          const key = `${r.id}_${ds}`;
          if (state.recurringAutoApplied[key]) continue;
          state.recurringAutoApplied[key] = true;
          state.transactions.unshift({
            id: uid('tx'),
            date: ds,
            type: r.type,
            category: r.category,
            amount: r.amount,
            pay: r.pay || '轉帳',
            note: `${r.note}（自動）`
          });
          added++;
        }
      });

      if (added > 0) {
        saveState();
        showToast(`⚡ 已依設定週期自動填入 ${added} 筆固定收支！`, 'info');
      }
    }

    function claimMonthlyBudgetReward(mKey, isAuto = false) {
      if (!state.budgetRewardClaimed) state.budgetRewardClaimed = {};
      if (state.budgetRewardClaimed[mKey]) return;
      state.budgetRewardClaimed[mKey] = true;
      const gold = Math.max(150, Math.round(calcIdleGoldPerMin() * 60));
      state.game.gold += gold;
      state.game.apEarned = (state.game.apEarned || 0) + 2;
      state.game.chests = (state.game.chests || 0) + 1;
      grantDisciplineExp(80, 'budget_kept', 5);
      state.activityLog.unshift({ id: uid('act'), date: getTodayStr(), time: new Date().toTimeString().slice(0, 5), reason: `🏆 ${mKey} 守住月預算大獎（+2 AP、+1 寶箱）`, gold, chests: 1, relics: 0 });
      if (typeof launchConfetti === 'function') launchConfetti();
      showToast(`🏆 ${mKey} 守預算大獎入帳！+${fmtNum(gold)} 金幣、+2 AP、+1 裝備寶箱！`);
      saveState();
      if (!isAuto) renderCurrentView();
    }

