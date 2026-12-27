// YALNIZCA GELİŞTİRME: paneli gerçek kayıtlara dokunmadan gezmek için uydurma veriler.
// Kişiler, işletmeler ve tutarlar hayalidir. supabaseAdmin.js geliştirme kipinde çağırır; yayın paketine girmez.
const HOUR = 60 * 60 * 1000;
const ago = (days, hours = 0) => new Date(Date.now() - days * 24 * HOUR - hours * HOUR).toISOString();
const id = (kind, n) => `${kind}${(0x3f5c2d1 * n % 0xfffffff).toString(16).padStart(7, '0')}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const o = (n) => id('a', n); const p = (n) => id('b', n);

const done = (n, days, full_name, email, amount, details, more = {}) => ({
  id: o(n), status: 'active', full_name, email, amount, lang: 'tr', created_at: ago(days, 2), paid_at: ago(days, 2),
  paid_amount: amount * 50, paid_currency: 'TL', installment_count: 0, edit_count: 2, order_details: { source: 'projects', ...details }, project_code: 'erpolart', ...more,
});

const start = () => ({
  orders: [
    { id: o(1), status: 'paid', full_name: 'Buse Erdem', email: 'buse@example.com', customer_phone: '+90 532 000 00 01', amount: 180, lang: 'tr', created_at: ago(1, 3), paid_at: ago(1, 2.9), paid_amount: 9000, paid_currency: 'TL', installment_count: 0, paytr_merchant_oid: 'ORNEK0000000001', edit_count: 0, order_details: { source: 'proposal', proposal_id: p(1), project: '30 saniyelik reklam filmi', company: 'Vera Takviye' }, project_code: 'erpolart' },
    { id: o(2), status: 'development', user_id: 'u-deniz', full_name: 'Deniz Yalçınkaya', email: 'deniz@example.com', customer_phone: '0532 000 00 02', amount: 800, monthly_fee: 49, lang: 'tr', created_at: ago(4), paid_at: ago(4), paid_amount: 42450, paid_currency: 'TL', installment_count: 3, paytr_merchant_oid: 'ORNEK0000000002', edit_count: 1, brand_name: 'Deniz Otel', brand_colors: { primary: '#1f6feb', secondary: '#ffd9b8' }, project_notes: 'Ana sayfadaki fotoğraf değişsin.\nOda fiyatları görünmesin.', admin_notes: 'Alan adı müşteride, şifreyi cuma günü gönderecek.', order_details: { source: 'projects', tier: 'pro', pages: 5, langCount: 3, extras: ['reservation', 'multilang'], maintenance: true, monthly_fee: 49, company: 'Deniz Turizm' }, project_code: 'erpolart' },
    { id: o(3), status: 'failed', full_name: 'Kerem Uslu', email: 'kerem@example.com', customer_phone: '0533 000 00 03', amount: 540, lang: 'tr', created_at: ago(1, 20), edit_count: 0, order_details: { source: 'projects', tier: 'pro', pages: 3, extras: ['reservation'], company: 'Uslu Balık' }, project_code: 'erpolart' },
    { id: o(4), status: 'pending', full_name: 'Anna Schneider', email: 'anna@example.com', customer_phone: '+49 171 0000004', amount: 430, lang: 'de', created_at: ago(5), edit_count: 0, order_details: { source: 'projects', tier: 'pro', pages: 5, extras: [] }, project_code: 'erpolart' },
    { id: o(5), status: 'revision', full_name: 'Elif Demirtaş', email: 'elif@example.com', customer_phone: '0535 000 00 05', amount: 940, lang: 'tr', created_at: ago(13), paid_at: ago(13), paid_amount: 47000, paid_currency: 'TL', installment_count: 6, edit_count: 2, brand_name: 'Mor Salkım', brand_colors: { primary: '#6b4a8f', secondary: '#f4e9ff' }, project_notes: 'Ürün fotoğrafları listede daha büyük görünsün, kargo yazısı da sepette çıksın.', order_details: { source: 'projects', tier: 'pro', pages: 8, extras: ['ecommerce'], company: 'Mor Salkım Butik' }, project_code: 'erpolart' },
    done(6, 33, 'Mert Aksoy', 'mert@example.com', 650, { tier: 'pro', pages: 6, extras: ['seo'], company: 'Aksoy Klima' }),
    done(7, 58, 'James Carter', 'james@example.com', 680, { tier: 'pro', pages: 5, extras: ['reservation'] }, { lang: 'en', paid_amount: 680, paid_currency: 'USD', customer_phone: '+44 7700 900007' }),
    done(8, 81, 'Nil Tuncer', 'nil@example.com', 150, { tier: 'corporate', pages: 1, extras: [] }),
    done(9, 84, 'Mert Aksoy', 'mert@example.com', 100, { source: 'proposal', project: '15 saniyelik reklam filmi', company: 'Aksoy Klima' }),
    done(10, 118, 'Okan Yıldız', 'okan@example.com', 700, { tier: 'premium', pages: 9, extras: [], company: 'Yıldız Yapı' }),
    done(11, 171, 'Ceyda Arslan', 'ceyda@example.com', 630, { tier: 'pro', pages: 5, extras: ['admin'] }),
    done(12, 205, 'Volkan Şen', 'volkan@example.com', 210, { tier: 'corporate', pages: 2, extras: [] }),
    done(13, 262, 'İrem Çınar', 'irem@example.com', 370, { tier: 'pro', pages: 3, extras: ['blog'], company: 'Çınar Diş Kliniği' }),
    done(14, 300, 'Tolga Özkan', 'tolga@example.com', 290, { tier: 'pro', pages: 3, extras: [] }, { paid_at: null, paid_amount: null, paid_currency: null }),
  ],
  leads: [
    { id: 'c1', name: 'Selin Kara', email: 'selin@example.com', service_type: 'booking', budget: '1k-2.5k', timeline: 't2', message: 'İşletmem: Kara Pansiyon\n\nMerhaba, Kaş’ta 12 odalı bir pansiyonumuz var. Şu an rezervasyonları telefonla alıyoruz, sezondan önce kendi sitemizden almak istiyoruz. Örnek bir fiyat verebilir misiniz?', created_at: ago(0, 2) },
    { id: 'c2', name: 'Thomas Weber', email: 't.weber@example.com', service_type: 'custom_design', budget: '250-1k', timeline: 't1', message: 'Mein Unternehmen: Hotel Weber\n\nGuten Tag, wir brauchen eine neue Website für unser kleines Hotel in Antalya. Deutsch und Englisch wären wichtig.', created_at: ago(1, 6) },
    { id: 'c3', name: 'Chat Lead', email: null, phone: '0536 000 00 08', service_type: 'chat', message: '[Chatbot – Phone] Numaram 0536 000 00 08, öğleden sonra arayabilirsiniz | session: guest_8f2a91bc44', created_at: ago(2, 5) },
    { id: 'c4', name: 'Laura Becker', email: 'laura@example.com', service_type: 'revision_request', message: `[Teklif: Buchungssystem für drei Ferienhäuser | ID: ${p(3)}]\n\nKönnten wir zuerst nur ein Haus online stellen? Der Preis wäre dann hoffentlich niedriger.`, created_at: ago(0, 7) },
    { id: 'c5', name: 'Buse Erdem', email: 'buse@example.com', service_type: 'ai_video', budget: '30 saniye — Standart Film (₺9.000)', message: 'Marka: Vera Takviye\nTelefon: +90 532 000 00 01\nPaket: 30 saniye — Standart Film (₺9.000)\n\nYeni kutumuz için bir tanıtım filmi istiyoruz. Eczane rafında da görünsün.', created_at: ago(5) },
    { id: 'c6', name: 'Hakan Güneş', email: 'hakan@example.com', phone: '0537 000 00 06', service_type: 'custom_design', budget: '250-1k', timeline: 't2', message: 'İnşaat firmamızın sitesini yenilemek istiyoruz, dokuz on sayfa olur.', created_at: ago(8) },
    { id: 'c7', name: 'Pelin Aydın', email: 'pelin@example.com', service_type: 'other', budget: 'unsure', timeline: 't4', message: 'Fiyat alabilir miyim?', created_at: ago(47) },
    { id: 'c8', name: 'Buse Erdem', email: 'buse@example.com', phone: '+90 532 000 00 01', service_type: 'projects', budget: '180', timeline: 'Custom', message: null, created_at: ago(1, 2.95) },
  ].map((x) => ({ project_code: 'erpolart', ...x })),
  proposals: [
    { id: p(1), lead_name: 'Buse Erdem', lead_email: 'buse@example.com', amount: 180, timeline: '5 iş günü', project_name: '30 saniyelik reklam filmi', features: JSON.stringify({ kind: 'film', lang: 'tr', film: 's30', revision_limit: 2, sent_at: ago(3, 1) }), created_at: ago(3, 2) },
    { id: p(2), lead_name: 'Hakan Güneş', lead_email: 'hakan@example.com', amount: 850, timeline: '7–14 iş günü', project_name: '9 sayfalık web sitesi', features: JSON.stringify({ kind: 'site', lang: 'tr', pages: 9, extras: ['seo'], langCount: 2, revision_limit: 3, note: 'Eski sitenizdeki proje fotoğraflarını biz taşırız.', sent_at: ago(6) }), created_at: ago(6, 1) },
    { id: p(3), lead_name: 'Laura Becker', lead_email: 'laura@example.com', amount: 1400, timeline: '4 Wochen', project_name: 'Buchungssystem für drei Ferienhäuser', features: JSON.stringify({ kind: 'custom', lang: 'de', items: ['Belegungskalender für jedes Haus', 'Online-Zahlung', 'Verwaltungsbereich für die Eigentümerin', 'Deutsch und Englisch'], revision_limit: 3, sent_at: ago(2) }), created_at: ago(2, 1) },
    { id: p(4), lead_name: 'Tolga Özkan', lead_email: 'tolga@example.com', amount: 1200, timeline: '4 hafta', project_name: 'Premium SaaS Architecture', features: JSON.stringify({ tech: ['Node.js', 'Supabase (BaaS)'], modules: ['Admin Dashboard', 'Payment Gateway (MRR)'], tier: 'Premium', revision_limit: 5 }), created_at: ago(190) },
  ],
  chat_messages: [
    [1, 'guest_8f2a91bc44', 'user', 'Merhaba, düğün salonu için site yaptırmak istiyorum. Ne kadar sürer?', ago(2, 5.2)],
    [2, 'guest_8f2a91bc44', 'assistant', 'Merhaba! Beş sayfalık bir site 3 ile 7 iş günü arasında hazır olur. Ana sayfanızı 48 saat içinde ücretsiz tasarlarız. Kaç sayfa düşünüyorsunuz?', ago(2, 5.19)],
    [3, 'guest_8f2a91bc44', 'user', 'Numaram 0536 000 00 08, öğleden sonra arayabilirsiniz', ago(2, 5)],
    [4, 'guest_8f2a91bc44', 'system', '[LEAD CAPTURED - Phone] Numaram 0536 000 00 08, öğleden sonra arayabilirsiniz', ago(2, 5)],
    [5, 'guest_8f2a91bc44', 'assistant', 'Teşekkürler, notunuzu aldım. Öğleden sonra aranacaksınız.', ago(2, 4.99)],
    [6, 'guest_41cc0912aa', 'user', 'Hi, do you also build booking sites for boat tours?', ago(0, 1.4)],
    [7, 'guest_41cc0912aa', 'assistant', 'Hello! Yes. A three-page site with a booking system starts at $540. Would you like to see an example?', ago(0, 1.39)],
    [8, 'guest_41cc0912aa', 'admin', 'Hi, this is Ömer. Happy to help, how many boats do you have?', ago(0, 1.2)],
    [9, 'guest_41cc0912aa', 'user', 'Two boats, eight tours a week in summer. Can guests pay a deposit online?', ago(0, 0.6)],
    [10, 'user_u-deniz', 'user', 'Alan adının şifresini nereye göndereyim?', ago(1, 4)],
    [11, 'user_u-deniz', 'assistant', 'Sipariş sayfanızdaki istek alanına yazabilir ya da hello@erpolart.com adresine gönderebilirsiniz.', ago(1, 3.99)],
    [12, 'guest_c70b55d1e2', 'user', 'Reklam filmi kaç günde hazır olur?', ago(6)],
    [13, 'guest_c70b55d1e2', 'assistant', '15 saniyelik film 3, 30 saniyelik film 5, 60 saniyelik film 7 iş gününde teslim edilir.', ago(5, 23.99)],
  ].map(([n, session_id, role, content, created_at]) => ({ id: n, session_id, role, content, created_at, project_code: 'erpolart' })),
  templates: [],
});

// Değişiklikler bu tarayıcıda durur; yeni sekmede açılan teklif sayfası da aynı veriyi görür
const KEY = 'adminOrnekVeri';
const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x?.orders) return x; } catch { /* yeniden kurulur */ } const x = start(); localStorage.setItem(KEY, JSON.stringify(x)); return x; };

// backend → routes/dbRoutes.js ucunun yaptığı işin küçük bir kopyası
export const run = async ({ table, method, body, filters = [], order, single }) => {
  await new Promise((r) => setTimeout(r, 180));
  const db = read(); const rows = db[table] || (db[table] = []);
  const match = (x) => filters.every((f) => f.type !== 'eq' || f.column === 'project_code' || x[f.column] === f.value);
  let data;
  if (method === 'POST') {
    data = [].concat(body).map((x) => ({ id: crypto.randomUUID(), created_at: new Date().toISOString(), ...x }));
    rows.unshift(...data);
  } else if (method === 'PATCH') {
    data = rows.filter(match); data.forEach((x) => Object.assign(x, body));
  } else if (method === 'DELETE') {
    data = rows.filter(match); db[table] = rows.filter((x) => !match(x));
  } else {
    data = rows.filter(match);
    if (order) data = [...data].sort((a, b) => (a[order.column] < b[order.column] ? -1 : 1) * (order.ascending ? 1 : -1));
  }
  if (method !== 'GET') localStorage.setItem(KEY, JSON.stringify(db));
  if (single && data.length !== 1) throw new Error('Kayıt bulunamadı');
  return { data: single ? data[0] : data, count: data.length };
};

// Canlı destek: yazdığınız mesaja birkaç saniye sonra ziyaretçi cevap verir
export const live = (events) => {
  const say = (sessionId, content, wait) => setTimeout(() => {
    const m = { sessionId, content, role: 'user', timestamp: new Date().toISOString() };
    events.new_message(m);
    run({ table: 'chat_messages', method: 'POST', body: { session_id: sessionId, role: 'user', content, created_at: m.timestamp, project_code: 'erpolart' } });
  }, wait);
  const socket = {
    connected: true,
    emit: (name, x) => { if (name === 'admin_send_message') say(x.sessionId, 'Teşekkürler, bekliyorum.', 5000); },
  };
  return [socket, () => {}];
};
