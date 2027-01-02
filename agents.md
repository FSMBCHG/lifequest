# LifeQuest OS — 專案交接與開發規範（AGENTS.md）

> 給 **Antigravity**（或任何 AI 開發代理人）直接讀取的精簡專案總規則。詳細歷史版本數值快照（v6.61–v6.83）已封存於 [docs/version-history.md](docs/version-history.md)，需要回溯公式歷史時再查閱。

---

## 1. 專案總覽

- **專案名稱**：LifeQuest OS
- **目前正式版本**：**v7.4.0**（`2027-01-02`，Schema `v16`）
- **架構**：**Vite 6 + Tailwind CSS v3 + 標準離線 PWA（`vite-plugin-pwa`）+ Vitest**
  - 既有核心邏輯切分為 `src/legacy/` 下 **22 個領域模組**，透過 `scripts/vite-plugin-lq-legacy.js` 以 `MagicString.Bundle` 虛擬組裝為 `virtual:lq-legacy-core`（含 source map 與 HMR）。
  - 所有新模組（`src/core/*`、`src/life/*`、`src/ai/*`、`src/main.js`）皆採純 **ES Modules**。
  - 相依套件全數本地打包並由 Workbox 預快取（無執行期 CDN 依賴，支援離線開啟與桌面長按捷徑）。
- **部署網址**：`https://fsmbchg.github.io/lifequest/`（GitHub Actions 自動測試、建置 `dist/` 並部署至 GitHub Pages）
- **語言與用語**：繁體中文（台灣慣用語）
- **主力裝置**：Samsung Galaxy Z Fold 7（摺疊單手／展開雙欄）與桌面瀏覽器
- **存檔方式**：純前端本地優先（`StorageAdapter` 預設實作 `LocalIdbStorageAdapter`），完整保留既有鍵名（`lifequest_os_v3_cyber_samurai`、`lifequest_os_v3_backup_prev`、`lifequest_os_v3_corrupt_raw`、`LifeQuestCyberDB`/`state`）確保舊存檔 100% 無損。
- **核心設計理念**：**聚焦「生活紀錄 → 使遊戲角色變強」**，絕不因為沒做生活紀錄就硬鎖遊戲進度；生活紀錄是加速器，避免臃腫 RPG 雜務。
- **六階段長線推關架構（一年以上目標）**：
  - 新手期（1–100）／前期（101–1,000：深淵裂隙＆星界超限）／中期（1,001–3,000：Wave 3 聖物＆雙星界詞條重鑄）／後期・上（3,001–5,000：聖物星界超頻 2.0）／後期・下（5,001–8,000）／大後期（8,001+，10,000+ 星界奇點殿堂＆滿裝 100/100 星界秘寶轉蛋機）

---

## 2. 開發鐵則（不可違反）

1. **【最高優先】資源調整必做跨系統平衡連動檢查**
   每次調整任何資源類數值（**金幣、聖物點、天賦點 SP、自律點 AP、寶箱、星塵、星金核** 等），必須一併檢視所有相關系統是否出現連鎖失衡（消耗／升級／探索曲線、裝備與套裝倍率、技能樹與里程碑、每週試煉王、離線收益與轉生起始資源、關卡解鎖門檻），並在回覆中主動回報檢視結果。
2. **零劇透原則（No-Spoiler Rule）**
   - 玩家可見 UI、`guideSections`、`ROADMAP_STAGES`、`INFO_TIPS`、`CHANGELOG_ENTRIES` **禁止**寫出內部平衡公式、精確指數曲線或內部 ID。
3. **UI 與互動紅線**
   - **禁止**使用瀏覽器原生 `alert()`、`confirm()`、`prompt()`（含 PWA 更新提示一律採非阻塞橫幅／Toast）。
   - **禁止**隱藏主頁籤；未解鎖功能保留位置並套用 `.lq-locked` + `FEATURE_GATES`（**`codex` 永久開放不鎖定**）。
   - 主要紀錄列表統一使用 **`✎` 編輯按鈕＋編輯視窗底部兩段式刪除**，不要在列表列放外露 `✕` 刪除鈕。
   - 傳給 `colorizeStatText()` 的字串內**禁止**包含 HTML 標籤。
   - 啟動頁籤：教學完成／略過後預設開啟 **`dashboard`**（教學期間維持 **`battle`**）。
   - 記帳明細預設範圍：`今日`（`financeListScope = 'today'`）。
   - 裝備抽屜 4 格單件換裝區預設收合。
   - 移除重複 DOM 元素時，務必對 `updateHUD()` 等寫入點加上 null guard。
4. **效能與戰鬥紅線**
   - **禁止**在 Canvas 每幀繪製中使用 `ctx.shadowBlur`。
   - **保留**隱藏測試者入口 `secretTesterTap()`（含 `修改最大關卡數`）。
   - **離線結算規則**：維持 `offMult` 乘在 `effDps` 上且忽略 `bossFailed`。
   - **星界覺醒規則**：英雄上限 `HERO_MAX_LV = 6000`（每千級無縫自動進階 ★1～★5、不重置等級）。
5. **Phase 2 預留安全邊界**
   - 任何未來 BYOK AI 金鑰（如 Gemini API Key）必須獨立儲存，**禁止**寫入 `state` 或出現在匯出 JSON 備份中。

---

## 3. 目前系統速覽（v7.4.0 / Schema `v16`）

> 完整數值公式、各版改動細節與遷移紀錄請見 [docs/version-history.md](docs/version-history.md)。

- **戰場與大後期**：真 2.5D PBR 3D 戰場（Three.js + `monsterPool` + 2D 自動降級）、雙匯流排沉穩賽博電漿重低音音效、6 階段怪物／金幣曲線（`log10` 防溢位）、0.20s 最低擊殺間隔、溢傷跳關上限 `15→30`、動態離線推關上限（60%/85%）、1,000 關深淵裂隙＆星界超限、3,000 關雙星界詞條重鑄與 `art_27` 雙軌破界核心（上限 Lv.25 / OC+5 Lv.40）、5,000 關聖物星界超頻 2.0、每週 Boss Rush T1–T5＋EX 無盡破界階（EX-1～EX-21，含永久 `allTimeBestTier`、萬關後星金核獎勵與兩枚 SSR 稱號）、10,000 關奇點殿堂（含每轉奇點超熔與三軌換匯）、滿裝 100/100 星界秘寶轉蛋機（24 顆五階純經濟晶片＋四軌保底＋天井商店）。
- **裝備與流派**：4 格戰鬥槽＋4 格全自動生活副槽（5 套生活裝收藏永久疊加）、3 大戰鬥流派預設組。
- **自律與引導**：雙引擎超級膨脹（`game.discipline`）、外掛引擎熱度（2 模組維護＋首日保護）、精簡 7 步核心新手引導＋全長線條件解鎖＋動態六階段路線圖＋20 組 `ⓘ` 微提示。
- **AI 萬用紀錄、語音寫日記與快速筆記（v7.0–v7.4）**：全裝置統一底部對稱 Dock（戰場・習慣・日記｜中央凸起 AI 快記｜總覽・健康・記帳，移除左側欄與右下角懸浮球）、一鍵直錄底部抽屜（同手勢同步啟動麥克風、停錄／拍照即自動送 AI 解析）、雙軌 AI 語音寫日記（中央 AI 自動辨識日記 vs 快記且支援多卡拆解；日記頁頂部「🎙️ 語音寫日記」綁定選定日期專注輕度順稿與離線直存；確認卡支援「日記⇄快記」1 鍵互換、願景／感恩智慧展開與同日「接續附加／覆蓋」切換）、升級 Gemini 模型清單與 `AQ.` 金鑰診斷引導（v7.2.1）、Google Gemini BYOK（金鑰獨立存於 `lifequest_os_ai_config_v1`）、零落地拍照壓縮與純生活工具快速筆記靈感匣（零遊戲資源獎勵）。
- **PWA 自動更新與頂部個人中樞（v7.2–v7.2.2）**：靜態 `public/icons/*`、`dist/manifest.webmanifest`（含 4 桌面長按捷徑與 `share_target`）、Workbox 離線快取與靜默自動更新（`autoUpdate` + `skipWaiting` + `clientsClaim`，已移除底部更新懸浮列）、開啟 App 自動彈出版本更新字卡（每版一次、智慧避讓其他視窗與捷徑、`lifequest_os_last_seen_ver_v1` 獨立存放）、極簡頂部頁首與左上角「自律等級 LV 徽章」（階級外框・超細 EXP 條・降載警示脈衝・合併待領角標，點開統一三頁籤「個人中樞」智慧切頁）、Vitest 黃金快照（`tests/fixtures/v683-golden.json`）。

---

## 4. 已否決／暫緩清單

- **已否決（不要再提）**：T4 天賦雙選一 Keystone 切換。
- **暫緩／待選**：提醒機制（`.ics`／`Notification` API）、賽博無盡高塔、英雄 ★5 以上超越、商業化／App Store 上架、雲端同步與多人後端代理（已預留 `StorageAdapter` 與 `AIProvider` 介面）。

---

## 5. 模組架構地圖

| 路徑 | 職責 |
| :--- | :--- |
| `index.html` | 精簡入口骨架（統一頂部列＋全裝置 3＋1＋3 底部對稱 Dock、`#lq-splash`、版面容器） |
| `vite.config.js` / `tailwind.config.js` / `postcss.config.js` | Vite 建置、`base: '/lifequest/'`、PWA Manifest/Workbox、手動 chunk 與 Vitest 設定 |
| `scripts/vite-plugin-lq-legacy.js` | 將 `src/legacy/*.js` 虛擬組裝為 `virtual:lq-legacy-core`（`bindWindowGlobals` / `bootLegacyApp` / `legacyApi`） |
| `scripts/generate-icons.mjs` | 由原賽博浪人 SVG 產出 `public/icons/*` 靜態 PWA 圖示 |
| `src/main.js` | ESM 啟動入口（載入 CSS → `bootstrapGlobals` → 綁定 legacy & Phase 2 全域 → 啟動 → 捷徑路由 → 版本更新字卡 → PWA 靜默自動更新） |
| `src/styles/main.css` | Tailwind 指令＋全站賽博霓虹、底部 Dock 發光主鈕與底部抽屜 Modal 樣式 |
| `src/core/storageAdapter.js` | `StorageAdapter` 抽象介面與 `LocalIdbStorageAdapter`（保留既有鍵名） |
| `src/core/bootstrapGlobals.js` | 掛載 `window.THREE`、`Chart`（`chart.js/auto`）、`lucide`（含 `{ icons }`）、`confetti`、`__LQ_STORAGE__` |
| `src/core/pwaUpdater.js` | 設定頁手動強制更新檢查（僅清除靜態 Cache Storage，絕不清除存檔） |
| `src/core/updateNotice.js` | 開啟 App 版本更新字卡（每版一次、避讓其他視窗與捷徑、`lifequest_os_last_seen_ver_v1` 獨立存放） |
| `src/life/lifeActions.js` | 共用程式化生活寫入層（飲水／飲食／體重／運動／記帳／日記 `recordJournal` 與 `commitParsedBatch`） |
| `src/life/quickNotes.js` | 快速筆記靈感匣 CRUD、搜尋／標籤／置頂、轉小目標、併入日記（零遊戲獎勵） |
| `src/ai/aiProvider.js` | 可擴充 `AIProvider` 註冊中心與獨立 BYOK 設定（`lifequest_os_ai_config_v1`） |
| `src/ai/capturePrompts.js` | 動態個人分類與雙軌日記 Prompt、嚴格 Gemini OpenAPI 3.0 `responseSchema` 與安全正規化 |
| `src/ai/geminiProvider.js` | Google Gemini REST 多模態解析與連線測試（`x-goog-api-key` header） |
| `src/ai/voiceRecorder.js` | 雙軌語音（`MediaRecorder` 音量條與釋放＋Web Speech API 離線備軌） |
| `src/ai/imageCompressor.js` | 零落地離屏 Canvas JPEG 壓縮（≤1024px，純記憶體暫存） |
| `src/ai/batchConfirmModal.js` | 可勾選／可編輯批次預填確認卡（含動態記帳分類、日記⇄快記 1 鍵互換、願景感恩智慧展開與同日附加／覆蓋切換） |
| `src/ai/captureUi.js` | 一鍵直錄底部抽屜（萬用＋專注語音寫日記與離線直存）、拍照即自動解析、URL 捷徑路由與設定頁 Gemini UI |
| `src/ai/phase2Bridge.js` | 集中註冊 Phase 2 所有 HTML 內嵌事件所需 `window.*` 函式 |
| `src/legacy/01_catalogs_equip.js` | 儲存鍵常數、`TIER_INFO`、`EQUIPMENT_CATALOG`、`EQUIP_SETS` |
| `src/legacy/02_catalogs_heroes_artifacts_skills.js` | 英雄、聖物、天賦樹、稱號、成就圖鑑與 2D 怪物定義 |
| `src/legacy/03_core_state_migrations.js` | 快取失效、防溢位工具、`createDefaultState`、`STATE_MIGRATIONS`（v1→v16）、`loadState`/`saveState`/`initLegacyState` |
| `src/legacy/04_core_audio.js` | 煙火、分頁切換暫停與雙匯流排賽博重低音音效引擎 |
| `src/legacy/05_game_overdrive_singularity.js` | 5,000 關聖物超頻 2.0、10,000 關奇點殿堂與每轉超熔 |
| `src/legacy/06_game_astral_gacha.js` | 滿裝 100/100 星界秘寶轉蛋機與天井商店 |
| `src/legacy/07_game_discipline_equips.js` | 聖物／∞ 天賦／AP 乘區、自律雙引擎與熱度、裝備超限／雙詞條、生活副槽與 `INFO_TIPS` |
| `src/legacy/08_game_formulas_achievements.js` | 六階段怪物血量／金幣、O(1) 成本加總、轉生公式與成就系統 |
| `src/legacy/09_game_economy_combat.js` | 寶箱、聖物探索升級、轉生執行、100ms 戰鬥主迴圈與離線結算 |
| `src/legacy/10_render_battle2d.js` | 2D 像素賽博武士、裝備光環與特效 |
| `src/legacy/11a_render_battle3d_engine.js` | `Battle3DEngine`（Three.js PBR、3D 武士／英雄／怪／試煉王、`monsterPool`） |
| `src/legacy/11b_render_battle_loop.js` | 戰場主繪製迴圈與試煉王降臨演出 |
| `src/legacy/12_render_hud_nav.js` | 全域 HUD、DOM diff 節流、Toast、Modal（含 `bindModalRootClick`、AI 球顯隱與清理）與導覽切換 |
| `src/legacy/13_view_battle_arena.js` | 戰場頁版面、流派預設組與卡王橫條 |
| `src/legacy/14_docs_roadmap_changelog_guide.js` | `ROADMAP_STAGES`、`CHANGELOG_ENTRIES`、`guideSections`、`statGroups` |
| `src/legacy/15_view_allstats_drawer.js` | 總數值表、頭像離線快取、戰鬥抽屜渲染與轉生確認視窗 |
| `src/legacy/16_view_onboarding_quests.js` | 兩層式新手引導、條件教學與任務中心 |
| `src/legacy/17_view_dashboard_habits.js` | 總覽（含靈感收件匣）與習慣／短期目標／專案視圖 |
| `src/legacy/18_view_health.js` | 健康頁（飲水、體重、飲食含拍照／語音捷徑、運動、圖表與自訂管理） |
| `src/legacy/19_view_finance.js` | 記帳頁（明細含拍收據／語音捷徑、冷卻區、預算、固定收支與圖表） |
| `src/legacy/20_view_review.js` | 每日日記（含綁定選定日期之「語音寫日記」捷徑）｜快速筆記雙子分頁視圖與月曆詳情 |
| `src/legacy/21_view_titles_rift_forge_settings.js` | 稱號炫耀卡、每週試煉、深淵裂隙、裝備超限重鑄、設定（含 Gemini BYOK）與備份／CSV 匯出 |
| `tests/` | `formulas.test.js`、`migrations.test.js`、`globalsAudit.test.js`、`boot.test.js`、`aiParser.test.js`、`updateNotice.test.js`、`trialBreakerAndBossRushEx.test.js`、`aiJournal.test.js` |
| `.github/workflows/deploy.yml` | Push `main` → `npm ci` → `TZ=UTC npm test` → `npm run build` → Deploy Pages |

---

## 6. 每次改版標準流程與省 Token 規範

1. **省 Token 讀取原則**：直接依第 5 節模組地圖開啟對應檔案（新功能一律寫為獨立 ESM 模組），避免全專案大範圍掃描；除非使用者要求，不主動啟動瀏覽器子代理截圖。
2. **分支與發佈流程**：直接於 `main` 開發、驗證後 `git commit && git push origin main`，由 GitHub Actions 自動執行測試並部署正式站。
3. **資源改動連動檢查**：若碰到任何資源數值，執行第 2 節第 1 條的跨系統平衡驗證；若為刻意公式調整，同步更新 `tests/fixtures/v683-golden.json` 並說明理由。
4. **同步文案**：在 `src/legacy/14_docs_roadmap_changelog_guide.js` 的 `CHANGELOG_ENTRIES` 最上方補上無劇透繁中紀錄；動到規則或動線時同步更新 `guideSections`。
5. **驗證與紅線檢查**：
   - `TZ=UTC npm test && npm run build` 必須全綠通過。
   - 確認程式碼無新增 `ctx.shadowBlur` 與原生 `alert()`、`confirm()`、`prompt()`。
6. **確認完成後直接提交並推送 `main`**，回覆維持精簡條列。
