import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
}
if (typeof window.ResizeObserver !== 'function') {
  window.ResizeObserver = class { observe() {} disconnect() {} };
}
window.scrollTo = () => {};
window.requestAnimationFrame = () => 0;
window.cancelAnimationFrame = () => {};
HTMLCanvasElement.prototype.getContext = vi.fn(() => null);

import '../src/core/bootstrapGlobals.js';
import { legacyApi, getState, setState, bindWindowGlobals } from 'virtual:lq-legacy-core';
import { AI_CONFIG_KEY, DEFAULT_GEMINI_MODEL, saveAiConfig, loadAiConfig, clearAiApiKey, sanitizeApiKey } from '../src/ai/aiProvider.js';
import { normalizeParsedCapture, CAPTURE_RESPONSE_SCHEMA } from '../src/ai/capturePrompts.js';
import { GeminiProvider } from '../src/ai/geminiProvider.js';
import { chooseVoiceTrack } from '../src/ai/voiceRecorder.js';
import {
  addQuickNote,
  updateQuickNote,
  togglePinQuickNote,
  deleteQuickNote,
  getQuickNotes,
  convertNoteToShortGoal,
  appendNoteToTodayJournal,
} from '../src/life/quickNotes.js';
import { commitParsedBatch } from '../src/life/lifeActions.js';
import { registerPhase2Globals } from '../src/ai/phase2Bridge.js';

function mountBodyDom() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (m) {
    document.body.innerHTML = m[1].replace(/<script[\s\S]*?<\/script>/gi, '');
  }
}

describe('Phase 2: AI Capture, Gemini Provider, Security & Quick Notes', () => {
  beforeEach(() => {
    localStorage.clear();
    mountBodyDom();
    bindWindowGlobals();
    registerPhase2Globals();
    const fresh = legacyApi.createDefaultState(true);
    fresh.schemaVersion = 15;
    fresh.onboarding.skipped = true;
    setState(fresh);
  });

  it('uses strict Gemini OpenAPI 3.0 schema without unsupported keywords', () => {
    const serialized = JSON.stringify(CAPTURE_RESPONSE_SCHEMA);
    expect(serialized).not.toContain('"oneOf"');
    expect(serialized).not.toContain('"anyOf"');
    expect(serialized).not.toContain('"additionalProperties"');
  });

  it('normalizes multi-item payloads and falls back safely for invalid taxonomies', () => {
    const st = getState();
    const normalized = normalizeParsedCapture(
      {
        transcript: '喝水 500，午餐雞胸便當 150 元，突然想到週末要買跑鞋',
        summary: '拆出 4 筆紀錄',
        items: [
          { kind: 'water', confidence: 'high', estimated: false, ml: 500 },
          { kind: 'meal', confidence: 'medium', estimated: true, mealType: '不存在的餐別', content: '雞胸便當', calories: 620, protein: 38, healthy: true },
          { kind: 'transaction', confidence: 'high', estimated: false, txType: 'expense', amount: 150, category: '未知分類', pay: '神秘支付', note: '雞胸便當' },
          { kind: 'note', confidence: 'high', estimated: false, title: '買跑鞋', content: '週末去試穿跑鞋', tags: ['#購物', '運動', '購物'] },
          { kind: 'weight', confidence: 'high', estimated: false, kg: 71.4 },
          { kind: 'workout', confidence: 'medium', estimated: false, workoutType: '不存在運動', parts: ['中胸', '假部位'], weightKg: 40, reps: 10, sets: 3 },
        ],
      },
      st,
      { fallbackDate: '2027-01-02' }
    );

    expect(normalized.items).toHaveLength(6);
    const meal = normalized.items.find((x) => x.kind === 'meal');
    const tx = normalized.items.find((x) => x.kind === 'transaction');
    const note = normalized.items.find((x) => x.kind === 'note');
    const wo = normalized.items.find((x) => x.kind === 'workout');

    expect(st.mealTypes).toContain(meal.mealType);
    expect(tx.category).toBe('餐飲');
    expect(tx.pay).toBe('行動支付');
    expect(note.tags).toEqual(['購物', '運動']);
    expect(wo.parts).toEqual(['中胸']);
    expect(wo.confidence).toBe('low');
  });

  it('sends Gemini API key in x-goog-api-key header (never query string) and handles 401/429 gracefully', async () => {
    const mockFetch = vi.fn(async (url, opts) => {
      expect(url).not.toContain('AIzaMockKey');
      expect(opts.headers['x-goog-api-key']).toBe('AIzaMockKey');
      const reqBody = JSON.parse(opts.body);
      expect(reqBody.generationConfig.responseMimeType).toBe('application/json');
      expect(reqBody.contents[0].parts.some((p) => p.inlineData && p.inlineData.mimeType === 'image/jpeg')).toBe(true);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify({
                  transcript: '便當照片',
                  summary: '飲食 1 筆',
                  items: [{ kind: 'meal', confidence: 'medium', estimated: true, mealType: '午餐', content: '雞胸便當', calories: 600, protein: 35, healthy: true }],
                }),
              }],
            },
          }],
        }),
      };
    });

    const res = await GeminiProvider.parseCapture({
      text: '午餐',
      imageBase64: 'ZmFrZQ==',
      imageMimeType: 'image/jpeg',
      hint: 'diet',
      state: getState(),
      config: { apiKey: 'AIzaMockKey', model: 'gemini-3.5-flash-lite' },
      fetchImpl: mockFetch,
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(res.items).toHaveLength(1);
    expect(res.items[0].kind).toBe('meal');

    const fail401 = vi.fn(async () => ({ ok: false, status: 401, text: async () => 'unauthorized' }));
    await expect(GeminiProvider.parseCapture({
      text: 'hi',
      state: getState(),
      config: { apiKey: 'AIzaBad', model: 'gemini-3.5-flash-lite' },
      fetchImpl: fail401,
    })).rejects.toThrow(/驗證失敗/);

    const fail429 = vi.fn(async () => ({ ok: false, status: 429, text: async () => 'quota exceeded' }));
    await expect(GeminiProvider.parseCapture({
      text: 'hi',
      state: getState(),
      config: { apiKey: 'AIzaBad', model: 'gemini-3.5-flash-lite' },
      fetchImpl: fail429,
    })).rejects.toThrow(/額度上限|429/);
  });

  it('keeps BYOK API key strictly isolated from game state and backup exports', () => {
    const secret = 'AIzaTestSecretKey12345';
    saveAiConfig({ apiKey: secret, model: 'gemini-3.8-flash', voiceMode: 'auto' });
    expect(loadAiConfig().apiKey).toBe(secret);
    expect(loadAiConfig().model).toBe('gemini-3.8-flash');

    const stateJson = JSON.stringify(getState());
    expect(stateJson).not.toContain(secret);
    expect(stateJson).not.toContain(AI_CONFIG_KEY);
    expect(stateJson).not.toContain('apiKey');

    clearAiApiKey();
    expect(loadAiConfig().apiKey).toBe('');
  });

  it('guarantees Quick Notes grant zero game rewards and zero discipline heat change', () => {
    const st = getState();
    const before = {
      gold: st.game.gold,
      relics: st.game.relics,
      sp: st.game.skillPointsEarned,
      ap: st.game.apEarned,
      exp: st.game.discipline.exp,
      rank: st.game.discipline.rank,
      heat: legacyApi.getDisciplineEngineHeat(),
    };

    const note = addQuickNote({ title: '測試點子', content: '做一個新模組', tags: ['開發'], source: 'voice' });
    expect(note).toBeTruthy();
    updateQuickNote(note.id, { title: '測試點子 v2', tags: ['開發', '想法'] });
    togglePinQuickNote(note.id);
    expect(getQuickNotes({ tag: '想法' })).toHaveLength(1);
    deleteQuickNote(note.id);

    const after = {
      gold: st.game.gold,
      relics: st.game.relics,
      sp: st.game.skillPointsEarned,
      ap: st.game.apEarned,
      exp: st.game.discipline.exp,
      rank: st.game.discipline.rank,
      heat: legacyApi.getDisciplineEngineHeat(),
    };
    expect(after).toEqual(before);
  });

  it('commits paired meal + transaction + water + note without double diet follow-up modal and respects daily 5-tx cap', () => {
    const dietFollowupSpy = vi.spyOn(window, 'openTxToDietConfirmModal');
    const st = getState();
    const today = legacyApi.getTodayStr();
    // Simulate 5 transactions already rewarded today
    st.txRewardTracker[today] = { count: 5, firstWea: true };
    const goldBefore = st.game.gold;

    const result = commitParsedBatch([
      { kind: 'meal', date: today, type: '午餐', content: '健康雞胸便當', calories: 600, protein: 40, healthy: true },
      { kind: 'transaction', date: today, txType: 'expense', amount: 150, category: '餐飲', pay: '行動支付', note: '雞胸便當' },
      { kind: 'water', ml: 500 },
      { kind: 'note', title: '買跑鞋', content: '週末看跑鞋', tags: ['購物'] },
    ]);

    expect(result.total).toBe(4);
    expect(st.meals).toHaveLength(1);
    expect(st.meals[0].healthy).toBe(true);
    expect(st.transactions).toHaveLength(1);
    expect(st.waterLogs[today]).toBe(500);
    expect(st.notes).toHaveLength(1);
    expect(st.txRewardTracker[today].count).toBe(5); // capped at 5
    expect(st.game.gold).toBeGreaterThan(goldBefore); // water + meal granted normally
    expect(dietFollowupSpy).not.toHaveBeenCalled();
    dietFollowupSpy.mockRestore();
  });

  it('selects dual-track voice correctly based on API key, online status, and mode', () => {
    const origMR = window.MediaRecorder;
    const origMD = navigator.mediaDevices;
    const origSR = window.SpeechRecognition;

    window.MediaRecorder = class {};
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({}) },
    });
    window.SpeechRecognition = class {};

    expect(chooseVoiceTrack({ hasApiKey: true, voiceMode: 'auto', isOnline: true })).toBe('audio');
    expect(chooseVoiceTrack({ hasApiKey: false, voiceMode: 'auto', isOnline: true })).toBe('speech');
    expect(chooseVoiceTrack({ hasApiKey: true, voiceMode: 'auto', isOnline: false })).toBe('speech');
    expect(chooseVoiceTrack({ hasApiKey: true, voiceMode: 'speech', isOnline: true })).toBe('speech');

    window.MediaRecorder = origMR;
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: origMD });
    window.SpeechRecognition = origSR;
  });

  it('appends note to existing journal without overwriting, drafts when missing, and prefills short goal', () => {
    const st = getState();
    const today = legacyApi.getTodayStr();
    const note = addQuickNote({ title: '每日跑步靈感', content: '早上跑 3 公里很清爽', tags: ['運動'] });

    // Case 1: no journal today -> pre-fills draft without auto-creating/rewarding
    appendNoteToTodayJournal(note.id);
    expect(st.journals).toHaveLength(0);
    const jInput = document.getElementById('j-content');
    expect(jInput && jInput.value).toContain('每日跑步靈感');

    // Case 2: existing journal today -> appends safely preserving previous content
    st.journals.push({ id: 'jr_1', date: today, content: '原本的日記內容', wins: '原本的日記內容' });
    appendNoteToTodayJournal(note.id);
    expect(st.journals[0].content).toContain('原本的日記內容');
    expect(st.journals[0].content).toContain('每日跑步靈感');

    // Convert note to Short Goal modal pre-fill
    convertNoteToShortGoal(note.id);
    const sgTitle = document.getElementById('sg-title');
    expect(sgTitle && sgTitle.value).toBe('每日跑步靈感');
  });

  it('auto-parses photo via Gemini when online + API key set, and toggles API key help tip in-place', async () => {
    saveAiConfig({ apiKey: 'AIzaPhotoAutoParseKey', model: 'gemini-3.5-flash-lite' });
    const parseSpy = vi.spyOn(GeminiProvider, 'parseCapture').mockResolvedValueOnce({
      transcript: '雞胸肉便當 150 元',
      summary: '拆出飲食 1 筆・記帳 1 筆',
      items: [
        { kind: 'meal', confidence: 'medium', estimated: true, date: '2027-01-02', mealType: '午餐', type: '午餐', content: '雞胸肉便當', calories: 580, protein: 38, healthy: true },
        { kind: 'transaction', confidence: 'high', estimated: false, date: '2027-01-02', txType: 'expense', amount: 150, category: '餐飲', pay: '行動支付', note: '雞胸肉便當' },
      ],
    });

    // Mock FileReader + Image + Canvas 2D context for jsdom image compression
    const origImg = global.Image;
    const origFR = global.FileReader;
    const origGetCtx = HTMLCanvasElement.prototype.getContext;
    const origToDataUrl = HTMLCanvasElement.prototype.toDataURL;

    global.FileReader = class {
      readAsDataURL() {
        this.result = 'data:image/png;base64,ZmFrZQ==';
        setTimeout(() => this.onload && this.onload(), 0);
      }
    };
    global.Image = class {
      constructor() { this.naturalWidth = 800; this.naturalHeight = 600; }
      set src(_v) { setTimeout(() => this.onload && this.onload(), 0); }
    };
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ drawImage: () => {} }));
    HTMLCanvasElement.prototype.toDataURL = vi.fn(() => 'data:image/jpeg;base64,Y29tcHJlc3NlZA==');

    window.openCaptureModal({ mode: 'diet' });
    const fakeInput = { files: [{ name: 'lunch.jpg' }], value: 'lunch.jpg' };
    await window.onCaptureImageSelected(fakeInput, 'diet');

    expect(parseSpy).toHaveBeenCalledTimes(1);
    expect(parseSpy.mock.calls[0][0].imageBase64).toBe('Y29tcHJlc3NlZA==');
    expect(document.getElementById('modal-panel').innerHTML).toContain('確認批次入帳');
    expect(fakeInput.value).toBe('');

    parseSpy.mockRestore();
    global.Image = origImg;
    global.FileReader = origFR;
    HTMLCanvasElement.prototype.getContext = origGetCtx;
    HTMLCanvasElement.prototype.toDataURL = origToDataUrl;

    // Inline API key micro-tip toggles inside Settings modal without closing it
    legacyApi.openSettingsModal();
    const helpEl = document.getElementById('set-ai-key-help');
    expect(helpEl).toBeTruthy();
    expect(helpEl.innerHTML).toContain('https://aistudio.google.com/apikey');
    expect(helpEl.innerHTML).toContain('AQ.');
    expect(helpEl.classList.contains('hidden')).toBe(true);
    window.toggleAiKeyHelpTip();
    expect(helpEl.classList.contains('hidden')).toBe(false);
    expect(document.getElementById('modal-root').classList.contains('hidden')).toBe(false);
  });

  it('auto-migrates deprecated 2.5 models to default model and sanitizes pasted AQ. keys', () => {
    for (const legacyModel of ['gemini-2.5-flash', 'gemini-2.5-flash-lite']) {
      localStorage.setItem(AI_CONFIG_KEY, JSON.stringify({
        provider: 'gemini',
        apiKey: '  "AQ.SampleKey\nLine2"  ',
        model: legacyModel,
        voiceMode: 'auto',
      }));
      const cfg = loadAiConfig();
      expect(cfg.model).toBe(DEFAULT_GEMINI_MODEL);
      expect(cfg.model).toBe('gemini-3.5-flash-lite');
      expect(cfg.apiKey).toBe('AQ.SampleKeyLine2');
    }

    expect(sanitizeApiKey('“AQ.CurlyQuoted\r\nKey”')).toBe('AQ.CurlyQuotedKey');
    expect(sanitizeApiKey(" 'AQ.SingleQuoted' ")).toBe('AQ.SingleQuoted');
  });

  it('surfaces detailed diagnostics in testConnection for 401/403/400/404 and network errors', async () => {
    const okFetch = vi.fn(async (url, opts) => {
      expect(url).toContain('/gemini-3.5-flash-lite:generateContent');
      expect(opts.headers['x-goog-api-key']).toBe('AQ.CleanKey');
      const reqBody = JSON.parse(opts.body);
      expect(reqBody.generationConfig.maxOutputTokens).toBe(256);
      expect(reqBody.generationConfig.temperature).toBeUndefined();
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'OK' }] } }] }),
      };
    });
    const okRes = await GeminiProvider.testConnection({ apiKey: ' "AQ.CleanKey\n" ', fetchImpl: okFetch });
    expect(okRes.ok).toBe(true);

    const err401 = vi.fn(async () => ({
      ok: false,
      status: 401,
      text: async () => JSON.stringify({
        error: {
          code: 401,
          status: 'UNAUTHENTICATED',
          message: 'API key not valid.',
          details: [{ reason: 'ACCESS_TOKEN_TYPE_UNSUPPORTED' }],
        },
      }),
    }));
    await expect(GeminiProvider.testConnection({ apiKey: 'AQ.Bad', fetchImpl: err401 }))
      .rejects.toThrow(/ACCESS_TOKEN_TYPE_UNSUPPORTED.*新專案/s);

    const err403 = vi.fn(async () => ({
      ok: false,
      status: 403,
      text: async () => JSON.stringify({
        error: {
          code: 403,
          status: 'PERMISSION_DENIED',
          details: [{ reason: 'API_KEY_SERVICE_BLOCKED' }],
        },
      }),
    }));
    await expect(GeminiProvider.testConnection({ apiKey: 'AQ.Vertex', fetchImpl: err403 }))
      .rejects.toThrow(/API_KEY_SERVICE_BLOCKED/);

    const err400 = vi.fn(async () => ({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({
        error: {
          code: 400,
          status: 'INVALID_ARGUMENT',
          details: [{ reason: 'API_KEY_INVALID' }],
        },
      }),
    }));
    await expect(GeminiProvider.testConnection({ apiKey: 'AQ.Broken', fetchImpl: err400 }))
      .rejects.toThrow(/API_KEY_INVALID/);

    const err404 = vi.fn(async () => ({
      ok: false,
      status: 404,
      text: async () => JSON.stringify({ error: { code: 404, message: 'Model not found' } }),
    }));
    await expect(GeminiProvider.testConnection({ apiKey: 'AQ.Key', fetchImpl: err404 }))
      .rejects.toThrow(/HTTP 404/);

    const errNet = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(GeminiProvider.testConnection({ apiKey: 'AQ.Key', fetchImpl: errNet }))
      .rejects.toThrow(/無法連線至 Gemini/);
  });
});
