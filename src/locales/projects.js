// Projeler (özel proje) sayfasının yeni metinleri. Paket adları, paket içerikleri,
// ek hizmet adları ve SSS hâlâ i18n.js → projectsPage altından okunur.
// Almanca bu anahtarlar için İngilizce'ye düşer.

const tr = {
  projectsHub: {
    seoTitle: 'Web Tasarım Fiyat Hesaplama: Anında Net Tutar | ErpolArt',
    seoDesc: 'Sayfa sayısını ve ek hizmetleri seçin, web sitenizin fiyatını anında görün. Rezervasyon sistemi sabit fiyatlı ektir; kiralama portalı için yazılı teklif alın.',

    hero: {
      label: 'Özel proje',
      title1: 'Size özel kurulan',
      title2: 'siteler ve sistemler.',
      text: 'Sitenizi ve sisteminizi sıfırdan, size özel kuruyoruz. Aşağıda sayfa sayısını ve ihtiyacınızı seçin, fiyatı hemen görün. Daha kapsamlı bir sistem istiyorsanız anlatın, sabit fiyatlı teklif gönderelim.',
      cta1: 'Fiyatı hesapla',
      cta2: 'Projemi anlat',
    },

    how: { label: 'Nasıl çalışıyoruz' },

    pricing: {
      label: 'Fiyat hesaplayıcı',
      title1: 'Ne ödeyeceğinizi',
      title2: 'şimdi görün.',
      text: 'Sayfa sayısını seçin, ihtiyacınız olanı ekleyin. Toplam anında güncellenir; gördüğünüz tutar ödeyeceğiniz tutardır.',
      step1: 'Kaç sayfa?',
      step1Hint: 'Paket, sayfa sayısına göre kendiliğinden belirlenir.',
      fewPages: 'Birden fazla hizmetiniz varsa en az 3 sayfa öneririz: Google sonuçlarda tek tek sayfaları gösterir, her hizmet kendi sayfasıyla bulunur.',
      pages: 'sayfa', pageOne: 'sayfa',
      fewer: 'Bir sayfa azalt',
      more: 'Bir sayfa artır',
      step2: 'Pakete dahil olanlar',
      step3: 'Ek hizmetler',
      step3Hint: 'İstediğinizi ekleyin; her birinin fiyatı yanında yazar.',
      onePageOnly: 'Tek ve iki sayfalık sitelerde eklenemez',
      perLang: 'ek dil başına',
      langs: 'dil',
      fewerLangs: 'Bir dil azalt',
      moreLangs: 'Bir dil ekle',
      step4: 'Aylık bakım (isteğe bağlı)',
      maintText: 'Hosting, teknik destek ve ayda bir revizyon hakkı.',
      perMonth: '/ay',
      summary: 'Özet',
      base: '{{count}} sayfalık site',
      total: 'Tek seferlik toplam',
      monthly: 'Aylık bakım',
      none: 'Eklenmedi',
      cta: 'Bu fiyatla devam et',
      note: 'Sonraki adımda bilgilerinizi girer, güvenli ödemeyle tamamlarsınız.',
      usdNote: 'KDV dahildir. Fiyatlar sabittir; günlük döviz kuruna göre değişmez.',
    },

    system: {
      label: 'Kapsamlı sistemler',
      title: 'Sitenizin içinde çalışan sistemler.',
      text: 'Rezervasyon sistemi, e-ticaret ve yönetim paneli hesaplayıcıda sabit fiyatlı eklerdir. Kiralama portalı gibi daha büyük işlerde kapsamı yazıya döker, tek bir sabit fiyat veririz. Proje ortasında ek fatura çıkmaz.',
      cta: 'Sabit fiyatlı teklif al',
    },

    faqTitle: 'Özel projeler hakkında',

    final: {
      title1: 'Rakam belli.',
      title2: 'Başlayalım mı?',
      text: 'Hesapladığınız fiyatla devam edin ya da projenizi birkaç cümleyle anlatın.',
    },
  },
};

const en = {
  projectsHub: {
    seoTitle: 'Website Price Calculator: Instant Fixed Price | ErpolArt',
    seoDesc: 'Choose pages and add-ons and see your website price instantly. A booking system is a fixed-price add-on; for a rental portal, ask for a written quote.',

    hero: {
      label: 'Custom projects',
      title1: 'Websites and systems',
      title2: 'built for you.',
      text: 'We build your website and system from scratch, for you. Choose your pages and needs below and see the price right away. For a larger system, tell us about it and we will send a fixed-price quote.',
      cta1: 'Calculate the price',
      cta2: 'Describe my project',
    },

    how: { label: 'How we work' },

    pricing: {
      label: 'Price calculator',
      title1: 'See what you will pay',
      title2: 'right now.',
      text: 'Choose the number of pages and add what you need. The total updates instantly; the amount you see is the amount you pay.',
      step1: 'How many pages?',
      step1Hint: 'The plan is set automatically by the number of pages.',
      fewPages: 'With more than one service we suggest at least 3 pages: Google shows individual pages in its results, so each service is found through its own page.',
      pages: 'pages', pageOne: 'page',
      fewer: 'One page fewer',
      more: 'One page more',
      step2: 'Included in the plan',
      step3: 'Add-ons',
      step3Hint: 'Add what you want; each one shows its price.',
      onePageOnly: 'Not available on one- and two-page sites',
      perLang: 'per extra language',
      langs: 'languages',
      fewerLangs: 'One language fewer',
      moreLangs: 'One language more',
      step4: 'Monthly maintenance (optional)',
      maintText: 'Hosting, technical support and one revision per month.',
      perMonth: '/mo',
      summary: 'Summary',
      base: '{{count}}-page website',
      total: 'One-time total',
      monthly: 'Monthly maintenance',
      none: 'Not added',
      cta: 'Continue with this price',
      note: 'On the next step you enter your details and complete a secure payment.',
      usdNote: 'VAT included. Prices are fixed in US dollars. If your card is charged in another currency, the checkout page shows the exact amount first.',
    },

    system: {
      label: 'Larger systems',
      title: 'Systems that run inside your site.',
      text: 'A booking system, an online shop and an admin panel are fixed-price add-ons in the calculator. For bigger jobs such as a rental portal we write down the scope and give you one fixed price. No extra invoices halfway through.',
      cta: 'Get a fixed-price quote',
    },

    faqTitle: 'About custom projects',

    final: {
      title1: 'The number is clear.',
      title2: 'Shall we start?',
      text: 'Continue with the price you calculated or describe your project in a few sentences.',
    },
  },
};

const de = {
  projectsHub: {
    seoTitle: 'Website-Kosten berechnen: Festpreis sofort sehen | ErpolArt',
    seoDesc: 'Seiten und Zusatzleistungen wählen und den Website-Preis sofort sehen. Buchungssystem als Festpreis-Zusatz, Vermietungsportal mit schriftlichem Angebot.',

    hero: {
      label: 'Individualprojekt',
      title1: 'Websites und Systeme,',
      title2: 'speziell für Sie gebaut.',
      text: 'Wir bauen Ihre Website und Ihr System von Grund auf, speziell für Sie. Wählen Sie unten die Seitenzahl und Ihren Bedarf und sehen Sie den Preis sofort. Wünschen Sie ein umfangreicheres System, schildern Sie es uns; wir senden Ihnen ein Angebot zum Festpreis.',
      cta1: 'Preis berechnen',
      cta2: 'Mein Projekt schildern',
    },

    how: { label: 'So arbeiten wir' },

    pricing: {
      label: 'Preisrechner',
      title1: 'Sehen Sie jetzt,',
      title2: 'was Sie zahlen.',
      text: 'Wählen Sie die Seitenzahl und fügen Sie hinzu, was Sie brauchen. Die Summe aktualisiert sich sofort; der angezeigte Betrag ist der Betrag, den Sie zahlen.',
      step1: 'Wie viele Seiten?',
      step1Hint: 'Das Paket ergibt sich automatisch aus der Seitenzahl.',
      fewPages: 'Bei mehreren Leistungen empfehlen wir mindestens 3 Seiten: Google zeigt einzelne Seiten, so wird jede Leistung über ihre eigene Seite gefunden.',
      pages: 'Seiten', pageOne: 'Seite',
      fewer: 'Eine Seite weniger',
      more: 'Eine Seite mehr',
      step2: 'Im Paket enthalten',
      step3: 'Zusatzleistungen',
      step3Hint: 'Fügen Sie hinzu, was Sie möchten; der Preis steht jeweils daneben.',
      onePageOnly: 'Für ein- und zweiseitige Websites nicht wählbar',
      perLang: 'pro zusätzlicher Sprache',
      langs: 'Sprachen',
      fewerLangs: 'Eine Sprache weniger',
      moreLangs: 'Eine Sprache mehr',
      step4: 'Monatliche Wartung (optional)',
      maintText: 'Hosting, technischer Support und eine Überarbeitung pro Monat.',
      perMonth: '/Monat',
      summary: 'Zusammenfassung',
      base: '{{count}}-seitige Website',
      total: 'Einmalige Gesamtsumme',
      monthly: 'Monatliche Wartung',
      none: 'Nicht hinzugefügt',
      cta: 'Mit diesem Preis fortfahren',
      note: 'Im nächsten Schritt geben Sie Ihre Daten ein und schließen die Bestellung mit einer sicheren Zahlung ab.',
      usdNote: 'Inkl. MwSt. Die Preise sind fest in US-Dollar. Wird Ihre Karte in einer anderen Währung belastet, zeigt die Zahlungsseite vorher den genauen Betrag.',
    },

    system: {
      label: 'Umfangreiche Systeme',
      title: 'Systeme, die in Ihrer Website arbeiten.',
      text: 'Buchungssystem, Onlineshop und Verwaltungsbereich sind Festpreis-Zusätze im Rechner. Bei größeren Vorhaben wie einem Vermietungsportal halten wir den Umfang schriftlich fest und nennen einen einzigen Festpreis. Keine Nachforderungen mitten im Projekt.',
      cta: 'Angebot zum Festpreis anfordern',
    },

    faqTitle: 'Zu individuellen Projekten',

    final: {
      title1: 'Die Zahl steht.',
      title2: 'Legen wir los?',
      text: 'Machen Sie mit dem berechneten Preis weiter oder schildern Sie Ihr Projekt in wenigen Sätzen.',
    },
  },
};

export default { tr, en, de };
