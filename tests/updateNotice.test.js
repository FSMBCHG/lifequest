import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
}
if (typeof window.ResizeObserver !== 'function') {
  window.ResizeObserver = class { observe() {} disconnect() {} };
}
window.scrollTo = () => {};
window.requestAnimationFrame = () => 0;
window.cancelAnimationFrame = () => {};
HTMLCanvasElement.prototype.getContext = vi.fn(() => null);

import '../src/core/bootstrapGlobals.js';
import { legacyApi, getState, setState, bindWindowGlobals } from 'virtual:lq-legacy-core';
import { registerPhase2Globals } from '../src/ai/phase2Bridge.js';
import {
  LAST_SEEN_VERSION_KEY,
  getLatestChangelogEntry,
  getLastSeenVersion,
  checkAndShowUpdateCard,
  hasPendingUpdateCard,
  resetUpdateNoticeState,
  openFullChangelogFromUpdateCard,
} from '../src/core/updateNotice.js';

function mountBodyDom() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (m) {
    document.body.innerHTML = m[1].replace(/<script[\s\S]*?<\/script>/gi, '');
  }
}

describe('Startup Update Notice Card (v7.2)', () => {
  beforeEach(() => {
    localStorage.clear();
    mountBodyDom();
    bindWindowGlobals();
    registerPhase2Globals();
    setState(legacyApi.createDefaultState());
    resetUpdateNoticeState();
  });

  afterEach(() => {
    resetUpdateNoticeState();
    vi.useRealTimers();
  });

  it('silently stamps version for brand-new users in active onboarding without interrupting them', () => {
    const latest = getLatestChangelogEntry();
    expect(latest).toBeTruthy();
    expect(legacyApi.isMainGuideActive()).toBe(true);
    expect(legacyApi.hasMeaningfulProgress(getState())).toBe(false);

    const shown = checkAndShowUpdateCard({ delayMs: 0 });
    expect(shown).toBe(false);
    expect(document.getElementById('modal-root').classList.contains('hidden')).toBe(true);
    expect(document.getElementById('lq-update-notice-card')).toBeNull();
    expect(getLastSeenVersion()).toBe(latest.ver);
  });

  it('shows update card once for returning users on older version and does not reopen afterwards', () => {
    const latest = getLatestChangelogEntry();
    localStorage.setItem(LAST_SEEN_VERSION_KEY, 'v7.1');

    const shown = checkAndShowUpdateCard({ delayMs: 0 });
    expect(shown).toBe(true);

    const modalRoot = document.getElementById('modal-root');
    const card = document.getElementById('lq-update-notice-card');
    expect(modalRoot.classList.contains('hidden')).toBe(false);
    expect(card).toBeTruthy();
    expect(card.textContent).toContain(latest.ver);
    expect(card.textContent).toContain(latest.title);
    expect(card.textContent).toContain('完整更新日誌');
    expect(card.textContent).toContain('我知道了');
    expect(getLastSeenVersion()).toBe(latest.ver);

    legacyApi.closeModal();
    expect(modalRoot.classList.contains('hidden')).toBe(true);

    const shownAgain = checkAndShowUpdateCard({ delayMs: 0 });
    expect(shownAgain).toBe(false);
    expect(modalRoot.classList.contains('hidden')).toBe(true);
  });

  it('shows update card once for returning users upgrading from before this feature existed', () => {
    const latest = getLatestChangelogEntry();
    getState().onboarding.skipped = true;
    getState().game.maxStage = 5;

    expect(getLastSeenVersion()).toBeNull();
    const shown = checkAndShowUpdateCard({ delayMs: 0 });
    expect(shown).toBe(true);
    expect(document.getElementById('lq-update-notice-card')).toBeTruthy();
    expect(getLastSeenVersion()).toBe(latest.ver);
  });

  it('defers when another modal is open and flushes after that modal closes', () => {
    vi.useFakeTimers();
    localStorage.setItem(LAST_SEEN_VERSION_KEY, 'v7.1');

    legacyApi.openSettingsModal();
    expect(document.getElementById('modal-root').classList.contains('hidden')).toBe(false);
    expect(document.getElementById('lq-update-notice-card')).toBeNull();

    const shown = checkAndShowUpdateCard({ delayMs: 0 });
    expect(shown).toBe(false);
    expect(hasPendingUpdateCard()).toBe(true);
    // Settings modal must NOT have been clobbered
    expect(document.getElementById('lq-update-notice-card')).toBeNull();
    expect(document.getElementById('set-name')).toBeTruthy();

    legacyApi.closeModal();
    vi.advanceTimersByTime(150);

    expect(document.getElementById('modal-root').classList.contains('hidden')).toBe(false);
    expect(document.getElementById('lq-update-notice-card')).toBeTruthy();
    expect(hasPendingUpdateCard()).toBe(false);
  });

  it('defers immediately in defer mode (e.g. startup shortcut capture) and flushes after closing', () => {
    vi.useFakeTimers();
    getState().onboarding.skipped = true;
    localStorage.setItem(LAST_SEEN_VERSION_KEY, 'v7.1');

    const shown = checkAndShowUpdateCard({ defer: true, delayMs: 0 });
    expect(shown).toBe(false);
    expect(hasPendingUpdateCard()).toBe(true);
    expect(document.getElementById('modal-root').classList.contains('hidden')).toBe(true);

    legacyApi.openSettingsModal();
    legacyApi.closeModal();
    vi.advanceTimersByTime(150);

    expect(document.getElementById('lq-update-notice-card')).toBeTruthy();
    expect(hasPendingUpdateCard()).toBe(false);
  });

  it('opens codex changelog subtab when clicking full changelog action', () => {
    const latest = getLatestChangelogEntry();
    localStorage.setItem(LAST_SEEN_VERSION_KEY, 'v7.1');
    checkAndShowUpdateCard({ delayMs: 0 });

    openFullChangelogFromUpdateCard();
    expect(document.getElementById('modal-root').classList.contains('hidden')).toBe(true);
    expect(document.getElementById('main-content').innerHTML).toContain(latest.ver);
    expect(document.getElementById('main-content').innerHTML).toContain(latest.title);
  });

  it('keeps LAST_SEEN_VERSION_KEY completely isolated from saved game state', () => {
    localStorage.setItem(LAST_SEEN_VERSION_KEY, 'v7.1');
    checkAndShowUpdateCard({ delayMs: 0 });
    const serialized = JSON.stringify(getState());
    expect(serialized).not.toContain(LAST_SEEN_VERSION_KEY);
    expect(serialized).not.toContain('lastSeenVer');
  });
});
