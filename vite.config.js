import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import sitemap from 'vite-plugin-sitemap'

// Aranmaması gereken kişisel yollar (her dilde)
const PRIVATE = ['', '/en', '/de'].flatMap((l) => ['/admin', '/dashboard', '/workspace', '/order', '/checkout', '/account', '/my-purchases', '/update-password', '/forgot-password', '/auth'].map((p) => l + p))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sitemap({
      hostname: 'https://erpolart.com',
      dynamicRoutes: [
        '/projects',
        '/about',
        '/contact',
        '/ai-video',
        // Yasal sayfalar (indexlenebilir — e-ticaret güven sinyali)
        '/gizlilik-politikasi',
        '/kvkk-metni',
        '/mesafeli-satis-sozlesmesi',
        '/iptal-ve-iade-kosullari',
      ],
      // NOT: buradaki sitemap.xml, derleme sonrasında scripts/prerender.mjs tarafından üç dilli
      // ve gerçek şablon adresli sürümle değiştirilir; bu eklenti robots.txt için duruyor.
      // Özel/auth gerektiren sayfalar sitemap dışı
      exclude: [
        '/admin', '/dashboard', '/workspace', '/order', '/order-success',
        '/order-cancel', '/update-password', '/forgot-password', '/auth', '/proposal',
      ],
      // robots.txt: arama ve yapay zekâ botlarına açık. Bir bot kendi adıyla grup bulursa
      // "*" grubunu OKUMAZ; bu yüzden özel yollar her grupta yeniden yazılır.
      robots: [
        '*',
        'Googlebot', 'Google-Extended', 'Bingbot', 'Applebot', 'Applebot-Extended',
        'OAI-SearchBot', 'ChatGPT-User', 'GPTBot',
        'Claude-SearchBot', 'Claude-User', 'ClaudeBot',
        'PerplexityBot', 'Perplexity-User', 'CCBot',
      ].map((userAgent) => ({ userAgent, allow: '/', disallow: PRIVATE })),
    })
  ],
  optimizeDeps: {
    include: ['three', 'postprocessing'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('three') || id.includes('postprocessing')) {
            return 'three-bundle';
          }
        },
      },
    },
  },
  server: {
    port: 5253,
    proxy: {
      '/api': {
        target: 'http://localhost:5002',
        changeOrigin: true
      }
    }
  },
})
