// Web sitesi fiyat kuralları (USD) — hesaplayıcı (ProjectsPricing.jsx) ve fiyat rehberi (guides.js) buradan okur.
// SUNUCUYLA SENKRON: backend/src/config/pricing.js aynı kuralları kendisi hesaplar.
// Birini değiştirirseniz ötekini de değiştirin (backend/test/pricing-sync.test.js denetler).
// Tutarlar KDV dahildir. Aralık 2026'da Türkiye'deki açık fiyat listelerine göre belirlendi.
// Türkçe fiyatların SABİT karşılığı: ₺ tutarı = USD tutarı × bu sayı (150 → ₺7.500).
// Günlük kurdan bağımsızdır; kur belirgin yükselince iki dosyada birlikte elle artırın
// (src/data/webPricing.js ve backend/src/config/pricing.js). 10'un katı seçilirse tutarlar yuvarlak kalır.
export const TRY_PER_USD = 50;

export const getTier = (p) => {
  if (p <= 2) return 'corporate';
  if (p <= 8) return 'pro';
  if (p <= 14) return 'premium';
  return 'platinum';
};

export const getBasePrice = (p) => {
  if (p === 1) return 150;
  if (p === 2) return 210;
  if (p <= 8) return 290 + (p - 3) * 70; // 3→$290 … 5→$430 … 8→$640
  return 700 + (p - 9) * 60; // 9→$700 … 14→$1,000 … 20→$1,360
};

export const MAINT = { corporate: 29, pro: 49, premium: 69, platinum: 99 };
export const LANG_PRICE = 60;
export const EXTRA_PRICES = { ecommerce: 300, blog: 80, admin: 200, reservation: 250, multilang: LANG_PRICE, reviews: 50, livechat: 40, seo: 150, branding: 200 };

// Yapılandırılmış veri (JSON-LD) için fiyat aralığı: sayfada görünen para birimiyle aynı olmalı.
export const priceRangeOffer = (locale) => {
  const k = locale === 'tr' ? TRY_PER_USD : 1;
  return { '@type': 'AggregateOffer', priceCurrency: locale === 'tr' ? 'TRY' : 'USD', lowPrice: getBasePrice(1) * k, highPrice: getBasePrice(20) * k };
};
