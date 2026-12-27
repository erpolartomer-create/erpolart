// Ortak e-posta kabuğu: sitenin "deniz" görünümünün e-postaya uyarlanmış hâli.
// Bildirimler (ödeme, durum, iletişim yanıtı, teklif, yönetici bildirimleri) ve sipariş onayı bu kabuğu kullanır.
// E-posta programlarına uygun: tablo düzeni, satır içi stil, düz renkler (Outlook rgba'yı yok sayar), web yazı tipi yok.

const C = {
  page: '#0b1220',    // sayfa zemini
  panel: '#111c31',   // içerik paneli
  border: '#26324a',  // panelin kenarı
  line: '#2b3852',    // satırlar arasındaki ince çizgi
  text: '#ffffff',    // başlık ve değerler
  body: '#d6dbe6',    // gövde metni
  muted: '#9aa6ba',   // satır adları ve alt bilgi
  peach: '#ffd9b8',   // başlığın üstündeki küçük etiket
  success: '#4ade80', // olumlu durum
  warn: '#ff8a73',    // uyarı ya da başarısızlık
};
const FONT = "Archivo, 'Helvetica Neue', Helvetica, Arial, sans-serif";
// Yalnızca kod ve sipariş numarası için
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";
const SITE = 'https://erpolart.com';

// Kullanıcıdan gelen her metin e-postaya gömülmeden önce buradan geçer (HTML enjeksiyonu önlemi).
export const escapeHtml = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export const PALETTE = C;
export const EMAIL_FONT = FONT;
export const EMAIL_MONO = MONO;

// Müşteriye giden bağlantı onun dilindeki sayfaya gider: Türkçe önek almaz, İngilizce /en, Almanca /de alır.
// Yönetici e-postalarındaki bağlantılar bununla kurulmaz (/admin/... hep Türkçedir).
export const siteUrl = (lang, path = '') => {
  const l = String(lang || 'tr').toLowerCase().slice(0, 2);
  return `${SITE}${l === 'en' || l === 'de' ? `/${l}` : ''}${path}`;
};

// Satırdaki e-posta adresi için bağlantı: değer gibi görünür (altı çizilmez), tıklanınca yazışma açılır ve e-posta
// programı adresi kendi mavisine boyamaz. Adrese benzemeyen metin için boş döner; çağıran metni düz yazar.
const EMAIL_RX = /^[^\s@<>"'?&#%]+@[^\s@<>"'?&#%]+\.[^\s@<>"'?&#%]+$/;
export const emailValue = (v) => (EMAIL_RX.test(String(v ?? ''))
  ? `<a href="mailto:${escapeHtml(v)}" style="color:${C.text};text-decoration:none;">${escapeHtml(v)}</a>`
  : '');

// Bu uzunluğu aşan ya da birden çok satır tutan değer (mesaj, not, adres) adının altına, tam genişlikte yazılır;
// telefonda dar bir sütuna sıkışmaz.
const LONG_VALUE = 48;
const ROW_TEXT = `font-family:${FONT};font-size:16px;`;

// Ayrıntı satırı: ad solda (soluk), değer sağda (beyaz), üstünde ince çizgi. Her satır kendi tablosudur:
// adı kısa olan satırda değere daha çok yer kalır, uzun bir e-posta adresi telefonda da sığar.
export const kvRow = (label, value) => {
  // Adres satıra sığmazsa @ işaretinden sonra bölünür (etiketlerin içine dokunulmaz)
  const v = String(value ?? '').replace(/(<[^>]*>)|@/g, (m, tag) => tag || '@<wbr>');
  const plain = v.replace(/<[^>]*>/g, '').replace(/&[#\w]+;/g, '.');
  if (/<br\s*\/?>/i.test(v) || plain.length > LONG_VALUE) {
    return `
  <tr><td align="left" style="padding:13px 0;border-top:1px solid ${C.line};${ROW_TEXT}line-height:1.55;color:${C.text};word-break:break-word;overflow-wrap:anywhere;">
    <p style="margin:0 0 4px;line-height:1.4;color:${C.muted};">${label}</p>${v}
  </td></tr>`;
  }
  return `
  <tr><td style="padding:0;border-top:1px solid ${C.line};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">
      <tr>
        <td align="left" valign="top" style="padding:13px 16px 13px 0;${ROW_TEXT}line-height:1.4;color:${C.muted};white-space:nowrap;">${label}</td>
        <td align="right" valign="top" style="padding:13px 0;${ROW_TEXT}line-height:1.4;font-weight:600;color:${C.text};text-align:right;word-break:break-word;overflow-wrap:anywhere;">${v}</td>
      </tr>
    </table>
  </td></tr>`;
};

// Satırların tablosu: kutu yok, yalnızca ince çizgiler. İkinci parametre eski görünümden kalmadır, kullanılmaz.
export const detailCard = (rowsHtml) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;border-bottom:1px solid ${C.line};">${rowsHtml}</table>`;

/**
 * E-postanın tamamı: üstte logo, ortada panel, altta iletişim satırı.
 * @param {object} o { lang, accent, eyebrow, title, subtitle, preheader, bodyHtml, ctaText, ctaUrl, afterHtml, footerHtml }
 * accent: başlığın üstündeki etiketin rengi (verilmezse şeftali; olumlu durumda PALETTE.success, uyarıda PALETTE.warn).
 * afterHtml: düğmeden sonra panelin içinde kalan bölümler. footerHtml: iletişim satırının üstüne gelen yasal satırlar.
 * Metin alanları HTML olarak yazılır; kullanıcıdan gelen değeri çağıran kaçışlar (escapeHtml).
 */
export const renderBrandEmail = (o = {}) => {
  const {
    lang = 'tr', accent = C.peach,
    eyebrow = '', title = '', subtitle = '', preheader = '',
    bodyHtml = '', ctaText = '', ctaUrl = '',
    afterHtml = '', footerHtml = '',
  } = o;

  const ctaBlock = ctaText && ctaUrl ? `
            <tr><td align="left" style="padding:28px 0 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr><td align="center" bgcolor="${C.text}" style="background-color:${C.text};border-radius:10px;mso-padding-alt:16px 28px;">
                  <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:16px 28px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:700;color:${C.page};text-decoration:none;border-radius:10px;">${ctaText}</a>
                </td></tr>
              </table>
            </td></tr>` : '';

  return `<!DOCTYPE html>
<html lang="${String(lang || 'tr').slice(0, 2)}" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>ErpolArt</title>
  <!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><style>body, table, td, p, h1, h2, a, span { font-family: Arial, Helvetica, sans-serif !important; }</style><![endif]-->
  <style>
    :root { color-scheme: dark; supported-color-schemes: dark; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
    u + .ea-body a, #MessageViewBody a { color: inherit; text-decoration: none; }
    @media only screen and (max-width: 480px) {
      .ea-wrap { padding: 20px 12px 28px !important; }
      .ea-panel { padding: 24px 20px 26px !important; }
    }
  </style>
</head>
<body class="ea-body" bgcolor="${C.page}" style="margin:0;padding:0;background-color:${C.page};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;mso-hide:all;">${preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="width:100%;background-color:${C.page};">
    <tr><td align="center" class="ea-wrap" style="padding:36px 16px 44px;">
      <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">

        <tr><td align="left" style="padding:0 2px 22px;">
          <a href="${siteUrl(lang)}" target="_blank" style="text-decoration:none;"><img src="${SITE}/logo-beyaz.png" alt="ErpolArt" width="97" height="28" style="display:block;height:28px;width:auto;border:0;outline:none;text-decoration:none;font-family:${FONT};font-size:18px;line-height:28px;font-weight:700;color:${C.text};"></a>
        </td></tr>

        <tr><td class="ea-panel" bgcolor="${C.panel}" style="background-color:${C.panel};border:1px solid ${C.border};border-radius:14px;padding:36px 6% 38px;mso-padding-alt:36px 36px 38px 36px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">
            <tr><td align="left">
              ${eyebrow ? `<p style="margin:0 0 10px;font-family:${FONT};font-size:15px;line-height:1.4;font-weight:600;color:${accent};">${eyebrow}</p>` : ''}
              <h1 style="margin:0;font-family:${FONT};font-size:28px;line-height:1.18;font-weight:700;letter-spacing:-0.5px;color:${C.text};word-break:break-word;overflow-wrap:anywhere;">${title}</h1>
              ${subtitle ? `<p style="margin:12px 0 0;font-family:${FONT};font-size:16px;line-height:1.55;color:${C.body};">${subtitle}</p>` : ''}
            </td></tr>
            ${bodyHtml ? `<tr><td align="left" style="padding:26px 0 0;font-family:${FONT};font-size:16px;line-height:1.55;color:${C.body};">${bodyHtml}</td></tr>` : ''}
            ${ctaBlock}
            ${afterHtml ? `<tr><td align="left" style="font-family:${FONT};font-size:16px;line-height:1.55;color:${C.body};">${afterHtml}</td></tr>` : ''}
          </table>
        </td></tr>

        <tr><td align="left" style="padding:22px 2px 0;font-family:${FONT};font-size:14px;line-height:1.6;color:${C.muted};">
          ${footerHtml}
          <p style="margin:0;"><a href="mailto:hello@erpolart.com" style="color:${C.muted};text-decoration:none;">hello@erpolart.com</a> &nbsp;&middot;&nbsp; <a href="tel:+905309440701" style="color:${C.muted};text-decoration:none;white-space:nowrap;">+90 530 944 07 01</a></p>
          <p style="margin:4px 0 0;">&copy; ErpolArt &nbsp;&middot;&nbsp; <a href="${siteUrl(lang)}" target="_blank" style="color:${C.muted};text-decoration:none;">erpolart.com</a></p>
        </td></tr>

      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
};
