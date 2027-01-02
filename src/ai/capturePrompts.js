/**
 * Dynamic capture prompt builder, strict Gemini OpenAPI 3.0 responseSchema,
 * and safe taxonomy normalizer.
 */

export const PAY_METHODS = Object.freeze(['行動支付', '信用卡', '現金', '轉帳']);

// Strict Gemini OpenAPI 3.0 subset: NO oneOf, anyOf, or additionalProperties.
export const CAPTURE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    transcript: { type: 'STRING' },
    summary: { type: 'STRING' },
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          kind: { type: 'STRING', enum: ['meal', 'transaction', 'note', 'journal', 'water', 'workout', 'weight'] },
          confidence: { type: 'STRING', enum: ['high', 'medium', 'low'] },
          estimated: { type: 'BOOLEAN' },
          date: { type: 'STRING', nullable: true },
          mealType: { type: 'STRING', nullable: true },
          content: { type: 'STRING', nullable: true },
          vision: { type: 'STRING', nullable: true },
          gratitudes: { type: 'ARRAY', items: { type: 'STRING' }, nullable: true },
          calories: { type: 'NUMBER', nullable: true },
          protein: { type: 'NUMBER', nullable: true },
          healthy: { type: 'BOOLEAN', nullable: true },
          txType: { type: 'STRING', enum: ['expense', 'income'], nullable: true },
          amount: { type: 'NUMBER', nullable: true },
          category: { type: 'STRING', nullable: true },
          pay: { type: 'STRING', enum: ['行動支付', '信用卡', '現金', '轉帳'], nullable: true },
          note: { type: 'STRING', nullable: true },
          title: { type: 'STRING', nullable: true },
          tags: { type: 'ARRAY', items: { type: 'STRING' }, nullable: true },
          ml: { type: 'NUMBER', nullable: true },
          workoutType: { type: 'STRING', nullable: true },
          parts: { type: 'ARRAY', items: { type: 'STRING' }, nullable: true },
          weightKg: { type: 'NUMBER', nullable: true },
          reps: { type: 'NUMBER', nullable: true },
          sets: { type: 'NUMBER', nullable: true },
          distance: { type: 'NUMBER', nullable: true },
          incline: { type: 'NUMBER', nullable: true },
          speed: { type: 'NUMBER', nullable: true },
          kg: { type: 'NUMBER', nullable: true },
        },
        required: ['kind', 'confidence', 'estimated'],
      },
    },
  },
  required: ['transcript', 'summary', 'items'],
};

function guessDefaultMealType(hour, mealTypes) {
  const list = Array.isArray(mealTypes) && mealTypes.length > 0 ? mealTypes : ['早餐', '午餐', '晚餐', '點心'];
  if (hour >= 5 && hour < 11 && list.includes('早餐')) return '早餐';
  if (hour >= 11 && hour < 15 && list.includes('午餐')) return '午餐';
  if (hour >= 17 && hour < 22 && list.includes('晚餐')) return '晚餐';
  if (list.includes('點心')) return '點心';
  return list[0];
}

function getTodayFormatted(now) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildCaptureSystemPrompt(state, { hint = 'auto', now = new Date(), targetDate = null } = {}) {
  const today = getTodayFormatted(now);
  const defaultDate = isValidDateStr(targetDate) ? targetDate.trim() : today;
  const weekday = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
  const hour = now.getHours();

  const mealTypes = (state && Array.isArray(state.mealTypes) && state.mealTypes.length > 0)
    ? state.mealTypes
    : ['早餐', '午餐', '晚餐', '點心'];
  const expCats = (state && state.financeCategories && Array.isArray(state.financeCategories.expense) && state.financeCategories.expense.length > 0)
    ? state.financeCategories.expense
    : ['餐飲', '交通', '生活日用', '娛樂休閒', '購物血拼', '學習投資', '健康醫療', '固定帳單', '其他'];
  const incCats = (state && state.financeCategories && Array.isArray(state.financeCategories.income) && state.financeCategories.income.length > 0)
    ? state.financeCategories.income
    : ['薪資', '獎金', '投資收益', '副業/其他'];
  const woCats = (state && Array.isArray(state.workoutCategories) && state.workoutCategories.length > 0)
    ? state.workoutCategories
    : ['胸部推力', '背部拉力', '腿部肌力', '肩臂核心', '跑步有氧', '球類運動', '伸展瑜珈'];
  const woParts = (state && Array.isArray(state.workoutBodyParts) && state.workoutBodyParts.length > 0)
    ? state.workoutBodyParts
    : ['上胸', '中胸', '下胸', '背闊肌', '腿後側', '股四頭肌', '核心', '心肺有氧'];

  const defaultMeal = guessDefaultMealType(hour, mealTypes);
  const hintNote = {
    auto: '自動偵測所有可能紀錄類型（包含每日日記 journal 與快速筆記 note），一句話或一張圖可能包含多筆。',
    diet: '使用者傾向記錄飲食；若畫面或描述同時出現價格／金額，請務必同時輸出 meal 與 transaction 兩筆。',
    receipt: '使用者傾向記錄收據或消費記帳；若為餐飲發票且可辨識出餐點內容，請同時輸出 transaction 與 meal 兩筆。',
    note: '使用者傾向將內容存為快速筆記（note），除非明確提到金額、餐飲、運動、飲水、體重或寫日記。',
    journal: `使用者正在「專注寫日記模式」（目標日期：${defaultDate}）。請將整段內容輕度順稿整理成 **單一筆 \`journal\` 紀錄**，並視內容抽離 \`gratitudes\`（最多 3 項）與 \`vision\`（若有提及）；**不要**額外拆出 meal / transaction / note / water / workout / weight 卡片。`,
    voice: '請先忠實將語音轉錄至 transcript，再拆解出所有結構化紀錄。',
  }[hint] || '自動偵測所有紀錄類型。';

  return [
    '你是 LifeQuest OS 個人生活紀錄助手，一律使用「繁體中文（台灣慣用語）」回覆 JSON。',
    `目前時間：${today}（星期${weekday}）${String(hour).padStart(2, '0')}:00，目標預設日期：${defaultDate}，預設餐別推測為「${defaultMeal}」。`,
    `模式提示：${hintNote}`,
    '',
    '【合法分類清單（務必從清單內挑選）】',
    `- 餐別 mealType：${mealTypes.join('、')}`,
    `- 支出分類 category (expense)：${expCats.join('、')}`,
    `- 收入分類 category (income)：${incCats.join('、')}`,
    `- 付款方式 pay：${PAY_METHODS.join('、')}（未提及時預設「行動支付」）`,
    `- 運動分類 workoutType：${woCats.join('、')}`,
    `- 訓練部位 parts：${woParts.join('、')}`,
    '',
    '【拆解規則】',
    '1. 支援單次拆出多筆不同類型紀錄（meal / transaction / journal / note / water / workout / weight）。',
    '2. **飲食＋價格雙卡規則**：在非 journal 專注模式下，只要同時提到餐點與花費（例：「午餐雞胸便當 150 元」或餐點收據照片），必須同時產出 1 筆 `meal` 與 1 筆 `transaction`（expense，餐飲分類）。',
    '3. 若是食物照片但未標示價格，只產出 `meal` 並依台灣常見份量合理估算熱量（calories）與蛋白質（protein），且標記 `estimated: true`、`confidence: "medium"`。',
    '4. 只要數值為 AI 推估（非使用者明說或發票明印），`estimated` 一律設為 `true`。',
    '5. **日記（journal）vs 快速筆記（note）判斷規則**：',
    '   - 個人今日回顧、心情抒發、感受反思、今日總結、感恩或願景，或明說「寫日記／記日記」→ 歸類為 `journal`。',
    '   - 靈感片段、待辦事項、提醒、購物清單、備忘錄 → 歸類為 `note`（給精簡 `title`、完整 `content` 與 1~3 個簡短 `tags`，不含 #）。',
    '   - 若為 `journal`，`content` 請採「**輕度順稿**」：去除口語贅字（嗯、啊、那個、然後一直重複）、補上正確繁中標點與自然分段，**保留原本語氣與事實細節**（禁止腦補、禁止硬壓成條列）。',
    '   - 若口述中明確提到感恩的事情，抽離填入 `gratitudes`（陣列，最多 3 項）；未提及填 `null`。',
    '   - 若口述中明確提到五年願景或長期人生目標，抽離填入 `vision`；未提及填 `null`。',
    '6. `transcript` 填入語音逐字稿或文字摘要；若為純圖片則填簡短畫面辨識描述。',
    '7. `summary` 用一句繁體中文總結拆出了哪些紀錄。',
    `8. 若明確提到相對日期（例：「昨天」、「前天」），請依目前時間 ${today} 換算成 \`YYYY-MM-DD\`；未指定時填入 \`null\`（系統會自動代入 ${defaultDate}）。`,
  ].join('\n');
}

function isValidDateStr(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.trim());
}

function toFiniteNum(v, fallback = null) {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function normalizeParsedCapture(raw, state, { fallbackDate, hint = 'auto' } = {}) {
  const today = isValidDateStr(fallbackDate) ? fallbackDate.trim() : getTodayFormatted(new Date());
  const mealTypes = (state && Array.isArray(state.mealTypes) && state.mealTypes.length > 0)
    ? state.mealTypes
    : ['早餐', '午餐', '晚餐', '點心'];
  const expCats = (state && state.financeCategories && Array.isArray(state.financeCategories.expense) && state.financeCategories.expense.length > 0)
    ? state.financeCategories.expense
    : ['餐飲', '其他'];
  const incCats = (state && state.financeCategories && Array.isArray(state.financeCategories.income) && state.financeCategories.income.length > 0)
    ? state.financeCategories.income
    : ['薪資', '副業/其他'];
  const woCats = (state && Array.isArray(state.workoutCategories) && state.workoutCategories.length > 0)
    ? state.workoutCategories
    : ['胸部推力', '跑步有氧'];
  const woParts = (state && Array.isArray(state.workoutBodyParts) && state.workoutBodyParts.length > 0)
    ? state.workoutBodyParts
    : [];

  const obj = raw && typeof raw === 'object' ? raw : {};
  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const defaultMeal = guessDefaultMealType(new Date().getHours(), mealTypes);
  const transcript = String(obj.transcript || '').trim();

  const items = [];
  for (const it of rawItems) {
    if (!it || typeof it !== 'object') continue;
    const kind = it.kind;
    let confidence = ['high', 'medium', 'low'].includes(it.confidence) ? it.confidence : 'medium';
    const estimated = !!it.estimated;
    const date = isValidDateStr(it.date) ? it.date.trim() : today;

    if (kind === 'meal') {
      const content = String(it.content || it.title || it.note || '').trim();
      if (!content) continue;
      const mealType = mealTypes.includes(it.mealType) ? it.mealType : defaultMeal;
      const calories = Math.max(0, Math.round(toFiniteNum(it.calories, 0) || 0));
      const protein = Math.max(0, Math.round(toFiniteNum(it.protein, 0) || 0));
      items.push({
        kind: 'meal',
        confidence,
        estimated: estimated || (calories > 0 && it.estimated !== false),
        date,
        mealType,
        type: mealType,
        content,
        calories,
        protein,
        healthy: !!it.healthy,
      });
    } else if (kind === 'transaction') {
      const txType = it.txType === 'income' ? 'income' : 'expense';
      const cats = txType === 'income' ? incCats : expCats;
      let category = String(it.category || '').trim();
      if (!cats.includes(category)) {
        if (txType === 'expense' && cats.includes('餐飲') && /餐|吃|便當|飲|咖啡/.test(String(it.note || it.content || ''))) {
          category = '餐飲';
        } else {
          category = cats.includes('其他') ? '其他' : cats[cats.length - 1];
        }
      }
      const rawAmt = toFiniteNum(it.amount, 0);
      const amount = Math.max(0, Math.round(rawAmt || 0));
      if (amount <= 0) confidence = 'low';
      const pay = PAY_METHODS.includes(it.pay) ? it.pay : '行動支付';
      items.push({
        kind: 'transaction',
        confidence,
        estimated,
        date,
        txType,
        amount,
        category,
        pay,
        note: String(it.note || it.title || it.content || '').trim(),
      });
    } else if (kind === 'journal') {
      const content = String(it.content || it.note || it.title || '').trim();
      const vision = String(it.vision || '').trim();
      const uniqueGrats = Array.isArray(it.gratitudes)
        ? Array.from(new Set(it.gratitudes.map((g) => String(g || '').trim()).filter(Boolean))).slice(0, 3)
        : [];
      if (!content && !vision && uniqueGrats.length === 0) continue;
      const gratitudes = [...uniqueGrats];
      while (gratitudes.length < 3) gratitudes.push('');
      items.push({
        kind: 'journal',
        confidence,
        estimated,
        date,
        content: content || uniqueGrats.join('；') || vision,
        vision,
        gratitudes,
        mergeMode: 'append',
      });
    } else if (kind === 'note') {
      const content = String(it.content || it.note || it.title || '').trim();
      const rawTitle = String(it.title || '').trim();
      if (!content && !rawTitle) continue;
      const tags = Array.isArray(it.tags)
        ? Array.from(new Set(it.tags.map((t) => String(t || '').trim().replace(/^#/, '')).filter(Boolean))).slice(0, 6)
        : [];
      items.push({
        kind: 'note',
        confidence,
        estimated,
        title: rawTitle || content.slice(0, 28),
        content: content || rawTitle,
        tags,
        category: String(it.category || '靈感').trim() || '靈感',
        pinned: false,
      });
    } else if (kind === 'water') {
      const ml = Math.round(toFiniteNum(it.ml, 0) || 0);
      if (ml <= 0) continue;
      items.push({
        kind: 'water',
        confidence,
        estimated,
        date,
        ml: Math.max(50, Math.min(5000, ml)),
      });
    } else if (kind === 'weight') {
      const rawKg = toFiniteNum(it.kg ?? it.weightKg, 0);
      const kg = +(rawKg || 0).toFixed(2);
      if (kg < 20 || kg > 250) continue;
      items.push({
        kind: 'weight',
        confidence,
        estimated,
        date,
        kg,
        note: String(it.note || '').trim(),
      });
    } else if (kind === 'workout') {
      const rawType = String(it.workoutType || it.content || '').trim();
      const workoutType = woCats.includes(rawType) ? rawType : (woCats[0] || rawType || '綜合訓練');
      const parts = Array.isArray(it.parts)
        ? it.parts.map((p) => String(p || '').trim()).filter((p) => woParts.length === 0 || woParts.includes(p))
        : [];
      if (!woCats.includes(rawType)) confidence = 'low';
      items.push({
        kind: 'workout',
        confidence,
        estimated,
        date,
        workoutType,
        parts,
        weightKg: toFiniteNum(it.weightKg, null),
        reps: toFiniteNum(it.reps, null),
        sets: toFiniteNum(it.sets, null),
        distance: toFiniteNum(it.distance, null),
        incline: toFiniteNum(it.incline, null),
        speed: toFiniteNum(it.speed, null),
        note: String(it.note || (rawType && rawType !== workoutType ? rawType : '')).trim(),
      });
    }
  }

  let finalItems = items;
  if (hint === 'journal') {
    const journalItems = items.filter((it) => it.kind === 'journal');
    if (journalItems.length > 0) {
      finalItems = journalItems;
    } else {
      const noteItems = items.filter((it) => it.kind === 'note');
      if (noteItems.length > 0) {
        const mergedContent = noteItems
          .map((n) => (n.content && n.title && n.content !== n.title && !n.content.startsWith(n.title)
            ? `${n.title}\n${n.content}`
            : (n.content || n.title)))
          .filter(Boolean)
          .join('\n\n');
        finalItems = [{
          kind: 'journal',
          confidence: noteItems[0].confidence || 'medium',
          estimated: false,
          date: today,
          content: mergedContent,
          vision: '',
          gratitudes: ['', '', ''],
          mergeMode: 'append',
        }];
      } else if (transcript) {
        finalItems = [{
          kind: 'journal',
          confidence: 'medium',
          estimated: false,
          date: today,
          content: transcript,
          vision: '',
          gratitudes: ['', '', ''],
          mergeMode: 'append',
        }];
      }
    }
  }

  return {
    transcript,
    summary: String(obj.summary || (finalItems.length > 0 ? `已識別 ${finalItems.length} 筆紀錄` : '未辨識出可儲存的項目')).trim(),
    items: finalItems,
  };
}
