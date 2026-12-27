// Sunucu-taraflı OTORİTER fiyatlandırma — frontend pricing bileşenlerinin
// sabitlerini birebir yansıtır. Hizmet (projects/saas/automations) siparişlerinde
// istemciden gelen tutara ASLA güvenilmez; tutar buradan hesaplanır.
//
// Kaynaklar:
//   src/components/saas/SaaSPricing.jsx
//   src/components/automations/AutomationsPricing.jsx
//   src/data/webPricing.js (test/pricing-sync.test.js ikisinin aynı olduğunu denetler)
// Bu dosyayı onlarla SENKRON tut (fiyat değişirse ikisini birlikte güncelle).

// Türkçe fiyatların SABİT karşılığı: ₺ tutarı = USD tutarı × bu sayı (150 → ₺7.500).
// Günlük kurdan bağımsızdır; kur belirgin yükselince iki dosyada birlikte elle artırın
// (src/data/webPricing.js ve backend/src/config/pricing.js). 10'un katı seçilirse tutarlar yuvarlak kalır.
export const TRY_PER_USD = 50;

const SAAS = {
  tiers:  { starter: 3500, pro: 7500, scale: 15000, enterprise: 30000 },
  extras: { payments: 480, ai: 640, mobile: 560, multilang: 280, crm: 400, api: 320, email: 200, analytics: 360 },
};

const AUTOMATIONS = {
  tiers:  { starter: 1500, growth: 3500, scale: 7000, enterprise: 14000 },
  extras: { ai: 400, monitoring: 280, crm: 360, pipeline: 480, reports: 200, slack: 160, webhooks: 240, nlp: 400, training: 320 },
};

export const PROJECTS_EXTRAS = {
  ecommerce: 300, blog: 80, multilang: 60, admin: 200, reservation: 250,
  reviews: 50, livechat: 40, seo: 150, branding: 200,
};

export function projectsBasePrice(pagesRaw) {
  const p = Math.max(1, Math.floor(Number(pagesRaw) || 1));
  if (p === 1) return 150;
  if (p === 2) return 210;
  if (p <= 8)  return 290  + (p - 3)  * 70;
  return              700  + (p - 9)  * 60;
}

// Aylık bakım / yönetim ücretleri (USD) — frontend ile SENKRON:
//   src/data/webPricing.js → MAINT, SaaSPricing.jsx → MONTHLY_PRICES,
//   AutomationsPricing.jsx → yönetim paketi sabit 500
export const PROJECTS_MAINT   = { corporate: 29, pro: 49, premium: 69, platinum: 99 };
const SAAS_MONTHLY     = { starter: 100, pro: 250, scale: 500, enterprise: 1000 };
const AUTOMATIONS_MGMT = 500;

// Proje paketi sayfa sayısından türetilir (istemcinin gönderdiği tier'a güvenilmez).
export function projectsTier(pagesRaw) {
  const p = Math.max(1, Math.floor(Number(pagesRaw) || 1));
  if (p <= 2)  return 'corporate';
  if (p <= 8)  return 'pro';
  if (p <= 14) return 'premium';
  return 'platinum';
}

// Otoriter aylık bakım ücreti (USD). Hesaplanamazsa null döner.
export function computeServiceMonthly({ source, tier, pages } = {}) {
  if (source === 'saas')        return SAAS_MONTHLY[tier] ?? null;
  if (source === 'automations') return AUTOMATIONS.tiers[tier] != null ? AUTOMATIONS_MGMT : null;
  if (source === 'projects')    return PROJECTS_MAINT[projectsTier(pages)] ?? null;
  return null;
}

// Bilinen hizmet kaynakları (template/proposal değil — onlar sunucuda zaten hesaplı)
export const SERVICE_SOURCES = new Set(['projects', 'saas', 'automations']);

// Bir ek hizmet anahtarı, seçilen kaynağın fiyat tablosunda GERÇEKTEN var mı?
// (hasOwnProperty: `constructor`, `__proto__` gibi miras anahtarlar da reddedilir.)
const EXTRAS_BY_SOURCE = { saas: SAAS.extras, automations: AUTOMATIONS.extras, projects: PROJECTS_EXTRAS };
export const isKnownExtra = (source, k) =>
  typeof k === 'string' && Object.prototype.hasOwnProperty.call(EXTRAS_BY_SOURCE[source] || {}, k);

// Otoriter toplam (USD). Hesaplanamazsa null döner (çağıran reddetmeli).
// GÜVENLİK: fiyat tablosunda olmayan ya da yinelenen ek → null. Aksi halde fiyatı 0 sayılan
// bir ek, ödenmediği halde sipariş kaydına "satıldı" diye yazılabiliyordu.
export function computeServiceTotal({ source, tier, extras = [], pages, langCount = 2 } = {}) {
  const ex = Array.isArray(extras) ? extras : [];
  if (ex.some((k) => !isKnownExtra(source, k)) || new Set(ex).size !== ex.length) return null;

  if (source === 'saas' || source === 'automations') {
    const cfg = source === 'saas' ? SAAS : AUTOMATIONS;
    const base = cfg.tiers[tier];
    if (base == null) return null; // bilinmeyen paket
    const extTotal = ex.reduce((s, k) => s + (cfg.extras[k] || 0), 0);
    return base + extTotal;
  }

  if (source === 'projects') {
    const base = projectsBasePrice(pages);
    const lc = Math.max(1, Math.floor(Number(langCount) || 2));
    const extTotal = ex.reduce((s, k) => {
      if (k === 'multilang') return s + (lc - 1) * PROJECTS_EXTRAS.multilang;
      return s + (PROJECTS_EXTRAS[k] || 0);
    }, 0);
    return base + extTotal;
  }

  return null; // bilinmeyen kaynak
}
