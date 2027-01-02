import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Volume2, VolumeX, Phone } from 'lucide-react';
import { REST, SHORT, VEIL, frameUp, narrow, wide } from '../components/sea/scene';
import { REEL, REEL_UP } from '../components/aiads/media';
import { SECTORS, realOf } from '../components/sea/preview';
import SeaBar from '../components/sea/SeaBar';
import SeaFoot from '../components/sea/SeaFoot';
import GuideLinks from '../components/GuideLinks';
import copy from '../locales/homeSea';
import { WORKS, WORK_HOSTS } from '../components/sea/works';
import { PHONE, PHONE_HREF, START_USD } from '../data/contact';
import { TRY_PER_USD } from '../data/webPricing';
import { usePriceFormatter } from '../hooks/useTemplates';
import { LOCALES, absoluteUrl, ogImage } from '../lib/locale';
import { GUIDE_SLUGS } from '../lib/slugs';
import founderImg from '../assets/team/omer-erpolat-yuz.webp';
import '../components/sea/sea.css';

/* eslint-disable react/prop-types */

// ─────────────────────────────────────────────────────────────────────────────
// ANA SAYFA — gün boyu ilerleyen deniz sahnesi (components/sea) ve üstünde sayfa metni.
//
// Metinler locales/homeSea.js'te (tr, en, de), sahnenin hangi bölümde ne hâlde olacağı
// components/sea/scene.js'te. Bütün metin HTML'dedir; 3B sahne sonradan yüklenir ve hiç
// açılmasa da sayfa okunur (data-mode="off"). Kaydırma tarayıcının kendi kaydırmasıdır.
// Önceki ana sayfa HomeClassicPage.jsx'te yedek olarak durur, hiçbir adrese bağlı değildir.
// ─────────────────────────────────────────────────────────────────────────────

const BASE = 'https://erpolart.com';
const UPDATED = '2026-12-26'; // içerik değişince güncelleyin (scripts/prerender.mjs → lastmod ile aynı)

// Metin bölümleri: sahne geri çekilir, yazının arkası bütünüyle koyulaşır
const FLOW = ['services', 'price', 'ask'];

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);

// Adımlı bölümlerde (site, işler, teklif) hangi adımın önde olduğu.
// Bu değer sayfanın React durumundayken her adım değişiminde ana sayfanın tamamı (üst çubuk, alt bölüm, bütün
// bölümler, arama bilgileri) yeniden çiziliyor, yavaş telefonlarda kaydırma o an takılıyordu. Küçük bir depoda
// durur; yalnızca adımı gösteren parçalar (aşağıdaki üç bileşen) yeniden çizilir.
const FIRST = { site: 0, work: 0, offer: 0 };
const makeBeats = () => {
  let now = FIRST; const subs = new Set();
  return {
    get: () => now,
    set: (next) => { if (Object.keys(next).every((k) => now[k] === next[k])) return; now = next; subs.forEach((f) => f()); },
    subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
  };
};
const useBeat = (beats, key) => useSyncExternalStore(beats.subscribe, () => beats.get()[key], () => FIRST[key]);

// Sırayla öne gelen başlıklar (site ve teklif bölümleri)
const Beats = ({ beats, at, items }) => {
  const on = useBeat(beats, at);
  return (
    <div className="dz-beats">
      {items.map((o, i) => (
        <div key={o.title} className="dz-copy" data-on={on === i}><h2>{o.title}</h2><p>{o.text}</p></div>
      ))}
    </div>
  );
};

// Site bölümünde ekranın altındaki not: öndeki adımın ekranını anlatır
const SiteNote = ({ beats, note }) => {
  const on = useBeat(beats, 'site');
  return <p className="dz-note">{note(['site', 'booking', 'panel'][on])}</p>;
};

// Yaptığımız işler: liste ile öndeki işin açıklaması ve adresi
const Works = ({ beats, c, locale, go }) => {
  const on = useBeat(beats, 'work');
  return (
    <div className="dz-copy dz-works">
      <h2>{c.title}</h2>
      <ol>
        {WORKS.map((w, i) => (
          <li key={w.name} data-on={i === on}>
            <button type="button" onClick={go('work', i / 6 + 0.075)} aria-current={i === on || undefined}>{w.name}</button>
          </li>
        ))}
      </ol>
      {/* Altı işin açıklaması ve adresi HTML'de birlikte durur; yalnızca öndeki görünür */}
      <div className="dz-beats">
        {WORKS.map((w, i) => (
          <div key={w.name} data-on={i === on}>
            <h3>{w.name}</h3>
            <p className="dz-scope">{w.scope[locale]}</p>
            <a href={w.url} target="_blank" rel="noopener" className="dz-btn" aria-label={`${w.name}: ${c.open}`}>{c.open} <ArrowUpRight size={19} aria-hidden /></a>
          </div>
        ))}
      </div>
    </div>
  );
};

// Arama motorları ve yapay zekâ asistanları için: sayfa, hizmetler ve fiyatları, işler, sorular
const schemas = (c, locale, faq) => {
  const url = absoluteUrl('/', locale); const org = { '@id': `${BASE}/#organization` };
  const tr = locale === 'tr'; const k = tr ? TRY_PER_USD : 1; const cur = tr ? 'TRY' : 'USD';
  const from = (usd) => ({ '@type': 'PriceSpecification', minPrice: usd * k, priceCurrency: cur });
  const offers = [
    [c.price.rows[0], START_USD.site, '/projects'], [c.price.rows[1], START_USD.booking, '/projects'], [c.price.rows[2], START_USD.film, '/ai-video'],
  ];
  return [
    {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: c.seoTitle, description: c.seoDesc, inLanguage: locale, dateModified: UPDATED, isPartOf: { '@id': `${BASE}/#website` }, about: org, primaryImageOfPage: `${BASE}/og-image.jpg` },
        {
          '@type': 'Service', '@id': `${url}#service`, name: c.services.title.replace(/\u00a0/g, ' '), description: c.services.lead, url, provider: org, areaServed: ['Türkiye', 'Worldwide'],
          serviceType: c.services.items.map((s) => s.title),
          hasOfferCatalog: {
            '@type': 'OfferCatalog', name: c.price.title,
            itemListElement: offers.map(([row, usd, to]) => ({ '@type': 'Offer', url: absoluteUrl(to, locale), priceSpecification: from(usd), itemOffered: { '@type': 'Service', name: row.name, description: row.text } })),
          },
        },
        {
          '@type': 'ItemList', '@id': `${url}#works`, name: c.work.title.replace(/\u00a0/g, ' '),
          itemListElement: WORKS.map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'CreativeWork', name: w.name, description: w.scope[locale], url: w.url, image: `${BASE}${w.image}`, creator: org } })),
        },
        { '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: locale, mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      ],
    },
  ];
};

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const c = copy[locale];
  const root = useRef(null);
  const canvas = useRef(null);
  const sea = useRef(null);
  const [mode, setMode] = useState('wait'); // wait | on | off (WebGL yok)
  const [beats] = useState(makeBeats); // adımlar: yukarıdaki depo
  const [sound, setSound] = useState(false);
  const [name, setName] = useState('');
  const [sector, setSector] = useState(SECTORS[0].id);
  const price = usePriceFormatter(locale);
  const cost = { site: price(START_USD.site), booking: price(START_USD.booking), film: price(START_USD.film) };
  const faq = c.ask.items.map((f) => ({ q: f.q, a: f.a.replace(/\{(\w+)\}/g, (_, k) => cost[k]) }));

  // Ad yazılmadıysa ekranlarda kendi yaptığımız gerçek siteler durur; işletme türü ancak ad yazılınca seçilir
  const own = name.trim();
  const kind = own ? sector : SECTORS[0].id;
  const note = (screen) => { const r = realOf(screen, own, kind); return r ? ((r.system && c.system) || c.shot).replace('{name}', r.name) : c.sample; };

  // Yazılan ad, kısa bir beklemeyle denizdeki ekranlara işlenir
  useEffect(() => {
    const timer = setTimeout(() => sea.current?.setSite(kind, name), 90);
    return () => clearTimeout(timer);
  }, [name, kind, mode]);

  useEffect(() => {
    const el = root.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = () => window.innerWidth < 900 || window.innerWidth < window.innerHeight * 0.95;
    let engine; let gone = false;
    // Perde rengi ve sahnenin kayması yalnızca onları kullanan öğelere yazılır (köke yazınca her karede bütün sayfa yeniden hesaplanıyordu)
    const tinted = [el.querySelector(':scope > .dz-veil'), el.querySelector('.dz-bar')].filter(Boolean);
    const moved = [...el.querySelectorAll(':scope > .dz-first, :scope > .dz-canvas, :scope > .dz-veil')];
    let tint = ''; let shift = '';
    // Gölgenin biçimi doğrudan öğeye yazılır: React durumu olduğunda her bölüm sınırında bütün sayfa yeniden çiziliyordu
    const veilEl = el.querySelector(':scope > .dz-veil'); let shade = '';

    // Tabloyu sayfadaki gerçek yerlere (piksel) çevirir
    let track = []; let box = {};
    const measure = () => {
      const vh = window.innerHeight; box = {};
      el.querySelectorAll('[data-act]').forEach((s) => {
        const r = s.getBoundingClientRect();
        box[s.dataset.act] = { top: r.top + window.scrollY, h: r.height, run: Math.max(0, r.height - vh), el: s };
      });
      const pin = box.film.el.querySelector('.dz-pin');
      box.film.taken = pin.querySelector('.dz-copy').offsetHeight + (parseFloat(getComputedStyle(pin).paddingBottom) || 0);
      let state = { ...REST };
      track = (isNarrow() ? narrow : wide).map(([id, at, v]) => {
        state = { ...state, ...v };
        return { px: box[id].top + at * box[id].run, state };
      });
    };

    const read = () => {
      const y = window.scrollY; const vh = window.innerHeight;
      let i = 0;
      while (i < track.length - 2 && y >= track[i + 1].px) i += 1;
      const a = track[i]; const b = track[i + 1];
      const raw = clamp((y - a.px) / Math.max(1, b.px - a.px));
      const t = calm ? Math.round(raw) : ease(raw);
      const out = {};
      Object.keys(REST).forEach((k) => { out[k] = a.state[k] + (b.state[k] - a.state[k]) * t; });
      if (vh <= 760 && isNarrow()) { out.vw *= SHORT.vw; out.vh *= SHORT.vh; out.sy += SHORT.sy; }
      // Telefonda film bölümünün ekranı dikeydir; pencere genişleyince yataya döner
      if (engine?.shown && !engine.own) { const r = isNarrow() ? REEL_UP : REEL; engine.cast(r.src, r.poster, r.up); }
      if (engine?.up && out.film) frameUp(out, isNarrow(), box.film.taken);
      engine?.setTarget(out);
      const v = Math.min(4, Math.floor(out.sky)); const m = out.sky - v;
      const rgb = VEIL[v].map((c, j) => Math.round(c + (VEIL[v + 1][j] - c) * m)).join(' ');
      if (rgb !== tint) { tint = rgb; tinted.forEach((n) => n.style.setProperty('--veil', rgb)); }
      // Kapanıştan sonra sahne sayfayla birlikte yukarı kayar (yazı ekranların üstüne binmesin)
      const over = Math.max(0, y - box.final.top - box.final.run);
      const px = `${-Math.round(over)}px`;
      if (px !== shift) { shift = px; moved.forEach((n) => n.style.setProperty('--over', px)); }
      if (engine) engine.away = over > vh * 1.02;

      const p = (id) => clamp((y - box[id].top) / Math.max(1, box[id].run));
      const next = {
        site: p('site') > 0.7 ? 2 : p('site') > 0.33 ? 1 : 0,
        work: Math.min(5, Math.floor(p('work') * 6)),
        offer: p('offer') > 0.7 ? 2 : p('offer') > 0.33 ? 1 : 0,
      };
      // Metin bölümü ekranın beşte birinden fazlasını kaplıyorsa arkası bütünüyle koyudur. Eskiden ekranın yarısına
      // kadar bekleniyordu: bölüm girerken ve çıkarken sağdaki yazılar parlak göğün üstünde kalıp okunmuyordu.
      const veil = out.film > 0.5 ? 'low' : FLOW.some((id) => y > box[id].top - vh * 0.8 && y < box[id].top + box[id].h - vh * 0.2) ? 'full' : 'side';
      if (veil !== shade) { shade = veil; veilEl.dataset.veil = veil; document.documentElement.toggleAttribute('data-scene', veil !== 'full'); }
      // Yazı, bölüm yerine otururken belirir ve bırakılırken söner: ekranların üstünden geçmez
      Object.entries(box).forEach(([id, s]) => {
        if (FLOW.includes(id)) return;
        const d = (y - s.top) / vh; const o = (y - s.top - s.run) / vh;
        const vis = id === 'hero' ? clamp(1 - o * 2.4) : id === 'final' ? clamp(1 + (d + 0.12) * 2.4) : Math.min(clamp(1 + (d + 0.05) * 3), clamp(1 - o * 3.4));
        // Değer değişmediyse yazılmaz (ekranda olmayan bölümler her kaydırmada yeniden yazılıyordu)
        const vs = vis.toFixed(3); const off = vis < 0.05;
        if (vs !== s.vis || off !== s.off) { s.vis = vs; s.off = off; s.el.style.setProperty('--vis', vs); s.el.toggleAttribute('data-gone', off); }
      });
      beats.set(next);
    };

    // Klavyeyle (Sekme) gezen ziyaretçi: odak, o an ekranda olmayan bir bölümdeki bağlantıya geçince sayfa o bölüme,
    // adımlı bölümde o adıma götürülür. Fareyle tıklamada dokunulmaz (sayfa elin altından kaymasın).
    let touched = 0;
    const STEP_AT = { site: [0.15, 0.5, 0.85], offer: [0.15, 0.5, 0.85] };
    const onFocus = (e) => {
      const t = e.target;
      if (el.dataset.mode !== 'on' || performance.now() - touched < 700 || !t.matches?.(':focus-visible')) return;
      const id = t.closest('[data-act]')?.dataset.act; const s = box[id];
      if (!s || FLOW.includes(id) || !t.closest('.dz-copy, .dz-note')) return;
      const step = t.closest('.dz-beats > *');
      const i = step ? [...step.parentElement.children].indexOf(step) : -1;
      const at = i < 0 ? null : id === 'work' ? i / 6 + 0.075 : STEP_AT[id]?.[i];
      const top = at == null ? Math.min(Math.max(window.scrollY, s.top), s.top + s.run) : s.top + at * s.run;
      if (Math.abs(top - window.scrollY) < 2) return;
      requestAnimationFrame(() => window.scrollTo({ top: Math.round(top) }));
    };

    const onResize = () => { engine?.resize(); measure(); read(); };
    const onMove = (e) => engine?.move(e.clientX, e.clientY);
    const onDown = (e) => { touched = performance.now(); if (!e.target.closest('a,button,label,input')) engine?.tap(e.clientX, e.clientY); };
    measure(); read();
    document.fonts?.ready.then(() => { measure(); read(); });
    const ro = new ResizeObserver(() => { measure(); read(); });
    ro.observe(el);
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    el.addEventListener('focusin', onFocus);
    document.documentElement.classList.add('is-deniz');

    // 3B sahne ayrı dosyadır; metin beklemeden görünür
    import('../components/sea/SeaWorld').then(({ SeaWorld }) => {
      if (gone) return;
      engine = new SeaWorld(canvas.current, {
        reel: isNarrow() ? REEL_UP : undefined, copy: c.preview, calm, small: isNarrow() || (navigator.hardwareConcurrency || 8) <= 4,
        hosts: WORK_HOSTS, onReady: () => setMode('on'), onLost: () => setMode('wait'),
      });
      engine.onFilmEnd = () => setSound(false);
      sea.current = engine;
      read();
    }).catch((err) => {
      console.warn('3B sahne açılamadı:', err);
      if (!gone) setMode('off');
    });
    return () => {
      gone = true;
      ro.disconnect();
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      el.removeEventListener('focusin', onFocus);
      document.documentElement.classList.remove('is-deniz');
      document.documentElement.removeAttribute('data-scene');
      engine?.dispose();
      sea.current = null;
    };
  }, [c, beats]);

  const go = (id, at = 0) => (e) => {
    e?.preventDefault();
    const s = root.current.querySelector(`[data-act="${id}"]`);
    const top = s.getBoundingClientRect().top + window.scrollY + at * Math.max(0, s.offsetHeight - window.innerHeight);
    window.scrollTo({ top: Math.ceil(top) + 1 });
  };

  const toggleSound = () => {
    sea.current?.film(sound ? null : sea.current.up ? '/ai-ads/sector/kalkan360-tall.mp4' : '/ai-ads/sector/kuytu.mp4');
    setSound(!sound);
  };

  const rows = c.price.rows.map((r, i) => ({ ...r, cost: [cost.site, cost.booking, cost.film][i], to: i < 2 ? '/projects#fiyat' : '/ai-video#paketler' }));

  return (
    <div ref={root} className="dz" data-mode={mode}>
      <Helmet>
        <title>{c.seoTitle}</title>
        <meta name="description" content={c.seoDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ErpolArt" />
        <meta property="og:title" content={c.seoTitle} />
        <meta property="og:description" content={c.seoDesc} />
        <meta property="og:image" content={ogImage(locale)} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={c.seoTitle} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={c.seoTitle} />
        <meta name="twitter:description" content={c.seoDesc} />
        <meta name="twitter:image" content={ogImage(locale)} />
        <link rel="preload" as="font" type="font/woff2" href="/deniz/archivo-latin.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="image" href="/deniz/ilk.webp" media="(min-width: 900px)" />
        <link rel="preload" as="image" href="/deniz/ilk-m.webp" media="(max-width: 899px)" />
        {schemas(c, locale, faq).map((s, i) => <script key={i} type="application/ld+json">{JSON.stringify(s)}</script>)}
      </Helmet>
      <div className="dz-first" aria-hidden="true" />
      <canvas ref={canvas} className="dz-canvas" aria-hidden="true" />
      <div className="dz-veil" data-veil="side" aria-hidden="true"><i /><i /><i /></div>

      <SeaBar c={c.bar} locale={locale} t={t} onTop={go('hero')} />

      <main>
        <section data-act="hero" id="ust" className="dz-act dz-hero" style={{ '--len': 1.35 }}>
          <div className="dz-pin">
            <div className="dz-copy">
              <h1>{c.hero.title}</h1>
              <p className="dz-lead">{c.hero.lead}</p>
              <form className="dz-try" onSubmit={go('site', 0.05)}>
                <label htmlFor="dz-ad">{c.hero.ask}</label>
                <div className="dz-field">
                  <input id="dz-ad" type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={28} placeholder={c.hero.placeholder} autoComplete="organization" enterKeyHint="go" />
                  <button type="submit" className="dz-btn">{c.hero.show} <ArrowRight size={19} aria-hidden /></button>
                </div>
                <fieldset disabled={!own} data-off={!own || undefined}>
                  <legend className="sr-only">{c.hero.kind}</legend>
                  {SECTORS.map((s) => (
                    <label key={s.id}><input type="radio" name="tur" value={s.id} checked={sector === s.id} onChange={() => setSector(s.id)} /><span>{c.preview.sectors[s.id].label}</span></label>
                  ))}
                </fieldset>
              </form>
              {mode === 'off' && <Link to="/contact" className="dz-btn">{c.final.cta} <ArrowRight size={19} aria-hidden /></Link>}
            </div>
            <p className="dz-note">{note('site')}</p>
            {mode === 'off' && <img className="dz-still" src="/deniz/kalkan360.webp" alt={c.hero.still} />}
          </div>
        </section>

        <section data-act="site" className="dz-act" style={{ '--len': 3 }}>
          <div className="dz-pin">
            <Beats beats={beats} at="site" items={c.site} />
            <SiteNote beats={beats} note={note} />
          </div>
        </section>

        <section data-act="services" id="hizmetler" className="dz-act dz-flow dz-services">
          <h2>{c.services.title}</h2>
          <p className="dz-lead">{c.services.lead}</p>
          <div>
            {c.services.items.map((s, i) => (
              <article key={s.title}>
                <h3>{s.title}</h3>
                <ul>{s.points.map((x) => <li key={x}><Check size={21} aria-hidden /> {x}</li>)}</ul>
                <p>{s.time}</p>
                <Link to={i ? '/ai-video' : '/projects'} className="dz-link">{s.cta} <ArrowRight size={19} aria-hidden /></Link>
              </article>
            ))}
          </div>
        </section>

        <section data-act="work" id="isler" className="dz-act" style={{ '--len': 4 }}>
          <div className="dz-pin">
            <Works beats={beats} c={c.work} locale={locale} go={go} />
            {mode === 'off' && <img className="dz-still" src="/deniz/vero.webp" alt={c.work.still} loading="lazy" />}
          </div>
        </section>

        <section data-act="film" id="filmler" className="dz-act dz-film" style={{ '--len': 2.1 }}>
          <div className="dz-pin">
            <div className="dz-copy">
              <h2>{c.film.title}</h2>
              <div>
                <p>{c.film.text}</p>
                <div className="dz-row">
                  {mode !== 'off' && <button type="button" onClick={toggleSound} className="dz-btn">{sound ? <VolumeX size={19} aria-hidden /> : <Volume2 size={19} aria-hidden />} {sound ? c.film.off : c.film.on}</button>}
                  <Link to="/ai-video" className="dz-link">{c.film.all}</Link>
                </div>
              </div>
            </div>
            {mode === 'off' && <img className="dz-still" src="/ai-ads/sector/kuytu-poster.webp" alt={c.film.still} loading="lazy" />}
          </div>
        </section>

        <section data-act="offer" className="dz-act" style={{ '--len': 2.9 }}>
          <div className="dz-pin">
            <Beats beats={beats} at="offer" items={c.offer} />
          </div>
        </section>

        <section data-act="price" id="fiyatlar" className="dz-act dz-flow dz-price">
          <h2>{c.price.title}</h2>
          <ul>
            {rows.map((r) => (
              <li key={r.name}>
                <Link to={r.to}>
                  <span className="dz-name">{r.name}</span>
                  <span className="dz-what">{r.text}</span>
                  <span className="dz-cost"><small>{c.price.from}</small>{r.cost}</span>
                  <ArrowUpRight size={26} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <p>{c.price.foot} <Link to={`/${GUIDE_SLUGS.price[locale]}`} className="dz-link">{c.price.all}</Link>.</p>
          <p>{c.price.custom} <Link to="/contact" className="dz-link">{c.price.customCta}</Link>.</p>
        </section>

        <section data-act="ask" id="sorular" className="dz-act dz-flow dz-ask">
          <div>
            <h2>{c.ask.title}</h2>
            <h3>{c.ask.guides}</h3>
            <GuideLinks linkClass="dz-link" />
          </div>
          <div>
            {faq.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary><h3>{f.q}</h3><ChevronDown size={24} aria-hidden /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section data-act="final" className="dz-act dz-final">
          <div className="dz-pin">
            <div className="dz-copy">
              <h2>{own ? <>{c.final.own[0]}<span className="dz-own">{own}</span>{c.final.own[1]}</> : c.final.title}</h2>
              <div className="dz-row">
                <Link to="/contact" state={own ? { brand: own } : undefined} className="dz-btn">{c.final.cta} <ArrowRight size={19} aria-hidden /></Link>
                <a href={PHONE_HREF} className="dz-link dz-tel"><Phone size={18} aria-hidden /> {PHONE}</a>
              </div>
              <p className="dz-who"><img src={founderImg} alt="" width="192" height="192" loading="lazy" /> <span>{c.final.who} <strong>Ömer&nbsp;Erpolat</strong><small>{c.final.made}</small></span></p>
            </div>
            <p className="dz-note">{note('site')}</p>
          </div>
        </section>
      </main>

      <SeaFoot c={c.foot} bar={c.bar} locale={locale} t={t} />
    </div>
  );
};

export default HomePage;
