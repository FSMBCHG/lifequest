import { loadAiConfig, registerAIProvider } from './aiProvider.js';
import { CAPTURE_RESPONSE_SCHEMA, buildCaptureSystemPrompt, normalizeParsedCapture } from './capturePrompts.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function mapGeminiError(status, bodyText) {
  if (status === 400 && /api[_\s]?key/i.test(bodyText || '')) {
    return new Error('Gemini API Key 無效，請至「設定」確認是否複製完整。');
  }
  if (status === 401 || status === 403) {
    return new Error('API Key 驗證失敗或無權限（HTTP ' + status + '），請檢查金鑰與專案權限。');
  }
  if (status === 429) {
    return new Error('已達 Gemini 呼叫頻率或免費額度上限（HTTP 429），請稍後再試或改存快速筆記。');
  }
  if (status >= 500) {
    return new Error('Gemini 服務暫時繁忙（HTTP ' + status + '），請稍後重試。');
  }
  return new Error(`Gemini 請求失敗（HTTP ${status}）`);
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
    state = null,
    config = null,
    fetchImpl = fetch,
  } = {}) {
    const cfg = config || loadAiConfig();
    const apiKey = (cfg.apiKey || '').trim();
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

    const model = cfg.model || 'gemini-2.5-flash';
    const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
    const body = {
      systemInstruction: {
        parts: [{ text: buildCaptureSystemPrompt(state, { hint }) }],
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

    return normalizeParsedCapture(parsed, state);
  },

  async testConnection({ apiKey, model = 'gemini-2.5-flash', fetchImpl = fetch } = {}) {
    const key = String(apiKey || '').trim();
    if (!key) throw new Error('請先輸入 Gemini API Key。');
    const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
    const body = {
      contents: [{ role: 'user', parts: [{ text: 'Reply with OK.' }] }],
      generationConfig: { maxOutputTokens: 16, temperature: 0 },
    };

    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify(body),
    });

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
