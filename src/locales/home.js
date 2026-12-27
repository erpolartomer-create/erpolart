// Ana sayfa metinleri. Almanca bu anahtarlar için İngilizce'ye düşer.
//
// Sayfanın kurgusu üç perde: 01 yazılım (neler kuruyoruz + nasıl çalışıyoruz) · 02 yapay zekâ · 03 AI reklam.
// Ardından net fiyat, referanslar ve sorular gelir.

import system from './homeSystem';
import flow from './homeFlow';

const tr = {
  home: {
    flow: flow.tr,
    seoTitle: 'Antalya Web Tasarım ve Rezervasyon Sistemi | ErpolArt',
    seoDesc: 'Antalya merkezli web tasarım ve yazılım stüdyosu: web sitesi, rezervasyon ve kiralama sistemi, AI reklam filmi. Fiyatlar açık, ilk tasarım ücretsiz.',

    hero: {
      badge: 'Web sitesi · AI reklam filmi',
      title1: 'Web sitesi ve reklam filmi,',
      title2: 'tek ekipten.',
      subtitle: 'Otel, restoran, klinik ve yerel işletmeler için web sitesi ve rezervasyon sistemi kuruyor, reklam filmini yapay zekâyla üretiyoruz. Fiyatı işe başlamadan bilirsiniz.',
      cta1: 'Fiyatı hesapla',
      cta2: 'Reklam filmlerini izle',
      acts: [
        { title: 'Yazılım', text: 'Etkileşimli siteler, rezervasyon sistemleri, portallar.' },
        { title: 'Yapay zekâ', text: 'En güncel modeller sisteminizin içinde çalışır.' },
        { title: 'AI reklam', text: 'Sistemin filmini ve görsellerini de biz üretiriz.' },
      ],
    },

    marks: { build: 'Yazılım', custom: 'Nasıl çalışıyoruz', ai: 'Yapay zekâ', ads: 'AI reklam', pricing: 'Net fiyat', refs: 'Referanslar', faq: 'Sorular' },

    marquee: ['Etkileşimli web siteleri', 'Rezervasyon yönetim sistemleri', 'Kiralama portalları', 'E-ticaret altyapısı', 'Yönetim panelleri', 'Yapay zekâ entegrasyonu', 'AI reklam filmleri', 'Net fiyat'],

    build: {
      title1: 'Bir web sitesinden fazlasını',
      title2: 'kuruyoruz.',
      subtitle: 'Ziyaretçiniz yalnızca sayfayı görür. Biz arkasındaki sistemi de kurarız: soruyu yanıtlayan yapay zekâ, rezervasyonu ve ödemeyi alan altyapı, hepsini gördüğünüz panel.',
      system: system.tr,
      cta: 'Fiyatı hesapla',
      cta2: 'Projemi anlat',
      items: [
        { title: 'Etkileşimli web siteleri', text: 'Kaydırdıkça canlanan sahneler, 3D ve hareketli arayüzler. Şu an gezdiğiniz site bunun örneği.' },
        { title: 'Rezervasyon yönetim sistemleri', text: 'Anlık müsaitlik, online ödeme, otomatik onay ve hatırlatma. Personel, oda ya da masa takvimi tek panelde.' },
        { title: 'Kiralama portalları', text: 'Villa, araç ya da emlak için sezonluk fiyat, müsaitlik takvimi ve mülk sahibi paneli.' },
        { title: 'E-ticaret altyapısı', text: 'Ürün kataloğu, sepet, güvenli ödeme, kargo ve sipariş takibi.' },
        { title: 'Yönetim panelleri ve müşteri portalları', text: 'İçeriği, siparişi ve müşteriyi tek ekrandan yönetirsiniz; müşteriniz kendi hesabından takip eder.' },
        { title: 'Yapay zekâ destekli sistemler', text: 'Müşteriyle konuşan asistan, akıllı arama, içerik üretimi ve otomasyon sistemin içinde çalışır.' },
      ],
    },

    ads: {
      stillsAlt: ['TANEN şarap şişesi ürün görseli, yapay zekâyla üretildi', 'TANEN ambalaj tasarımı, yapay zekâyla üretildi', 'TANEN afişi, yapay zekâyla üretildi'],
      title1: 'Reklam filminiz,',
      title2: 'çekim günü olmadan.',
      subtitle: 'Aşağıdaki dokuz film kamera, ekip ve mekân olmadan, yalnızca yazılı bir brief’ten üretildi. Sektörünüzü seçin ve sesli izleyin.',
      points: ['15 saniye ₺5.000 · 30 saniye ₺9.000 · 60 saniye ₺15.000', '3–7 iş gününde teslim', 'Dikey, kare ve yatay sürüm dahil'],
      cta: 'Paketleri ve fiyatları gör',
      meta: 'Örnek film · 15 sn',
      posterAlt: 'TANEN tanıtım filminden bir kare: krem etiketli koyu şişe ve patlıcan moru kutusu.',
      note: 'TANEN, gösterim için oluşturulmuş kurgusal bir markadır; film yapay zekâyla üretildi, müşteri işi değildir.',
    },

    custom: {
      eyebrow: 'Size özel sistemler',
      title1: 'Siz anlatın,',
      title2: 'biz hızla kuralım.',
      subtitle: 'Önce dinliyor, ne istediğinizi gerçekten anlıyor, sonra tasarımdan yayına tüm süreci biz yürütüyoruz. Sizi toplantılarla yormuyoruz.',
      speedValue: '48 saat',
      speedLabel: 'içinde ilk tasarım önünüzde',
      speedText: 'İddialı olduğumuz konu hız. Haftalarca süren toplantılar yerine, günler içinde çalışan bir şey görürsünüz.',
      steps: [
        { title: 'Dinliyoruz', text: 'İşinizi, müşterinizi ve sistemden ne beklediğinizi sizden öğreniriz.' },
        { title: 'Anlıyoruz', text: 'İhtiyacı ekranlara ve akışlara çevirir, kapsamı ve fiyatı yazılı olarak netleştiririz.' },
        { title: 'Yürütüyoruz', text: 'Tasarım, yazılım, ödeme altyapısı ve yayın; hepsi tek elden, sizi yormadan ilerler.' },
      ],
      systemsTitle: 'En üst seviyede kurduğumuz sistemler',
      systems: [
        { title: 'Kiralama portalı', text: 'Villa, araç, ekipman ya da mekân için müsaitlik takvimi, dönemsel fiyat, online ödeme ve sahip paneli.' },
        { title: 'Rezervasyon sistemi', text: 'Otel, klinik, restoran ya da tur için anlık müsaitlik, onay ve hatırlatma.' },
        { title: 'E-ticaret', text: 'Ürün kataloğu, sepet, güvenli ödeme ve sipariş takibi.' },
        { title: 'Yönetim paneli', text: 'İçeriği, siparişi ve müşteriyi kod yazmadan yönettiğiniz panel.' },
      ],
      note: 'Tasarımda ve altyapıda aynı özen: hızlı açılan sayfalar, güvenli ödeme, büyüdükçe yavaşlamayan veritabanı.',
      cta: 'Projemi anlat',
      free: 'İlk adım ücretsiz: ana sayfanızı tasarlayalım, beğenirseniz devam edelim.',
    },

    story: {
      next: 'Sırada',
      eyebrow: 'Hikâyenin bölümleri',
      hint: 'Kaydırdıkça ilerler',
      chapters: [
        { title: 'Bir fikirle başlar.', text: 'Bize işinizi anlatırsınız. Kime sattığınızı, sizi farklı kılanı ve sistemin ne işe yarayacağını dinleriz.' },
        { title: 'İskelet çizilir.', text: 'Önce neyin nerede duracağına karar veririz: başlık, hizmetler, rezervasyon akışı. Ziyaretçi aradığını birkaç saniyede bulmalı.' },
        { title: 'Tasarım giydirilir.', text: 'Renkleriniz, yazı karakteriniz ve görsellerinizle iskelet markanıza dönüşür. Ana sayfanızı bu aşamada ücretsiz görürsünüz.' },
        { title: 'Kod yazılır.', text: 'Onayladığınız tasarım; hızlı açılan, telefonda kusursuz çalışan, Google’ın ve yapay zekânın okuyabildiği koda dönüşür.' },
        { title: 'Yayına çıkar.', text: 'Sisteminiz kendi alan adınızda yayında. Kaynak kod sizde, destek bizde.' },
      ],
    },

    offer: {
      eyebrow: 'Ücretsiz ana sayfa tasarımı',
      title1: 'Riski biz alıyoruz,',
      title2: 'kararı siz verin.',
      subtitle: 'Özel bir projeye başlamadan önce ne alacağınızı görmek hakkınız. Bu yüzden işe ana sayfanızı ücretsiz tasarlayarak başlıyoruz.',
      steps: [
        { title: 'İşletmenizi anlatın', text: 'Kısa bir formla ne iş yaptığınızı, kime sattığınızı ve beğendiğiniz siteleri paylaşın.' },
        { title: 'Ana sayfanızı tasarlayalım', text: '48 saat içinde, markanıza özel hazırlanmış ana sayfa tasarımını önünüze koyalım.' },
        { title: 'Beğenirseniz devam edelim', text: 'Tasarımı onaylarsanız sabit fiyatlı teklifle sistemin tamamını kurarız. Onaylamazsanız ücret yok.' },
      ],
      cta: 'Ücretsiz tasarımımı iste',
      note: 'Taahhüt yok, kart bilgisi yok.',
      price: '₺0',
      priceLabel: 'Ana sayfa tasarımı',
    },

    ai: {
      eyebrow: 'Yapay zekâ entegrasyonu',
      title1: 'Yapay zekâ eklenti değil,',
      title2: 'sistemin içinde.',
      subtitle: 'Kurduğumuz sistemler yapay zekâyı en üst seviyede kullanır. Yeni bir model ya da yetenek çıktığında onu sisteminize entegre ederiz; güncel kalmak için sizin uğraşmanız gerekmez.',
      demo: {
        label: 'Canlı örnek',
        pause: 'Otomatik geçişi durdur',
        play: 'Otomatik geçişi başlat',
        chat: {
          q: 'Ağustosta 4 kişilik, havuzlu bir villa var mı?',
          a: 'Evet. 12–16 Ağustos arasında Villa Lavanta müsait: özel havuz, 2 yatak odası, gecelik ₺8.400. Rezervasyon bağlantısını göndereyim mi?',
        },
        search: {
          q: 'denize yakın, sessiz, evcil hayvan kabul eden',
          results: [
            { name: 'Villa Lavanta', meta: 'Denize 300 m · Evcil hayvan serbest', score: 96 },
            { name: 'Zeytin Evi', meta: 'Bahçeli · Sakin koy', score: 91 },
            { name: 'Kaya Konak', meta: 'Denize 650 m · Doğa içinde', score: 87 },
          ],
        },
        content: {
          src: 'El yapımı zeytinyağlı sabun. Hassas ciltler için, 100 g.',
          out: [
            { lang: 'EN', text: 'Handmade olive oil soap. For sensitive skin, 100 g.' },
            { lang: 'DE', text: 'Handgemachte Olivenölseife. Für empfindliche Haut, 100 g.' },
            { lang: 'RU', text: 'Мыло ручной работы на оливковом масле. Для чувствительной кожи, 100 г.' },
          ],
          approve: 'Onayınızla yayına girer',
        },
        auto: [
          { from: 'Fiyat sorusu', action: 'Teklif taslağı hazırlandı' },
          { from: 'İptal talebi', action: 'Yöneticiye iletildi' },
          { from: 'Fatura', action: 'Muhasebeye arşivlendi' },
          { from: 'Olumlu yorum', action: 'Teşekkür yanıtı gönderildi' },
        ],
      },
      items: [
        { title: 'Müşteriyle konuşan asistan', text: 'Sitenizin içeriğini bilen; soruları yanıtlayan, rezervasyon ve teklif talebi alan sohbet asistanı.' },
        { title: 'Akıllı arama ve öneri', text: 'Ziyaretçi ne aradığını kendi cümlesiyle yazar; sistem doğru ürünü, villayı ya da hizmeti bulur.' },
        { title: 'İçerik ve çeviri', text: 'Ürün açıklamaları, blog yazıları ve çok dilli içerik hazırlanır; sizin onayınızla yayına girer.' },
        { title: 'Arka ofis otomasyonu', text: 'Gelen talebi sınıflandırma, yanıt taslağı hazırlama ve raporlama gibi tekrar eden işler.' },
      ],
      note: 'Hangi modelin kullanıldığı ve aylık kullanım maliyeti teklifte açıkça yazar.',
      live: 'Güncel modeller',
      cta: 'Yapay zekâyı sistemime ekle',
      geo: 'Her siteyi Google’ın ve ChatGPT, Gemini gibi yapay zekâ asistanlarının okuyup sizi önerebileceği şekilde kuruyoruz. Sonradan eklenen bir hizmet değil, sistemin temeli.',
      videoTag: 'Ek hizmet',
      videoTitle: 'AI reklam videosu',
      videoText: 'Siteniz ya da sosyal medyanız için ultra gerçekçi yapay zekâ reklam filmleri. Paket fiyatları açık.',
      videoCta: 'Paketleri incele',
    },

    pricing: {
      eyebrow: 'Tüm fiyatlar açık',
      title1: 'Fiyatı sormak zorunda',
      title2: 'kalmazsınız.',
      subtitle: 'Üç işte de ne ödeyeceğinizi işe başlamadan bilirsiniz.',
      from: 'Başlangıç fiyatı',
      lanes: [
        { tag: 'Web sitesi', title: 'Hesaplayıcıda anında', text: 'Sayfa sayısını ve ek hizmetleri seçersiniz; toplam o an görünür. Gördüğünüz tutarı ödersiniz.', cta: 'Fiyatı hesapla' },
        { tag: 'Sistem ve yapay zekâ', title: 'Sabit fiyatlı yazılı teklif', text: 'Kapsam netleşince tek bir rakam alırsınız. Yapay zekâda modelin tahmini aylık kullanım maliyeti de teklifte yazar.', cta: 'Teklif al' },
        { tag: 'AI reklam', title: 'Paket fiyatları sayfada', text: 'Film süresine göre sabit paketler. Sahne sayısı, revizyon hakkı ve teslim süresi baştan bellidir.', cta: 'Paketleri gör' },
      ],
      foot: 'Gizli kalem yok. Onayladığınız fiyat, ödediğiniz fiyattır.',
    },

    refs: {
      eyebrow: 'Referanslar',
      title1: 'Kurduğumuz',
      title2: 'sitelerden bazıları.',
      subtitle: 'Farklı sektörlerden işletmeler için hazırladığımız çalışmalar.',
      visit: 'Siteyi ziyaret et',
      detail: 'Projeyi incele',
      all: 'Tüm projeler',
      nextEyebrow: 'Sıradaki',
      nextTitle: 'Buraya sizin siteniz gelsin.',
    },

    seo: {
      eyebrow: 'SEO ve GEO',
      title1: 'Yapay zekâ sizi tanısın,',
      title2: 'müşteriye sizi önersin.',
      subtitle: 'Her siteyi hem arama motorlarının hem de yapay zekâ asistanlarının anlayacağı şekilde kuruyoruz. Sonradan eklenen bir hizmet değil, sistemin temeli.',
      seoTitle: 'SEO — Google’da görünün',
      seoItems: ['Hızlı açılan, mobil uyumlu sayfalar', 'Doğru başlık, açıklama ve sayfa yapısı', 'Site haritası ve yapılandırılmış veri (schema)', 'Google Search Console kurulumu'],
      geoTitle: 'GEO — Yapay zekâ sizi önersin',
      geoItems: ['ChatGPT, Gemini ve benzeri asistanların okuyabildiği içerik', 'İşletmenizi tanıtan llms.txt dosyası', 'Soru–cevap biçiminde, alıntılanabilir bölümler', 'Yapay zekâ tarayıcılarına açık erişim ayarları'],
      mock: {
        example: 'Örnek',
        searchLabel: 'Arama motoru',
        query: 'antalya villa kiralama',
        resultUrl: 'isletmeniz.com › villalar',
        resultTitle: 'İşletmeniz — Antalya’da Özel Havuzlu Villalar',
        resultDesc: 'Güncel müsaitlik, net fiyatlar ve doğrulanmış misafir yorumları. Online rezervasyon.',
        aiLabel: 'Yapay zekâ asistanı',
        question: 'Antalya’da güvenilir bir villa kiralama firması önerir misin?',
        answer: 'İşletmeniz öne çıkıyor: fiyatları açık, müsaitlik takvimi güncel ve misafir yorumları doğrulanmış.',
        source: 'Kaynak: isletmeniz.com',
      },
      geoNote: 'GEO (Generative Engine Optimization), yapay zekâ asistanlarının bir soruya cevap verirken sizin işletmenizi kaynak göstermesini sağlamaya yönelik çalışmadır.',
    },

    faq: {
      eyebrow: 'Sık sorulanlar',
      title: 'Aklınıza takılanlar',
      text: 'Cevabını bulamadığınız bir soru varsa yazın, aynı açıklıkla yanıtlayalım.',
      cta: 'Bize sorun',
      items: [
        { q: 'Yapay zekâyla kendi sitemi yapabiliyorum, size neden ihtiyacım olsun?', a: 'Bir sayfa tasarlamak artık kolay. Rezervasyon alan, ödeme tahsil eden, müsaitliği yöneten ve büyüdükçe yavaşlamayan bir sistem kurmak ayrı bir iş. Biz o sistemi kuruyoruz; tasarım da onun parçası.' },
        { q: 'Proje ne kadar sürede teslim edilir?', a: 'Çoğu proje 5–14 iş günü içinde teslim edilir. Rezervasyon sistemi ya da kiralama portalı gibi kapsamlı işlerde süre kapsama göre belirlenir. Kesin teslim tarihi işe başlamadan önce yazılı olarak netleştirilir.' },
        { q: 'Fiyat nasıl belirleniyor?', a: 'Web sitelerinde fiyatı hesaplayıcıdan anında görürsünüz. Kapsamlı sistemlerde kapsam netleşince sabit fiyatlı bir teklif alırsınız; proje ortasında sürpriz fatura gelmez.' },
        { q: 'Yapay zekâ entegrasyonu neleri kapsar?', a: 'Sitenizin içeriğini bilen sohbet asistanı, akıllı arama ve öneri, içerik ve çeviri üretimi ile arka ofis otomasyonu. Kullanılan model ve tahmini aylık kullanım maliyeti teklifte açıkça yazar.' },
        { q: 'AI reklam filmi nasıl üretiliyor?', a: 'Markanızı ve ne anlatmak istediğinizi dinliyoruz, senaryoyu birlikte onaylıyoruz, filmi ve görselleri yapay zekâyla üretiyoruz. Çekim, ekip ve mekân gerekmez; paket fiyatları açıktır.' },
        { q: 'Ana sayfa tasarımı gerçekten ücretsiz mi?', a: 'Evet. İşletmenizi dinliyor, ana sayfanızı tasarlıyor ve size sunuyoruz. Beğenirseniz sabit fiyatla devam ederiz; beğenmezseniz hiçbir ücret ödemezsiniz.' },
        { q: 'Site ve kaynak kod bize mi ait olacak?', a: 'Evet. Tüm kaynak kod, görseller ve erişim bilgileri eksiksiz teslim edilir. Bağımlılık ve lisans ücreti yoktur.' },
        { q: 'Yayından sonra destek veriyor musunuz?', a: 'Evet. Her proje yayın sonrası destek süresi içerir. Devam eden hosting, bakım ve güncellemeler için aylık bakım paketi de sunuyoruz.' },
      ],
    },

    final: {
      eyebrow: 'Sıra sizde',
      title1: 'Fiyatı hesaplayın',
      title2: 'ya da projenizi anlatın.',
      text: 'Web sitesinin fiyatını şimdi görebilirsiniz. Daha kapsamlı bir sistem istiyorsanız yazın, sabit fiyatlı teklif gönderelim.',
      cta1: 'Fiyatı hesapla',
      cta2: 'Projemi anlat',
    },
  },
};

const en = {
  home: {
    flow: flow.en,
    seoTitle: 'Web Design and Booking Systems, Antalya | ErpolArt',
    seoDesc: 'Web design and software studio in Antalya, Türkiye: websites, booking and rental systems, AI ad films. Open prices and a free first design.',

    hero: {
      badge: 'Websites · AI ad films',
      title1: 'Your website and ad film,',
      title2: 'from one team.',
      subtitle: 'We build websites and booking systems for hotels, restaurants, clinics and local businesses, and produce the ad film with AI. You know the price before work starts.',
      cta1: 'Calculate the price',
      cta2: 'Watch the ad films',
      acts: [
        { title: 'Software', text: 'Interactive sites, booking systems, portals.' },
        { title: 'AI', text: 'The latest models working inside your system.' },
        { title: 'AI ads', text: 'We also produce the film and visuals for it.' },
      ],
    },

    marks: { build: 'Software', custom: 'How we work', ai: 'AI', ads: 'AI ads', pricing: 'Clear pricing', refs: 'Our work', faq: 'Questions' },

    marquee: ['Interactive websites', 'Booking management systems', 'Rental portals', 'E-commerce platforms', 'Admin dashboards', 'AI integration', 'AI ad films', 'Clear pricing'],

    build: {
      title1: 'We build more than',
      title2: 'a website.',
      subtitle: 'Your visitor only sees the page. We also build the system behind it: AI that answers questions, an engine that takes bookings and payments, and a panel where you see it all.',
      system: system.en,
      cta: 'Calculate the price',
      cta2: 'Describe my project',
      items: [
        { title: 'Interactive websites', text: 'Scenes that come alive as you scroll, 3D and motion-driven interfaces. The site you are on is an example.' },
        { title: 'Booking management systems', text: 'Live availability, online payment, automatic confirmation and reminders. Staff, room or table calendars in one panel.' },
        { title: 'Rental portals', text: 'Seasonal pricing, availability calendars and an owner panel for villas, vehicles or property.' },
        { title: 'E-commerce platforms', text: 'Catalogue, cart, secure checkout, shipping and order tracking.' },
        { title: 'Admin dashboards and customer portals', text: 'You manage content, orders and customers from one screen; your customers follow along from their own account.' },
        { title: 'AI-powered systems', text: 'An assistant that talks to customers, smart search, content generation and automation working inside the system.' },
      ],
    },

    ads: {
      stillsAlt: ['TANEN wine bottle product shot, made with AI', 'TANEN packaging design, made with AI', 'TANEN poster, made with AI'],
      title1: 'Your ad film,',
      title2: 'without a shoot day.',
      subtitle: 'The nine films below were produced without a camera, crew or location, from a written brief alone. Pick your sector and watch with sound.',
      points: ['15 seconds $100 · 30 seconds $180 · 60 seconds $300', 'Delivered in 3–7 working days', 'Vertical, square and landscape included'],
      cta: 'See packages and prices',
      meta: 'Sample film · 15 s',
      posterAlt: 'A frame from the TANEN launch film: a dark bottle with a cream label and its aubergine box.',
      note: 'TANEN is a fictional brand created for demonstration; the film was generated with AI and is not client work.',
    },

    custom: {
      eyebrow: 'Systems built for you',
      title1: 'You describe it,',
      title2: 'we build it fast.',
      subtitle: 'We listen first, make sure we truly understand what you want, then run the whole process from design to launch. We do not wear you out with meetings.',
      speedValue: '48 hours',
      speedLabel: 'until the first design is in front of you',
      speedText: 'Speed is where we are ambitious. Instead of weeks of meetings, you see something working within days.',
      steps: [
        { title: 'We listen', text: 'We learn your business, your customer and what you expect from the system.' },
        { title: 'We understand', text: 'We turn the need into screens and flows, and put the scope and price in writing.' },
        { title: 'We run it', text: 'Design, code, payments and launch are all handled by one studio, without wearing you out.' },
      ],
      systemsTitle: 'Systems we build at the highest level',
      systems: [
        { title: 'Rental portal', text: 'Availability calendar, seasonal pricing, online payment and an owner panel for villas, vehicles, equipment or venues.' },
        { title: 'Booking system', text: 'Live availability, confirmation and reminders for hotels, clinics, restaurants or tours.' },
        { title: 'E-commerce', text: 'Catalogue, cart, secure checkout and order tracking.' },
        { title: 'Admin panel', text: 'A panel where you manage content, orders and customers without code.' },
      ],
      note: 'The same care in design and infrastructure: fast pages, secure payments, a database that does not slow down as you grow.',
      cta: 'Describe my project',
      free: 'The first step is free: we design your homepage and you continue only if you like it.',
    },

    story: {
      next: 'Next',
      eyebrow: 'Chapters of the story',
      hint: 'Scroll to continue',
      chapters: [
        { title: 'It starts with an idea.', text: 'You tell us about your business. We listen to who you sell to, what makes you different and what the system is for.' },
        { title: 'The skeleton is drawn.', text: 'First we decide what goes where: headline, services, booking flow. A visitor should find what they need in seconds.' },
        { title: 'Design goes on.', text: 'With your colours, typeface and images the skeleton becomes your brand. This is the stage where you see your homepage for free.' },
        { title: 'Code is written.', text: 'The design you approved becomes code that loads fast, works flawlessly on phones and can be read by Google and by AI.' },
        { title: 'It goes live.', text: 'Your system is live on your own domain. The source code is yours, the support is ours.' },
      ],
    },

    offer: {
      eyebrow: 'Free homepage design',
      title1: 'We take the risk,',
      title2: 'you make the call.',
      subtitle: 'You deserve to see what you will get before starting a custom project. That is why we start by designing your homepage for free.',
      steps: [
        { title: 'Tell us about your business', text: 'Share what you do, who you sell to and the sites you like in a short form.' },
        { title: 'We design your homepage', text: 'Within 48 hours you get a homepage design made for your brand.' },
        { title: 'Continue if you like it', text: 'Approve the design and we build the whole system at a fixed price. If you don’t, there is no fee.' },
      ],
      cta: 'Get my free design',
      note: 'No commitment, no card details.',
      price: '₺0',
      priceLabel: 'Homepage design',
    },

    ai: {
      eyebrow: 'AI integration',
      title1: 'AI is not an add-on,',
      title2: 'it is inside the system.',
      subtitle: 'The systems we build use AI at the highest level. When a new model or capability comes out we integrate it into your system; you do not have to work to stay current.',
      demo: {
        label: 'Live example',
        pause: 'Pause auto-play',
        play: 'Resume auto-play',
        chat: {
          q: 'Do you have a villa with a pool for 4 people in August?',
          a: 'Yes. Villa Lavanta is free from 12 to 16 August: private pool, 2 bedrooms, ₺8,400 per night. Shall I send you the booking link?',
        },
        search: {
          q: 'close to the sea, quiet, pets allowed',
          results: [
            { name: 'Villa Lavanta', meta: '300 m to the sea · Pets welcome', score: 96 },
            { name: 'Olive House', meta: 'Garden · Quiet bay', score: 91 },
            { name: 'Stone Manor', meta: '650 m to the sea · In nature', score: 87 },
          ],
        },
        content: {
          src: 'El yapımı zeytinyağlı sabun. Hassas ciltler için, 100 g.',
          out: [
            { lang: 'EN', text: 'Handmade olive oil soap. For sensitive skin, 100 g.' },
            { lang: 'DE', text: 'Handgemachte Olivenölseife. Für empfindliche Haut, 100 g.' },
            { lang: 'RU', text: 'Мыло ручной работы на оливковом масле. Для чувствительной кожи, 100 г.' },
          ],
          approve: 'Goes live after your approval',
        },
        auto: [
          { from: 'Price question', action: 'Quote draft prepared' },
          { from: 'Cancellation request', action: 'Forwarded to manager' },
          { from: 'Invoice', action: 'Filed for accounting' },
          { from: 'Positive review', action: 'Thank-you reply sent' },
        ],
      },
      items: [
        { title: 'An assistant that talks to customers', text: 'A chat assistant that knows your site’s content, answers questions and takes booking and quote requests.' },
        { title: 'Smart search and recommendations', text: 'Visitors describe what they want in their own words; the system finds the right product, villa or service.' },
        { title: 'Content and translation', text: 'Product descriptions, blog posts and multilingual content are drafted and published with your approval.' },
        { title: 'Back-office automation', text: 'Repetitive work such as classifying incoming requests, drafting replies and reporting.' },
      ],
      note: 'The model in use and its monthly usage cost are stated clearly in the quote.',
      live: 'Latest models',
      cta: 'Add AI to my system',
      geo: 'We build every site so that Google and AI assistants such as ChatGPT and Gemini can read it and recommend you. It is the foundation of the system, not an add-on.',
      videoTag: 'Extra service',
      videoTitle: 'AI ad video',
      videoText: 'Ultra-realistic AI ad films for your website or social media. Package prices are public.',
      videoCta: 'See packages',
    },

    pricing: {
      eyebrow: 'All prices are public',
      title1: 'You never have to',
      title2: 'ask for the price.',
      subtitle: 'In all three kinds of work you know what you will pay before we start.',
      from: 'Starting price',
      lanes: [
        { tag: 'Website', title: 'Instantly, in the calculator', text: 'You choose the number of pages and add-ons; the total appears right away. You pay the amount you see.', cta: 'Calculate the price' },
        { tag: 'Systems and AI', title: 'A fixed-price written quote', text: 'Once the scope is clear you get a single figure. For AI, the model’s estimated monthly usage cost is in the quote too.', cta: 'Get a quote' },
        { tag: 'AI ads', title: 'Package prices on the page', text: 'Fixed packages by film length. Number of scenes, revisions and delivery time are known up front.', cta: 'See packages' },
      ],
      foot: 'No hidden items. The price you approve is the price you pay.',
    },

    refs: {
      eyebrow: 'Our work',
      title1: 'Some of the sites',
      title2: 'we have built.',
      subtitle: 'Work we have prepared for businesses in different sectors.',
      visit: 'Visit site',
      detail: 'View project',
      all: 'All projects',
      nextEyebrow: 'Next',
      nextTitle: 'Your site belongs here.',
    },

    seo: {
      eyebrow: 'SEO and GEO',
      title1: 'Let AI know you,',
      title2: 'and recommend you.',
      subtitle: 'We build every site so that both search engines and AI assistants understand it. It is the foundation of the system, not an add-on.',
      seoTitle: 'SEO — Be visible on Google',
      seoItems: ['Fast, mobile-friendly pages', 'Correct titles, descriptions and page structure', 'Sitemap and structured data (schema)', 'Google Search Console setup'],
      geoTitle: 'GEO — Be recommended by AI',
      geoItems: ['Content that ChatGPT, Gemini and similar assistants can read', 'An llms.txt file that introduces your business', 'Quotable question-and-answer sections', 'Access settings open to AI crawlers'],
      mock: {
        example: 'Example',
        searchLabel: 'Search engine',
        query: 'antalya villa rental',
        resultUrl: 'yourbusiness.com › villas',
        resultTitle: 'Your Business — Private Pool Villas in Antalya',
        resultDesc: 'Live availability, clear prices and verified guest reviews. Book online.',
        aiLabel: 'AI assistant',
        question: 'Can you recommend a reliable villa rental company in Antalya?',
        answer: 'Your Business stands out: prices are clear, the availability calendar is up to date and guest reviews are verified.',
        source: 'Source: yourbusiness.com',
      },
      geoNote: 'GEO (Generative Engine Optimization) is the work of getting AI assistants to cite your business when they answer a question.',
    },

    faq: {
      eyebrow: 'FAQ',
      title: 'Questions you may have',
      text: 'If your question is not here, write to us and we will answer just as plainly.',
      cta: 'Ask us',
      items: [
        { q: 'I can build my own site with AI. Why would I need you?', a: 'Designing a page is easy now. Building a system that takes bookings, collects payments, manages availability and does not slow down as you grow is a different job. We build that system; the design is part of it.' },
        { q: 'How long does a project take?', a: 'Most projects are delivered in 5–14 working days. For larger work such as a booking system or a rental portal the time depends on scope. The exact date is confirmed in writing before we start.' },
        { q: 'How is the price set?', a: 'For websites you see the price instantly in the calculator. For larger systems you receive a fixed-price quote once the scope is clear; there are no surprise invoices mid-project.' },
        { q: 'What does AI integration cover?', a: 'A chat assistant that knows your content, smart search and recommendations, content and translation, and back-office automation. The model used and its estimated monthly usage cost are stated in the quote.' },
        { q: 'How is an AI ad film made?', a: 'We listen to your brand and what you want to say, agree the script with you, then generate the film and visuals with AI. No shoot, crew or location is needed; package prices are public.' },
        { q: 'Is the homepage design really free?', a: 'Yes. We listen to your business, design your homepage and present it to you. If you like it we continue at a fixed price; if not, you pay nothing.' },
        { q: 'Do we own the site and the source code?', a: 'Yes. All source code, visuals and access details are handed over in full, with no lock-in and no licence fees.' },
        { q: 'Do you provide support after launch?', a: 'Yes. Every project includes a post-launch support period, and we offer a monthly maintenance plan for ongoing hosting and updates.' },
      ],
    },

    final: {
      eyebrow: 'Your turn',
      title1: 'Calculate the price',
      title2: 'or describe your project.',
      text: 'You can see the price of a website right now. For a larger system, write to us and we will send a fixed-price quote.',
      cta1: 'Calculate the price',
      cta2: 'Describe my project',
    },
  },
};

const de = {
  home: {
    flow: flow.de,
    seoTitle: 'Webdesign und Buchungssysteme aus Antalya | ErpolArt',
    seoDesc: 'Studio für Webdesign und Software in Antalya: Websites, Buchungs- und Vermietungssysteme, KI-Werbefilme. Offene Preise, erster Entwurf kostenlos.',

    hero: {
      badge: 'Websites · KI-Werbefilme',
      title1: 'Website und Werbefilm,',
      title2: 'aus einer Hand.',
      subtitle: 'Wir bauen Websites und Buchungssysteme für Hotels, Restaurants, Praxen und lokale Betriebe und produzieren den Werbefilm mit KI. Den Preis kennen Sie, bevor die Arbeit beginnt.',
      cta1: 'Preis berechnen',
      cta2: 'Werbefilme ansehen',
      acts: [
        { title: 'Software', text: 'Interaktive Websites, Buchungssysteme, Portale.' },
        { title: 'KI', text: 'Aktuelle Modelle arbeiten direkt in Ihrem System.' },
        { title: 'KI-Werbung', text: 'Film und Bildwelt dazu produzieren wir ebenfalls.' },
      ],
    },

    marks: { build: 'Software', custom: 'So arbeiten wir', ai: 'KI', ads: 'KI-Werbung', pricing: 'Klare Preise', refs: 'Referenzen', faq: 'Fragen' },

    marquee: ['Interaktive Websites', 'Buchungssysteme', 'Vermietungsportale', 'E-Commerce-Plattformen', 'Verwaltungs-Dashboards', 'KI-Integration', 'KI-Werbefilme', 'Klare Preise'],

    build: {
      title1: 'Wir bauen mehr als',
      title2: 'eine Website.',
      subtitle: 'Ihr Besucher sieht nur die Seite. Wir bauen auch das System dahinter: KI, die Fragen beantwortet, Technik, die Buchungen und Zahlungen annimmt, und ein Panel, in dem Sie alles sehen.',
      system: system.de,
      cta: 'Preis berechnen',
      cta2: 'Mein Projekt schildern',
      items: [
        { title: 'Interaktive Websites', text: 'Szenen, die beim Scrollen lebendig werden, 3D und bewegte Oberflächen. Diese Website ist ein Beispiel dafür.' },
        { title: 'Buchungssysteme', text: 'Verfügbarkeit in Echtzeit, Online-Zahlung, automatische Bestätigung und Erinnerung. Personal-, Zimmer- oder Tischkalender in einem Panel.' },
        { title: 'Vermietungsportale', text: 'Saisonpreise, Verfügbarkeitskalender und ein Eigentümerbereich für Villen, Fahrzeuge oder Immobilien.' },
        { title: 'E-Commerce-Plattformen', text: 'Produktkatalog, Warenkorb, sichere Zahlung, Versand und Bestellverfolgung.' },
        { title: 'Verwaltungs-Dashboards und Kundenportale', text: 'Sie verwalten Inhalte, Bestellungen und Kunden an einem Ort; Ihre Kunden verfolgen alles im eigenen Konto.' },
        { title: 'KI-gestützte Systeme', text: 'Ein Assistent, der mit Kunden spricht, intelligente Suche, Inhaltserstellung und Automatisierung direkt im System.' },
      ],
    },

    ads: {
      stillsAlt: ['TANEN Weinflasche, Produktbild mit KI erstellt', 'TANEN Verpackungsdesign, mit KI erstellt', 'TANEN Plakat, mit KI erstellt'],
      title1: 'Ihr Werbefilm,',
      title2: 'ohne Drehtag.',
      subtitle: 'Die neun Filme unten entstanden ohne Kamera, Team und Location, allein aus einem schriftlichen Briefing. Wählen Sie Ihre Branche und sehen Sie den Film mit Ton.',
      points: ['15 Sekunden $100 · 30 Sekunden $180 · 60 Sekunden $300', 'Lieferung in 3–7 Werktagen', 'Hochkant, quadratisch und quer inklusive'],
      cta: 'Pakete und Preise ansehen',
      meta: 'Beispielfilm · 15 s',
      posterAlt: 'Ein Bild aus dem TANEN-Einführungsfilm: dunkle Flasche mit cremefarbenem Etikett und auberginefarbener Schachtel.',
      note: 'TANEN ist eine fiktive, zu Demonstrationszwecken erstellte Marke; der Film wurde mit KI erzeugt und ist keine Kundenarbeit.',
    },

    custom: {
      eyebrow: 'Systeme speziell für Sie',
      title1: 'Sie schildern es,',
      title2: 'wir bauen es schnell.',
      subtitle: 'Zuerst hören wir zu und verstehen wirklich, was Sie brauchen. Dann führen wir den gesamten Prozess vom Design bis zum Start. Ohne endlose Meetings.',
      speedValue: '48 Stunden',
      speedLabel: 'bis der erste Designentwurf vor Ihnen liegt',
      speedText: 'Bei der Geschwindigkeit legen wir die Messlatte hoch. Statt wochenlanger Meetings sehen Sie schon nach wenigen Tagen etwas, das funktioniert.',
      steps: [
        { title: 'Wir hören zu', text: 'Von Ihnen erfahren wir, wie Ihr Geschäft läuft, wer Ihre Kunden sind und was Sie vom System erwarten.' },
        { title: 'Wir verstehen', text: 'Wir übersetzen den Bedarf in Bildschirmansichten und Abläufe und halten Umfang und Preis schriftlich fest.' },
        { title: 'Wir setzen um', text: 'Design, Programmierung, Zahlungsabwicklung und Veröffentlichung: alles aus einer Hand, ohne Sie zu belasten.' },
      ],
      systemsTitle: 'Systeme, die wir auf höchstem Niveau bauen',
      systems: [
        { title: 'Vermietungsportal', text: 'Verfügbarkeitskalender, Saisonpreise, Online-Zahlung und ein Bereich für Eigentümer – für Ferienhäuser, Fahrzeuge, Geräte oder Räume.' },
        { title: 'Buchungssystem', text: 'Verfügbarkeit in Echtzeit, Bestätigung und Erinnerung für Hotel, Klinik, Restaurant oder Touren.' },
        { title: 'E-Commerce', text: 'Produktkatalog, Warenkorb, sichere Zahlung und Bestellverfolgung.' },
        { title: 'Verwaltungsbereich', text: 'Ein Bereich, in dem Sie Inhalte, Bestellungen und Kunden ohne Programmierung verwalten.' },
      ],
      note: 'Dieselbe Sorgfalt bei Design und Infrastruktur: schnell ladende Seiten, sichere Zahlung, eine Datenbank, die mit dem Wachstum nicht langsamer wird.',
      cta: 'Mein Projekt schildern',
      free: 'Der erste Schritt ist kostenlos: Wir gestalten Ihre Startseite, und gefällt sie Ihnen, machen wir weiter.',
    },

    story: {
      next: 'Als Nächstes',
      eyebrow: 'Die Kapitel der Geschichte',
      hint: 'Beim Scrollen geht es weiter',
      chapters: [
        { title: 'Es beginnt mit einer Idee.', text: 'Sie erzählen uns von Ihrem Unternehmen. Wir hören zu: an wen Sie verkaufen, was Sie unterscheidet und wozu das System dienen soll.' },
        { title: 'Das Grundgerüst wird gezeichnet.', text: 'Zuerst entscheiden wir, was wohin kommt: Überschrift, Leistungen, Buchungsablauf. Besucher sollen in wenigen Sekunden finden, was sie suchen.' },
        { title: 'Das Gerüst bekommt sein Design.', text: 'Mit Ihren Farben, Ihrer Schriftart und Ihren Bildern wird aus dem Gerüst Ihre Marke. Ihre Startseite sehen Sie in dieser Phase kostenlos.' },
        { title: 'Der Code entsteht.', text: 'Das von Ihnen freigegebene Design wird zu Code, der schnell lädt, auf dem Smartphone einwandfrei läuft und von Google und von KI gelesen werden kann.' },
        { title: 'Es geht online.', text: 'Ihr System ist unter Ihrer eigenen Domain online. Der Quellcode liegt bei Ihnen, der Support bei uns.' },
      ],
    },

    offer: {
      eyebrow: 'Kostenloses Startseiten-Design',
      title1: 'Das Risiko tragen wir,',
      title2: 'die Entscheidung treffen Sie.',
      subtitle: 'Bevor Sie ein individuelles Projekt beginnen, haben Sie ein Recht darauf zu sehen, was Sie bekommen. Deshalb beginnen wir damit, Ihre Startseite kostenlos zu gestalten.',
      steps: [
        { title: 'Schildern Sie Ihr Unternehmen', text: 'Teilen Sie uns in einem kurzen Formular mit, was Sie machen, an wen Sie verkaufen und welche Websites Ihnen gefallen.' },
        { title: 'Wir gestalten Ihre Startseite', text: 'Innerhalb von 48 Stunden legen wir Ihnen ein speziell für Ihre Marke erstelltes Startseiten-Design vor.' },
        { title: 'Gefällt es Ihnen, machen wir weiter', text: 'Geben Sie das Design frei, bauen wir das gesamte System auf Basis eines Festpreis-Angebots. Geben Sie es nicht frei, fällt keine Gebühr an.' },
      ],
      cta: 'Mein kostenloses Design anfordern',
      note: 'Keine Verpflichtung, keine Kartendaten.',
      price: '₺0',
      priceLabel: 'Startseiten-Design',
    },

    ai: {
      eyebrow: 'KI-Integration',
      title1: 'KI ist kein Zusatz,',
      title2: 'sie steckt im System.',
      subtitle: 'Die Systeme, die wir bauen, nutzen KI auf höchstem Niveau. Sobald ein neues Modell oder eine neue Fähigkeit erscheint, integrieren wir sie in Ihr System; Sie müssen sich nicht darum kümmern, auf dem neuesten Stand zu bleiben.',
      demo: {
        label: 'Live-Beispiel',
        pause: 'Automatischen Wechsel anhalten',
        play: 'Automatischen Wechsel starten',
        chat: {
          q: 'Haben Sie im August eine Villa mit Pool für 4 Personen?',
          a: 'Ja. Die Villa Lavanta ist vom 12. bis 16. August frei: eigener Pool, 2 Schlafzimmer, 8.400 ₺ pro Nacht. Soll ich Ihnen den Buchungslink schicken?',
        },
        search: {
          q: 'nah am Meer, ruhig, Haustiere erlaubt',
          results: [
            { name: 'Villa Lavanta', meta: '300 m zum Meer · Haustiere willkommen', score: 96 },
            { name: 'Olivenhaus', meta: 'Mit Garten · Ruhige Bucht', score: 91 },
            { name: 'Steinhaus', meta: '650 m zum Meer · In der Natur', score: 87 },
          ],
        },
        content: {
          src: 'El yapımı zeytinyağlı sabun. Hassas ciltler için, 100 g.',
          out: [
            { lang: 'EN', text: 'Handmade olive oil soap. For sensitive skin, 100 g.' },
            { lang: 'DE', text: 'Handgemachte Olivenölseife. Für empfindliche Haut, 100 g.' },
            { lang: 'RU', text: 'Мыло ручной работы на оливковом масле. Для чувствительной кожи, 100 г.' },
          ],
          approve: 'Geht nach Ihrer Freigabe online',
        },
        auto: [
          { from: 'Preisanfrage', action: 'Angebotsentwurf erstellt' },
          { from: 'Stornierung', action: 'An die Leitung weitergeleitet' },
          { from: 'Rechnung', action: 'Für die Buchhaltung abgelegt' },
          { from: 'Positive Bewertung', action: 'Dankesantwort gesendet' },
        ],
      },
      items: [
        { title: 'Assistent im Gespräch mit Kunden', text: 'Ein Chat-Assistent, der die Inhalte Ihrer Website kennt, Fragen beantwortet und Buchungs- und Angebotsanfragen aufnimmt.' },
        { title: 'Intelligente Suche und Empfehlungen', text: 'Besucher schreiben in eigenen Worten, was sie suchen; das System findet das passende Produkt, die passende Villa oder Dienstleistung.' },
        { title: 'Inhalte und Übersetzung', text: 'Produktbeschreibungen, Blogbeiträge und mehrsprachige Inhalte werden vorbereitet; mit Ihrer Freigabe gehen sie online.' },
        { title: 'Automatisierung im Backoffice', text: 'Wiederkehrende Aufgaben wie das Einordnen eingehender Anfragen, das Entwerfen von Antworten und die Berichterstellung.' },
      ],
      note: 'Welches Modell zum Einsatz kommt und wie hoch die monatlichen Nutzungskosten sind, steht klar im Angebot.',
      live: 'Aktuelle Modelle',
      cta: 'KI in mein System einbauen',
      geo: 'Wir bauen jede Website so, dass Google und KI-Assistenten wie ChatGPT und Gemini sie lesen und Sie empfehlen können. Keine nachträgliche Leistung, sondern das Fundament des Systems.',
      videoTag: 'Zusatzleistung',
      videoTitle: 'KI-Werbevideo',
      videoText: 'Ultrarealistische KI-Werbefilme für Ihre Website oder Ihre Social-Media-Kanäle. Die Paketpreise sind offen angegeben.',
      videoCta: 'Pakete ansehen',
    },

    pricing: {
      eyebrow: 'Alle Preise sind offen',
      title1: 'Nach dem Preis müssen Sie',
      title2: 'nicht fragen.',
      subtitle: 'In allen drei Bereichen wissen Sie vor dem Start, was Sie bezahlen.',
      from: 'Einstiegspreis',
      lanes: [
        { tag: 'Website', title: 'Sofort im Rechner', text: 'Sie wählen Seitenzahl und Zusatzleistungen; die Summe erscheint sofort. Sie zahlen den Betrag, den Sie sehen.', cta: 'Preis berechnen' },
        { tag: 'Systeme und KI', title: 'Schriftliches Festpreisangebot', text: 'Sobald der Umfang klar ist, erhalten Sie eine einzige Zahl. Bei KI stehen auch die geschätzten monatlichen Nutzungskosten des Modells im Angebot.', cta: 'Angebot anfordern' },
        { tag: 'KI-Werbung', title: 'Paketpreise auf der Seite', text: 'Feste Pakete nach Filmlänge. Szenenzahl, Korrekturschleifen und Lieferzeit stehen von Anfang an fest.', cta: 'Pakete ansehen' },
      ],
      foot: 'Keine versteckten Posten. Der Preis, den Sie freigeben, ist der Preis, den Sie zahlen.',
    },

    refs: {
      eyebrow: 'Referenzen',
      title1: 'Einige der Websites,',
      title2: 'die wir gebaut haben.',
      subtitle: 'Arbeiten, die wir für Unternehmen aus verschiedenen Branchen erstellt haben.',
      visit: 'Website besuchen',
      detail: 'Projekt ansehen',
      all: 'Alle Projekte',
      nextEyebrow: 'Als Nächstes',
      nextTitle: 'Hier gehört Ihre Website hin.',
    },

    seo: {
      eyebrow: 'SEO und GEO',
      title1: 'KI soll Sie kennen',
      title2: 'und Ihren Kunden empfehlen.',
      subtitle: 'Wir bauen jede Website so, dass sowohl Suchmaschinen als auch KI-Assistenten sie verstehen. Keine nachträgliche Leistung, sondern das Fundament des Systems.',
      seoTitle: 'SEO — Bei Google gefunden werden',
      seoItems: ['Schnell ladende, mobilgerechte Seiten', 'Korrekte Titel, Beschreibungen und Seitenstruktur', 'Sitemap und strukturierte Daten (Schema)', 'Einrichtung der Google Search Console'],
      geoTitle: 'GEO — Von KI empfohlen werden',
      geoItems: ['Inhalte, die ChatGPT, Gemini und ähnliche Assistenten lesen können', 'Eine llms.txt-Datei, die Ihr Unternehmen vorstellt', 'Zitierfähige Abschnitte im Frage-Antwort-Format', 'Offene Zugriffseinstellungen für KI-Crawler'],
      mock: {
        example: 'Beispiel',
        searchLabel: 'Suchmaschine',
        query: 'villa mieten antalya',
        resultUrl: 'ihrunternehmen.com › villen',
        resultTitle: 'Ihr Unternehmen — Villen mit privatem Pool in Antalya',
        resultDesc: 'Aktuelle Verfügbarkeit, klare Preise und verifizierte Gästebewertungen. Online buchen.',
        aiLabel: 'KI-Assistent',
        question: 'Können Sie mir ein zuverlässiges Unternehmen für Villenvermietung in Antalya empfehlen?',
        answer: 'Ihr Unternehmen sticht heraus: Die Preise sind offen, der Verfügbarkeitskalender ist aktuell und die Gästebewertungen sind verifiziert.',
        source: 'Quelle: ihrunternehmen.com',
      },
      geoNote: 'GEO (Generative Engine Optimization) ist die Arbeit daran, dass KI-Assistenten Ihr Unternehmen als Quelle angeben, wenn sie eine Frage beantworten.',
    },

    faq: {
      eyebrow: 'Häufige Fragen',
      title: 'Was Sie vielleicht wissen möchten',
      text: 'Ist Ihre Frage nicht dabei, schreiben Sie uns. Wir antworten ebenso klar und verständlich.',
      cta: 'Frage stellen',
      items: [
        { q: 'Ich kann meine Website mit KI selbst erstellen. Wozu brauche ich Sie?', a: 'Eine Seite zu gestalten ist heute einfach. Ein System, das Buchungen annimmt, Zahlungen abwickelt, Verfügbarkeiten verwaltet und mit Ihrem Wachstum nicht langsamer wird, ist eine andere Aufgabe. Dieses System bauen wir; das Design gehört dazu.' },
        { q: 'Wie lange dauert ein Projekt?', a: 'Die meisten Projekte werden in 5–14 Werktagen geliefert. Bei umfangreicheren Arbeiten wie einem Buchungssystem oder Vermietungsportal richtet sich die Dauer nach dem Umfang. Der genaue Termin wird vor Beginn schriftlich festgelegt.' },
        { q: 'Wie wird der Preis festgelegt?', a: 'Bei Websites sehen Sie den Preis sofort im Rechner. Bei größeren Systemen erhalten Sie ein Festpreisangebot, sobald der Umfang klar ist; unerwartete Rechnungen während des Projekts gibt es nicht.' },
        { q: 'Was umfasst die KI-Integration?', a: 'Einen Chat-Assistenten, der Ihre Inhalte kennt, intelligente Suche und Empfehlungen, Inhalte und Übersetzungen sowie Backoffice-Automatisierung. Das verwendete Modell und die geschätzten monatlichen Nutzungskosten stehen im Angebot.' },
        { q: 'Wie entsteht ein KI-Werbefilm?', a: 'Wir hören zu, was Ihre Marke sagen soll, stimmen das Drehbuch mit Ihnen ab und erzeugen Film und Bildwelt mit KI. Dreh, Team und Location sind nicht nötig; die Paketpreise sind öffentlich.' },
        { q: 'Ist der Entwurf der Startseite wirklich kostenlos?', a: 'Ja. Wir lernen Ihr Unternehmen kennen, gestalten Ihre Startseite und stellen sie Ihnen vor. Gefällt sie Ihnen, geht es zum Festpreis weiter; wenn nicht, zahlen Sie nichts.' },
        { q: 'Gehören Website und Quellcode uns?', a: 'Ja. Der gesamte Quellcode, alle Bilder und Zugangsdaten werden vollständig übergeben, ohne Abhängigkeit und ohne Lizenzgebühren.' },
        { q: 'Bieten Sie Support nach dem Start?', a: 'Ja. Jedes Projekt enthält einen Supportzeitraum nach dem Start. Für laufendes Hosting, Wartung und Updates gibt es zusätzlich ein monatliches Wartungspaket.' },
      ],
    },

    final: {
      eyebrow: 'Sie sind dran',
      title1: 'Preis berechnen',
      title2: 'oder Projekt schildern.',
      text: 'Den Preis einer Website sehen Sie sofort. Für ein größeres System schreiben Sie uns; wir senden ein Festpreisangebot.',
      cta1: 'Preis berechnen',
      cta2: 'Mein Projekt schildern',
    },
  },
};

export default { tr, en, de };
