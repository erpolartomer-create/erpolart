import { renderBrandEmail, detailCard, kvRow, siteUrl, emailValue, escapeHtml as esc, PALETTE as C, EMAIL_FONT as FONT, EMAIL_MONO as MONO } from './emailShell.js';
// ── Çok dilli metinler (TR / EN / DE) ──
const STRINGS = {
  tr: {
    subject: 'Sipariş onayı — ErpolArt',
    preheader: (p, a, c) => `Siparişiniz onaylandı: ${p}, ${a} ${c}. Ödemeniz alındı.`,
    eyebrow: 'Ödeme alındı',
    title: 'Siparişiniz onaylandı.',
    subtitle: 'Teşekkür ederiz.',
    productEyebrow: 'Siparişiniz',
    amountLabel: 'Tutar (KDV dahil)',
    status: 'Durum', paid: 'Ödendi',
    type: 'Tür', orderNo: 'Sipariş no', date: 'Tarih',
    subscription: 'Aylık abonelik', oneTime: 'Tek seferlik',
    cta: 'Siparişinizi görün',
    deliveryTitle: 'Teslimat',
    delivery: 'Bir iş günü içinde sizi arar ya da yazarız. Logonuzu, renklerinizi ve isteklerinizi sipariş sayfanızdan iletebilirsiniz.',
    buyerTitle: 'Alıcı bilgileri',
    bName: 'Ad soyad / unvan', bEmail: 'E-posta', bPhone: 'Telefon', bAddress: 'Fatura adresi', bTax: 'TC kimlik / VKN',
    sellerTitle: 'Satıcı bilgileri',
    sTitle: 'Unvan', sAddress: 'Adres', sTax: 'Vergi no', sEmail: 'E-posta', sWeb: 'Web sitesi',
    cancelTitle: 'Cayma hakkı',
    cancelText: (mail) => `Dijital ürünlerde teslimattan sonra cayma hakkı kullanılamaz. Abonelikleri dilediğiniz zaman hesabınızdan ya da ${mail} adresine yazarak iptal edebilirsiniz.`,
    legal: 'Bu belge, 6502 sayılı Kanun kapsamında sipariş teyidi niteliği taşımaktadır.',
  },
  en: {
    subject: 'Order confirmation — ErpolArt',
    preheader: (p, a, c) => `Your order is confirmed: ${p}, ${a} ${c}. Payment received.`,
    eyebrow: 'Payment received',
    title: 'Your order is confirmed.',
    subtitle: 'Thank you.',
    productEyebrow: 'Your order',
    amountLabel: 'Amount (VAT included)',
    status: 'Status', paid: 'Paid',
    type: 'Type', orderNo: 'Order no.', date: 'Date',
    subscription: 'Monthly subscription', oneTime: 'One-time',
    cta: 'View your order',
    deliveryTitle: 'Delivery',
    delivery: 'We will call or write within one working day. Send your logo, colours and requests from your order page.',
    buyerTitle: 'Customer details',
    bName: 'Full name / title', bEmail: 'Email', bPhone: 'Phone', bAddress: 'Billing address', bTax: 'Tax / ID no.',
    sellerTitle: 'Seller details',
    sTitle: 'Title', sAddress: 'Address', sTax: 'Tax no.', sEmail: 'Email', sWeb: 'Website',
    cancelTitle: 'Right of withdrawal',
    cancelText: (mail) => `For digital products, the right of withdrawal cannot be exercised after delivery. You can cancel subscriptions at any time from your account or by writing to ${mail}.`,
    legal: 'This document constitutes an order confirmation under Turkish Law No. 6502.',
  },
  de: {
    subject: 'Bestellbestätigung — ErpolArt',
    preheader: (p, a, c) => `Ihre Bestellung ist bestätigt: ${p}, ${a} ${c}. Zahlung erhalten.`,
    eyebrow: 'Zahlung erhalten',
    title: 'Ihre Bestellung ist bestätigt.',
    subtitle: 'Vielen Dank.',
    productEyebrow: 'Ihre Bestellung',
    amountLabel: 'Betrag (inkl. MwSt.)',
    status: 'Status', paid: 'Bezahlt',
    type: 'Art', orderNo: 'Bestellnr.', date: 'Datum',
    subscription: 'Monatsabonnement', oneTime: 'Einmalig',
    cta: 'Bestellung ansehen',
    deliveryTitle: 'Lieferung',
    delivery: 'Wir melden uns innerhalb eines Werktags. Logo, Farben und Wünsche schicken Sie über Ihre Bestellseite.',
    buyerTitle: 'Kundendaten',
    bName: 'Name / Firma', bEmail: 'E-Mail', bPhone: 'Telefon', bAddress: 'Rechnungsadresse', bTax: 'Steuer-/ID-Nr.',
    sellerTitle: 'Verkäuferdaten',
    sTitle: 'Firma', sAddress: 'Adresse', sTax: 'Steuernr.', sEmail: 'E-Mail', sWeb: 'Website',
    cancelTitle: 'Widerrufsrecht',
    cancelText: (mail) => `Bei digitalen Produkten kann das Widerrufsrecht nach der Lieferung nicht ausgeübt werden. Abonnements können Sie jederzeit in Ihrem Konto oder per E-Mail an ${mail} kündigen.`,
    legal: 'Dieses Dokument stellt eine Bestellbestätigung gemäß dem türkischen Gesetz Nr. 6502 dar.',
  },
};

const pickLang = (lang) => {
  const l = String(lang || 'tr').toLowerCase().slice(0, 2);
  return STRINGS[l] || STRINGS.tr;
};

// Konu satırı (callback'te kullanılır)
export const getOrderConfirmationSubject = (lang) => pickLang(lang).subject;

export const getOrderConfirmationTemplate = (data) => {
  const {
    customerName, customerEmail, customerPhone, customerAddress, customerTaxId,
    orderId, orderDate, amount, productName, isSubscription, currency = '$', lang,
  } = data;

  const T = pickLang(lang);

  // Bölüm başlığı, düz paragraf ve değer gibi görünen bağlantı (e-posta programı adresi kendi rengine boyamasın)
  const heading = (t) =>
    `<h2 style="margin:34px 0 12px;font-family:${FONT};font-size:18px;line-height:1.3;font-weight:700;color:${C.text};">${t}</h2>`;
  const text = (t) =>
    `<p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.55;color:${C.body};">${t}</p>`;
  const plainLink = (href, t) => `<a href="${href}" style="color:${C.text};text-decoration:none;">${t}</a>`;
  // Abonelik iptalinin iki yolu sözleşmedeki gibidir (src/locales/legal.js → sb2): hesap ya da bu adres
  const mailLink = `<a href="mailto:hello@erpolart.com" style="color:${C.text};text-decoration:underline;">hello@erpolart.com</a>`;

  // ── Özet: ne alındı, ne ödendi ──
  const summary =
    `<p style="margin:0 0 6px;font-family:${FONT};font-size:15px;line-height:1.4;font-weight:600;color:${C.peach};">${T.productEyebrow}</p>` +
    `<p style="margin:0 0 16px;font-family:${FONT};font-size:20px;line-height:1.3;font-weight:700;color:${C.text};">${esc(productName)}</p>` +
    detailCard(
      kvRow(T.amountLabel, `<span style="font-size:20px;line-height:1.2;font-weight:700;">${esc(`${amount} ${currency}`)}</span>`) +
      kvRow(T.status, `<span style="color:${C.success};">${T.paid}</span>`) +
      kvRow(T.type, isSubscription ? T.subscription : T.oneTime) +
      kvRow(T.orderNo, `<span style="font-family:${MONO};font-size:15px;">${esc(orderId || '-')}</span>`) +
      kvRow(T.date, esc(orderDate || '-'))
    );

  // ── Teslimat, alıcı, satıcı, cayma ──
  const sections =
    heading(T.deliveryTitle) + text(T.delivery) +
    heading(T.buyerTitle) +
    detailCard(
      kvRow(T.bName, esc(customerName || '-')) +
      kvRow(T.bEmail, emailValue(customerEmail) || esc(customerEmail || '-')) +
      kvRow(T.bPhone, esc(customerPhone || '-')) +
      kvRow(T.bAddress, esc(customerAddress || '-')) +
      kvRow(T.bTax, esc(customerTaxId || '-'))
    ) +
    heading(T.sellerTitle) +
    detailCard(
      kvRow(T.sTitle, 'FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK') +
      kvRow(T.sAddress, 'Pınarlı Mah. 24096 Sk. Kapı No: 19 A Aksu / ANTALYA') +
      kvRow(T.sTax, '9080295761') +
      kvRow(T.sEmail, emailValue('hello@erpolart.com')) +
      kvRow(T.sWeb, plainLink(siteUrl(lang), 'erpolart.com'))
    ) +
    heading(T.cancelTitle) + text(T.cancelText(mailLink));

  // ── Alt bilgi: yasal satır ve satıcının unvanı, adresi ──
  const footer =
    `<p style="margin:0 0 12px;">${T.legal}</p>` +
    `<p style="margin:0 0 12px;">FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK<br>Pınarlı Mah. 24096 Sk. No: 19 A Aksu / ANTALYA</p>`;

  return renderBrandEmail({
    lang, accent: C.success,
    eyebrow: T.eyebrow, title: T.title, subtitle: T.subtitle,
    preheader: esc(T.preheader(productName, amount, currency)),
    bodyHtml: summary,
    ctaText: T.cta, ctaUrl: siteUrl(lang, '/dashboard'),
    afterHtml: sections,
    footerHtml: footer,
  });
};
