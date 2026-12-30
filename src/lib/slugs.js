// Dile göre adresi değişen sayfalar (rehberler). Diğer bütün sayfalar her dilde aynı yolu kullanır.
// Yeni rehber: buraya adresini, src/data/guides.js'e içeriğini ekleyin; rota, site haritası,
// hreflang ve alt menü bu listeden kendiliğinden oluşur.
export const GUIDE_SLUGS = {
  price: { tr: 'web-sitesi-fiyatlari', en: 'website-cost', de: 'website-kosten' },
  hotel: { tr: 'otel-web-sitesi', en: 'hotel-website', de: 'hotel-webseite' },
  villa: { tr: 'villa-kiralama-sitesi', en: 'villa-rental-website', de: 'ferienhaus-webseite' },
  local: { tr: 'kalkan-kas-web-tasarim', en: 'web-design-kalkan-kas', de: 'webdesign-kalkan-kas' },
  antalya: { tr: 'antalya-web-tasarim', en: 'web-design-antalya', de: 'webdesign-antalya' },
  film: { tr: 'yapay-zeka-reklam-filmi', en: 'ai-ad-film', de: 'ki-werbefilm' },
};
export const GUIDE_IDS = Object.keys(GUIDE_SLUGS);

const BY_SLUG = Object.fromEntries(GUIDE_IDS.flatMap((id) => Object.values(GUIDE_SLUGS[id]).map((s) => [s, id])));
export const guideIdFor = (path = '') => BY_SLUG[path.replace(/^\/+|\/+$/g, '')] || null;
// "/otel-web-sitesi" → en: "/hotel-website" ; rehber değilse yolu olduğu gibi döndürür
export const translatePath = (path, locale) => {
  const [, p, rest] = /^([^?#]*)(.*)$/.exec(path);
  const id = guideIdFor(p);
  return id ? `/${GUIDE_SLUGS[id][locale] || GUIDE_SLUGS[id].tr}${rest}` : path;
};
