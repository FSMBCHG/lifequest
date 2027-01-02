/**
 * Force-check for a newer PWA version and clear ONLY Cache Storage (static assets).
 * NEVER clears localStorage or IndexedDB user saves.
 */
export async function forceCheckAppUpdate() {
  if (typeof window === 'undefined') return;
  if (typeof window.showToast === 'function') {
    window.showToast('正在檢查最新版本並更新快取...', 'info');
  }
  try {
    if (typeof window.saveState === 'function') window.saveState();
  } catch (_) {}

  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const reg of regs) {
        await reg.update().catch(() => {});
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        } else {
          await reg.unregister().catch(() => {});
        }
      }
    }
  } catch (_) {}

  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch (_) {}

  window.location.reload();
}
