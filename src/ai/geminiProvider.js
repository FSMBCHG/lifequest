import { DEFAULT_GEMINI_MODEL, loadAiConfig, registerAIProvider, sanitizeApiKey } from './aiProvider.js';
import { CAPTURE_RESPONSE_SCHEMA, buildCaptureSystemPrompt, normalizeParsedCapture } from './capturePrompts.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function parseGeminiErrorBody(bodyText) {
  let reason = '';
  let statusText = '';
  let message = '';
  try {
    const raw = JSON.parse(bodyText || '');
    const obj = Array.isArray(raw) ? raw[0] : raw;
    const err = obj && obj.error && typeof obj.error === 'object' ? obj.error : null;
    if (err) {
      if (typeof err.status === 'string') statusText = err.status.trim();
      if (typeof err.message === 'string') message = err.message.trim().slice(0, 140);
      if (Array.isArray(err.details)) {
        const hit = err.details.find((d) => d && typeof d.reason === 'string' && d.reason.trim());
        if (hit) reason = hit.reason.trim();
      }
    }
  } catch (_) {}
  return { reason, statusText, message };
}

function mapGeminiError(status, bodyText) {
  const { reason, message } = parseGeminiErrorBody(bodyText);
  if (status === 400 && (reason === 'API_KEY_INVALID' || /api[_\s]?key/i.test(bodyText || ''))) {
    return new Error('Gemini API Key 無效（HTTP 400・API_KEY_INVALID），請至 Google AI Studio 確認是否複製完整、無多餘引號或換行。');
  }
  if (status === 401) {
    if (reason === 'ACCESS_TOKEN_TYPE_UNSUPPORTED') {
      return new Error('API Key 驗證失敗（HTTP 401・ACCESS_TOKEN_TYPE_UNSUPPORTED）：Google 端拒絕此金鑰（可能尚未生效、已被停用或專案授權異常）。新建 AQ. 金鑰請等約 1 分鐘再試；若仍失敗，請至 Google AI Studio 建立「新專案」並重新產生金鑰。');
    }
    return new Error('API Key 驗證失敗（HTTP 401' + (reason ? '・' + reason : '') + '），請確認金鑰有效且來自 Google AI Studio。');
  }
  if (status === 403) {
    if (reason === 'API_KEY_SERVICE_BLOCKED') {
      return new Error('API Key 權限受限（HTTP 403・API_KEY_SERVICE_BLOCKED）：此金鑰未開放 Gemini API（可能誤建為 Vertex AI 金鑰），請改至 Google AI Studio 建立 Gemini API 金鑰。');
    }
    return new Error('API Key 無權限存取此專案或模型（HTTP 403' + (reason ? '・' + reason : '') + '），請嘗試切換其他模型或檢查 AI Studio 專案權限。');
  }
  if (status === 404) {
    return new Error('所選模型暫時無法存取或已下線（HTTP 404），請在「模型選擇」切換為 Gemini 3.5 Flash-Lite 或 Gemini 3.8 Flash。');
  }
  if (status === 429) {
    return new Error('已達 Gemini 呼叫頻率或免費額度上限（HTTP 429），請稍後再試或改存快速筆記。');
  }
  if (status >= 500) {
    return new Error('Gemini 服務暫時繁忙（HTTP ' + status + '），請稍後重試。');
  }
  return new Error(`Gemini 請求失敗（HTTP ${status}${reason ? '・' + reason : ''}）${message ? '：' + message : ''}`);
}

function extractResponseText(json) {
  const cand = json && Array.isArray(json.candidates) ? json.candidates[0] : null;
  const parts = cand && cand.content && Array.isArray(cand.content.parts) ? cand.content.parts : [];
  return parts.map((p) => (typeof p.text === 'string' ? p.text : '')).join('').trim();
}

export const GeminiProvider = {
  id: 'gemini',
  label: 'Google Gemini',

  async parseCapture({
    text = '',
    audioBase64 = null,
    audioMimeType = 'audio/webm',
    imageBase64 = null,
    imageMimeType = 'image/jpeg',
    hint = 'auto',
    targetDate = null,
    state = null,
    config = null,
    fetchImpl = fetch,
  } = {}) {
    const cfg = config || loadAiConfig();
    const apiKey = sanitizeApiKey(cfg.apiKey);
    if (!apiKey) {
      throw new Error('尚未設定 Gemini API Key，請先至「設定」填入，或直接存入快速筆記。');
    }

    const parts = [];
    if (text && String(text).trim()) {
      parts.push({ text: `使用者補充文字：${String(text).trim()}` });
    }
    if (audioBase64) {
      parts.push({
        inlineData: {
          mimeType: audioMimeType || 'audio/webm',
          data: audioBase64,
        },
      });
    }
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType || 'image/jpeg',
          data: imageBase64,
        },
      });
    }
    if (parts.length === 0) {
      throw new Error('請先錄音、拍照或輸入文字內容。');
    }

    const model = cfg.model || DEFAULT_GEMINI_MODEL;
    const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
    const body = {
      systemInstruction: {
        parts: [{ text: buildCaptureSystemPrompt(state, { hint, targetDate }) }],
      },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: CAPTURE_RESPONSE_SCHEMA,
      },
    };

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 30000) : null;

    let res;
    try {
      res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
        signal: controller ? controller.signal : undefined,
      });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Gemini 回應逾時（超過 30 秒），請檢查網路或改存快速筆記。');
      }
      throw new Error('無法連線至 Gemini，可能處於離線狀態，建議先存入快速筆記。');
    } finally {
      if (timer) clearTimeout(timer);
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw mapGeminiError(res.status, errText);
    }

    const data = await res.json();
    const rawText = extractResponseText(data);
    if (!rawText) {
      throw new Error('Gemini 未回傳有效結果，請再試一次或補充文字說明。');
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (_) {
      throw new Error('AI 回傳格式異常，請重試。');
    }

    return normalizeParsedCapture(parsed, state, { fallbackDate: targetDate || undefined, hint });
  },

  async testConnection({ apiKey, model = DEFAULT_GEMINI_MODEL, fetchImpl = fetch } = {}) {
    const key = sanitizeApiKey(apiKey);
    if (!key) throw new Error('請先輸入 Gemini API Key。');
    const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
    const body = {
      contents: [{ role: 'user', parts: [{ text: 'Reply with OK.' }] }],
      generationConfig: { maxOutputTokens: 256 },
    };

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 15000) : null;

    let res;
    try {
      res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify(body),
        signal: controller ? controller.signal : undefined,
      });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('連線測試逾時（超過 15 秒），請檢查網路狀態。');
      }
      throw new Error('無法連線至 Gemini，請檢查網路連線或離線狀態。');
    } finally {
      if (timer) clearTimeout(timer);
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw mapGeminiError(res.status, errText);
    }
    const json = await res.json();
    const text = extractResponseText(json);
    return { ok: true, model, sample: text || 'OK' };
  },
};

registerAIProvider('gemini', GeminiProvider);
