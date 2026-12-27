// 02 Yapay zekâ bölümünün "canlı örnek" konsolu: dört yetenek (asistan, akıllı arama,
// içerik ve çeviri, arka ofis otomasyonu) sırayla çalışırken gösterilir.
// Soldaki listeden seçilir; kendiliğinden ilerler, ziyaretçi bir sekmeye dokunduğunda
// ya da imleç konsolun üzerindeyken durur. "Hareketi azalt" açıksa yazma animasyonu
// ve otomatik geçiş kapalıdır, metinler hemen tam görünür.
// Metinler: home.ai.items (başlık/açıklama) ve home.ai.demo (örnek içerik), TR/EN/DE.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Sparkles, Search, Languages, Workflow, Check, ArrowRight, Pause, Play, CornerDownLeft } from 'lucide-react';

/* eslint-disable react/prop-types */

const STEP_MS = 7000;
const ICONS = [Sparkles, Search, Languages, Workflow];

// Metni harf harf yazar (etkin değilken ya da hareket azaltılmışken hemen tam metin)
const useTyped = (text, run, speed = 22) => {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run || reduced) { setN(run || reduced ? text.length : 0); return undefined; }
    setN(0);
    const id = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(id); return v; } return v + 1; }), speed);
    return () => clearInterval(id);
  }, [text, run, reduced, speed]);
  return { shown: text.slice(0, n), done: n >= text.length };
};

const Caret = () => <span aria-hidden className="inline-block w-[2px] h-[1em] -mb-[2px] ml-0.5 bg-indigo motion-safe:animate-pulse" />;

const appear = (i = 0) => ({ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: i } });

/* 1 — Asistan */
const DemoChat = ({ d }) => {
  const q = useTyped(d.chat.q, true, 26);
  const a = useTyped(d.chat.a, q.done, 16);
  return (
    <div className="flex flex-col gap-3 justify-end h-full">
      <div className="self-end max-w-[85%] rounded-2xl rounded-br-sm bg-white/10 px-4 py-3 text-sm md:text-[15px] text-white font-medium leading-relaxed">
        {q.shown}{!q.done && <Caret />}
      </div>
      {q.done && (
        <motion.div {...appear()} className="self-start flex items-end gap-2.5 max-w-[92%]">
          <span className="shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-indigo to-violet flex items-center justify-center text-pure-white"><Sparkles size={15} /></span>
          <div className="rounded-2xl rounded-bl-sm bg-indigo/15 border border-indigo/30 px-4 py-3 text-sm md:text-[15px] text-white font-medium leading-relaxed">
            {a.shown}{!a.done && <Caret />}
          </div>
        </motion.div>
      )}
    </div>
  );
};

/* 2 — Akıllı arama */
const RESULT_TINTS = ['from-indigo/60 to-cyan/40', 'from-violet/50 to-indigo/40', 'from-cyan/40 to-indigo/30'];
const DemoSearch = ({ d }) => {
  const q = useTyped(d.search.q, true, 30);
  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex items-center gap-3 rounded-xl border border-indigo/40 bg-deep-black/60 px-4 py-3">
        <Search size={16} className="text-indigo shrink-0" />
        <span className="flex-1 text-sm md:text-[15px] text-white font-medium">{q.shown}{!q.done && <Caret />}</span>
        <CornerDownLeft size={14} className="text-muted-text" />
      </div>
      <ul className="flex flex-col gap-2">
        {q.done && d.search.results.map((r, i) => (
          <motion.li key={r.name} {...appear(i * 0.12)} className="flex items-center gap-3 rounded-xl bg-white/[0.04] border border-border-adaptive px-3 py-2.5">
            <span className={`shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br ${RESULT_TINTS[i] || RESULT_TINTS[0]}`} />
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-bold text-white truncate">{r.name}</span>
              <span className="block text-xs text-muted-text truncate">{r.meta}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-sm font-display font-black italic text-indigo">%{r.score}</span>
              <span className="block mt-1 w-14 h-1 rounded-full bg-white/10 overflow-hidden">
                <motion.span initial={{ width: 0 }} animate={{ width: `${r.score}%` }} transition={{ duration: 0.8, delay: 0.2 + i * 0.12 }} className="block h-full bg-indigo" />
              </span>
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
};

// Adım adım açılan listeler için sayaç (hareket azaltılmışsa hepsi hemen açık)
const useStepper = (total, ms) => {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? total : 0);
  useEffect(() => {
    if (reduced) { setN(total); return undefined; }
    setN(0);
    const id = setInterval(() => setN((v) => Math.min(v + 1, total)), ms);
    return () => clearInterval(id);
  }, [total, ms, reduced]);
  return n;
};

/* 3 — İçerik ve çeviri */
const DemoContent = ({ d }) => {
  const outs = d.content.out;
  const step = useStepper(outs.length + 1, 850);
  return (
    <div className="flex flex-col gap-2.5 h-full">
      <div className="rounded-xl border border-border-adaptive bg-white/[0.04] px-4 py-3">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-text">TR</span>
        <p className="mt-1 text-sm md:text-[15px] text-white font-medium">{d.content.src}</p>
      </div>
      {outs.map((o, i) => step > i && (
        <motion.div key={o.lang} {...appear()} className="flex items-start gap-3 rounded-xl border border-indigo/25 bg-indigo/10 px-4 py-3">
          <span className="mt-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-indigo w-6 shrink-0">{o.lang}</span>
          <p className="text-sm text-white font-medium leading-relaxed">{o.text}</p>
        </motion.div>
      ))}
      {step > outs.length && (
        <motion.p {...appear()} className="mt-auto flex items-center gap-2 text-xs font-bold text-muted-text">
          <span className="w-5 h-5 rounded-full bg-indigo text-pure-white flex items-center justify-center"><Check size={11} strokeWidth={3} /></span>
          {d.content.approve}
        </motion.p>
      )}
    </div>
  );
};

/* 4 — Arka ofis otomasyonu */
const DemoAuto = ({ d }) => {
  const n = useStepper(d.auto.length, 900);
  return (
    <ul className="flex flex-col gap-2 h-full">
      {d.auto.map((row, i) => {
        const done = n > i;
        return (
          <li key={row.from} className="flex items-center gap-2.5 md:gap-3 rounded-xl border border-border-adaptive bg-white/[0.04] px-3 py-2.5">
            <span className="hidden sm:block shrink-0 w-8 h-8 rounded-lg bg-white/10" />
            <span className="w-[36%] min-w-0 text-[13px] md:text-sm font-bold text-white leading-snug">{row.from}</span>
            <ArrowRight size={14} className={`shrink-0 transition-colors duration-500 ${done ? 'text-indigo' : 'text-white/20'}`} />
            <span className={`flex-1 min-w-0 flex items-center gap-2 text-[13px] md:text-sm font-medium leading-snug transition-colors duration-500 ${done ? 'text-white' : 'text-white/25'}`}>
              <span className={`shrink-0 w-4 h-4 rounded-full flex items-center justify-center transition-colors duration-500 ${done ? 'bg-indigo text-pure-white' : 'bg-white/10'}`}>{done && <Check size={9} strokeWidth={3} />}</span>
              <span>{row.action}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
};

const DEMOS = [DemoChat, DemoSearch, DemoContent, DemoAuto];

const AiConsole = () => {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const items = t('home.ai.items', { returnObjects: true });
  const d = t('home.ai.demo', { returnObjects: true });
  const list = Array.isArray(items) ? items : [];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // ziyaretçi bir sekme seçti ya da durdurdu
  const [hover, setHover] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const auto = !reduced && !paused && !hover && inView;

  // Telefonda sekmeler yatay şerittir: seçili sekmeyi görünür alana kaydır (sayfayı kaydırmadan)
  const stripRef = useRef(null);
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || strip.scrollWidth <= strip.clientWidth) return;
    const tab = strip.querySelector(`#ai-tab-${active}`);
    if (tab) strip.scrollTo({ left: tab.offsetLeft - 24, behavior: reduced ? 'auto' : 'smooth' });
  }, [active, reduced]);

  useEffect(() => {
    if (!auto || !list.length) return undefined;
    const id = setTimeout(() => setActive((a) => (a + 1) % list.length), STEP_MS);
    return () => clearTimeout(id);
  }, [auto, active, list.length]);

  if (!list.length || !d || typeof d !== 'object') return null;
  const Demo = DEMOS[active] || DemoChat;

  const onKey = (e) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = (active + dir + list.length) % list.length;
    setActive(next);
    setPaused(true);
    ref.current?.querySelector(`#ai-tab-${next}`)?.focus();
  };

  return (
    <div ref={ref} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className="grid lg:grid-cols-[0.85fr_1.15fr] gap-3 md:gap-4">
      {/* Yetenekler (telefonda yatay kaydırılan sekmeler) */}
      <div ref={stripRef} role="tablist" aria-orientation="vertical" aria-label={t('home.marks.ai')} onKeyDown={onKey} className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible -mx-6 px-6 lg:mx-0 lg:px-0 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {list.map((item, i) => {
          const on = active === i;
          const Icon = ICONS[i] || Sparkles;
          return (
            <button
              key={item.title}
              id={`ai-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="ai-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => { setActive(i); setPaused(true); }}
              className={`group relative snap-start shrink-0 w-[78%] sm:w-[46%] lg:w-full text-left rounded-2xl border p-4 md:p-5 overflow-hidden transition-colors duration-300 ${on ? 'border-indigo/50 bg-indigo/10' : 'border-border-adaptive bg-surface/60 hover:border-white/20'}`}
            >
              <span className="flex items-center gap-3">
                <span className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${on ? 'bg-indigo text-pure-white' : 'bg-white/[0.06] text-muted-text group-hover:text-white'}`}><Icon size={17} /></span>
                <h3 className={`text-base md:text-lg font-display font-black italic tracking-tight leading-tight transition-colors ${on ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>{item.title}</h3>
              </span>
              {/* Açıklama: masaüstünde yalnızca seçili sekmede açılır; DOM'da her zaman durur */}
              <span className={`block overflow-hidden transition-[max-height,opacity,margin] duration-500 max-h-40 opacity-100 mt-2.5 ${on ? '' : 'lg:max-h-0 lg:opacity-0 lg:mt-0'}`}>
                <span className="block text-sm text-muted-text font-medium leading-relaxed">{item.text}</span>
              </span>
              {/* Otomatik geçiş süresi */}
              {on && auto && (
                <motion.span key={`bar-${active}`} aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: STEP_MS / 1000, ease: 'linear' }} className="absolute left-0 bottom-0 h-0.5 w-full origin-left bg-indigo" />
              )}
            </button>
          );
        })}
      </div>

      {/* Canlı örnek */}
      <div id="ai-panel" role="tabpanel" aria-labelledby={`ai-tab-${active}`} className="relative rounded-3xl border border-border-adaptive bg-surface/70 backdrop-blur-xl overflow-hidden flex flex-col min-h-[380px] md:min-h-[400px]">
        <span aria-hidden className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo/20 blur-3xl" />
        <div className="relative flex items-center justify-between gap-3 px-4 md:px-5 py-3 border-b border-border-adaptive">
          <span className="flex items-center gap-2.5 min-w-0 text-[10px] md:text-[11px] font-black uppercase tracking-[0.22em] text-muted-text">
            <span className="relative flex w-2 h-2 shrink-0">
              <span className="absolute inset-0 rounded-full bg-indigo motion-safe:animate-ping opacity-70" />
              <span className="relative w-2 h-2 rounded-full bg-indigo" />
            </span>
            <span className="truncate">{d.label} · {list[active]?.title}</span>
          </span>
          {!reduced && (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? d.play : d.pause} title={paused ? d.play : d.pause} className="shrink-0 w-8 h-8 rounded-full border border-border-adaptive flex items-center justify-center text-muted-text hover:text-white hover:border-white/30 transition-colors">
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
          )}
        </div>
        <div className="relative flex-1 p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="h-full">
              <Demo d={d} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="relative flex flex-wrap items-center justify-between gap-2 px-4 md:px-5 py-3 border-t border-border-adaptive text-[11px] md:text-xs text-muted-text font-medium">
          <span>{t('home.ai.note')}</span>
          <span className="font-black uppercase tracking-[0.18em] text-indigo">{t('home.ai.live')}</span>
        </div>
      </div>
    </div>
  );
};

export default AiConsole;
