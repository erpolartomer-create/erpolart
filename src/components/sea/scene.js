// Ana sayfa sahnesinin tablosu: hangi bölümde deniz ne hâlde (HomePage.jsx okur, SeaWorld.js uygular).
// three.js içermez; bu yüzden sayfayla birlikte yüklenebilir.
// Sayfa bir gündür: şafak (açılış) → öğle (site) → ikindi (işler) → gece (film, teklif) → tan (fiyat, sorular) → gün doğumu (çağrı).
export const REST = { ya: 0, h: 1.7, ty: 1.7, vw: 10.5, vh: 6, sx: 0, sy: 0, sky: 0, site: 1, pl: 0, phone: 0, wr: 0, w: 0, film: 0, n: 0, swell: 1, pg: 0, tri: 0, sf: 0, po: 0 };

// [bölüm, bölüm içindeki yer (0: sabitlendiği an, 1: bırakıldığı an), değişen değerler]
const works = (v) => Array.from({ length: 6 }, (_, i) => i).flatMap((i) => [
  ['work', i / 6 + (i ? 0.04 : 0), { ...(i ? {} : v), w: i, sky: 1.15 + i * 0.17 }],
  ['work', (i + 1) / 6 - 0.045, {}],
]);
export const wide = [
  ['hero', 0, { ya: -0.12, h: 1.15, ty: 1.75, vw: 11.2, vh: 6.8, sx: 0.215, sky: 0 }],
  ['site', 0, { ya: 0.1, h: 1.3, vw: 11.6, vh: 7, sx: 0.19, sky: 0.55, phone: 1 }],
  ['site', 0.24, { ya: 0.04, sky: 0.8 }],
  ['site', 0.44, { ya: -0.16, pl: 1, phone: 0, sky: 1, sx: 0.2 }],
  ['site', 0.62, { ya: -0.1 }],
  ['site', 0.8, { ya: 0.14, pl: 2 }],
  ['site', 1, { ya: 0.08 }],
  ['services', 0, { site: 0, phone: 0, ya: 0, h: 1.7, ty: 1.6, vw: 11.6, vh: 7, sx: 0, sy: 0.05, sky: 1.1 }],
  ['services', 1, {}],
  ...works({ site: 0, wr: 1, ya: 0, h: 1.5, ty: 1.6, vw: 11.4, vh: 6.6, sx: 0.2 }),
  ['film', 0, { wr: 0, film: 1, sky: 3, ya: 0, h: 1.25, ty: 1.25, vw: 14.4, vh: 9.9, sx: 0, sy: -0.115 }],
  ['film', 1, { vw: 13.8, vh: 9.5, sy: -0.12 }],
  ['offer', 0, { film: 0, n: 1, ya: 0.12, h: 1.2, ty: 1.65, vw: 12, vh: 7, sx: 0.23, sy: 0, sky: 3.05 }],
  ['offer', 0.24, {}],
  ['offer', 0.42, { n: 2, ya: -0.05, sky: 3.45 }],
  ['offer', 0.6, {}],
  ['offer', 0.8, { n: 3, ya: 0.1, sky: 3.8 }],
  ['offer', 1, {}],
  ['price', 0, { n: 0, ya: 0, h: 2.6, ty: 1.1, vw: 12, vh: 7, sx: 0, sy: 0.1, sky: 4 }],
  ['price', 1, {}],
  ['ask', 0, { sky: 4.35 }],
  ['ask', 1, { sky: 4.6 }],
  ['final', 0, { site: 1, pl: 0, phone: 1, ya: -0.1, h: 1.15, ty: 1.75, vw: 11.6, vh: 7, sx: 0.19, sy: 0, sky: 5 }],
];
export const narrow = [
  ['hero', 0, { ya: -0.12, h: 1.2, ty: 1.7, vw: 5.7, vh: 9.4, sx: 0, sy: 0.195, sky: 0 }],
  ['site', 0, { ya: 0.08, vw: 6.4, vh: 9, sx: -0.04, sy: 0.16, sky: 0.55, phone: 1 }],
  ['site', 0.24, { sky: 0.8 }],
  ['site', 0.44, { ya: -0.14, pl: 1, phone: 0, sky: 1, vw: 5.9, sx: 0 }],
  ['site', 0.62, {}],
  ['site', 0.8, { ya: 0.12, pl: 2 }],
  ['site', 1, {}],
  ['services', 0, { site: 0, phone: 0, ya: 0, h: 1.7, vw: 6, vh: 9, sx: 0, sy: 0.12, sky: 1.1 }],
  ['services', 1, {}],
  ...works({ site: 0, wr: 1, ya: 0, h: 1.4, ty: 1.6, vw: 5.6, vh: 9, sx: 0, sy: 0.2 }),
  ['film', 0, { wr: 0, film: 1, sky: 3, h: 1.25, ty: 1.25, vw: 10.5, vh: 14, sy: 0.06 }],
  ['film', 1, {}],
  ['offer', 0, { film: 0, n: 1, ya: 0.1, h: 1.2, ty: 1.65, vw: 7, vh: 8, sy: 0.15, sky: 3.05 }],
  ['offer', 0.24, {}],
  ['offer', 0.42, { n: 2, ya: -0.05, sky: 3.45 }],
  ['offer', 0.6, {}],
  ['offer', 0.8, { n: 3, ya: 0.1, sky: 3.8 }],
  ['offer', 1, {}],
  ['price', 0, { n: 0, ya: 0, h: 2.6, ty: 1.1, vw: 6, vh: 9, sy: 0.2, sky: 4 }],
  ['price', 1, {}],
  ['ask', 0, { sky: 4.35 }],
  ['ask', 1, { sky: 4.6 }],
  ['final', 0, { site: 1, pl: 0, phone: 1, h: 1.2, ty: 1.7, vw: 6.6, vh: 9.6, sx: -0.04, sy: 0.16, sky: 5 }],
];

// Yazı gölgesinin rengi, saate göre: şafak, öğle, ikindi, gece, tan, gün doğumu
// Kısa telefonlarda (yükseklik ≤ 760) ekranlar küçülür ve yukarı çekilir ki yazıya yer kalsın
export const SHORT = { vw: 1.16, vh: 1.16, sy: 0.05 };

export const VEIL = [[24, 18, 40], [4, 44, 92], [10, 30, 62], [3, 9, 24], [30, 18, 46], [8, 34, 62]];

// İç sayfaların açılış sahneleri (SeaScene.jsx). Her sayfa günün başka bir saatinde açılır.
// need: o sahnenin indirdiği dosyalar · poster: sahne açılana kadar duran boş deniz (public/deniz/ilk-*.webp)
// Giriş sahnesi: denizde yalnızca marka durur (solda), form sağdadır. Dar ekranda marka formun üstünde kalır.
const helm = { n: 1, h: 1.25, ty: 1.9, vw: 21.5, vh: 12.4, sx: -0.235, sy: -0.04, ya: -0.05 };
const helmM = { n: 1, h: 1.25, ty: 1.9, vw: 10.8, vh: 15, sy: 0.27, ya: -0.3 };
export const SCENES = {
  // Giriş: müşteri tan vaktinde, yönetici gece girer (yönetim panelinin gecesi) · 404: rakamlar yarı batık
  gate: { poster: 'iletisim', need: { skies: [4, 5], words: ['mark'] }, wide: { ...helm, sky: 4.5 }, narrow: { ...helmM, sky: 4.5 } },
  watch: { poster: 'film', need: { skies: [3], words: ['mark'] }, wide: { ...helm, sky: 3 }, narrow: { ...helmM, sky: 3 } },
  lost: { poster: 'film', need: { skies: [3], words: ['404'] }, wide: { n: 1, sky: 3, h: 1.1, ty: 1.6, vw: 11.4, vh: 6.8, sx: 0.2, ya: 0.1 }, narrow: { n: 1, sky: 3, h: 1.2, ty: 1.6, vw: 6.4, vh: 9.4, sy: 0.2 } },
};

// ─────────────────────────────────────────────────────────────────────────────
// İç sayfaların kaydırdıkça ilerleyen sahneleri (SeaStage.jsx).
// Satır: [bölüm (data-act), yer, değişen değerler]. Yer: 0–1 sabitlenen bölümde ilerleme;
// 'in' / 'out' metin bölümünün ekrana yerleştiği ve ekrandan çıkmaya başladığı an.
// n: `need.words` içindeki kaçıncı yazı (1'den başlar) · pg: filodaki ekran sayısı · tri/sf: üç format ve kampanya
// ─────────────────────────────────────────────────────────────────────────────
// Dikey film ekranı (5,9 × 10,3 birim, alt kenarı suyun 0,3 üstünde) üst çubukla yazıların arasındaki boşluğu doldurur.
// taken: yazıların alttan kapladığı yükseklik (piksel)
export const frameUp = (out, slim, taken) => {
  const W = window.innerWidth; const H = window.innerHeight;
  const top = slim ? 74 : 92; const low = H - taken - (slim ? 14 : 26);
  const px = Math.max(20, Math.min((low - top) / 10.4, (W * (slim ? 0.94 : 0.4)) / 6.1));
  const base = slim ? low - Math.max(0, (low - top - px * 10.4) / 2) : low;
  const cam = { h: 1.25, ty: 1.25, vw: W / px, vh: H / px, sx: slim ? 0 : 0.21, sy: 0.5 - (base - 0.95 * px) / H };
  Object.keys(cam).forEach((k) => { out[k] += (cam[k] - out[k]) * out.film; });
};
const rest = { site: 0, phone: 0, wr: 0, film: 0, n: 0, pg: 0, tri: 0, po: 0 };
const hold = (id) => [id, 'out', {}];
const calm = { ...rest, ya: 0, h: 2.2, ty: 1.4, vw: 12, vh: 7.2, sx: 0, sy: 0.05 };
const calmM = { ...calm, vw: 6, vh: 9, sy: 0.1 };
// Yanında metin olan nesne: masaüstünde sağda, telefonda üstte
const side = { ...rest, h: 1.2, ty: 1.7, vw: 11.8, vh: 7, sx: 0.215, sy: 0 };
const sideM = { ...rest, h: 1.2, ty: 1.7, vw: 6, vh: 9.4, sx: 0, sy: 0.2 };
// Bilgisayar ve telefon birlikte: ikisi de kadrajda kalsın
const pair = (s) => ({ site: 1, phone: 1, vw: s.vw * 1.06, sx: s.sx && s.sx - 0.028, ya: -0.1 });
const tour = (big) => Array.from({ length: 6 }, (_, i) => i).flatMap((i) => [
  ['isler', i / 6 + (i ? 0.04 : 0), { ...(i ? {} : big), w: i, sky: 1.2 + i * 0.16 }],
  ['isler', (i + 1) / 6 - 0.045, { ya: i % 2 ? -0.07 : 0.07 }],
]);
const four = (id, at, list) => list.flatMap((v, i) => [[id, i ? i / list.length + at : 0, v], [id, (i + 1) / list.length - at, {}]]);
const projects = (s, big, fleet, calmly) => [
  ['ust', 0, { ...s, wr: 1, w: 0, ya: 0.05, h: 1.5, sky: 1 }],
  ...tour({ ...s, ...big, wr: 1 }),
  ['fiyat', 'in', { ...rest, ...fleet, pg: 1, sky: 2.3 }],
  ['fiyat', 'out', { sky: 2.75 }],
  ...four('adimlar', 0.06, [{ ...s, pg: 0, site: 1, pl: 0, ya: 0.12, sx: -s.sx, sky: 3 }, { pl: 1, ya: -0.1, sky: 3.15 }, { pl: 2, phone: 1, vw: s.vw * 1.06, sx: -s.sx * 1.27, ya: 0.08, sky: 3.3 }]),
  ...four('sistemler', 0.05, [{ ...s, site: 1, pl: 3, ya: -0.12, sky: 3.7 }, { pl: 4, ya: 0.06, sky: 3.85 }, { pl: 5, ya: -0.08, sky: 4 }, { pl: 6, ya: 0.1, sky: 4.15 }]),
  ['sss', 'in', { ...calmly, sky: 4.45 }], hold('sss'),
  ['son', 0, { ...s, ...pair(s), pl: 2, sky: 5 }],
];
const film = (s, wide, reel, trio, calmly, form) => [
  ['ust', 0, { ...rest, ...wide, film: 1, sky: 3 }],
  ['filmler', 0, { ya: 0.05, ...reel }], ['filmler', 1, { ya: -0.05 }],
  ...four('formatlar', 0.05, [{ ...rest, ...trio, tri: 1, sf: 0, ya: 0.12, sky: 3.6 }, { sf: 1, ya: -0.06 }, { sf: 2, ya: 0.1 }, { sf: 3, ya: -0.04, sky: 3.9 }]),
  ['paketler', 'in', { ...s, n: 2, ya: 0.05, sky: 4 }], hold('paketler'),
  ['dahil', 'in', { ...calmly, sky: 4.1 }], hold('dahil'),
  ['fark', 'in', { sky: 4.15 }], hold('fark'),
  ['surec', 'in', { sky: 4.2 }], hold('surec'),
  ['marka', 'in', { sky: 4.3 }], hold('marka'),
  ['sss', 'in', { sky: 4.5 }], hold('sss'),
  ['brief', 'in', { ...rest, ...form, film: 1, sky: 4.9 }], hold('brief'),
];
const about = (s, mark, face) => [
  ['ust', 0, { ...rest, ...mark, n: 1, sky: 5 }],
  ['neden', 0, { ...s, n: 1, vw: s.vw * 1.42, vh: s.vh * 1.42, ya: 0.45, sky: 4.8 }], ['neden', 0.4, {}], ['neden', 0.6, { ya: -0.36, sky: 4.5 }], ['neden', 1, {}],
  ...four('sozler', 0.05, [{ ...s, n: 2, ya: 0.08, sky: 4.3 }, { n: 3, sky: 4.1 }, { ...pair(s), n: 4, pl: 0, ya: -0.06, sky: 3.8 }, { ...s, n: 5, ya: 0.06, sky: 3.5 }]),
  // Kurucu: gece; ışık fotoğraftan ve kıvılcımlardan gelir
  ['kurucu', 0, { ...s, ...face, n: 6, po: 1, ya: 0.12, sky: 3 }], ['kurucu', 1, { ya: -0.08 }],
  ['son', 0, { ...s, ...pair(s), n: 6, sky: 1 }],
];
// Rehberler: açılış, her metin bölümü için bir sahne, sonra sakin deniz ve kapanış
const guide = (s, calmly, first, blocks) => [
  ['ust', 0, { ...s, ...first, sky: 0.7 }],
  ...blocks.flatMap((v, i) => [[`b${i}`, 'in', { ...s, ...v, ya: i % 2 ? -0.08 : 0.1, sky: 1 + i * (2 / blocks.length) }], hold(`b${i}`)]),
  ['kalan', 'in', { ...calmly, sky: 3.6 }], ['kalan', 'out', { sky: 4.4 }],
  ['son', 0, { ...s, ...pair(s), pl: 0, sky: 5 }],
];
const wideFilm = { h: 1.25, ty: 1.25, vw: 14.2, vh: 9.8, sy: -0.115, sx: 0, ya: 0 };
const wideFilmM = { h: 1.25, ty: 1.25, vw: 10.5, vh: 14, sy: 0.13, sx: 0, ya: 0 };
const both = (f, w, n) => ({ wide: f(...w), narrow: f(...n) });
const fleetW = { h: 3.5, ty: 1.5, vw: 15, vh: 10, sx: 0.23, sy: 0.2, ya: 0.06 };
const fleetM = { h: 3, ty: 1.6, vw: 8.6, vh: 12, sx: 0, sy: 0.24, ya: 0.04 };
const day = [0, 1, 2, 3, 4, 5];
const GUIDES = {
  price: { words: ['₺7.500', '$150', '5'], need: { fleet: true, draws: ['site', 'booking', 'panel'] }, first: (tr) => ({ n: tr ? 1 : 2 }), blocks: [{ pg: 8, big: 1 }, { site: 1, pl: 1 }, { pg: 1, big: 1 }, { pg: 3, big: 1 }, { site: 1, pl: 2 }, { site: 1, pl: 0 }, { n: 3 }] },
  hotel: { words: ['%15', '15%'], need: { draws: ['site', 'booking', 'grid', 'panel'] }, first: (tr, s) => ({ ...pair(s), pl: 0 }), blocks: [{ n: 1 }, { site: 1, pl: 1 }, { site: 1, pl: 2 }, { site: 1, pl: 3 }] },
  villa: { words: ['4', '7464', '%15', '15%'], need: { works: true, draws: ['booking'] }, first: () => ({ wr: 1, w: 1 }), blocks: [{ wr: 1, w: 2 }, { site: 1, pl: 0 }, { n: 2 }, { n: 3 }] },
  local: { words: ['3'], need: { works: true, draws: ['site'] }, first: () => ({ wr: 1, w: 4 }), blocks: [{ n: 1 }, { phone: 1 }, { wr: 1, w: 5 }] },
  antalya: { words: ['48', '3'], need: { works: true, fleet: true, draws: ['site'] }, first: () => ({ wr: 1, w: 1 }), blocks: [{ pg: 5, big: 1 }, { n: 2 }, { n: 1 }, { wr: 1, w: 2 }] },
  film: { words: ['15', '30', '60'], need: { draws: ['site'] }, first: () => ({ n: 2 }), blocks: [{ n: 1 }, { n: 2 }, { site: 1, pl: 0 }, { n: 3 }, { site: 1, pl: 1 }] },
};
const guideStage = (id, tr) => {
  const g = GUIDES[id];
  const make = (s, calmly, fleet) => guide(s, calmly, g.first(tr, s), g.blocks.map(({ big, ...v }) => {
    const n = v.n && g.words[v.n - 1] === '%15' && !tr ? { n: v.n + 1 } : {};
    // Telefon tek başınaysa kadrajın ortasına gelir (denizde 2.2 birim sağda durur)
    const alone = v.phone && !v.site ? { sx: s.sx - 2.2 / s.vw } : {};
    return { ...v, ...n, ...alone, ...(big ? fleet : {}) };
  }));
  return { poster: 'rehber', need: { skies: day, sector: 'otel', words: g.words, ...g.need }, wide: make(side, calm, fleetW), narrow: make(sideM, calmM, fleetM) };
};
export const stage = (id, locale) => {
  const tr = locale === 'tr';
  // Rehberler 'rehber:' önekiyle gelir: rehber adı bir sayfa sahnesiyle (ör. film) çakışmasın
  if (id.startsWith('rehber:')) return guideStage(id.slice(7), tr);
  return {
    projects: { poster: 'projeler', need: { skies: [1, 2, 3, 4, 5], works: true, sector: 'otel', fleet: true, draws: ['wire', 'board', 'site', 'grid', 'booking', 'shop', 'panel'] }, ...both(projects, [side, { h: 1.15, ty: 1.6, vw: 11.6, vh: 7.3, sx: 0.02, sy: 0.12 }, fleetW, calm], [sideM, { h: 1.3, ty: 1.5, vw: 5.7, vh: 9 }, fleetM, calmM]) },
    film: {
      poster: 'film', need: { skies: [3, 4, 5], film: true, tall: true, words: ['15', '30', '60'], trio: ['hero', 'poster', 'table', 'shelf'] },
      ...both(film, [side, wideFilm, { vw: 18.4, vh: 12.6, sy: 0.035 }, { h: 1.3, ty: 1.5, vw: 12.2, vh: 7.6, sx: -0.05, sy: 0.06 }, calm, { h: 1.4, ty: 2, vw: 24, vh: 14, sx: 0.24, sy: 0.02, ya: 0.06 }], [sideM, wideFilmM, { vw: 10.5, vh: 16, sy: 0.2 }, { h: 1.3, ty: 1.5, vw: 11.4, vh: 13, sx: -0.09, sy: 0.17 }, calmM, { h: 1.4, ty: 2, vw: 11.4, vh: 16, sy: 0.26 }]),
    },
    about: { poster: 'studyo', need: { skies: [5, 4, 3, 2, 1], sector: 'otel', draws: ['site'], words: ['mark', tr ? '₺7.500' : '$150', '48', null, 'AI', null] }, ...both(about, [side, { h: 1.05, ty: 1.35, vw: 11.6, vh: 7.5, sy: 0.09, sx: 0.01, ya: 0.04 }, { sy: -0.012 }], [sideM, { h: 1.1, ty: 1.4, vw: 10.2, vh: 10, sy: 0.12, sx: 0, ya: 0.04 }, { vw: 5.3, sy: 0.164 }]) },
    contact: {
      poster: 'iletisim', need: { skies: [5, 4], sector: 'otel', film: true },
      ...both((s, calmly) => [['form', 0, { ...s, ...pair(s), sky: 5 }], ['form', 1, { ya: 0.08, sky: 4.8 }], ['sirket', 'in', { ...calmly, sky: 4.6 }]], [side, calm], [sideM, calmM]),
    },
  }[id];
};
