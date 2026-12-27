// Derleme sonrası HTML üretimi (prerender) için sunucu girişi — tarayıcıda KULLANILMAZ.
// scripts/prerender.mjs bu dosyayı yükler ve her açık sayfayı her dilde bir kez çizer;
// çıkan HTML dist/ altına yazılır ki arama motorları ve yapay zekâ tarayıcıları
// JavaScript çalıştırmadan içeriği, başlığı ve yapılandırılmış veriyi görsün.
//
// Buradaki rota tablosu App.jsx'teki AÇIK sayfaların alt kümesidir (giriş, panel,
// ödeme gibi kişisel sayfalar çizilmez). Yeni bir açık sayfa eklerseniz ikisine de ekleyin
// ve scripts/prerender.mjs içindeki ROUTES listesine yolunu yazın.
import { renderToString } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import i18n from './i18n';
import { basenameFor, localizedPath, setRenderLocale } from './lib/locale';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import AiVideoPage from './pages/AiVideoPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import GuidePage from './pages/GuidePage';
import { GUIDE_IDS, GUIDE_SLUGS } from './lib/slugs';
import DistanceSellingPage from './pages/legal/DistanceSellingPage';
import RefundPolicyPage from './pages/legal/RefundPolicyPage';
import PrivacyPolicyPage from './pages/legal/PrivacyPolicyPage';
import KvkkPage from './pages/legal/KvkkPage';

// path: öneksiz uygulama yolu ("/projects"); locale: 'tr' | 'en' | 'de'
export const render = async (path, locale) => {
  setRenderLocale(locale);
  await i18n.changeLanguage(locale);
  const helmetContext = {};
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter basename={basenameFor(locale)} location={localizedPath(path, locale)}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="ai-video" element={<AiVideoPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            {GUIDE_IDS.map((id) => <Route key={id} path={GUIDE_SLUGS[id][locale]} element={<GuidePage id={id} />} />)}
            <Route path="mesafeli-satis-sozlesmesi" element={<DistanceSellingPage />} />
            <Route path="iptal-ve-iade-kosullari" element={<RefundPolicyPage />} />
            <Route path="gizlilik-politikasi" element={<PrivacyPolicyPage />} />
            <Route path="kvkk-metni" element={<KvkkPage />} />
          </Route>
        </Routes>
      </StaticRouter>
    </HelmetProvider>,
  );
  const { helmet } = helmetContext;
  return {
    html,
    htmlAttributes: helmet?.htmlAttributes?.toString() || '',
    head: helmet ? [helmet.title, helmet.meta, helmet.link, helmet.script].map((h) => h.toString()).join('\n') : '',
  };
};
