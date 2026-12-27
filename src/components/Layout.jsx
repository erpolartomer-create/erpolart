/* eslint-disable react/prop-types */
import { Outlet, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SeaShell from './sea/SeaShell';
import { getBasePrice, TRY_PER_USD } from '../data/webPricing';
import { useTranslation } from 'react-i18next';
import { LOCALES, X_DEFAULT_LOCALE, OG_LOCALE, absoluteUrl } from '../lib/locale';

const BASE_URL = 'https://erpolart.com';

const ORG_DESC = {
  tr: 'ErpolArt; web siteleri, rezervasyon yönetim sistemleri ve kiralama portalları kuran ve yapay zekâyla reklam filmi üreten Antalya merkezli bir web tasarım ve yazılım stüdyosudur. Fiyatlar baştan bellidir.',
  en: 'ErpolArt is a web design and software studio based in Antalya, Türkiye. It builds websites, booking systems and rental portals and produces AI ad films. Prices are known up front.',
  de: 'ErpolArt ist ein Studio für Webdesign und Software in Antalya, Türkei. Es entwickelt Websites, Buchungssysteme und Vermietungsportale und produziert KI-Werbefilme. Die Preise stehen vorab fest.',
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${BASE_URL}/#organization`,
  name: 'ErpolArt',
  legalName: 'FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK',
  url: BASE_URL,
  logo: `${BASE_URL}/logo.png`,
  image: `${BASE_URL}/og-image.jpg`,
  email: 'hello@erpolart.com',
  telephone: '+90-530-944-07-01',
  priceRange: `₺${(getBasePrice(1) * TRY_PER_USD).toLocaleString('tr-TR')} – ₺${(getBasePrice(20) * TRY_PER_USD).toLocaleString('tr-TR')} · $${getBasePrice(1)} – $${getBasePrice(20).toLocaleString('en-US')}`,
  foundingDate: '2024',
  founder: {
    '@type': 'Person',
    '@id': `${BASE_URL}/#founder`,
    name: 'Ömer Erpolat',
    jobTitle: 'Kurucu',
    url: `${BASE_URL}/about`,
    worksFor: { '@id': `${BASE_URL}/#organization` },
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Pınarlı Mah. 24096 Sk. Kapı No: 19 A',
    addressLocality: 'Aksu',
    addressRegion: 'Antalya',
    addressCountry: 'TR',
  },
  areaServed: ['Kalkan', 'Kaş', 'Antalya', 'Türkiye', 'Worldwide'],
  knowsAbout: [
    'Web tasarım',
    'Otel web siteleri',
    'Villa kiralama siteleri',
    'Rezervasyon yönetim sistemleri',
    'Kiralama portalları',
    'E-ticaret altyapısı',
    'Yönetim panelleri',
    'AI reklam filmi',
    'SEO',
    'GEO (Generative Engine Optimization)',
  ],
  // Gerçek profil adresleri olunca ekleyin (Google İşletme Profili, Instagram, LinkedIn…):
  // sameAs: ['https://…'],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'hello@erpolart.com',
    telephone: '+90-530-944-07-01',
    availableLanguage: ['Turkish', 'English', 'German'],
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${BASE_URL}/#website`,
  name: 'ErpolArt',
  url: BASE_URL,
  publisher: { '@id': `${BASE_URL}/#organization` },
  inLanguage: ['tr', 'en', 'de'],
};

// Her sayfanın kendi dilindeki tam adresi (canonical) ve diğer dillerdeki karşılıkları (hreflang).
// Sayfalar kendi canonical'ını YAZMAZ; tek kaynak burasıdır. `key` ile her gezinmede yeniden
// bağlanır ki sayfanın kendi <Helmet>'inden sonra gelsin ve geçerli olsun.
const LocaleHead = ({ path }) => {
  const { i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const self = absoluteUrl(path, locale);
  return (
    <Helmet>
      <html lang={locale} />
      <link rel="canonical" href={self} />
      {LOCALES.map((l) => <link key={l} rel="alternate" hrefLang={l} href={absoluteUrl(path, l)} />)}
      <link rel="alternate" hrefLang="x-default" href={absoluteUrl(path, X_DEFAULT_LOCALE)} />
      <meta property="og:url" content={self} />
      <meta property="og:locale" content={OG_LOCALE[locale]} />
      {LOCALES.filter((l) => l !== locale).map((l) => <meta key={l} property="og:locale:alternate" content={OG_LOCALE[l]} />)}
    </Helmet>
  );
};

const Layout = () => {
  const { i18n } = useTranslation();
  const location = useLocation();
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const home = path === '/';

  return (
    <div className="min-h-screen bg-deep-black text-white flex flex-col font-body">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify({ ...organizationSchema, description: ORG_DESC[i18n.language] || ORG_DESC.tr })}</script>
        <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      </Helmet>
      {/* Ana sayfanın kendi üst çubuğu, <main>'i ve alt bölümü vardır (pages/HomePage.jsx) */}
      {home ? <Outlet /> : (
        <SeaShell foot={!location.pathname.includes('/checkout') && !location.pathname.includes('/order-success')}><Outlet /></SeaShell>
      )}
      <LocaleHead key={path} path={path} />
    </div>
  );
};

export default Layout;
