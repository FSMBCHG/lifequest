    // 12 Progressive Cyberpunk Companion Heroes (scaling to Stage 10,000+)
    const HERO_CATALOG = [
      { id: 'h_01', name: '見習機忍 艾倫',   role: '苦無連射',   baseCost: 45,      baseDps: 3,       color: '#38BDF8', weapon: '#22D3EE' },
      { id: 'h_02', name: '霓虹遊俠 莉娜',   role: '電漿箭雨',   baseCost: 400,     baseDps: 20,      color: '#34D399', weapon: '#10B981' },
      { id: 'h_03', name: '駭客法師 凱爾',   role: '數據脈衝',   baseCost: 4500,    baseDps: 140,     color: '#A78BFA', weapon: '#C084FC' },
      { id: 'h_04', name: '義體騎士 雷恩',   role: '震盪重擊',   baseCost: 6.0e4,   baseDps: 1100,    color: '#FBBF24', weapon: '#F59E0B' },
      { id: 'h_05', name: '磁軌砲手 諾亞',   role: '貫穿電磁',   baseCost: 1.2e6,   baseDps: 9500,    color: '#FB7185', weapon: '#F43F5E' },
      { id: 'h_06', name: '緋紅影刃 希爾',   role: '光學瞬斬',   baseCost: 3.0e7,   baseDps: 9.5e4,   color: '#E879F9', weapon: '#D946EF' },
      { id: 'h_07', name: '重裝機甲 泰坦',   role: '軌道光束',   baseCost: 9.0e8,   baseDps: 1.0e6,   color: '#22D3EE', weapon: '#06B6D4' },
      { id: 'h_08', name: '量子鍊金 蘇菲',   role: '反物質彈',   baseCost: 3.5e10,  baseDps: 1.1e7,   color: '#A3E635', weapon: '#84CC16' },
      { id: 'h_09', name: '深淵審判 維克',   role: '虛空裂縫',   baseCost: 2.0e12,  baseDps: 1.3e8,   color: '#818CF8', weapon: '#6366F1' },
      { id: 'h_10', name: '星界龍騎 奧瑞安', role: '星核龍息',   baseCost: 2.0e14,  baseDps: 1.8e9,   color: '#F97316', weapon: '#FBBF24' },
      { id: 'h_11', name: '時間織者 艾拉',   role: '因果崩解',   baseCost: 3.5e16,  baseDps: 2.8e10,  color: '#38BDF8', weapon: '#E0F2FE' },
      { id: 'h_12', name: '零號機神 歐米茄', role: '終焉超新星', baseCost: 8.0e18,  baseDps: 5.0e11,  color: '#FBBF24', weapon: '#FEF08A' }
    ];

    // 8-Tier Milestones for Samurai & All 12 Heroes (10/25/50/100/200/400/800/1000)
    // Lv.10/25/50 = Pure Damage; Lv.100+ = Functional Abilities (Heroes 11 & 12 = Pure Endgame DPS!)
    const SAMURAI_MILESTONES = [
      { lv: 10,   name: '基礎拔刀術', desc: '武士斬擊傷害 ×2', selfMult: 2 },
      { lv: 25,   name: '神經反射',   desc: '武士攻速 +0.12 刀/秒', flatAps: 0.12 },
      { lv: 50,   name: '高頻刃共振', desc: '武士斬擊傷害 ×3，暴擊率 +4%，武士單刀額外＋英雄總 DPS 的 2%', selfMult: 3, critChance: 0.04, heroResonance: 0.02 },
      { lv: 100,  name: '殘影步法',   desc: '二段殘影斬機率 +8%，武士單刀額外＋英雄總 DPS 的 2%', doubleSlash: 0.08, heroResonance: 0.02 },
      { lv: 200,  name: '居合宗師',   desc: '武士斬擊傷害 ×5，居合必殺倍率 +50%，武士單刀額外＋英雄總 DPS 的 2%', selfMult: 5, iaidoMult: 0.50, heroResonance: 0.02 },
      { lv: 400,  name: '雷霆斷鋼',   desc: '暴擊時技能冷卻 -0.3 秒，武士單刀額外＋英雄總 DPS 的 3%', critCdrSec: 0.3, heroResonance: 0.03 },
      { lv: 800,  name: '修羅領域',   desc: '武士斬擊傷害 ×10，暴擊傷害 +120%，武士單刀額外＋英雄總 DPS 的 3%', selfMult: 10, critDmg: 1.20, heroResonance: 0.03 },
      { lv: 1000, name: '星界劍聖',   desc: '每 10 刀自動劈出 8× 武士斬擊傷害，武士單刀額外＋英雄總 DPS 的 3%', autoMiniIaido: true, heroResonance: 0.03 }
    ];

    const HERO_MILESTONES = {
      h_01: [
        { lv: 10, name: '苦無精通', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '疾風忍術', desc: '武士攻速 +0.08 刀/秒', flatAps: 0.08 },
        { lv: 50, name: '影襲連投', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '雙影殘步', desc: '二段殘影斬機率 +5%', doubleSlash: 0.05 },
        { lv: 200, name: '超頻機忍', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '全軍加速', desc: '英雄攻速 +15%', heroRate: 0.15 },
        { lv: 800, name: '忍界極意', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '苦無風暴', desc: '每 8 秒發動苦無風暴（10 次武士單刀傷害）', kunaiStorm: true }
      ],
      h_02: [
        { lv: 10, name: '電漿充能', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '弱點鎖定', desc: '全隊暴擊率 +4%', critChance: 0.04 },
        { lv: 50, name: '雙重箭雨', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '穿透電弧', desc: '破甲削血 -5%', mobHpDown: 0.05 },
        { lv: 200, name: '霓虹狙擊', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '致命貫穿', desc: '全隊暴擊傷害 +60%', critDmg: 0.60 },
        { lv: 800, name: '天穹箭陣', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '追影箭雨', desc: '暴擊時 25% 機率箭雨追擊（額外 1.5× 暴傷）', critArrowChase: true }
      ],
      h_03: [
        { lv: 10, name: '超載脈衝', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '戰術增幅', desc: '全英雄 DPS +20%', heroDmg: 0.20 },
        { lv: 50, name: '高壓數據流', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '金庫滲透', desc: '金幣掉落 +25%', goldMult: 0.25 },
        { lv: 200, name: '核心覆寫', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '魔能駭入', desc: '魔力與回魔 +25%，暴富金幣機率 +4%', mana: 0.25, jackpotChance: 0.04 },
        { lv: 800, name: '量子算力', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '技能提款', desc: '施放任一主動技立即獲得 15 倍關卡金幣', skillGoldBurst: true }
      ],
      h_04: [
        { lv: 10, name: '震盪重錘', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '劍盾協同', desc: '武士斬擊傷害 +30%', samuraiDmg: 0.30 },
        { lv: 50, name: '動力裝甲', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '破城衝鋒', desc: '對 Boss 傷害 +25%', bossDmg: 0.25 },
        { lv: 200, name: '泰坦衝擊', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '戰線牽制', desc: 'Boss 時間 +6 秒', bossTime: 6 },
        { lv: 800, name: '不屈聖騎', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '重擊破盾', desc: '挑戰 Boss 前 5 秒全隊傷害翻倍', bossOpeningDouble: true }
      ],
      h_05: [
        { lv: 10, name: '高壓線圈', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '電磁破甲', desc: '全隊暴擊傷害 +45%', critDmg: 0.45 },
        { lv: 50, name: '超音速彈芯', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '終結鎖定', desc: '處決：對 30% 血以下敵人增傷 +45%', execute30: 0.45 },
        { lv: 200, name: '重型磁軌', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '對艦砲擊', desc: '對 Boss 傷害 +45%', bossDmg: 0.45 },
        { lv: 800, name: '極光狙擊', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '電磁貫穿砲', desc: '每 12 秒發射貫穿砲，削去敵人 15%（Boss 5%）現血', railgunSalvo: true }
      ],
      h_06: [
        { lv: 10, name: '緋紅利刃', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '影刃共鳴', desc: '武士斬擊傷害 +35%', samuraiDmg: 0.35 },
        { lv: 50, name: '光學折躍', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '暗殺節奏', desc: '技能冷卻 -5%', cdr: 0.05 },
        { lv: 200, name: '血影瞬殺', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '收割加速', desc: '擊殺怪物技能冷卻 -0.4 秒', killCdrSec: 0.4 },
        { lv: 800, name: '紅蓮幻影', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '超頻必殺', desc: '【超頻疾風】期間全隊暴擊率 +25%', overclockCrit: 0.25 }
      ],
      h_07: [
        { lv: 10, name: '重裝火控', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '機甲編隊', desc: '全英雄 DPS +35%', heroDmg: 0.35 },
        { lv: 50, name: '聚能光束', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '同步雷達', desc: '英雄攻速 +20%', heroRate: 0.20 },
        { lv: 200, name: '行星砲台', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '量產補給', desc: '升級折扣 -6%', costDown: 0.06 },
        { lv: 800, name: '鋼鐵要塞', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '軌道光束', desc: '每 10 秒啟動軌道光束（6 倍全英雄總 DPS）', titanBeam: true }
      ],
      h_08: [
        { lv: 10, name: '量子催化', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '反物質破防', desc: '對 Boss 傷害 +30%', bossDmg: 0.30 },
        { lv: 50, name: '連鎖反應', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '等價交換', desc: '升級折扣 -5%', costDown: 0.05 },
        { lv: 200, name: '賢者核心', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '黃金鍊成', desc: '金幣掉落 +50%，暴富金幣倍率 +5 倍', goldMult: 0.50, jackpotMultAdd: 5 },
        { lv: 800, name: '真理之門', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '魔王提煉', desc: '擊殺 Boss 額外掉落 20 倍關卡金幣', bossExtraGold20: true }
      ],
      h_09: [
        { lv: 10, name: '深淵凝視', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '虛空暴擊', desc: '全隊暴擊傷害 +60%', critDmg: 0.60 },
        { lv: 50, name: '裂縫擴張', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '侵蝕領域', desc: '破甲削血 -6%', mobHpDown: 0.06 },
        { lv: 200, name: '審判降臨', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '空間跳躍', desc: 'Boss 跳關機率 +10%', stageSkip: 0.10 },
        { lv: 800, name: '終末裁決', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '虛空裂縫', desc: '擊敗 Boss 30% 機率額外多跳 1 關', voidExtraSkip: true }
      ],
      h_10: [
        { lv: 10, name: '星核燃燒', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '龍威震懾', desc: '全隊傷害 +35%', allDmg: 0.35 },
        { lv: 50, name: '蒼穹吐息', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '古龍遺產', desc: '轉生聖物點獲取 +20%', relicGain: 0.20 },
        { lv: 200, name: '星界俯衝', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '龍巢秘寶', desc: '轉生聖物點 +30%，額外寶箱率 +15%', relicGain: 0.30, bonusChest: 0.15 },
        { lv: 800, name: '銀河龍神', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '獵龍寶藏', desc: '每累積擊殺 500 隻怪物額外贈送 1 個裝備寶箱', kill500Chest: true }
      ],
      // Heroes 11 & 12: Pure Endgame DPS & Burst Powerhouses!
      h_11: [
        { lv: 10, name: '時序加速', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '時間膨脹', desc: '全英雄 DPS +50%', heroDmg: 0.50 },
        { lv: 50, name: '因果重疊', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '光速齊射', desc: '英雄攻速 +30%', heroRate: 0.30 },
        { lv: 200, name: '平行斬擊', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '時空崩壞', desc: '全隊暴擊傷害 +120%，對 Boss 傷害 +80%', critDmg: 1.20, bossDmg: 0.80 },
        { lv: 800, name: '永恆紀元', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '因果加速', desc: '武士攻速與英雄攻速 +35%，每 6 秒因果崩解（10× 英雄總 DPS）', apsMult: 0.35, heroRate: 0.35, causalityBurst: true }
      ],
      h_12: [
        { lv: 10, name: '零號啟動', desc: '自身 DPS ×2', selfMult: 2 },
        { lv: 25, name: '神格威壓', desc: '全隊傷害 +60%', allDmg: 0.60 },
        { lv: 50, name: '星核過載', desc: '自身 DPS ×3', selfMult: 3 },
        { lv: 100, name: '雙極同步', desc: '全英雄 DPS +100%，武士斬擊傷害 +100%', heroDmg: 1.00, samuraiDmg: 1.00 },
        { lv: 200, name: '殲滅協議', desc: '自身 DPS ×5', selfMult: 5 },
        { lv: 400, name: '終末處決', desc: '對 40% 血以下敵人傷害 ×2.0，對 Boss 傷害 +120%', execute40: 2.0, bossDmg: 1.20 },
        { lv: 800, name: '創世機神', desc: '自身 DPS ×10', selfMult: 10 },
        { lv: 1000, name: '終焉超新星', desc: '全隊傷害 +150%，每 12 秒核爆（20× 綜合推估總 DPS）', allDmg: 1.50, omegaSupernova: true }
      ]
    };

    // 30 Diverse Artifacts split into 3 Stage-Gated Waves (Early 100: 12 / Mid 1,000: 10 / Late 3,000: 8)
    const ARTIFACT_CATALOG = [
      // === Wave 1: 前期池 (100 關轉生後開放，12 件) ===
      { id: 'art_01', cat: '武士攻速', name: '超頻神經晶片', desc: '武士基礎攻速 +10% / 級', effect: 'aps', perLv: 0.10, maxLv: 40, baseCost: 3, icon: 'zap' },
      { id: 'art_02', cat: '武士攻速', name: '高頻振動刃核', desc: '武士斬擊傷害 +35% / 級', effect: 'samuraiDmg', perLv: 0.35, maxLv: 0, baseCost: 3, icon: 'sword' },
      { id: 'art_05', cat: '武士攻速', name: '精準瞄準義眼', desc: '暴擊機率 +1.0% / 級', effect: 'critChance', perLv: 0.01, maxLv: 20, baseCost: 4, icon: 'crosshair' },
      { id: 'art_06', cat: '軍團放置', name: '遠古英雄號角', desc: '全英雄自動 DPS +35% / 級', effect: 'heroDmg', perLv: 0.35, maxLv: 0, baseCost: 3, icon: 'megaphone' },
      { id: 'art_08', cat: '軍團放置', name: '星界時光沙漏', desc: '離線放置收益 +45% / 級', effect: 'offline', perLv: 0.45, maxLv: 0, baseCost: 3, icon: 'hourglass' },
      { id: 'art_09', cat: '軍團放置', name: '招募折價憑證', desc: '武士與英雄升級費用 -3% / 級', effect: 'costDown', perLv: 0.03, maxLv: 18, baseCost: 5, icon: 'tag' },
      { id: 'art_10', cat: '技能魔力', name: '秘銀魔力反應爐', desc: '魔力上限與回魔速度 +25% / 級', effect: 'mana', perLv: 0.25, maxLv: 40, baseCost: 3, icon: 'battery-charging' },
      { id: 'art_15', cat: '關卡討伐', name: '時空凝滯沙盤', desc: 'Boss 時間 +3 秒 / 級', effect: 'bossTime', perLv: 3, maxLv: 15, baseCost: 4, icon: 'clock' },
      { id: 'art_19', cat: '經濟聖物', name: '貪婪黃金聖杯', desc: '怪物金幣掉落 +35% / 級', effect: 'gold', perLv: 0.35, maxLv: 0, baseCost: 3, icon: 'coins' },
      { id: 'art_22', cat: '自律連動', name: '生命之泉淨化器', desc: '喝水獲得的金幣與回魔 +40% / 級', effect: 'waterSynergy', perLv: 0.40, maxLv: 30, baseCost: 3, icon: 'droplets' },
      { id: 'art_24', cat: '自律連動', name: '鋼鐵意志核心', desc: '運動與日記額外獲得聖物點 +25% / 級', effect: 'lifeRelicSynergy', perLv: 0.25, maxLv: 30, baseCost: 4, icon: 'dumbbell' },
      { id: 'art_25', cat: '經濟聖物', name: '霓虹戰術目鏡', desc: '普通怪金幣額外 +20% / 級', effect: 'mobGold', perLv: 0.20, maxLv: 25, baseCost: 3, icon: 'scan-eye' },

      // === Wave 2: 中期池 (1,000 關解鎖，10 件) ===
      { id: 'art_03', cat: '武士攻速', name: '雙影殘像模組', desc: '觸發二段殘影斬機率 +4% / 級（第 1,000 關解鎖）', effect: 'doubleSlash', perLv: 0.04, maxLv: 20, baseCost: 4, unlockStage: 1000, icon: 'copy' },
      { id: 'art_04', cat: '武士攻速', name: '修羅暴擊稜鏡', desc: '暴擊傷害 +45% / 級（第 1,000 關解鎖）', effect: 'critDmg', perLv: 0.45, maxLv: 0, baseCost: 3, unlockStage: 1000, icon: 'eye' },
      { id: 'art_07', cat: '軍團放置', name: '量子同步核心', desc: '英雄攻速 +12% / 級（第 1,000 關解鎖）', effect: 'heroRate', perLv: 0.12, maxLv: 40, baseCost: 4, unlockStage: 1000, icon: 'cpu' },
      { id: 'art_11', cat: '技能魔力', name: '居合過載電容', desc: '【居合必殺斬】倍率 +40% / 級（第 1,000 關解鎖）', effect: 'iaido', perLv: 0.40, maxLv: 0, baseCost: 3, unlockStage: 1000, icon: 'flame' },
      { id: 'art_12', cat: '技能魔力', name: '超頻時序核心', desc: '居合冷卻 -0.6秒、超頻＆駭客持續 +3秒 / 級（第 1,000 關解鎖）', effect: 'overclockDur', perLv: 3, maxLv: 20, baseCost: 4, unlockStage: 1000, icon: 'wind' },
      { id: 'art_13', cat: '技能魔力', name: '冷卻壓縮晶片', desc: '技能冷卻 -4% / 級（第 1,000 關解鎖）', effect: 'cdr', perLv: 0.04, maxLv: 12, baseCost: 5, unlockStage: 1000, icon: 'timer' },
      { id: 'art_14', cat: '關卡討伐', name: '屠龍王權徽章', desc: '對 Boss 傷害 +50% / 級（第 1,000 關解鎖）', effect: 'bossDmg', perLv: 0.50, maxLv: 0, baseCost: 3, unlockStage: 1000, icon: 'crown' },
      { id: 'art_16', cat: '關卡討伐', name: '破甲雷射矩陣', desc: '普通怪血量削弱 -3% / 級（第 1,000 關解鎖）', effect: 'mobHpDown', perLv: 0.03, maxLv: 15, baseCost: 5, unlockStage: 1000, icon: 'shield-off' },
      { id: 'art_20', cat: '經濟聖物', name: '暴富金箱雷達', desc: '擊殺觸發 10 倍金幣機率 +2.5% / 級（第 1,000 關解鎖）', effect: 'jackpot', perLv: 0.025, maxLv: 16, baseCost: 4, unlockStage: 1000, icon: 'radar' },
      { id: 'art_26', cat: '技能魔力', name: '雙核連攜電容器', desc: '【超載極斬／掠奪居合】連攜倍率 +25% / 級（第 1,000 關解鎖）', effect: 'comboMult', perLv: 0.25, maxLv: 20, baseCost: 4, unlockStage: 1000, icon: 'sparkles' },

      // === Wave 3: 後期池 (3,000 關解鎖，8 件) ===
      { id: 'art_17', cat: '關卡討伐', name: '空間躍遷引擎', desc: '擊敗 Boss 機率跳過 1 關 (+4% / 級)（第 3,000 關解鎖）', effect: 'stageSkip', perLv: 0.04, maxLv: 15, baseCost: 6, unlockStage: 3000, icon: 'fast-forward' },
      { id: 'art_18', cat: '經濟聖物', name: '暗影之書', desc: '轉生聖物點獲取量 +40% / 級（第 3,000 關解鎖）', effect: 'relicGain', perLv: 0.40, maxLv: 0, baseCost: 4, unlockStage: 3000, icon: 'book-marked' },
      { id: 'art_21', cat: '經濟聖物', name: '寶箱幸運骰', desc: '每 100 關 Boss 額外掉箱機率 +6% / 級（第 3,000 關解鎖，總上限 +100%）', effect: 'bonusChest', perLv: 0.06, maxLv: 15, baseCost: 5, unlockStage: 3000, icon: 'dices' },
      { id: 'art_23', cat: '自律連動', name: '紀律複利引擎', desc: '四大自律連勝總天數每 1 天提供全隊 +3%×級 傷害（第 3,000 關解鎖）', effect: 'streakSynergy', perLv: 0.03, maxLv: 30, baseCost: 4, unlockStage: 3000, icon: 'trending-up' },
      { id: 'art_27', cat: '關卡討伐', name: '試煉破壞者核心', desc: '深淵裂隙每層全隊共鳴額外 +4% / 級，且對主線 Boss／裂隙王／試煉王獨立破界 +10% / 級（第 3,000 關解鎖）', effect: 'trialBreaker', perLv: 0.04, bossPerLv: 0.10, maxLv: 25, baseCost: 5, unlockStage: 3000, icon: 'skull' },
      { id: 'art_28', cat: '軍團放置', name: '星界覺醒增幅器', desc: '每顆英雄覺醒星全隊共鳴額外 +5% / 級（第 3,000 關解鎖）', effect: 'ascendTeamBonus', perLv: 0.05, maxLv: 20, baseCost: 5, unlockStage: 3000, icon: 'star' },
      { id: 'art_29', cat: '經濟聖物', name: '黃金駭客超載器', desc: '【黃金駭客】額外金幣倍率 +25% / 級（第 3,000 關解鎖）', effect: 'hackerGold', perLv: 0.25, maxLv: 20, baseCost: 5, unlockStage: 3000, icon: 'badge-dollar-sign' },
      { id: 'art_30', cat: '武士攻速', name: '終焉虛空核心', desc: '全隊傷害（獨立乘區） +20% / 級（第 3,000 關解鎖）', effect: 'allFinalDmg', perLv: 0.20, maxLv: 0, baseCost: 6, unlockStage: 3000, icon: 'orbit' }
    ];

    // 3-Branch Neural Skill Tree (Unlocked after 1st Prestige — Free Reset anytime!)
    const SKILL_BRANCH_META = {
      '武士疾風流': { key: 'samurai', short: '武士疾風', currency: 'sp', color: '#22D3EE', glow: 'rgba(34,211,238,0.35)', bg: 'rgba(6,182,212,0.12)', textCls: 'text-cyan-300', borderCls: 'border-cyan-500/45', icon: 'sword', desc: '極致攻速、暴擊與劍聖連斬爆發' },
      '軍團統帥流': { key: 'legion',  short: '軍團統帥', currency: 'sp', color: '#C084FC', glow: 'rgba(192,132,252,0.35)', bg: 'rgba(168,85,247,0.12)', textCls: 'text-purple-300', borderCls: 'border-purple-500/45', icon: 'cpu', desc: '英雄紫暴、星界覺醒與離線巡航' },
      '深淵掠奪流': { key: 'looter',  short: '深淵掠奪', currency: 'sp', color: '#FBBF24', glow: 'rgba(251,191,36,0.35)', bg: 'rgba(245,158,11,0.12)', textCls: 'text-amber-300', borderCls: 'border-amber-500/45', icon: 'coins', desc: '金幣暴富、聖物倍率與速刷跳關' },
      '自律覺醒流': { key: 'life',    short: '自律覺醒', currency: 'ap', color: '#34D399', glow: 'rgba(52,211,153,0.35)', bg: 'rgba(16,185,129,0.12)', textCls: 'text-emerald-300', borderCls: 'border-emerald-500/45', icon: 'heart-pulse', desc: '每日必做專屬點數，現實自律驅動終極戰力' }
    };

    const SKILL_TIER_REQ = { 1: 0, 2: 6, 3: 18, 4: 35 };

    const SKILL_TREE_CATALOG = [
      // 1. 武士疾風流 (Neon Cyan PCB · SP)
      { id: 'sk_s1', branch: '武士疾風流', tier: 1, currency: 'sp', maxLv: 15, name: '神經加速',   effect: 'aps', base1: 0.14, perLv: 0.10, lateBonus: 0.04, fmt: v => `武士攻速 +${Math.round(v*100)}%` },
      { id: 'sk_s2', branch: '武士疾風流', tier: 1, currency: 'sp', maxLv: 15, name: '居合極意',   effect: 'samuraiDmg', base1: 0.55, perLv: 0.45, lateBonus: 0.25, fmt: v => `武士斬擊傷 +${Math.round(v*100)}%` },
      { id: 'sk_s3', branch: '武士疾風流', tier: 2, currency: 'sp', maxLv: 12, name: '致命脈衝',   effect: 'critChance', base1: 0.03, perLv: 0.02, lateBonus: 0.005, effect2: 'critDmg', base2: 0.35, perLv2: 0.28, lateBonus2: 0.15, fmt: (v,v2) => `暴擊率 +${Math.round(v*100)}% · 暴傷 +${Math.round(v2*100)}%` },
      { id: 'sk_s4', branch: '武士疾風流', tier: 2, currency: 'sp', maxLv: 12, name: '影分身連斬', effect: 'doubleSlash', base1: 0.06, perLv: 0.04, lateBonus: 0.015, fmt: v => `二段殘影斬 +${Math.round(v*100)}%`, milestones: [{ lv: 5, text: '殘影也能觸發 T4 暴擊劍氣' }, { lv: 12, text: '25% 機率再多砍 1 刀（三段）' }] },
      { id: 'sk_s5', branch: '武士疾風流', tier: 3, currency: 'sp', maxLv: 10, name: '斬鐵破軍',   effect: 'iaido', base1: 0.60, perLv: 0.50, lateBonus: 0.30, effect2: 'cdr', base2: 0.04, perLv2: 0.025, lateBonus2: 0.01, fmt: (v,v2) => `居合必殺 +${Math.round(v*100)}% · 技冷卻 -${Math.round(v2*100)}%` },
      { id: 'sk_s6', branch: '武士疾風流', tier: 4, currency: 'sp', maxLv: 10, name: '劍聖領域',   isKeystone: true, effect: 'swordSaintChance', base1: 0.16, perLv: 0.06, lateBonus: 0.02, effect2: 'swordSaintMult', base2: 2.0, perLv2: 0.65, lateBonus2: 0.35, fmt: (v,v2) => `暴擊 ${Math.round(v*100)}% 追加 ${v2.toFixed(1)}× 劍氣連斬` },

      // 2. 軍團統帥流 (Neon Purple PCB · SP)
      { id: 'sk_h1', branch: '軍團統帥流', tier: 1, currency: 'sp', maxLv: 15, name: '戰術協同',   effect: 'heroDmg', base1: 0.60, perLv: 0.50, lateBonus: 0.30, fmt: v => `全體英雄 DPS +${Math.round(v*100)}%` },
      { id: 'sk_h2', branch: '軍團統帥流', tier: 1, currency: 'sp', maxLv: 15, name: '自動巡航 AI', effect: 'offline', base1: 0.50, perLv: 0.40, lateBonus: 0.25, fmt: v => `離線放置收益 +${Math.round(v*100)}%` },
      { id: 'sk_h3', branch: '軍團統帥流', tier: 2, currency: 'sp', maxLv: 12, name: '霓虹超載',   effect: 'heroRate', base1: 0.18, perLv: 0.14, lateBonus: 0.08, effect2: 'overclockPower', base2: 0.30, perLv2: 0.22, lateBonus2: 0.12, fmt: (v,v2) => `英雄攻速 +${Math.round(v*100)}% · 超頻 +${v2.toFixed(2)}×` },
      { id: 'sk_h4', branch: '軍團統帥流', tier: 2, currency: 'sp', maxLv: 12, name: '星界紫雷',   effect: 'heroCritMult', base1: 0.40, perLv: 0.35, lateBonus: 0.20, fmt: v => `英雄紫色暴傷額外 +${Math.round(v*100)}%`, milestones: [{ lv: 5, text: '英雄暴擊率額外 +10%' }, { lv: 12, text: '英雄暴擊 20% 傷害再 ×2' }] },
      { id: 'sk_h5', branch: '軍團統帥流', tier: 3, currency: 'sp', maxLv: 10, name: '覺醒共鳴',   effect: 'ascendBoost', base1: 100, perLv: 75, lateBonus: 50, effect2: 'costDown', base2: 0.03, perLv2: 0.02, lateBonus2: 0.01, fmt: (v,v2) => `覺醒倍率改為 ×${Math.round(1000+v)} · 折扣 -${Math.round(v2*100)}%` },
      { id: 'sk_h6', branch: '軍團統帥流', tier: 4, currency: 'sp', maxLv: 10, name: '星界齊射',   isKeystone: true, effect: 'astralVolleyChance', base1: 0.18, perLv: 0.06, lateBonus: 0.02, effect2: 'astralVolleyMult', base2: 2.5, perLv2: 0.85, lateBonus2: 0.45, fmt: (v,v2) => `英雄攻擊 ${Math.round(v*100)}% 觸發 ${v2.toFixed(1)}× 協同光束` },

      // 3. 深淵掠奪流 (Neon Amber/Gold PCB · SP)
      { id: 'sk_l1', branch: '深淵掠奪流', tier: 1, currency: 'sp', maxLv: 15, name: '黃金駭客協議', effect: 'gold', base1: 0.55, perLv: 0.45, lateBonus: 0.25, fmt: v => `金幣掉落 +${Math.round(v*100)}%` },
      { id: 'sk_l2', branch: '深淵掠奪流', tier: 1, currency: 'sp', maxLv: 15, name: '成本優化',     effect: 'costDown', base1: 0.04, perLv: 0.025, lateBonus: 0.01, fmt: v => `武士／英雄升級折扣 -${Math.round(v*100)}%` },
      { id: 'sk_l3', branch: '深淵掠奪流', tier: 2, currency: 'sp', maxLv: 12, name: '暴富演算法',   effect: 'jackpot', base1: 0.04, perLv: 0.025, lateBonus: 0.01, fmt: v => `暴富金幣機率 +${Math.round(v*100)}%`, milestones: [{ lv: 5, text: '掉暴富金幣時主動技冷卻 -1.5s' }, { lv: 12, text: '暴富金幣倍率額外 ×1.5' }] },
      { id: 'sk_l4', branch: '深淵掠奪流', tier: 2, currency: 'sp', maxLv: 12, name: '聖物共鳴器',   effect: 'relicGain', base1: 0.35, perLv: 0.28, lateBonus: 0.18, fmt: v => `轉生聖物點倍率 +${Math.round(v*100)}%` },
      { id: 'sk_l5', branch: '深淵掠奪流', tier: 3, currency: 'sp', maxLv: 10, name: 'Boss 破盾',    effect: 'bossDmg', base1: 0.70, perLv: 0.55, lateBonus: 0.35, effect2: 'bossTime', base2: 4, perLv2: 2.5, lateBonus2: 1.5, fmt: (v,v2) => `對 Boss 傷害 +${Math.round(v*100)}% · 時限 +${Math.round(v2)}秒`, milestones: [{ lv: 5, text: 'Boss 戰前 8 秒全隊傷 +40%' }, { lv: 10, text: '擊殺 Boss 跳關率 +15%' }] },
      { id: 'sk_l6', branch: '深淵掠奪流', tier: 4, currency: 'sp', maxLv: 10, name: '深淵收割者',   isKeystone: true, effect: 'stageSkip', base1: 0.14, perLv: 0.06, lateBonus: 0.02, effect2: 'bonusChest', base2: 0.10, perLv2: 0.05, lateBonus2: 0.02, fmt: (v,v2) => `Boss 跳關 +${Math.round(v*100)}% · 額外寶箱 +${Math.round(v2*100)}%` },

      // 4. 自律覺醒流 (Neon Emerald PCB · 專屬自律點 AP · 全獨立乘區)
      { id: 'sk_d1', branch: '自律覺醒流', tier: 1, currency: 'ap', maxLv: 15, name: '生活增幅器',   effect: 'apLifeRewardFinal', base1: 0.30, perLv: 0.25, lateBonus: 0.10, fmt: v => `生活獎勵獨立 ×${(1+v).toFixed(2)}`, milestones: [{ lv: 5, text: '觸發生活 Buff 立刻回魔 20%' }, { lv: 15, text: '全隊終傷獨立 ×1.35' }] },
      { id: 'sk_d2', branch: '自律覺醒流', tier: 1, currency: 'ap', maxLv: 15, name: '超載續航',     effect: 'buffDur', base1: 0.25, perLv: 0.18, lateBonus: 0.08, effect2: 'apOfflineFinal', base2: 0.15, perLv2: 0.12, lateBonus2: 0.05, fmt: (v,v2) => `自律 Buff 持續 +${Math.round(v*100)}% · 離線收益獨立 ×${(1+v2).toFixed(2)}` },
      { id: 'sk_d3', branch: '自律覺醒流', tier: 2, currency: 'ap', maxLv: 12, name: '連勝信念',     effect: 'apStreakFinal', base1: 0.12, perLv: 0.10, lateBonus: 0.05, fmt: v => `連勝傷害獨立 ×${(1+v).toFixed(2)}` },
      { id: 'sk_d4', branch: '自律覺醒流', tier: 2, currency: 'ap', maxLv: 12, name: '寶箱獵手',     effect: 'apAbyssDustFinal', base1: 0.12, perLv: 0.10, lateBonus: 0.04, effect2: 'apGoldFinal', base2: 0.20, perLv2: 0.18, lateBonus2: 0.06, fmt: (v,v2,lv=1) => `星塵獨立 ×${(1+v).toFixed(2)} · 金幣獨立 ×${(1+v2).toFixed(2)} · 掉箱 +${((lv||1)*2.5).toFixed(1)}%` },
      { id: 'sk_d5', branch: '自律覺醒流', tier: 3, currency: 'ap', maxLv: 10, name: '自律全傷',     effect: 'apAllFinalDmg', base1: 0.30, perLv: 0.25, lateBonus: 0.15, effect2: 'apRelicFinal', base2: 0.20, perLv2: 0.18, lateBonus2: 0.08, fmt: (v,v2) => `全隊終傷獨立 ×${(1+v).toFixed(2)} · 聖物點獨立 ×${(1+v2).toFixed(2)}` },
      { id: 'sk_d_t4', branch: '自律覺醒流', tier: 4, currency: 'ap', maxLv: 10, isKeystone: true, name: '輪迴超覺', effect: 'apPrestigeSpFinal', base1: 0.15, perLv: 0.12, lateBonus: 0.08, effect2: 'apAllFinalDmg2', base2: 0.15, perLv2: 0.12, lateBonus2: 0.08, fmt: (v,v2) => `轉生 SP 獨立 ×${(1+v).toFixed(2)} · 全隊終傷獨立 ×${(1+v2).toFixed(2)}` },
      { id: 'sk_d6', branch: '軍團統帥流', tier: 4, currency: 'sp', maxLv: 0, isOverflow: true, fixedCost: 5, name: '∞ 現實共鳴', effect: 'realityDmgIndep', base1: 0.25, perLv: 0.25, lateBonus: 0, effect2: 'realityRelicIndep', base2: 0.15, perLv2: 0.15, lateBonus2: 0, fmt: (v, v2, lv = 1) => { const m = calcOverflowSkillNodeMults('sk_d6', lv); return `超載狀態下：全隊終傷獨立 ${fmtMultCompact(m.dmg)} · 聖物點獨立 ${fmtMultCompact(m.relic)}（無上限）`; } },

      // ∞ 溢出核心節點（無上限消化多餘 SP / AP，全面獨立乘區）
      { id: 'sk_inf_sp', branch: '武士疾風流', tier: 4, currency: 'sp', maxLv: 0, isOverflow: true, fixedCost: 5, name: '∞ 超限核心', effect: 'infSpFinalDmg', base1: 0.20, perLv: 0.20, lateBonus: 0, fmt: (v, v2, lv = 1) => { const m = calcOverflowSkillNodeMults('sk_inf_sp', lv); return `全隊終傷獨立 ${fmtMultCompact(m.dmg)}（無上限）`; } },
      { id: 'sk_inf_looter', branch: '深淵掠奪流', tier: 4, currency: 'sp', maxLv: 0, isOverflow: true, fixedCost: 5, name: '∞ 深淵超限', effect: 'infLooterGoldIndep', base1: 0.25, perLv: 0.25, lateBonus: 0, effect2: 'infLooterRelicIndep', base2: 0.15, perLv2: 0.15, lateBonus2: 0, fmt: (v, v2, lv = 1) => { const m = calcOverflowSkillNodeMults('sk_inf_looter', lv); return `金幣掉落獨立 ${fmtMultCompact(m.gold)} · 轉生聖物點獨立 ${fmtMultCompact(m.relic)}（無上限）`; } },
      { id: 'sk_inf_ap', branch: '自律覺醒流', tier: 4, currency: 'ap', maxLv: 0, isOverflow: true, fixedCost: 3, name: '∞ 自律超限', effect: 'apInfFinalDmg', base1: 0.12, perLv: 0.12, lateBonus: 0, effect2: 'apInfRelicFinal', base2: 0.10, perLv2: 0.10, lateBonus2: 0, fmt: (v, v2, lv = 1) => { const m = calcOverflowSkillNodeMults('sk_inf_ap', lv); return `全隊終傷獨立 ${fmtMultCompact(m.dmg)} · 聖物點獨立 ${fmtMultCompact(m.relic)}（無上限）`; } }
    ];

    const TITLE_TIERS = {
      C:   { label: 'C 見習',  badge: 'bg-slate-700/70 text-slate-200 border border-slate-600/60',      fx: 'title-fx-C',   card: '',               rank: 1 },
      B:   { label: 'B 精銳',  badge: 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/45',         fx: 'title-fx-B',   card: 'title-card-B',   rank: 2 },
      A:   { label: 'A 稀有',  badge: 'bg-sky-500/20 text-sky-200 border border-sky-400/60',            fx: 'title-fx-A',   card: 'title-card-A',   rank: 3 },
      S:   { label: 'S 史詩',  badge: 'bg-purple-500/25 text-fuchsia-200 border border-fuchsia-400/70', fx: 'title-fx-S',   card: 'title-card-S',   rank: 4 },
      SSR: { label: 'SSR 神話',badge: 'bg-gradient-to-r from-amber-400/30 via-rose-400/30 to-cyan-400/30 text-amber-100 border border-amber-300/80', fx: 'title-fx-SSR', card: 'title-card-SSR', rank: 5 }
    };
    let titleTierFilter = 'ALL';
    function setTitleTierFilter(tier) { titleTierFilter = tier; openTitlesAndFlexModal(); }

    function getRecent7WorkoutGroupSet(s = state) {
      const grpSet = new Set();
      const recent7 = getRecentDates(7);
      (s.workouts || []).forEach(w => {
        if (!w || !recent7.includes(w.date) || !Array.isArray(w.parts)) return;
        w.parts.forEach(p => { if (p) grpSet.add(getWorkoutPartGroup(p)); });
      });
      return grpSet;
    }
    function isWeightGoalReached(s = state) {
      const target = s.settings && s.settings.targetWeight ? Number(s.settings.targetWeight) : null;
      if (!target) return false;
      const ws = (s.weights || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      if (!ws.length) return false;
      return Math.abs(Number(ws[0].kg) - target) <= 0.5;
    }
    function getBudgetKeptMonthsCount(s = state) {
      const kept = new Set(Object.keys(s.budgetRewardClaimed || {}));
      const budget = Number((s.settings && s.settings.monthlyBudget) || 25000);
      const curMKey = getTodayStr().slice(0, 7);
      const byMonth = {};
      (s.transactions || []).forEach(t => {
        if (!t || !t.date || t.date.length < 7) return;
        const mk = t.date.slice(0, 7);
        if (mk >= curMKey) return;
        if (!byMonth[mk]) byMonth[mk] = { days: new Set(), exp: 0 };
        byMonth[mk].days.add(t.date);
        if (t.type === 'expense') byMonth[mk].exp += Number(t.amount || 0);
      });
      Object.keys(s.noSpendDates || {}).forEach(ds => {
        if (!s.noSpendDates[ds] || !ds || ds.length < 7) return;
        const mk = ds.slice(0, 7);
        if (mk >= curMKey) return;
        if (!byMonth[mk]) byMonth[mk] = { days: new Set(), exp: 0 };
        byMonth[mk].days.add(ds);
      });
      Object.entries(byMonth).forEach(([mk, info]) => {
        if (info.days.size >= 15 && info.exp <= budget) kept.add(mk);
      });
      return kept.size;
    }

    const TITLES_CATALOG = [
      // === C 見習 ===
      { id: 't_stg1',     tier: 'C',   name: '初入深淵者',   desc: '踏入賽博地下城', group: '關卡稱號', check: () => true },
      // === B 精銳 ===
      { id: 't_stg50',    tier: 'B',   name: '霓虹夜行者',   desc: '推進至第 50 關', group: '關卡稱號', check: (s) => s.game.maxStage >= 50 },
      { id: 't_water',    tier: 'B',   name: '水之守護者',   desc: '累計 3 天達成每日飲水目標', group: '自律稱號', check: (s) => Object.values(s.waterLogs).filter(v => v >= s.settings.waterGoal).length >= 3 },
      { id: 't_iron',     tier: 'B',   name: '鋼鐵體魄',     desc: '累計完成 5 次運動紀錄', group: '自律稱號', check: (s) => s.workouts.length >= 5 },
      { id: 't_wealth',   tier: 'B',   name: '理財先鋒',     desc: '累計記帳達 10 筆', group: '自律稱號', check: (s) => s.transactions.length >= 10 },
      { id: 't_sage',     tier: 'B',   name: '復盤賢者',     desc: '累計撰寫 3 篇日記', group: '自律稱號', check: (s) => s.journals.length >= 3 },
      // === A 稀有 ===
      { id: 't_stg100',   tier: 'A',   name: '百關破壁者',   desc: '突破第 100 關轉生牆', group: '關卡稱號', check: (s) => s.game.maxStage >= 100 },
      { id: 't_prestige', tier: 'A',   name: '輪迴覺醒者',   desc: '完成首次轉生解鎖聖物與天賦', group: '關卡稱號', check: (s) => s.game.prestiges >= 1 },
      { id: 't_habit',    tier: 'A',   name: '習慣鍊金師',   desc: '任一習慣達成連續 5 天打卡', group: '自律稱號', check: (s) => s.habits.some(h => calcHabitStreak(h) >= 5) },
      { id: 't_weight_goal', tier: 'A', name: '體態掌控者', desc: '最新體重進入目標 ±0.5 kg 區間', group: '自律稱號', check: (s) => isWeightGoalReached(s) },
      { id: 't_workout_bal', tier: 'A', name: '全能鍛鍊者', desc: '近 7 天訓練涵蓋 5 個以上大部位', group: '自律稱號', check: (s) => getRecent7WorkoutGroupSet(s).size >= 5 },
      { id: 't_budget_keep', tier: 'A', name: '預算守門員', desc: '單月記帳滿 15 天且守住月預算', group: '自律稱號', check: (s) => getBudgetKeptMonthsCount(s) >= 1 },
      { id: 't_rush1',    tier: 'A',   name: '試煉挑戰者',   desc: '每週 Boss Rush 突破 T1', group: '試煉稱號', check: (s) => Math.max((s.game.bossRush && s.game.bossRush.bestTier) || 0, (s.game.bossRush && s.game.bossRush.allTimeBestTier) || 0) >= 1 },
      // === S 史詩 ===
      { id: 't_stg500',   tier: 'S',   name: '修羅覺醒者',   desc: '推進至第 500 關（解鎖 SR 裝）', group: '關卡稱號', check: (s) => s.game.maxStage >= 500 },
      { id: 't_stg1000',  tier: 'S',   name: '千關深淵霸主', desc: '推進至第 1,000 關', group: '關卡稱號', check: (s) => s.game.maxStage >= 1000 },
      { id: 't_art15',    tier: 'S',   name: '聖物蒐藏家',   desc: '累計解鎖 15 件遠古聖物', group: '收藏稱號', check: (s) => Object.values(s.game.artifacts || {}).filter(v => v > 0).length >= 15 },
      { id: 't_asc1',     tier: 'S',   name: '星界喚靈師',   desc: '任一英雄完成星界覺醒 ★1', group: '養成稱號', check: (s) => Object.values(s.game.heroAscension || {}).some(v => v >= 1) },
      { id: 't_quad21',   tier: 'S',   name: '自律行者',     desc: '四大連勝總同步達 21 天', group: '自律稱號', check: () => (typeof calcQuadResonance === 'function' ? calcQuadResonance().totalSyncedDays : 0) >= 21 },
      // === SSR 神話 ===
      { id: 't_stg2000',  tier: 'SSR', name: '星界武神',     desc: '推進至第 2,000 關（SSR 機率加碼）', group: '關卡稱號', check: (s) => s.game.maxStage >= 2000 },
      { id: 't_stg5000',  tier: 'SSR', name: '五千關半神',   desc: '推進至第 5,000 關', group: '關卡稱號', check: (s) => s.game.maxStage >= 5000 },
      { id: 't_stg10k',   tier: 'SSR', name: '萬關永恆神話', desc: '推進至第 10,000 關傳奇境界', group: '關卡稱號', check: (s) => s.game.maxStage >= 10000 },
      { id: 't_art30',    tier: 'SSR', name: '聖物大宗師',   desc: '集滿全部 30 件遠古聖物', group: '收藏稱號', check: (s) => Object.values(s.game.artifacts || {}).filter(v => v > 0).length >= 30 },
      { id: 't_rush5',    tier: 'SSR', name: '終焉征服者',   desc: '每週 Boss Rush 突破 T5', group: '試煉稱號', check: (s) => Math.max((s.game.bossRush && s.game.bossRush.bestTier) || 0, (s.game.bossRush && s.game.bossRush.allTimeBestTier) || 0) >= 5 },
      { id: 't_rush_ex1', tier: 'SSR', name: '破界試煉者',   desc: '每週 Boss Rush 突破 EX-1 破界階', group: '試煉稱號', check: (s) => Math.max((s.game.bossRush && s.game.bossRush.bestTier) || 0, (s.game.bossRush && s.game.bossRush.allTimeBestTier) || 0) >= 6 },
      { id: 't_rush_ex5', tier: 'SSR', name: '奇點終焉者',   desc: '每週 Boss Rush 突破 EX-5 破界階', group: '試煉稱號', check: (s) => Math.max((s.game.bossRush && s.game.bossRush.bestTier) || 0, (s.game.bossRush && s.game.bossRush.allTimeBestTier) || 0) >= 10 }
    ];


    const ACH_TIER_STYLES = [
      { label: '銅階', cls: 'bg-amber-900/40 border-amber-700/60 text-amber-300' },
      { label: '銀階', cls: 'bg-slate-600/35 border-slate-400/60 text-slate-200' },
      { label: '金階', cls: 'bg-amber-500/20 border-amber-400/70 text-amber-200' },
      { label: '賽博', cls: 'bg-cyan-500/20 border-cyan-400/75 text-cyan-200' }
    ];
    const ACHIEVEMENTS_CATALOG = [
      // 賽博戰場 (dmg)
      { id: 'ach_stage', cat: '賽博戰場', bonusType: 'dmg', name: '深淵突破', unit: '關',
        desc: '推進最高關卡紀錄',
        progress: (s) => s.game.maxStage || 1,
        tiers: [
          { target: 100, chests: 1, relics: 20 },
          { target: 500, chests: 2, relics: 80 },
          { target: 2000, chests: 3, relics: 250 },
          { target: 7000, chests: 5, relics: 1000 }
        ]
      },
      { id: 'ach_kills', cat: '賽博戰場', bonusType: 'dmg', name: '連斬狂徒', unit: '殺',
        desc: '累計擊敗賽博怪物',
        progress: (s) => s.game.totalKills || 0,
        tiers: [
          { target: 500, chests: 1, relics: 10 },
          { target: 5000, chests: 2, relics: 50 },
          { target: 50000, chests: 3, relics: 200 },
          { target: 200000, chests: 5, relics: 600 }
        ]
      },
      { id: 'ach_prestige', cat: '賽博戰場', bonusType: 'dmg', name: '輪迴老將', unit: '次',
        desc: '累計完成轉生次數',
        progress: (s) => s.game.prestiges || 0,
        tiers: [
          { target: 1, chests: 1, sp: 1 },
          { target: 5, chests: 2, sp: 2 },
          { target: 15, chests: 3, sp: 4 },
          { target: 30, chests: 4, sp: 6 }
        ]
      },
      { id: 'ach_ascend', cat: '賽博戰場', bonusType: 'dmg', name: '軍團覺醒', unit: '★',
        desc: '所有英雄累計星界覺醒總星數',
        progress: (s) => Object.values(s.game.heroAscension || {}).reduce((a, b) => a + (Number(b) || 0), 0),
        tiers: [
          { target: 1, chests: 1, relics: 100 },
          { target: 10, chests: 2, relics: 400 },
          { target: 30, chests: 3, relics: 1200 },
          { target: 60, chests: 5, relics: 3000 }
        ]
      },
      // 收藏與養成 (gold)
      { id: 'ach_equip', cat: '收藏與養成', bonusType: 'gold', name: '軍火庫收藏家', unit: '件',
        desc: '累計解鎖裝備件數',
        progress: (s) => Object.values(s.game.ownedEquip || {}).filter(v => v > 0).length,
        tiers: [
          { target: 10, chests: 1, relics: 20 },
          { target: 30, chests: 2, relics: 60 },
          { target: 60, chests: 3, relics: 180 },
          { target: 100, chests: 5, relics: 500 }
        ]
      },
      { id: 'ach_artifacts', cat: '收藏與養成', bonusType: 'gold', name: '遠古考古', unit: '個',
        desc: '累計解鎖聖物數量',
        progress: (s) => Object.values(s.game.artifacts || {}).filter(v => v > 0).length,
        tiers: [
          { target: 4, chests: 1, relics: 30 },
          { target: 12, chests: 2, relics: 100 },
          { target: 18, chests: 3, relics: 300 },
          { target: 24, chests: 5, relics: 800 }
        ]
      },
      { id: 'ach_samurai_lv', cat: '收藏與養成', bonusType: 'gold', name: '武士修煉', unit: '級',
        desc: '提升武士等級',
        progress: (s) => s.game.samuraiLv || 1,
        tiers: [
          { target: 100, chests: 1, relics: 30 },
          { target: 500, chests: 2, relics: 120 },
          { target: 1000, chests: 4, relics: 400 }
        ]
      },
      { id: 'ach_sp', cat: '收藏與養成', bonusType: 'gold', name: '天賦大師', unit: 'SP',
        desc: '累計獲得天賦點 (SP)',
        progress: (s) => s.game.skillPointsEarned || 0,
        tiers: [
          { target: 10, chests: 1, relics: 20 },
          { target: 50, chests: 2, relics: 80 },
          { target: 150, chests: 3, relics: 250 },
          { target: 300, chests: 5, relics: 600 }
        ]
      },
      // 習慣與健康 (dmg)
      { id: 'ach_habit_streak', cat: '習慣與健康', bonusType: 'dmg', name: '鐵打習慣', unit: '天',
        desc: '任一習慣達成最高連續打卡天數',
        progress: (s) => (s.habits || []).reduce((m, h) => Math.max(m, calcHabitStreak(h)), 0),
        tiers: [
          { target: 3, ap: 2, chests: 1 },
          { target: 7, ap: 3, chests: 2 },
          { target: 21, ap: 5, chests: 3 },
          { target: 45, ap: 8, chests: 5 }
        ]
      },
      { id: 'ach_water', cat: '習慣與健康', bonusType: 'dmg', name: '飲水達人', unit: '天',
        desc: '累計達成每日飲水目標天數',
        progress: (s) => {
          const goal = (s.settings && s.settings.waterGoal) || 2000;
          return Object.values(s.waterLogs || {}).filter(v => Number(v) >= goal).length;
        },
        tiers: [
          { target: 3, ap: 2, chests: 1 },
          { target: 10, ap: 3, chests: 2 },
          { target: 30, ap: 5, chests: 3 },
          { target: 60, ap: 8, chests: 5 }
        ]
      },
      { id: 'ach_workout', cat: '習慣與健康', bonusType: 'dmg', name: '訓練狂人', unit: '次',
        desc: '累計完成運動紀錄次數',
        progress: (s) => (s.workouts || []).length,
        tiers: [
          { target: 5, ap: 2, chests: 1 },
          { target: 15, ap: 3, chests: 2, relics: 15 },
          { target: 35, ap: 5, chests: 4, relics: 40 },
          { target: 60, ap: 8, chests: 6, relics: 100 }
        ]
      },
      { id: 'ach_workout_balance', cat: '習慣與健康', bonusType: 'dmg', name: '部位均衡者', unit: '大部位',
        desc: '近 7 天運動涵蓋的不重複大分類部位數',
        progress: (s) => getRecent7WorkoutGroupSet(s).size,
        tiers: [
          { target: 2, ap: 2, chests: 1 },
          { target: 3, ap: 3, chests: 2 },
          { target: 5, ap: 5, chests: 3 },
          { target: 7, ap: 8, chests: 5 }
        ]
      },
      { id: 'ach_weight_logs', cat: '習慣與健康', bonusType: 'dmg', name: '體態紀錄家', unit: '天',
        desc: '累計完成體重追蹤天數',
        progress: (s) => new Set((s.weights || []).map(w => w.date)).size,
        tiers: [
          { target: 3, ap: 2, chests: 1 },
          { target: 10, ap: 3, chests: 2 },
          { target: 30, ap: 5, chests: 3 },
          { target: 60, ap: 8, chests: 5 }
        ]
      },
      { id: 'ach_journal', cat: '習慣與健康', bonusType: 'dmg', name: '自我復盤', unit: '篇',
        desc: '累計撰寫每日日記篇數',
        progress: (s) => (s.journals || []).length,
        tiers: [
          { target: 3, ap: 2, chests: 1 },
          { target: 10, ap: 3, chests: 2 },
          { target: 30, ap: 5, chests: 3 },
          { target: 60, ap: 8, chests: 5 }
        ]
      },
      // 理財與自律 (gold) — 已依需求移除「零消費忍者」
      { id: 'ach_tx', cat: '理財與自律', bonusType: 'gold', name: '帳本守門人', unit: '筆',
        desc: '累計完成收支記帳筆數',
        progress: (s) => (s.transactions || []).length,
        tiers: [
          { target: 10, ap: 2, chests: 1 },
          { target: 30, ap: 3, chests: 2 },
          { target: 80, ap: 5, chests: 3 },
          { target: 150, ap: 8, chests: 5 }
        ]
      },
      { id: 'ach_cooling', cat: '理財與自律', bonusType: 'gold', name: '冷卻戰神', unit: '件',
        desc: '48H 冷卻區成功忍住不買件數',
        progress: (s) => (s.coolingItems || []).filter(x => x && x.status === 'abandoned').length,
        tiers: [
          { target: 2, ap: 2, chests: 1 },
          { target: 5, ap: 3, chests: 2 },
          { target: 12, ap: 5, chests: 3 },
          { target: 25, ap: 8, chests: 5 }
        ]
      },
      { id: 'ach_budget_keep', cat: '理財與自律', bonusType: 'gold', name: '預算守門員', unit: '月',
        desc: '單月記帳滿 15 天且支出不超過月預算上限',
        progress: (s) => getBudgetKeptMonthsCount(s),
        tiers: [
          { target: 1, ap: 2, chests: 2 },
          { target: 2, ap: 4, chests: 3 },
          { target: 4, ap: 6, chests: 5 },
          { target: 6, ap: 10, chests: 8 }
        ]
      },
      { id: 'ach_allclear', cat: '理財與自律', bonusType: 'gold', name: '全能自律', unit: '天',
        desc: '總覽「每日全清」累計達標天數',
        progress: (s) => Object.keys(s.dailyAllClearedApClaimed || {}).length,
        tiers: [
          { target: 3, ap: 2, chests: 2 },
          { target: 10, ap: 4, chests: 3 },
          { target: 21, ap: 6, chests: 4 },
          { target: 45, ap: 10, chests: 6 }
        ]
      }
    ];

    // 10 Vector Cyberpunk Monsters + 5 Rotating Big Bosses (every 10 stages) — Zero shadowBlur!
    const MONSTERS = [
      { id: 'm_hound',   name: '疾行獵犬機兵',   c1: '#0F172A', c2: '#334155', accent: '#22D3EE', eye: '#F43F5E', glow: 'rgba(34,211,238,0.26)' },
      { id: 'm_jelly',   name: '浮游電漿水母',   c1: '#1E1B4B', c2: '#4F46E5', accent: '#E879F9', eye: '#67E8F9', glow: 'rgba(168,85,247,0.28)' },
      { id: 'm_drone',   name: '雙刃刺客無人機', c1: '#0F172A', c2: '#1E293B', accent: '#38BDF8', eye: '#FB7185', glow: 'rgba(56,189,248,0.26)' },
      { id: 'm_orb',     name: '高壓電磁球核',   c1: '#1E293B', c2: '#0E7490', accent: '#FACC15', eye: '#67E8F9', glow: 'rgba(250,204,21,0.26)' },
      { id: 'm_wraith',  name: '數據幽鬼',       c1: '#1E1B4B', c2: '#581C87', accent: '#C084FC', eye: '#22D3EE', glow: 'rgba(192,132,252,0.28)' },
      { id: 'm_bone',    name: '裝甲骨武者',     c1: '#1E293B', c2: '#CBD5E1', accent: '#A855F7', eye: '#38BDF8', glow: 'rgba(168,85,247,0.26)' },
      { id: 'm_eye',     name: '虛空蝕眼',       c1: '#18050A', c2: '#4C0519', accent: '#F43F5E', eye: '#FBBF24', glow: 'rgba(244,63,94,0.30)' },
      { id: 'm_garg',    name: '紫電蝠翼石像',   c1: '#1E1B4B', c2: '#4C1D95', accent: '#F472B6', eye: '#FACC15', glow: 'rgba(232,121,249,0.28)' },
      { id: 'm_golem',   name: '重盾防衛巨像',   c1: '#0F172A', c2: '#475569', accent: '#34D399', eye: '#67E8F9', glow: 'rgba(52,211,153,0.26)' },
      { id: 'm_spider',  name: '熔核蜘蛛坦克',   c1: '#1C1917', c2: '#44403C', accent: '#FB923C', eye: '#FACC15', glow: 'rgba(251,146,60,0.30)' }
    ];

    const BIG_BOSSES = [
      { id: 'b_dragon',  isBigBoss: true, name: '星界暗黑機龍', c1: '#090D16', c2: '#4C1D95', accent: '#A855F7', accent2: '#22D3EE', eye: '#F43F5E', glow: 'rgba(168,85,247,0.38)' },
      { id: 'b_exec',    isBigBoss: true, name: '猩紅處刑機神', c1: '#18050A', c2: '#7F1D1D', accent: '#FB7185', accent2: '#FACC15', eye: '#FFFFFF', glow: 'rgba(244,63,94,0.40)' },
      { id: 'b_carrier', isBigBoss: true, name: '量子天啟母艦', c1: '#0F172A', c2: '#1E3A8A', accent: '#38BDF8', accent2: '#67E8F9', eye: '#FBBF24', glow: 'rgba(56,189,248,0.38)' },
      { id: 'b_serpent', isBigBoss: true, name: '深淵百足巨蟒', c1: '#0B1320', c2: '#065F46', accent: '#34D399', accent2: '#A855F7', eye: '#F43F5E', glow: 'rgba(52,211,153,0.36)' },
      { id: 'b_core',    isBigBoss: true, name: '零號奇點核心', c1: '#0A0618', c2: '#312E81', accent: '#FBBF24', accent2: '#E879F9', eye: '#FFFFFF', glow: 'rgba(251,191,36,0.40)' }
    ];

    function getStageMonsterObj(stage, boss) {
      if (boss && stage % 10 === 0) {
        const bIdx = Math.max(0, Math.floor(stage / 10) - 1) % BIG_BOSSES.length;
        return BIG_BOSSES[bIdx];
      }
      return MONSTERS[Math.max(0, stage - 1) % MONSTERS.length];
    }

    // Procedural High-Contrast Silhouette Cyber Monster Renderer (0 shadowBlur, smooth 60fps!)
    function drawCyberMonster(ctx, obj, cx, cy, sz, now, isBoss, isHit, spawnAnim = 0, recoil = 0) {
      const r = sz * 0.5;
      const c1 = isHit ? '#1E293B' : '#050814';
      const c2 = isHit ? '#E2E8F0' : (obj.c1 || '#0F172A');
      const ac = isHit ? '#FFFFFF' : (obj.accent || '#22D3EE');
      const ac2 = isHit ? '#67E8F9' : (obj.accent2 || '#F43F5E');
      const eye = isHit ? '#FFFFFF' : (obj.eye || '#FFFFFF');
      const id = obj.id || 'm_drone';

      ctx.save();
      ctx.translate(cx, cy);

      // Teleport materialize vertical laser beam on spawn
      if (spawnAnim > 0.03) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = spawnAnim * 0.72;
        ctx.fillStyle = obj.accent || '#22D3EE';
        const bw = r * (0.18 + spawnAnim * 0.85);
        ctx.fillRect(-bw * 0.5, -r * 2.4, bw, r * 3.5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-bw * 0.16, -r * 2.4, bw * 0.32, r * 3.5);
        ctx.restore();
      }

      // Dynamic breathing + impact squash & knockback lean + spawn stretch
      const breath = 1 + Math.sin(now * (isBoss ? 2.8 : 4.2)) * 0.032;
      const recoilLean = recoil > 0.4 ? Math.min(0.24, recoil * 0.013) : 0;
      const hitSquash = isHit ? 0.11 : 0;
      const sxScale = (1 / breath - hitSquash) * (1 - spawnAnim * 0.72);
      const syScale = (breath + hitSquash * 0.9) * (1 + spawnAnim * 0.48);
      if (recoilLean > 0) ctx.rotate(recoilLean);
      ctx.scale(Math.max(0.14, sxScale), syScale);

      // Helper for sharp Katana ZERO silhouette polygons with crisp neon rim
      const poly = (pts, fill, stroke, lw = 1.7) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = isHit ? lw + 0.6 : lw; ctx.stroke(); }
      };

      if (id === 'm_hound') {
        // Legs animated gallop
        const legS = Math.sin(now * 9) * r * 0.16;
        ctx.strokeStyle = ac; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r*0.42, r*0.18); ctx.lineTo(-r*0.52 + legS, r*0.72);
        ctx.moveTo(-r*0.18, r*0.2);  ctx.lineTo(-r*0.1 - legS, r*0.72);
        ctx.moveTo(r*0.25, r*0.2);   ctx.lineTo(r*0.35 + legS, r*0.72);
        ctx.moveTo(r*0.48, r*0.15);  ctx.lineTo(r*0.62 - legS, r*0.68);
        ctx.stroke();
        // Tail blade
        poly([[r*0.52, -r*0.05], [r*0.95, -r*0.48 + legS*0.4], [r*0.78, -r*0.02]], ac, '#090D16', 1.2);
        // Body
        poly([[-r*0.55, r*0.18], [-r*0.32, -r*0.24], [r*0.42, -r*0.2], [r*0.62, r*0.05], [r*0.46, r*0.28], [-r*0.4, r*0.3]], c2, ac, 1.8);
        // Head facing left toward samurai
        poly([[-r*0.85, -r*0.02], [-r*0.45, -r*0.38], [-r*0.18, -r*0.18], [-r*0.32, r*0.12], [-r*0.72, r*0.1]], c1, ac, 1.8);
        // Glowing jaw & eye visor
        ctx.fillStyle = eye; ctx.fillRect(-r*0.66, -r*0.18, r*0.22, r*0.1);
        ctx.strokeStyle = ac; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-r*0.28, -r*0.25); ctx.lineTo(r*0.34, -r*0.22); ctx.stroke();
      } else if (id === 'm_jelly') {
        // Waving plasma tentacles
        for (let i = -2; i <= 2; i++) {
          const tx = i * r * 0.22;
          const sway = Math.sin(now * 5.2 + i * 1.1) * r * 0.16;
          ctx.strokeStyle = i % 2 === 0 ? ac : '#818CF8';
          ctx.lineWidth = i === 0 ? 3.2 : 2.2;
          ctx.beginPath();
          ctx.moveTo(tx, r * 0.08);
          ctx.quadraticCurveTo(tx + sway, r * 0.42, tx - sway * 0.7, r * 0.82);
          ctx.stroke();
        }
        // Translucent bell dome
        ctx.beginPath();
        ctx.arc(0, r * 0.02, r * 0.68, Math.PI, 0, false);
        ctx.quadraticCurveTo(r * 0.35, r * 0.2, 0, r * 0.12);
        ctx.quadraticCurveTo(-r * 0.35, r * 0.2, -r * 0.68, r * 0.02);
        ctx.closePath();
        const dg = ctx.createLinearGradient(0, -r*0.65, 0, r*0.2);
        dg.addColorStop(0, ac); dg.addColorStop(0.65, c2); dg.addColorStop(1, c1);
        ctx.fillStyle = dg; ctx.fill();
        ctx.strokeStyle = eye; ctx.lineWidth = 1.6; ctx.stroke();
        // Inner core eyes
        ctx.fillStyle = eye;
        ctx.beginPath(); ctx.arc(-r*0.2, -r*0.18, r*0.1, 0, Math.PI*2); ctx.arc(r*0.2, -r*0.18, r*0.1, 0, Math.PI*2); ctx.fill();
      } else if (id === 'm_drone') {
        // Spinning twin rotor blades
        const spin = Math.cos(now * 16) * r * 0.42;
        ctx.strokeStyle = ac; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-r*0.62 - spin, -r*0.58); ctx.lineTo(-r*0.62 + spin, -r*0.58);
        ctx.moveTo(r*0.62 - spin, -r*0.58);  ctx.lineTo(r*0.62 + spin, -r*0.58);
        ctx.stroke();
        ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r*0.62, -r*0.58); ctx.lineTo(-r*0.42, -r*0.2);
        ctx.moveTo(r*0.62, -r*0.58);  ctx.lineTo(r*0.42, -r*0.2);
        ctx.stroke();
        // Lower twin energy blades
        poly([[-r*0.78, r*0.1], [-r*0.35, r*0.02], [-r*0.48, r*0.48]], ac, c1, 1.2);
        poly([[r*0.78, r*0.1], [r*0.35, r*0.02], [r*0.48, r*0.48]], ac, c1, 1.2);
        // Hex hull
        poly([[0, -r*0.42], [r*0.54, -r*0.16], [r*0.44, r*0.3], [0, r*0.45], [-r*0.44, r*0.3], [-r*0.54, -r*0.16]], c2, ac, 1.8);
        // Scanner eye
        ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(-r*0.1, 0, r*0.3, r*0.16, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(-r*0.14 + Math.sin(now*6)*r*0.08, 0, r*0.09, 0, Math.PI*2); ctx.fill();
      } else if (id === 'm_orb') {
        // Orbiting tilted electromagnetic rings
        ctx.save();
        ctx.rotate(now * 2.2);
        ctx.strokeStyle = ac; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 0, r*0.86, r*0.28, 0.35, 0, Math.PI*2); ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.rotate(-now * 1.8);
        ctx.strokeStyle = eye; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, r*0.78, r*0.26, -0.6, 0, Math.PI*2); ctx.stroke();
        ctx.restore();
        // Sphere core
        const og = ctx.createRadialGradient(-r*0.12, -r*0.14, r*0.06, 0, 0, r*0.52);
        og.addColorStop(0, '#FFFFFF'); og.addColorStop(0.35, eye); og.addColorStop(0.75, c2); og.addColorStop(1, c1);
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(0, 0, r*0.48, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = ac; ctx.lineWidth = 2; ctx.stroke();
      } else if (id === 'm_wraith') {
        // Glitching cloak tails
        const gw = Math.sin(now * 6) * r * 0.1;
        poly([[0, -r*0.78], [r*0.52, -r*0.22], [r*0.64, r*0.68], [r*0.22, r*0.44 + gw], [0, r*0.82 - gw], [-r*0.26, r*0.46 - gw], [-r*0.64, r*0.66], [-r*0.52, -r*0.22]], c2, ac, 1.8);
        // Inner dark hood
        poly([[-r*0.28, -r*0.42], [r*0.28, -r*0.42], [r*0.34, r*0.08], [0, r*0.2], [-r*0.34, r*0.08]], c1, null);
        // Glowing eyes
        ctx.fillStyle = eye;
        poly([[-r*0.22, -r*0.16], [-r*0.06, -r*0.12], [-r*0.16, -r*0.04]], eye, null);
        poly([[r*0.22, -r*0.16], [r*0.06, -r*0.12], [r*0.16, -r*0.04]], eye, null);
        // Floating neon data fragments
        for (let i = 0; i < 3; i++) {
          const ang = now * 2.5 + i * 2.1;
          ctx.fillStyle = i === 0 ? eye : ac;
          ctx.fillRect(Math.cos(ang)*r*0.72 - 3, Math.sin(ang)*r*0.42 - 3, 6, 6);
        }
      } else if (id === 'm_bone') {
        // Cyber skeleton warrior with neon katana
        // Shoulder pauldrons
        poly([[-r*0.62, -r*0.08], [-r*0.22, -r*0.22], [-r*0.25, r*0.18], [-r*0.58, r*0.15]], ac, c1, 1.4);
        poly([[r*0.62, -r*0.08], [r*0.22, -r*0.22], [r*0.25, r*0.18], [r*0.58, r*0.15]], ac, c1, 1.4);
        // Torso ribs
        poly([[-r*0.3, -r*0.15], [r*0.3, -r*0.15], [r*0.2, r*0.55], [-r*0.2, r*0.55]], c1, c2, 1.6);
        for (let y = 0; y < 3; y++) {
          ctx.strokeStyle = c2; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-r*0.22, r*(0.02 + y*0.16)); ctx.lineTo(r*0.22, r*(0.02 + y*0.16)); ctx.stroke();
        }
        // Skull + cyber visor
        poly([[-r*0.28, -r*0.72], [r*0.28, -r*0.72], [r*0.32, -r*0.24], [r*0.16, -r*0.1], [-r*0.16, -r*0.1], [-r*0.32, -r*0.24]], c2, c1, 1.6);
        ctx.fillStyle = eye; ctx.fillRect(-r*0.28, -r*0.48, r*0.56, r*0.14);
        // Energy blade held on left side
        const sw = Math.sin(now * 4) * 0.14;
        ctx.save(); ctx.translate(-r*0.52, r*0.1); ctx.rotate(-0.5 + sw);
        poly([[-3, -r*0.78], [4, -r*0.62], [3, r*0.2], [-3, r*0.2]], eye, ac, 1.2);
        ctx.restore();
      } else if (id === 'm_eye') {
        // Mechanical void eye with floating claws
        for (let i = 0; i < 4; i++) {
          const a = now * 1.4 + i * Math.PI / 2;
          const x = Math.cos(a) * r * 0.78, y = Math.sin(a) * r * 0.56;
          ctx.fillStyle = ac;
          ctx.beginPath(); ctx.arc(x, y, r * 0.11, 0, Math.PI * 2); ctx.fill();
        }
        // Outer shell
        ctx.fillStyle = c2; ctx.strokeStyle = ac; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r * 0.48, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Dark sclera
        ctx.fillStyle = c1;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.54, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
        // Glowing iris & slit pupil
        ctx.fillStyle = ac;
        ctx.beginPath(); ctx.arc(-r*0.08 + Math.sin(now*3.5)*r*0.1, 0, r*0.24, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = eye;
        ctx.beginPath(); ctx.ellipse(-r*0.08 + Math.sin(now*3.5)*r*0.1, 0, r*0.06, r*0.2, 0, 0, Math.PI*2); ctx.fill();
      } else if (id === 'm_garg') {
        // Flapping bat wings
        const flap = Math.sin(now * 6.5) * r * 0.25;
        poly([[-r*0.2, -r*0.1], [-r*0.95, -r*0.58 + flap], [-r*0.86, r*0.18 + flap*0.4], [-r*0.35, r*0.18]], c2, ac, 1.5);
        poly([[r*0.2, -r*0.1], [r*0.95, -r*0.58 + flap], [r*0.86, r*0.18 + flap*0.4], [r*0.35, r*0.18]], c2, ac, 1.5);
        // Body
        poly([[0, -r*0.58], [r*0.34, -r*0.22], [r*0.26, r*0.58], [0, r*0.36], [-r*0.26, r*0.58], [-r*0.34, -r*0.22]], c1, ac, 1.8);
        // Horns
        poly([[-r*0.2, -r*0.52], [-r*0.38, -r*0.92], [-r*0.06, -r*0.58]], ac, c1, 1.2);
        poly([[r*0.2, -r*0.52], [r*0.38, -r*0.92], [r*0.06, -r*0.58]], ac, c1, 1.2);
        // Eyes
        ctx.fillStyle = eye;
        ctx.fillRect(-r*0.18, -r*0.3, r*0.12, r*0.09);
        ctx.fillRect(r*0.06, -r*0.3, r*0.12, r*0.09);
      } else if (id === 'm_golem') {
        // Heavy shield defense golem
        // Heavy torso
        poly([[-r*0.58, -r*0.45], [r*0.58, -r*0.45], [r*0.48, r*0.48], [-r*0.48, r*0.48]], c2, ac, 2.2);
        // Legs
        ctx.fillStyle = c1;
        ctx.fillRect(-r*0.4, r*0.48, r*0.26, r*0.34);
        ctx.fillRect(r*0.14, r*0.48, r*0.26, r*0.34);
        // Head block + slit visor
        poly([[-r*0.26, -r*0.74], [r*0.26, -r*0.74], [r*0.3, -r*0.42], [-r*0.3, -r*0.42]], c1, ac, 1.8);
        ctx.fillStyle = eye; ctx.fillRect(-r*0.2, -r*0.62, r*0.4, r*0.1);
        // Giant front energy shield facing left
        poly([[-r*0.78, -r*0.34], [-r*0.34, -r*0.38], [-r*0.34, r*0.52], [-r*0.72, r*0.42]], c1, ac, 2.6);
        ctx.fillStyle = ac; ctx.fillRect(-r*0.62, -r*0.18, r*0.14, r*0.46);
      } else if (id === 'm_spider') {
        // Animated spider legs
        for (let side of [-1, 1]) {
          for (let j = 0; j < 3; j++) {
            const lift = Math.sin(now * 7 + j * 1.6 + side) * r * 0.1;
            ctx.strokeStyle = ac; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(side * r * 0.3, r * (-0.05 + j * 0.12));
            ctx.lineTo(side * r * (0.72 + j * 0.08), -r * 0.18 + lift);
            ctx.lineTo(side * r * (0.86 + j * 0.06), r * (0.62 + (j - 1) * 0.08));
            ctx.stroke();
          }
        }
        // Armored dome body
        poly([[-r*0.52, r*0.22], [-r*0.34, -r*0.42], [r*0.34, -r*0.42], [r*0.52, r*0.22], [r*0.32, r*0.42], [-r*0.32, r*0.42]], c2, ac, 2);
        // Glowing molten core
        ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(-r*0.14, -r*0.04, r*0.16, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = ac;  ctx.beginPath(); ctx.arc(-r*0.14, -r*0.04, r*0.08, 0, Math.PI*2); ctx.fill();
      } else if (id === 'b_dragon') {
        // BIG BOSS 1: 星界暗黑機龍 (flapping mecha wings + horned skull + chest core)
        const flap = Math.sin(now * 3.8) * r * 0.22;
        poly([[-r*0.2, -r*0.15], [-r*1.05, -r*0.78 + flap], [-r*0.92, -r*0.05 + flap*0.6], [-r*0.45, r*0.28]], c2, ac, 2.2);
        poly([[r*0.2, -r*0.15], [r*1.05, -r*0.78 + flap], [r*0.92, -r*0.05 + flap*0.6], [r*0.45, r*0.28]], c2, ac, 2.2);
        // Wing neon veins
        ctx.strokeStyle = ac2; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-r*0.3, -r*0.1); ctx.lineTo(-r*0.92, -r*0.6 + flap*0.9);
        ctx.moveTo(r*0.3, -r*0.1);  ctx.lineTo(r*0.92, -r*0.6 + flap*0.9);
        ctx.stroke();
        // Armored body
        poly([[0, -r*0.58], [r*0.46, -r*0.18], [r*0.38, r*0.72], [0, r*0.52], [-r*0.38, r*0.72], [-r*0.46, -r*0.18]], c1, ac, 2.4);
        // Crown horns
        poly([[-r*0.22, -r*0.52], [-r*0.56, -r*0.98], [-r*0.04, -r*0.62]], ac2, c1, 1.5);
        poly([[r*0.22, -r*0.52], [r*0.56, -r*0.98], [r*0.04, -r*0.62]], ac2, c1, 1.5);
        // Dragon eyes & glowing core
        ctx.fillStyle = eye;
        poly([[-r*0.28, -r*0.32], [-r*0.08, -r*0.24], [-r*0.2, -r*0.18]], eye, null);
        poly([[r*0.28, -r*0.32], [r*0.08, -r*0.24], [r*0.2, -r*0.18]], eye, null);
        ctx.fillStyle = ac2; ctx.beginPath(); ctx.arc(0, r*0.08, r*0.16, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, r*0.08, r*0.07, 0, Math.PI*2); ctx.fill();
      } else if (id === 'b_exec') {
        // BIG BOSS 2: 猩紅處刑機神 (twin colossal crimson blades + halo)
        ctx.strokeStyle = ac2; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -r*0.32, r*0.62, Math.PI*0.8, Math.PI*2.2); ctx.stroke();
        const sw = Math.sin(now * 3.4) * 0.12;
        ctx.save(); ctx.translate(-r*0.58, 0); ctx.rotate(-0.35 + sw);
        poly([[-r*0.12, -r*0.92], [r*0.12, -r*0.72], [r*0.1, r*0.55], [-r*0.1, r*0.55]], ac, ac2, 1.8);
        ctx.restore();
        ctx.save(); ctx.translate(r*0.58, 0); ctx.rotate(0.35 - sw);
        poly([[-r*0.12, -r*0.72], [r*0.12, -r*0.92], [r*0.1, r*0.55], [-r*0.1, r*0.55]], ac, ac2, 1.8);
        ctx.restore();
        poly([[-r*0.48, -r*0.32], [r*0.48, -r*0.32], [r*0.36, r*0.7], [-r*0.36, r*0.7]], c2, ac, 2.4);
        poly([[-r*0.26, -r*0.76], [r*0.26, -r*0.76], [r*0.32, -r*0.28], [-r*0.32, -r*0.28]], c1, ac2, 2);
        ctx.fillStyle = eye; ctx.fillRect(-r*0.22, -r*0.56, r*0.44, r*0.12);
      } else if (id === 'b_carrier') {
        // BIG BOSS 3: 量子天啟母艦 (hull + 4 orbiting funnel drones)
        for (let i = 0; i < 4; i++) {
          const ang = now * 1.9 + i * Math.PI / 2;
          const fx = Math.cos(ang) * r * 0.92, fy = Math.sin(ang) * r * 0.56;
          poly([[fx, fy-r*0.12], [fx+r*0.14, fy], [fx, fy+r*0.12], [fx-r*0.14, fy]], ac2, c1, 1.2);
        }
        poly([[-r*0.85, 0], [-r*0.42, -r*0.48], [r*0.58, -r*0.42], [r*0.88, 0], [r*0.58, r*0.42], [-r*0.42, r*0.48]], c2, ac, 2.4);
        poly([[-r*0.5, -r*0.2], [r*0.35, -r*0.2], [r*0.52, 0], [r*0.35, r*0.2], [-r*0.5, r*0.2]], c1, ac2, 1.8);
        ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(-r*0.22, 0, r*0.16, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(-r*0.22, 0, r*0.07, 0, Math.PI*2); ctx.fill();
      } else if (id === 'b_serpent') {
        // BIG BOSS 4: 深淵百足巨蟒 (undulating multi-segment neon body)
        for (let i = 5; i >= 0; i--) {
          const px = r * (-0.52 + i * 0.24);
          const py = Math.sin(now * 4.5 - i * 0.75) * r * 0.28 + (i === 0 ? -r*0.06 : i * r * 0.05);
          const sr = r * (0.38 - i * 0.042);
          ctx.fillStyle = i === 0 ? c1 : c2;
          ctx.strokeStyle = i % 2 === 0 ? ac : ac2;
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(px, py, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (i === 0) {
            ctx.fillStyle = eye;
            ctx.beginPath(); ctx.arc(px - sr*0.35, py - sr*0.2, sr*0.22, 0, Math.PI*2); ctx.fill();
            poly([[px - sr*0.8, py - sr*0.6], [px - sr*0.2, py - sr*1.25], [px + sr*0.1, py - sr*0.7]], ac2, c1, 1.2);
          }
        }
      } else {
        // BIG BOSS 5: 零號奇點核心 (counter-rotating runic rings + antimatter pupil)
        ctx.save(); ctx.rotate(now * 1.4);
        ctx.strokeStyle = ac; ctx.lineWidth = 2.6;
        ctx.strokeRect(-r*0.66, -r*0.66, r*1.32, r*1.32);
        ctx.restore();
        ctx.save(); ctx.rotate(-now * 1.9);
        ctx.strokeStyle = ac2; ctx.lineWidth = 2.4;
        ctx.strokeRect(-r*0.54, -r*0.54, r*1.08, r*1.08);
        ctx.restore();
        ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(0, 0, r*0.44, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = ac; ctx.lineWidth = 2.2; ctx.stroke();
        const pulse = 0.22 + Math.sin(now * 6) * 0.05;
        ctx.fillStyle = ac2; ctx.beginPath(); ctx.arc(0, 0, r*pulse, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(0, 0, r*pulse*0.48, 0, Math.PI*2); ctx.fill();
      }

      // Mini-boss crown horns accent when regular mob is promoted to stage Boss
      if (isBoss && !obj.isBigBoss) {
        poly([[-r*0.26, -r*0.62], [-r*0.46, -r*1.02], [-r*0.08, -r*0.7]], '#F43F5E', '#FFFFFF', 1.2);
        poly([[r*0.26, -r*0.62], [r*0.46, -r*1.02], [r*0.08, -r*0.7]], '#F43F5E', '#FFFFFF', 1.2);
      }

      // Sharp Katana ZERO diagonal impact glint (no muddy white circle!)
      if (isHit) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.42); ctx.lineTo(r * 0.72, r * 0.42);
        ctx.stroke();
        ctx.strokeStyle = obj.accent || '#22D3EE';
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.65, -r * 0.25); ctx.lineTo(r * 0.65, r * 0.52);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

