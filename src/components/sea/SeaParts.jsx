import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Phone } from 'lucide-react';
import { PHONE, PHONE_HREF } from '../../data/contact';
import { getLocale, ogImage } from '../../lib/locale';

/* eslint-disable react/prop-types */

// İç sayfaların ortak parçaları. Görünüm: sea-page.css

export const Seo = ({ title, desc, type = 'website', schema = [] }) => (
  <Helmet>
    <title>{title}</title>
    <meta name="description" content={desc} />
    <meta property="og:type" content={type} />
    <meta property="og:site_name" content="ErpolArt" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={desc} />
    <meta property="og:image" content={ogImage(getLocale())} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={desc} />
    <meta name="twitter:image" content={ogImage(getLocale())} />
    {schema.map((s, i) => <script key={i} type="application/ld+json">{JSON.stringify(s)}</script>)}
  </Helmet>
);

export const faqSchema = (items) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const Head = ({ title, text, children }) => (
  <div className="sp-head"><h2>{title}</h2>{text && <p className="dz-lead">{text}</p>}{children}</div>
);

// Yanıtlar kapalıyken de HTML'dedir
export const Ask = ({ id = 'sss', title, items, children }) => (
  <section id={id} data-act={id} className="dz-act dz-flow dz-ask">
    <div><h2>{title}</h2>{children}</div>
    <div>
      {items.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary><h3>{f.q}</h3><ChevronDown size={24} aria-hidden /></summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  </section>
);

// Sayfa sonu: gün doğumu, sudaki ekranlar ve tek çağrı
export const End = ({ title, text, cta, to = '/contact', children }) => (
  <section data-act="son" className="dz-act dz-final">
    <div className="dz-pin">
      <div className="dz-copy">
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        <div className="dz-row">
          <Link to={to} className="dz-btn">{cta} <ArrowRight size={19} aria-hidden /></Link>
          {children || <a href={PHONE_HREF} className="dz-link dz-tel"><Phone size={18} aria-hidden /> {PHONE}</a>}
        </div>
      </div>
    </div>
  </section>
);

// Sabitlenen bölümde aynı yerde sırayla görünen metinler; hepsi HTML'dedir
export const Beats = ({ on = 0, items }) => (
  <div className="dz-beats">{items.map((x, i) => <div key={x.title} data-on={on === i}><h3>{x.title}</h3><p>{x.text}</p>{x.more}</div>)}</div>
);

// Bölümün adımları: öndeki kalınlaşır, tıklanınca o adıma kaydırır
const goStep = (id, i, n) => () => {
  const s = document.querySelector(`[data-act="${id}"]`); if (!s) return;
  window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / n) * Math.max(0, s.offsetHeight - window.innerHeight) });
};
export const Steps = ({ id, on = 0, names }) => (
  <ol className="sp-steps">
    {names.map((x, i) => <li key={x} data-on={on === i}><button type="button" onClick={goStep(id, i, names.length)} aria-current={on === i || undefined}>{x}</button></li>)}
  </ol>
);
