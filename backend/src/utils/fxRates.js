// USD bazlı döviz kurları — TEK kaynak (hem fiyat gösterimi hem tahsilat bunu kullanır).
//
// Neden ayrı modül: tahsilat tutarı kura bağlı. Kur alınamadığında ya da bozuk
// geldiğinde "dönüşüm yapmadan devam et" veya "sabit eski kurla devam et" demek
// müşteriden eksik tutar çekmek demektir. Bu modül ya doğrulanmış bir kur döner
// ya da null — çağıran taraf null'da ödemeyi BAŞLATMAZ.

const TTL_MS       = 60 * 60 * 1000;       // bu süre içinde önbellek taze sayılır
const MAX_STALE_MS = 12 * 60 * 60 * 1000;  // kaynaklar çökerse en fazla bu kadar eski kur kullanılır
const TIMEOUT_MS   = 5000;

// Sıra önemli: ilki birincil, diğeri yedek (ECB verisi, günlük).
const SOURCES = [
  { name: 'open.er-api.com', url: 'https://open.er-api.com/v6/latest/USD' },
  { name: 'frankfurter.dev', url: 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR,GBP' },
];

// TRY için alt sınır: bunun altındaki bir "kur" bozuk veridir (eksik tahsilata yol açar).
// Gerekirse Railway'de FX_MIN_USD_TRY ile güncellenir.
const minUsdTry = () => {
  const v = Number(process.env.FX_MIN_USD_TRY);
  return Number.isFinite(v) && v > 0 ? v : 30;
};

export const isValidRate = (code, value) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return false;
  if (code === 'TRY' && n < minUsdTry()) return false;
  return true;
};

let cache = { rates: null, ts: 0 };
let inflight = null;

const fetchSource = async ({ name, url }) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${name} HTTP ${res.status}`);
  const data = await res.json();
  const rates = data?.rates;
  // TRY şu an tahsilatın yapıldığı tek para birimi → onsuz yanıt geçersiz sayılır.
  if (!rates || typeof rates !== 'object' || !isValidRate('TRY', rates.TRY)) {
    throw new Error(`${name} geçerli kur döndürmedi`);
  }
  return rates;
};

const refresh = async () => {
  for (const source of SOURCES) {
    try {
      const rates = await fetchSource(source);
      cache = { rates, ts: Date.now() };
      return rates;
    } catch (err) {
      console.warn(`[FX] kaynak başarısız → ${err?.message}`);
    }
  }
  return null;
};

// Tüm kurlar (USD bazlı) ya da null.
export const getUsdRates = async () => {
  if (cache.rates && Date.now() - cache.ts < TTL_MS) return cache.rates;

  if (!inflight) inflight = refresh().finally(() => { inflight = null; });
  const fresh = await inflight;
  if (fresh) return fresh;

  if (cache.rates && Date.now() - cache.ts < MAX_STALE_MS) {
    console.warn(`[FX] kaynaklara ulaşılamadı → ${Math.round((Date.now() - cache.ts) / 60000)} dk önceki kur kullanılıyor`);
    return cache.rates;
  }
  console.error('[FX] kur alınamadı ve kullanılabilir önbellek yok');
  return null;
};

// Tek para birimi için doğrulanmış kur ya da null. code: 'TRY' | 'EUR' | 'GBP' ...
export const getUsdRate = async (code) => {
  if (code === 'USD') return 1;
  const rates = await getUsdRates();
  const value = rates?.[code];
  return isValidRate(code, value) ? Number(value) : null;
};

// Yalnızca testler için.
export const __resetFxCache = () => { cache = { rates: null, ts: 0 }; inflight = null; };
