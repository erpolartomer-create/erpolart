import { renderBrandEmail, detailCard, kvRow, siteUrl, emailValue, escapeHtml as esc, PALETTE as C, EMAIL_MONO as MONO } from './emailShell.js';

const SITE = 'https://erpolart.com';
const pick = (map, lang) => map[String(lang || 'tr').toLowerCase().slice(0, 2)] || map.tr;
const mono = (v) => `<span style="font-family:${MONO};font-size:15px;color:${C.text};">${v}</span>`;
const strong = (v) => `<strong style="font-weight:700;color:${C.text};">${v}</strong>`;
const para = (html, last) => `<p style="margin:0 0 ${last ? 0 : 20}px;">${html}</p>`;
const MAIL = `<a href="mailto:hello@erpolart.com" style="color:${C.text};text-decoration:underline;">hello@erpolart.com</a>`;
// Konu satırına giren serbest metin: satır sonu olmaz, uzunluğu sınırlıdır
const oneLine = (v, max = 140) => String(v ?? '').replace(/[\r\n]+/g, ' ').slice(0, max);
// Sitedeki "Sipariş no" ile aynı (src/locales/seaAccount.js → no)
const ORDER_NO = { tr: 'Sipariş no', en: 'Order no.', de: 'Bestellnr.' };

// Çağıranın verdiği başlık ve satır adı ("Sipariş Bilgisi Geldi") düz yazıma çevrilir: ilk sözcükten sonrakilerin
// baş harfi küçülür. İçinde başka büyük harf olan sözcüğe (PayTR, SMS) dokunulmaz; başlığa özel ad yazılmamalıdır.
const sentenceCase = (v) => String(v ?? '').split(' ')
  .map((w, i) => (i > 0 && /^\p{Lu}\p{Ll}+[.,:;!?]?$/u.test(w) ? w.toLocaleLowerCase('tr') : w)).join(' ');
// Yönetici e-postasının başlığı: düz yazım, sonunda tek nokta
const heading = (v) => `${esc(sentenceCase(v).replace(/[.\s]+$/, ''))}.`;
// Satırdaki e-posta adresi tıklanabilir yazılır; adrese benzemeyen değer düz metin olur
const mailValue = (v) => emailValue(v) || esc(v || '-');

/* ───────────────── Ödeme Başarısız (müşteri) ───────────────── */
export const paymentFailedEmail = ({ lang, orderId, productName, amount, currency = '$', retryUrl }) => {
  productName = esc(productName);
  const T = pick({
    tr: { subject: 'Ödemeniz tamamlanamadı — ErpolArt', eyebrow: 'Siparişiniz', title: 'Ödemeniz tamamlanamadı.',
      subtitle: 'Kartınızdan tahsilat yapılmadı.', cta: 'Yeniden deneyin', amount: 'Tutar',
      body: `${strong(productName)} için ödeme işlemi tamamlanamadı. Aşağıdaki düğmeyle yeniden deneyebilirsiniz. Sorun sürerse ${MAIL} adresine yazabilirsiniz.` },
    en: { subject: 'Your payment did not go through — ErpolArt', eyebrow: 'Your order', title: 'Your payment did not go through.',
      subtitle: 'Your card was not charged.', cta: 'Try again', amount: 'Amount',
      body: `${strong(productName)}: the payment could not be completed. You can try again with the button below. If the problem continues, write to us at ${MAIL}.` },
    de: { subject: 'Ihre Zahlung wurde nicht abgeschlossen — ErpolArt', eyebrow: 'Ihre Bestellung', title: 'Ihre Zahlung wurde nicht abgeschlossen.',
      subtitle: 'Ihre Karte wurde nicht belastet.', cta: 'Erneut versuchen', amount: 'Betrag',
      body: `Die Zahlung für ${strong(productName)} konnte nicht abgeschlossen werden. Über die Schaltfläche unten können Sie es erneut versuchen. Wenn das Problem bestehen bleibt, schreiben Sie uns an ${MAIL}.` },
  }, lang);

  const rows = kvRow(pick(ORDER_NO, lang), mono(esc(orderId || '-'))) +
               kvRow(T.amount, esc(`${amount} ${currency}`));

  return {
    subject: T.subject,
    html: renderBrandEmail({
      lang, accent: C.warn, eyebrow: T.eyebrow, title: T.title, subtitle: T.subtitle,
      preheader: `${T.title} ${T.subtitle}`,
      bodyHtml: para(T.body) + detailCard(rows),
      ctaText: T.cta, ctaUrl: retryUrl || siteUrl(lang),
    }),
  };
};

/* ───────────────── Durum Güncelleme (müşteri) ───────────────── */
// Durum adları sitedekiyle aynı anlamdadır (src/locales/seaAccount.js → status): hazırlanıyor, düzeltme, yayında.
// kind isteğe bağlıdır (siparişin order_details.kind değeri): 'film' ya da 'custom' verilirse "yayında" yerine
// "teslim edildi" yazılır; sipariş sayfası da web sitesi olmayan işte öyle der (seaAccount.js → order.done).
// Verilmezse iş web sitesi sayılır.
export const statusUpdateEmail = ({ lang, status, orderId, productName, kind }) => {
  productName = esc(productName);
  const thanks = { tr: 'Bizi seçtiğiniz için teşekkür ederiz.', en: 'Thank you for choosing us.', de: 'Danke, dass Sie sich für uns entschieden haben.' };
  const delivered = (tr, en, de) => ({
    tr: { title: tr, body: `${strong(productName)} teslim edildi. Ayrıntıları sipariş sayfanızda bulabilirsiniz. ${thanks.tr}` },
    en: { title: en, body: `${strong(productName)} has been delivered. You will find the details on your order page. ${thanks.en}` },
    de: { title: de, body: `${strong(productName)} wurde geliefert. Die Einzelheiten finden Sie auf Ihrer Bestellseite. ${thanks.de}` },
  });
  const byStatus = {
    development: {
      tr: { title: 'Çalışmaya başladık.',
        body: `${strong(productName)} hazırlanıyor. Hangi aşamada olduğunu sipariş sayfanızdan görebilir, değişiklik isteklerinizi de oradan iletebilirsiniz.` },
      en: { title: 'We have started work.',
        body: `${strong(productName)} is in progress. On your order page you can see which stage it is at and send us the changes you want.` },
      de: { title: 'Wir haben mit der Arbeit begonnen.',
        body: `${strong(productName)} ist in Arbeit. Auf Ihrer Bestellseite sehen Sie den Stand und können uns Ihre Änderungswünsche schicken.` },
    },
    revision: {
      tr: { title: 'Değişiklik isteğinizi aldık.',
        body: `${strong(productName)} için değişiklik isteğiniz bize ulaştı, üzerinde çalışıyoruz. Tamamlandığında size haber veririz.` },
      en: { title: 'We received your change request.',
        body: `${strong(productName)}: your change request has reached us and we are working on it. We will let you know when it is done.` },
      de: { title: 'Ihr Änderungswunsch ist angekommen.',
        body: `Ihr Änderungswunsch für ${strong(productName)} ist bei uns angekommen, wir arbeiten daran. Wir melden uns, sobald er umgesetzt ist.` },
    },
    active: (kind === 'film' && delivered('Filminiz teslim edildi.', 'Your film has been delivered.', 'Ihr Film wurde geliefert.')) ||
      (kind === 'custom' && delivered('Siparişiniz teslim edildi.', 'Your order has been delivered.', 'Ihre Bestellung wurde geliefert.')) || {
      tr: { title: 'Siteniz yayında.',
        body: `${strong(productName)} artık yayında. Ayrıntıları sipariş sayfanızda bulabilirsiniz. ${thanks.tr}` },
      en: { title: 'Your site is live.',
        body: `${strong(productName)} is now live. You will find the details on your order page. ${thanks.en}` },
      de: { title: 'Ihre Website ist online.',
        body: `${strong(productName)} ist jetzt online. Die Einzelheiten finden Sie auf Ihrer Bestellseite. ${thanks.de}` },
    },
  };
  const subj = pick({
    tr: { development: 'Siparişiniz hazırlanıyor — ErpolArt', revision: 'Değişiklik isteğinizi aldık — ErpolArt' },
    en: { development: 'Your order is in progress — ErpolArt', revision: 'We received your change request — ErpolArt' },
    de: { development: 'Ihre Bestellung ist in Arbeit — ErpolArt', revision: 'Ihr Änderungswunsch ist angekommen — ErpolArt' },
  }, lang);

  // Tanınmayan durum "hazırlanıyor" sayılır
  const known = Object.hasOwn(byStatus, status) ? status : 'development';
  const T = pick(byStatus[known], lang);
  const eyebrow = pick({ tr: 'Siparişiniz', en: 'Your order', de: 'Ihre Bestellung' }, lang);
  const cta = pick({ tr: 'Siparişinizi görün', en: 'View your order', de: 'Bestellung ansehen' }, lang);

  return {
    // Yayına alma ya da teslim e-postasının konusu başlığın kendisidir ("Siteniz yayında — ErpolArt")
    subject: known === 'active' ? `${T.title.slice(0, -1)} — ErpolArt` : subj[known],
    html: renderBrandEmail({
      lang, accent: known === 'active' ? C.success : C.peach, eyebrow, title: T.title,
      preheader: T.title,
      bodyHtml: para(T.body) + detailCard(kvRow(pick(ORDER_NO, lang), mono(esc(orderId || '-')))),
      ctaText: cta, ctaUrl: siteUrl(lang, '/dashboard'),
    }),
  };
};

/* ───────────────── İletişim Otomatik Yanıt (müşteri) ───────────────── */
export const contactReplyEmail = ({ lang }) => {
  // GÜVENLİK: bu e-posta sahipliği doğrulanmamış bir adrese gider; içine ziyaretçinin
  // yazdığı hiçbir metin (ad dahil) konmaz. Metin tamamen sabittir.
  const T = pick({
    tr: { subject: 'Mesajınızı aldık — ErpolArt', eyebrow: 'Teşekkür ederiz', title: 'Mesajınızı aldık.', cta: 'Yaptığımız işlere bakın',
      body: `Merhaba, mesajınız bize ulaştı. Genellikle ${strong('24 saat')} içinde yanıt veririz. Bu arada yaptığımız işlere göz atabilirsiniz.` },
    en: { subject: 'We received your message — ErpolArt', eyebrow: 'Thank you', title: 'We received your message.', cta: 'See our work',
      body: `Hello, your message has reached us. We usually reply within ${strong('24 hours')}. In the meantime, you are welcome to look at our work.` },
    de: { subject: 'Wir haben Ihre Nachricht erhalten — ErpolArt', eyebrow: 'Vielen Dank', title: 'Wir haben Ihre Nachricht erhalten.', cta: 'Unsere Arbeiten ansehen',
      body: `Guten Tag, Ihre Nachricht ist bei uns angekommen. Wir antworten in der Regel innerhalb von ${strong('24 Stunden')}. In der Zwischenzeit können Sie sich gern unsere Arbeiten ansehen.` },
  }, lang);

  return {
    subject: T.subject,
    html: renderBrandEmail({
      lang, eyebrow: T.eyebrow, title: T.title, preheader: T.title,
      bodyHtml: para(T.body, true),
      ctaText: T.cta, ctaUrl: siteUrl(lang, '/projects'),
    }),
  };
};

/* ───────────────── Admin: Yeni Ödeme (sana, TR) ───────────────── */
// amount/currency = gerçekte TAHSİL EDİLEN tutar. Opsiyoneller: listPrice (USD liste
// fiyatı), installments, merchantOid (iade için), company, warning (tutar uyuşmazlığı).
export const adminNewOrderEmail = ({
  orderId, productName, amount, currency = '$', customerName, customerEmail, customerPhone,
  listPrice, installments, merchantOid, company, warning, path = '/admin/orders',
}) => ({
  subject: oneLine(`${warning ? 'Tutar uyuşmazlığı — ' : ''}Yeni ödeme: ${amount} ${currency} — ${productName}`),
  html: renderBrandEmail({
    lang: 'tr', accent: warning ? C.warn : C.success,
    eyebrow: warning ? 'Tutar uyuşmazlığı' : 'Yeni ödeme', title: 'Yeni sipariş ödendi.',
    subtitle: warning ? 'Ödeme alındı ama tutar beklenenden düşük. Kontrol edin.' : '',
    preheader: esc(`Yeni ödeme: ${amount} ${currency}`),
    bodyHtml:
      (warning ? `<p style="margin:0 0 20px;font-weight:700;color:${C.warn};">${esc(warning)}</p>` : '') +
      detailCard(
        kvRow('Ürün / hizmet', esc(productName || '-')) +
        kvRow('Tahsil edilen', esc(`${amount} ${currency}`)) +
        (listPrice ? kvRow('Liste fiyatı', esc(listPrice)) : '') +
        (installments ? kvRow('Ödeme', esc(installments)) : '') +
        kvRow('Sipariş no', mono(esc(orderId || '-'))) +
        (merchantOid ? kvRow('PayTR işlem no', mono(esc(merchantOid))) : '') +
        kvRow('Müşteri', esc(customerName || '-')) +
        (company ? kvRow('Firma', esc(company)) : '') +
        kvRow('E-posta', mailValue(customerEmail)) +
        kvRow('Telefon', esc(customerPhone || '-'))
      ),
    ctaText: 'Siparişi açın', ctaUrl: `${SITE}${path}`,
  }),
});

/* ───────────────── Admin: Ödeme Uyarısı (çift ödeme vb. — sana, TR) ───────────────── */
export const adminPaymentAlertEmail = ({ title, detail, orderId, merchantOid, amount, currency = '₺', customerName, customerEmail, path = '/admin/orders' }) => ({
  subject: `${sentenceCase(title)} — sipariş ${orderId}`,
  html: renderBrandEmail({
    lang: 'tr', accent: C.warn, eyebrow: 'Ödeme uyarısı', title: heading(title),
    subtitle: 'Elle kontrol gerekiyor.', preheader: esc(`${sentenceCase(title)}: sipariş ${orderId}`),
    bodyHtml:
      para(esc(detail || '')) +
      detailCard(
        kvRow('Tutar', esc(`${amount} ${currency}`)) +
        kvRow('Sipariş no', mono(esc(orderId || '-'))) +
        kvRow('PayTR işlem no', mono(esc(merchantOid || '-'))) +
        kvRow('Müşteri', esc(customerName || '-')) +
        kvRow('E-posta', mailValue(customerEmail))
      ),
    ctaText: 'Siparişi açın', ctaUrl: `${SITE}${path}`,
  }),
});

/* ───────────────── Teklif (müşteri) ───────────────── */
// Panelde hazırlanan teklifin bağlantısı. Sözler paneldeki hazır mektupla uyumludur (src/locales/replies.js → offer).
export const proposalEmail = ({ lang, name, project, price, timeline, url }) => {
  const T = pick({
    tr: { subject: 'Teklifiniz hazır', hi: 'Merhaba', eyebrow: 'Size özel teklif', title: 'Teklifiniz hazır.', price: 'Tutar', time: 'Teslim süresi', cta: 'Teklifi açın',
      body: 'Yapılacak işin ayrıntıları teklif sayfanızda. Değişmesini istediğiniz bir şey olursa o sayfadan yazabilir, uygunsa yine oradan onaylayabilirsiniz.' },
    en: { subject: 'Your offer is ready', hi: 'Hello', eyebrow: 'Your personal offer', title: 'Your offer is ready.', price: 'Price', time: 'Delivery time', cta: 'Open the offer',
      body: 'You will find the details of the work on your offer page. If you would like to change anything, write to us there. If it suits you, you can approve it on the same page.' },
    de: { subject: 'Ihr Angebot ist fertig', hi: 'Guten Tag', eyebrow: 'Ihr persönliches Angebot', title: 'Ihr Angebot ist fertig.', price: 'Preis', time: 'Lieferzeit', cta: 'Angebot öffnen',
      body: 'Die Einzelheiten finden Sie auf Ihrer Angebotsseite. Wenn Sie etwas ändern möchten, schreiben Sie uns dort. Wenn alles passt, können Sie das Angebot auf derselben Seite freigeben.' },
  }, lang);
  return {
    subject: oneLine(`${T.subject}: ${project}`),
    html: renderBrandEmail({
      lang, eyebrow: T.eyebrow, title: T.title, subtitle: esc(project), preheader: esc(`${project}, ${price}`),
      bodyHtml:
        para(`${T.hi}${name ? ` ${esc(name)}` : ''},`) + para(T.body) +
        detailCard(kvRow(T.price, esc(price)) + (timeline ? kvRow(T.time, esc(timeline)) : '')),
      ctaText: T.cta, ctaUrl: url,
    }),
  };
};

/* ───────────────── Admin: Müşterinin gönderdiği bilgi ya da değişiklik isteği (sana, TR) ───────────────── */
// rows: [başlık, değer] listesi, boş değer yazılmaz. path: panelde açılacak kayıt.
export const adminCustomerRequestEmail = ({ title, name, rows, path }) => ({
  subject: oneLine(`${sentenceCase(title)} — ${name || 'Müşteri'}`),
  html: renderBrandEmail({
    lang: 'tr', eyebrow: 'Müşteriden', title: heading(title),
    preheader: esc(`${sentenceCase(title)}: ${name || ''}`),
    bodyHtml: detailCard(
      rows.filter(([, v]) => v).map(([k, v]) => kvRow(
        esc(sentenceCase(k)),
        emailValue(v) || esc(String(v).slice(0, 4000)).replace(/\n/g, '<br>')
      )).join('')
    ),
    ctaText: 'Panelde açın', ctaUrl: `${SITE}${path}`,
  }),
});

/* ───────────────── Admin: Yeni İletişim Talebi (sana, TR) ───────────────── */
// Formdaki seçeneklerin adı (src/locales/seaPages.js → contact.services ile aynı); tanınmayan değer olduğu gibi yazılır
const SERVICES = {
  custom_design: 'Web sitesi', booking: 'Rezervasyon sistemi', ecommerce: 'Online mağaza',
  ai_video: 'Reklam filmi', social_media: 'Sosyal medya yönetimi', other: 'Başka bir sistem',
};
export const adminNewLeadEmail = ({ name, email, phone, service, message, path = '/admin/messages' }) => ({
  subject: `Yeni iletişim talebi — ${oneLine(name || 'Ziyaretçi', 80)}`,
  html: renderBrandEmail({
    lang: 'tr', eyebrow: 'Yeni talep', title: 'Yeni iletişim talebi.',
    subtitle: 'Bir ziyaretçi form gönderdi.', preheader: esc(`Yeni talep: ${name || ''}`),
    bodyHtml: detailCard(
      kvRow('Ad', esc(name || '-')) +
      kvRow('E-posta', mailValue(email)) +
      (phone ? kvRow('Telefon', esc(phone)) : '') +
      kvRow('Hizmet', esc((Object.hasOwn(SERVICES, service) && SERVICES[service]) || service || '-')) +
      kvRow('Mesaj', esc(String(message || '-').slice(0, 4000)).replace(/\n/g, '<br>'))
    ),
    ctaText: 'Talebi açın', ctaUrl: `${SITE}${path}`,
  }),
});
