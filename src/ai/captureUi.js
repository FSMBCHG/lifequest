import { legacyApi, getState } from 'virtual:lq-legacy-core';
import { addQuickNote } from '../life/quickNotes.js';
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
}

export function syncAiFabVisibility() {
  const fab = document.getElementById('lq-ai-fab');
  if (!fab) return;
  const modalRoot = document.getElementById('modal-root');
  const modalOpen = !!(modalRoot && !modalRoot.classList.contains('hidden'));
  fab.classList.toggle('hidden', modalOpen);
}

export function mountAiFab() {
  if (typeof document === 'undefined' || document.getElementById('lq-ai-fab')) return;
  const btn = document.createElement('button');
  btn.id = 'lq-ai-fab';
  btn.type = 'button';
  btn.title = 'AI 萬用快記（短按開啟／長按直接錄音）';
  btn.setAttribute('aria-label', 'AI 萬用快記');
  btn.className = 'fixed bottom-20 md:bottom-6 right-4 z-[35] w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 via-sky-500 to-violet-500 text-obsidian-950 shadow-[0_0_24px_rgba(34,211,238,0.45)] border border-cyan-100/60 flex items-center justify-center active:scale-95 transition select-none touch-none';
  btn.innerHTML = '<span class="text-xl leading-none" aria-hidden="true">🎙️</span>';

  let pressTimer = null;
  let longPressed = false;
  let startX = 0;
  let startY = 0;

  btn.addEventListener('pointerdown', (e) => {
    longPressed = false;
    startX = e.clientX;
    startY = e.clientY;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      longPressed = true;
      try { navigator.vibrate?.(25); } catch (_) {}
      openCaptureModal({ mode: 'voice', autoStartVoice: true });
    }, 350);
  });

  const cancelPress = () => {
    clearTimeout(pressTimer);
    pressTimer = null;
  };

  btn.addEventListener('pointermove', (e) => {
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
      cancelPress();
    }
  });
  btn.addEventListener('pointerup', () => {
    const wasLong = longPressed;
    cancelPress();
    if (!wasLong) openCaptureModal({ mode: 'auto' });
  });
  btn.addEventListener('pointercancel', cancelPress);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());

  document.body.appendChild(btn);
  syncAiFabVisibility();
}

function updateVoiceUi() {
  const recBtn = document.getElementById('lq-cap-mic-btn');
  const statusEl = document.getElementById('lq-cap-voice-status');
  const meterEl = document.getElementById('lq-cap-meter-fill');
  if (recBtn) {
    if (_isRecording) {
      recBtn.className = 'w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 border border-rose-300/60 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition animate-pulse';
      recBtn.textContent = `⏹ 停止錄音（${_recordingSec}s）`;
    } else {
      recBtn.className = 'w-full py-3 rounded-xl bg-cyan-600/90 hover:bg-cyan-500 border border-cyan-300/50 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition';
      recBtn.textContent = _pendingAudio ? `🎙️ 重新錄音（已錄 ${_pendingAudio.durationSec}s）` : '🎙️ 點此開始語音輸入';
    }
  }
  if (statusEl) {
    if (_isRecording) {
      statusEl.textContent = _activeVoiceTrack === 'audio' ? '正在錄音（結束後直傳 Gemini 多模態解析）...' : '離線即時語音轉文字中...';
    } else if (_pendingAudio) {
      statusEl.textContent = `已完成 ${_pendingAudio.durationSec} 秒語音，可直接按「AI 智慧解析」或補拍照片！`;
    } else {
      const cfg = loadAiConfig();
      const track = chooseVoiceTrack({ hasApiKey: hasAiApiKey(), voiceMode: cfg.voiceMode, isOnline: isOnline() });
      statusEl.textContent = track === 'audio'
        ? '雙軌模式：Gemini 多模態直錄（最準、支援中英混雜）'
        : track === 'speech'
          ? '離線備軌：瀏覽器即時語音轉文字（可離線存入快記）'
          : '此瀏覽器不支援語音錄製，可直接使用文字或拍照。';
    }
  }
  if (meterEl && !_isRecording) meterEl.style.width = '0%';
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
      <img src="${_pendingImage.previewDataUrl}" alt="預覽圖片" class="w-16 h-16 rounded-lg object-cover shrink-0 border border-slate-700" />
      <div class="min-w-0 flex-1 text-xs">
        <div class="font-bold text-emerald-200">已暫存圖片（約 ${_pendingImage.approxKB} KB）</div>
        <div class="text-[10px] text-slate-400 mt-0.5">${_pendingImage.width}×${_pendingImage.height} ・解析後立即清除，不佔本機空間</div>
      </div>
      <button type="button" onclick="clearCaptureImage()" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-300 text-[11px] font-bold shrink-0">移除</button>
    </div>
  `;
}

export function setCaptureMode(mode) {
  _captureMode = mode || 'auto';
  const map = { auto: '✨ 萬用', diet: '🥗 飲食', receipt: '🧾 記帳', note: '💡 快記', voice: '✨ 萬用' };
  document.querySelectorAll('[data-cap-mode]').forEach((el) => {
    const active = el.getAttribute('data-cap-mode') === (_captureMode === 'voice' ? 'auto' : _captureMode);
    el.className = active
      ? 'py-1.5 px-2 rounded-lg text-xs font-extrabold border bg-cyan-500/25 border-cyan-400 text-cyan-100'
      : 'py-1.5 px-2 rounded-lg text-xs font-semibold border bg-obsidian-950 border-slate-700 text-slate-400 hover:text-white';
  });
  const label = document.getElementById('lq-cap-mode-hint');
  if (label) label.textContent = `目前模式：${map[_captureMode] || '✨ 萬用'}`;
}

export function clearCaptureImage() {
  _pendingImage = null;
  updateImagePreviewUi();
}

export async function onCaptureImageSelected(inputEl, hintMode) {
  const file = inputEl && inputEl.files ? inputEl.files[0] : null;
  if (!file) return;
  if (hintMode) setCaptureMode(hintMode);
  try {
    _pendingImage = await compressImageFile(file, { maxEdge: 1024, quality: 0.78 });
    updateImagePreviewUi();
    legacyApi.showToast(`已壓縮圖片（約 ${_pendingImage.approxKB} KB），可補充口述或直接解析`, 'success');
  } catch (err) {
    legacyApi.showToast((err && err.message) || '圖片處理失敗', 'danger');
  } finally {
    if (inputEl) inputEl.value = '';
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
    legacyApi.showToast('此瀏覽器不支援語音輸入，請改用文字或拍照', 'info');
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
        const recBtn = document.getElementById('lq-cap-mic-btn');
        if (recBtn && _isRecording) recBtn.textContent = `⏹ 停止錄音（${sec}s）`;
      },
      onLevel: (lvl) => {
        const meterEl = document.getElementById('lq-cap-meter-fill');
        if (meterEl) meterEl.style.width = `${Math.round(lvl * 100)}%`;
      },
      onAutoStop: () => { toggleCaptureVoice(); },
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
  if (_activeSpeech) _activeSpeech.start();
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
    return;
  }
  if (!hasAiApiKey()) {
    legacyApi.showToast('尚未設定 Gemini API Key，請先至設定填入或直接存為快記', 'info');
    return;
  }
  if (!isOnline()) {
    legacyApi.showToast('目前離線中，建議先直接存入快速筆記', 'info');
    return;
  }

  const provider = getActiveAIProvider() || GeminiProvider;
  const parseBtn = document.getElementById('lq-cap-parse-btn');
  const origLabel = parseBtn ? parseBtn.textContent : '';
  _isParsing = true;
  if (parseBtn) {
    parseBtn.disabled = true;
    parseBtn.textContent = '✨ AI 解析中...';
  }

  const localText = text;
  const localAudio = _pendingAudio;
  const localImage = _pendingImage;
  const localMode = _captureMode;
  const usedVoice = !!localAudio;

  try {
    const parsed = await provider.parseCapture({
      text: localText,
      audioBase64: localAudio ? localAudio.base64 : null,
      audioMimeType: localAudio ? localAudio.mimeType : 'audio/webm',
      imageBase64: localImage ? localImage.base64 : null,
      imageMimeType: localImage ? localImage.mimeType : 'image/jpeg',
      hint: localMode,
      state: getState(),
      config: loadAiConfig(),
    });

    // Zero-persistence guarantee: wipe transient image & audio immediately after parse
    _pendingImage = null;
    _pendingAudio = null;
    _isParsing = false;
    openBatchConfirmModal(parsed, {
      source: usedVoice ? 'voice' : 'ai',
      onBack: () => openCaptureModal({ mode: localMode, initialText: localText }),
    });
  } catch (err) {
    _isParsing = false;
    if (parseBtn) {
      parseBtn.disabled = false;
      parseBtn.textContent = origLabel || '✨ AI 智慧解析';
    }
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

export function openCaptureModal({ mode = 'auto', autoStartVoice = false, initialText = '' } = {}) {
  clearTransientMedia();
  _captureMode = mode || 'auto';
  const esc = legacyApi.esc;
  const hasKey = hasAiApiKey();
  const online = isOnline();

  legacyApi.openModal(`
    <div class="space-y-3.5">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h3 class="text-lg font-extrabold text-white flex items-center gap-2">
            <span>✨</span><span>萬用 AI 紀錄中心</span>
          </h3>
          <div id="lq-cap-mode-hint" class="text-[11px] text-cyan-300">一句話／一張圖，自動拆出飲食・記帳・快記・飲水・運動</div>
        </div>
        <button type="button" onclick="closeModal()" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white text-xs">✕</button>
      </div>

      <div class="grid grid-cols-4 gap-1.5">
        <button type="button" data-cap-mode="auto" onclick="setCaptureMode('auto')" class="py-1.5 px-2 rounded-lg text-xs font-extrabold border">✨ 萬用</button>
        <button type="button" data-cap-mode="diet" onclick="setCaptureMode('diet')" class="py-1.5 px-2 rounded-lg text-xs font-semibold border">🥗 飲食</button>
        <button type="button" data-cap-mode="receipt" onclick="setCaptureMode('receipt')" class="py-1.5 px-2 rounded-lg text-xs font-semibold border">🧾 記帳</button>
        <button type="button" data-cap-mode="note" onclick="setCaptureMode('note')" class="py-1.5 px-2 rounded-lg text-xs font-semibold border">💡 快記</button>
      </div>

      <div class="space-y-2 p-3 rounded-xl bg-obsidian-950/85 border border-cyan-500/30">
        <button id="lq-cap-mic-btn" type="button" onclick="toggleCaptureVoice()" class="w-full py-3 rounded-xl bg-cyan-600/90 hover:bg-cyan-500 border border-cyan-300/50 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition">🎙️ 點此開始語音輸入</button>
        <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"><div id="lq-cap-meter-fill" class="h-full bg-gradient-to-r from-cyan-400 to-violet-400 transition-all duration-75" style="width:0%"></div></div>
        <div id="lq-cap-voice-status" class="text-[11px] text-slate-400"></div>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <label class="cursor-pointer py-2.5 px-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold text-center transition">
          📷 拍飲食
          <input type="file" accept="image/*" capture="environment" class="hidden" onchange="onCaptureImageSelected(this, 'diet')" />
        </label>
        <label class="cursor-pointer py-2.5 px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold text-center transition">
          🧾 拍收據
          <input type="file" accept="image/*" capture="environment" class="hidden" onchange="onCaptureImageSelected(this, 'receipt')" />
        </label>
        <label class="cursor-pointer py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold text-center transition">
          🖼️ 選相片
          <input type="file" accept="image/*" class="hidden" onchange="onCaptureImageSelected(this)" />
        </label>
      </div>

      <div id="lq-cap-img-preview" class="hidden"></div>

      <div>
        <textarea id="lq-cap-text" rows="3" placeholder="例：剛喝水 500，午餐雞胸便當 150 元用行動支付，突然想到週末要買跑鞋..." class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-xs sm:text-sm text-white leading-relaxed focus:border-cyan-400 outline-none">${esc(initialText)}</textarea>
      </div>

      ${(!hasKey || !online) ? `
        <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35 text-[11px] text-amber-200">
          <span>${!online ? '目前處於離線狀態，可先直接存入快速筆記。' : '尚未設定 Gemini API Key（僅存本機、永不外洩）。'}</span>
          ${!hasKey ? `<button type="button" onclick="openSettingsModal()" class="px-2 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-300/40 text-amber-100 font-bold shrink-0">前往設定</button>` : ''}
        </div>
      ` : ''}

      <div class="flex gap-2 pt-1">
        <button type="button" onclick="saveCaptureDirectAsNote()" class="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs sm:text-sm font-bold shrink-0">💡 直接存快記</button>
        <button id="lq-cap-parse-btn" type="button" onclick="runCaptureAiParse()" ${(!hasKey || !online) ? 'disabled' : ''} class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 text-white text-sm font-extrabold disabled:opacity-40 disabled:cursor-not-allowed">✨ AI 智慧解析</button>
      </div>
    </div>
  `);

  setCaptureMode(_captureMode);
  updateVoiceUi();
  updateImagePreviewUi();

  if (autoStartVoice) {
    setTimeout(() => toggleCaptureVoice(), 120);
  }
}

export function handleStartupCaptureQuery() {
  if (typeof window === 'undefined' || !window.location || !window.location.search) return;
  const params = new URLSearchParams(window.location.search);
  const capture = params.get('capture');
  if (!capture) return;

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
    else if (capture === 'share') openCaptureModal({ mode: 'auto', initialText });
  }, 350);
}

// ---------- Settings Modal UI Section for Google Gemini BYOK ----------

export function renderAiSettingsSectionHtml() {
  const esc = legacyApi.esc;
  const cfg = loadAiConfig();
  return `
    <div id="settings-ai-section" class="space-y-2 pt-1">
      <div class="text-[11px] font-bold text-violet-300 uppercase tracking-wider">AI 語音與拍照辨識（Google Gemini）</div>
      <div class="p-3 rounded-xl bg-obsidian-950/85 border border-violet-500/35 space-y-2.5">
        <div>
          <label class="block text-[11px] text-slate-300 font-semibold mb-1">Gemini API Key（僅存本機，絕不隨存檔匯出）</label>
          <div class="flex gap-1.5">
            <input id="set-ai-key" type="password" autocomplete="off" value="${esc(cfg.apiKey)}" placeholder="貼上 AIza... 金鑰（留空則僅使用離線語音快記）" class="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-violet-400 outline-none" />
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
          <span id="set-ai-test-status" class="text-[11px] text-slate-400"></span>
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
    statusEl.className = 'text-[11px] text-cyan-300';
    statusEl.textContent = '連線測試中...';
  }
  try {
    await GeminiProvider.testConnection({ apiKey, model });
    if (statusEl) {
      statusEl.className = 'text-[11px] text-emerald-300 font-bold';
      statusEl.textContent = '✓ 連線成功！記得按下方「儲存設定」';
    }
  } catch (err) {
    if (statusEl) {
      statusEl.className = 'text-[11px] text-rose-300 font-semibold';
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
