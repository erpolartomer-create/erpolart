import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ArrowDown, Plus, Sparkles, MousePointer2, CalendarCheck, KeyRound, ShoppingBag, LayoutDashboard } from 'lucide-react';
import SectorFilms from '../aiads/SectorFilms';
import { usePriceFormatter } from '../../hooks/useTemplates';
import { references } from '../../data/references';
import { PHONE, PHONE_HREF, EMAIL, START_USD } from '../../data/contact';
import useChatStore from '../../store/chatStore';
import SystemStage from './SystemStage';
import HeroShow, { Browser, SiteShot } from './HeroShow';
import AiConsole from './AiConsole';
import founderImg from '../../assets/team/omer-erpolat.webp';

/* eslint-disable react/prop-types */

// ─────────────────────────────────────────────────────────────────────────────
// Ana sayfanın bölümleri. Sıra, ziyaretçinin aklından geçen soruların sırasıdır:
//   Hero       ne yapıyorsunuz, bana göre mi?
//   Services   tam olarak ne alırım? (Services.jsx)
//   Work       yaptığınız işler nerede?
//   ActBuild   web sitesinin arkasında ne var?
//   ActAds     film nasıl görünüyor?
//   Process    riskim ne? (Process.jsx)
//   Pricing    kaça?
//   Contact    karşımda kim var + sorular
//   Finale     tek çağrı: ücretsiz ana sayfa tasarımı
// Ana çağrı her yerde aynı sözle geçer (home.flow.cta). ActCustom, ActAi ve StoryRail
// anasayfada kullanılmıyor; geri eklemek için HomePage.jsx'e birer satır yeter.
// ActHead, Primary, Refs ve Faq projeler ve AI reklam sayfalarında da kullanılır.
// ─────────────────────────────────────────────────────────────────────────────

const useList = () => {
  const { t } = useTranslation();
  return (key) => {
    const v = t(key, { returnObjects: true });
    return Array.isArray(v) ? v : [];
  };
};


export const Holo = ({ shape, className = '' }) => <div data-holo={shape} aria-hidden className={`pointer-events-none ${className}`} />;

export const Up = ({ size = 16 }) => <ArrowUpRight size={size} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />;

// Başlık tonları — src/index.css'teki "BAŞLIK VURGU SİSTEMİ" ile birebir.
//   build (cyan)  : 01 Yazılım dünyası     → .hl-build
//   ai    (indigo): 02 Yapay zekâ          → .hl-ai
//   ads   (violet): 03 AI reklam           → .hl-ads
//   quiet         : destek bölümleri       → .hl-quiet (gradyansız)
//   brand         : H1 ve kapanış          → .hl-brand
// Eski adlar (cyan / indigo / violet) aynı hizmetlere eşlenir.
const TONE = {
  build: { text: 'text-cyan', hl: 'hl-build', bg: 'bg-cyan' },
  ai: { text: 'text-indigo', hl: 'hl-ai', bg: 'bg-indigo' },
  ads: { text: 'text-violet', hl: 'hl-ads', bg: 'bg-violet' },
  quiet: { text: 'text-muted-text', hl: 'hl-quiet', bg: 'bg-muted-text' },
  brand: { text: 'text-cyan', hl: 'hl-brand', bg: 'bg-cyan' },
};
TONE.cyan = TONE.build;
TONE.indigo = TONE.ai;
TONE.violet = TONE.ads;

// Perde başlığı: dev kontur numara + etiket + iki satırlık başlık
// `as="h1"`: sayfanın ana başlığıysa (sayfa başına bir tane)
export const ActHead = ({ no, tone = 'build', label, a, b, text, className = '', as: Tag = 'h2' }) => {
  const c = TONE[tone];
  return (
    <div className={className}>
      <div className="flex items-end gap-4 mb-5 md:mb-7">
        {no && <span aria-hidden className="font-display font-black italic tracking-tighter leading-[0.8] text-6xl md:text-8xl text-transparent [-webkit-text-stroke:1.5px_var(--muted-text)] opacity-60">{no}</span>}
        <span className={`pb-1 md:pb-2 text-[11px] md:text-xs font-black uppercase tracking-[0.3em] ${c.text}`}>{label}</span>
      </div>
      <Tag className="text-[2.4rem] sm:text-5xl lg:text-[68px] font-display font-black italic tracking-tighter leading-[0.94] text-white">
        <span className="block">{a}</span>{' '}
        <span className={`block w-fit max-w-full pb-1 ${c.hl}`}>{b}</span>
      </Tag>
      {text && <p className="mt-6 text-base md:text-xl text-muted-text font-medium leading-relaxed max-w-xl">{text}</p>}
    </div>
  );
};

// Anasayfa bölüm başlığı: tek cümle ve gerekiyorsa bir satır açıklama
// `holo`: başlığın sağındaki boşlukta parçacık bulutunun alacağı biçim (HoloStage). Geniş
// ekranda görünür; `holoPhone` verilirse telefonda da başlığın üstünde yer açılır.
export const Head = ({ title, text, children, holo, holoPhone = false, className = 'mb-10 md:mb-14' }) => (
  <div className={`relative flex flex-col md:flex-row md:items-end md:justify-between gap-6 ${className}`}>
    {holo && <Holo shape={holo} className={`${holoPhone ? 'w-full h-40 md:hidden' : 'hidden'} lg:block lg:absolute lg:right-0 ${children ? 'lg:bottom-14' : 'lg:-bottom-2'} lg:w-[14rem] lg:h-[12rem] xl:w-[24rem] xl:h-[14rem]`} />}
    <div>
      <h2 className="text-[2.1rem] sm:text-5xl lg:text-[56px] font-display font-black italic tracking-tighter leading-[1.02] text-white text-balance max-w-[18ch]">{title}</h2>
      {text && <p className="mt-4 md:mt-5 text-base md:text-lg text-muted-text font-medium leading-relaxed text-pretty max-w-[52ch]">{text}</p>}
    </div>
    {children}
  </div>
);

export const Primary = ({ to, children, className = '' }) => (
  <Link to={to} className={`group inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-white text-deep-black text-base font-bold whitespace-nowrap hover:scale-[1.02] active:scale-[0.98] transition-transform ${className}`}>
    {children} <Up />
  </Link>
);

// ─────────────────────────────────────────────────────────────────────────────
// Sağ kenardaki hikâye çizgisi (masaüstü): hangi sahnedeyiz?
// ─────────────────────────────────────────────────────────────────────────────
const RAIL = ['hero', 'isler', 'yazilim', 'ai-reklam', 'net-fiyat', 'kapanis'];

export const StoryRail = () => {
  const { t } = useTranslation();
  const [active, setActive] = useState('hero');
  const labels = {
    hero: 'ErpolArt',
    isler: t('home.marks.refs'),
    yazilim: t('home.marks.build'),
    'yapay-zeka': t('home.marks.ai'),
    'ai-reklam': t('home.marks.ads'),
    'net-fiyat': t('home.marks.pricing'),
    kapanis: t('home.final.eyebrow'),
  };
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    RAIL.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label={t('home.story.eyebrow')} className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3.5">
      {RAIL.map((id) => {
        const on = active === id;
        return (
          <a key={id} href={`#${id}`} aria-current={on ? 'true' : undefined} className="group flex items-center gap-3">
            <span className={`text-[10px] font-black uppercase tracking-[0.22em] transition-all duration-300 ${on ? 'opacity-100 text-white' : 'opacity-0 translate-x-2 text-muted-text group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100'}`}>{labels[id]}</span>
            <span className={`block rounded-full transition-all duration-300 ${on ? 'w-2 h-7 bg-cyan' : 'w-2 h-2 bg-muted-text/50 group-hover:bg-white'}`} />
          </a>
        );
      })}
    </nav>
  );
};

// İkincil bağlantı (beyaz düğmenin yanındaki yazı bağlantı)
const TextLink = ({ to, children, hover = 'hover:text-cyan', className = '' }) => (
  <Link to={to} className={`group inline-flex items-center justify-center gap-2 text-base font-bold text-white ${hover} transition-colors py-2 ${className}`}>
    {children} <Up size={15} />
  </Link>
);

// Tailwind sınıfları tam yazılmalı (dinamik birleştirme derlemede kaybolur)
const HOVER_TEXT = { build: 'group-hover:text-cyan', ai: 'group-hover:text-indigo', ads: 'group-hover:text-violet', quiet: 'group-hover:text-white', brand: 'group-hover:text-cyan' };

// Bölüm sonundaki "Sırada" bağlantısı: ziyaretçiyi bir sonraki sahneye taşır
const NextAct = ({ href, label, tone = 'build' }) => {
  const { t } = useTranslation();
  return (
    <a href={href} className="group mt-14 md:mt-20 flex items-center gap-4 border-t border-border-adaptive pt-6 text-left">
      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-text">{t('home.story.next')}</span>
      <span className={`text-lg md:text-2xl font-display font-black italic tracking-tight text-white ${HOVER_TEXT[tone]} transition-colors`}>{label}</span>
      <ArrowDown size={18} className={`ml-auto ${TONE[tone].text} group-hover:translate-y-1 transition-transform`} />
    </a>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// HERO — ne yaptığımız, tek çağrı ve iki işin kendisi
// ─────────────────────────────────────────────────────────────────────────────
export const Hero = () => {
  const { t } = useTranslation();
  return (
    <section id="hero" className="relative overflow-hidden">
      <div className="container mx-auto px-6 lg:px-12 relative z-10 grid lg:grid-cols-[0.74fr_1.26fr] gap-12 lg:gap-12 items-center lg:min-h-[min(100svh,900px)] pt-28 lg:pt-24 pb-14 lg:pb-10">
        <div>
          <h1 className="text-[2.9rem] sm:text-6xl lg:text-[60px] xl:text-[72px] font-display font-black italic tracking-tighter leading-[0.94] text-white">
            <span className="block">{t('home.hero.title1')}</span>
            <span className="block w-fit pb-1 hl-brand">{t('home.hero.title2')}</span>
          </h1>
          <p className="mt-6 text-lg xl:text-xl text-muted-text font-medium leading-relaxed text-pretty max-w-[44ch]">{t('home.flow.hero.subtitle')}</p>
          <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-7 gap-y-3">
            <Primary to="/contact">{t('home.flow.cta')}</Primary>
            <TextLink to="/projects#fiyat">{t('home.flow.calc')}</TextLink>
          </div>
        </div>
        <div>
          {/* Toplar burada "</>" olur ve alttaki siteye dökülür: kod, siteye dönüşüyor */}
          <Holo shape="code" className="w-full h-32 sm:h-44 mb-3 lg:h-[clamp(9rem,calc(100svh-38rem),15.5rem)]" />
          <HeroShow />
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// İŞLER — yayındaki siteler, tarayıcı penceresinde ve adresleriyle
// ─────────────────────────────────────────────────────────────────────────────
export const Work = () => {
  const { t } = useTranslation();
  return (
    <section id="isler" className="relative scroll-mt-20 bg-surface border-y border-border-adaptive">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-28">
        <Head title={t('home.flow.work.title')} text={t('home.flow.work.text')}>
          <TextLink to="/projects" className="self-start md:self-auto">{t('home.refs.all')}</TextLink>
        </Head>
        <RefGrid />
      </div>
    </section>
  );
};

// Referans ızgarası — anasayfa (Work) ve projeler sayfası (Refs) aynı tasarımı kullanır.
// İlk iki iş büyük, kalanlar küçük; künye görüntünün altında durur.
const RefGrid = () => {
  const { i18n } = useTranslation();
  const lang = String(i18n.language || 'tr').startsWith('tr') ? 'tr' : 'en';
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-8 md:gap-y-12">
      {references.map((r, i) => {
        const big = i < 2;
        const address = r.url?.replace(/^https?:\/\//, '');
        return (
          <li key={r.name} className={big ? 'col-span-2 sm:col-span-1 lg:col-span-2' : ''}>
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="group block">
              <Browser address={address} className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
                <SiteShot site={r} alt={`${r.name}: ${r.scope[lang]}`} sizes={big ? '(min-width:1024px) 600px, 90vw' : '(min-width:1024px) 300px, 45vw'} />
              </Browser>
              <span className="mt-4 flex items-start justify-between gap-3 text-white">
                <h3 className={`font-display font-bold tracking-tight leading-tight ${big ? 'text-2xl' : 'text-base sm:text-xl'}`}>{r.name}</h3>
                <ArrowUpRight size={20} aria-hidden className={`mt-0.5 shrink-0 text-muted-text group-hover:text-cyan transition-colors ${big ? '' : 'hidden sm:block'}`} />
              </span>
              <span className={`mt-1.5 text-[15px] text-muted-text font-medium leading-relaxed ${big ? 'block' : 'hidden sm:block'}`}>{r.scope[lang]}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 01 · YAZILIM — "bir web sitesinden fazlası": önce katmanlar sahnesi (SystemStage) iddiayı
// gösterir, ardından kurduğumuz sistemlerin listesi ve yayındaki örnekleri gelir.
// ─────────────────────────────────────────────────────────────────────────────
// Sıra, home.build.items ile aynıdır. `live`: data/references.js'teki ad (kapsamı bu sistemi içerenler)
const BUILD_ROWS = [
  { Icon: MousePointer2 },
  { Icon: CalendarCheck, live: 'Elixir Hotel & Spa' },
  { Icon: KeyRound, live: 'Kalkan360' },
  { Icon: ShoppingBag },
  { Icon: LayoutDashboard },
  { Icon: Sparkles, assistant: true },
];

export const ActBuild = () => {
  const { t } = useTranslation();
  const list = useList();
  const openAssistant = useChatStore((s) => s.setIsOpen);
  const proof = 'group mt-1 inline-flex items-center gap-1.5 py-1 text-[15px] font-semibold text-cyan hover:text-white transition-colors';

  return (
    <section id="yazilim" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-28 relative z-10">
        <Head title={`${t('home.build.title1')} ${t('home.build.title2')}`} text={t('home.build.subtitle')} holo="chip" holoPhone className="mb-8 md:mb-12" />
        <SystemStage />
        <h3 className="mt-12 md:mt-16 text-2xl md:text-3xl font-display font-black italic tracking-tight text-white">{t('home.build.system.listTitle')}</h3>
        <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-6">
          {list('home.build.items').map((item, i) => {
            const { Icon, live, assistant } = BUILD_ROWS[i] || BUILD_ROWS[0];
            const ref = live && references.find((r) => r.name === live);
            return (
              <li key={item.title} className="flex gap-4">
                <Icon size={22} aria-hidden className="mt-0.5 shrink-0 text-cyan" />
                <div className="min-w-0">
                  <h4 className="text-lg font-display font-bold tracking-tight leading-snug text-white">{item.title}</h4>
                  {ref && <a href={ref.url} target="_blank" rel="noopener noreferrer" className={proof}>{t('home.build.system.liveAt')}: {ref.name} <Up size={14} /></a>}
                  {assistant && <button type="button" onClick={() => openAssistant(true)} className={proof}>{t('home.build.system.tryAssistant')} <Up size={14} /></button>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// HIZ (01'in devamı) — hologram + tek iddia
// ─────────────────────────────────────────────────────────────────────────────
export const ActCustom = () => {
  const { t } = useTranslation();
  const list = useList();
  return (
    <section id="ozel-proje" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-24 relative z-10">
        <div className="grid lg:grid-cols-2 gap-4 lg:gap-12 items-center lg:min-h-[70svh]">
          {/* Hologram: villa maketi ve rezervasyon takvimi */}
          <Holo shape="villa" className="w-full h-[40svh] lg:h-[64svh]" />
          <div>
            <ActHead tone="build" label={t('home.marks.custom')} a={t('home.custom.title1')} b={t('home.custom.title2')} text={t('home.custom.subtitle')} />
            <div className="mt-9 flex items-center gap-5 md:gap-7">
              <span className="shrink-0 text-6xl md:text-8xl font-display font-black italic tracking-tighter leading-none hl-build whitespace-nowrap">{t('home.custom.speedValue')}</span>
              <span className="text-sm md:text-base text-white font-medium leading-snug border-l border-border-adaptive pl-5 md:pl-7 max-w-xs">
                <span className="block text-[11px] font-black uppercase tracking-[0.18em] text-muted-text mb-1">{t('home.custom.speedLabel')}</span>
                {t('home.custom.speedText')}
              </span>
            </div>
            <Primary to="/contact" className="mt-10">{t('home.custom.cta')}</Primary>
          </div>
        </div>

        {/* Dinliyoruz → Anlıyoruz → Yürütüyoruz */}
        <ol className="mt-14 md:mt-20 grid md:grid-cols-3 border-y border-border-adaptive">
          {list('home.custom.steps').map((step, i) => (
            <li key={step.title} className={`${i ? 'md:border-l border-t md:border-t-0' : ''} border-border-adaptive`}>
              <div className={`py-6 md:py-8 ${i ? 'md:pl-8' : ''} md:pr-8`}>
                <span className="text-[11px] font-black tracking-[0.2em] text-cyan">0{i + 1}</span>
                <h3 className="mt-2 text-2xl md:text-3xl font-display font-black italic tracking-tight text-white">{step.title}</h3>
                <p className="mt-2 text-[15px] text-muted-text font-medium leading-relaxed max-w-sm">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <NextAct href="#yapay-zeka" label={`02 · ${t('home.marks.ai')}`} tone="ai" />
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 02 · YAPAY ZEKÂ — başlık + hologram, altında dört yeteneği çalışırken gösteren konsol
// ─────────────────────────────────────────────────────────────────────────────
export const ActAi = () => {
  const { t } = useTranslation();
  return (
    <section id="yapay-zeka" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-24 relative z-10">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-4 lg:gap-12 items-center">
          <div className="order-2 lg:order-1">
            <ActHead no="02" tone="ai" label={t('home.marks.ai')} a={t('home.ai.title1')} b={t('home.ai.title2')} text={t('home.ai.subtitle')} />
            <Primary to="/contact" className="mt-9 !bg-indigo !text-pure-white shadow-indigo/25">{t('home.ai.cta')}</Primary>
          </div>
          {/* Hologram: çekirdek, halkalar ve çip */}
          <Holo shape="aicore" className="order-1 lg:order-2 w-full h-[34svh] lg:h-[52svh]" />
        </div>

        <div className="mt-12 md:mt-16">
          <AiConsole />
        </div>

        {/* Arama motorları ve yapay zekâ asistanları için kısa not (GEO) */}
        <p className="mt-8 md:mt-10 flex items-start gap-3 text-[15px] text-muted-text font-medium leading-relaxed max-w-3xl">
          <Sparkles size={16} className="shrink-0 mt-1 text-indigo" />
          <span><strong className="text-white font-bold">{t('home.seo.eyebrow')}.</strong> {t('home.ai.geo')}</span>
        </p>

        <NextAct href="#ai-reklam" label={`03 · ${t('home.marks.ads')}`} tone="ads" />
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 02 · AI REKLAM — üç sektör filmi anasayfada, yerinde ve sesli oynar
// ─────────────────────────────────────────────────────────────────────────────
export const ActAds = () => {
  const { t } = useTranslation();
  return (
    <section id="ai-reklam" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 pb-16 md:pb-28 relative z-10">
        <Head title={t('home.flow.films.title')} text={t('home.ads.subtitle')} holo="film" holoPhone className="mb-8 md:mb-12">
          <TextLink to="/ai-video" hover="hover:text-violet" className="self-start md:self-auto">{t('home.flow.films.all')}</TextLink>
        </Head>
        <SectorFilms ctaTo="/ai-video#brief" />
        <p className="mt-6 text-sm text-muted-text font-medium max-w-3xl">{t('aiAds.sectors.note')}</p>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// NET FİYAT — üç gerçek rakam ve kapsamlı işler için tek satır
// ─────────────────────────────────────────────────────────────────────────────
const LANES = [
  { to: '/projects#fiyat', usd: START_USD.site },
  { to: '/projects#fiyat', usd: START_USD.booking },
  { to: '/ai-video' },
];

export const Pricing = () => {
  const { t, i18n } = useTranslation();
  const list = useList();
  const formatPrice = usePriceFormatter(i18n.language);
  const p = (k) => t(`home.flow.pricing.${k}`);

  return (
    <section id="net-fiyat" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-28 relative z-10">
        <Head title={p('title')} text={p('text')} holo="shield" />
        <ul className="grid lg:grid-cols-3 rounded-3xl border border-white/10 bg-surface overflow-hidden">
          {list('home.flow.pricing.lanes').map((lane, i) => (
            <li key={lane.title} className={`${i ? 'border-t lg:border-t-0 lg:border-l' : ''} border-white/10`}>
              <Link to={LANES[i].to} className="group h-full flex flex-col p-6 md:p-9 hover:bg-white/[0.04] transition-colors">
                <h3 className="text-xl md:text-2xl font-display font-bold tracking-tight text-white">{lane.title}</h3>
                <p className="mt-3 md:mt-6 text-sm font-semibold text-muted-text">{p('from')}</p>
                <p className="text-[2.6rem] md:text-[56px] font-display font-black italic tracking-tighter leading-tight text-white tabular-nums">{lane.price || formatPrice(LANES[i].usd)}</p>
                <p className="mt-2 md:mt-4 text-base text-muted-text font-medium leading-relaxed">{lane.text}</p>
                <span className={`mt-auto pt-5 md:pt-8 inline-flex items-center gap-2 text-base font-bold ${i === 2 ? 'text-violet' : 'text-cyan'}`}>{lane.cta} <Up /></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 md:mt-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-10">
          <p className="text-base md:text-lg text-muted-text font-medium leading-relaxed max-w-[62ch]">{p('custom')} <strong className="font-bold text-white">{p('foot')}</strong></p>
          <TextLink to="/contact" className="shrink-0 self-start md:self-auto">{p('customCta')}</TextLink>
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// REFERANSLAR — yayındaki işler, sade bir liste
// ─────────────────────────────────────────────────────────────────────────────
export const Refs = ({ showAll = true }) => {
  const { t } = useTranslation();
  return (
    <section id="referanslar" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-24 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10 md:mb-14">
          <ActHead tone="quiet" label={t('home.marks.refs')} a={t('home.refs.title1')} b={t('home.refs.title2')} text={t('home.refs.subtitle')} />
          {showAll && <TextLink to="/projects" className="self-start sm:self-auto">{t('home.refs.all')}</TextLink>}
        </div>
        <RefGrid />
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SORULAR — tek sütun, sade
// ─────────────────────────────────────────────────────────────────────────────
const Accordion = ({ itemsKey }) => {
  const list = useList();
  const [open, setOpen] = useState(0);
  return (
    <div className="border-t border-border-adaptive">
      {list(itemsKey).map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="border-b border-border-adaptive">
            <h3>
              <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="w-full flex items-center gap-5 py-5 md:py-6 text-left">
                <span className={`flex-1 text-lg md:text-2xl font-display font-bold tracking-tight transition-colors ${isOpen ? 'text-cyan' : 'text-white'}`}>{f.q}</span>
                <span className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-cyan border-cyan text-pure-black rotate-45' : 'border-border-adaptive text-muted-text'}`}><Plus size={17} /></span>
              </button>
            </h3>
            {/* Cevap DOM'da kalır (arama motorları ve yapay zekâ tarayıcıları okuyabilsin) */}
            <div className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <p className="overflow-hidden text-[15px] md:text-base text-muted-text font-medium leading-relaxed">
                <span className="block pb-6 md:pb-7 max-w-2xl">{f.a}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Faq = ({ itemsKey = 'home.faq.items', title }) => {
  const { t } = useTranslation();
  return (
    <section id="sss" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-28 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-9 md:mb-12">
            <div>
              <div className="text-[11px] md:text-xs font-black uppercase tracking-[0.3em] text-muted-text mb-4">{t('home.marks.faq')}</div>
              <h2 className="text-4xl md:text-6xl font-display font-black italic tracking-tighter leading-[0.95] text-white">{title || t('home.faq.title')}</h2>
            </div>
            <Link to="/contact" className="group inline-flex items-center gap-2.5 text-base font-bold text-white hover:text-cyan transition-colors pb-1.5">
              {t('home.faq.cta')} <Up size={15} />
            </Link>
          </div>
          <Accordion itemsKey={itemsKey} />
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SORULAR VE KİŞİ — solda sorular, sağda gerçek bir muhatap (anasayfa)
// ─────────────────────────────────────────────────────────────────────────────
export const Contact = () => {
  const { t } = useTranslation();
  const w = (k) => t(`home.flow.who.${k}`);
  const row = 'flex flex-col gap-0.5 border-t border-white/10 py-3.5';
  return (
    <section id="sss" className="relative scroll-mt-20 bg-surface border-y border-border-adaptive">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-28 grid lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_25rem] gap-14 lg:gap-20 items-start">
        <div>
          <Head title={t('home.faq.title')} className="mb-8 md:mb-10" />
          <Accordion itemsKey="home.faq.items" />
        </div>
        <aside id="kisi" className="lg:sticky lg:top-28">
          <img src={founderImg} alt={w('photoAlt')} width="800" height="1001" loading="lazy" className="w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-square object-cover object-[50%_18%] rounded-3xl" />
          <h3 className="mt-6 text-2xl font-display font-black italic tracking-tight text-white">{w('title')}</h3>
          <p className="mt-1 mb-5 text-base text-muted-text font-medium"><span className="text-white font-bold">Ömer Erpolat</span>, {w('role')}</p>
          <dl className="text-base">
            <div className={row}><dt className="text-sm text-muted-text font-medium">{w('call')}</dt><dd><a href={PHONE_HREF} className="font-bold text-white hover:text-cyan transition-colors tabular-nums">{PHONE}</a></dd></div>
            <div className={row}><dt className="text-sm text-muted-text font-medium">{w('mail')}</dt><dd><a href={`mailto:${EMAIL}`} className="font-bold text-white hover:text-cyan transition-colors">{EMAIL}</a></dd></div>
            <div className={row}><dt className="text-sm text-muted-text font-medium">{w('place')}</dt><dd className="font-medium text-white">{t('footer.address')}</dd></div>
            <div className={row}><dt className="text-sm text-muted-text font-medium">{w('company')}</dt><dd className="font-medium text-white">{t('footer.companyName')}<span className="block text-muted-text">{t('footer.taxId')}</span></dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// KAPANIŞ — tek çağrı; bulut arkada sarmala toplanır
// ─────────────────────────────────────────────────────────────────────────────
export const Finale = () => {
  const { t } = useTranslation();
  return (
    <section id="kapanis" className="relative overflow-hidden">
      <Holo shape="orbit" className="absolute inset-x-0 bottom-3 h-40 md:h-auto md:top-[4%] md:bottom-[4%]" />
      {/* Yazının arkasındaki parçacıkları söndürür: metin her karede okunur */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(48%_46%_at_50%_50%,var(--deep-black)_35%,transparent)]" />
      <div className="container relative z-10 mx-auto px-6 lg:px-12 min-h-[78svh] flex flex-col items-center justify-center pt-24 pb-44 md:py-28 text-center">
        <h2 className="text-[2.6rem] sm:text-6xl lg:text-[84px] font-display font-black italic tracking-tighter leading-[0.96] text-white text-balance">
          <span className="block">{t('home.flow.final.title1')}</span>
          <span className="block w-fit mx-auto pb-2 hl-brand">{t('home.flow.final.title2')}</span>
        </h2>
        <p className="mt-6 text-lg md:text-xl text-muted-text font-medium leading-relaxed max-w-[46ch]">{t('home.flow.final.text')}</p>
        <div className="mt-9 flex flex-col sm:flex-row items-center gap-x-7 gap-y-3">
          <Primary to="/contact">{t('home.flow.cta')}</Primary>
          <a href={PHONE_HREF} className="py-2 text-base font-bold text-white hover:text-cyan transition-colors tabular-nums">{PHONE}</a>
        </div>
      </div>
    </section>
  );
};
