import * as THREE from 'three';
import Chart from 'chart.js/auto';
import { createIcons, icons } from 'lucide';
import confetti from 'canvas-confetti';
import { defaultStorageAdapter } from './storageAdapter.js';

if (typeof window !== 'undefined') {
  window.THREE = THREE;
  window.Chart = Chart;
  window.confetti = confetti;
  // ESM lucide requires passing the icons map explicitly
  window.lucide = {
    icons,
    createIcons: (opts = {}) => createIcons({ icons, ...opts }),
  };
  if (!window.__LQ_STORAGE__) {
    window.__LQ_STORAGE__ = defaultStorageAdapter;
  }
}

export { THREE, Chart, confetti, icons, defaultStorageAdapter };
