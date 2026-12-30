// Rehber sayfaları (GuidePage.jsx): arama yapan işletme sahibinin sorusuna doğrudan yanıt.
// Kurallar:
//  · Yalnızca doğrulanabilir bilgi. Fiyatlar webPricing.js'ten, işler references.js'ten gelir.
//  · Kanıtlayamadığımız sektör için sayfa açmayın (Google: ölçekli/kopya içerik spam sayılır).
//  · İçerik değişince UPDATED tarihini güncelleyin; site haritasındaki lastmod buradan gelir.
//  · {$300} → sayfada yerel para biçimi. table: 'pages' | 'extras' | 'care' → fiyat kuralından üretilir;
//    'films' → film paketleri ve aylık plan (fiyatlar src/locales/site.js'ten okunur). more: { to, label } → site içi bağlantı.
import { getBasePrice as base, EXTRA_PRICES as X, TRY_PER_USD } from './webPricing.js';
import { FILMS } from './offers.js';

export const UPDATED = '2026-12-28';
// Metinlerdeki {p1}, {$p3} gibi işaretler buradan dolar; fiyat değişince metinler de değişir.
//   {p1} → düz sayı (Türkçede ₺ karşılığı: 7.500, diğer dillerde $: 150) · {$p1} → sayfada yerel para biçimi
const V = {
  p1: base(1), p3: base(3), p5: base(5), p10: base(10), p20: base(20), res: X.reservation, lang: X.multilang, lang2: 2 * X.multilang,
  rest: base(3) + X.reservation, // 3 sayfa + rezervasyon
  hotel: base(5) + X.reservation + 2 * X.multilang, // 5 sayfa + rezervasyon + 2 ek dil
  f15: FILMS.s15.usd, f30: FILMS.s30.usd, f60: FILMS.s60.usd, soc: 350, // film paketleri (offers.js) ve aylık sosyal medya (site.js → aiVideo.monthly.price)
};
const RATE = 15; const TURNOVER = 100000;

const tr = {
  ui: {
    home: 'Ana sayfa', updated: 'Güncellendi', faq: 'Sık sorulanlar', more: 'Diğer rehberler', works: 'Yayındaki örnekler', open: 'Siteyi aç',
    cta: 'Ücretsiz tasarımımı iste', calc: 'Fiyatı hesapla', ctaTitle: 'Önce tasarımı görün.', ctaText: 'Ana sayfanızı 48 saat içinde ücretsiz tasarlarız. Beğenmezseniz ücret ödemezsiniz.',
    menu: 'Rehberler', pages: 'sayfa', perMonth: '/ay', perLang: 'ek dil başına',
    head: { pages: ['Sayfa sayısı', 'Fiyat'], extras: ['Ek hizmet', 'Fiyat'], care: ['Site büyüklüğü', 'Aylık bakım'], films: ['Hizmet', 'Fiyat'] }, social: 'Sosyal medya yönetimi',
    extras: { reservation: 'Rezervasyon sistemi', admin: 'Yönetim paneli', ecommerce: 'E-ticaret', multilang: 'Ek dil', seo: 'SEO paketi', blog: 'Blog', livechat: 'Canlı sohbet', reviews: 'Yorumlar bölümü', branding: 'Marka kimliği' },
    care: ['1–2 sayfa', '3–8 sayfa', '9–14 sayfa', '15–20 sayfa'],
    fee: { title: 'Komisyon hesabı', turnover: 'Portaldan gelen aylık rezervasyon tutarı', rate: 'Portalın komisyon oranı (%)', month: 'Aylık komisyon', year: '12 ayda', note: 'Kendi rakamlarınızı yazın. Doğrudan gelen rezervasyonda bu komisyon ödenmez; ödeme kuruluşunun kart kesintisi yine olur.' },
  },
  price: {
    nav: 'Web sitesi fiyatları',
    title: 'Web Sitesi Fiyatları: Sayfa Sayısına Göre Tablo | ErpolArt',
    desc: 'Tek sayfalık site ₺{p1}, beş sayfalık site ₺{p5}; KDV dahil. Sayfa, rezervasyon, ek dil ve bakım fiyatlarının tamamı açık tabloda.',
    h1: 'Web sitesi fiyatları',
    answer: 'ErpolArt’ta tek sayfalık web sitesi {$p1}, üç sayfalık site {$p3}, beş sayfalık site {$p5}, on sayfalık site {$p10} tutar. Rezervasyon sistemi {$res} ekler. Fiyat işe başlamadan yazılı olarak kesinleşir ve ana sayfa tasarımı ücretsizdir.',
    blocks: [
      { h: 'Sayfa sayısına göre fiyat', p: ['Tutarlar tek seferliktir ve KDV dahildir. Fiyatlar sabittir; günlük döviz kuruna göre değişmez.'], table: 'pages' },
      { h: 'Ek hizmetlerin fiyatı', p: ['Yalnızca ihtiyacınız olanı eklersiniz. Rezervasyon, yönetim paneli, e-ticaret ve blog üç sayfa ve üzeri sitelere eklenir.'], table: 'extras' },
      { h: 'Tek sayfalık site Google için yeterli mi?', p: ['Tek hizmeti ve tek bölgesi olan işletmeye yetebilir. Birden fazla hizmetiniz, bölgeniz ya da diliniz varsa dezavantajdır: Google sonuçlarda siteyi değil, tek tek sayfaları gösterir. Yapay zekâ asistanları da kaynak olarak soruyu yanıtlayan sayfayı gösterir.', 'Bu durumda en az üç sayfayla başlamanızı öneririz: ana sayfa, en çok kazandıran hizmet ve iletişim. Her ana hizmete kendi sayfasını açın, ama aynı metni bölge adını değiştirerek çoğaltmayın.'] },
      { h: 'Üç örnek hesap', list: ['Yerel hizmet işletmesi, tek sayfa: {$p1}.', 'Üç sayfalık restoran sitesi ve rezervasyon sistemi: {$p3} + {$res} = {$rest}.', `Beş sayfalık, üç dilli otel sitesi ve rezervasyon sistemi: {$p5} + {$res} + {$lang2} = {$hotel}.`], after: 'Kiralama portalı gibi büyük sistemler sayfa sayısıyla ölçülmez. Kapsamı yazıya döküp tek bir sabit fiyat veririz.' },
      { h: 'Aylık bakım zorunlu mu?', p: ['Hayır. Bakım isteğe bağlıdır; hosting, teknik destek ve ayda bir revizyonu kapsar. Almazsanız sitenizi kendi hosting hesabınızda çalıştırabilirsiniz.'], table: 'care' },
      { h: 'Reklam filmi ve sosyal medya fiyatları', p: ['Yapay zekâyla üretilen reklam filmleri süreye göre üç pakettir; fiyat film başınadır ve tek seferliktir. Sosyal medya yönetimi aylık sabit ücretlidir, reklam bütçesi bu ücrete dahil değildir.'], table: 'films', more: { to: '/ai-video#paketler', label: 'Paketlerin içeriğini görün' } },
      { h: 'Teklif alırken herkese sorun', p: ['Hangi ajansla çalışırsanız çalışın, bu beş sorunun yanıtını yazılı isteyin:'], list: ['Alan adı kimin üzerine kayıtlı olacak?', 'Kaynak kod ve yönetici şifreleri teslim ediliyor mu?', 'İkinci yıl ne ödeyeceğim?', 'Fiyata KDV, kaç dil ve kaç sayfa dahil?', 'Kapsam değişirse ek ücret nasıl belirleniyor?'] },
    ],
    faq: [
      { q: 'En ucuz web sitesi ne kadar?', a: 'Tek sayfalık, telefona uyumlu site ₺{p1} tutar; ErpolArt’ta başlangıç fiyatı budur.' },
      { q: 'Web sitesi ne kadar sürede biter?', a: 'Çoğu proje 5–14 iş gününde teslim edilir. Büyük sistemlerde süre kapsama göre belirlenir ve işe başlamadan yazılı olarak kesinleşir.' },
      { q: 'Ana sayfa tasarımı gerçekten ücretsiz mi?', a: 'Evet. İşletmenizi anlatırsınız, 48 saat içinde ana sayfa tasarımını görürsünüz. Beğenmezseniz ücret ödemezsiniz.' },
      { q: 'Site bana mı ait olacak?', a: 'Evet. Kaynak kod ve bütün erişim bilgileri size teslim edilir; lisans ücreti yoktur.' },
    ],
  },
  hotel: {
    nav: 'Otel web sitesi',
    title: 'Otel Web Sitesi ve Rezervasyon Sistemi: Fiyat, Kapsam | ErpolArt',
    desc: 'Komisyonsuz doğrudan rezervasyon alan otel web sitesi: gereken özellikler, rezervasyonun işleyişi, komisyon hesabı ve örnek fiyat.',
    h1: 'Otel web sitesi ve doğrudan rezervasyon',
    answer: `Doğrudan rezervasyon alan bir otel sitesinde canlı müsaitlik, online ödeme, otomatik onay ve misafirin kendi dilinde sayfalar bulunur. ErpolArt’ta beş sayfalık, üç dilli ve rezervasyon sistemli bir otel sitesi {$hotel} tutar; portal komisyonu ödenmez.`,
    works: ['Elixir Hotel & Spa'],
    blocks: [
      { h: 'Portal komisyonu size ne kadara geliyor?', p: [`Portaldan ayda ₺${TURNOVER.toLocaleString('tr-TR')} tutarında rezervasyon alan bir otel, %${RATE} komisyonla ayda ₺${(TURNOVER * RATE / 100).toLocaleString('tr-TR')} öder. Portalları kapatmanız gerekmez: amaç, sizi zaten tanıyan misafirin doğrudan gelmesidir.`], fee: true },
      { h: 'Rezervasyon nasıl işler?', steps: ['Misafir tarih ve kişi sayısını seçer, yalnızca boş odaları görür.', 'Fiyatı ve iptal koşulunu ödemeden önce okur.', 'Kartla öder ya da ön ödeme bırakır.', 'Onay misafire ve otele aynı anda gider; oda takvimde kapanır.'] },
      { h: 'Otel sitesinde olması gerekenler', list: ['Oda başına gerçek fotoğraf, metrekare, yatak tipi ve kişi sayısı', 'Telefonda tek elle tamamlanan rezervasyon adımları', 'Misafirlerinizin dilinde ayrı sayfalar; tarayıcı çevirisi yeterli değildir', 'Ulaşım, giriş saati ve iptal koşulu gibi soruların açık yanıtı', 'Google ve yapay zekâ asistanlarının okuyabildiği otel bilgileri'] },
      { h: 'Kullandığınız otel programı varsa', p: ['Kanal yöneticisi ya da otel programıyla bağlantı, o programın dışarıya bağlantı izni verip vermediğine bağlıdır. Teklif vermeden önce bakar, mümkün olup olmadığını yazarız. Bağlantı yoksa takvimi yönetim panelinden güncellersiniz.'] },
    ],
    faq: [
      { q: 'Otel web sitesi ne kadar tutar?', a: `Beş sayfalık site ₺{p5}, rezervasyon sistemi ₺{res}, iki ek dil ₺{lang2}; toplam ₺{hotel} eder. Sayfa ve dil sayısı değiştikçe tutar değişir.` },
      { q: 'Booking.com’dan çıkmam gerekir mi?', a: 'Hayır. Portal yeni misafir getirmeye devam eder. Kendi siteniz, sizi adınızla arayan ve tekrar gelen misafirin doğrudan rezervasyon yapmasını sağlar.' },
      { q: 'Ödeme kimin hesabına geçer?', a: 'Ödeme kuruluşu üzerinden doğrudan otelin hesabına geçer.' },
      { q: 'Site kaç dilde olabilir?', a: 'İstediğiniz kadar. Her ek dil ₺{lang} tutar ve arama motorları için ayrı adreste yayınlanır.' },
    ],
  },
  villa: {
    nav: 'Villa kiralama sitesi',
    title: 'Villa Kiralama Sitesi: Tek Villa ya da Portal | ErpolArt',
    desc: 'Villa kiralama sitesi nasıl kurulur? Sezonluk fiyat, müsaitlik takvimi, mülk sahibi paneli, izin belgesi ve yayındaki iki gerçek örnek.',
    h1: 'Villa kiralama sitesi',
    answer: 'Villa kiralama sitesi iki türlüdür: kendi villalarınızı tanıtan site ya da başka sahiplerin de ilan verdiği portal. İlki sayfa sayısıyla fiyatlanır; üç sayfalık site ve rezervasyon sistemi {$rest} tutar. Portal, kapsamına göre yazılı ve sabit fiyatla kurulur.',
    works: ['Yılmaz Vero Villaları', 'Kalkan360'],
    blocks: [
      { h: 'Hangisi size uygun?', cmp: { head: ['', 'Kendi villa siteniz', 'Kiralama portalı'], rows: [['Kime uygun', 'Bir ya da birkaç villası olan', 'Birçok sahibin villasını kiralayan'], ['Misafir ne yapar', 'Villayı inceler, talep gönderir ya da ödeme yapar', 'Tarih, bölge ve kişi sayısıyla arar'], ['Sahip paneli', 'Gerekmez', 'Her sahip kendi takvimini ve fiyatını girer'], ['Fiyat', 'Sayfa sayısına göre', 'Kapsama göre sabit teklif'], ['Yayındaki örnek', 'yilmazverovillalari.net', 'kalkan360.com']] } },
      { h: 'Villayı otelden ayıran dört ayrıntı', list: ['Fiyat sezona göre değişir; temmuz ile ekim aynı takvimde farklı fiyat ister.', 'En az geceleme kuralı döneme göre değişir.', 'Temizlik ücreti ve hasar depozitosu toplamda ayrı satır olarak görünmelidir.', 'Rezervasyonlar arasında kalan kısa boşluklar için ayrı kural gerekir.'], after: 'Bu kurallar baştan kurulmazsa site yanlış fiyat gösterir ve her talep yine telefonla düzeltilir.' },
      { h: 'İzin belgesi için yer ayırın', p: ['Türkiye’de konutların 100 güne kadar turizm amacıyla kiralanması 7464 sayılı Kanun’a göre izin belgesi gerektirir; ilan portalları belgesi olmayan konuta aracılık edemez. Belge numaranız için villa sayfasında baştan bir alan açmanızı öneririz. Güncel yükümlülüğünüzü Kültür ve Turizm Bakanlığı’ndan teyit edin.'], src: { url: 'https://www.resmigazete.gov.tr/eskiler/2023/11/20231102-16.htm', label: '7464 sayılı Kanun, Resmî Gazete' } },
      { h: 'Komisyon hesabı', p: ['İlan sitelerinin oranı sözleşmenize göre değişir. Kendi oranınızı yazıp ayda ne ödediğinizi görün.'], fee: true },
    ],
    faq: [
      { q: 'Tek villam var, site yaptırmaya değer mi?', a: 'Villanız ilan sitelerinde zaten yer alıyorsa kendi siteniz, sizi adınızla arayan ve tekrar gelen misafir için işe yarar. Tek sayfalık site ₺{p1}’den başlar; önce ücretsiz tasarımı görüp karar verebilirsiniz.' },
      { q: 'Airbnb takvimiyle eşleşir mi?', a: 'İlan siteleri genellikle iCal takvim bağlantısı verir. Hangi siteleri kullandığınızı söyleyin; eşleşmenin kapsamını teklifte yazarız.' },
      { q: 'Kiralama portalı ne kadar sürer?', a: 'Süre kapsama bağlıdır. İşe başlamadan önce teslim tarihi yazılı olarak kesinleşir.' },
      { q: 'Misafirin ödemesi kimde kalır?', a: 'Kendi sitenizde ödeme, ödeme kuruluşu üzerinden sizin hesabınıza geçer.' },
    ],
  },
  local: {
    nav: 'Kalkan ve Kaş web tasarım',
    title: 'Kalkan ve Kaş Web Tasarım: Yayındaki Beş Site | ErpolArt',
    desc: 'Kalkan ve Kaş’taki işletmeler için web tasarım. Otel, villa, tadilat ve yol yardım alanında yayında olan beş yerel siteyi inceleyin.',
    h1: 'Kalkan ve Kaş’ta web tasarım',
    answer: 'ErpolArt, Antalya merkezli bir web tasarım ve yazılım stüdyosudur. Kalkan ve Kaş çevresinde bir otel, iki villa kiralama, bir tadilat ve bir yol yardım sitesi yayındadır. Başlangıç fiyatı {$p1}; ana sayfa tasarımı 48 saatte ve ücretsiz hazırlanır.',
    works: ['Elixir Hotel & Spa', 'Yılmaz Vero Villaları', 'Kalkan360', 'Kalkan Tadilat', 'Oğuz Oto Lastik'],
    blocks: [
      { h: 'Yerel bir site üç soruyla başlar', list: ['Müşteri siteye geldiğinde ne yapmak istiyor? Otelde oda ayırtmak, lastikçide hemen aramak.', 'Hangi dilde arıyor? Bölgede yabancı misafir ve ev sahibi çok olduğu için İngilizce çoğu işte gerekir.', 'Bilgisayarda mı, yolda telefonda mı? Yol yardımında neredeyse her şey telefon ekranına göre kurulur.'] },
      { h: 'İşe göre doğru düğme', cmp: { head: ['İşletme', 'Sitenin ana işi'], rows: [['Otel', 'Tarih seçtirmek ve rezervasyon almak'], ['Villa', 'Müsaitliği göstermek ve talep toplamak'], ['Tadilat, havuz, tesisat', 'WhatsApp’tan fotoğraf ve fiyat talebi almak'], ['Yol yardım', 'Tek dokunuşla aratmak'], ['Restoran', 'Menüyü göstermek ve masa ayırtmak']] } },
      { h: 'Sezondan önce ne zaman başlamalı?', p: ['Çoğu site 5–14 iş gününde teslim edilir, ama Google’ın yeni bir siteyi tanıması daha uzun sürer. Yaz sezonu için siteyi kışın yayına almak, talep başlamadan arama sonuçlarında yer edinmek için zaman kazandırır.'] },
    ],
    faq: [
      { q: 'Kalkan’da web sitesi yaptırmak ne kadar?', a: 'Tek sayfalık site ₺{p1}, üç sayfalık site ve rezervasyon sistemi ₺{rest} tutar. Bölge farkı yoktur.' },
      { q: 'İngilizce site hazırlıyor musunuz?', a: 'Evet. Türkçe, İngilizce ve Almanca çalışıyoruz. Her ek dil ₺{lang} tutar.' },
      { q: 'Google Haritalar’da nasıl çıkarım?', a: 'Harita sonuçları için Google İşletme Profili gerekir. Adres, telefon ve çalışma saatlerinin profilde ve sitede aynı olması, profilin siteye bağlanması ve düzenli yorum alınması başlangıçtır.' },
      { q: 'Kaş dışına da çalışıyor musunuz?', a: 'Evet. Bütün süreç uzaktan yürür; Türkiye’nin her yerine ve yurt dışına çalışıyoruz.' },
    ],
  },
  film: {
    nav: 'AI reklam filmi',
    cta: 'Filmim için yazın', calc: 'Paketleri görün', calcTo: '/ai-video#paketler',
    title: 'Yapay Zekâ Reklam Filmi: Fiyat, Süre ve Süreç | ErpolArt',
    desc: 'Yapay zekâyla üretilen reklam filmi ne kadar tutar, kaç günde biter? 15, 30 ve 60 saniyelik paketlerin fiyatı, içeriği ve müşteri işleri.',
    h1: 'Yapay zekâyla reklam filmi',
    answer: 'ErpolArt’ta yapay zekâyla üretilen 15 saniyelik reklam filmi {$f15}, 30 saniyelik film {$f30}, 60 saniyelik film {$f60} tutar ve 3–7 iş gününde teslim edilir. Kamera, ekip ve çekim günü gerekmez; filmdeki kişiler gerçek değildir.',
    blocks: [
      { h: 'Paketler ve fiyatlar', p: ['Fiyat film başınadır ve tek seferliktir. Her pakette senaryo ve storyboard, seslendirme, lisanslı müzik, altyazı, dikey, kare ve yatay format ile ticari kullanım hakkı vardır.'], table: 'films', more: { to: '/ai-video#paketler', label: 'Paketlerin içeriğini görün' } },
      { h: 'Süreye göre ne değişir?', cmp: { head: ['Paket', 'Sahne, teslim ve revizyon'], rows: [['15 saniye', '3–4 sahne · 3 iş günü · 1 revizyon turu'], ['30 saniye', '6–8 sahne · 5 iş günü · 2 revizyon turu'], ['60 saniye', '12–15 sahne · 7 iş günü · 2 revizyon turu']] } },
      { h: 'Film nasıl üretilir?', steps: ['Markanızı, ürününüzü ve filmin kime sesleneceğini dinleriz; logonuz ve fotoğraflarınız referans olur.', 'Senaryoyu ve sahne sahne storyboard’u yazıp onayınıza sunarız.', 'Sahneleri yapay zekâyla üretir, aralarından seçer ve kurgularız.', 'Seslendirme, müzik ve altyazıyı ekler; dikey, kare ve yatay sürümleri hazırlarız.', 'Revizyonlarınızı uygular, dosyaları teslim ederiz.'], after: 'Yönü, seçimi ve son kontrolü biz yaparız; neyin yapay zekâyla üretildiğini size açıkça söyleriz.' },
      { h: 'Klasik çekimden farkı', cmp: { head: ['Konu', 'Yapay zekâyla üretim'], rows: [['Kamera, ekip, mekân', 'Gerekmez'], ['Oyuncu', 'Yok; görünen kişiler yapay zekâyla üretilir'], ['Hava ve sezon', 'Etkilemez; kışın yaz filmi üretilebilir'], ['Fiyat', 'Baştan belli, süreye göre sabit'], ['Gerçek kişi ya da olay', 'Gösterilmez; bunun için klasik çekim gerekir']] } },
      { h: 'Yayındaki müşteri filmleri', p: ['Villa kiralama, otel ve okul alanında müşterilerimiz için ürettiğimiz filmleri sesli olarak izleyebilirsiniz.'], list: ['Kalkan360: villa kiralama sitesi, 30 saniye', 'Kuytu: Kapadokya’da otel, 47 saniye', 'Usre Okulları: okul, 38 saniye', 'VillaTarifi: villa kiralama markası, 60 saniye'], more: { to: '/ai-video', label: 'Filmleri izleyin' } },
    ],
    faq: [
      { q: 'Yapay zekâ reklam filmi ne kadar tutar?', a: '15 saniyelik film ₺{f15}, 30 saniyelik film ₺{f30}, 60 saniyelik film ₺{f60} tutar. Fiyat film başınadır ve işe başlamadan bellidir.' },
      { q: 'Film kaç günde teslim edilir?', a: '15 saniyelik film 3, 30 saniyelik film 5, 60 saniyelik film 7 iş gününde teslim edilir.' },
      { q: 'Filmi reklamda kullanabilir miyim?', a: 'Evet. Her pakette ticari kullanım hakkı vardır; filmi sosyal medyada, sitenizde ve reklamlarda kullanabilirsiniz.' },
      { q: 'Filmdeki insanlar gerçek mi?', a: 'Hayır. Görünen kişiler yapay zekâyla üretilir, gerçek kişiler değildir.' },
      { q: 'Instagram ve YouTube için ayrı dosya alıyor muyum?', a: 'Evet. Film dikey, kare ve yatay olarak teslim edilir.' },
      { q: 'Sosyal medya hesabımı da yönetiyor musunuz?', a: 'Evet. Sosyal medya yönetimi aylık ₺{soc} tutar; reklam bütçesi bu ücrete dahil değildir.' },
    ],
  },
  antalya: {
    nav: 'Antalya web tasarım',
    title: 'Antalya Web Tasarım: Sabit Fiyat, 48 Saatte Tasarım | ErpolArt',
    desc: 'Antalya merkezli web tasarım stüdyosu. Tek sayfalık site ₺{p1}, KDV dahil. Ana sayfa tasarımı 48 saatte ücretsiz; yayındaki siteleri inceleyin.',
    h1: 'Antalya’da web tasarım',
    answer: 'ErpolArt, Antalya merkezli bir web tasarım ve yazılım stüdyosudur. Tek sayfalık site {$p1}, beş sayfalık site {$p5} tutar; fiyat işe başlamadan yazılı olarak kesinleşir. Ana sayfa tasarımı 48 saat içinde ve ücretsiz hazırlanır.',
    works: ['Elixir Hotel & Spa', 'Yılmaz Vero Villaları', 'Kalkan360', 'Kalkan Tadilat', 'Oğuz Oto Lastik'],
    blocks: [
      { h: 'Antalya’da web sitesi fiyatları', p: ['Tutarlar tek seferliktir ve KDV dahildir. Şehre ya da ilçeye göre fiyat farkı yoktur.'], table: 'pages', more: { to: '/projects#fiyat', label: 'Kendi sitenizin fiyatını hesaplayın' } },
      { h: 'Turizm şehrinde site kaç dilde olmalı?', p: ['Antalya’da otel, villa, restoran ve tur işletmelerinin müşterisinin önemli bir kısmı yurt dışından gelir. Misafir kendi dilinde arama yapar; Google da ona kendi dilindeki sayfayı gösterir. Tarayıcının otomatik çevirisi bu aramalarda sayfanızı öne çıkarmaz.', 'Türkçe, İngilizce ve Almanca çalışıyoruz. Her ek dil {$lang} tutar ve ayrı adreste yayınlanır.'] },
      { h: 'Süreç nasıl işler?', steps: ['İşletmenizi dinleriz; görüşme telefonla ya da görüntülü yapılır.', 'Ana sayfanızı 48 saat içinde ücretsiz tasarlarız. Beğenmezseniz hiçbir şey ödemezsiniz.', 'Kapsamı ve sabit fiyatı yazıya dökeriz.', 'Çoğu siteyi 5–14 iş gününde teslim ederiz.', 'Kaynak kodu ve bütün erişim bilgilerini size veririz.'] },
      { h: 'İşletmeye göre sitenin ana işi', cmp: { head: ['İşletme', 'Sitenin ana işi'], rows: [['Otel ve pansiyon', 'Komisyonsuz, doğrudan rezervasyon almak'], ['Villa kiralama', 'Müsaitliği göstermek ve talep toplamak'], ['Restoran', 'Menüyü göstermek ve masa ayırtmak'], ['Usta ve servis', 'Tek dokunuşla aratmak, WhatsApp’tan talep almak'], ['Mağaza', 'Ürünü online satmak']] } },
    ],
    faq: [
      { q: 'Antalya’da web sitesi yaptırmak ne kadar?', a: 'Tek sayfalık site ₺{p1}, üç sayfalık site ₺{p3}, beş sayfalık site ₺{p5} tutar; KDV dahildir. Rezervasyon sistemi ₺{res} ekler.' },
      { q: 'Yüz yüze görüşmek gerekir mi?', a: 'Hayır. Bütün süreç telefon, görüntülü görüşme ve yazışmayla yürür; Antalya’nın bütün ilçelerine, Türkiye’nin her yerine ve yurt dışına çalışıyoruz.' },
      { q: 'Site ne kadar sürede biter?', a: 'İlk tasarım 48 saat içinde hazır olur. Çoğu site 5–14 iş gününde teslim edilir.' },
      { q: 'Site bana mı ait olur?', a: 'Evet. Kaynak kod ve erişim bilgileri size teslim edilir; lisans ücreti yoktur.' },
      { q: 'Google’da “Antalya” aramalarında çıkar mıyım?', a: 'Site, Google’ın ve yapay zekâ asistanlarının okuyabileceği şekilde kurulur. Harita sonuçları için ayrıca Google İşletme Profili ve müşteri yorumları gerekir; sıralama için söz veremeyiz.' },
    ],
  },
};

const en = {
  ui: {
    home: 'Home', updated: 'Updated', faq: 'Common questions', more: 'More guides', works: 'Live examples', open: 'Open the site',
    cta: 'Get my free design', calc: 'Calculate the price', ctaTitle: 'See the design first.', ctaText: 'We design your homepage for free within 48 hours. If you don’t like it, you pay nothing.',
    menu: 'Guides', pages: 'pages', perMonth: '/month', perLang: 'per extra language',
    head: { pages: ['Number of pages', 'Price'], extras: ['Add-on', 'Price'], care: ['Site size', 'Monthly care'], films: ['Service', 'Price'] }, social: 'Social media management',
    extras: { reservation: 'Booking system', admin: 'Admin panel', ecommerce: 'E-commerce', multilang: 'Extra language', seo: 'SEO package', blog: 'Blog', livechat: 'Live chat', reviews: 'Reviews section', branding: 'Brand identity' },
    care: ['1–2 pages', '3–8 pages', '9–14 pages', '15–20 pages'],
    fee: { title: 'Commission check', turnover: 'Monthly bookings through the portal', rate: 'Portal commission rate (%)', month: 'Commission per month', year: 'Over 12 months', note: 'Enter your own figures. Direct bookings avoid this commission; the payment provider’s card fee still applies.' },
  },
  price: {
    nav: 'Website cost',
    title: 'Website Cost: Full Price Table by Page Count | ErpolArt',
    desc: 'A one-page website costs ${p1} and a five-page website ${p5}, VAT included. See every price for pages, booking, languages and care in open tables.',
    h1: 'What a website costs',
    answer: 'At ErpolArt a one-page website costs {$p1}, three pages {$p3}, five pages {$p5} and ten pages {$p10}. A booking system adds {$res}. The price is fixed in writing before work starts, and the homepage design is free.',
    blocks: [
      { h: 'Price by number of pages', p: ['These are one-off amounts in US dollars, VAT included.'], table: 'pages' },
      { h: 'Price of add-ons', p: ['You add only what you need. Booking, admin panel, e-commerce and blog are available from three pages upwards.'], table: 'extras' },
      { h: 'Is a one-page website enough for Google?', p: ['It can be, for a business with one service in one area. With several services, areas or languages it is a disadvantage: Google shows individual pages in its results, not whole websites. AI assistants also cite the page that answers the question.', 'In that case we suggest starting with at least three pages: home, your most valuable service and contact. Give each main service its own page, but don’t copy the same text with a different place name.'] },
      { h: 'Three worked examples', list: ['Local service business, one page: {$p1}.', 'Three-page restaurant site with a booking system: {$p3} + {$res} = {$rest}.', `Five-page hotel site in three languages with a booking system: {$p5} + {$res} + {$lang2} = {$hotel}.`], after: 'Larger systems such as rental portals are not measured in pages. We write down the scope and give one fixed price.' },
      { h: 'Is monthly care required?', p: ['No. It is optional and covers hosting, technical support and one revision a month. Without it you can run the site on your own hosting account.'], table: 'care' },
      { h: 'Ad film and social media prices', p: ['AI-made ad films come in three packages by length; the price is per film and one-off. Social media management has a fixed monthly fee, and the ad budget is not included in it.'], table: 'films', more: { to: '/ai-video#paketler', label: 'See what the packages include' } },
      { h: 'Ask every agency these five questions', p: ['Whoever you work with, get the answers in writing:'], list: ['Whose name will the domain be registered in?', 'Are the source code and admin passwords handed over?', 'What will I pay in the second year?', 'Is VAT included, and how many languages and pages?', 'How is extra work priced if the scope changes?'] },
    ],
    faq: [
      { q: 'What is the cheapest website you make?', a: 'Prices start at ${p1} for a one-page, mobile-friendly website.' },
      { q: 'How long does a website take?', a: 'Most projects are delivered in 5–14 working days. For larger systems the date depends on scope and is confirmed in writing before work starts.' },
      { q: 'Is the homepage design really free?', a: 'Yes. You tell us about your business and see the homepage design within 48 hours. If you don’t like it, you pay nothing.' },
      { q: 'Will I own the website?', a: 'Yes. The source code and every login are handed over, with no licence fee.' },
    ],
  },
  hotel: {
    nav: 'Hotel website',
    title: 'Hotel Website with Direct Booking: Cost and Scope | ErpolArt',
    desc: 'What a hotel website needs to take commission-free direct bookings: features, booking flow, a commission check and an example price.',
    h1: 'Hotel websites that take direct bookings',
    answer: `A hotel website that takes direct bookings needs live availability, online payment, automatic confirmation and pages in the guest’s language. At ErpolArt a five-page hotel site in three languages with a booking system costs {$hotel}, and no portal commission applies.`,
    works: ['Elixir Hotel & Spa'],
    blocks: [
      { h: 'What does portal commission cost you?', p: [`Out of every ${TURNOVER.toLocaleString('en-US')} in portal bookings, a ${RATE}% commission takes ${(TURNOVER * RATE / 100).toLocaleString('en-US')}. You don’t have to leave the portals: the aim is for guests who already know you to book directly.`], fee: true },
      { h: 'How does a booking work?', steps: ['The guest picks dates and party size and sees only rooms that are free.', 'They read the price and cancellation terms before paying.', 'They pay by card or leave a deposit.', 'Guest and hotel are notified together, and the room closes in the calendar.'] },
      { h: 'What a hotel website needs', list: ['Real photos, size, bed type and capacity for every room', 'Booking steps that can be finished one-handed on a phone', 'Separate pages in your guests’ languages; browser translation is not enough', 'Clear answers on transfers, check-in time and cancellation', 'Hotel details that Google and AI assistants can read'] },
      { h: 'If you already use hotel software', p: ['A connection to your channel manager or hotel software depends on whether that product allows outside connections. We check before quoting and tell you in writing. If there is no connection, you update the calendar from the admin panel.'] },
    ],
    faq: [
      { q: 'How much does a hotel website cost?', a: 'Five pages are ${p5}, the booking system is ${res} and two extra languages are ${lang2}: ${hotel} in total. The amount changes with pages and languages.' },
      { q: 'Do I have to leave Booking.com?', a: 'No. The portal keeps bringing new guests. Your own site lets returning guests and people searching for you by name book directly.' },
      { q: 'Who receives the payment?', a: 'It goes to the hotel’s account through the payment provider.' },
      { q: 'How many languages can the site have?', a: 'As many as you like. Each extra language is ${lang} and gets its own address for search engines.' },
    ],
  },
  villa: {
    nav: 'Villa rental website',
    title: 'Villa Rental Website: Your Own Site or a Portal | ErpolArt',
    desc: 'How to set up a villa rental website in Türkiye: seasonal prices, availability calendar, owner panel, permit rules and two live examples.',
    h1: 'Villa rental websites',
    answer: 'There are two kinds of villa rental website: one that presents your own villas, and a portal where other owners list theirs too. The first is priced by page; three pages with a booking system cost {$rest}. A portal is built at a fixed, written price based on scope.',
    works: ['Yılmaz Vero Villaları', 'Kalkan360'],
    blocks: [
      { h: 'Which one do you need?', cmp: { head: ['', 'Your own villa site', 'Rental portal'], rows: [['Best for', 'Owners of one or a few villas', 'Agencies letting many owners’ villas'], ['What guests do', 'View the villa, enquire or pay', 'Search by date, area and party size'], ['Owner panel', 'Not needed', 'Each owner enters dates and prices'], ['Price', 'By number of pages', 'Fixed quote by scope'], ['Live example', 'yilmazverovillalari.net', 'kalkan360.com']] } },
      { h: 'Four details that set villas apart from hotels', list: ['Prices follow the season; July and October need different rates in one calendar.', 'The minimum stay changes by period.', 'Cleaning fee and damage deposit should appear as separate lines in the total.', 'Short gaps between bookings need their own rule.'], after: 'If these rules are not built in from the start, the site shows wrong prices and every enquiry is corrected by phone.' },
      { h: 'Leave room for the permit number', p: ['In Türkiye, letting a home to tourists for up to 100 days requires a permit under Law No. 7464, and listing portals may not broker homes without one. We suggest adding a field for the permit number to each villa page from day one. Confirm your current obligations with the Ministry of Culture and Tourism.'], src: { url: 'https://www.resmigazete.gov.tr/eskiler/2023/11/20231102-16.htm', label: 'Law No. 7464, Official Gazette (Turkish)' } },
      { h: 'Commission check', p: ['Listing sites charge different rates depending on your contract. Enter yours to see what you pay each month.'], fee: true },
    ],
    faq: [
      { q: 'I have one villa. Is a website worth it?', a: 'If the villa is already on listing sites, your own site helps with returning guests and people who search for it by name. A one-page site starts at ${p1}, and you can see the free design before deciding.' },
      { q: 'Can it sync with my Airbnb calendar?', a: 'Listing sites usually offer an iCal calendar link. Tell us which ones you use and we will state the scope of the sync in the quote.' },
      { q: 'How long does a rental portal take?', a: 'It depends on scope. The delivery date is confirmed in writing before work starts.' },
      { q: 'Who holds the guest’s payment?', a: 'On your own site the payment goes to your account through the payment provider.' },
    ],
  },
  local: {
    nav: 'Web design in Kalkan and Kaş',
    title: 'Web Design in Kalkan and Kaş: Five Live Sites | ErpolArt',
    desc: 'Web design for businesses in Kalkan and Kaş, Türkiye. Visit five live local sites for a hotel, villas, renovation and roadside assistance.',
    h1: 'Web design in Kalkan and Kaş',
    answer: 'ErpolArt is a web design and software studio based in Antalya, Türkiye. Around Kalkan and Kaş it has five sites live: a hotel, two villa rental sites, a renovation company and a roadside service. Websites start at {$p1}, and the homepage design is free within 48 hours.',
    works: ['Elixir Hotel & Spa', 'Yılmaz Vero Villaları', 'Kalkan360', 'Kalkan Tadilat', 'Oğuz Oto Lastik'],
    blocks: [
      { h: 'A local website starts with three questions', list: ['What does the customer want to do? Book a room at a hotel; call right away at a tyre shop.', 'Which language do they search in? With so many foreign guests and homeowners in the area, English matters for most businesses.', 'Are they at a computer or on the road? For roadside help almost everything is built for a phone screen.'] },
      { h: 'The right button for each business', cmp: { head: ['Business', 'The site’s main job'], rows: [['Hotel', 'Pick dates and take the booking'], ['Villa', 'Show availability and collect enquiries'], ['Renovation, pools, plumbing', 'Receive photos and price requests on WhatsApp'], ['Roadside assistance', 'Start a call with one tap'], ['Restaurant', 'Show the menu and reserve a table']] } },
      { h: 'When to start before the season', p: ['Most sites are delivered in 5–14 working days, but Google takes longer to get to know a new site. Launching in winter gives you time to appear in search before summer demand begins.'] },
    ],
    faq: [
      { q: 'How much does a website cost in Kalkan?', a: 'A one-page site is ${p1}; three pages with a booking system are ${rest}. Prices are the same in every area.' },
      { q: 'Do you work in English?', a: 'Yes. We work in Turkish, English and German. Each extra language on your site is ${lang}.' },
      { q: 'How do I appear on Google Maps?', a: 'You need a Google Business Profile. Start by keeping the address, phone and opening hours identical on the profile and the site, linking the two and collecting reviews regularly.' },
      { q: 'Do you work outside Kaş?', a: 'Yes. The whole process is remote; we work across Türkiye and abroad.' },
    ],
  },
  film: {
    nav: 'AI ad films',
    cta: 'Ask about my film', calc: 'See the packages', calcTo: '/ai-video#paketler',
    title: 'AI Ad Film: Cost, Timeline and Process | ErpolArt',
    desc: 'What does an AI-generated ad film cost and how long does it take? Prices and contents of the 15, 30 and 60-second packages, plus client work.',
    h1: 'Ad films made with AI',
    answer: 'At ErpolArt an AI-generated 15-second ad film costs {$f15}, a 30-second film {$f30} and a 60-second film {$f60}, delivered in 3 to 7 working days. No camera, crew or shoot day is needed, and the people in the film are not real.',
    blocks: [
      { h: 'Packages and prices', p: ['The price is per film and paid once. Every package includes script and storyboard, voice-over, licensed music, subtitles, vertical, square and horizontal formats, and commercial usage rights.'], table: 'films', more: { to: '/ai-video#paketler', label: 'See what each package includes' } },
      { h: 'What changes with length?', cmp: { head: ['Package', 'Scenes, delivery and revisions'], rows: [['15 seconds', '3–4 scenes · 3 working days · 1 revision round'], ['30 seconds', '6–8 scenes · 5 working days · 2 revision rounds'], ['60 seconds', '12–15 scenes · 7 working days · 2 revision rounds']] } },
      { h: 'How is the film made?', steps: ['We listen to your brand, product and audience; your logo and photos become the reference.', 'We write the script and a scene-by-scene storyboard for your approval.', 'We generate the scenes with AI, select the best takes and edit them.', 'We add voice-over, music and subtitles, and prepare vertical, square and horizontal versions.', 'We apply your revisions and deliver the files.'], after: 'We set the direction, make the selection and do the final check, and we tell you plainly what was generated with AI.' },
      { h: 'How it differs from a classic shoot', cmp: { head: ['Topic', 'AI production'], rows: [['Camera, crew, location', 'Not needed'], ['Actors', 'None; the people shown are AI-generated'], ['Weather and season', 'No effect; a summer film can be made in winter'], ['Price', 'Known up front, fixed by length'], ['Real people or events', 'Not shown; that needs a classic shoot']] } },
      { h: 'Client films you can watch', p: ['Watch the films we made for clients in villa rental, hospitality and education, with sound.'], list: ['Kalkan360: villa rental website, 30 seconds', 'Kuytu: hotel in Cappadocia, 47 seconds', 'Usre Schools: school, 38 seconds', 'VillaTarifi: villa rental brand, 60 seconds'], more: { to: '/ai-video', label: 'Watch the films' } },
    ],
    faq: [
      { q: 'How much does an AI ad film cost?', a: 'A 15-second film costs ${f15}, a 30-second film ${f30} and a 60-second film ${f60}. The price is per film and fixed before work starts.' },
      { q: 'How long does delivery take?', a: 'A 15-second film takes 3 working days, a 30-second film 5 and a 60-second film 7.' },
      { q: 'Can I use the film in paid ads?', a: 'Yes. Every package includes commercial usage rights; you can use the film on social media, on your website and in ads.' },
      { q: 'Are the people in the film real?', a: 'No. The people shown are generated with AI and are not real persons.' },
      { q: 'Do I get separate files for Instagram and YouTube?', a: 'Yes. The film is delivered in vertical, square and horizontal formats.' },
      { q: 'Do you also manage social media accounts?', a: 'Yes. Social media management costs ${soc} per month; ad spend is not included.' },
    ],
  },
  antalya: {
    nav: 'Web design in Antalya',
    title: 'Web Design in Antalya: Fixed Prices, 48-Hour Design | ErpolArt',
    desc: 'A web design studio based in Antalya, Türkiye. A one-page website costs ${p1}, VAT included. Free homepage design in 48 hours; visit the live sites.',
    h1: 'Web design in Antalya',
    answer: 'ErpolArt is a web design and software studio based in Antalya, Türkiye. A one-page website costs {$p1} and a five-page website {$p5}; the price is fixed in writing before work starts. Your homepage is designed for free within 48 hours.',
    works: ['Elixir Hotel & Spa', 'Yılmaz Vero Villaları', 'Kalkan360', 'Kalkan Tadilat', 'Oğuz Oto Lastik'],
    blocks: [
      { h: 'Website prices in Antalya', p: ['Prices are one-off and include VAT. They are the same in every city and district.'], table: 'pages', more: { to: '/projects#fiyat', label: 'Calculate the price of your own site' } },
      { h: 'How many languages does a site need in a tourism city?', p: ['A large share of the customers of hotels, villas, restaurants and tour businesses in Antalya come from abroad. Guests search in their own language, and Google shows them the page in that language. Automatic browser translation does not help your page appear in those searches.', 'We work in Turkish, English and German. Each extra language costs {$lang} and is published at its own address.'] },
      { h: 'How does the process work?', steps: ['We listen to your business, by phone or video call.', 'We design your homepage for free within 48 hours. If you do not like it, you pay nothing.', 'We put the scope and the fixed price in writing.', 'Most sites are delivered in 5 to 14 working days.', 'We hand over the source code and all access details.'] },
      { h: 'The main job of the site, by business', cmp: { head: ['Business', 'Main job of the site'], rows: [['Hotel or guesthouse', 'Take commission-free direct bookings'], ['Villa rental', 'Show availability and collect enquiries'], ['Restaurant', 'Show the menu and take table bookings'], ['Trades and services', 'Get a call in one tap, take requests on WhatsApp'], ['Shop', 'Sell the product online']] } },
    ],
    faq: [
      { q: 'How much does a website cost in Antalya?', a: 'One page costs ${p1}, three pages ${p3} and five pages ${p5}, VAT included. A booking system adds ${res}.' },
      { q: 'Do we need to meet in person?', a: 'No. The whole process runs by phone, video call and messages; we work across Antalya, the rest of Türkiye and abroad.' },
      { q: 'How long does a site take?', a: 'The first design is ready within 48 hours. Most sites are delivered in 5 to 14 working days.' },
      { q: 'Will I own the site?', a: 'Yes. The source code and access details are handed over to you; there is no licence fee.' },
      { q: 'Will I appear in Google searches for Antalya?', a: 'The site is built so that Google and AI assistants can read it. Map results also need a Google Business Profile and customer reviews; we cannot promise a ranking.' },
    ],
  },
};

const de = {
  ui: {
    home: 'Startseite', updated: 'Aktualisiert', faq: 'Häufige Fragen', more: 'Weitere Ratgeber', works: 'Beispiele online', open: 'Website öffnen',
    cta: 'Kostenlosen Entwurf anfordern', calc: 'Preis berechnen', ctaTitle: 'Erst den Entwurf sehen.', ctaText: 'Wir gestalten Ihre Startseite kostenlos innerhalb von 48 Stunden. Gefällt sie Ihnen nicht, zahlen Sie nichts.',
    menu: 'Ratgeber', pages: 'Seiten', perMonth: '/Monat', perLang: 'pro zusätzlicher Sprache',
    head: { pages: ['Seitenzahl', 'Preis'], extras: ['Zusatzleistung', 'Preis'], care: ['Größe der Website', 'Monatliche Pflege'], films: ['Leistung', 'Preis'] }, social: 'Social-Media-Betreuung',
    extras: { reservation: 'Buchungssystem', admin: 'Verwaltungsbereich', ecommerce: 'Onlineshop', multilang: 'Weitere Sprache', seo: 'SEO-Paket', blog: 'Blog', livechat: 'Live-Chat', reviews: 'Bewertungsbereich', branding: 'Markenauftritt' },
    care: ['1–2 Seiten', '3–8 Seiten', '9–14 Seiten', '15–20 Seiten'],
    fee: { title: 'Provisionsrechner', turnover: 'Monatliche Buchungen über das Portal', rate: 'Provision des Portals (%)', month: 'Provision pro Monat', year: 'In 12 Monaten', note: 'Tragen Sie Ihre eigenen Zahlen ein. Bei Direktbuchungen entfällt diese Provision; die Kartengebühr des Zahlungsanbieters bleibt.' },
  },
  price: {
    nav: 'Website-Kosten',
    title: 'Website-Kosten: Preistabelle nach Seitenzahl | ErpolArt',
    desc: 'Website mit einer Seite: {p1} US-Dollar, mit fünf Seiten: {p5}, inkl. MwSt. Alle Preise für Seiten, Buchung, Sprachen und Pflege in offenen Tabellen.',
    h1: 'Was eine Website kostet',
    answer: 'Bei ErpolArt kostet eine Website mit einer Seite {$p1}, mit drei Seiten {$p3}, mit fünf Seiten {$p5} und mit zehn Seiten {$p10}. Ein Buchungssystem kostet zusätzlich {$res}. Der Preis steht vor Beginn schriftlich fest, der Entwurf der Startseite ist kostenlos.',
    blocks: [
      { h: 'Preis nach Seitenzahl', p: ['Alle Beträge sind einmalig, in US-Dollar und inklusive MwSt.'], table: 'pages' },
      { h: 'Preise der Zusatzleistungen', p: ['Sie wählen nur, was Sie brauchen. Buchungssystem, Verwaltungsbereich, Onlineshop und Blog gibt es ab drei Seiten.'], table: 'extras' },
      { h: 'Reicht eine einzige Seite für Google?', p: ['Für ein Unternehmen mit einer Leistung an einem Ort kann sie reichen. Bei mehreren Leistungen, Orten oder Sprachen ist sie ein Nachteil: Google zeigt in den Ergebnissen einzelne Seiten, nicht ganze Websites. Auch KI-Assistenten nennen als Quelle die Seite, die die Frage beantwortet.', 'Dann empfehlen wir mindestens drei Seiten: Startseite, Ihre wichtigste Leistung und Kontakt. Jede Hauptleistung bekommt eine eigene Seite, aber kopieren Sie nicht denselben Text mit anderem Ortsnamen.'] },
      { h: 'Drei Rechenbeispiele', list: ['Lokaler Dienstleister, eine Seite: {$p1}.', 'Restaurant-Website mit drei Seiten und Buchungssystem: {$p3} + {$res} = {$rest}.', `Hotel-Website mit fünf Seiten, drei Sprachen und Buchungssystem: {$p5} + {$res} + {$lang2} = {$hotel}.`], after: 'Größere Systeme wie Vermietungsportale lassen sich nicht in Seiten messen. Wir halten den Umfang schriftlich fest und nennen einen Festpreis.' },
      { h: 'Ist die monatliche Pflege Pflicht?', p: ['Nein. Sie ist freiwillig und umfasst Hosting, technischen Support und eine Überarbeitung pro Monat. Ohne Pflege betreiben Sie die Website auf Ihrem eigenen Hosting.'], table: 'care' },
      { h: 'Preise für Werbefilme und Social Media', p: ['KI-Werbefilme gibt es in drei Paketen nach Länge; der Preis gilt pro Film und ist einmalig. Die Betreuung Ihrer Social-Media-Konten kostet einen festen Monatsbetrag, das Werbebudget ist darin nicht enthalten.'], table: 'films', more: { to: '/ai-video#paketler', label: 'Inhalt der Pakete ansehen' } },
      { h: 'Fünf Fragen an jede Agentur', p: ['Lassen Sie sich die Antworten immer schriftlich geben:'], list: ['Auf wessen Namen wird die Domain registriert?', 'Werden Quellcode und Zugangsdaten übergeben?', 'Was zahle ich im zweiten Jahr?', 'Ist die MwSt. enthalten, und wie viele Sprachen und Seiten?', 'Wie werden Änderungen am Umfang berechnet?'] },
    ],
    faq: [
      { q: 'Was kostet die günstigste Website?', a: 'Der Einstieg liegt bei {p1} US-Dollar für eine Website mit einer Seite, optimiert für Mobilgeräte.' },
      { q: 'Wie lange dauert eine Website?', a: 'Die meisten Projekte sind in 5–14 Arbeitstagen fertig. Bei größeren Systemen richtet sich der Termin nach dem Umfang und steht vor Beginn schriftlich fest.' },
      { q: 'Ist der Entwurf der Startseite wirklich kostenlos?', a: 'Ja. Sie beschreiben Ihr Unternehmen und sehen den Entwurf innerhalb von 48 Stunden. Gefällt er Ihnen nicht, zahlen Sie nichts.' },
      { q: 'Gehört die Website mir?', a: 'Ja. Sie erhalten den Quellcode und alle Zugangsdaten, ohne Lizenzgebühr.' },
    ],
  },
  hotel: {
    nav: 'Hotel-Website',
    title: 'Hotel-Website mit Direktbuchung: Kosten, Umfang | ErpolArt',
    desc: 'Was eine Hotel-Website für provisionsfreie Direktbuchungen braucht: Funktionen, Buchungsablauf, Provisionsrechner und Beispielpreis.',
    h1: 'Hotel-Website mit Direktbuchung',
    answer: `Eine Hotel-Website für Direktbuchungen braucht aktuelle Verfügbarkeit, Online-Zahlung, automatische Bestätigung und Seiten in der Sprache der Gäste. Bei ErpolArt kostet eine Hotel-Website mit fünf Seiten, drei Sprachen und Buchungssystem {$hotel}; Portalprovision fällt nicht an.`,
    works: ['Elixir Hotel & Spa'],
    blocks: [
      { h: 'Was kostet Sie die Portalprovision?', p: [`Von je ${TURNOVER.toLocaleString('de-DE')} Buchungsumsatz über Portale gehen bei ${RATE} % Provision ${(TURNOVER * RATE / 100).toLocaleString('de-DE')} ab. Sie müssen die Portale nicht verlassen: Ziel ist, dass Gäste, die Sie schon kennen, direkt buchen.`], fee: true },
      { h: 'Wie läuft eine Buchung ab?', steps: ['Der Gast wählt Datum und Personenzahl und sieht nur freie Zimmer.', 'Preis und Stornobedingungen liest er vor der Zahlung.', 'Er zahlt mit Karte oder leistet eine Anzahlung.', 'Gast und Hotel werden gleichzeitig benachrichtigt, das Zimmer wird im Kalender gesperrt.'] },
      { h: 'Was eine Hotel-Website braucht', list: ['Echte Fotos, Größe, Bettentyp und Personenzahl für jedes Zimmer', 'Buchungsschritte, die am Handy mit einer Hand gelingen', 'Eigene Seiten in den Sprachen Ihrer Gäste; Browserübersetzung reicht nicht', 'Klare Antworten zu Anreise, Check-in und Stornierung', 'Hoteldaten, die Google und KI-Assistenten lesen können'] },
      { h: 'Wenn Sie bereits Hotelsoftware nutzen', p: ['Ob sich Channel-Manager oder Hotelsoftware anbinden lassen, hängt davon ab, ob das Produkt Verbindungen von außen erlaubt. Wir prüfen das vor dem Angebot und teilen es schriftlich mit. Ohne Anbindung pflegen Sie den Kalender im Verwaltungsbereich.'] },
    ],
    faq: [
      { q: 'Was kostet eine Hotel-Website?', a: `Fünf Seiten kosten {p5}, das Buchungssystem {res} und zwei weitere Sprachen {lang2} US-Dollar, zusammen {hotel} US-Dollar. Der Betrag ändert sich mit Seiten- und Sprachenzahl.` },
      { q: 'Muss ich Booking.com verlassen?', a: 'Nein. Das Portal bringt weiter neue Gäste. Über Ihre eigene Website buchen Stammgäste und alle, die Sie namentlich suchen, direkt.' },
      { q: 'Wer erhält die Zahlung?', a: 'Sie geht über den Zahlungsanbieter an das Konto des Hotels.' },
      { q: 'Wie viele Sprachen sind möglich?', a: 'So viele Sie möchten. Jede weitere Sprache kostet {lang} US-Dollar und erhält für Suchmaschinen eine eigene Adresse.' },
    ],
  },
  villa: {
    nav: 'Ferienhaus-Website',
    title: 'Ferienhaus-Website: eigene Seite oder Portal | ErpolArt',
    desc: 'So entsteht eine Website für Villen und Ferienhäuser in der Türkei: Saisonpreise, Kalender, Eigentümerbereich, Genehmigung und zwei Beispiele.',
    h1: 'Website für Villen und Ferienhäuser',
    answer: 'Es gibt zwei Arten: eine Website für Ihre eigenen Villen oder ein Portal, auf dem auch andere Eigentümer inserieren. Die erste wird nach Seiten berechnet; drei Seiten mit Buchungssystem kosten {$rest}. Ein Portal entsteht zu einem schriftlichen Festpreis je nach Umfang.',
    works: ['Yılmaz Vero Villaları', 'Kalkan360'],
    blocks: [
      { h: 'Was passt zu Ihnen?', cmp: { head: ['', 'Eigene Villa-Website', 'Vermietungsportal'], rows: [['Geeignet für', 'Eigentümer einer oder weniger Villen', 'Vermittler vieler Villen'], ['Was Gäste tun', 'Villa ansehen, anfragen oder zahlen', 'Nach Datum, Ort und Personen suchen'], ['Eigentümerbereich', 'Nicht nötig', 'Jeder pflegt Kalender und Preise selbst'], ['Preis', 'Nach Seitenzahl', 'Festpreis nach Umfang'], ['Beispiel online', 'yilmazverovillalari.net', 'kalkan360.com']] } },
      { h: 'Vier Unterschiede zum Hotel', list: ['Preise folgen der Saison; Juli und Oktober brauchen verschiedene Preise in einem Kalender.', 'Der Mindestaufenthalt ändert sich je nach Zeitraum.', 'Endreinigung und Kaution sollten im Gesamtpreis eigene Zeilen haben.', 'Kurze Lücken zwischen Buchungen brauchen eine eigene Regel.'], after: 'Fehlen diese Regeln am Anfang, zeigt die Website falsche Preise und jede Anfrage wird am Telefon korrigiert.' },
      { h: 'Platz für die Genehmigungsnummer', p: ['In der Türkei ist für die touristische Vermietung von Wohnungen bis zu 100 Tagen nach Gesetz Nr. 7464 eine Genehmigung nötig; Portale dürfen Unterkünfte ohne Genehmigung nicht vermitteln. Wir empfehlen, auf jeder Villa-Seite von Anfang an ein Feld für die Nummer vorzusehen. Ihre aktuellen Pflichten erfragen Sie beim Ministerium für Kultur und Tourismus.'], src: { url: 'https://www.resmigazete.gov.tr/eskiler/2023/11/20231102-16.htm', label: 'Gesetz Nr. 7464, Amtsblatt (Türkisch)' } },
      { h: 'Provisionsrechner', p: ['Die Sätze der Inserateportale hängen von Ihrem Vertrag ab. Tragen Sie Ihren Satz ein und sehen Sie die monatlichen Kosten.'], fee: true },
    ],
    faq: [
      { q: 'Lohnt sich eine Website für eine einzige Villa?', a: 'Steht die Villa schon auf Portalen, hilft die eigene Website bei Stammgästen und bei allen, die sie namentlich suchen. Eine Seite kostet ab {p1} US-Dollar; den kostenlosen Entwurf sehen Sie vor der Entscheidung.' },
      { q: 'Lässt sich der Airbnb-Kalender abgleichen?', a: 'Portale bieten meist einen iCal-Kalenderlink. Nennen Sie uns Ihre Portale; den Umfang des Abgleichs halten wir im Angebot fest.' },
      { q: 'Wie lange dauert ein Vermietungsportal?', a: 'Das hängt vom Umfang ab. Der Liefertermin steht vor Beginn schriftlich fest.' },
      { q: 'Wer erhält die Zahlung der Gäste?', a: 'Auf Ihrer eigenen Website geht sie über den Zahlungsanbieter an Ihr Konto.' },
    ],
  },
  local: {
    nav: 'Webdesign in Kalkan und Kaş',
    title: 'Webdesign in Kalkan und Kaş: fünf Websites online | ErpolArt',
    desc: 'Webdesign für Unternehmen in Kalkan und Kaş, Türkei. Fünf lokale Websites online: Hotel, Villen, Renovierung und Pannenhilfe.',
    h1: 'Webdesign in Kalkan und Kaş',
    answer: 'ErpolArt ist ein Studio für Webdesign und Software in Antalya, Türkei. Rund um Kalkan und Kaş sind fünf Websites online: ein Hotel, zwei Villenvermietungen, ein Renovierungsbetrieb und eine Pannenhilfe. Websites kosten ab {$p1}; der Entwurf der Startseite ist kostenlos und in 48 Stunden fertig.',
    works: ['Elixir Hotel & Spa', 'Yılmaz Vero Villaları', 'Kalkan360', 'Kalkan Tadilat', 'Oğuz Oto Lastik'],
    blocks: [
      { h: 'Eine lokale Website beginnt mit drei Fragen', list: ['Was möchte der Kunde tun? Im Hotel ein Zimmer buchen, beim Reifendienst sofort anrufen.', 'In welcher Sprache sucht er? In der Region leben und urlauben viele Ausländer, deshalb ist Englisch meist nötig.', 'Sitzt er am Computer oder ist er unterwegs? Bei der Pannenhilfe wird fast alles für das Handy gebaut.'] },
      { h: 'Der richtige Knopf für jedes Geschäft', cmp: { head: ['Unternehmen', 'Hauptaufgabe der Website'], rows: [['Hotel', 'Datum wählen lassen und Buchung annehmen'], ['Villa', 'Verfügbarkeit zeigen und Anfragen sammeln'], ['Renovierung, Pool, Sanitär', 'Fotos und Preisanfragen über WhatsApp erhalten'], ['Pannenhilfe', 'Anruf mit einem Tippen starten'], ['Restaurant', 'Speisekarte zeigen und Tisch reservieren']] } },
      { h: 'Wann vor der Saison beginnen?', p: ['Die meisten Websites sind in 5–14 Arbeitstagen fertig, doch Google braucht länger, um eine neue Website kennenzulernen. Wer im Winter startet, gewinnt Zeit, bevor die Nachfrage im Sommer beginnt.'] },
    ],
    faq: [
      { q: 'Was kostet eine Website in Kalkan?', a: 'Eine Seite kostet {p1}, drei Seiten mit Buchungssystem kosten {rest} US-Dollar. Die Preise gelten überall gleich.' },
      { q: 'Arbeiten Sie auf Deutsch?', a: 'Ja. Wir arbeiten auf Türkisch, Englisch und Deutsch. Jede weitere Sprache Ihrer Website kostet {lang} US-Dollar.' },
      { q: 'Wie erscheine ich auf Google Maps?', a: 'Dafür brauchen Sie ein Google-Unternehmensprofil. Halten Sie Adresse, Telefon und Öffnungszeiten auf Profil und Website gleich, verknüpfen Sie beide und sammeln Sie regelmäßig Bewertungen.' },
      { q: 'Arbeiten Sie auch außerhalb von Kaş?', a: 'Ja. Der gesamte Ablauf funktioniert aus der Ferne; wir arbeiten in der ganzen Türkei und im Ausland.' },
    ],
  },
  film: {
    nav: 'KI-Werbefilm',
    cta: 'Film anfragen', calc: 'Pakete ansehen', calcTo: '/ai-video#paketler',
    title: 'KI-Werbefilm: Kosten, Dauer und Ablauf | ErpolArt',
    desc: 'Was kostet ein mit KI erzeugter Werbefilm und wie lange dauert er? Preise und Inhalte der Pakete mit 15, 30 und 60 Sekunden, dazu Kundenprojekte.',
    h1: 'Werbefilme mit KI',
    answer: 'Bei ErpolArt kostet ein mit KI erzeugter Werbefilm mit 15 Sekunden {$f15}, mit 30 Sekunden {$f30} und mit 60 Sekunden {$f60}; geliefert wird in 3 bis 7 Arbeitstagen. Kamera, Team und Drehtag sind nicht nötig, die Personen im Film sind nicht real.',
    blocks: [
      { h: 'Pakete und Preise', p: ['Der Preis gilt pro Film und wird einmalig bezahlt. Jedes Paket enthält Drehbuch und Storyboard, Sprecherstimme, lizenzierte Musik, Untertitel, Hoch-, Quadrat- und Querformat sowie kommerzielle Nutzungsrechte.'], table: 'films', more: { to: '/ai-video#paketler', label: 'Inhalt der Pakete ansehen' } },
      { h: 'Was ändert sich mit der Länge?', cmp: { head: ['Paket', 'Szenen, Lieferung und Korrekturen'], rows: [['15 Sekunden', '3–4 Szenen · 3 Arbeitstage · 1 Korrekturrunde'], ['30 Sekunden', '6–8 Szenen · 5 Arbeitstage · 2 Korrekturrunden'], ['60 Sekunden', '12–15 Szenen · 7 Arbeitstage · 2 Korrekturrunden']] } },
      { h: 'Wie entsteht der Film?', steps: ['Wir hören uns Marke, Produkt und Zielgruppe an; Logo und Fotos dienen als Referenz.', 'Wir schreiben Drehbuch und Storyboard Szene für Szene und legen beides zur Freigabe vor.', 'Wir erzeugen die Szenen mit KI, wählen die besten aus und schneiden sie.', 'Wir ergänzen Sprecherstimme, Musik und Untertitel und erstellen Hoch-, Quadrat- und Querformat.', 'Wir setzen Ihre Korrekturen um und liefern die Dateien.'], after: 'Richtung, Auswahl und Endkontrolle liegen bei uns; wir sagen Ihnen offen, was mit KI erzeugt wurde.' },
      { h: 'Unterschied zum klassischen Dreh', cmp: { head: ['Thema', 'Produktion mit KI'], rows: [['Kamera, Team, Drehort', 'Nicht nötig'], ['Darsteller', 'Keine; die gezeigten Personen sind KI-generiert'], ['Wetter und Saison', 'Ohne Einfluss; ein Sommerfilm entsteht auch im Winter'], ['Preis', 'Vorab bekannt, fest nach Länge'], ['Reale Personen oder Ereignisse', 'Werden nicht gezeigt; dafür braucht es einen klassischen Dreh']] } },
      { h: 'Kundenfilme zum Ansehen', p: ['Sehen Sie sich die Filme an, die wir für Kunden aus Villenvermietung, Hotellerie und Bildung erstellt haben, mit Ton.'], list: ['Kalkan360: Website für Villenvermietung, 30 Sekunden', 'Kuytu: Hotel in Kappadokien, 47 Sekunden', 'Usre-Schulen: Schule, 38 Sekunden', 'VillaTarifi: Marke für Villenvermietung, 60 Sekunden'], more: { to: '/ai-video', label: 'Filme ansehen' } },
    ],
    faq: [
      { q: 'Was kostet ein KI-Werbefilm?', a: 'Ein Film mit 15 Sekunden kostet {f15}, mit 30 Sekunden {f30} und mit 60 Sekunden {f60} US-Dollar. Der Preis gilt pro Film und steht vor Beginn fest.' },
      { q: 'Wie lange dauert die Lieferung?', a: 'Ein Film mit 15 Sekunden braucht 3 Arbeitstage, mit 30 Sekunden 5 und mit 60 Sekunden 7.' },
      { q: 'Darf ich den Film für Werbung nutzen?', a: 'Ja. Jedes Paket enthält kommerzielle Nutzungsrechte; Sie können den Film in sozialen Medien, auf Ihrer Website und in Anzeigen einsetzen.' },
      { q: 'Sind die Personen im Film echt?', a: 'Nein. Die gezeigten Personen werden mit KI erzeugt und sind keine realen Personen.' },
      { q: 'Erhalte ich eigene Dateien für Instagram und YouTube?', a: 'Ja. Der Film wird im Hoch-, Quadrat- und Querformat geliefert.' },
      { q: 'Betreuen Sie auch Social-Media-Konten?', a: 'Ja. Die Betreuung kostet {soc} US-Dollar pro Monat; das Werbebudget ist nicht enthalten.' },
    ],
  },
  antalya: {
    nav: 'Webdesign in Antalya',
    title: 'Webdesign in Antalya: Festpreise, Entwurf in 48 h | ErpolArt',
    desc: 'Studio für Webdesign in Antalya, Türkei. Eine einseitige Website kostet {p1} US-Dollar inklusive MwSt. Kostenloser Entwurf in 48 Stunden.',
    h1: 'Webdesign in Antalya',
    answer: 'ErpolArt ist ein Studio für Webdesign und Software in Antalya, Türkei. Eine einseitige Website kostet {$p1}, eine Website mit fünf Seiten {$p5}; der Preis steht vor Beginn schriftlich fest. Die Startseite entwerfen wir kostenlos innerhalb von 48 Stunden.',
    works: ['Elixir Hotel & Spa', 'Yılmaz Vero Villaları', 'Kalkan360', 'Kalkan Tadilat', 'Oğuz Oto Lastik'],
    blocks: [
      { h: 'Website-Preise in Antalya', p: ['Die Preise sind einmalig und enthalten die Mehrwertsteuer. Sie gelten in jeder Stadt und jedem Bezirk gleich.'], table: 'pages', more: { to: '/projects#fiyat', label: 'Preis Ihrer eigenen Website berechnen' } },
      { h: 'Wie viele Sprachen braucht eine Website in einer Urlaubsregion?', p: ['Ein großer Teil der Gäste von Hotels, Villen, Restaurants und Tourenanbietern in Antalya kommt aus dem Ausland. Gäste suchen in ihrer Sprache, und Google zeigt ihnen die Seite in dieser Sprache. Die automatische Übersetzung des Browsers hilft bei diesen Suchen nicht.', 'Wir arbeiten auf Türkisch, Englisch und Deutsch. Jede weitere Sprache kostet {$lang} und erscheint unter eigener Adresse.'] },
      { h: 'Wie läuft es ab?', steps: ['Wir hören uns Ihr Unternehmen an, per Telefon oder Videogespräch.', 'Wir entwerfen Ihre Startseite kostenlos innerhalb von 48 Stunden. Gefällt sie Ihnen nicht, zahlen Sie nichts.', 'Wir halten Umfang und Festpreis schriftlich fest.', 'Die meisten Websites liefern wir in 5 bis 14 Arbeitstagen.', 'Sie erhalten den Quellcode und alle Zugangsdaten.'] },
      { h: 'Hauptaufgabe der Website je Unternehmen', cmp: { head: ['Unternehmen', 'Hauptaufgabe der Website'], rows: [['Hotel und Pension', 'Direktbuchungen ohne Provision annehmen'], ['Villenvermietung', 'Verfügbarkeit zeigen und Anfragen sammeln'], ['Restaurant', 'Speisekarte zeigen und Tische reservieren lassen'], ['Handwerk und Service', 'Anruf mit einem Tipp, Anfragen per WhatsApp'], ['Geschäft', 'Produkte online verkaufen']] } },
    ],
    faq: [
      { q: 'Was kostet eine Website in Antalya?', a: 'Eine Seite kostet {p1}, drei Seiten {p3} und fünf Seiten {p5} US-Dollar inklusive MwSt. Ein Buchungssystem kostet zusätzlich {res} US-Dollar.' },
      { q: 'Müssen wir uns persönlich treffen?', a: 'Nein. Der gesamte Ablauf läuft per Telefon, Videogespräch und Nachrichten; wir arbeiten in ganz Antalya, in der übrigen Türkei und im Ausland.' },
      { q: 'Wie lange dauert eine Website?', a: 'Der erste Entwurf ist innerhalb von 48 Stunden fertig. Die meisten Websites liefern wir in 5 bis 14 Arbeitstagen.' },
      { q: 'Gehört die Website mir?', a: 'Ja. Quellcode und Zugangsdaten werden Ihnen übergeben; Lizenzgebühren gibt es nicht.' },
      { q: 'Erscheine ich bei Google-Suchen nach Antalya?', a: 'Die Website wird so gebaut, dass Google und KI-Assistenten sie lesen können. Für Kartenergebnisse braucht es zusätzlich ein Google-Unternehmensprofil und Bewertungen; ein Ranking können wir nicht versprechen.' },
    ],
  },
};

const LOCALE_TAG = { tr: 'tr-TR', en: 'en-US', de: 'de-DE' };
const fill = (v, l) => {
  if (typeof v === 'string') return v.replace(/\{(\$?)(\w+)\}/g, (m, d, k) => (k in V ? (d ? `{$${V[k]}}` : (l === 'tr' ? V[k] * TRY_PER_USD : V[k]).toLocaleString(LOCALE_TAG[l])) : m));
  if (Array.isArray(v)) return v.map((x) => fill(x, l));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x, l)]));
  return v;
};
const all = { tr: fill(tr, 'tr'), en: fill(en, 'en'), de: fill(de, 'de') };
export const guideUi = (locale) => (all[locale] || all.tr).ui;
export const getGuide = (id, locale) => (all[locale] || all.tr)[id];
