import { legacyApi, getState } from 'virtual:lq-legacy-core';

/**
 * Isolated localStorage key recording the last app version seen by this browser.
 * NEVER stored inside `state` or backup JSON exports.
 */
export const LAST_SEEN_VERSION_KEY = 'lifequest_os_last_seen_ver_v1';

let _pendingUpdateCard = false;
let _updateCardTimer = null;

export function getLatestChangelogEntry() {
  const entries = legacyApi.CHANGELOG_ENTRIES;
  return Array.isArray(entries) && entries.length > 0 ? entries[0] : null;
}

export function getLastSeenVersion() {
  try {
    return localStorage.getItem(LAST_SEEN_VERSION_KEY);
  } catch (_) {
    return null;
  }
}

export function setLastSeenVersion(ver) {
  if (!ver) return;
  try {
    localStorage.setItem(LAST_SEEN_VERSION_KEY, String(ver));
  } catch (_) {}
}

export function hasPendingUpdateCard() {
  return !!_pendingUpdateCard;
}

export function resetUpdateNoticeState() {
  _pendingUpdateCard = false;
  if (_updateCardTimer !== null) {
    clearTimeout(_updateCardTimer);
    _updateCardTimer = null;
  }
}

export function formatHighlightHtml(rawText, escFn = legacyApi.esc) {
  const escape = typeof escFn === 'function' ? escFn : (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
  return escape(rawText)
    .replace(/&lt;strong&gt;/g, '<strong class="text-white font-bold">')
    .replace(/&lt;\/strong&gt;/g, '</strong>')
    .replace(/&lt;code&gt;/g, '<code class="px-1 py-0.5 rounded bg-slate-800/90 text-cyan-300 font-mono text-[11px]">')
    .replace(/&lt;\/code&gt;/g, '</code>');
}

export function openUpdateNoticeCard(entry = getLatestChangelogEntry()) {
  if (!entry || typeof legacyApi.openModal !== 'function') return false;
  const esc = legacyApi.esc;
  setLastSeenVersion(entry.ver);
  _pendingUpdateCard = false;

  const bullets = Array.isArray(entry.highlights) && entry.highlights.length > 0
    ? entry.highlights
    : (Array.isArray(entry.items) ? entry.items.slice(0, 4) : []);

  const listHtml = bullets
    .map((it) => `<li class="flex items-start gap-2"><span class="text-cyan-400 mt-0.5 shrink-0">•</span><span>${formatHighlightHtml(it, esc)}</span></li>`)
    .join('');

  legacyApi.openModal(`
    <div id="lq-update-notice-card" data-lq-update-card="1" class="space-y-3.5">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[11px] font-extrabold">✨ 版本更新</span>
          <span class="px-2 py-0.5 rounded-lg bg-slate-800 text-amber-300 text-xs font-mono font-bold">${esc(entry.ver)}</span>
          <span class="text-[11px] font-mono text-slate-400">${esc(entry.date)}</span>
        </div>
        <button type="button" onclick="dismissUpdateNoticeCard()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white shrink-0" aria-label="關閉">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug">${esc(entry.title)}</h3>
      <div class="rounded-xl bg-obsidian-950/85 border border-slate-800/90 p-3 max-h-[45vh] overflow-y-auto">
        <ul class="space-y-1.5 text-xs text-slate-300 leading-relaxed">
          ${listHtml}
        </ul>
      </div>
      <p class="text-[11px] text-slate-400 leading-relaxed">已自動套用最新版本，所有本地存檔與進度皆完整保留。</p>
      <div class="flex gap-2 pt-1">
        <button type="button" onclick="openFullChangelogFromUpdateCard()" class="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-bold transition">完整更新日誌</button>
        <button type="button" onclick="dismissUpdateNoticeCard()" class="flex-1 py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-extrabold transition">我知道了</button>
      </div>
    </div>
  `);
  return true;
}

export function dismissUpdateNoticeCard() {
  const latest = getLatestChangelogEntry();
  if (latest) setLastSeenVersion(latest.ver);
  if (typeof legacyApi.closeModal === 'function') legacyApi.closeModal();
}

export function openFullChangelogFromUpdateCard() {
  const latest = getLatestChangelogEntry();
  if (latest) setLastSeenVersion(latest.ver);
  if (typeof legacyApi.closeModal === 'function') legacyApi.closeModal();
  if (typeof legacyApi.switchTab === 'function') legacyApi.switchTab('codex');
  if (typeof legacyApi.setCodexSubtab === 'function') legacyApi.setCodexSubtab('changelog');
}

export function checkAndShowUpdateCard({ force = false, defer = false, delayMs = 600 } = {}) {
  const latest = getLatestChangelogEntry();
  if (!latest) return false;

  if (!force) {
    const lastSeen = getLastSeenVersion();
    if (lastSeen === latest.ver) return false;
    if (!lastSeen) {
      const st = typeof getState === 'function' ? getState() : null;
      const inOnboarding = typeof legacyApi.isMainGuideActive === 'function' && legacyApi.isMainGuideActive();
      const progressed = typeof legacyApi.hasMeaningfulProgress === 'function' && legacyApi.hasMeaningfulProgress(st);
      if (inOnboarding && !progressed) {
        setLastSeenVersion(latest.ver);
        return false;
      }
    }
  }

  if (defer) {
    _pendingUpdateCard = true;
    return false;
  }

  const tryOpen = () => {
    if (!force && getLastSeenVersion() === latest.ver) return false;
    const root = typeof document !== 'undefined' ? document.getElementById('modal-root') : null;
    if (root && !root.classList.contains('hidden')) {
      _pendingUpdateCard = true;
      return false;
    }
    return openUpdateNoticeCard(latest);
  };

  if (delayMs > 0) {
    if (_updateCardTimer !== null) clearTimeout(_updateCardTimer);
    _updateCardTimer = setTimeout(() => {
      _updateCardTimer = null;
      tryOpen();
    }, delayMs);
    return true;
  }

  return tryOpen();
}

export function flushPendingUpdateCard() {
  if (!_pendingUpdateCard) return false;
  const root = typeof document !== 'undefined' ? document.getElementById('modal-root') : null;
  if (root && !root.classList.contains('hidden')) return false;
  _pendingUpdateCard = false;
  const latest = getLatestChangelogEntry();
  if (!latest || getLastSeenVersion() === latest.ver) return false;
  return openUpdateNoticeCard(latest);
}
