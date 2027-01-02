    // =========================================================================
    // 11. LIFE MANAGEMENT VIEWS (Dashboard, Health, Finance, Review, Notes)
    // =========================================================================
    function renderDashboard(root) {
      const today = getTodayStr();
      const recent7 = getRecentDates(7);
      const mKey = getMonthStr(today);

      // Health & Lifestyle metrics
      const waterNow = state.waterLogs[today] || 0;
      const waterGoal = state.settings.waterGoal || 2000;
      const waterPct = Math.min(100, Math.round((waterNow / waterGoal) * 100));
      const calTarget = state.settings.calorieTarget || 2000;
      const todayMeals = (state.meals || []).filter(m => m.date === today);
      const todayCal = todayMeals.reduce((a, b) => a + Number(b.calories || 0), 0);
      const todayProtein = todayMeals.reduce((a, b) => a + Number(b.protein || 0), 0);
      const todayWorkoutCount = (state.workouts || []).filter(w => w.date === today).length;
      const sortedWeights = [...(state.weights || [])].sort((a, b) => b.date.localeCompare(a.date));
      const latestW = sortedWeights[0] || null;

      // Progress Monitors: Habits, Short-Term Goals, Personal Projects
      const totalHabits = state.habits.length;
      const habitsDoneToday = state.habits.filter(h => h.logs && h.logs[today]).length;
      const habitPct = totalHabits > 0 ? Math.round((habitsDoneToday / totalHabits) * 100) : 0;

      const allGoals = state.shortGoals || [];
      const activeGoals = allGoals.filter(g => !g.completed);
      const avgGoalPct = activeGoals.length > 0
        ? Math.round(activeGoals.reduce((acc, g) => acc + Math.min(100, ((g.current || 0) / Math.max(1, g.target || 1)) * 100), 0) / activeGoals.length)
        : (allGoals.length > 0 ? 100 : 0);

      const allProjects = state.projects || [];
      const activeProjects = allProjects.filter(p => !p.completed);
      const totalSteps = activeProjects.reduce((acc, p) => acc + (p.steps ? p.steps.length : 0), 0);
      const doneSteps = activeProjects.reduce((acc, p) => acc + (p.steps ? p.steps.filter(s => s.done).length : 0), 0);
      const projPct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : (allProjects.length > 0 ? 100 : 0);

      // Finance & Cooling Zone metrics
      const mTx = (state.transactions || []).filter(t => t.date && t.date.startsWith(mKey));
      const monthExpense = mTx.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);
      const budget = state.settings.monthlyBudget || 25000;
      const budgetPct = Math.min(100, Math.round((monthExpense / (budget || 1)) * 100));
      const apAvail = typeof getAvailableAp === 'function' ? getAvailableAp() : 0;

      const nextPendingHabit = (state.habits || []).find(h => !(h.logs && h.logs[today])) || null;

      root.innerHTML = `
        <div class="space-y-4">
          <!-- 0. In-Place Direct Quick Action Strip (No Duplicate Nav!) -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button type="button" onclick="addWater(250); playSfx('habit')" class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-sky-500/12 border border-sky-400/35 hover:bg-sky-500/20 active:scale-[0.98] transition text-left">
              <span class="flex items-center gap-2 min-w-0">
                <i data-lucide="droplets" class="w-4 h-4 text-sky-300 shrink-0"></i>
                <span class="text-xs font-extrabold text-sky-100 truncate">一鍵飲水 +250ml</span>
              </span>
              <span class="text-[10px] font-mono font-bold text-sky-300 shrink-0">${waterNow}/${waterGoal}</span>
            </button>
            ${nextPendingHabit ? `
              <button type="button" onclick="toggleHabitToday('${nextPendingHabit.id}')" class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/35 hover:bg-emerald-500/20 active:scale-[0.98] transition text-left">
                <span class="flex items-center gap-2 min-w-0">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-300 shrink-0"></i>
                  <span class="text-xs font-extrabold text-emerald-100 truncate">打卡：${esc(nextPendingHabit.name)}</span>
                </span>
                <span class="text-[10px] font-bold text-emerald-300 shrink-0">${habitsDoneToday}/${totalHabits}</span>
              </button>
            ` : `
              <button type="button" onclick="switchTab('habits')" class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/15 transition text-left">
                <span class="flex items-center gap-2 min-w-0">
                  <i data-lucide="sparkles" class="w-4 h-4 text-emerald-300 shrink-0"></i>
                  <span class="text-xs font-extrabold text-emerald-200 truncate">${totalHabits > 0 ? '今日習慣已全數完成 ✓' : '前往建立第一個習慣'}</span>
                </span>
                <span class="text-[10px] font-bold text-emerald-300 shrink-0">${habitsDoneToday}/${totalHabits}</span>
              </button>
            `}
            <button type="button" onclick="quickJumpRecord('finance')" class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-amber-500/12 border border-amber-400/35 hover:bg-amber-500/20 active:scale-[0.98] transition text-left">
              <span class="flex items-center gap-2 min-w-0">
                <i data-lucide="wallet" class="w-4 h-4 text-amber-300 shrink-0"></i>
                <span class="text-xs font-extrabold text-amber-100 truncate">快速記一筆收支</span>
              </span>
              <span class="text-[10px] font-mono font-bold text-amber-300 shrink-0">預算 ${budgetPct}%</span>
            </button>
          </div>

          <!-- 1. Daily Self-Discipline Grand Slam -->
          ${renderDailySlamCardHtml()}

          <!-- 1.5 Discipline Rank Progress -->
          ${renderDisciplineRankCardHtml(false)}

          <!-- 2. Four-Pillar Compact 7-Day Streak Charge Bars -->
          ${renderHealthStreaksCardHtml()}

          <!-- 3. Cross-Module Live Monitoring Strip (4 KPI Cards) -->
          <section class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            <!-- Water -->
            <div onclick="switchTab('health'); setHealthSubtab('water_diet')" class="glass-card rounded-2xl p-3 cursor-pointer hover:border-sky-400/50 flex flex-col justify-between">
              <div>
                <div class="flex justify-between items-center text-[11px] text-slate-400"><span>今日飲水</span><i data-lucide="droplets" class="w-3.5 h-3.5 text-sky-400"></i></div>
                <div class="text-lg font-extrabold text-white mt-1">${waterNow}<span class="text-[10px] text-slate-400 font-normal"> / ${waterGoal}</span></div>
                <div class="w-full h-1.5 rounded-full bg-slate-800 mt-1.5 overflow-hidden"><div class="h-full bg-sky-400" style="width:${waterPct}%"></div></div>
              </div>
              <div class="text-[10px] text-sky-300 mt-1.5">達成率 ${waterPct}%</div>
            </div>

            <!-- Diet -->
            <div onclick="switchTab('health'); setHealthSubtab('water_diet')" class="glass-card rounded-2xl p-3 cursor-pointer hover:border-amber-400/50 flex flex-col justify-between">
              <div>
                <div class="flex justify-between items-center text-[11px] text-slate-400"><span>今日飲食</span><i data-lucide="utensils" class="w-3.5 h-3.5 text-amber-400"></i></div>
                <div class="text-lg font-extrabold text-white mt-1">${todayCal}<span class="text-[10px] text-slate-400 font-normal"> kcal</span></div>
              </div>
              <div class="text-[10px] text-slate-400 mt-2">目標 ${calTarget} · 蛋白 <strong class="text-cyan-300">${todayProtein}g</strong></div>
            </div>

            <!-- Workout & Weight -->
            <div onclick="switchTab('health'); setHealthSubtab('workout')" class="glass-card rounded-2xl p-3 cursor-pointer hover:border-emerald-400/50 flex flex-col justify-between">
              <div>
                <div class="flex justify-between items-center text-[11px] text-slate-400"><span>運動・體重</span><i data-lucide="dumbbell" class="w-3.5 h-3.5 text-emerald-400"></i></div>
                <div class="text-lg font-extrabold text-white mt-1">${todayWorkoutCount}<span class="text-[10px] text-slate-400 font-normal"> 項</span></div>
              </div>
              <div class="text-[10px] text-slate-400 mt-2">最新體重 <strong class="text-fuchsia-300">${latestW ? latestW.kg + ' kg' : '--'}</strong></div>
            </div>

            <!-- Monthly Expense -->
            <div onclick="switchTab('finance'); setFinanceSubtab('record')" class="glass-card rounded-2xl p-3 cursor-pointer hover:border-rose-400/50 flex flex-col justify-between">
              <div>
                <div class="flex justify-between items-center text-[11px] text-slate-400"><span>本月支出</span><i data-lucide="wallet" class="w-3.5 h-3.5 text-amber-400"></i></div>
                <div class="text-base sm:text-lg font-extrabold text-white mt-1 truncate">NT$ ${monthExpense.toLocaleString()}</div>
                <div class="w-full h-1.5 rounded-full bg-slate-800 mt-1.5 overflow-hidden"><div class="h-full ${budgetPct >= 90 ? 'bg-rose-500' : 'bg-amber-400'}" style="width:${budgetPct}%"></div></div>
              </div>
              <div class="text-[10px] text-slate-400 mt-1.5">預算使用 ${budgetPct}%</div>
            </div>
          </section>

          <!-- 4. Compact Progress Monitors (Habits & Short Goals) -->
          <section class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <!-- Daily Habits Progress Only -->
            <div onclick="switchTab('habits'); setHabitsSubtab('habits')" class="glass-card rounded-2xl p-4 cursor-pointer hover:border-emerald-400/50 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-white flex items-center gap-1.5"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-400"></i>每日習慣進度</span>
                <span class="text-sm font-extrabold text-emerald-300">${habitsDoneToday} / ${totalHabits} <span class="text-[11px] font-normal text-slate-400">(${habitPct}%)</span></span>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all" style="width:${habitPct}%"></div></div>
            </div>

            <!-- Short-Term Goals Progress -->
            <div onclick="switchTab('habits'); setHabitsSubtab('goals')" class="glass-card rounded-2xl p-4 cursor-pointer hover:border-cyan-400/50 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-white flex items-center gap-1.5"><i data-lucide="target" class="w-4 h-4 text-cyan-400"></i>短期小目標監控</span>
                <span class="text-sm font-extrabold text-cyan-300">${activeGoals.length} 項進行中 <span class="text-[11px] font-normal text-slate-400">(${avgGoalPct}%)</span></span>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-gradient-to-r from-cyan-500 to-sky-300 transition-all" style="width:${avgGoalPct}%"></div></div>
            </div>
          </section>

          <!-- 4.5 Quick Notes Inbox (Pure Life Tool) -->
          ${typeof window.renderDashboardQuickNotesCardHtml === 'function' ? window.renderDashboardQuickNotesCardHtml() : ''}

          <!-- 5. Dual Executive Analytics Charts (No 5-Stat Radar) -->
          <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div class="glass-card rounded-2xl p-4 sm:p-5">
              <div class="flex justify-between items-center mb-2">
                <h3 class="font-bold text-white text-sm">近 7 日自律生活節奏</h3>
                <span class="text-[10px] text-slate-400">習慣 / 飲水(L) / 運動(×10分)</span>
              </div>
              <div class="relative h-60"><canvas id="dashboard-7d-chart"></canvas></div>
            </div>

            <div class="glass-card rounded-2xl p-4 sm:p-5">
              <div class="flex justify-between items-center mb-2">
                <h3 class="font-bold text-white text-sm">本月支出分類速覽</h3>
                <button onclick="switchTab('finance'); setFinanceSubtab('analytics')" class="text-xs text-amber-400">完整財務分析 →</button>
              </div>
              <div class="relative h-60"><canvas id="dashboard-fin-pie"></canvas></div>
            </div>
          </section>

          <!-- 6. Compact Recent Reward Activity Log -->
          <section class="glass-card rounded-2xl p-4 sm:p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 class="font-bold text-white text-sm">近期自律與獎勵日誌</h3>
              <div class="flex items-center gap-2 text-xs">
                <span class="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-bold">可用自律點 ${apAvail} AP</span>
                <span class="px-2 py-0.5 rounded-lg bg-purple-500/15 border border-purple-400/35 text-purple-300 font-bold">持有寶箱 ${state.game.chests || 0}</span>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-44 overflow-y-auto">
              ${state.activityLog.length === 0 ? `<p class="md:col-span-2 text-xs text-slate-500 text-center py-6">尚無紀錄</p>` :
                state.activityLog.slice(0, 8).map(log => `<div class="flex justify-between items-center gap-2 px-3 py-2 rounded-xl bg-obsidian-950/75 border border-slate-800 text-xs"><span class="text-slate-200 truncate">${esc(log.reason)}</span><span class="text-amber-300 font-semibold shrink-0">${log.gold ? `+${fmtNum(log.gold)}G` : ''} ${log.chests ? `+${log.chests}箱` : ''}</span></div>`).join('')}
            </div>
          </section>
        </div>
      `;

      // Render Dual Monitoring Charts
      if (typeof Chart !== 'undefined') {
        const c7 = document.getElementById('dashboard-7d-chart');
        if (c7) {
          chartInstances.dash_7d = new Chart(c7, {
            type: 'bar',
            data: {
              labels: recent7.map(d => d.slice(5)),
              datasets: [
                { label: '習慣', data: recent7.map(d => state.habits.filter(h => h.logs && h.logs[d]).length), backgroundColor: 'rgba(99,102,241,0.8)', borderRadius: 4 },
                { label: '飲水(L)', data: recent7.map(d => Number(((state.waterLogs[d] || 0) / 1000).toFixed(1))), backgroundColor: 'rgba(56,189,248,0.8)', borderRadius: 4 },
                { label: '運動(項)', data: recent7.map(d => (state.workouts || []).filter(w => w.date === d).length), backgroundColor: 'rgba(16,185,129,0.8)', borderRadius: 4 }
              ]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#CBD5E1', boxWidth: 10, font: { size: 10 } } } }, scales: { x: { ticks: { color: '#94A3B8', font: { size: 10 } }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: '#94A3B8', font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.1)' } } } }
          });
        }

        const cFin = document.getElementById('dashboard-fin-pie');
        if (cFin) {
          const map = {};
          mTx.filter(t => t.type === 'expense').forEach(t => map[t.category] = (map[t.category] || 0) + Number(t.amount || 0));
          const labels = Object.keys(map).length ? Object.keys(map) : ['尚無支出'];
          const vals = Object.values(map).length ? Object.values(map) : [1];
          chartInstances.dash_fin = new Chart(cFin, {
            type: 'doughnut',
            data: { labels, datasets: [{ data: vals, backgroundColor: labels[0] === '尚無支出' ? ['#1E293B'] : ['#22D3EE', '#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#A855F7', '#14B8A6', '#FB7185'], borderColor: '#0A0F1D', borderWidth: 2 }] },
            options: { responsive: true, maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'right', labels: { color: '#CBD5E1', boxWidth: 11, font: { size: 11 } } } } }
          });
        }
      }
    }

    function setHabitsSubtab(s) { currentHabitsSubtab = s; markTabSeenToday(`habits_${s}`); renderCurrentView(); }

    function renderHabits(root) {
      const today = getTodayStr();
      const recent7 = getRecentDates(7);
      const habits = state.habits || [];
      const shortGoals = state.shortGoals || [];
      const totalHabits = habits.length;
      const doneHabitsToday = habits.filter(h => h.logs && h.logs[today]).length;
      const habitPct = totalHabits ? Math.round((doneHabitsToday / totalHabits) * 100) : 0;

      root.innerHTML = `
        <div class="space-y-4 sm:space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div class="grid grid-cols-2 gap-1.5 sm:gap-2 w-full sm:w-auto sm:min-w-[240px]">
              <button data-habsub="habits" onclick="setHabitsSubtab('habits')" class="relative px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentHabitsSubtab === 'habits' ? 'bg-indigo-600/25 border-indigo-400/80 text-indigo-100 shadow-[0_0_14px_rgba(99,102,241,0.3)]' : 'bg-obsidian-900/90 border-slate-800 text-slate-400 hover:text-slate-200'}">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                <span>習慣</span>
              </button>
              <button data-habsub="goals" onclick="setHabitsSubtab('goals')" class="relative px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentHabitsSubtab === 'goals' ? 'bg-cyan-600/25 border-cyan-400/80 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.3)]' : 'bg-obsidian-900/90 border-slate-800 text-slate-400 hover:text-slate-200'}">
                <i data-lucide="target" class="w-4 h-4"></i>
                <span>目標</span>
              </button>
            </div>
            <div class="flex items-center justify-end gap-1.5">
              ${currentHabitsSubtab === 'habits' ? `
                <button onclick="openNewHabitModal()" title="新增習慣" class="px-3 py-1.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 transition">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                  <span>新增習慣</span>
                </button>
              ` : `
                <button onclick="openShortGoalModal()" title="新增短期目標" class="px-3 py-1.5 rounded-xl bg-cyan-600/80 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1 transition">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                  <span>新增目標</span>
                </button>
              `}
            </div>
          </div>

          ${currentHabitsSubtab === 'habits' ? `
            <!-- Daily Habit Progress -->
            <div class="glass-card rounded-2xl p-4">
              <div class="flex items-center justify-between mb-2">
                <div>
                  <h3 class="font-bold text-white text-sm sm:text-base flex items-center">今日習慣完成度${infoTipBtn('habits')}</h3>
                </div>
                <div class="text-right">
                  <span class="text-lg sm:text-xl font-extrabold text-cyan-300">${doneHabitsToday} / ${totalHabits}</span>
                  <span class="text-xs text-slate-400 ml-1">(${habitPct}%)</span>
                </div>
              </div>
              <div class="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300" style="width:${habitPct}%"></div>
              </div>
            </div>

            <!-- Habits Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${state.habits.length === 0 ? `<div class="col-span-full glass-card rounded-2xl p-6 text-center text-sm text-slate-400">尚未建立每日習慣，點擊右上方「+ 新增習慣」開始養成！</div>` : state.habits.map(h => `
                <div class="glass-card rounded-2xl p-4">
                  <div class="flex justify-between items-start gap-2">
                    <div>
                      <h3 class="font-bold text-slate-100">${esc(h.name)}</h3>
                      <div class="text-xs text-slate-400 mt-1">連續 <strong class="text-orange-400">${calcHabitStreak(h)}</strong> 天</div>
                    </div>
                    <div class="flex gap-1.5">
                      <button onclick="toggleHabitToday('${h.id}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold ${h.logs[today] ? 'bg-emerald-500 text-obsidian-950' : 'bg-indigo-600 text-white'}">${h.logs[today] ? '已打卡 ✓' : '打卡'}</button>
                      <button onclick="openEditHabitModal('${h.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800/70 transition" title="編輯 / 刪除"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                    </div>
                  </div>
                  <div class="grid grid-cols-7 gap-1.5 text-center mt-3 pt-3 border-t border-slate-800">
                    ${recent7.map(d => `<button onclick="toggleHabitDate('${h.id}','${d}')" class="py-1.5 rounded-lg border text-[10px] ${h.logs[d] ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-obsidian-950 border-slate-800 text-slate-500'}"><div>${d.slice(8)}日</div><div class="font-bold">${h.logs[d] ? '✓' : '·'}</div></button>`).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <!-- Short-Term Goals Section -->
            <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-bold text-white flex items-center gap-2"><i data-lucide="target" class="w-4 h-4 text-cyan-400"></i>短期小目標${infoTipBtn('short_goals')}</h3>
                </div>
                <span class="text-[11px] text-slate-400">共 ${shortGoals.length} 項</span>
              </div>
              ${shortGoals.length === 0 ? `
                <div class="p-4 rounded-xl bg-obsidian-950/70 border border-slate-800 text-center text-xs text-slate-400">目前沒有短期小目標，試著設定一個 7～30 天可量化的目標（例如：14 天讀完 280 頁、30 天背完 300 個單字）！</div>
              ` : `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  ${shortGoals.map(g => {
                    const pct = Math.min(100, Math.round(((g.current || 0) / Math.max(1, g.target || 1)) * 100));
                    const remDays = g.deadline ? daysBetweenStr(today, g.deadline) : 0;
                    const rewardedToday = g.dailyRewarded && g.dailyRewarded[today];
                    const badgeHtml = g.completed
                      ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">已達成 ✓</span>`
                      : remDays >= 0
                        ? `<span class="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-[10px]">剩 ${remDays} 天</span>`
                        : `<span class="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-[10px]">已逾期 ${Math.abs(remDays)} 天</span>`;
                    return `
                      <div class="p-3.5 rounded-xl bg-obsidian-950/80 border ${g.completed ? 'border-emerald-500/40' : 'border-slate-800'} space-y-2.5">
                        <div class="flex items-start justify-between gap-2">
                          <div>
                            <div class="flex items-center gap-2 flex-wrap">
                              <span class="font-bold text-slate-100 text-sm">${esc(g.title)}</span>
                              ${badgeHtml}
                            </div>
                            <div class="text-[11px] text-slate-400 mt-1">
                              進度 <strong class="text-cyan-300">${g.current || 0} / ${g.target} ${esc(g.unit || '次')}</strong> (${pct}%) · 週期 ${g.durationDays || 14} 天
                            </div>
                          </div>
                          <div class="flex gap-1">
                            <button onclick="openShortGoalModal('${g.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800/70 transition" title="編輯 / 刪除"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                          </div>
                        </div>
                        <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div class="h-full rounded-full ${g.completed ? 'bg-emerald-400' : 'bg-gradient-to-r from-cyan-500 to-indigo-400'}" style="width:${pct}%"></div>
                        </div>
                        ${!g.completed ? `
                          <div class="flex items-center justify-between gap-2 pt-1">
                            <div class="flex gap-1.5">
                              <button onclick="advanceShortGoal('${g.id}', ${Number(g.step) || 1})" class="px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-semibold">+${Number(g.step) || 1} ${esc(g.unit || '次')}</button>
                              <button onclick="openCustomAdvanceGoalModal('${g.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs">自訂進度</button>
                            </div>
                            <span class="text-[10px] ${rewardedToday ? 'text-emerald-400' : 'text-slate-500'}">${rewardedToday ? '今日獎勵已領 ✓' : '今日推進可領獎'}</span>
                          </div>
                        ` : `
                          <div class="text-[11px] text-emerald-300/90 flex items-center justify-between">
                            <span>目標已圓滿達成，獎勵已入帳！</span>
                            <span class="text-[10px] text-slate-500">${esc(g.deadline || '')}</span>
                          </div>
                        `}
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>
          `}
        </div>
      `;
    }

