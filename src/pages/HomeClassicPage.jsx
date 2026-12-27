import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import HoloStage from '../components/home/HoloStageLazy';
import { Hero, Work, ActBuild, ActAds, Pricing, Contact, Finale } from '../components/home/Story';
import Services from '../components/home/Services';
import Process from '../components/home/Process';
import MobileBar from '../components/MobileBar';
import { references } from '../data/references';
import { absoluteUrl } from '../lib/locale';

const BASE = 'https://erpolart.com';

// ÖNCEKİ ANA SAYFA — yedek; hiçbir adrese bağlı değildir. Yenisi: HomePage.jsx
const HomeClassicPage = () => {
  const { t, i18n } = useTranslation();
  const lang = String(i18n.language || 'tr').startsWith('tr') ? 'tr' : 'en';
  const title = t('home.seoTitle');
  const arr = (key) => {
    const v = t(key, { returnObjects: true });
    return Array.isArray(v) ? v : [];
  };
  const desc = t('home.seoDesc');

  // Yapılandırılmış veri: hizmetler (yazılım, yapay zekâ, AI reklam) + SSS
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${BASE}/#web-design`,
    serviceType: { tr: 'Web tasarım ve yazılım', en: 'Web design and software', de: 'Webdesign und Software' }[i18n.language] || 'Web tasarım ve yazılım',
    name: title,
    description: desc,
    url: absoluteUrl('/', i18n.language),
    provider: { '@id': `${BASE}/#organization` },
    areaServed: { '@type': 'Country', name: 'Türkiye' },
    offers: {
      '@type': 'Offer',
      name: t('home.offer.eyebrow'),
      description: t('home.offer.subtitle'),
      price: '0',
      priceCurrency: 'TRY',
      url: absoluteUrl('/contact', i18n.language),
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'ErpolArt',
      itemListElement: [
        { name: t('home.marks.build'), description: t('home.build.subtitle'), url: absoluteUrl('/projects', i18n.language) },
        { name: t('home.marks.ai'), description: t('home.ai.subtitle'), url: absoluteUrl('/contact', i18n.language) },
        { name: t('home.marks.ads'), description: t('home.ads.subtitle'), url: absoluteUrl('/ai-video', i18n.language) },
      ].map((s) => ({
        '@type': 'Offer',
        url: s.url,
        itemOffered: { '@type': 'Service', name: s.name, description: s.description },
      })),
    },
  };
  // SSS: sayfada görünen sorularla birebir (Google görünmeyen SSS içeriğini kabul etmez)
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: arr('home.faq.items').map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  // Galerideki işler
  const workSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('home.refs.title1') + ' ' + t('home.refs.title2'),
    itemListElement: references.map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        name: r.name,
        description: r.scope[lang],
        genre: r.sector[lang],
        image: `${BASE}${r.image}`,
        creator: { '@id': `${BASE}/#organization` },
        ...(r.to ? { url: `${BASE}${r.to}` } : r.url ? { url: r.url } : {}),
      },
    })),
  };

  return (
    <div className="w-full flex flex-col bg-deep-black">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ErpolArt" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={`${BASE}/og-image.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={title} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={desc} />
        <meta name="twitter:image" content={`${BASE}/og-image.jpg`} />
        <meta name="twitter:image:alt" content={title} />
        <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(workSchema)}</script>
      </Helmet>

      {/* Parçacık bulutu: her bölümde o bölümü anlatan biçimi alır (`Holo` yuvaları), arada söner */}
      <HoloStage dust={false} />

      <div className="relative z-10 flex flex-col">
        <Hero />       {/* ne yapıyoruz, kime */}
        <Services />   {/* iki hizmet: ne alırsınız, kaça, ne zaman */}
        <Work />       {/* kanıt: yayındaki siteler */}
        <ActBuild />   {/* web sitesinin arkasındaki sistem */}
        <ActAds />     {/* örnek filmler, yerinde oynar */}
        <Process />    {/* risk yok: önce tasarım, sonra karar */}
        <Pricing />    {/* üç başlangıç fiyatı */}
        <Contact />    {/* sorular + kurucu ve işletme bilgileri */}
        <Finale />
      </div>

      <MobileBar to="/contact" hideOn="#kapanis">{t('home.flow.cta')}</MobileBar>
    </div>
  );
};

export default HomeClassicPage;
