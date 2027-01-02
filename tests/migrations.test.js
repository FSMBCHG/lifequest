import { describe, it, expect, beforeEach } from 'vitest';
import '../src/core/bootstrapGlobals.js';
import { STORAGE_KEYS, defaultStorageAdapter } from '../src/core/storageAdapter.js';
import { legacyApi } from 'virtual:lq-legacy-core';

describe('State Migrations & StorageAdapter Invariance', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('preserves exact legacy storage keys for zero-data-loss continuity', () => {
    expect(STORAGE_KEYS.PRIMARY).toBe('lifequest_os_v3_cyber_samurai');
    expect(STORAGE_KEYS.BACKUP_PREV).toBe('lifequest_os_v3_backup_prev');
    expect(STORAGE_KEYS.CORRUPT_RAW).toBe('lifequest_os_v3_corrupt_raw');
    expect(STORAGE_KEYS.IDB_NAME).toBe('LifeQuestCyberDB');
    expect(STORAGE_KEYS.IDB_STORE).toBe('state');
    expect(window.__LQ_STORAGE__).toBe(defaultStorageAdapter);
  });

  it('creates valid clean and default states', () => {
    const clean = legacyApi.createDefaultState(true);
    const demo = legacyApi.createDefaultState(false);
    expect(clean.player).toBeTruthy();
    expect(clean.game).toBeTruthy();
    expect(clean.notes).toEqual([]);
    expect(demo.notes.length).toBeGreaterThanOrEqual(1);
  });

  it('migrates schemaVersion 0, 11, 12, 13, 14, and 15 cleanly and idempotently to 16', () => {
    for (const startVer of [0, 11, 12, 13, 14, 15]) {
      const raw = legacyApi.createDefaultState(true);
      raw.schemaVersion = startVer;
      if (startVer < 13) delete raw.game.singularity;
      if (startVer < 14) delete raw.game.astralGacha;
      if (startVer === 14) {
        raw.notes = [{ id: 'legacy_n1', title: '舊筆記', content: '保留內容', pinned: true, updatedAt: '2026-12-20' }];
      }
      const migrated = legacyApi.runStateMigrations(legacyApi.deepMergeState(legacyApi.createDefaultState(true), raw));
      expect(migrated.schemaVersion).toBe(16);
      expect(migrated.game.singularity).toBeTruthy();
      expect(migrated.game.astralGacha).toBeTruthy();
      expect(migrated.game.astralGacha.chips).toEqual({});
      expect(migrated.game.bossRush.allTimeBestTier).toBe(0);
      if (startVer === 14) {
        expect(migrated.notes).toHaveLength(1);
        expect(migrated.notes[0]).toMatchObject({
          id: 'legacy_n1',
          title: '舊筆記',
          content: '保留內容',
          pinned: true,
          tags: [],
          category: '靈感',
          createdAt: '2026-12-20',
          updatedAt: '2026-12-20',
          source: 'manual',
        });
      }

      // Idempotency check
      const again = legacyApi.runStateMigrations(JSON.parse(JSON.stringify(migrated)));
      expect(again.schemaVersion).toBe(16);
      expect(again.game.astralGacha).toEqual(migrated.game.astralGacha);
      expect(again.notes).toEqual(migrated.notes);
      expect(again.game.bossRush.allTimeBestTier).toBe(migrated.game.bossRush.allTimeBestTier);
    }
  });

  it('v15 -> v16 caps art_27 at Lv.25 (base) and refunds exact excess relic cost idempotently', () => {
    const raw = legacyApi.createDefaultState(true);
    raw.schemaVersion = 15;
    raw.game.relics = 1000;
    raw.game.artifacts.art_27 = 45;
    raw.activityLog = [];
    let expectedRefund = 0;
    for (let lv = 25; lv < 45; lv++) {
      expectedRefund += Math.max(1, Math.round(5 * Math.pow(1.38, lv)));
    }
    const migrated = legacyApi.runStateMigrations(raw);
    expect(migrated.schemaVersion).toBe(16);
    expect(migrated.game.artifacts.art_27).toBe(25);
    expect(migrated.game.relics).toBe(1000 + expectedRefund);
    expect(migrated.activityLog.length).toBe(1);
    expect(migrated.activityLog[0].relics).toBe(expectedRefund);

    const again = legacyApi.runStateMigrations(JSON.parse(JSON.stringify(migrated)));
    expect(again.game.artifacts.art_27).toBe(25);
    expect(again.game.relics).toBe(1000 + expectedRefund);
  });

  it('v15 -> v16 caps art_27 at Lv.40 when OC+5 and refunds exact excess relic cost', () => {
    const raw = legacyApi.createDefaultState(true);
    raw.schemaVersion = 15;
    raw.game.relics = 500;
    raw.game.artifacts.art_27 = 55;
    raw.game.artifactOverdrive.art_27 = 5;
    let expectedRefund = 0;
    for (let lv = 40; lv < 55; lv++) {
      expectedRefund += Math.max(1, Math.round(5 * Math.pow(1.38, lv)));
    }
    const migrated = legacyApi.runStateMigrations(raw);
    expect(migrated.schemaVersion).toBe(16);
    expect(migrated.game.artifacts.art_27).toBe(40);
    expect(migrated.game.relics).toBe(500 + expectedRefund);
  });

  it('v15 -> v16 backfills bossRush.allTimeBestTier from allTimeBestDamage including EX tiers', () => {
    const raw = legacyApi.createDefaultState(true);
    raw.schemaVersion = 15;
    raw.game.bossRush = {
      weekKey: '2026-W52',
      bestDamage: 1e73,
      bestTier: 5,
      allTimeBestDamage: 1e95,
      claimedTier: 5,
    };
    const migrated = legacyApi.runStateMigrations(raw);
    expect(migrated.schemaVersion).toBe(16);
    expect(migrated.game.bossRush.allTimeBestTier).toBe(7); // EX-2
  });

  it('recovers from corrupted primary JSON using rolling backup slot', () => {
    const good = legacyApi.createDefaultState(true);
    good.schemaVersion = 14;
    good.game.maxStage = 777;
    good.game.stage = 777;
    good.game.prestiges = 3;
    good.game.totalKills = 500;
    localStorage.setItem(STORAGE_KEYS.PRIMARY, '{corrupt json!!!');
    localStorage.setItem(STORAGE_KEYS.BACKUP_PREV, JSON.stringify(good));

    const loaded = legacyApi.loadState();
    expect(loaded.game.maxStage).toBe(777);
    expect(loaded.game.prestiges).toBe(3);
    expect(loaded.schemaVersion).toBe(16);
    expect(localStorage.getItem(STORAGE_KEYS.CORRUPT_RAW)).toBe('{corrupt json!!!');
  });
});
