import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import SeaStage from '../components/sea/SeaStage';
import { Seo, End } from '../components/sea/SeaParts';
import { usePriceFormatter } from '../hooks/useTemplates';
import { references } from '../data/references';
import { getGuide, guideUi, UPDATED } from '../data/guides';
import { getBasePrice, getTier, EXTRA_PRICES, MAINT, priceRangeOffer } from '../data/webPricing';
import { GUIDE_IDS, GUIDE_SLUGS } from '../lib/slugs';
import { absoluteUrl, LOCALES } from '../lib/locale';

/* eslint-disable react/prop-types */

// Rehber sayfası: soru → tek paragraf yanıt → tablo ve ayrıntı → örnekler → sorular.
// İçerik src/data/guides.js, adresler src/lib/slugs.js. Yanıtların hepsi açık HTML'dir
// (açılır kutuda saklanmaz), JavaScript çalıştırmayan tarayıcılar da okur.
const BASE = 'https://erpolart.com';
const SCENE_STILL = { price: '/deniz/elixir.webp', hotel: '/deniz/elixir.webp', villa: '/deniz/vero.webp', local: '/deniz/oguz.webp', antalya: '/deniz/vero.webp', film: '/deniz/ilk-film.webp' };

// `wide`: üç sütunlu karşılaştırma. Telefonda her satır alt alta açılır, yana kaydırma gerekmez.
const Table = ({ head, rows, wide }) => (
  <table className={`sp-table ${wide ? 'sp-wide' : ''}`}>
    <thead><tr>{head.map((h, i) => (h ? <th key={h} scope="col">{h}</th> : <td key={i} />))}</tr></thead>
    <tbody>
      {rows.map((r) => (
        <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={c} scope="row">{c}</th> : <td key={i}>{wide && <b>{head[i]}</b>}{c}</td>))}</tr>
      ))}
    </tbody>
  </table>
);

const Fee = ({ ui, locale }) => {
  const [turnover, setTurnover] = useState(100000);
  const [rate, setRate] = useState(15);
  const month = Math.max(0, turnover || 0) * Math.min(100, Math.max(0, rate || 0)) / 100;
  const n = (v) => Math.round(v).toLocaleString({ tr: 'tr-TR', en: 'en-US', de: 'de-DE' }[locale]);
  const num = (set) => (e) => set(e.target.value === '' ? '' : Number(e.target.value));
  return (
    <div className="sp-fee">
      <h3>{ui.title}</h3>
      <label className="sp-field">{ui.turnover}<input type="number" inputMode="numeric" min="0" step="1000" value={turnover} onChange={num(setTurnover)} /></label>
      <label className="sp-field">{ui.rate}<input type="number" inputMode="decimal" min="0" max="100" value={rate} onChange={num(setRate)} /></label>
      <dl aria-live="polite">
        <div><dt>{ui.month}</dt><dd>{n(month)}</dd></div>
        <div><dt>{ui.year}</dt><dd>{n(month * 12)}</dd></div>
      </dl>
      <p>{ui.note}</p>
    </div>
  );
};

const GuidePage = ({ id }) => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const price = usePriceFormatter(locale);
  const g = getGuide(id, locale);
  const ui = guideUi(locale);
  const money = (s) => s.replace(/\{\$(\d+)\}/g, (_, n) => price(n));
  const works = (g.works || []).map((n) => references.find((r) => r.name === n)).filter(Boolean);
  const url = absoluteUrl(`/${GUIDE_SLUGS[id][locale]}`, locale);
  const date = new Date(`${UPDATED}T12:00:00Z`).toLocaleDateString({ tr: 'tr-TR', en: 'en-GB', de: 'de-DE' }[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  const tables = {
    pages: () => [1, 2, 3, 5, 8, 10, 15, 20].map((p) => [`${p} ${locale !== 'tr' && p === 1 ? ui.pages.replace(/s$|n$/, '') : ui.pages}`, price(getBasePrice(p))]),
    extras: () => Object.entries(ui.extras).map(([k, label]) => [label, k === 'multilang' ? `${price(EXTRA_PRICES[k])} ${ui.perLang}` : price(EXTRA_PRICES[k])]),
    care: () => [1, 3, 9, 15].map((p, i) => [ui.care[i], `${price(MAINT[getTier(p)])}${ui.perMonth}`]),
    // Film paketleri ve aylık plan: fiyatlar reklam filmleri sayfasıyla aynı kaynaktan okunur
    films: () => [
      ...[['s15', 15], ['s30', 30], ['s60', 60]].map(([k, sec]) => [`${t(`aiVideo.packages.items.${k}.name`)} · ${sec} ${t('aiVideo.packages.seconds')}`, t(`aiVideo.packages.items.${k}.price`)]),
      [ui.social, `${t('aiVideo.monthly.price')} ${t('aiVideo.monthly.per')}`],
    ],
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#page`, url, name: g.title, description: g.desc, inLanguage: locale, dateModified: UPDATED,
        isPartOf: { '@id': `${BASE}/#website` }, publisher: { '@id': `${BASE}/#organization` }, about: { '@id': `${url}#service` }, breadcrumb: { '@id': `${url}#path` },
        ...(works[0] ? { primaryImageOfPage: `${BASE}${works[0].shot}-1440.webp` } : {}),
      },
      {
        '@type': 'Service', '@id': `${url}#service`, name: g.h1, description: money(g.answer), provider: { '@id': `${BASE}/#organization` },
        areaServed: id === 'antalya' ? [{ '@type': 'City', name: 'Antalya' }] : id === 'local' ? ['Kalkan', 'Kaş', 'Antalya'].map((name) => ({ '@type': 'Place', name })) : { '@type': 'Country', name: 'Türkiye' },
        ...(id === 'film' ? {} : { offers: { ...priceRangeOffer(locale), url: absoluteUrl('/projects', locale) } }),
      },
      { '@type': 'BreadcrumbList', '@id': `${url}#path`, itemListElement: [{ '@type': 'ListItem', position: 1, name: ui.home, item: absoluteUrl('/', locale) }, { '@type': 'ListItem', position: 2, name: g.nav, item: url }] },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };

  return (
    <article>
      <Seo title={g.title} desc={g.desc} type="article" schema={[schema]} />
      <SeaStage id={`rehber:${id}`}>
      {({ mode }) => (<>
      <header data-act="ust" className="dz-act dz-hero sp-guide" style={{ '--len': 1.3 }}>
        <div className="dz-pin">
        <div className="dz-copy">
          <nav aria-label="Breadcrumb">
            <ol className="sp-crumb">
              <li><Link to="/">{ui.home}</Link></li>
              <li aria-hidden><ChevronRight size={16} /></li>
              <li aria-current="page">{g.nav}</li>
            </ol>
          </nav>
          <h1>{g.h1}</h1>
          <p className="dz-lead">{money(g.answer)}</p>
          <div className="dz-row">
            <Link to="/contact" className="dz-btn">{g.cta || ui.cta} <ArrowRight size={19} aria-hidden /></Link>
            <Link to={g.calcTo || '/projects#fiyat'} className="dz-link">{g.calc || ui.calc}</Link>
          </div>
        </div>
        {mode === 'off' && <img className="dz-still" src={SCENE_STILL[id]} alt="" />}
        </div>
      </header>

        {g.blocks.map((b, i) => (
          <section key={b.h} data-act={`b${i}`} data-veil="wash" className="dz-act dz-flow sp-beside sp-read">
            <h2>{b.h}</h2>
            {b.p?.map((p) => <p key={p}>{money(p)}</p>)}
            {b.src && <p><a href={b.src.url} target="_blank" rel="noopener">{b.src.label}</a></p>}
            {b.list && <ul>{b.list.map((l) => <li key={l}>{money(l)}</li>)}</ul>}
            {b.steps && <ol>{b.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
            {b.after && <p>{money(b.after)}</p>}
            {b.table && <Table head={ui.head[b.table]} rows={tables[b.table]()} />}
            {b.more && <p><Link to={b.more.to} className="dz-link">{b.more.label}</Link></p>}
            {b.cmp && <Table head={b.cmp.head} rows={b.cmp.rows} wide={b.cmp.head.length > 2} />}
            {b.fee && <Fee ui={ui.fee} locale={locale} />}
          </section>
        ))}

        <div data-act="kalan" className="dz-act dz-flow sp-text">
        {works.length > 0 && (
          <section>
            <h2>{ui.works}</h2>
            <div className="sp-works" style={works.length > 1 ? undefined : { gridTemplateColumns: '1fr' }}>
              {works.map((w) => (
                <a key={w.name} href={w.url} target="_blank" rel="noopener" className="sp-work">
                  <img src={`${w.shot}-720.webp`} srcSet={`${w.shot}-720.webp 720w, ${w.shot}-1440.webp 1440w`} sizes={works.length > 1 ? '(min-width: 900px) 420px, 90vw' : '(min-width: 900px) 864px, 90vw'} width="1440" height="800" loading="lazy" alt={`${w.name}: ${w.scope[locale]}`} />
                  <h3>{w.name} <ArrowUpRight size={20} aria-hidden /></h3>
                  <p>{w.scope[locale]}</p>
                </a>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2>{ui.faq}</h2>
          <div className="sp-qa">{g.faq.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}</div>
        </section>

        <section>
          <nav aria-label={ui.more}>
            <h2>{ui.more}</h2>
            <ul className="sp-more">
              {GUIDE_IDS.filter((x) => x !== id).map((x) => <li key={x}><Link to={`/${GUIDE_SLUGS[x][locale]}`} className="dz-link">{getGuide(x, locale).nav}</Link></li>)}
            </ul>
            <p className="sp-fine">{ui.updated}: <time dateTime={UPDATED}>{date}</time></p>
          </nav>
        </section>
        </div>

      <End title={ui.ctaTitle} text={ui.ctaText} cta={ui.cta} />
      </>)}
      </SeaStage>
    </article>
  );
};

export default GuidePage;
