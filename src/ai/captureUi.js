import { legacyApi, getState } from 'virtual:lq-legacy-core';
import { addQuickNote } from '../life/quickNotes.js';
import { recordJournal } from '../life/lifeActions.js';
import {
  GEMINI_MODELS,
  loadAiConfig,
  saveAiConfig,
  clearAiApiKey,
  hasAiApiKey,
  getActiveAIProvider,
} from './aiProvider.js';
import { GeminiProvider } from './geminiProvider.js';
import { chooseVoiceTrack, createAudioRecorder, createSpeechTranscriber } from './voiceRecorder.js';
import { compressImageFile } from './imageCompressor.js';
import { openBatchConfirmModal } from './batchConfirmModal.js';

// Transient in-memory state ONLY — NEVER persisted to localStorage or IndexedDB
let _captureMode = 'auto';
let _captureTargetDate = null;
let _pendingImage = null;
let _pendingAudio = null;
let _activeRecorder = null;
let _activeSpeech = null;
let _isRecording = false;
let _isParsing = false;
let _activeVoiceTrack = 'none';
let _recordingSec = 0;

function isOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}

function clearTransientMedia() {
  if (_activeRecorder) {
    _activeRecorder.cancel();
    _activeRecorder = null;
  }
  if (_activeSpeech) {
    _activeSpeech.cancel();
    _activeSpeech = null;
  }
  _isRecording = false;
  _recordingSec = 0;
  _pendingImage = null;
  _pendingAudio = null;
}

export function cleanupCaptureModal() {
  clearTransientMedia();
  _isParsing = false;
  _captureTargetDate = null;
}

export function syncAiFabVisibility() {
  // Bottom dock sits at z-30 below modals (z-50); no corner FAB to toggle.
  const stale = typeof document !== 'undefined' ? document.getElementById('lq-ai-fab') : null;
  if (stale) stale.remove();
}

export function mountAiFab() {
  // Corner floating FAB removed in v7.1 in favor of the unified bottom dock center orb.
  const stale = typeof document !== 'undefined' ? document.getElementById('lq-ai-fab') : null;
  if (stale) stale.remove();
}

function updateActionBarUi() {
  const bar = document.getElementById('lq-cap-action-bar');
  if (!bar) return;
  const hasKey = hasAiApiKey();
  const online = isOnline();
  const isJournalMode = _captureMode === 'journal';

  if (_isParsing) {
    bar.innerHTML = `
      <button type="button" disabled class="w-full py-3.5 rounded-2xl ${isJournalMode ? 'bg-gradient-to-r from-violet-600 to-indigo-600' : 'bg-gradient-to-r from-cyan-600 to-violet-600'} text-white text-sm font-extrabold opacity-80 cursor-wait">
        ${isJournalMode ? '✨ AI 輕度順稿整理日記中...' : '✨ AI 智慧解析中...'}
      </button>
    `;
    return;
  }

  if (_isRecording && _activeVoiceTrack === 'audio') {
    bar.innerHTML = `
      <div class="flex items-center gap-2">
        <button type="button" onclick="restartCaptureVoice()" class="px-3.5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold shrink-0">重錄</button>
        <button type="button" onclick="closeModal()" class="px-3.5 py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 text-xs font-semibold shrink-0">取消</button>
        <button id="lq-cap-primary-btn" type="button" onclick="finishVoiceAndAutoParse()" class="flex-1 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 border border-rose-300/60 text-white text-sm font-extrabold animate-pulse transition">
          ${isJournalMode ? `⏹ 說完了・順稿整理日記（${_recordingSec}s）` : `⏹ 說完了・立即 AI 解析（${_recordingSec}s）`}
        </button>
      </div>
    `;
    return;
  }

  if (_isRecording && _activeVoiceTrack === 'speech') {
    bar.innerHTML = `
      <button id="lq-cap-primary-btn" type="button" onclick="toggleCaptureVoice()" class="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 border border-rose-300/60 text-white text-sm font-extrabold animate-pulse transition">
        ⏹ 停止收音・檢視文字
      </button>
    `;
    return;
  }

  if (!hasKey || !online) {
    if (isJournalMode) {
      bar.innerHTML = `
        <div class="flex items-center gap-2">
          <button type="button" onclick="toggleCaptureVoice()" class="px-3.5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-violet-200 text-xs font-bold shrink-0">🎙️ 語音</button>
          <button id="lq-cap-primary-btn" type="button" onclick="saveCaptureDirectAsJournal()" class="flex-1 py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-extrabold transition">
            📖 存入日記
          </button>
        </div>
      `;
      return;
    }
    bar.innerHTML = `
      <div class="flex items-center gap-2">
        <button type="button" onclick="toggleCaptureVoice()" class="px-3.5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-200 text-xs font-bold shrink-0">🎙️ 語音</button>
        <button id="lq-cap-primary-btn" type="button" onclick="saveCaptureDirectAsNote()" class="flex-1 py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-extrabold transition">
          💡 存入快速筆記
        </button>
      </div>
    `;
    return;
  }

  if (isJournalMode) {
    bar.innerHTML = `
      <div class="flex items-center gap-2">
        <button type="button" onclick="toggleCaptureVoice()" class="px-3 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-violet-200 text-xs font-bold shrink-0">🎙️ 語音</button>
        <button type="button" onclick="saveCaptureDirectAsJournal()" class="px-3 py-3.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold shrink-0">📖 直接存日記</button>
        <button id="lq-cap-primary-btn" type="button" onclick="runCaptureAiParse()" class="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-extrabold transition">
          ✨ AI 順稿存入日記
        </button>
      </div>
    `;
    return;
  }

  bar.innerHTML = `
    <div class="flex items-center gap-2">
      <button type="button" onclick="toggleCaptureVoice()" class="px-3 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-200 text-xs font-bold shrink-0">🎙️ 語音</button>
      <button type="button" onclick="saveCaptureDirectAsNote()" class="px-3 py-3.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold shrink-0">💡 存快記</button>
      <button id="lq-cap-primary-btn" type="button" onclick="runCaptureAiParse()" class="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 text-white text-sm font-extrabold transition">
        ✨ AI 智慧解析
      </button>
    </div>
  `;
}

function updateVoiceUi() {
  const statusEl = document.getElementById('lq-cap-voice-status');
  const timerEl = document.getElementById('lq-cap-voice-timer');
  const meterEl = document.getElementById('lq-cap-meter-fill');
  const boxEl = document.getElementById('lq-cap-voice-box');
  const isJournalMode = _captureMode === 'journal';

  if (boxEl) {
    boxEl.className = _isRecording
      ? 'space-y-1.5 p-3 rounded-2xl bg-rose-950/35 border border-rose-400/50 transition'
      : `space-y-1.5 p-3 rounded-2xl bg-obsidian-950/85 border ${isJournalMode ? 'border-violet-500/40' : 'border-cyan-500/30'} transition`;
  }
  if (timerEl) {
    timerEl.textContent = _isRecording
      ? `${_recordingSec}s`
      : (_pendingAudio ? `已錄 ${_pendingAudio.durationSec}s` : '');
  }
  if (statusEl) {
    if (_isParsing) {
      statusEl.textContent = isJournalMode
        ? '正在輕度順稿並整理今日日記與感恩／願景...'
        : '正在交由 Gemini 多模態解析內容...';
    } else if (_isRecording) {
      statusEl.textContent = _activeVoiceTrack === 'audio'
        ? (isJournalMode
          ? '聆聽中... 講完點下方按鈕即刻順稿整理成日記'
          : '聆聽中... 講完點下方按鈕即刻自動 AI 解析')
        : (isJournalMode
          ? '離線語音轉文字中... 停止後可檢視並直接存入日記'
          : '離線語音轉文字中... 停止後可檢視與存入快記');
    } else if (_pendingAudio) {
      statusEl.textContent = isJournalMode
        ? `已完成 ${_pendingAudio.durationSec} 秒錄音，可按「AI 順稿存入日記」。`
        : `已完成 ${_pendingAudio.durationSec} 秒錄音，可按「AI 智慧解析」或補拍照片。`;
    } else {
      const cfg = loadAiConfig();
      const track = chooseVoiceTrack({ hasApiKey: hasAiApiKey(), voiceMode: cfg.voiceMode, isOnline: isOnline() });
      statusEl.textContent = track === 'audio'
        ? (isJournalMode
          ? '日記直錄就緒・講完輕度順稿，不亂拆其他卡片'
          : 'Gemini 直錄就緒・拍飲食／拍收據也會直接自動解析')
        : track === 'speech'
          ? (isJournalMode
            ? '離線語音轉文字模式（可直接存進日記，接續附加不覆蓋）'
            : '離線語音轉文字模式（存入快記不需 API Key）')
          : '此瀏覽器不支援語音錄製，可改用打字或拍照。';
    }
  }
  if (meterEl && !_isRecording) meterEl.style.width = '0%';
  updateActionBarUi();
}

function updateImagePreviewUi() {
  const wrap = document.getElementById('lq-cap-img-preview');
  if (!wrap) return;
  if (!_pendingImage) {
    wrap.innerHTML = '';
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  wrap.innerHTML = `
    <div class="flex items-center gap-3 p-2.5 rounded-xl bg-obsidian-950 border border-emerald-500/40">
      <img src="${_pendingImage.previewDataUrl}" alt="預覽圖片" class="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-700" />
      <div class="min-w-0 flex-1 text-xs">
        <div class="font-bold text-emerald-200">已壓縮圖片（約 ${_pendingImage.approxKB} KB）</div>
        <div class="text-[10px] text-slate-400 mt-0.5">${_pendingImage.width}×${_pendingImage.height} ・解析後立即清除不佔空間</div>
      </div>
      <button type="button" onclick="clearCaptureImage()" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-300 text-[11px] font-bold shrink-0">移除</button>
    </div>
  `;
}

export function setCaptureMode(mode) {
  _captureMode = mode || 'auto';
  const targetStr = _captureTargetDate || legacyApi.getTodayStr();
  const map = {
    auto: '一句話或一張圖，自動拆出飲食・記帳・日記・快記・飲水・運動',
    diet: '飲食模式：含價格時自動同步拆出記帳卡片',
    receipt: '記帳模式：餐飲收據自動同步拆出飲食卡片',
    note: '快記模式：靈感直接整理成快速筆記（不影響遊戲資源）',
    journal: `寫日記模式（目標日期：${targetStr}）：整段內容輕度順稿收成一篇日記`,
    voice: '直錄模式：講完點一下即自動 AI 解析',
  };
  const label = document.getElementById('lq-cap-mode-hint');
  if (label) label.textContent = map[_captureMode] || map.auto;
}

export function clearCaptureImage() {
  _pendingImage = null;
  updateImagePreviewUi();
}

export async function switchCaptureToTextMode() {
  if (_isRecording) {
    if (_activeVoiceTrack === 'audio' && _activeRecorder) {
      _activeRecorder.cancel();
      _activeRecorder = null;
      _isRecording = false;
    } else if (_activeVoiceTrack === 'speech' && _activeSpeech) {
      _activeSpeech.stop();
      _activeSpeech = null;
      _isRecording = false;
    }
    updateVoiceUi();
  }
  const textEl = document.getElementById('lq-cap-text');
  if (textEl) textEl.focus();
}

export function restartCaptureVoice() {
  if (_activeRecorder) {
    _activeRecorder.cancel();
    _activeRecorder = null;
  }
  if (_activeSpeech) {
    _activeSpeech.cancel();
    _activeSpeech = null;
  }
  _isRecording = false;
  _recordingSec = 0;
  _pendingAudio = null;
  toggleCaptureVoice();
}

export async function onCaptureImageSelected(inputEl, hintMode) {
  const file = inputEl && inputEl.files ? inputEl.files[0] : null;
  if (!file) return;

  // Release microphone before processing image
  if (_isRecording) {
    if (_activeRecorder) {
      _activeRecorder.cancel();
      _activeRecorder = null;
    }
    if (_activeSpeech) {
      _activeSpeech.cancel();
      _activeSpeech = null;
    }
    _isRecording = false;
    _recordingSec = 0;
  }

  if (hintMode) setCaptureMode(hintMode);

  try {
    _pendingImage = await compressImageFile(file, { maxEdge: 1024, quality: 0.78 });
    updateImagePreviewUi();
    updateVoiceUi();
  } catch (err) {
    legacyApi.showToast((err && err.message) || '圖片處理失敗', 'danger');
    updateVoiceUi();
    return;
  } finally {
    if (inputEl) inputEl.value = '';
  }

  if (isOnline() && hasAiApiKey()) {
    legacyApi.showToast(`已壓縮圖片（約 ${_pendingImage.approxKB} KB），立即送出 AI 解析`, 'info');
    await runCaptureAiParse();
  } else {
    legacyApi.showToast('尚未設定 Gemini API Key 或目前離線，請先於設定填入金鑰', 'info');
  }
}

export async function toggleCaptureVoice() {
  if (_isRecording) {
    if (_activeVoiceTrack === 'audio' && _activeRecorder) {
      const result = await _activeRecorder.stop();
      _activeRecorder = null;
      _isRecording = false;
      if (result) _pendingAudio = result;
      updateVoiceUi();
    } else if (_activeVoiceTrack === 'speech' && _activeSpeech) {
      _activeSpeech.stop();
      _activeSpeech = null;
      _isRecording = false;
      updateVoiceUi();
    }
    return;
  }

  const cfg = loadAiConfig();
  const track = chooseVoiceTrack({ hasApiKey: hasAiApiKey(), voiceMode: cfg.voiceMode, isOnline: isOnline() });
  _activeVoiceTrack = track;

  if (track === 'none') {
    legacyApi.showToast('此瀏覽器不支援語音輸入，請改用打字或拍照', 'info');
    updateVoiceUi();
    return;
  }

  if (track === 'audio') {
    _pendingAudio = null;
    _recordingSec = 0;
    _isRecording = true;
    updateVoiceUi();
    _activeRecorder = createAudioRecorder({
      maxSeconds: 90,
      onTick: (sec) => {
        _recordingSec = sec;
        const timerEl = document.getElementById('lq-cap-voice-timer');
        if (timerEl && _isRecording) timerEl.textContent = `${sec}s`;
        const primaryBtn = document.getElementById('lq-cap-primary-btn');
        if (primaryBtn && _isRecording && _activeVoiceTrack === 'audio') {
          primaryBtn.textContent = `⏹ 說完了・立即 AI 解析（${sec}s）`;
        }
      },
      onLevel: (lvl) => {
        const meterEl = document.getElementById('lq-cap-meter-fill');
        if (meterEl) meterEl.style.width = `${Math.round(lvl * 100)}%`;
      },
      onAutoStop: () => { finishVoiceAndAutoParse(); },
      onError: (err) => {
        _isRecording = false;
        _activeRecorder = null;
        updateVoiceUi();
        legacyApi.showToast(err.message, 'danger');
      },
    });
    try {
      await _activeRecorder.start();
    } catch (_) {
      _isRecording = false;
      _activeRecorder = null;
      updateVoiceUi();
    }
    return;
  }

  // Fallback: Web Speech API live transcription
  _isRecording = true;
  updateVoiceUi();
  const textEl = document.getElementById('lq-cap-text');
  const baseText = textEl ? textEl.value.trim() : '';
  let committed = baseText ? `${baseText} ` : '';
  _activeSpeech = createSpeechTranscriber({
    lang: 'zh-TW',
    onFinal: (chunk) => {
      committed += chunk;
      const el = document.getElementById('lq-cap-text');
      if (el) el.value = committed;
    },
    onInterim: (interim) => {
      const el = document.getElementById('lq-cap-text');
      if (el) el.value = committed + interim;
    },
    onError: (err) => {
      _isRecording = false;
      _activeSpeech = null;
      updateVoiceUi();
      legacyApi.showToast(err.message, 'danger');
    },
    onEnd: () => {
      _isRecording = false;
      _activeSpeech = null;
      updateVoiceUi();
    },
  });
  if (_activeSpeech) {
    try {
      _activeSpeech.start();
    } catch (_) {
      _isRecording = false;
      _activeSpeech = null;
      updateVoiceUi();
    }
  }
}

export async function finishVoiceAndAutoParse() {
  if (_isRecording) {
    if (_activeVoiceTrack === 'audio' && _activeRecorder) {
      const result = await _activeRecorder.stop();
      _activeRecorder = null;
      _isRecording = false;
      if (result) _pendingAudio = result;
    } else if (_activeVoiceTrack === 'speech' && _activeSpeech) {
      _activeSpeech.stop();
      _activeSpeech = null;
      _isRecording = false;
    }
  }
  await runCaptureAiParse();
}

export async function runCaptureAiParse() {
  if (_isParsing) return;
  if (_isRecording) {
    await toggleCaptureVoice();
  }
  const textEl = document.getElementById('lq-cap-text');
  const text = textEl ? textEl.value.trim() : '';
  if (!text && !_pendingAudio && !_pendingImage) {
    legacyApi.showToast('請先錄音、拍照或輸入文字內容', 'info');
    updateVoiceUi();
    return;
  }
  if (!hasAiApiKey()) {
    legacyApi.showToast('尚未設定 Gemini API Key，請先至設定填入或直接存為快記', 'info');
    updateVoiceUi();
    return;
  }
  if (!isOnline()) {
    legacyApi.showToast('目前離線中，建議先直接存入快速筆記', 'info');
    updateVoiceUi();
    return;
  }

  const provider = getActiveAIProvider() || GeminiProvider;
  _isParsing = true;
  updateVoiceUi();

  const localText = text;
  const localAudio = _pendingAudio;
  const localImage = _pendingImage;
  const localMode = _captureMode;
  const localTargetDate = _captureTargetDate;
  const usedVoice = !!localAudio;

  try {
    const parsed = await provider.parseCapture({
      text: localText,
      audioBase64: localAudio ? localAudio.base64 : null,
      audioMimeType: localAudio ? localAudio.mimeType : 'audio/webm',
      imageBase64: localImage ? localImage.base64 : null,
      imageMimeType: localImage ? localImage.mimeType : 'image/jpeg',
      hint: localMode,
      targetDate: localTargetDate,
      state: getState(),
      config: loadAiConfig(),
    });

    // Zero-persistence guarantee: wipe transient image & audio immediately after parse
    _pendingImage = null;
    _pendingAudio = null;
    _isParsing = false;
    openBatchConfirmModal(parsed, {
      source: usedVoice ? 'voice' : 'ai',
      onBack: () => openCaptureModal({ mode: localMode, initialText: localText, targetDate: localTargetDate }),
    });
  } catch (err) {
    _isParsing = false;
    updateVoiceUi();
    legacyApi.showToast((err && err.message) || 'AI 解析失敗，請稍後再試', 'danger');
  }
}

export function saveCaptureDirectAsNote() {
  const textEl = document.getElementById('lq-cap-text');
  const text = textEl ? textEl.value.trim() : '';
  if (!text) {
    legacyApi.showToast('請先輸入或說出筆記內容', 'info');
    return;
  }
  const src = _activeVoiceTrack === 'speech' ? 'voice' : 'manual';
  addQuickNote({ title: '', content: text, tags: [], category: '靈感', source: src });
  clearTransientMedia();
  legacyApi.closeModal();
}

export function saveCaptureDirectAsJournal() {
  const textEl = document.getElementById('lq-cap-text');
  const text = textEl ? textEl.value.trim() : '';
  if (!text) {
    legacyApi.showToast('請先輸入或說出日記內容', 'info');
    return;
  }
  const targetDate = _captureTargetDate || legacyApi.getTodayStr();
  recordJournal({ date: targetDate, content: text, mergeMode: 'append' });
  clearTransientMedia();
  _captureTargetDate = null;
  legacyApi.closeModal();
}

export function openCaptureModal({ mode = 'auto', autoStartVoice = false, initialText = '', targetDate = null } = {}) {
  clearTransientMedia();
  _captureMode = mode || 'auto';
  _captureTargetDate = targetDate || null;
  const esc = legacyApi.esc;
  const hasKey = hasAiApiKey();
  const online = isOnline();
  const isJournalMode = _captureMode === 'journal';
  const topToolbarHtml = isJournalMode
    ? `
      <div class="grid grid-cols-2 gap-1.5">
        <button type="button" onclick="switchCaptureToTextMode()" class="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition whitespace-nowrap">
          ✍️ 改用打字補充
        </button>
        <button type="button" onclick="openCaptureModal({ mode: 'auto' })" class="py-2 px-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-bold transition whitespace-nowrap">
          ✨ 切回萬用快記
        </button>
      </div>
    `
    : `
      <div class="grid grid-cols-4 gap-1.5">
        <label class="cursor-pointer py-2 px-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold text-center transition whitespace-nowrap">
          📷 拍飲食
          <input type="file" accept="image/*" capture="environment" class="hidden" onchange="onCaptureImageSelected(this, 'diet')" />
        </label>
        <label class="cursor-pointer py-2 px-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold text-center transition whitespace-nowrap">
          🧾 拍收據
          <input type="file" accept="image/*" capture="environment" class="hidden" onchange="onCaptureImageSelected(this, 'receipt')" />
        </label>
        <label class="cursor-pointer py-2 px-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold text-center transition whitespace-nowrap">
          🖼️ 選相片
          <input type="file" accept="image/*" class="hidden" onchange="onCaptureImageSelected(this)" />
        </label>
        <button type="button" onclick="switchCaptureToTextMode()" class="py-2 px-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition whitespace-nowrap">
          ✍️ 打字
        </button>
      </div>
    `;

  const placeholderText = isJournalMode
    ? '說說今天的經歷、心情或感恩的事（同日已有日記時預設會接續附加保留原文）...'
    : '可補文字或直接說：午餐雞胸便當 150 元、喝水 500、今天心情很好想記日記、想到週末買跑鞋...';

  legacyApi.openModal(
    `
    <div class="space-y-3">
      <div class="mx-auto w-10 h-1 rounded-full bg-slate-700/90 -mt-1 mb-1"></div>
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <h3 class="text-base sm:text-lg font-extrabold text-white flex items-center gap-1.5">
            <span>${isJournalMode ? '📖' : '✨'}</span><span>${isJournalMode ? '語音寫日記' : 'AI 萬用快記'}</span>
          </h3>
          <div id="lq-cap-mode-hint" class="text-[11px] ${isJournalMode ? 'text-violet-300' : 'text-cyan-300'} truncate"></div>
        </div>
        <button type="button" onclick="closeModal()" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white text-xs shrink-0">✕</button>
      </div>

      ${topToolbarHtml}

      <div id="lq-cap-voice-box" class="space-y-1.5 p-3 rounded-2xl bg-obsidian-950/85 border ${isJournalMode ? 'border-violet-500/40' : 'border-cyan-500/30'} transition">
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span id="lq-cap-voice-status" class="text-slate-300 font-semibold"></span>
          <span id="lq-cap-voice-timer" class="font-mono font-bold text-rose-300 shrink-0"></span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden"><div id="lq-cap-meter-fill" class="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 transition-all duration-75" style="width:0%"></div></div>
      </div>

      <div id="lq-cap-img-preview" class="hidden"></div>

      <div>
        <textarea id="lq-cap-text" rows="${isJournalMode ? '3' : '2'}" placeholder="${placeholderText}" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-xs sm:text-sm text-white leading-relaxed focus:border-cyan-400 outline-none">${esc(initialText)}</textarea>
      </div>

      ${(!hasKey || !online) ? `
        <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/35 text-[11px] text-amber-200">
          <span>${!online ? (isJournalMode ? '目前離線中，可直接語音轉文字存入日記。' : '目前離線中，可先存入快速筆記。') : (isJournalMode ? '尚未設定 Gemini 金鑰（仍可離線直接存入日記）。' : '尚未設定 Gemini 金鑰（可先離線記快記）。')}</span>
          ${!hasKey ? `<button type="button" onclick="openSettingsModal()" class="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-300/40 text-amber-100 font-bold shrink-0">前往設定金鑰</button>` : ''}
        </div>
      ` : ''}

      <div id="lq-cap-action-bar" class="pt-0.5"></div>
    </div>
    `,
    { sheet: true }
  );

  setCaptureMode(_captureMode);
  updateVoiceUi();
  updateImagePreviewUi();

  // Start voice SYNCHRONOUSLY inside user click gesture so mobile browsers allow mic access
  if (autoStartVoice) {
    toggleCaptureVoice();
  }
}

export function handleStartupCaptureQuery() {
  if (typeof window === 'undefined' || !window.location || !window.location.search) return false;
  const params = new URLSearchParams(window.location.search);
  const capture = params.get('capture');
  if (!capture) return false;

  const sharedParts = [params.get('title'), params.get('text'), params.get('url')].filter(Boolean);
  const initialText = sharedParts.join('\n').trim();

  // Clean URL query cleanly without reloading
  try {
    const cleanUrl = window.location.pathname + (window.location.hash || '');
    window.history.replaceState({}, document.title, cleanUrl);
  } catch (_) {}

  setTimeout(() => {
    if (capture === 'voice') openCaptureModal({ mode: 'voice', autoStartVoice: true });
    else if (capture === 'diet') openCaptureModal({ mode: 'diet' });
    else if (capture === 'receipt') openCaptureModal({ mode: 'receipt' });
    else if (capture === 'note') openCaptureModal({ mode: 'note', initialText });
    else if (capture === 'journal') openCaptureModal({ mode: 'journal', autoStartVoice: true, initialText });
    else if (capture === 'share') openCaptureModal({ mode: 'auto', initialText });
  }, 350);
  return true;
}

// ---------- Settings Modal UI Section for Google Gemini BYOK ----------

export function toggleAiKeyHelpTip() {
  const el = document.getElementById('set-ai-key-help');
  if (!el) return;
  el.classList.toggle('hidden');
}

export function renderAiSettingsSectionHtml() {
  const esc = legacyApi.esc;
  const cfg = loadAiConfig();
  return `
    <div id="settings-ai-section" class="space-y-2 pt-1">
      <div class="text-[11px] font-bold text-violet-300 uppercase tracking-wider">AI 語音與拍照辨識（Google Gemini）</div>
      <div class="p-3 rounded-xl bg-obsidian-950/85 border border-violet-500/35 space-y-2.5">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-1.5">
            <label class="text-[11px] text-slate-300 font-semibold">Gemini API Key（僅存本機，絕不隨存檔匯出）</label>
            <button type="button" onclick="toggleAiKeyHelpTip()" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[10px] font-bold transition">ⓘ 如何取得免費金鑰？</button>
          </div>
          <div id="set-ai-key-help" class="hidden p-2.5 rounded-xl bg-slate-900/95 border border-cyan-500/35 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-cyan-200">4 步驟取得免費 Gemini API Key</span>
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" class="text-cyan-300 hover:text-cyan-200 underline font-bold shrink-0">開啟 Google AI Studio ↗</a>
            </div>
            <ol class="list-decimal list-inside space-y-0.5 text-[10.5px] text-slate-300">
              <li>點上方連結並登入你的 Google 帳號（請在 Google AI Studio 建立，勿使用 Vertex AI 金鑰）</li>
              <li>點選「Create API key」建立一組 <code class="text-cyan-200">AQ.</code> 開頭的金鑰（舊版為 <code class="text-cyan-200">AIza...</code>），並用「複製按鈕」完整複製</li>
              <li>新金鑰最多需等待約 1 分鐘生效；貼回下方點「測試連線」確認出現綠勾（若持續 401，請至 AI Studio 建立「新專案」重產金鑰）</li>
              <li>按視窗最下方「儲存設定」即完成（個人日常免費額度非常夠用）</li>
            </ol>
          </div>
          <div class="flex gap-1.5">
            <input id="set-ai-key" type="password" autocomplete="off" value="${esc(cfg.apiKey)}" placeholder="貼上 AQ... 或 AIza... 金鑰（留空則僅使用離線語音快記）" class="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-violet-400 outline-none" />
            <button type="button" onclick="toggleAiKeyVisibility()" class="px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs shrink-0" title="顯示/隱藏金鑰">👁</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">模型選擇</label>
            <select id="set-ai-model" class="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white">
              ${GEMINI_MODELS.map((m) => `<option value="${esc(m.id)}" ${cfg.model === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">語音收音模式</label>
            <select id="set-ai-voicemode" class="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white">
              <option value="auto" ${cfg.voiceMode !== 'speech' ? 'selected' : ''}>雙軌智慧（有 Key 直錄音檔，無 Key 降級轉文字）</option>
              <option value="speech" ${cfg.voiceMode === 'speech' ? 'selected' : ''}>僅瀏覽器即時語音轉文字</option>
            </select>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 pt-0.5">
          <button type="button" onclick="runAiConnectionTest()" class="px-3 py-1.5 rounded-lg bg-violet-600/80 hover:bg-violet-500 text-white text-xs font-bold">測試連線</button>
          <button type="button" onclick="clearAiKeyFromSettings()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-300 text-xs font-semibold">清除金鑰</button>
          <span id="set-ai-test-status" class="block w-full text-[11px] leading-relaxed break-words text-slate-400"></span>
        </div>
        <div class="text-[10px] text-slate-500 leading-relaxed">
          安全說明：API Key 獨立存放於本機瀏覽器，不會寫入遊戲存檔或 JSON 備份。拍攝的餐點與收據照片僅用於單次辨識，解析完立即清除不佔儲存空間。
        </div>
      </div>
    </div>
  `;
}

export function toggleAiKeyVisibility() {
  const el = document.getElementById('set-ai-key');
  if (!el) return;
  el.type = el.type === 'password' ? 'text' : 'password';
}

export function saveAiSettingsFromModal() {
  const keyEl = document.getElementById('set-ai-key');
  const modelEl = document.getElementById('set-ai-model');
  const voiceEl = document.getElementById('set-ai-voicemode');
  if (!keyEl && !modelEl && !voiceEl) return;
  saveAiConfig({
    apiKey: keyEl ? keyEl.value.trim() : undefined,
    model: modelEl ? modelEl.value : undefined,
    voiceMode: voiceEl ? voiceEl.value : undefined,
  });
}

export async function runAiConnectionTest() {
  const keyEl = document.getElementById('set-ai-key');
  const modelEl = document.getElementById('set-ai-model');
  const statusEl = document.getElementById('set-ai-test-status');
  const apiKey = keyEl ? keyEl.value.trim() : loadAiConfig().apiKey;
  const model = modelEl ? modelEl.value : loadAiConfig().model;
  if (statusEl) {
    statusEl.className = 'block w-full text-[11px] leading-relaxed break-words text-cyan-300';
    statusEl.textContent = '連線測試中...';
  }
  try {
    await GeminiProvider.testConnection({ apiKey, model });
    if (statusEl) {
      statusEl.className = 'block w-full text-[11px] leading-relaxed break-words text-emerald-300 font-bold';
      statusEl.textContent = '✓ 連線成功！記得按下方「儲存設定」';
    }
  } catch (err) {
    if (statusEl) {
      statusEl.className = 'block w-full text-[11px] leading-relaxed break-words text-rose-300 font-semibold';
      statusEl.textContent = (err && err.message) || '連線失敗';
    }
  }
}

export function clearAiKeyFromSettings() {
  clearAiApiKey();
  const keyEl = document.getElementById('set-ai-key');
  if (keyEl) keyEl.value = '';
  const statusEl = document.getElementById('set-ai-test-status');
  if (statusEl) {
    statusEl.className = 'text-[11px] text-slate-300';
    statusEl.textContent = '已清除本機 API Key';
  }
  legacyApi.showToast('已清除本機 Gemini API Key', 'info');
}
