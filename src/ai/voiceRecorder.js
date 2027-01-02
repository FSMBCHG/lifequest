/**
 * Dual-track voice capture:
 * - Primary track ('audio'): MediaRecorder -> base64 sent straight to Gemini multimodal API
 * - Fallback track ('speech'): Web Speech API (zh-TW) live transcription for offline / no-key use
 * Always stops all MediaStream tracks and closes AudioContext on stop/cancel.
 */

export function isMediaRecorderSupported() {
  return typeof window !== 'undefined'
    && typeof window.MediaRecorder === 'function'
    && !!(navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return typeof (window.SpeechRecognition || window.webkitSpeechRecognition) === 'function';
}

export function chooseVoiceTrack({ hasApiKey, voiceMode = 'auto', isOnline = true } = {}) {
  const online = isOnline !== false;
  if (voiceMode !== 'speech' && online && hasApiKey && isMediaRecorderSupported()) {
    return 'audio';
  }
  if (isSpeechRecognitionSupported()) {
    return 'speech';
  }
  if (online && hasApiKey && isMediaRecorderSupported()) {
    return 'audio';
  }
  return 'none';
}

function pickBestAudioMime() {
  if (typeof window === 'undefined' || typeof window.MediaRecorder !== 'function') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
  ];
  for (const mime of candidates) {
    if (typeof window.MediaRecorder.isTypeSupported === 'function' && window.MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('音訊編碼失敗'));
    reader.readAsDataURL(blob);
  });
}

export function createAudioRecorder({
  maxSeconds = 90,
  onTick,
  onLevel,
  onAutoStop,
  onError,
} = {}) {
  let stream = null;
  let recorder = null;
  let audioCtx = null;
  let analyser = null;
  let levelRaf = 0;
  let tickTimer = null;
  let chunks = [];
  let startTs = 0;
  let mimeType = '';
  let stopped = false;

  function releaseHardware() {
    if (levelRaf) {
      cancelAnimationFrame(levelRaf);
      levelRaf = 0;
    }
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
    if (stream) {
      try {
        stream.getTracks().forEach((t) => {
          try { t.stop(); } catch (_) {}
        });
      } catch (_) {}
      stream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch (_) {}
      audioCtx = null;
      analyser = null;
    }
  }

  function startLevelLoop() {
    if (!analyser || typeof onLevel !== 'function') return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const loop = () => {
      if (!analyser || stopped) return;
      analyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i];
      const avg = data.length > 0 ? sum / data.length / 255 : 0;
      onLevel(Math.min(1, avg * 2.2));
      levelRaf = requestAnimationFrame(loop);
    };
    levelRaf = requestAnimationFrame(loop);
  }

  return {
    async start() {
      stopped = false;
      chunks = [];
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (_) {
        releaseHardware();
        const err = new Error('無法取得麥克風權限，請在瀏覽器設定允許麥克風存取。');
        if (onError) onError(err);
        throw err;
      }

      mimeType = pickBestAudioMime();
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor && typeof onLevel === 'function') {
        try {
          audioCtx = new AudioCtor();
          const src = audioCtx.createMediaStreamSource(stream);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          src.connect(analyser);
          startLevelLoop();
        } catch (_) {
          // Level meter is decorative; ignore failures cleanly
        }
      }

      startTs = Date.now();
      recorder.start(250);
      tickTimer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTs) / 1000);
        if (onTick) onTick(elapsed);
        if (elapsed >= maxSeconds && !stopped) {
          if (onAutoStop) onAutoStop();
        }
      }, 250);
    },

    async stop() {
      if (!recorder || stopped) {
        releaseHardware();
        return null;
      }
      stopped = true;
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTs) / 1000));
      const finalMime = recorder.mimeType || mimeType || 'audio/webm';

      await new Promise((resolve) => {
        if (recorder.state === 'inactive') {
          resolve();
          return;
        }
        recorder.onstop = () => resolve();
        try {
          recorder.stop();
        } catch (_) {
          resolve();
        }
      });

      const localChunks = chunks;
      chunks = [];
      recorder = null;
      releaseHardware();

      if (localChunks.length === 0) return null;
      let blob = new Blob(localChunks, { type: finalMime });
      const base64 = await blobToBase64(blob);
      blob = null; // drop reference immediately
      return { base64, mimeType: finalMime.split(';')[0] || 'audio/webm', durationSec: elapsedSec };
    },

    cancel() {
      stopped = true;
      chunks = [];
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.onstop = null;
          recorder.stop();
        } catch (_) {}
      }
      recorder = null;
      releaseHardware();
    },
  };
}

export function createSpeechTranscriber({
  lang = 'zh-TW',
  onInterim,
  onFinal,
  onError,
  onEnd,
} = {}) {
  const Ctor = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  if (!Ctor) return null;

  let recognition = null;
  let active = false;

  return {
    start() {
      if (active) return;
      recognition = new Ctor();
      recognition.lang = lang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let interim = '';
        let finalChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i];
          const text = (r[0] && r[0].transcript) || '';
          if (r.isFinal) finalChunk += text;
          else interim += text;
        }
        if (finalChunk && onFinal) onFinal(finalChunk);
        if (onInterim) onInterim(interim);
      };
      recognition.onerror = (ev) => {
        const msg = ev && ev.error === 'not-allowed'
          ? '無法使用麥克風，請允許瀏覽器語音權限。'
          : '語音辨識中斷，可改用文字輸入。';
        if (onError) onError(new Error(msg));
      };
      recognition.onend = () => {
        active = false;
        if (onEnd) onEnd();
      };
      active = true;
      recognition.start();
    },
    stop() {
      if (!recognition) return;
      active = false;
      try { recognition.stop(); } catch (_) {}
      recognition = null;
    },
    cancel() {
      if (!recognition) return;
      active = false;
      try { recognition.abort(); } catch (_) {}
      recognition = null;
    },
  };
}
