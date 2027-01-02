# LifeQuest OS — 專案交接與開發規範（AGENTS.md）

> 這個檔案是給 **Antigravity**（或任何 AI 開發代理人）直接讀取的專案總規則。將此檔放在 GitHub 倉庫根目錄（與 `index.html` 同層），即可無縫接手開發。

---

## 1. 專案總覽

- **專案名稱**：LifeQuest OS
- **目前正式版本**：**v6.83**（`2027-01-02`，Schema `v14`）
- **檔案架構**：單檔本地優先 HTML Web App（部署至 GitHub Pages 時檔名固定為 `index.html`，約 **1,812 KB / 30,130 行**）
- **語言與用語**：繁體中文（台灣慣用語）
- **主力裝置**：Samsung Galaxy Z Fold 7（摺疊單手／展開雙欄）與桌面瀏覽器
- **存檔方式**：純前端本地存檔（`localStorage` + `IndexedDB` 備援），不含任何後端伺服器或個人隱私資料
- **核心設計理念**：**聚焦「生活紀錄 → 使遊戲角色變強」**，讓現實自律與虛擬成長彼此強化。**絕不**因為沒做生活紀錄就硬鎖遊戲進度；生活紀錄是加速器，避免臃腫的 RPG 雜務，也不強迫一直盯著螢幕。
- **六階段長線推關架構（一年以上目標）**：
  - 新手期（Stage 1–100）：首次轉生門檻與基礎開荒
  - 前期（Stage 101–1,000）：Wave 1–2 聖物與裝備擴充，突破第 1,000 關解鎖深淵裂隙＆星界超限
  - 中期（Stage 1,001–3,000）：星界超限成長期，突破第 3,000 關解鎖 Wave 3 聖物與星界詞條重鑄
  - 後期・上（Stage 3,001–5,000）：詞條成型與深淵爬層，突破第 5,000 關解鎖聖物星界超頻
  - 後期・下（Stage 5,001–8,000）：聖物超頻與全獨立乘區爆發期
  - 大後期（Stage 8,001+）：12 個月以上長線推關與無上限深淵／∞ 核心推進

---

## 2. 開發鐵則（不可違反）

1. **【最高優先】資源調整必做跨系統平衡連動檢查**
   每次調整任何資源類數值（**金幣、聖物點、天賦點 SP、自律點 AP、寶箱** 等），必須**一併檢視所有相關連系統**是否出現連鎖失衡：
   - 消耗／升級／探索曲線
   - 裝備與套裝倍率
   - 技能樹與里程碑
   - 每週試煉王（Boss Rush）
   - 離線收益與轉生起始資源
   - 關卡解鎖門檻
   並在回覆中主動回報檢視結果。

2. **零劇透原則（No-Spoiler Rule）**
   - 玩家可見的 UI、系統指南（`guideSections`、`ROADMAP_STAGES`、`INFO_TIPS`）、以及 `CHANGELOG_ENTRIES` **禁止**寫出內部平衡公式、精確指數曲線或內部 ID。

3. **UI 與互動紅線**
   - **禁止**使用瀏覽器原生 `alert()`、`confirm()`、`prompt()`。
   - **禁止**隱藏主頁籤；未解鎖功能一律保留位置並套用 `.lq-locked` + `FEATURE_GATES`（**`codex` 指南與圖鑑自 v6.76 起永久開放不鎖定**）。
   - 主要紀錄列表（飲食、體重、運動、記帳明細、購物冷卻區、固定收支規則）統一使用 **`✎` 編輯按鈕＋編輯視窗底部兩段式刪除**，不要在列表列直接放外露 `✕` 刪除鈕。
   - 傳給 `colorizeStatText()` 的字串內**禁止**包含 HTML 標籤。
   - 啟動頁籤：新手教學完成或略過後預設開啟 **`dashboard`**（教學期間維持 **`battle`**）。
   - 記帳明細預設範圍：`今日`（`financeListScope = 'today'`）。
   - 裝備抽屜的 4 格單件換裝區（`單件裝備更換`）預設收合（已於 v6.76 移除舊第 4 步強制展開）。
   - 移除重複 DOM 元素時，務必對 `updateHUD()` 等寫入點加上 null guard。

4. **效能與戰鬥紅線**
   - **禁止**在 Canvas 每幀繪製中使用 `ctx.shadowBlur`（Z Fold 7 與行動裝置會嚴重掉幀）。
   - **保留**隱藏測試者入口 `secretTesterTap()`（包含 `修改最大關卡數`）。
   - **離線結算規則**：維持 `offMult` 乘在 `effDps` 上且忽略 `bossFailed`。
   - **星界覺醒規則（連續突破制）**：英雄上限提升至 **`HERO_MAX_LV = 6000`**（自 Lv.1000 起每滿 1,000 級無縫自動進階 ★1～★5、不重置等級、不遺失 8 階里程碑、每 +200 級設星界突破點），已與一鍵／自動開階無縫整合，並改採戰場同色光波＋輕量 Toast 通知（不彈阻塞視窗）。

---

## 3. 目前數值與系統現況（v6.83 快照）

### 萬關大後期數值管線打通、每轉奇點超熔、∞ 天賦重構與大數字防爆版（v6.83，Schema `v14`）
- **聖物星界高階共鳴與萬關轉生聖物點尾段**：
  - 保留 `getUpgradeArtifactCost` `1.38^lv` 費用曲線與 `Lv.≤60` 完全不變；對無上限聖物（`!(art.maxLv > 0)`）於 **`Lv.61+`** 啟用平滑指數共鳴：戰鬥／金幣／機能類 `1.022^(lv-60)`（共鳴上限 `1e60`），`art_18` 獨立限幅 `1.008^(lv-60)`（上限 `1e25`）防無限滾雪球；`calcArtifactEffectValue` 與 `_getArtSumMap` 封頂 `1e80`，`formatArtifactCurrentBonus` 於 `>=100` 自動轉 `fmtMultCompact(1 + val)`。
  - `calcPrestigeRelicsForStage` 於 **10,001+ 關**銜接平滑尾段 `1.0012^(stg-10000)`（`log10` 安全計算、雙層 `safeMulCap(..., 1e180)`，1–10,000 關零變動）。
- **奇點殿堂「每轉奇點超熔」與轉蛋彩蛋連動**：
  - 保留一次性 108 階常規階梯首破鑄造（`smeltTier` 永久保留，畢業後超熔產量額外 `×1.50`）；解除 `108 階 / 1e290` 硬鎖，歷史最高 `>= 10000` 即開啟每轉超熔（`prestigeSmeltCount` 隨 `executePrestige` 歸零，`STATE_MIGRATIONS` v12→v13 同步保留欄位）。
  - 條件：當局 `stage >= 10000`、`gold >= min(1e290, max(1e75, calcPrestigeStartGold(maxStage) * 1e4))`、每次 `✦ 150` 星塵（`SINGULARITY_OVERMELT_DUST`）；次數基礎 `3` 次／轉 → 25 階 `5` 次 → 200 階 `8` 次。單次產核 `floor(6 + max(0, log10(gold)-75)*0.16) * (ladderDone ? 1.5 : 1) * coreYieldMult`，提供 `超熔 1 次` 與 `一鍵全熔`（以壓縮前金幣計價後壓縮一次金庫）；`openPrestigeConfirm` 新增未用超熔提醒。
  - `rollOneAstralGachaPull` 萬關星金核彩蛋同步乘上 `getSingularitySummary().coreYieldMult`（`getAstralGachaSummary()` 仍嚴禁呼叫奇點以防循環依賴）。
- **4 顆 ∞ 無上限天賦獨立重構與快捷升級鈕（`getOverflowSkillMults`）**：
  - `sk_inf_sp`、`sk_d6`、`sk_inf_looter`、`sk_inf_ap` 維持原固定花費（SP 5／AP 3）與獨立鍵名，徹底脫離舊 `allDmg`/`gold`/`relicGain` 加法桶並改採平滑高次冪／階梯複利曲線（`sk_inf_sp`: `0.20, p=0.75, piv=25, cap 1e35`；`sk_d6`: `dmg 0.25/0.75/25`, `relic 0.15/0.65/30`；`sk_inf_looter`: `gold 0.25/0.65/25`, `relic 0.15/0.65/30`；`sk_inf_ap`: `dmg 0.12*lv * 1.028^min(lv,250) * tail`, `relic 0.10*lv * 1.022^min(lv,250) * tail`）。
  - 僅在 4 顆 `isOverflow` 卡片底部並列 **`+1 / +10 / MAX`** 快捷升級按鈕（`upgradeSkillNode(skId, mult)`）；同步補齊 `discoverNewArtifact`、`upgradeArtifact`、`upgradeSkillNode`、`resetSkillTree` 的 `invalidatePerfCaches()`。
- **武士 Lv.1000+ 自動開階細化與 `log10` 防溢位**：
  - `getNextMilestoneLv` 與 `getHighestAffordableMilestone` 將武士 Lv.1000+ 步進由 `500` 細化為 **`25` 級**（`maxJump = 2000`），保留每 500 級 `×5` 大爆發；`getSamuraiSlashDamage` base、`getSamuraiCost`、`sumSamuraiCostRange` 全面改採 `log10` 安全計算（`>= 1e304` 回傳 `Infinity` 不產生 `NaN`）。
- **全站大數字緊湊排版與防溢位強化**：
  - 戰場 4 格戰術條（`#battle-stat-gold`／`#battle-stat-crit-mult`）改用 `fmtMultCompact()` 並為全部 6 個讀數格補上 `min-w-0 truncate`；`openAllStatsModal` 的 `row()` 補齊 `gap-2`／`shrink-0`／`min-w-0 text-right break-words` 並統一大倍率緊湊格式（含 `infSkUI`、`bossDmg`、`iaidoLabelUI`、`lifeMult`、`apM`、`singS.arbitrageRelicMult`、`agUI.dustMult`、`maxMp/mpRegen`）；同步修正奇點殿堂、星界轉蛋晶片 `fmtEffect`、裝備頁 `lifeTotalMultUI`、頂部列 `#header-chests/#header-sp/#header-ap`、天賦／BUFF 來源／轉生確認視窗 SP・AP 顯示。

### 滿裝後無限轉蛋「星界秘寶轉蛋機」（v6.82，Schema `v14`）
- **定位與解鎖門檻**：全部 **100 件裝備皆達 Lv.10** 後自動晉升（`isAstralGachaUnlocked()`，轉生永久保留），**維持原掉箱數量與 `bonusChest +100%` 上限不動**；連抽途中剛好補滿 100/100 時自動停抽裝備並退還剩餘寶箱。**嚴格零直接傷害**（對齊奇點殿堂，全數為純經濟與跨系統機能加成）。
- **24 顆五階秘寶晶片＋無上限階梯碎片升星（`ASTRAL_GACHA_CHIPS`）**：
  - 稀有度：`R` 7（58.5%）／`SR` 6（28.0%）／`SSR` 5（10.5%）／`UR` 4（2.6%）／`EX` 2（0.4%），分屬 4 陣營（`wealth` 黃金財閥／`reincarnation` 輪迴聖殿／`voidforge` 虛空工坊／`discipline` 自律共鳴，各 6 顆）。
  - 成長曲線 `calcAstralChipEffectiveUnits(lv)`：1–10 線性 `1.0/★`、11–30 `0.55/★`、31+ 平滑根號尾段；EX 雙王牌：`ag_w_ex1`（金／聖／塵同步放大＋彩蛋機率／產量加成）與 `ag_v_ex1`（雙倍碎片回響最高 `50%`＋放大 4 陣營共鳴正向倍率上限 `×4.0`）。
  - 硬上限與漸近折扣地板：轉生 SP 倍率封頂 `×6.0`、聖物費最低 `50%`、裝備超限最低 `50%`、聖物超頻最低 `55%`、詞條重鑄最低 `12` 星塵、離線推關上限總比例夾限 `97%`、奇點換匯星塵總下限 `0.20`（`getAstralGachaSummary()` 採 `_cached` 快取，**絕不呼叫** `getSingularitySummary()` 防循環依賴）。
- **四軌獨立保底、歐氣彩蛋與天井自選商店**：
  - 保底：`10` 抽 SR+／`50` 抽 SSR+／`150` 抽 UR+／`400` 抽獨立 EX 硬保底（抽中 UR 不會誤清 EX 計數）。
  - 每抽必得 `+1` 枚天井幣＋（1,000+ 關）保留原滿池基礎星塵；`15%` 機率觸發動態聖物點暴擊（錨定 `maxStage` 轉生聖物點 `8%/15%/25%`）；`10,000+` 關 `2.5%` 機率開出 `1/2/3` 顆 🪙 星金核（均吃 EX 彩蛋強化）。
  - 天井商店（`openAstralSparkShopModal`，兩段式確認鈕）：`60` 幣指定陣營 SSR+ 箱（**固定 75% SSR / 25% UR，不含 EX**）、`150` 幣自選 UR、`400` 幣自選 EX。
- **UI、遷移與測試**：裝備抽屜滿池後無縫變身紫金「星界秘寶轉蛋機」（含 `單抽 / 10 連 / 全開` 與 `⚡ 跳過動畫` 持久化開關，保留 `#btn-open-chest`）；新增 TDZ 安全 `v13 -> v14` 遷移、`INFO_TIPS.astral_gacha`、`guideSections.endgame_astral_gacha`、`trig_astral_gacha_unlock`（贈 +10 寶箱）、總數值表摘要列、以及測試員面板「+100 裝備寶箱」與「裝備全滿 Lv.10」。

### 第 10,000 關「星界奇點殿堂（Singularity Vault）」（v6.81，Schema `v13`）
- **定位與解鎖門檻**：`maxStage >= 10000` 解鎖（`SINGULARITY_UNLOCK_STAGE`），轉生永久保留；戰場頂部「裂隙」旁 `#btn-singularity-vault` 與聖物抽屜 `#btn-artifact-singularity` 提供雙入口（未滿 10,000 關套用 `.lq-locked`）。**純經濟反哺設計：零直接傷害倍率**，裝備寶箱不納入換匯站（`openChests()` 維持原狀）。
- **金幣雙段壓縮提煉 → 永久通貨「🪙 星金核」（`state.game.singularity.cores`）**：
  - 常規階梯鑄造共 **108 階**（`1e75 → 1e289`，每階 `×100`），基礎產量 `2 + floor(tier/10)`；`smeltTier` 永久遞增杜絕轉生起始金幣重複刷階。
  - **封頂超熔**（108 階完成後開啟）：消耗 `✦ 250` 星塵，要求金幣 `>= 1e290` 並將當局金庫清空壓縮至 `min(floor(gold * 0.001), 1e287)`，基礎每日 `5` 次（跨日重置），每次基礎產出 `12` 星金核 × 核心產量倍率。
- **4 條無上限純經濟核心 ＋ 5 階純經濟／便利里程碑（`getSingularitySummary`）**：
  - `relic`（輪迴聖源，主吃星塵）：轉生聖物點獨立倍率 `(1 + 0.35*lv) * 1.06^min(lv,250) * 1.025^max(0,lv-250)`（上限 `1e40`）。
  - `sp`（神經算力，雙驅動）：轉生 SP 獨立倍率 `1 + 0.12*lv`（上限 `1e4`）＋ 換匯單次 SP 批產 `1 + floor(lv/8)`。
  - `gold`（奇點煉金，主吃星金核）：怪物金幣獨立倍率 `1.32^min(lv,500)`（上限 `1e60`）＋ 星金核產量 `1 + 0.08*lv`。
  - `arbitrage`（高維套利，雙驅動）：換匯聖物點 `1 + 0.15*lv` ＋ SP／AP 換匯星塵折扣 `max(0.25, 1/(1+0.04*lv))`。
  - 總等級里程碑：`10` 階轉生自動鑄金（`autoSmeltLadderOnPrestige`）／`25` 階超熔 `+3` 次／`50` 階週限 AP `+2`／`100` 階星金核產量 `×1.50`／`200` 階超熔再 `+4`（共 12）與週限 AP 再 `+3`（共 15）。
- **三軌防卡死高維換匯站（單屏雙分頁視窗 `openSingularityVaultModal`）**：
  - 通道 A：純星塵 `100` 直換動態聖物點（錨定最高關轉生聖物點 `8%` × 套利倍率，支援 `×1/×10/MAX`，夾限 `1e292`）。
  - 通道 B：星金核＋星塵精煉永久 SP（支援 `×1/×10`，雙通貨隨累計次數平滑遞增）。
  - 通道 C：星金核＋星塵兌換每週限量 AP（基礎 `10` 點／週，共用 `getIsoWeekKey()` 週一重置，僅需外掛引擎非休眠 `status !== 'dormant'`）。
- **Schema `v12 → v13` 與文案同步**：TDZ 安全遷移閉包無損補齊 `state.game.singularity`；同步 `openPrestigeConfirm` 鑄金預告／提醒、`openAllStatsModal`、`INFO_TIPS.singularity_vault`、`ROADMAP_STAGES`、`guideSections.endgame_singularity`、`statGroups`、`trig_singularity_10k`（+30 星塵）與 `CHANGELOG_ENTRIES` `v6.81`。

### 爬關節奏重校、速刷流派分化與動態離線推關上限（v6.80）
- **線上／離線統一 `0.20s` 最低擊殺間隔**：新增 `MONSTER_MIN_KILL_SEC = 0.20` 與 `monsterKillLock`（`spawnMonster()` 歸零、`onMonsterKilled()` 入口防呆並於生成後上鎖、`startIdleEngine()` 每 tick 以 `+(monsterKillLock - dt).toFixed(4)` 遞減並在歸零且 `monsterHp <= 0` 時結算，Boss 倒數新增 `monsterHp > 0` 保護）；完全不影響 Boss Rush、深淵裂隙與硬仗 Boss DPS；`checkOfflineEarnings()` 同步 `minKillSec = MONSTER_MIN_KILL_SEC`。
- **溢傷跳關上限 `15 → 30`（速刷流派分化，`getMaxStageSkipCap`）**：
  - 基礎上限由 `65` 下修至 **`15`**，硬封頂由 `120` 下修至 **`30`**。
  - 上限分配：`set_ssr_chrono`（時空織者）4pc **`+4`**、`set_sr_hunter`（破界獵殺者）4pc **`+2`**、`WARP_SURGE_SKIP_BY_TIER` `{ B: 1, A: 1, S: 1, SR: 2, SSR: 3 }`、`art_17` OC+5 **`+3`**、OC 6 件里程碑 **`+4`**。
- **收緊溢傷煞車門檻（線上／離線同步）**：目標關 Boss 血量門檻由 `<= effBossDps * 0.5` 收緊至 **`<= effBossDps * 0.1`**（需 0.1 秒內瞬殺才可溢傷跳過，約最後 ~200 關自然減速）。
- **動態離線單次推關上限（`getMaxOfflineAdvanceStages`）**：基礎改為 `max(2,000, floor(maxStage × 0.60))`，OC 30 件提升為 `max(3,000, floor(maxStage × 0.85))`；轉生起始金幣（`35% / OC 3 件 50%`）與自動開階維持不變。

### 高關卡效能全面優化（v6.79，零數值／平衡變動）
- **多層快取與即時失效（`invalidatePerfCaches` / `_getLifeCacheKey` / `_getCombatCacheKey` / `_cached`）**：
  - `getTodayStr()` 依秒快取；生活日期掃描類（`getDisciplineEngineHeat`、`calcWorkoutRestProtection`、`getHealthStreakBuffs`、`getTodayLifeActionCount`）改為依 `_getLifeCacheKey()` 快取（2,000ms TTL），聖物／天賦／裝備／詞條／套裝／里程碑／戰鬥公式改以 `_perfCacheEpoch` 與 `_getCombatCacheKey(nowMs)`（含主動技／生活 Buff／熱度狀態位元遮罩）快取；所有紀錄異動、裝備切換、升級、施法與切頁皆立即呼叫 `invalidatePerfCaches()` 失效。
  - `getArtSum`、`getSkillTreeSum`、`getEquipStatSum` 改以單次掃描 Map 快取；`getTopActiveHeroes` 快取完整排序列表後 `.slice(0, limit)`。
- **O(1) 等比級數成本加總（`sumSamuraiCostRange` / `sumHeroCostRange`）**：
  - `getHighestAffordableMilestone`、`getMilestoneTargetForBulk`、`calcBulkCost`（`MS` 與 `MAX` 二分搜尋）於大數段（`geo >= 1e14` 或 `n > 400`）改採 O(1) 等比公式，小數段維持逐級 `Math.round()` 累加確保與舊制零誤差。
- **HUD 節流、DOM Diff、頭像離線快取與 3D 怪物快取池**：
  - 移除 `performSamuraiSlash` 結尾冗餘的 `updateBattleHudLive()`；`updateBattleHudLive(forceFull)` 血條／MP 維持 100ms 寫入，DPS／升級鈕／徽章降頻至 300ms（手動操作傳 `true`）；`updateHUD(forceAch)` 成就掃描節流至 1,500ms；徽章與文字寫入皆加內容比對守衛；靜默自動開階改用 `saveStateThrottled()`。
  - `getBattleBox(cv)` 由 `renderBattleLoop` 同步快取尺寸避免 reflow；`renderHeroThumbnails()` 採 72×72 離線 canvas 快取；`Battle3DEngine` 新增 `monsterPool`（上限 30）複用一般怪與大 Boss 3D 模型（`detachCurrentMonster()` 切換 `.visible`，試煉王維持即時釋放）。

### 「雙星界詞條重鑄」×「聖物星界超頻 2.0」與大後期星塵經濟重整（v6.78，Schema `v12`）
- **3,000 關「雙星界詞條重鑄」（僅對 4 格戰鬥裝備生效，`EQUIP_AFFIX_POOL` / `EQUIP_TRAIT_POOL` / `COMBAT_AFFIX_RESONANCE_TIERS`）**：
  - 生活副槽維持星界超限（`★+1～+5`）＋主詞條＋收藏光環，免刷雙詞條；戰鬥 4 格直接開放 **槽 1（8 種純獨立乘區）** 與 **槽 2（8 種線上／離線等價流派異能：`斬神處決／星雷連鎖／星界回響／魔王粉碎／軍團齊射／黃金奇點／輪迴星核／空間躍遷`）** 雙獨立重鑄槽。
  - 數值乘上 `getEquipAffixScale(item) = TIER_MULT(B:1.0~SSR:1.5) * (1 + ovLv*0.20) * ocMs.affixScaleMult`，`getEquipAffixSummary()` 改為單件彼此獨立乘算不稀釋；雙軌保底 **`8` 抽 SR+ / `20` 抽 SSR**（`25` 星塵／次）；新增 **6 階 4 件戰鬥裝詞條共鳴**（`4 S+ → 8/8 SSR ×16.0` 全隊獨立終傷，金幣／聖物／離線同步增益）。
  - `trait_thunder` 傷害直接納入 `samuraiFinalMult`（線上僅播雷霆視覺特效，零雙算），`trait_execute` 線上殘血爆發／離線等價折算。
  - **超限重鑄單屏免滑動 UX**：改用單一 `#modal-panel` 捲動容器（移除內層 `max-h-[86vh]`）並於同裝備重繪時保留 `scrollTop`；頂部共鳴條預設收合（`equipForgeResonanceOpen` / `toggleEquipForgeResonance`）、滿階 `★+5` 併入裝備卡徽章並去除重複詞條標籤；雙詞條區改採槽 1／槽 2 分頁切換（`equipForgeActiveSlot` / `setEquipForgeActiveSlot`，待選對比期間鎖定不誤丟棄），原／新詞條雙欄並排對比，並支援一鍵 `keepAndRerollEquipAffixSlot`（SR/SSR 自動保護）。
- **5,000 關「聖物星界超頻 2.0」（`ARTIFACT_OC5_AWAKENINGS` / `ARTIFACT_OVERDRIVE_MILESTONES`）**：
  - 星塵大降約 75%（`[40, 75, 125, 195, 285]`，單件 `720` / 全 30 件 `21,600`），改以聖物點為主（`[1.5e6, 6e6, 2.5e7, 1e8, 4e8] * waveFactor`）。
  - 單件加速倍率 **`[1.00, 1.40, 2.00, 3.00, 4.50, 7.50]`**；全隊加權指數共鳴 **`1.022^總共鳴點`**（每階權重 `[0, 1, 3, 6, 11, 20]`，最高 600 點 ≈ `×4.68e5`）。
  - 全部 30 件皆有專屬 OC+5 覺醒（20 件封頂聖物同步擴容 `maxLv`，機能與 3 件生活聖物補齊常駐純戰鬥獨立終傷／聖物點底薪）。
  - **6 階已覺醒 OC+5 破規里程碑（`1/3/6/12/20/30` 件）**：1 件全隊 `×1.8` → 3 件聖物點 `×2.5`＋轉生星塵 `+25%`＋轉生起始金幣基準 `35%→50%` → 6 件全隊 `×2.0`＋星塵 `×1.5`＋跳關上限 `+4`（v6.80 調整） → 12 件全隊 `×2.5`＋雙詞條全局 `×1.5` → 20 件永久基礎戰力次方升維 `+0.03`（不吃熱度衰減） → 30 件全隊 `×12.0`＋離線上限提升至最高關 `85%`／至少 `3,000` 關（v6.80 調整）。
- **純遊戲虛空星塵經濟拓寬 & Schema `v11 -> v12` 遷移**：
  - 統一 `getTotalAbyssDustMult()`；新增 **`calcPrestigeDust(stage)`**（嚴格依當次實際 `stage >= 3000` 給星塵）、**Boss Rush `dustBase`**（`40/90/180/320/520`，`maxStage >= 1000` 生效，**`prestigeMult` 嚴格保持 `3/7/12/20/35`**）、深淵裂隙高層階梯加速（25+/60+ 層）與滿池寶箱動態星塵溢出。
  - 共用 `getMaxStageSkipCap()`（v6.80 調整為基礎 `15`＋速刷套裝＋空間躍遷＋`art_17` OC+5 `+3`＋OC 6 件 `+4`，封頂 `30` 關）與 `getMaxOfflineAdvanceStages()`（動態 `60%`/`85%`，底限 `2,000/3,000`），線上離線 100% 同步；`v11 -> v12` 遷移閉包（TDZ 安全）自動升級戰鬥裝舊詞條至新獨立乘區、退還生活裝舊詞條（`50` 星塵／件）及聖物超頻新舊星塵差額（`80/265/620/1225/2240`／件）。

### 「🌿 生活副裝備槽」全自動生效、三大戰鬥流派與全 25 套體檢重製（v6.77，Schema `v11`）
- **生活副裝備槽（`getLifeSubSlotItems` / `getBestOwnedLifeEquipSummary` / `getAllActiveEquipItems`）**：
  - 5 套生活套裝（`set_b_init` / `set_a_walker` / `set_s_iron` / `set_sr_will` / `set_ssr_eternal`）完全獨立於戰鬥 4 格，改由 4 個唯讀副槽自動掛載每部位最強持有生活裝（分數 `TIER_INFO.mult * (1 + 0.12*(lv-1)) * (1 + ovLv*0.20)`）。
  - `getEquipStatSum`、`getEquipOverlimitTeamMult`、`getEquipAffixSummary` 統一經 `getAllActiveEquipItems()` 以 `item.id` 去重計算，零雙算；`getActiveNamedSets()` 排除 `life` 類。
  - **5 套 2/4 件收藏永久疊加生效**（不需穿戴）：`set_b_init`（2pc 離線 +25% / 4pc 喝水習慣魔力 ×1.25）、`set_a_walker`（2pc 魔力上限與回魔 +25%＋每次打卡自律超載 +5 分鐘 / 4pc 連勝傷 +2%/天）、`set_s_iron`（2pc 額外掉箱 +10% / 4pc 當日 3 項紀錄後 `allDmgIndepMult ×1.6`）、`set_sr_will`（2pc 聖物 +30% / 4pc 動態聖物加成＋主動技 +10s）、`set_ssr_eternal`（2pc 生活獎勵 ×2 / 4pc 連勝傷 +5%/天＋每日首登 1 寶箱）。
  - 裝備抽屜頂部新增可展開翡翠綠光環卡（`lifeAuraExpanded`、`toggleLifeAuraPanel()`）；超限重鑄視窗移除常駐雙排切換網格，改為標題列 `⇄ 換件` 預設收合（`equipForgePickerOpen` / `toggleEquipForgePicker`）與滿階單行超限條，方便刷詞條免滑動；軍械庫與裝備圖鑑標註「🌿 自動生效中／副槽啟用中／收藏光環」。
- **三大戰鬥流派精簡與 Schema `v10 -> v11` 遷移**：
  - `EQUIP_PRESET_DEFS`、`#battle-preset-bar`（3 欄）、`#equip-presets-card`（保留 `infoTipBtn('equip_presets')`）、`computeBestEquipLoadout`、`openBestEquipModal`、`openEquipSlotModal`、`equipOwnedItem`、`equipNamedSet`、`openChests` 均排除 `life` 類。
  - `STATE_MIGRATIONS` 第 11 項（TDZ 安全，僅用預先初始化常數）自動將舊存檔戰鬥槽中的生活裝替換為最強戰鬥裝，清除 `equipPresets.life` 與自訂組殘留生活裝，並修正 `lastEquipPreset`。
- **全 20 套戰鬥裝體檢重製與 Bug 修復**：
  - 速刷 3 套：`onMonsterKilled`／`checkOfflineEarnings` 將套裝跳關與 `stageSkip` 改為疊加在碾壓跳關之上（上限提高至 **`65` 關**，沿途百關寶箱照常補發）；`set_ssr_chrono` 4pc 新增 `waveReduction = 4`（`getWavesPerStage()` 最低 4 波，線上／離線同步）且修復開技暴擊溢出負優化 Bug（`Math.max(1.0, baseRawCrit + 0.35)`）；`set_s_mage` 4pc 改為 `allDmgIndepMult ×2.0`。
  - 輸出／金錢 4 處修補：`set_ssr_astral` 2pc 移除過時攻速上限文案，改為攻速 +45%＋`cloneDmgIndepMult ×1.40`；`set_sr_quant` 4pc 改為超頻期間 `heroDmgIndepMult ×2.0`；`set_sr_tycoon` 4pc 改為擊殺 Boss 額外掉 Boss 自身 10× 金幣（可吃暴富倍率）；`set_s_legion` 2pc 補上對 Boss 傷害 +35%。
  - 修復 `BUFF 來源` 抽屜 `bonus4Text`/`bonus2Text` 誤讀導致空白問題（改為 `desc4`/`desc2`）並附生活副槽跳轉入口。

### 三層引導架構重構與動態六階段路線圖（v6.76，Onboarding `version: 2`）
- **第一層：精簡核心引導（`MAIN_GUIDE_TOTAL = 7`）＋全長線條件解鎖（`13` 項）**：
  - 主線 20 步瘦身為 **7 步核心循環**（武士 Lv.5 → 首英雄 → 開箱＋流派切套解鎖全部生活頁 → 飲水回魔 → 任選 1 項生活紀錄 → 查看 BUFF 來源確認自律引擎解鎖總覽 → 開啟每日任務全部解鎖）；**`codex` 指南與圖鑑從第 1 步永久開放不鎖**。
  - **總獎勵 100% 守恆**：`1,400 金幣 + 8 寶箱 + 1 補魔 + 1 AP`；單步完成改為非阻塞 `showGuideCompletePopup`（6.5s 可關閉、`下一步 ▸`），僅初次歡迎與第 7 步通關彈阻塞視窗。
  - **全長線條件解鎖 13 項**（單一佇列不重疊）：修正主動技能位置／SP／AP（`+2 AP`）文案，新增 `trig_disc_lv5`（自律 Lv.5）、`trig_boss_rush`（50 關／1 轉）、`trig_auto_ms`（1 轉）、`trig_hero_break`（Lv.1000）、`trig_abyss_1k`（1,000 關）、`trig_reforge_3k`（3,000 關）、`trig_overdrive_5k`（5,000 關）；`v1 -> v2` 遷移對既有玩家已達標項靜默標記完成不轟炸、不灌資源。
  - **修復首日外掛引擎誤判休眠**：`getDisciplineEngineHeat` 改為檢查「嚴格早於今日」是否存在任何歷史模組紀錄；首日新玩家即使 `exp > 0` 且僅完成 1 模組仍維持 `status: 'fresh'`（`100%` 新手保護），徽章顯示 `🌱 啟動中 (1/2)`。同步修正 `renderDailySlamCardHtml` 殘留的 `(+1 AP)` → `(+2 AP)`。
- **第二層：動態「六階段成長與解鎖路線圖」（`ROADMAP_STAGES` / `renderGuideRoadmapHtml`）＋指南直達＋詞條同步**：
  - 置頂於「系統指南」搜尋列上方（預設展開、可收合、嚴守零劇透），依 `maxStage` 自動標示已達成／目前所在（含進度條與距下階段關數）／未解鎖預告。
  - 全部 22 張 `guideSections` 卡片加上穩定 `id` 與 `jump` 目標，`openGuideDetailModal` 底部顯示解鎖狀態或「前往該功能 ▸」直達鈕；同步修正離線上限（`2,000 關`）與新手步數（`7 步`）。
  - 「數值說明」（`statGroups`）同步 v6.75 指數複利描述，補齊 `虛空星塵`、`聖物星界超頻`、`自律共鳴等級`、`外掛引擎熱度`、`階級破規特權` 與 `Boss 溢傷連跳`。
- **第三層：就地 `ⓘ` 微提示擴充與三層串通（`INFO_TIPS`，共 18 組）**：
  - 新增 `discipline_engine`、`equip_presets`、`battle_heroes`、`battle_artifacts`、`health_workout`、`endgame_abyss` 6 組 `ⓘ` 並掛載到對應 UI；全部 18 組 `INFO_TIPS` 綁定 `guideId`，`openInfoTipModal` 底部可一鍵呼叫 `openGuideCardById` 直開對應系統指南卡片。

### 「數值超級膨脹」雙引擎升維、引擎熱度與溢傷跳關（v6.75，Schema `v10`）
- **雙引擎超級膨脹（`game.discipline`，`expCurveV: 10`，等級永不歸零）**：
  - 平緩升級門檻：`calcDisciplineExpToNext(rank) = 80 + min(r - 1, 20) * 6`（Lv.21+ 鎖定 200 EXP／級）；`v9 -> v10` 冪等遷移保留 `claimedMilestoneRank`，以 `max(v9TotalExp, histExp)` 無損重算等級。
  - **全軸獨立膨脹**：全隊終傷 `10^(min(140, (r-1)*0.36) * h)` × 基礎戰力次方升維 `^(1 + min(0.60, floor((r-1)/5)*0.015) * h)`（`applyDisciplineHyperPower`，武士與英雄皆套用，英雄單卡同步 `getHeroGlobalDpsMultNoDisc`）；怪物金幣 `10^(min(100, (r-1)*0.25) * h)`；轉生聖物點 `10^(min(18, (r-1)*0.07) * h)`（`calcPrestigeRelicsForStage`）；深淵星塵 `1 + (r-1)*0.12*h`（`calcRiftFirstClearDust` / `getRiftDailyRewardPreview`）。階級顯示更新為 `Lv.1 / 10 / 30 / 80 / 160 / 300`。
- **外掛引擎熱度（`getDisciplineEngineHeat` — 2 模組維護與震撼對比提醒）**：
  - 掃描 9 大生活模組（飲水達標、飲食、體重、運動、習慣、小目標 `lastProgressDate`/`completedDate`、記帳／零消費日、冷卻 `createdDate`/`decidedDate`、日記）；每日完成 **≥2 個不同模組**即鎖定 `100%` 滿載（`full`）；允許寬限 1～2 天（`grace1`/`grace2` 仍 `100%`），第 3 天 `50%`（`cool1`）、第 4 天 `25%`（`cool2`）、第 5 天起 `10%`（`dormant`）；補齊 2 個不同模組立刻 100% 滿血復活。
  - `grace2` 與降載／休眠期間，開啟 App／切回分頁時每日自動觸發 `openDisciplineEngineWarnModal` 震撼對比視窗（`lastEngineWarnDate`＋`_pendingEngineWarnModal` 不搶其他視窗）。
- **四大連勝／共振指數化與動態爆發**：
  - 飲水 APS 保持平滑（避免攻速撞上限）；其餘改為指數複利：運動傷害 `1.06^min(90,d) * 1.03^max(0,d-90)`（上限 `1e30`）、飲食金幣 `1.055/1.028`（上限 `1e25`）、日記暴傷 `1.05/1.025`（上限 `1e20`，移出加區改獨立乘算於 `getCritMult`）；7 天共振金幣 `2.5^min(13,w) * 1.6^max(0,w-13)`（上限 `1e25`）、21 天共振暴傷 `2.5^min(6,c) * 1.8^max(0,c-6)`（上限 `1e15`），並皆吃 `lifeDomain ×1.5`。
  - **動態即時爆發（`getLifeBuffSummary`）**：超載 `10^(min(6, 0.70 + (r-1)*0.045)*h)`、狂暴 `furyBase * 10^(min(10, (r-1)*0.075)*h)`、黃金狂潮 `10^(min(8, 0.70 + (r-1)*0.06)*h)`，全面以 `fmtMultCompact`／`fmtBonusLabel` 排版。
- **Boss 溢傷跳關與全線防溢位**：
  - 小怪維持 10 波；線上與離線擊敗 Boss 時，若 `effBossDps >= 10 * bossHp` 可依溢傷連跳最高 **`50` 關**（`maxOfflineAdvance` 升至 `2000`），沿途跨過的百關 Boss 寶箱全數補發（`floor((stage-1)/100) - floor((clearedStage-1)/100)`）。
  - 新增 `safeClampNum`、`safeMulCap`、`fmtMultCompact`、`fmtBonusLabel`；`calcMonsterMaxHp`（封頂 `1e296`）與 `calcMonsterGold`（封頂 `1e292`）改為 `log10` 計算；`calcIdleGoldPerMin` 封頂 `killsPerMin <= 600` 與 `1e290`；全部戰鬥／生活／離線／冷卻金幣累加皆封頂 `1e292`。
- **承襲 v6.74 基礎（Schema `v9`）**：
  - 5 項破規特權（`cdCut60` / `bossSlayer` / `offlineCheat` / `abyssMaster` / `lifeDomain`）、生活套裝免切裝（`getBestOwnedLifeEquipSummary`）、運動/日記動態聖物點（修復 `art_24`）、運動每週 2 天自動休息保護（距上次運動 `<= 7 天`，`calcWorkoutRestProtection`）、一鍵今日零消費（`toggleNoSpendToday`）、修復 `t_quad21`、卡王橫條 `renderBattleStuckBarHtml`。

### 視覺、音效與介面架構（v6.61–v6.73）
- **真 2.5D PBR 3D 戰場**（Three.js + 程序化凹凸貼圖 + `PMREMGenerator` 棚燈環境反射，離線或省電模式自動降級 2D）：
  - 精雕賽博武士（`buildSamurai3D`）、15 隻高細節怪物／魔王（`buildMonster3D`）、12 位 PBR 3D 英雄護衛（`buildHeroGuard3D`）、柔光體積光暈系統、5 大區域專屬 3D 場景與動態氣象。
  - **5 尊超巨型專屬 3D 試煉王**（`buildTrialBoss3D`，T1～T5）搭配 2.1 秒高空降臨進場演出、震動衝擊波與廣角拉遠運鏡。
- **沉穩賽博電漿重低音音效引擎（v6.73，`ensureSfxGraph` / `playSfx` / `previewSfx`）**：
  - 雙匯流排暖聲母帶（`_sfxMaster`：`lowshelf 135Hz` → `lowpass 2650Hz` → 柔壓縮 → 即時主音量 `_sfxMasterGain`；`_sfxBassBus`：`WaveShaper` 軟飽和 → `lowpass 1450Hz`），徹底拔除高頻 `metalRing` 尖叫、`highpass` 嘶嘶聲與未濾波 `sawtooth`/`square`；涵蓋 20 種音色（補齊 `chest` 與 `node_up`）。
  - **分頁隔離與 4 拍律動**：切離 `battle` 分頁自動靜音 8 種 `AUTO_BATTLE_SFX` 與背景 `ascend ({ fromAuto: true })`；高攻速時依密度縮短尾音並採 4 拍律動音高＋暴擊拍點重音；設定頁內建總音量滑桿（預設 `65%`）、獨立「戰場背景打擊音」開關與 6 顆即時試聽鈕（不更動靜音狀態）。
- **介面直覺化與品牌視覺（v6.66–v6.67）**：MP 條與 3 招主動技置於戰場正下方、緊湊 DPS 資訊條、英雄頁黏性升級條、總覽頁原地快捷條（`+250ml` 飲水／一鍵打卡／記帳）、日記主欄位上移＋願景感恩折疊區、金屬質感武士與 12 英雄頭像（`renderHeroThumbnails`）、零依賴賽博浪人啟動動畫（`#lq-splash`）與重繪 Favicon／PWA 圖示。

### 三段式大後期系統（v6.68–v6.72，Schema `v8`）
- **第 1,000 關解鎖｜深淵裂隙（`openAbyssRiftModal` / `startAbyssRift`）＋ 裝備星界超限**：
  - 深淵裂隙每日輪替 1 正面恩賜＋1 深淵異變詞綴（5×5 組合），目標血量對標 `calcMonsterMaxHp(1000 + (tier - 1) * 75, true) * 2.2`。
  - 每日星塵 `(25 + t * 10) * abyssDustFinalMult`，首通星塵 `(20 + t * 6) * abyssDustFinalMult`；永久深淵共鳴 1–100 層每層 `+2%`，101 層起每層 `+0.5%` 無上限。
  - 新增 **四大自律滿貫星塵禮包**（`dailyLifeDustDate`）：`maxStage >= 1000` 且當日飲水達標＋飲食＋運動＋日記皆完成時，領取 `max(20, round(dailyDust * 0.5))` 虛空星塵。
  - **星界超限（`★+1`～`★+5`，消耗 `40/85/150/240/360` 星塵）**：每星放大基礎主詞條 `+20%`（滿階 `×2.00`），並提供獨立乘區全隊終傷（`B: +6% / A: +8% / S: +12% / SR: +18% / SSR: +25%` 每星）。
- **第 3,000 關解鎖｜裝備星界詞條重鑄（`openEquipForgeModal` / `openAffixCatalogModal`）**：
  - `25` 星塵／次（10 抽 SR+ 保底），8 種獨立乘區詞條＋4 種高階功能詞條；支援「原詞條 vs 新詞條」並列對比二選一（`window._pendingReforge`，關閉視窗安全保留原詞條）。
- **第 5,000 關解鎖｜聖物星界超頻（B2，`openArtifactOverdriveModal` / `upgradeArtifactOverdrive`）**：
  - 全部 30 件已持有聖物皆可超頻 `OC+0 → OC+5`（消耗星塵 `[120, 260, 480, 800, 1300]` ＋ 聖物點 `[5e5, 2.5e6, 1.2e7, 6e7, 3e8] * waveFactor`，Wave 1/2/3 分別為 `1.0 / 1.5 / 2.5`）。
  - 單件聖物效果乘上 `(1 + ocLv * 0.25)`（滿階 `×2.25`），全隊獨立終傷共鳴 `1 + totalOcLv * 0.12`（滿 150 階為 `×19.0`），轉生永久保留。

### 操作體驗與系統重構（v6.72，Schema `v8`）
- **聖物雙層穩定排序**：聖物主列表將未滿等聖物保持原圖鑑順序置頂，已滿等（`lv >= getArtifactMaxLv(a)`）自動沉底於可收合的「已滿等聖物」分隔區（`maxedArtifactsExpanded` 預設 `true`）；5,000 關「聖物星界超頻」殿堂同步將 `OC+5` 滿階沉底。
- **英雄星界連續突破（`Lv.1 → Lv.6000`）**：移除歸零式重置，保留 `HERO_BASE_MAX_LV = 1000`、`HERO_MAX_LV = 6000`；`getSelfMilestoneMult` 以 `includeSamuraiLoop` 參數隔離武士專屬 `×5` 循環倍率；`Lv.1000+` 將每星 `starFactor = 1000 + ascendBoost` 拆為 60% 連續指數＋40% 每 +200 級階梯跳升，花費同步以每 1,000 級 `×1e5`（每 200 級 `×10`）平滑延伸，於 `Lv.1000/2000/.../6000` 與舊制 `★0..★5 Lv.1000` 精確等價不膨脹；Schema `v7 -> v8` 冪等遷移既有存檔。
- **四流派混合套裝預設組與關鍵時機捷徑（`EQUIP_PRESET_DEFS` / `applyEquipPreset`）**：`scoreEquipItem` 納入超限倍率、超限獨立終傷與星界詞條權重，`computeBestEquipLoadout` 支援 2+2 混搭搜尋；預設組支援「自動最強」與「存現穿」自訂鎖定（`equipPresets` / `lastEquipPreset`）及重置；戰場技能列下方常駐 4 顆精簡切套膠囊（`#battle-preset-bar`），並於轉生視窗（`金錢`＋聖物點預覽）、每週試煉與深淵裂隙（`輸出`）、卡王橫條（`金錢農怪`／`輸出重戰 Boss`）提供智慧快捷鈕（完整保留 `#btn-best-equip` 不影響新手教學第 5 步）。

### 六階段怪物／金幣曲線與溢出／AP 獨立乘區（v6.70）
- **`calcMonsterMaxHp`**：`1–100: 1.182`、`101–1000: 1.044`、`1001–3000: 1.022`、`3001–5000: 1.018`、`5001–8000: 1.015`、`8001+: 1.012`
- **`calcMonsterGold`**：`1–100: 1.148`、`101–1000: 1.037`、`1001–3000: 1.0185`、`3001–5000: 1.015`、`5001–8000: 1.0125`、`8001+: 1.010`
- **自律覺醒流（AP）全獨立乘區（`getApIndependentMults`）**：`sk_d1`（生活獎勵獨立倍率／Lv.15 全隊 `×1.35`）、`sk_d2`（Buff 持續＋離線獨立倍率）、`sk_d3`（連勝獨立倍率）、`sk_d4`（星塵獨立倍率＋金幣獨立倍率＋固定 `+2.5%/級` 掉箱）、`sk_d5`（全隊終傷＋聖物點獨立倍率）、`sk_d_t4` 輪迴超覺（轉生 SP＋全隊終傷獨立倍率）、`sk_inf_ap`（每級全隊終傷 `+12%`＋聖物點 `+10%` 獨立乘算）。
- **溢出轉換全獨立乘區（`getCombatOverflowSummary`）**：`dblToCloneDmgMult`（`1 + over*2.0`）、`critToCritDmgMult`（`1 + over*2.5`）、`costToGoldMult`（`1 + over*2.0`）、`cdrToSkillDmgMult`（`1 + over*2.5`）、`mobHpToBossDmgMult`（`1 + over*2.0`）、`bonusChestToRelicMult`（`1 + over*1.5`）。

### 轉生、SP 與寶箱經濟（v6.70）
- **轉生聖物點（`calcPrestigeRelicsForStage`）**：`<=3000` 為 `15 + (stg-99)^1.52 * 1.4`，`>3000` 以 `base3000 * ((stg-99)/2901)^1.62` 平滑銜接，乘以全部聖物倍率（含 `apMults.relicFinalMult` 與 `ovf.bonusChestToRelicMult`）。
- **SP 經濟**：`calcPrestigeSp` 為 `(3 + floor(((stage-100)/40)^0.68 * 2.0) + 首轉1) * prestigeSpFinalMult`；`getAvailableSkillPoints` 新增階段首破 SP（`100: +5 / 1000: +15 / 3000: +30 / 5000: +50 / 8000: +80`）；`BOSS_RUSH_TIERS` T1–T5 門檻 `5e15 / 2e25 / 5e40 / 2e56 / 1e73`，SP `4 / 8 / 14 / 22 / 35`（**`prestigeMult` 嚴格保持 `3 / 7 / 12 / 20 / 35`**）。
- **寶箱與滿池溢位（`openChests`）**：每 100 關掉 1 箱，額外掉箱硬上限 `+100%`（溢出轉聖物點獨立倍率）；SSR 第 800 關（3%）、2,000+ 關為 SR 16% / SSR 8%。全卡池 Lv.10 溢位改給 `Boss 金幣 ×5`＋`2% 聖物點（保底 10）`＋（`maxStage >= 1000` 時）`round(6 * abyssDustFinalMult)` 虛空星塵。

### 轉生起始金幣與智慧里程碑升級（v6.59–v6.72）
- **`calcPrestigeStartGold(stage)`**：`max(150, round(calcMonsterGold(floor(stage * 0.35), false) * 10))`。
- **一鍵開階／自動開階**（`state.settings.autoMilestone`，預設 `false`，轉生 `≥ 1` 次顯示）：
  - 嚴格優先順序：**武士 → 英雄清單最下面往上（`h_12 → h_11 → ... → h_01`）**
  - 每個角色直接升到剩餘金幣夠買的**最高里程碑**（含武士 `Lv.800` 後每 `+500` 級循環里程碑與英雄 `Lv.1000–6000` 每 `+200` 級星界突破點，單次上限 `1,000` 級）。
  - **含自動星界突破**：跨過每千級門檻自動同步 `heroAscension` 並播放戰場光波與輕量 Toast。
  - `buyMult === 'MS'`（`下階`）模式單點亦直達最高可買里程碑。

---

## 4. 已否決／暫緩清單

- **已否決（不要再提）**：T4 天賦雙選一 Keystone 切換。
- **暫緩／待選（使用者指定時再實裝）**：
  - 提醒機制（`.ics` 行事曆循環匯出／瀏覽器 `Notification` API／錯過時段回訪提示條）
  - 大後期玩法候選（賽博無盡高塔、英雄 ★5 以上超越）
  - 商業化／PWA 轉 App Store 規劃（另案處理，不要混進開發改版）

---

## 5. `index.html`（v6.83）關鍵定位表

| 區塊／函式 | 約略行號 | 用途 |
| :--- | :---: | :--- |
| `#lq-splash` | 799 | 賽博浪人啟動動畫（零依賴） |
| `EQUIPMENT_CATALOG` | 1242 | 裝備與套裝定義 |
| `HERO_CATALOG` | 1258 | 12 位英雄定義（`h_01`～`h_12`） |
| `HERO_MILESTONES` | 1286 | 英雄里程碑 |
| `ARTIFACT_CATALOG` | 1411 | 30 件聖物（3 波） |
| `SKILL_TREE_CATALOG` | 1459 | 四大流派天賦樹（含 AP 獨立乘區、`sk_d_t4` 與 4 顆獨立 `∞` 節點） |
| `invalidatePerfCaches` | 2149 | 全系統多層公式與日期快取失效入口（v6.79） |
| `safeClampNum` | 2230 | 安全防溢位與 `fmtMultCompact`／`fmtBonusLabel` 格式化 |
| `ensureSfxGraph` / `playSfx` / `previewSfx` | 3905 / 3975 / 4204 | 沉穩賽博電漿重低音雙匯流排音效引擎、分頁隔離與即時試聽 |
| `syncSoundButtons` | 4225 | 頂部靜音開關同步 |
| `ARTIFACT_OVERDRIVE_UNLOCK_STAGE` / `getTotalAbyssDustMult` / `calcPrestigeDust` / `openArtifactOverdriveModal` | 4257 / 4432 / 4459 / 4535 | 5,000 關聖物星界超頻 2.0（30 件專屬覺醒＋6 階破規里程碑）、統一星塵倍率與 3,000+ 轉生星塵 |
| `SINGULARITY_UNLOCK_STAGE` / `getSingularitySummary` / `openSingularityVaultModal` | 4660 / 4862 / 5276 | 第 10,000 關「星界奇點殿堂」（108 階首破＋每轉奇點超熔、4 軸無上限純經濟核心、5 階里程碑與三軌換匯） |
| `ASTRAL_GACHA_RARITIES` / `getAstralGachaSummary` / `openAstralGacha` / `openAstralSparkShopModal` | 5565 / 5730 / 6052 / 6426 | 滿裝 100/100「星界秘寶轉蛋機」（24 顆五階純經濟晶片、4 陣營共鳴、四軌保底、歐氣彩蛋含 `coreYieldMult` 與天井商店） |
| `calcArtifactEffectValue` / `getOverflowSkillMults` / `getApIndependentMults` | 6583 / 6712 / 6731 | 無上限聖物 Lv.61+ 共鳴、4 顆 `∞` 獨立乘區彙總與自律覺醒流 AP 獨立乘區（快取） |
| `getDisciplineEngineHeat` / `getDisciplineDamageMult` | 6836 / 6933 | 外掛引擎熱度（2 模組＋首日保護、快取）、雙引擎複利／次方升維與聖物／星塵膨脹 |
| `openDisciplineEngineWarnModal` | 7120 | 降載震撼對比視窗與一鍵補救捷徑 |
| `EQUIP_OVERLIMIT_TIER_BONUS` / `getEquipAffixSummary` | 7383 / 7625 | 裝備超限倍率、戰鬥裝雙星界詞條獨立乘算彙總＋4 件詞條共鳴（快取） |
| `getBestOwnedLifeEquipSummary` | 7949 | 生活套裝免切裝自動取最高持有倍率（快取） |
| `calcWorkoutRestProtection` / `getHealthStreakBuffs` | 8148 / 8407 | 運動每週 2 天自動休息保護與指數連勝／共振倍率（快取） |
| `INFO_TIPS` | 8639 | 20 組就地 `ⓘ` 微提示（含 `astral_gacha`、`guideId` 串接系統指南卡片） |
| `calcMonsterMaxHp` | 9231 | 六階段怪物血量曲線（`log10` 防溢位） |
| `calcMonsterGold` | 9255 | 六階段怪物金幣曲線（`log10` 防溢位） |
| `sumSamuraiCostRange` | 9301 | O(1) 等比級數升級成本區間加總（武士 `log10` 安全／英雄） |
| `calcPrestigeStartGold` | 9355 | 轉生起始金幣（OC 3 件覺醒基準升至 50%，含星界轉蛋加成） |
| `runMilestoneUpgradePass` | 9517 | 一鍵／自動開階主邏輯（武士 Lv.1000+ 每 25 級步進、無縫星界突破） |
| `calcPrestigeRelicsForStage` | 9635 | 轉生聖物點計算（3,000+ 平滑連續、10,001+ 指數尾段、含獨立 `∞` 天賦倍率） |
| `openChests` | 10279 | 裝備寶箱開箱（含 1/10/全開模式與 100/100 自動晉升星界轉蛋退箱邏輯） |
| `getDiscoverArtifactCost` | 10529 | 聖物探索成本曲線（含星界轉蛋折扣） |
| `getUpgradeArtifactCost` | 10539 | 聖物升級成本曲線（含星界轉蛋折扣） |
| `executePrestige` | 10753 | 轉生重置（含每轉超熔次數歸零）、自動開階、自動鑄金（總階 10+）與 3,000+ 星塵發放 |
| `startIdleEngine` | 11516 | 100ms 戰鬥主迴圈（含 Boss 溢傷跳關與 1 秒自動開階） |
| `checkOfflineEarnings` | 11774 | 離線收益結算（含動態溢傷跳關／離線上限與防溢位） |
| `buildSamurai3D` / `buildHeroGuard3D` | 13472 / 13968 | 3D 賽博武士與 12 位英雄護衛建模 |
| `buildMonster3D` / `buildTrialBoss3D` | 14159 / 14850 | 15 隻 3D 怪物魔王（快取池複用）與 5 尊超巨型試煉王 |
| `renderBattleLoop` | 15746 | 戰鬥主繪製迴圈 |
| `updateHUD` / `updateBattleHudLive` | 16759 / 16839 | 全域 HUD（頂部列 `fmtNum`、成就 1.5s 節流）與戰鬥數據即時更新（`fmtMultCompact`＋DOM Diff） |
| `EQUIP_PRESET_DEFS` / `renderBattleStuckBarHtml` / `applyEquipPreset` | 17521 / 17632 / 17666 | 三大戰鬥流派預設組、卡王爆發／日常快跳提示條與切裝 |
| `ROADMAP_STAGES` | 17858 | 動態六階段成長與解鎖路線圖（零劇透、可收合） |
| `CHANGELOG_ENTRIES` | 18108 | 版本更新紀錄（無劇透） |
| `guideSections` | 19802 | 遊戲指南（24 張卡，含 `endgame_astral_gacha`、`id` 與 `jump` 直達功能） |
| `openAllStatsModal` | 20506 | 全部總數值總覽彈窗（緊湊大倍率防爆版、含 `∞` 獨立乘區與奇點／轉蛋列） |
| `drawThumbCyberFrame` / `renderHeroThumbnails` | 20901 / 21515 | 武士與 12 英雄金屬質感頭像繪製（離線 canvas 快取） |
| `renderBattleDrawer` | 21561 | 英雄／聖物／裝備（含星界轉蛋機卡片）／天賦（含 `∞` 節點 +1/+10/MAX）／自律抽屜渲染 |
| `upgradeSamurai` / `upgradeHero` | 22608 / 22619 | 武士／英雄手動升級（含無縫突破） |
| `openPrestigeConfirm` | 22657 | 轉生確認視窗（含金錢套、奇點鑄金／未用超熔提醒與 `fmtNum` SP） |
| `MAIN_GUIDE_TOTAL` / `getMainGuideSteps` / `getTriggeredGuides` | 23096 / 23195 / 23292 | 7 步核心循環新手引導與 15 項全長線條件解鎖教學 |
| `toggleNoSpendToday` | 27256 | 記帳一鍵今日零消費切換（含防重複刷獎） |
| `BOSS_RUSH_TIERS` | 28318 | 每週試煉王定義與星塵／倍率獎勵 |
| `openAbyssRiftModal` / `openEquipForgeModal` | 28811 / 29184 | 深淵裂隙（1,000+）與裝備超限（1,000+）／雙詞條重鑄（3,000+，含折扣） |
| `openSettingsModal` | 29656 | 設定視窗（含音效音量滑桿、背景打擊開關與即時試聽） |

---

## 6. 每次改版標準流程與省 Token 規範

1. **省 Token 讀取原則**：先查本檔第 5 節行號或用 `rg -n` 精準定位，只讀取需要修改的區段，避免大範圍掃描 `index.html`；除非使用者明確要求，不主動啟動瀏覽器子代理截圖，由使用者直接於線上頁驗證。
2. **分支與發佈流程**：**直接於 `main` 分支進行開發、驗證並 `git commit` / `git push` 發佈**（推送即自動更新 GitHub Pages 正式站），不需另開 `dev` 分支或 PR。
3. **資源改動連動檢查**：若碰到任何資源類數值，執行第 2 節第 1 條的跨系統平衡驗證。
4. **同步文案**：在 `CHANGELOG_ENTRIES` 最上方補上無劇透的繁中版本紀錄；若改到遊戲規則或介面動線，同步更新 `guideSections`。
5. **語法與紅線檢查**：
   - 抽出 `index.html` 內所有 inline `<script>` 區塊執行 `node --check`，確認零語法錯誤。
   - 確認 diff 中無新增 `ctx.shadowBlur` 與原生 `alert/confirm/prompt`。
6. **確認完成後直接 `git commit` 並 `git push origin main`**，回覆維持精簡條列。
