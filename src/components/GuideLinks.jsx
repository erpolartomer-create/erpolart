import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getGuide } from '../data/guides';
import { GUIDE_IDS, GUIDE_SLUGS } from '../lib/slugs';
import { LOCALES } from '../lib/locale';

/* eslint-disable react/prop-types */

// Rehber sayfalarına giden bağlantı listesi (alt menü ve proje sayfası).
const GuideLinks = ({ className = '', linkClass = 'hover:text-cyan transition-colors' }) => {
  const { i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  return (
    <ul className={className}>
      {GUIDE_IDS.map((id) => <li key={id}><Link to={`/${GUIDE_SLUGS[id][locale]}`} className={linkClass}>{getGuide(id, locale).nav}</Link></li>)}
    </ul>
  );
};

export default GuideLinks;
