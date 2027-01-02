import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { REST, SHORT, VEIL, stage } from './scene';
import { REEL_UP } from '../aiads/media';
import { WORK_HOSTS } from './works';
import copy from '../../locales/homeSea';
import { LOCALES } from '../../lib/locale';

/* eslint-disable react/prop-types, react/no-unknown-property */

// İç sayfaların sahnesi: ana sayfadaki gibi tek bir deniz sayfanın başından sonuna arkada kalır,
// kaydırdıkça saat ilerler ve o bölümün nesnesi sudan yükselir. Tablo: scene.js → stage().
//   children: ({ mode, beat }) => bölümler. Her bölüm data-act taşır; adları tabloyla aynıdır.
//     data-n="3"      sabitlenen bölümde kaç adım var → beat[bölüm] = 0, 1, 2
//     data-veil       yazının arkasındaki gölge: side (varsayılan) | right | low | wash | full
//     data-peek       telefonda bölümün başında deniz açık kalır, sonra gölge kapanır
//   live(out, engine, y): sayfanın seçimlerini (sayfa sayısı, paket, hizmet) sahneye işler
//   portrait: sudan çıkan fotoğrafın adresi (hakkımızda)
//   onEngine: motor hazır olunca verilir, sayfadan çıkınca null
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);

const SeaStage = ({ id, portrait, live, onEngine, children }) => {
  const { i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const root = useRef(null); const canvas = useRef(null); const poke = useRef(null);
  const on = useRef({}); on.current = { live, onEngine };
  const [mode, setMode] = useState('wait'); // wait | on | off (WebGL yok)
  const [beat, setBeat] = useState({});
  const scene = useMemo(() => stage(id, locale), [id, locale]);

  // Seçim değişince sahne kaydırma beklemeden güncellenir
  useEffect(() => { poke.current?.(); });

  useEffect(() => {
    const el = root.current; const page = el.closest('.dz-page'); const html = document.documentElement;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = () => window.innerWidth < 900 || window.innerWidth < window.innerHeight * 0.95;
    let engine; let gone = false; let track = []; let box = {}; let bottom = 0;
    // Perde rengi ve sahnenin kayması yalnızca onları kullanan öğelere yazılır. Sayfanın köküne yazıldığında
    // her karede bütün sayfanın stili yeniden hesaplanıyordu (telefonda kare süresinin çoğu).
    const tinted = [el.querySelector(':scope > .dz-veil'), page.querySelector('.dz-bar')].filter(Boolean);
    const moved = [...el.querySelectorAll(':scope > .dz-first, :scope > .dz-canvas, :scope > .dz-veil')];
    let tint = ''; let shift = '';
    // Gölgenin biçimi de doğrudan öğeye yazılır: React durumu olduğunda her bölüm sınırında bütün sayfa yeniden çiziliyordu
    const veilEl = el.querySelector(':scope > .dz-veil'); let shadeNow = '';

    const measure = () => {
      const vh = window.innerHeight; box = {};
      el.querySelectorAll('[data-act]').forEach((s) => {
        const r = s.getBoundingClientRect();
        box[s.dataset.act] = { top: r.top + window.scrollY, h: r.height, run: Math.max(0, r.height - vh), el: s, pin: !s.classList.contains('dz-flow'), n: Number(s.dataset.n) || 0 };
      });
      bottom = el.getBoundingClientRect().bottom + window.scrollY;
      let state = { ...REST }; let last = -1e6;
      track = scene[isNarrow() ? 'narrow' : 'wide'].filter(([k]) => box[k]).map(([k, at, v]) => {
        const b = box[k]; state = { ...state, ...v };
        const px = at === 'in' ? b.top - vh * 0.3 : at === 'out' ? b.top + b.h - vh * 0.9 : b.top + at * b.run;
        last = Math.max(last + 1, px); return { px: last, state };
      });
    };

    const read = () => {
      const y = window.scrollY; const vh = window.innerHeight; const slim = isNarrow();
      let i = 0; while (i < track.length - 2 && y >= track[i + 1].px) i += 1;
      const a = track[i]; const b = track[i + 1] || a;
      const raw = clamp((y - a.px) / Math.max(1, b.px - a.px)); const t = calm ? Math.round(raw) : ease(raw);
      const out = {}; Object.keys(REST).forEach((k) => { out[k] = a.state[k] + (b.state[k] - a.state[k]) * t; });
      out.n = (raw < 0.5 ? a : b).state.n; // yazılar yarı yolda değişir
      if (vh <= 760 && slim) { out.vw *= SHORT.vw; out.vh *= SHORT.vh; out.sy += SHORT.sy; }
      on.current.live?.(out, engine, slim, y);
      engine?.setTarget(out);
      const v = Math.min(4, Math.max(0, Math.floor(out.sky))); const m = out.sky - v;
      const rgb = VEIL[v].map((c, j) => Math.round(c + (VEIL[v + 1][j] - c) * m)).join(' ');
      if (rgb !== tint) { tint = rgb; tinted.forEach((n) => n.style.setProperty('--veil', rgb)); }
      // Son bölümden sonra sahne sayfayla birlikte yukarı kayar
      const over = Math.max(0, y + vh - bottom); const px = `${-Math.round(over)}px`;
      if (px !== shift) { shift = px; moved.forEach((n) => n.style.setProperty('--over', px)); }
      if (engine) engine.away = over > vh * 1.02;

      // Perdeyi ekranın ortasındaki bölüm belirler; ama bir metin bölümü ekranın beşte birinden fazlasını kaplıyorsa
      // önce o gelir. Yalnızca ortaya bakılırken metin bölümü girerken ve çıkarken yazıları perdesiz kalıyor,
      // parlak göğün ya da arkadan geçen 3B ekranların üstünde okunmuyordu (sayfa sonundaki sorular da öyle).
      const mid = y + vh * 0.5; let own = null; let flow = null; const next = {};
      Object.entries(box).forEach(([k, s]) => {
        const here = mid >= s.top && mid < s.top + s.h;
        if (here) own = s;
        if (!s.pin && (here || !flow) && y + vh * 0.8 > s.top && y + vh * 0.2 < s.top + s.h) flow = s;
        if (s.n) next[k] = Math.min(s.n - 1, Math.floor(clamp((y - s.top) / Math.max(1, s.run)) * s.n));
        if (!s.pin) return;
        const d = (y - s.top) / vh; const o = (y - s.top - s.run) / vh; const end = s.top + s.h > bottom - 4;
        const vis = Math.min(s.top < vh * 0.5 ? 1 : clamp(1 + (d + (end ? 0.12 : 0.05)) * (end ? 2.4 : 3)), end ? 1 : clamp(1 - o * 3));
        // Değer değişmediyse yazılmaz (ekranda olmayan bölümler her kaydırmada yeniden yazılıyordu)
        const vs = vis.toFixed(3); const off = vis < 0.05;
        if (vs !== s.vis || off !== s.off) { s.vis = vs; s.off = off; s.el.style.setProperty('--vis', vs); s.el.toggleAttribute('data-gone', off); }
      });
      const pick = flow || own; let shade = 'side';
      if (pick) {
        shade = pick.el.dataset.veil || (pick.pin ? 'side' : 'full');
        // Telefonda: bölüm yerine oturana kadar üstte sahne görünür ('peek'); başlık sahnedeki nesnenin üstüne
        // çıkmadan perde bütünüyle kapanır (eskiden ekranın %12'si kadar bekliyor, başlık açık renkli nesnenin üstünde kalıyordu)
        if (slim && shade === 'wash') shade = 'peek' in pick.el.dataset && y < pick.top + vh * 0.04 ? 'peek' : 'full';
        // Geniş ekranda: açık perdeli bölümün altından koyu perdeli akış bölümü girmeye başladıysa perde kapanır;
        // yoksa alttaki bölümün yazıları, ortadaki bölüm değişene kadar parlak denizin üstünde kalıyordu
        else if (shade === 'wash' && Object.values(box).some((s) => !s.pin && !s.el.dataset.veil && s.top > pick.top && y + vh * 0.94 > s.top)) shade = 'full';
      }
      if (shade !== shadeNow) { shadeNow = shade; veilEl.dataset.veil = shade; html.toggleAttribute('data-scene', shade !== 'full'); }
      setBeat((p) => (Object.keys(next).every((k) => p[k] === next[k]) ? p : next));
    };
    poke.current = read;

    // Klavyeyle (Sekme) gezen ziyaretçi: odak, o an ekranda olmayan bir bölümdeki bağlantıya geçince sayfa o bölüme,
    // adımlı bölümde o adıma götürülür. Fareyle tıklamada dokunulmaz (sayfa elin altından kaymasın).
    let touched = 0;
    const onFocus = (e) => {
      const t = e.target;
      if (page.dataset.mode !== 'on' || performance.now() - touched < 700 || !t.matches?.(':focus-visible')) return;
      const s = box[t.closest('[data-act]')?.dataset.act];
      if (!s || !s.pin || !t.closest('.dz-copy, .dz-note')) return;
      const step = t.closest('.dz-beats > *'); const kids = step ? [...step.parentElement.children] : [];
      const top = step && s.n && kids.length === s.n
        ? s.top + ((kids.indexOf(step) + 0.5) / s.n) * s.run
        : Math.min(Math.max(window.scrollY, s.top), s.top + s.run);
      if (Math.abs(top - window.scrollY) < 2) return;
      requestAnimationFrame(() => window.scrollTo({ top: Math.round(top) }));
    };

    const onResize = () => { engine?.resize(); measure(); read(); };
    const onMove = (e) => engine?.move(e.clientX, e.clientY);
    const onDown = (e) => { touched = performance.now(); if (!e.target.closest('a,button,label,input,textarea,select,dialog,form')) engine?.tap(e.clientX, e.clientY); };
    html.classList.add('is-deniz'); page.dataset.mode = 'wait';
    measure(); read();
    document.fonts?.ready.then(() => { if (!gone) { measure(); read(); } });
    const ro = new ResizeObserver(() => { measure(); read(); }); ro.observe(el);
    window.addEventListener('scroll', read, { passive: true }); window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true }); window.addEventListener('pointerdown', onDown, { passive: true });
    el.addEventListener('focusin', onFocus);

    // 3B sahne ayrı dosyadır; metin beklemeden görünür
    import('./SeaWorld').then(({ SeaWorld }) => {
      if (gone) return;
      engine = new SeaWorld(canvas.current, {
        reel: isNarrow() && scene.need?.tall ? REEL_UP : undefined, copy: copy[locale].preview, calm, small: isNarrow() || (navigator.hardwareConcurrency || 8) <= 4,
        hosts: WORK_HOSTS, start: { ...REST, ...track[0].state }, need: { ...scene.need, portrait }, onReady: () => { setMode('on'); page.dataset.mode = 'on'; },
        onLost: () => { page.dataset.mode = 'wait'; },
      });
      on.current.onEngine?.(engine); read();
    }).catch((err) => {
      console.warn('3B sahne açılamadı:', err);
      if (!gone) { setMode('off'); page.dataset.mode = 'off'; }
    });
    return () => {
      gone = true; poke.current = null; ro.disconnect();
      window.removeEventListener('scroll', read); window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', onDown);
      el.removeEventListener('focusin', onFocus);
      html.classList.remove('is-deniz'); html.removeAttribute('data-scene');
      delete page.dataset.mode; tinted.forEach((n) => n.style.removeProperty('--veil')); moved.forEach((n) => n.style.removeProperty('--over'));
      on.current.onEngine?.(null); engine?.dispose();
    };
  }, [scene, locale, portrait]);

  return (
    <div ref={root} className="dz-stage">
      <picture className="dz-first" aria-hidden="true">
        <source media="(max-width: 899px)" srcSet={`/deniz/ilk-${scene.poster}-m.webp`} />
        <img src={`/deniz/ilk-${scene.poster}.webp`} alt="" width="1600" height="1000" fetchpriority="high" />
      </picture>
      <canvas ref={canvas} className="dz-canvas" aria-hidden="true" />
      <div className="dz-veil" data-veil="side" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      {children({ mode, beat })}
    </div>
  );
};

export default SeaStage;
