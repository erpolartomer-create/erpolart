import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValueEvent } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { references } from '../../data/references';
import { ChapterMark } from './HomeSections';
import { STAGE } from './three/objects';

// ─────────────────────────────────────────────────────────────────────────────
// 1) Bir sitenin hikâyesi — sayfa kaydırıldıkça sabit duran sahne beş bölümde değişir:
//    fikir → iskelet → tasarım → kod → yayın
// ─────────────────────────────────────────────────────────────────────────────
const CHAPTERS = 5;
// i. bölümün [başlangıç, bitiş] aralığı (0–1 arası ilerleme)
const range = (i) => [i / CHAPTERS, (i + 1) / CHAPTERS];

const ChapterText = ({ p, i, title, text }) => {
  const [a, b] = range(i);
  const fade = 0.04;
  const opacity = useTransform(
    p,
    [a - fade, a + fade, b - fade, b + fade],
    [i === 0 ? 1 : 0, 1, 1, i === CHAPTERS - 1 ? 1 : 0],
  );
  const y = useTransform(p, [a - fade, a + fade, b - fade, b + fade], [24, 0, 0, i === CHAPTERS - 1 ? 0 : -24]);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col justify-center">
      <div className="text-[64px] md:text-[120px] font-display font-black italic tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-b from-white/25 to-transparent select-none mb-1 md:mb-2">0{i + 1}</div>
      <h3 className="text-3xl md:text-[52px] font-display font-black italic tracking-tighter leading-[0.95] text-white mb-3 md:mb-5">{title}</h3>
      <p className="text-[15px] md:text-lg text-muted-text font-medium leading-relaxed max-w-md">{text}</p>
    </motion.div>
  );
};

const RailStep = ({ p, i }) => {
  const [a, b] = range(i);
  const scaleX = useTransform(p, [a, b], [0, 1], { clamp: true });
  return (
    <span className="relative h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
      <motion.span style={{ scaleX }} className="absolute inset-0 origin-left rounded-full bg-cyan" />
    </span>
  );
};

export const ScrollStory = () => {
  const { t } = useTranslation();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.0005 });
  const stageRef = useRef(null);
  // Laptopun ekranı hikâyedeki ilerlemeye bağlı (fikir … yayın)
  useMotionValueEvent(p, 'change', (v) => {
    if (stageRef.current) stageRef.current.dataset.stageValue = (STAGE.story + Math.min(1, Math.max(0, v)) * (CHAPTERS - 1) * 1.04).toFixed(3);
  });
  const raw = t('home.story.chapters', { returnObjects: true });
  const chapters = Array.isArray(raw) ? raw : [];

  return (
    <section id="hikaye" ref={ref} className="relative border-y border-border-adaptive" style={{ height: `${CHAPTERS * 85}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col">
        <div className="absolute inset-0 bg-[linear-gradient(var(--grid-color)_1px,transparent_1px),linear-gradient(90deg,var(--grid-color)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
        <div className="absolute top-1/2 right-0 w-[60vw] max-w-[800px] aspect-square -translate-y-1/2 translate-x-1/4 bg-indigo/10 rounded-full blur-[160px] pointer-events-none" />

        <div className="container mx-auto px-6 lg:px-12 relative z-10 flex-1 flex flex-col pt-24 md:pt-28 pb-8 md:pb-10">
          <div className="flex items-center justify-between gap-6 mb-4 md:mb-6">
            <div className="text-[10px] font-black uppercase tracking-[0.35em] text-cyan">{t('home.story.eyebrow')}</div>
            <div className="hidden sm:block text-[10px] font-black uppercase tracking-[0.3em] text-muted-text">{t('home.story.hint')}</div>
          </div>

          <div className="flex-1 grid lg:grid-cols-[0.9fr_1.1fr] gap-4 lg:gap-12 items-center min-h-0">
            <div className="relative h-[200px] sm:h-[230px] lg:h-[380px] order-2 lg:order-1">
              {chapters.map((c, i) => <ChapterText key={c.title} p={p} i={i} title={c.title} text={c.text} />)}
            </div>
            {/* Laptopun yuvası — ekranı bölümlerle birlikte değişir */}
            <div ref={stageRef} data-stage3d={STAGE.story} data-object="laptop" data-stage-value={STAGE.story} aria-hidden className="order-1 lg:order-2 w-full h-[34vh] sm:h-[38vh] lg:h-[62vh] pointer-events-none" />
          </div>

          <div className="flex gap-2 mt-4 md:mt-8">
            {chapters.map((c, i) => <RailStep key={c.title} p={p} i={i} />)}
          </div>
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 2) Referanslar — aşağı kaydırdıkça aynı laptopun ekranında projeler değişir
// ─────────────────────────────────────────────────────────────────────────────
const RefLink = ({ item, className, children }) => {
  if (item.url) return <a href={item.url} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
  if (item.to) return <Link to={item.to} className={className}>{children}</Link>;
  return null;
};

export const ReferencesScroll = () => {
  const { t, i18n } = useTranslation();
  const lang = String(i18n.language || 'tr').startsWith('tr') ? 'tr' : 'en';
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const total = references.length;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.0005 });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(total - 1, Math.max(0, Math.floor(v * total))));
  });
  // Listeden bir projeye tıklanınca sayfa o projenin dilimine kayar
  const goTo = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / total) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };
  const item = references[active];

  return (
    <section id="referanslar" ref={ref} className="relative border-y border-border-adaptive" style={{ height: `${total * 60 + 100}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col">
        <div className="absolute top-1/2 right-0 w-[60vw] max-w-[800px] aspect-square -translate-y-1/2 translate-x-1/4 bg-violet/10 rounded-full blur-[160px] pointer-events-none" />

        <div className="container mx-auto px-6 lg:px-12 relative z-10 flex-1 flex flex-col pt-24 md:pt-28 pb-8 md:pb-10 min-h-0">
          <ChapterMark no="05" word={t('home.marks.refs')} color="indigo" className="mb-4 md:mb-6" />

          <div className="flex-1 grid lg:grid-cols-[0.85fr_1.15fr] gap-3 lg:gap-12 items-center min-h-0">
            <div className="order-2 lg:order-1 min-w-0">
              <h2 className="text-[1.7rem] sm:text-4xl lg:text-[52px] font-display font-black italic tracking-tighter leading-[0.95] text-white mb-4 lg:mb-8">
                <span className="block">{t('home.refs.title1')}</span>
                <span className="block w-fit text-transparent bg-clip-text bg-gradient-to-r from-indigo to-violet pr-3 pb-1">{t('home.refs.title2')}</span>
              </h2>

              {/* Masaüstü: tüm projeler listesi */}
              <ol className="hidden lg:block">
                {references.map((r, i) => (
                  <li key={r.name}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={i === active}
                      className={`group w-full flex items-baseline gap-4 py-3 border-t border-border-adaptive text-left transition-opacity duration-300 ${i === active ? 'opacity-100' : 'opacity-40 hover:opacity-80'}`}
                    >
                      <span className={`w-7 text-[11px] font-black tabular-nums tracking-[0.15em] ${i === active ? 'text-indigo' : 'text-muted-text'}`}>{String(i + 1).padStart(2, '0')}</span>
                      <span className={`font-display font-black italic tracking-tight text-white transition-all duration-300 ${i === active ? 'text-3xl' : 'text-xl'}`}>{r.name}</span>
                      <span className="ml-auto text-[10px] font-black uppercase tracking-[0.2em] text-muted-text">{r.sector[lang]}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="hidden lg:flex items-center justify-between gap-6 pt-4 border-t border-border-adaptive">
                <p className="text-sm text-muted-text font-medium">{item.scope[lang]}</p>
                <RefLink item={item} className="group shrink-0 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-white hover:text-indigo transition-colors">
                  {item.url ? t('home.refs.visit') : t('home.refs.detail')}
                  {item.url ? <ExternalLink size={14} /> : <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />}
                </RefLink>
              </div>

              {/* Mobil: yalnızca ekrandaki proje */}
              <div className="lg:hidden relative h-[104px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={item.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }} className="absolute inset-0">
                    <div className="text-[10px] font-black uppercase tracking-[0.25em] text-indigo mb-1.5">{String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {item.sector[lang]}</div>
                    <div className="text-2xl font-display font-black italic tracking-tight text-white leading-tight">{item.name}</div>
                    <p className="text-sm text-muted-text font-medium">{item.scope[lang]}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Laptopun yuvası — ekranında sıradaki proje açılır */}
            <div className="order-1 lg:order-2 relative w-full h-[36vh] sm:h-[40vh] lg:h-[62vh]">
              <div data-stage3d={STAGE.refs} data-object="laptop" data-stage-value={STAGE.refs + active} aria-hidden className="absolute inset-0 pointer-events-none" />
            </div>
          </div>

          <div className="mt-4 md:mt-8 flex items-center gap-6">
            <div className="relative h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
              <motion.div style={{ scaleX: bar }} className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-indigo to-violet" />
            </div>
            <Link to="/projects" className="group shrink-0 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-white hover:text-indigo transition-colors">
              {t('home.refs.all')} <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
