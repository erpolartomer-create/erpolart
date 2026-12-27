// Yönetim panelinin hesapları: kim cevap bekliyor, hangi talep siparişe döndü, hangi ay ne kadar geldi.
// Yalnızca saf işlevler. Kayıtları store/adminDataStore.js getirir, ekranlar pages/admin altındadır.
import account from '../locales/seaAccount.js';
import site from '../locales/seaPages.js';
import { TRY_PER_USD } from './webPricing.js';

export const { status: STATES, project: PROJECT } = account.tr;
const FORM = site.tr.contact;
const DAY = 24 * 60 * 60 * 1000;
const time = (d) => (d ? new Date(d).getTime() : 0);

export const tl = (n) => `₺${Math.round(n).toLocaleString('tr-TR')}`;

// Aramada büyük küçük harf ve Türkçe harf farkı aranmaz (İzmir = izmir, Çınar = cinar)
export const fold = (s) => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
// Telefon numarası boşluklu, ülke kodlu ya da sıfırla yazılsa da bulunur
export const has = (q, ...fields) => {
  const text = fold(fields.filter(Boolean).join(' ')); const want = fold(q).trim();
  if (text.includes(want)) return true;
  const n = want.replace(/[\s()+-]/g, '').replace(/^0+/, '');
  return /^\d{4,}$/.test(n) && text.replace(/[\s()+-]/g, '').includes(n);
};

/* ── İletişim ── */
// Ülke kodu yazılmamış Türkiye numarası tamamlanır: 0532…, 532… → 90532…  Ülkesi anlaşılmıyorsa boş döner.
export const dial = (phone) => {
  const raw = String(phone ?? '').trim();
  const n = raw.replace(/\D/g, '');
  if (/^(\+|00)/.test(raw)) return n.replace(/^00/, '');
  if (/^0[2-5]\d{9}$/.test(n)) return `9${n}`;
  if (/^[2-5]\d{9}$/.test(n)) return `90${n}`;
  return n.length > 10 && n[0] !== '0' ? n : '';
};
export const telLink = (phone) => (phone ? `tel:${String(phone).replace(/[^+\d]/g, '')}` : '');
export const waLink = (phone, text) => {
  const n = dial(phone);
  return n.length < 10 ? '' : `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};
// Adres bağlantıya kodlanarak girer: "x?bcc=baskasi@..." gibi yazılmış bir adres, yazdığınız e-postaya
// gizli alıcı ya da hazır metin ekleyemesin (adresi formu dolduran kişi yazar).
const mailTo = (to) => encodeURIComponent(String(to).trim()).replace(/%40/g, '@');
export const mailHref = (to) => (to ? `mailto:${mailTo(to)}` : '');
export const mailLink = (to, subject, body) => (to ? `mailto:${mailTo(to)}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}` : '');
export const mailKey = (x) => { const s = String(x || '').trim().toLowerCase(); return s.includes('@') ? s : ''; };
const personKey = (email, phone) => {
  if (mailKey(email)) return mailKey(email);
  const n = dial(phone) || String(phone || '').replace(/\D/g, '');
  return n.length >= 10 ? `tel:${n}` : '';
};
// Yazının dili: müşteriye onun dilinde cevap ve teklif hazırlamak için ilk tahmin; kararsız kalınca Türkçe
const WORDS = {
  tr: /[ğış]|\b(bir|ve|merhaba|selam|fiyat|için|kadar|var|bize?|saniye)\b/g,
  de: /ß|\b(wir|ich|und|eine?|unsere?|bitte|brauchen|guten|hallo|für|der|die|das|sekunden)\b/g,
  en: /\b(the|and|we|our|need|would|hello|please|looking|for|hi|you|is|to|seconds)\b/g,
};
export const guessLang = (text) => {
  const s = String(text || '').toLowerCase();
  const score = Object.entries(WORDS).map(([lang, rx]) => [lang, (s.match(rx) || []).length]);
  return score.reduce((best, x) => (x[1] > best[1] ? x : best))[0];
};

/* ── Siparişler ── */
export const PAID = ['paid', 'processing', 'development', 'revision', 'active'];
// Pano sütunları; set: siparişi o sütuna bırakınca verilecek durum
export const COLUMNS = [
  { id: 'odeme', name: 'Ödeme bekliyor', has: ['pending', 'failed'], set: 'pending' },
  { id: 'baslanacak', name: 'Başlanacak', has: ['paid', 'processing'], set: 'paid' },
  { id: 'hazirlik', name: STATES.development, has: ['development'], set: 'development' },
  { id: 'duzeltme', name: STATES.revision, has: ['revision'], set: 'revision' },
  { id: 'yayinda', name: STATES.active, has: ['active'], set: 'active' },
];
// Sunucu bu durumlarda müşteriye kendiliğinden e-posta yollar (backend → routes/dbRoutes.js)
export const MAILED = ['development', 'revision', 'active'];
export const TIERS = { corporate: 'Kurumsal', pro: 'Pro', premium: 'Premium', platinum: 'Platinum' };
export const SOURCES = { projects: 'Web sitesi', saas: 'Özel yazılım', automations: 'Otomasyon', proposal: 'Teklif', template: 'Hazır şablon' };

export const who = (o) => o.full_name || o.email || 'Adsız müşteri';
export const workOf = (o) => {
  const d = o.order_details || {};
  if (o.templates?.name) return o.templates.name;
  if (d.project) return d.project;
  if (d.pages) return d.pages === 1 ? 'Tek sayfalık web sitesi' : `${d.pages} sayfalık web sitesi`;
  return d.source && d.source !== 'projects' ? SOURCES[d.source] || PROJECT : PROJECT;
};
export const paidAt = (o) => o.paid_at || o.created_at;

// Siparişten gelen para, ₺ olarak. about: karşılık hesaplandıysa nedeni
//   usd  → dolarla ödendi, sitedeki sabit kurla çevrildi · list → tahsilat kaydı yok, liste fiyatı yazıldı
export const income = (o) => {
  if (!PAID.includes(o.status)) return null;
  const got = Number(o.paid_amount);
  const unit = o.paid_currency || 'TL';
  if (got > 0 && ['TL', 'TRY'].includes(unit)) return { tl: got };
  if (got > 0 && unit === 'USD') return { tl: got * TRY_PER_USD, about: 'usd' };
  const list = (Number(o.amount) || 0) + (Number(o.monthly_fee) || 0);
  return list > 0 ? { tl: list * TRY_PER_USD, about: 'list' } : null;
};

export const monthKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`; };
export const months = (orders, now = Date.now(), count = 12) => {
  const n = new Date(now);
  const list = Array.from({ length: count }, (_, i) => {
    const date = new Date(n.getFullYear(), n.getMonth() - (count - 1 - i), 1);
    return { key: monthKey(date), date, tl: 0, count: 0, about: [] };
  });
  const by = Object.fromEntries(list.map((m) => [m.key, m]));
  orders.forEach((o) => {
    const got = income(o); const m = got && by[monthKey(paidAt(o))];
    if (!m) return;
    m.tl += got.tl; m.count += 1;
    if (got.about && !m.about.includes(got.about)) m.about.push(got.about);
  });
  return list;
};
// Grafiğin üst sınırı: en büyük değerin üstündeki ilk yuvarlak sayı
export const niceTop = (max) => {
  if (!(max > 0)) return 0;
  const unit = 10 ** Math.floor(Math.log10(max));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * unit).find((x) => x >= max * 0.999);
};
// Eksende kısa yazım: 9.500 → ₺9.500, 60.000 → ₺60 bin, 1.250.000 → ₺1,25 milyon
export const shortTl = (n) => {
  if (n < 10000) return tl(n);
  const [k, name] = n < 1e6 ? [1e3, 'bin'] : [1e6, 'milyon'];
  return `₺${(n / k).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${name}`;
};

/* ── Talepler ── */
const TALK = { Email: 'Sohbette e-posta adresi bıraktı', Phone: 'Sohbette telefon numarası bıraktı', 'Channel Preference': 'Sohbette kendisine ulaşılmasını istedi' };
const BUDGETS = [250, 1000, 2500]; // ContactPage.jsx ile aynı
// İletişim formu, yazılan işletme adını formun dilinde mesajın başına ekler (ContactPage.jsx)
const BRANDS = Object.entries(site).map(([lang, x]) => [lang, x.contact.brand]);
// Formun önceki hâlinden kalan kayıtlar: bu seçenekler artık formda yok ama eski talepler okunur kalmalı
const OLD_SERVICES = { ai_saas: 'Özel yazılım', automation: 'Otomasyon', enterprise: 'Kurumsal platform' };
const OLD_BUDGETS = { '2.5k-5k': [2500, 5000], '5k-10k': [5000, 10000], '10k+': [10000] };
const budgetText = (k) => {
  if (FORM.budgets[k]) return FORM.budgets[k].replace(/\{(\d)\}/g, (_, i) => tl(BUDGETS[i] * TRY_PER_USD));
  const [from, to] = (OLD_BUDGETS[k] || []).map((x) => tl(x * TRY_PER_USD));
  if (to) return `${from} – ${to}`;
  return from ? `${from} üstü` : k || '';
};

// leads tablosuna beş ayrı yerden kayıt düşer; hepsi aynı biçime çevrilir.
//   form: iletişim formu · film: reklam filmi formu · change: teklif sayfasından değişiklik isteği
//   chat: sohbette bırakılan iletişim bilgisi · order: ödeme sayfasının kopyası (sipariş ayrıca kayıtlıdır)
export const readLead = (l) => {
  const base = { id: l.id, at: l.created_at, doneAt: l.done_at || '', email: mailKey(l.email), phone: l.phone || '', company: l.company || '', name: l.name || '', text: l.message || '', service: l.service_type || '', what: '', budget: '', when: '' };
  const done = (more) => {
    const x = { ...base, ...more };
    return { ...x, lang: x.lang || guessLang(l.message), who: x.name || x.email || x.phone || (x.kind === 'chat' ? 'Sohbet ziyaretçisi' : 'Adsız ziyaretçi'), key: personKey(x.email, x.phone) };
  };
  const text = String(l.message || '');

  if (l.service_type === 'revision_request') {
    const m = /^\[Teklif: ([\s\S]*?) \| ID: ([0-9a-f-]{36})\]\s*([\s\S]*)$/i.exec(text);
    return done({ kind: 'change', what: 'Teklifte değişiklik istiyor', offerId: m?.[2] || '', offerName: m?.[1] || '', text: m ? m[3] : text });
  }
  if (l.service_type === 'chat') {
    const m = /^\[Chatbot – (.+?)\] ([\s\S]*?)(?: \| session: (\S+))?$/.exec(text);
    return done({ kind: 'chat', name: '', what: TALK[m?.[1]] || 'Sohbetten geldi', session: m?.[3] || '', text: m ? m[2] : text });
  }
  if (SOURCES[l.service_type] && /^\d+(\.\d+)?$/.test(String(l.budget || ''))) {
    return done({ kind: 'order', what: 'Ödeme sayfasını doldurdu' });
  }
  const film = /^Marka: (.*)\nTelefon: (.*)\nPaket: (.*)\n*([\s\S]*)$/.exec(text);
  if (film) {
    const [, brand, phone, pack, rest] = film.map((x) => (x === '-' ? '' : x));
    return done({ kind: 'film', what: l.service_type === 'social_media' ? 'Sosyal medya yönetimi istiyor' : 'Reklam filmi istiyor', pack, company: base.company || brand, phone: base.phone || phone, text: rest.trim() });
  }
  const service = FORM.services[l.service_type] || SOURCES[l.service_type] || OLD_SERVICES[l.service_type] || l.service_type;
  const [lang, label] = BRANDS.find(([, x]) => text.startsWith(x)) || [];
  const [, brand, rest] = label ? /^(.*)\n*([\s\S]*)$/.exec(text.slice(label.length)) : [];
  return done({ kind: 'form', ...(label && { lang, company: base.company || brand.trim(), text: rest.trim() }), what: service ? `${service} istiyor` : 'Yazdı', budget: budgetText(l.budget), when: FORM.times[l.timeline] || l.timeline || '' });
};

export const STAGES = { new: 'Cevap bekliyor', done: 'Cevaplandı', offered: 'Teklif verildi', ordered: 'Sipariş açtı', customer: 'Müşteri oldu', old: 'Eski kayıt' };
// Bir aydan eski ve işaretlenmemiş talep iş listesine girmez
const FRESH = 30 * DAY;
export const stageOf = (l, { orders, offers, chats = [], now = Date.now() }) => {
  const from = time(l.at);
  const mine = l.email ? orders.filter((o) => mailKey(o.email) === l.email && time(o.created_at) >= from - DAY / 24) : [];
  if (mine.some((o) => PAID.includes(o.status))) return 'customer';
  if (mine.length) return 'ordered';
  if (l.kind === 'order') return 'old';
  if (l.kind !== 'change' && l.email && offers.some((p) => mailKey(p.lead_email) === l.email && time(p.created_at) >= from)) return 'offered';
  if (l.doneAt) return 'done';
  if (l.session && chats.some((m) => m.session_id === l.session && m.role === 'admin' && time(m.created_at) >= from)) return 'done';
  return now - from > FRESH ? 'old' : 'new';
};

/* ── Teklifler ── */
export const readOffer = (p) => {
  let f = p.features;
  if (typeof f === 'string') { try { f = JSON.parse(f); } catch { f = null; } }
  return {
    ...p,
    lead_name: p.lead_name === 'Unknown' ? '' : p.lead_name || '',
    lead_email: mailKey(p.lead_email),
    f: f && typeof f === 'object' && !Array.isArray(f) ? f : {},
  };
};
export const OFFER_STATES = { open: 'Cevap bekleniyor', change: 'Değişiklik istedi', ordered: 'Ödeme bekliyor', paid: 'Kabul edildi' };
// Sunucu siparişe teklif numarasını yazar; eski kayıtlarda aynı müşteri ve aynı tutar aranır
export const orderOfOffer = (p, orders) => {
  const mine = orders.filter((o) => (o.order_details?.proposal_id
    ? o.order_details.proposal_id === p.id
    : mailKey(o.email) && mailKey(o.email) === mailKey(p.lead_email) && Number(o.amount) === Number(p.amount) && time(o.created_at) >= time(p.created_at)));
  return mine.find((o) => PAID.includes(o.status)) || mine[0];
};
export const offerState = (p, { orders, leads }) => {
  const order = orderOfOffer(p, orders);
  if (order && PAID.includes(order.status)) return 'paid';
  if (leads.some((l) => l.offerId === p.id && l.stage === 'new')) return 'change';
  return order ? 'ordered' : 'open';
};

/* ── Sohbetler ── */
const MAIL_RX = /[\w.%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
// Ülke kodlu numara, Türkiye cep numarası ya da alan kodlu sabit hat; fiyat ve tarih yazımları eşleşmez
const TEL_RX = /(?:\+|\b00)\d[\d\s().-]{8,}\d|\b0?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b|\b0[2-4]\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/;
// messages: yeniden eskiye. members: { üye no: ad }. seen: { oturum: son okunan an }; start'tan önceki mesajlar okunmuş sayılır
export const sessionsOf = (messages, { seen = {}, start = 0, members = {} } = {}) => {
  const all = new Map();
  messages.forEach((m) => {
    let s = all.get(m.session_id);
    if (!s) { s = { id: String(m.session_id), last: null, askedAt: 0, email: '', phone: '', count: 0 }; all.set(m.session_id, s); }
    if (m.role === 'system') return;
    s.count += 1;
    if (!s.last) s.last = m;
    if (m.role !== 'user') return;
    const text = String(m.content || '');
    if (!s.askedAt) s.askedAt = time(m.created_at);
    if (!s.email) s.email = MAIL_RX.exec(text)?.[0] || '';
    if (!s.phone) s.phone = TEL_RX.exec(text)?.[0]?.trim() || '';
  });
  return [...all.values()].filter((s) => s.last).map((s) => {
    const no = s.id.replace(/^(user_|guest_)/, '');
    return {
      ...s,
      name: members[no] || s.email || s.phone || `${s.id.startsWith('user_') ? 'Üye' : 'Ziyaretçi'} ${no.slice(0, 5)}`,
      at: s.last.created_at,
      waiting: s.last.role === 'user',
      unread: s.askedAt > Math.max(time(seen[s.id]), start),
    };
  });
};

// Adında, iletişim bilgisinde ya da herhangi bir mesajında aranan geçen sohbetler; found: bulunan mesaj
export const chatsWith = (q, sessions, messages) => {
  if (!q.trim()) return sessions;
  const hit = new Map();
  messages.forEach((m) => { if (m.role !== 'system' && !hit.has(m.session_id) && has(q, m.content)) hit.set(m.session_id, m.content); });
  return sessions.filter((s) => hit.has(s.id) || has(q, s.name, s.email, s.phone)).map((s) => ({ ...s, found: hit.get(s.id) }));
};

/* ── Müşteriler ── */
export const people = ({ orders, leads, offers }) => {
  const all = new Map();
  const of = (key, at) => {
    if (!all.has(key)) all.set(key, { key, name: '', email: '', phone: '', company: '', orders: [], leads: [], offers: [], tl: 0, about: false, first: at, last: at });
    const p = all.get(key);
    if (time(at) < time(p.first)) p.first = at;
    if (time(at) > time(p.last)) p.last = at;
    return p;
  };
  const fill = (p, x) => Object.keys(x).forEach((k) => { if (!p[k] && x[k]) p[k] = x[k]; });
  orders.forEach((o) => {
    const key = personKey(o.email, o.customer_phone); if (!key) return;
    const p = of(key, paidAt(o)); const got = income(o);
    p.orders.push(o);
    p.tl += got?.tl || 0;
    p.about = p.about || Boolean(got?.about);
    fill(p, { name: o.full_name, email: o.email, phone: o.customer_phone, company: o.order_details?.company });
  });
  offers.forEach((x) => {
    const key = personKey(x.lead_email); if (!key) return;
    const p = of(key, x.created_at);
    p.offers.push(x);
    fill(p, { name: x.lead_name, email: x.lead_email });
  });
  leads.forEach((l) => {
    if (!l.key) return;
    const p = of(l.key, l.at);
    p.leads.push(l);
    fill(p, { name: l.name, email: l.email, phone: l.phone, company: l.company });
  });
  return [...all.values()]
    .map((p) => ({ ...p, name: p.name || p.email || p.phone, paid: p.orders.some((o) => PAID.includes(o.status)) }))
    .sort((a, b) => time(b.last) - time(a.last));
};

/* ── Olaylar: son hareketler ve bir müşterinin geçmişi ── */
const SAID = { change: 'teklifte değişiklik istedi', chat: 'sohbette iletişim bilgisi bıraktı' };
export const eventsOf = ({ orders, leads, offers }) => [
  ...leads.filter((l) => l.kind !== 'order').map((l) => ({ id: `t${l.id}`, kind: 'lead', at: l.at, who: l.who, text: SAID[l.kind] || 'yazdı', more: SAID[l.kind] ? '' : l.what, to: `/admin/messages?talep=${l.id}` })),
  ...offers.map((p) => ({ id: `f${p.id}`, kind: 'offer', at: p.created_at, who: p.lead_name || p.lead_email || 'Müşteri', text: 'için teklif hazırlandı', more: p.project_name, to: `/admin/offers?teklif=${p.id}` })),
  ...orders.flatMap((o) => {
    const row = { who: who(o), more: workOf(o), to: `/admin/orders?siparis=${o.id}` };
    const paid = { ...row, id: `o${o.id}`, kind: 'paid', at: paidAt(o), text: 'ödedi', order: o };
    const asked = { ...row, id: `s${o.id}`, kind: 'order', at: o.created_at, text: o.status === 'failed' ? 'sipariş verdi, ödemesi geçmedi' : 'sipariş verdi' };
    if (!PAID.includes(o.status)) return [asked];
    // Ödeme anı ayrıca kayıtlıysa sipariş ve ödeme iki ayrı satırdır
    return o.paid_at ? [paid, asked] : [paid];
  }),
].sort((a, b) => time(b.at) - time(a.at));

/* ── Sıradaki işler ── */
export const waited = (at, now = Date.now()) => {
  const min = Math.floor((now - time(at)) / 60000);
  if (min < 5) return 'yeni geldi';
  if (min < 60) return `${min} dakikadır bekliyor`;
  return min < 1440 ? `${Math.floor(min / 60)} saattir bekliyor` : `${Math.floor(min / 1440)} gündür bekliyor`;
};
export const todos = ({ orders, leads, offers, sessions, now = Date.now() }) => {
  const age = (at) => now - time(at);
  const list = [];
  const add = (rank, kind, x) => list.push({ rank, kind, ...x });

  sessions.filter((s) => s.waiting && age(s.at) < 2 * DAY)
    .forEach((s) => add(0, 'chat', { id: s.id, at: s.at, who: s.name, text: 'Sohbette cevap bekliyor', more: s.last.content, to: `/admin/chat?oturum=${encodeURIComponent(s.id)}`, act: 'Cevapla' }));
  leads.filter((l) => l.stage === 'new')
    .forEach((l) => add(2, 'lead', { id: l.id, at: l.at, who: l.who, text: l.what, more: l.text, to: `/admin/messages?talep=${l.id}`, act: 'Cevapla' }));
  orders.forEach((o) => {
    const x = { id: o.id, who: who(o), more: workOf(o), to: `/admin/orders?siparis=${o.id}` };
    // news: müşterinin sipariş sayfasından gönderip sizin henüz açmadığınız bilgi (store/adminDataStore.js)
    if (o.news && PAID.includes(o.status)) { add(1, 'info', { ...x, text: 'Bilgi ya da düzeltme gönderdi', more: o.project_notes || o.brand_name || x.more, act: 'Aç' }); return; }
    if (['paid', 'processing'].includes(o.status)) add(1, 'paid', { ...x, at: paidAt(o), text: 'Ödedi, işe başlanmadı', act: 'Başla' });
    if (o.status === 'revision') add(3, 'fix', { ...x, text: 'Düzeltme istiyor', more: o.project_notes || x.more, act: 'Aç' });
    if (o.status === 'development') add(4, 'make', { ...x, text: 'Hazırlanıyor', act: 'Aç' });
    // Yarım kalan ödeme: müşterinin yalnızca son denemesi; yeni açılan siparişe bir saat tanınır
    const left = o.status === 'failed' || (o.status === 'pending' && age(o.created_at) > DAY / 24);
    const again = orders.some((y) => y !== o && mailKey(y.email) && mailKey(y.email) === mailKey(o.email) && time(y.created_at) > time(o.created_at));
    if (left && !again && age(o.created_at) < 7 * DAY) add(5, 'failed', { ...x, at: o.created_at, text: o.status === 'failed' ? 'Ödemesi geçmedi' : 'Ödemeyi tamamlamadı', act: 'Ulaş' });
  });
  offers.filter((p) => p.state === 'open' && age(p.created_at) > 3 * DAY && age(p.created_at) < 21 * DAY)
    .forEach((p) => add(6, 'offer', { id: p.id, at: p.created_at, who: p.lead_name || p.lead_email, text: 'Teklife cevap vermedi', more: p.project_name, to: `/admin/offers?teklif=${p.id}`, act: 'Hatırlat' }));

  return list.sort((a, b) => a.rank - b.rank || time(a.at) - time(b.at));
};

// Son 90 günde kaç talep geldi; kaç teklif, sipariş ve ödeme oldu
export const flow = ({ orders, leads, offers, now = Date.now() }, days = 90) => {
  const fresh = (at) => now - time(at) < days * DAY;
  const mine = orders.filter((o) => fresh(o.created_at));
  return [
    ['Talep', leads.filter((l) => l.kind !== 'order' && fresh(l.at)).length, '/admin/messages?liste=hepsi'],
    ['Teklif', offers.filter((p) => fresh(p.created_at)).length, '/admin/offers'],
    ['Sipariş', mine.length, '/admin/orders'],
    ['Ödeme', mine.filter((o) => PAID.includes(o.status)).length, '/admin/orders'],
  ];
};

/* ── Dışa aktarma ── */
// Excel'in Türkçe sürümü noktalı virgül ve ondalıkta virgül bekler.
// = + - @ ile başlayan metin formül sayılmasın diye başına ' konur.
export const csv = (rows) => `\ufeff${rows.map((r) => r.map((v) => {
  if (typeof v === 'number') return String(v).replace('.', ',');
  const s = String(v ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[;"\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}).join(';')).join('\r\n')}`;
