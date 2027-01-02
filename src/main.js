import './styles/main.css';
import './core/bootstrapGlobals.js';
import { bindWindowGlobals, bootLegacyApp } from 'virtual:lq-legacy-core';
import { registerPhase2Globals } from './ai/phase2Bridge.js';
import { mountAiFab, handleStartupCaptureQuery } from './ai/captureUi.js';
import { registerSW } from 'virtual:pwa-register';

bindWindowGlobals();
registerPhase2Globals();

function bootAll() {
  bootLegacyApp();
  mountAiFab();
  handleStartupCaptureQuery();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => bootAll());
} else {
  bootAll();
}

function showPwaUpdateBanner(onUpdate) {
  if (document.getElementById('lq-pwa-update-banner')) return;
  const banner = document.createElement('div');
  banner.id = 'lq-pwa-update-banner';
  banner.className = 'fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] max-w-sm w-[calc(100%-2rem)] glass-card rounded-2xl border border-cyan-400/50 bg-obsidian-900/95 px-4 py-3 shadow-2xl flex items-center justify-between gap-3 animate-pop';
  banner.innerHTML = `
    <div class="min-w-0">
      <div class="text-xs font-extrabold text-cyan-200">發現新版本</div>
      <div class="text-[11px] text-slate-300 truncate">重新整理即可載入最新更新</div>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
      <button type="button" id="lq-pwa-later-btn" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition">稍後</button>
      <button type="button" id="lq-pwa-reload-btn" class="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-obsidian-950 text-[11px] font-extrabold transition">立即更新</button>
    </div>
  `;
  document.body.appendChild(banner);
  banner.querySelector('#lq-pwa-later-btn')?.addEventListener('click', () => banner.remove());
  banner.querySelector('#lq-pwa-reload-btn')?.addEventListener('click', () => {
    banner.remove();
    onUpdate();
  });
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const updateSW = registerSW({
    onNeedRefresh() {
      showPwaUpdateBanner(() => updateSW(true));
    },
    onOfflineReady() {
      if (typeof window.showToast === 'function') {
        window.showToast('已就緒離線快取，無網路也能開啟', 'info');
      }
    },
  });
}
