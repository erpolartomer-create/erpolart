import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Check, ChevronDown, Globe, Menu, MessageSquare, X } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useChatStore from '../../store/chatStore';
import { LOCALES, localizedPath, rememberLocale } from '../../lib/locale';
import { GUIDE_SLUGS } from '../../lib/slugs';
import { PHONE, PHONE_HREF } from '../../data/contact';

/* eslint-disable react/prop-types */

const NAMES = { tr: 'Türkçe', en: 'English', de: 'Deutsch' };

// Dil bağlantıları aynı sayfanın o dildeki gerçek adresidir (tam sayfa geçişi).
// Üst çubukta açılır kutuda, telefonda menünün altında, bir de sayfa sonunda durur.
export const Languages = ({ locale, label }) => {
  // Çapa da taşınır: /projects#fiyat İngilizcede de fiyat bölümünde açılır
  const { pathname, search, hash } = useLocation();
  return (
    <ul className="dz-langs" aria-label={label}>
      {LOCALES.map((l) => (
        <li key={l}><a href={localizedPath(`${pathname}${search}${hash}`, l)} hrefLang={l} lang={l} onClick={() => rememberLocale(l)} aria-current={l === locale ? 'true' : undefined}>{NAMES[l]}{l === locale && <Check size={18} aria-hidden />}</a></li>
      ))}
    </ul>
  );
};

// Üst çubuktaki açılır kutu (dil, hesabım): dışına basınca, odak çıkınca, seçim yapınca ya da Esc ile kapanır
const Drop = ({ name, label, children }) => {
  const box = useRef(null);
  const shut = () => { if (box.current) box.current.open = false; };
  useEffect(() => {
    const away = (e) => { if (!box.current?.contains(e.target)) shut(); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);
  return (
    <details
      ref={box}
      className="dz-drop"
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) shut(); }}
      onKeyDown={(e) => { if (e.key === 'Escape' && box.current.open) { shut(); box.current.querySelector('summary').focus(); } }}
    >
      <summary aria-label={label}>{name}<ChevronDown size={16} strokeWidth={2.4} aria-hidden /></summary>
      <div onClick={(e) => { if (e.target.closest('a,button')) shut(); }}>{children}</div>
    </details>
  );
};

// Sitenin üst çubuğu. Dar ekranda bağlantılar <dialog> içindeki menüye geçer
// (odak kapanı ve Esc tarayıcıdan gelir; içerik kapalıyken de HTML'de durur).
// onTop yalnızca ana sayfada verilir: logo orada sayfanın başına kaydırır.
// "Fiyatlar" her sayfadan aynı yere, fiyat tablosunun sayfasına gider (ana sayfada bölüme kaydırıp
// başka sayfalarda hesaplayıcıya gitmesi tutarsızdı).
const SeaBar = ({ c, locale, t, onTop }) => {
  const menu = useRef(null);
  const { user: any, logout } = useAuthStore();
  const user = any?.email === 'hello@erpolart.com' ? null : any; // yönetici hesabının müşteri paneli yok
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const close = () => menu.current?.close();
  // Telefonda sohbet düğmesi resimli sahnelerde çekilir (yazının üstüne binmesin); menüden her yerde açılır
  const ask = () => { close(); setTimeout(() => useChatStore.getState().setIsOpen(true), 0); };
  const mine = user && (
    <>
      <Link to="/dashboard" onClick={close}>{c.account}</Link>
      <Link to="/account" onClick={close}>{t('nav.accountSettings')}</Link>
      <button type="button" onClick={() => { close(); logout(); }}>{t('nav.logout')}</button>
    </>
  );
  const links = (
    <>
      <NavLink to="/projects">{c.sites}</NavLink>
      <NavLink to="/ai-video">{c.films}</NavLink>
      <NavLink to={`/${GUIDE_SLUGS.price[locale] || GUIDE_SLUGS.price.tr}`}>{c.prices}</NavLink>
      <NavLink to="/about">{t('nav.about')}</NavLink>
      <NavLink to="/contact">{t('nav.contact')}</NavLink>
    </>
  );
  const logo = <img src="/logo-beyaz.png" alt="ErpolArt" width="110" height="34" />;
  return (
    <header className="dz-bar" data-solid={solid}>
      {onTop ? <a href="#ust" onClick={onTop} className="dz-logo" aria-label={c.top}>{logo}</a> : <Link to="/" className="dz-logo">{logo}</Link>}
      <nav aria-label={c.label}>{links}</nav>
      <div className="dz-side">
        <Drop label={`${locale.toUpperCase()}, ${c.lang}: ${NAMES[locale]}`} name={<><Globe size={18} aria-hidden />{locale.toUpperCase()}</>}><Languages locale={locale} label={c.lang} /></Drop>
        {user ? <Drop name={c.account}>{mine}</Drop> : <Link to="/auth">{c.signIn}</Link>}
      </div>
      <Link to="/contact" className="dz-btn dz-btn-s">{c.cta}</Link>
      <button type="button" className="dz-burger" aria-label={c.open} aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><Menu size={26} aria-hidden /></button>

      <dialog ref={menu} className="dz-menu" aria-label={c.label} onClick={(e) => { if (e.target === menu.current || e.target.closest('a')) close(); }}>
        <div>
          <button type="button" className="dz-burger" aria-label={c.close} onClick={close}><X size={28} aria-hidden /></button>
          <nav aria-label={c.label}>{links}</nav>
          {user && <div className="dz-mine">{mine}</div>}
          <button type="button" className="dz-talk" onClick={ask}><MessageSquare size={20} aria-hidden /> {t('chat.open')}</button>
          <div className="dz-side"><a href={PHONE_HREF} className="dz-tel">{PHONE}</a>{!user && <Link to="/auth">{c.signIn}</Link>}</div>
          <Languages locale={locale} label={c.lang} />
        </div>
      </dialog>
    </header>
  );
};

export default SeaBar;
