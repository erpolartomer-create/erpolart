// Teklif sayfasının işe göre değişen metinleri (ProposalPage.jsx). Üç dil birlikte güncellenir.
// Ortak metinler i18n.js → proposalPage altındadır. Burada yalnızca sitede de verilen sözler yazılıdır.
const tr = {
  title: { site: 'Web siteniz için teklifimiz', film: 'Reklam filminiz için teklifimiz', custom: 'Projeniz için teklifimiz' },
  job: 'Yapılacak iş', pages: ['Tek sayfa', '{n} sayfa'], extras: 'Ek hizmetler', langs: '{n} dil', more: 'Ayrıca dahil', note: 'Notumuz', scenes: 'Sahne sayısı',
  steps: {
    site: [
      { title: 'Onay ve ödeme', desc: 'Teklifi onaylar, ödemeyi kartla yaparsınız.' },
      { title: 'Bilgileriniz', desc: 'Logonuzu, renklerinizi ve isteklerinizi sipariş sayfanızdan gönderirsiniz.' },
      { title: 'Yapım', desc: 'İşe başladığımızda ve düzeltme aşamasında size e-posta yollarız.' },
      { title: 'Yayın', desc: 'Siteniz yayına girince haber veririz. Kaynak kodu ve bütün erişim bilgileri sizindir.' },
    ],
    film: [
      { title: 'Onay ve ödeme', desc: 'Teklifi onaylar, ödemeyi kartla yaparsınız.' },
      { title: 'Markanız', desc: 'Logonuzu, ürün fotoğraflarınızı ve isteklerinizi bize gönderirsiniz.' },
      { title: 'Senaryo', desc: 'Senaryo ve storyboard üretimden önce onayınıza gelir.' },
      { title: 'Teslim', desc: 'Filmi dikey, kare ve yatay formatta teslim ederiz. Ticari kullanım hakkı dahildir.' },
    ],
    custom: [
      { title: 'Onay ve ödeme', desc: 'Teklifi onaylar, ödemeyi kartla yaparsınız.' },
      { title: 'Bilgileriniz', desc: 'İşe başlamak için gerekenleri sizden isteriz.' },
      { title: 'Yapım', desc: 'İşe başladığımızda ve düzeltme aşamasında size e-posta yollarız.' },
      { title: 'Teslim', desc: 'İş tamamlanınca teslim eder, haber veririz.' },
    ],
  },
};
const en = {
  title: { site: 'Our offer for your website', film: 'Our offer for your ad film', custom: 'Our offer for your project' },
  job: 'The work', pages: ['One page', '{n} pages'], extras: 'Extra services', langs: '{n} languages', more: 'Also included', note: 'Our note', scenes: 'Scenes',
  steps: {
    site: [
      { title: 'Approval and payment', desc: 'You approve the offer and pay by card.' },
      { title: 'Your details', desc: 'You send us your logo, colours and wishes from your order page.' },
      { title: 'Production', desc: 'We e-mail you when we start and when we work on your changes.' },
      { title: 'Launch', desc: 'We tell you when your site is live. The source code and all access details are yours.' },
    ],
    film: [
      { title: 'Approval and payment', desc: 'You approve the offer and pay by card.' },
      { title: 'Your brand', desc: 'You send us your logo, product photos and wishes.' },
      { title: 'Script', desc: 'The script and storyboard come to you for approval before production.' },
      { title: 'Delivery', desc: 'We deliver the film in vertical, square and horizontal formats. Commercial usage rights are included.' },
    ],
    custom: [
      { title: 'Approval and payment', desc: 'You approve the offer and pay by card.' },
      { title: 'Your details', desc: 'We ask you for what we need to start.' },
      { title: 'Production', desc: 'We e-mail you when we start and when we work on your changes.' },
      { title: 'Delivery', desc: 'We deliver and let you know when the work is done.' },
    ],
  },
};
const de = {
  title: { site: 'Unser Angebot für Ihre Website', film: 'Unser Angebot für Ihren Werbefilm', custom: 'Unser Angebot für Ihr Projekt' },
  job: 'Die Leistung', pages: ['Eine Seite', '{n} Seiten'], extras: 'Zusatzleistungen', langs: '{n} Sprachen', more: 'Ebenfalls enthalten', note: 'Unsere Anmerkung', scenes: 'Szenen',
  steps: {
    site: [
      { title: 'Freigabe und Zahlung', desc: 'Sie geben das Angebot frei und zahlen mit Karte.' },
      { title: 'Ihre Angaben', desc: 'Logo, Farben und Wünsche schicken Sie uns über Ihre Bestellseite.' },
      { title: 'Umsetzung', desc: 'Wir schreiben Ihnen eine E-Mail, wenn wir beginnen und wenn wir Ihre Änderungen bearbeiten.' },
      { title: 'Veröffentlichung', desc: 'Wir melden uns, sobald Ihre Website online ist. Quellcode und alle Zugangsdaten gehören Ihnen.' },
    ],
    film: [
      { title: 'Freigabe und Zahlung', desc: 'Sie geben das Angebot frei und zahlen mit Karte.' },
      { title: 'Ihre Marke', desc: 'Sie schicken uns Logo, Produktfotos und Ihre Wünsche.' },
      { title: 'Drehbuch', desc: 'Drehbuch und Storyboard legen wir Ihnen vor der Produktion zur Freigabe vor.' },
      { title: 'Lieferung', desc: 'Wir liefern den Film im Hochformat, quadratisch und im Querformat. Rechte zur kommerziellen Nutzung sind enthalten.' },
    ],
    custom: [
      { title: 'Freigabe und Zahlung', desc: 'Sie geben das Angebot frei und zahlen mit Karte.' },
      { title: 'Ihre Angaben', desc: 'Wir fragen Sie nach allem, was wir für den Start brauchen.' },
      { title: 'Umsetzung', desc: 'Wir schreiben Ihnen eine E-Mail, wenn wir beginnen und wenn wir Ihre Änderungen bearbeiten.' },
      { title: 'Lieferung', desc: 'Sobald die Arbeit fertig ist, liefern wir und geben Ihnen Bescheid.' },
    ],
  },
};
export default { tr, en, de };
