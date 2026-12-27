// Anasayfanın akışı (Story.jsx, HeroShow.jsx, Services.jsx, Process.jsx): açılış, iki hizmet,
// işler, süreç, fiyat, iletişim kartı ve kapanış metinleri.
// Söz verilen her şey (48 saat, ücretsiz ana sayfa, 5–14 iş günü, kaynak kod) home.js'teki
// offer ve faq ile aynıdır; birini değiştirirseniz ötekini de değiştirin.

const tr = {
  navCta: 'Ücretsiz tasarım',
  cta: 'Ücretsiz tasarımımı iste',
  calc: 'Fiyatı hesapla',

  hero: {
    subtitle: 'Otel, restoran, klinik ve yerel işletmeler için. Önce ana sayfanızı ücretsiz tasarlarız; beğenirseniz yazılı, sabit fiyatla devam ederiz.',
    live: 'Yayında',
    film: 'Örnek reklam filmi',
    pause: 'Görüntüleri durdur',
    play: 'Görüntüleri oynat',
  },

  services: {
    title: 'İki iş yapıyoruz, ikisini\u00a0de baştan sona.',
    text: 'Birini ya da ikisini birden alabilirsiniz.',
    from: 'Başlangıç',
    items: [
      {
        title: 'Web sitesi ve rezervasyon sistemi',
        text: 'Müşterinizin sizi bulduğu, soru sorduğu ve yer ayırttığı site.',
        points: ['Telefonda ve bilgisayarda hızlı açılır', 'Rezervasyon, ödeme ve yönetim paneli eklenebilir', 'Kaynak kod ve tüm erişimler sizin olur'],
        time: 'Çoğu proje 5–14 iş gününde teslim',
        cta: 'Nasıl çalıştığını görün',
      },
      {
        title: 'Yapay zekâyla reklam filmi',
        text: 'Instagram, web siteniz ve ekranlarınız için, çekim yapmadan üretilen film.',
        points: ['Senaryoyu birlikte onaylarız', 'Kamera, ekip ve mekân gerekmez', 'Dikey, kare ve yatay sürüm dahildir'],
        time: '3–7 iş gününde teslim',
        cta: 'Örnek filmleri izleyin',
      },
    ],
    formatsAlt: ['Villa filminin yatay sürümünden bir kare: terasta kahkahalı akşam yemeği', 'Villa filminin kare sürümünden bir kare', 'Villa filminin dikey sürümünden bir kare'],
  },

  work: {
    title: 'Bu siteler şu an yayında.',
    text: 'Adrese tıklayın, işi kendi gözünüzle inceleyin.',
  },

  films: { title: 'Reklam filminiz, çekim günü olmadan.', all: 'Film paketleri' },

  process: {
    title: 'Tasarımı görmeden ödeme yapmazsınız.',
    text: 'İşe başlamadan önce ne alacağınızı, ne zaman alacağınızı ve ne ödeyeceğinizi bilirsiniz.',
    free: 'Ücretsiz',
    decide: 'Kararı siz verirsiniz',
    fixed: 'Yazılı, sabit fiyat',
    steps: [
      { title: 'İşletmenizi anlatın', text: 'Kısa formu doldurun ya da bizi arayın.' },
      { title: 'Ana sayfanızı görün', text: '48 saat içinde size özel tasarım önünüzde olur. Beğenmezseniz ücret yok.' },
      { title: 'Teklifi onaylayın', text: 'Kapsam, teslim tarihi ve tek bir fiyat yazılı olarak gelir.' },
      { title: 'Siteniz yayına çıksın', text: 'Kaynak kodu ve tüm erişimleri teslim ederiz. Yayın sonrası destek dahildir.' },
    ],
  },

  pricing: {
    title: 'Fiyatlar açık.',
    text: 'Aşağıdakiler başlangıç fiyatlarıdır. Kendi toplamınızı hesaplayıcıda anında görürsünüz.',
    from: 'Başlangıç',
    lanes: [
      { title: 'Tanıtım sitesi', text: 'Tek sayfalık, telefona uyumlu site. Sayfa ekledikçe fiyat hesaplayıcıda güncellenir.', cta: 'Fiyatı hesapla' },
      { title: 'Rezervasyonlu site', text: 'Üç sayfalık site ve rezervasyon sistemi. Otel, villa, restoran ve klinikler için.', cta: 'Fiyatı hesapla' },
      { title: 'Reklam filmi', text: '15 saniyelik film. 30 saniye ₺9.000, 60 saniye ₺15.000.', cta: 'Film paketleri', price: '₺5.000' },
    ],
    custom: 'Kiralama portalı, e-ticaret ya da yapay zekâ entegrasyonu mu istiyorsunuz? Kapsamı konuşalım, yazılı ve sabit bir fiyat verelim.',
    customCta: 'Teklif alın',
    foot: 'Gizli kalem yok. Onayladığınız fiyat, ödediğiniz fiyattır.',
  },

  who: {
    title: 'Doğrudan kurucuya sorun',
    role: 'ErpolArt kurucusu',
    photoAlt: 'ErpolArt kurucusu Ömer Erpolat',
    call: 'Telefon',
    mail: 'E-posta',
    place: 'Adres',
    company: 'Kayıtlı işletme',
  },

  final: {
    title1: 'Ana sayfanızı tasarlayalım,',
    title2: 'kararı sonra verin.',
    text: 'İşletmenizi kısaca anlatın. 48 saat içinde tasarımınızı görün; beğenmezseniz ücret ödemezsiniz.',
  },
};

const en = {
  navCta: 'Free design',
  cta: 'Get my free design',
  calc: 'Calculate the price',

  hero: {
    subtitle: 'For hotels, restaurants, clinics and local businesses. We design your homepage for free first; if you like it, we continue at a fixed price in writing.',
    live: 'Live now',
    film: 'Sample ad film',
    pause: 'Pause the visuals',
    play: 'Play the visuals',
  },

  services: {
    title: 'We do two things, from start to finish.',
    text: 'Take one of them, or both together.',
    from: 'From',
    items: [
      {
        title: 'Website and booking system',
        text: 'The site where customers find you, ask questions and book.',
        points: ['Opens fast on phones and computers', 'Bookings, payments and an admin panel can be added', 'The source code and every login are yours'],
        time: 'Most projects delivered in 5–14 working days',
        cta: 'See how it works',
      },
      {
        title: 'Ad film made with AI',
        text: 'A film for Instagram, your website and your screens, produced without a shoot.',
        points: ['We agree the script together', 'No camera, crew or location needed', 'Vertical, square and landscape versions included'],
        time: 'Delivered in 3–7 working days',
        cta: 'Watch sample films',
      },
    ],
    formatsAlt: ['A frame from the landscape version of the villa film: friends laughing over dinner on a terrace', 'A frame from the square version of the villa film', 'A frame from the vertical version of the villa film'],
  },

  work: {
    title: 'These sites are live right now.',
    text: 'Click an address and judge the work for yourself.',
  },

  films: { title: 'Your ad film, without a shoot day.', all: 'Film packages' },

  process: {
    title: 'You see the design before you pay.',
    text: 'Before work starts you know what you will get, when you will get it and what it costs.',
    free: 'Free',
    decide: 'You make the call',
    fixed: 'Fixed price, in writing',
    steps: [
      { title: 'Tell us about your business', text: 'Fill in the short form or give us a call.' },
      { title: 'See your homepage', text: 'Your own design is in front of you within 48 hours. If you don’t like it, there is no fee.' },
      { title: 'Approve the quote', text: 'Scope, delivery date and a single price arrive in writing.' },
      { title: 'Your site goes live', text: 'We hand over the source code and every login. Post-launch support is included.' },
    ],
  },

  pricing: {
    title: 'Our prices are public.',
    text: 'These are starting prices. See your own total instantly in the calculator.',
    from: 'From',
    lanes: [
      { title: 'Business site', text: 'A one-page, mobile-friendly site. Add pages and the calculator updates the price.', cta: 'Calculate the price' },
      { title: 'Site with bookings', text: 'A three-page site with a booking system, for hotels, villas, restaurants and clinics.', cta: 'Calculate the price' },
      { title: 'Ad film', text: 'A 15-second film. 30 seconds $180, 60 seconds $300.', cta: 'Film packages', price: '$100' },
    ],
    custom: 'Need a rental portal, an online shop or AI integration? Let us talk through the scope and give you a fixed price in writing.',
    customCta: 'Get a quote',
    foot: 'No hidden items. The price you approve is the price you pay.',
  },

  who: {
    title: 'Ask the founder directly',
    role: 'Founder of ErpolArt',
    photoAlt: 'Ömer Erpolat, founder of ErpolArt',
    call: 'Phone',
    mail: 'Email',
    place: 'Address',
    company: 'Registered business',
  },

  final: {
    title1: 'Let us design your homepage,',
    title2: 'then you decide.',
    text: 'Tell us briefly about your business. See your design within 48 hours; if you don’t like it, you pay nothing.',
  },
};

const de = {
  navCta: 'Gratis-Entwurf',
  cta: 'Gratis-Entwurf anfordern',
  calc: 'Preis berechnen',

  hero: {
    subtitle: 'Für Hotels, Restaurants, Praxen und lokale Betriebe. Zuerst gestalten wir Ihre Startseite kostenlos; gefällt sie Ihnen, geht es zum schriftlichen Festpreis weiter.',
    live: 'Online',
    film: 'Beispiel-Werbefilm',
    pause: 'Bilder anhalten',
    play: 'Bilder abspielen',
  },

  services: {
    title: 'Wir machen zwei Dinge, von Anfang bis Ende.',
    text: 'Sie können eines davon wählen oder beide zusammen.',
    from: 'Ab',
    items: [
      {
        title: 'Website und Buchungssystem',
        text: 'Die Website, auf der Kunden Sie finden, Fragen stellen und buchen.',
        points: ['Lädt schnell auf Handy und Computer', 'Buchung, Zahlung und Verwaltung sind erweiterbar', 'Quellcode und alle Zugänge gehören Ihnen'],
        time: 'Die meisten Projekte in 5–14 Werktagen',
        cta: 'So funktioniert es',
      },
      {
        title: 'Werbefilm mit KI',
        text: 'Ein Film für Instagram, Ihre Website und Ihre Bildschirme, ganz ohne Dreh.',
        points: ['Das Drehbuch geben wir gemeinsam frei', 'Keine Kamera, kein Team, keine Location', 'Hochkant, quadratisch und quer inklusive'],
        time: 'Lieferung in 3–7 Werktagen',
        cta: 'Beispielfilme ansehen',
      },
    ],
    formatsAlt: ['Bild aus der Querversion des Villenfilms: Freunde lachen beim Abendessen auf der Terrasse', 'Bild aus der quadratischen Version des Villenfilms', 'Bild aus der Hochkantversion des Villenfilms'],
  },

  work: {
    title: 'Diese Websites sind jetzt online.',
    text: 'Klicken Sie auf eine Adresse und urteilen Sie selbst.',
  },

  films: { title: 'Ihr Werbefilm, ohne Drehtag.', all: 'Filmpakete' },

  process: {
    title: 'Erst sehen Sie den Entwurf, dann zahlen Sie.',
    text: 'Vor dem Start wissen Sie, was Sie bekommen, wann Sie es bekommen und was es kostet.',
    free: 'Kostenlos',
    decide: 'Sie entscheiden',
    fixed: 'Schriftlicher Festpreis',
    steps: [
      { title: 'Betrieb vorstellen', text: 'Füllen Sie das kurze Formular aus oder rufen Sie uns an.' },
      { title: 'Startseite ansehen', text: 'Innerhalb von 48 Stunden liegt Ihr Entwurf vor. Gefällt er nicht, kostet er nichts.' },
      { title: 'Angebot freigeben', text: 'Umfang, Liefertermin und ein einziger Preis kommen schriftlich.' },
      { title: 'Website geht online', text: 'Wir übergeben Quellcode und alle Zugänge. Support nach dem Start ist enthalten.' },
    ],
  },

  pricing: {
    title: 'Unsere Preise sind offen.',
    text: 'Dies sind Einstiegspreise. Ihre eigene Summe sehen Sie sofort im Rechner.',
    from: 'Ab',
    lanes: [
      { title: 'Firmenwebsite', text: 'Eine Seite, fürs Handy optimiert. Mit jeder weiteren Seite aktualisiert der Rechner den Preis.', cta: 'Preis berechnen' },
      { title: 'Website mit Buchung', text: 'Drei Seiten mit Buchungssystem, für Hotels, Villen, Restaurants und Praxen.', cta: 'Preis berechnen' },
      { title: 'Werbefilm', text: 'Ein Film mit 15 Sekunden. 30 Sekunden $180, 60 Sekunden $300.', cta: 'Filmpakete', price: '$100' },
    ],
    custom: 'Sie brauchen ein Vermietungsportal, einen Onlineshop oder KI-Integration? Wir besprechen den Umfang und nennen schriftlich einen Festpreis.',
    customCta: 'Angebot anfordern',
    foot: 'Keine versteckten Posten. Der Preis, den Sie freigeben, ist der Preis, den Sie zahlen.',
  },

  who: {
    title: 'Fragen Sie direkt den Gründer',
    role: 'Gründer von ErpolArt',
    photoAlt: 'Ömer Erpolat, Gründer von ErpolArt',
    call: 'Telefon',
    mail: 'E-Mail',
    place: 'Adresse',
    company: 'Eingetragenes Unternehmen',
  },

  final: {
    title1: 'Wir gestalten Ihre Startseite,',
    title2: 'danach entscheiden Sie.',
    text: 'Stellen Sie Ihren Betrieb kurz vor. Innerhalb von 48 Stunden sehen Sie Ihren Entwurf; gefällt er nicht, zahlen Sie nichts.',
  },
};

export default { tr, en, de };
