import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, Copy, ExternalLink, MessageCircle, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import { toast } from '../../components/Toast';
import OfferForm from '../../components/admin/OfferForm';
import { Box, Confirm, Facts, Mail, Page, Records, Tabs } from '../../components/admin/AdminParts';
import { useQuery } from '../../components/admin/adminTools';
import { usePriceFormatter as priceIn } from '../../hooks/useTemplates';
import { OFFER_KINDS, OFFER_LANGS, FILMS } from '../../data/offers';
import { OFFER_STATES, STATES, has, mailLink, waLink } from '../../data/crm';
import { letter } from '../../locales/replies';
import { localizedPath } from '../../lib/locale';
import { day } from '../../lib/when';

/* eslint-disable react/prop-types */

// Teklifler. Her teklifin müşteriye açık bir sayfası vardır (ProposalPage.jsx); ödeme de oradan yapılır.
const langOf = (p) => p.f.lang || 'tr';
const linkOf = (p) => `${window.location.origin}${localizedPath(`/proposal/${p.id}`, langOf(p))}`;
const priceOf = (p) => priceIn(langOf(p))(p.amount);
const nameOf = (p) => p.lead_name || p.lead_email || 'Adsız müşteri';

const Detail = ({ offer: p, onEdit, onCopy, onClose }) => {
  const { t } = useTranslation();
  const { people, leads } = useCrm();
  const { mailOffer, removeOffer, markLead } = useAdminData();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState(false);
  const { f } = p;
  const link = linkOf(p);
  const person = people.find((x) => x.key === p.lead_email);
  const wishes = leads.filter((l) => l.offerId === p.id);
  const words = (kind) => letter(kind, langOf(p), { ad: p.lead_name, is: p.project_name, link });
  const wa = waLink(person?.phone, words(f.sent_at ? 'remind' : 'offer').text);
  const remind = words('remind');

  const send = async () => {
    setBusy(true);
    const error = await mailOffer(p.id);
    setBusy(false);
    if (error) toast.error(`E-posta gönderilemedi: ${error.message}`);
    else toast.success(`Teklif ${p.lead_email} adresine gönderildi.`);
  };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { toast.error('Bağlantı kopyalanamadı.'); }
  };
  const remove = async () => {
    setAsk(false);
    const error = await removeOffer(p.id);
    if (error) { toast.error(`Teklif geri çekilemedi: ${error.message}`); return; }
    toast.success('Teklif geri çekildi.');
    onClose();
  };

  return (
    <Box title={p.project_name || 'Teklif'} sub={`${nameOf(p)}, ${day(p.created_at)}`} onClose={onClose}>
      <p className="sp-state" data-state={p.state} style={{ marginTop: '0.9rem' }}>{OFFER_STATES[p.state]}</p>
      <div className="ad-link">
        <a href={link} target="_blank" rel="noopener noreferrer">{link.replace(/^https?:\/\//, '')}</a>
        <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={copyLink}>{copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />} {copied ? 'Kopyalandı' : 'Kopyala'}</button>
      </div>
      {p.state !== 'paid' && (
        <div className="ad-reach">
          {p.lead_email && <button type="button" className={`dz-btn dz-btn-s${f.sent_at ? ' sp-ghost' : ''}`} disabled={busy} onClick={send}><Send size={18} aria-hidden /> {busy ? 'Gönderiliyor…' : f.sent_at ? 'E-postayı yeniden gönder' : 'E-postayla gönder'}</button>}
          {wa && <a className="dz-btn dz-btn-s sp-ghost" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden /> WhatsApp</a>}
          {f.sent_at && p.state === 'open' && <a className="dz-btn dz-btn-s" href={mailLink(p.lead_email, remind.subject, remind.text)}>Hatırlatma yaz</a>}
        </div>
      )}

      {wishes.length > 0 && (
        <section>
          <h3>Değişiklik istekleri</h3>
          {wishes.map((l) => (
            <div key={l.id}>
              <p className="ad-quote">{l.text}</p>
              <p className="ad-act"><small>{day(l.at)}{l.stage !== 'new' && ', cevaplandı'}</small></p>
              {l.stage === 'new' && (
                <div className="ad-reach">
                  <button type="button" className="dz-btn dz-btn-s" onClick={onEdit}><Pencil size={18} aria-hidden /> Teklifi düzenle</button>
                  <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={() => markLead(l.id, true)}><Check size={18} aria-hidden /> Cevaplandı</button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      <Facts rows={[
        ['Tutar', priceOf(p)],
        ['Teslim süresi', p.timeline],
        ['Revizyon hakkı', f.revision_limit != null && `${f.revision_limit} tur`],
        ['İşin türü', OFFER_KINDS[f.kind]],
        ['Sayfa sayısı', f.pages],
        ['Ek hizmetler', f.extras?.length > 0 && f.extras.map((k) => t(`projectsPage.pricing.extras.${k}`, { defaultValue: k })).join(', ')],
        ['Dil sayısı', f.langCount > 1 && f.langCount],
        ['Filmin süresi', FILMS[f.film] && `${FILMS[f.film].sec} saniye`],
        ['Yapılacaklar', f.items?.length > 0 && <ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul>],
        ['Paket', f.tier],
        ['Modüller', f.modules?.join(', ')],
        ['Teknolojiler', f.tech?.join(', ')],
        ['Notunuz', f.note],
        ['Teklifin dili', OFFER_LANGS[langOf(p)]],
        ['E-postası', f.sent_at ? `${day(f.sent_at)} günü gönderildi` : 'Panelden gönderilmedi'],
        ['Sipariş', p.order && <Link to={`/admin/orders?siparis=${p.order.id}`}>{STATES[p.order.status] || p.order.status}, siparişi aç</Link>],
        ['Müşteri', person && <Link to={`/admin/customers?musteri=${encodeURIComponent(person.key)}`}>Müşteri kartını aç</Link>],
      ]} />

      <section className="ad-act">
        {p.state !== 'paid' && <button type="button" className="dz-link" onClick={onEdit}><Pencil size={18} aria-hidden /> Düzenle</button>}
        <button type="button" className="dz-link" onClick={onCopy}><Copy size={18} aria-hidden /> Kopyasını hazırla</button>
        <a className="dz-link" href={link} target="_blank" rel="noopener noreferrer"><ExternalLink size={18} aria-hidden /> Müşterinin gördüğü sayfa</a>
        {!p.order && <button type="button" className="dz-link" onClick={() => setAsk(true)}><Trash2 size={18} aria-hidden /> Geri çek</button>}
      </section>
      {ask && <Confirm title="Teklif geri çekilsin mi?" text="Teklif silinir ve müşterideki bağlantı açılmaz olur. Bu işlem geri alınamaz." yes="Evet, geri çek" onYes={remove} onClose={() => setAsk(false)} />}
    </Box>
  );
};

const LISTS = [['hepsi', 'Hepsi'], ...Object.entries(OFFER_STATES)];

const AdminOffers = () => {
  const { offers, leads, people } = useCrm();
  const state = useAdminData((s) => s.state);
  const [query, setQuery] = useQuery();
  const [q, setQ] = useState('');
  const get = (k) => query.get(k);
  const byId = (id) => offers.find((p) => p.id === id);

  // Form: ?yeni=1 (&talep= ya da &kime=) · ?kopya= · ?duzenle=
  if (get('yeni') || get('kopya') || get('duzenle')) {
    if (state.offers === 'loading' || state.leads === 'loading') return <p className="ad-none" role="status">Yükleniyor…</p>;
    const id = get('duzenle'); const offer = byId(id || get('kopya'));
    if (id && !offer) return <Page title="Teklifler"><p className="ad-none">Bu teklif artık yok. <Link to="/admin/offers" className="underline">Bütün teklifler</Link></p></Page>;
    const clear = { yeni: null, talep: null, kime: null, kopya: null, duzenle: null };
    return (
      <OfferForm
        offer={offer} id={id} lead={leads.find((l) => l.id === get('talep'))} person={people.find((p) => p.key === get('kime'))}
        onDone={(done) => { setQuery({ ...clear, teklif: done }, { replace: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }}
        onBack={() => setQuery({ ...clear, teklif: id || get('kopya') }, { replace: true })}
      />
    );
  }

  const on = get('durum') || 'hepsi';
  const found = offers.filter((p) => has(q, p.lead_name, p.lead_email, p.project_name));
  const of = (id) => (id === 'hepsi' ? found : found.filter((p) => p.state === id));
  const current = byId(get('teklif'));

  return (
    <Page title="Teklifler" action={<Link to="/admin/offers?yeni=1" className="dz-btn dz-btn-s"><Plus size={19} aria-hidden /> Yeni teklif</Link>}>
      <Records of="offers" none="Henüz teklif yok.">
        <div className="ad-tools">
          <label className="sp-field"><span className="sr-only">Tekliflerde ara</span><input type="search" placeholder="Ad, e-posta, iş" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Tabs label="Durum" items={LISTS.map(([id, name]) => [id, name, of(id).length])} on={on} onPick={(id) => setQuery({ durum: id === 'hepsi' ? null : id }, { replace: true })} />
        </div>
        {!of(on).length && <p className="ad-none" role="status">{q ? 'Aramanıza uyan teklif yok.' : 'Bu listede teklif yok.'}</p>}
        <ul className="ad-list">
          {of(on).map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => setQuery({ teklif: p.id })}>
                <span><b><Mail>{nameOf(p)}</Mail></b><small>{p.lead_name && p.lead_email}</small></span>
                <span>{p.project_name}<small>{day(p.created_at)}</small></span>
                <span className="ad-sum">{priceOf(p)}</span>
                <span className="sp-state" data-state={p.state}>{OFFER_STATES[p.state]}</span>
              </button>
            </li>
          ))}
        </ul>
      </Records>
      {current && <Detail key={current.id} offer={current} onEdit={() => setQuery({ teklif: null, duzenle: current.id })} onCopy={() => setQuery({ teklif: null, kopya: current.id })} onClose={() => setQuery({ teklif: null })} />}
    </Page>
  );
};

export default AdminOffers;
