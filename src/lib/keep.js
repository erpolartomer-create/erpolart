// Kısa ömürlü tarayıcı kaydı: müşterinin seçtiği paket ve girişten sonra döneceği sayfa.
// sessionStorage sekmeye bağlıdır; e-posta doğrulama bağlantısı yeni sekmede açılınca seçim kayboluyordu.
// Burada kayıt sekmeler arasında durur ve yarım saat sonra kendiliğinden geçersiz olur.
// Kişisel veri yazılmaz: yalnızca paket seçimi ve site içi yollar.
const TTL = 30 * 60 * 1000;

export const PENDING_ORDER = 'erpolart_pending_order';
export const AFTER_LOGIN = 'erpolart_post_login_redirect';
export const LAST_CHECKOUT = 'erpolart_last_checkout';

export const keep = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify({ v: value, t: Date.now() })); } catch { /* depolama kapalı */ }
};

export const kept = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { v, t } = JSON.parse(raw);
    if (!t || Date.now() - t > TTL) { localStorage.removeItem(key); return null; }
    return v ?? null;
  } catch { return null; }
};

export const drop = (key) => {
  try { localStorage.removeItem(key); } catch { /* depolama kapalı */ }
};

// Yalnızca site içi yol kabul edilir (başka siteye yönlendirme olmasın)
export const keptPath = (key) => {
  const v = kept(key);
  return typeof v === 'string' && /^\/(?!\/)/.test(v) ? v : null;
};
