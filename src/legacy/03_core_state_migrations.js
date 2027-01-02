    // =========================================================================
    // 2. UTILITIES & LOCAL STORAGE (LocalStorage + IndexedDB)
    // =========================================================================
    let _perfCacheEpoch = 1;
    const _perfCache = Object.create(null);
    let _todayStrCache = '';
    let _todayStrSec = -1;
    function invalidatePerfCaches() {
      _perfCacheEpoch++;
      for (const k in _perfCache) delete _perfCache[k];
    }
    function _getLifeCacheKey() {
      const s = state;
      const g = s && s.game;
      const d = g && g.discipline;
      const today = getTodayStr();
      return `${_perfCacheEpoch}|${today}|${(s && s.settings && s.settings.waterGoal) || 2000}|${(s && s.waterLogs && s.waterLogs[today]) || 0}|${(s && s.meals && s.meals.length) || 0}|${(s && s.workouts && s.workouts.length) || 0}|${(s && s.journals && s.journals.length) || 0}|${(s && s.weights && s.weights.length) || 0}|${(s && s.transactions && s.transactions.length) || 0}|${(s && s.coolingItems && s.coolingItems.length) || 0}|${(s && s.shortGoals && s.shortGoals.length) || 0}|${(d && d.rank) || 1}|${(d && d.exp) || 0}`;
    }
    function _getCombatCacheKey(nowMs) {
      const g = state && state.game;
      const eq = (g && g.equipped) || {};
      const sk = (g && g.activeSkills) || {};
      const lb = (g && g.lifeBuffs) || {};
      const mUntil = typeof mageSkillBuffUntil !== 'undefined' ? mageSkillBuffUntil : 0;
      const activeMask =
        (nowMs < ((sk.overclock && sk.overclock.activeUntil) || 0) ? 1 : 0) |
        (nowMs < ((sk.hacker && sk.hacker.activeUntil) || 0) ? 2 : 0) |
        (nowMs < mUntil ? 4 : 0) |
        (nowMs < (lb.overloadUntil || 0) ? 8 : 0) |
        (nowMs < (lb.furyUntil || 0) ? 16 : 0) |
        (nowMs < (lb.goldRushUntil || 0) ? 32 : 0) |
        (window._abyssRiftActive ? 64 : 0) |
        (window._bossRushActive ? 128 : 0);
      return `${_perfCacheEpoch}|${(g && g.samuraiLv) || 1}|${eq.weapon || ''}|${eq.helmet || ''}|${eq.armor || ''}|${eq.aura || ''}|${activeMask}`;
    }
    function _cached(name, key, ttlMs, computeFn) {
      const now = Date.now();
      const hit = _perfCache[name];
      if (hit && hit.key === key && (now - hit.ts) < ttlMs) return hit.val;
      const val = computeFn();
      _perfCache[name] = { key, ts: now, val };
      return val;
    }
    function getTodayStr() {
      const sec = Math.floor(Date.now() / 1000);
      if (sec === _todayStrSec && _todayStrCache) return _todayStrCache;
      const d = new Date();
      _todayStrSec = sec;
      _todayStrCache = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return _todayStrCache;
    }
    function getMonthStr(dateStr) { return (dateStr || getTodayStr()).slice(0, 7); }
    function getRecentDates(days) {
      const arr = [];
      const now = new Date();
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        arr.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
      }
      return arr;
    }
    function uid(p = 'id') { return `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`; }
    function esc(str) { return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

    // Tap Titans 2 Letter Notation supporting up to 1e90+ cleanly
    function fmtNum(n) {
      if (n === Infinity) return 'MAX';
      if (n === -Infinity) return '-MAX';
      if (!isFinite(n) || isNaN(n)) return '0';
      if (Math.abs(n) >= 1e305) return n < 0 ? '-MAX' : 'MAX';
      if (n < 1000) return Math.floor(n).toString();
      const shortUnits = ['', 'K', 'M', 'B', 'T'];
      const exp = Math.floor(Math.log10(Math.abs(n)) / 3);
      if (exp < shortUnits.length) {
        const v = n / Math.pow(10, exp * 3);
        return `${v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)}${shortUnits[exp]}`;
      }
      const letterIdx = exp - shortUnits.length;
      if (letterIdx < 26 * 26) {
        const a = String.fromCharCode(97 + Math.floor(letterIdx / 26));
        const b = String.fromCharCode(97 + (letterIdx % 26));
        const v = n / Math.pow(10, exp * 3);
        return `${v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)}${a}${b}`;
      }
      return n.toExponential(2);
    }

    function safeClampNum(n, cap = 1e292) {
      if (typeof n !== 'number' || isNaN(n)) return 0;
      if (!isFinite(n)) return n < 0 ? 0 : cap;
      if (n <= 0) return 0;
      return n > cap ? cap : n;
    }

    function safeMulCap(a, b, cap = 1e292) {
      const na = Number(a);
      const nb = Number(b);
      if (!isFinite(na) || !isFinite(nb)) {
        if (na > 0 && nb > 0) return cap;
        return 0;
      }
      if (na <= 0 || nb <= 0) return 0;
      const capLg = Math.log10(cap);
      const lg = Math.log10(na) + Math.log10(nb);
      if (!isFinite(lg) || lg >= capLg) return cap;
      return Math.pow(10, lg);
    }

    function fmtMultCompact(m) {
      const val = Number(m);
      if (!isFinite(val)) return '×MAX';
      if (val <= 1) return '×1';
      if (val < 10) return `×${val.toFixed(2).replace(/\.?0+$/, '')}`;
      if (val < 1000) return `×${val.toFixed(1).replace(/\.0$/, '')}`;
      return `×${fmtNum(val)}`;
    }

    function fmtBonusLabel(bonusVal) {
      const b = Math.max(0, Number(bonusVal) || 0);
      const m = 1 + b;
      if (!isFinite(m) || m >= 10) return fmtMultCompact(m);
      return `+${(b * 100).toFixed(1)}%`;
    }

    function createDefaultState(clean = false) {
      const today = getTodayStr();
      const base = {
        version: 3,
        schemaVersion: 1,
        achievements: {
          unlocked: {} // { ach_id: highestTierIndex (0..n-1) }
        },
        player: {
          name: '賽博浪人',
          equippedTitle: 't_stg1',
          unlockedTitles: ['t_stg1'],
          stats: { vit: 10, dis: 10, wea: 10, spi: 10, wis: 10 }
        },
        settings: {
          waterGoal: 2000,
          monthlyBudget: 25000,
          calorieTarget: 2000,
          soundEnabled: false,
          sfxVolume: 0.65,
          combatHitSfxEnabled: true,
          confettiEnabled: true,
          showNavBadges: true,
          showDamageNumbers: true,
          showHeroDamageNumbers: true,
          compactDamageNumbers: false,
          screenEffectsEnabled: true,
          lowPowerBattle: false,
          autoMilestone: false,
          testerMode: false
        },
        game: {
          gold: 50,
          relics: 0,
          chests: 2,
          stage: 1,
          maxStage: 1,
          wave: 1,
          bossFailed: false,
          prestiges: 0,
          samuraiLv: 1,
          mana: 60,
          heroes: {},
          heroAscension: {},
          // Owned gear map: { eq_w_B: level (1..10) }
          ownedEquip: { eq_b_ronin_weapon: 1, eq_b_ronin_aura: 1 },
          equipped: { weapon: 'eq_b_ronin_weapon', helmet: null, armor: null, aura: 'eq_b_ronin_aura' },
          equipPresets: { dps: null, gold: null, utility: null },
          lastEquipPreset: 'dps',
          artifacts: {}, // { art_01: level }
          skillPointsEarned: 0,
          apEarned: 0,
          skillsTree: {}, // { sk_s1: level }
          activeSkills: {
            iaido: { cdUntil: 0 },
            overclock: { cdUntil: 0, activeUntil: 0 },
            hacker: { cdUntil: 0, activeUntil: 0 }
          },
          totalKills: 0,
          bossRush: { weekKey: '', bestDamage: 0, bestTier: 0, allTimeBestDamage: 0, allTimeBestTier: 0, claimedTier: 0 },
          abyssDust: 0,
          abyssRift: { bestTier: 0, dayKey: '', dayBestTier: 0, dayClaimed: false, totalClears: 0 },
          equipOverlimit: {},
          equipAffix: {},
          equipTrait: {},
          reforgePity: 0,
          reforgeSsrPity: 0,
          artifactOverdrive: {},
          singularity: {
            cores: 0,
            smeltTier: 0,
            capSmeltDay: '',
            capSmeltCount: 0,
            prestigeSmeltCount: 0,
            axes: { relic: 0, sp: 0, gold: 0, arbitrage: 0 },
            spExchangedTotal: 0,
            apWeekKey: '',
            apWeekCount: 0,
            totalSmeltedCores: 0,
            totalDustSpent: 0
          },
          astralGacha: {
            chips: {},
            sparkCoins: 0,
            pitySr: 0,
            pitySsr: 0,
            pityUr: 0,
            pityEx: 0,
            totalDraws: 0,
            totalJackpotRelics: 0,
            totalJackpotCores: 0,
            skipAnim: false
          },
          dailyLifeDustDate: '',
          discipline: { exp: 0, rank: 1, claimedMilestoneRank: 0, dailyExpTracker: {}, expCurveV: 10, lastEngineWarnDate: '' },
          bonusCompletedTotal: 0,
          lifeBuffs: { overloadUntil: 0, furyUntil: 0, furyMult: 1.0, goldRushUntil: 0 },
          lastActiveTs: Date.now()
        },
        bonusGoals: [
          { id: 'bg_1', title: '完成 35 分鐘以上有氧或重訓', tier: 'epic', logs: {} },
          { id: 'bg_2', title: '全天零含糖飲料且飲水達標', tier: 'rare', logs: {} },
          { id: 'bg_3', title: '專注進修或深度閱讀 45 分鐘', tier: 'rare', logs: {} }
        ],
        projects: [],
        dailySlamClaimed: {},
        dailyAllBountyChestClaimed: {},
        dailyHalfClearedApClaimed: {},
        dailyAllClearedApClaimed: {},
        onboarding: { version: 2, skipped: false, mainStep: 1, claimedSteps: [], triggeredDone: {}, flags: {} },
        habits: [],
        shortGoals: [],
        waterLogs: {},
        waterGoalRewarded: {},
        weights: [],
        weightRewarded: {},
        healthStreakClaimed: { water: {}, diet: {}, workout: {}, journal: {} },
        journalRewarded: {},
        mealTypes: ['早餐', '午餐', '晚餐', '點心'],
        mealPresets: [
          { id: 'mp_1', name: '無糖豆漿 + 雞胸肉全麥吐司', type: '早餐', calories: 420, protein: 32, healthy: true },
          { id: 'mp_2', name: '健康低脂便當（雞胸/鮭魚）', type: '午餐', calories: 620, protein: 38, healthy: true },
          { id: 'mp_3', name: '茶葉蛋×2 + 無糖高纖豆漿', type: '點心', calories: 280, protein: 26, healthy: true },
          { id: 'mp_4', name: '乳清蛋白飲 1 匙', type: '點心', calories: 130, protein: 25, healthy: true }
        ],
        meals: [],
        workoutCategories: ['胸部推力', '背部拉力', '腿部肌力', '肩臂核心', '跑步有氧', '球類運動', '伸展瑜珈'],
        workoutPartGroupList: ['胸部', '背部', '腿部', '肩部', '手臂', '核心', '有氧', '伸展'],
        workoutBodyPartGroups: {},
        workoutBodyParts: ['上胸', '中胸', '下胸', '背闊肌', '上背 / 斜方', '下背', '前三角', '中三角', '後三角', '二頭肌', '三頭肌', '股四頭肌', '腿後側', '臀肌', '小腿', '核心', '心肺有氧', '全身 / 伸展'],
        workoutCategoryFields: {
          '胸部推力': ['weight', 'reps', 'sets'],
          '背部拉力': ['weight', 'reps', 'sets'],
          '腿部肌力': ['weight', 'reps', 'sets'],
          '肩臂核心': ['weight', 'reps', 'sets'],
          '跑步有氧': ['distance', 'incline', 'speed'],
          '球類運動': [],
          '伸展瑜珈': []
        },
        workoutPresets: [
          { id: 'wp_1', name: '機械胸推', category: '胸部推力', weight: 39, reps: 12, sets: 3, parts: ['中胸'], note: '' },
          { id: 'wp_2', name: '滑輪下拉', category: '背部拉力', weight: 35, reps: 12, sets: 3, parts: ['背闊肌'], note: '' },
          { id: 'wp_3', name: '機械肩推', category: '肩臂核心', weight: 20, reps: 12, sets: 3, parts: ['前三角', '中三角'], note: '' },
          { id: 'wp_4', name: '腿推機', category: '腿部肌力', weight: 60, reps: 12, sets: 3, parts: ['股四頭肌', '臀肌'], note: '' },
          { id: 'wp_5', name: '跑步機爬坡有氧', category: '跑步有氧', distance: 2.3, incline: 12, speed: 4.5, parts: ['心肺有氧', '腿後側'], note: '' }
        ],
        workoutGroups: [
          { id: 'wg_1', name: '推日基礎課表', category: '胸部推力', presetIds: ['wp_1', 'wp_3'], note: '胸肩推力核心組合' }
        ],
        workouts: [],
        financeCategories: {
          expense: ['餐飲', '交通', '生活日用', '娛樂休閒', '購物血拼', '學習投資', '健康醫療', '固定帳單', '其他'],
          income: ['薪資', '獎金', '投資收益', '副業/其他']
        },
        coolingEnabledCats: ['娛樂休閒', '購物血拼', '生活日用'],
        txPresets: [],
        recurringTx: [],
        recurringImported: {},
        categoryBudgets: {},
        coolingItems: [],
        txRewardTracker: {},
        coolingAddTracker: {},
        noSpendDates: {},
        noSpendRewarded: {},
        financeStreakClaimed: {},
        budgetRewardClaimed: {},
        transactions: [],
        journals: [],
        notes: [],
        activityLog: []
      };

      if (clean) return base;

      base.game.gold = 30;
      base.game.chests = 1;
      base.game.heroes = {};
      base.game.ownedEquip = { eq_b_ronin_weapon: 1, eq_b_ronin_aura: 1 };
      base.game.equipped = { weapon: 'eq_b_ronin_weapon', helmet: null, armor: null, aura: 'eq_b_ronin_aura' };
      base.player.stats = { vit: 14, dis: 15, wea: 12, spi: 13, wis: 14 };

      // v6.33: Leave all life-record boards empty on fresh start so onboarding never auto-completes
      base.habits = [];
      base.settings.targetWeight = 70;
      base.shortGoals = [];
      base.waterLogs = {};
      base.meals = [];
      base.workouts = [];
      base.transactions = [];
      base.notes = [{
        id: 'n_1',
        title: '賽博武士萬關養成指南',
        category: '系統秘笈',
        tags: ['指南'],
        pinned: true,
        createdAt: today,
        updatedAt: today,
        source: 'manual',
        content: '全自動攻速斬擊免狂點螢幕！先推到第 100 關完成「首次轉生」，即可解鎖 30 件無等級遠古聖物（100 / 1,000 / 3,000 關分波開放）與四流派天賦樹；裝備靠重複自動升級至 Lv.10 滿級移出卡池，第 100 / 500 / 800 關分別解鎖 S / SR / SSR 裝備，第 2,000 關進一步提高 SSR 機率！'
      }];
      return base;
    }

    let state = null; // initialized after DATA_SCHEMA_VERSION, STATE_MIGRATIONS & save/load helpers (prevents TDZ wipe!)
    let currentTab = 'battle';
    let battleDrawerTab = 'heroes'; // heroes | equip | artifacts | skills | bounty
    let buyMult = 1;
    let artBuyMult = 1;
    let selectedSkillBranch = '武士疾風流';
    let expandedGuideIds = {};
    let currentHabitsSubtab = 'habits';
    let currentHealthSubtab = 'water_diet';
    let weightChartExpanded = false;
    let weightChartMode = 'daily'; // 'daily' (日體重 + 7日滾動週均) | 'weekly' (每週平均趨勢)
    let healthAnalyticsExpanded = { diet: false, workout: false, parts: false };
    let currentWorkoutCatFilter = '全部';
    let selectedWorkoutDate = null; // defaults to today
    let workoutCalYear = null;
    let workoutCalMonth = null; // 0-indexed
    function shiftDateStr(dateStr, deltaDays) {
      const parts = (dateStr || getTodayStr()).split('-').map(Number);
      const dt = new Date(parts[0], (parts[1] || 1) - 1, (parts[2] || 1) + deltaDays);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }
    function daysBetweenStr(fromStr, toStr) {
      const a = new Date(fromStr + 'T00:00:00'), b = new Date(toStr + 'T00:00:00');
      return Math.round((b - a) / 86400000);
    }
    const DEFAULT_WORKOUT_BODY_PARTS = ['上胸', '中胸', '下胸', '背闊肌', '上背 / 斜方', '下背', '前三角', '中三角', '後三角', '二頭肌', '三頭肌', '股四頭肌', '腿後側', '臀肌', '小腿', '核心', '心肺有氧', '全身 / 伸展'];
    const WORKOUT_PART_GROUP_PALETTE = [
      { color: '#f472b6', bg: 'rgba(244,114,182,0.14)', border: 'border-pink-400/40',    text: 'text-pink-300',    bar: 'bg-pink-400' },
      { color: '#38bdf8', bg: 'rgba(56,189,248,0.14)',  border: 'border-sky-400/40',     text: 'text-sky-300',     bar: 'bg-sky-400' },
      { color: '#34d399', bg: 'rgba(52,211,153,0.14)',  border: 'border-emerald-400/40', text: 'text-emerald-300', bar: 'bg-emerald-400' },
      { color: '#a78bfa', bg: 'rgba(167,139,250,0.14)', border: 'border-violet-400/40',  text: 'text-violet-300',  bar: 'bg-violet-400' },
      { color: '#fbbf24', bg: 'rgba(251,191,36,0.14)',  border: 'border-amber-400/40',   text: 'text-amber-300',   bar: 'bg-amber-400' },
      { color: '#22d3ee', bg: 'rgba(34,211,238,0.14)',  border: 'border-cyan-400/40',    text: 'text-cyan-300',    bar: 'bg-cyan-400' },
      { color: '#fb7185', bg: 'rgba(251,113,133,0.14)', border: 'border-rose-400/40',    text: 'text-rose-300',    bar: 'bg-rose-400' },
      { color: '#818cf8', bg: 'rgba(129,140,248,0.14)', border: 'border-indigo-400/40',  text: 'text-indigo-300',  bar: 'bg-indigo-400' }
    ];
    const DEFAULT_WORKOUT_PART_GROUPS = [
      { key: '胸部', kw: ['胸'] },
      { key: '背部', kw: ['背', '斜方', '豎脊'] },
      { key: '腿部', kw: ['腿', '股', '臀', '小腿', '內收', '外展'] },
      { key: '肩部', kw: ['肩', '三角', '旋轉肌'] },
      { key: '手臂', kw: ['臂', '二頭', '三頭', '手'] },
      { key: '核心', kw: ['核心', '腹', '腰'] },
      { key: '有氧', kw: ['有氧', '心肺', '跑', '走', '車', '泳'] },
      { key: '伸展', kw: ['伸展', '瑜珈', '皮拉提斯', '全身'] }
    ];
    let workoutPartsChartDays = 7;
    let selectedWorkoutPartGroup = null;
    function ensureWorkoutPartGroupList() {
      if (!Array.isArray(state.workoutPartGroupList) || state.workoutPartGroupList.length === 0) {
        state.workoutPartGroupList = DEFAULT_WORKOUT_PART_GROUPS.map(g => g.key);
      }
      state.workoutPartGroupList = state.workoutPartGroupList.filter(k => k && k !== '其他');
      if (state.workoutPartGroupList.length === 0) {
        state.workoutPartGroupList = DEFAULT_WORKOUT_PART_GROUPS.map(g => g.key);
      }
      return state.workoutPartGroupList;
    }
    function getWorkoutPartGroups() {
      const keys = (Array.isArray(state.workoutPartGroupList) && state.workoutPartGroupList.filter(k => k && k !== '其他').length > 0)
        ? state.workoutPartGroupList.filter(k => k && k !== '其他')
        : DEFAULT_WORKOUT_PART_GROUPS.map(g => g.key);
      return keys.map((key, idx) => {
        const pal = WORKOUT_PART_GROUP_PALETTE[idx % WORKOUT_PART_GROUP_PALETTE.length];
        const def = DEFAULT_WORKOUT_PART_GROUPS.find(d => d.key === key);
        return { key, kw: def ? def.kw : [key], ...pal };
      });
    }
    function getWorkoutPartGroup(part) {
      const groups = getWorkoutPartGroups();
      const map = state.workoutBodyPartGroups || {};
      if (map[part] && groups.some(g => g.key === map[part])) return map[part];
      const s = String(part || '');
      for (const g of groups) {
        if (g.kw.some(k => s.includes(k))) return g.key;
      }
      return groups[0].key;
    }
    function getWorkoutPartGroupMeta(key) {
      const groups = getWorkoutPartGroups();
      return groups.find(g => g.key === key) || groups[0];
    }
    function addWorkoutPartGroup(e) {
      e.preventDefault();
      const inp = document.getElementById('wpg-new');
      const val = (inp ? inp.value : '').trim();
      if (!val) return;
      if (val === '其他') { showToast('請輸入具體分類名稱（例如：皮拉提斯、球類）', 'warn'); return; }
      const list = ensureWorkoutPartGroupList();
      if (list.includes(val)) { showToast(`大分類「${val}」已存在`, 'warn'); return; }
      list.push(val);
      saveState();
      showToast(`已新增大分類「${val}」`);
      openWorkoutBodyPartsModal();
      renderCurrentView();
    }
    let _editingPartGroupKey = null;
    let _deletingPartGroupKey = null;
    function startRenameWorkoutPartGroup(oldKey) {
      _deletingPartGroupKey = null;
      _editingPartGroupKey = oldKey;
      openWorkoutBodyPartsModal();
      setTimeout(() => {
        const inp = document.getElementById('wpg-rename-input');
        if (inp) { inp.focus(); inp.select(); }
      }, 30);
    }
    function cancelEditWorkoutPartGroup() {
      _editingPartGroupKey = null;
      _deletingPartGroupKey = null;
      openWorkoutBodyPartsModal();
    }
    function saveRenameWorkoutPartGroup(e, oldKey) {
      if (e) e.preventDefault();
      const inp = document.getElementById('wpg-rename-input');
      const newKey = (inp ? inp.value : '').trim();
      if (!newKey) { showToast('請輸入新的分類名稱', 'warn'); return; }
      if (newKey === oldKey) { cancelEditWorkoutPartGroup(); return; }
      if (newKey === '其他') { showToast('請輸入具體分類名稱', 'warn'); return; }
      const list = ensureWorkoutPartGroupList();
      if (list.includes(newKey)) { showToast(`大分類「${newKey}」已存在`, 'warn'); return; }
      const idx = list.indexOf(oldKey);
      if (idx < 0) { cancelEditWorkoutPartGroup(); return; }
      list[idx] = newKey;
      if (!state.workoutBodyPartGroups || typeof state.workoutBodyPartGroups !== 'object') state.workoutBodyPartGroups = {};
      getWorkoutBodyParts().forEach(pt => {
        if (state.workoutBodyPartGroups[pt] === oldKey) state.workoutBodyPartGroups[pt] = newKey;
      });
      if (selectedWorkoutPartGroup === oldKey) selectedWorkoutPartGroup = newKey;
      _editingPartGroupKey = null;
      saveState();
      showToast(`已將「${oldKey}」改名為「${newKey}」`);
      openWorkoutBodyPartsModal();
      renderCurrentView();
    }
    function askDeleteWorkoutPartGroup(key) {
      const list = ensureWorkoutPartGroupList();
      if (list.length <= 1) { showToast('至少需保留 1 個大分類', 'warn'); return; }
      _editingPartGroupKey = null;
      _deletingPartGroupKey = key;
      openWorkoutBodyPartsModal();
    }
    function cleanupDeletedWorkoutPartRefs(removedSet) {
      if (!removedSet || removedSet.size === 0) return;
      if (Array.isArray(state.workoutBodyParts)) {
        state.workoutBodyParts = state.workoutBodyParts.filter(p => !removedSet.has(p));
      }
      if (state.workoutBodyPartGroups && typeof state.workoutBodyPartGroups === 'object') {
        removedSet.forEach(pt => { delete state.workoutBodyPartGroups[pt]; });
      }
      if (Array.isArray(state.workoutPresets)) {
        state.workoutPresets.forEach(p => {
          if (Array.isArray(p.parts)) p.parts = p.parts.filter(pt => !removedSet.has(pt));
        });
      }
      if (Array.isArray(state.workouts)) {
        state.workouts.forEach(w => {
          if (Array.isArray(w.parts)) w.parts = w.parts.filter(pt => !removedSet.has(pt));
        });
      }
    }
    function confirmDeleteWorkoutPartGroup(key) {
      const list = ensureWorkoutPartGroupList();
      if (list.length <= 1) { showToast('至少需保留 1 個大分類', 'warn'); return; }
      const allParts = getWorkoutBodyParts();
      const removedParts = allParts.filter(pt => getWorkoutPartGroup(pt) === key);
      const removedSet = new Set(removedParts);
      if (!Array.isArray(state.workoutBodyParts)) {
        state.workoutBodyParts = [...DEFAULT_WORKOUT_BODY_PARTS];
      }
      state.workoutPartGroupList = list.filter(k => k !== key);
      cleanupDeletedWorkoutPartRefs(removedSet);
      if (selectedWorkoutPartGroup === key) selectedWorkoutPartGroup = null;
      _deletingPartGroupKey = null;
      saveState();
      showToast(`已刪除「${key}」及其底下 ${removedParts.length} 個細項（已同步清除關聯標籤）`);
      openWorkoutBodyPartsModal();
      renderCurrentView();
    }
    function setWorkoutPartGroup(grpKey) {
      selectedWorkoutPartGroup = grpKey || null;
      renderCurrentView();
    }
    function getWorkoutBodyParts() {
      if (!Array.isArray(state.workoutBodyParts)) {
        return [...DEFAULT_WORKOUT_BODY_PARTS];
      }
      return state.workoutBodyParts;
    }
    function renderWorkoutPartBadges(parts) {
      if (!Array.isArray(parts) || parts.length === 0) return '';
      return parts.map(pt => `<span class="px-1.5 py-0.5 rounded-md border text-[10px] font-semibold text-fuchsia-200 bg-fuchsia-500/15 border-fuchsia-400/35">${esc(pt)}</span>`).join('');
    }
    function renderWorkoutPartChipsHtml(prefix, selectedParts = []) {
      const allParts = getWorkoutBodyParts();
      const selSet = new Set(Array.isArray(selectedParts) ? selectedParts : []);
      return `
        <div class="flex flex-wrap gap-1.5" id="${prefix}-parts-box">
          ${allParts.map(pt => {
            const active = selSet.has(pt);
            return `<button type="button" data-part="${esc(pt)}" data-selected="${active ? '1' : '0'}" onclick="toggleWorkoutPartChip(this)" class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${active ? 'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-100 shadow-[0_0_8px_rgba(232,121,249,0.28)]' : 'bg-obsidian-950 border-slate-700 text-slate-400 hover:border-fuchsia-400/50 hover:text-slate-200'}">${esc(pt)}</button>`;
          }).join('')}
        </div>
      `;
    }
    function toggleWorkoutPartChip(btn) {
      if (!btn) return;
      const next = btn.getAttribute('data-selected') !== '1';
      btn.setAttribute('data-selected', next ? '1' : '0');
      btn.className = `px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${next ? 'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-100 shadow-[0_0_8px_rgba(232,121,249,0.28)]' : 'bg-obsidian-950 border-slate-700 text-slate-400 hover:border-fuchsia-400/50 hover:text-slate-200'}`;
    }
    function getSelectedWorkoutParts(prefix) {
      const box = document.getElementById(`${prefix}-parts-box`);
      if (!box) return [];
      return Array.from(box.querySelectorAll('button[data-selected="1"]')).map(b => b.getAttribute('data-part')).filter(Boolean);
    }
    function setWorkoutPartsChartRange(days) {
      workoutPartsChartDays = days === 30 ? 30 : 7;
      renderCurrentView();
    }
    function openWorkoutBodyPartsModal() {
      const parts = getWorkoutBodyParts();
      const groups = getWorkoutPartGroups();
      openModal(`
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <h3 class="text-lg font-bold text-white">管理訓練分類與部位</h3>
          <span class="text-[11px] text-slate-400">${groups.length} 分類 · ${parts.length} 細項</span>
        </div>
        <p class="text-xs text-slate-400 mb-3">可自由新增、改名或刪除大分類（例如「皮拉提斯」、「球類運動」），再將細項歸入對應分類。</p>

        <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-slate-800 space-y-2 mb-3">
          <div class="text-[11px] font-bold text-cyan-300">大分類管理</div>
          <form onsubmit="addWorkoutPartGroup(event)" class="flex gap-2">
            <input id="wpg-new" type="text" required placeholder="新增大分類（例：皮拉提斯 / 球類）" class="flex-1 px-3 py-1.5 rounded-xl bg-obsidian-900 border border-slate-700 text-xs text-white" />
            <button type="submit" class="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shrink-0">+ 新增分類</button>
          </form>
          ${_editingPartGroupKey ? `
            <form onsubmit="saveRenameWorkoutPartGroup(event, '${esc(_editingPartGroupKey).replace(/'/g, "\\'")}')" class="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-cyan-500/10 border border-cyan-400/40">
              <span class="text-[11px] text-cyan-200 shrink-0">改名「${esc(_editingPartGroupKey)}」→</span>
              <input id="wpg-rename-input" type="text" required value="${esc(_editingPartGroupKey)}" class="flex-1 min-w-[110px] px-2.5 py-1 rounded-lg bg-obsidian-950 border border-cyan-400/50 text-xs text-white" />
              <button type="submit" class="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold">儲存</button>
              <button type="button" onclick="cancelEditWorkoutPartGroup()" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px]">取消</button>
            </form>
          ` : ''}
          ${_deletingPartGroupKey ? `
            <div class="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-rose-500/10 border border-rose-400/40">
              <span class="text-[11px] text-rose-200">確定刪除「${esc(_deletingPartGroupKey)}」及其底下 ${parts.filter(pt => getWorkoutPartGroup(pt) === _deletingPartGroupKey).length} 個細項？（會一併清除常用動作與紀錄中的該部位標籤）</span>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="confirmDeleteWorkoutPartGroup('${esc(_deletingPartGroupKey).replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold">確定刪除</button>
                <button type="button" onclick="cancelEditWorkoutPartGroup()" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px]">取消</button>
              </div>
            </div>
          ` : ''}
          <div class="flex flex-wrap gap-1.5">
            ${groups.map(g => {
              const safeKey = esc(g.key).replace(/'/g, "\\'");
              return `
                <span class="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-lg border text-[11px] font-semibold ${g.border} ${g.text}" style="background:${g.bg}">
                  <span>${esc(g.key)}</span>
                  <button type="button" onclick="startRenameWorkoutPartGroup('${safeKey}')" class="p-1 opacity-80 hover:text-white leading-none" title="改名">✎</button>
                  <button type="button" onclick="askDeleteWorkoutPartGroup('${safeKey}')" class="p-1 opacity-75 hover:text-rose-400 font-bold leading-none" title="刪除">✕</button>
                </span>
              `;
            }).join('')}
          </div>
        </div>

        <form onsubmit="addWorkoutBodyPart(event)" class="flex flex-wrap gap-2 mb-2.5">
          <select id="wbp-group" class="px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white shrink-0">
            ${groups.map(g => `<option value="${esc(g.key)}">${esc(g.key)}</option>`).join('')}
          </select>
          <input id="wbp-new" type="text" required placeholder="新增細項部位（例：前臂 / 核心穩定）" class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs sm:text-sm text-white" />
          <button type="submit" class="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-semibold shrink-0">+ 新增細項</button>
        </form>
        <div class="space-y-2 max-h-[38vh] overflow-y-auto p-2.5 rounded-xl bg-obsidian-950/80 border border-slate-800 mb-3">
          ${groups.map(g => {
            const gParts = parts.filter(pt => getWorkoutPartGroup(pt) === g.key);
            if (gParts.length === 0) return `<div class="text-[10px] ${g.text} opacity-60">${esc(g.key)}（尚無細項）</div>`;
            return `
              <div>
                <div class="text-[10px] font-bold ${g.text} mb-1">${esc(g.key)}</div>
                <div class="flex flex-wrap gap-1.5">
                  ${gParts.map(pt => `
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${g.border} ${g.text}" style="background:${g.bg}">
                      <span>${esc(pt)}</span>
                      <button type="button" onclick="deleteWorkoutBodyPart('${esc(pt).replace(/'/g, "\\'")}')" class="opacity-70 hover:text-rose-400 font-bold leading-none" title="刪除">✕</button>
                    </span>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm font-semibold">完成</button>
      `);
    }
    function addWorkoutBodyPart(e) {
      e.preventDefault();
      const inp = document.getElementById('wbp-new');
      const val = (inp ? inp.value : '').trim();
      if (!val) return;
      if (!Array.isArray(state.workoutBodyParts) || state.workoutBodyParts.length === 0) {
        state.workoutBodyParts = [...DEFAULT_WORKOUT_BODY_PARTS];
      }
      if (state.workoutBodyParts.includes(val)) {
        showToast(`部位「${val}」已存在`, 'warn');
        return;
      }
      const grp = (document.getElementById('wbp-group')?.value || '').trim();
      state.workoutBodyParts.push(val);
      if (grp) {
        if (!state.workoutBodyPartGroups || typeof state.workoutBodyPartGroups !== 'object') state.workoutBodyPartGroups = {};
        state.workoutBodyPartGroups[val] = grp;
      }
      saveState();
      showToast(`已新增訓練部位「${val}」${grp ? `（${grp}）` : ''}`);
      openWorkoutBodyPartsModal();
      renderCurrentView();
    }
    function deleteWorkoutBodyPart(part) {
      if (!Array.isArray(state.workoutBodyParts)) {
        state.workoutBodyParts = [...DEFAULT_WORKOUT_BODY_PARTS];
      }
      cleanupDeletedWorkoutPartRefs(new Set([part]));
      saveState();
      showToast(`已刪除細項「${part}」並清除關聯標籤`);
      openWorkoutBodyPartsModal();
      renderCurrentView();
    }
    const WORKOUT_FIELD_DEFS = [
      { key: 'weight',   label: '重量', unit: 'kg',   step: '0.5', placeholder: '例：39',  color: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30' },
      { key: 'reps',     label: '次數', unit: '下',   step: '1',   placeholder: '例：12',  color: 'text-sky-300 bg-sky-500/10 border-sky-500/30' },
      { key: 'sets',     label: '組數', unit: '組',   step: '1',   placeholder: '例：3',   color: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/30' },
      { key: 'distance', label: '距離', unit: 'km',   step: '0.1', placeholder: '例：5.0', color: 'text-teal-300 bg-teal-500/10 border-teal-500/30' },
      { key: 'incline',  label: '坡度', unit: '%',    step: '0.5', placeholder: '例：12',  color: 'text-violet-300 bg-violet-500/10 border-violet-500/30' },
      { key: 'speed',    label: '速度', unit: 'km/h', step: '0.1', placeholder: '例：4.5', color: 'text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-500/30' }
    ];
    function getCategoryFields(cat) {
      const validKeys = new Set(WORKOUT_FIELD_DEFS.map(d => d.key));
      const map = state.workoutCategoryFields || {};
      if (Array.isArray(map[cat])) {
        const cleaned = map[cat].filter(k => validKeys.has(k));
        if (cleaned.length > 0 || map[cat].length === 0) return cleaned;
      }
      if (cat && (cat.includes('有氧') || cat.includes('跑') || cat.includes('走') || cat.includes('車'))) {
        return ['distance', 'incline', 'speed'];
      }
      if (cat && (cat.includes('球') || cat.includes('伸展') || cat.includes('瑜珈') || cat.includes('游泳'))) {
        return [];
      }
      return ['weight', 'reps', 'sets'];
    }
    function formatWorkoutMetricText(obj, cat) {
      const fields = getCategoryFields(cat || (obj && obj.category) || (obj && obj.type));
      const parts = [];
      fields.forEach(k => {
        const v = obj ? obj[k] : undefined;
        if (v !== undefined && v !== null && v !== '' && Number(v) > 0) {
          const def = WORKOUT_FIELD_DEFS.find(d => d.key === k);
          if (!def) return;
          if (k === 'incline') parts.push(`坡度 ${v}%`);
          else if (k === 'speed') parts.push(`速度 ${v}`);
          else parts.push(`${v}${def.unit}`);
        }
      });
      return parts.join(' · ');
    }
    function renderWorkoutMetricBadges(obj, cat) {
      const fields = getCategoryFields(cat || (obj && obj.category) || (obj && obj.type));
      const htmlParts = [];
      fields.forEach(k => {
        const v = obj ? obj[k] : undefined;
        if (v !== undefined && v !== null && v !== '' && Number(v) > 0) {
          const def = WORKOUT_FIELD_DEFS.find(d => d.key === k);
          if (!def) return;
          const txt = (k === 'incline' || k === 'speed') ? `${def.label} ${v}${def.unit === '%' ? '%' : ''}` : `${v} ${def.unit}`;
          htmlParts.push(`<span class="px-1.5 py-0.5 rounded-md border text-[10px] font-mono ${def.color}">${esc(txt)}</span>`);
        }
      });
      return htmlParts.join('');
    }
    function renderDynamicWorkoutInputsHtml(cat, prefix, initialObj = null) {
      const fields = getCategoryFields(cat);
      return fields.map(k => {
        const def = WORKOUT_FIELD_DEFS.find(d => d.key === k);
        if (!def) return '';
        const val = (initialObj && initialObj[k] !== undefined && initialObj[k] !== null && initialObj[k] !== '') ? initialObj[k] : '';
        return `
          <div>
            <label class="text-[11px] text-slate-400">${def.label} (${def.unit})</label>
            <input id="${prefix}-f-${k}" type="number" min="0" step="${def.step}" value="${val}" placeholder="${def.placeholder}" class="w-full mt-1 px-2.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs sm:text-sm text-white" />
          </div>
        `;
      }).join('');
    }
    let currentReviewSubtab = 'daily';
    let selectedJournalDate = null;
    let journalCalYear = null;
    let journalCalMonth = null;
    let financeTypeInput = 'expense';
    let currentFinanceSubtab = 'record'; // record | cooling | budget | analytics
    let selectedFinanceMonth = null; // YYYY-MM
    let financeListScope = 'today'; // today | month
    let financeFilterType = 'all'; // all | expense | income
    let financeFilterCat = '全部';
    let financeSearchQuery = '';
    let chartInstances = {};

    // Live Auto-Combat Runtime
    const MONSTER_MIN_KILL_SEC = 0.20;
    let monsterKillLock = 0; // remaining seconds before next normal-stage kill resolves (0.20s = 5 kills/s cap)
    let monsterHp = 25;
    let monsterMaxHp = 25;
    let bossTimer = 30;
    let samuraiCooldown = 0; // seconds until next auto slash
    let hitFlash = 0;
    let screenShake = 0;
    let swordSwing = 0;
    let slashComboDir = 1;    // Alternating down/up slash direction for kinetic flow
    let slashTrails = [];     // Tapered crescent blade waves
    let slashScars = [];      // Katana ZERO style lingering cut scars
    let beamEffects = [];     // Orbital / Railgun / Boss-kill energy beams
    let afterimages = [];     // High-contrast chromatic samurai dash silhouettes
    let lightningBolts = [];  // Set resonance chain lightning
    let shockwaves = [];      // Expanding neon energy rings
    let impactFlares = [];    // Cross-star crit / hit glints
    let screenFlashes = [];   // Full-screen Iaido / Supernova dark-dim & cut flashes
    let monsterRecoil = 0;    // Smooth knockback recoil on monster hit
    let monsterSpawnAnim = 0; // Teleport materialize animation (1 -> 0)
    let hitStopVisual = 0;    // Purely visual micro-impact freeze feel (frames)
    let guardFireTimers = [0, 0, 0, 0]; // Recoil & muzzle flash per active guard slot
    const ambientDust = Array.from({ length: 34 }, () => ({
      x: Math.random(), y: Math.random(),
      vx: -0.0014 - Math.random() * 0.0022,
      vy: 0.0045 + Math.random() * 0.0055,
      len: 7 + Math.random() * 14,
      alpha: 0.14 + Math.random() * 0.28,
      cyan: Math.random() > 0.35
    }));
    let _cachedBattleBox = { w: 0, h: 0, el: null };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', () => { _cachedBattleBox.el = null; _cachedBattleBox.w = 0; _cachedBattleBox.h = 0; });
    }
    function getBattleBox(cv) {
      if (cv && _cachedBattleBox.el === cv && _cachedBattleBox.w > 0 && _cachedBattleBox.h > 0) {
        return { w: _cachedBattleBox.w, h: _cachedBattleBox.h };
      }
      return { w: (cv && cv.clientWidth) ? cv.clientWidth : 440, h: (cv && cv.clientHeight) ? cv.clientHeight : 230 };
    }
    let floatTexts = [];
    let particles = [];
    let projectiles = [];
    let sessionIdleGold = 0;
    let animFrameId = null;
    let tickIntervalId = null;
    let audioCtx = null;
    let equipTierFilter = 'ALL';
    let equipSlotsExpanded = false;
    let lifeAuraExpanded = false;
    let maxedArtifactsExpanded = true;
    let equipCatFilter = 'ALL';
    let codexSubtab = 'guide';
    let codexEquipTierFilter = 'ALL';
    let codexArtCatFilter = 'ALL';
    let expandedSetIds = {};
    let orbitalSalvoTimer = 0;
    let heroVisualTimer = 0;
    let heroVisualDmgAcc = 0;
    let mageSkillBuffUntil = 0;
    let expandedMilestoneIds = {};
    let samuraiSlashCounter = 0;
    let bossSpawnTs = Date.now();
    let kunaiTimer = 0, railgunTimer = 0, titanBeamTimer = 0, causalityTimer = 0, supernovaTimer = 0;

    function migrateLegacyEquip(st) {
      if (!st || !st.game) return st;
      const legacyMap = {
        eq_w_B: 'eq_b_ronin_weapon', eq_h_B: 'eq_b_mech_helmet', eq_a_B: 'eq_b_scav_armor', eq_u_B: 'eq_b_ronin_aura',
        eq_w_A: 'eq_a_gale_weapon',  eq_h_A: 'eq_a_cmd_helmet',  eq_a_A: 'eq_a_hack_armor', eq_u_A: 'eq_a_gale_aura',
        eq_w_S: 'eq_s_volt_weapon',  eq_h_S: 'eq_s_legion_helmet', eq_a_S: 'eq_s_vault_armor', eq_u_S: 'eq_s_volt_aura',
        eq_w_SR: 'eq_sr_asura_weapon', eq_h_SR: 'eq_sr_quant_helmet', eq_a_SR: 'eq_sr_tycoon_armor', eq_u_SR: 'eq_sr_asura_aura',
        eq_w_SSR: 'eq_ssr_astral_weapon', eq_h_SSR: 'eq_ssr_omega_helmet', eq_a_SSR: 'eq_ssr_gold_armor', eq_u_SSR: 'eq_ssr_astral_aura'
      };
      const validIds = new Set(EQUIPMENT_CATALOG.map(e => e.id));
      const newOwned = {};
      Object.entries(st.game.ownedEquip || {}).forEach(([k, v]) => {
        const mapped = legacyMap[k] || k;
        if (validIds.has(mapped)) newOwned[mapped] = Math.max(newOwned[mapped] || 0, Math.min(10, v || 1));
      });
      if (Object.keys(newOwned).length === 0) {
        newOwned.eq_b_ronin_weapon = 1;
        newOwned.eq_b_ronin_aura = 1;
      }
      st.game.ownedEquip = newOwned;
      const eq = st.game.equipped || {};
      ['weapon', 'helmet', 'armor', 'aura'].forEach(slot => {
        if (eq[slot]) {
          const mapped = legacyMap[eq[slot]] || eq[slot];
          eq[slot] = (validIds.has(mapped) && newOwned[mapped]) ? mapped : null;
        }
      });
      st.game.equipped = eq;
      if (st.settings && st.settings.showDamageNumbers === undefined) st.settings.showDamageNumbers = true;
      if (st.settings && st.settings.showHeroDamageNumbers === undefined) st.settings.showHeroDamageNumbers = true;
      if (st.settings && st.settings.testerMode === undefined) st.settings.testerMode = false;
      if (st.game && st.game.apEarned === undefined) st.game.apEarned = 0;
      if (st.game && st.game.skillPointsEarned === undefined) st.game.skillPointsEarned = 0;
      if (st.game && !st.game.spMigratedV522) {
        if ((st.game.prestiges || 0) >= 1) {
          st.game.skillPointsEarned += 3 + Math.floor((st.game.prestiges - 1) / 2);
        }
        st.game.spMigratedV522 = true;
      }
      if (!st.game.lifeBuffs) st.game.lifeBuffs = { overloadUntil: 0, furyUntil: 0, furyMult: 1.0, goldRushUntil: 0 };
      if (!Array.isArray(st.projects)) st.projects = [];
      if (!st.dailySlamClaimed) st.dailySlamClaimed = {};
      if (!st.dailyAllBountyChestClaimed) st.dailyAllBountyChestClaimed = {};
      if (!st.dailyHalfClearedApClaimed) st.dailyHalfClearedApClaimed = {};
      if (!st.dailyAllClearedApClaimed) st.dailyAllClearedApClaimed = {};
      if (!st.onboarding || typeof st.onboarding !== 'object') {
        const g = st.game || {};
        const isExisting = (Number(g.maxStage || 1) > 3) || (Number(g.samuraiLv || 1) > 1) ||
          (Number(g.prestiges || 0) > 0) ||
          (Array.isArray(st.meals) && st.meals.length > 0) ||
          (Array.isArray(st.workouts) && st.workouts.length > 0) ||
          (Array.isArray(st.transactions) && st.transactions.length > 0) ||
          (Array.isArray(st.journals) && st.journals.length > 0) ||
          (Array.isArray(st.weights) && st.weights.length > 0) ||
          (Array.isArray(st.habits) && st.habits.length > 0);
        st.onboarding = { version: 2, skipped: isExisting, mainStep: isExisting ? 8 : 1, claimedSteps: isExisting ? [1, 2, 3, 4, 5, 6, 7] : [], triggeredDone: {}, flags: {} };
      }
      if (typeof st.onboarding.mainStep !== 'number' || Number.isNaN(st.onboarding.mainStep)) {
        const oldPhase = Number(st.onboarding.phase || 1);
        const phaseMap = { 1: 1, 2: 6, 3: 11, 4: 10, 5: 13 };
        st.onboarding.mainStep = (st.onboarding.skipped || oldPhase >= 6) ? 21 : (phaseMap[oldPhase] || 1);
      }
      if (!Array.isArray(st.onboarding.claimedSteps)) st.onboarding.claimedSteps = [];
      if (!st.onboarding.triggeredDone || typeof st.onboarding.triggeredDone !== 'object') st.onboarding.triggeredDone = {};
      if (!st.onboarding.flags || typeof st.onboarding.flags !== 'object') st.onboarding.flags = {};
      if (Number(st.onboarding.version || 1) < 2) {
        const g = st.game || {};
        const oldStep = Number(st.onboarding.mainStep || 1);
        const oldDone = !!st.onboarding.skipped || oldStep > 20;
        if (oldDone) {
          st.onboarding.skipped = true;
          st.onboarding.mainStep = 8;
          st.onboarding.claimedSteps = [1, 2, 3, 4, 5, 6, 7];
        } else {
          let newStep = 1;
          if (oldStep <= 1) newStep = 1;
          else if (oldStep === 2) newStep = 2;
          else if (oldStep <= 6) newStep = 3;
          else if (oldStep === 7) newStep = 4;
          else if (oldStep <= 19) newStep = 5;
          else newStep = 7;
          st.onboarding.mainStep = newStep;
          const keptClaims = new Set();
          for (let s = 1; s < newStep; s++) keptClaims.add(s);
          st.onboarding.claimedSteps = Array.from(keptClaims);
        }
        // Silently mark already-passed mid/late triggered guides done (zero spam, zero retroactive payout)
        const discRank = Number((g.discipline && g.discipline.rank) || 1);
        const discClaimed = Number((g.discipline && g.discipline.claimedMilestoneRank) || 0);
        const maxStage = Number(g.maxStage || 1);
        const prestiges = Number(g.prestiges || 0);
        const hasHero1k = Object.values(g.heroes || {}).some(lv => Number(lv || 0) >= 1000);
        if (discRank >= 5 && (discClaimed >= 5 || discRank >= 10)) st.onboarding.triggeredDone.trig_disc_lv5 = true;
        if (prestiges >= 1) st.onboarding.triggeredDone.trig_auto_ms = true;
        if (Number((g.bossRush && g.bossRush.allTimeBestDamage) || 0) > 0 || maxStage >= 100) st.onboarding.triggeredDone.trig_boss_rush = true;
        if (hasHero1k) st.onboarding.triggeredDone.trig_hero_break = true;
        if (maxStage >= 1000) st.onboarding.triggeredDone.trig_abyss_1k = true;
        if (maxStage >= 3000) st.onboarding.triggeredDone.trig_reforge_3k = true;
        if (maxStage >= 5000) st.onboarding.triggeredDone.trig_overdrive_5k = true;
        st.onboarding.version = 2;
      }
      if (st.settings && st.settings.targetWeight === undefined) st.settings.targetWeight = 70;
      if (st.settings && !st.settings.calorieTarget) st.settings.calorieTarget = 2000;
      if (!Array.isArray(st.shortGoals)) st.shortGoals = [];
      if (!Array.isArray(st.weights)) st.weights = [];
      if (!st.weightRewarded) st.weightRewarded = {};
      if (!st.healthStreakClaimed) st.healthStreakClaimed = { water: {}, diet: {}, workout: {}, journal: {} };
      if (!st.healthStreakClaimed.journal) st.healthStreakClaimed.journal = {};
      if (!st.journalRewarded) st.journalRewarded = {};
      if (!st.financeCategories || !Array.isArray(st.financeCategories.expense)) {
        st.financeCategories = {
          expense: ['餐飲', '交通', '生活日用', '娛樂休閒', '購物血拼', '學習投資', '健康醫療', '固定帳單', '其他'],
          income: ['薪資', '獎金', '投資收益', '副業/其他']
        };
      }
      if (!Array.isArray(st.coolingEnabledCats)) st.coolingEnabledCats = ['娛樂休閒', '購物血拼', '生活日用'];
      if (!Array.isArray(st.txPresets)) st.txPresets = [];
      if (!Array.isArray(st.recurringTx)) st.recurringTx = [];
      if (!st.recurringImported) st.recurringImported = {};
      if (!st.categoryBudgets) st.categoryBudgets = {};
      if (!Array.isArray(st.coolingItems)) st.coolingItems = [];
      if (!st.txRewardTracker) st.txRewardTracker = {};
      if (!st.coolingAddTracker) st.coolingAddTracker = {};
      if (!st.noSpendDates) st.noSpendDates = {};
      if (!st.financeStreakClaimed) st.financeStreakClaimed = {};
      if (!st.budgetRewardClaimed) st.budgetRewardClaimed = {};
      if (!Array.isArray(st.mealTypes) || st.mealTypes.length === 0) st.mealTypes = ['早餐', '午餐', '晚餐', '點心'];
      if (!Array.isArray(st.mealPresets)) {
        st.mealPresets = [
          { id: 'mp_1', name: '無糖豆漿 + 雞胸肉全麥吐司', type: '早餐', calories: 420, protein: 32, healthy: true },
          { id: 'mp_2', name: '健康低脂便當（雞胸/鮭魚）', type: '午餐', calories: 620, protein: 38, healthy: true },
          { id: 'mp_3', name: '茶葉蛋×2 + 無糖高纖豆漿', type: '點心', calories: 280, protein: 26, healthy: true },
          { id: 'mp_4', name: '乳清蛋白飲 1 匙', type: '點心', calories: 130, protein: 25, healthy: true }
        ];
      }
      if (!Array.isArray(st.workoutCategories) || st.workoutCategories.length === 0) {
        st.workoutCategories = ['胸部推力', '背部拉力', '腿部肌力', '肩臂核心', '跑步有氧', '球類運動', '伸展瑜珈'];
      }
      if (!st.workoutCategoryFields || typeof st.workoutCategoryFields !== 'object') {
        st.workoutCategoryFields = {
          '胸部推力': ['weight', 'reps', 'sets', 'duration', 'calories'],
          '背部拉力': ['weight', 'reps', 'sets', 'duration', 'calories'],
          '腿部肌力': ['weight', 'reps', 'sets', 'duration', 'calories'],
          '肩臂核心': ['weight', 'reps', 'sets', 'duration', 'calories'],
          '跑步有氧': ['duration', 'distance', 'incline', 'speed', 'calories'],
          '球類運動': ['duration', 'calories'],
          '伸展瑜珈': ['duration', 'calories']
        };
      }
      if (!Array.isArray(st.workoutPresets)) {
        st.workoutPresets = [
          { id: 'wp_1', name: '機械胸推', category: '胸部推力', weight: 39, reps: 12, sets: 3, duration: 10, calories: 75 },
          { id: 'wp_2', name: '滑輪下拉', category: '背部拉力', weight: 35, reps: 12, sets: 3, duration: 10, calories: 70 },
          { id: 'wp_3', name: '機械肩推', category: '肩臂核心', weight: 20, reps: 12, sets: 3, duration: 10, calories: 65 },
          { id: 'wp_4', name: '腿推機', category: '腿部肌力', weight: 60, reps: 12, sets: 3, duration: 12, calories: 95 },
          { id: 'wp_5', name: '跑步機爬坡有氧', category: '跑步有氧', duration: 30, distance: 2.3, incline: 12, speed: 4.5, calories: 260 }
        ];
      } else {
        st.workoutPresets.forEach(p => {
          if (p.spec && p.weight === undefined && p.reps === undefined && p.incline === undefined) {
            const mW = String(p.spec).match(/(\d+(?:\.\d+)?)\s*kg/i);
            const mR = String(p.spec).match(/(\d+)\s*下/);
            const mS = String(p.spec).match(/(\d+)\s*組/);
            const mInc = String(p.spec).match(/坡度\s*(\d+(?:\.\d+)?)/);
            const mSpd = String(p.spec).match(/速度\s*(\d+(?:\.\d+)?)/);
            if (mW) p.weight = Number(mW[1]);
            if (mR) p.reps = Number(mR[1]);
            if (mS) p.sets = Number(mS[1]);
            if (mInc) p.incline = Number(mInc[1]);
            if (mSpd) p.speed = Number(mSpd[1]);
            if (p.category === '跑步有氧') delete p.sets;
          }
        });
      }
      if (!Array.isArray(st.workoutGroups)) {
        st.workoutGroups = [
          { id: 'wg_1', name: '推日基礎課表', category: '胸部推力', presetIds: ['wp_1', 'wp_3'], note: '胸肩推力核心組合' }
        ];
      }
      return st;
    }

    function calcDisciplineExpToNext(rank) {
      const r = Math.max(1, Math.floor(Number(rank) || 1));
      return 80 + Math.min(r - 1, 20) * 6;
    }

    let _pendingArt27RefundNotice = null;
    function flushPendingMigrationNotice() {
      if (!_pendingArt27RefundNotice) return;
      const info = _pendingArt27RefundNotice;
      _pendingArt27RefundNotice = null;
      if (typeof showToast === 'function') {
        const fmt = typeof fmtNum === 'function' ? fmtNum : String;
        showToast(`♻️ 試煉破壞者核心改版封頂（Lv.${info.oldLv}→Lv.${info.newCap}），已全額退還 ${fmt(info.refund)} 聖物點！`, 'gold');
      }
    }

    const DATA_SCHEMA_VERSION = 16;
    const STATE_MIGRATIONS = [
      // v0 -> v1: Legacy equipment + baseline schemaVersion stamp
      (st) => migrateLegacyEquip(st),
      // v1 -> v2: Achievement System storage
      (st) => {
        if (!st.achievements || typeof st.achievements !== 'object') {
          st.achievements = { unlocked: {} };
        }
        if (!st.achievements.unlocked || typeof st.achievements.unlocked !== 'object') {
          st.achievements.unlocked = {};
        }
        return st;
      },
      // v2 -> v3: Weekly Boss Rush state
      (st) => {
        if (!st.game.bossRush || typeof st.game.bossRush !== 'object') {
          st.game.bossRush = { weekKey: '', bestDamage: 0, bestTier: 0, allTimeBestDamage: 0, allTimeBestTier: 0, claimedTier: 0 };
        }
        return st;
      },
      // v3 -> v4: Enforce artifact maxLv strictly & refund excess relic cost
      (st) => {
        if (st.game && st.game.artifacts && typeof ARTIFACT_CATALOG !== 'undefined') {
          let refunded = 0;
          ARTIFACT_CATALOG.forEach(a => {
            if (a.maxLv > 0 && (st.game.artifacts[a.id] || 0) > a.maxLv) {
              const curLv = st.game.artifacts[a.id];
              for (let k = a.maxLv; k < curLv; k++) {
                refunded += Math.max(1, Math.round(a.baseCost * Math.pow(1.38, k)));
              }
              st.game.artifacts[a.id] = a.maxLv;
            }
          });
          if (refunded > 0) st.game.relics = (st.game.relics || 0) + refunded;
        }
        return st;
      },
      // v4 -> v5: Refund excess relic cost if art_01 exceeded new maxLv 40
      (st) => {
        if (st.game && st.game.artifacts && (st.game.artifacts.art_01 || 0) > 40) {
          const curLv = st.game.artifacts.art_01;
          let refunded = 0;
          for (let k = 40; k < curLv; k++) refunded += Math.max(1, Math.round(3 * Math.pow(1.38, k)));
          st.game.artifacts.art_01 = 40;
          st.game.relics = (st.game.relics || 0) + refunded;
        }
        return st;
      },
      // v5 -> v6: Abyssal Rift & Equipment Overlimit/Reforge storage
      (st) => {
        if (!st.game) return st;
        if (typeof st.game.abyssDust !== 'number' || !isFinite(st.game.abyssDust)) st.game.abyssDust = 0;
        if (!st.game.abyssRift || typeof st.game.abyssRift !== 'object') {
          st.game.abyssRift = { bestTier: 0, dayKey: '', dayBestTier: 0, dayClaimed: false, totalClears: 0 };
        }
        if (!st.game.equipOverlimit || typeof st.game.equipOverlimit !== 'object') st.game.equipOverlimit = {};
        if (!st.game.equipAffix || typeof st.game.equipAffix !== 'object') st.game.equipAffix = {};
        if (typeof st.game.reforgePity !== 'number' || !isFinite(st.game.reforgePity)) st.game.reforgePity = 0;
        return st;
      },
      // v6 -> v7: Artifact Overdrive (5,000+) & Daily 4-Pillar Life Dust Pack
      (st) => {
        if (!st.game) return st;
        if (!st.game.artifactOverdrive || typeof st.game.artifactOverdrive !== 'object') st.game.artifactOverdrive = {};
        if (typeof st.game.dailyLifeDustDate !== 'string') st.game.dailyLifeDustDate = '';
        return st;
      },
      // v7 -> v8: Hero Continuous Breakthrough (Lv.1-6000) & Equipment Loadout Presets
      (st) => {
        if (!st.game) return st;
        if (!st.game.heroAscension || typeof st.game.heroAscension !== 'object') st.game.heroAscension = {};
        if (st.game.heroes && typeof HERO_CATALOG !== 'undefined') {
          HERO_CATALOG.forEach(h => {
            const oldLv = Math.max(0, Math.floor(Number(st.game.heroes[h.id] || 0)));
            const oldAsc = Math.max(0, Math.min(5, Math.floor(Number(st.game.heroAscension[h.id] || 0))));
            let newLv = oldLv;
            if (oldAsc > 0 && oldLv <= 1000) {
              newLv = Math.min(6000, oldAsc * 1000 + oldLv);
            } else {
              newLv = Math.min(6000, oldLv);
            }
            st.game.heroes[h.id] = newLv;
            const derivedAsc = Math.min(5, Math.floor(newLv / 1000));
            if (derivedAsc > 0) st.game.heroAscension[h.id] = derivedAsc;
            else delete st.game.heroAscension[h.id];
          });
        }
        if (!st.game.equipPresets || typeof st.game.equipPresets !== 'object') {
          st.game.equipPresets = { dps: null, gold: null, utility: null, life: null };
        } else {
          ['dps', 'gold', 'utility', 'life'].forEach(k => {
            if (st.game.equipPresets[k] === undefined) st.game.equipPresets[k] = null;
          });
        }
        if (typeof st.game.lastEquipPreset !== 'string') st.game.lastEquipPreset = 'dps';
        return st;
      },
      // v8 -> v9: Discipline Rank (retroactive EXP calculation) & noSpendRewarded
      (st) => {
        if (!st.game) return st;
        if (!st.noSpendDates || typeof st.noSpendDates !== 'object') st.noSpendDates = {};
        if (!st.noSpendRewarded || typeof st.noSpendRewarded !== 'object') st.noSpendRewarded = {};
        if (!st.game.discipline || typeof st.game.discipline !== 'object') {
          st.game.discipline = { exp: 0, rank: 1, claimedMilestoneRank: 0, dailyExpTracker: {} };
        }
        const d = st.game.discipline;
        if (typeof d.exp !== 'number' || !isFinite(d.exp)) d.exp = 0;
        if (typeof d.rank !== 'number' || !isFinite(d.rank) || d.rank < 1) d.rank = 1;
        if (typeof d.claimedMilestoneRank !== 'number' || !isFinite(d.claimedMilestoneRank) || d.claimedMilestoneRank < 0) d.claimedMilestoneRank = 0;
        if (!d.dailyExpTracker || typeof d.dailyExpTracker !== 'object') d.dailyExpTracker = {};

        // Idempotent retroactive backfill only for untouched v8->v9 states
        if (d.rank === 1 && d.exp === 0) {
          const waterGoal = (st.settings && Number(st.settings.waterGoal)) || 2000;
          const waterDays = Object.values(st.waterLogs || {}).filter(v => Number(v) >= waterGoal).length;
          const mealDays = new Set((st.meals || []).map(m => m && m.date).filter(Boolean)).size;
          const weightDays = new Set((st.weights || []).map(w => w && w.date).filter(Boolean)).size;
          const woDays = new Set((st.workouts || []).map(w => w && w.date).filter(Boolean)).size;
          const habitLogs = (st.habits || []).reduce((sum, h) => sum + Object.keys((h && h.logs) || {}).length, 0);
          const doneGoals = (st.shortGoals || []).filter(g => g && g.completed).length;
          const txDateSet = new Set((st.transactions || []).map(t => t && t.date).filter(Boolean));
          Object.keys(st.noSpendDates || {}).forEach(ds => { if (st.noSpendDates[ds]) txDateSet.add(ds); });
          const txDays = txDateSet.size;
          const coolAband = (st.coolingItems || []).filter(x => x && x.status === 'abandoned').length;
          const coolPurch = (st.coolingItems || []).filter(x => x && x.status === 'purchased').length;
          const jrDays = new Set((st.journals || []).map(j => j && j.date).filter(Boolean)).size;
          const allClearDays = Object.keys(st.dailyAllClearedApClaimed || {}).filter(k => st.dailyAllClearedApClaimed[k]).length;
          const budgetMonths = Object.keys(st.budgetRewardClaimed || {}).filter(k => st.budgetRewardClaimed[k]).length;

          const totalExp = waterDays * 15
            + mealDays * 10
            + weightDays * 10
            + woDays * 20
            + habitLogs * 8
            + doneGoals * 35
            + txDays * 10
            + coolAband * 30
            + coolPurch * 15
            + jrDays * 20
            + allClearDays * 25
            + budgetMonths * 80;

          if (totalExp > 0) {
            let rank = 1;
            let rem = totalExp;
            while (rem >= calcDisciplineExpToNext(rank) && rank < 9999) {
              rem -= calcDisciplineExpToNext(rank);
              rank++;
            }
            d.rank = rank;
            d.exp = rem;
          }
          d.expCurveV = 10;
          if (typeof d.lastEngineWarnDate !== 'string') d.lastEngineWarnDate = '';
        }
        return st;
      },
      // v9 -> v10: Flat/gentle Discipline EXP curve recalculation & Engine Heat fields
      (st) => {
        if (!st.game) return st;
        if (!st.game.discipline || typeof st.game.discipline !== 'object') {
          st.game.discipline = { exp: 0, rank: 1, claimedMilestoneRank: 0, dailyExpTracker: {}, expCurveV: 10, lastEngineWarnDate: '' };
          return st;
        }
        const d = st.game.discipline;
        if (typeof d.exp !== 'number' || !isFinite(d.exp) || d.exp < 0) d.exp = 0;
        if (typeof d.rank !== 'number' || !isFinite(d.rank) || d.rank < 1) d.rank = 1;
        if (typeof d.claimedMilestoneRank !== 'number' || !isFinite(d.claimedMilestoneRank) || d.claimedMilestoneRank < 0) d.claimedMilestoneRank = 0;
        if (!d.dailyExpTracker || typeof d.dailyExpTracker !== 'object') d.dailyExpTracker = {};
        if (typeof d.lastEngineWarnDate !== 'string') d.lastEngineWarnDate = '';

        if (d.expCurveV !== 10) {
          let v9TotalExp = d.exp;
          for (let k = 1; k < Math.floor(d.rank); k++) {
            v9TotalExp += 60 + (k - 1) * 20;
          }
          const waterGoal = (st.settings && Number(st.settings.waterGoal)) || 2000;
          const waterDays = Object.values(st.waterLogs || {}).filter(v => Number(v) >= waterGoal).length;
          const mealDays = new Set((st.meals || []).map(m => m && m.date).filter(Boolean)).size;
          const weightDays = new Set((st.weights || []).map(w => w && w.date).filter(Boolean)).size;
          const woDays = new Set((st.workouts || []).map(w => w && w.date).filter(Boolean)).size;
          const habitLogs = (st.habits || []).reduce((sum, h) => sum + Object.keys((h && h.logs) || {}).length, 0);
          const doneGoals = (st.shortGoals || []).filter(g => g && g.completed).length;
          const txDateSet = new Set((st.transactions || []).map(t => t && t.date).filter(Boolean));
          Object.keys(st.noSpendDates || {}).forEach(ds => { if (st.noSpendDates[ds]) txDateSet.add(ds); });
          const txDays = txDateSet.size;
          const coolAband = (st.coolingItems || []).filter(x => x && x.status === 'abandoned').length;
          const coolPurch = (st.coolingItems || []).filter(x => x && x.status === 'purchased').length;
          const jrDays = new Set((st.journals || []).map(j => j && j.date).filter(Boolean)).size;
          const allClearDays = Object.keys(st.dailyAllClearedApClaimed || {}).filter(k => st.dailyAllClearedApClaimed[k]).length;
          const budgetMonths = Object.keys(st.budgetRewardClaimed || {}).filter(k => st.budgetRewardClaimed[k]).length;
          const histExp = waterDays * 15
            + mealDays * 10
            + weightDays * 10
            + woDays * 20
            + habitLogs * 8
            + doneGoals * 35
            + txDays * 10
            + coolAband * 30
            + coolPurch * 15
            + jrDays * 20
            + allClearDays * 25
            + budgetMonths * 80;
          const totalExp = Math.max(v9TotalExp, histExp);
          let rank = 1;
          let rem = totalExp;
          while (rem >= calcDisciplineExpToNext(rank) && rank < 9999) {
            rem -= calcDisciplineExpToNext(rank);
            rank++;
          }
          d.rank = rank;
          d.exp = rem;
          d.expCurveV = 10;
        }
        return st;
      },
      // v10 -> v11: Life sets moved to dedicated auto-active sub-slots; trim equipPresets to 3 combat roles
      (st) => {
        if (!st.game) return st;
        const slots = ['weapon', 'helmet', 'armor', 'aura'];
        const owned = (st.game.ownedEquip && typeof st.game.ownedEquip === 'object') ? st.game.ownedEquip : {};
        const ovMap = (st.game.equipOverlimit && typeof st.game.equipOverlimit === 'object') ? st.game.equipOverlimit : {};
        const isLifeId = (eid) => {
          if (!eid) return false;
          const cat = EQUIPMENT_CATALOG.find(e => e.id === eid);
          return !!(cat && getEquipSetCategory(cat.setId) === 'life');
        };
        const findBestCombatForSlot = (slot) => {
          const cands = EQUIPMENT_CATALOG.filter(e => e.slot === slot && getEquipSetCategory(e.setId) !== 'life' && (owned[e.id] || 0) > 0);
          if (cands.length === 0) return null;
          cands.sort((a, b) => {
            const aDps = getEquipSetCategory(a.setId) === 'dps' ? 1 : 0;
            const bDps = getEquipSetCategory(b.setId) === 'dps' ? 1 : 0;
            if (aDps !== bDps) return bDps - aDps;
            const tr = TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(a.tier);
            if (tr !== 0) return tr;
            const lvDiff = (owned[b.id] || 0) - (owned[a.id] || 0);
            if (lvDiff !== 0) return lvDiff;
            return (ovMap[b.id] || 0) - (ovMap[a.id] || 0);
          });
          return cands[0].id;
        };

        if (!st.game.equipped || typeof st.game.equipped !== 'object') {
          st.game.equipped = { weapon: null, helmet: null, armor: null, aura: null };
        }
        slots.forEach(slot => {
          const eid = st.game.equipped[slot];
          if (eid && isLifeId(eid)) {
            st.game.equipped[slot] = findBestCombatForSlot(slot);
          }
        });

        const validRoles = ['dps', 'gold', 'utility'];
        const oldPresets = (st.game.equipPresets && typeof st.game.equipPresets === 'object') ? st.game.equipPresets : {};
        const nextPresets = { dps: null, gold: null, utility: null };
        validRoles.forEach(role => {
          const saved = oldPresets[role];
          if (saved && typeof saved === 'object') {
            const cleaned = {};
            let cnt = 0;
            slots.forEach(slot => {
              const eid = saved[slot];
              if (eid && (owned[eid] || 0) > 0 && !isLifeId(eid)) {
                const cat = EQUIPMENT_CATALOG.find(e => e.id === eid && e.slot === slot);
                if (cat) { cleaned[slot] = eid; cnt++; }
              }
            });
            nextPresets[role] = cnt > 0 ? cleaned : null;
          }
        });
        st.game.equipPresets = nextPresets;
        if (!validRoles.includes(st.game.lastEquipPreset)) {
          st.game.lastEquipPreset = 'dps';
        }
        return st;
      },
      // v11 -> v12: Dual Astral Affix Reforge (combat-only) & Artifact Overdrive 2.0 dust refund
      (st) => {
        if (!st.game) return st;
        const OLD_OC_CUM = [0, 120, 380, 860, 1660, 2960];
        const NEW_OC_CUM = [0, 40, 115, 240, 435, 720];
        const REMAP_KEY = {
          samuraiDmg: 'samuraiFinalDmg',
          heroDmg: 'heroFinalDmg',
          bossDmg: 'bossFinalDmg',
          critDmg: 'critFinalDmg',
          gold: 'goldFinalMult',
          relicGain: 'relicFinalMult',
          offline: 'offlineFinalMult',
          heroRate: 'heroFinalDmg',
          critChance: 'critFinalDmg',
          doubleSlash: 'samuraiFinalDmg',
          cdr: 'allFinalDmg',
          mobHpDown: 'bossFinalDmg'
        };
        const NEW_SLOT1_RANGES = {
          allFinalDmg: [12, 45],
          samuraiFinalDmg: [18, 60],
          heroFinalDmg: [18, 60],
          bossFinalDmg: [18, 62],
          critFinalDmg: [15, 52],
          goldFinalMult: [22, 80],
          relicFinalMult: [14, 50],
          offlineFinalMult: [22, 80]
        };
        const TIER_MID = { B: 0.15, A: 0.38, S: 0.62, SR: 0.82, SSR: 0.95 };

        if (!isPlainObject(st.game.equipAffix)) st.game.equipAffix = {};
        if (!isPlainObject(st.game.equipTrait)) st.game.equipTrait = {};
        if (!isPlainObject(st.game.artifactOverdrive)) st.game.artifactOverdrive = {};
        st.game.reforgeSsrPity = (typeof st.game.reforgeSsrPity === 'number' && isFinite(st.game.reforgeSsrPity)) ? Math.max(0, Math.floor(st.game.reforgeSsrPity)) : 0;
        st.game.abyssDust = (typeof st.game.abyssDust === 'number' && isFinite(st.game.abyssDust)) ? st.game.abyssDust : 0;

        let lifeRefundCount = 0;
        Object.keys(st.game.equipAffix).forEach(eid => {
          const af = st.game.equipAffix[eid];
          if (!af || typeof af !== 'object') {
            delete st.game.equipAffix[eid];
            return;
          }
          const cat = EQUIPMENT_CATALOG.find(e => e.id === eid);
          if (cat && getEquipSetCategory(cat.setId) === 'life') {
            delete st.game.equipAffix[eid];
            lifeRefundCount++;
            return;
          }
          const mappedKeyRaw = REMAP_KEY[af.key] || af.key;
          const finalKey = NEW_SLOT1_RANGES[mappedKeyRaw] ? mappedKeyRaw : 'allFinalDmg';
          const [minV, maxV] = NEW_SLOT1_RANGES[finalKey];
          const tier = TIER_MID[af.tier] !== undefined ? af.tier : 'A';
          const newVal = Math.round(minV + (maxV - minV) * TIER_MID[tier]);
          st.game.equipAffix[eid] = {
            key: finalKey,
            val: Math.max(Number(af.val || 0), newVal),
            tier
          };
        });

        let ocDustRefund = 0;
        Object.keys(st.game.artifactOverdrive).forEach(aid => {
          const lv = Math.max(0, Math.min(5, Math.floor(Number(st.game.artifactOverdrive[aid] || 0))));
          if (lv > 0) {
            ocDustRefund += Math.max(0, OLD_OC_CUM[lv] - NEW_OC_CUM[lv]);
          }
        });

        const totalRefund = lifeRefundCount * 50 + ocDustRefund;
        if (totalRefund > 0) {
          st.game.abyssDust += totalRefund;
          if (!Array.isArray(st.activityLog)) st.activityLog = [];
          const parts = [];
          if (lifeRefundCount > 0) parts.push(`生活裝詞條 ${lifeRefundCount} 件 +${lifeRefundCount * 50}`);
          if (ocDustRefund > 0) parts.push(`聖物超頻差額 +${ocDustRefund}`);
          st.activityLog.unshift({
            id: uid('act'),
            date: getTodayStr(),
            time: new Date().toTimeString().slice(0, 5),
            reason: `✦ v6.78 系統重製星塵補償（${parts.join('、')}）`,
            gold: 0, chests: 0, relics: 0
          });
          if (st.activityLog.length > 80) st.activityLog.pop();
        }
        return st;
      },
      // v12 -> v13: Singularity Vault (10,000+ endgame pure-economy core & exchange, TDZ-safe)
      (st) => {
        if (!st || !st.game || typeof st.game !== 'object') return st;
        const toNonNegInt = (v) => (typeof v === 'number' && isFinite(v) && v > 0) ? Math.floor(v) : 0;
        const sg = (st.game.singularity && typeof st.game.singularity === 'object' && !Array.isArray(st.game.singularity))
          ? st.game.singularity
          : {};
        const axes = (sg.axes && typeof sg.axes === 'object' && !Array.isArray(sg.axes)) ? sg.axes : {};
        st.game.singularity = {
          cores: toNonNegInt(sg.cores),
          smeltTier: Math.min(108, toNonNegInt(sg.smeltTier)),
          capSmeltDay: typeof sg.capSmeltDay === 'string' ? sg.capSmeltDay : '',
          capSmeltCount: toNonNegInt(sg.capSmeltCount),
          prestigeSmeltCount: toNonNegInt(sg.prestigeSmeltCount),
          axes: {
            relic: toNonNegInt(axes.relic),
            sp: toNonNegInt(axes.sp),
            gold: toNonNegInt(axes.gold),
            arbitrage: toNonNegInt(axes.arbitrage)
          },
          spExchangedTotal: toNonNegInt(sg.spExchangedTotal),
          apWeekKey: typeof sg.apWeekKey === 'string' ? sg.apWeekKey : '',
          apWeekCount: toNonNegInt(sg.apWeekCount),
          totalSmeltedCores: toNonNegInt(sg.totalSmeltedCores),
          totalDustSpent: toNonNegInt(sg.totalDustSpent)
        };
        return st;
      },
      // v13 -> v14: Astral Relic Gacha (post-max 100/100 infinite collectible gacha, TDZ-safe)
      (st) => {
        if (!st || !st.game || typeof st.game !== 'object') return st;
        const toNonNegInt = (v) => (typeof v === 'number' && isFinite(v) && v > 0) ? Math.floor(v) : 0;
        const ag = (st.game.astralGacha && typeof st.game.astralGacha === 'object' && !Array.isArray(st.game.astralGacha))
          ? st.game.astralGacha
          : {};
        const cleanChips = {};
        if (ag.chips && typeof ag.chips === 'object' && !Array.isArray(ag.chips)) {
          Object.keys(ag.chips).forEach(cid => {
            const raw = ag.chips[cid];
            if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
            const lv = toNonNegInt(raw.lv);
            if (lv <= 0) return;
            cleanChips[cid] = {
              lv,
              shards: toNonNegInt(raw.shards),
              totalPulls: Math.max(1, toNonNegInt(raw.totalPulls))
            };
          });
        }
        st.game.astralGacha = {
          chips: cleanChips,
          sparkCoins: toNonNegInt(ag.sparkCoins),
          pitySr: Math.min(10, toNonNegInt(ag.pitySr)),
          pitySsr: Math.min(50, toNonNegInt(ag.pitySsr)),
          pityUr: Math.min(150, toNonNegInt(ag.pityUr)),
          pityEx: Math.min(400, toNonNegInt(ag.pityEx)),
          totalDraws: toNonNegInt(ag.totalDraws),
          totalJackpotRelics: toNonNegInt(ag.totalJackpotRelics),
          totalJackpotCores: toNonNegInt(ag.totalJackpotCores),
          skipAnim: !!ag.skipAnim
        };
        return st;
      },
      // v14 -> v15: Quick Notes (靈感匣) schema normalization (pure life tool, zero reward change, TDZ-safe)
      (st) => {
        if (!st || typeof st !== 'object') return st;
        const today = (typeof getTodayStr === 'function') ? getTodayStr() : '2027-01-01';
        const validSources = { manual: true, voice: true, ai: true, share: true };
        const rawNotes = Array.isArray(st.notes) ? st.notes : [];
        st.notes = rawNotes
          .filter(n => n && typeof n === 'object')
          .map((n, idx) => {
            const content = typeof n.content === 'string' ? n.content : '';
            const rawTitle = typeof n.title === 'string' ? n.title.trim() : '';
            const title = rawTitle || (content.trim() ? content.trim().slice(0, 28) : '未命名筆記');
            const tags = Array.isArray(n.tags)
              ? Array.from(new Set(n.tags.map(t => String(t || '').trim().replace(/^#/, '')).filter(Boolean))).slice(0, 10)
              : [];
            const updatedAt = (typeof n.updatedAt === 'string' && n.updatedAt.trim()) ? n.updatedAt.trim() : today;
            const createdAt = (typeof n.createdAt === 'string' && n.createdAt.trim()) ? n.createdAt.trim() : updatedAt;
            const source = (typeof n.source === 'string' && validSources[n.source]) ? n.source : 'manual';
            return {
              id: (typeof n.id === 'string' && n.id.trim()) ? n.id.trim() : `n_mig_${idx}_${Date.now().toString(36)}`,
              title,
              content,
              tags,
              category: (typeof n.category === 'string' && n.category.trim()) ? n.category.trim() : '靈感',
              pinned: !!n.pinned,
              createdAt,
              updatedAt,
              source
            };
          });
        return st;
      },
      // v15 -> v16: Boss Rush allTimeBestTier backfill + art_27 cap (Lv.25 / OC+5 Lv.40) with full relic refund
      (st) => {
        if (!st || typeof st !== 'object') return st;
        if (!st.game || typeof st.game !== 'object') return st;
        const g = st.game;
        if (!g.bossRush || typeof g.bossRush !== 'object') {
          g.bossRush = { weekKey: '', bestDamage: 0, bestTier: 0, allTimeBestDamage: 0, allTimeBestTier: 0, claimedTier: 0 };
        }
        const br = g.bossRush;
        const allDmg = Number(br.allTimeBestDamage || 0);
        const classicThresholds = [5e15, 2e25, 5e40, 2e56, 1e73];
        let inferredTier = 0;
        if (allDmg > 0 && isFinite(allDmg)) {
          for (let i = 0; i < classicThresholds.length; i++) {
            if (allDmg >= classicThresholds[i]) inferredTier = i + 1;
          }
          if (allDmg >= 1e83) {
            const ex = Math.min(21, Math.floor((Math.log10(allDmg) - 73 + 1e-9) / 10));
            inferredTier = 5 + Math.max(0, ex);
          }
        }
        br.allTimeBestTier = Math.max(
          Math.floor(Number(br.allTimeBestTier || 0)) || 0,
          Math.floor(Number(br.bestTier || 0)) || 0,
          inferredTier
        );

        const oldLv = Math.floor(Number((g.artifacts && g.artifacts.art_27) || 0));
        const ocLv = Math.max(0, Math.min(5, Math.floor(Number((g.artifactOverdrive && g.artifactOverdrive.art_27) || 0))));
        const newCap = ocLv >= 5 ? 40 : 25;
        if (oldLv > newCap) {
          let refund = 0;
          const log5 = Math.log10(5);
          const log138 = Math.log10(1.38);
          for (let lv = newCap; lv < oldLv; lv++) {
            const costLg = log5 + lv * log138;
            const stepCost = costLg >= 292 ? 1e292 : Math.max(1, Math.round(5 * Math.pow(1.38, lv)));
            refund = refund + stepCost >= 1e292 ? 1e292 : (refund + stepCost);
          }
          g.artifacts.art_27 = newCap;
          const curRelics = Number(g.relics || 0);
          g.relics = (isFinite(curRelics) ? curRelics : 0) + refund >= 1e292 ? 1e292 : ((isFinite(curRelics) ? curRelics : 0) + refund);
          _pendingArt27RefundNotice = { oldLv, newCap, refund };
          if (Array.isArray(st.activityLog)) {
            const today = (typeof getTodayStr === 'function') ? getTodayStr() : '2027-01-02';
            const timeStr = new Date().toTimeString().slice(0, 5);
            st.activityLog.unshift({
              id: `act_mig_art27_${Date.now().toString(36)}`,
              date: today,
              time: timeStr,
              reason: `♻️ 試煉破壞者核心重製封頂（Lv.${oldLv}→Lv.${newCap}），已全額退還聖物點`,
              gold: 0,
              chests: 0,
              relics: refund
            });
            if (st.activityLog.length > 80) st.activityLog.pop();
          }
        }
        return st;
      }
    ];
    function runStateMigrations(st) {
      let cur = st;
      const curVer = Number(cur.schemaVersion || 0);
      for (let i = curVer; i < STATE_MIGRATIONS.length; i++) {
        cur = STATE_MIGRATIONS[i](cur) || cur;
      }
      cur.schemaVersion = DATA_SCHEMA_VERSION;
      return cur;
    }

    function isPlainObject(v) {
      return v !== null && typeof v === 'object' && !Array.isArray(v);
    }
    function deepMergeState(defaults, source) {
      if (!isPlainObject(defaults) || !isPlainObject(source)) return source !== undefined ? source : defaults;
      const out = { ...defaults };
      Object.keys(source).forEach(k => {
        const sv = source[k];
        if (sv === undefined) return;
        if (isPlainObject(defaults[k]) && isPlainObject(sv)) {
          out[k] = deepMergeState(defaults[k], sv);
        } else {
          out[k] = sv;
        }
      });
      return out;
    }

    let _cachedIdb = null;
    let _idbOpenPromise = null;
    let _quotaWarned = false;
    function _getLqStorage() {
      return (typeof window !== 'undefined' && window.__LQ_STORAGE__) ? window.__LQ_STORAGE__ : null;
    }
    function _lqGetItem(key) {
      const a = _getLqStorage();
      return a ? a.getItem(key) : localStorage.getItem(key);
    }
    function _lqSetItem(key, val) {
      const a = _getLqStorage();
      if (a) a.setItem(key, val);
      else localStorage.setItem(key, val);
    }
    function getCachedIDB() {
      const a = _getLqStorage();
      if (a && typeof a.openDb === 'function') return a.openDb();
      if (!('indexedDB' in window)) return Promise.resolve(null);
      if (_cachedIdb) return Promise.resolve(_cachedIdb);
      if (_idbOpenPromise) return _idbOpenPromise;
      _idbOpenPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = (ev) => {
            const db = ev.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
          };
          req.onsuccess = (ev) => {
            _cachedIdb = ev.target.result;
            _cachedIdb.onclose = () => { _cachedIdb = null; _idbOpenPromise = null; };
            resolve(_cachedIdb);
          };
          req.onerror = () => { _idbOpenPromise = null; resolve(null); };
        } catch (_) {
          _idbOpenPromise = null;
          resolve(null);
        }
      });
      return _idbOpenPromise;
    }


    function hasMeaningfulProgress(st) {
      if (!st || !st.game) return false;
      return (st.game.maxStage || 1) >= 2 || (st.game.prestiges || 0) >= 1 || (st.game.totalKills || 0) >= 5
        || (Array.isArray(st.transactions) && st.transactions.length > 0)
        || (Array.isArray(st.workouts) && st.workouts.length > 0)
        || (Array.isArray(st.journals) && st.journals.length > 0)
        || (Array.isArray(st.habits) && st.habits.some(h => h.history && Object.keys(h.history).length > 0));
    }

    function loadState() {
      // 1. Primary localStorage load
      try {
        const raw = _lqGetItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.player && parsed.game) {
            _loadedFromLocalStorage = true;
            _idbRestoreDone = true;
            const _lsRes = runStateMigrations(deepMergeState(createDefaultState(true), parsed));
            invalidatePerfCaches();
            return _lsRes;
          } else {
            // Preserve unexpected payload without overwriting it
            try { _lqSetItem(CORRUPT_RAW_KEY, raw); } catch (_) {}
          }
        }
      } catch (e) {
        console.error('loadState primary failed (preserving raw & attempting backup recovery):', e);
        try {
          const rawBad = _lqGetItem(STORAGE_KEY);
          if (rawBad) _lqSetItem(CORRUPT_RAW_KEY, rawBad);
        } catch (_) {}
      }
      // 2. Fallback: Rolling localStorage backup slot
      try {
        const prevRaw = _lqGetItem(BACKUP_PREV_KEY);
        if (prevRaw) {
          const prevParsed = JSON.parse(prevRaw);
          if (prevParsed && prevParsed.player && prevParsed.game && hasMeaningfulProgress(prevParsed)) {
            _loadedFromLocalStorage = true;
            _idbRestoreDone = true;
            setTimeout(() => { if (typeof showToast === 'function') showToast('主存檔異常，已自動從「滾動備援存檔」還原進度！', 'warning'); }, 400);
            const _bakRes = runStateMigrations(deepMergeState(createDefaultState(true), prevParsed));
            invalidatePerfCaches();
            return _bakRes;
          }
        }
      } catch (e2) {
        console.warn('loadState rolling backup fallback failed:', e2);
      }
      invalidatePerfCaches();
      return createDefaultState(false);
    }

    function tryRestoreFromIDB() {
      if (_loadedFromLocalStorage) { _idbRestoreDone = true; return; }
      const _a = _getLqStorage();
      if (_a && typeof _a.getIdb === 'function') {
        _a.getIdb('snapshot').then(snap => {
          if (snap && snap.player && snap.game && !_loadedFromLocalStorage && hasMeaningfulProgress(snap)) {
            _loadedFromLocalStorage = true;
            state = runStateMigrations(deepMergeState(createDefaultState(true), snap));
            invalidatePerfCaches();
            spawnMonster(); updateHUD(true); renderCurrentView();
            if (typeof renderHeroThumbnails === 'function') renderHeroThumbnails();
            showToast('已從備援資料庫（IndexedDB）自動還原進度', 'info');
            _idbRestoreDone = true;
            return;
          }
          return _a.getIdb('backup_prev').then(pSnap => {
            if (pSnap && pSnap.player && pSnap.game && !_loadedFromLocalStorage && hasMeaningfulProgress(pSnap)) {
              _loadedFromLocalStorage = true;
              state = runStateMigrations(deepMergeState(createDefaultState(true), pSnap));
              invalidatePerfCaches();
              spawnMonster(); updateHUD(true); renderCurrentView();
              if (typeof renderHeroThumbnails === 'function') renderHeroThumbnails();
              showToast('已從備援資料庫「滾動備份」自動還原進度', 'warning');
            }
            _idbRestoreDone = true;
          });
        }).catch(() => { _idbRestoreDone = true; });
        return;
      }
      getCachedIDB().then(db => {
        if (!db) { _idbRestoreDone = true; return; }
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const store = tx.objectStore(IDB_STORE);
          const req = store.get('snapshot');
          req.onsuccess = () => {
            const snap = req.result;
            if (snap && snap.player && snap.game && !_loadedFromLocalStorage && hasMeaningfulProgress(snap)) {
              _loadedFromLocalStorage = true;
              state = runStateMigrations(deepMergeState(createDefaultState(true), snap));
              invalidatePerfCaches();
              spawnMonster(); updateHUD(true); renderCurrentView();
              if (typeof renderHeroThumbnails === 'function') renderHeroThumbnails();
              showToast('已從備援資料庫（IndexedDB）自動還原進度', 'info');
              _idbRestoreDone = true;
              return;
            }
            const reqPrev = store.get('backup_prev');
            reqPrev.onsuccess = () => {
              const pSnap = reqPrev.result;
              if (pSnap && pSnap.player && pSnap.game && !_loadedFromLocalStorage && hasMeaningfulProgress(pSnap)) {
                _loadedFromLocalStorage = true;
                state = runStateMigrations(deepMergeState(createDefaultState(true), pSnap));
                invalidatePerfCaches();
                spawnMonster(); updateHUD(true); renderCurrentView();
                if (typeof renderHeroThumbnails === 'function') renderHeroThumbnails();
                showToast('已從備援資料庫「滾動備份」自動還原進度', 'warning');
              }
              _idbRestoreDone = true;
            };
            reqPrev.onerror = () => { _idbRestoreDone = true; };
          };
          req.onerror = () => { _idbRestoreDone = true; };
        } catch (_) { _idbRestoreDone = true; }
      });
    }

    function getRollingBackupInfo() {
      try {
        const raw = _lqGetItem(BACKUP_PREV_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.game) return null;
        return { stage: parsed.game.maxStage || parsed.game.stage || 1, ts: parsed.game.lastActiveTs || 0 };
      } catch (_) { return null; }
    }

    function restoreRollingBackup() {
      try {
        const raw = _lqGetItem(BACKUP_PREV_KEY);
        if (!raw) { showToast('目前尚無自動滾動備援存檔', 'info'); return; }
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.player || !parsed.game) { showToast('備援存檔格式異常', 'danger'); return; }
        _allowResetOverwrite = true;
        state = runStateMigrations(deepMergeState(createDefaultState(true), parsed));
        _loadedFromLocalStorage = true;
        _idbRestoreDone = true;
        saveState();
        _allowResetOverwrite = false;
        spawnMonster(); updateHUD(); closeModal(); renderCurrentView();
        showToast(`已成功還原自動備援存檔（最高第 ${state.game.maxStage || 1} 關）`, 'success');
      } catch (_) { showToast('還原自動備援失敗', 'danger'); }
    }

    let _lastThrottledSaveTs = 0;
    function saveStateThrottled() {
      const now = Date.now();
      if (now - _lastThrottledSaveTs >= 3000) {
        _lastThrottledSaveTs = now;
        saveState();
      }
    }
    window.addEventListener('beforeunload', () => { try { saveState(); } catch (_) {} });

    function saveState() {
      if (!state || !state.player || !state.game) return;
      if (!_idbRestoreDone && !_allowResetOverwrite) return;
      invalidatePerfCaches();
      if (!document.hidden) state.game.lastActiveTs = Date.now();
      const serialized = JSON.stringify(state);
      try {
        const existingRaw = _lqGetItem(STORAGE_KEY);
        if (existingRaw && !_allowResetOverwrite) {
          try {
            const ex = JSON.parse(existingRaw);
            // Anti-wipe sanity shield: NEVER overwrite a progressed save with a blank or demo Stage 1 state automatically!
            const exGameProgressed = !!(ex.game && ((ex.game.maxStage || 1) >= 2 || (ex.game.prestiges || 0) >= 1 || (ex.game.totalKills || 0) >= 5));
            const stGameBlank = !state.game || ((state.game.maxStage || 1) < 2 && (state.game.prestiges || 0) === 0 && (state.game.totalKills || 0) < 5);
            if ((hasMeaningfulProgress(ex) && !hasMeaningfulProgress(state)) || (exGameProgressed && stGameBlank)) {
              console.warn('saveState blocked accidental overwrite of meaningful save with blank/default state');
              return;
            }
            // Update rolling backup every 5 minutes when current primary is healthy
            if (hasMeaningfulProgress(ex) && (Date.now() - _lastBackupPrevTs >= 300000)) {
              _lastBackupPrevTs = Date.now();
              _lqSetItem(BACKUP_PREV_KEY, existingRaw);
              const _ab = _getLqStorage();
              if (_ab && typeof _ab.putIdb === 'function') {
                _ab.putIdb('backup_prev', ex);
              } else {
                getCachedIDB().then(db => {
                  if (!db) return;
                  try { db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).put(ex, 'backup_prev'); } catch (_) {}
                });
              }
            }
          } catch (_) {
            try { _lqSetItem(CORRUPT_RAW_KEY, existingRaw); } catch (__) {}
          }
        }
        _lqSetItem(STORAGE_KEY, serialized);
      } catch (err) {
        if (!_quotaWarned) {
          _quotaWarned = true;
          console.warn('localStorage save error (fallback to IndexedDB):', err);
          if (typeof showToast === 'function') {
            showToast('本地儲存空間接近上限，已改由備援資料庫保護進度，建議匯出 JSON 備份。', 'warning');
          }
        }
      }
      if (_idbRestoreDone || _allowResetOverwrite) {
        const _as = _getLqStorage();
        if (_as && typeof _as.putIdb === 'function') {
          _as.putIdb('snapshot', state);
        } else {
          getCachedIDB().then(db => {
            if (!db) return;
            try {
              db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).put(state, 'snapshot');
            } catch (_) {}
          });
        }
      }
      if (typeof _onboardingChecking !== 'undefined' && !_onboardingChecking && typeof checkOnboardingProgress === 'function') {
        checkOnboardingProgress(true);
      }
    }

    // Safe explicit initialization (called by bootLegacyApp or tests; zero TDZ & zero import side effect!)
    function initLegacyState() {
      if (!state) state = loadState();
      return state;
    }

