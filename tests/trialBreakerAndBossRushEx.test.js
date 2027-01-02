import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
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

describe('art_27 Trial Breaker Core Redesign & Boss Rush EX Endless Tiers (v7.3.0)', () => {
  beforeAll(() => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (m) {
      document.body.innerHTML = m[1].replace(/<script[\s\S]*?<\/script>/gi, '');
    }
    bindWindowGlobals();
  });

  beforeEach(() => {
    localStorage.clear();
    const st = legacyApi.createDefaultState(true);
    st.onboarding.skipped = true;
    setState(st);
    window._bossRushActive = false;
    window._bossRushDamage = 0;
    window._bossRushReachedTier = 0;
    window._bossRushRemain = 60;
  });

  it('configures art_27 as a capped dual-track relic with OC+5 expansion to Lv.40', () => {
    const art = legacyApi.ARTIFACT_CATALOG.find((a) => a.id === 'art_27');
    expect(art).toBeTruthy();
    expect(art.name).toBe('試煉破壞者核心');
    expect(art.effect).toBe('trialBreaker');
    expect(art.maxLv).toBe(25);
    expect(art.desc).not.toMatch(/<[^>]+>/);
    expect(legacyApi.getArtifactMaxLv(art)).toBe(25);

    const st = getState();
    st.game.artifacts.art_27 = 1;
    st.game.artifactOverdrive.art_27 = 5;
    legacyApi.invalidatePerfCaches();
    expect(legacyApi.getArtifactMaxLv(art)).toBe(40);
  });

  it('scales Rift resonance and all-boss breaker independently, with OC+5 1.30x Rift/Trial dust', () => {
    const st = getState();
    st.game.maxStage = 12000;
    st.game.abyssRift.bestTier = 50;
    legacyApi.invalidatePerfCaches();

    // Unowned art_27 -> exact baseline resonance & boss mult 1
    expect(legacyApi.getAbyssRiftResonanceMult()).toBeCloseTo(1 + 50 * 0.02, 8);
    expect(legacyApi.getTrialBreakerBossMult()).toBe(1);
    expect(legacyApi.getTrialRiftDustMult()).toBe(1);

    const baseFirstClearDust = legacyApi.calcRiftFirstClearDust(50);
    const baseDailyDust = legacyApi.getRiftDailyRewardPreview(50).dust;
    const baseEx1Dust = legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(6)).dust;

    // Even with bestTier = 0, boss breaker works independently
    st.game.abyssRift.bestTier = 0;
    st.game.artifacts.art_27 = 10;
    legacyApi.invalidatePerfCaches();
    expect(legacyApi.getAbyssRiftResonanceMult()).toBe(1);
    expect(legacyApi.getTrialBreakerBossMult()).toBeCloseTo(1 + 10 * 0.10, 8);

    // With bestTier = 50 and art_27 Lv.10 (OC 0)
    st.game.abyssRift.bestTier = 50;
    legacyApi.invalidatePerfCaches();
    expect(legacyApi.getAbyssRiftResonanceMult()).toBeCloseTo((1 + 50 * 0.02) + 50 * (10 * 0.04), 8);

    // With OC+5 (7.5x single mult + 1.30x trial/rift dust) at Lv.40
    st.game.artifacts.art_27 = 40;
    st.game.artifactOverdrive.art_27 = 5;
    legacyApi.invalidatePerfCaches();
    expect(legacyApi.getAbyssRiftResonanceMult()).toBeCloseTo(2.0 + 50 * (40 * 0.04 * 7.5), 6);
    expect(legacyApi.getTrialBreakerBossMult()).toBeCloseTo(1 + 40 * 0.10 * 7.5, 6);
    expect(legacyApi.getTrialRiftDustMult()).toBeCloseTo(1.30, 8);
    expect(legacyApi.calcRiftFirstClearDust(50)).toBe(Math.round(baseFirstClearDust * 1.30));
    expect(legacyApi.getRiftDailyRewardPreview(50).dust).toBe(Math.round(baseDailyDust * 1.30));
    expect(legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(6)).dust).toBe(Math.round(baseEx1Dust * 1.30));
  });

  it('handles EX tier damage boundaries precisely from T5 through EX-21', () => {
    expect(legacyApi.getBossRushReachedTierForDamage(0)).toBe(0);
    expect(legacyApi.getBossRushReachedTierForDamage(5e15)).toBe(1);
    expect(legacyApi.getBossRushReachedTierForDamage(1e73)).toBe(5);
    expect(legacyApi.getBossRushReachedTierForDamage(9.99e82)).toBe(5);
    expect(legacyApi.getBossRushReachedTierForDamage(1e83)).toBe(6);  // EX-1
    expect(legacyApi.getBossRushReachedTierForDamage(1e93)).toBe(7);  // EX-2
    expect(legacyApi.getBossRushReachedTierForDamage(1e123)).toBe(10); // EX-5
    expect(legacyApi.getBossRushReachedTierForDamage(1e283)).toBe(26); // EX-21
    expect(legacyApi.getBossRushReachedTierForDamage(1e295)).toBe(26); // capped at EX-21
  });

  it('grants EX rewards without SP and only awards singularity cores at stage >= 10,000', () => {
    const st = getState();
    const ex1 = legacyApi.getBossRushTierObj(6);
    const ex2 = legacyApi.getBossRushTierObj(7);
    expect(ex1.isEx).toBe(true);
    expect(ex1.exIndex).toBe(1);
    expect(ex1.dmg).toBeCloseTo(1e83, -70);
    expect(ex2.dmg).toBeCloseTo(1e93, -80);

    st.game.maxStage = 5000;
    legacyApi.invalidatePerfCaches();
    const rwPre10k = legacyApi.getBossRushTierReward(ex1);
    expect(rwPre10k.sp).toBe(0);
    expect(rwPre10k.chests).toBe(10);
    expect(rwPre10k.prestigeMult).toBe(20);
    expect(rwPre10k.dust).toBeGreaterThan(0);
    expect(rwPre10k.cores).toBe(0);

    st.game.maxStage = 10500;
    legacyApi.invalidatePerfCaches();
    const rwPost10k = legacyApi.getBossRushTierReward(ex1);
    expect(rwPost10k.sp).toBe(0);
    expect(rwPost10k.cores).toBeGreaterThanOrEqual(8);
  });

  it('claims EX tiers incrementally after T5, preserves allTimeBestTier across week reset, and unlocks SSR titles', () => {
    const st = getState();
    st.game.maxStage = 12000;
    st.game.chests = 0;
    st.game.relics = 0;
    st.game.skillPointsEarned = 0;
    st.game.abyssDust = 0;
    st.game.singularity.cores = 0;
    st.game.singularity.totalSmeltedCores = 0;
    st.onboarding.triggeredDone = {};
    window.getTriggeredGuides().forEach((guide) => {
      st.onboarding.triggeredDone[guide.id] = true;
    });
    const wkNow = window.getIsoWeekKey();
    st.game.bossRush = {
      weekKey: wkNow,
      bestDamage: 1e73,
      bestTier: 5,
      allTimeBestDamage: 1e73,
      allTimeBestTier: 5,
      claimedTier: 5,
    };
    legacyApi.invalidatePerfCaches();

    // Reach EX-3 (tier 8) when T1..T5 already claimed -> should only pay EX-1..EX-3
    const expectedChests = 30;
    const expectedDust =
      legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(6)).dust +
      legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(7)).dust +
      legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(8)).dust;
    const expectedCores =
      legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(6)).cores +
      legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(7)).cores +
      legacyApi.getBossRushTierReward(legacyApi.getBossRushTierObj(8)).cores;

    window._bossRushActive = true;
    window._bossRushDamage = 1e103; // EX-3
    legacyApi.finishBossRush();

    expect(st.game.bossRush.claimedTier).toBe(8);
    expect(st.game.bossRush.bestTier).toBe(8);
    expect(st.game.bossRush.allTimeBestTier).toBe(8);
    expect(st.game.chests).toBe(expectedChests);
    expect(st.game.skillPointsEarned).toBe(0);
    expect(st.game.abyssDust).toBe(expectedDust);
    expect(st.game.singularity.cores).toBe(expectedCores);
    expect(st.player.unlockedTitles).toContain('t_rush_ex1');
    expect(st.player.unlockedTitles).not.toContain('t_rush_ex5');

    // Simulate next week rotation -> bestTier resets, allTimeBestTier & titles remain
    st.game.bossRush.weekKey = '1999-W01';
    const br = window.ensureBossRushState();
    expect(br.bestTier).toBe(0);
    expect(br.claimedTier).toBe(0);
    expect(br.allTimeBestTier).toBe(8);

    // Reach EX-5 (tier 10) -> unlocks t_rush_ex5
    window._bossRushActive = true;
    window._bossRushDamage = 1e123;
    legacyApi.finishBossRush();
    expect(st.game.bossRush.allTimeBestTier).toBe(10);
    expect(st.player.unlockedTitles).toContain('t_rush_ex5');
  });
});
