/**
 * AIProvider registry and isolated BYOK configuration storage.
 * CRITICAL SECURITY RULE:
 * API keys live strictly in `AI_CONFIG_KEY` in localStorage and MUST NEVER
 * be written into game/life `state` or included in JSON backup exports.
 */
export const AI_CONFIG_KEY = 'lifequest_os_ai_config_v1';

export const GEMINI_MODELS = Object.freeze([
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash（推薦・辨識最穩）' },
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite（極速省量）' },
]);

const DEFAULT_AI_CONFIG = Object.freeze({
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-2.5-flash',
  voiceMode: 'auto', // 'auto' | 'speech'
});

const _providers = new Map();

export function loadAiConfig() {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_AI_CONFIG };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_AI_CONFIG };
    const validModel = GEMINI_MODELS.some((m) => m.id === parsed.model) ? parsed.model : DEFAULT_AI_CONFIG.model;
    return {
      provider: typeof parsed.provider === 'string' && parsed.provider ? parsed.provider : 'gemini',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
      model: validModel,
      voiceMode: parsed.voiceMode === 'speech' ? 'speech' : 'auto',
    };
  } catch (_) {
    return { ...DEFAULT_AI_CONFIG };
  }
}

export function saveAiConfig(patch = {}) {
  const cur = loadAiConfig();
  const next = {
    provider: patch.provider !== undefined ? String(patch.provider || 'gemini') : cur.provider,
    apiKey: patch.apiKey !== undefined ? String(patch.apiKey || '').trim() : cur.apiKey,
    model: patch.model !== undefined && GEMINI_MODELS.some((m) => m.id === patch.model) ? patch.model : cur.model,
    voiceMode: patch.voiceMode === 'speech' ? 'speech' : (patch.voiceMode === 'auto' ? 'auto' : cur.voiceMode),
  };
  try {
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(next));
  } catch (_) {}
  return next;
}

export function clearAiApiKey() {
  return saveAiConfig({ apiKey: '' });
}

export function hasAiApiKey() {
  return loadAiConfig().apiKey.length > 0;
}

export function registerAIProvider(id, provider) {
  if (!id || !provider) return;
  _providers.set(id, provider);
}

export function getActiveAIProvider(preferredId = null) {
  const cfg = loadAiConfig();
  const id = preferredId || cfg.provider || 'gemini';
  return _providers.get(id) || _providers.get('gemini') || null;
}
