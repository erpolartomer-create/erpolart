// AI reklam sayfasının gösterim seti: public/ai-ads/ (showcase-site'tan kopyalandı).
// TANEN, gösterim için oluşturulmuş kurgusal bir şarap markasıdır; görseller ve
// film AI ile üretildi, müşteri işi değildir. Yollar köke göredir (/ai-ads/...),
// dil öneki (/en, /de) altında da aynı dosyaları gösterir.

export const FILM = {
  poster: '/ai-ads/film/tanen-poster.webp',
  hd: '/ai-ads/film/tanen-1080.mp4', // 1920×1080, 15 sn, sesli
  sd: '/ai-ads/film/tanen-720.mp4', // 1280×720, dar ekranlar için
};

// Filmler (1280×720, sesli). İlk dördü müşteri işidir; son üçü kurgusal işletmeler için gösterim filmidir.
// Sayfadaki not bunu açıkça söyler (locales/aiAds.js → sectors.note).
// Sıra: [kimlik, saniye, üretim tarihi, dikey sürüm var mı]. Dikey çekilen filmler (UPRIGHT)
// film bölümünde dikey ekranda, dikey dosyayla (‑tall) oynar; yatay dosyaları (telefon çerçeveli) yalnızca yatay perdede kullanılır.
// Telefonda dikey sürümü olan her film dikey oynar.
const UPRIGHT = ['usre', 'villatarifi', 'elixir', 'usul'];
export const SECTOR_FILMS = [
  ['kalkan360', 30, '2026-12-26', true], ['kuytu', 47, '2026-12-27'], ['usre', 38, '2026-12-27', true], ['villatarifi', 60, '2026-12-27', true], ['elixir', 59, '2026-12-28', true], ['usul', 56, '2026-12-28', true],
  ['villa-evening', 30, '2026-12-23'], ['villa-morning', 28, '2026-12-23'], ['supplement', 22, '2026-12-23'],
].map(([id, seconds, date, tall]) => ({
  id,
  seconds,
  date,
  src: `/ai-ads/sector/${id}.mp4`,
  tall: tall ? `/ai-ads/sector/${id}-tall.mp4` : null,
  tallPoster: tall ? `/ai-ads/sector/${id}-tall-poster.webp` : null,
  upright: UPRIGHT.includes(id),
  poster: `/ai-ads/sector/${id}-poster.webp`,
  // Listedeki küçük görsel: dikey filmlerde telefon çerçeveli kare küçük kalır, filmden yatay bir kesit kullanılır
  thumb: UPRIGHT.includes(id) ? `/ai-ads/sector/${id}-thumb.webp` : `/ai-ads/sector/${id}-poster.webp`,
}));

// Filmin o ekrana uygun sürümü: dikey çekilenler her yerde, ötekiler (sürümü varsa) yalnızca telefonda dikey
export const cut = (f, slim) => (f.tall && (f.upright || slim) ? { src: f.tall, poster: f.tallPoster, up: true } : { src: f.src, poster: f.poster, up: false });

// Açılış kesitleri: müşteri filmlerinden (Kalkan360, Kuytu, Elixir, Usul, VillaTarifi) sessiz döngüler.
//   REEL       yatay 1280×720, AI reklam sayfasının perdesi
//   REEL_TALL  dikey 432×768, anasayfa açılışındaki telefon
export const REEL = { src: '/ai-ads/sector/reel-wide.mp4', poster: '/ai-ads/sector/reel-wide-poster.webp', up: false };
//   REEL_UP    dikey 720×1280, telefonda anasayfanın film bölümü ve AI reklam sayfasının açılışı
export const REEL_UP = { src: '/ai-ads/sector/reel-up.mp4', poster: '/ai-ads/sector/reel-up-poster.webp', up: true };
export const REEL_TALL = { src: '/ai-ads/sector/reel-tall.mp4', poster: '/ai-ads/sector/reel-tall-poster.webp' };

// Önce / sonra: masaüstünde yatay (1920×1086), mobilde dikey 4:5 (1080×1350)
export const COMPARE = {
  desktop: { width: 1920, height: 1086, widths: [1280, 1920] },
  mobile: { width: 1080, height: 1350, widths: [720, 1080] },
  src: (kind, set, w) => `/ai-ads/compare/${kind}-${set}-${w}.webp`,
  srcSet(kind, set) {
    return this[set].widths.map((w) => `${this.src(kind, set, w)} ${w}w`).join(', ');
  },
};

// Marka kartındaki renkler (görsellerdeki tonlardan seçildi)
export const PALETTE = [
  { id: 'aubergine', hex: '#4a1a2c' },
  { id: 'cream', hex: '#e6d9c3' },
  { id: 'copper', hex: '#b9774f' },
];

// Yüzey duvarı. Formatlar i18n anahtarında ':' kullanılamadığı için 9x16 biçiminde.
export const FORMATS = ['9x16', '1x1', '16x9'];
export const FORMAT_LABEL = { '9x16': '9:16', '1x1': '1:1', '16x9': '16:9' };
export const FORMAT_SIZE = { '9x16': [540, 960], '1x1': [640, 640], '16x9': [960, 540] };

// Sıra: yüzeyler sırayla dolaşılır (ana görsel, afiş, hikâye…), sonra her yüzeyin
// ikinci ve üçüncü formatı gelir; aynı yüzeyin kareleri yan yana düşmez.
export const WALL = [
  ['hero', '16x9'], ['poster', '16x9'], ['story', '9x16'], ['table', '16x9'], ['shelf', '9x16'], ['label', '1x1'], ['packaging', '1x1'],
  ['hero', '1x1'], ['poster', '9x16'], ['story', '1x1'], ['table', '1x1'], ['shelf', '16x9'], ['packaging', '9x16'],
  ['hero', '9x16'], ['poster', '1x1'], ['table', '9x16'], ['shelf', '1x1'],
].map(([surface, format]) => ({
  id: `${surface}-${format}`,
  surface,
  format,
  src: `/ai-ads/wall/${surface}-${format}.webp`,
}));
