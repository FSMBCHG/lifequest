import { describe, it, expect, beforeAll, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Stub minimal browser APIs missing in jsdom before importing legacy core
if (typeof window.matchMedia !== 'function') {
  window.matchMedia = () => ({
    matches: false,
    media: '',
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
if (typeof window.ResizeObserver !== 'function') {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
if (typeof window.requestAnimationFrame !== 'function') {
  window.requestAnimationFrame = () => 0;
}
if (typeof window.cancelAnimationFrame !== 'function') {
  window.cancelAnimationFrame = () => {};
}
window.scrollTo = () => {};
HTMLCanvasElement.prototype.getContext = vi.fn(() => null);

import '../src/core/bootstrapGlobals.js';
import { bindWindowGlobals, bootLegacyApp, legacyApi, getState } from 'virtual:lq-legacy-core';
import { registerPhase2Globals } from '../src/ai/phase2Bridge.js';
import { mountAiFab, openCaptureModal } from '../src/ai/captureUi.js';

describe('App Boot, Tab Navigation & Core Modals Smoke Test', () => {
  beforeAll(() => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (!bodyMatch) throw new Error('Could not parse body from index.html');
    // Remove module script tags so jsdom only renders DOM skeleton
    document.body.innerHTML = bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, '');
    localStorage.clear();
    bindWindowGlobals();
    registerPhase2Globals();
    bootLegacyApp();
    mountAiFab();
  });

  it('boots cleanly and switches across all 7 main tabs without errors', () => {
    const tabs = ['battle', 'dashboard', 'habits', 'health', 'finance', 'review', 'codex'];
    const main = document.getElementById('main-content');
    for (const tab of tabs) {
      expect(() => legacyApi.switchTab(tab), `tab=${tab}`).not.toThrow();
      expect(main.innerHTML.trim().length, `tab=${tab} rendered content`).toBeGreaterThan(20);
    }
    // Phase 2: Review -> Quick Notes subtab (after onboarding unlocked)
    getState().onboarding.skipped = true;
    legacyApi.switchTab('review');
    legacyApi.setReviewSubtab('notes');
    expect(main.innerHTML).toContain('快速筆記與靈感匣');
  });

  it('opens and closes core modals and Phase 2 Capture/AI Settings modals without throwing', () => {
    const modalRoot = document.getElementById('modal-root');
    const modalPanel = document.getElementById('modal-panel');
    const fab = document.getElementById('lq-ai-fab');
    expect(fab).toBeTruthy();

    const openers = [
      ['openSettingsModal', legacyApi.openSettingsModal],
      ['openAllStatsModal', legacyApi.openAllStatsModal],
      ['openBackupModal', legacyApi.openBackupModal],
      ['openQuestCenterModal', legacyApi.openQuestCenterModal],
      ['openCaptureModal', () => openCaptureModal({ mode: 'auto' })],
    ];
    for (const [name, fn] of openers) {
      expect(() => fn(), name).not.toThrow();
      expect(modalRoot.classList.contains('hidden'), `${name} opened`).toBe(false);
      expect(modalPanel.innerHTML.trim().length, `${name} rendered`).toBeGreaterThan(20);
      expect(fab.classList.contains('hidden'), `${name} hides FAB`).toBe(true);
      if (name === 'openSettingsModal') {
        expect(modalPanel.innerHTML).toContain('set-ai-key');
      }
      expect(() => legacyApi.closeModal(), `${name} close`).not.toThrow();
      expect(fab.classList.contains('hidden'), `${name} restores FAB`).toBe(false);
    }
  });
});
