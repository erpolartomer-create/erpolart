import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './i18n'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.jsx'

// Yeni sürüm yayınlanınca eski parça dosyaları silinir. Açık kalmış bir sekme sonradan inen bir
// sayfayı bulamazsa bir kez yenilenir (döngüye girmemesi için 10 saniyede en fazla bir).
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('chunk-reload') || 0)
  if (Date.now() - last < 10000) return
  event.preventDefault()
  sessionStorage.setItem('chunk-reload', String(Date.now()))
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
