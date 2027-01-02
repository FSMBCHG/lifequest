import { legacyApi, getState } from 'virtual:lq-legacy-core';
import { addQuickNote } from './quickNotes.js';

const KIND_LABELS = {
  meal: '飲食',
  transaction: '記帳',
  note: '快記',
  journal: '日記',
  water: '飲水',
  workout: '運動',
  weight: '體重',
};

export function recordWater(ml, { batchMode = false } = {}) {
  const st = getState();
  const amt = Math.round(Number(ml) || 0);
  if (!st || amt <= 0) return false;

  const today = legacyApi.getTodayStr();
  if (!st.waterLogs) st.waterLogs = {};
  if (!st.waterGoalRewarded) st.waterGoalRewarded = {};
  const prev = st.waterLogs[today] || 0;
  const next = Math.max(0, prev + amt);
  st.waterLogs[today] = next;
  const goal = (st.settings && st.settings.waterGoal) || 2000;

  const aw = typeof legacyApi.getArtifactAwakeningSummary === 'function' ? legacyApi.getArtifactAwakeningSummary() : { waterMult: 1 };
  const syn = (1 + legacyApi.getArtSum('waterSynergy')) * (aw ? aw.waterMult : 1);
  let gold = Math.round(14 * syn);
  let mana = Math.round(10 * syn);
  let reason = `飲水 +${amt}ml`;
  if (next >= goal && !st.waterGoalRewarded[today]) {
    st.waterGoalRewarded[today] = true;
    gold += Math.round(80 * syn);
    mana += 25;
    reason = `飲水達標 ${goal}ml！`;
    legacyApi.grantDisciplineExp(15, 'water_goal', 1);
  }
  legacyApi.grantLifeReward({ gold, mana, stat: 'vit', statGain: next >= goal && prev < goal ? 2 : 0, reason });
  if (next >= goal) legacyApi.checkHealthStreakMilestones('water');
  if (!batchMode) legacyApi.renderCurrentView();
  return true;
}

export function recordMeal({ date, type, content, calories = 0, protein = 0, healthy = false } = {}, { batchMode = false } = {}) {
  const st = getState();
  const text = String(content || '').trim();
  if (!st || !text) return false;

  const mealTypes = typeof legacyApi.getMealTypes === 'function' ? legacyApi.getMealTypes() : ['早餐', '午餐', '晚餐', '點心'];
  const resolvedType = mealTypes.includes(type) ? type : (mealTypes[0] || '午餐');
  if (!Array.isArray(st.meals)) st.meals = [];

  st.meals.unshift({
    id: legacyApi.uid('m'),
    date: date || legacyApi.getTodayStr(),
    type: resolvedType,
    content: text,
    calories: Math.max(0, Math.round(Number(calories) || 0)),
    protein: Math.max(0, Math.round(Number(protein) || 0)),
    healthy: !!healthy,
  });

  legacyApi.grantDisciplineExp(5, 'meal', 3);
  legacyApi.grantLifeReward({ gold: 25, mana: 6, stat: 'vit', statGain: 0, reason: `飲食：${text}` });
  legacyApi.checkHealthStreakMilestones('diet');
  if (!batchMode) legacyApi.renderCurrentView();
  return true;
}

export function recordWeight({ date, kg, note = '' } = {}, { batchMode = false } = {}) {
  const st = getState();
  const numKg = +(Number(kg) || 0).toFixed(2);
  if (!st || numKg < 20 || numKg > 250) return false;

  const targetDate = date || legacyApi.getTodayStr();
  if (!Array.isArray(st.weights)) st.weights = [];
  if (!st.weightRewarded) st.weightRewarded = {};

  const existing = st.weights.find((w) => w && w.date === targetDate);
  if (existing) {
    existing.kg = numKg;
    existing.note = String(note || '').trim();
  } else {
    st.weights.unshift({ id: legacyApi.uid('wt'), date: targetDate, kg: numKg, note: String(note || '').trim() });
  }

  if (!st.weightRewarded[targetDate]) {
    st.weightRewarded[targetDate] = true;
    legacyApi.grantDisciplineExp(10, 'weight', 1);
    legacyApi.grantLifeReward({ gold: 25, mana: 8, stat: 'vit', statGain: 1, reason: `體重追蹤：${numKg} kg` });
  } else if (!batchMode) {
    legacyApi.saveState();
    legacyApi.showToast(`已更新 ${targetDate} 體重為 ${numKg} kg`);
  }

  if (!batchMode) legacyApi.renderCurrentView();
  return true;
}

export function recordWorkout(
  { date, type, parts = [], weight, reps, sets, distance, incline, speed, note = '' } = {},
  { batchMode = false } = {}
) {
  const st = getState();
  const woType = String(type || '').trim();
  if (!st || !woType) return false;

  if (!Array.isArray(st.workouts)) st.workouts = [];
  const fields = typeof legacyApi.getCategoryFields === 'function' ? legacyApi.getCategoryFields(woType) : [];
  const entry = {
    id: legacyApi.uid('w'),
    date: date || legacyApi.getTodayStr(),
    type: woType,
    parts: Array.isArray(parts) ? parts.map((p) => String(p || '').trim()).filter(Boolean) : [],
    note: String(note || '').trim(),
  };

  const numericMap = { weight, reps, sets, distance, incline, speed };
  for (const k of fields) {
    const v = numericMap[k];
    if (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v))) {
      entry[k] = Number(v);
    }
  }

  st.workouts.unshift(entry);
  legacyApi.grantDisciplineExp(20, 'workout', 1);
  legacyApi.grantLifeReward({ gold: 25, mana: 15, relics: 2, stat: 'vit', statGain: 2, reason: `運動：${woType}` });
  legacyApi.checkHealthStreakMilestones('workout');
  if (!batchMode) legacyApi.renderCurrentView();
  return true;
}

export function recordTransaction(
  { date, txType = 'expense', amount, category, pay = '行動支付', note = '' } = {},
  { batchMode = false, skipDietFollowup = false } = {}
) {
  const st = getState();
  const numAmt = Number(amount);
  if (!st || !Number.isFinite(numAmt) || numAmt <= 0) return false;

  const targetDate = date || legacyApi.getTodayStr();
  const today = legacyApi.getTodayStr();
  const typeNormalized = txType === 'income' ? 'income' : 'expense';
  const cats = (st.financeCategories && st.financeCategories[typeNormalized]) || (typeNormalized === 'income' ? ['薪資', '副業/其他'] : ['餐飲', '其他']);
  const resolvedCat = cats.includes(category) ? category : (cats[cats.length - 1] || '其他');
  const noteStr = String(note || '').trim();

  if (!Array.isArray(st.transactions)) st.transactions = [];
  st.transactions.unshift({
    id: legacyApi.uid('tx'),
    date: targetDate,
    type: typeNormalized,
    category: resolvedCat,
    amount: Math.round(numAmt),
    pay: pay || '行動支付',
    note: noteStr,
  });

  if (typeNormalized === 'expense' && targetDate === today && st.noSpendDates && st.noSpendDates[today]) {
    delete st.noSpendDates[today];
    if (!batchMode) legacyApi.showToast('今日已新增支出，已自動解除「今日零消費」標記', 'info');
  }

  legacyApi.grantBalancedTxReward(Math.round(numAmt), `記帳：${noteStr || resolvedCat} NT$${Math.round(numAmt)}`);

  if (!batchMode) {
    legacyApi.renderCurrentView();
    if (!skipDietFollowup && typeNormalized === 'expense' && legacyApi.isDietRelatedFinanceCat(resolvedCat)) {
      legacyApi.openTxToDietConfirmModal({ name: noteStr || resolvedCat, category: resolvedCat, amount: Math.round(numAmt) });
    }
  }
  return true;
}

function normalizeGratitudesList(list) {
  const arr = Array.isArray(list) ? list : [];
  const cleaned = arr.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 3);
  while (cleaned.length < 3) cleaned.push('');
  return cleaned;
}

export function recordJournal(
  { date, content = '', vision = '', gratitudes = [], mergeMode = 'append' } = {},
  { batchMode = false } = {}
) {
  const st = getState();
  const cleanContent = String(content || '').trim();
  const cleanVision = String(vision || '').trim();
  const normalizedGrats = normalizeGratitudesList(gratitudes);
  const hasNewGrats = normalizedGrats.some(Boolean);
  if (!st || (!cleanContent && !cleanVision && !hasNewGrats)) return false;

  const targetDate = date || legacyApi.getTodayStr();
  if (!Array.isArray(st.journals)) st.journals = [];
  if (!st.journalRewarded) st.journalRewarded = {};

  const existing = st.journals.find((j) => j && j.date === targetDate);
  if (existing) {
    if (mergeMode === 'overwrite') {
      const nextContent = cleanContent || (existing.content !== undefined ? existing.content : [existing.wins, existing.reflect, existing.next].filter(Boolean).join('\n\n'));
      existing.content = nextContent;
      existing.wins = nextContent;
      if (cleanVision) existing.vision = cleanVision;
      if (hasNewGrats) existing.gratitudes = normalizedGrats;
    } else {
      const prevContent = (existing.content !== undefined
        ? String(existing.content || '')
        : [existing.wins, existing.reflect, existing.next].filter(Boolean).join('\n\n')).trim();
      if (cleanContent) {
        const mergedContent = prevContent ? `${prevContent}\n\n${cleanContent}` : cleanContent;
        existing.content = mergedContent;
        existing.wins = mergedContent;
      }
      if (cleanVision) {
        const prevVision = String(existing.vision || '').trim();
        if (!prevVision) existing.vision = cleanVision;
        else if (!prevVision.includes(cleanVision)) existing.vision = `${prevVision}\n${cleanVision}`;
      }
      if (hasNewGrats) {
        const prevGrats = Array.isArray(existing.gratitudes)
          ? existing.gratitudes.map((s) => String(s || '').trim()).filter(Boolean)
          : [];
        const merged = [...prevGrats];
        for (const g of normalizedGrats) {
          if (g && !merged.includes(g) && merged.length < 3) merged.push(g);
        }
        while (merged.length < 3) merged.push('');
        existing.gratitudes = merged;
      }
    }
    if (!batchMode) {
      legacyApi.saveState();
      legacyApi.showToast(`已更新 ${targetDate} 的日記`, 'success');
      legacyApi.renderCurrentView();
    }
    return true;
  }

  const finalContent = cleanContent || normalizedGrats.filter(Boolean).join('；') || cleanVision;
  st.journals.unshift({
    id: legacyApi.uid('jr'),
    kind: 'daily',
    date: targetDate,
    vision: cleanVision,
    gratitudes: normalizedGrats,
    content: finalContent,
    wins: finalContent,
    reflect: '',
    next: '',
  });
  if (!st.journalRewarded[targetDate]) {
    st.journalRewarded[targetDate] = true;
    legacyApi.grantDisciplineExp(20, 'journal', 1);
    legacyApi.grantLifeReward({ gold: 50, mana: 15, stat: 'spi', statGain: 1, reason: `撰寫每日日記 (${targetDate})` });
    legacyApi.checkHealthStreakMilestones('journal');
  } else if (!batchMode) {
    legacyApi.saveState();
    legacyApi.showToast(`已儲存 ${targetDate} 的日記`, 'success');
  }
  if (!batchMode) legacyApi.renderCurrentView();
  return true;
}

export function commitParsedBatch(items = []) {
  const byKind = {};
  let total = 0;

  for (const item of items) {
    if (!item || !item.kind) continue;
    let ok = false;
    switch (item.kind) {
      case 'water':
        ok = recordWater(item.ml, { batchMode: true });
        break;
      case 'meal':
        ok = recordMeal(item, { batchMode: true });
        break;
      case 'weight':
        ok = recordWeight(item, { batchMode: true });
        break;
      case 'workout':
        ok = recordWorkout(
          {
            date: item.date,
            type: item.workoutType || item.type,
            parts: item.parts,
            weight: item.weightKg ?? item.weight,
            reps: item.reps,
            sets: item.sets,
            distance: item.distance,
            incline: item.incline,
            speed: item.speed,
            note: item.note,
          },
          { batchMode: true }
        );
        break;
      case 'transaction':
        ok = recordTransaction(item, { batchMode: true, skipDietFollowup: true });
        break;
      case 'journal':
        ok = recordJournal(item, { batchMode: true });
        break;
      case 'note':
        ok = !!addQuickNote(
          {
            title: item.title,
            content: item.content,
            tags: item.tags,
            category: item.category || '靈感',
            pinned: !!item.pinned,
            source: item.source || 'ai',
          },
          { silent: true }
        );
        break;
      default:
        break;
    }

    if (ok) {
      total += 1;
      byKind[item.kind] = (byKind[item.kind] || 0) + 1;
    }
  }

  if (total > 0) {
    legacyApi.saveState();
    legacyApi.updateHUD(true);
    legacyApi.renderCurrentView();
    if (typeof legacyApi.playSfx === 'function') legacyApi.playSfx('habit');
    const summaryParts = Object.entries(byKind).map(([k, cnt]) => `${KIND_LABELS[k] || k}×${cnt}`);
    legacyApi.showToast(`已一次存入 ${total} 筆紀錄（${summaryParts.join('・')}）`, 'success');
  }

  return { total, byKind };
}
