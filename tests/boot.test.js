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

  it('mounts unified 3+1+3 bottom dock with center AI orb and right-handed order (no corner FAB)', () => {
    expect(document.getElementById('lq-ai-fab')).toBeNull();
    expect(document.getElementById('lq-pwa-update-banner')).toBeNull();
    const grid = document.getElementById('mob-nav-grid');
    expect(grid).toBeTruthy();
    expect(grid.className).toContain('grid-cols-7');
    const centerAiBtn = document.getElementById('lq-dock-ai-btn');
    expect(centerAiBtn).toBeTruthy();
    expect(centerAiBtn.classList.contains('mob-nav-btn')).toBe(false);
    const tabOrder = Array.from(grid.querySelectorAll('.mob-nav-btn')).map((b) => b.dataset.tab);
    expect(tabOrder).toEqual(['battle', 'habits', 'review', 'dashboard', 'health', 'finance']);
  });

  it('opens and closes core modals, bottom-sheet capture modal, and inline API key help tip', () => {
    const modalRoot = document.getElementById('modal-root');
    const modalPanel = document.getElementById('modal-panel');

    const openers = [
      ['openSettingsModal', legacyApi.openSettingsModal, false],
      ['openAllStatsModal', legacyApi.openAllStatsModal, false],
      ['openBackupModal', legacyApi.openBackupModal, false],
      ['openQuestCenterModal', legacyApi.openQuestCenterModal, false],
      ['openCaptureModal', () => openCaptureModal({ mode: 'auto' }), true],
    ];
    for (const [name, fn, expectSheet] of openers) {
      expect(() => fn(), name).not.toThrow();
      expect(modalRoot.classList.contains('hidden'), `${name} opened`).toBe(false);
      expect(modalRoot.classList.contains('lq-modal-sheet'), `${name} sheet mode`).toBe(expectSheet);
      expect(modalPanel.innerHTML.trim().length, `${name} rendered`).toBeGreaterThan(20);
      if (name === 'openSettingsModal') {
        expect(modalPanel.innerHTML).toContain('set-ai-key');
        const helpEl = document.getElementById('set-ai-key-help');
        expect(helpEl).toBeTruthy();
        expect(helpEl.classList.contains('hidden')).toBe(true);
        window.toggleAiKeyHelpTip();
        expect(helpEl.classList.contains('hidden')).toBe(false);
        expect(modalRoot.classList.contains('hidden')).toBe(false);
        window.toggleAiKeyHelpTip();
        expect(helpEl.classList.contains('hidden')).toBe(true);
      }
      expect(() => legacyApi.closeModal(), `${name} close`).not.toThrow();
      expect(modalRoot.classList.contains('lq-modal-sheet'), `${name} clears sheet mode`).toBe(false);
    }
  });

  it('replaces top-left STG badge with Discipline LV badge and removes redundant header chrome', () => {
    expect(document.getElementById('header-profile-btn')).toBeTruthy();
    expect(document.getElementById('header-lv-badge')).toBeTruthy();
    expect(document.getElementById('header-lv-exp-fill')).toBeTruthy();
    expect(document.getElementById('header-ach-badge')).toBeTruthy();
    expect(document.getElementById('mobile-stage-badge')).toBeNull();
    expect(document.getElementById('page-title-icon')).toBeNull();
    expect(document.getElementById('mobile-title-text')).toBeNull();
  });

  it('syncs Discipline LV, EXP bar, heat warnings, combined claim badge, and unified Profile Hub routing', () => {
    const st = getState();
    const snapshot = {
      discipline: JSON.parse(JSON.stringify(st.game.discipline)),
      achievements: JSON.parse(JSON.stringify(st.game.achievements || {})),
      maxStage: st.game.maxStage,
      meals: JSON.parse(JSON.stringify(st.meals || [])),
      workouts: JSON.parse(JSON.stringify(st.workouts || [])),
    };
    const profBtn = document.getElementById('header-profile-btn');
    const lvBadge = document.getElementById('header-lv-badge');
    const expFill = document.getElementById('header-lv-exp-fill');
    const achBadge = document.getElementById('header-ach-badge');
    const modalPanel = document.getElementById('modal-panel');
    const today = legacyApi.getTodayStr();

    try {
      // Clean fresh state -> defaults to discipline tab
      st.game.discipline = { exp: 0, rank: 1, claimedMilestoneRank: 0, dailyExpTracker: {}, expCurveV: 10, lastEngineWarnDate: '' };
      st.game.achievements = { unlocked: {} };
      st.game.maxStage = 1;
      st.meals = [];
      st.workouts = [];
      legacyApi.invalidatePerfCaches();
      legacyApi.updateHUD(true);
      expect(lvBadge.textContent).toBe('1');
      expect(expFill.style.width).toBe('0%');
      expect(achBadge.classList.contains('hidden')).toBe(true);
      expect(profBtn.classList.contains('lq-lv-warn-grace')).toBe(false);
      expect(profBtn.classList.contains('lq-lv-warn-cool')).toBe(false);

      legacyApi.openProfileHubModal('smart');
      expect(modalPanel.innerHTML).toContain('個人中樞');
      expect(modalPanel.innerHTML).toContain('自律共鳴 Lv.1');

      // Claimable achievement only -> badge shows count & smart routes to achievements tab
      st.game.maxStage = 100;
      legacyApi.invalidatePerfCaches();
      legacyApi.updateHUD(true);
      const achOnlyCount = Number(achBadge.textContent);
      expect(achBadge.classList.contains('hidden')).toBe(false);
      expect(achOnlyCount).toBeGreaterThanOrEqual(1);
      legacyApi.openProfileHubModal('smart');
      expect(modalPanel.innerHTML).toContain('成就已領進度');

      // Add pending discipline milestone (rank 5, claimedMilestoneRank 0 -> +1 milestone) -> combined badge & smart routes to discipline tab
      st.game.discipline.rank = 5;
      st.game.discipline.exp = 50;
      legacyApi.invalidatePerfCaches();
      legacyApi.updateHUD(true);
      expect(lvBadge.textContent).toBe('5');
      expect(parseInt(expFill.style.width, 10)).toBeGreaterThan(0);
      expect(Number(achBadge.textContent)).toBe(achOnlyCount + 1);
      legacyApi.openProfileHubModal('smart');
      expect(modalPanel.innerHTML).toContain('自律共鳴 Lv.5');
      expect(modalPanel.innerHTML).toContain('一鍵領取待領補給');

      // Simulated grace2 heat warning (last qualified 2 days ago)
      const d2 = legacyApi.shiftDateStr(today, -2);
      st.meals = [{ id: 'm-g2', date: d2, content: 'test', calories: 500, protein: 20 }];
      st.workouts = [{ id: 'w-g2', date: d2, name: 'test', minutes: 30 }];
      st.game.discipline.claimedMilestoneRank = 5;
      legacyApi.invalidatePerfCaches();
      legacyApi.updateHUD(true);
      expect(profBtn.classList.contains('lq-lv-warn-grace')).toBe(true);
      expect(profBtn.classList.contains('lq-lv-warn-cool')).toBe(false);
      legacyApi.openProfileHubModal('smart');
      const warnIdx = modalPanel.innerHTML.indexOf('外掛引擎熱度警示');
      const summaryIdx = modalPanel.innerHTML.indexOf('自律共鳴 Lv.5');
      expect(warnIdx).toBeGreaterThan(-1);
      expect(summaryIdx).toBeGreaterThan(warnIdx);
      expect(modalPanel.innerHTML).toContain('goToRewardTarget(');

      // Still allows switching to titles and achievements during warning
      window.setTitlesModalTab('titles');
      expect(modalPanel.innerHTML).toContain('下載炫耀圖卡 PNG');
      window.setTitlesModalTab('achievements');
      expect(modalPanel.innerHTML).toContain('成就已領進度');

      // Simulated cool1 heat warning (last qualified 3 days ago)
      const d3 = legacyApi.shiftDateStr(today, -3);
      st.meals = [{ id: 'm-c1', date: d3, content: 'test', calories: 500, protein: 20 }];
      st.workouts = [{ id: 'w-c1', date: d3, name: 'test', minutes: 30 }];
      legacyApi.invalidatePerfCaches();
      legacyApi.updateHUD(true);
      expect(profBtn.classList.contains('lq-lv-warn-cool')).toBe(true);
      expect(profBtn.classList.contains('lq-lv-warn-grace')).toBe(false);

      // Legacy wrappers open unified modal on expected tabs
      legacyApi.openDisciplineDetailModal();
      expect(modalPanel.innerHTML).toContain('自律共鳴 Lv.5');
      legacyApi.openTitlesAndFlexModal();
      expect(modalPanel.innerHTML).toContain('下載炫耀圖卡 PNG');
      legacyApi.closeModal();
    } finally {
      st.game.discipline = snapshot.discipline;
      st.game.achievements = snapshot.achievements;
      st.game.maxStage = snapshot.maxStage;
      st.meals = snapshot.meals;
      st.workouts = snapshot.workouts;
      legacyApi.invalidatePerfCaches();
      legacyApi.updateHUD(true);
      legacyApi.closeModal();
    }
  });
});
