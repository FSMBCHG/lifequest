import './styles/main.css';
import './core/bootstrapGlobals.js';
import { bindWindowGlobals, bootLegacyApp } from 'virtual:lq-legacy-core';
import { registerPhase2Globals } from './ai/phase2Bridge.js';
import { handleStartupCaptureQuery } from './ai/captureUi.js';
import { checkAndShowUpdateCard } from './core/updateNotice.js';
import { registerSW } from 'virtual:pwa-register';

bindWindowGlobals();
registerPhase2Globals();

function bootAll() {
  bootLegacyApp();
  const launchedCapture = handleStartupCaptureQuery();
  checkAndShowUpdateCard({ defer: !!launchedCapture });
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => bootAll());
} else {
  bootAll();
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    try {
      if (typeof window.saveState === 'function') window.saveState();
    } catch (_) {}
    window.location.reload();
  });

  let lastUpdateCheckTs = 0;
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, reg) {
      if (!reg || typeof reg.update !== 'function') return;
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        const now = Date.now();
        if (now - lastUpdateCheckTs < 60000) return;
        lastUpdateCheckTs = now;
        reg.update().catch(() => {});
      });
    },
    onOfflineReady() {
      if (typeof window.showToast === 'function') {
        window.showToast('已就緒離線快取，無網路也能開啟', 'info');
      }
    },
  });
}
