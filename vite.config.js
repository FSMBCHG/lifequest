import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import lqLegacyPlugin from './scripts/vite-plugin-lq-legacy.js';

export default defineConfig({
  base: '/lifequest/',
  plugins: [
    lqLegacyPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'LifeQuest OS — 賽博武士 × 人生管理',
        short_name: 'LifeQuest OS',
        description: '賽博武士放置 RPG × 個人健康、記帳、習慣與日記管理系統',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#060812',
        theme_color: '#060812',
        lang: 'zh-Hant',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          {
            name: '語音快記',
            short_name: '語音',
            description: '開啟語音萬用輸入',
            url: './?capture=voice',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }],
          },
          {
            name: '拍飲食紀錄',
            short_name: '拍飲食',
            description: '拍照紀錄飲食熱量與營養',
            url: './?capture=diet',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }],
          },
          {
            name: '拍收據記帳',
            short_name: '拍收據',
            description: '拍攝發票收據快速記帳',
            url: './?capture=receipt',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }],
          },
          {
            name: '快速筆記',
            short_name: '快記',
            description: '快速紀錄靈感與筆記',
            url: './?capture=note',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }],
          },
        ],
        share_target: {
          action: './?capture=share',
          method: 'GET',
          params: {
            title: 'title',
            text: 'text',
            url: 'url',
          },
        },
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('node_modules/chart.js')) return 'chart';
          if (id.includes('node_modules/lucide')) return 'lucide';
          if (id.includes('node_modules/canvas-confetti')) return 'vendor';
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
  },
});
