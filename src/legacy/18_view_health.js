    function setHealthSubtab(s) { currentHealthSubtab = s; markTabSeenToday(`health_${s}`); renderCurrentView(); }
    function renderHealth(root) {
      const today = getTodayStr(), recent7 = getRecentDates(7), recent14 = getRecentDates(14);
      const waterNow = state.waterLogs[today] || 0, waterGoal = state.settings.waterGoal || 2000;
      const waterPct = Math.min(100, Math.round((waterNow / waterGoal) * 100));
      const calTarget = state.settings.calorieTarget || 2000;
      const todayMeals = state.meals.filter(m => m.date === today);
      const todayCal = todayMeals.reduce((a, b) => a + Number(b.calories || 0), 0);
      const todayProtein = todayMeals.reduce((a, b) => a + Number(b.protein || 0), 0);
      const calPct = Math.min(130, Math.round((todayCal / calTarget) * 100));
      const calBarColor = todayCal <= calTarget ? 'bg-emerald-500' : (todayCal <= calTarget * 1.15 ? 'bg-amber-400' : 'bg-rose-500');

      const totalHabits = state.habits.length;
      const doneHabitsToday = state.habits.filter(h => h.logs && h.logs[today]).length;
      const habitPct = totalHabits > 0 ? Math.round((doneHabitsToday / totalHabits) * 100) : 0;

      const sortedWeights = [...(state.weights || [])].sort((a, b) => b.date.localeCompare(a.date));
      const latestW = sortedWeights[0] || null;
      const prevW = sortedWeights[1] || null;
      const targetW = state.settings.targetWeight ? Number(state.settings.targetWeight) : null;
      const diffPrev = (latestW && prevW) ? +(latestW.kg - prevW.kg).toFixed(2) : null;
      const diffTarget = (latestW && targetW) ? +(latestW.kg - targetW).toFixed(2) : null;
      const weekWeights = sortedWeights.filter(w => recent7.includes(w.date));
      const weekAvgW = weekWeights.length > 0 ? +(weekWeights.reduce((a, b) => a + Number(b.kg || 0), 0) / weekWeights.length).toFixed(2) : null;

      const weekWo = state.workouts.filter(w => recent7.includes(w.date));
      const weekDays = new Set(weekWo.map(w => w.date)).size;
      const weekSets = weekWo.reduce((a, b) => a + Number(b.sets || 0), 0);
      const weekPartsSet = new Set();
      weekWo.forEach(w => { if (Array.isArray(w.parts)) w.parts.forEach(pt => weekPartsSet.add(pt)); });
      const weekCoveredParts = weekPartsSet.size;

      const activeWoDate = selectedWorkoutDate || today;
      const activeWoDateParts = activeWoDate.split('-').map(Number);
      const calY = workoutCalYear !== null ? workoutCalYear : activeWoDateParts[0];
      const calM = workoutCalMonth !== null ? workoutCalMonth : (activeWoDateParts[1] - 1);
      const dayWorkouts = state.workouts.filter(w => w.date === activeWoDate);
      const daySets = dayWorkouts.reduce((a, b) => a + Number(b.sets || 0), 0);
      const workoutDatesSet = new Set(state.workouts.map(w => w.date));
      const firstDow = new Date(calY, calM, 1).getDay();
      const daysInMonth = new Date(calY, calM + 1, 0).getDate();
      const calCells = [];
      for (let i = 0; i < firstDow; i++) calCells.push(null);
      for (let d = 1; d <= daysInMonth; d++) {
        calCells.push(`${calY}-${String(calM + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      }

      const cats = state.workoutCategories || ['胸部推力', '背部拉力', '腿部肌力', '肩臂核心', '跑步有氧', '球類運動', '伸展瑜珈'];
      const presets = state.workoutPresets || [];
      const filteredPresets = currentWorkoutCatFilter === '全部' ? presets : presets.filter(p => p.category === currentWorkoutCatFilter);
      const groups = state.workoutGroups || [];
      const shortGoals = state.shortGoals || [];
      const mealPresets = state.mealPresets || [];

      // Analytics KPIs (14d diet, 7d/14d workout, weight)
      const meals14 = state.meals.filter(m => recent14.includes(m.date));
      const healthyRate14 = meals14.length > 0 ? Math.round((meals14.filter(m => m.healthy).length / meals14.length) * 100) : 0;
      const dietDaysWithData = new Set(meals14.map(m => m.date)).size || 1;
      const avgCal14 = Math.round(meals14.reduce((a, b) => a + Number(b.calories || 0), 0) / dietDaysWithData);
      const avgProt14 = Math.round(meals14.reduce((a, b) => a + Number(b.protein || 0), 0) / dietDaysWithData);
      const totalWeightDelta = sortedWeights.length >= 2 ? +(sortedWeights[0].kg - sortedWeights[sortedWeights.length - 1].kg).toFixed(2) : null;

      root.innerHTML = `
        <div class="space-y-4">
          <!-- Top Bar: Crisp Framed 4-Tab Bar + Low-Key Utility Strip -->
          <div class="space-y-2">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="grid grid-cols-3 gap-1.5 sm:gap-2 w-full sm:w-auto sm:min-w-[300px]">
                <button data-hsub="water_diet" onclick="setHealthSubtab('water_diet')" class="relative px-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentHealthSubtab === 'water_diet' ? 'bg-sky-600/25 border-sky-400/80 text-sky-100 shadow-[0_0_14px_rgba(56,189,248,0.28)]' : 'bg-obsidian-950/85 border-slate-700/80 text-slate-400 hover:border-sky-400/45 hover:text-slate-200'}">
                  <i data-lucide="droplets" class="w-3.5 h-3.5 shrink-0 ${currentHealthSubtab === 'water_diet' ? 'text-sky-300' : 'text-slate-500'}"></i>
                  <span>飲食</span>
                </button>
                <button data-hsub="workout" onclick="setHealthSubtab('workout')" class="relative px-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentHealthSubtab === 'workout' ? 'bg-emerald-600/25 border-emerald-400/80 text-emerald-100 shadow-[0_0_14px_rgba(52,211,153,0.25)]' : 'bg-obsidian-950/85 border-slate-700/80 text-slate-400 hover:border-emerald-400/45 hover:text-slate-200'}">
                  <i data-lucide="dumbbell" class="w-3.5 h-3.5 shrink-0 ${currentHealthSubtab === 'workout' ? 'text-emerald-300' : 'text-slate-500'}"></i>
                  <span>運動</span>
                </button>
                <button data-hsub="analytics" onclick="setHealthSubtab('analytics')" class="relative px-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${currentHealthSubtab === 'analytics' ? 'bg-violet-600/25 border-violet-400/80 text-violet-100 shadow-[0_0_14px_rgba(167,139,250,0.28)]' : 'bg-obsidian-950/85 border-slate-700/80 text-slate-400 hover:border-violet-400/45 hover:text-slate-200'}">
                  <i data-lucide="bar-chart-3" class="w-3.5 h-3.5 shrink-0 ${currentHealthSubtab === 'analytics' ? 'text-violet-300' : 'text-slate-500'}"></i>
                  <span>分析</span>
                </button>
              </div>
              ${currentHealthSubtab === 'workout' ? `
                <div class="flex items-center justify-end gap-1.5">
                  <button onclick="openManageWorkoutGroupsModal()" title="自訂課表管理" class="px-2.5 py-1.5 rounded-lg bg-obsidian-900/90 hover:bg-slate-800 border border-slate-700/75 text-slate-300 hover:text-emerald-200 text-[11px] font-semibold flex items-center gap-1 transition">
                    <i data-lucide="list-checks" class="w-3 h-3 text-emerald-300"></i>
                    <span>課表</span>
                  </button>
                  <button onclick="openManageWorkoutPresetsModal()" title="常用動作管理" class="px-2.5 py-1.5 rounded-lg bg-obsidian-900/90 hover:bg-slate-800 border border-slate-700/75 text-slate-300 hover:text-cyan-200 text-[11px] font-semibold flex items-center gap-1 transition">
                    <i data-lucide="bookmark" class="w-3 h-3 text-cyan-300"></i>
                    <span>動作</span>
                  </button>
                  <button id="btn-health-workout-cat" onclick="openWorkoutCategoryModal()" title="類別與欄位管理" class="px-2.5 py-1.5 rounded-lg bg-obsidian-900/90 hover:bg-slate-800 border border-slate-700/75 text-slate-300 hover:text-slate-100 text-[11px] font-semibold flex items-center gap-1 transition">
                    <i data-lucide="sliders-horizontal" class="w-3 h-3 text-slate-400"></i>
                    <span>類別</span>
                  </button>
                </div>
              ` : ''}
            </div>
          </div>

          ${currentHealthSubtab === 'water_diet' ? `
            ${(() => {
              const wDays = new Set((state.weights || []).map(w => w.date)).size;
              const wNext = [3, 10, 30, 60].find(t => wDays < t) || 60;
              const goalHit = isWeightGoalReached(state);
              return `<div class="glass-card rounded-xl px-3.5 py-2 border-fuchsia-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span class="text-slate-300 font-semibold">⚖️ 體態里程碑：已追蹤 <strong class="text-fuchsia-300">${wDays}/${wNext} 天</strong>${goalHit ? ' · <span class="text-emerald-300 font-bold">✅ 已達成「體態掌控者」</span>' : (targetW && diffTarget !== null ? ` · 距目標 <strong class="text-fuchsia-200">${diffTarget > 0 ? '+' + diffTarget : diffTarget} kg</strong>` : '')}</span>
                <button onclick="switchTab('codex'); setCodexSubtab('titles')" class="text-fuchsia-300 hover:text-fuchsia-200 font-bold shrink-0">查看成就 ›</button>
              </div>`;
            })()}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Water Card -->
              <div class="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div class="flex justify-between mb-2">
                    <h3 class="font-bold text-white flex items-center gap-1.5"><i data-lucide="droplets" class="w-4 h-4 text-sky-400"></i>今日飲水補給（快速回魔）</h3>
                    <button onclick="openWaterGoalModal()" class="text-xs text-sky-400">目標 ${waterGoal}ml ✎</button>
                  </div>
                  <div class="flex items-end justify-between">
                    <span class="text-3xl font-extrabold text-white">${waterNow} <span class="text-sm font-normal text-slate-400">ml</span></span>
                    <span class="text-sm font-bold text-sky-400">${waterPct}%</span>
                  </div>
                  <div class="w-full h-3 rounded-full bg-slate-800 mt-3 overflow-hidden"><div class="h-full water-bar-fill rounded-full" style="width:${waterPct}%"></div></div>
                  <div class="grid grid-cols-4 gap-2 mt-4">
                    <button onclick="addWater(150)" class="py-2.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-bold">+150</button>
                    <button onclick="addWater(250)" class="py-2.5 rounded-xl bg-sky-500/20 border border-sky-500/35 text-sky-200 text-xs font-bold">+250</button>
                    <button onclick="addWater(500)" class="py-2.5 rounded-xl bg-sky-600/35 border border-sky-400/40 text-white text-xs font-bold">+500</button>
                    <button onclick="addWater(-150)" class="py-2.5 rounded-xl bg-slate-800 text-slate-400 text-xs">-150</button>
                  </div>
                </div>
                <!-- 7-day water dots -->
                <div class="mt-4 pt-3 border-t border-slate-800">
                  <div class="text-[11px] text-slate-400 mb-2">近 7 日飲水達標紀錄</div>
                  <div class="grid grid-cols-7 gap-1 text-center">
                    ${recent7.map(d => {
                      const val = state.waterLogs[d] || 0;
                      const ok = val >= waterGoal;
                      return `<div class="py-1 rounded-lg border text-[10px] ${ok ? 'bg-sky-500/20 border-sky-400/40 text-sky-300' : 'bg-obsidian-950 border-slate-800 text-slate-500'}"><div>${d.slice(8)}日</div><div class="font-bold">${ok ? '●' : '○'}</div></div>`;
                    }).join('')}
                  </div>
                </div>
              </div>

              <!-- Weight Tracking Card -->
              <div class="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div class="flex justify-between items-center mb-2">
                    <h3 class="font-bold text-white flex items-center gap-1.5"><i data-lucide="scale" class="w-4 h-4 text-fuchsia-400"></i>體重追蹤</h3>
                    <button onclick="openTargetWeightModal()" class="text-xs text-fuchsia-300">目標 ${targetW ? targetW + ' kg' : '未設定'} ✎</button>
                  </div>
                  <div class="grid grid-cols-2 gap-2 mb-3">
                    <div class="p-2.5 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                      <div class="text-[10px] text-slate-400">最新體重</div>
                      <div class="text-lg font-extrabold text-white mt-0.5">${latestW ? latestW.kg : '--'} <span class="text-[10px] text-slate-400">kg</span></div>
                    </div>
                    <div class="p-2.5 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                      <div class="text-[10px] text-slate-400">週平均體重</div>
                      <div class="text-lg font-extrabold text-fuchsia-300 mt-0.5">${weekAvgW !== null ? weekAvgW : '--'} <span class="text-[10px] text-slate-400">kg</span></div>
                    </div>
                  </div>
                  <form onsubmit="addWeight(event)" class="grid grid-cols-12 gap-2">
                    <input id="weight-kg" type="number" step="0.01" min="20" max="250" required placeholder="體重 (kg)" value="${latestW && latestW.date === today ? latestW.kg : ''}" class="col-span-5 sm:col-span-4 min-w-0 w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                    <input id="weight-note" type="text" placeholder="備註（如：空腹）" class="col-span-7 sm:col-span-5 min-w-0 w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                    <button type="submit" class="col-span-12 sm:col-span-3 w-full px-3 py-2 rounded-xl bg-fuchsia-600 text-white text-xs font-semibold">記錄體重</button>
                  </form>
                </div>
                <div class="mt-3 space-y-1.5 max-h-32 overflow-y-auto">
                  ${sortedWeights.length === 0 ? `<div class="text-xs text-slate-500 text-center py-3">尚未記錄體重，輸入今日體重開始追蹤曲線</div>` : sortedWeights.slice(0, 7).map(w => `
                    <div class="flex justify-between items-center px-2.5 py-1.5 rounded-lg bg-obsidian-950/75 border border-slate-800 text-xs">
                      <span><strong class="text-fuchsia-300">${w.kg} kg</strong> · <span class="text-slate-400">${esc(w.date)}</span> ${w.note ? `<span class="text-slate-500">(${esc(w.note)})</span>` : ''}</span>
                      <button onclick="openEditWeightModal('${w.id}')" class="p-1 text-slate-500 hover:text-fuchsia-300" title="編輯">✎</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- Collapsible Weight Trend Chart (Daily + Weekly Avg) -->
            ${renderWeightTrendCardHtml('chart-diet-weight', latestW, weekAvgW, sortedWeights.length)}

            <!-- Diet Card (Full Width) -->
            <div class="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-bold text-white flex items-center gap-1.5"><i data-lucide="utensils" class="w-4 h-4 text-emerald-400"></i>今日飲食紀錄</h3>
                  <div class="text-xs text-slate-400 mt-0.5">
                    熱量 <strong class="text-white">${todayCal}</strong> / <button onclick="openCalorieTargetModal()" class="text-emerald-300 underline decoration-dotted">${calTarget} kcal ✎</button>
                    · 蛋白質 <strong class="text-cyan-300">${todayProtein} g</strong>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button id="btn-open-meal-types" onclick="openMealTypesModal(true)" class="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:border-emerald-400/50 text-xs font-semibold">餐別設定 ⚙</button>
                </div>
              </div>
              <div class="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full rounded-full ${calBarColor} transition-all" style="width:${Math.min(100, calPct)}%"></div>
              </div>

              <!-- Meal Presets Quick Bar -->
              ${mealPresets.length > 0 ? `
                <div>
                  <div class="text-[11px] text-slate-400 mb-1.5 flex items-center">常用餐點快選${infoTipBtn('water_diet')}</div>
                  <div class="flex flex-wrap gap-2">
                    ${mealPresets.map(mp => `
                      <div class="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-xl bg-obsidian-950/90 border border-slate-700/80 text-xs">
                        <button onclick="quickLogMealPreset('${mp.id}')" class="text-left hover:text-emerald-300 transition">
                          <span class="font-semibold text-slate-100">+ ${esc(mp.name)}</span>
                          <span class="text-[10px] text-slate-400 ml-1">${mp.calories}kcal${mp.protein ? ` · ${mp.protein}g蛋` : ''}</span>
                        </button>
                        <button onclick="openMealPresetModal('${mp.id}')" class="p-1 text-slate-500 hover:text-cyan-300" title="編輯">✎</button>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- AI Diet Photo / Voice Shortcuts -->
              <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                <button type="button" onclick="openCaptureModal({ mode: 'diet' })" class="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-1 transition">📷 拍飲食</button>
                <button type="button" onclick="openCaptureModal({ mode: 'diet', autoStartVoice: true })" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-bold flex items-center gap-1 transition">🎙️ 說餐點</button>
                <span class="text-[10px] text-slate-500">AI 自動估算熱量／蛋白，含價格同步拆記帳</span>
              </div>

              <!-- Manual Meal Form -->
              <form onsubmit="addMeal(event)" class="space-y-2.5 pt-1">
                <div class="grid grid-cols-3 gap-2">
                  <select id="meal-type" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white">${getMealTypes().map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}</select>
                  <input id="meal-cal" type="number" min="0" placeholder="熱量 kcal" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                  <input id="meal-protein" type="number" min="0" placeholder="蛋白質 g (選填)" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                </div>
                <div class="flex gap-1.5 flex-wrap sm:flex-nowrap">
                  <input id="meal-content" type="text" required placeholder="吃了什麼？" class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
                  <button type="button" onclick="saveCurrentMealAsPreset()" class="px-2.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-xs font-semibold whitespace-nowrap shrink-0" title="將目前輸入的餐點存成常用快選">★ 存為常用</button>
                  <button type="submit" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap shrink-0">記錄飲食</button>
                </div>
              </form>

              <div class="space-y-1.5 max-h-48 overflow-y-auto">
                ${todayMeals.length === 0 ? `<div class="text-xs text-slate-500 text-center py-2">今日尚未記錄飲食</div>` : todayMeals.map(m => `
                  <div class="flex justify-between items-center p-2.5 rounded-xl bg-obsidian-950/75 border border-slate-800 text-xs">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">${esc(m.type)}</span>
                      <span class="text-slate-100">${esc(m.content)}</span>
                      ${m.calories ? `<span class="text-amber-300">${m.calories}kcal</span>` : ''}
                      ${m.protein ? `<span class="text-cyan-300">${m.protein}g蛋</span>` : ''}
                    </div>
                    <div class="flex items-center gap-0.5 shrink-0">
                      <button onclick="saveMealLogAsPreset('${m.id}')" class="p-1 ${(mealPresets || []).some(p => p.name === m.content) ? 'text-amber-300' : 'text-slate-500 hover:text-amber-300'}" title="${(mealPresets || []).some(p => p.name === m.content) ? '已存為常用（點擊更新數值）' : '存為常用餐點'}">★</button>
                      <button onclick="openEditMealModal('${m.id}')" class="p-1 text-slate-500 hover:text-cyan-300" title="編輯">✎</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

          ` : currentHealthSubtab === 'workout' ? `
            ${(() => {
              const gSet = getRecent7WorkoutGroupSet(state);
              const gList = [...gSet];
              const gNext = [2, 3, 5, 7].find(t => gSet.size < t) || 7;
              return `<div class="glass-card rounded-xl px-3.5 py-2 border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span class="text-slate-300 font-semibold">🏋️ 近 7 天部位均衡：<strong class="text-emerald-300">${gSet.size}/${gNext} 大部位</strong>${gList.length ? ` <span class="text-slate-400">(${gList.map(k => esc(k)).join('、')})</span>` : ''}</span>
                <span class="text-emerald-300/90 font-bold shrink-0">${gSet.size >= 7 ? '✅ 全能均衡滿階！' : `再練 ${gNext - gSet.size} 類領 AP`}</span>
              </div>`;
            })()}
            <!-- 1. Quick-Add Custom Routine Buttons Above Records -->
            <div class="glass-card rounded-2xl p-4 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <i data-lucide="zap" class="w-4 h-4 text-emerald-400"></i>
                  <h3 class="font-bold text-white text-sm flex items-center">快速加入自訂課表${infoTipBtn('health_workout')}</h3>
                  <span class="text-[11px] text-slate-400">目標日期：${activeWoDate === today ? '今日' : esc(activeWoDate)}</span>
                </div>
                <div class="flex items-center gap-3">
                  <button onclick="openWorkoutBodyPartsModal()" class="text-xs text-fuchsia-300 hover:text-fuchsia-200">訓練部位 ⚙</button>
                  <button onclick="openManageWorkoutGroupsModal()" class="text-xs text-emerald-400 hover:text-emerald-300">編輯課表 ⚙</button>
                </div>
              </div>
              ${groups.length === 0 ? `
                <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-obsidian-950/70 border border-slate-800 text-xs text-slate-400">
                  <span>尚未建立自訂課表，建立後可在此一鍵加入紀錄</span>
                  <button onclick="openWorkoutGroupModal()" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold shrink-0">+ 新增課表</button>
                </div>
              ` : `
                <div class="flex flex-wrap gap-2">
                  ${groups.map(g => {
                    const bound = (g.presetIds || []).map(pid => presets.find(p => p.id === pid)).filter(Boolean);
                    return `
                      <button onclick="logWorkoutGroup('${g.id}')" class="px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/45 text-emerald-200 text-xs font-bold flex items-center gap-1.5 transition">
                        <span>⚡ ${esc(g.name)}</span>
                        <span class="text-[10px] text-emerald-300/80 font-normal">${bound.length} 項</span>
                      </button>
                    `;
                  }).join('')}
                  <button onclick="openManageWorkoutPresetsModal()" class="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 text-xs font-semibold">+ 單選常用動作</button>
                </div>
              `}
            </div>

            <!-- 2. Selected Date Records + Calendar Picker -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <!-- Selected Date Workout Log (Today by default, no parentheses) -->
              <div class="lg:col-span-7 glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-2 flex-wrap">
                      <h3 class="font-bold text-white text-sm sm:text-base">${activeWoDate === today ? '今日訓練紀錄' : `${esc(activeWoDate)} 訓練紀錄`}</h3>
                      <span class="text-xs text-emerald-300 font-semibold">${dayWorkouts.length} 項</span>
                      ${daySets > 0 ? `<span class="text-xs text-cyan-300 font-semibold">${daySets} 組</span>` : ''}
                    </div>
                    <div class="flex items-center gap-2">
                      ${activeWoDate !== today ? `<button onclick="selectWorkoutDate('${today}')" class="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-300 text-xs">回今日</button>` : ''}
                      <button onclick="exportWorkoutsCSV()" class="text-xs text-sky-400">匯出 CSV</button>
                    </div>
                  </div>
                  <div class="space-y-2 max-h-80 overflow-y-auto">
                    ${dayWorkouts.length === 0 ? `
                      <div class="text-xs text-slate-500 text-center py-10 rounded-xl bg-obsidian-950/60 border border-slate-800/80">
                        ${activeWoDate === today ? '今日尚無訓練紀錄，點擊上方課表按鈕或從下方新增' : '該日期無訓練紀錄'}
                      </div>
                    ` : dayWorkouts.map(w => `
                      <div class="flex justify-between items-start gap-2 p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-xs">
                        <div class="space-y-1.5 flex-1">
                          <div class="flex flex-wrap items-center gap-2">
                            <strong class="text-emerald-300 text-sm">${esc(w.groupName || w.title || w.type)}</strong>
                            ${(w.groupName || w.title) && w.type && w.type !== (w.groupName || w.title) ? `<span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">${esc(w.type)}</span>` : ''}
                          </div>
                          ${Array.isArray(w.items) && w.items.length > 0 ? `
                            <div class="space-y-1 pt-0.5">
                              ${w.items.map(it => `
                                <div class="flex flex-wrap items-center justify-between gap-1.5 px-2 py-1 rounded-lg bg-slate-900/75 text-[11px]">
                                  <span class="text-slate-100 font-medium">${esc(it.name)}</span>
                                  <span class="text-cyan-300 font-mono">${esc(it.metrics || '')}</span>
                                </div>
                              `).join('')}
                            </div>
                          ` : `
                            <div class="flex flex-wrap gap-1">${renderWorkoutPartBadges(w.parts)}${renderWorkoutMetricBadges(w, w.type)}</div>
                            ${w.note ? `<div class="text-[11px] text-slate-300 leading-relaxed">備註：${esc(String(w.note).replace(/[()（）\[\]]/g, ' ').replace(/\s+/g, ' ').trim())}</div>` : ''}
                          `}
                        </div>
                        <button onclick="openEditWorkoutModal('${w.id}')" class="text-slate-500 hover:text-cyan-300 shrink-0 p-1" title="編輯">✎</button>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <!-- Interactive Workout Calendar -->
              <div class="lg:col-span-5 glass-card rounded-2xl p-4 sm:p-5">
                <div class="flex items-center justify-between mb-3">
                  <h3 class="font-bold text-white text-sm flex items-center gap-1.5"><i data-lucide="calendar" class="w-4 h-4 text-cyan-400"></i>訓練日曆</h3>
                  <div class="flex items-center gap-1.5">
                    <button onclick="shiftWorkoutCalMonth(-1)" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs">‹</button>
                    <span class="text-xs font-bold text-slate-100 min-w-[76px] text-center">${calY} / ${String(calM + 1).padStart(2, '0')}</span>
                    <button onclick="shiftWorkoutCalMonth(1)" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs">›</button>
                  </div>
                </div>
                <div class="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500 mb-1.5">
                  <div>日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div>六</div>
                </div>
                <div class="grid grid-cols-7 gap-1 text-center">
                  ${calCells.map(ds => {
                    if (!ds) return `<div></div>`;
                    const dayNum = Number(ds.slice(8));
                    const isSel = ds === activeWoDate;
                    const isToday = ds === today;
                    const hasWo = workoutDatesSet.has(ds);
                    return `
                      <button onclick="selectWorkoutDate('${ds}')" class="relative py-1.5 rounded-lg text-xs font-medium border transition ${
                        isSel
                          ? 'bg-emerald-500/25 border-emerald-400 text-white font-bold'
                          : hasWo
                            ? 'bg-cyan-500/10 border-cyan-500/35 text-cyan-200 hover:bg-cyan-500/20'
                            : isToday
                              ? 'bg-slate-800/80 border-slate-600 text-white'
                              : 'bg-obsidian-950/60 border-slate-800/70 text-slate-400 hover:border-slate-600'
                      }">
                        <div>${dayNum}</div>
                        ${hasWo ? `<span class="block mx-auto mt-0.5 w-1.5 h-1.5 rounded-full ${isSel ? 'bg-emerald-300' : 'bg-cyan-400'}"></span>` : `<span class="block mx-auto mt-0.5 w-1.5 h-1.5"></span>`}
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="flex items-center justify-between text-[10px] text-slate-400 mt-3 pt-2.5 border-t border-slate-800">
                  <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-cyan-400 inline-block"></span>有訓練紀錄</span>
                  <span>近 7 天累積 ${weekWo.length} 項</span>
                </div>
              </div>
            </div>

            <!-- 3. Ad-hoc Single Workout Form -->
            <div class="glass-card rounded-2xl p-4 sm:p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-bold text-white text-sm sm:text-base">自由新增單次運動</h3>
                <span class="text-[11px] text-slate-400">依類別自動切換欄位</span>
              </div>
              <form onsubmit="addWorkout(event)" class="space-y-3">
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label class="text-[11px] text-slate-400">運動類別</label>
                    <select id="wo-type" onchange="refreshAdhocWorkoutFields()" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
                      ${cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="text-[11px] text-slate-400">日期</label>
                    <input id="wo-date" type="date" value="${activeWoDate}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
                  </div>
                  <div class="col-span-2">
                    <label class="text-[11px] text-slate-400">備註（或動作名稱）</label>
                    <input id="wo-note" type="text" placeholder="選填，例如：機械胸推／離心放慢" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
                  </div>
                </div>
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="text-[11px] text-slate-400">訓練部位（可複選）</label>
                    <button type="button" onclick="openWorkoutBodyPartsModal()" class="text-[10px] text-fuchsia-300 hover:text-fuchsia-200">+ 自訂部位</button>
                  </div>
                  ${renderWorkoutPartChipsHtml('wo', [])}
                </div>
                <div id="wo-dynamic-fields" class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  ${renderDynamicWorkoutInputsHtml(cats[0], 'wo')}
                </div>
                <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">記錄運動</button>
              </form>
            </div>

          ` : `
            <!-- 4. Health Analytics Sub-tab -->
            <div class="space-y-4">
              <!-- Diet Analytics (Collapsible) -->
              <div class="glass-card rounded-2xl border border-amber-500/20 overflow-hidden transition">
                <button type="button" onclick="toggleHealthAnalyticsCard('diet')" class="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-800/40 transition">
                  <div class="flex items-center gap-2 min-w-0">
                    <i data-lucide="bar-chart-3" class="w-4 h-4 text-amber-400 shrink-0"></i>
                    <span class="text-sm font-bold text-white truncate">飲食熱量與營養分析</span>
                    <span class="hidden sm:inline text-[11px] text-slate-400 shrink-0">近 14 天</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[11px] text-slate-300">日均 <strong class="text-amber-300">${avgCal14} kcal</strong> · 蛋白 <strong class="text-cyan-300">${avgProt14} g</strong></span>
                    <span class="px-2 py-0.5 rounded-lg bg-obsidian-950/90 border border-slate-700/80 text-[10px] font-semibold text-amber-300 flex items-center gap-1">
                      <span>${healthAnalyticsExpanded.diet ? '收合' : '展開'}</span>
                      <i data-lucide="${healthAnalyticsExpanded.diet ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3"></i>
                    </span>
                  </div>
                </button>
                ${healthAnalyticsExpanded.diet ? `
                  <div class="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3">
                    <div class="flex items-center justify-end">
                      <span class="text-xs text-slate-400">每日熱量目標：${calTarget} kcal</span>
                    </div>
                    <div class="grid grid-cols-3 gap-2.5">
                      <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                        <div class="text-[11px] text-slate-400">近 14 天紀錄筆數</div>
                        <div class="text-lg sm:text-xl font-extrabold text-emerald-400 mt-0.5">${meals14.length} <span class="text-[10px] font-normal">筆</span></div>
                      </div>
                      <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                        <div class="text-[11px] text-slate-400">有紀錄日均熱量</div>
                        <div class="text-lg sm:text-xl font-extrabold text-amber-300 mt-0.5">${avgCal14} <span class="text-[10px] font-normal">kcal</span></div>
                      </div>
                      <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                        <div class="text-[11px] text-slate-400">有紀錄日均蛋白質</div>
                        <div class="text-lg sm:text-xl font-extrabold text-cyan-300 mt-0.5">${avgProt14} <span class="text-[10px] font-normal">g</span></div>
                      </div>
                    </div>
                    <div class="h-52 sm:h-60"><canvas id="chart-health-cal"></canvas></div>
                  </div>
                ` : ''}
              </div>

              <!-- Workout Analytics (Collapsible) -->
              <div class="glass-card rounded-2xl border border-emerald-500/20 overflow-hidden transition">
                <button type="button" onclick="toggleHealthAnalyticsCard('workout')" class="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-800/40 transition">
                  <div class="flex items-center gap-2 min-w-0">
                    <i data-lucide="activity" class="w-4 h-4 text-emerald-400 shrink-0"></i>
                    <span class="text-sm font-bold text-white truncate">運動量與類別分布分析</span>
                    <span class="hidden sm:inline text-[11px] text-slate-400 shrink-0">近 7／14／30 天</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[11px] text-slate-300"><strong class="text-cyan-300">${weekDays} 天</strong> · <strong class="text-indigo-300">${weekSets} 組</strong></span>
                    <span class="px-2 py-0.5 rounded-lg bg-obsidian-950/90 border border-slate-700/80 text-[10px] font-semibold text-emerald-300 flex items-center gap-1">
                      <span>${healthAnalyticsExpanded.workout ? '收合' : '展開'}</span>
                      <i data-lucide="${healthAnalyticsExpanded.workout ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3"></i>
                    </span>
                  </div>
                </button>
                ${healthAnalyticsExpanded.workout ? `
                  <div class="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3">
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                        <div class="text-[11px] text-slate-400">近 7 天動作數</div>
                        <div class="text-lg font-extrabold text-emerald-400 mt-0.5">${weekWo.length} 項</div>
                      </div>
                      <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                        <div class="text-[11px] text-slate-400">近 7 天訓練天數</div>
                        <div class="text-lg font-extrabold text-cyan-300 mt-0.5">${weekDays} 天</div>
                      </div>
                      <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                        <div class="text-[11px] text-slate-400">近 7 天總組數</div>
                        <div class="text-lg font-extrabold text-indigo-300 mt-0.5">${weekSets} 組</div>
                      </div>
                      <div class="p-3 rounded-xl bg-obsidian-950/80 border border-slate-800 text-center">
                        <div class="text-[11px] text-slate-400">近 7 天涵蓋部位</div>
                        <div class="text-lg font-extrabold text-fuchsia-300 mt-0.5">${weekCoveredParts} / ${getWorkoutBodyParts().length}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div class="md:col-span-3 h-52 sm:h-60"><canvas id="chart-health-wo-bar"></canvas></div>
                      <div class="md:col-span-2 h-52 sm:h-60"><canvas id="chart-health-wo-pie"></canvas></div>
                    </div>
                  </div>
                ` : ''}
              </div>

              <!-- Body Part Balance Analytics (Collapsible 2-Level: Major Group -> Sub-Parts Drill-Down) -->
              <div class="glass-card rounded-2xl border border-fuchsia-500/20 overflow-hidden transition">
                <button type="button" onclick="toggleHealthAnalyticsCard('parts')" class="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-800/40 transition">
                  <div class="flex items-center gap-2 min-w-0">
                    <i data-lucide="target" class="w-4 h-4 text-fuchsia-400 shrink-0"></i>
                    <span class="text-sm font-bold text-white truncate">訓練部位均衡分布</span>
                    <span class="hidden sm:inline text-[11px] text-slate-400 shrink-0">大分類與細項</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[11px] text-slate-300">近 7 天 <strong class="text-fuchsia-300">${weekCoveredParts}/${getWorkoutBodyParts().length}</strong> 部位</span>
                    <span class="px-2 py-0.5 rounded-lg bg-obsidian-950/90 border border-slate-700/80 text-[10px] font-semibold text-fuchsia-300 flex items-center gap-1">
                      <span>${healthAnalyticsExpanded.parts ? '收合' : '展開'}</span>
                      <i data-lucide="${healthAnalyticsExpanded.parts ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3"></i>
                    </span>
                  </div>
                </button>
                ${healthAnalyticsExpanded.parts ? `<div class="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3">` + (() => {
                const rangeDates = workoutPartsChartDays === 30 ? getRecentDates(30) : recent7;
                const allParts = getWorkoutBodyParts();
                const counts = {};
                allParts.forEach(p => { counts[p] = 0; });
                state.workouts.filter(w => rangeDates.includes(w.date)).forEach(w => {
                  if (Array.isArray(w.parts)) {
                    w.parts.forEach(p => { counts[p] = (counts[p] || 0) + 1; });
                  }
                });

                const activeGrpKey = selectedWorkoutPartGroup && getWorkoutPartGroups().some(g => g.key === selectedWorkoutPartGroup)
                  ? selectedWorkoutPartGroup : null;

                if (activeGrpKey) {
                  const gm = getWorkoutPartGroupMeta(activeGrpKey);
                  const subParts = allParts.filter(p => getWorkoutPartGroup(p) === activeGrpKey);
                  const missingSub = subParts.filter(p => (counts[p] || 0) === 0);
                  const chartH = Math.max(150, Math.min(340, subParts.length * 36 + 32));
                  return `
                    <div class="space-y-3">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                          <button onclick="setWorkoutPartGroup(null)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">← 返回大分類</button>
                          <h3 class="font-bold text-white flex items-center gap-1.5">
                            <span class="w-2.5 h-2.5 rounded-full inline-block" style="background:${gm.color}"></span>
                            <span>${esc(activeGrpKey)}細項分布</span>
                          </h3>
                        </div>
                        <div class="flex items-center gap-1 bg-obsidian-950 p-1 rounded-xl border border-slate-800">
                          <button onclick="setWorkoutPartsChartRange(7)" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${workoutPartsChartDays === 7 ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/40' : 'text-slate-400 hover:text-slate-200'}">近 7 天</button>
                          <button onclick="setWorkoutPartsChartRange(30)" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${workoutPartsChartDays === 30 ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/40' : 'text-slate-400 hover:text-slate-200'}">近 30 天</button>
                        </div>
                      </div>
                      <div style="height:${chartH}px"><canvas id="chart-health-wo-parts"></canvas></div>
                      ${missingSub.length > 0 ? `
                        <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1.5">
                          <div class="text-amber-300 font-semibold">近 ${workoutPartsChartDays} 天「${esc(activeGrpKey)}」尚未訓練的細項：</div>
                          <div class="flex flex-wrap gap-1">${missingSub.map(p => `<span class="px-2 py-0.5 rounded-full bg-obsidian-950 border border-amber-500/35 text-[10px] text-amber-200">${esc(p)}</span>`).join('')}</div>
                        </div>
                      ` : `
                        <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-semibold">「${esc(activeGrpKey)}」所有細項近 ${workoutPartsChartDays} 天都已練到！</div>
                      `}
                    </div>
                  `;
                }

                const groupCards = getWorkoutPartGroups().map(gm => {
                  const subParts = allParts.filter(p => getWorkoutPartGroup(p) === gm.key);
                  if (subParts.length === 0) return '';
                  const totalHits = subParts.reduce((a, p) => a + (counts[p] || 0), 0);
                  const covered = subParts.filter(p => (counts[p] || 0) > 0).length;
                  const pct = Math.round((covered / subParts.length) * 100);
                  return `
                    <button type="button" onclick="setWorkoutPartGroup('${esc(gm.key)}')" class="text-left p-3 rounded-xl border transition hover:scale-[1.01] ${gm.border}" style="background:${gm.bg}">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-extrabold text-sm ${gm.text}">${esc(gm.key)}</span>
                        <span class="text-xs font-mono font-bold text-white">${totalHits} 次</span>
                      </div>
                      <div class="h-1.5 w-full rounded-full bg-obsidian-950/80 overflow-hidden mt-2">
                        <div class="h-full rounded-full ${gm.bar}" style="width:${pct}%"></div>
                      </div>
                      <div class="flex items-center justify-between text-[10px] text-slate-300 mt-1.5">
                        <span>已練 ${covered} / ${subParts.length} 細項</span>
                        <span class="${gm.text} font-semibold">點看細項 ›</span>
                      </div>
                    </button>
                  `;
                }).join('');

                return `
                  <div class="space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <p class="text-[11px] text-slate-400">先看大分類總覽，點擊任一分類查看細項分布</p>
                      <div class="flex items-center gap-1 bg-obsidian-950 p-1 rounded-xl border border-slate-800">
                        <button onclick="setWorkoutPartsChartRange(7)" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${workoutPartsChartDays === 7 ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/40' : 'text-slate-400 hover:text-slate-200'}">近 7 天</button>
                        <button onclick="setWorkoutPartsChartRange(30)" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${workoutPartsChartDays === 30 ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/40' : 'text-slate-400 hover:text-slate-200'}">近 30 天</button>
                      </div>
                    </div>
                    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                      ${groupCards}
                    </div>
                    <div class="h-48 sm:h-52 pt-1"><canvas id="chart-health-wo-parts"></canvas></div>
                  </div>
                `;
              })() + `</div>` : ''}
              </div>

              <!-- Weight Trend Analytics (Collapsible) -->
              ${renderWeightTrendCardHtml('chart-health-weight', latestW, weekAvgW, sortedWeights.length)}
            </div>
          `}
        </div>
      `;

      if (currentHealthSubtab === 'analytics') {
        renderHealthAnalyticsCharts();
      } else if (currentHealthSubtab === 'water_diet' && weightChartExpanded) {
        renderWeightTrendChart('chart-diet-weight');
      }
    }

    function toggleWeightChart() {
      weightChartExpanded = !weightChartExpanded;
      if (weightChartExpanded && currentHealthSubtab === 'analytics') markOnboardingFlag('openedAnalyticsChart');
      renderCurrentView();
    }

    function toggleHealthAnalyticsCard(key) {
      if (healthAnalyticsExpanded && key in healthAnalyticsExpanded) {
        healthAnalyticsExpanded[key] = !healthAnalyticsExpanded[key];
        if (healthAnalyticsExpanded[key]) markOnboardingFlag('openedAnalyticsChart');
        renderCurrentView();
      }
    }

    function setWeightChartMode(mode) {
      weightChartMode = mode === 'weekly' ? 'weekly' : 'daily';
      weightChartExpanded = true;
      renderCurrentView();
    }

    function getISOWeekKey(dateStr) {
      const parts = String(dateStr || '').split('-').map(Number);
      if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
      const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
      const day = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() - day + 1); // Monday start
      const startStr = d.toISOString().slice(0, 10);
      const end = new Date(d);
      end.setUTCDate(end.getUTCDate() + 6);
      const endStr = end.toISOString().slice(0, 10);
      return { key: startStr, label: `${startStr.slice(5)}–${endStr.slice(5)}` };
    }

    function renderWeightTrendCardHtml(canvasId, latestW, weekAvgW, totalCount) {
      const isOpen = !!weightChartExpanded;
      const latestLabel = latestW ? `${latestW.kg} kg` : '--';
      const avgLabel = weekAvgW !== null ? `${weekAvgW} kg` : '--';
      return `
        <div class="glass-card rounded-2xl border border-fuchsia-500/25 overflow-hidden transition">
          <button type="button" onclick="toggleWeightChart()" class="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-800/40 transition">
            <div class="flex items-center gap-2 min-w-0">
              <i data-lucide="trending-down" class="w-4 h-4 text-fuchsia-400 shrink-0"></i>
              <span class="text-sm font-bold text-white truncate">體重變化圖表</span>
              <span class="hidden sm:inline text-[11px] text-slate-400 shrink-0">日體重 / 週平均</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-[11px] text-slate-300">最新 <strong class="text-white">${latestLabel}</strong> · 週均 <strong class="text-cyan-300">${avgLabel}</strong></span>
              <span class="px-2 py-0.5 rounded-lg bg-obsidian-950/90 border border-slate-700/80 text-[10px] font-semibold text-fuchsia-300 flex items-center gap-1">
                <span>${isOpen ? '收合' : '展開'}</span>
                <i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3"></i>
              </span>
            </div>
          </button>
          ${isOpen ? `
            <div class="px-4 pb-4 pt-1 border-t border-slate-800/80 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="inline-flex rounded-xl bg-obsidian-950/90 border border-slate-800 p-0.5 text-[11px]">
                  <button type="button" onclick="setWeightChartMode('daily')" class="px-2.5 py-1 rounded-lg font-semibold transition ${weightChartMode === 'daily' ? 'bg-fuchsia-600/30 text-fuchsia-200 border border-fuchsia-400/50' : 'text-slate-400 hover:text-slate-200 border border-transparent'}">日＋週平均</button>
                  <button type="button" onclick="setWeightChartMode('weekly')" class="px-2.5 py-1 rounded-lg font-semibold transition ${weightChartMode === 'weekly' ? 'bg-cyan-600/30 text-cyan-200 border border-cyan-400/50' : 'text-slate-400 hover:text-slate-200 border border-transparent'}">每週平均</button>
                </div>
                <span class="text-[10px] text-slate-500">${weightChartMode === 'daily' ? '近 30 筆紀錄・藍線為 7 日滾動週平均' : '依每週一至週日彙整週平均（最多近 12 週）'}</span>
              </div>
              ${totalCount === 0 ? `<div class="text-xs text-slate-500 text-center py-6">尚未記錄體重，輸入今日體重後即可查看趨勢圖表</div>` : `<div class="h-56 sm:h-64"><canvas id="${canvasId}"></canvas></div>`}
            </div>
          ` : ''}
        </div>
      `;
    }

    function renderWeightTrendChart(canvasId) {
      if (typeof Chart === 'undefined') return;
      const wCtx = document.getElementById(canvasId);
      if (!wCtx) return;
      const key = canvasId === 'chart-diet-weight' ? 'diet_weight' : 'health_weight';
      if (chartInstances[key]) { try { chartInstances[key].destroy(); } catch (_) {} delete chartInstances[key]; }

      const allSorted = [...(state.weights || [])].sort((a, b) => a.date.localeCompare(b.date));
      if (allSorted.length === 0) return;

      const gridCol = 'rgba(148,163,184,0.12)';
      const tickCol = '#94a3b8';
      const targetW = state.settings.targetWeight ? Number(state.settings.targetWeight) : null;

      let labels = [];
      let datasets = [];

      if (weightChartMode === 'weekly') {
        const weekMap = new Map();
        allSorted.forEach(w => {
          const wk = getISOWeekKey(w.date);
          if (!weekMap.has(wk.key)) weekMap.set(wk.key, { label: wk.label, sum: 0, count: 0 });
          const entry = weekMap.get(wk.key);
          entry.sum += Number(w.kg || 0);
          entry.count += 1;
        });
        const weeks = [...weekMap.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-12);
        labels = weeks.map(x => x[1].label);
        const avgVals = weeks.map(x => +(x[1].sum / x[1].count).toFixed(2));
        datasets = [{
          label: '每週平均體重 (kg)',
          data: avgVals,
          borderColor: '#22d3ee',
          backgroundColor: 'rgba(34,211,238,0.18)',
          borderWidth: 2.5,
          tension: 0.25,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: '#67e8f9'
        }];
        if (targetW) {
          datasets.push({ label: '目標體重', data: labels.map(() => targetW), borderColor: '#34d399', borderDash: [6, 4], borderWidth: 1.8, pointRadius: 0, fill: false });
        }
      } else {
        const recent = allSorted.slice(-30);
        labels = recent.map(w => w.date.slice(5));
        const dailyVals = recent.map(w => Number(w.kg || 0));
        const rolling7 = recent.map(w => {
          const tEnd = new Date(w.date + 'T00:00:00Z').getTime();
          const tStart = tEnd - 6 * 86400000;
          const win = allSorted.filter(x => {
            const tx = new Date(x.date + 'T00:00:00Z').getTime();
            return tx >= tStart && tx <= tEnd;
          });
          if (!win.length) return Number(w.kg || 0);
          return +(win.reduce((a, b) => a + Number(b.kg || 0), 0) / win.length).toFixed(2);
        });
        datasets = [
          {
            label: '日體重 (kg)',
            data: dailyVals,
            borderColor: 'rgba(232,121,249,0.85)',
            backgroundColor: 'rgba(232,121,249,0.12)',
            borderWidth: 2,
            tension: 0.2,
            fill: true,
            pointRadius: 3.5,
            pointBackgroundColor: '#f0abfc'
          },
          {
            label: '週平均體重 (kg)',
            data: rolling7,
            borderColor: '#22d3ee',
            backgroundColor: 'transparent',
            borderWidth: 2.6,
            tension: 0.3,
            fill: false,
            pointRadius: 2.5,
            pointBackgroundColor: '#67e8f9'
          }
        ];
        if (targetW) {
          datasets.push({ label: '目標體重', data: labels.map(() => targetW), borderColor: '#34d399', borderDash: [6, 4], borderWidth: 1.8, pointRadius: 0, fill: false });
        }
      }

      chartInstances[key] = new Chart(wCtx, {
        type: 'line',
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { labels: { color: '#cbd5e1', font: { size: 11 } } },
            tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y} kg` } }
          },
          scales: {
            x: { ticks: { color: tickCol, font: { size: 10 }, maxRotation: 30 }, grid: { display: false } },
            y: { ticks: { color: tickCol, font: { size: 10 } }, grid: { color: gridCol } }
          }
        }
      });
    }

    function renderHealthAnalyticsCharts() {
      if (typeof Chart === 'undefined') return;
      const recent14 = getRecentDates(14);
      const recent30 = getRecentDates(30);
      const calTarget = state.settings.calorieTarget || 2000;
      const gridCol = 'rgba(148,163,184,0.12)';
      const tickCol = '#94a3b8';

      // 1. 14d Calorie Bar + Target Line
      const calCtx = document.getElementById('chart-health-cal');
      if (calCtx) {
        const calData = recent14.map(d => state.meals.filter(m => m.date === d).reduce((a, b) => a + Number(b.calories || 0), 0));
        chartInstances.health_cal = new Chart(calCtx, {
          type: 'bar',
          data: {
            labels: recent14.map(d => d.slice(5)),
            datasets: [
              { label: '每日攝取 (kcal)', data: calData, backgroundColor: calData.map(v => v > calTarget * 1.15 ? 'rgba(244,63,94,0.75)' : v > calTarget ? 'rgba(251,191,36,0.75)' : 'rgba(16,185,129,0.75)'), borderRadius: 6 },
              { label: '目標熱量', data: recent14.map(() => calTarget), type: 'line', borderColor: '#38bdf8', borderDash: [5, 5], borderWidth: 2, pointRadius: 0, fill: false }
            ]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } }, scales: { x: { ticks: { color: tickCol, font: { size: 10 } }, grid: { display: false } }, y: { ticks: { color: tickCol, font: { size: 10 } }, grid: { color: gridCol } } } }
        });
      }

      // 2. 14d Workout Count Bar
      const woBarCtx = document.getElementById('chart-health-wo-bar');
      if (woBarCtx) {
        const woData = recent14.map(d => state.workouts.filter(w => w.date === d).length);
        chartInstances.health_wo_bar = new Chart(woBarCtx, {
          type: 'bar',
          data: {
            labels: recent14.map(d => d.slice(5)),
            datasets: [{ label: '每日完成動作數 (項)', data: woData, backgroundColor: 'rgba(34,211,238,0.75)', borderColor: '#22d3ee', borderWidth: 1, borderRadius: 6 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } }, scales: { x: { ticks: { color: tickCol, font: { size: 10 } }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: tickCol, font: { size: 10 }, stepSize: 1 }, grid: { color: gridCol } } } }
        });
      }

      // 2b. Body Part Balance Horizontal Bar (Major Group Overview OR Selected Group Sub-Parts)
      const woPartsCtx = document.getElementById('chart-health-wo-parts');
      if (woPartsCtx) {
        const rangeDates = workoutPartsChartDays === 30 ? recent30 : getRecentDates(7);
        const allParts = getWorkoutBodyParts();
        const partMap = {};
        allParts.forEach(p => { partMap[p] = 0; });
        state.workouts.filter(w => rangeDates.includes(w.date)).forEach(w => {
          if (Array.isArray(w.parts)) {
            w.parts.forEach(p => { partMap[p] = (partMap[p] || 0) + 1; });
          }
        });
        const activeGrpKey = selectedWorkoutPartGroup && getWorkoutPartGroups().some(g => g.key === selectedWorkoutPartGroup)
          ? selectedWorkoutPartGroup : null;

        if (activeGrpKey) {
          const gm = getWorkoutPartGroupMeta(activeGrpKey);
          const subEntries = allParts.filter(p => getWorkoutPartGroup(p) === activeGrpKey)
            .map(p => [p, partMap[p] || 0])
            .sort((a, b) => b[1] - a[1]);
          chartInstances.health_wo_parts = new Chart(woPartsCtx, {
            type: 'bar',
            data: {
              labels: subEntries.map(x => x[0]),
              datasets: [{
                label: `${activeGrpKey}細項（近 ${workoutPartsChartDays} 天次數）`,
                data: subEntries.map(x => x[1]),
                backgroundColor: subEntries.map(x => x[1] === 0 ? 'rgba(100,116,139,0.28)' : gm.bg.replace('0.14', '0.78')),
                borderColor: subEntries.map(x => x[1] === 0 ? '#64748b' : gm.color),
                borderWidth: 1,
                borderRadius: 6
              }]
            },
            options: {
              indexAxis: 'y',
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } },
              scales: {
                x: { beginAtZero: true, ticks: { color: tickCol, font: { size: 10 }, stepSize: 1 }, grid: { color: gridCol } },
                y: { ticks: { color: '#e2e8f0', font: { size: 11 } }, grid: { display: false } }
              }
            }
          });
        } else {
          const grpEntries = getWorkoutPartGroups().map(gm => {
            const subs = allParts.filter(p => getWorkoutPartGroup(p) === gm.key);
            if (subs.length === 0) return null;
            const total = subs.reduce((a, p) => a + (partMap[p] || 0), 0);
            return { key: gm.key, total, color: gm.color, bg: gm.bg };
          }).filter(Boolean);
          chartInstances.health_wo_parts = new Chart(woPartsCtx, {
            type: 'bar',
            data: {
              labels: grpEntries.map(x => x.key),
              datasets: [{
                label: `大分類訓練次數（近 ${workoutPartsChartDays} 天）`,
                data: grpEntries.map(x => x.total),
                backgroundColor: grpEntries.map(x => x.total === 0 ? 'rgba(100,116,139,0.28)' : x.bg.replace('0.14', '0.78').replace('0.12', '0.78')),
                borderColor: grpEntries.map(x => x.total === 0 ? '#64748b' : x.color),
                borderWidth: 1,
                borderRadius: 6
              }]
            },
            options: {
              indexAxis: 'y',
              responsive: true,
              maintainAspectRatio: false,
              onClick: (_, elements) => {
                if (elements && elements.length > 0) {
                  const idx = elements[0].index;
                  if (grpEntries[idx]) setWorkoutPartGroup(grpEntries[idx].key);
                }
              },
              plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } },
              scales: {
                x: { beginAtZero: true, ticks: { color: tickCol, font: { size: 10 }, stepSize: 1 }, grid: { color: gridCol } },
                y: { ticks: { color: '#e2e8f0', font: { size: 11 } }, grid: { display: false } }
              }
            }
          });
        }
      }

      // 3. 30d Workout Category Doughnut
      const woPieCtx = document.getElementById('chart-health-wo-pie');
      if (woPieCtx) {
        const catMap = {};
        state.workouts.filter(w => recent30.includes(w.date)).forEach(w => {
          const k = w.type || '其他';
          catMap[k] = (catMap[k] || 0) + 1;
        });
        const labels = Object.keys(catMap);
        const vals = Object.values(catMap);
        const palette = ['#22d3ee', '#34d399', '#a78bfa', '#f472b6', '#fbbf24', '#38bdf8', '#fb7185', '#818cf8'];
        chartInstances.health_wo_pie = new Chart(woPieCtx, {
          type: 'doughnut',
          data: {
            labels: labels.length ? labels : ['尚無近 30 天資料'],
            datasets: [{ data: vals.length ? vals : [1], backgroundColor: labels.length ? palette : ['#334155'], borderWidth: 0 }]
          },
          options: { responsive: true, maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { size: 10 }, boxWidth: 10 } } } }
        });
      }

      // 4. Weight Trend Line (Daily + Weekly Avg, collapsible)
      if (weightChartExpanded) {
        renderWeightTrendChart('chart-health-weight');
      }
    }

    // ---- Habits & Short-Term Goals Handlers ----
    function openNewHabitModal() {
      openModal(`<h3 class="text-lg font-bold text-white mb-3">新增每日習慣</h3><form onsubmit="createHabit(event)" class="space-y-3"><input id="nh-name" type="text" required placeholder="習慣名稱" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" /><div class="flex gap-2"><button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button><button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">新增</button></div></form>`);
    }
    function createHabit(e) { e.preventDefault(); const name = document.getElementById('nh-name').value.trim(); if (!name) return; state.habits.push({ id: uid('h'), name, gold: 40, logs: {} }); saveState(); closeModal(); renderCurrentView(); }
    function toggleHabitToday(id) { toggleHabitDate(id, getTodayStr()); }
    function toggleHabitDate(id, d) {
      const h = state.habits.find(x => x.id === id); if (!h) return;
      if (h.logs[d]) { delete h.logs[d]; saveState(); }
      else {
        h.logs[d] = true;
        playSfx('habit');
        const streak = calcHabitStreak(h);
        if (!h.streakClaimed) h.streakClaimed = {};
        let streakChests = 0, streakTag = '';
        [[30, 4], [14, 2], [7, 1]].forEach(([days, ch]) => {
          if (streak >= days && !h.streakClaimed[days]) { h.streakClaimed[days] = true; streakChests += ch; streakTag = `（達成連續 ${days} 天連擊大禮 +${ch} 寶箱！）`; }
        });
        if (d === getTodayStr()) grantDisciplineExp(8, 'habit', 4);
        grantLifeReward({ gold: h.gold || 40, mana: 10, chests: streakChests, stat: h.stat, statGain: 1, reason: `習慣打卡：${h.name}${streakTag}` });
      }
      renderCurrentView();
    }
    function deleteHabit(id) { state.habits = state.habits.filter(h => h.id !== id); saveState(); renderCurrentView(); }
    function openEditHabitModal(id) {
      const h = (state.habits || []).find(x => x.id === id);
      if (!h) return;
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">編輯每日習慣</h3>
        <form onsubmit="saveEditHabit(event, '${h.id}')" class="space-y-3">
          <div>
            <label class="text-xs text-slate-400">習慣名稱</label>
            <input id="edit-habit-name" type="text" required value="${esc(h.name)}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          </div>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="confirmDeleteHabit('${h.id}')" class="px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-sm font-semibold">刪除</button>
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">儲存</button>
          </div>
        </form>
      `);
    }
    function saveEditHabit(e, id) {
      e.preventDefault();
      const name = document.getElementById('edit-habit-name').value.trim();
      if (!name) return;
      const h = (state.habits || []).find(x => x.id === id);
      if (h) { h.name = name; saveState(); renderCurrentView(); showToast('已更新習慣名稱', 'success'); }
      closeModal();
    }
    function confirmDeleteHabit(id) {
      const h = (state.habits || []).find(x => x.id === id);
      if (!h) return;
      openConfirmModal({
        title: '刪除每日習慣',
        desc: `確定要刪除「${h.name}」嗎？連續紀錄也會一併移除。`,
        confirmLabel: '確定刪除',
        onConfirm: () => { deleteHabit(id); showToast('已刪除習慣', 'info'); }
      });
    }

    function openShortGoalModal(editId = null) {
      const g = editId ? (state.shortGoals || []).find(x => x.id === editId) : null;
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">${g ? '編輯短期小目標' : '建立短期小目標'}</h3>
        <form onsubmit="saveShortGoal(event, '${editId || ''}')" class="space-y-3">
          <div>
            <label class="text-xs text-slate-400">目標名稱</label>
            <input id="sg-title" type="text" required value="${esc(g ? g.title : '')}" placeholder="例：14 天讀完 280 頁、30 天跑步 60 公里" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div><label class="text-xs text-slate-400">總目標量</label><input id="sg-target" type="number" min="1" step="any" required value="${g ? g.target : 100}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" /></div>
            <div><label class="text-xs text-slate-400">單位</label><input id="sg-unit" type="text" required value="${esc(g ? g.unit : '頁')}" placeholder="頁/分/次" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" /></div>
            <div><label class="text-xs text-slate-400">預設單次步長</label><input id="sg-step" type="number" min="1" step="any" required value="${g ? g.step : 10}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" /></div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="text-xs text-slate-400">目標天數 (3~60 天)</label><input id="sg-days" type="number" min="3" max="60" required value="${g ? (g.durationDays || 14) : 14}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" /></div>
            <div><label class="text-xs text-slate-400">目前已完成</label><input id="sg-current" type="number" min="0" step="any" value="${g ? (g.current || 0) : 0}" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" /></div>
          </div>
          <div class="text-[11px] text-slate-400 bg-obsidian-950/70 p-2.5 rounded-xl border border-slate-800">
            達標獎勵：≤7 天（15 分鐘掛機金幣 + 1 AP）｜8~14 天（30 分鐘掛機金幣 + 1 AP）｜≥15 天（45 分鐘掛機金幣 + 2 AP + 1 裝備寶箱）
          </div>
          <div class="flex gap-2">
            ${g ? `<button type="button" onclick="confirmDeleteShortGoal('${g.id}')" class="px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-sm font-semibold">刪除</button>` : ''}
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-semibold">儲存目標</button>
          </div>
        </form>
      `);
    }
    function saveShortGoal(e, editId) {
      e.preventDefault();
      const title = document.getElementById('sg-title').value.trim();
      const target = Math.max(1, Number(document.getElementById('sg-target').value) || 10);
      const unit = document.getElementById('sg-unit').value.trim() || '次';
      const step = Math.max(1, Number(document.getElementById('sg-step').value) || 1);
      const durationDays = Math.max(3, Math.min(60, Number(document.getElementById('sg-days').value) || 14));
      const current = Math.max(0, Number(document.getElementById('sg-current').value) || 0);
      if (!title) return;
      if (!Array.isArray(state.shortGoals)) state.shortGoals = [];
      const today = getTodayStr();
      if (editId) {
        const g = state.shortGoals.find(x => x.id === editId);
        if (g) {
          g.title = title; g.target = target; g.unit = unit; g.step = step; g.durationDays = durationDays;
          g.current = Math.min(target, current);
          g.deadline = shiftDateStr(g.createdDate || today, durationDays);
        }
      } else {
        state.shortGoals.unshift({
          id: uid('sg'), title, target, current: Math.min(target, current), unit, step, durationDays,
          createdDate: today, deadline: shiftDateStr(today, durationDays), completed: false, dailyRewarded: {}, rewardClaimed: false
        });
      }
      saveState(); closeModal(); renderCurrentView();
    }
    function openCustomAdvanceGoalModal(id) {
      const g = (state.shortGoals || []).find(x => x.id === id); if (!g) return;
      openModal(`
        <h3 class="text-lg font-bold text-white mb-2">推進目標：${esc(g.title)}</h3>
        <p class="text-xs text-slate-400 mb-3">目前進度：${g.current || 0} / ${g.target} ${esc(g.unit)}</p>
        <form onsubmit="submitCustomAdvanceGoal(event, '${id}')" class="space-y-3">
          <input id="sg-adv-val" type="number" step="any" min="0.1" value="${g.step || 1}" required class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-white" />
          <div class="flex gap-2">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-semibold">確認推進</button>
          </div>
        </form>
      `);
    }
    function submitCustomAdvanceGoal(e, id) {
      e.preventDefault();
      const val = Number(document.getElementById('sg-adv-val').value) || 0;
      closeModal();
      if (val > 0) advanceShortGoal(id, val);
    }
    function advanceShortGoal(id, delta) {
      const g = (state.shortGoals || []).find(x => x.id === id); if (!g || g.completed) return;
      const today = getTodayStr();
      g.current = Math.min(g.target, +(Number(g.current || 0) + Number(delta || 0)).toFixed(2));
      g.lastProgressDate = today;
      if (!g.dailyRewarded) g.dailyRewarded = {};
      if (!g.dailyRewarded[today]) {
        g.dailyRewarded[today] = true;
        grantDisciplineExp(10, 'goal_adv', 1);
        grantLifeReward({ gold: 30, mana: 8, stat: 'dis', statGain: 1, reason: `短期目標推進：${g.title} (+${delta}${g.unit})` });
      }
      if (g.current >= g.target && !g.rewardClaimed) {
        g.completed = true;
        g.completedDate = today;
        g.rewardClaimed = true;
        const days = Number(g.durationDays || 14);
        const idleMins = days >= 15 ? 45 : (days >= 8 ? 30 : 15);
        const apGain = days >= 15 ? 2 : 1;
        const chestGain = days >= 15 ? 1 : 0;
        const bonusGoldRaw = Math.max(50, safeMulCap(calcIdleGoldPerMin(), idleMins, 1e292));
        const bonusGold = bonusGoldRaw < 1e15 ? Math.round(bonusGoldRaw) : bonusGoldRaw;
        state.game.gold = safeClampNum(state.game.gold + bonusGold, 1e292);
        state.game.apEarned = (state.game.apEarned || 0) + apGain;
        if (chestGain > 0) state.game.chests = (state.game.chests || 0) + chestGain;
        addLifeBuff({ furyMins: 45, furyMult: 4.0, goldRushMins: days >= 15 ? 45 : 0, resetSkills: true });
        grantDisciplineExp(35, 'goal_done', 10);
        const _lbGoal = getLifeBuffSummary();
        const buffNote = days >= 15
          ? ` · 45分狂暴${fmtMultCompact(_lbGoal.furyMult)}＆黃金${fmtMultCompact(_lbGoal.goldRushMult)}＋滿魔零CD`
          : ` · 45分狂暴${fmtMultCompact(_lbGoal.furyMult)}＋滿魔零CD`;
        state.activityLog.unshift({
          id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5),
          reason: `短期目標達標：${g.title}（+${apGain} AP${chestGain ? ` +${chestGain} 寶箱` : ''}${buffNote}）`,
          gold: bonusGold, chests: chestGain, relics: 0
        });
        if (typeof launchConfetti === 'function') launchConfetti();
        showToast(`🎉 短期目標達成！+${fmtNum(bonusGold)} 金幣、+${apGain} AP${chestGain ? `、+${chestGain} 裝備寶箱` : ''}${buffNote}`, 'gold');
      }
      saveState();
      renderCurrentView();
    }
    function deleteShortGoal(id) { state.shortGoals = (state.shortGoals || []).filter(x => x.id !== id); saveState(); renderCurrentView(); }
    function confirmDeleteShortGoal(id) {
      const g = (state.shortGoals || []).find(x => x.id === id);
      if (!g) return;
      openConfirmModal({
        title: '刪除短期目標',
        desc: `確定要刪除「${g.title}」嗎？`,
        confirmLabel: '確定刪除',
        onConfirm: () => { deleteShortGoal(id); showToast('已刪除短期目標', 'info'); }
      });
    }
    function askDeleteWeight(id) {
      const w = (state.weights || []).find(x => x.id === id);
      if (!w) return;
      openConfirmModal({
        title: '刪除體重紀錄',
        desc: `確定要刪除 ${w.date} 的體重紀錄（${w.kg} kg）嗎？`,
        onConfirm: () => { deleteWeight(id); showToast('已刪除體重紀錄', 'info'); }
      });
    }
    function askDeleteWorkout(id) {
      const w = (state.workouts || []).find(x => x.id === id);
      if (!w) return;
      openConfirmModal({
        title: '刪除運動紀錄',
        desc: `確定要刪除 ${w.date} 的「${w.name || w.type || '運動'}」紀錄嗎？`,
        onConfirm: () => { deleteWorkout(id); showToast('已刪除運動紀錄', 'info'); }
      });
    }
    function askDeleteTransaction(id) {
      const t = (state.transactions || []).find(x => x.id === id);
      if (!t) return;
      openConfirmModal({
        title: '刪除收支紀錄',
        desc: `確定要刪除「${t.note || t.category || '紀錄'}」（NT$ ${Number(t.amount || 0).toLocaleString()}）嗎？`,
        onConfirm: () => { deleteTransaction(id); showToast('已刪除收支紀錄', 'info'); }
      });
    }
    function askDeleteCoolingItem(id) {
      const it = (state.coolingItems || []).find(x => x.id === id);
      if (!it) return;
      openConfirmModal({
        title: '移除冷卻項目',
        desc: `確定要移除「${it.name || '項目'}」（NT$ ${Number(it.amount || 0).toLocaleString()}）嗎？`,
        onConfirm: () => { deleteCoolingItem(id); showToast('已移除冷卻項目', 'info'); }
      });
    }
    function askDeleteRecurringTx(id) {
      const r = (state.recurringTxs || []).find(x => x.id === id);
      if (!r) return;
      openConfirmModal({
        title: '刪除固定收支規則',
        desc: `確定要刪除「${r.title || r.category || '規則'}」（NT$ ${Number(r.amount || 0).toLocaleString()}）嗎？`,
        onConfirm: () => { deleteRecurringTx(id); showToast('已刪除固定收支規則', 'info'); }
      });
    }

    // ---- Water, Weight & Diet Handlers ----
    function addWater(ml) {
      const today = getTodayStr(), prev = state.waterLogs[today] || 0, next = Math.max(0, prev + ml);
      state.waterLogs[today] = next;
      const goal = state.settings.waterGoal || 2000;
      if (ml > 0) {
        const syn = (1 + getArtSum('waterSynergy')) * (typeof getArtifactAwakeningSummary === 'function' ? getArtifactAwakeningSummary().waterMult : 1);
        let gold = Math.round(14 * syn), mana = Math.round(10 * syn), reason = `飲水 +${ml}ml`;
        if (next >= goal && !state.waterGoalRewarded[today]) { state.waterGoalRewarded[today] = true; gold += Math.round(80 * syn); mana += 25; reason = `飲水達標 ${goal}ml！`; grantDisciplineExp(15, 'water_goal', 1); }
        grantLifeReward({ gold, mana, stat: 'vit', statGain: next >= goal && prev < goal ? 2 : 0, reason });
        if (next >= goal) checkHealthStreakMilestones('water');
      } else saveState();
      renderCurrentView();
    }
    function openWaterGoalModal() { openModal(`<h3 class="text-lg font-bold text-white mb-3">每日飲水目標 (ml)</h3><form onsubmit="saveWaterGoal(event)" class="space-y-3"><input id="wg-input" type="number" min="500" max="6000" step="100" value="${state.settings.waterGoal}" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-white" required /><div class="flex gap-2"><button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button><button type="submit" class="flex-1 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold">儲存</button></div></form>`); }
    function saveWaterGoal(e) { e.preventDefault(); state.settings.waterGoal = Math.max(500, Number(document.getElementById('wg-input').value) || 2000); saveState(); closeModal(); renderCurrentView(); }

    function openCalorieTargetModal() { openModal(`<h3 class="text-lg font-bold text-white mb-3">每日熱量目標 (kcal)</h3><form onsubmit="saveCalorieTarget(event)" class="space-y-3"><input id="ct-input" type="number" min="1000" max="5000" step="50" value="${state.settings.calorieTarget || 2000}" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-white" required /><div class="flex gap-2"><button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button><button type="submit" class="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold">儲存</button></div></form>`); }
    function saveCalorieTarget(e) { e.preventDefault(); state.settings.calorieTarget = Math.max(1000, Number(document.getElementById('ct-input').value) || 2000); saveState(); closeModal(); renderCurrentView(); }

    function openTargetWeightModal() { openModal(`<h3 class="text-lg font-bold text-white mb-3">設定目標體重 (kg)</h3><form onsubmit="saveTargetWeight(event)" class="space-y-3"><input id="tw-input" type="number" min="30" max="200" step="0.01" value="${state.settings.targetWeight || 70}" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-white" required /><div class="flex gap-2"><button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button><button type="submit" class="flex-1 py-2.5 rounded-xl bg-fuchsia-600 text-white text-sm font-semibold">儲存</button></div></form>`); }
    function saveTargetWeight(e) { e.preventDefault(); state.settings.targetWeight = +(Number(document.getElementById('tw-input').value) || 70).toFixed(2); saveState(); closeModal(); renderCurrentView(); }

    function addWeight(e) {
      e.preventDefault();
      const kg = +(Number(document.getElementById('weight-kg').value) || 0).toFixed(2);
      if (kg < 20 || kg > 250) return;
      const note = document.getElementById('weight-note').value.trim();
      const today = getTodayStr();
      if (!Array.isArray(state.weights)) state.weights = [];
      if (!state.weightRewarded) state.weightRewarded = {};
      const existing = state.weights.find(w => w.date === today);
      if (existing) { existing.kg = kg; existing.note = note; }
      else { state.weights.unshift({ id: uid('wt'), date: today, kg, note }); }
      if (!state.weightRewarded[today]) {
        state.weightRewarded[today] = true;
        grantDisciplineExp(10, 'weight', 1);
        grantLifeReward({ gold: 25, mana: 8, stat: 'vit', statGain: 1, reason: `體重追蹤：${kg} kg` });
      } else {
        saveState();
        showToast(`已更新今日體重為 ${kg} kg`);
      }
      renderCurrentView();
    }
    function deleteWeight(id) { state.weights = (state.weights || []).filter(w => w.id !== id); saveState(); renderCurrentView(); }
    function openEditWeightModal(id) {
      const w = (state.weights || []).find(x => x.id === id);
      if (!w) return;
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">編輯體重紀錄</h3>
        <form onsubmit="saveEditedWeight(event, '${id}')" class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">日期</label>
              <input id="ew-date" type="date" required value="${esc(w.date)}" class="w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            </div>
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">體重 (kg)</label>
              <input id="ew-kg" type="number" step="0.01" min="20" max="250" required value="${w.kg}" class="w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            </div>
          </div>
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">備註</label>
            <input id="ew-note" type="text" value="${esc(w.note || '')}" placeholder="備註（如：空腹）" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          </div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-fuchsia-600 text-white font-semibold text-sm">儲存變更</button>
            <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
          </div>
        </form>
        <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-500">需移除這筆體重紀錄？</span>
          <div id="ew-del-wrap">
            <button type="button" onclick="showTwoStepDelete('ew-del-wrap', 'confirmDeleteWeightFromModal', 'openEditWeightModal', '${esc(id)}', '確定刪除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">刪除紀錄</button>
          </div>
        </div>
      `);
    }
    function confirmDeleteWeightFromModal(id) { deleteWeight(id); closeModal(); showToast('已刪除體重紀錄', 'info'); }
    function saveEditedWeight(e, id) {
      e.preventDefault();
      const w = (state.weights || []).find(x => x.id === id);
      if (!w) return;
      const date = (document.getElementById('ew-date').value || '').trim();
      const kg = +(Number(document.getElementById('ew-kg').value) || 0).toFixed(2);
      if (!date || kg < 20 || kg > 250) return;
      w.date = date;
      w.kg = kg;
      w.note = (document.getElementById('ew-note').value || '').trim();
      saveState();
      closeModal();
      showToast('已更新體重紀錄');
      renderCurrentView();
    }

    const DEFAULT_MEAL_TYPES = ['早餐', '午餐', '晚餐', '點心'];
    function getMealTypes() {
      if (!Array.isArray(state.mealTypes) || state.mealTypes.length === 0) {
        state.mealTypes = [...DEFAULT_MEAL_TYPES];
      }
      return state.mealTypes;
    }

    let _mtRenameIdx = -1;
    let _mtConfirmDelIdx = -1;

    function openMealTypesModal(resetUi = false) {
      if (resetUi && typeof markOnboardingFlag === 'function') markOnboardingFlag('openedMealTypes');
      if (resetUi) { _mtRenameIdx = -1; _mtConfirmDelIdx = -1; }
      const types = getMealTypes();
      const rowsHtml = types.map((t, idx) => {
        if (_mtRenameIdx === idx) {
          const innerDel = types.length <= 1
            ? `<span class="text-[10px] text-slate-500">至少需保留 1 個類別</span>`
            : _mtConfirmDelIdx === idx
              ? `<div class="flex items-center gap-1.5">
                   <span class="text-[10px] text-rose-300">確定刪除此類別？</span>
                   <button onclick="confirmDeleteMealType(${idx})" class="px-2 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-bold shrink-0">確定刪除</button>
                   <button onclick="cancelMealTypeDeleteOnly(${idx})" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[10px] shrink-0">取消</button>
                 </div>`
              : `<button onclick="askDeleteMealType(${idx})" class="px-2 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[10px] font-bold shrink-0">刪除類別</button>`;
          return `
            <div class="p-2 rounded-xl bg-obsidian-950 border border-emerald-500/50 space-y-2">
              <div class="flex items-center gap-1.5">
                <input id="mt-rename-input" type="text" value="${esc(t)}" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                <button onclick="saveRenameMealType(${idx})" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold shrink-0">儲存</button>
                <button onclick="cancelMealTypeInline()" class="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-[11px] shrink-0">取消</button>
              </div>
              <div class="flex items-center justify-end pt-1.5 border-t border-slate-800/80">${innerDel}</div>
            </div>`;
        }
        const delUi = `<button onclick="startMealTypeRename(${idx})" class="p-1.5 rounded-lg bg-slate-800/80 text-slate-300 hover:text-cyan-300 text-xs" title="編輯">✎</button>`;
        return `
          <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-obsidian-950/85 border border-slate-800">
            <div class="flex items-center gap-2 min-w-0">
              <div class="flex flex-col leading-none">
                <button onclick="moveMealType(${idx}, -1)" class="text-[10px] px-1 ${idx === 0 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-emerald-300'}" ${idx === 0 ? 'disabled' : ''} title="上移">▲</button>
                <button onclick="moveMealType(${idx}, 1)" class="text-[10px] px-1 ${idx === types.length - 1 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-emerald-300'}" ${idx === types.length - 1 ? 'disabled' : ''} title="下移">▼</button>
              </div>
              <span class="text-xs font-bold text-white truncate">${esc(t)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">${delUi}</div>
          </div>`;
      }).join('');

      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="settings-2" class="w-4 h-4 text-emerald-400"></i>
                <span>飲食類別設定</span>
              </h3>
              <p class="text-[11px] text-slate-400 mt-0.5">可自訂新增、改名、排序或刪除餐別；改名會同步更新既有紀錄與常用餐點</p>
            </div>
            <button onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <form onsubmit="addMealType(event)" class="flex gap-2">
            <input id="mt-new-input" type="text" maxlength="12" placeholder="輸入新類別（例：宵夜、訓練後）" class="flex-1 min-w-0 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            <button type="submit" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0">+ 新增</button>
          </form>
          <div class="space-y-1.5 max-h-[45vh] overflow-y-auto pr-1">${rowsHtml}</div>
          <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs">完成</button>
        </div>
      `);
      if (_mtRenameIdx >= 0) {
        const inp = document.getElementById('mt-rename-input');
        if (inp) { inp.focus(); inp.select(); }
      }
    }

    function cancelMealTypeInline() { _mtRenameIdx = -1; _mtConfirmDelIdx = -1; openMealTypesModal(false); }
    function startMealTypeRename(idx) { _mtConfirmDelIdx = -1; _mtRenameIdx = idx; openMealTypesModal(false); }
    function cancelMealTypeDeleteOnly(idx) { _mtConfirmDelIdx = -1; _mtRenameIdx = idx; openMealTypesModal(false); }
    function askDeleteMealType(idx) {
      if (getMealTypes().length <= 1) return;
      _mtRenameIdx = idx; _mtConfirmDelIdx = idx; openMealTypesModal(false);
    }

    function addMealType(e) {
      e.preventDefault();
      const inp = document.getElementById('mt-new-input');
      const val = (inp ? inp.value : '').trim();
      if (!val) return;
      const types = getMealTypes();
      if (types.includes(val)) { showToast(`已有「${val}」類別`, 'info'); return; }
      types.push(val);
      saveState();
      renderCurrentView();
      openMealTypesModal(true);
    }

    function saveRenameMealType(idx) {
      const inp = document.getElementById('mt-rename-input');
      const newName = (inp ? inp.value : '').trim();
      const types = getMealTypes();
      const oldName = types[idx];
      if (!newName || oldName === undefined) { cancelMealTypeInline(); return; }
      if (newName !== oldName && types.includes(newName)) { showToast(`已有「${newName}」類別`, 'info'); return; }
      if (newName !== oldName) {
        types[idx] = newName;
        (state.meals || []).forEach(m => { if (m.type === oldName) m.type = newName; });
        (state.mealPresets || []).forEach(mp => { if (mp.type === oldName) mp.type = newName; });
        saveState();
        renderCurrentView();
        showToast(`已將「${oldName}」改名為「${newName}」`, 'success');
      }
      openMealTypesModal(true);
    }

    function confirmDeleteMealType(idx) {
      const types = getMealTypes();
      if (types.length <= 1) return;
      const removed = types.splice(idx, 1)[0];
      saveState();
      renderCurrentView();
      showToast(`已移除類別「${removed}」（既有紀錄會保留原名稱）`, 'info');
      openMealTypesModal(true);
    }

    function moveMealType(idx, dir) {
      const types = getMealTypes();
      const target = idx + dir;
      if (target < 0 || target >= types.length) return;
      const tmp = types[idx];
      types[idx] = types[target];
      types[target] = tmp;
      saveState();
      renderCurrentView();
      openMealTypesModal(true);
    }

    function openEditMealModal(id) {
      const m = (state.meals || []).find(x => x.id === id);
      if (!m) return;
      const types = getMealTypes();
      const opts = types.includes(m.type) ? types : [m.type, ...types];
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">編輯飲食紀錄</h3>
        <form onsubmit="saveEditedMeal(event, '${id}')" class="space-y-3">
          <div class="grid grid-cols-3 gap-2">
            <select id="em-type" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white">
              ${opts.map(t => `<option value="${esc(t)}" ${m.type === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <input id="em-cal" type="number" min="0" value="${m.calories || 0}" placeholder="熱量 kcal" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            <input id="em-prot" type="number" min="0" value="${m.protein || 0}" placeholder="蛋白質 g" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
          </div>
          <input id="em-content" type="text" required value="${esc(m.content)}" placeholder="吃了什麼？" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          <div class="flex gap-2">
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">儲存變更</button>
            <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
          </div>
        </form>
        <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-500">需移除這筆飲食紀錄？</span>
          <div id="em-del-wrap">
            <button type="button" onclick="showTwoStepDelete('em-del-wrap', 'confirmDeleteMealFromModal', 'openEditMealModal', '${esc(id)}', '確定刪除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">刪除紀錄</button>
          </div>
        </div>
      `);
    }
    function confirmDeleteMealFromModal(id) { deleteMeal(id); closeModal(); showToast('已刪除飲食紀錄', 'info'); }

    function saveEditedMeal(e, id) {
      e.preventDefault();
      const m = (state.meals || []).find(x => x.id === id);
      if (!m) return;
      const content = document.getElementById('em-content').value.trim();
      if (!content) return;
      m.type = document.getElementById('em-type').value;
      m.calories = Number(document.getElementById('em-cal').value) || 0;
      m.protein = Number(document.getElementById('em-prot').value) || 0;
      m.content = content;
      saveState();
      closeModal();
      renderCurrentView();
      showToast('已更新飲食紀錄', 'success');
    }

    function openMealPresetModal(editId = null) {
      const mp = editId ? (state.mealPresets || []).find(x => x.id === editId) : null;
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">${mp ? '編輯常用餐點' : '新增常用餐點'}</h3>
        <form onsubmit="saveMealPreset(event, '${editId || ''}')" class="space-y-3">
          <input id="mp-name" type="text" required value="${esc(mp ? mp.name : '')}" placeholder="餐點名稱（例：雞胸肉便當）" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          <div class="grid grid-cols-3 gap-2">
            <select id="mp-type" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white">
              ${(mp && mp.type && !getMealTypes().includes(mp.type) ? [mp.type, ...getMealTypes()] : getMealTypes()).map(t => `<option value="${esc(t)}" ${mp && mp.type === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <input id="mp-cal" type="number" min="0" required value="${mp ? mp.calories : 400}" placeholder="熱量 kcal" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            <input id="mp-prot" type="number" min="0" value="${mp ? (mp.protein || 0) : 25}" placeholder="蛋白質 g" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold">儲存</button>
          </div>
        </form>
        ${mp ? `
          <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-500">需移除這個常用餐點？</span>
            <div id="mp-del-wrap">
              <button type="button" onclick="showTwoStepDelete('mp-del-wrap', 'confirmDeleteMealPresetFromModal', 'openMealPresetModal', '${esc(mp.id)}', '確定刪除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">刪除餐點</button>
            </div>
          </div>
        ` : ''}
      `);
    }
    function confirmDeleteMealPresetFromModal(id) { deleteMealPreset(id); closeModal(); showToast('已刪除常用餐點', 'info'); }
    function saveMealPreset(e, editId) {
      e.preventDefault();
      const name = document.getElementById('mp-name').value.trim(); if (!name) return;
      const obj = {
        id: editId || uid('mp'),
        name,
        type: document.getElementById('mp-type').value,
        calories: Number(document.getElementById('mp-cal').value) || 0,
        protein: Number(document.getElementById('mp-prot').value) || 0
      };
      if (!Array.isArray(state.mealPresets)) state.mealPresets = [];
      if (editId) {
        const idx = state.mealPresets.findIndex(x => x.id === editId);
        if (idx >= 0) state.mealPresets[idx] = obj;
      } else state.mealPresets.push(obj);
      saveState(); closeModal(); renderCurrentView();
    }
    function _upsertMealPreset({ name, type, calories, protein }) {
      const cleanName = String(name || '').trim();
      if (!cleanName) return { ok: false };
      if (!Array.isArray(state.mealPresets)) state.mealPresets = [];
      const existing = state.mealPresets.find(x => x.name === cleanName);
      if (existing) {
        existing.type = type;
        existing.calories = Number(calories) || 0;
        existing.protein = Number(protein) || 0;
        return { ok: true, updated: true, name: cleanName };
      }
      state.mealPresets.push({
        id: uid('mp'),
        name: cleanName,
        type,
        calories: Number(calories) || 0,
        protein: Number(protein) || 0
      });
      return { ok: true, updated: false, name: cleanName };
    }
    function saveCurrentMealAsPreset() {
      const cEl = document.getElementById('meal-content');
      const tEl = document.getElementById('meal-type');
      const calEl = document.getElementById('meal-cal');
      const pEl = document.getElementById('meal-protein');
      const name = cEl ? cEl.value.trim() : '';
      if (!name) {
        showToast('請先輸入「吃了什麼？」再存為常用餐點', 'info');
        if (cEl) cEl.focus();
        return;
      }
      const type = tEl ? tEl.value : getMealTypes()[0];
      const calories = calEl ? (Number(calEl.value) || 0) : 0;
      const protein = pEl ? (Number(pEl.value) || 0) : 0;
      const res = _upsertMealPreset({ name, type, calories, protein });
      if (!res.ok) return;
      saveState();
      renderCurrentView();
      // Keep current inputs populated so user can still tap 記錄飲食 right away
      const nc = document.getElementById('meal-content');
      const nt = document.getElementById('meal-type');
      const ncal = document.getElementById('meal-cal');
      const np = document.getElementById('meal-protein');
      if (nc) nc.value = name;
      if (nt) nt.value = type;
      if (ncal && calories > 0) ncal.value = String(calories);
      if (np && protein > 0) np.value = String(protein);
      showToast(res.updated ? `已更新常用餐點「${res.name}」` : `已加入常用餐點「${res.name}」`, 'success');
    }
    function saveMealLogAsPreset(mealId) {
      const m = (state.meals || []).find(x => x.id === mealId);
      if (!m) return;
      const res = _upsertMealPreset({ name: m.content, type: m.type, calories: m.calories || 0, protein: m.protein || 0 });
      if (!res.ok) return;
      saveState();
      renderCurrentView();
      showToast(res.updated ? `已更新常用餐點「${res.name}」` : `已將「${res.name}」存為常用餐點`, 'success');
    }
    function deleteMealPreset(id) { state.mealPresets = (state.mealPresets || []).filter(x => x.id !== id); saveState(); renderCurrentView(); }
    function quickLogMealPreset(id) {
      const mp = (state.mealPresets || []).find(x => x.id === id); if (!mp) return;
      state.meals.unshift({ id: uid('m'), date: getTodayStr(), type: mp.type, content: mp.name, calories: mp.calories || 0, protein: mp.protein || 0 });
      grantDisciplineExp(5, 'meal', 3);
      grantLifeReward({ gold: 25, mana: 6, stat: 'vit', statGain: 0, reason: `飲食快選：${mp.name}` });
      checkHealthStreakMilestones('diet');
      renderCurrentView();
    }
    function addMeal(e) {
      e.preventDefault();
      const c = document.getElementById('meal-content').value.trim(); if (!c) return;
      const protein = Number(document.getElementById('meal-protein').value) || 0;
      state.meals.unshift({ id: uid('m'), date: getTodayStr(), type: document.getElementById('meal-type').value, content: c, calories: Number(document.getElementById('meal-cal').value) || 0, protein });
      grantDisciplineExp(5, 'meal', 3);
      grantLifeReward({ gold: 25, mana: 6, stat: 'vit', statGain: 0, reason: `飲食：${c}` });
      checkHealthStreakMilestones('diet');
      renderCurrentView();
    }
    function deleteMeal(id) { state.meals = state.meals.filter(m => m.id !== id); saveState(); renderCurrentView(); }

    // ---- Workout Categories, Presets & Groups Handlers ----
    function setWorkoutCatFilter(c) { currentWorkoutCatFilter = c; renderCurrentView(); }
    function selectWorkoutDate(ds) {
      selectedWorkoutDate = ds;
      const p = ds.split('-').map(Number);
      workoutCalYear = p[0];
      workoutCalMonth = p[1] - 1;
      renderCurrentView();
    }
    function shiftWorkoutCalMonth(delta) {
      const base = (selectedWorkoutDate || getTodayStr()).split('-').map(Number);
      let y = workoutCalYear !== null ? workoutCalYear : base[0];
      let m = (workoutCalMonth !== null ? workoutCalMonth : (base[1] - 1)) + delta;
      if (m < 0) { m = 11; y -= 1; }
      else if (m > 11) { m = 0; y += 1; }
      workoutCalYear = y;
      workoutCalMonth = m;
      renderCurrentView();
    }

    function openManageWorkoutGroupsModal() {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedWorkoutTools');
      const groups = state.workoutGroups || [];
      const presets = state.workoutPresets || [];
      openModal(`
        <div class="flex items-center justify-between gap-2 mb-3">
          <h3 class="text-lg font-bold text-white">自訂課表管理</h3>
          <button onclick="openWorkoutGroupModal()" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold">+ 新增課表</button>
        </div>
        <div class="space-y-2.5 max-h-[60vh] overflow-y-auto mb-3">
          ${groups.length === 0 ? `<div class="text-xs text-slate-400 text-center py-6">尚無自訂課表，點擊右上方新增</div>` : groups.map(g => {
            const bound = (g.presetIds || []).map(pid => presets.find(p => p.id === pid)).filter(Boolean);
            const totalSets = bound.reduce((a, b) => a + (getCategoryFields(b.category).includes('sets') ? Number(b.sets || 0) : 0), 0);
            const totalMins = bound.reduce((a, b) => a + Number(b.duration || 0), 0);
            return `
              <div class="p-3 rounded-xl bg-obsidian-950 border border-emerald-500/30 space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-bold text-white text-sm">${esc(g.name)}</span>
                      <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px]">${esc(g.category || '綜合課表')}</span>
                    </div>
                    <div class="text-[11px] text-slate-400 mt-0.5">共 ${bound.length} 項${totalSets > 0 ? ` · ${totalSets} 組` : ''}${totalMins > 0 ? ` · 約 ${totalMins} 分` : ''}</div>
                  </div>
                  <div class="flex gap-2 shrink-0 text-xs">
                    <button onclick="openWorkoutGroupModal('${g.id}')" class="text-cyan-300 hover:text-cyan-200">編輯</button>
                    <button onclick="deleteWorkoutGroup('${g.id}'); openManageWorkoutGroupsModal();" class="text-slate-500 hover:text-rose-400">刪除</button>
                  </div>
                </div>
                <div class="space-y-1">
                  ${bound.map(bp => `
                    <div class="flex flex-wrap items-center justify-between gap-1 px-2 py-1 rounded-lg bg-slate-900/80 text-[11px]">
                      <span class="text-slate-200">${esc(bp.name)}</span>
                      <div class="flex flex-wrap gap-1">${renderWorkoutMetricBadges(bp, bp.category)}</div>
                    </div>
                  `).join('')}
                </div>
                <button onclick="logWorkoutGroup('${g.id}'); closeModal();" class="w-full py-1.5 rounded-lg bg-emerald-600/85 text-white text-xs font-semibold">⚡ 加入選定日期紀錄</button>
              </div>
            `;
          }).join('')}
        </div>
        <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm">完成</button>
      `);
    }

    function openManageWorkoutPresetsModal(catFilter = null) {
      if (catFilter !== null) currentWorkoutCatFilter = catFilter;
      const cats = state.workoutCategories || [];
      const presets = state.workoutPresets || [];
      const filtered = currentWorkoutCatFilter === '全部' ? presets : presets.filter(p => p.category === currentWorkoutCatFilter);
      openModal(`
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <h3 class="text-lg font-bold text-white">常用動作管理</h3>
          <button onclick="openWorkoutPresetModal()" class="px-3 py-1.5 rounded-xl bg-cyan-600 text-white text-xs font-semibold">+ 新增動作</button>
        </div>
        <div class="flex flex-wrap gap-1.5 mb-3">
          ${['全部', ...cats].map(c => `
            <button onclick="openManageWorkoutPresetsModal('${esc(c)}')" class="px-2.5 py-1 rounded-lg text-[11px] border ${currentWorkoutCatFilter === c ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-obsidian-950 border-slate-800 text-slate-400'}">${esc(c)}</button>
          `).join('')}
        </div>
        <div class="space-y-2 max-h-[55vh] overflow-y-auto mb-3">
          ${filtered.length === 0 ? `<div class="text-xs text-slate-400 text-center py-6">此類別尚無常用動作</div>` : filtered.map(p => `
            <div class="p-3 rounded-xl bg-obsidian-950 border border-slate-800 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="font-bold text-slate-100 text-sm">${esc(p.name)}</span>
                  <span class="ml-1.5 px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">${esc(p.category)}</span>
                  ${Array.isArray(p.parts) && p.parts.length > 0 ? `<div class="flex flex-wrap gap-1 mt-1">${renderWorkoutPartBadges(p.parts)}</div>` : ''}
                  ${p.note ? `<div class="text-[10px] text-slate-400 mt-0.5">備註：${esc(p.note)}</div>` : ''}
                </div>
                <div class="flex gap-2 shrink-0 text-xs">
                  <button onclick="openWorkoutPresetModal('${p.id}')" class="text-cyan-300 hover:text-cyan-200">編輯</button>
                  <button onclick="deleteWorkoutPreset('${p.id}'); openManageWorkoutPresetsModal();" class="text-slate-500 hover:text-rose-400">刪除</button>
                </div>
              </div>
              <div class="flex flex-wrap gap-1">${renderWorkoutMetricBadges(p, p.category)}</div>
              <button onclick="quickLogWorkoutPreset('${p.id}'); closeModal();" class="w-full py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-xs font-semibold">+ 加入選定日期紀錄</button>
            </div>
          `).join('')}
        </div>
        <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm">完成</button>
      `);
    }

    function refreshAdhocWorkoutFields() {
      const sel = document.getElementById('wo-type');
      const box = document.getElementById('wo-dynamic-fields');
      if (!sel || !box) return;
      box.innerHTML = renderDynamicWorkoutInputsHtml(sel.value, 'wo');
    }

    function openWorkoutCategoryModal(editingCat = null) {
      if (typeof markOnboardingFlag === 'function') markOnboardingFlag('openedWorkoutTools');
      const cats = state.workoutCategories || [];
      openModal(`
        <h3 class="text-lg font-bold text-white mb-1.5">管理運動類別與專屬欄位</h3>
        <p class="text-xs text-slate-400 mb-3">為每個類別勾選要帶出的獨立欄位（例：重訓帶出重量／次數／組數，有氧帶出時長／距離／坡度／速度）</p>
        <form onsubmit="addWorkoutCategory(event)" class="p-3 rounded-xl bg-obsidian-950/90 border border-slate-800 space-y-2.5 mb-3">
          <div class="flex gap-2">
            <input id="wc-new" type="text" required placeholder="新增類別名稱（例：核心訓練、游泳）" class="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white" />
            <button type="submit" class="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold shrink-0">+ 新增類別</button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${WORKOUT_FIELD_DEFS.map(d => `
              <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 cursor-pointer">
                <input type="checkbox" name="wc-new-field" value="${d.key}" ${['duration', 'calories'].includes(d.key) ? 'checked' : ''} class="accent-cyan-500" />
                <span>${d.label}</span>
              </label>
            `).join('')}
          </div>
        </form>
        <div class="space-y-2 max-h-64 overflow-y-auto mb-3">
          ${cats.map(c => {
            const cFields = getCategoryFields(c);
            const isEditing = editingCat === c;
            return `
              <div class="p-2.5 rounded-xl bg-obsidian-950 border ${isEditing ? 'border-cyan-500/60' : 'border-slate-800'} space-y-2">
                <div class="flex justify-between items-center gap-2 text-xs">
                  <div>
                    <span class="font-bold text-slate-100">${esc(c)}</span>
                    <div class="text-[10px] text-slate-400 mt-0.5">${cFields.map(k => (WORKOUT_FIELD_DEFS.find(d => d.key === k) || {}).label).filter(Boolean).join(' · ')}</div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="openWorkoutCategoryModal(${isEditing ? 'null' : `'${esc(c)}'`})" class="px-2 py-1 rounded-lg bg-slate-800 text-cyan-300 text-[11px]">${isEditing ? '收合' : '編輯欄位 ⚙'}</button>
                    ${cats.length > 1 ? `<button type="button" onclick="deleteWorkoutCategory('${esc(c)}')" class="text-slate-500 hover:text-rose-400 text-[11px]">刪除</button>` : ''}
                  </div>
                </div>
                ${isEditing ? `
                  <div class="pt-2 border-t border-slate-800 space-y-2">
                    <div class="flex flex-wrap gap-1.5">
                      ${WORKOUT_FIELD_DEFS.map(d => `
                        <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-200 cursor-pointer">
                          <input type="checkbox" name="wc-edit-field" value="${d.key}" ${cFields.includes(d.key) ? 'checked' : ''} class="accent-cyan-500" />
                          <span>${d.label} (${d.unit})</span>
                        </label>
                      `).join('')}
                    </div>
                    <button type="button" onclick="saveWorkoutCategoryFields('${esc(c)}')" class="w-full py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-semibold">儲存「${esc(c)}」欄位設定</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
        <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm">完成</button>
      `);
    }
    function addWorkoutCategory(e) {
      e.preventDefault();
      const val = document.getElementById('wc-new').value.trim();
      if (!val) return;
      const fields = Array.from(document.querySelectorAll('input[name="wc-new-field"]:checked')).map(el => el.value);
      if (!Array.isArray(state.workoutCategories)) state.workoutCategories = [];
      if (!state.workoutCategoryFields) state.workoutCategoryFields = {};
      if (!state.workoutCategories.includes(val)) state.workoutCategories.push(val);
      state.workoutCategoryFields[val] = fields;
      saveState();
      openWorkoutCategoryModal();
      renderCurrentView();
    }
    function saveWorkoutCategoryFields(cat) {
      const fields = Array.from(document.querySelectorAll('input[name="wc-edit-field"]:checked')).map(el => el.value);
      if (fields.length === 0) { showToast('請至少勾選 1 個欄位！'); return; }
      if (!state.workoutCategoryFields) state.workoutCategoryFields = {};
      state.workoutCategoryFields[cat] = fields;
      saveState();
      showToast(`已更新「${cat}」的顯示欄位`);
      openWorkoutCategoryModal(null);
      renderCurrentView();
    }
    function deleteWorkoutCategory(cat) {
      if ((state.workoutCategories || []).length <= 1) return;
      state.workoutCategories = state.workoutCategories.filter(c => c !== cat);
      if (state.workoutCategoryFields) delete state.workoutCategoryFields[cat];
      const fallbackCat = state.workoutCategories[0];
      if (Array.isArray(state.workoutPresets)) {
        state.workoutPresets.forEach(p => { if (p.category === cat) p.category = fallbackCat; });
      }
      if (Array.isArray(state.workoutGroups)) {
        state.workoutGroups.forEach(g => { if (g.category === cat) g.category = fallbackCat; });
      }
      if (currentWorkoutCatFilter === cat) currentWorkoutCatFilter = '全部';
      saveState();
      openWorkoutCategoryModal();
      renderCurrentView();
    }

    let _editingPresetSnapshot = null;
    function refreshWorkoutPresetDynamicFields() {
      const sel = document.getElementById('wp-cat');
      const box = document.getElementById('wp-dynamic-fields');
      if (!sel || !box) return;
      box.innerHTML = renderDynamicWorkoutInputsHtml(sel.value, 'wp', _editingPresetSnapshot);
    }
    function openWorkoutPresetModal(editId = null) {
      const p = editId ? (state.workoutPresets || []).find(x => x.id === editId) : null;
      _editingPresetSnapshot = p ? { ...p } : null;
      const cats = state.workoutCategories || ['胸部推力'];
      const initCat = (p && cats.includes(p.category)) ? p.category : cats[0];
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">${p ? '編輯常用動作' : '新增常用動作'}</h3>
        <form onsubmit="saveWorkoutPreset(event, '${editId || ''}')" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="text-xs text-slate-400">動作名稱</label>
              <input id="wp-name" type="text" required value="${esc(p ? p.name : '')}" placeholder="例：機械胸推 / 跑步機爬坡" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
            </div>
            <div>
              <label class="text-xs text-slate-400">所屬類別（自動帶出對應欄位）</label>
              <select id="wp-cat" onchange="refreshWorkoutPresetDynamicFields()" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
                ${cats.map(c => `<option value="${esc(c)}" ${initCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div id="wp-dynamic-fields" class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            ${renderDynamicWorkoutInputsHtml(initCat, 'wp', p)}
          </div>
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="text-xs text-slate-400">訓練部位（可複選）</label>
              <button type="button" onclick="openWorkoutBodyPartsModal()" class="text-[11px] text-fuchsia-300 hover:text-fuchsia-200">+ 自訂部位</button>
            </div>
            ${renderWorkoutPartChipsHtml('wp', p ? (p.parts || []) : [])}
          </div>
          <div>
            <label class="text-xs text-slate-400">備註（選填）</label>
            <input id="wp-note" type="text" value="${esc(p ? (p.note || '') : '')}" placeholder="例：握距寬、離心控制 3 秒" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs sm:text-sm text-white" />
          </div>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-semibold">儲存動作</button>
          </div>
        </form>
      `);
    }
    function saveWorkoutPreset(e, editId) {
      e.preventDefault();
      const name = document.getElementById('wp-name').value.trim(); if (!name) return;
      const category = document.getElementById('wp-cat').value;
      const fields = getCategoryFields(category);
      const obj = {
        id: editId || uid('wp'),
        name,
        category,
        parts: getSelectedWorkoutParts('wp'),
        note: (document.getElementById('wp-note')?.value || '').trim()
      };
      fields.forEach(k => {
        const el = document.getElementById(`wp-f-${k}`);
        if (el && el.value !== '') obj[k] = Number(el.value);
      });
      if (!Array.isArray(state.workoutPresets)) state.workoutPresets = [];
      if (editId) {
        const idx = state.workoutPresets.findIndex(x => x.id === editId);
        if (idx >= 0) state.workoutPresets[idx] = obj;
      } else state.workoutPresets.push(obj);
      saveState(); closeModal(); renderCurrentView();
    }
    function deleteWorkoutPreset(id) {
      state.workoutPresets = (state.workoutPresets || []).filter(x => x.id !== id);
      (state.workoutGroups || []).forEach(g => { g.presetIds = (g.presetIds || []).filter(pid => pid !== id); });
      saveState(); renderCurrentView();
    }
    function quickLogWorkoutPreset(id) {
      const p = (state.workoutPresets || []).find(x => x.id === id); if (!p) return;
      const targetDate = selectedWorkoutDate || getTodayStr();
      const fields = getCategoryFields(p.category);
      const entry = {
        id: uid('w'),
        date: targetDate,
        type: p.category || '重訓',
        title: p.name,
        parts: Array.isArray(p.parts) ? [...p.parts] : [],
        note: p.note || ''
      };
      fields.forEach(k => { if (p[k] !== undefined && p[k] !== '') entry[k] = Number(p[k]); });
      if (!fields.includes('sets')) delete entry.sets;
      state.workouts.unshift(entry);
      grantDisciplineExp(20, 'workout', 1);
      grantLifeReward({ gold: 25, mana: 12, relics: 2, stat: 'vit', statGain: 2, reason: `運動快選：${p.name}` });
      checkHealthStreakMilestones('workout');
      renderCurrentView();
    }

    function openWorkoutGroupModal(editId = null) {
      const g = editId ? (state.workoutGroups || []).find(x => x.id === editId) : null;
      const cats = state.workoutCategories || ['胸部推力'];
      const presets = state.workoutPresets || [];
      const selected = new Set(g ? (g.presetIds || []) : []);
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">${g ? '編輯運動課表群組' : '新增運動課表群組'}</h3>
        <form onsubmit="saveWorkoutGroup(event, '${editId || ''}')" class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <div><label class="text-xs text-slate-400">群組／課表名稱</label><input id="wg-name" type="text" required value="${esc(g ? g.name : '')}" placeholder="例：推日基礎課表" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" /></div>
            <div><label class="text-xs text-slate-400">主要類別</label><select id="wg-cat" class="w-full mt-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">${cats.map(c => `<option value="${esc(c)}" ${g && g.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
          </div>
          <div>
            <label class="text-xs text-slate-400 block mb-1.5">勾選要綁定的常用動作（可複選）</label>
            <div class="space-y-1.5 max-h-48 overflow-y-auto p-2 rounded-xl bg-obsidian-950 border border-slate-800">
              ${presets.length === 0 ? `<div class="text-xs text-slate-500 py-2 text-center">請先新增常用動作再綁定課表</div>` : presets.map(p => `
                <label class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-900 cursor-pointer text-xs">
                  <span class="flex items-center gap-2"><input type="checkbox" name="wg-preset" value="${p.id}" ${selected.has(p.id) ? 'checked' : ''} class="accent-emerald-500" /><span class="text-slate-100">${esc(p.name)}</span></span>
                  <span class="text-[10px] text-cyan-300 font-mono">${esc(formatWorkoutMetricText(p, p.category))}</span>
                </label>
              `).join('')}
            </div>
          </div>
          <input id="wg-note" type="text" value="${esc(g ? (g.note || '') : '')}" placeholder="課表備註（選填）" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
          <div class="flex gap-2">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold">儲存課表</button>
          </div>
        </form>
      `);
    }
    function saveWorkoutGroup(e, editId) {
      e.preventDefault();
      const name = document.getElementById('wg-name').value.trim(); if (!name) return;
      const presetIds = Array.from(document.querySelectorAll('input[name="wg-preset"]:checked')).map(el => el.value);
      const obj = {
        id: editId || uid('wg'),
        name,
        category: document.getElementById('wg-cat').value,
        presetIds,
        note: document.getElementById('wg-note').value.trim()
      };
      if (!Array.isArray(state.workoutGroups)) state.workoutGroups = [];
      if (editId) {
        const idx = state.workoutGroups.findIndex(x => x.id === editId);
        if (idx >= 0) state.workoutGroups[idx] = obj;
      } else state.workoutGroups.push(obj);
      saveState(); closeModal(); renderCurrentView();
    }
    function deleteWorkoutGroup(id) { state.workoutGroups = (state.workoutGroups || []).filter(x => x.id !== id); saveState(); renderCurrentView(); }
    function logWorkoutGroup(id) {
      const g = (state.workoutGroups || []).find(x => x.id === id); if (!g) return;
      const targetDate = selectedWorkoutDate || getTodayStr();
      const presets = state.workoutPresets || [];
      const bound = (g.presetIds || []).map(pid => presets.find(p => p.id === pid)).filter(Boolean);
      if (bound.length === 0) { showToast('此課表尚未綁定任何動作，請先編輯勾選動作！'); return; }
      let totalGold = 0, totalMana = 0, totalRelics = 0, totalVit = 0;
      // Add each exercise in reverse order so unshift preserves the routine's visual order
      [...bound].reverse().forEach(p => {
        const fields = getCategoryFields(p.category);
        const entry = {
          id: uid('w'),
          date: targetDate,
          type: p.category || '重訓',
          title: p.name,
          parts: Array.isArray(p.parts) ? [...p.parts] : [],
          note: p.note || ''
        };
        fields.forEach(k => { if (p[k] !== undefined && p[k] !== '') entry[k] = Number(p[k]); });
        if (!fields.includes('sets')) delete entry.sets;
        state.workouts.unshift(entry);
        totalGold += 25;
        totalMana += 12;
        totalRelics += 2;
        totalVit += 2;
      });
      grantDisciplineExp(20, 'workout', 1);
      grantLifeReward({ gold: totalGold, mana: totalMana, relics: totalRelics, stat: 'vit', statGain: totalVit, reason: `完成課表 ${bound.length} 項運動` });
      checkHealthStreakMilestones('workout');
      renderCurrentView();
    }

    function addWorkout(e) {
      e.preventDefault();
      const t = document.getElementById('wo-type').value;
      const fields = getCategoryFields(t);
      const entry = {
        id: uid('w'),
        date: document.getElementById('wo-date').value || getTodayStr(),
        type: t,
        parts: getSelectedWorkoutParts('wo'),
        note: document.getElementById('wo-note').value.trim()
      };
      fields.forEach(k => {
        const el = document.getElementById(`wo-f-${k}`);
        if (el && el.value !== '') entry[k] = Number(el.value);
      });
      state.workouts.unshift(entry);
      grantDisciplineExp(20, 'workout', 1);
      grantLifeReward({ gold: 25, mana: 15, relics: 2, stat: 'vit', statGain: 2, reason: `運動：${t}` });
      checkHealthStreakMilestones('workout');
      renderCurrentView();
    }
    function deleteWorkout(id) { state.workouts = state.workouts.filter(w => w.id !== id); saveState(); renderCurrentView(); }
    function openEditWorkoutModal(id) {
      const w = (state.workouts || []).find(x => x.id === id);
      if (!w) return;
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">編輯運動紀錄</h3>
        <form onsubmit="saveEditedWorkout(event, '${id}')" class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">日期</label>
              <input id="ewo-date" type="date" required value="${esc(w.date)}" class="w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            </div>
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">運動類型／課表名稱</label>
              <input id="ewo-type" type="text" required value="${esc(w.type || w.name || '')}" class="w-full px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white" />
            </div>
          </div>
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">備註</label>
            <input id="ewo-note" type="text" value="${esc(w.note || '')}" placeholder="備註" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          </div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 text-white font-semibold text-sm">儲存變更</button>
            <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
          </div>
        </form>
        <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-500">需移除這筆運動紀錄？</span>
          <div id="ewo-del-wrap">
            <button type="button" onclick="showTwoStepDelete('ewo-del-wrap', 'confirmDeleteWorkoutFromModal', 'openEditWorkoutModal', '${esc(id)}', '確定刪除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">刪除紀錄</button>
          </div>
        </div>
      `);
    }
    function confirmDeleteWorkoutFromModal(id) { deleteWorkout(id); closeModal(); showToast('已刪除運動紀錄', 'info'); }
    function saveEditedWorkout(e, id) {
      e.preventDefault();
      const w = (state.workouts || []).find(x => x.id === id);
      if (!w) return;
      const date = (document.getElementById('ewo-date').value || '').trim();
      const type = (document.getElementById('ewo-type').value || '').trim();
      if (!date || !type) return;
      w.date = date;
      w.type = type;
      w.note = (document.getElementById('ewo-note').value || '').trim();
      saveState();
      closeModal();
      showToast('已更新運動紀錄');
      renderCurrentView();
    }

    function setFinanceSubtab(s) { currentFinanceSubtab = s; if (s === 'cooling' && typeof markOnboardingFlag === 'function') markOnboardingFlag('openedCooling');
      if (s === 'budget' && typeof markOnboardingFlag === 'function') markOnboardingFlag('openedBudget'); renderCurrentView(); }
    function shiftFinanceMonth(delta) {
      const cur = selectedFinanceMonth || getMonthStr(getTodayStr());
      const [y, m] = cur.split('-').map(Number);
      const dt = new Date(y, m - 1 + delta, 1);
      selectedFinanceMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      renderCurrentView();
    }
    function resetFinanceMonth() { selectedFinanceMonth = getMonthStr(getTodayStr()); renderCurrentView(); }

    function calcFinanceStreak() {
      const today = getTodayStr();
      const txDates = new Set((state.transactions || []).map(t => t.date));
      const hasAct = (d) => txDates.has(d) || !!(state.noSpendDates && state.noSpendDates[d]);
      const doneToday = hasAct(today);
      let cur = doneToday ? today : shiftDateStr(today, -1);
      let days = 0;
      while (days < 365 && hasAct(cur)) { days++; cur = shiftDateStr(cur, -1); }
      return { days, doneToday };
    }

    function checkFinanceStreakMilestones() {
      if (!state.financeStreakClaimed) state.financeStreakClaimed = {};
      const { days } = calcFinanceStreak();
      const today = getTodayStr();
      const idlePerMin = calcIdleGoldPerMin();
      const wStep = Math.floor(days / 7) * 7;
      if (wStep >= 7 && !state.financeStreakClaimed[`w_${wStep}`]) {
        state.financeStreakClaimed[`w_${wStep}`] = true;
        const gold = Math.max(30, Math.round(idlePerMin * 15));
        state.game.gold += gold;
        state.game.apEarned = (state.game.apEarned || 0) + 1;
        state.activityLog.unshift({ id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5), reason: `💰 記帳連勝 ${wStep} 天週小獎（+1 AP）`, gold, chests: 0, relics: 0 });
        showToast(`💰 記帳連勝 ${wStep} 天週獎勵！+${fmtNum(gold)} 金幣、+1 AP`);
      }
      const mStep = Math.floor(days / 30) * 30;
      if (mStep >= 30 && !state.financeStreakClaimed[`m_${mStep}`]) {
        state.financeStreakClaimed[`m_${mStep}`] = true;
        const gold = Math.max(150, Math.round(idlePerMin * 60));
        state.game.gold += gold;
        state.game.apEarned = (state.game.apEarned || 0) + 2;
        state.game.chests = (state.game.chests || 0) + 1;
        state.activityLog.unshift({ id: uid('act'), date: today, time: new Date().toTimeString().slice(0, 5), reason: `🏆 記帳連勝 ${mStep} 天月大獎（+2 AP、+1 寶箱）`, gold, chests: 1, relics: 0 });
        if (typeof launchConfetti === 'function') launchConfetti();
        showToast(`🏆 記帳連勝 ${mStep} 天月大獎！+${fmtNum(gold)} 金幣、+2 AP、+1 裝備寶箱！`);
      }
    }

    function formatCoolingCountdown(unlockAt) {
      const remMs = Math.max(0, Number(unlockAt) - Date.now());
      if (remMs <= 0) return '已解鎖！可做決定';
      const totalSec = Math.floor(remMs / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      return `剩餘 ${String(hrs).padStart(2, '0')} 時 ${String(mins).padStart(2, '0')} 分 ${String(secs).padStart(2, '0')} 秒`;
    }

    function updateCoolingCountdownsLive() {
      const els = document.querySelectorAll('[data-cool-unlock]');
      if (!els.length) return;
      let anyJustUnlocked = false;
      els.forEach(el => {
        const unlockAt = Number(el.getAttribute('data-cool-unlock') || 0);
        if (unlockAt <= Date.now()) {
          if (el.getAttribute('data-cool-locked') === '1') anyJustUnlocked = true;
          el.textContent = '已解鎖！可做決定';
        } else {
          el.textContent = formatCoolingCountdown(unlockAt);
        }
      });
      if (anyJustUnlocked && currentTab === 'finance' && currentFinanceSubtab === 'cooling') {
        renderCurrentView();
      }
    }

