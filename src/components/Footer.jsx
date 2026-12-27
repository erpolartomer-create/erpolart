import { Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useUIStore from '../store/uiStore';
import GuideLinks from './GuideLinks';
import { guideUi } from '../data/guides';
import { PHONE, PHONE_HREF, EMAIL } from '../data/contact';

const Footer = () => {
  const { t, i18n } = useTranslation();
  const guideTitle = guideUi(i18n.language).menu;
  const theme = useUIStore((state) => state.theme);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface border-t border-border-adaptive py-16 md:py-20 transition-colors duration-500 relative overflow-hidden">
      {/* SaaS-Style Background System */}
      <div className="absolute inset-0 bg-[linear-gradient(var(--grid-color)_1px,transparent_1px),linear-gradient(90deg,var(--grid-color)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none opacity-20" />

      {/* Decorative Glows */}
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo/10 blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-cyan/5 blur-[120px] rounded-full translate-x-1/4 -translate-y-1/4 pointer-events-none" />

      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] gap-12 relative z-10">

        <div className="space-y-6">
          <img src={theme === 'dark' ? "/logo-beyaz.png" : "/logo.png"} alt={t('footer.logoAlt')} className="h-10 object-contain opacity-90 transition-opacity" />
          <p className="text-muted-text max-w-sm text-base">
            {t('footer.desc')}
          </p>
          {/* Sosyal medya simgeleri, gerçek profil adresleri olunca buraya eklenir (Layout.jsx → sameAs ile birlikte) */}
          <ul className="space-y-2 text-base font-semibold text-white">
            <li><a href={PHONE_HREF} className="inline-flex items-center gap-3 py-1 hover:text-cyan transition-colors tabular-nums"><Phone size={17} aria-hidden className="text-muted-text" /> {PHONE}</a></li>
            <li><a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-3 py-1 hover:text-cyan transition-colors"><Mail size={17} aria-hidden className="text-muted-text" /> {EMAIL}</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-medium mb-6 font-display">{t('footer.nav')}</h4>
          <ul className="space-y-4 text-sm text-muted-text">
            <li><Link to="/" className="hover:text-cyan transition-colors">{t('nav.home')}</Link></li>
            <li><Link to="/ai-video" className="hover:text-cyan transition-colors">{t('nav.aiVideo')}</Link></li>
            <li><Link to="/projects" className="hover:text-cyan transition-colors">{t('nav.projects')}</Link></li>
            <li><Link to="/about" className="hover:text-cyan transition-colors">{t('nav.about')}</Link></li>
            <li><Link to="/contact" className="hover:text-cyan transition-colors">{t('nav.contact')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-medium mb-6 font-display">{guideTitle}</h4>
          <GuideLinks className="space-y-4 text-sm text-muted-text" />
        </div>

        <div>
          <h4 className="text-white font-medium mb-6 font-display">{t('footer.contact')}</h4>
          <ul className="space-y-4 text-sm text-muted-text">
            <li className="text-white font-medium">{t('footer.companyName')}</li>
            <li>{t('footer.address')}</li>
            <li>{t('footer.taxId')}</li>
            <li>{t('footer.ready')}</li>
            <li><Link to="/contact" className="text-white border-b border-indigo inline-block mt-2 hover:text-indigo transition-colors">{t('footer.start')}</Link></li>
          </ul>
        </div>
      </div>

      <div className="container mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-white/5 flex flex-col items-center md:flex-row md:justify-between gap-6 text-xs text-gray-500">
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6">
          <p>&copy; {currentYear} ErpolArt. {t('footer.copyright')}</p>
          <p className="hidden md:block text-white/10">|</p>
          <p>{t('footer.tagline')}</p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 font-medium text-[13px]">
          <Link to="/mesafeli-satis-sozlesmesi" className="hover:text-cyan transition-colors">{t('footer.legal1')}</Link>
          <Link to="/iptal-ve-iade-kosullari" className="hover:text-cyan transition-colors">{t('footer.legal2')}</Link>
          <Link to="/gizlilik-politikasi" className="hover:text-violet transition-colors">{t('footer.legal3')}</Link>
          <Link to="/kvkk-metni" className="hover:text-indigo transition-colors">{t('footer.legal4')}</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
