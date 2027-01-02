import { legacyApi, getState } from 'virtual:lq-legacy-core';
import { commitParsedBatch } from '../life/lifeActions.js';
import { PAY_METHODS } from './capturePrompts.js';

let _confirmDraft = null;

const KIND_META = Object.freeze({
  meal: { label: '飲食', icon: '🥗', cardCls: 'border-emerald-500/40 bg-emerald-950/15', badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35' },
  transaction: { label: '記帳', icon: '🧾', cardCls: 'border-amber-500/40 bg-amber-950/15', badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/35' },
  note: { label: '快速筆記', icon: '💡', cardCls: 'border-cyan-500/40 bg-cyan-950/15', badgeCls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/35' },
  water: { label: '飲水', icon: '💧', cardCls: 'border-sky-500/40 bg-sky-950/15', badgeCls: 'bg-sky-500/20 text-sky-200 border-sky-400/35' },
  workout: { label: '運動', icon: '🏋️', cardCls: 'border-fuchsia-500/40 bg-fuchsia-950/15', badgeCls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/35' },
  weight: { label: '體重', icon: '⚖️', cardCls: 'border-violet-500/40 bg-violet-950/15', badgeCls: 'bg-violet-500/20 text-violet-200 border-violet-400/35' },
});

function renderItemFieldsHtml(item, idx, st) {
  const esc = legacyApi.esc;
  const mealTypes = (st && Array.isArray(st.mealTypes) && st.mealTypes.length > 0)
    ? st.mealTypes
    : ['早餐', '午餐', '晚餐', '點心'];
  const expCats = (st && st.financeCategories && Array.isArray(st.financeCategories.expense) && st.financeCategories.expense.length > 0)
    ? st.financeCategories.expense
    : ['餐飲', '其他'];
  const incCats = (st && st.financeCategories && Array.isArray(st.financeCategories.income) && st.financeCategories.income.length > 0)
    ? st.financeCategories.income
    : ['薪資', '副業/其他'];
  const woCats = (st && Array.isArray(st.workoutCategories) && st.workoutCategories.length > 0)
    ? st.workoutCategories
    : ['胸部推力', '跑步有氧'];

  if (item.kind === 'meal') {
    return `
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <select id="bc-meal-type-${idx}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white">
          ${mealTypes.map((t) => `<option value="${esc(t)}" ${item.mealType === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
        </select>
        <input id="bc-meal-cal-${idx}" type="number" min="0" value="${Number(item.calories) || 0}" placeholder="熱量 kcal" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <input id="bc-meal-pro-${idx}" type="number" min="0" value="${Number(item.protein) || 0}" placeholder="蛋白質 g" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
        <input id="bc-meal-content-${idx}" type="text" value="${esc(item.content || '')}" placeholder="餐點內容" class="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <input id="bc-date-${idx}" type="date" value="${esc(item.date || legacyApi.getTodayStr())}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
      </div>
      <label class="inline-flex items-center gap-1.5 text-[11px] text-emerald-200 cursor-pointer">
        <input id="bc-meal-healthy-${idx}" type="checkbox" ${item.healthy ? 'checked' : ''} class="w-3.5 h-3.5 accent-emerald-400" />
        <span>標記為健康餐點</span>
      </label>
    `;
  }

  if (item.kind === 'transaction') {
    const isInc = item.txType === 'income';
    const cats = isInc ? incCats : expCats;
    return `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select id="bc-tx-type-${idx}" onchange="onBatchTxTypeChange(${idx})" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white">
          <option value="expense" ${!isInc ? 'selected' : ''}>支出</option>
          <option value="income" ${isInc ? 'selected' : ''}>收入</option>
        </select>
        <input id="bc-tx-amt-${idx}" type="number" min="1" value="${Number(item.amount) || ''}" placeholder="金額" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <select id="bc-tx-cat-${idx}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white">
          ${cats.map((c) => `<option value="${esc(c)}" ${item.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <select id="bc-tx-pay-${idx}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white">
          ${PAY_METHODS.map((p) => `<option value="${esc(p)}" ${item.pay === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
        </select>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input id="bc-tx-note-${idx}" type="text" value="${esc(item.note || '')}" placeholder="備註／品項" class="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <input id="bc-date-${idx}" type="date" value="${esc(item.date || legacyApi.getTodayStr())}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
      </div>
    `;
  }

  if (item.kind === 'note') {
    const tagsStr = Array.isArray(item.tags) ? item.tags.join(', ') : '';
    return `
      <input id="bc-note-title-${idx}" type="text" value="${esc(item.title || '')}" placeholder="筆記標題" class="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white font-semibold" />
      <textarea id="bc-note-content-${idx}" rows="3" placeholder="筆記內容" class="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white leading-relaxed">${esc(item.content || '')}</textarea>
      <div class="flex flex-wrap items-center gap-2">
        <input id="bc-note-tags-${idx}" type="text" value="${esc(tagsStr)}" placeholder="標籤（逗號分隔）" class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-white" />
        <label class="inline-flex items-center gap-1.5 text-[11px] text-cyan-200 cursor-pointer shrink-0">
          <input id="bc-note-pin-${idx}" type="checkbox" ${item.pinned ? 'checked' : ''} class="w-3.5 h-3.5 accent-cyan-400" />
          <span>置頂</span>
        </label>
      </div>
    `;
  }

  if (item.kind === 'water') {
    return `
      <div class="flex items-center gap-2">
        <input id="bc-water-ml-${idx}" type="number" min="50" max="5000" step="50" value="${Number(item.ml) || 250}" class="w-32 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <span class="text-xs text-sky-200">ml（今日累計飲水）</span>
      </div>
    `;
  }

  if (item.kind === 'weight') {
    return `
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <input id="bc-weight-kg-${idx}" type="number" min="20" max="250" step="0.01" value="${Number(item.kg) || ''}" placeholder="體重 kg" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <input id="bc-weight-note-${idx}" type="text" value="${esc(item.note || '')}" placeholder="備註（選填）" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <input id="bc-date-${idx}" type="date" value="${esc(item.date || legacyApi.getTodayStr())}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
      </div>
    `;
  }

  if (item.kind === 'workout') {
    const partsStr = Array.isArray(item.parts) ? item.parts.join(', ') : '';
    return `
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <select id="bc-wo-type-${idx}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white">
          ${woCats.map((c) => `<option value="${esc(c)}" ${item.workoutType === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <input id="bc-wo-parts-${idx}" type="text" value="${esc(partsStr)}" placeholder="部位（逗號分隔）" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
        <input id="bc-date-${idx}" type="date" value="${esc(item.date || legacyApi.getTodayStr())}" class="px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <input id="bc-wo-weight-${idx}" type="number" step="any" value="${item.weightKg ?? ''}" placeholder="重量 kg" class="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-white" />
        <input id="bc-wo-reps-${idx}" type="number" step="1" value="${item.reps ?? ''}" placeholder="次數" class="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-white" />
        <input id="bc-wo-sets-${idx}" type="number" step="1" value="${item.sets ?? ''}" placeholder="組數" class="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-white" />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <input id="bc-wo-dist-${idx}" type="number" step="any" value="${item.distance ?? ''}" placeholder="距離 km" class="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-white" />
        <input id="bc-wo-incline-${idx}" type="number" step="any" value="${item.incline ?? ''}" placeholder="坡度 %" class="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-white" />
        <input id="bc-wo-speed-${idx}" type="number" step="any" value="${item.speed ?? ''}" placeholder="速度 km/h" class="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-[11px] text-white" />
      </div>
      <input id="bc-wo-note-${idx}" type="text" value="${esc(item.note || '')}" placeholder="備註（選填）" class="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-white" />
    `;
  }

  return '';
}

export function onBatchTxTypeChange(idx) {
  const st = getState();
  const typeEl = document.getElementById(`bc-tx-type-${idx}`);
  const catEl = document.getElementById(`bc-tx-cat-${idx}`);
  if (!typeEl || !catEl) return;
  const isInc = typeEl.value === 'income';
  const cats = (st && st.financeCategories && st.financeCategories[isInc ? 'income' : 'expense'])
    || (isInc ? ['薪資', '副業/其他'] : ['餐飲', '其他']);
  const esc = legacyApi.esc;
  catEl.innerHTML = cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
}

export function updateBatchConfirmCount() {
  if (!_confirmDraft) return;
  const count = _confirmDraft.items.reduce((acc, _, idx) => {
    const chk = document.getElementById(`bc-enable-${idx}`);
    return acc + (chk && chk.checked ? 1 : 0);
  }, 0);
  const btn = document.getElementById('bc-submit-btn');
  if (btn) {
    btn.textContent = count > 0 ? `確認並存入（${count} 筆）` : '請至少勾選 1 筆';
    btn.disabled = count === 0;
  }
}

export function retryCaptureFromBatch() {
  const cb = _confirmDraft && _confirmDraft.onBack;
  _confirmDraft = null;
  if (typeof cb === 'function') cb();
  else if (typeof window.openCaptureModal === 'function') window.openCaptureModal({ mode: 'auto' });
}

export function submitBatchConfirm() {
  if (!_confirmDraft) return;
  const src = _confirmDraft.source || 'ai';
  const toCommit = [];

  _confirmDraft.items.forEach((orig, idx) => {
    const chk = document.getElementById(`bc-enable-${idx}`);
    if (!chk || !chk.checked) return;
    const dateVal = document.getElementById(`bc-date-${idx}`)?.value || orig.date || legacyApi.getTodayStr();

    if (orig.kind === 'meal') {
      const content = document.getElementById(`bc-meal-content-${idx}`)?.value.trim() || '';
      if (!content) return;
      toCommit.push({
        kind: 'meal',
        date: dateVal,
        type: document.getElementById(`bc-meal-type-${idx}`)?.value || orig.mealType,
        content,
        calories: Number(document.getElementById(`bc-meal-cal-${idx}`)?.value) || 0,
        protein: Number(document.getElementById(`bc-meal-pro-${idx}`)?.value) || 0,
        healthy: !!document.getElementById(`bc-meal-healthy-${idx}`)?.checked,
      });
    } else if (orig.kind === 'transaction') {
      const amount = Number(document.getElementById(`bc-tx-amt-${idx}`)?.value) || 0;
      if (amount <= 0) return;
      toCommit.push({
        kind: 'transaction',
        date: dateVal,
        txType: document.getElementById(`bc-tx-type-${idx}`)?.value || 'expense',
        amount,
        category: document.getElementById(`bc-tx-cat-${idx}`)?.value || orig.category,
        pay: document.getElementById(`bc-tx-pay-${idx}`)?.value || '行動支付',
        note: document.getElementById(`bc-tx-note-${idx}`)?.value.trim() || '',
      });
    } else if (orig.kind === 'note') {
      const title = document.getElementById(`bc-note-title-${idx}`)?.value.trim() || '';
      const content = document.getElementById(`bc-note-content-${idx}`)?.value.trim() || '';
      if (!title && !content) return;
      const tagsRaw = document.getElementById(`bc-note-tags-${idx}`)?.value || '';
      toCommit.push({
        kind: 'note',
        title,
        content,
        tags: tagsRaw.split(/[\s,，、#]+/).map((t) => t.trim()).filter(Boolean),
        pinned: !!document.getElementById(`bc-note-pin-${idx}`)?.checked,
        category: orig.category || '靈感',
        source: src === 'voice' ? 'voice' : 'ai',
      });
    } else if (orig.kind === 'water') {
      const ml = Number(document.getElementById(`bc-water-ml-${idx}`)?.value) || 0;
      if (ml > 0) toCommit.push({ kind: 'water', ml });
    } else if (orig.kind === 'weight') {
      const kg = Number(document.getElementById(`bc-weight-kg-${idx}`)?.value) || 0;
      if (kg >= 20 && kg <= 250) {
        toCommit.push({
          kind: 'weight',
          date: dateVal,
          kg,
          note: document.getElementById(`bc-weight-note-${idx}`)?.value.trim() || '',
        });
      }
    } else if (orig.kind === 'workout') {
      const partsRaw = document.getElementById(`bc-wo-parts-${idx}`)?.value || '';
      toCommit.push({
        kind: 'workout',
        date: dateVal,
        workoutType: document.getElementById(`bc-wo-type-${idx}`)?.value || orig.workoutType,
        parts: partsRaw.split(/[,，、]+/).map((p) => p.trim()).filter(Boolean),
        weightKg: document.getElementById(`bc-wo-weight-${idx}`)?.value,
        reps: document.getElementById(`bc-wo-reps-${idx}`)?.value,
        sets: document.getElementById(`bc-wo-sets-${idx}`)?.value,
        distance: document.getElementById(`bc-wo-dist-${idx}`)?.value,
        incline: document.getElementById(`bc-wo-incline-${idx}`)?.value,
        speed: document.getElementById(`bc-wo-speed-${idx}`)?.value,
        note: document.getElementById(`bc-wo-note-${idx}`)?.value.trim() || '',
      });
    }
  });

  if (toCommit.length === 0) {
    legacyApi.showToast('請至少保留 1 筆有效項目', 'info');
    return;
  }

  _confirmDraft = null;
  commitParsedBatch(toCommit);
  legacyApi.closeModal();
}

export function openBatchConfirmModal(parsedResult, { source = 'ai', onBack } = {}) {
  const st = getState();
  const esc = legacyApi.esc;
  const items = Array.isArray(parsedResult && parsedResult.items) ? parsedResult.items : [];
  _confirmDraft = { items, source, onBack };

  if (items.length === 0) {
    legacyApi.openModal(`
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-extrabold text-white">尚未辨識出紀錄</h3>
          <button type="button" onclick="closeModal()" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white text-xs">✕</button>
        </div>
        ${parsedResult && parsedResult.transcript ? `<div class="p-3 rounded-xl bg-obsidian-950 border border-slate-800 text-xs text-slate-300">辨識內容：${esc(parsedResult.transcript)}</div>` : ''}
        <p class="text-xs text-slate-400">可以再補充說清楚一點（例如「午餐便當 150 元」），或直接改存快速筆記。</p>
        <div class="flex gap-2">
          <button type="button" onclick="retryCaptureFromBatch()" class="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold">重新輸入</button>
          <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">關閉</button>
        </div>
      </div>
    `);
    return;
  }

  legacyApi.openModal(`
    <div class="space-y-3.5">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h3 class="text-base sm:text-lg font-extrabold text-white flex items-center gap-1.5">
            <span>✨</span><span>確認批次入帳</span>
          </h3>
          <div class="text-[11px] text-cyan-300 mt-0.5">${esc(parsedResult.summary || `已拆解 ${items.length} 筆紀錄`)}</div>
        </div>
        <button type="button" onclick="closeModal()" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white text-xs shrink-0">✕</button>
      </div>
      ${parsedResult.transcript ? `
        <div class="p-2.5 rounded-xl bg-obsidian-950/90 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
          <span class="text-slate-500 font-semibold">辨識內容：</span>${esc(parsedResult.transcript)}
        </div>
      ` : ''}
      <div class="space-y-2.5">
        ${items.map((it, idx) => {
          const meta = KIND_META[it.kind] || KIND_META.note;
          const warnEstimate = it.estimated || it.confidence !== 'high';
          return `
            <div class="p-3 rounded-xl border ${meta.cardCls} space-y-2">
              <div class="flex items-center justify-between gap-2">
                <label class="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input id="bc-enable-${idx}" type="checkbox" checked onchange="updateBatchConfirmCount()" class="w-4 h-4 accent-cyan-400" />
                  <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${meta.badgeCls}">${meta.icon} ${meta.label}</span>
                </label>
                ${warnEstimate ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-semibold">AI 推估・請確認</span>' : '<span class="text-[10px] text-emerald-300 font-semibold">高信心</span>'}
              </div>
              <div class="space-y-2">
                ${renderItemFieldsHtml(it, idx, st)}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="text-[10px] text-slate-500">所有項目皆可直接微調後一鍵存入；原圖不會寫入裝置儲存空間。</div>
      <div class="flex gap-2 pt-1">
        <button type="button" onclick="retryCaptureFromBatch()" class="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold shrink-0">重新輸入</button>
        <button id="bc-submit-btn" type="button" onclick="submitBatchConfirm()" class="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-extrabold disabled:opacity-50">確認並存入（${items.length} 筆）</button>
      </div>
    </div>
  `);
}
