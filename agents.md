# LifeQuest OS — 專案交接與開發規範（AGENTS.md）

> 這個檔案是給 **Antigravity**（或任何 AI 開發代理人）直接讀取的專案總規則。將此檔放在 GitHub 倉庫根目錄（與 `index.html` 同層），即可無縫接手開發。

---

## 1. 專案總覽

- **專案名稱**：LifeQuest OS
- **目前正式版本**：**v6.69**（`2026-12-26`）
- **檔案架構**：單檔本地優先 HTML Web App（部署至 GitHub Pages 時檔名固定為 `index.html`，約 **1,405 KB / 23,350 行**）
- **語言與用語**：繁體中文（台灣慣用語）
- **主力裝置**：Samsung Galaxy Z Fold 7（摺疊單手／展開雙欄）與桌面瀏覽器
- **存檔方式**：純前端本地存檔（`localStorage` + `IndexedDB` 備援），不含任何後端伺服器或個人隱私資料
- **核心設計理念**：**聚焦「生活紀錄 → 使遊戲角色變強」**，讓現實自律與虛擬成長彼此強化。**絕不**因為沒做生活紀錄就硬鎖遊戲進度；生活紀錄是加速器，避免臃腫的 RPG 雜務，也不強迫一直盯著螢幕。
- **一年以上長線推關目標**：
  - 前期（Stage 1–500）：約第 1 週～第 1 個月
  - 中期（Stage 500–2,000）：約第 1～4 個月
  - 後期（Stage 2,000–10,000）：約第 4～12 個月
  - 大後期（Stage 10,000+）：12 個月以上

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
   - 玩家可見的 UI、系統指南（`guideSections`）、以及 `CHANGELOG_ENTRIES` **禁止**寫出內部平衡公式、精確指數曲線或內部 ID。

3. **UI 與互動紅線**
   - **禁止**使用瀏覽器原生 `alert()`、`confirm()`、`prompt()`。
   - **禁止**隱藏主頁籤；未解鎖功能一律保留位置並套用 `.lq-locked` + `FEATURE_GATES`。
   - 主要紀錄列表（飲食、體重、運動、記帳明細、購物冷卻區、固定收支規則）統一使用 **`✎` 編輯按鈕＋編輯視窗底部兩段式刪除**，不要在列表列直接放外露 `✕` 刪除鈕。
   - 傳給 `colorizeStatText()` 的字串內**禁止**包含 HTML 標籤。
   - 啟動頁籤：新手教學完成或略過後預設開啟 **`dashboard`**（教學期間維持 **`battle`**）。
   - 記帳明細預設範圍：`今日`（`financeListScope = 'today'`）。
   - 裝備抽屜的 4 格單件換裝區（`單件裝備更換`）預設收合（教學第 4 步自動展開）。
   - 移除重複 DOM 元素時，務必對 `updateHUD()` 等寫入點加上 null guard。

4. **效能與戰鬥紅線**
   - **禁止**在 Canvas 每幀繪製中使用 `ctx.shadowBlur`（Z Fold 7 與行動裝置會嚴重掉幀）。
   - **保留**隱藏測試者入口 `secretTesterTap()`（包含 `修改最大關卡數`）。
   - **離線結算規則**：維持 `offMult` 乘在 `effDps` 上且忽略 `bossFailed`。
   - **星界覺醒規則**：**絕對禁止自動觸發覺醒**（`lv >= 1000` 一律跳過，必須玩家手動點擊確認）。

---

## 3. 目前數值與系統現況（v6.69 快照）

### 視覺、音效與介面架構（v6.61–v6.67）
- **真 2.5D PBR 3D 戰場**（Three.js + 程序化凹凸貼圖 + `PMREMGenerator` 棚燈環境反射，離線或省電模式自動降級 2D）：
  - 精雕賽博武士（`buildSamurai3D`）、15 隻高細節怪物／魔王（`buildMonster3D`）、12 位 PBR 3D 英雄護衛（`buildHeroGuard3D`）、柔光體積光暈系統、5 大區域專屬 3D 場景與動態氣象。
  - **5 尊超巨型專屬 3D 試煉王**（`buildTrialBoss3D`，T1～T5）搭配 2.1 秒高空降臨進場演出、震動衝擊波與廣角拉遠運鏡。
- **18 種程序化立體音效引擎**（`playSfx` + `DynamicsCompressorNode`）：刀劍破風與非諧波金屬碰撞、試煉王雙段轟鳴、開箱／穿裝／覺醒／轉生／打卡音效，頂部列內建同步一鍵靜音開關（`syncSoundButtons`）。
- **介面直覺化與品牌視覺（v6.66–v6.67）**：MP 條與 3 招主動技置於戰場正下方、緊湊 DPS 資訊條、英雄頁黏性升級條、總覽頁原地快捷條（`+250ml` 飲水／一鍵打卡／記帳）、日記主欄位上移＋願景感恩折疊區、金屬質感武士與 12 英雄頭像（`renderHeroThumbnails`）、零依賴賽博浪人啟動動畫（`#lq-splash`）與重繪 Favicon／PWA 圖示。

### 深淵裂隙與裝備星界超限重鑄（v6.68–v6.69）
- **深淵裂隙（`openAbyssRiftModal` / `startAbyssRift`）**：第 `500` 關解鎖（未解鎖時保留按鈕並套用 `.lq-locked`），每日依日期固定輪替 1 正面恩賜＋1 深淵異變詞綴（5×5 組合，含「自律迴響」生活紀錄加速）；獨立接管戰場 45 秒（時間壓縮詞綴 35 秒）不影響主線，目標血量對標 `calcMonsterMaxHp(500 + (tier - 1) * 50, true) * 2.2`。產出專屬貨幣 **虛空星塵（`abyssDust`）**、每日結算／一鍵掃蕩（含 `0.5×–1.5×` 單次轉生聖物點，不掉寶箱與 SP）與永久深淵共鳴（每最高層 `+2%` 全隊傷害，上限 `+200%`）。
- **裝備星界超限與詞條重鑄（`openEquipForgeModal` / `openAffixCatalogModal`）**：Schema `v6`（`equipOverlimit`、`equipAffix`、`reforgePity`，轉生永久保留）。
  - **星界超限（`★+1`～`★+5`，消耗 `40/85/150/240/360` 星塵）**：每星放大該裝備基礎主詞條 `+20%`（滿階 `×2.00`），並依裝備品階提供**獨立乘區全隊終傷**（`B: +6% / A: +8% / S: +12% / SR: +18% / SSR: +25%` 每星；4 件 SSR ★+5 合計 `×6.00` 獨立總傷）。
  - **星界詞條重鑄（`25` 星塵／次，10 抽 SR+ 保底）**：8 種**獨立乘區詞條**（`allFinalDmg`、`samuraiFinalDmg`、`heroFinalDmg`、`bossFinalDmg`、`critFinalDmg`、`goldFinalMult`、`relicFinalMult`、`offlineFinalMult`，透過 `getEquipAffixSummary()` 獨立乘算不被稀釋，且自動相容映射舊鍵名）＋ 4 種**高階功能詞條**（`critChance`、`doubleSlash`、`cdr`、`mobHpDown`，支援溢出轉傷）；內建 `openAffixCatalogModal` 完整詞條圖鑑與即時 DPS 預覽。

### 怪物與金幣曲線（v6.55）
- **`calcMonsterMaxHp`**：`1–100: 1.182`、`101–500: 1.052`、`501–1000: 1.036`、`1001–2000: 1.018`、`2001+: 1.0135`
- **`calcMonsterGold`**：`1–100: 1.148`、`101–500: 1.044`、`501–1000: 1.031`、`1001–2000: 1.015`、`2001+: 1.011`

### 轉生與聖物經濟（v6.55 + v6.58）
- **轉生聖物點**：`calcPrestigeRelicsForStage()` 基底 `Math.floor(15 + Math.pow(stg - 99, 1.52) * 1.4)`，乘以全部聖物倍率（聖物、技能樹、裝備、套裝、里程碑、圖鑑、自律獨立乘區）。
- **聖物探索成本（分段指數）**：
  - Wave 1（第 1–12 件，100 關解鎖）：`6 × 1.80^owned`（總計約 `8.7K`）
  - Wave 2（第 13–22 件，1,000 關解鎖）：`base12 × 1.62^(owned - 12)`（總計約 `1.38M`）
  - Wave 3（第 23–30 件，3,000 關解鎖）：`base22 × 1.48^(owned - 22)`（總計約 `39.64M`）
- **聖物點套裝加成（已下修約 37%–42%）**：
  - `set_sr_tycoon` 單件 `25%`
  - `set_sr_will` 單件 `28%`、兩件套 `+30%`
  - `set_ssr_gold` 單件 `55%`、四件套 `+70%`
  - `set_ssr_eternal` 單件 `60%`
- **待觀察項目**：每週 Boss Rush（`BOSS_RUSH_TIERS`）T1–T5 動態聖物倍率為 `3× / 7× / 12× / 20× / 35×`（合計 `77×`/週），**使用者已決定先保留觀察，未要求前不要擅自下修**。

### 裝備寶箱與機率（v6.55 + v6.57）
- **掉落頻率**：在線與離線皆為 **每 100 關 Boss** 掉 1 箱。
- **額外寶箱率上限**：`bonusChest` 硬上限 **`+100%`**（每隻百關 Boss 最多 2 箱）。
- **寶箱品階解鎖**：SSR 自 **第 800 關（3%）** 開放；第 2,000 關以上為 **SR 16% / SSR 8%**。

### 轉生起始金幣與智慧里程碑升級（v6.59）
- **`calcPrestigeStartGold(stage)`**：`max(150, round(calcMonsterGold(floor(stage * 0.35), false) * 10))`。
- **一鍵開階／自動開階**（`state.settings.autoMilestone`，預設 `false`，轉生 `≥ 1` 次顯示）：
  - 嚴格優先順序：**武士 → 英雄清單最下面往上（`h_12 → h_11 → ... → h_01`）**
  - 每個角色直接升到剩餘金幣夠買的**最高里程碑**（含武士 `Lv.800` 後每 `+500` 級循環里程碑，單次上限 `1,000` 級）。
  - **永不自動覺醒**（跳過 `lv >= 1000`）。
  - `buyMult === 'MS'`（`下階`）模式單點亦直達最高可買里程碑。

---

## 4. 已否決／暫緩清單

- **已否決（不要再提）**：T4 天賦雙選一 Keystone 切換。
- **暫緩／待選（使用者指定時再實裝）**：
  - 提醒機制（`.ics` 行事曆循環匯出／瀏覽器 `Notification` API／錯過時段回訪提示條）
  - 大後期玩法候選（賽博無盡高塔、一鍵流派預設組、英雄 ★5 以上超越）
  - 商業化／PWA 轉 App Store 規劃（另案處理，不要混進開發改版）

---

## 5. `index.html`（v6.68）關鍵定位表

| 區塊／函式 | 約略行號 | 用途 |
| :--- | :---: | :--- |
| `#lq-splash` | 784 | 賽博浪人啟動動畫（零依賴） |
| `EQUIPMENT_CATALOG` | 1227 | 裝備與套裝定義 |
| `HERO_CATALOG` | 1243 | 12 位英雄定義（`h_01`～`h_12`） |
| `HERO_MILESTONES` | 1271 | 英雄里程碑 |
| `ARTIFACT_CATALOG` | 1396 | 30 件聖物（3 波） |
| `SKILL_TREE_CATALOG` | 1444 | 四大流派天賦樹 |
| `playSfx` / `syncSoundButtons` | 3319 / 3508 | 18 種立體音效引擎與頂部靜音同步 |
| `getEquipOverlimitLv` / `getEquipStatSum` | 3637 / 3695 | 裝備超限倍率、星界詞條與詞條加總 |
| `calcMonsterMaxHp` | 4645 | 怪物血量曲線 |
| `calcMonsterGold` | 4664 | 怪物金幣曲線 |
| `calcPrestigeStartGold` | 4694 | 轉生起始金幣 |
| `runMilestoneUpgradePass` | 4784 | 一鍵／自動開階主邏輯 |
| `calcPrestigeRelicsForStage` | 4860 | 轉生聖物點計算 |
| `getDiscoverArtifactCost` | 5604 | 聖物探索成本曲線 |
| `getUpgradeArtifactCost` | 5613 | 聖物升級成本曲線 |
| `executePrestige` | 5801 | 轉生重置與自動開階觸發 |
| `startIdleEngine` | 6470 | 100ms 戰鬥主迴圈（含 1 秒自動開階） |
| `checkOfflineEarnings` | 6720 | 離線收益結算 |
| `buildSamurai3D` / `buildHeroGuard3D` | 8355 / 8851 | 3D 賽博武士與 12 位英雄護衛建模 |
| `buildMonster3D` / `buildTrialBoss3D` | 9042 / 9714 | 15 隻 3D 怪物魔王與 5 尊超巨型試煉王 |
| `renderBattleLoop` | 10613 | 戰鬥主繪製迴圈 |
| `updateHUD` / `updateBattleHudLive` | 11611 / 11689 | 全域 HUD 與戰鬥數據即時更新 |
| `CHANGELOG_ENTRIES` | 12495 | 版本更新紀錄（無劇透） |
| `guideSections` | 14060 | 遊戲指南（無劇透） |
| `drawThumbCyberFrame` / `renderHeroThumbnails` | 14950 / 15555 | 武士與 12 英雄金屬質感頭像繪製 |
| `renderBattleDrawer` | 15575 | 英雄／聖物／裝備／天賦抽屜渲染 |
| `upgradeSamurai` / `upgradeHero` | 16295 / 16305 | 武士／英雄手動升級 |
| `BOSS_RUSH_TIERS` | 21830 | 每週試煉王定義與倍率 |
| `openAbyssRiftModal` / `openEquipForgeModal` | 22230 / 22410 | 深淵裂隙與裝備星界超限重鑄系統 |

---

## 6. 每次改版標準流程與省 Token 規範

1. **省 Token 讀取原則**：先查本檔第 5 節行號或用 `rg -n` 精準定位，只讀取需要修改的區段，避免大範圍掃描 `index.html`；除非使用者明確要求，不主動啟動瀏覽器子代理截圖，由使用者直接於線上頁驗證。
2. **分支與發佈流程**：日常改動在 **`dev`** 分支進行，驗證通過後透過 PR 合併回 **`main`**（合併即自動更新 GitHub Pages 正式站），並同步本機 `main` 與 `dev`。
3. **資源改動連動檢查**：若碰到任何資源類數值，執行第 2 節第 1 條的跨系統平衡驗證。
4. **同步文案**：在 `CHANGELOG_ENTRIES` 最上方補上無劇透的繁中版本紀錄；若改到遊戲規則或介面動線，同步更新 `guideSections`。
5. **語法與紅線檢查**：
   - 抽出 `index.html` 內所有 inline `<script>` 區塊執行 `node --check`，確認零語法錯誤。
   - 確認 diff 中無新增 `ctx.shadowBlur` 與原生 `alert/confirm/prompt`。
6. **確認完成後再 `git commit`、`git push` 並合併 PR**，回覆維持精簡條列。
