# LifeQuest OS — 專案交接與開發規範（AGENTS.md）

> 這個檔案是給 **Antigravity**（或任何 AI 開發代理人）直接讀取的專案總規則。將此檔放在 GitHub 倉庫根目錄（與 `index.html` 同層），即可無縫接手開發。

---

## 1. 專案總覽

- **專案名稱**：LifeQuest OS
- **目前正式版本**：**v6.70**（`2026-12-26`）
- **檔案架構**：單檔本地優先 HTML Web App（部署至 GitHub Pages 時檔名固定為 `index.html`，約 **1,437 KB / 23,780 行**）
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

## 3. 目前數值與系統現況（v6.70 快照）

### 視覺、音效與介面架構（v6.61–v6.67）
- **真 2.5D PBR 3D 戰場**（Three.js + 程序化凹凸貼圖 + `PMREMGenerator` 棚燈環境反射，離線或省電模式自動降級 2D）：
  - 精雕賽博武士（`buildSamurai3D`）、15 隻高細節怪物／魔王（`buildMonster3D`）、12 位 PBR 3D 英雄護衛（`buildHeroGuard3D`）、柔光體積光暈系統、5 大區域專屬 3D 場景與動態氣象。
  - **5 尊超巨型專屬 3D 試煉王**（`buildTrialBoss3D`，T1～T5）搭配 2.1 秒高空降臨進場演出、震動衝擊波與廣角拉遠運鏡。
- **18 種程序化立體音效引擎**（`playSfx` + `DynamicsCompressorNode`）：刀劍破風與非諧波金屬碰撞、試煉王雙段轟鳴、開箱／穿裝／覺醒／轉生／打卡音效，頂部列內建同步一鍵靜音開關（`syncSoundButtons`）。
- **介面直覺化與品牌視覺（v6.66–v6.67）**：MP 條與 3 招主動技置於戰場正下方、緊湊 DPS 資訊條、英雄頁黏性升級條、總覽頁原地快捷條（`+250ml` 飲水／一鍵打卡／記帳）、日記主欄位上移＋願景感恩折疊區、金屬質感武士與 12 英雄頭像（`renderHeroThumbnails`）、零依賴賽博浪人啟動動畫（`#lq-splash`）與重繪 Favicon／PWA 圖示。

### 三段式大後期系統（v6.68–v6.70，Schema `v7`）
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

### 六階段怪物／金幣曲線與溢出／AP 獨立乘區（v6.70）
- **`calcMonsterMaxHp`**：`1–100: 1.182`、`101–1000: 1.044`、`1001–3000: 1.022`、`3001–5000: 1.018`、`5001–8000: 1.015`、`8001+: 1.012`
- **`calcMonsterGold`**：`1–100: 1.148`、`101–1000: 1.037`、`1001–3000: 1.0185`、`3001–5000: 1.015`、`5001–8000: 1.0125`、`8001+: 1.010`
- **自律覺醒流（AP）全獨立乘區（`getApIndependentMults`）**：`sk_d1`（生活獎勵獨立倍率／Lv.15 全隊 `×1.35`）、`sk_d2`（Buff 持續＋離線獨立倍率）、`sk_d3`（連勝獨立倍率）、`sk_d4`（星塵獨立倍率＋金幣獨立倍率＋固定 `+2.5%/級` 掉箱）、`sk_d5`（全隊終傷＋聖物點獨立倍率）、`sk_d_t4` 輪迴超覺（轉生 SP＋全隊終傷獨立倍率）、`sk_inf_ap`（每級全隊終傷 `+12%`＋聖物點 `+10%` 獨立乘算）。
- **溢出轉換全獨立乘區（`getCombatOverflowSummary`）**：`dblToCloneDmgMult`（`1 + over*2.0`）、`critToCritDmgMult`（`1 + over*2.5`）、`costToGoldMult`（`1 + over*2.0`）、`cdrToSkillDmgMult`（`1 + over*2.5`）、`mobHpToBossDmgMult`（`1 + over*2.0`）、`bonusChestToRelicMult`（`1 + over*1.5`）。

### 轉生、SP 與寶箱經濟（v6.70）
- **轉生聖物點（`calcPrestigeRelicsForStage`）**：`<=3000` 為 `15 + (stg-99)^1.52 * 1.4`，`>3000` 以 `base3000 * ((stg-99)/2901)^1.62` 平滑銜接，乘以全部聖物倍率（含 `apMults.relicFinalMult` 與 `ovf.bonusChestToRelicMult`）。
- **SP 經濟**：`calcPrestigeSp` 為 `(3 + floor(((stage-100)/40)^0.68 * 2.0) + 首轉1) * prestigeSpFinalMult`；`getAvailableSkillPoints` 新增階段首破 SP（`100: +5 / 1000: +15 / 3000: +30 / 5000: +50 / 8000: +80`）；`BOSS_RUSH_TIERS` T1–T5 門檻 `5e15 / 2e25 / 5e40 / 2e56 / 1e73`，SP `4 / 8 / 14 / 22 / 35`（**`prestigeMult` 嚴格保持 `3 / 7 / 12 / 20 / 35`**）。
- **寶箱與滿池溢位（`openChests`）**：每 100 關掉 1 箱，額外掉箱硬上限 `+100%`（溢出轉聖物點獨立倍率）；SSR 第 800 關（3%）、2,000+ 關為 SR 16% / SSR 8%。全卡池 Lv.10 溢位改給 `Boss 金幣 ×5`＋`2% 聖物點（保底 10）`＋（`maxStage >= 1000` 時）`round(6 * abyssDustFinalMult)` 虛空星塵。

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

## 5. `index.html`（v6.70）關鍵定位表

| 區塊／函式 | 約略行號 | 用途 |
| :--- | :---: | :--- |
| `#lq-splash` | 784 | 賽博浪人啟動動畫（零依賴） |
| `EQUIPMENT_CATALOG` | 1227 | 裝備與套裝定義 |
| `HERO_CATALOG` | 1243 | 12 位英雄定義（`h_01`～`h_12`） |
| `HERO_MILESTONES` | 1271 | 英雄里程碑 |
| `ARTIFACT_CATALOG` | 1396 | 30 件聖物（3 波） |
| `SKILL_TREE_CATALOG` | 1444 | 四大流派天賦樹（含 AP 獨立乘區與 `sk_d_t4`） |
| `playSfx` / `syncSoundButtons` | 3330 / 3519 | 18 種立體音效引擎與頂部靜音同步 |
| `openArtifactOverdriveModal` | 3618 | 5,000 關聖物星界超頻系統 |
| `getApIndependentMults` | 3756 | 自律覺醒流 AP 獨立乘區彙總 |
| `EQUIP_OVERLIMIT_TIER_BONUS` / `getEquipStatSum` | 3829 / 3982 | 裝備超限倍率、星界詞條與詞條加總 |
| `calcMonsterMaxHp` | 4948 | 六階段怪物血量曲線 |
| `calcMonsterGold` | 4969 | 六階段怪物金幣曲線 |
| `calcPrestigeStartGold` | 5001 | 轉生起始金幣 |
| `runMilestoneUpgradePass` | 5091 | 一鍵／自動開階主邏輯 |
| `calcPrestigeRelicsForStage` | 5167 | 轉生聖物點計算（3,000+ 平滑連續） |
| `getDiscoverArtifactCost` | 5934 | 聖物探索成本曲線 |
| `getUpgradeArtifactCost` | 5943 | 聖物升級成本曲線 |
| `executePrestige` | 6132 | 轉生重置與自動開階觸發 |
| `startIdleEngine` | 6809 | 100ms 戰鬥主迴圈（含 1 秒自動開階） |
| `checkOfflineEarnings` | 7060 | 離線收益結算（含 AP 獨立離線倍率） |
| `buildSamurai3D` / `buildHeroGuard3D` | 8696 / 9192 | 3D 賽博武士與 12 位英雄護衛建模 |
| `buildMonster3D` / `buildTrialBoss3D` | 9383 / 10055 | 15 隻 3D 怪物魔王與 5 尊超巨型試煉王 |
| `renderBattleLoop` | 10954 | 戰鬥主繪製迴圈 |
| `updateHUD` / `updateBattleHudLive` | 11954 / 12032 | 全域 HUD 與戰鬥數據即時更新 |
| `CHANGELOG_ENTRIES` | 12825 | 版本更新紀錄（無劇透） |
| `guideSections` | 14408 | 遊戲指南（無劇透） |
| `drawThumbCyberFrame` / `renderHeroThumbnails` | 15341 / 15947 | 武士與 12 英雄金屬質感頭像繪製 |
| `renderBattleDrawer` | 15965 | 英雄／聖物／裝備／天賦抽屜渲染 |
| `upgradeSamurai` / `upgradeHero` | 16732 / 16742 | 武士／英雄手動升級 |
| `BOSS_RUSH_TIERS` | 22293 | 每週試煉王定義與倍率 |
| `openAbyssRiftModal` / `openEquipForgeModal` | 22751 / 23052 | 深淵裂隙（1,000+）與裝備超限（1,000+）／重鑄（3,000+） |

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
