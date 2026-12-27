import * as THREE from 'three';
import i18n from '../../../i18n';
import { references } from '../../../data/references';

// ─────────────────────────────────────────────────────────────────────────────
// Ana sayfanın tek 3D objesi: bir dizüstü bilgisayar.
//
// Sayfa kaydıkça bilgisayar aynı kalır, EKRANI değişir:
//   0        hero      → yayındaki site
//   1 … 5    hikâye    → fikir · iskelet · tasarım · kod · yayın
//   6 … 6+n  referans  → her referans projenin görseli
//   son      kapanış   → "sıradaki site sizinki"
// Yuvanın `data-stage-value` değeri hangi ekranın açılacağını ve bilgisayarın
// hangi açıdan duracağını söyler. Ekranlar 2B tuvale çizilip doku olarak basılır.
// ─────────────────────────────────────────────────────────────────────────────

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { const x = clamp01(t); return x * x * (3 - 2 * x); };

export const STAGE = { hero: 0, story: 1, refs: 6, final: 6 + references.length };

// ── Ekran çizimleri (mantıksal boyut 1280×800) ──────────────────────────────
const SW = 1280;
const SH = 800;
const F = {
  d: (w, s) => `italic ${w} ${s}px Outfit, system-ui, sans-serif`,
  b: (w, s) => `${w} ${s}px "Plus Jakarta Sans", system-ui, sans-serif`,
  m: (s) => `500 ${s}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`,
};
const box = (c, x, y, w, h, r, fill, stroke, lw = 2) => {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
const text = (c, s, x, y, font, fill, align = 'left') => {
  c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.fillText(s, x, y);
};
const grad = (c, x0, y0, x1, y1, stops) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
};
const dot = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };

// Tarayıcı çerçevesi: üstte adres çubuğu, altında 1280×736'lık sayfa alanı
const BODY_H = SH - 64;
const chrome = (c, url, body) => {
  c.fillStyle = '#16161c';
  c.fillRect(0, 0, SW, 64);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => dot(c, 30 + i * 24, 32, 7, col));
  box(c, 340, 14, 600, 36, 18, '#0b0b0f');
  dot(c, 366, 32, 5, '#28c840');
  text(c, url, 384, 38, F.b(600, 17), '#c9c9d4');
  c.save();
  c.beginPath(); c.rect(0, 64, SW, BODY_H); c.clip();
  c.translate(0, 64);
  body();
  c.restore();
};

// Hikâyedeki örnek site (aydınlık tema; koyu sayfada ekran parlasın diye)
const site = (c, P, tr) => {
  c.fillStyle = '#f5f4ef';
  c.fillRect(0, 0, SW, SH);
  // menü
  dot(c, 76, 42, 13, grad(c, 63, 29, 89, 55, [P.cyan, P.indigo]));
  text(c, tr ? 'markanız' : 'yourbrand', 98, 51, F.d(900, 27), '#0b0b10');
  (tr ? ['Hizmetler', 'Hakkımızda', 'Referanslar'] : ['Services', 'About', 'Work']).forEach((m, i) => text(c, m, 650 + i * 132, 49, F.b(600, 17), '#55555f'));
  box(c, 1060, 21, 156, 44, 22, '#0b0b10');
  text(c, tr ? 'İletişim' : 'Contact', 1138, 49, F.b(700, 16), '#ffffff', 'center');
  // hero
  text(c, tr ? 'YENİ WEB SİTENİZ' : 'YOUR NEW WEBSITE', 66, 160, F.b(800, 15), P.indigo);
  text(c, tr ? 'Markanız,' : 'Your brand,', 62, 262, F.d(900, 88), '#0b0b10');
  text(c, tr ? 'en iyi hâliyle.' : 'at its best.', 62, 350, F.d(900, 88), grad(c, 62, 0, 600, 0, [P.indigo, P.violet]));
  text(c, tr ? 'Hızlı açılan, telefonda kusursuz çalışan' : 'Fast to load, flawless on mobile', 66, 404, F.b(500, 22), '#5b5b66');
  text(c, tr ? 've müşteri getiren bir web sitesi.' : 'and built to bring you customers.', 66, 436, F.b(500, 22), '#5b5b66');
  box(c, 64, 474, 220, 60, 16, grad(c, 64, 0, 284, 0, [P.indigo, P.violet]));
  text(c, tr ? 'Teklif al' : 'Get a quote', 174, 511, F.b(800, 18), '#ffffff', 'center');
  box(c, 300, 474, 200, 60, 16, null, '#0b0b10', 2);
  text(c, tr ? 'Projeler' : 'Projects', 400, 511, F.b(800, 18), '#0b0b10', 'center');
  // görsel kartı
  box(c, 700, 116, 516, 418, 34, grad(c, 700, 116, 1216, 534, [P.cyan, P.indigo, P.violet]));
  c.save();
  box(c, 700, 116, 516, 418, 34);
  c.clip();
  dot(c, 1130, 190, 150, 'rgba(255,255,255,0.16)');
  dot(c, 800, 520, 190, 'rgba(255,255,255,0.10)');
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
  [90, 140, 190].forEach((r) => { c.beginPath(); c.arc(958, 325, r, 0, Math.PI * 2); c.stroke(); });
  dot(c, 958, 325, 46, '#ffffff');
  c.restore();
  box(c, 730, 398, 230, 108, 20, 'rgba(255,255,255,0.94)');
  dot(c, 764, 436, 14, P.cyan);
  box(c, 790, 427, 130, 12, 6, '#0b0b10');
  box(c, 750, 464, 180, 10, 5, '#c9c8c0');
  box(c, 750, 482, 120, 10, 5, '#dddcd5');
  box(c, 1046, 142, 146, 54, 18, '#0b0b10');
  text(c, '+%38', 1119, 177, F.d(900, 24), '#ffffff', 'center');
  // kartlar
  const titles = tr ? ['Tasarım', 'Yazılım', 'SEO ve GEO'] : ['Design', 'Development', 'SEO & GEO'];
  [P.cyan, P.indigo, P.violet].forEach((col, i) => {
    const x = 64 + i * 396;
    box(c, x, 584, 360, 190, 24, '#ffffff', '#e4e2da', 1.5);
    dot(c, x + 46, 632, 20, col);
    text(c, titles[i], x + 80, 640, F.b(800, 22), '#0b0b10');
    box(c, x + 28, 676, 290, 11, 5.5, '#d6d5cd');
    box(c, x + 28, 700, 220, 11, 5.5, '#e4e3dc');
  });
};

const SCREENS = {
  // 1 — Fikir: ilk görüşme, notlar
  idea(c, P, tr) {
    c.fillStyle = '#0c0c12';
    c.fillRect(0, 0, SW, SH);
    for (let x = 40; x < SW; x += 40) for (let y = 40; y < SH; y += 40) dot(c, x, y, 1.4, 'rgba(255,255,255,0.07)');
    text(c, tr ? 'İLK GÖRÜŞME' : 'FIRST CALL', 92, 98, F.b(800, 16), P.cyan);
    const bubble = (x, y, w, fill, col, lines) => {
      box(c, x, y, w, 112, 30, fill);
      lines.forEach((l, i) => text(c, l, x + 34, y + 48 + i * 34, F.b(600, 24), col));
    };
    bubble(90, 140, 560, '#1c1c26', '#ececf3', tr ? ['İşimizi anlatan, bize müşteri', 'getiren bir site istiyoruz.'] : ['We want a site that explains', 'what we do and brings customers.']);
    bubble(250, 288, 460, grad(c, 250, 0, 710, 0, [P.indigo, P.violet]), '#ffffff', tr ? ['Kime satıyorsunuz?', 'Sizi farklı kılan ne?'] : ['Who do you sell to?', 'What sets you apart?']);
    bubble(90, 436, 560, '#1c1c26', '#ececf3', tr ? ['Telefonda da güzel görünsün,', 'sade olsun, güven versin.'] : ['It should look great on mobile,', 'stay simple and build trust.']);
    box(c, 580, 590, 130, 62, 31, grad(c, 580, 0, 710, 0, [P.indigo, P.violet]));
    [0, 1, 2].forEach((i) => dot(c, 620 + i * 25, 621, 6.5, `rgba(255,255,255,${0.45 + i * 0.25})`));
    // yapışkan notlar
    const notes = tr ? ['Hedef', 'Kitle', 'Fark'] : ['Goal', 'Audience', 'Edge'];
    [P.cyan, P.indigo, P.violet].forEach((col, i) => {
      c.save();
      c.translate(990, 210 + i * 200);
      c.rotate([-0.05, 0.04, -0.03][i]);
      box(c, -190, -80, 380, 160, 22, `${col}26`, `${col}aa`, 2);
      text(c, notes[i], -160, -24, F.d(900, 34), col);
      box(c, -160, 4, 300, 10, 5, 'rgba(255,255,255,0.28)');
      box(c, -160, 30, 220, 10, 5, 'rgba(255,255,255,0.16)');
      c.restore();
    });
  },

  // 2 — İskelet: aynı sayfanın tel çerçevesi
  wire(c, P, tr) {
    c.fillStyle = '#0b0d1a';
    c.fillRect(0, 0, SW, SH);
    c.strokeStyle = 'rgba(92,115,255,0.11)'; c.lineWidth = 1;
    for (let x = 0; x <= SW; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, SH); c.stroke(); }
    for (let y = 0; y <= SH; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(SW, y); c.stroke(); }
    const S = 'rgba(200,208,255,0.8)';
    const fill = 'rgba(200,208,255,0.2)';
    const cross = (x, y, w, h) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.strokeStyle = 'rgba(200,208,255,0.3)'; c.lineWidth = 1.5; c.stroke(); };
    c.setLineDash([9, 7]);
    c.beginPath(); c.arc(76, 42, 13, 0, Math.PI * 2); c.strokeStyle = S; c.lineWidth = 2; c.stroke();
    box(c, 1060, 21, 156, 44, 22, null, S);
    box(c, 64, 474, 220, 60, 16, null, S);
    box(c, 300, 474, 200, 60, 16, null, S);
    box(c, 700, 116, 516, 418, 34, null, S);
    [0, 1, 2].forEach((i) => box(c, 64 + i * 396, 584, 360, 190, 24, null, S));
    c.setLineDash([]);
    cross(700, 116, 516, 418);
    box(c, 100, 34, 110, 14, 7, fill);
    [0, 1, 2].forEach((i) => box(c, 650 + i * 132, 36, 90, 12, 6, fill));
    box(c, 64, 200, 400, 64, 10, fill);
    box(c, 64, 286, 540, 64, 10, fill);
    box(c, 66, 392, 430, 14, 7, fill);
    box(c, 66, 422, 350, 14, 7, fill);
    [0, 1, 2].forEach((i) => {
      const x = 64 + i * 396;
      c.beginPath(); c.arc(x + 46, 632, 20, 0, Math.PI * 2); c.strokeStyle = S; c.lineWidth = 2; c.stroke();
      box(c, x + 80, 624, 150, 16, 8, fill);
      box(c, x + 28, 676, 290, 11, 5.5, fill);
      box(c, x + 28, 700, 220, 11, 5.5, fill);
    });
    // açıklama etiketleri
    const tag = (label, x, y) => {
      c.font = F.m(15);
      const w = c.measureText(label).width + 20;
      box(c, x, y, w, 28, 6, P.cyan);
      text(c, label, x + 10, y + 20, F.m(15), '#04121a');
    };
    tag(tr ? 'menü' : 'nav', 250, 28);
    tag(tr ? 'başlık' : 'headline', 480, 178);
    tag(tr ? 'çağrı butonu' : 'call to action', 64, 546);
    tag(tr ? 'görsel' : 'image', 1130, 100);
    tag(tr ? 'hizmetler' : 'services', 1140, 566);
  },

  // 3 — Tasarım: iskelet markaya bürünür
  design(c, P, tr) {
    site(c, P, tr);
    c.strokeStyle = P.cyan; c.lineWidth = 2.5;
    c.strokeRect(54, 278, 590, 92);
    [[54, 278], [644, 278], [54, 370], [644, 370]].forEach(([x, y]) => { c.fillStyle = '#ffffff'; c.fillRect(x - 6, y - 6, 12, 12); c.strokeRect(x - 6, y - 6, 12, 12); });
    box(c, 54, 244, 190, 28, 6, P.cyan);
    text(c, 'H1 · Outfit Black', 64, 264, F.m(15), '#04121a');
    // imleç
    c.save();
    c.translate(668, 384);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.lineTo(9, 26); c.lineTo(16, 41); c.lineTo(22, 38); c.lineTo(15, 24); c.lineTo(27, 23); c.closePath();
    c.fillStyle = '#0b0b10'; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
    c.restore();
    // renk paleti
    box(c, 936, 618, 300, 150, 22, '#0b0b10');
    text(c, tr ? 'Marka renkleri' : 'Brand colours', 962, 660, F.b(700, 18), '#ffffff');
    [P.cyan, P.indigo, P.violet, '#f5f4ef'].forEach((col, i) => { dot(c, 984 + i * 62, 714, 22, col); });
    c.beginPath(); c.arc(1046, 714, 28, 0, Math.PI * 2); c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
  },

  // 4 — Kod
  code(c, P, tr) {
    c.fillStyle = '#0b0d14';
    c.fillRect(0, 0, SW, SH);
    c.fillStyle = '#0e1019';
    c.fillRect(0, 0, 236, SH);
    c.fillRect(0, 0, SW, 52);
    box(c, 236, 0, 170, 52, 0, '#0b0d14');
    c.fillStyle = P.cyan; c.fillRect(236, 0, 170, 3);
    text(c, 'Hero.jsx', 262, 33, F.m(16), '#e6e6ef');
    text(c, 'site.css', 432, 33, F.m(16), '#6d7390');
    text(c, 'seo.json', 560, 33, F.m(16), '#6d7390');
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => dot(c, 28 + i * 22, 26, 6.5, col));
    const tree = [['src', 0], ['components', 1], ['Hero.jsx', 2, 1], ['Nav.jsx', 2], ['Cards.jsx', 2], ['pages', 1], ['styles', 1], ['public', 0], ['sitemap.xml', 1], ['llms.txt', 1]];
    tree.forEach(([name, depth, active], i) => {
      const y = 96 + i * 34;
      if (active) box(c, 10, y - 22, 216, 32, 8, 'rgba(92,115,255,0.22)');
      text(c, name, 26 + depth * 20, y, F.m(16), active ? '#ffffff' : depth === 0 ? '#aab0c8' : '#6d7390');
    });
    const K = P.violet; const T = P.cyan; const A = '#ffcb6b'; const Sg = '#c3e88d'; const X = '#e6e6ef'; const Pn = '#8b90a8'; const Fn = '#82aaff';
    const h1 = tr ? ['Markanız, ', 'en iyi hâliyle.'] : ['Your brand, ', 'at its best.'];
    const lines = [
      [['export default function ', K], ['Hero', Fn], ['() {', Pn]],
      [['  return ', K], ['(', Pn]],
      [['    <', Pn], ['section', T], [' className', A], ['=', Pn], ['"hero"', Sg], ['>', Pn]],
      [['      <', Pn], ['h1', T], ['>', Pn], [h1[0], X], ['<', Pn], ['span', T], ['>', Pn], [h1[1], X], ['</', Pn], ['span', T], ['></', Pn], ['h1', T], ['>', Pn]],
      [['      <', Pn], ['p', T], ['>', Pn], [tr ? 'Hızlı, mobil uyumlu, müşteri getiren site.' : 'Fast, mobile-ready, built to convert.', X], ['</', Pn], ['p', T], ['>', Pn]],
      [['      <', Pn], ['Button', T], [' href', A], ['=', Pn], [tr ? '"/iletisim"' : '"/contact"', Sg], ['>', Pn], [tr ? 'Teklif al' : 'Get a quote', X], ['</', Pn], ['Button', T], ['>', Pn]],
      [['      <', Pn], ['Image', T], [' src', A], ['=', Pn], ['"/hero.webp"', Sg], [' loading', A], ['=', Pn], ['"eager"', Sg], [' />', Pn]],
      [['    </', Pn], ['section', T], ['>', Pn]],
      [['  );', Pn]],
      [['}', Pn]],
      [],
      [[tr ? '// SEO + GEO: arama motorları ve yapay zekâ için' : '// SEO + GEO: for search engines and AI assistants', '#5c6380']],
      [['export const ', K], ['meta', Fn], [' = {', Pn]],
      [['  title', A], [': ', Pn], [tr ? '"Markanız | Resmî site"' : '"Your brand | Official site"', Sg], [',', Pn]],
      [['  schema', A], [': ', Pn], ['"LocalBusiness"', Sg], [',', Pn]],
      [['};', Pn]],
    ];
    lines.forEach((tokens, i) => {
      const y = 104 + i * 40;
      if (i === 3) { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(236, y - 28, SW - 236, 40); }
      text(c, String(i + 1), 290, y, F.m(18), i === 3 ? '#aab0c8' : '#3d4258', 'right');
      let x = 316;
      tokens.forEach(([s, col]) => { text(c, s, x, y, F.m(21), col); x += c.measureText(s).width; });
      if (i === 3) { c.fillStyle = P.cyan; c.fillRect(x + 3, y - 22, 3, 28); }
    });
    c.fillStyle = P.indigo;
    c.fillRect(0, SH - 38, SW, 38);
    text(c, tr ? '✓ derleme 1,2 sn' : '✓ build 1.2 s', 24, SH - 13, F.m(16), '#ffffff');
    text(c, 'Lighthouse 100', SW - 24, SH - 13, F.m(16), '#ffffff', 'right');
  },

  // 5 (ve hero) — Yayın: aynı site tarayıcıda, kendi alan adında
  live(c, P, tr) {
    chrome(c, tr ? 'siteniz.com' : 'yoursite.com', () => {
      site(c, P, tr);
      box(c, 962, 644, 268, 62, 31, '#0b0b10');
      dot(c, 996, 675, 8, '#28c840');
      text(c, tr ? 'Yayında · 0,8 sn' : 'Live · 0.8 s', 1018, 682, F.b(800, 19), '#ffffff');
    });
  },

  // Referans projesi
  ref(c, P, tr, item, img) {
    const lang = tr ? 'tr' : 'en';
    const host = item.url ? item.url.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : item.name;
    chrome(c, host, () => {
      c.fillStyle = '#0b0b10';
      c.fillRect(0, 0, SW, BODY_H);
      if (img) {
        // Görselin kullanılacak bölgesi (crop: [x, y, en, boy] 0–1) ekranı kaplayacak şekilde çizilir
        const [fx, fy, fw, fh] = item.crop || [0, 0, 1, 1];
        let sx = fx * img.width; let sy = fy * img.height; let sw = fw * img.width; let sh = fh * img.height;
        const target = SW / BODY_H;
        if (sw / sh > target) { const nw = sh * target; sx += (sw - nw) / 2; sw = nw; } else { const nh = sw / target; sy += (sh - nh) * (item.crop ? 0 : 0.45); sh = nh; }
        c.drawImage(img, sx, sy, sw, sh, 0, 0, SW, BODY_H);
      }
      if (item.crop && img) return;
      // Düz fotoğraf: üstüne sitenin açılış bölümü giydirilir
      c.fillStyle = grad(c, 0, 0, 900, 0, ['rgba(6,6,10,0.92)', 'rgba(6,6,10,0.55)', 'rgba(6,6,10,0)']);
      c.fillRect(0, 0, SW, BODY_H);
      text(c, item.name, 64, 62, F.d(900, 28), '#ffffff');
      [0, 1, 2].forEach((i) => box(c, 900 + i * 110, 46, 76, 10, 5, 'rgba(255,255,255,0.55)'));
      c.font = F.b(800, 15);
      const sector = item.sector[lang].toUpperCase();
      box(c, 64, 296, c.measureText(sector).width + 36, 38, 19, 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0.35)', 1.5);
      text(c, sector, 82, 321, F.b(800, 15), '#ffffff');
      text(c, item.name, 60, 428, F.d(900, 82), '#ffffff');
      text(c, item.scope[lang], 64, 478, F.b(500, 25), 'rgba(255,255,255,0.8)');
      box(c, 64, 518, 210, 60, 16, '#ffffff');
      text(c, tr ? 'Keşfet' : 'Explore', 169, 555, F.b(800, 18), '#0b0b10', 'center');
    });
  },

  // Kapanış
  next(c, P, tr) {
    chrome(c, tr ? 'siteniz.com' : 'yoursite.com', () => {
      c.fillStyle = '#0b0b10';
      c.fillRect(0, 0, SW, BODY_H);
      c.setLineDash([14, 12]);
      box(c, 56, 48, SW - 112, BODY_H - 96, 40, 'rgba(255,255,255,0.02)', `${P.cyan}99`, 2.5);
      c.setLineDash([]);
      dot(c, 640, 250, 58, grad(c, 582, 192, 698, 308, [P.cyan, P.indigo, P.violet]));
      c.fillStyle = '#ffffff';
      c.fillRect(616, 245, 48, 10); c.fillRect(635, 226, 10, 48);
      text(c, tr ? 'Sıradaki site sizinki.' : 'The next site is yours.', 640, 420, F.d(900, 76), '#ffffff', 'center');
      text(c, tr ? 'Ana sayfa tasarımı ücretsiz.' : 'The homepage design is free.', 640, 474, F.b(500, 26), 'rgba(255,255,255,0.65)', 'center');
    });
  },
};

// ── Geometri yardımcıları ───────────────────────────────────────────────────
const roundedRect = (w, h, r) => {
  const s = new THREE.Shape();
  const x = -w / 2; const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
// Kenarları yumuşatılmış levha: XY düzleminde w×h, Z yönünde t kalınlık
const slab = (w, h, t, r, bevel) => {
  const geo = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, r), {
    depth: t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 18,
  });
  geo.center();
  return geo;
};

const SCREEN_VERT = /* glsl */`
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const SCREEN_FRAG = /* glsl */`
uniform sampler2D uA; uniform sampler2D uB;
uniform float uMix; uniform float uOn; uniform vec3 uTint;
varying vec2 vUv;
void main(){
  vec2 uv=vUv;
  // yeni ekran yukarıdan aşağı taranarak açılır
  float e=1.0-uv.y;
  float k=smoothstep(e,e+0.22,uMix*1.22);
  vec3 col=mix(texture2D(uA,uv).rgb,texture2D(uB,uv).rgb,k);
  col+=uTint*k*(1.0-k)*1.4;
  col+=smoothstep(0.62,1.15,uv.x*0.55+uv.y*0.75)*0.022; // cam parlaması
  col*=uOn;
  vec2 p=(uv-0.5)*vec2(1.6,1.0);
  float r=0.02;
  float d=length(max(abs(p)-vec2(0.8,0.5)+r,0.0))-r;
  gl_FragColor=vec4(col,1.0-smoothstep(-0.002,0.002,d));
  #include <colorspace_fragment>
}`;

// ── Dizüstü bilgisayar ──────────────────────────────────────────────────────
const W = 3.2; // gövde eni
const D = 2.15; // gövde derinliği
const BT = 0.085; // gövde kalınlığı
const LH = 2.1; // kapak yüksekliği
const LT = 0.045; // kapak kalınlığı

// Her ekran için duruş: [sapma, eğim, kapak açısı°, ölçek]
const POSES = [
  [-0.5, 0.3, 108, 1], // hero
  [-0.55, 0.44, 100, 0.96], // fikir
  [-0.3, 0.34, 104, 1], // iskelet
  [0, 0.2, 100, 1.08], // tasarım
  [0.3, 0.26, 104, 1.04], // kod
  [-0.14, 0.22, 106, 1], // yayın
  ...references.map((_, i) => [-0.2 + (i % 2 ? 0.1 : -0.1), 0.2, 104, 1.04]),
  [0, 0.24, 104, 1], // kapanış
];

export const createLaptop = (ctx) => {
  const { colors, dark, isSmall, track, glowTex, blending } = ctx;
  const P = { cyan: `#${colors.cyan.getHexString()}`, indigo: `#${colors.indigo.getHexString()}`, violet: `#${colors.violet.getHexString()}` };
  const group = new THREE.Group();
  const rig = new THREE.Group();
  const model = new THREE.Group();
  model.position.set(0, -0.72, 0.1);
  rig.add(model);
  group.add(rig);
  let disposed = false;
  track({ dispose: () => { disposed = true; } });

  // ── Ekran dokuları
  const scale = isSmall ? 0.75 : 1;
  const makeScreen = (draw) => {
    const canvas = document.createElement('canvas');
    canvas.width = SW * scale; canvas.height = SH * scale;
    const c = canvas.getContext('2d');
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const paint = () => {
      const tr = String(i18n.language || 'tr').startsWith('tr');
      c.setTransform(scale, 0, 0, scale, 0, 0);
      c.clearRect(0, 0, SW, SH);
      c.setLineDash([]);
      draw(c, P, tr);
      tex.needsUpdate = true;
    };
    paint();
    return { tex, paint };
  };
  const live = makeScreen(SCREENS.live);
  const screens = [
    live,
    makeScreen(SCREENS.idea), makeScreen(SCREENS.wire), makeScreen(SCREENS.design), makeScreen(SCREENS.code), live,
    ...references.map((item) => {
      let img = null;
      const s = makeScreen((c, p, tr) => SCREENS.ref(c, p, tr, item, img));
      const el = new Image();
      el.onload = () => { if (!disposed) { img = el; s.paint(); } };
      el.src = item.image;
      return s;
    }),
    makeScreen(SCREENS.next),
  ];
  const repaint = () => { if (!disposed) screens.forEach((s) => s.paint()); };
  // Yazı tipleri sonradan yüklenirse ekranlar yeniden çizilir
  if (document.fonts?.load) {
    Promise.all([document.fonts.load('italic 900 40px Outfit'), document.fonts.load('600 20px "Plus Jakarta Sans"'), document.fonts.load('800 20px "Plus Jakarta Sans"')]).then(repaint).catch(() => {});
  }
  i18n.on('languageChanged', repaint);
  track({ dispose: () => i18n.off('languageChanged', repaint) });

  // ── Malzemeler
  const alu = track(new THREE.MeshStandardMaterial({ color: dark ? 0xb4b8c2 : 0xc9ccd3, metalness: 1, roughness: 0.3, envMapIntensity: 1.15 }));
  const aluPad = track(new THREE.MeshStandardMaterial({ color: dark ? 0xa4a8b3 : 0xbcbfc7, metalness: 1, roughness: 0.2, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const wellMat = track(new THREE.MeshStandardMaterial({ color: 0x060608, metalness: 0.2, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const padEdge = track(new THREE.MeshStandardMaterial({ color: 0x6f737d, metalness: 1, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  const keyMat = track(new THREE.MeshStandardMaterial({ color: 0x18181d, metalness: 0.1, roughness: 0.5 }));
  const glassMat = track(new THREE.MeshStandardMaterial({ color: 0x040405, metalness: 0.3, roughness: 0.08, envMapIntensity: 1.4 }));
  const darkMetal = track(new THREE.MeshStandardMaterial({ color: 0x141418, metalness: 0.8, roughness: 0.35 }));
  const mirror = track(new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.06, envMapIntensity: 1.6 }));

  // ── Gövde
  const baseGeo = track(slab(W, D, BT, 0.16, 0.014));
  baseGeo.rotateX(-Math.PI / 2);
  const base = new THREE.Mesh(baseGeo, alu);
  base.position.y = -BT / 2;
  model.add(base);

  const flat = (w, h, r, mat, z, y = 0.0006) => {
    const geo = track(new THREE.ShapeGeometry(roundedRect(w, h, r), 12));
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, y, z);
    model.add(m);
    return m;
  };
  const wellD = 1.06;
  const wellZ = -0.42;
  flat(2.76, wellD, 0.05, wellMat, wellZ);
  flat(1.236, 0.716, 0.056, padEdge, 0.63, 0.0004);
  flat(1.22, 0.7, 0.05, aluPad, 0.63, 0.0009);

  // Klavye: satır satır tuşlar (birim genişlikler)
  const rows = [
    { h: 0.09, keys: Array(14).fill(1) },
    { h: 0.155, keys: [...Array(13).fill(1), 1.5] },
    { h: 0.155, keys: [1.5, ...Array(13).fill(1)] },
    { h: 0.155, keys: [1.8, ...Array(11).fill(1), 1.8] },
    { h: 0.155, keys: [2.3, ...Array(10).fill(1), 2.3] },
    { h: 0.155, keys: [1, 1, 1, 1.3, 5.6, 1.3, 1, 1, 1, 1] },
  ];
  const keyW = 2.66; const gap = 0.022;
  const keyGeo = track(new THREE.BoxGeometry(1, 1, 1));
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, rows.reduce((n, r) => n + r.keys.length, 0));
  const m4 = new THREE.Matrix4();
  let ki = 0;
  let z = wellZ - (rows.reduce((n, r) => n + r.h, 0) + gap * (rows.length - 1)) / 2;
  rows.forEach((row) => {
    const unit = (keyW - gap * (row.keys.length - 1)) / row.keys.reduce((a, b) => a + b, 0);
    let x = -keyW / 2;
    row.keys.forEach((u) => {
      const w = u * unit;
      m4.makeScale(w, 0.016, row.h).setPosition(x + w / 2, 0.008, z + row.h / 2);
      keys.setMatrixAt(ki++, m4);
      x += w + gap;
    });
    z += row.h + gap;
  });
  model.add(keys);

  // Menteşe
  const hingeGeo = track(new THREE.CylinderGeometry(0.04, 0.04, W * 0.8, 20));
  hingeGeo.rotateZ(Math.PI / 2);
  const hinge = new THREE.Mesh(hingeGeo, darkMetal);
  hinge.position.set(0, 0.012, -D / 2 + 0.03);
  model.add(hinge);

  // ── Kapak (menteşe ekseninde döner)
  const lid = new THREE.Group();
  lid.position.set(0, 0.04, -D / 2 + 0.03);
  model.add(lid);
  const shell = new THREE.Mesh(track(slab(W, LH, LT, 0.16, 0.009)), alu);
  shell.position.y = LH / 2;
  lid.add(shell);
  const glass = new THREE.Mesh(track(new THREE.ShapeGeometry(roundedRect(W - 0.035, LH - 0.035, 0.145), 12)), glassMat);
  glass.position.set(0, LH / 2, LT / 2 + 0.0008);
  lid.add(glass);
  const sw = W - 0.2; const sh = sw / 1.6;
  const screenMat = track(new THREE.ShaderMaterial({
    vertexShader: SCREEN_VERT, fragmentShader: SCREEN_FRAG, transparent: true,
    uniforms: { uA: { value: screens[0].tex }, uB: { value: screens[0].tex }, uMix: { value: 0 }, uOn: { value: 0 }, uTint: { value: colors.cyan.clone() } },
  }));
  const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(sw, sh)), screenMat);
  screen.position.set(0, LH - 0.085 - sh / 2, LT / 2 + 0.0018);
  lid.add(screen);
  const cam = new THREE.Mesh(track(new THREE.CircleGeometry(0.011, 16)), darkMetal);
  cam.position.set(0, LH - 0.043, LT / 2 + 0.002);
  lid.add(cam);
  const logo = new THREE.Mesh(track(new THREE.CircleGeometry(0.15, 48)), mirror);
  logo.position.set(0, LH / 2, -LT / 2 - 0.0008);
  logo.rotation.y = Math.PI;
  lid.add(logo);
  // Ekranın klavyeye vuran ışığı
  const spill = new THREE.PointLight(0xbfd0ff, 0, 3.2, 1.6);
  spill.position.set(0, 0.75, 0.55);
  lid.add(spill);

  // Zemin gölgesi ve arkadaki hale
  const shadowMat = track(new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: dark ? 0.6 : 0.3, depthWrite: false }));
  const shadowGeo = track(new THREE.PlaneGeometry(5.2, 3.6));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.set(0, -BT - 0.02, 0);
  shadow.renderOrder = -1;
  model.add(shadow);
  if (dark) {
    const aura = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: glowTex, color: colors.indigo, transparent: true, opacity: 0.2, blending, depthWrite: false })));
    aura.scale.set(7.5, 5.5, 1);
    aura.position.set(0, 0.1, -1.6);
    aura.renderOrder = -2;
    group.add(aura);
  }

  // ── Canlandırma
  const last = POSES.length - 1;
  let t0 = -1;
  let prev = 0;
  let shown = -1;
  let next = -1;
  let mix = 0;
  const U = screenMat.uniforms;

  const update = (time, { st = 0, target = 0, px = 0, py = 0 }) => {
    if (t0 < 0) { t0 = time; prev = time; }
    const dt = Math.min(0.05, time - prev);
    prev = time;

    // Duruş: iki komşu ekranın duruşu arasında yumuşak geçiş
    const s = Math.min(last, Math.max(0, st));
    const i0 = Math.floor(s);
    const a = POSES[i0];
    const b = POSES[Math.min(last, i0 + 1)];
    const f = ease(s - i0);
    const open = ease((time - t0 - 0.2) / 1.5); // ilk görünüşte kapak açılır
    const lidDeg = lerp(a[2], b[2], f) * open;
    lid.rotation.x = Math.PI / 2 - THREE.MathUtils.degToRad(lidDeg);
    rig.rotation.y = lerp(a[0], b[0], f) + px * 0.16 + Math.sin(time * 0.5) * 0.025;
    rig.rotation.x = lerp(a[1], b[1], f) + py * 0.07 + (1 - open) * 0.25;
    rig.scale.setScalar(lerp(a[3], b[3], f));
    group.position.y = Math.sin(time * 0.9) * 0.035;

    const on = clamp01((lidDeg - 40) / 45);
    U.uOn.value = on;
    spill.intensity = on * 2.2;

    // Ekran: hedef değişince yenisi taranarak açılır
    const want = Math.min(last, Math.max(0, Math.round(target)));
    if (shown < 0) { shown = want; U.uA.value = screens[shown].tex; U.uB.value = screens[shown].tex; }
    if (next < 0 && want !== shown) { next = want; mix = 0; U.uB.value = screens[next].tex; }
    if (next >= 0) {
      mix += dt / 0.5;
      if (mix >= 1) { shown = next; next = -1; mix = 0; U.uA.value = screens[shown].tex; }
      U.uMix.value = ease(mix);
    }
  };

  return { group, update, fit: [4.0, 2.75] };
};

export const OBJECT_FACTORIES = { laptop: createLaptop };
