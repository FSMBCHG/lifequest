    // =========================================================================
    // 4C. ASTRAL RELIC GACHA (POST-MAX 100/100 INFINITE COLLECTIBLE GACHA)
    // =========================================================================
    const ASTRAL_GACHA_RARITIES = {
      R:   { label: 'R',   name: '星屑',     weight: 58.5, color: '#38BDF8', badge: 'bg-sky-500/20 text-sky-200 border border-sky-400/45', cardCls: 'border-sky-500/40', barCls: 'from-sky-500 to-cyan-300', order: 0 },
      SR:  { label: 'SR',  name: '超新星',   weight: 28.0, color: '#C084FC', badge: 'bg-purple-500/25 text-purple-200 border border-purple-400/50', cardCls: 'border-purple-500/45', barCls: 'from-purple-500 to-fuchsia-300', order: 1 },
      SSR: { label: 'SSR', name: '星界秘寶', weight: 10.5, color: '#FBBF24', badge: 'bg-amber-500/25 text-amber-200 border border-amber-400/55', cardCls: 'border-amber-400/55', barCls: 'from-amber-400 to-yellow-200', order: 2 },
      UR:  { label: 'UR',  name: '奇點遺物', weight: 2.6,  color: '#FB7185', badge: 'bg-rose-500/25 text-rose-200 border border-rose-400/60', cardCls: 'border-rose-400/65 astral-ur-card', barCls: 'from-rose-500 to-amber-300', order: 3 },
      EX:  { label: 'EX',  name: '幻彩原核', weight: 0.4,  color: '#F472B6', badge: 'bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 text-obsidian-950 font-black', cardCls: 'astral-ex-card', barCls: 'from-cyan-400 via-fuchsia-400 to-amber-300', order: 4 }
    };
    const ASTRAL_GACHA_RARITY_ORDER = ['R', 'SR', 'SSR', 'UR', 'EX'];
    const ASTRAL_GACHA_PITY = { sr: 10, ssr: 50, ur: 150, ex: 400 };
    const ASTRAL_SPARK_COSTS = { factionSsr: 60, ur: 150, ex: 400 };

    const ASTRAL_GACHA_FACTIONS = {
      wealth: {
        id: 'wealth', name: '黃金財閥', emoji: '🪙', label: '🪙 黃金財閥',
        pill: 'bg-amber-500/15 border border-amber-400/45 text-amber-200',
        activePill: 'bg-amber-400 text-obsidian-950 border border-amber-200',
        border: 'border-amber-500/40', text: 'text-amber-300', bar: 'from-amber-500 to-yellow-300',
        desc: '主掌怪物金幣、暴富倍率、轉生起始金幣與星金核產量'
      },
      reincarnation: {
        id: 'reincarnation', name: '輪迴聖殿', emoji: '✨', label: '✨ 輪迴聖殿',
        pill: 'bg-violet-500/15 border border-violet-400/45 text-violet-200',
        activePill: 'bg-violet-400 text-obsidian-950 border border-violet-200',
        border: 'border-violet-500/40', text: 'text-violet-300', bar: 'from-violet-500 to-fuchsia-300',
        desc: '主掌轉生聖物點、轉生 SP、日常聖物與聖物／超頻節約'
      },
      voidforge: {
        id: 'voidforge', name: '虛空工坊', emoji: '🌌', label: '🌌 虛空工坊',
        pill: 'bg-cyan-500/15 border border-cyan-400/45 text-cyan-200',
        activePill: 'bg-cyan-400 text-obsidian-950 border border-cyan-200',
        border: 'border-cyan-500/40', text: 'text-cyan-300', bar: 'from-cyan-500 to-fuchsia-400',
        desc: '主掌虛空星塵、超限／重鑄折扣、奇點套利與雙倍回響'
      },
      discipline: {
        id: 'discipline', name: '自律共鳴', emoji: '🌿', label: '🌿 自律共鳴',
        pill: 'bg-emerald-500/15 border border-emerald-400/45 text-emerald-200',
        activePill: 'bg-emerald-400 text-obsidian-950 border border-emerald-200',
        border: 'border-emerald-500/40', text: 'text-emerald-300', bar: 'from-emerald-500 to-teal-300',
        desc: '主掌生活獎勵、魔力回魔、Buff／主動技延時與離線巡航'
      }
    };
    const ASTRAL_FACTION_ORDER = ['wealth', 'reincarnation', 'voidforge', 'discipline'];

    const ASTRAL_GACHA_CHIPS = [
      // === 🪙 黃金財閥 (6: R2 / SR1 / SSR1 / UR1 / EX1) ===
      { id: 'ag_w_r1', faction: 'wealth', rarity: 'R', name: '微光鑄幣機', icon: 'coins', desc: '獨立放大怪物與魔王金幣掉落倍率', fmtEffect: (u) => `金幣掉落 ${fmtMultCompact(1 + 0.12 * u)}` },
      { id: 'ag_w_r2', faction: 'wealth', rarity: 'R', name: '暴富機率核', icon: 'dices', desc: '獨立放大暴富金幣的爆發倍率', fmtEffect: (u) => `暴富倍率 ${fmtMultCompact(1 + 0.10 * u)}` },
      { id: 'ag_w_sr1', faction: 'wealth', rarity: 'SR', name: '離線金庫閥', icon: 'vault', desc: '獨立放大離線自動巡航收益效率', fmtEffect: (u) => `離線效率 ${fmtMultCompact(1 + 0.14 * u)}` },
      { id: 'ag_w_ssr1', faction: 'wealth', rarity: 'SSR', name: '輪迴資本印', icon: 'landmark', desc: '放大轉生起始金幣與怪物金幣掉落', fmtEffect: (u) => `起始金幣 ${fmtMultCompact(1 + 0.35 * u)} · 金幣 ${fmtMultCompact(1 + 0.08 * u)}` },
      { id: 'ag_w_ur1', faction: 'wealth', rarity: 'UR', name: '奇點煉金爐', icon: 'flame', desc: '大幅放大金幣掉落，並提升奇點星金核產量', fmtEffect: (u) => `金幣 ${fmtMultCompact(1 + 0.35 * u)} · 星金核 +${Math.round(Math.min(3.0, 0.04 * u) * 100)}%` },
      { id: 'ag_w_ex1', faction: 'wealth', rarity: 'EX', name: '奇點原核・萬金矩陣', icon: 'crown', desc: '同步放大三大經濟倍率，並強化開箱聖物／星金核彩蛋機率與產量', fmtEffect: (u) => `金／聖／塵 ${fmtMultCompact(1 + 0.25 * u)} · 彩蛋 +${Math.round(Math.min(2.5, 0.12 * u) * 100)}%` },

      // === ✨ 輪迴聖殿 (6: R2 / SR2 / SSR1 / UR1) ===
      { id: 'ag_r_r1', faction: 'reincarnation', rarity: 'R', name: '聖源導流晶', icon: 'sparkles', desc: '獨立放大轉生聖物點最終獲取量', fmtEffect: (u) => `轉生聖物 ${fmtMultCompact(1 + 0.10 * u)}` },
      { id: 'ag_r_r2', faction: 'reincarnation', rarity: 'R', name: '探索減免印', icon: 'badge-percent', desc: '平滑降低聖物探索與升級消耗（上限半價）', fmtEffect: (u) => `聖物費 -${Math.round((1 - Math.max(0.50, 1 / (1 + 0.035 * u))) * 100)}%` },
      { id: 'ag_r_sr1', faction: 'reincarnation', rarity: 'SR', name: '神經算力晶', icon: 'cpu', desc: '獨立放大轉生天賦點 (SP) 獲取量', fmtEffect: (u) => `轉生 SP +${Math.round(0.05 * u * 100)}%` },
      { id: 'ag_r_sr2', faction: 'reincarnation', rarity: 'SR', name: '日行聖光核', icon: 'sun', desc: '放大運動／日記與每日裂隙結算的動態聖物點', fmtEffect: (u) => `動態聖物 ${fmtMultCompact(1 + 0.12 * u)}` },
      { id: 'ag_r_ssr1', faction: 'reincarnation', rarity: 'SSR', name: '超頻節約矩陣', icon: 'gauge', desc: '降低聖物星界超頻雙資源消耗，並強化轉生聖物點', fmtEffect: (u) => `超頻費 -${Math.round((1 - Math.max(0.55, 1 / (1 + 0.03 * u))) * 100)}% · 聖物 ${fmtMultCompact(1 + 0.08 * u)}` },
      { id: 'ag_r_ur1', faction: 'reincarnation', rarity: 'UR', name: '永恆輪迴星環', icon: 'orbit', desc: '大幅放大轉生聖物點與轉生 SP 獲取量', fmtEffect: (u) => `轉生聖物 ${fmtMultCompact(1 + 0.28 * u)} · SP +${Math.round(0.08 * u * 100)}%` },

      // === 🌌 虛空工坊 (6: R1 / SR1 / SSR2 / UR1 / EX1) ===
      { id: 'ag_v_r1', faction: 'voidforge', rarity: 'R', name: '星塵收集器', icon: 'star', desc: '獨立放大所有來源的虛空星塵倍率', fmtEffect: (u) => `虛空星塵 ${fmtMultCompact(1 + 0.06 * u)}` },
      { id: 'ag_v_sr1', faction: 'voidforge', rarity: 'SR', name: '超限節約芯', icon: 'shield-check', desc: '降低裝備星界超限星塵消耗，並提升全局星塵', fmtEffect: (u) => `超限費 -${Math.round((1 - Math.max(0.50, 1 / (1 + 0.035 * u))) * 100)}% · 星塵 ${fmtMultCompact(1 + 0.04 * u)}` },
      { id: 'ag_v_ssr1', faction: 'voidforge', rarity: 'SSR', name: '重鑄淬鍊芯', icon: 'hammer', desc: '降低雙星界詞條重鑄星塵（最低 12 塵），並增加轉生星塵', fmtEffect: (u) => `重鑄費 -${Math.round((1 - Math.max(0.48, 1 / (1 + 0.032 * u))) * 100)}% · 轉生星塵 ${fmtMultCompact(1 + 0.08 * u)}` },
      { id: 'ag_v_ssr2', faction: 'voidforge', rarity: 'SSR', name: '裂隙豐收儀', icon: 'radar', desc: '額外放大深淵裂隙首通、每日結算與滿貫星塵禮包', fmtEffect: (u) => `裂隙星塵 ${fmtMultCompact(1 + 0.09 * u)}` },
      { id: 'ag_v_ur1', faction: 'voidforge', rarity: 'UR', name: '高維套利晶片', icon: 'repeat', desc: '強化全局星塵、奇點換匯聖物產量與換匯星塵折扣', fmtEffect: (u) => `星塵 ${fmtMultCompact(1 + 0.16 * u)} · 換匯聖物 ${fmtMultCompact(1 + 0.10 * u)} · 換匯費 -${Math.round((1 - Math.max(0.50, 1 / (1 + 0.025 * u))) * 100)}%` },
      { id: 'ag_v_ex1', faction: 'voidforge', rarity: 'EX', name: '時空原核・雙重回響', icon: 'infinity', desc: '轉蛋機率觸發雙倍碎片回響，並放大全部陣營共鳴倍率', fmtEffect: (u) => `回響率 ${u > 0 ? Math.round(Math.min(0.50, 0.10 + 0.022 * u) * 100) : 0}% · 共鳴增幅 ${fmtMultCompact(Math.min(4.0, 1 + 0.10 * u))}` },

      // === 🌿 自律共鳴 (6: R2 / SR2 / SSR1 / UR1) ===
      { id: 'ag_d_r1', faction: 'discipline', rarity: 'R', name: '自律催化晶', icon: 'leaf', desc: '獨立放大生活紀錄金幣與魔力獎勵倍率', fmtEffect: (u) => `生活獎勵 ${fmtMultCompact(1 + 0.12 * u)}` },
      { id: 'ag_d_r2', faction: 'discipline', rarity: 'R', name: '魔能儲電容', icon: 'battery-charging', desc: '同步放大魔力上限與每秒自動回魔速率', fmtEffect: (u) => `魔力／回魔 ${fmtMultCompact(1 + 0.08 * u)}` },
      { id: 'ag_d_sr1', faction: 'discipline', rarity: 'SR', name: '超載穩壓芯', icon: 'timer', desc: '延長生活自律超載、狂暴與黃金狂潮持續時間', fmtEffect: (u) => `自律 Buff 時長 +${Math.round((Math.min(2.2, 1 + 0.08 * u) - 1) * 100)}%` },
      { id: 'ag_d_sr2', faction: 'discipline', rarity: 'SR', name: '超頻延時芯', icon: 'clock', desc: '延長主動技能【超頻疾風】與【黃金駭客】持續時間', fmtEffect: (u) => `雙技延長 +${Math.min(60, 1.5 * u).toFixed(1)} 秒` },
      { id: 'ag_d_ssr1', faction: 'discipline', rarity: 'SSR', name: '巡航增程儀', icon: 'compass', desc: '提升離線自動推關比例／底限與離線收益效率', fmtEffect: (u) => `離線上限 +${(Math.min(0.12, 0.006 * u) * 100).toFixed(1)}%／+${Math.min(3000, 150 * Math.floor(u))}關 · 效率 ${fmtMultCompact(1 + 0.10 * u)}` },
      { id: 'ag_d_ur1', faction: 'discipline', rarity: 'UR', name: '永恆自律聖徽', icon: 'award', desc: '同步強化生活獎勵、離線效率與魔力上限／回魔', fmtEffect: (u) => `生活 ${fmtMultCompact(1 + 0.25 * u)} · 離線 ${fmtMultCompact(1 + 0.20 * u)} · 魔力 ${fmtMultCompact(1 + 0.15 * u)}` }
    ];
    const ASTRAL_CHIP_MAP = Object.fromEntries(ASTRAL_GACHA_CHIPS.map(c => [c.id, c]));

    const ASTRAL_FACTION_RESONANCES = {
      wealth: [
        { stars: 4,   label: '4★',   goldMult: 1.35, desc: '怪物金幣獨立 ×1.35' },
        { stars: 15,  label: '15★',  goldMult: 2.00, jackpotChanceAdd: 0.05, desc: '金幣獨立 ×2.00 · 暴富機率 +5%' },
        { stars: 40,  label: '40★',  goldMult: 3.50, jackpotChanceAdd: 0.05, prestigeStartGoldMult: 2.0, desc: '金幣獨立 ×3.50 · 暴富 +5% · 起始金幣 ×2.0' },
        { stars: 90,  label: '90★',  goldMult: 6.00, jackpotChanceAdd: 0.05, prestigeStartGoldMult: 2.0, singCoreYieldAdd: 0.25, desc: '金幣獨立 ×6.00 · 暴富 +5% · 起始金幣 ×2.0 · 星金核 +25%' },
        { stars: 200, label: '200★', goldMult: 12.0, jackpotChanceAdd: 0.05, prestigeStartGoldMult: 2.0, singCoreYieldAdd: 0.60, desc: '金幣獨立 ×12.0 · 暴富 +5% · 起始金幣 ×2.0 · 星金核 +60%' }
      ],
      reincarnation: [
        { stars: 4,   label: '4★',   relicMult: 1.30, desc: '轉生聖物點獨立 ×1.30' },
        { stars: 15,  label: '15★',  relicMult: 1.85, artifactCostDiscBonus: 0.10, desc: '聖物獨立 ×1.85 · 聖物探索／升級費 -10%' },
        { stars: 40,  label: '40★',  relicMult: 3.00, artifactCostDiscBonus: 0.10, spBonus: 0.25, desc: '聖物獨立 ×3.00 · 聖物費 -10% · 轉生 SP +25%' },
        { stars: 90,  label: '90★',  relicMult: 5.50, artifactCostDiscBonus: 0.10, spBonus: 0.25, overdriveCostDiscBonus: 0.15, desc: '聖物獨立 ×5.50 · 聖物費 -10% · SP +25% · 超頻費 -15%' },
        { stars: 200, label: '200★', relicMult: 10.0, artifactCostDiscBonus: 0.10, spBonus: 0.60, overdriveCostDiscBonus: 0.15, desc: '聖物獨立 ×10.0 · 聖物費 -10% · SP +60% · 超頻費 -15%' }
      ],
      voidforge: [
        { stars: 4,   label: '4★',   dustMult: 1.20, desc: '虛空星塵獨立 ×1.20' },
        { stars: 15,  label: '15★',  dustMult: 1.50, reforgeCostDiscBonus: 0.10, desc: '星塵獨立 ×1.50 · 詞條重鑄費額外 -10%' },
        { stars: 40,  label: '40★',  dustMult: 2.10, reforgeCostDiscBonus: 0.10, overlimitCostDiscBonus: 0.15, desc: '星塵獨立 ×2.10 · 重鑄 -10% · 裝備超限費 -15%' },
        { stars: 90,  label: '90★',  dustMult: 3.20, reforgeCostDiscBonus: 0.10, overlimitCostDiscBonus: 0.15, singArbRelicMult: 1.30, desc: '星塵 ×3.20 · 重鑄 -10% · 超限 -15% · 換匯聖物 +30%' },
        { stars: 200, label: '200★', dustMult: 5.00, reforgeCostDiscBonus: 0.10, overlimitCostDiscBonus: 0.15, singArbRelicMult: 1.30, boxDustMult: 1.50, desc: '星塵 ×5.00 · 重鑄 -10% · 超限 -15% · 換匯聖物 +30% · 開箱星塵 ×1.50' }
      ],
      discipline: [
        { stars: 4,   label: '4★',   lifeRewardMult: 1.35, desc: '生活獎勵獨立 ×1.35' },
        { stars: 15,  label: '15★',  lifeRewardMult: 2.00, manaMult: 1.25, desc: '生活獎勵 ×2.00 · 魔力上限＆回魔 +25%' },
        { stars: 40,  label: '40★',  lifeRewardMult: 3.20, manaMult: 1.25, offlineMult: 1.80, desc: '生活獎勵 ×3.20 · 魔力 +25% · 離線效率 ×1.80' },
        { stars: 90,  label: '90★',  lifeRewardMult: 5.50, manaMult: 1.25, offlineMult: 1.80, activeDurSec: 10, desc: '生活獎勵 ×5.50 · 魔力 +25% · 離線 ×1.80 · 主動技 +10s' },
        { stars: 200, label: '200★', lifeRewardMult: 10.0, manaMult: 1.25, offlineMult: 1.80, activeDurSec: 10, offlineCapRatioAdd: 0.05, offlineCapFloorAdd: 500, desc: '生活獎勵 ×10.0 · 魔力 +25% · 離線 ×1.80 · 主動技 +10s · 離線上限 +5%／+500關' }
      ]
    };

    let astralCodexTab = 'chips';
    let astralCodexFactionFilter = 'ALL';

    function ensureAstralGachaState() {
      if (!state || !state.game) {
        return {
          chips: {}, sparkCoins: 0, pitySr: 0, pitySsr: 0, pityUr: 0, pityEx: 0,
          totalDraws: 0, totalJackpotRelics: 0, totalJackpotCores: 0, skipAnim: false
        };
      }
      const g = state.game;
      const toInt = (v) => (typeof v === 'number' && isFinite(v) && v > 0) ? Math.floor(v) : 0;
      if (!g.astralGacha || typeof g.astralGacha !== 'object' || Array.isArray(g.astralGacha)) {
        g.astralGacha = {
          chips: {}, sparkCoins: 0, pitySr: 0, pitySsr: 0, pityUr: 0, pityEx: 0,
          totalDraws: 0, totalJackpotRelics: 0, totalJackpotCores: 0, skipAnim: false
        };
      }
      const ag = g.astralGacha;
      if (!ag.chips || typeof ag.chips !== 'object' || Array.isArray(ag.chips)) ag.chips = {};
      ag.sparkCoins = toInt(ag.sparkCoins);
      ag.pitySr = Math.min(ASTRAL_GACHA_PITY.sr, toInt(ag.pitySr));
      ag.pitySsr = Math.min(ASTRAL_GACHA_PITY.ssr, toInt(ag.pitySsr));
      ag.pityUr = Math.min(ASTRAL_GACHA_PITY.ur, toInt(ag.pityUr));
      ag.pityEx = Math.min(ASTRAL_GACHA_PITY.ex, toInt(ag.pityEx));
      ag.totalDraws = toInt(ag.totalDraws);
      ag.totalJackpotRelics = toInt(ag.totalJackpotRelics);
      ag.totalJackpotCores = toInt(ag.totalJackpotCores);
      ag.skipAnim = !!ag.skipAnim;
      return ag;
    }

    function isAstralGachaUnlocked() {
      if (!state || !state.game || !state.game.ownedEquip) return false;
      if (typeof EQUIPMENT_CATALOG === 'undefined' || !EQUIPMENT_CATALOG.length) return false;
      const owned = state.game.ownedEquip;
      return EQUIPMENT_CATALOG.every(e => Number(owned[e.id] || 0) >= 10);
    }

    function getAstralChipShardsNeeded(lv, rarity) {
      const l = Math.max(1, Math.floor(Number(lv) || 1));
      if (rarity === 'R') return Math.min(30, 1 + Math.floor(l / 2));
      if (rarity === 'SR') return Math.min(20, 1 + Math.floor(l / 3));
      if (rarity === 'SSR') return Math.min(12, 1 + Math.floor(l / 4));
      if (rarity === 'UR') return Math.min(6, 1 + Math.floor(l / 5));
      return Math.min(4, 1 + Math.floor(l / 6)); // EX
    }

    function calcAstralChipEffectiveUnits(lv) {
      const l = Math.max(0, Math.floor(Number(lv) || 0));
      if (l <= 0) return 0;
      if (l <= 10) return l;
      if (l <= 30) return 10 + (l - 10) * 0.55;
      return 21 + 3.2 * (Math.sqrt(l - 20) - Math.sqrt(10));
    }

    function getAstralGachaSummary() {
      return _cached('astralGachaSum', String(_perfCacheEpoch), 500, () => {
        const defaultSum = {
          unlocked: false, ownedCount: 0, totalStars: 0,
          factionStars: { wealth: 0, reincarnation: 0, voidforge: 0, discipline: 0 },
          activeFactionTiers: { wealth: null, reincarnation: null, voidforge: null, discipline: null },
          goldMult: 1, jackpotChanceAdd: 0, jackpotMult: 1, prestigeStartGoldMult: 1,
          relicMult: 1, spMult: 1, lifeRelicMult: 1,
          dustMult: 1, prestigeDustMult: 1, riftDustMult: 1, boxDustMult: 1,
          artifactCostDisc: 1, overdriveCostDisc: 1, overlimitCostDisc: 1, reforgeCostDisc: 1,
          singCoreYieldAdd: 0, singArbRelicMult: 1, singArbDustDisc: 1,
          lifeRewardMult: 1, manaMult: 1, lifeBuffDurMult: 1, activeDurBonusSec: 0,
          offlineMult: 1, offlineCapRatioAdd: 0, offlineCapFloorAdd: 0,
          echoChance: 0, resAmp: 1, jackpotEggBoost: 0
        };
        if (!state || !state.game) return defaultSum;
        const unlocked = isAstralGachaUnlocked();
        const ag = ensureAstralGachaState();
        const chips = ag.chips || {};

        let ownedCount = 0;
        let totalStars = 0;
        const factionStars = { wealth: 0, reincarnation: 0, voidforge: 0, discipline: 0 };
        const activeFactionTiers = { wealth: null, reincarnation: null, voidforge: null, discipline: null };

        let goldMult = 1, jackpotChanceAdd = 0, jackpotMult = 1, prestigeStartGoldMult = 1;
        let relicMult = 1, spAdd = 0, lifeRelicMult = 1;
        let dustMult = 1, prestigeDustMult = 1, riftDustMult = 1, boxDustMult = 1;
        let artifactCostDisc = 1, overdriveCostDisc = 1, overlimitCostDisc = 1, reforgeCostDisc = 1;
        let singCoreYieldAdd = 0, singArbRelicMult = 1, singArbDustDisc = 1;
        let lifeRewardMult = 1, manaMult = 1, lifeBuffDurMult = 1, activeDurBonusSec = 0;
        let offlineMult = 1, offlineCapRatioAdd = 0, offlineCapFloorAdd = 0;
        let echoChance = 0, resAmp = 1, jackpotEggBoost = 0;

        // Pass 1: Read all 24 chips (NOTE: NEVER call getSingularitySummary() here!)
        ASTRAL_GACHA_CHIPS.forEach(chip => {
          const entry = chips[chip.id];
          const lv = entry ? Math.max(0, Math.floor(Number(entry.lv) || 0)) : 0;
          if (lv <= 0) return;
          ownedCount++;
          totalStars += lv;
          if (factionStars[chip.faction] !== undefined) factionStars[chip.faction] += lv;
          const u = calcAstralChipEffectiveUnits(lv);
          switch (chip.id) {
            case 'ag_w_r1':   goldMult = safeMulCap(goldMult, 1 + 0.12 * u, 1e60); break;
            case 'ag_w_r2':   jackpotMult = safeMulCap(jackpotMult, 1 + 0.10 * u, 1e20); break;
            case 'ag_w_sr1':  offlineMult = safeMulCap(offlineMult, 1 + 0.14 * u, 1e40); break;
            case 'ag_w_ssr1':
              prestigeStartGoldMult = safeMulCap(prestigeStartGoldMult, 1 + 0.35 * u, 1e20);
              goldMult = safeMulCap(goldMult, 1 + 0.08 * u, 1e60);
              break;
            case 'ag_w_ur1':
              goldMult = safeMulCap(goldMult, 1 + 0.35 * u, 1e60);
              singCoreYieldAdd += Math.min(3.0, 0.04 * u);
              break;
            case 'ag_w_ex1':
              goldMult = safeMulCap(goldMult, 1 + 0.25 * u, 1e60);
              relicMult = safeMulCap(relicMult, 1 + 0.25 * u, 1e60);
              dustMult = safeMulCap(dustMult, 1 + 0.25 * u, 1e20);
              jackpotEggBoost = Math.min(2.5, 0.12 * u);
              break;
            case 'ag_r_r1':   relicMult = safeMulCap(relicMult, 1 + 0.10 * u, 1e60); break;
            case 'ag_r_r2':   artifactCostDisc *= 1 / (1 + 0.035 * u); break;
            case 'ag_r_sr1':  spAdd += 0.05 * u; break;
            case 'ag_r_sr2':  lifeRelicMult = safeMulCap(lifeRelicMult, 1 + 0.12 * u, 1e30); break;
            case 'ag_r_ssr1':
              overdriveCostDisc *= 1 / (1 + 0.03 * u);
              relicMult = safeMulCap(relicMult, 1 + 0.08 * u, 1e60);
              break;
            case 'ag_r_ur1':
              relicMult = safeMulCap(relicMult, 1 + 0.28 * u, 1e60);
              spAdd += 0.08 * u;
              break;
            case 'ag_v_r1':   dustMult = safeMulCap(dustMult, 1 + 0.06 * u, 1e20); break;
            case 'ag_v_sr1':
              overlimitCostDisc *= 1 / (1 + 0.035 * u);
              dustMult = safeMulCap(dustMult, 1 + 0.04 * u, 1e20);
              break;
            case 'ag_v_ssr1':
              reforgeCostDisc *= 1 / (1 + 0.032 * u);
              prestigeDustMult = safeMulCap(prestigeDustMult, 1 + 0.08 * u, 1e20);
              break;
            case 'ag_v_ssr2': riftDustMult = safeMulCap(riftDustMult, 1 + 0.09 * u, 1e20); break;
            case 'ag_v_ur1':
              dustMult = safeMulCap(dustMult, 1 + 0.16 * u, 1e20);
              singArbRelicMult = safeMulCap(singArbRelicMult, 1 + 0.10 * u, 1e20);
              singArbDustDisc *= 1 / (1 + 0.025 * u);
              break;
            case 'ag_v_ex1':
              echoChance = Math.min(0.50, 0.10 + 0.022 * u);
              resAmp = Math.min(4.0, 1 + 0.10 * u);
              break;
            case 'ag_d_r1':   lifeRewardMult = safeMulCap(lifeRewardMult, 1 + 0.12 * u, 1e30); break;
            case 'ag_d_r2':   manaMult = safeMulCap(manaMult, 1 + 0.08 * u, 1e10); break;
            case 'ag_d_sr1':  lifeBuffDurMult = Math.min(2.2, 1 + 0.08 * u); break;
            case 'ag_d_sr2':  activeDurBonusSec += Math.min(60, 1.5 * u); break;
            case 'ag_d_ssr1':
              offlineCapRatioAdd += Math.min(0.12, 0.006 * u);
              offlineCapFloorAdd += Math.min(3000, 150 * Math.floor(u));
              offlineMult = safeMulCap(offlineMult, 1 + 0.10 * u, 1e40);
              break;
            case 'ag_d_ur1':
              lifeRewardMult = safeMulCap(lifeRewardMult, 1 + 0.25 * u, 1e30);
              offlineMult = safeMulCap(offlineMult, 1 + 0.20 * u, 1e40);
              manaMult = safeMulCap(manaMult, 1 + 0.15 * u, 1e10);
              break;
          }
        });

        // Pass 2: Apply 4-Faction Resonance tiers amplified by EX resAmp (clamped to hard safety bounds)
        const ampMult = (m) => 1 + (Math.max(1, Number(m) || 1) - 1) * resAmp;
        ASTRAL_FACTION_ORDER.forEach(fid => {
          const tiers = ASTRAL_FACTION_RESONANCES[fid] || [];
          const stars = factionStars[fid] || 0;
          let active = null;
          for (let i = tiers.length - 1; i >= 0; i--) {
            if (stars >= tiers[i].stars) { active = tiers[i]; break; }
          }
          activeFactionTiers[fid] = active;
          if (!active) return;
          if (active.goldMult) goldMult = safeMulCap(goldMult, ampMult(active.goldMult), 1e60);
          if (active.jackpotChanceAdd) jackpotChanceAdd += active.jackpotChanceAdd;
          if (active.prestigeStartGoldMult) prestigeStartGoldMult = safeMulCap(prestigeStartGoldMult, ampMult(active.prestigeStartGoldMult), 1e20);
          if (active.singCoreYieldAdd) singCoreYieldAdd += active.singCoreYieldAdd;
          if (active.relicMult) relicMult = safeMulCap(relicMult, ampMult(active.relicMult), 1e60);
          if (active.artifactCostDiscBonus) artifactCostDisc *= (1 - active.artifactCostDiscBonus);
          if (active.spBonus) spAdd += active.spBonus * resAmp;
          if (active.overdriveCostDiscBonus) overdriveCostDisc *= (1 - active.overdriveCostDiscBonus);
          if (active.dustMult) dustMult = safeMulCap(dustMult, ampMult(active.dustMult), 1e20);
          if (active.reforgeCostDiscBonus) reforgeCostDisc *= (1 - active.reforgeCostDiscBonus);
          if (active.overlimitCostDiscBonus) overlimitCostDisc *= (1 - active.overlimitCostDiscBonus);
          if (active.singArbRelicMult) singArbRelicMult = safeMulCap(singArbRelicMult, ampMult(active.singArbRelicMult), 1e20);
          if (active.boxDustMult) boxDustMult = safeMulCap(boxDustMult, ampMult(active.boxDustMult), 1e6);
          if (active.lifeRewardMult) lifeRewardMult = safeMulCap(lifeRewardMult, ampMult(active.lifeRewardMult), 1e30);
          if (active.manaMult) manaMult = safeMulCap(manaMult, ampMult(active.manaMult), 1e10);
          if (active.offlineMult) offlineMult = safeMulCap(offlineMult, ampMult(active.offlineMult), 1e40);
          if (active.activeDurSec) activeDurBonusSec += active.activeDurSec;
          if (active.offlineCapRatioAdd) offlineCapRatioAdd += active.offlineCapRatioAdd;
          if (active.offlineCapFloorAdd) offlineCapFloorAdd += active.offlineCapFloorAdd;
        });

        const spMult = Math.min(6.0, 1 + spAdd);
        artifactCostDisc = Math.max(0.50, Math.min(1, artifactCostDisc));
        overdriveCostDisc = Math.max(0.55, Math.min(1, overdriveCostDisc));
        overlimitCostDisc = Math.max(0.50, Math.min(1, overlimitCostDisc));
        reforgeCostDisc = Math.max(0.48, Math.min(1, reforgeCostDisc));
        singArbDustDisc = Math.max(0.50, Math.min(1, singArbDustDisc));
        singCoreYieldAdd = Math.min(4.5, Math.max(0, singCoreYieldAdd));
        activeDurBonusSec = Math.min(70, Math.max(0, activeDurBonusSec));
        offlineCapRatioAdd = Math.min(0.25, Math.max(0, offlineCapRatioAdd));
        offlineCapFloorAdd = Math.min(4000, Math.max(0, Math.round(offlineCapFloorAdd)));

        return {
          unlocked, ownedCount, totalStars, factionStars, activeFactionTiers,
          goldMult, jackpotChanceAdd, jackpotMult, prestigeStartGoldMult,
          relicMult, spMult, lifeRelicMult,
          dustMult, prestigeDustMult, riftDustMult, boxDustMult,
          artifactCostDisc, overdriveCostDisc, overlimitCostDisc, reforgeCostDisc,
          singCoreYieldAdd, singArbRelicMult, singArbDustDisc,
          lifeRewardMult, manaMult, lifeBuffDurMult, activeDurBonusSec,
          offlineMult, offlineCapRatioAdd, offlineCapFloorAdd,
          echoChance, resAmp, jackpotEggBoost
        };
      });
    }

    function getEquipOverlimitCost(curOv) {
      const idx = Math.floor(Number(curOv));
      if (typeof EQUIP_OVERLIMIT_COSTS === 'undefined' || !isFinite(idx) || idx < 0 || idx >= EQUIP_OVERLIMIT_COSTS.length) return null;
      const base = EQUIP_OVERLIMIT_COSTS[idx];
      if (!base) return null;
      const disc = getAstralGachaSummary().overlimitCostDisc;
      return Math.max(1, Math.round(base * disc));
    }

    function getEquipReforgeCost() {
      const base = typeof EQUIP_REFORGE_COST !== 'undefined' ? EQUIP_REFORGE_COST : 25;
      const disc = getAstralGachaSummary().reforgeCostDisc;
      return Math.max(12, Math.round(base * disc));
    }

    function grantAstralChipCopy(ag, chip, extraShards = 0) {
      if (!ag.chips || typeof ag.chips !== 'object') ag.chips = {};
      const extra = Math.max(0, Math.floor(Number(extraShards) || 0));
      const cur = ag.chips[chip.id];
      if (!cur || !cur.lv || cur.lv <= 0) {
        const entry = { lv: 1, shards: extra, totalPulls: 1 };
        let starsGained = 0;
        while (entry.shards >= getAstralChipShardsNeeded(entry.lv, chip.rarity)) {
          entry.shards -= getAstralChipShardsNeeded(entry.lv, chip.rarity);
          entry.lv++;
          starsGained++;
        }
        ag.chips[chip.id] = entry;
        return { isNew: true, prevLv: 0, newLv: entry.lv, prevShards: 0, newShards: entry.shards, shardsGained: 1 + extra, starsGained };
      }
      const prevLv = Math.max(1, Math.floor(Number(cur.lv) || 1));
      const prevShards = Math.max(0, Math.floor(Number(cur.shards) || 0));
      const shardsGained = 1 + extra;
      cur.shards = prevShards + shardsGained;
      cur.totalPulls = (Number(cur.totalPulls) || 0) + 1;
      let starsGained = 0;
      while (cur.shards >= getAstralChipShardsNeeded(cur.lv, chip.rarity)) {
        cur.shards -= getAstralChipShardsNeeded(cur.lv, chip.rarity);
        cur.lv++;
        starsGained++;
      }
      return { isNew: false, prevLv, newLv: cur.lv, prevShards, newShards: cur.shards, shardsGained, starsGained };
    }

    function pickWeightedAstralRarity(allowed) {
      let totalW = 0;
      for (let i = 0; i < allowed.length; i++) totalW += ASTRAL_GACHA_RARITIES[allowed[i]].weight;
      let r = Math.random() * totalW;
      for (let i = 0; i < allowed.length; i++) {
        r -= ASTRAL_GACHA_RARITIES[allowed[i]].weight;
        if (r <= 0) return allowed[i];
      }
      return allowed[allowed.length - 1];
    }

    function rollOneAstralGachaPull(ag, sum) {
      ag.pitySr = (ag.pitySr || 0) + 1;
      ag.pitySsr = (ag.pitySsr || 0) + 1;
      ag.pityUr = (ag.pityUr || 0) + 1;
      ag.pityEx = (ag.pityEx || 0) + 1;
      ag.totalDraws = (ag.totalDraws || 0) + 1;
      ag.sparkCoins = (ag.sparkCoins || 0) + 1;

      let rarity = 'R';
      let pityHit = null;
      if (ag.pityEx >= ASTRAL_GACHA_PITY.ex) {
        rarity = 'EX'; pityHit = 'EX';
      } else if (ag.pityUr >= ASTRAL_GACHA_PITY.ur) {
        rarity = pickWeightedAstralRarity(['UR', 'EX']); pityHit = 'UR+';
      } else if (ag.pitySsr >= ASTRAL_GACHA_PITY.ssr) {
        rarity = pickWeightedAstralRarity(['SSR', 'UR', 'EX']); pityHit = 'SSR+';
      } else if (ag.pitySr >= ASTRAL_GACHA_PITY.sr) {
        rarity = pickWeightedAstralRarity(['SR', 'SSR', 'UR', 'EX']); pityHit = 'SR+';
      } else {
        rarity = pickWeightedAstralRarity(ASTRAL_GACHA_RARITY_ORDER);
      }

      // Reset ONLY eligible pity counters (never accidentally wipe a higher-tier counter)
      if (rarity === 'EX') {
        ag.pityEx = 0; ag.pityUr = 0; ag.pitySsr = 0; ag.pitySr = 0;
      } else if (rarity === 'UR') {
        ag.pityUr = 0; ag.pitySsr = 0; ag.pitySr = 0;
      } else if (rarity === 'SSR') {
        ag.pitySsr = 0; ag.pitySr = 0;
      } else if (rarity === 'SR') {
        ag.pitySr = 0;
      }

      const pool = ASTRAL_GACHA_CHIPS.filter(c => c.rarity === rarity);
      const chip = pool[Math.floor(Math.random() * pool.length)] || ASTRAL_GACHA_CHIPS[0];

      const echoHit = !!(sum.echoChance > 0 && Math.random() < sum.echoChance);
      const grant = grantAstralChipCopy(ag, chip, echoHit ? 1 : 0);

      const maxStg = Math.max(1, (state.game.maxStage || state.game.stage || 1));
      let dustGain = 0;
      if (maxStg >= 1000) {
        dustGain = Math.max(1, Math.round((8 + Math.floor(maxStg / 1000) * 2) * getTotalAbyssDustMult() * sum.boxDustMult));
        state.game.abyssDust = (state.game.abyssDust || 0) + dustGain;
      }

      let jackpotRelics = 0;
      if ((state.game.prestiges || 0) >= 1) {
        const relChance = Math.min(0.40, 0.15 * (1 + sum.jackpotEggBoost));
        if (Math.random() < relChance) {
          const rollT = Math.random();
          const ratio = rollT < 0.65 ? 0.08 : (rollT < 0.90 ? 0.15 : 0.25);
          const anchor = calcPrestigeRelicsForStage(Math.max(100, maxStg));
          const rawRel = safeMulCap(safeMulCap(anchor, ratio, 1e292), 1 + sum.jackpotEggBoost * 0.5, 1e292);
          jackpotRelics = Math.max(25, rawRel < 1e15 ? Math.round(rawRel) : rawRel);
          state.game.relics = safeClampNum((state.game.relics || 0) + jackpotRelics, 1e292);
          ag.totalJackpotRelics = (ag.totalJackpotRelics || 0) + 1;
        }
      }

      let jackpotCores = 0;
      if (maxStg >= SINGULARITY_UNLOCK_STAGE) {
        const coreChance = Math.min(0.08, 0.025 * (1 + sum.jackpotEggBoost));
        if (Math.random() < coreChance) {
          const rollC = Math.random();
          const baseCore = rollC < 0.70 ? 1 : (rollC < 0.94 ? 2 : 3);
          const singCoreYield = (typeof getSingularitySummary === 'function') ? getSingularitySummary().coreYieldMult : 1;
          jackpotCores = Math.max(1, Math.round(baseCore * (1 + sum.jackpotEggBoost * 0.4) * singCoreYield));
          const sg = ensureSingularityState();
          sg.cores = (sg.cores || 0) + jackpotCores;
          ag.totalJackpotCores = (ag.totalJackpotCores || 0) + jackpotCores;
        }
      }

      return { chip, rarity, pityHit, echoHit, ...grant, dustGain, jackpotRelics, jackpotCores };
    }

    function toggleAstralSkipAnim() {
      const ag = ensureAstralGachaState();
      ag.skipAnim = !ag.skipAnim;
      saveState();
      if (currentTab === 'battle') {
        renderBattleDrawer();
        refreshIcons(document.getElementById('battle-drawer-content'));
      }
    }

    function renderAstralChipMiniBar(chip, lv, shards) {
      const need = getAstralChipShardsNeeded(lv, chip.rarity);
      const pct = Math.min(100, Math.round((shards / Math.max(1, need)) * 100));
      const rInfo = ASTRAL_GACHA_RARITIES[chip.rarity];
      return `
        <div class="flex items-center gap-1.5 mt-1">
          <div class="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r ${rInfo.barCls}" style="width:${pct}%"></div>
          </div>
          <span class="text-[9px] font-mono text-slate-400 shrink-0">${shards}/${need} 碎片</span>
        </div>
      `;
    }

    function openAstralGacha(countOrAll = 1) {
      if (!isAstralGachaUnlocked()) {
        showToast('需先將全部 100 件裝備升至 Lv.10，即可開啟【星界秘寶轉蛋機】！', 'info');
        return;
      }
      const available = state.game.chests || 0;
      if (available <= 0) {
        showToast('目前沒有寶箱可開啟，擊敗每 100 關 Boss、每週試煉王或完成自律里程碑可獲得！', 'info');
        return;
      }
      const totalToOpen = countOrAll === 'all'
        ? available
        : Math.min(available, Math.max(1, countOrAll === 'ten' ? 10 : (Number(countOrAll) || 1)));
      state.game.chests -= totalToOpen;

      const ag = ensureAstralGachaState();
      if (typeof markOnboardingFlag === 'function') {
        markOnboardingFlag('openedChest');
        markOnboardingFlag('seenAstralGacha');
      }

      let curSum = getAstralGachaSummary();
      const resultsMap = {};
      let totalDust = 0;
      let totalJackpotRelics = 0;
      let relicJackpotHits = 0;
      let totalJackpotCores = 0;
      let coreJackpotHits = 0;
      let echoHits = 0;
      let totalStarsGained = 0;
      let highestOrder = -1;
      let highestRarity = 'R';

      for (let i = 0; i < totalToOpen; i++) {
        const res = rollOneAstralGachaPull(ag, curSum);
        totalDust += res.dustGain;
        if (res.jackpotRelics > 0) {
          totalJackpotRelics = safeClampNum(totalJackpotRelics + res.jackpotRelics, 1e292);
          relicJackpotHits++;
        }
        if (res.jackpotCores > 0) {
          totalJackpotCores += res.jackpotCores;
          coreJackpotHits++;
        }
        if (res.echoHit) echoHits++;
        totalStarsGained += res.starsGained;
        const ord = ASTRAL_GACHA_RARITIES[res.rarity].order;
        if (ord > highestOrder) { highestOrder = ord; highestRarity = res.rarity; }

        if (!resultsMap[res.chip.id]) {
          resultsMap[res.chip.id] = {
            chip: res.chip,
            isNew: res.isNew,
            prevLv: res.prevLv,
            newLv: res.newLv,
            newShards: res.newShards,
            pulls: 1,
            shardsGained: res.shardsGained,
            starsGained: res.starsGained,
            echoCount: res.echoHit ? 1 : 0,
            pityHit: res.pityHit
          };
        } else {
          const rec = resultsMap[res.chip.id];
          rec.newLv = res.newLv;
          rec.newShards = res.newShards;
          rec.pulls++;
          rec.shardsGained += res.shardsGained;
          rec.starsGained += res.starsGained;
          if (res.echoHit) rec.echoCount++;
          if (res.pityHit) rec.pityHit = res.pityHit;
        }
        // Recompute live multipliers when an EX chip or Voidforge chip unlocks or stars up mid-batch
        if ((res.isNew || res.starsGained > 0) && (res.chip.id === 'ag_w_ex1' || res.chip.id === 'ag_v_ex1' || res.chip.faction === 'voidforge')) {
          invalidatePerfCaches();
          curSum = getAstralGachaSummary();
        }
      }

      invalidatePerfCaches();
      saveState();
      updateHUD();
      if (currentTab === 'battle') {
        renderBattleDrawer();
        refreshIcons(document.getElementById('battle-drawer-content'));
      }

      const merged = Object.values(resultsMap).sort((a, b) => {
        const rd = ASTRAL_GACHA_RARITIES[b.chip.rarity].order - ASTRAL_GACHA_RARITIES[a.chip.rarity].order;
        if (rd !== 0) return rd;
        if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
        if (b.starsGained !== a.starsGained) return b.starsGained - a.starsGained;
        return b.newLv - a.newLv;
      });
      const highTier = highestOrder >= 2; // SSR, UR, EX
      const isExHit = highestRarity === 'EX';
      const chargeInfo = ASTRAL_GACHA_RARITIES[highestRarity];

      const showResult = () => {
        playSfx(highTier ? 'gacha_rare' : 'gacha');
        if (highTier && state.settings && state.settings.confettiEnabled && typeof confetti === 'function') {
          try {
            confetti({ particleCount: isExHit ? 160 : (highestRarity === 'UR' ? 120 : 85), spread: isExHit ? 105 : 80, origin: { y: 0.55 } });
            if (isExHit) setTimeout(() => { try { confetti({ particleCount: 90, spread: 120, origin: { y: 0.45 } }); } catch (_) {} }, 220);
          } catch (_) {}
        }
        const remChests = state.game.chests || 0;
        const jackpotBanner = (relicJackpotHits > 0 || coreJackpotHits > 0) ? `
          <div class="p-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-fuchsia-500/20 to-violet-500/20 border border-amber-400/55 text-center space-y-0.5">
            <div class="text-[11px] font-black text-amber-200 tracking-wide">🎉 歐氣彩蛋暴擊！</div>
            <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-xs font-extrabold">
              ${relicJackpotHits > 0 ? `<span class="text-violet-200">✨ 聖物點 +${fmtNum(totalJackpotRelics)}（×${relicJackpotHits} 次）</span>` : ''}
              ${coreJackpotHits > 0 ? `<span class="text-amber-300">🪙 星金核 +${fmtNum(totalJackpotCores)}（×${coreJackpotHits} 次）</span>` : ''}
            </div>
          </div>
        ` : '';

        if (totalToOpen === 1 && merged.length === 1) {
          const r = merged[0];
          const rInfo = ASTRAL_GACHA_RARITIES[r.chip.rarity];
          const fInfo = ASTRAL_GACHA_FACTIONS[r.chip.faction];
          const uNew = calcAstralChipEffectiveUnits(r.newLv);
          openModal(`
            <div class="text-center py-1 space-y-3">
              <div>
                <p class="text-[10px] uppercase tracking-widest font-bold ${isExHit ? 'text-fuchsia-300' : 'text-cyan-300'}">${r.isNew ? '解鎖全新星界秘寶晶片！' : (r.starsGained > 0 ? '碎片溢滿・自動星階突破！' : '獲得星界秘寶碎片')}</p>
                <div class="mt-2.5 p-4 rounded-2xl bg-obsidian-950/95 border ${rInfo.cardCls} space-y-2">
                  <div class="w-14 h-14 mx-auto rounded-2xl bg-slate-900/90 border flex items-center justify-center" style="border-color:${rInfo.color}; color:${rInfo.color};">
                    <i data-lucide="${r.chip.icon}" class="w-7 h-7"></i>
                  </div>
                  <div class="flex items-center justify-center gap-1.5 flex-wrap">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${rInfo.badge}">${rInfo.label} ${rInfo.name}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${fInfo.pill}">${fInfo.label}</span>
                    ${r.pityHit ? `<span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40">${r.pityHit} 保底</span>` : ''}
                  </div>
                  <h3 class="text-lg font-extrabold text-white">${esc(r.chip.name)}</h3>
                  <div class="text-xs font-mono font-extrabold ${r.isNew ? 'text-cyan-300' : (r.starsGained > 0 ? 'text-amber-300' : 'text-indigo-200')}">
                    ${r.isNew ? `NEW ★${r.newLv}` : (r.starsGained > 0 ? `★${r.prevLv} → ★${r.newLv}` : `★${r.newLv}`)}
                    <span class="text-slate-400 font-normal">（+${r.shardsGained} 碎片${r.echoCount > 0 ? ' · ⚡雙倍回響' : ''}）</span>
                  </div>
                  ${renderAstralChipMiniBar(r.chip, r.newLv, r.newShards)}
                  <div class="text-[11px] font-semibold text-emerald-300 pt-1">${esc(r.chip.fmtEffect(uNew))}</div>
                  <div class="text-[10px] text-slate-400">${esc(r.chip.desc)}</div>
                </div>
              </div>
              <div class="flex items-center justify-center gap-2 flex-wrap text-[11px] font-bold">
                <span class="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200">🪙 天井幣 +1</span>
                ${totalDust > 0 ? `<span class="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200">✦ 星塵 +${fmtNum(totalDust)}</span>` : ''}
              </div>
              ${jackpotBanner}
              <div class="flex gap-2">
                <button type="button" onclick="closeModal(); renderCurrentView()" class="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold">關閉</button>
                ${remChests > 0 ? `<button type="button" onclick="openAstralGacha(1)" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-white text-xs font-extrabold">再抽 1 次（剩 ${remChests}）</button>` : ''}
              </div>
            </div>
          `);
          return;
        }

        const newCnt = merged.filter(r => r.isNew).length;
        openModal(`
          <div class="space-y-3 py-0.5">
            <div class="text-center space-y-1">
              <p class="text-[10px] uppercase tracking-widest font-bold ${isExHit ? 'text-fuchsia-300' : 'text-amber-300'}">星界秘寶連抽結算</p>
              <h3 class="text-lg font-extrabold text-white">共開啟 ${totalToOpen} 個寶箱</h3>
              <p class="text-[11px] text-slate-300 flex items-center justify-center gap-x-2 gap-y-0.5 flex-wrap">
                <span>新解鎖 <strong class="text-cyan-300">${newCnt}</strong></span>
                <span>升星 <strong class="text-amber-300">+${totalStarsGained}★</strong></span>
                ${echoHits > 0 ? `<span>回響 <strong class="text-fuchsia-300">×${echoHits}</strong></span>` : ''}
                <span>天井幣 <strong class="text-amber-200">+${totalToOpen}</strong></span>
                ${totalDust > 0 ? `<span>星塵 <strong class="text-cyan-300">✦+${fmtNum(totalDust)}</strong></span>` : ''}
              </p>
            </div>
            ${jackpotBanner}
            <div class="space-y-1.5 max-h-[52vh] overflow-y-auto pr-1">
              ${merged.map(r => {
                const rInfo = ASTRAL_GACHA_RARITIES[r.chip.rarity];
                const fInfo = ASTRAL_GACHA_FACTIONS[r.chip.faction];
                const uNew = calcAstralChipEffectiveUnits(r.newLv);
                const starTxt = r.isNew ? `NEW ★${r.newLv}` : (r.starsGained > 0 ? `★${r.prevLv}→★${r.newLv}` : `★${r.newLv}`);
                return `
                  <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${rInfo.cardCls} space-y-0.5">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 ${rInfo.badge}">${rInfo.label}</span>
                        <span class="text-xs font-extrabold text-white truncate">${esc(r.chip.name)}</span>
                        <span class="text-[9px] px-1.5 py-0.5 rounded-full ${fInfo.pill} shrink-0">${fInfo.emoji}</span>
                        ${r.pulls > 1 ? `<span class="text-[10px] font-mono text-slate-400">×${r.pulls}</span>` : ''}
                        ${r.echoCount > 0 ? `<span class="text-[9px] px-1 rounded bg-fuchsia-500/20 text-fuchsia-200 font-bold">回響×${r.echoCount}</span>` : ''}
                      </div>
                      <span class="text-[11px] font-mono font-extrabold shrink-0 ${r.isNew ? 'text-cyan-300' : (r.starsGained > 0 ? 'text-amber-300' : 'text-indigo-200')}">${starTxt}</span>
                    </div>
                    <div class="flex items-center justify-between gap-2 text-[10px]">
                      <span class="text-emerald-300/95 truncate">${esc(r.chip.fmtEffect(uNew))}</span>
                      <span class="text-slate-400 font-mono shrink-0">+${r.shardsGained}碎</span>
                    </div>
                    ${renderAstralChipMiniBar(r.chip, r.newLv, r.newShards)}
                  </div>
                `;
              }).join('')}
            </div>
            <div class="flex gap-2 pt-1">
              ${remChests >= 10 ? `<button type="button" onclick="openAstralGacha(10)" class="flex-1 py-2.5 rounded-xl bg-fuchsia-600/90 hover:bg-fuchsia-500 text-white text-xs font-extrabold">再來 10 連</button>` : ''}
              ${remChests > 0 ? `<button type="button" onclick="openAstralGacha('all')" class="flex-1 py-2.5 rounded-xl bg-amber-500/90 hover:bg-amber-400 text-obsidian-950 text-xs font-extrabold">全開剩餘 (${remChests})</button>` : ''}
              <button type="button" onclick="closeModal(); renderCurrentView()" class="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold">收下戰利品</button>
            </div>
          </div>
        `);
      };

      if (ag.skipAnim) {
        showResult();
        return;
      }

      openModal(`
        <div class="text-center py-6 space-y-4">
          <div class="text-[11px] font-bold tracking-widest uppercase ${isExHit ? 'text-fuchsia-300' : 'text-amber-300'}">Summoning Astral Relic</div>
          <div class="w-24 h-24 mx-auto rounded-3xl border-2 flex items-center justify-center bg-obsidian-950 chest-shake-anim ${isExHit ? 'astral-ex-card' : ''}" style="border-color:${chargeInfo.color}; box-shadow:0 0 38px ${chargeInfo.color}77;">
            <span class="text-5xl select-none">${isExHit ? '🌌' : '💎'}</span>
          </div>
          <div class="text-sm font-extrabold text-white">${totalToOpen > 1 ? `星界轉蛋機召喚中（${totalToOpen} 抽）…` : '星界轉蛋機共鳴中…'}</div>
          <div class="w-40 h-1.5 mx-auto rounded-full bg-slate-800 overflow-hidden">
            <div class="h-full animate-pulse" style="width:100%; background:${chargeInfo.color};"></div>
          </div>
        </div>
      `);
      setTimeout(showResult, 680);
    }

    function openAstralGachaOddsModal() {
      const ag = ensureAstralGachaState();
      const tierRows = ASTRAL_GACHA_RARITY_ORDER.map(rk => {
        const info = ASTRAL_GACHA_RARITIES[rk];
        const cnt = ASTRAL_GACHA_CHIPS.filter(c => c.rarity === rk).length;
        const pityTxt = rk === 'SR' ? `10 抽 (${ag.pitySr}/10)` : rk === 'SSR' ? `50 抽 (${ag.pitySsr}/50)` : rk === 'UR' ? `150 抽 (${ag.pityUr}/150)` : rk === 'EX' ? `400 抽 (${ag.pityEx}/400)` : '—';
        return `<tr class="border-t border-slate-800/80"><td class="py-1.5 px-2 text-left"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${info.badge}">${info.label} ${info.name}</span></td><td class="font-mono text-slate-200">${cnt} 種</td><td class="font-mono font-bold" style="color:${info.color}">${info.weight.toFixed(1)}%</td><td class="font-mono text-[10px] text-slate-300">${pityTxt}</td></tr>`;
      }).join('');
      openModal(`
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-1.5"><span>🌌</span><span>星界秘寶轉蛋規則與機率</span></h3>
              <p class="text-[11px] text-slate-400 mt-0.5">全部 100 件裝備滿級後自動啟用 · 累計已抽 ${ag.totalDraws} 次</p>
            </div>
            <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="overflow-x-auto rounded-xl border border-slate-700/70">
            <table class="w-full text-[11px] text-center">
              <thead class="bg-slate-800/80 text-slate-300"><tr><th class="py-1.5 px-2 text-left">稀有度</th><th>種類</th><th>基礎機率</th><th>獨立保底</th></tr></thead>
              <tbody>${tierRows}</tbody>
            </table>
          </div>
          <div class="rounded-xl bg-obsidian-950/90 border border-slate-700/70 p-3 space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
            <div>• <strong class="text-white">純經濟與機能定位</strong>：24 顆星界秘寶晶片與 4 大陣營共鳴皆聚焦金幣、聖物點、虛空星塵、轉生 SP、費用折扣與放置便利，轉生永久保留。</div>
            <div>• <strong class="text-white">無上限碎片升星</strong>：重複抽到自動轉為晶片碎片並無上限升星（越高星所需碎片隨階梯平滑提升，成長永遠有效且穩健）。</div>
            <div>• <strong class="text-white">獨立四軌保底</strong>：抽中更高階時不會誤清尚未觸發的高階保底；例如抽中 UR 會重置 SR+／SSR+／UR+，EX 的 400 抽硬保底會繼續累積直至抽中 EX。</div>
            <div>• <strong class="text-white">必得獎勵與彩蛋</strong>：每抽必送 <strong>1 枚天井幣</strong>，第 1,000 關後保留基礎虛空星塵；已轉生有機會觸發<strong>動態聖物點暴擊</strong>，第 10,000 關後還有極低機率開出 <strong>🪙 星金核大獎</strong>。</div>
            <div>• <strong class="text-white">天井自選商店</strong>：可用 <strong>60 幣</strong>換指定陣營 SSR+ 箱（固定 75% SSR／25% UR，不含 EX）、<strong>150 幣</strong>自選 UR、<strong>400 幣</strong>自選 EX 彩金。</div>
          </div>
          <button type="button" onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs">關閉說明</button>
        </div>
      `);
    }

    function openAstralChipCodexModal(tab = null, factionFilter = null) {
      if (tab) astralCodexTab = tab;
      if (factionFilter) astralCodexFactionFilter = factionFilter;
      const ag = ensureAstralGachaState();
      const sum = getAstralGachaSummary();

      let bodyHtml = '';
      if (astralCodexTab === 'resonance') {
        bodyHtml = `
          <div class="space-y-2.5">
            ${sum.resAmp > 1.001 ? `<div class="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/45 text-[11px] font-bold text-fuchsia-200 text-center">🌌 【時空原核】共鳴增幅生效中：陣營倍率增幅 ×${sum.resAmp.toFixed(2)}</div>` : ''}
            ${ASTRAL_FACTION_ORDER.map(fid => {
              const f = ASTRAL_GACHA_FACTIONS[fid];
              const stars = sum.factionStars[fid] || 0;
              const tiers = ASTRAL_FACTION_RESONANCES[fid] || [];
              const nextT = tiers.find(t => stars < t.stars);
              const pct = nextT ? Math.min(100, Math.round((stars / nextT.stars) * 100)) : 100;
              return `
                <div class="p-3 rounded-xl bg-obsidian-950/90 border ${f.border} space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold ${f.text}">${f.label}</div>
                      <div class="text-[10px] text-slate-400 truncate">${esc(f.desc)}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-black text-white shrink-0">${stars}★</span>
                  </div>
                  <div class="space-y-0.5">
                    <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r ${f.bar}" style="width:${pct}%"></div></div>
                    <div class="text-[10px] text-slate-400 text-right">${nextT ? `距下一階 ${nextT.label} 還差 ${nextT.stars - stars}★` : '已解鎖全部 5 階陣營共鳴！'}</div>
                  </div>
                  <div class="space-y-1">
                    ${tiers.map(t => {
                      const ok = stars >= t.stars;
                      return `<div class="px-2 py-1 rounded-lg border text-[10px] flex items-center justify-between gap-2 ${ok ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200' : 'bg-slate-900/70 border-slate-800 text-slate-400'}">
                        <span class="font-mono font-extrabold shrink-0">${t.label}</span>
                        <span class="text-right">${esc(t.desc)}${ok ? ' ✓' : ''}</span>
                      </div>`;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else {
        const list = ASTRAL_GACHA_CHIPS
          .filter(c => astralCodexFactionFilter === 'ALL' || c.faction === astralCodexFactionFilter)
          .sort((a, b) => {
            const rd = ASTRAL_GACHA_RARITIES[b.rarity].order - ASTRAL_GACHA_RARITIES[a.rarity].order;
            return rd !== 0 ? rd : a.id.localeCompare(b.id);
          });
        bodyHtml = `
          <div class="flex items-center gap-1 flex-wrap">
            <button type="button" onclick="openAstralChipCodexModal('chips','ALL')" class="px-2.5 py-1 rounded-full text-[10px] font-bold transition ${astralCodexFactionFilter === 'ALL' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'}">全部 (24)</button>
            ${ASTRAL_FACTION_ORDER.map(fid => {
              const f = ASTRAL_GACHA_FACTIONS[fid];
              const act = astralCodexFactionFilter === fid;
              return `<button type="button" onclick="openAstralChipCodexModal('chips','${fid}')" class="px-2 py-1 rounded-full text-[10px] font-bold transition ${act ? f.activePill : f.pill}">${f.label}</button>`;
            }).join('')}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${list.map(chip => {
              const entry = ag.chips[chip.id];
              const lv = entry ? (entry.lv || 0) : 0;
              const shards = entry ? (entry.shards || 0) : 0;
              const rInfo = ASTRAL_GACHA_RARITIES[chip.rarity];
              const fInfo = ASTRAL_GACHA_FACTIONS[chip.faction];
              const u = calcAstralChipEffectiveUnits(lv > 0 ? lv : 1);
              return `
                <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${lv > 0 ? rInfo.cardCls : 'border-slate-800 opacity-65'} space-y-1">
                  <div class="flex items-center justify-between gap-1.5">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 ${rInfo.badge}">${rInfo.label}</span>
                      <span class="text-xs font-extrabold text-white truncate">${esc(chip.name)}</span>
                    </div>
                    <span class="text-[10px] font-mono font-black shrink-0 ${lv > 0 ? 'text-amber-300' : 'text-slate-500'}">${lv > 0 ? `★${lv}` : '未解鎖'}</span>
                  </div>
                  <div class="flex items-center gap-1 text-[9px]">
                    <span class="px-1.5 py-0.5 rounded-full ${fInfo.pill}">${fInfo.emoji} ${fInfo.name}</span>
                  </div>
                  <div class="text-[10px] ${lv > 0 ? 'text-emerald-300 font-semibold' : 'text-slate-400'}">${lv > 0 ? esc(chip.fmtEffect(u)) : `★1 效果：${esc(chip.fmtEffect(1))}`}</div>
                  <div class="text-[9px] text-slate-400 leading-snug">${esc(chip.desc)}</div>
                  ${lv > 0 ? renderAstralChipMiniBar(chip, lv, shards) : ''}
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      openModal(`
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-1.5"><span>💠</span><span>星界秘寶晶片圖鑑＆共鳴</span></h3>
              <p class="text-[11px] text-slate-400 mt-0.5">已收集 ${sum.ownedCount}/24 種 · 總星數 ${sum.totalStars}★ · 🪙 天井幣 ${ag.sparkCoins}</p>
            </div>
            <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-obsidian-950 border border-slate-800">
            <button type="button" onclick="openAstralChipCodexModal('chips')" class="py-1.5 rounded-lg text-xs font-extrabold transition ${astralCodexTab === 'chips' ? 'bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-obsidian-950' : 'text-slate-400 hover:text-white'}">💠 24 晶片一覽</button>
            <button type="button" onclick="openAstralChipCodexModal('resonance')" class="py-1.5 rounded-lg text-xs font-extrabold transition ${astralCodexTab === 'resonance' ? 'bg-gradient-to-r from-amber-400 to-fuchsia-500 text-obsidian-950' : 'text-slate-400 hover:text-white'}">⚡ 4 大陣營共鳴</button>
          </div>
          ${bodyHtml}
          <button type="button" onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold">關閉</button>
        </div>
      `);
    }

    function openAstralSparkShopModal(confirmKey = null) {
      const ag = ensureAstralGachaState();
      const coins = ag.sparkCoins || 0;
      const urChips = ASTRAL_GACHA_CHIPS.filter(c => c.rarity === 'UR');
      const exChips = ASTRAL_GACHA_CHIPS.filter(c => c.rarity === 'EX');

      const renderDirectCard = (chip, cost) => {
        const key = `chip:${chip.id}`;
        const isConfirm = confirmKey === key;
        const can = coins >= cost;
        const entry = ag.chips[chip.id];
        const lv = entry ? (entry.lv || 0) : 0;
        const rInfo = ASTRAL_GACHA_RARITIES[chip.rarity];
        const fInfo = ASTRAL_GACHA_FACTIONS[chip.faction];
        return `
          <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${rInfo.cardCls} space-y-1.5 flex flex-col justify-between">
            <div class="space-y-1">
              <div class="flex items-center justify-between gap-1.5">
                <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold ${rInfo.badge}">${rInfo.label}</span>
                <span class="text-[10px] font-mono text-amber-300">${lv > 0 ? `目前 ★${lv}` : '未解鎖'}</span>
              </div>
              <div class="text-xs font-extrabold text-white">${esc(chip.name)}</div>
              <div class="text-[9px] text-slate-400">${fInfo.label} · ${esc(chip.desc)}</div>
            </div>
            ${isConfirm ? `
              <div class="grid grid-cols-2 gap-1.5 pt-1">
                <button type="button" onclick="openAstralSparkShopModal(null)" class="py-1.5 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-bold">取消</button>
                <button type="button" onclick="redeemAstralSparkDirect('${chip.id}')" class="py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-obsidian-950 text-[10px] font-black">確認 -${cost} 幣</button>
              </div>
            ` : `
              <button type="button" ${can ? `onclick="openAstralSparkShopModal('${key}')"` : 'disabled'} class="w-full py-1.5 rounded-lg text-[11px] font-extrabold transition ${can ? 'bg-gradient-to-r from-amber-500 to-fuchsia-500 hover:from-amber-400 hover:to-fuchsia-400 text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">🪙 ${cost} 兌換</button>
            `}
          </div>
        `;
      };

      openModal(`
        <div class="space-y-3.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-1.5"><span>🎯</span><span>星界天井自選商店</span></h3>
              <p class="text-[11px] text-slate-400 mt-0.5">每抽必贈 +1 枚天井幣，純收藏自選保底（零資源失衡）</p>
            </div>
            <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/45 flex items-center justify-between">
            <span class="text-xs font-bold text-amber-200">目前持有星界天井幣</span>
            <span class="text-base font-mono font-black text-amber-300">🪙 ${fmtNum(coins)}</span>
          </div>

          <div class="space-y-2">
            <div>
              <div class="text-xs font-extrabold text-cyan-200">指定陣營 SSR+ 秘寶箱（${ASTRAL_SPARK_COSTS.factionSsr} 幣）</div>
              <div class="text-[10px] text-slate-400">固定 75% 該陣營 SSR ／ 25% 該陣營 UR（不含 EX，四陣營完全對等）</div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              ${ASTRAL_FACTION_ORDER.map(fid => {
                const f = ASTRAL_GACHA_FACTIONS[fid];
                const key = `fac:${fid}`;
                const isConfirm = confirmKey === key;
                const can = coins >= ASTRAL_SPARK_COSTS.factionSsr;
                return `
                  <div class="p-2.5 rounded-xl bg-obsidian-950/90 border ${f.border} space-y-1.5">
                    <div class="text-xs font-extrabold ${f.text}">${f.label}</div>
                    <div class="text-[9px] text-slate-400 leading-snug">隨機獲得該陣營 SSR (75%) 或 UR (25%)</div>
                    ${isConfirm ? `
                      <div class="grid grid-cols-2 gap-1">
                        <button type="button" onclick="openAstralSparkShopModal(null)" class="py-1.5 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-bold">取消</button>
                        <button type="button" onclick="redeemAstralSparkFaction('${fid}')" class="py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-obsidian-950 text-[10px] font-black">確認 -60</button>
                      </div>
                    ` : `
                      <button type="button" ${can ? `onclick="openAstralSparkShopModal('${key}')"` : 'disabled'} class="w-full py-1.5 rounded-lg text-[11px] font-extrabold transition ${can ? 'bg-cyan-600 hover:bg-cyan-500 text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">🪙 ${ASTRAL_SPARK_COSTS.factionSsr} 兌換</button>
                    `}
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-xs font-extrabold text-rose-300">指定 UR 奇點遺物自選（${ASTRAL_SPARK_COSTS.ur} 幣）</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${urChips.map(c => renderDirectCard(c, ASTRAL_SPARK_COSTS.ur)).join('')}
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-xs font-extrabold text-fuchsia-300">指定 EX 幻彩原核自選（${ASTRAL_SPARK_COSTS.ex} 幣）</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${exChips.map(c => renderDirectCard(c, ASTRAL_SPARK_COSTS.ex)).join('')}
            </div>
          </div>

          <button type="button" onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold">關閉商店</button>
        </div>
      `);
    }

    function redeemAstralSparkFaction(factionId) {
      const f = ASTRAL_GACHA_FACTIONS[factionId];
      if (!f) return;
      const ag = ensureAstralGachaState();
      const cost = ASTRAL_SPARK_COSTS.factionSsr;
      if ((ag.sparkCoins || 0) < cost) {
        showToast(`星界天井幣不足（需要 ${cost} 枚）`, 'danger');
        return;
      }
      // Strictly exclude EX chips so all 4 factions have identical expected value
      const ssrPool = ASTRAL_GACHA_CHIPS.filter(c => c.faction === factionId && c.rarity === 'SSR');
      const urPool = ASTRAL_GACHA_CHIPS.filter(c => c.faction === factionId && c.rarity === 'UR');
      const pickUr = urPool.length > 0 && (ssrPool.length === 0 || Math.random() < 0.25);
      const pool = pickUr ? urPool : ssrPool;
      if (pool.length === 0) return;
      const chip = pool[Math.floor(Math.random() * pool.length)];

      ag.sparkCoins -= cost;
      const grant = grantAstralChipCopy(ag, chip, 0);
      invalidatePerfCaches();
      saveState();
      updateHUD();
      if (currentTab === 'battle') renderBattleDrawer();
      playSfx('gacha_rare');
      showToast(`🎯 天井兌換【${f.name}】：獲得 [${chip.rarity}] ${chip.name}（${grant.isNew ? 'NEW ★1' : (grant.starsGained > 0 ? `★${grant.prevLv}→★${grant.newLv}` : '+1 碎片')}）！`, 'gold');
      openAstralSparkShopModal(null);
    }

    function redeemAstralSparkDirect(chipId) {
      const chip = ASTRAL_CHIP_MAP[chipId];
      if (!chip || (chip.rarity !== 'UR' && chip.rarity !== 'EX')) return;
      const cost = chip.rarity === 'EX' ? ASTRAL_SPARK_COSTS.ex : ASTRAL_SPARK_COSTS.ur;
      const ag = ensureAstralGachaState();
      if ((ag.sparkCoins || 0) < cost) {
        showToast(`星界天井幣不足（需要 ${cost} 枚）`, 'danger');
        return;
      }
      ag.sparkCoins -= cost;
      const grant = grantAstralChipCopy(ag, chip, 0);
      invalidatePerfCaches();
      saveState();
      updateHUD();
      if (currentTab === 'battle') renderBattleDrawer();
      playSfx('gacha_rare');
      if (chip.rarity === 'EX' && state.settings && state.settings.confettiEnabled && typeof confetti === 'function') {
        try { confetti({ particleCount: 120, spread: 95, origin: { y: 0.55 } }); } catch (_) {}
      }
      showToast(`🎯 天井自選兌換：獲得 [${chip.rarity}] ${chip.name}（${grant.isNew ? 'NEW ★1' : (grant.starsGained > 0 ? `★${grant.prevLv}→★${grant.newLv}` : '+1 碎片')}）！`, 'gold');
      openAstralSparkShopModal(null);
    }

    function getArtifactMaxLv(art) {
      if (!(art && art.maxLv > 0)) return ARTIFACT_HIDDEN_HARD_CAP;
      const aw = (getArtifactOverdriveLv(art.id) >= 5 && typeof ARTIFACT_OC5_AWAKENINGS !== 'undefined')
        ? ARTIFACT_OC5_AWAKENINGS[art.id]
        : null;
      return art.maxLv + ((aw && aw.extraMaxLv) ? aw.extraMaxLv : 0);
    }
