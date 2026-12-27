// Teklif içeriği: yönetim panelindeki form yazar (AdminOffers.jsx), müşterinin teklif sayfası okur (ProposalPage.jsx).
// proposals.features sütununda JSON olarak durur:
//   { kind, lang, pages, extras, langCount, film, items, note, revision_limit, sent_at }
import { EXTRA_PRICES, LANG_PRICE, TRY_PER_USD, getBasePrice, getTier } from './webPricing.js';

export const OFFER_KINDS = { site: 'Web sitesi', film: 'Reklam filmi', custom: 'Özel iş' };
export const OFFER_LANGS = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca' };

// Film paketleri (USD). Adı, teslimi ve sahne sayısı: locales/site.js → aiVideo.packages.items
export const FILMS = { s15: { usd: 100, sec: 15, rounds: 1 }, s30: { usd: 180, sec: 30, rounds: 2 }, s60: { usd: 300, sec: 60, rounds: 2 } };
// Web sitesi paketlerinin iş günü ve revizyon turu; metni i18n.js → projectsPage.pricing
const SITE_DAYS = { corporate: '2–3', pro: '3–7', premium: '7–14', platinum: '14–29' };
const SITE_ROUNDS = { pro: 2, premium: 3 };

const DAYS = { tr: (n) => `${n} iş günü`, en: (n) => `${n} business days`, de: (n) => `${n} Werktage` };
const SITE_NAME = {
  tr: (n) => (n === 1 ? 'Tek sayfalık web sitesi' : `${n} sayfalık web sitesi`),
  en: (n) => (n === 1 ? 'One-page website' : `${n}-page website`),
  de: (n) => (n === 1 ? 'Website mit einer Seite' : `Website mit ${n} Seiten`),
};
const FILM_NAME = { tr: (n) => `${n} saniyelik reklam filmi`, en: (n) => `${n}-second ad film`, de: (n) => `Werbefilm, ${n} Sekunden` };

// Web sitesindeki hesaplayıcıyla ve sunucuyla aynı hesap (USD)
export const extraPrice = (k, langCount) => (k === 'multilang' ? (langCount - 1) * LANG_PRICE : EXTRA_PRICES[k] || 0);
export const sitePrice = ({ pages, extras, langCount }) => getBasePrice(pages) + extras.reduce((sum, k) => sum + extraPrice(k, langCount), 0);

// Seçilene göre önerilen ad, tutar (USD), süre ve revizyon hakkı. Panelde hepsi elle değiştirilebilir.
//   t: i18n.getFixedT(teklifin dili)
export const suggest = (x, t) => {
  if (x.kind === 'site') {
    const tier = getTier(x.pages);
    return { name: SITE_NAME[x.lang](x.pages), usd: sitePrice(x), timeline: DAYS[x.lang](SITE_DAYS[tier]), rounds: SITE_ROUNDS[tier] || '' };
  }
  if (x.kind === 'film') {
    const film = FILMS[x.film];
    return { name: FILM_NAME[x.lang](film.sec), usd: film.usd, timeline: t(`aiVideo.packages.items.${x.film}.delivery`), rounds: film.rounds };
  }
  return { name: '', usd: 0, timeline: '', rounds: 2 };
};

// Tutar kutusu müşterinin para biriminde yazılır, kayıt USD tutulur. ₺ tutar 50'nin katıdır (1 $ = ₺50).
export const unitOf = (lang) => (lang === 'tr' ? { sign: '₺', step: TRY_PER_USD } : { sign: '$', step: 1 });
export const toUsd = (value, lang) => Math.round(Number(value) / unitOf(lang).step) || 0;
export const fromUsd = (usd, lang) => Math.round(Number(usd) * unitOf(lang).step) || 0;
