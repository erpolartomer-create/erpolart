import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Check, Maximize, Volume2, VolumeX } from 'lucide-react';
import SeaStage from '../components/sea/SeaStage';
import { frameUp } from '../components/sea/scene';
import { Seo, Head, Ask, Steps, Beats, faqSchema } from '../components/sea/SeaParts';
import BrandFilm from '../components/aiads/BrandFilm';
import CompareSlider from '../components/aiads/CompareSlider';
import SectorFilms from '../components/aiads/SectorFilms';
import Versus from '../components/aiads/Versus';
import { FILM, REEL, REEL_UP, SECTOR_FILMS, cut } from '../components/aiads/media';
import copy from '../locales/seaPages';
import { START_USD } from '../data/contact';
import { usePriceFormatter } from '../hooks/useTemplates';
import { absoluteUrl, LOCALES } from '../lib/locale';
import API from '../services/api';

/* eslint-disable react/prop-types */

// Reklam filmi sayfası: denizdeki perde → filmler aynı perdede → aynı reklam üç formatta → süre ve fiyat
// (3B rakam) → klasik çekimden farkı → süreç → marka → sorular → brief. Sahne: scene.js → stage('film')
// Metinler: seaPages.js, aiAds.* ve aiVideo.* (paket fiyat ve içerikleri site.js'te).
const SITE = 'https://erpolart.com';
const PACKAGES = [{ id: 's15', seconds: 15 }, { id: 's30', seconds: 30, popular: true }, { id: 's60', seconds: 60 }];
const STAGES = ['brief', 'identity', 'packaging', 'campaign', 'formats', 'delivery'];
const WIDE = SECTOR_FILMS.find((f) => f.id === 'kuytu');
const SURFACES = ['hero', 'poster', 'table', 'shelf']; // scene.js → film.need.trio ile aynı sıra
const DECISIONS = ['wordmark', 'emblem', 'palette', 'material'];

const BriefForm = ({ selected, onSelect }) => {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', brand: '', message: '' });
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const options = [
    ...PACKAGES.map((p) => ({
      value: p.id,
      label: `${p.seconds} ${t('aiVideo.packages.seconds')} — ${t(`aiVideo.packages.items.${p.id}.name`)} (${t(`aiVideo.packages.items.${p.id}.price`)})`,
    })),
    { value: 'brand', label: t('aiAds.brief.optBrand') },
    { value: 'monthly', label: `${t('aiVideo.brief.optMonthly')} (${t('aiVideo.monthly.price')} ${t('aiVideo.monthly.per')})` },
    { value: 'unsure', label: t('aiVideo.brief.optUnsure') },
  ];
  const selectedLabel = options.find((o) => o.value === selected)?.label || '';

  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      await API.post('/messages', {
        name: form.name,
        email: form.email,
        service_type: selected === 'monthly' ? 'social_media' : 'ai_video',
        budget: selectedLabel,
        message: [`Marka: ${form.brand || '-'}`, `Telefon: ${form.phone || '-'}`, `Paket: ${selectedLabel}`, '', form.message].join('\n'),
        lang: (i18n.language || 'tr').slice(0, 2),
      });
      setState('done');
    } catch (err) {
      console.error(err);
      setState('error');
    }
  };

  if (state === 'done') return <div role="status"><h3 className="sp-h3">{t('aiVideo.brief.okTitle')}</h3><p className="dz-lead">{t('aiVideo.brief.okText')}</p></div>;

  return (
    <form onSubmit={submit} className="sp-form">
      <label className="sp-field">{t('aiVideo.brief.name')}<input required autoComplete="name" value={form.name} onChange={set('name')} /></label>
      <label className="sp-field">{t('aiVideo.brief.brand')}<input autoComplete="organization" value={form.brand} onChange={set('brand')} /></label>
      <label className="sp-field">{t('aiVideo.brief.email')}<input type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></label>
      <label className="sp-field">{t('aiVideo.brief.phone')}<input type="tel" required autoComplete="tel" value={form.phone} onChange={set('phone')} /></label>
      <label className="sp-field sp-full">{t('aiVideo.brief.pkg')}
        <select value={selected} onChange={(e) => onSelect(e.target.value)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      </label>
      <label className="sp-field sp-full">{t('aiVideo.brief.message')}<textarea required rows={5} placeholder={t('aiVideo.brief.messagePh')} value={form.message} onChange={set('message')} /></label>
      {state === 'error' && <p role="alert" className="sp-full sp-error">{t('aiVideo.brief.error')}</p>}
      <button type="submit" disabled={state === 'sending'} className="dz-btn sp-full">{state === 'sending' ? t('aiVideo.brief.sending') : t('aiVideo.brief.submit')}</button>
    </form>
  );
};

const AiVideoPage = () => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const c = copy[locale].film;
  const price = usePriceFormatter(locale);
  const [selected, setSelected] = useState('s30');
  const [sound, setSound] = useState(false);
  const [ready, setReady] = useState(false);
  const sea = useRef(null);
  const list = (key) => { const v = t(key, { returnObjects: true }); return Array.isArray(v) ? v : []; };
  const faqs = list('aiAds.faq.items');

  const [at, setAt] = useState(0); // perdedeki film
  const whole = useRef(null);
  const film = SECTOR_FILMS[at];
  const item = (id, k) => t(`aiAds.sectors.items.${id}.${k}`);

  const engine = useCallback((e) => { sea.current = e; setReady(!!e); if (e) e.onFilmEnd = () => setSound(false); }, []);
  // Telefon düzeni (SeaStage → isNarrow ile aynı sınır)
  const [slim, setSlim] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(max-width: 899px), (max-aspect-ratio: 95/100)'); const on = () => setSlim(m.matches);
    on(); m.addEventListener('change', on); return () => m.removeEventListener('change', on);
  }, []);
  const now = cut(film, slim);
  // Film bölümünün yeri ve yazıların kapladığı yükseklik: dikey ekran aradaki boşluğu doldurur
  const reel = useRef(null); const room = useRef({ end: Infinity, hero: 0, copy: 0, list: 0 }); const [, setFit] = useState('');
  useEffect(() => {
    const el = reel.current; if (!el) return undefined;
    const copyEl = el.querySelector('.dz-copy'); const pin = el.querySelector('.dz-pin');
    const size = () => {
      const pad = parseFloat(getComputedStyle(pin).paddingBottom) || 0;
      const first = document.querySelector('#film .dz-pin');
      const hero = first.querySelector('.dz-copy').offsetHeight + (parseFloat(getComputedStyle(first).paddingBottom) || 0);
      room.current = { hero, end: el.getBoundingClientRect().bottom + window.scrollY, copy: copyEl.offsetHeight + pad, list: copyEl.querySelector('ul').offsetHeight + pad };
      setFit(Object.values(room.current).map(Math.round).join()); // ölçü değişince sahne kaydırma beklemeden yeniden kadrajlanır
    };
    const ro = new ResizeObserver(size); ro.observe(copyEl); ro.observe(document.body); size();
    return () => ro.disconnect();
  }, [ready]);

  const toggleSound = () => { sea.current?.film(sound ? null : (sea.current.up ? film.tall || SECTOR_FILMS[0].tall : film.src)); setSound(!sound); };
  const show = (i) => {
    const f = SECTOR_FILMS[i]; setAt(i);
    const c2 = cut(f, slim);
    sea.current?.cast(c2.src, c2.poster, c2.up);
    if (sound) { sea.current?.film(c2.src); }
  };
  // Tam ekran: tarayıcının kendi oynatıcısı, sesli ve ileri sarılabilir
  const openFull = () => {
    const v = whole.current; if (!v) return;
    sea.current?.film(null); setSound(false);
    v.src = now.src; v.controls = true; v.play().catch(() => {});
    if (v.requestFullscreen) v.requestFullscreen().catch(() => v.pause()); else v.webkitEnterFullscreen?.();
  };
  useEffect(() => {
    const v = whole.current; if (!v) return undefined;
    const out = () => { if (!document.fullscreenElement) { v.pause(); v.removeAttribute('src'); v.load(); } };
    document.addEventListener('fullscreenchange', out); v.addEventListener('webkitendfullscreen', out);
    return () => { document.removeEventListener('fullscreenchange', out); v.removeEventListener('webkitendfullscreen', out); };
  }, []);

  // Denizdeki rakam, seçilen paketin süresidir
  // Film seçme bölümüne gelince açılış kesitinin yerini listedeki film alır; dikey filmde dikey ekran yükselir.
  // Açılışta telefonda dikey, geniş ekranda yatay kurgu döner; sayfa sonundaki formda perde hep yataydır
  // (dikey film orada küçücük kalırdı, yerine yatay film gelir).
  const live = (out, engine, narrow, y) => {
    const H = window.innerHeight; const { end, hero, copy: copyH, list: listH } = room.current;
    if (engine?.shown) {
      const past = y > end + H * 0.5 || (y > end && engine.now.film < 0.05);
      const want = y <= H * 0.5 ? (narrow ? REEL_UP : REEL) : past ? cut(film.upright ? WIDE : film, false) : cut(film, narrow);
      if (sound && want.up !== engine.up) { engine.film(null); setSound(false); }
      if (!sound || want.up !== engine.up) engine.cast(want.src, want.poster, want.up);
    }
    if (engine?.up) frameUp(out, narrow, y <= H * 0.5 ? hero : narrow ? copyH : listH);
    if (out.n) out.n = Math.max(1, PACKAGES.findIndex((p) => p.id === selected) + 1);
  };

  const choose = (id) => {
    setSelected(id);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('brief')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };

  const video = (v) => ({ '@context': 'https://schema.org', '@type': 'VideoObject', encodingFormat: 'video/mp4', url: absoluteUrl('/ai-video', locale), publisher: { '@id': `${SITE}/#organization` }, ...v });
  const schema = [
    // TANEN filminde uploadDate yok: dosyanın üst verisinde tarih bulunmuyor, uydurulmadı.
    video({ name: t('aiAds.film.seoName'), description: t('aiAds.film.seoDesc'), thumbnailUrl: [`${SITE}${FILM.poster}`], contentUrl: `${SITE}${FILM.hd}`, duration: 'PT15S' }),
    // Sektör filmleri: uploadDate dosyaların gerçek üretim tarihidir (media.js)
    ...SECTOR_FILMS.map((f) => video({ name: t(`aiAds.sectors.items.${f.id}.title`), description: t(`aiAds.sectors.items.${f.id}.label`), thumbnailUrl: [`${SITE}${f.poster}`], contentUrl: `${SITE}${f.src}`, duration: `PT${f.seconds}S`, uploadDate: f.date })),
    faqSchema(faqs),
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Seo title={t('aiVideo.seoTitle')} desc={t('aiVideo.seoDesc')} schema={schema} />

      <video ref={whole} className="sp-whole" playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <SeaStage id="film" live={live} onEngine={engine}>
        {({ mode, beat }) => (
          <>
            <section data-act="ust" data-veil="low" id="film" className="dz-act sp-base" style={{ '--len': 1.3 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <h1>{c.title}</h1>
                  <div>
                    <p className="dz-lead">{c.lead.replace('{price}', price(START_USD.film))}</p>
                    <div className="dz-row">
                      <a href="#paketler" className="dz-btn">{c.prices}</a>
                      {ready && <button type="button" className="dz-link" onClick={toggleSound}>{sound ? <VolumeX size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />} {sound ? c.mute : c.watch}</button>}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {mode === 'off' ? (
              <section data-act="filmler" id="sektorler" className="dz-act dz-flow">
                <Head title={c.sectors} text={t('aiAds.sectors.lead')} />
                <SectorFilms />
                <p className="sp-fine">{t('aiAds.sectors.note')}</p>
              </section>
            ) : (
              <section ref={reel} data-tall={now.up || undefined} data-act="filmler" data-veil="low" id="sektorler" className="dz-act sp-base sp-reel" style={{ '--len': 1.7 }}>
                <div className="dz-pin">
                  <div className="dz-copy">
                    <div>
                      <h2>{c.sectors}</h2>
                      <p>{t('aiAds.sectors.note')}</p>
                    </div>
                    <div>
                      <Beats on={at} items={SECTOR_FILMS.map((f) => ({ title: item(f.id, 'title'), text: item(f.id, 'text') }))} />
                      <div className="dz-row">
                        <button type="button" className="dz-btn dz-btn-s" onClick={toggleSound}>{sound ? <VolumeX size={19} aria-hidden /> : <Volume2 size={19} aria-hidden />} {sound ? c.mute : c.watch}</button>
                        <button type="button" className="dz-link" onClick={openFull}><Maximize size={18} aria-hidden /> {c.full}</button>
                      </div>
                    </div>
                    <ul aria-label={t('aiAds.sectors.list')}>
                      {SECTOR_FILMS.map((f, i) => (
                        <li key={f.id}>
                          <button type="button" aria-pressed={i === at} onClick={() => show(i)}><img src={f.thumb} alt="" width="320" height="180" loading="lazy" /><span>{item(f.id, 'sector')}</span></button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            )}

            <section data-act="formatlar" data-n="4" data-veil="low" id="formatlar" className="dz-act sp-base" style={{ '--len': 3.4 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <div>
                    <h2>{c.wall}</h2>
                    <Steps id="formatlar" on={beat.formatlar} names={SURFACES.map((s) => t(`aiAds.wall.surfaces.${s}`))} />
                  </div>
                  <div><p>{t('aiAds.wall.lead')}</p></div>
                </div>
                {mode === 'off' && <img className="dz-still" src="/ai-ads/wall/poster-16x9.webp" alt={t('aiAds.wall.descriptions.poster')} loading="lazy" />}
              </div>
            </section>

            <section data-act="paketler" data-veil="wash" data-peek="" id="paketler" className="dz-act dz-flow sp-beside sp-deal">
              <Head title={c.packs} text={t('aiVideo.packages.subtitle')} />
              <ul>
                {PACKAGES.map((p) => {
                  const k = `aiVideo.packages.items.${p.id}`;
                  return (
                    <li key={p.id} data-on={selected === p.id}>
                      <button type="button" aria-pressed={selected === p.id} onClick={() => setSelected(p.id)}>
                        <b>{p.seconds} {t('aiVideo.packages.seconds')}</b><strong>{t(`${k}.price`)}</strong>
                        <span>{p.popular && <em>{c.suggested}. </em>}{t(`${k}.use`)}</span>
                      </button>
                      <dl>
                        {[['rowScenes', 'scenes'], ['rowRevisions', 'revisions'], ['rowDelivery', 'delivery']].map(([row, field]) => (
                          <div key={row}><dt>{t(`aiVideo.packages.${row}`)}</dt><dd>{t(`${k}.${field}`)}</dd></div>
                        ))}
                      </dl>
                    </li>
                  );
                })}
              </ul>
              <div className="dz-row"><button type="button" onClick={() => choose(selected)} className="dz-btn">{c.pick}: {PACKAGES.find((p) => p.id === selected)?.seconds || 30} {t('aiVideo.packages.seconds')}</button></div>
            </section>

            <section data-act="dahil" className="dz-act dz-flow">
              <div className="sp-split">
                <div>
                  <h2>{t('aiVideo.packages.includedTitle')}</h2>
                  <ul className="sp-tick" style={{ marginTop: '1.8rem' }}>
                    {list('aiVideo.packages.included').map((x) => <li key={x}><Check size={20} aria-hidden /> {x}</li>)}
                  </ul>
                </div>
                <div>
                  <h2>{t('aiVideo.monthly.title1')} {t('aiVideo.monthly.title2')} {t('aiVideo.monthly.price')} {t('aiVideo.monthly.per')}</h2>
                  <p className="dz-lead">{t('aiVideo.monthly.text')}</p>
                  <ul className="sp-rows" style={{ marginTop: '1.8rem' }}>
                    {list('aiVideo.monthly.items').map((x) => <li key={x.title}><strong>{x.title}</strong><p>{x.text}</p></li>)}
                  </ul>
                  <button type="button" onClick={() => choose('monthly')} className="dz-link">{t('aiVideo.monthly.cta')}</button>
                  <p className="sp-fine" style={{ marginTop: '0.4rem' }}>{t('aiVideo.monthly.note')}</p>
                </div>
              </div>
            </section>

            <section data-act="fark" id="karsilastirma" className="dz-act dz-flow">
              <Head title={c.versus} text={t('aiAds.versus.lead')} />
              <Versus />
            </section>

            <section data-act="surec" id="surec" className="dz-act dz-flow">
              <Head title={c.process} text={t('aiAds.process.lead').replace('02', '2').replace('03', '3')} />
              <ol className="sp-cols sp-six">
                {STAGES.map((id, i) => <li key={id}><h3>{i + 1}. {t(`aiAds.process.stages.${id}.name`)}</h3><p>{t(`aiAds.process.stages.${id}.text`)}</p></li>)}
              </ol>
              <p className="sp-fine" style={{ marginTop: '2.6rem' }}>{t('aiAds.process.note')}</p>
            </section>

            <section data-act="marka" id="marka" className="dz-act dz-flow">
              <Head title={`${t('aiAds.brand.title1')} ${t('aiAds.brand.title2')}`} text={t('aiAds.brand.lead')} />
              <CompareSlider />
              <ul className="sp-rows" style={{ marginTop: '3rem' }}>
                {DECISIONS.map((id) => <li key={id}><h3>{t(`aiAds.brand.decisions.${id}.name`)}</h3><p>{t(`aiAds.brand.decisions.${id}.text`)}</p></li>)}
              </ul>
              <div style={{ marginTop: '4rem' }}><BrandFilm /></div>
              <p className="sp-fine"><strong>{t('aiAds.film.title')}.</strong> {t('aiAds.film.lead')} {t('aiAds.demo.text')}</p>
            </section>

            <Ask title={t('aiAds.faq.title')} items={faqs} />

            <section data-act="brief" data-veil="wash" data-peek="" id="brief" className="dz-act dz-flow sp-beside">
              <Head title={c.brief} text={t('aiVideo.brief.text')} />
              <BriefForm selected={selected} onSelect={setSelected} />
            </section>
          </>
        )}
      </SeaStage>
    </MotionConfig>
  );
};

export default AiVideoPage;
