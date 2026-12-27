import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Check, Plus, Search, Sparkles, Link2 } from 'lucide-react';
import ScrollReveal from '../ScrollReveal';
import { STAGE } from './three/objects';

const useList = () => {
  const { t } = useTranslation();
  return (key) => {
    const v = t(key, { returnObjects: true });
    return Array.isArray(v) ? v : [];
  };
};

// Laptopun oturacağı boş kutu. `stage`: hangi ekranın açılacağı (three/objects.js → STAGE)
export const Stage3D = ({ object = 'laptop', stage = 0, className = '' }) => (
  <div data-stage3d={stage} data-object={object} aria-hidden className={`pointer-events-none ${className}`} />
);

// Bölüm işareti — her bölümde aynı: numara · bölüm kelimesi · konu · çizgi
const MARK_COLORS = {
  cyan: { text: 'text-cyan', chip: 'border-cyan/40 text-cyan', line: 'from-cyan/50' },
  violet: { text: 'text-violet', chip: 'border-violet/40 text-violet', line: 'from-violet/50' },
  indigo: { text: 'text-indigo', chip: 'border-indigo/40 text-indigo', line: 'from-indigo/50' },
};
export const ChapterMark = ({ no, word, eyebrow, color = 'cyan', className = 'mb-6 md:mb-8' }) => {
  const c = MARK_COLORS[color];
  return (
    <div className={`flex items-center gap-3 md:gap-4 ${className}`}>
      <span className={`shrink-0 px-2.5 py-1.5 rounded-lg border bg-surface/60 font-display font-black italic text-sm leading-none ${c.chip}`}>{no}</span>
      <span className={`shrink-0 text-[11px] font-black uppercase tracking-[0.3em] ${c.text}`}>{word}</span>
      {eyebrow && <span className="hidden sm:inline shrink-0 text-[10px] font-black uppercase tracking-[0.3em] text-muted-text">· {eyebrow}</span>}
      <span className={`h-px flex-1 bg-gradient-to-r ${c.line} to-transparent`} />
    </div>
  );
};

export const Title = ({ a, b, gradient = 'from-cyan via-indigo to-violet', className = 'text-4xl md:text-[60px]' }) => (
  <h2 className={`${className} font-display font-black italic tracking-tighter leading-[0.95] text-white`}>
    <span className="block">{a}</span>
    <span className={`block w-fit max-w-full text-transparent bg-clip-text bg-gradient-to-r ${gradient} pr-3 pb-1`}>{b}</span>
  </h2>
);

// ─────────────────────────────────────────────────────────────────────────────
// Kayan şerit — iki sıra, ters yönlere akar, hafif eğik
// ─────────────────────────────────────────────────────────────────────────────
export const ServiceMarquee = () => {
  const list = useList();
  const items = list('home.marquee');
  const Row = ({ reverse, hidden }) => (
    <ul aria-hidden={hidden} className={`flex shrink-0 items-center ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'} [--marquee-duration:42s]`}>
      {items.map((item, i) => (
        <li key={item} className="flex items-center whitespace-nowrap">
          <span className={`px-5 md:px-9 text-3xl md:text-6xl font-display font-black italic tracking-tighter ${(i + (reverse ? 1 : 0)) % 2 ? 'text-transparent [-webkit-text-stroke:1px_var(--muted-text)]' : 'text-white'}`}>{item}</span>
          <span className={`w-2.5 h-2.5 rounded-full ${reverse ? 'bg-violet' : 'bg-cyan'}`} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative py-6 md:py-10 overflow-hidden select-none">
      <div className="-rotate-[1.5deg] scale-[1.03] space-y-3 md:space-y-5">
        <div className="flex overflow-hidden border-y border-border-adaptive bg-surface/40 backdrop-blur-xl py-4 md:py-6"><Row /><Row hidden /></div>
        <div className="flex overflow-hidden py-1"><Row reverse /><Row reverse hidden /></div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-deep-black to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-deep-black to-transparent" />
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// ÜCRETSİZ TASARIM — Ücretsiz ana sayfa: dev "₺0" ve üç adımlı çizgi
// ─────────────────────────────────────────────────────────────────────────────
export const FreeOffer = () => {
  const { t } = useTranslation();
  const list = useList();
  const steps = list('home.offer.steps');
  return (
    <section id="ucretsiz-tasarim" className="container mx-auto px-4 sm:px-6 lg:px-12 py-10 md:py-16 scroll-mt-24">
      <div className="relative rounded-[2.25rem] md:rounded-[3.5rem] p-px bg-gradient-to-br from-cyan/60 via-indigo/30 to-violet/60">
        <div className="relative rounded-[calc(2.25rem-1px)] md:rounded-[calc(3.5rem-1px)] bg-deep-black/40 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(var(--grid-color)_1px,transparent_1px),linear-gradient(90deg,var(--grid-color)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
          <div className="absolute -top-40 right-0 w-[600px] h-[600px] bg-cyan/15 rounded-full blur-[150px] pointer-events-none" />
          <div className="absolute -bottom-40 -left-20 w-[500px] h-[500px] bg-violet/10 rounded-full blur-[150px] pointer-events-none" />

          <div className="relative p-6 sm:p-10 lg:p-16">
            <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-4 lg:gap-10 items-center">
              <div className="order-2 lg:order-1">
                <ChapterMark no="02" word={t('home.marks.custom')} eyebrow={t('home.offer.eyebrow')} color="violet" />
                <Title a={t('home.offer.title1')} b={t('home.offer.title2')} />
                <p className="mt-6 text-base md:text-lg text-muted-text font-medium leading-relaxed max-w-xl">{t('home.offer.subtitle')}</p>
              </div>

              {/* Dev fiyat + 3D bezier kalemi */}
              <div className="order-1 lg:order-2 relative h-64 sm:h-80 lg:h-[440px]">
                <div aria-hidden className="absolute inset-0 flex items-center justify-center select-none">
                  <span className="text-[150px] sm:text-[220px] lg:text-[300px] font-display font-black italic tracking-tighter leading-none text-transparent [-webkit-text-stroke:1.5px_var(--border-adaptive)] bg-clip-text bg-gradient-to-b from-white/[0.12] to-transparent">{t('home.offer.price')}</span>
                </div>
                <div className="absolute left-0 bottom-2 lg:bottom-6 inline-flex items-baseline gap-2.5 px-4 py-2.5 rounded-2xl border border-white/15 bg-surface/80 backdrop-blur-xl shadow-2xl">
                  <span className="text-3xl md:text-4xl font-display font-black italic tracking-tighter text-cyan leading-none">{t('home.offer.price')}</span>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-text">{t('home.offer.priceLabel')}</span>
                </div>
              </div>
            </div>

            {/* Üç adım: çizgi üzerinde */}
            <ol className="relative mt-12 md:mt-16 grid md:grid-cols-3 gap-8 md:gap-6">
              <span aria-hidden className="hidden md:block absolute top-[22px] left-0 right-0 h-px bg-gradient-to-r from-cyan via-indigo to-violet opacity-50" />
              <span aria-hidden className="md:hidden absolute left-[21px] top-2 bottom-2 w-px bg-gradient-to-b from-cyan via-indigo to-violet opacity-50" />
              {steps.map((step, i) => (
                <ScrollReveal key={step.title} delay={i * 0.1}>
                  <li className="relative flex md:block gap-5">
                    <span className="relative z-10 shrink-0 w-11 h-11 rounded-full bg-deep-black border border-cyan/60 text-cyan flex items-center justify-center font-display font-black italic text-lg shadow-[0_0_24px_-4px_var(--cyan)]">{i + 1}</span>
                    <div className="md:mt-6">
                      <h3 className="text-xl md:text-2xl font-display font-black italic tracking-tight text-white mb-2">{step.title}</h3>
                      <p className="text-[15px] text-muted-text font-medium leading-relaxed md:max-w-xs">{step.text}</p>
                    </div>
                  </li>
                </ScrollReveal>
              ))}
            </ol>

            <div className="mt-10 md:mt-14 pt-8 border-t border-border-adaptive flex flex-col sm:flex-row sm:items-center gap-4">
              <Link to="/contact" className="group inline-flex items-center justify-center gap-3 px-9 py-5 rounded-2xl bg-cyan text-pure-black text-[11px] font-black uppercase tracking-[0.22em] hover:scale-[1.03] active:scale-[0.98] transition-transform shadow-2xl shadow-cyan/20">
                {t('home.offer.cta')} <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
              <span className="text-sm font-semibold text-muted-text">{t('home.offer.note')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GÖRÜNÜRLÜK — SEO ve GEO: bir arama sonucu ile bir yapay zekâ cevabı yan yana
// ─────────────────────────────────────────────────────────────────────────────
const MockShell = ({ label, tag, color, icon: Icon, children, items, note }) => (
  <div className="h-full flex flex-col rounded-[2rem] border border-border-adaptive bg-surface/50 backdrop-blur-xl overflow-hidden">
    <div className="flex items-center justify-between gap-3 px-6 md:px-8 py-4 border-b border-border-adaptive">
      <div className={`flex items-center gap-2.5 text-[10px] font-black uppercase tracking-[0.25em] ${color}`}><Icon size={14} /> {label}</div>
      <span className="px-2.5 py-1 rounded-full border border-border-adaptive text-[9px] font-black uppercase tracking-[0.2em] text-muted-text">{tag}</span>
    </div>
    <div className="p-6 md:p-8 flex-1 flex flex-col">
      {children}
      <ul className="mt-8 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[15px] font-semibold text-white">
            <Check size={17} className={`shrink-0 mt-0.5 ${color}`} /> {item}
          </li>
        ))}
      </ul>
      {note && <p className="mt-6 pt-5 border-t border-border-adaptive text-sm text-muted-text font-medium leading-relaxed">{note}</p>}
    </div>
  </div>
);

export const SeoGeo = () => {
  const { t } = useTranslation();
  const list = useList();
  const m = (k) => t(`home.seo.mock.${k}`);
  return (
    <section id="seo-geo" className="relative overflow-hidden scroll-mt-24">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] max-w-[900px] h-[400px] bg-indigo/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="container mx-auto px-6 lg:px-12 py-20 md:py-32 relative z-10">
        <div className="max-w-3xl mb-12 md:mb-16">
          <div>
            <ChapterMark no="03" word={t('home.marks.ai')} eyebrow={t('home.seo.eyebrow')} color="indigo" />
            <Title a={t('home.seo.title1')} b={t('home.seo.title2')} gradient="from-violet via-indigo to-cyan" />
            <p className="mt-6 text-base md:text-lg text-muted-text font-medium leading-relaxed max-w-2xl">{t('home.seo.subtitle')}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* SEO: arama sonucu */}
          <ScrollReveal className="h-full">
            <MockShell label={t('home.seo.seoTitle')} tag={m('example')} color="text-cyan" icon={Search} items={list('home.seo.seoItems')}>
              <div className="rounded-2xl border border-border-adaptive bg-deep-black/70 p-4 md:p-5">
                <div className="flex items-center gap-3 h-11 px-4 rounded-full border border-border-adaptive bg-surface mb-5">
                  <Search size={15} className="text-muted-text shrink-0" />
                  <span className="text-sm font-medium text-white truncate">{m('query')}</span>
                  <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} className="w-px h-4 bg-cyan" />
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-15%' }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="relative rounded-xl border border-cyan/40 bg-cyan/[0.06] p-4 shadow-[0_0_40px_-12px_var(--cyan)]"
                >
                  <span className="absolute -top-2.5 -left-2.5 w-7 h-7 rounded-full bg-cyan text-pure-black text-xs font-display font-black italic flex items-center justify-center">1</span>
                  <div className="text-[11px] font-semibold text-muted-text mb-1">{m('resultUrl')}</div>
                  <div className="text-[15px] md:text-base font-display font-bold text-cyan leading-snug mb-1.5">{m('resultTitle')}</div>
                  <p className="text-[13px] text-muted-text font-medium leading-relaxed">{m('resultDesc')}</p>
                </motion.div>
                <div className="mt-3 space-y-3 opacity-40" aria-hidden>
                  {[70, 55].map((w) => (
                    <div key={w} className="rounded-xl border border-border-adaptive p-4 space-y-2">
                      <div className="h-2 w-24 rounded-full bg-muted-text/40" />
                      <div className="h-2.5 rounded-full bg-muted-text/50" style={{ width: `${w}%` }} />
                      <div className="h-2 w-4/5 rounded-full bg-muted-text/30" />
                    </div>
                  ))}
                </div>
              </div>
            </MockShell>
          </ScrollReveal>

          {/* GEO: yapay zekâ cevabı */}
          <ScrollReveal delay={0.1} className="h-full">
            <MockShell label={t('home.seo.geoTitle')} tag={m('example')} color="text-violet" icon={Sparkles} items={list('home.seo.geoItems')} note={t('home.seo.geoNote')}>
              <div className="rounded-2xl border border-border-adaptive bg-deep-black/70 p-4 md:p-5 space-y-4">
                <div className="ml-auto max-w-[85%] w-fit rounded-2xl rounded-br-md bg-surface border border-border-adaptive px-4 py-3 text-sm font-medium text-white">{m('question')}</div>
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-15%' }}
                  transition={{ duration: 0.7, delay: 0.35 }}
                  className="max-w-[92%] rounded-2xl rounded-bl-md border border-violet/40 bg-violet/[0.06] px-4 py-3.5 shadow-[0_0_40px_-12px_var(--violet)]"
                >
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-violet mb-2"><Sparkles size={12} /> {m('aiLabel')}</div>
                  <p className="text-sm text-white font-medium leading-relaxed mb-3">{m('answer')}</p>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet/15 border border-violet/30 text-[11px] font-bold text-violet"><Link2 size={12} /> {m('source')}</span>
                </motion.div>
              </div>
            </MockShell>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SORULAR — sık sorulanlar: solda başlık, sağda kart kart sorular
// ─────────────────────────────────────────────────────────────────────────────
export const HomeFaq = () => {
  const { t } = useTranslation();
  const list = useList();
  const [open, setOpen] = useState(0);
  return (
    <section id="sss" className="container mx-auto px-6 lg:px-12 py-20 md:py-28 scroll-mt-24">
      <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-24">
          <ChapterMark no="06" word={t('home.marks.faq')} eyebrow={t('home.faq.eyebrow')} />
          <h2 className="text-4xl md:text-[60px] font-display font-black italic tracking-tighter leading-[0.95] text-white">{t('home.faq.title')}</h2>
          <p className="mt-6 text-base md:text-lg text-muted-text font-medium leading-relaxed max-w-sm">{t('home.faq.text')}</p>
          <Link to="/contact" className="group mt-6 inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl border border-white/15 text-white text-[11px] font-black uppercase tracking-[0.2em] hover:border-cyan/60 transition-colors">
            {t('home.faq.cta')} <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
        <div className="space-y-3">
          {list('home.faq.items').map((f, i) => {
            const isOpen = open === i;
            return (
              <ScrollReveal key={f.q} delay={i * 0.04}>
                <div className={`rounded-3xl border backdrop-blur-xl transition-colors duration-300 ${isOpen ? 'border-cyan/40 bg-surface/80' : 'border-border-adaptive bg-surface/40 hover:border-white/20'}`}>
                  <h3>
                    <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="w-full flex items-center gap-4 md:gap-6 p-5 md:p-7 text-left">
                      <span className={`text-[11px] font-black tracking-[0.2em] transition-colors ${isOpen ? 'text-cyan' : 'text-muted-text'}`}>0{i + 1}</span>
                      <span className="flex-1 text-base md:text-xl font-display font-bold text-white">{f.q}</span>
                      <span className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-cyan border-cyan text-pure-black rotate-45' : 'border-border-adaptive text-muted-text'}`}><Plus size={17} /></span>
                    </button>
                  </h3>
                  {/* Cevap DOM'da kalır (arama motorları ve yapay zekâ tarayıcıları okuyabilsin) */}
                  <div className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <p className="overflow-hidden text-[15px] text-muted-text font-medium leading-relaxed">
                      <span className="block px-5 md:px-7 pb-6 md:pb-7 md:pl-[4.25rem] max-w-2xl">{f.a}</span>
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Kapanış — yayındaki form, çağrı ve imza
// ─────────────────────────────────────────────────────────────────────────────
export const FinalCta = () => {
  const { t } = useTranslation();
  return (
    <section id="kapanis" className="relative overflow-hidden border-t border-border-adaptive">
      <div className="absolute inset-0 bg-[linear-gradient(var(--grid-color)_1px,transparent_1px),linear-gradient(90deg,var(--grid-color)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[90vw] max-w-[1100px] h-[500px] bg-cyan/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="container relative z-10 mx-auto px-6 lg:px-12 pt-14 md:pt-20 text-center">
        <Stage3D stage={STAGE.final} className="mx-auto w-full max-w-4xl h-64 sm:h-80 lg:h-[440px] mb-2 md:mb-6" />
        <div className="text-[10px] font-black uppercase tracking-[0.35em] text-cyan mb-5">{t('home.final.eyebrow')}</div>
        <ScrollReveal>
          <h2 className="text-[2.75rem] sm:text-6xl md:text-[96px] font-display font-black italic tracking-tighter leading-[0.92] text-white mb-7">
            {t('home.final.title1')}
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan via-indigo to-violet px-2">{t('home.final.title2')}</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-text font-medium max-w-xl mx-auto mb-10">{t('home.final.text')}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/templates" className="group inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl bg-white text-deep-black text-[11px] font-black uppercase tracking-[0.22em] hover:scale-[1.03] active:scale-[0.98] transition-transform shadow-2xl">
              {t('home.final.cta1')} <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
            <Link to="/contact" className="inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl border border-white/20 bg-surface/20 backdrop-blur-2xl text-white text-[11px] font-black uppercase tracking-[0.22em] hover:border-cyan/60 transition-colors">
              {t('home.final.cta2')}
            </Link>
          </div>
        </ScrollReveal>
      </div>
      {/* İmza: dev, konturlu marka adı */}
      <div aria-hidden className="relative z-10 mt-12 md:mt-20 -mb-[0.16em] text-center select-none overflow-hidden">
        <span className="inline-block text-[25vw] md:text-[19vw] font-display font-black italic tracking-tighter leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_var(--border-adaptive)] bg-clip-text bg-gradient-to-b from-white/20 to-transparent pr-[0.08em]">erpolart</span>
      </div>
    </section>
  );
};
