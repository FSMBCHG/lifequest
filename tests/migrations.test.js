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

  it('migrates schemaVersion 0, 11, 12, 13, and 14 cleanly and idempotently to 15', () => {
    for (const startVer of [0, 11, 12, 13, 14]) {
      const raw = legacyApi.createDefaultState(true);
      raw.schemaVersion = startVer;
      if (startVer < 13) delete raw.game.singularity;
      if (startVer < 14) delete raw.game.astralGacha;
      if (startVer === 14) {
        raw.notes = [{ id: 'legacy_n1', title: '舊筆記', content: '保留內容', pinned: true, updatedAt: '2026-12-20' }];
      }
      const migrated = legacyApi.runStateMigrations(legacyApi.deepMergeState(legacyApi.createDefaultState(true), raw));
      expect(migrated.schemaVersion).toBe(15);
      expect(migrated.game.singularity).toBeTruthy();
      expect(migrated.game.astralGacha).toBeTruthy();
      expect(migrated.game.astralGacha.chips).toEqual({});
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
      expect(again.schemaVersion).toBe(15);
      expect(again.game.astralGacha).toEqual(migrated.game.astralGacha);
      expect(again.notes).toEqual(migrated.notes);
    }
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
    expect(localStorage.getItem(STORAGE_KEYS.CORRUPT_RAW)).toBe('{corrupt json!!!');
  });
});
