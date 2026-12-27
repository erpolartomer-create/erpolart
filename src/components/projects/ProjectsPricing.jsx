import { memo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ArrowRight, Plus, Minus } from 'lucide-react';
import { usePriceFormatter } from '../../hooks/useTemplates';
import { PENDING_ORDER, keep } from '../../lib/keep';
import { getTier, getBasePrice, MAINT, LANG_PRICE, EXTRA_PRICES } from '../../data/webPricing';

/* eslint-disable react/prop-types */

// ─────────────────────────────────────────────────────────────────────────────
// Özel proje fiyat hesaplayıcısı.
//
// FİYAT MANTIĞI SUNUCUYLA SENKRON: backend/src/config/pricing.js tutarı kendisi
// hesaplar ve istemciden gelen rakama güvenmez. src/data/webPricing.js'teki sabitler (getTier,
// getBasePrice, MAINT, EXTRA_PRICES, LANG_PRICE) orayla birebir aynıdır;
// birini değiştirirseniz ötekini de değiştirin, yoksa ödeme adımında tutar farklı çıkar.
// Tüm rakamlar USD'dir; Türkçede sabit ₺ karşılığı gösterilir (TRY_PER_USD).
// ─────────────────────────────────────────────────────────────────────────────

const MAX_PAGES = 20;

// okCorp: tek/iki sayfalık (Corporate) sitelerde eklenebilir mi?
const EXTRAS = [
  { key: 'ecommerce', price: EXTRA_PRICES.ecommerce, okCorp: false },
  { key: 'blog', price: EXTRA_PRICES.blog, okCorp: false },
  { key: 'admin', price: EXTRA_PRICES.admin, okCorp: false },
  { key: 'reservation', price: EXTRA_PRICES.reservation, okCorp: false },
  { key: 'multilang', price: EXTRA_PRICES.multilang, okCorp: true },
  { key: 'reviews', price: EXTRA_PRICES.reviews, okCorp: true },
  { key: 'livechat', price: EXTRA_PRICES.livechat, okCorp: true },
  { key: 'seo', price: EXTRA_PRICES.seo, okCorp: true },
  { key: 'branding', price: EXTRA_PRICES.branding, okCorp: true },
];

const TIERS = [
  { id: 'corporate', from: 1, to: 2 },
  { id: 'pro', from: 3, to: 8 },
  { id: 'premium', from: 9, to: 14 },
  { id: 'platinum', from: 15, to: 20 },
];

const Round = ({ onClick, disabled, label, children }) => (
  <button type="button" onClick={onClick} disabled={disabled} aria-label={label} className="sp-round">{children}</button>
);

// onChange({ pages, front }): denizdeki ekran sayısı ve öndeki ekran seçimle birlikte değişir
const FRONT = { reservation: 'booking', admin: 'panel', ecommerce: 'shop', blog: 'split' };

const ProjectsPricing = ({ onChange }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const price = usePriceFormatter(i18n.language);
  const p = (k, o) => t(`projectsHub.pricing.${k}`, o);

  const [pages, setPages] = useState(5);
  const [selected, setSelected] = useState(() => new Set());
  const [maintenance, setMaintenance] = useState(false);
  const [langCount, setLangCount] = useState(2);
  const [front, setFront] = useState('site');

  useEffect(() => { onChange?.({ pages, front }); }, [pages, front, onChange]);

  const tier = getTier(pages);
  const isCorp = tier === 'corporate';

  // Tek/iki sayfaya inince o pakette olmayan ekler kalkar
  useEffect(() => {
    if (!isCorp) return;
    setSelected((prev) => {
      const next = new Set([...prev].filter((k) => EXTRAS.find((e) => e.key === k)?.okCorp));
      return next.size === prev.size ? prev : next;
    });
  }, [isCorp]);

  const extraPrice = (key) => (key === 'multilang' ? (langCount - 1) * LANG_PRICE : EXTRAS.find((e) => e.key === key)?.price ?? 0);
  const chosen = EXTRAS.filter((e) => selected.has(e.key));
  const base = getBasePrice(pages);
  const extTotal = chosen.reduce((s, e) => s + extraPrice(e.key), 0);
  const total = base + extTotal;
  const monthly = maintenance ? MAINT[tier] : 0;

  const toggle = (key) => {
    setFront(!selected.has(key) && FRONT[key] ? FRONT[key] : 'site');
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) { next.delete(key); if (key === 'multilang') setLangCount(2); } else next.add(key);
      return next;
    });
  };

  const proceed = () => {
    // Sunucu tutarı pages / extras / langCount üzerinden yeniden hesaplar
    const orderState = { source: 'projects', tier, pages, langCount, base, extras: [...selected], extTotal, total, maintenance, monthly };
    // Giriş sayfayı baştan açabilir (Google ile giriş, yeni sekmede e-posta doğrulaması): seçim tarayıcıda yarım saat saklanır
    keep(PENDING_ORDER, orderState);
    navigate('/order', { state: orderState });
  };

  const features = t(`projectsPage.pricing.${tier}.features`, { returnObjects: true });
  const tierName = t(`projectsPage.pricing.${tier}.tierName`);

  return (
    <div className="sp-calc">
      <div>
        <section>
          <h3>{p('step1')}</h3>
          <p>{p('step1Hint')}</p>
          <div className="sp-count">
            <Round onClick={() => setPages((n) => Math.max(1, n - 1))} disabled={pages === 1} label={p('fewer')}><Minus size={20} /></Round>
            <output><b>{pages}</b>{p(pages === 1 ? 'pageOne' : 'pages')}</output>
            <Round onClick={() => setPages((n) => Math.min(MAX_PAGES, n + 1))} disabled={pages === MAX_PAGES} label={p('more')}><Plus size={20} /></Round>
          </div>
          <input type="range" min={1} max={MAX_PAGES} step={1} value={pages} onChange={(e) => setPages(Number(e.target.value))} aria-label={p('step1')} aria-valuetext={`${pages} ${p(pages === 1 ? 'pageOne' : 'pages')} · ${tierName}`} />
          {/* Hangi aralık hangi paket */}
          <div className="sp-tiers">
            {TIERS.map((x) => (
              <button key={x.id} type="button" onClick={() => setPages(x.from)} aria-pressed={x.id === tier}>
                {t(`projectsPage.pricing.${x.id}.tierName`)}<span>{x.from}–{x.to}</span>
              </button>
            ))}
          </div>
          {isCorp && <p role="status" className="sp-fine">{p('fewPages')}</p>}
        </section>

        <section>
          <h3>{p('step2')}: {tierName}</h3>
          <ul className="sp-has">
            {Array.isArray(features) && features.map((f) => <li key={f}><Check size={20} aria-hidden /> {f}</li>)}
          </ul>
        </section>

        <section>
          <h3>{p('step3')}</h3>
          <p>{p('step3Hint')}</p>
          <ul className="sp-adds">
            {EXTRAS.map(({ key, price: usd, okCorp }) => {
              const avail = okCorp || !isCorp;
              const on = selected.has(key);
              const isLang = key === 'multilang';
              return (
                <li key={key} data-off={avail ? undefined : ''}>
                  <label>
                    <input type="checkbox" checked={on} disabled={!avail} onChange={() => toggle(key)} />
                    <b>{t(`projectsPage.pricing.extras.${key}`)}</b>
                    <b>+{price(isLang && on ? extraPrice(key) : usd)}</b>
                    <small>{avail ? t(`projectsPage.pricing.extrasDesc.${key}`) : p('onePageOnly')}</small>
                  </label>
                  {isLang && on && (
                    <div className="sp-langs">
                      <Round onClick={() => setLangCount((n) => Math.max(2, n - 1))} disabled={langCount <= 2} label={p('fewerLangs')}><Minus size={18} /></Round>
                      <span>{langCount} {p('langs')}</span>
                      <Round onClick={() => setLangCount((n) => Math.min(6, n + 1))} disabled={langCount >= 6} label={p('moreLangs')}><Plus size={18} /></Round>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h3>{p('step4')}</h3>
          <ul className="sp-adds">
            <li>
              <label>
                <input type="checkbox" checked={maintenance} onChange={() => setMaintenance((m) => !m)} />
                <b>{p('monthly')}</b>
                <b>{price(MAINT[tier])}{p('perMonth')}</b>
                <small>{p('maintText')}</small>
              </label>
            </li>
          </ul>
        </section>
      </div>

      {/* Özet: masaüstünde yanda sabit, telefonda altta */}
      <aside aria-live="polite" className="sp-sum">
        <h3>{p('summary')}: {tierName}</h3>
        <dl>
          <div><dt>{p('base', { count: pages })}</dt><dd>{price(base)}</dd></div>
          {chosen.map((e) => (
            <div key={e.key}>
              <dt>{t(`projectsPage.pricing.extras.${e.key}`)}{e.key === 'multilang' ? ` (${langCount} ${p('langs')})` : ''}</dt>
              <dd>+{price(extraPrice(e.key))}</dd>
            </div>
          ))}
          <div><dt>{p('monthly')}</dt><dd>{maintenance ? `${price(monthly)}${p('perMonth')}` : p('none')}</dd></div>
        </dl>
        <div className="sp-pay-row">
          <div className="sp-total">{p('total')}<p>{price(total)}</p></div>
          <button type="button" onClick={proceed} className="dz-btn">{p('cta')} <ArrowRight size={19} aria-hidden /></button>
        </div>
        <small>{p('note')}</small>
        <small>{p('usdNote')}</small>
      </aside>
    </div>
  );
};

// Sayfa kaydırılırken bölüm adımı her değiştiğinde hesaplayıcı yeniden çizilmesin
export default memo(ProjectsPricing);
