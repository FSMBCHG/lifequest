    // =========================================================================
    // 1. CATALOGS: 5-TIER GEAR (B/A/S/SR/SSR), 12 HEROES, 30 ARTIFACTS, SKILL TREE
    // =========================================================================
    const STORAGE_KEY = 'lifequest_os_v3_cyber_samurai';
    const BACKUP_PREV_KEY = 'lifequest_os_v3_backup_prev';
    const CORRUPT_RAW_KEY = 'lifequest_os_v3_corrupt_raw';
    var _loadedFromLocalStorage = false;
    var _idbRestoreDone = false;
    var _allowResetOverwrite = false;
    var _lastBackupPrevTs = 0;
    const IDB_NAME = 'LifeQuestCyberDB';
    const IDB_STORE = 'state';

    const TIER_ORDER = ['B', 'A', 'S', 'SR', 'SSR'];
    const TIER_INFO = {
      B:   { label: 'B 級',   unlockStage: 1,    color: '#94A3B8', glow: '#64748B', badge: 'bg-slate-700 text-slate-200', cls: 'tier-B', mult: 1.0 },
      A:   { label: 'A 級',   unlockStage: 1,    color: '#22D3EE', glow: '#06B6D4', badge: 'bg-cyan-500/20 text-cyan-300', cls: 'tier-A', mult: 2.0 },
      S:   { label: 'S 級',   unlockStage: 100,  color: '#C084FC', glow: '#A855F7', badge: 'bg-purple-500/25 text-purple-300', cls: 'tier-S', mult: 4.5 },
      SR:  { label: 'SR 級',  unlockStage: 500,  color: '#FB7185', glow: '#F43F5E', badge: 'bg-rose-500/25 text-rose-300', cls: 'tier-SR', mult: 11.0 },
      SSR: { label: 'SSR 級', unlockStage: 800, color: '#FBBF24', glow: '#F59E0B', badge: 'bg-amber-500/25 text-amber-300', cls: 'tier-SSR', mult: 28.0 }
    };

    const EQUIP_SLOTS = {
      weapon: { label: '武器', suffix: '太刀', icon: 'sword' },
      helmet: { label: '頭盔', suffix: '戰盔', icon: 'hard-hat' },
      armor:  { label: '鎧甲', suffix: '戰鎧', icon: 'shield' },
      aura:   { label: '光環', suffix: '光環', icon: 'sparkles' }
    };

    // 6-Family High-Contrast Stat Color Language (Dark-backed pills prevent blending with card surfaces)
    const STAT_FAMILY_STYLE = {
      samurai: { name: '賽博武士系', text: 'text-cyan-300',    pill: 'bg-obsidian-950/90 border border-cyan-400/45 text-cyan-300' },
      hero:    { name: '英雄系統', text: 'text-sky-300',     pill: 'bg-obsidian-950/90 border border-sky-400/45 text-sky-300' },
      allDmg:  { name: '全隊＆王戰', text: 'text-rose-300',    pill: 'bg-obsidian-950/90 border border-rose-400/45 text-rose-300' },
      crit:    { name: '暴擊爆發系', text: 'text-orange-300',  pill: 'bg-obsidian-950/90 border border-orange-400/45 text-orange-300' },
      economy: { name: '經濟金幣系', text: 'text-amber-300',   pill: 'bg-obsidian-950/90 border border-amber-400/45 text-amber-300' },
      magic:   { name: '魔力聖物系', text: 'text-violet-300',  pill: 'bg-obsidian-950/90 border border-violet-400/45 text-violet-300' },
      life:    { name: '自律連動系', text: 'text-emerald-300', pill: 'bg-obsidian-950/90 border border-emerald-400/45 text-emerald-300' }
    };

    const STAT_META = {
      samuraiDmg:       { label: '武士斬擊傷害', fam: 'samurai', fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      aps:              { label: '武士攻擊速度', fam: 'samurai', fmt: v => `+${v.toFixed(2)}/s`, scale: 0.15 },
      doubleSlash:      { label: '二段殘影斬',   fam: 'samurai', fmt: v => `+${v.toFixed(1)}%`, scale: 0.20 },
      heroDmg:          { label: '英雄總 DPS',   fam: 'hero',    fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      heroRate:         { label: '英雄攻速',     fam: 'hero',    fmt: v => `+${Math.round(v)}%`, scale: 0.20 },
      bossDmg:          { label: '對 Boss 傷害', fam: 'allDmg',  fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      bossTime:         { label: 'Boss 時間',    fam: 'allDmg',  fmt: v => `+${v.toFixed(1)}秒`, scale: 0.15 },
      mobHpDown:        { label: '破甲削血',     fam: 'allDmg',  fmt: v => `-${v.toFixed(1)}%`, scale: 0.15 },
      stageSkip:        { label: 'Boss 跳關率',  fam: 'allDmg',  fmt: v => `+${v.toFixed(1)}%`, scale: 0.20 },
      streakSynergy:    { label: '全隊傷害',     fam: 'allDmg',  fmt: v => `+${v.toFixed(2)}%/天`, scale: 0.20 },
      critChance:       { label: '暴擊機率',     fam: 'crit',    fmt: v => `+${v.toFixed(1)}%`, scale: 0.20 },
      critDmg:          { label: '暴擊傷害',     fam: 'crit',    fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      gold:             { label: '金幣掉落',     fam: 'economy', fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      jackpot:          { label: '暴富金幣',     fam: 'economy', fmt: v => `+${v.toFixed(1)}%`, scale: 0.20 },
      costDown:         { label: '升級折扣',     fam: 'economy', fmt: v => `-${v.toFixed(1)}%`, scale: 0.15 },
      offline:          { label: '離線收益',     fam: 'economy', fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      mana:             { label: '魔力上限／回魔', fam: 'magic', fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      cdr:              { label: '技能冷卻',     fam: 'magic',   fmt: v => `-${v.toFixed(1)}%`, scale: 0.15 },
      relicGain:        { label: '轉生聖物點',     fam: 'magic',   fmt: v => `+${Math.round(v)}%`, scale: 0.25 },
      bonusChest:       { label: '額外寶箱率',   fam: 'magic',   fmt: v => `+${v.toFixed(1)}%`, scale: 0.20 },
      bountyDoubleChest:{ label: '額外寶箱率',   fam: 'magic',   fmt: v => `+${v.toFixed(1)}%`, scale: 0.20 },
      lifeReward:       { label: '生活獎勵倍率', fam: 'life',    fmt: v => `+${Math.round(v)}%`, scale: 0.25 }
    };

    const STAT_COLOR_TERMS = [
      // Longest terms first so compound names always match cleanly
      ['武士斬擊傷害', 'samurai'], ['武士攻擊速度', 'samurai'], ['主角斬擊傷害', 'samurai'],
      ['武士傷害', 'samurai'], ['武士攻速', 'samurai'], ['攻擊速度', 'samurai'],
      ['攻速上限', 'samurai'], ['二段殘影斬', 'samurai'], ['武士 DPS', 'samurai'], ['攻速', 'samurai'],
      ['英雄火力頻率', 'hero'], ['英雄總 DPS', 'hero'], ['全英雄DPS', 'hero'], ['全英雄 DPS', 'hero'],
      ['英雄 DPS', 'hero'], ['英雄傷害', 'hero'], ['英雄攻速', 'hero'], ['星界覺醒', 'hero'],
      ['對 Boss 傷害', 'allDmg'], ['對Boss傷害', 'allDmg'], ['Boss 跳關率', 'allDmg'], ['Boss跳關率', 'allDmg'],
      ['Boss 時間', 'allDmg'], ['Boss時間', 'allDmg'], ['全隊終傷', 'allDmg'], ['全隊傷害', 'allDmg'],
      ['全傷害', 'allDmg'], ['破甲削血', 'allDmg'], ['自律超載', 'allDmg'],
      ['暴擊機率', 'crit'], ['暴擊傷害', 'crit'], ['暴擊率', 'crit'], ['暴傷', 'crit'],
      ['金幣掉落', 'economy'], ['金幣倍率', 'economy'], ['暴富金幣率', 'economy'], ['暴富金幣', 'economy'],
      ['升級折扣', 'economy'], ['離線收益', 'economy'], ['離線倍率', 'economy'],
      ['Boss 額外寶箱率', 'magic'], ['額外寶箱率', 'magic'], ['Boss 雙倍寶箱率', 'magic'], ['雙倍寶箱率', 'magic'], ['魔力上限／回魔', 'magic'], ['魔力上限與回魔', 'magic'],
      ['魔力與回魔', 'magic'], ['魔力上限', 'magic'], ['技能冷卻', 'magic'], ['轉生聖物點', 'magic'],
      ['裝備寶箱', 'magic'], ['聖物點', 'magic'], ['回魔', 'magic'],
      ['生活獎勵倍率', 'life'], ['生活獎勵', 'life']
    ];
    const STAT_TERM_MAP = Object.fromEntries(STAT_COLOR_TERMS);
    const STAT_TERM_REGEX = new RegExp(
      STAT_COLOR_TERMS.map(([t]) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'),
      'g'
    );

    function colorizeStatText(raw) {
      if (!raw) return '';
      const safe = esc(String(raw));
      return safe.replace(STAT_TERM_REGEX, (m) => {
        const fam = STAT_TERM_MAP[m];
        const st = fam && STAT_FAMILY_STYLE[fam];
        return st ? `<span class="font-bold ${st.text}">${m}</span>` : m;
      });
    }
    // 25 Named Equipment Sets (5 per tier x 5 tiers = 100 distinct items!)
    // Tier stat-line counts: B=1, A=2, S=3, SR=4, SSR=5. All 4 slots in a set share identical stat lines.
    const EQUIPMENT_SETS = [
      // === B TIER (1 stat line, Stage 1+) ===
      { id: 'set_b_ronin', tier: 'B', name: '街頭浪人', role: '武士斬擊',
        stats: [{ key: 'samuraiDmg', base: 10 }],
        desc2: '攻速 +0.15/s', desc4: '武士斬擊傷害額外 +35%' },
      { id: 'set_b_mech', tier: 'B', name: '新兵機甲', role: '英雄軍團',
        stats: [{ key: 'heroDmg', base: 10 }],
        desc2: '英雄攻速 +15%', desc4: '全英雄 DPS 額外 +40%' },
      { id: 'set_b_scav', tier: 'B', name: '暗巷拾荒', role: '金幣經濟',
        stats: [{ key: 'gold', base: 10 }],
        desc2: '升級費用 -5%', desc4: '擊殺 8% 機率觸發 5 倍金幣' },
      { id: 'set_b_neuro', tier: 'B', name: '微光神經', role: '攻速連擊',
        stats: [{ key: 'aps', base: 0.06 }],
        desc2: '暴擊率 +6%', desc4: '普攻 10% 機率觸發二段殘影斬' },
      { id: 'set_b_init', tier: 'B', name: '自律初學者', role: '生活放置',
        stats: [{ key: 'lifeReward', base: 12 }],
        desc2: '離線掛機收益 +25%', desc4: '喝水與習慣打卡額外回復 +25% 魔力' },

      // === A TIER (2 stat lines, Stage 1+) ===
      { id: 'set_a_gale', tier: 'A', name: '霓虹疾風', role: '武士攻速',
        stats: [{ key: 'samuraiDmg', base: 22 }, { key: 'aps', base: 0.10 }],
        desc2: '攻速倍率 +15%', desc4: '二段殘影斬機率 +15%' },
      { id: 'set_a_cmd', tier: 'A', name: '戰術指揮官', role: '英雄軍團',
        stats: [{ key: 'heroDmg', base: 24 }, { key: 'heroRate', base: 8 }],
        desc2: '全英雄 DPS 額外 +45%', desc4: '英雄攻擊 10% 觸發連鎖電漿雷擊' },
      { id: 'set_a_hack', tier: 'A', name: '數據駭客', role: '經濟省錢',
        stats: [{ key: 'gold', base: 22 }, { key: 'costDown', base: 2.0 }],
        desc2: '暴富金幣(10x)機率 +5%', desc4: '【黃金駭客】持續時間 +10 秒' },
      { id: 'set_a_sniper', tier: 'A', name: '光學狙擊', role: '暴擊打王',
        stats: [{ key: 'critChance', base: 2.0 }, { key: 'critDmg', base: 25 }],
        desc2: '對 Boss 傷害 +35%', desc4: '暴擊附加目標 3% 當前血量傷害（Boss 減半）' },
      { id: 'set_a_walker', tier: 'A', name: '晨間行者', role: '生活放置',
        stats: [{ key: 'offline', base: 22 }, { key: 'lifeReward', base: 22 }],
        desc2: '魔力上限與回魔 +25%，每次打卡自律超載 +5 分鐘', desc4: '四大自律連勝每累計 1 天全隊傷害 +2%' },

      // === S TIER (3 stat lines, Stage 100+) ===
      { id: 'set_s_volt', tier: 'S', name: '紫電劍聖', role: '雷霆武士',
        stats: [{ key: 'samuraiDmg', base: 52 }, { key: 'aps', base: 0.16 }, { key: 'doubleSlash', base: 3.5 }],
        desc2: '暴擊傷害 +60%', desc4: '普攻 22% 觸發紫電連鎖閃電，擊殺減技能冷卻 0.8 秒' },
      { id: 'set_s_legion', tier: 'S', name: '重裝軍團', role: '軌道轟炸',
        stats: [{ key: 'heroDmg', base: 55 }, { key: 'heroRate', base: 14 }, { key: 'bossDmg', base: 32 }],
        desc2: 'Boss 時間 +8 秒，對 Boss 傷害 +35%', desc4: '每 5 秒發動全英雄軌道齊射（5 倍英雄總 DPS）' },
      { id: 'set_s_vault', tier: 'S', name: '金庫掠奪者', role: '雙資源流',
        stats: [{ key: 'gold', base: 50 }, { key: 'jackpot', base: 2.5 }, { key: 'relicGain', base: 20 }],
        desc2: '升級費用 -10%', desc4: '每 100 關 Boss 額外寶箱率 +15%' },
      { id: 'set_s_mage', tier: 'S', name: '超頻魔導', role: '技能爆發',
        stats: [{ key: 'mana', base: 25 }, { key: 'cdr', base: 3.5 }, { key: 'critDmg', base: 45 }],
        desc2: '【居合必殺】倍率 +80%', desc4: '施放任一主動技能後 8 秒內全傷害獨立翻倍（×2）' },
      { id: 'set_s_iron', tier: 'S', name: '鋼鐵紀律', role: '自律複利',
        stats: [{ key: 'lifeReward', base: 40 }, { key: 'streakSynergy', base: 0.8 }, { key: 'offline', base: 42 }],
        desc2: '額外寶箱率 +10%', desc4: '當日完成 3 項生活紀錄後，全隊最終傷害獨立 ×1.6' },

      // === SR TIER (4 stat lines, Stage 500+) ===
      { id: 'set_sr_asura', tier: 'SR', name: '血月修羅', role: '殘血處決',
        stats: [{ key: 'samuraiDmg', base: 130 }, { key: 'aps', base: 0.24 }, { key: 'critChance', base: 3.5 }, { key: 'critDmg', base: 85 }],
        desc2: '二段殘影斬機率 +15%', desc4: '處決強化：對血量 35% 以下怪物造成 2.2 倍傷害' },
      { id: 'set_sr_quant', tier: 'SR', name: '量子統帥', role: '放置軍團',
        stats: [{ key: 'heroDmg', base: 135 }, { key: 'heroRate', base: 22 }, { key: 'costDown', base: 4.0 }, { key: 'offline', base: 75 }],
        desc2: '全英雄 DPS 額外 +120%', desc4: '【超頻疾風】期間英雄火力獨立翻倍（×2）＋擊殺減冷卻 1 秒' },
      { id: 'set_sr_tycoon', tier: 'SR', name: '深淵大亨', role: '財富聖物',
        stats: [{ key: 'gold', base: 120 }, { key: 'jackpot', base: 4.0 }, { key: 'relicGain', base: 25 }, { key: 'bonusChest', base: 2.5 }],
        desc2: '怪物與生活金幣 +100%', desc4: '擊殺 Boss 額外掉落 Boss 10 倍金幣（可觸發暴富）並回復 30% 魔力' },
      { id: 'set_sr_hunter', tier: 'SR', name: '破界獵殺者', role: '速刷跳關',
        stats: [{ key: 'bossDmg', base: 85 }, { key: 'bossTime', base: 2.5 }, { key: 'mobHpDown', base: 3.0 }, { key: 'stageSkip', base: 3.5 }],
        desc2: '普通怪血量額外削弱 12%', desc4: '擊敗 Boss 35% 機率額外跳 2 關，且溢傷跳關上限 +2 關' },
      { id: 'set_sr_will', tier: 'SR', name: '意志超載', role: '自律聖物',
        stats: [{ key: 'lifeReward', base: 75 }, { key: 'streakSynergy', base: 1.5 }, { key: 'relicGain', base: 28 }, { key: 'bonusChest', base: 3.0 }],
        desc2: '轉生聖物點 +30%', desc4: '運動／日記額外贈聖物點＋主動技延長 10 秒' },

      // === SSR TIER (5 stat lines, Stage 800+) ===
      { id: 'set_ssr_astral', tier: 'SSR', name: '星界永夜', role: '終極武士',
        stats: [{ key: 'samuraiDmg', base: 320 }, { key: 'aps', base: 0.36 }, { key: 'critChance', base: 5.0 }, { key: 'critDmg', base: 160 }, { key: 'doubleSlash', base: 6.0 }],
        desc2: '攻速 +45%，且二段殘影斬獨立增傷 +40%', desc4: '普攻 40% 觸發星界雷暴＋殘血斬殺，擊殺減冷卻 1.5 秒' },
      { id: 'set_ssr_omega', tier: 'SSR', name: '零號機神', role: '終極軍團',
        stats: [{ key: 'heroDmg', base: 340 }, { key: 'heroRate', base: 34 }, { key: 'bossDmg', base: 150 }, { key: 'offline', base: 140 }, { key: 'costDown', base: 5.5 }],
        desc2: '全英雄 DPS 額外 +250%', desc4: '浮游軌道砲常駐自動轟炸，離線推關效率突破 100%' },
      { id: 'set_ssr_gold', tier: 'SSR', name: '黃金奇點', role: '終極掠奪',
        stats: [{ key: 'gold', base: 290 }, { key: 'jackpot', base: 6.0 }, { key: 'relicGain', base: 55 }, { key: 'bonusChest', base: 4.0 }, { key: 'costDown', base: 5.0 }],
        desc2: '暴富金幣升級為 25 倍', desc4: '轉生聖物點 +70%，每 100 關 Boss 額外寶箱率 +40%' },
      { id: 'set_ssr_chrono', tier: 'SSR', name: '時空織者', role: '終極速刷',
        stats: [{ key: 'cdr', base: 5.5 }, { key: 'mana', base: 65 }, { key: 'mobHpDown', base: 4.5 }, { key: 'bossTime', base: 4.0 }, { key: 'stageSkip', base: 6.0 }],
        desc2: '技能冷卻再 -20%', desc4: '每關小怪波數 -4、溢傷跳關上限 +4 關、擊敗 Boss 50% 額外跳 3 關，技能期間必暴擊且暴率 +35%' },
      { id: 'set_ssr_eternal', tier: 'SSR', name: '永恆自律者', role: '終極生活',
        stats: [{ key: 'lifeReward', base: 140 }, { key: 'streakSynergy', base: 2.5 }, { key: 'bonusChest', base: 5.0 }, { key: 'relicGain', base: 60 }, { key: 'offline', base: 130 }],
        desc2: '所有生活獎勵（金幣/聖物/魔力）翻倍', desc4: '四大自律連勝每累計 1 天全傷害 +5%（無上限）＋每日首登贈 1 寶箱' }
    ];

    const EQUIP_CATEGORIES = [
      { id: 'ALL',     label: '全部',   short: '全部', cls: 'bg-indigo-600 text-white border-indigo-400/70', badge: 'bg-slate-700/80 text-slate-200 border-slate-600/60' },
      { id: 'dps',     label: '⚔️ 輸出', short: '輸出', cls: 'bg-rose-600/85 text-white border-rose-400/70', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35' },
      { id: 'gold',    label: '💰 金錢', short: '金錢', cls: 'bg-amber-500/85 text-obsidian-950 border-amber-300/80', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35' },
      { id: 'utility', label: '⚡ 速刷', short: '速刷', cls: 'bg-cyan-600/85 text-white border-cyan-400/70', badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35' },
      { id: 'life',    label: '🌿 生活', short: '生活', cls: 'bg-emerald-600/85 text-white border-emerald-400/70', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' }
    ];
    const EQUIP_CATEGORY_MAP = Object.fromEntries(EQUIP_CATEGORIES.map(c => [c.id, c]));
    const EQUIP_SET_CATEGORY = {
      // ⚔️ 輸出類（武士斬擊 / 攻速 / 暴擊 / 英雄軍團）
      set_b_ronin: 'dps', set_b_mech: 'dps', set_b_neuro: 'dps',
      set_a_gale: 'dps', set_a_cmd: 'dps', set_a_sniper: 'dps',
      set_s_volt: 'dps', set_s_legion: 'dps',
      set_sr_asura: 'dps', set_sr_quant: 'dps',
      set_ssr_astral: 'dps', set_ssr_omega: 'dps',
      // 💰 金錢類（金幣 / 暴富 / 省錢 / 聖物 / 寶箱）
      set_b_scav: 'gold', set_a_hack: 'gold', set_s_vault: 'gold', set_sr_tycoon: 'gold', set_ssr_gold: 'gold',
      // ⚡ 速刷類（技能冷卻 / 魔力 / 跳關 / 削血）
      set_s_mage: 'utility', set_sr_hunter: 'utility', set_ssr_chrono: 'utility',
      // 🌿 生活類（離線放置 / 生活獎勵 / 連勝複利）
      set_b_init: 'life', set_a_walker: 'life', set_s_iron: 'life', set_sr_will: 'life', set_ssr_eternal: 'life'
    };
    function getEquipSetCategory(setId) { return EQUIP_SET_CATEGORY[setId] || 'dps'; }

    const EQUIPMENT_SET_MAP = Object.fromEntries(EQUIPMENT_SETS.map(s => [s.id, s]));

    // Auto-generate 100 distinct items (25 sets x 4 slots)
    const EQUIPMENT_CATALOG = [];
    EQUIPMENT_SETS.forEach(set => {
      Object.entries(EQUIP_SLOTS).forEach(([slot, sInfo]) => {
        EQUIPMENT_CATALOG.push({
          id: `eq_${set.id.replace('set_', '')}_${slot}`,
          setId: set.id,
          setName: set.name,
          slot,
          tier: set.tier,
          name: `${set.name}・${sInfo.suffix}`,
          stats: set.stats
        });
      });
    });

