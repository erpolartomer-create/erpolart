// Müşteriye yazarken hazır gelen metinler (yönetim paneli). Göndermeden önce elle değiştirilebilir.
//   {ad}: müşterinin adı · {is}: işin adı · {link}: teklif sayfasının adresi
const MAILS = {
  tr: {
    lead: ['ErpolArt’a yazdığınız mesaj', 'Merhaba {ad},\n\nMesajınızı aldım, teşekkür ederim.\n\n'],
    offer: ['Teklifiniz hazır: {is}', 'Merhaba {ad},\n\n{is} için teklifiniz hazır:\n{link}\n\nDeğişmesini istediğiniz bir şey olursa o sayfadan ya da buradan yazabilirsiniz.'],
    remind: ['Teklifiniz: {is}', 'Merhaba {ad},\n\n{is} için hazırladığım teklife bakabildiniz mi? Sorunuz varsa cevaplayayım.\n{link}'],
    pay: ['Siparişiniz: {is}', 'Merhaba {ad},\n\n{is} siparişinizin ödemesi tamamlanmamış görünüyor. Bir sorun yaşadıysanız yardımcı olayım.'],
    order: ['Siparişiniz: {is}', 'Merhaba {ad},\n\n'],
    hello: ['ErpolArt', 'Merhaba {ad},\n\n'],
  },
  en: {
    lead: ['Your message to ErpolArt', 'Hello {ad},\n\nThank you, I have received your message.\n\n'],
    offer: ['Your offer is ready: {is}', 'Hello {ad},\n\nYour offer is ready ({is}):\n{link}\n\nIf you would like to change anything, tell me on that page or here.'],
    remind: ['Your offer: {is}', 'Hello {ad},\n\nHave you had a chance to look at your offer ({is})? I am happy to answer any questions.\n{link}'],
    pay: ['Your order: {is}', 'Hello {ad},\n\nThe payment for your order ({is}) does not seem to be complete. If something went wrong, I am happy to help.'],
    order: ['Your order: {is}', 'Hello {ad},\n\n'],
    hello: ['ErpolArt', 'Hello {ad},\n\n'],
  },
  de: {
    lead: ['Ihre Nachricht an ErpolArt', 'Guten Tag {ad},\n\nvielen Dank, Ihre Nachricht ist bei mir angekommen.\n\n'],
    offer: ['Ihr Angebot ist fertig: {is}', 'Guten Tag {ad},\n\nIhr Angebot ist fertig ({is}):\n{link}\n\nWenn Sie etwas ändern möchten, schreiben Sie mir dort oder hier.'],
    remind: ['Ihr Angebot: {is}', 'Guten Tag {ad},\n\nkonnten Sie sich das Angebot schon ansehen ({is})? Ich beantworte gern Ihre Fragen.\n{link}'],
    pay: ['Ihre Bestellung: {is}', 'Guten Tag {ad},\n\ndie Zahlung für Ihre Bestellung ({is}) ist offenbar nicht abgeschlossen. Falls etwas nicht geklappt hat, helfe ich gern.'],
    order: ['Ihre Bestellung: {is}', 'Guten Tag {ad},\n\n'],
    hello: ['ErpolArt', 'Guten Tag {ad},\n\n'],
  },
};

// letter('offer', 'de', { ad, is, link }) → { subject, text }. Almancada tam ad, diğerlerinde ilk ad kullanılır.
export const letter = (kind, lang, { ad = '', ...x }) => {
  const set = MAILS[lang] || MAILS.tr;
  const name = lang === 'de' ? ad : ad.trim().split(/\s+/)[0] || '';
  const fill = (s) => Object.entries({ ...x, ad: name }).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, v || ''), s).replace(/ ,/, ',');
  return { subject: fill(set[kind][0]), text: fill(set[kind][1]) };
};

// Sohbette tek tıkla yazılan cevaplar; Ayarlar sayfasından değiştirilir, bu tarayıcıda saklanır
const QUICK = {
  tr: ['Merhaba, ben Ömer. Size nasıl yardımcı olabilirim?', 'Size teklif hazırlamam için e-posta adresinizi yazar mısınız?', 'Bütün fiyatlar burada: https://erpolart.com/projects', 'Şu an bakıyorum, birazdan yazacağım.'],
  en: ['Hello, this is Ömer. How can I help you?', 'Could you give me your e-mail address so I can send you an offer?', 'All prices are here: https://erpolart.com/en/projects', 'I am looking into it and will write back shortly.'],
  de: ['Guten Tag, hier ist Ömer. Wie kann ich Ihnen helfen?', 'Nennen Sie mir bitte Ihre E-Mail-Adresse, dann schicke ich Ihnen ein Angebot.', 'Alle Preise finden Sie hier: https://erpolart.com/de/projects', 'Ich schaue es mir gerade an und melde mich gleich.'],
};
const KEY = 'adminHazirCevap';
export const quickReplies = () => { try { return { ...QUICK, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return QUICK; } };
export const saveQuick = (lang, list) => {
  const own = { ...quickReplies(), [lang]: list.length ? list : QUICK[lang] };
  localStorage.setItem(KEY, JSON.stringify(own));
  return own;
};
