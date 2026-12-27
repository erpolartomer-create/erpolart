import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ArrowDown } from 'lucide-react';

// Hero: solda söz, sağda satıştaki hazır siteler (yelpaze açılmış tarayıcı kartları
// ve fiyat etiketi). 3D sahne Scroll3D tarafından `data-object="storefront"` yuvasına çizilir.
// Altındaki üç kart sayfanın üç perdesine götürür.
const ACTS = [
  { href: '#hazir-siteler', text: 'text-cyan', line: 'via-cyan', hover: 'hover:border-cyan/50' },
  { href: '#ozel-proje', text: 'text-violet', line: 'via-violet', hover: 'hover:border-violet/50' },
  { href: '#yapay-zeka', text: 'text-indigo', line: 'via-indigo', hover: 'hover:border-indigo/50' },
];

const HomeHero = () => {
  const { t } = useTranslation();
  const acts = t('home.hero.acts', { returnObjects: true });

  return (
    <section id="hero" className="relative overflow-hidden pt-28 md:pt-36 pb-12 md:pb-20">
      <div className="absolute inset-0 bg-[linear-gradient(var(--grid-color)_1px,transparent_1px),linear-gradient(90deg,var(--grid-color)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />
      <div className="absolute -top-40 -left-40 w-[70vw] max-w-[900px] aspect-square bg-indigo/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/4 -right-40 w-[60vw] max-w-[760px] aspect-square bg-violet/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-[50vw] max-w-[600px] aspect-square bg-cyan/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-4 lg:gap-6 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-cyan/10 border border-cyan/25 text-[10px] md:text-[11px] font-black uppercase tracking-[0.22em] text-cyan mb-7 md:mb-8"
            >
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-cyan animate-ping opacity-70" />
                <span className="relative w-2 h-2 rounded-full bg-cyan" />
              </span>
              {t('home.hero.badge')}
            </motion.div>

            <h1 className="text-[2.9rem] sm:text-6xl xl:text-[88px] font-display font-black italic tracking-tighter leading-[0.92] text-white mb-7 md:mb-8">
              {[t('home.hero.title1'), t('home.hero.title2')].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-3 -mb-3 pr-3">
                  <motion.span
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className={`block ${i ? 'w-fit text-transparent bg-clip-text bg-gradient-to-r from-cyan via-indigo to-violet pr-3' : ''}`}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="text-lg md:text-xl text-muted-text font-medium leading-relaxed max-w-xl mb-9 md:mb-10"
            >
              {t('home.hero.subtitle')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                to="/templates"
                className="group relative overflow-hidden inline-flex items-center justify-center gap-3 px-9 py-5 rounded-2xl bg-white text-deep-black text-[11px] font-black uppercase tracking-[0.22em] hover:scale-[1.03] active:scale-[0.98] transition-transform shadow-2xl"
              >
                <span aria-hidden className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-cyan/30 to-transparent" />
                <span className="relative">{t('home.hero.cta1')}</span>
                <ArrowUpRight size={16} className="relative group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
              <a
                href="#ozel-proje"
                className="group inline-flex items-center justify-center gap-3 px-9 py-5 rounded-2xl border border-white/15 bg-surface/40 backdrop-blur-xl text-white text-[11px] font-black uppercase tracking-[0.22em] hover:border-cyan/60 transition-colors"
              >
                {t('home.hero.cta2')}
                <ArrowDown size={16} className="group-hover:translate-y-0.5 transition-transform" />
              </a>
            </motion.div>
          </div>

          {/* Hazır sitelerin yuvası: kartlar desteden yelpazeye açılır */}
          <div data-stage3d="0" data-object="storefront" aria-hidden className="w-full h-[340px] sm:h-[460px] lg:h-[600px] pointer-events-none" />
        </div>

        {/* Üç perde — sayfanın içindekiler */}
        <motion.nav
          aria-label={t('home.hero.badge')}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-8 md:mt-10 grid sm:grid-cols-3 gap-2.5 md:gap-5"
        >
          {Array.isArray(acts) && acts.map((act, i) => {
            const c = ACTS[i] || ACTS[0];
            return (
              <a key={act.title} href={c.href} className={`group relative overflow-hidden flex sm:block items-center gap-4 rounded-2xl md:rounded-3xl border border-border-adaptive bg-surface/50 backdrop-blur-xl p-4 md:p-7 transition-colors ${c.hover}`}>
                <span className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${c.line} to-transparent`} />
                <span className={`shrink-0 text-[11px] font-black tracking-[0.2em] ${c.text}`}>0{i + 1}</span>
                <span className="flex-1 min-w-0 sm:block sm:mt-3">
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-xl sm:text-2xl md:text-4xl font-display font-black italic tracking-tighter text-white">{act.title}</span>
                    <ArrowDown size={18} className={`shrink-0 ${c.text} group-hover:translate-y-0.5 transition-transform`} />
                  </span>
                  <span className="block mt-1 md:mt-2 text-[13px] md:text-sm text-muted-text font-medium leading-snug">{act.text}</span>
                </span>
              </a>
            );
          })}
        </motion.nav>
      </div>
    </section>
  );
};

export default HomeHero;
