import { useTranslation } from 'react-i18next';
import SeaBar from './SeaBar';
import SeaFoot from './SeaFoot';
import copy from '../../locales/homeSea';
import { LOCALES } from '../../lib/locale';
import './sea.css';
import './sea-page.css';

/* eslint-disable react/prop-types */

// Ana sayfa dışındaki her sayfanın çerçevesi: üst çubuk, içerik, alt bölüm.
const SeaShell = ({ children, foot = true }) => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const c = copy[locale];
  return (
    <div className="dz dz-page">
      <SeaBar c={c.bar} locale={locale} t={t} />
      <main>{children}</main>
      {foot && <SeaFoot c={c.foot} bar={c.bar} locale={locale} t={t} />}
    </div>
  );
};

export default SeaShell;
