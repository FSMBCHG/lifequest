import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import '../src/core/bootstrapGlobals.js';
import { legacyApi, setState, getState } from 'virtual:lq-legacy-core';

const goldenPath = path.resolve(process.cwd(), 'tests/fixtures/v683-golden.json');
const golden = JSON.parse(fs.readFileSync(goldenPath, 'utf8'));

function normalizeVal(v) {
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return '__NaN__';
    if (v === Infinity) return '__Infinity__';
    if (v === -Infinity) return '__-Infinity__';
    return v;
  }
  if (Array.isArray(v)) return v.map(normalizeVal);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).sort()) {
      const val = v[k];
      if (typeof val === 'function' || typeof val === 'undefined') continue;
      out[k] = normalizeVal(val);
    }
    return out;
  }
  return v;
}

describe('v6.83 Golden Formula Snapshot Parity', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(golden.fixedTimeIso));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('matches all stage curve outputs across stages 1..12500 with zero drift', () => {
    setState(legacyApi.createDefaultState(true));
    for (const [stageStr, expected] of Object.entries(golden.stages)) {
      const s = Number(stageStr);
      const actual = normalizeVal({
        mobHp: legacyApi.calcMonsterMaxHp(s, false),
        bossHp: legacyApi.calcMonsterMaxHp(s, true),
        mobGold: legacyApi.calcMonsterGold(s, false),
        bossGold: legacyApi.calcMonsterGold(s, true),
        prestigeRelics: legacyApi.calcPrestigeRelicsForStage(s),
        prestigeStartGold: legacyApi.calcPrestigeStartGold(s),
        prestigeSp: legacyApi.calcPrestigeSp(s),
        prestigeDust: legacyApi.calcPrestigeDust(s),
      });
      expect(actual, `Stage ${s}`).toEqual(expected);
    }
  });

  it('matches deterministic high-endgame state formulas with zero drift', () => {
    const st = legacyApi.createDefaultState(true);
    const today = golden.endgameState.today;
    st.game.stage = 10500;
    st.game.maxStage = 10500;
    st.game.prestiges = 40;
    st.game.discipline = { exp: 12000, rank: 50, claimedMilestoneRank: 50, dailyExpTracker: {}, expCurveV: 10, lastEngineWarnDate: '' };
    st.waterLogs[today] = 2500;
    st.meals = [{ id: 'm1', date: today, type: '午餐', content: '雞胸便當', calories: 600, protein: 40, healthy: true }];
    st.game.ownedEquip = {};
    legacyApi.EQUIPMENT_CATALOG.forEach((eq) => { st.game.ownedEquip[eq.id] = 10; });
    const combatSlots = ['weapon', 'helmet', 'armor', 'aura'];
    const picked = {};
    combatSlots.forEach((slot) => {
      const eq = legacyApi.EQUIPMENT_CATALOG.find((e) => e.slot === slot && e.tier === 'SSR')
        || legacyApi.EQUIPMENT_CATALOG.find((e) => e.slot === slot);
      if (eq) {
        picked[slot] = eq.id;
        st.game.equipOverlimit[eq.id] = 5;
        st.game.equipAffix[eq.id] = { key: 'allDmg', tier: 'SSR', val: 0.5 };
        st.game.equipTrait[eq.id] = { key: 'trait_execute', tier: 'SR', val: 0.3 };
      }
    });
    st.game.equipped = picked;
    st.game.artifactOverdrive = {};
    legacyApi.ARTIFACT_CATALOG.slice(0, 12).forEach((a) => { st.game.artifactOverdrive[a.id] = 5; });
    st.game.artifacts = {};
    legacyApi.ARTIFACT_CATALOG.slice(0, 15).forEach((a) => { st.game.artifacts[a.id] = 65; });
    st.game.singularity.smeltTier = 108;
    st.game.singularity.axes = { relic: 20, sp: 15, gold: 25, arbitrage: 10 };
    st.game.astralGacha.chips = {};
    ['R', 'SR', 'SSR', 'UR', 'EX'].forEach((r) => {
      const c = legacyApi.ASTRAL_GACHA_CHIPS.find((x) => x.rarity === r);
      if (c) st.game.astralGacha.chips[c.id] = { lv: 12, shards: 3, totalPulls: 15 };
    });
    st.game.skillsTree = {
      sk_inf_sp: 30,
      sk_d6: 25,
      sk_inf_looter: 20,
      sk_inf_ap: 15,
      sk_d1: 5,
      sk_d2: 5,
      sk_d3: 5,
      sk_d4: 5,
      sk_d5: 5,
      sk_d_t4: 1,
    };

    setState(st);
    expect(getState().game.maxStage).toBe(10500);

    const actual = normalizeVal({
      today,
      disciplineDamageMult: legacyApi.getDisciplineDamageMult(),
      combatOverflowSummary: legacyApi.getCombatOverflowSummary(),
      overflowSkillMults: legacyApi.getOverflowSkillMults(),
      apIndependentMults: legacyApi.getApIndependentMults(),
      singularitySummary: legacyApi.getSingularitySummary(),
      astralGachaSummary: legacyApi.getAstralGachaSummary(),
      equipAffixSummary: legacyApi.getEquipAffixSummary(),
      maxStageSkipCap: legacyApi.getMaxStageSkipCap(),
      maxOfflineAdvanceStages: legacyApi.getMaxOfflineAdvanceStages(),
      prestigeRelics10500: legacyApi.calcPrestigeRelicsForStage(10500),
    });

    expect(actual).toEqual(golden.endgameState);
  });
});
