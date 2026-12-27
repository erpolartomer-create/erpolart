import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import SeaShell from '../components/sea/SeaShell';
import SeaScene from '../components/sea/SeaScene';
import copy from '../locales/seaPages';
import homeCopy from '../locales/homeSea';
import { LOCALES } from '../lib/locale';

const NotFoundPage = () => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const c = copy[locale].lost;
  const { bar } = homeCopy[locale];
  return (
    <SeaShell>
      <Helmet>
        <title>404 | ErpolArt</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <section className="sp-hero">
        <SeaScene page="lost" />
        <div className="dz-copy">
          <h1>{c.title}</h1>
          <p className="dz-lead">{c.lead}</p>
          <div className="dz-row"><Link to="/" className="dz-btn">{c.home}</Link></div>
          <p>{c.links}</p>
          <div className="sp-more">
            {[['/projects', bar.sites], ['/ai-video', bar.films], ['/about', t('nav.about')], ['/contact', t('nav.contact')]].map(([to, k]) => <Link key={to} to={to} className="dz-link">{k}</Link>)}
          </div>
        </div>
      </section>
    </SeaShell>
  );
};

export default NotFoundPage;
