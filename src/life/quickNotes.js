import { legacyApi, getState } from 'virtual:lq-legacy-core';

// UI filter state scoped to Quick Notes module (zero pollution of global legacy state)
let _noteSearchQuery = '';
let _noteTagFilter = '';

const VALID_SOURCES = new Set(['manual', 'voice', 'ai', 'share']);

function normalizeTags(input) {
  if (Array.isArray(input)) {
    return Array.from(
      new Set(
        input
          .map((t) => String(t || '').trim().replace(/^#/, ''))
          .filter(Boolean)
      )
    ).slice(0, 10);
  }
  if (typeof input === 'string') {
    return Array.from(
      new Set(
        input
          .split(/[\s,，、#]+/)
          .map((t) => t.trim())
          .filter(Boolean)
      )
    ).slice(0, 10);
  }
  return [];
}

function ensureNotesArray() {
  const st = getState();
  if (!st) return [];
  if (!Array.isArray(st.notes)) st.notes = [];
  return st.notes;
}

/**
 * Pure life tool: ZERO game rewards, ZERO discipline EXP, ZERO streak credit.
 */
export function getQuickNotes({ query = _noteSearchQuery, tag = _noteTagFilter } = {}) {
  const notes = [...ensureNotesArray()];
  const q = String(query || '').trim().toLowerCase();
  const t = String(tag || '').trim();

  const filtered = notes.filter((n) => {
    if (!n || typeof n !== 'object') return false;
    if (t && !(Array.isArray(n.tags) && n.tags.includes(t))) return false;
    if (!q) return true;
    const hay = [
      n.title || '',
      n.content || '',
      n.category || '',
      ...(Array.isArray(n.tags) ? n.tags : []),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  filtered.sort((a, b) => {
    const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    if (pinDiff !== 0) return pinDiff;
    const dateDiff = String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    if (dateDiff !== 0) return dateDiff;
    return String(b.id || '').localeCompare(String(a.id || ''));
  });
  return filtered;
}

export function getAllQuickNoteTags() {
  const counts = new Map();
  for (const n of ensureNotesArray()) {
    if (!n || !Array.isArray(n.tags)) continue;
    for (const raw of n.tags) {
      const t = String(raw || '').trim();
      if (!t) continue;
      counts.set(t, (counts.get(t) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-Hant'));
}

export function addQuickNote(
  { title = '', content = '', tags = [], category = '靈感', pinned = false, source = 'manual' } = {},
  { silent = false } = {}
) {
  const body = String(content || '').trim();
  const rawTitle = String(title || '').trim();
  if (!body && !rawTitle) return null;

  const today = legacyApi.getTodayStr();
  const note = {
    id: legacyApi.uid('n'),
    title: rawTitle || body.slice(0, 28),
    content: body || rawTitle,
    tags: normalizeTags(tags),
    category: String(category || '靈感').trim() || '靈感',
    pinned: !!pinned,
    createdAt: today,
    updatedAt: today,
    source: VALID_SOURCES.has(source) ? source : 'manual',
  };

  ensureNotesArray().unshift(note);
  if (!silent) {
    legacyApi.saveState();
    legacyApi.renderCurrentView();
    legacyApi.showToast(`已記下靈感「${note.title}」`, 'success');
  }
  return note;
}

export function updateQuickNote(id, patch = {}) {
  const notes = ensureNotesArray();
  const target = notes.find((n) => n && n.id === id);
  if (!target) return null;

  if (patch.title !== undefined) {
    const t = String(patch.title || '').trim();
    if (t) target.title = t;
  }
  if (patch.content !== undefined) {
    target.content = String(patch.content || '').trim();
  }
  if (patch.tags !== undefined) {
    target.tags = normalizeTags(patch.tags);
  }
  if (patch.category !== undefined) {
    target.category = String(patch.category || '靈感').trim() || '靈感';
  }
  if (patch.pinned !== undefined) {
    target.pinned = !!patch.pinned;
  }
  if (!target.title) {
    target.title = target.content ? target.content.slice(0, 28) : '未命名筆記';
  }
  target.updatedAt = legacyApi.getTodayStr();
  legacyApi.saveState();
  return target;
}

export function deleteQuickNote(id) {
  const st = getState();
  if (!st || !Array.isArray(st.notes)) return false;
  const before = st.notes.length;
  st.notes = st.notes.filter((n) => n && n.id !== id);
  if (st.notes.length === before) return false;
  legacyApi.saveState();
  legacyApi.renderCurrentView();
  return true;
}

export function togglePinQuickNote(id) {
  const notes = ensureNotesArray();
  const target = notes.find((n) => n && n.id === id);
  if (!target) return false;
  target.pinned = !target.pinned;
  target.updatedAt = legacyApi.getTodayStr();
  legacyApi.saveState();
  legacyApi.renderCurrentView();
  legacyApi.showToast(target.pinned ? '已置頂此則筆記' : '已取消置頂', 'info');
  return target.pinned;
}

export function setQuickNoteSearch(value) {
  _noteSearchQuery = String(value || '');
  const listEl = document.getElementById('qn-list-container');
  if (listEl) {
    listEl.innerHTML = renderQuickNoteCardsHtml();
  } else {
    legacyApi.renderCurrentView();
  }
}

export function setQuickNoteTagFilter(tag) {
  const next = String(tag || '');
  _noteTagFilter = _noteTagFilter === next ? '' : next;
  legacyApi.renderCurrentView();
}

export function convertNoteToShortGoal(noteId) {
  const target = ensureNotesArray().find((n) => n && n.id === noteId);
  if (!target) return;
  const prefill = (target.title || target.content || '').trim().slice(0, 40);
  legacyApi.openShortGoalModal();
  const input = document.getElementById('sg-title');
  if (input && prefill) {
    input.value = prefill;
    input.focus();
  }
  legacyApi.showToast('已帶入標題，確認目標數量與天數後儲存即可', 'info');
}

export function appendNoteToTodayJournal(noteId) {
  const st = getState();
  if (!st) return false;
  const target = ensureNotesArray().find((n) => n && n.id === noteId);
  if (!target) return false;

  const today = legacyApi.getTodayStr();
  const block = `【靈感】${target.title}\n${target.content}`.trim();
  if (!Array.isArray(st.journals)) st.journals = [];
  const existing = st.journals.find((j) => j && j.date === today);

  if (existing) {
    const prev = existing.content !== undefined ? existing.content : (existing.wins || '');
    const merged = prev && prev.trim() ? `${prev.trim()}\n\n${block}` : block;
    existing.content = merged;
    existing.wins = merged;
    legacyApi.saveState();
    legacyApi.showToast('已併入今日日記', 'success');
    legacyApi.renderCurrentView();
    return true;
  }

  // Do NOT auto-create/auto-reward today's journal: pre-fill draft for user review.
  legacyApi.switchTab('review');
  legacyApi.setReviewSubtab('daily');
  legacyApi.selectJournalDate(today);
  const textarea = document.getElementById('j-content');
  if (!textarea) {
    legacyApi.showToast('請先完成新手引導解鎖「日記」分頁後，再併入草稿', 'info');
    return false;
  }
  const cur = textarea.value.trim();
  textarea.value = cur ? `${cur}\n\n${block}` : block;
  textarea.focus();
  legacyApi.showToast('已帶入今日日記草稿，確認後點擊儲存即可', 'info');
  return true;
}

export function openQuickNoteModal(editId = null) {
  const esc = legacyApi.esc;
  const n = editId ? ensureNotesArray().find((x) => x && x.id === editId) : null;
  const tagsStr = n && Array.isArray(n.tags) ? n.tags.join(', ') : '';

  legacyApi.openModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-lg font-extrabold text-white flex items-center gap-2">
          <span class="text-cyan-300">💡</span>
          <span>${n ? '編輯快速筆記' : '新增快速筆記'}</span>
        </h3>
        <button type="button" onclick="closeModal()" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white text-xs">✕</button>
      </div>
      <form onsubmit="saveQuickNoteForm(event, '${n ? esc(n.id) : ''}')" class="space-y-3">
        <div>
          <label class="text-[11px] font-semibold text-slate-300 block mb-1">標題</label>
          <input id="qn-title" type="text" value="${esc(n ? n.title : '')}" placeholder="一句話摘要這個點子（留空會自動截取內文）" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white focus:border-cyan-400 outline-none" />
        </div>
        <div>
          <label class="text-[11px] font-semibold text-slate-300 block mb-1">內容 <span class="text-rose-400">*</span></label>
          <textarea id="qn-content" rows="5" required placeholder="把突然想到的靈感、待辦或想法記在這裡..." class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white leading-relaxed focus:border-cyan-400 outline-none">${esc(n ? n.content : '')}</textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="text-[11px] font-semibold text-slate-300 block mb-1">標籤（逗號或空白分隔）</label>
            <input id="qn-tags" type="text" value="${esc(tagsStr)}" placeholder="例：工作, 購物, 靈感" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white focus:border-cyan-400 outline-none" />
          </div>
          <div>
            <label class="text-[11px] font-semibold text-slate-300 block mb-1">分類</label>
            <input id="qn-category" type="text" value="${esc(n ? (n.category || '靈感') : '靈感')}" placeholder="靈感 / 工作 / 生活" class="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white focus:border-cyan-400 outline-none" />
          </div>
        </div>
        <label class="flex items-center gap-2 text-xs text-slate-200 cursor-pointer select-none">
          <input id="qn-pinned" type="checkbox" ${n && n.pinned ? 'checked' : ''} class="w-4 h-4 accent-cyan-400" />
          <span>置頂顯示於靈感匣與總覽</span>
        </label>
        <div class="text-[10px] text-slate-500 bg-obsidian-950/70 border border-slate-800/80 rounded-lg px-3 py-1.5">
          快速筆記為純生活工具，不發放額外遊戲資源，也不影響自律引擎熱度。
        </div>
        <div class="flex gap-2 pt-1">
          <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button>
          <button type="submit" class="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm">${n ? '儲存修改' : '存入筆記'}</button>
        </div>
      </form>
      ${n ? `
        <div class="pt-3 border-t border-slate-800 space-y-2.5">
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="convertNoteToShortGoal('${esc(n.id)}')" class="flex-1 py-1.5 px-2.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/35 text-indigo-200 text-xs font-semibold">🎯 轉成小目標</button>
            <button type="button" onclick="closeModal(); appendNoteToTodayJournal('${esc(n.id)}')" class="flex-1 py-1.5 px-2.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/35 text-violet-200 text-xs font-semibold">📓 併入今日日記</button>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-500">需移除這則快速筆記？</span>
            <div id="qn-del-wrap">
              <button type="button" onclick="showTwoStepDelete('qn-del-wrap', 'confirmDeleteQuickNoteFromModal', 'openQuickNoteModal', '${esc(n.id)}', '確定刪除')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[11px] font-bold">刪除筆記</button>
            </div>
          </div>
        </div>
      ` : ''}
    </div>
  `);
}

export function saveQuickNoteForm(e, editId) {
  e.preventDefault();
  const titleEl = document.getElementById('qn-title');
  const contentEl = document.getElementById('qn-content');
  const tagsEl = document.getElementById('qn-tags');
  const catEl = document.getElementById('qn-category');
  const pinEl = document.getElementById('qn-pinned');

  const content = contentEl ? contentEl.value.trim() : '';
  const title = titleEl ? titleEl.value.trim() : '';
  if (!content && !title) return;

  const payload = {
    title,
    content,
    tags: normalizeTags(tagsEl ? tagsEl.value : ''),
    category: (catEl && catEl.value.trim()) || '靈感',
    pinned: !!(pinEl && pinEl.checked),
  };

  if (editId) {
    updateQuickNote(editId, payload);
    legacyApi.closeModal();
    legacyApi.renderCurrentView();
    legacyApi.showToast('已更新快速筆記', 'success');
  } else {
    addQuickNote({ ...payload, source: 'manual' });
    legacyApi.closeModal();
  }
}

export function confirmDeleteQuickNoteFromModal(id) {
  deleteQuickNote(id);
  legacyApi.closeModal();
  legacyApi.showToast('已刪除快速筆記', 'info');
}

function sourceBadge(source) {
  if (source === 'voice') return '<span class="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-[10px]">語音</span>';
  if (source === 'ai') return '<span class="px-1.5 py-0.5 rounded bg-violet-500/15 border border-violet-400/30 text-violet-300 text-[10px]">AI</span>';
  if (source === 'share') return '<span class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px]">分享</span>';
  return '';
}

function renderQuickNoteCardsHtml() {
  const esc = legacyApi.esc;
  const list = getQuickNotes();
  if (list.length === 0) {
    return `
      <div class="glass-card rounded-2xl p-8 text-center space-y-2">
        <div class="text-2xl">💡</div>
        <div class="text-sm font-bold text-slate-200">${_noteSearchQuery || _noteTagFilter ? '找不到符合條件的筆記' : '靈感匣目前還是空的'}</div>
        <div class="text-xs text-slate-400">點右上角「語音記點子」或底部正中央「AI 快記」，講完就能記進來。</div>
      </div>
    `;
  }

  return list
    .map((n) => {
      const tags = Array.isArray(n.tags) ? n.tags : [];
      return `
        <div class="glass-card rounded-2xl p-4 border ${n.pinned ? 'border-cyan-400/45 bg-cyan-950/15' : 'border-slate-800'} space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-1.5">
                ${n.pinned ? '<span class="text-cyan-300 text-xs" title="已置頂">📌</span>' : ''}
                <h4 class="font-bold text-white text-sm break-words">${esc(n.title || '未命名筆記')}</h4>
                ${sourceBadge(n.source)}
                <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">${esc(n.category || '靈感')}</span>
              </div>
              <div class="text-[10px] text-slate-500">${esc(n.updatedAt || n.createdAt || '')}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" onclick="togglePinQuickNote('${esc(n.id)}')" class="p-1.5 rounded-lg ${n.pinned ? 'text-cyan-300 bg-cyan-500/15' : 'text-slate-500 hover:text-cyan-300 hover:bg-slate-800'}" title="${n.pinned ? '取消置頂' : '置頂'}">📌</button>
              <button type="button" onclick="openQuickNoteModal('${esc(n.id)}')" class="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800" title="編輯 / 刪除">✎</button>
            </div>
          </div>
          <div class="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed break-words">${esc(n.content || '')}</div>
          ${tags.length > 0 ? `
            <div class="flex flex-wrap gap-1.5">
              ${tags.map((t) => `<button type="button" onclick="setQuickNoteTagFilter('${esc(t)}')" class="px-2 py-0.5 rounded-full bg-slate-800/90 hover:bg-cyan-500/20 border border-slate-700 text-[10px] text-cyan-200">#${esc(t)}</button>`).join('')}
            </div>
          ` : ''}
          <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/80">
            <button type="button" onclick="convertNoteToShortGoal('${esc(n.id)}')" class="px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/35 text-indigo-200 text-[11px] font-semibold">🎯 轉成小目標</button>
            <button type="button" onclick="appendNoteToTodayJournal('${esc(n.id)}')" class="px-2.5 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/35 text-violet-200 text-[11px] font-semibold">📓 併入今日日記</button>
          </div>
        </div>
      `;
    })
    .join('');
}

export function renderQuickNotesPanelHtml() {
  const esc = legacyApi.esc;
  const tags = getAllQuickNoteTags();
  const totalCount = ensureNotesArray().length;

  return `
    <div class="space-y-4">
      <div class="glass-card rounded-2xl p-4 border-cyan-500/30 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-sm font-extrabold text-white flex items-center gap-2">
              <span class="text-cyan-300">💡</span>
              <span>快速筆記與靈感匣</span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-[11px] font-bold">${totalCount}</span>
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">純生活靈感工具（不影響遊戲資源與自律熱度），可一鍵轉小目標或併入今日日記。</div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="openCaptureModal({ mode: 'note', autoStartVoice: true })" class="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 text-xs font-bold whitespace-nowrap">🎙️ 語音記點子</button>
            <button type="button" onclick="openQuickNoteModal()" class="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold whitespace-nowrap">+ 手動新增</button>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input id="qn-search" type="search" value="${esc(_noteSearchQuery)}" oninput="setQuickNoteSearch(this.value)" placeholder="搜尋標題、內容或標籤..." class="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl bg-obsidian-950 border border-slate-700 text-xs text-white focus:border-cyan-400 outline-none" />
          ${_noteTagFilter ? `<button type="button" onclick="setQuickNoteTagFilter('')" class="px-2.5 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">清除篩選 ✕</button>` : ''}
        </div>
        ${tags.length > 0 ? `
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="setQuickNoteTagFilter('')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${!_noteTagFilter ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100' : 'bg-obsidian-950 border-slate-700 text-slate-400 hover:text-white'}">全部 (${totalCount})</button>
            ${tags.slice(0, 14).map((it) => `
              <button type="button" onclick="setQuickNoteTagFilter('${esc(it.tag)}')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${_noteTagFilter === it.tag ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100' : 'bg-obsidian-950 border-slate-700 text-slate-400 hover:text-cyan-200'}">#${esc(it.tag)} (${it.count})</button>
            `).join('')}
          </div>
        ` : ''}
      </div>
      <div id="qn-list-container" class="space-y-3">
        ${renderQuickNoteCardsHtml()}
      </div>
    </div>
  `;
}

export function renderDashboardQuickNotesCardHtml() {
  const esc = legacyApi.esc;
  const all = getQuickNotes({ query: '', tag: '' });
  const top3 = all.slice(0, 3);

  return `
    <section class="glass-card rounded-2xl p-4 sm:p-5 border-cyan-500/25 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-cyan-300">💡</span>
          <h3 class="font-bold text-white text-sm">靈感收件匣</h3>
          <span class="px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-200 text-[10px] font-bold">${all.length}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="openCaptureModal({ mode: 'note', autoStartVoice: true })" class="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold">🎙️ 語音快記</button>
          <button type="button" onclick="switchTab('review'); setReviewSubtab('notes')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold">全部筆記 ▸</button>
        </div>
      </div>
      ${top3.length === 0 ? `
        <div class="text-xs text-slate-500 text-center py-4">有突發想法時，點「語音快記」或底部正中央「AI 快記」即可秒記。</div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
          ${top3.map((n) => `
            <button type="button" onclick="openQuickNoteModal('${esc(n.id)}')" class="p-3 rounded-xl bg-obsidian-950/80 border ${n.pinned ? 'border-cyan-400/40' : 'border-slate-800 hover:border-cyan-500/40'} text-left space-y-1 transition">
              <div class="flex items-center gap-1 min-w-0">
                ${n.pinned ? '<span class="text-[11px] shrink-0">📌</span>' : ''}
                <span class="text-xs font-bold text-slate-100 truncate">${esc(n.title || '未命名筆記')}</span>
              </div>
              <div class="text-[11px] text-slate-400 line-clamp-2">${esc(n.content || '')}</div>
            </button>
          `).join('')}
        </div>
      `}
    </section>
  `;
}
