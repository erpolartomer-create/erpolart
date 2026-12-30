// Denizdeki ekranların içi (tuval).
// Ziyaretçi ad yazmadıysa ekranlarda çizim değil, kendi yaptığımız sitelerin gerçek ekran görüntüleri durur (REAL).
// Ad yazınca aynı ekranlar o adla çizilen örneğe döner; sayfada o zaman "Örnek görünüm" yazar.
// Gerçek karşılığı olmayan ekranlar (mağaza gibi) her zaman örnektir; markası sözlükteki örnek addır.
// Çizimlerdeki fotoğraflar public/ai-ads/sector/ altındaki AI ile üretilmiş kendi karelerimizdir.
// Yazılar sayfanın dilinden gelir (locales/homeSea.js → preview); burada yalnızca görünüm durur.

import { getLocale } from '../../lib/locale';

// host: tarayıcı çubuğundaki adres · name: sayfadaki "Yaptığımız site: …" notunda geçen ad
const K360 = { host: 'kalkan360.com', name: 'Kalkan360' };
// Yönetim paneli: kendi yaptığımız Villa Yönetim Sistemi'nin gerçek takvim ekranı (Türkçe dışındaki dillerde İngilizce arayüz)
const VYS = { host: 'Villa Yönetim Sistemi', name: 'Villa Yönetim Sistemi', system: true };
export const REAL = {
  site: { src: '/deniz/kalkan360-ekran.webp', ...K360 },
  phone: { src: '/deniz/kalkan360-m.webp', ...K360 },
  grid: { src: '/deniz/kalkan360-liste.webp', ...K360 },
  booking: { src: '/deniz/kalkan360-takvim.webp', ...K360 },
  panel: { src: '/deniz/vys-panel.webp', other: '/deniz/vys-panel-en.webp', ...VYS },
};
const srcOf = (r) => (r.other && getLocale() !== 'tr' ? r.other : r.src);
// O ekranda gerçek site mi duruyor? Gerçek görüntüler otel ve kiralama işleridir; başka sektör seçilince örnek çizilir.
export const realOf = (kind, name = '', sector = 'otel') => (name.trim() || sector !== 'otel' ? null : REAL[kind] || null);
export const SECTORS = [
  { id: 'otel', photo: '/ai-ads/sector/villa-morning-poster.webp', at: 0.5, font: '500 {}px Outfit' },
  { id: 'restoran', photo: '/ai-ads/sector/restaurant-poster.webp', at: 0.4, font: '700 {}px Archivo' },
  { id: 'klinik', photo: '/ai-ads/sector/clinic-poster.webp', at: 0.55, font: '600 {}px "Plus Jakarta Sans"' },
  { id: 'magaza', photo: '/deniz/magaza-foto.webp', at: 0.5, font: '650 {}px Archivo' },
];
export const SIZE = { wide: [1600, 1000], tall: [660, 1430] };

const photos = {};
export const loadPhoto = (src) => { photos[src] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); return photos[src]; };

const cover = (g, img, x, y, w, h, at = 0.5) => {
  if (!img) { g.fillStyle = '#24344a'; g.fillRect(x, y, w, h); return; }
  const k = Math.max(w / img.width, h / img.height); const sw = w / k; const sh = h / k;
  g.drawImage(img, (img.width - sw) * at, (img.height - sh) / 2, sw, sh, x, y, w, h);
};
const box = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } };
const UI = (w, px) => `${w} ${px}px "Plus Jakarta Sans", sans-serif`;
const text = (g, s, x, y, font, fill, align = 'left') => { g.font = font; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
// Adı verilen genişliğe sığdırır: gerekirse iki satıra böler, sonra küçültür
const fit = (g, s, font, max, start, min) => {
  for (let px = start; px >= min; px -= 4) {
    g.font = font.replace('{}', px);
    if (g.measureText(s).width <= max) return { px, lines: [s] };
    const words = s.split(' ');
    for (let i = words.length - 1; i > 0; i -= 1) {
      const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      if (two.every((l) => g.measureText(l).width <= max)) return { px, lines: two };
    }
  }
  return { px: min, lines: [s] };
};
const short = (g, s, font, max) => { g.font = font; let t = s; while (t.length > 3 && g.measureText(t).width > max) t = `${t.slice(0, -2)}…`; return t; };

const site = (g, s, name, img) => {
  const [W, H] = SIZE.wide;
  cover(g, img, 0, 0, W, H, s.at);
  let d = g.createLinearGradient(0, H, 0, H * 0.25); d.addColorStop(0, 'rgba(6,10,18,.86)'); d.addColorStop(1, 'rgba(6,10,18,0)'); g.fillStyle = d; g.fillRect(0, 0, W, H);
  d = g.createLinearGradient(0, 0, 0, 220); d.addColorStop(0, 'rgba(6,10,18,.62)'); d.addColorStop(1, 'rgba(6,10,18,0)'); g.fillStyle = d; g.fillRect(0, 0, W, 220);
  text(g, short(g, name, UI(700, 32), 520), 70, 92, UI(700, 32), '#fff');
  g.font = UI(700, 25); const bw = Math.max(210, g.measureText(s.act).width + 60);
  let x = W - 70 - bw; box(g, x, 48, bw, 68, 12, '#fff'); text(g, s.act, x + bw / 2, 92, UI(700, 25), '#10141c', 'center');
  [...s.menu].reverse().forEach((m) => { g.font = UI(500, 25); x -= g.measureText(m).width + 46; text(g, m, x, 92, UI(500, 25), '#fff'); });
  const f = fit(g, name, `${s.font}, sans-serif`, W - 150, 168, 70);
  const base = H - 316 - (f.lines.length - 1) * f.px;
  f.lines.forEach((l, i) => text(g, l, 66, base + i * f.px, `${s.font.replace('{}', f.px)}, sans-serif`, '#fff'));
  text(g, s.slogan, 72, H - 238, UI(500, 38), 'rgba(255,255,255,.92)');
  box(g, 70, H - 190, W - 140, 122, 18, '#fff');
  s.fields.forEach(([a, b], i) => { const fx = 108 + i * 360; text(g, a, fx, H - 140, UI(500, 23), '#5d6675'); text(g, b, fx, H - 102, UI(700, 31), '#10141c'); if (i) { g.fillStyle = '#dde1e8'; g.fillRect(fx - 40, H - 162, 2, 66); } });
  box(g, W - 70 - 292, H - 176, 278, 94, 12, '#1a4dff'); text(g, s.act, W - 70 - 153, H - 118, UI(700, 30), '#fff', 'center');
};

const booking = (g, s, name) => {
  const [W, H] = SIZE.wide;
  g.fillStyle = '#f6f7f9'; g.fillRect(0, 0, W, H);
  text(g, short(g, name, UI(700, 30), 700), 70, 88, UI(700, 30), '#10141c');
  text(g, s.t.month, 70, 214, UI(700, 68), '#10141c');
  const { days } = s.t;
  days.forEach((d, i) => text(g, d, 118 + i * 126, 296, UI(600, 25), '#6a7382', 'center'));
  for (let n = 1; n <= 30; n += 1) {
    const c = (n + 0) % 7; const r = Math.floor((n + 0) / 7); const cx = 118 + c * 126; const cy = 372 + r * 116;
    const on = s.id === 'otel' ? n >= 12 && n <= 17 : n === 12; const full = [4, 5, 6, 20, 21, 27].includes(n);
    if (on) box(g, cx - 63 + (n === 12 ? 8 : 0), cy - 48, 126 - (n === 12 ? 8 : 0) - (n === 17 || s.id !== 'otel' ? 8 : 0), 96, n === 12 || n === 17 ? 14 : 0, '#1a4dff');
    text(g, String(n), cx, cy + 12, UI(on ? 700 : 600, 34), on ? '#fff' : full ? '#b9c0cb' : '#1c222d', 'center');
    if (full) { g.fillStyle = '#b9c0cb'; g.fillRect(cx - 22, cy, 44, 3); }
  }
  box(g, 1010, 70, 520, 860, 24, '#fff');
  text(g, s.t.summary, 1062, 160, UI(700, 40), '#10141c');
  s.fields.forEach(([a, b], i) => { const y = 250 + i * 116; text(g, a, 1062, y, UI(500, 25), '#6a7382'); text(g, b, 1062, y + 42, UI(700, 34), '#10141c'); g.fillStyle = '#e6e9ee'; g.fillRect(1062, y + 66, 416, 2); });
  box(g, 1062, 610, 416, 88, 12, '#f1f3f6'); text(g, s.t.card, 1090, 664, UI(500, 27), '#6a7382');
  box(g, 1062, 712, 200, 88, 12, '#f1f3f6'); text(g, s.t.expiry, 1090, 766, UI(500, 27), '#6a7382');
  box(g, 1278, 712, 200, 88, 12, '#f1f3f6'); text(g, 'CVC', 1306, 766, UI(500, 27), '#6a7382');
  box(g, 1062, 822, 416, 84, 12, '#1a4dff'); text(g, s.t.pay, 1270, 876, UI(700, 30), '#fff', 'center');
};

const panel = (g, s, name) => {
  const [W, H] = SIZE.wide;
  g.fillStyle = '#0f131b'; g.fillRect(0, 0, W, H); g.fillStyle = '#161b26'; g.fillRect(0, 0, 330, H);
  text(g, short(g, name, UI(700, 28), 250), 48, 92, UI(700, 28), '#fff');
  [s.t.today, s.cal, ...s.t.side].forEach((m, i) => { if (!i) box(g, 28, 146, 274, 68, 12, '#1a4dff'); text(g, m, 52, 191 + i * 78, UI(i ? 500 : 700, 26), i ? '#a9b2c3' : '#fff'); });
  text(g, s.t.today, 390, 112, UI(700, 54), '#fff'); text(g, s.t.date, W - 70, 108, UI(500, 27), '#a9b2c3', 'right');
  box(g, 390, 160, W - 460, 340, 20, '#161b26'); text(g, s.t.week, 430, 222, UI(600, 27), '#c9d0dd');
  [0.42, 0.55, 0.5, 0.68, 0.86, 0.96, 0.74].forEach((v, i) => { const x = 440 + i * 156; const h = v * 190; box(g, x, 452 - h, 96, h, 8, i === 4 ? '#1a4dff' : '#33405c'); text(g, s.t.days[i], x + 48, 484, UI(500, 21), '#8f99ab', 'center'); });
  text(g, s.t.fresh, 390, 580, UI(700, 34), '#fff');
  s.rows.forEach(([a, b], i) => { const y = 614 + i * 112; box(g, 390, y, W - 460, 96, 14, '#161b26'); text(g, a, 428, y + 59, UI(600, 29), '#fff'); text(g, b, 1000, y + 59, UI(500, 27), '#a9b2c3'); box(g, W - 70 - 200, y + 22, 172, 52, 26, i === 2 ? '#3a3216' : '#12382c'); text(g, i === 2 ? s.t.wait : s.t.paid, W - 70 - 114, y + 57, UI(700, 23), i === 2 ? '#ffd45c' : '#5fe0ac', 'center'); });
};

// Telefonun durum çubuğu: saat, sinyal, pil (ortadaki kamera adası 3B modeldedir)
const STATUS = 100;
const status = (g, W) => {
  text(g, '09:41', 118, 68, UI(700, 29), '#fff', 'center');
  g.fillStyle = '#fff'; [10, 15, 20, 25].forEach((b, i) => { g.beginPath(); g.roundRect(W - 172 + i * 10, 68 - b, 7, b, 2); g.fill(); });
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(W - 116, 44, 50, 24, 8); g.stroke(); box(g, W - 111, 49, 32, 14, 4, '#fff'); box(g, W - 63, 51, 4, 10, 2, 'rgba(255,255,255,.7)');
};
// Gerçek sitenin telefondaki görüntüsü: sayfa durum çubuğunun altından başlar (kamera adası logoyu örtmesin)
const shotPhone = (g, img) => {
  const [W, H] = SIZE.tall; const k = img.width / W;
  g.fillStyle = '#10141b'; g.fillRect(0, 0, W, H);
  g.drawImage(img, 0, 0, img.width, (H - STATUS) * k, 0, STATUS, W, H - STATUS);
  status(g, W); box(g, W / 2 - 110, H - 26, 220, 8, 4, 'rgba(255,255,255,.9)');
};

const phone = (g, s, name, img) => {
  const [W, H] = SIZE.tall;
  cover(g, img, 0, 0, W, H, s.id === 'klinik' ? 0.3 : s.id === 'otel' ? 0.62 : 0.42);
  let d = g.createLinearGradient(0, H, 0, H * 0.3); d.addColorStop(0, 'rgba(6,10,18,.92)'); d.addColorStop(1, 'rgba(6,10,18,0)'); g.fillStyle = d; g.fillRect(0, 0, W, H);
  d = g.createLinearGradient(0, 0, 0, 240); d.addColorStop(0, 'rgba(6,10,18,.6)'); d.addColorStop(1, 'rgba(6,10,18,0)'); g.fillStyle = d; g.fillRect(0, 0, W, 240);
  status(g, W);
  text(g, short(g, name, UI(700, 32), 440), 46, 170, UI(700, 32), '#fff');
  g.fillStyle = '#fff'; [0, 13, 26].forEach((y) => g.fillRect(W - 92, 144 + y, 46, 4));
  box(g, W / 2 - 110, H - 26, 220, 8, 4, 'rgba(255,255,255,.9)');
  const f = fit(g, name, `${s.font}, sans-serif`, W - 92, 108, 48);
  f.lines.forEach((l, i) => text(g, l, 44, H - 470 - (f.lines.length - 1 - i) * f.px, `${s.font.replace('{}', f.px)}, sans-serif`, '#fff'));
  text(g, s.slogan, 46, H - 404, UI(500, 29), 'rgba(255,255,255,.92)');
  box(g, 40, H - 350, W - 80, 150, 20, '#fff');
  s.fields.slice(0, 2).forEach(([a, b], i) => { text(g, a, 74 + i * 280, H - 290, UI(500, 24), '#5d6675'); text(g, b, 74 + i * 280, H - 244, UI(700, 31), '#10141c'); });
  box(g, 40, H - 178, W - 80, 104, 18, '#1a4dff'); text(g, s.act, W / 2, H - 114, UI(700, 34), '#fff', 'center');
};

// Masaüstü ekranların üstündeki tarayıcı çubuğu
export const paintBar = (c, label) => {
  const g = c.getContext('2d'); const W = c.width; const H = c.height; const m = H / 2;
  g.fillStyle = '#e9ebef'; g.fillRect(0, 0, W, H);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((f, i) => { g.beginPath(); g.arc(42 + i * 34, m, 10, 0, Math.PI * 2); g.fillStyle = f; g.fill(); });
  box(g, W / 2 - 330, m - 23, 660, 46, 12, '#fff');
  text(g, short(g, label, UI(600, 27), 600), W / 2, m + 10, UI(600, 27), '#2a303b', 'center');
};

// ── İç sayfaların ek ekranları. Yazıların hepsi yukarıdaki sözlükten gelir; geri kalanı çizgi ve görseldir.
const SHOTS = [...['villa-morning', 'villa', 'hotel', 'restaurant', 'villa-evening'].map((k) => `/ai-ads/sector/${k}-poster.webp`), '/deniz/magaza-foto.webp'];
// Mağaza ekranı: örnek bir çevrimiçi mağaza arayüzü (Higgsfield ile üretildi; gerçek bir müşteri sitesi değildir)
const SHOP_SHOT = '/deniz/magaza-ekran.webp';
const lines = (g, x, y, widths, fill = '#d5dae2', gap = 40, h = 14) => widths.forEach((w, i) => box(g, x, y + i * gap, w, h, 7, fill));
const top = (g, s, name, ink = '#10141c') => {
  const [W] = SIZE.wide;
  text(g, short(g, name, UI(700, 32), 560), 70, 92, UI(700, 32), ink);
  let x = W - 70; [...s.menu].reverse().forEach((m) => { g.font = UI(500, 25); x -= g.measureText(m).width; text(g, m, x, 92, UI(500, 25), ink); x -= 46; });
};
const clip = (g, img, x, y, w, h, r, at) => { g.save(); box(g, x, y, w, h, r); g.clip(); cover(g, img, x, y, w, h, at); g.restore(); };
const ground = (g, fill) => { g.fillStyle = fill; g.fillRect(0, 0, ...SIZE.wide); };

// Listeleme: odalar, villalar
const grid = (g, s, name, img, pics) => {
  ground(g, '#fff'); top(g, s, name); text(g, s.menu[0], 70, 250, UI(700, 84), '#10141c');
  s.rows.forEach(([a, b], i) => { const x = 70 + i * 500; clip(g, pics[i], x, 320, 460, 400, 20); text(g, short(g, a, UI(700, 33), 450), x, 780, UI(700, 33), '#10141c'); text(g, b, x, 824, UI(500, 27), '#6a7382'); box(g, x, 860, 220, 68, 12, '#1a4dff'); text(g, short(g, s.act, UI(700, 25), 200), x + 110, 903, UI(700, 25), '#fff', 'center'); });
};
// Fotoğraf ve metin
const split = (g, s, name, img, pics) => {
  ground(g, '#f4f1ec'); top(g, s, name); clip(g, pics[3], 70, 170, 800, 760, 24, 0.4);
  text(g, short(g, s.menu[1], UI(700, 84), 620), 940, 330, UI(700, 84), '#10141c'); lines(g, 940, 400, [560, 520, 570, 440, 540, 500, 300], '#cfc8bc'); box(g, 940, 740, 300, 92, 14, '#10141c'); text(g, short(g, s.act, UI(700, 28), 270), 1090, 796, UI(700, 28), '#fff', 'center');
};
const mosaic = (g, s, name, img, pics) => {
  ground(g, '#0f131b'); top(g, s, name, '#fff');
  [[70, 160, 700, 500, 0], [794, 160, 356, 500, 1], [1174, 160, 356, 500, 2], [70, 684, 356, 260, 4], [450, 684, 700, 260, 3], [1174, 684, 356, 260, 5]].forEach(([x, y, w, h, k]) => clip(g, pics[k], x, y, w, h, 16));
};
const reach = (g, s, name) => {
  ground(g, '#fff'); top(g, s, name); text(g, s.menu[3], 70, 260, UI(700, 84), '#10141c');
  [0, 1, 2].forEach((i) => box(g, 70, 330 + i * 116, 620, 90, 14, '#f1f3f6')); lines(g, 104, 368, [180, 240, 300], '#c3cad5', 116); box(g, 70, 690, 620, 96, 14, '#1a4dff'); text(g, s.act, 380, 750, UI(700, 30), '#fff', 'center');
  g.save(); box(g, 770, 170, 760, 760, 24, '#e4ebe6'); g.clip(); g.fillStyle = '#b9dcec'; g.beginPath(); g.moveTo(770, 930); g.bezierCurveTo(960, 640, 1240, 820, 1530, 560); g.lineTo(1530, 930); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 16; [[770, 330, 1530, 470], [930, 170, 1100, 930], [1310, 170, 1230, 930], [770, 600, 1530, 250]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); g.restore();
  g.fillStyle = '#1a4dff'; g.beginPath(); g.arc(1150, 480, 44, Math.PI, 0); g.lineTo(1150, 590); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(1150, 482, 16, 0, 7); g.fill();
};
const shop = (g, s0, name, img, pics) => {
  const s = { ...s0, ...s0.t.sectors.magaza }; ground(g, '#faf7f2'); top(g, s, s0.typed ? name : s.brand || name); text(g, s.menu[0], 70, 250, UI(700, 84), '#10141c');
  s.rows.forEach(([a, b], i) => { const x = 70 + i * 500; clip(g, pics[5], x, 320, 460, 420, 20, [0.3, 0.5, 0.75][i]); text(g, short(g, a, UI(700, 31), 450), x, 798, UI(700, 31), '#10141c'); text(g, b, x, 842, UI(500, 26), '#7a7264'); });
  box(g, 1130, 880, 400, 84, 14, '#10141c'); text(g, s.act, 1330, 934, UI(700, 29), '#fff', 'center');
};
// Eskiz: tasarımdan önceki iskelet
const wire = (g, s, name) => {
  ground(g, '#fbfaf7'); g.strokeStyle = '#e3e6ea'; g.lineWidth = 2; for (let x = 0; x <= 1600; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1000); g.stroke(); } for (let y = 0; y <= 1000; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); }
  g.strokeStyle = '#1a4dff'; g.lineWidth = 5; const r = (x, y, w, h) => { g.beginPath(); g.roundRect(x, y, w, h, 10); g.stroke(); };
  r(70, 50, 260, 60); [0, 1, 2, 3].forEach((i) => r(860 + i * 130, 62, 100, 36)); r(1390, 50, 140, 60);
  r(70, 160, 1460, 420); g.setLineDash([18, 14]); g.beginPath(); g.moveTo(70, 160); g.lineTo(1530, 580); g.moveTo(1530, 160); g.lineTo(70, 580); g.stroke(); g.setLineDash([]);
  box(g, 130, 330, 760, 130, 10, '#fbfaf7');
  if (s.typed) text(g, short(g, name, UI(700, 84), 720), 150, 424, UI(700, 84), '#1a4dff'); else lines(g, 150, 348, [640, 420], '#1a4dff', 58, 36);
  r(130, 500, 1340, 130); box(g, 134, 504, 1332, 122, 8, '#fbfaf7'); s.fields.forEach(([a], i) => text(g, a, 180 + i * 330, 578, UI(600, 34), '#1a4dff')); box(g, 1190, 522, 256, 86, 10, '#1a4dff'); text(g, short(g, s.act, UI(700, 28), 230), 1318, 576, UI(700, 28), '#fff', 'center');
  [0, 1, 2].forEach((i) => { r(70 + i * 500, 690, 460, 250); });
  s.menu.slice(0, 3).forEach((m, i) => text(g, m, 100 + i * 500, 750, UI(600, 34), '#1a4dff')); [0, 1, 2].forEach((i) => lines(g, 100 + i * 500, 790, [380, 340, 240], '#bccaf5', 42));
};
// Tasarım: renkler, yazı ve görseller bir arada
const board = (g, s, name, img, pics) => {
  ground(g, '#ece8e1'); clip(g, img, 70, 70, 860, 540, 22, s.at);
  if (s.typed) text(g, name, 120, 540, `${s.font.replace('{}', 92)}, sans-serif`, '#fff');
  ['#10141c', '#1a4dff', '#e7c9a0', '#f4f1ec', '#5d7f86'].forEach((f, i) => box(g, 70 + i * 176, 650, 156, 280, 18, f));
  box(g, 970, 70, 560, 400, 22, '#fff'); text(g, 'Aa', 1010, 300, `${s.font.replace('{}', 250)}, sans-serif`, '#10141c'); text(g, 'AaBbÇçĞğİı 123', 1016, 410, UI(600, 42), '#6a7382');
  clip(g, pics[4], 970, 500, 270, 430, 22, 0.5); clip(g, pics[3], 1260, 500, 270, 430, 22, 0.4);
};
const DRAW = { site, booking, panel, phone, grid, split, mosaic, reach, shop, wire, board };

export const makeCanvases = (kinds = ['site', 'booking', 'panel', 'phone'], k = 1) => kinds.map((id) => { const [w, h] = SIZE[id === 'phone' ? 'tall' : 'wide']; const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; return c; });

// Tarayıcı çubuğunda ne yazar: gerçek sitenin adresi, yazılan ad ya da örnek marka
export const barLabel = (kind, isReal, sectorId, rawName, t) => {
  if (isReal) return REAL[kind].host;
  return rawName.trim() || t.sectors[kind === 'shop' ? 'magaza' : sectorId]?.brand || t.empty;
};

// real: ad yazılmamışken gerçek ekran görüntüleri kullanılsın mı (ana ekranlarda evet, sayfa filosunda hayır).
// Hangi ekranların gerçek görüntüyle dolduğunu döndürür.
export const paint = async (canvases, sectorId, rawName, t, kinds = ['site', 'booking', 'panel', 'phone'], real = false) => {
  const look = SECTORS.find((x) => x.id === sectorId) || SECTORS[0];
  const typed = rawName.trim();
  const s = { ...look, ...t.sectors[look.id], t, typed: Boolean(typed) };
  const name = typed || s.brand || t.empty;
  const shots = await Promise.all(kinds.map((k) => (real && realOf(k, typed, look.id) ? loadPhoto(srcOf(REAL[k])) : null)));
  const img = await loadPhoto(s.photo);
  const shopShot = kinds.includes('shop') ? await loadPhoto(SHOP_SHOT) : null;
  const pics = kinds.some((k) => ['grid', 'split', 'mosaic', 'shop', 'board'].includes(k)) ? await Promise.all(SHOTS.map(loadPhoto)) : [];
  await Promise.all([`${s.font.replace('{}', 80)}`, UI(700, 30), UI(500, 30)].map((f) => document.fonts?.load(f, `${name}ışğİ`).catch(() => {})));
  kinds.forEach((id, i) => {
    const [W, H] = SIZE[id === 'phone' ? 'tall' : 'wide'];
    const g = canvases[i].getContext('2d'); g.save(); g.scale(canvases[i].width / W, canvases[i].height / H);
    if (shots[i] && id === 'phone') shotPhone(g, shots[i]); else if (shots[i]) cover(g, shots[i], 0, 0, W, H); else if (id === 'shop' && shopShot && !typed) cover(g, shopShot, 0, 0, W, H); else DRAW[id](g, s, name, img, pics);
    g.restore();
  });
  return shots.map(Boolean);
};
