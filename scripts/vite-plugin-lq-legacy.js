import fs from 'node:fs';
import path from 'node:path';
import MagicString, { Bundle } from 'magic-string';

const VIRTUAL_ID = 'virtual:lq-legacy-core';
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_ID;

const LEGACY_API_NAMES = [
  'createDefaultState',
  'runStateMigrations',
  'deepMergeState',
  'loadState',
  'saveState',
  'invalidatePerfCaches',
  'calcMonsterMaxHp',
  'calcMonsterGold',
  'calcPrestigeRelicsForStage',
  'calcPrestigeStartGold',
  'calcPrestigeSp',
  'calcPrestigeDust',
  'getDisciplineDamageMult',
  'getCombatOverflowSummary',
  'getOverflowSkillMults',
  'getApIndependentMults',
  'getSingularitySummary',
  'getAstralGachaSummary',
  'getEquipAffixSummary',
  'getMaxStageSkipCap',
  'getMaxOfflineAdvanceStages',
  'EQUIPMENT_CATALOG',
  'ARTIFACT_CATALOG',
  'SKILL_TREE_CATALOG',
  'ASTRAL_GACHA_CHIPS',
  'switchTab',
  'renderCurrentView',
  'openSettingsModal',
  'openAllStatsModal',
  'openBackupModal',
  'openQuestCenterModal',
  'closeModal',
  'openModal',
  'showToast',
  'updateHUD',
  'playSfx',
  'uid',
  'esc',
  'getTodayStr',
  'shiftDateStr',
  'grantDisciplineExp',
  'grantLifeReward',
  'checkHealthStreakMilestones',
  'grantBalancedTxReward',
  'isDietRelatedFinanceCat',
  'openTxToDietConfirmModal',
  'getMealTypes',
  'getCategoryFields',
  'getMaxMana',
  'getArtSum',
  'getArtifactAwakeningSummary',
  'openShortGoalModal',
  'setReviewSubtab',
  'selectJournalDate',
  'showTwoStepDelete',
  'getDisciplineEngineHeat',
  'checkFinanceStreakMilestones',
  'CHANGELOG_ENTRIES',
  'setCodexSubtab',
  'isMainGuideActive',
  'hasMeaningfulProgress',
  'openProfileHubModal',
  'openDisciplineDetailModal',
  'openTitlesAndFlexModal',
  'updateAchBadges',
  'getAbyssRiftResonanceMult',
  'getTrialBreakerBossMult',
  'getTrialBreakerBossBonus',
  'getTrialRiftDustMult',
  'getArtifactMaxLv',
  'getBossRushTierObj',
  'getBossRushReachedTierForDamage',
  'getBossRushTierReward',
  'finishBossRush',
  'calcRiftFirstClearDust',
  'getRiftDailyRewardPreview',
  'TITLES_CATALOG',
  'checkTitleUnlocks',
];

function collectTopLevelFunctions(src) {
  const names = new Set();
  const re = /^    (?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/gm;
  let m;
  while ((m = re.exec(src)) !== null) {
    names.add(m[1]);
  }
  return Array.from(names);
}

export default function lqLegacyPlugin() {
  let rootDir = process.cwd();
  const legacyDirRel = path.join('src', 'legacy');

  function getLegacyFiles() {
    const dir = path.join(rootDir, legacyDirRel);
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.js'))
      .sort()
      .map((f) => path.join(dir, f));
  }

  return {
    name: 'lq-legacy-plugin',
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return null;
      const files = getLegacyFiles();
      const bundle = new Bundle({ separator: '\n' });
      const allFnNames = new Set();

      for (const fp of files) {
        this.addWatchFile(fp);
        const content = fs.readFileSync(fp, 'utf8');
        for (const fn of collectTopLevelFunctions(content)) {
          allFnNames.add(fn);
        }
        bundle.addSource({
          filename: fp,
          content: new MagicString(content),
        });
      }

      const fnList = Array.from(allFnNames).sort();
      const windowBindEntries = fnList.map((name) => `    ${name}: typeof ${name} !== 'undefined' ? ${name} : undefined`).join(',\n');
      const apiEntries = LEGACY_API_NAMES.map((name) => `  ${name}: typeof ${name} !== 'undefined' ? ${name} : undefined`).join(',\n');

      const footer = `
export function bindWindowGlobals() {
  if (typeof window === 'undefined') return;
  Object.assign(window, {
${windowBindEntries}
  });
}

let _lqBooted = false;
export function bootLegacyApp() {
  if (_lqBooted) return;
  _lqBooted = true;
  if (typeof initLegacyState === 'function') initLegacyState();
  if (typeof bindModalRootClick === 'function') bindModalRootClick();
  checkOfflineEarnings();
  _offlineVisReady = true;
  spawnMonster();
  updateHUD();
  startIdleEngine();
  const startTab = (typeof isMainGuideActive === 'function' && isMainGuideActive()) ? 'battle' : 'dashboard';
  switchTab(startTab);
  tryRestoreFromIDB();
  setTimeout(() => {
    if (typeof scheduleDisciplineEngineWarning === 'function') scheduleDisciplineEngineWarning(false);
    if (typeof flushPendingMigrationNotice === 'function') flushPendingMigrationNotice();
  }, 450);
}

export function getState() {
  return state;
}

export function setState(next) {
  state = next;
  if (typeof invalidatePerfCaches === 'function') invalidatePerfCaches();
}

export const legacyApi = {
${apiEntries}
};
`;
      bundle.append(footer);
      return {
        code: bundle.toString(),
        map: bundle.generateMap({ hires: true }),
      };
    },
    handleHotUpdate(ctx) {
      const legacyDir = path.join(rootDir, legacyDirRel);
      if (ctx.file.startsWith(legacyDir) && ctx.file.endsWith('.js')) {
        const mod = ctx.server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) {
          ctx.server.moduleGraph.invalidateModule(mod);
        }
        ctx.server.ws.send({ type: 'full-reload' });
        return [];
      }
      return undefined;
    },
  };
}
