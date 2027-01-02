import './geminiProvider.js';
import { forceCheckAppUpdate } from '../core/pwaUpdater.js';
import {
  openUpdateNoticeCard,
  dismissUpdateNoticeCard,
  openFullChangelogFromUpdateCard,
  flushPendingUpdateCard,
  hasPendingUpdateCard,
} from '../core/updateNotice.js';
import {
  openQuickNoteModal,
  saveQuickNoteForm,
  confirmDeleteQuickNoteFromModal,
  togglePinQuickNote,
  convertNoteToShortGoal,
  appendNoteToTodayJournal,
  setQuickNoteSearch,
  setQuickNoteTagFilter,
  renderQuickNotesPanelHtml,
  renderDashboardQuickNotesCardHtml,
} from '../life/quickNotes.js';
import {
  openCaptureModal,
  setCaptureMode,
  clearCaptureImage,
  onCaptureImageSelected,
  toggleCaptureVoice,
  finishVoiceAndAutoParse,
  switchCaptureToTextMode,
  restartCaptureVoice,
  runCaptureAiParse,
  saveCaptureDirectAsNote,
  cleanupCaptureModal,
  syncAiFabVisibility,
  renderAiSettingsSectionHtml,
  toggleAiKeyVisibility,
  toggleAiKeyHelpTip,
  saveAiSettingsFromModal,
  runAiConnectionTest,
  clearAiKeyFromSettings,
} from './captureUi.js';
import {
  onBatchTxTypeChange,
  updateBatchConfirmCount,
  retryCaptureFromBatch,
  submitBatchConfirm,
} from './batchConfirmModal.js';

export function registerPhase2Globals() {
  if (typeof window === 'undefined') return;
  Object.assign(window, {
    // Quick Notes
    openQuickNoteModal,
    saveQuickNoteForm,
    confirmDeleteQuickNoteFromModal,
    togglePinQuickNote,
    convertNoteToShortGoal,
    appendNoteToTodayJournal,
    setQuickNoteSearch,
    setQuickNoteTagFilter,
    renderQuickNotesPanelHtml,
    renderDashboardQuickNotesCardHtml,
    // Universal Capture & AI Settings
    openCaptureModal,
    setCaptureMode,
    clearCaptureImage,
    onCaptureImageSelected,
    toggleCaptureVoice,
    finishVoiceAndAutoParse,
    switchCaptureToTextMode,
    restartCaptureVoice,
    runCaptureAiParse,
    saveCaptureDirectAsNote,
    renderAiSettingsSectionHtml,
    toggleAiKeyVisibility,
    toggleAiKeyHelpTip,
    saveAiSettingsFromModal,
    runAiConnectionTest,
    clearAiKeyFromSettings,
    forceCheckAppUpdate,
    openUpdateNoticeCard,
    dismissUpdateNoticeCard,
    openFullChangelogFromUpdateCard,
    __flushPendingUpdateCard: flushPendingUpdateCard,
    __hasPendingUpdateCard: hasPendingUpdateCard,
    __cleanupCaptureModal: cleanupCaptureModal,
    __syncAiFabVisibility: syncAiFabVisibility,
    // Batch Pre-fill Confirm Card
    onBatchTxTypeChange,
    updateBatchConfirmCount,
    retryCaptureFromBatch,
    submitBatchConfirm,
  });
}
