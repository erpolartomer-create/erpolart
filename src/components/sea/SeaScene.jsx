import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { REST, SCENES, SHORT } from './scene';
import { WORK_HOSTS } from './works';
import copy from '../../locales/homeSea';
import { LOCALES } from '../../lib/locale';

/* eslint-disable react/prop-types, react/no-unknown-property */

// İç sayfaların açılışındaki deniz. Önce boş denizin fotoğrafı görünür (ilk boya hızlı kalır), 3B sahne
// ayrı dosya olarak iner ve ekranlar sudan yükselir. WebGL yoksa `still` görseli gösterilir.
//   page: scene.js → SCENES anahtarı · w: öndeki iş (projeler) · onEngine: ses gibi işler için motor
const SeaScene = ({ page, w, still, onEngine }) => {
  const { i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const canvas = useRef(null); const aim = useRef(null); const front = useRef(w); const ready = useRef(onEngine);
  const [mode, setMode] = useState('wait');
  const { poster } = SCENES[page];

  useEffect(() => { front.current = w; aim.current?.(); }, [w]);

  useEffect(() => {
    const el = canvas.current; let engine; let gone = false;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = () => window.innerWidth < 900 || window.innerWidth < window.innerHeight * 0.95;
    const pose = () => {
      const out = { ...REST, site: 0, ...SCENES[page][isNarrow() ? 'narrow' : 'wide'] };
      if (front.current !== undefined) out.w = front.current;
      if (window.innerHeight <= 760 && isNarrow()) { out.vw *= SHORT.vw; out.vh *= SHORT.vh; out.sy += SHORT.sy; }
      return out;
    };
    aim.current = () => engine?.setTarget(pose());
    const onScroll = () => engine?.sleep(window.scrollY > window.innerHeight * 1.02);
    const onResize = () => { engine?.resize(); aim.current(); };
    const onMove = (e) => { if (window.scrollY < window.innerHeight) engine?.move(e.clientX, e.clientY + window.scrollY); };
    const onDown = (e) => { if (window.scrollY < window.innerHeight && !e.target.closest('a,button,label,input,textarea,dialog')) engine?.tap(e.clientX, e.clientY + window.scrollY); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    import('./SeaWorld').then(({ SeaWorld }) => {
      if (gone) return;
      engine = new SeaWorld(el, {
        copy: copy[locale].preview, calm, small: isNarrow() || (navigator.hardwareConcurrency || 8) <= 4,
        hosts: WORK_HOSTS, start: pose(), need: SCENES[page].need, onReady: () => setMode('on'),
      });
      onScroll(); ready.current?.(engine);
    }).catch((err) => {
      console.warn('3B sahne açılamadı:', err);
      if (!gone) setMode('off');
    });
    return () => {
      gone = true; aim.current = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      ready.current?.(null); engine?.dispose();
    };
  }, [page, locale]);

  return (
    <div className="sp-sea" data-mode={mode} data-scene={page} aria-hidden="true">
      <picture>
        <source media="(max-width: 899px)" srcSet={`/deniz/ilk-${poster}-m.webp`} />
        <img src={`/deniz/ilk-${poster}.webp`} alt="" width="1600" height="1000" fetchpriority="high" />
      </picture>
      <canvas ref={canvas} />
      {mode === 'off' && still && <img className="sp-still" src={still} alt="" />}
      <i />
    </div>
  );
};

export default SeaScene;
