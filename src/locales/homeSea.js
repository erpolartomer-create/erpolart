// Ana sayfa (deniz) metinleri — HomePage.jsx doğrudan buradan okur, üç dil birlikte güncellenir.
// Kurallar: yalnızca doğru olan yazılır; rakamlar (48 saat, 5–14 iş günü, 3–7 iş günü) diğer
// sayfalarla aynı kalmalıdır. {site} {booking} {film} işaretleri fiyat kuralından dolar.
// `preview`: ziyaretçinin adıyla çizilen örnek ekranların yazıları (components/sea/preview.js).

const tr = {
  seoTitle: 'Antalya Web Tasarım ve Rezervasyon Sistemi | ErpolArt',
  seoDesc: 'Otel, villa, restoran ve klinikler için web sitesi, rezervasyon sistemi ve yapay zekâyla reklam filmi. Sabit fiyat, 48 saatte ücretsiz ana sayfa tasarımı.',
  bar: { label: 'Ana menü', top: 'ErpolArt, sayfanın başı', sites: 'Web siteleri', films: 'Reklam filmleri', prices: 'Fiyatlar', cta: 'Ücretsiz tasarım', signIn: 'Giriş yap', account: 'Hesabım', open: 'Menüyü aç', close: 'Menüyü kapat', lang: 'Dil' },
  sample: 'Örnek görünüm', shot: 'Yaptığımız site: {name}', system: 'Yaptığımız sistem: {name}',
  hero: {
    title: 'Web sitesi ve reklam filmi, tek\u00a0elden.',
    lead: 'Otel, villa, restoran, klinik ve mağazalar için. Fiyatı baştan bilirsiniz, ilk tasarım ücretsizdir.',
    ask: 'İşletmenizin adını yazın, sitenizi\u00a0görün.', placeholder: 'İşletmenizin adı', show: 'Göster', kind: 'İşletme türü',
    still: 'Kalkan360 web sitesi',
  },
  site: [
    { title: 'Telefonda da aynı kolaylıkla.', text: 'Siteniz kendi alan adınızda yayınlanır, telefonda da bilgisayarda da hızlı açılır.' },
    { title: 'Müşteriniz sizi bulur, sorar, yer ayırtır.', text: 'Boş günü takvimde görür, kartıyla öder. Rezervasyon doğrudan size gelir.' },
    { title: 'Hepsini tek panelden yönetirsiniz.', text: 'Rezervasyonlar, ödemeler ve sayfalar aynı yerde durur.' },
  ],
  services: {
    title: 'İki iş yapıyoruz, ikisini\u00a0de baştan sona.',
    lead: 'ErpolArt, Antalya merkezli bir web tasarım ve yazılım stüdyosudur. İşletmelere web sitesi ve rezervasyon sistemi kurar, reklam filmlerini yapay zekâyla üretir.',
    items: [
      { title: 'Web sitesi ve rezervasyon sistemi', points: ['Sıfırdan, işletmenize özel tasarım', 'Rezervasyon, ödeme ve yönetim paneli eklenebilir', 'Google’ın ve yapay zekâ asistanlarının okuyabildiği altyapı', 'Kaynak kod ve bütün erişimler sizin olur'], time: 'Çoğu proje 5–14 iş gününde biter.', cta: 'Web sitelerini inceleyin' },
      { title: 'Yapay zekâyla reklam filmi', points: ['Senaryoyu birlikte onaylarız', 'Kamera, ekip ve mekân gerekmez', 'Dikey, kare ve yatay sürüm dahildir', 'Instagram, web siteniz ve ekranlarınız için'], time: '3–7 iş gününde hazır olur.', cta: 'Örnek filmleri izleyin' },
    ],
  },
  work: { title: 'Bu siteler şu\u00a0an yayında.', open: 'Siteyi aç', still: 'Yılmaz Vero Villaları web sitesi' },
  film: {
    title: 'Reklam filminiz, çekim günü olmadan.',
    text: 'Gördüğünüz her kareyi yapay zekâyla ürettik; işletmeler kurgusaldır. Sizin filminiz 3–7 iş gününde hazır olur.',
    on: 'Sesli izle', off: 'Sesi kapat', all: 'Filmlerin tamamı', still: 'Kapadokya’daki bir otel için yaptığımız reklam filminden bir kare',
  },
  offer: [
    { title: 'Ana sayfanızı 48 saat içinde tasarlarız.', text: 'Ücretsiz. İşletmenizi kısaca anlatmanız yeterli.' },
    { title: 'Beğenmezseniz ücret ödemezsiniz.', text: 'Tasarımı görmeden ödeme yok, sonrasında zorunluluk yok.' },
    { title: 'Beğenirseniz yazılı, sabit fiyatla başlarız.', text: 'Kapsamı, teslim tarihini ve tek bir fiyatı yazılı alırsınız.' },
  ],
  price: {
    title: 'Fiyatlar açık.', from: 'Başlangıç',
    rows: [
      { name: 'Tanıtım sitesi', text: 'Tek sayfa, telefona uyumlu.' },
      { name: 'Rezervasyonlu site', text: 'Üç sayfa ve rezervasyon sistemi.' },
      { name: 'Reklam filmi', text: '15 saniye; dikey, kare ve yatay.' },
    ],
    foot: 'Site fiyatlarına KDV dahildir. Onayladığınız fiyat, ödediğiniz fiyattır.',
    all: 'Bütün fiyat tablosunu görün',
    custom: 'Kiralama portalı gibi daha büyük bir iş için', customCta: 'yazılı teklif alın',
  },
  ask: {
    title: 'Sık sorulanlar',
    items: [
      { q: 'Bir web sitesi ne kadar tutar?', a: 'Tek sayfalık site {site}, üç sayfalık site ve rezervasyon sistemi {booking}. Sayfa ve ek hizmet seçtikçe toplamı hesaplayıcıda anında görürsünüz. Bu tutarlara KDV dahildir.' },
      { q: 'Ana sayfa tasarımı gerçekten ücretsiz mi?', a: 'Evet. İşletmenizi dinler, ana sayfanızı 48 saat içinde tasarlar ve size gösteririz. Beğenmezseniz ücret ödemezsiniz. Kart bilgisi istemeyiz.' },
      { q: 'Site ne kadar sürede hazır olur?', a: 'Çoğu proje 5–14 iş gününde biter. Kesin teslim tarihini işe başlamadan yazılı veririz.' },
      { q: 'Sitem Google’da ve ChatGPT’de çıkar mı?', a: 'Siteyi arama motorlarının ve yapay zekâ asistanlarının okuyabileceği biçimde kurarız: hızlı sayfalar, her hizmete kendi sayfası, açık soru ve yanıtlar, yapılandırılmış veri. Sıra garantisi vermeyiz; bunu kimse veremez.' },
      { q: 'Site ve kaynak kod kime ait olur?', a: 'Size. Kaynak kodu, görselleri ve bütün erişim bilgilerini teslim ederiz.' },
      { q: 'Reklam filmi yapay zekâyla nasıl üretiliyor?', a: 'Ne anlatmak istediğinizi dinler, senaryoyu birlikte onaylar, filmi yapay zekâyla üretiriz. Çekim yapılmaz. 15 saniyelik film {film}; teslim 3–7 iş günüdür.' },
      { q: 'Yayından sonra destek var mı?', a: 'Evet. Her site yayın sonrası destek süresiyle gelir. İsterseniz barındırma, bakım ve güncellemeyi aylık pakete bağlarız.' },
      { q: 'Başka şehir ya da ülkeyle çalışıyor musunuz?', a: 'Evet. Görüşmeleri telefon ve e-postayla yaparız. Türkçe, İngilizce ve Almanca çalışıyoruz.' },
    ],
    guides: 'Karar vermeden önce okuyun',
  },
  final: {
    title: 'Ana sayfanızı tasarlayalım, kararı\u00a0sonra verin.', own: ['', ' için ana sayfanızı tasarlayalım.'],
    cta: 'Ücretsiz tasarımımı iste', who: 'Doğrudan kurucuya sorun:', made: 'Portre yapay zekâyla üretildi',
  },
  foot: { pages: 'Sayfalar', guides: 'Rehberler', company: 'İşletme', legal: ['Mesafeli Satış Sözleşmesi', 'İptal ve İade', 'Gizlilik', 'KVKK'], tax: 'VKN 9080295761' },
  preview: {
    zero: '₺0', empty: 'İşletmenizin Adı', month: 'Haziran', days: ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'], summary: 'Özet', card: 'Kart numarası', expiry: 'Ay / Yıl', pay: 'Ödemeyi tamamla',
    today: 'Bugün', date: '12 Haziran Cuma', side: ['Ödemeler', 'Sayfalar', 'Ayarlar'], week: 'Haftalık doluluk', fresh: 'Yeni kayıtlar', paid: 'Ödendi', wait: 'Bekliyor',
    sectors: {
      otel: { brand: 'Mavi Koy Otel', label: 'Otel', slogan: 'Denize karşı, acelesi olmayan günler.', menu: ['Odalar', 'Restoran', 'Galeri', 'İletişim'], fields: [['Giriş', '12 Haziran'], ['Çıkış', '17 Haziran'], ['Misafir', '2 yetişkin']], act: 'Rezervasyon yap', cal: 'Oda takvimi', rows: [['Deniz manzaralı oda', '5 gece'], ['Bahçe katı', '3 gece'], ['Aile odası', '7 gece']] },
      restoran: { brand: 'Zeytin Dalı', label: 'Restoran', slogan: 'Odun ateşinde, mevsiminde.', menu: ['Menü', 'Hakkımızda', 'Galeri', 'İletişim'], fields: [['Tarih', '12 Haziran'], ['Saat', '20.30'], ['Kişi', '4 kişi']], act: 'Masa ayırt', cal: 'Masa takvimi', rows: [['Teras, 4 kişi', '20.30'], ['Salon, 2 kişi', '21.00'], ['Teras, 6 kişi', '21.30']] },
      klinik: { brand: 'Likya Diş Kliniği', label: 'Klinik', slogan: 'Gülüşünüz için doğru zaman.', menu: ['Tedaviler', 'Hekimler', 'Sorular', 'İletişim'], fields: [['Bölüm', 'Kontrol'], ['Tarih', '12 Haziran'], ['Saat', '10.00']], act: 'Randevu al', cal: 'Randevu takvimi', rows: [['Kontrol', '10.00'], ['Diş temizliği', '11.30'], ['Muayene', '14.00']] },
      magaza: { brand: 'Atelier', label: 'Mağaza', slogan: 'El yapımı, kapınıza kadar.', menu: ['Ürünler', 'Hikâyemiz', 'Kargo', 'İletişim'], fields: [['Ürün', 'Seramik kupa'], ['Renk', 'Krem'], ['Adet', '2']], act: 'Sepete ekle', cal: 'Sipariş takvimi', rows: [['Seramik kupa', '2 adet'], ['Tabak takımı', '1 adet'], ['Keten peçete', '1 adet']] },
    },
  },
};

const en = {
  seoTitle: 'Websites, Booking Systems and AI Ad Films | ErpolArt',
  seoDesc: 'Websites, booking systems and AI ad films for hotels, villas, restaurants and clinics. Fixed prices and a free homepage design within 48 hours.',
  bar: { label: 'Main menu', top: 'ErpolArt, top of page', sites: 'Websites', films: 'Ad films', prices: 'Prices', cta: 'Free design', signIn: 'Sign in', account: 'My account', open: 'Open menu', close: 'Close menu', lang: 'Language' },
  sample: 'Sample preview', shot: 'Our work: {name}',
  hero: {
    title: 'Your website and your ad film, from one\u00a0studio.',
    lead: 'For hotels, villas, restaurants, clinics and shops. You know the price up front, and the first design is free.',
    ask: 'Type your business name and see your\u00a0site.', placeholder: 'Your business name', show: 'Show me', kind: 'Type of business',
    still: 'Kalkan360 website',
  },
  site: [
    { title: 'Just as easy on a phone.', text: 'Your site runs on your own domain and opens fast on phones and computers.' },
    { title: 'Customers find you, ask and book.', text: 'They see free dates in the calendar and pay by card. The booking comes straight to you.' },
    { title: 'You run it all from one panel.', text: 'Bookings, payments and pages live in the same place.' },
  ],
  services: {
    title: 'We do two things, both from start to\u00a0finish.',
    lead: 'ErpolArt is a web design and software studio based in Antalya, Türkiye. It builds websites and booking systems for businesses and produces their ad films with AI.',
    items: [
      { title: 'Website and booking system', points: ['Designed from scratch for your business', 'Booking, payment and an admin panel can be added', 'Built so Google and AI assistants can read it', 'The source code and all access are yours'], time: 'Most projects take 5–14 working days.', cta: 'See our websites' },
      { title: 'Ad film made with AI', points: ['We approve the script together', 'No camera, crew or location needed', 'Vertical, square and landscape versions included', 'For Instagram, your website and your screens'], time: 'Ready in 3–7 working days.', cta: 'Watch sample films' },
    ],
  },
  work: { title: 'These sites are live right\u00a0now.', open: 'Open the site', still: 'Yılmaz Vero Villas website' },
  film: {
    title: 'Your ad film, without a shooting day.',
    text: 'We made every frame you see with AI; the businesses are fictional. Your film is ready in 3–7 working days.',
    on: 'Watch with sound', off: 'Mute', all: 'See all the films', still: 'A frame from the ad film we made for a hotel in Cappadocia',
  },
  offer: [
    { title: 'We design your homepage within 48\u00a0hours.', text: 'For free. Just tell us briefly about your business.' },
    { title: 'If you don’t like it, you pay nothing.', text: 'No payment before you see the design, and no obligation after.' },
    { title: 'If you like it, we start at a fixed, written price.', text: 'You get the scope, the delivery date and one price in writing.' },
  ],
  price: {
    title: 'Our prices are public.', from: 'From',
    rows: [
      { name: 'One-page site', text: 'One page that works on phones.' },
      { name: 'Site with booking', text: 'Three pages and a booking system.' },
      { name: 'Ad film', text: '15 seconds; vertical, square and landscape.' },
    ],
    foot: 'Website prices include VAT. The price you approve is the price you pay.',
    all: 'See the full price table',
    custom: 'For a bigger job such as a rental portal,', customCta: 'get a written quote',
  },
  ask: {
    title: 'Common questions',
    items: [
      { q: 'How much does a website cost?', a: 'A one-page site costs {site}; three pages with a booking system cost {booking}. The calculator shows your total as you choose pages and add-ons. These prices include VAT.' },
      { q: 'Is the homepage design really free?', a: 'Yes. We listen to you, design your homepage within 48 hours and show it to you. If you don’t like it, you pay nothing. We don’t ask for card details.' },
      { q: 'How long does a website take?', a: 'Most projects are finished in 5–14 working days. You get the exact delivery date in writing before we start.' },
      { q: 'Will my site show up on Google and ChatGPT?', a: 'We build the site so search engines and AI assistants can read it: fast pages, a page for each service, clear questions and answers, structured data. We don’t guarantee a ranking, because nobody can.' },
      { q: 'Who owns the website and the source code?', a: 'You do. We hand over the source code, the images and all access details.' },
      { q: 'How do you make an ad film with AI?', a: 'We listen to what you want to say, approve the script with you and produce the film with AI. There is no shoot. A 15-second film costs {film} and is delivered in 3–7 working days.' },
      { q: 'Do you offer support after launch?', a: 'Yes. Every site comes with a support period after launch. Hosting, maintenance and updates are available as a monthly plan.' },
      { q: 'Do you work with businesses outside Türkiye?', a: 'Yes. We work by phone and email, in English, German and Turkish.' },
    ],
    guides: 'Read before you decide',
  },
  final: {
    title: 'Let us design your homepage. Decide\u00a0afterwards.', own: ['Let us design the homepage for ', '.'],
    cta: 'Get my free design', who: 'Ask the founder directly:', made: 'Portrait made with AI',
  },
  foot: { pages: 'Pages', guides: 'Guides', company: 'Company', legal: ['Distance Sales Agreement', 'Cancellation and Refunds', 'Privacy', 'Data Protection (KVKK)'], tax: 'Tax no. 9080295761' },
  preview: {
    zero: '0', empty: 'Your Business', month: 'June', days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], summary: 'Summary', card: 'Card number', expiry: 'MM / YY', pay: 'Pay and book',
    today: 'Today', date: 'Friday, 12 June', side: ['Payments', 'Pages', 'Settings'], week: 'This week', fresh: 'New entries', paid: 'Paid', wait: 'Pending',
    sectors: {
      otel: { brand: 'Blue Cove Hotel', label: 'Hotel', slogan: 'Slow days, facing the sea.', menu: ['Rooms', 'Restaurant', 'Gallery', 'Contact'], fields: [['Check-in', '12 June'], ['Check-out', '17 June'], ['Guests', '2 adults']], act: 'Book now', cal: 'Room calendar', rows: [['Sea view room', '5 nights'], ['Garden floor', '3 nights'], ['Family room', '7 nights']] },
      restoran: { brand: 'Olive Branch', label: 'Restaurant', slogan: 'In season, over a wood fire.', menu: ['Menu', 'About', 'Gallery', 'Contact'], fields: [['Date', '12 June'], ['Time', '20:30'], ['Party', '4 people']], act: 'Book a table', cal: 'Table calendar', rows: [['Terrace, 4 people', '20:30'], ['Main room, 2 people', '21:00'], ['Terrace, 6 people', '21:30']] },
      klinik: { brand: 'Lycia Dental', label: 'Clinic', slogan: 'The right time for your smile.', menu: ['Treatments', 'Doctors', 'Questions', 'Contact'], fields: [['Visit', 'Check-up'], ['Date', '12 June'], ['Time', '10:00']], act: 'Book a visit', cal: 'Appointments', rows: [['Check-up', '10:00'], ['Cleaning', '11:30'], ['Examination', '14:00']] },
      magaza: { brand: 'Atelier', label: 'Shop', slogan: 'Made by hand, sent to your door.', menu: ['Products', 'Our story', 'Delivery', 'Contact'], fields: [['Product', 'Ceramic mug'], ['Colour', 'Cream'], ['Quantity', '2']], act: 'Add to cart', cal: 'Orders', rows: [['Ceramic mug', '2 items'], ['Plate set', '1 item'], ['Linen napkins', '1 item']] },
    },
  },
};

const de = {
  seoTitle: 'Websites, Buchungssysteme und KI-Werbefilme | ErpolArt',
  seoDesc: 'Websites, Buchungssysteme und KI-Werbefilme für Hotels, Ferienhäuser, Restaurants und Praxen. Feste Preise, kostenloser Startseitenentwurf in 48 Stunden.',
  bar: { label: 'Hauptmenü', top: 'ErpolArt, Seitenanfang', sites: 'Websites', films: 'Werbefilme', prices: 'Preise', cta: 'Gratis-Entwurf', signIn: 'Anmelden', account: 'Mein Konto', open: 'Menü öffnen', close: 'Menü schließen', lang: 'Sprache' },
  sample: 'Beispielansicht', shot: 'Unsere Arbeit: {name}',
  hero: {
    title: 'Website und Werbefilm aus einer\u00a0Hand.',
    lead: 'Für Hotels, Ferienhäuser, Restaurants, Praxen und Geschäfte. Der Preis steht vorab fest, der erste Entwurf ist kostenlos.',
    ask: 'Namen eingeben und Ihre Website\u00a0sehen.', placeholder: 'Ihr Unternehmen', show: 'Zeigen', kind: 'Art des Unternehmens',
    still: 'Website von Kalkan360',
  },
  site: [
    { title: 'Auf dem Handy genauso einfach.', text: 'Ihre Website läuft auf Ihrer eigenen Domain und öffnet auf Handy und Computer schnell.' },
    { title: 'Kunden finden Sie, fragen und buchen.', text: 'Sie sehen freie Tage im Kalender und zahlen mit Karte. Die Buchung kommt direkt zu Ihnen.' },
    { title: 'Alles in einem Verwaltungsbereich.', text: 'Buchungen, Zahlungen und Seiten liegen an einem Ort.' },
  ],
  services: {
    title: 'Wir machen zwei Dinge, beide von Anfang bis\u00a0Ende.',
    lead: 'ErpolArt ist ein Studio für Webdesign und Software in Antalya, Türkei. Es entwickelt Websites und Buchungssysteme für Unternehmen und produziert ihre Werbefilme mit KI.',
    items: [
      { title: 'Website und Buchungssystem', points: ['Von Grund auf für Ihr Unternehmen gestaltet', 'Buchung, Zahlung und Verwaltungsbereich auf Wunsch', 'Für Google und KI-Assistenten lesbar aufgebaut', 'Quellcode und alle Zugänge gehören Ihnen'], time: 'Die meisten Projekte dauern 5–14 Werktage.', cta: 'Websites ansehen' },
      { title: 'Werbefilm mit KI', points: ['Das Drehbuch geben wir gemeinsam frei', 'Keine Kamera, kein Team, kein Drehort', 'Hochkant, quadratisch und quer inklusive', 'Für Instagram, Ihre Website und Ihre Bildschirme'], time: 'Fertig in 3–7 Werktagen.', cta: 'Beispielfilme ansehen' },
    ],
  },
  work: { title: 'Diese Websites sind jetzt\u00a0online.', open: 'Website öffnen', still: 'Website der Yılmaz Vero Villen' },
  film: {
    title: 'Ihr Werbefilm, ganz ohne Drehtag.',
    text: 'Jedes Bild haben wir mit KI erzeugt; die Unternehmen sind erfunden. Ihr Film ist in 3–7 Werktagen fertig.',
    on: 'Mit Ton ansehen', off: 'Ton aus', all: 'Alle Filme ansehen', still: 'Ein Bild aus dem Werbefilm, den wir für ein Hotel in Kappadokien gemacht haben',
  },
  offer: [
    { title: 'Ihre Startseite entwerfen wir in 48\u00a0Stunden.', text: 'Kostenlos. Erzählen Sie uns kurz von Ihrem Unternehmen.' },
    { title: 'Gefällt sie Ihnen nicht, zahlen Sie nichts.', text: 'Keine Zahlung vor dem Entwurf und keine Verpflichtung danach.' },
    { title: 'Gefällt sie Ihnen, gilt ein schriftlicher Festpreis.', text: 'Umfang, Liefertermin und einen einzigen Preis bekommen Sie schriftlich.' },
  ],
  price: {
    title: 'Unsere Preise sind offen.', from: 'Ab',
    rows: [
      { name: 'Website, eine Seite', text: 'Auch auf dem Handy gut nutzbar.' },
      { name: 'Website mit Buchung', text: 'Drei Seiten und Buchungssystem.' },
      { name: 'Werbefilm', text: '15 Sekunden; hochkant, quadratisch und quer.' },
    ],
    foot: 'Website-Preise inklusive MwSt. Der Preis, den Sie freigeben, ist der Preis, den Sie zahlen.',
    all: 'Zur vollständigen Preistabelle',
    custom: 'Für Größeres wie ein Vermietungsportal:', customCta: 'schriftliches Angebot anfordern',
  },
  ask: {
    title: 'Häufige Fragen',
    items: [
      { q: 'Was kostet eine Website?', a: 'Eine Website mit einer Seite kostet {site}, drei Seiten mit Buchungssystem kosten {booking}. Der Preisrechner zeigt die Summe sofort, wenn Sie Seiten und Extras wählen. Die MwSt. ist in diesen Preisen enthalten.' },
      { q: 'Ist der Entwurf der Startseite wirklich kostenlos?', a: 'Ja. Wir hören Ihnen zu, entwerfen Ihre Startseite innerhalb von 48 Stunden und zeigen sie Ihnen. Gefällt sie Ihnen nicht, zahlen Sie nichts. Kartendaten verlangen wir nicht.' },
      { q: 'Wie lange dauert eine Website?', a: 'Die meisten Projekte sind in 5–14 Werktagen fertig. Den genauen Liefertermin bekommen Sie vor Beginn schriftlich.' },
      { q: 'Erscheint meine Website bei Google und ChatGPT?', a: 'Wir bauen die Website so, dass Suchmaschinen und KI-Assistenten sie lesen können: schnelle Seiten, eine Seite pro Leistung, klare Fragen und Antworten, strukturierte Daten. Eine Platzierung garantieren wir nicht, denn das kann niemand.' },
      { q: 'Wem gehören Website und Quellcode?', a: 'Ihnen. Wir übergeben Quellcode, Bilder und alle Zugangsdaten.' },
      { q: 'Wie entsteht ein Werbefilm mit KI?', a: 'Wir hören, was Sie erzählen möchten, geben das Drehbuch gemeinsam frei und produzieren den Film mit KI. Gedreht wird nicht. Ein Film mit 15 Sekunden kostet {film} und ist in 3–7 Werktagen fertig.' },
      { q: 'Gibt es Unterstützung nach dem Start?', a: 'Ja. Zu jeder Website gehört eine Supportzeit nach dem Start. Hosting, Wartung und Updates gibt es auf Wunsch als Monatspaket.' },
      { q: 'Arbeiten Sie mit Unternehmen außerhalb der Türkei?', a: 'Ja. Wir arbeiten per Telefon und E-Mail, auf Deutsch, Englisch und Türkisch.' },
    ],
    guides: 'Vor der Entscheidung lesen',
  },
  final: {
    title: 'Wir entwerfen Ihre Startseite. Sie\u00a0entscheiden danach.', own: ['Wir entwerfen die Startseite für ', '.'],
    cta: 'Kostenlosen Entwurf anfordern', who: 'Fragen Sie direkt den Gründer:', made: 'Porträt mit KI erstellt',
  },
  foot: { pages: 'Seiten', guides: 'Ratgeber', company: 'Unternehmen', legal: ['Fernabsatzvertrag', 'Widerruf und Rückerstattung', 'Datenschutz', 'KVKK'], tax: 'Steuernr. 9080295761' },
  preview: {
    zero: '0', empty: 'Ihr Unternehmen', month: 'Juni', days: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], summary: 'Übersicht', card: 'Kartennummer', expiry: 'MM / JJ', pay: 'Zahlen und buchen',
    today: 'Heute', date: 'Freitag, 12. Juni', side: ['Zahlungen', 'Seiten', 'Einstellungen'], week: 'Diese Woche', fresh: 'Neue Einträge', paid: 'Bezahlt', wait: 'Offen',
    sectors: {
      otel: { brand: 'Hotel Blaue Bucht', label: 'Hotel', slogan: 'Ruhige Tage mit Blick aufs Meer.', menu: ['Zimmer', 'Restaurant', 'Galerie', 'Kontakt'], fields: [['Anreise', '12. Juni'], ['Abreise', '17. Juni'], ['Gäste', '2 Erwachsene']], act: 'Buchen', cal: 'Zimmerkalender', rows: [['Zimmer mit Meerblick', '5 Nächte'], ['Gartenzimmer', '3 Nächte'], ['Familienzimmer', '7 Nächte']] },
      restoran: { brand: 'Olivenzweig', label: 'Restaurant', slogan: 'Saisonal, über Holzfeuer.', menu: ['Karte', 'Über uns', 'Galerie', 'Kontakt'], fields: [['Datum', '12. Juni'], ['Uhrzeit', '20:30'], ['Gäste', '4 Personen']], act: 'Reservieren', cal: 'Tischkalender', rows: [['Terrasse, 4 Personen', '20:30'], ['Saal, 2 Personen', '21:00'], ['Terrasse, 6 Personen', '21:30']] },
      klinik: { brand: 'Zahnpraxis Lykia', label: 'Praxis', slogan: 'Zeit für Ihr Lächeln.', menu: ['Leistungen', 'Ärzte', 'Fragen', 'Kontakt'], fields: [['Termin', 'Kontrolle'], ['Datum', '12. Juni'], ['Uhrzeit', '10:00']], act: 'Termin', cal: 'Terminkalender', rows: [['Kontrolle', '10:00'], ['Zahnreinigung', '11:30'], ['Untersuchung', '14:00']] },
      magaza: { brand: 'Atelier', label: 'Shop', slogan: 'Von Hand gemacht, zu Ihnen geliefert.', menu: ['Produkte', 'Über uns', 'Versand', 'Kontakt'], fields: [['Produkt', 'Keramiktasse'], ['Farbe', 'Creme'], ['Menge', '2']], act: 'Kaufen', cal: 'Bestellungen', rows: [['Keramiktasse', '2 Stück'], ['Tellerset', '1 Stück'], ['Leinenservietten', '1 Stück']] },
    },
  },
};

export default { tr, en, de };
