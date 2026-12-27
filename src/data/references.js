// Ana sayfadaki ve projeler sayfasındaki "Referanslar" bölümünün kaynağı.
// Sıra önemlidir: ilk iki iş ızgarada büyük görünür.
// Yeni referans eklemek için buraya bir satır ekleyin:
//   name   → proje / marka adı
//   sector → { tr, en } sektör etiketi
//   scope  → { tr, en, de } ne yapıldığı (tek cümle)
//   image  → public/ altındaki görsel yolu (sitenin gerçek ekran görüntüsü, kare)
//   shot   → sitenin açılış ekranı, uzantısız yol; -1440.webp ve -720.webp dosyaları olmalı (9:5)
//   url    → canlı site adresi (varsa kart yeni sekmede siteyi açar)
//   to     → site içi detay sayfası (varsa)
//   crop   → görselin laptop ekranında gösterilecek bölgesi [x, y, en, boy] (0–1).
//            Gerçek ekran görüntüsünde vermeyin.
// Kayıtların tamamı yayındaki gerçek işlerdir. Canlı adresi olmayan bir tasarım
// eklenecekse sektör etiketinde "Tasarım konsepti" yazılmalı; müşteri gibi sunulmaz.
export const references = [
  {
    name: 'Elixir Hotel & Spa',
    sector: { tr: 'Otel · Kalkan', en: 'Hotel · Kalkan' },
    scope: { tr: 'Çok dilli otel sitesi ve rezervasyon akışı', en: 'Multilingual hotel site with booking flow', de: 'Mehrsprachige Hotel-Website mit Buchungsablauf' },
    image: '/projects/ref-elixir.webp',
    shot: '/projects/live/elixir',
    url: 'https://elixirhotelkalkan.com',
  },
  {
    name: 'Ataçelik Gıda',
    sector: { tr: 'Gıda üretimi', en: 'Food production' },
    scope: { tr: 'Kurumsal marka ve ürün koleksiyonu sitesi', en: 'Corporate brand and product collection site', de: 'Unternehmens- und Produktwebsite' },
    image: '/projects/ref-atacelik.webp',
    shot: '/projects/live/atacelik',
    url: 'https://atacelikgida.com',
  },
  {
    name: 'Yılmaz Vero Villaları',
    sector: { tr: 'Villa kiralama', en: 'Villa rental' },
    scope: { tr: 'Villa koleksiyonu ve talep sitesi', en: 'Villa collection and enquiry site', de: 'Villenkollektion mit Anfrageformular' },
    image: '/projects/ref-vero.webp',
    shot: '/projects/live/vero',
    url: 'https://yilmazverovillalari.net',
  },
  {
    name: 'Kalkan360',
    sector: { tr: 'Kiralama portalı', en: 'Rental portal' },
    scope: { tr: 'Villa, otel ve aktivite arama, takvim ve sahip paneli', en: 'Villa, hotel and activity search, calendar and owner panel', de: 'Suche für Villen, Hotels und Aktivitäten, Kalender und Eigentümerbereich' },
    image: '/projects/ref-kalkan360.webp',
    shot: '/projects/live/kalkan360',
    url: 'https://kalkan360.com',
  },
  {
    name: 'Oğuz Oto Lastik',
    sector: { tr: 'Yol yardım · Kaş', en: 'Roadside assistance · Kaş' },
    scope: { tr: '7/24 yol yardım ve lastik servisi sitesi', en: '24/7 roadside and tyre service site', de: 'Website für Pannenhilfe und Reifendienst rund um die Uhr' },
    image: '/projects/ref-oguz.webp',
    shot: '/projects/live/oguz',
    url: 'https://oguzotolastik.com',
  },
  {
    name: 'Kalkan Tadilat',
    sector: { tr: 'Tadilat · Kalkan', en: 'Renovation · Kalkan' },
    scope: { tr: 'WhatsApp’tan fiyat alma akışlı hizmet sitesi', en: 'Service site with a WhatsApp quote flow', de: 'Service-Website mit Preisanfrage über WhatsApp' },
    image: '/projects/ref-tadilat.webp',
    shot: '/projects/live/tadilat',
    url: 'https://kalkantadilat.com',
  },
];
