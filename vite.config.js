
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  resolve: {
    dedupe: ['react', 'react-dom'],
  },

  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,

      includeAssets: [
        'favicon.svg',
        'icon-192.png',
        'icon-512.png'
      ],

      manifest: {
        name: 'Madame Poulet Kiosk',
        short_name: 'Madame Poulet',
        description: 'A student-built smart chicken ordering kiosk demonstration.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#C62828',
        background_color: '#F7F7F7',

        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          }
        ]
      },

      workbox: {
        navigateFallback: '/index.html',

        globPatterns: [
          '**/*.{html,js,css,svg,png,jpg,jpeg,webp,woff2}'
        ],

        runtimeCaching: [
          {
            urlPattern: /^https:\/\/images\.unsplash\.com\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'food-images',
              expiration: {
                maxEntries: 40,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          },
          {
            urlPattern: /^https:\/\/dummyjson\.com\/recipes/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'recipe-api',
              networkTimeoutSeconds: 4,
              expiration: {
                maxEntries: 2,
                maxAgeSeconds: 60 * 60 * 24
              }
            }
          }
        ]
      }
    })
  ]
})
