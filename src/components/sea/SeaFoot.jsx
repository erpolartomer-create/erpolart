import { Link } from 'react-router-dom';
import GuideLinks from '../GuideLinks';
import { Languages } from './SeaBar';
import { PHONE, PHONE_HREF, EMAIL } from '../../data/contact';
import PayMarks from '../PayMarks';

/* eslint-disable react/prop-types */

const LEGAL = ['/mesafeli-satis-sozlesmesi', '/iptal-ve-iade-kosullari', '/gizlilik-politikasi', '/kvkk-metni'];

const SeaFoot = ({ c, bar, locale, t }) => (
  <footer className="dz-foot">
    <div className="dz-foot-cols">
      <div>
        <h2>{c.company}</h2>
        <address>
          FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK<br />
          Pınarlı Mah. 24096 Sk. No: 19 A, Aksu / Antalya<br />
          {c.tax}
        </address>
        <ul>
          <li><a href={PHONE_HREF}>{PHONE}</a></li>
          <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
        </ul>
      </div>
      <div>
        <h2>{c.pages}</h2>
        <ul>
          <li><Link to="/projects">{bar.sites}</Link></li>
          <li><Link to="/ai-video">{bar.films}</Link></li>
          <li><Link to="/about">{t('nav.about')}</Link></li>
          <li><Link to="/contact">{t('nav.contact')}</Link></li>
        </ul>
      </div>
      <div><h2>{c.guides}</h2><GuideLinks linkClass="" /></div>
    </div>
    <PayMarks locale={locale} />
    <div className="dz-foot-end">
      <p>© {new Date().getFullYear()} ErpolArt</p>
      <ul>{LEGAL.map((to, i) => <li key={to}><Link to={to}>{c.legal[i]}</Link></li>)}</ul>
      <Languages locale={locale} label={bar.lang} />
    </div>
  </footer>
);

export default SeaFoot;
