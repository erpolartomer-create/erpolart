// Dil = adres. Türkçe kökte durur, diğer diller kendi önekinde:
//   /            → tr        /templates        → tr
//   /en          → en        /en/templates     → en
//   /de          → de        /de/templates     → de
//
// Uygulama, React Router'ın `basename` özelliğiyle dil önekinin ALTINDA çalışır:
// kod içindeki tüm bağlantılar ("/templates", "/contact") öneksiz yazılır, önek
// yönlendirici tarafından eklenir. Dil değiştirmek başka bir adrese gitmektir
// (tam sayfa geçişi) — arama motorları her dili ayrı sayfa olarak görür.

import { translatePath } from './slugs.js';

export const SITE_URL = 'https://erpolart.com';
export const LOCALES = ['tr', 'en', 'de'];
export const DEFAULT_LOCALE = 'tr';
// Dili belli olmayan ziyaretçiye (hreflang x-default) gösterilecek sürüm
export const X_DEFAULT_LOCALE = 'en';

const PREFIXED = LOCALES.filter((l) => l !== DEFAULT_LOCALE);
const PREFIX_RX = new RegExp(`^/(${PREFIXED.join('|')})(?=/|$)`);

export const localeFromPath = (pathname = '/') => PREFIX_RX.exec(pathname)?.[1] || DEFAULT_LOCALE;

// React Router basename: tr → '' , en → '/en'
export const basenameFor = (locale) => (locale === DEFAULT_LOCALE ? '' : `/${locale}`);

// Öneksiz (uygulama içi) yol → o dildeki tam yol. path '/' ile başlar; sorgu ve çapa korunur.
export const localizedPath = (path = '/', locale = DEFAULT_LOCALE) => {
  // Rehber sayfalarının adresi dile göre değişir (/otel-web-sitesi ↔ /en/hotel-website)
  const clean = translatePath(path.startsWith('/') ? path : `/${path}`, locale);
  const base = basenameFor(locale);
  if (!base) return clean;
  return clean === '/' ? base : `${base}${clean}`;
};

export const absoluteUrl = (path = '/', locale = DEFAULT_LOCALE) => {
  const p = localizedPath(path, locale);
  return `${SITE_URL}${p === '/' ? '/' : p.replace(/\/$/, '')}`;
};

// Sayfa yüklendiği andaki dil. Sunucu tarafı üretimde (prerender) pencere yoktur;
// orada dil dışarıdan verilir (bkz. setRenderLocale).
let current = typeof window !== 'undefined' ? localeFromPath(window.location.pathname) : DEFAULT_LOCALE;
export const getLocale = () => current;
export const setRenderLocale = (locale) => { current = LOCALES.includes(locale) ? locale : DEFAULT_LOCALE; };

// Geçerli sayfanın (dil önekiyle) tam adresi — e-posta doğrulama ve OAuth dönüşleri için
export const originUrl = (path = '/') => `${window.location.origin}${localizedPath(path, current)}`;

// Bağlantı paylaşılınca çıkan görsel (ana sayfanın açılışından alındı, 1200×630)
export const ogImage = (locale = DEFAULT_LOCALE) => `${SITE_URL}/og-image${locale === DEFAULT_LOCALE ? '' : `-${locale}`}.jpg`;

// Open Graph yerel kodları
export const OG_LOCALE = { tr: 'tr_TR', en: 'en_US', de: 'de_DE' };

// Ziyaretçinin dil menüsünden yaptığı seçim. index.html'deki ülke yönlendirmesi bunu ülkeden önce sayar:
// Almanya'dan girip Türkçeyi seçen kişi sonraki gelişinde de Türkçe sayfada kalır.
export const rememberLocale = (locale) => {
  try { localStorage.setItem('erp-dil', locale); sessionStorage.setItem('erp-dil-oturum', '1'); } catch { /* depolama kapalı */ }
};
