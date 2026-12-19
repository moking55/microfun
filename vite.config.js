import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const BG = '#14121f'

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'MicroFun',
        short_name: 'MicroFun',
        description: 'รวมมินิเกมไว้เล่นฆ่าเวลา',
        lang: 'th',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: BG,
        theme_color: BG,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // manifest and its icons are precached by the plugin itself; assets/ holds images imported by games
        globPatterns: ['**/*.{js,css,html}', 'assets/**/*.{png,jpg,webp,svg,mp3,ogg}'],
        // Phaser alone is ~1.5 MB; default 2 MiB limit would silently skip a bigger bundle later
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      }
    })
  ]
})
