import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Phone } from 'lucide-react';
import { PHONE, PHONE_HREF } from '../data/contact';

/* eslint-disable react/prop-types */

// Telefon ve tablette alttaki çağrı çubuğu: açılış geçilince gelir, sayfadaki asıl çağrı
// (`hideOn` seçicileri) ya da footer göründüğünde çekilir. Sağ ucundaki boşluğa sohbet
// düğmesi oturur (ChatBot.jsx → hasBar); böylece düğme yazıların üstüne binmez.
const MobileBar = ({ to, hideOn = '', children }) => {
  const [past, setPast] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setCovered(seen.size > 0);
    }, { rootMargin: '0px 0px -15% 0px' });
    document.querySelectorAll(['footer', hideOn].filter(Boolean).join(',')).forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [hideOn]);

  // Asıl çağrı, form ya da footer görünürken sohbet düğmesi de çekilir (index.css → .chat-dock)
  useEffect(() => {
    document.documentElement.toggleAttribute('data-bar-covered', covered);
    return () => document.documentElement.removeAttribute('data-bar-covered');
  }, [covered]);

  const on = past && !covered;
  const cta = 'group flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-white px-2 text-[15px] font-bold text-deep-black active:scale-[0.98] transition-transform';
  const inner = <><span className="truncate">{children}</span> <ArrowUpRight size={16} aria-hidden className="hidden shrink-0 min-[430px]:block" /></>;

  return (
    <div
      inert={on ? undefined : ''}
      className={`fixed inset-x-3 bottom-3 z-40 flex h-16 items-center gap-2 rounded-[1.25rem] border border-white/12 bg-surface/95 pl-2 pr-[4.25rem] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-[transform,opacity] duration-300 motion-reduce:transition-none lg:hidden ${on ? '' : 'pointer-events-none translate-y-24 opacity-0'}`}
    >
      <a href={PHONE_HREF} aria-label={PHONE} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 text-white"><Phone size={18} /></a>
      {to.startsWith('#') ? <a href={to} className={cta}>{inner}</a> : <Link to={to} className={cta}>{inner}</Link>}
    </div>
  );
};

export default MobileBar;
