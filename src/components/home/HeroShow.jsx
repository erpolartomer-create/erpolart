// Açılışın görseli: sattığımız iki iş yan yana. Pencerede yayındaki müşteri siteleri sırayla
// görünür (adres çubuğu gerçek adresi yazar), önündeki telefonda örnek reklam filmi döner.
// "Hareketi azalt" açıksa ikisi de durur. Görseller: public/projects/live.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useInView, useReducedMotion } from 'framer-motion';
import { Lock, Pause, Play } from 'lucide-react';
import { references } from '../../data/references';
import { REEL_TALL } from '../aiads/media';

/* eslint-disable react/prop-types */

const HOLD_MS = 4200;
const host = (url) => url.replace(/^https?:\/\//, '');
// Açılışta yazısı en okunur ekranlar önce gelir
const ORDER = ['atacelik', 'elixir', 'tadilat', 'vero', 'oguz', 'kalkan360'];
const SITES = ORDER.map((id) => references.find((r) => r.shot?.endsWith(`/${id}`))).filter(Boolean);

// Tarayıcı penceresi: anasayfadaki bütün site görüntüleri aynı çerçeveyi kullanır
export const Browser = ({ address, children, className = '' }) => (
  <span className={`block overflow-hidden rounded-xl md:rounded-2xl border border-white/12 bg-surface ${className}`}>
    <span className="flex items-center gap-3 h-8 md:h-10 px-3 md:px-4 border-b border-white/10">
      <span aria-hidden className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="w-2 h-2 rounded-full bg-muted-text/40" />)}</span>
      <span className="min-w-0 flex items-center gap-1.5 text-xs md:text-[13px] font-semibold text-muted-text"><Lock size={11} aria-hidden className="shrink-0" /> <span className="truncate">{address}</span></span>
    </span>
    <span className="relative block aspect-[9/5] overflow-hidden">{children}</span>
  </span>
);

export const SiteShot = ({ site, alt = '', eager = false, sizes, className = '' }) => (
  <img
    src={`${site.shot}-720.webp`}
    srcSet={`${site.shot}-720.webp 720w, ${site.shot}-1440.webp 1440w`}
    sizes={sizes}
    alt={alt}
    width="1440"
    height="800"
    loading={eager ? 'eager' : 'lazy'}
    {...(eager ? { fetchpriority: 'high' } : {})}
    className={`absolute inset-0 w-full h-full object-cover ${className}`}
  />
);

const HeroShow = () => {
  const { t } = useTranslation();
  const ref = useRef(null);
  const video = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.2 });
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false); // diğer görüntüler ilk çizimden sonra iner
  const run = !reduced && !paused && inView;

  useEffect(() => {
    const id = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!run || !ready) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % SITES.length), HOLD_MS);
    return () => clearInterval(id);
  }, [run, ready]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (run && ready) el.play().catch(() => {});
    else el.pause();
  }, [run, ready]);

  const site = SITES[i];
  return (
    <div ref={ref} className="relative pb-14 pr-8 sm:pr-14 lg:pb-16">
      <div aria-hidden className="absolute -inset-x-24 -inset-y-32 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--indigo)_30%,transparent),transparent)] pointer-events-none" />

      <Browser address={host(site.url)} className="relative shadow-[0_50px_110px_-40px_var(--stage-shadow)]">
        {SITES.map((s, n) => (n === 0 || ready) && (
          <SiteShot key={s.name} site={s} eager={n === 0} alt={n === i ? s.name : ''} sizes="(min-width:1024px) 700px, 90vw" className={`transition-opacity duration-700 ${n === i ? 'opacity-100' : 'opacity-0'}`} />
        ))}
      </Browser>

      <div className="absolute left-0 bottom-0 right-[9.75rem] sm:right-[14.5rem] xl:right-[15.5rem] h-14 lg:h-16 flex items-center gap-4">
        {!reduced && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={t(paused ? 'home.flow.hero.play' : 'home.flow.hero.pause')} className="shrink-0 w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-muted-text hover:text-white transition-colors">
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
        <p className="min-w-0 text-sm font-semibold text-white truncate">
          <span className="inline-block w-2 h-2 mr-2 rounded-full bg-cyan" aria-hidden />
          <span className="text-muted-text">{t('home.flow.hero.live')}:</span> {site.name}
        </p>
      </div>

      {/* Telefon: filmin dikey kesiti */}
      <a href="#ai-reklam" className="absolute right-0 bottom-0 w-[8.25rem] sm:w-[13rem] xl:w-[14rem] aspect-[9/16] rounded-[1.4rem] sm:rounded-[1.8rem] border-4 sm:border-[5px] border-[#1c1c22] bg-pure-black overflow-hidden shadow-[0_40px_80px_-25px_var(--stage-shadow)]">
        <video ref={video} src={ready ? REEL_TALL.src : undefined} poster={REEL_TALL.poster} muted loop playsInline preload="none" aria-hidden className="absolute inset-0 w-full h-full object-cover" />
        <span className="absolute inset-x-0 top-0 px-3 pt-3 pb-10 bg-gradient-to-b from-black/85 to-transparent text-xs sm:text-[13px] font-bold leading-tight text-pure-white">{t('home.flow.hero.film')}</span>
      </a>
    </div>
  );
};

export default HeroShow;
