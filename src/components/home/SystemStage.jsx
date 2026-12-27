// 01 Yazılım bölümünün sahnesi: "bir web sitesinden fazlası" iddiasını gösterir.
//
// Ziyaretçinin gördüğü sayfa en üstteki levhadır. Bölüm ekrana girdikçe levhalar
// birbirinden ayrılır ve altındaki sistem görünür: yapay zekâ, altyapı, panel. Gece gelen
// tek bir talep bu katmanlardan aşağı iner; sırası gelen levhanın içi bir kart olarak
// yığından çıkıp ziyaretçiye döner.
//
// Kendiliğinden ilerler; adım seçilince ya da durdur düğmesiyle durur. "Hareketi azalt"
// açıksa ilerlemez ve dönüşler kapalıdır. Metinler: src/locales/homeSystem.js (TR/EN/DE).
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Check, Lock, Moon, MousePointer2, Pause, Play, Sparkles, Sun } from 'lucide-react';

/* eslint-disable react/prop-types */

const STEP_MS = 5600;
const EASE = [0.16, 1, 0.3, 1];
// Sıra, homeSystem.js → sectors ile aynıdır
const SECTOR_IMAGES = ['villa', 'restaurant', 'clinic', 'product'].map((id) => `/ai-ads/sector/${id}-poster.webp`);

// Levhaların izometrik duruşu; çıkan kart da aynı açıdan başlar
const TILT = { rotateX: 58, rotateZ: -40 };
const PLATE = 'rotateX(58deg) rotateZ(-40deg)';
const GAP_CLOSED = 16;
const GAP_OPEN = 92;

// ─── Levhalar ────────────────────────────────────────────────────────────────
const SitePlate = ({ sector }) => (
  <>
    {SECTOR_IMAGES.map((src, i) => (
      <img key={src} src={src} alt="" width="1280" height="720" loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === sector ? 'opacity-100' : 'opacity-0'}`} />
    ))}
    <span className="absolute inset-0 bg-gradient-to-tr from-black/40 to-transparent" />
  </>
);

const NODES = [[60, 45], [60, 105], [60, 165], [165, 30], [165, 80], [165, 130], [165, 180], [270, 75], [270, 135]];
const LINKS = NODES.slice(0, 3).flatMap((a) => NODES.slice(3, 7).map((b) => [a, b])).concat(NODES.slice(3, 7).flatMap((a) => NODES.slice(7).map((b) => [a, b])));
const AiPlate = () => (
  <svg viewBox="0 0 330 210" aria-hidden className="absolute inset-0 w-full h-full text-indigo">
    {LINKS.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="currentColor" strokeOpacity=".45" strokeWidth="1.2" />)}
    {NODES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="currentColor" />)}
  </svg>
);

const HELD = new Set([22, 23, 24, 25, 26]);
const TAKEN = new Set([2, 3, 9, 10, 16, 20, 29, 33]);
const EnginePlate = () => (
  <span className="absolute inset-4 grid grid-cols-7 grid-rows-5 gap-1.5">
    {Array.from({ length: 35 }, (_, i) => <span key={i} className={`rounded-[5px] ${HELD.has(i) ? 'bg-cyan' : TAKEN.has(i) ? 'bg-cyan/25' : 'bg-white/10'}`} />)}
  </span>
);

const BARS = [34, 48, 40, 62, 56, 78, 70, 96];
const PanelPlate = () => (
  <span className="absolute inset-4 flex gap-3">
    <span className="w-9 rounded-lg bg-white/10" />
    <span className="flex-1 flex flex-col gap-3">
      <span className="grid grid-cols-3 gap-2 h-10">{[0, 1, 2].map((i) => <span key={i} className={`rounded-lg ${i ? 'bg-white/10' : 'bg-cyan/70'}`} />)}</span>
      <span className="flex-1 flex items-end gap-1.5">{BARS.map((h) => <span key={h} className="flex-1 rounded-t bg-gradient-to-t from-indigo to-cyan" style={{ height: `${h}%` }} />)}</span>
    </span>
  </span>
);

const PLATES = [SitePlate, AiPlate, EnginePlate, PanelPlate];

// Levhanın ekrandaki köşeleri (330×236'lık levha TILT açısındayken, merkeze göre px)
const CORNER = { left: [-196, 8], right: [196, -8], front: [-50, 99] };

// Tek levha ve onu alttakine bağlayan hatlar. Alttaki levhalar önce çizilir; talep ön
// köşedeki ışık hattından aşağı iner, yan köşelerdeki çizgiler yalnızca iskelettir.
const Layer = ({ i, gap, active, sector, label, flow }) => {
  const y = useTransform(gap, (g) => (i - 1.5) * g);
  const Plate = PLATES[i];
  const on = active === i;
  const passed = active > i;
  const glow = i === 1 ? 'var(--indigo)' : 'var(--cyan)';
  const last = i === PLATES.length - 1;
  const at = ([x, top]) => ({ left: `calc(50% + ${x}px)`, top: `calc(50% + ${top}px)`, height: gap });
  return (
    <motion.div style={{ y }} className="absolute inset-0">
      {!last && <motion.span style={at(CORNER.left)} className="absolute w-px bg-white/20" />}
      {!last && <motion.span style={at(CORNER.right)} className="absolute w-px bg-white/20" />}
      <div
        className="absolute inset-0 rounded-2xl border overflow-hidden bg-surface transition-[border-color,box-shadow,filter] duration-700"
        style={{
          transform: PLATE,
          borderColor: on ? glow : 'color-mix(in srgb, var(--white) 18%, transparent)',
          // Kalınlık: gölge, levhanın düzleminde ekranın aşağısına bakan yönde yığılır
          boxShadow: `${[1, 2, 3, 4, 5, 6].map((n) => `${-n * 0.64}px ${n * 0.77}px 0 color-mix(in srgb, ${on ? glow : 'var(--white)'} ${on ? 55 : 14}%, var(--surface))`).join(', ')}, 0 0 ${on ? 70 : 0}px color-mix(in srgb, ${glow} ${on ? 45 : 0}%, transparent)`,
          filter: on ? 'none' : 'brightness(var(--stage-dim))',
        }}
      >
        <span className="absolute inset-x-0 top-0 bottom-9 overflow-hidden"><Plate sector={sector} /></span>
        <span className={`absolute inset-x-0 bottom-0 h-9 pl-9 pr-5 flex items-center text-[17px] font-display font-bold tracking-tight border-t border-white/10 transition-colors duration-700 ${on ? (i === 1 ? 'bg-indigo text-pure-white' : 'bg-cyan text-pure-black') : 'bg-surface text-white'}`}>{label}</span>
      </div>
      {!last && (
        <motion.span style={at(CORNER.front)} className="absolute w-[3px] -ml-px rounded-full bg-white/20">
          <span className={`absolute inset-0 rounded-full origin-top bg-cyan shadow-[0_0_14px_var(--cyan)] transition-transform duration-700 ${passed ? 'scale-y-100' : 'scale-y-0'}`} />
          {flow && active === i + 1 && (
            <motion.span animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.3, repeat: Infinity, ease: 'easeIn' }} className="absolute left-1/2 -ml-[5px] -mt-[5px] w-2.5 h-2.5 rounded-full bg-pure-white shadow-[0_0_18px_5px_var(--cyan)]" />
          )}
        </motion.span>
      )}
    </motion.div>
  );
};

// ─── Yığından çıkan kartlar ──────────────────────────────────────────────────
const rise = (delay) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay, ease: 'easeOut' } });

const SiteCard = ({ s, d, sector }) => (
  <div className="relative h-full flex flex-col">
    <div className="flex items-center gap-2 px-4 py-3">
      {[0, 1, 2].map((i) => <span key={i} className="w-2 h-2 rounded-full bg-white/20" />)}
      <span className="ml-2 flex-1 flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1 text-[11px] font-medium text-muted-text"><Lock size={10} /> {d.address}</span>
    </div>
    <div className="relative flex-1 overflow-hidden">
      <motion.img src={SECTOR_IMAGES[sector]} alt="" width="1280" height="720" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 5, ease: 'easeOut' }} className="absolute inset-0 w-full h-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <div className="absolute inset-x-5 bottom-5">
        <p className="text-2xl font-display font-black italic tracking-tight leading-[1.05] text-pure-white max-w-[13ch]">{s.site.title}</p>
        <span className="relative mt-4 inline-flex rounded-full bg-pure-white text-pure-black px-5 py-2.5 text-xs font-bold">
          {s.site.cta}
          <motion.span aria-hidden initial={{ opacity: 0, x: 90, y: 40 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 1.3, delay: 1, ease: EASE }} className="absolute -right-1 -bottom-3 text-pure-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"><MousePointer2 size={20} fill="currentColor" /></motion.span>
        </span>
      </div>
    </div>
  </div>
);

const AiCard = ({ s, d }) => (
  <div className="h-full flex flex-col p-4 sm:p-5 text-[13px] sm:text-sm xl:text-[15px] leading-snug sm:leading-relaxed xl:leading-relaxed font-medium">
    <p className="flex items-center gap-2 text-xs font-bold text-white"><span className="w-6 h-6 rounded-full bg-indigo text-pure-white flex items-center justify-center"><Sparkles size={12} /></span>{d.assistant}<span className="ml-auto flex items-center gap-1.5 font-medium text-muted-text"><span className="w-1.5 h-1.5 rounded-full bg-cyan" />{d.connected}</span></p>
    <motion.p {...rise(0.4)} className="mt-auto self-end max-w-[90%] rounded-2xl rounded-br-md bg-white/10 px-3.5 sm:px-4 py-2.5 text-white">{s.q}</motion.p>
    <ul className="my-2.5 sm:my-3 flex flex-wrap gap-x-4 gap-y-1">
      {s.trace.map((line, i) => (
        <motion.li key={line} {...rise(1.1 + i * 0.5)} className="flex items-center gap-1.5 text-xs text-muted-text"><Check size={12} className="text-indigo" /> {line}</motion.li>
      ))}
    </ul>
    <motion.p {...rise(2.2)} className="self-start max-w-[96%] rounded-2xl rounded-bl-md bg-indigo text-pure-white px-3.5 sm:px-4 py-2.5 sm:py-3">{s.a}</motion.p>
  </div>
);

const DoneCard = ({ s }) => (
  <div className="h-full flex flex-col p-5">
    <p className="text-xs font-bold text-muted-text">{s.done.title}</p>
    <p className="mt-2 text-2xl font-display font-black italic tracking-tight leading-tight text-white">{s.done.main}</p>
    <p className="mt-1 text-[13px] font-medium text-muted-text">{s.done.meta}</p>
    <p className="mt-4 pt-4 border-t border-dashed border-white/15 text-2xl lg:text-3xl font-display font-black italic text-cyan">{s.done.total}</p>
    <ul className="mt-auto flex flex-col gap-2.5">
      {s.done.checks.map((line, i) => (
        <li key={line} className="flex items-center gap-3 text-[13px] font-semibold text-white">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.7 + i * 0.7 }} className="shrink-0 w-5 h-5 rounded-full bg-cyan text-pure-black flex items-center justify-center"><Check size={12} strokeWidth={3} /></motion.span>
          <motion.span initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 + i * 0.7 }}>{line}</motion.span>
        </li>
      ))}
    </ul>
  </div>
);

const PanelCard = ({ s, d }) => (
  <div className="h-full flex flex-col p-5">
    <p className="flex items-center gap-2 text-xs font-bold text-muted-text"><Sun size={14} className="text-cyan" /> {d.morning}</p>
    <p className="mt-2 text-xl font-display font-black italic tracking-tight leading-tight text-white">{s.panel.title}</p>
    <ul className="mt-auto flex flex-col">
      {s.panel.rows.map(([who, when, what], i) => (
        <motion.li key={who} {...rise(i ? 0.2 : 0.9)} className={`flex items-center justify-between gap-3 py-3 ${i ? 'border-t border-white/10' : 'relative -mx-2.5 px-2.5 rounded-xl bg-cyan/12'}`}>
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-[13px] font-bold text-white">{who}{i === 0 && <span className="rounded-full bg-cyan text-pure-black px-1.5 text-[10px] font-bold">{d.fresh}</span>}</span>
            <span className="block text-xs font-medium text-muted-text">{when}</span>
          </span>
          <span className="shrink-0 text-[13px] font-bold text-white tabular-nums">{what}</span>
        </motion.li>
      ))}
    </ul>
  </div>
);

const CARDS = [SiteCard, AiCard, DoneCard, PanelCard];

// ─── Sahne ───────────────────────────────────────────────────────────────────
const SystemStage = () => {
  const { t } = useTranslation();
  const d = t('home.build.system', { returnObjects: true });
  const reduced = useReducedMotion();
  const [sector, setSector] = useState(0);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [wide, setWide] = useState(true);
  const ref = useRef(null);
  const stageRef = useRef(null);
  const inView = useInView(stageRef, { amount: 0.35 });
  const auto = inView && !paused && !reduced;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Bölüm ekrana girdikçe levhalar ayrılır
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start 0.85', 'center 0.55'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const gap = useTransform(smooth, (p) => (reduced ? GAP_OPEN : GAP_CLOSED + Math.min(1, Math.max(0, p)) * (GAP_OPEN - GAP_CLOSED)));

  useEffect(() => {
    if (!auto) return undefined;
    const id = setTimeout(() => setActive((a) => (a + 1) % PLATES.length), STEP_MS);
    return () => clearTimeout(id);
  }, [auto, active, sector]);

  if (!Array.isArray(d?.sectors)) return null;
  const s = d.sectors[sector];
  const Card = CARDS[active];

  const pickStep = (i) => { setActive(i); setPaused(true); };
  const pickSector = (i) => { setSector(i); setActive(0); setPaused(false); };
  const onKey = (e) => {
    const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + PLATES.length) % PLATES.length;
    pickStep(next);
    ref.current?.querySelector(`#sys-tab-${next}`)?.focus();
  };

  // Kart, kendi levhasının durduğu yerden ve açıdan çıkar
  const from = reduced
    ? { opacity: 0 }
    : { opacity: 0, x: wide ? 350 : 0, y: wide ? (active - 1.5) * GAP_OPEN : -170, scale: wide ? 0.9 : 0.6, ...TILT };
  const flat = { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, rotateZ: 0 };

  return (
    <div ref={ref} className="relative rounded-[1.75rem] md:rounded-[2rem] border border-white/10 bg-deep-black/85 overflow-hidden">
      {/* Sektör seçimi */}
      <div className="flex items-center gap-3 lg:gap-4 border-b border-white/10 pr-4 lg:px-8 py-3 lg:py-4">
        <span id="sys-pick" className="hidden md:block shrink-0 pl-5 lg:pl-0 text-sm font-semibold text-muted-text">{d.pick}</span>
        <div role="group" aria-labelledby="sys-pick" className="flex-1 min-w-0 flex gap-1.5 overflow-x-auto pl-4 md:pl-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {d.sectors.map((item, i) => (
            <button key={item.name} type="button" aria-pressed={sector === i} onClick={() => pickSector(i)} className={`shrink-0 rounded-full px-4 py-2.5 text-[13px] font-bold transition-colors ${sector === i ? 'bg-white text-deep-black' : 'text-muted-text hover:text-white hover:bg-white/[0.07]'}`}>
              {item.name}
            </button>
          ))}
        </div>
        {!reduced && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? d.play : d.pause} title={paused ? d.play : d.pause} className="flex shrink-0 w-10 h-10 rounded-full border border-white/15 items-center justify-center text-muted-text hover:text-white hover:border-white/40 transition-colors">
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-[300px_1fr] xl:grid-cols-[360px_1fr]">
        {/* Adımlar: masaüstünde liste, telefonda dört saatlik şerit */}
        <div className="order-2 lg:order-1 px-5 lg:px-6 xl:px-8 pb-6 lg:py-8 lg:border-r border-white/10 flex flex-col justify-center">
          <div role="tablist" aria-label={d.stepsLabel} onKeyDown={onKey} className="grid grid-cols-4 lg:grid-cols-1 gap-2 lg:gap-0">
            {d.steps.map((step, i) => {
              const on = active === i;
              const Icon = i === d.steps.length - 1 ? Sun : Moon;
              return (
                <button key={step.title} id={`sys-tab-${i}`} type="button" role="tab" aria-selected={on} aria-controls="sys-panel" aria-label={`${step.time} ${step.title}`} tabIndex={on ? 0 : -1} onClick={() => pickStep(i)} className="group relative text-left pt-3 pb-1 lg:py-5 lg:pl-6">
                  {/* İlerleme çizgisi: telefonda üstte yatay, masaüstünde solda dikey */}
                  <span aria-hidden className="absolute left-0 top-0 w-full h-0.5 lg:w-0.5 lg:h-full bg-white/12 overflow-hidden">
                    {on && auto
                      ? <motion.span key={`${sector}-${active}-${wide}`} initial={wide ? { scaleY: 0 } : { scaleX: 0 }} animate={wide ? { scaleY: 1 } : { scaleX: 1 }} transition={{ duration: STEP_MS / 1000, ease: 'linear' }} className="absolute inset-0 origin-top-left bg-cyan" />
                      : <span className={`absolute inset-0 bg-cyan transition-opacity duration-500 ${on ? 'opacity-100' : active > i ? 'opacity-45' : 'opacity-0'}`} />}
                  </span>
                  <span className={`flex items-center gap-2 text-[13px] font-bold tabular-nums transition-colors ${on ? 'text-cyan' : 'text-muted-text'}`}><Icon size={13} aria-hidden /> {step.time}</span>
                  <span className={`hidden lg:block mt-1 text-xl xl:text-2xl font-display font-black italic tracking-tight leading-tight transition-colors ${on ? 'text-white' : 'text-muted-text group-hover:text-white'}`}>{step.title}</span>
                  <span className={`hidden lg:grid transition-[grid-template-rows,opacity] duration-500 ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <span className="overflow-hidden"><span className="block pt-2 text-[15px] leading-relaxed font-medium text-muted-text">{step.text}</span></span>
                  </span>
                </button>
              );
            })}
          </div>
          {/* Telefonda etkin adımın metni; dördü üst üste durur, yükseklik değişmez */}
          <div className="lg:hidden grid mt-4">
            {d.steps.map((step, i) => (
              <div key={step.title} aria-hidden={active !== i} className={`[grid-area:1/1] transition-opacity duration-300 ${active === i ? 'opacity-100' : 'opacity-0'}`}>
                <p className="text-2xl font-display font-black italic tracking-tight text-white">{step.title}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed font-medium text-muted-text">{step.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Katmanlar */}
        <div ref={stageRef} className="order-1 lg:order-2 relative h-[520px] lg:h-[580px] overflow-hidden">
          <span aria-hidden className={`absolute inset-0 transition-opacity duration-1000 bg-[radial-gradient(60%_55%_at_66%_50%,color-mix(in_srgb,var(--indigo)_24%,transparent),transparent)] ${active === 3 ? 'opacity-0' : 'opacity-100'}`} />
          <span aria-hidden className={`absolute inset-0 transition-opacity duration-1000 bg-[radial-gradient(70%_60%_at_66%_60%,color-mix(in_srgb,var(--cyan)_26%,transparent),transparent)] ${active === 3 ? 'opacity-100' : 'opacity-0'}`} />

          {/* Telefonda kart yığının altını örter: yığın yukarı kayar, sırası gelen levha görünür kalır */}
          <div aria-hidden style={wide ? undefined : { translate: `0 ${active * -46}px` }} className="transition-[translate] duration-700 ease-out absolute left-1/2 top-[142px] lg:left-[74%] xl:left-[70%] lg:top-1/2 w-0 h-0 scale-[0.54] lg:scale-[0.72] xl:scale-100">
            <div className="absolute -left-[165px] -top-[118px] w-[330px] h-[236px]">
              {[3, 2, 1, 0].map((i) => <Layer key={i} i={i} gap={gap} active={active} sector={sector} label={d.layers[i]} flow={!reduced && inView} />)}
            </div>
          </div>

          <div id="sys-panel" role="tabpanel" aria-labelledby={`sys-tab-${active}`} className="absolute inset-x-5 bottom-5 h-[300px] lg:inset-x-auto lg:left-5 xl:left-10 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:w-[290px] xl:w-[330px] lg:h-[370px]">
            <MotionConfig reducedMotion="user">
            <AnimatePresence initial={false}>
              <motion.div
                key={`${sector}-${active}`}
                initial={from}
                animate={flat}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
                transition={{ duration: reduced ? 0.2 : 0.95, ease: EASE, opacity: { duration: 0.35 } }}
                className={`absolute inset-0 rounded-3xl border bg-surface overflow-hidden shadow-[0_40px_90px_-30px_var(--stage-shadow)] ${active === 1 ? 'border-indigo/50' : 'border-white/15'}`}
              >
                <Card s={s} d={d} sector={sector} />
              </motion.div>
            </AnimatePresence>
            </MotionConfig>
          </div>
        </div>
      </div>

      <p className="border-t border-white/10 px-5 lg:px-8 py-3.5 text-xs font-medium text-muted-text">{d.note}</p>
    </div>
  );
};

export default SystemStage;
