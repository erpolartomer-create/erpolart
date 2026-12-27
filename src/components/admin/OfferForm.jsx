import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import { toast } from '../Toast';
import { Tabs, Title } from './AdminParts';
import { usePriceFormatter } from '../../hooks/useTemplates';
import { EXTRA_PRICES, LANG_PRICE, getBasePrice, getTier } from '../../data/webPricing';
import { FILMS, OFFER_KINDS, OFFER_LANGS, extraPrice, fromUsd, suggest, toUsd, unitOf } from '../../data/offers';
import { TIERS, mailKey } from '../../data/crm';

/* eslint-disable react/prop-types */

// Teklif formu. Ad, tutar, süre ve revizyon hakkı seçilene göre sitedeki fiyatlarla dolar (data/offers.js → suggest);
// elle yazılan alan "own" içinde durur ve öneri değişse de korunur.
const BIG = ['ecommerce', 'blog', 'admin', 'reservation']; // tek ya da iki sayfalık siteye eklenmez (ProjectsPricing.jsx ile aynı)
const LANGS = Object.entries(OFFER_LANGS);
const EMPTY = { name: '', email: '', lang: 'tr', kind: 'site', pages: 5, extras: [], langCount: 2, film: 's30', items: '', note: '' };

// Talepte yazana göre ilk seçimler
const fromLead = (l) => {
  const film = Object.keys(FILMS).find((k) => new RegExp(`\\b${FILMS[k].sec}\\b`).test(l.pack || ''));
  const pick = {
    booking: { pages: 3, extras: ['reservation'] },
    ecommerce: { extras: ['ecommerce'] },
    ai_video: { kind: 'film', film: film || 's30' },
    social_media: { kind: 'custom' },
    other: { kind: 'custom' },
    ai_saas: { kind: 'custom' }, automation: { kind: 'custom' }, enterprise: { kind: 'custom' }, // formun önceki hâlinden
  }[l.service];
  return { ...EMPTY, name: l.name, email: l.email, lang: l.lang, ...pick };
};
// Kayıtlı teklif. Eski biçimdekiler (modül ve teknoloji listesi) "Özel iş" olarak açılır
const fromOffer = ({ lead_name, lead_email, f }) => ({
  ...EMPTY,
  name: lead_name, email: lead_email,
  kind: f.kind || 'custom', lang: f.lang || 'tr',
  pages: f.pages || EMPTY.pages, extras: f.extras || [], langCount: Math.max(2, f.langCount || 2), film: f.film || EMPTY.film,
  items: (f.items || [...(f.modules || []), ...(f.tech?.length ? [`Teknoloji: ${f.tech.join(', ')}`] : [])]).join('\n'),
  note: f.note || '',
});
const ownOf = (p, x, t) => {
  const hint = suggest(x, t);
  const own = {};
  if (p.project_name !== hint.name) own.name = p.project_name;
  if (Number(p.amount) !== hint.usd) own.price = String(fromUsd(p.amount, x.lang));
  if ((p.timeline || '') !== hint.timeline) own.timeline = p.timeline || '';
  if ((p.f.revision_limit ?? '') !== hint.rounds) own.rounds = p.f.revision_limit ?? '';
  return own;
};

const Step = ({ value, min, max, less, more, onChange, children }) => (
  <>
    <button type="button" className="sp-round" aria-label={less} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={19} aria-hidden /></button>
    {children}
    <button type="button" className="sp-round" aria-label={more} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={19} aria-hidden /></button>
  </>
);

// offer: düzenlenen ya da kopyalanan teklif · id: düzenlemede teklifin numarası · lead, person: kime hazırlandığı
const OfferForm = ({ offer, id, lead, person, onDone, onBack }) => {
  const { t, i18n } = useTranslation();
  const { people, leads } = useCrm();
  const { saveOffer, markLead } = useAdminData();
  const [x, setX] = useState(() => {
    if (offer) return fromOffer(offer);
    if (lead) return fromLead(lead);
    return person ? { ...EMPTY, name: person.name === person.email ? '' : person.name, email: person.email, lang: person.orders[0]?.lang || person.leads[0]?.lang || 'tr' } : EMPTY;
  });
  const [own, setOwn] = useState(() => (offer ? ownOf(offer, x, i18n.getFixedT(x.lang)) : {}));
  const [busy, setBusy] = useState(false);
  const set = (fields) => setX((old) => ({ ...old, ...fields }));
  const type = (k) => (e) => setOwn((old) => ({ ...old, [k]: e.target.value }));

  const hint = suggest(x, i18n.getFixedT(x.lang));
  const unit = unitOf(x.lang);
  const show = usePriceFormatter(x.lang);
  const name = own.name ?? hint.name;
  const price = own.price ?? (hint.usd ? String(fromUsd(hint.usd, x.lang)) : '');
  const timeline = own.timeline ?? hint.timeline;
  const rounds = own.rounds ?? hint.rounds;
  const usd = toUsd(price, x.lang);
  const small = x.pages <= 2;
  const extras = x.extras.filter((k) => !(small && BIG.includes(k)));
  const extraName = (k) => t(`projectsPage.pricing.extras.${k}`);

  const setPages = (pages) => set({ pages, extras: pages <= 2 ? x.extras.filter((k) => !BIG.includes(k)) : x.extras });
  const setLang = (lang) => { if (own.price) setOwn({ ...own, price: String(fromUsd(usd, lang)) }); set({ lang }); };
  // Bilinen bir adres yazılınca adı da gelir
  const setEmail = (e) => {
    const email = e.target.value; const known = people.find((p) => p.key === mailKey(email));
    set({ email, ...(known && !x.name && known.name !== known.email && { name: known.name }) });
  };

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const lines = x.items.split('\n').map((s) => s.trim()).filter(Boolean);
    const features = {
      kind: x.kind, lang: x.lang,
      ...(x.kind === 'site' && { pages: x.pages, extras, langCount: extras.includes('multilang') ? x.langCount : 1 }),
      ...(x.kind === 'film' && { film: x.film }),
      items: lines, note: x.note.trim(), revision_limit: rounds === '' ? null : Number(rounds),
      ...(id && offer.f.sent_at && { sent_at: offer.f.sent_at }),
    };
    const email = mailKey(x.email);
    const { data, error } = await saveOffer(id, {
      lead_name: x.name.trim(), lead_email: email || 'No Email', // sütun boş bırakılamaz; panel @ işareti olmayanı adres saymaz
      amount: usd, timeline: timeline.trim(), project_name: name.trim(), features: JSON.stringify(features),
    });
    setBusy(false);
    if (error) { toast.error(`Teklif kaydedilemedi: ${error.message}`); return; }
    // Cevabı bu teklif olan talepler bekleyenlerden çıkar
    leads.filter((l) => l.stage === 'new' && (l.offerId === id ? id : l.id === lead?.id && l.email !== email)).forEach((l) => markLead(l.id, true));
    toast.success(id ? 'Teklif güncellendi.' : 'Teklif hazır.');
    onDone(data.id);
  };

  return (
    <>
      <Title>{id ? 'Teklifi düzenle' : 'Yeni teklif'}</Title>
      <button type="button" className="dz-link" onClick={onBack}><ArrowLeft size={20} aria-hidden /> Vazgeç</button>
      <h1 style={{ margin: '0.6rem 0 2rem' }}>{id ? 'Teklifi düzenle' : 'Yeni teklif'}</h1>
      {lead?.text && <p className="ad-quote ad-said">{lead.text}</p>}

      <form className="ad-make" onSubmit={save}>
        <div>
          <section>
            <h2>Kime</h2>
            <div className="sp-form">
              <label className="sp-field">Adı<input required maxLength={120} autoComplete="off" value={x.name} onChange={(e) => set({ name: e.target.value })} /></label>
              <label className="sp-field">E-posta adresi
                <input type="email" maxLength={254} autoComplete="off" list="kisiler" value={x.email} onChange={setEmail} />
                <datalist id="kisiler">{people.filter((p) => p.email).map((p) => <option key={p.key} value={p.email}>{p.name}</option>)}</datalist>
              </label>
              <div className="sp-full"><p className="ad-label">Teklifin dili</p><Tabs label="Teklifin dili" items={LANGS} on={x.lang} onPick={setLang} /></div>
            </div>
          </section>

          <section>
            <h2>Ne yapılacak</h2>
            <div className="ad-pickone"><Tabs label="İşin türü" items={Object.entries(OFFER_KINDS)} on={x.kind} onPick={(kind) => { set({ kind }); setOwn({}); }} /></div>

            {x.kind === 'site' && (
              <>
                <div className="sp-count">
                  <Step value={x.pages} min={1} max={20} less="Bir sayfa azalt" more="Bir sayfa ekle" onChange={setPages}><output><b>{x.pages}</b>sayfa</output></Step>
                  <p>{TIERS[getTier(x.pages)]} paket</p>
                </div>
                <ul className="sp-adds">
                  {Object.keys(EXTRA_PRICES).map((k) => {
                    const on = extras.includes(k); const off = small && BIG.includes(k);
                    return (
                      <li key={k} data-off={off ? '' : undefined}>
                        <label>
                          <input type="checkbox" checked={on} disabled={off} onChange={() => set({ extras: on ? extras.filter((y) => y !== k) : [...extras, k] })} />
                          <b>{extraName(k)}</b>
                          <b>+{show(k === 'multilang' && !on ? LANG_PRICE : extraPrice(k, x.langCount))}</b>
                          {off && <small>En az 3 sayfalık sitelerde</small>}
                        </label>
                        {k === 'multilang' && on && (
                          <div className="sp-langs"><Step value={x.langCount} min={2} max={6} less="Bir dil azalt" more="Bir dil ekle" onChange={(langCount) => set({ langCount })}><span>{x.langCount} dil</span></Step></div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {x.kind === 'film' && <div className="ad-pickone"><Tabs label="Filmin süresi" items={Object.entries(FILMS).map(([k, v]) => [k, `${v.sec} saniye`, show(v.usd)])} on={x.film} onPick={(film) => { set({ film }); setOwn({}); }} /></div>}

            <label className="sp-field ad-gap">{x.kind === 'custom' ? 'Yapılacaklar, her satıra bir madde' : 'Ayrıca dahil olanlar, her satıra bir madde (isteğe bağlı)'}
              <textarea value={x.items} required={x.kind === 'custom'} maxLength={3000} onChange={(e) => set({ items: e.target.value })} />
            </label>
          </section>

          <section>
            <h2>Fiyat ve süre</h2>
            <div className="sp-form">
              <label className="sp-field sp-full">İşin adı<input required maxLength={160} value={name} onChange={type('name')} /></label>
              <label className="sp-field">Tutar ({unit.sign})
                <input type="number" inputMode="numeric" required min={unit.step} step="any" value={price} onChange={type('price')} onBlur={() => { if (own.price) setOwn({ ...own, price: String(fromUsd(usd, x.lang)) }); }} />
              </label>
              <label className="sp-field">Teslim süresi<input maxLength={80} value={timeline} onChange={type('timeline')} placeholder="Örneğin: 4 hafta" /></label>
              <label className="sp-field">Revizyon hakkı (tur)<input type="number" inputMode="numeric" min={0} max={50} step={1} value={rounds} onChange={type('rounds')} placeholder="Yazılmazsa görünmez" /></label>
            </div>
          </section>

          <section>
            <h2>Müşteriye notunuz</h2>
            <label className="sp-field ad-gap">Teklif sayfasında görünür (isteğe bağlı)<textarea value={x.note} maxLength={2000} onChange={(e) => set({ note: e.target.value })} /></label>
          </section>
        </div>

        <aside className="sp-sum">
          <h3>{name || 'İşin adı'}</h3>
          <div className="sp-total"><p>{show(usd)}</p></div>
          <dl>
            {x.kind === 'site' && <div><dt>{x.pages} sayfa</dt><dd>{show(getBasePrice(x.pages))}</dd></div>}
            {x.kind === 'site' && extras.map((k) => <div key={k}><dt>{extraName(k)}{k === 'multilang' && ` (${x.langCount} dil)`}</dt><dd>+{show(extraPrice(k, x.langCount))}</dd></div>)}
            {hint.usd > 0 && usd !== hint.usd && <div><dt>Sitedeki fiyatı</dt><dd>{show(hint.usd)}</dd></div>}
            {timeline && <div><dt>Teslim süresi</dt><dd>{timeline}</dd></div>}
            {rounds !== '' && <div><dt>Revizyon hakkı</dt><dd>{rounds} tur</dd></div>}
          </dl>
          {hint.usd > 0 && usd !== hint.usd && <button type="button" className="dz-link" onClick={() => setOwn((old) => ({ ...old, price: undefined }))}>Sitedeki fiyata dön</button>}
          <button type="submit" className="dz-btn" disabled={busy}>{busy ? 'Kaydediliyor…' : id ? 'Değişiklikleri kaydet' : 'Teklifi oluştur'}</button>
          <small>{id ? 'Bağlantı aynı kalır, müşteri sayfada yeni hâlini görür.' : 'Müşteriye henüz bir şey gitmez. Bağlantıyı sonraki adımda siz yollarsınız.'}</small>
        </aside>
      </form>
    </>
  );
};

export default OfferForm;
