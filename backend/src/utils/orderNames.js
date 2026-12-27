// Siparişte ne satıldığının okunur adı (e-postalar için). order_details'i createOrder yazar
// (controllers/paymentController.js); `templates` sorguya eklendiyse şablonun kendi adı kullanılır.

const SERVICES = {
  projects:    { tr: 'Web Projesi', en: 'Web Project', de: 'Webprojekt' },
  saas:        { tr: 'SaaS Projesi', en: 'SaaS Project', de: 'SaaS-Projekt' },
  automations: { tr: 'Otomasyon', en: 'Automation', de: 'Automatisierung' },
};
const PLAIN = { tr: 'Projeniz', en: 'Your project', de: 'Ihr Projekt' };

// Müşteriye giden e-postada, onun dilinde. Teklif siparişinde teklifteki işin adı yazar.
export const customerProductName = (order, lang = 'tr') => {
  const d = order?.order_details;
  const own = order?.templates?.name || d?.project;
  if (own) return own;
  const label = SERVICES[d?.source];
  if (!label) return PLAIN[lang] || PLAIN.tr;
  const tier = d.tier ? ` · ${String(d.tier).charAt(0).toUpperCase()}${String(d.tier).slice(1)}` : '';
  return `${label[lang] || label.tr}${tier}`;
};

// Size giden e-postada, içeriğiyle birlikte ("SaaS · pro · ek: ai, crm")
const OWNER = { projects: 'Web Projesi', saas: 'SaaS', automations: 'Otomasyon', proposal: 'Teklif' };
export const describeOrder = (order) => {
  if (order?.templates?.name) return order.templates.name;
  const d = order?.order_details;
  if (!d?.source) return 'Dijital Hizmet';
  const parts = [OWNER[d.source] || d.source];
  if (d.project) parts.push(d.project);
  if (d.tier) parts.push(String(d.tier));
  if (d.source === 'projects' && d.pages) parts.push(`${d.pages} sayfa`);
  if (Array.isArray(d.extras) && d.extras.length) parts.push(`ek: ${d.extras.join(', ')}`);
  if (d.maintenance) parts.push('aylık bakım');
  return parts.join(' · ');
};
