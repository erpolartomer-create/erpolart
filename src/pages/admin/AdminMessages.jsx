import { Link } from 'react-router-dom';
import { ArrowLeft, Check, FileText, Undo2 } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import { toast } from '../../components/Toast';
import { Facts, Mail, Page, Reach, Records, Tabs } from '../../components/admin/AdminParts';
import { useQuery, useWide } from '../../components/admin/adminTools';
import { STAGES, mailHref, telLink } from '../../data/crm';
import { letter } from '../../locales/replies';
import { day, seen } from '../../lib/when';

/* eslint-disable react/prop-types */

// Talepler: iletişim formu, reklam filmi formu, teklif sayfasındaki değişiklik istekleri ve sohbette
// iletişim bilgisi bırakanlar tek listede. Kaydın biçimi ve aşaması: data/crm.js → readLead, stageOf
const LISTS = [
  ['bekleyen', 'Bekleyen', ['new']],
  ['teklif', 'Teklif verildi', ['offered']],
  ['siparis', 'Siparişe dönen', ['ordered', 'customer']],
  ['hepsi', 'Hepsi', null],
];
const NONE = {
  bekleyen: 'Cevap bekleyen talep yok.',
  teklif: 'Teklif verip sonucunu beklediğiniz talep yok.',
  siparis: 'Siparişe dönen talep yok.',
};
// Ödeme sayfasının bıraktığı kopya, siparişi kayıtlıysa burada tekrar görünmez
const copyOf = (l) => l.kind === 'order' && l.stage !== 'old';

const Lead = ({ lead: l, onBack, onDone }) => {
  const { people, offers } = useCrm();
  const { leads, markLead } = useAdminData();
  const person = people.find((p) => p.key === l.key);
  const mine = l.offerId ? offers.filter((p) => p.id === l.offerId) : offers.filter((p) => l.email && p.lead_email === l.email);
  const kept = leads.some((x) => 'done_at' in x); // işaret veritabanına yazılabiliyor mu

  const mark = async (on) => {
    const error = await markLead(l.id, on);
    if (error) { toast.error(`İşaretlenemedi: ${error.message}`); return; }
    toast.success(on ? `${l.who} cevaplandı olarak işaretlendi.` : `${l.who} yeniden bekleyenlerde.`);
    if (on) onDone();
  };

  return (
    <article className="ad-open">
      <button type="button" className="dz-link ad-back" onClick={onBack}><ArrowLeft size={20} aria-hidden /> Bütün talepler</button>
      <h2><Mail>{l.who}</Mail></h2>
      <p className="sp-state" data-state={l.stage}>{STAGES[l.stage]}</p>
      {l.text ? <p className="ad-quote">{l.text}</p> : <p className="ad-none">Mesaj yazmadı.</p>}
      <Reach email={l.email} phone={l.phone} letter={letter('lead', l.lang, { ad: l.name })} />
      <div className="ad-act">
        {mine.length > 0 && l.offerId
          ? <Link to={`/admin/offers?duzenle=${l.offerId}`} className="dz-link"><FileText size={19} aria-hidden /> Teklifi düzenle</Link>
          : l.email && <Link to={`/admin/offers?yeni=1&talep=${l.id}`} className="dz-link"><FileText size={19} aria-hidden /> Teklif hazırla</Link>}
        {l.stage === 'new' && <button type="button" className="dz-link" onClick={() => mark(true)}><Check size={19} aria-hidden /> Cevaplandı</button>}
        {l.stage === 'done' && l.doneAt && <button type="button" className="dz-link" onClick={() => mark(false)}><Undo2 size={19} aria-hidden /> Bekleyenlere geri al</button>}
      </div>
      <Facts rows={[
        ['Konu', l.what],
        ['Paket', l.pack],
        ['Bütçe', l.budget],
        ['Ne zaman', l.when],
        ['E-posta', l.email && <a href={mailHref(l.email)}><Mail>{l.email}</Mail></a>],
        ['Telefon', l.phone && <a href={telLink(l.phone)}>{l.phone}</a>],
        ['Firma', l.company],
        ['Geldiği tarih', day(l.at)],
        ['Sohbet', l.session && <Link to={`/admin/chat?oturum=${encodeURIComponent(l.session)}`}>Konuşmayı aç</Link>],
        ['Teklif', mine.length > 0 && <Link to={`/admin/offers?teklif=${mine[0].id}`}>{mine[0].project_name}</Link>],
        ['Geçmişi', person && <Link to={`/admin/customers?musteri=${encodeURIComponent(person.key)}`}>{person.leads.length + person.orders.length + person.offers.length > 1 ? 'Başka kayıtları da var, kartını aç' : 'Müşteri kartını aç'}</Link>],
        ['İşaret', l.doneAt && !kept && 'Yalnızca bu tarayıcıda duruyor'],
      ]} />
    </article>
  );
};

const AdminMessages = () => {
  const leads = useCrm().leads.filter((l) => !copyOf(l));
  const wide = useWide();
  const [query, setQuery] = useQuery();

  const chosen = leads.find((l) => l.id === query.get('talep'));
  // Bağlantıyla açılan talep bekleyenlerde değilse liste "Hepsi" olur
  const on = query.get('liste') || (chosen && chosen.stage !== 'new' ? 'hepsi' : 'bekleyen');
  const of = (id) => { const want = LISTS.find((x) => x[0] === id)?.[2]; return want ? leads.filter((l) => want.includes(l.stage)) : leads; };
  const rows = of(on);
  const current = chosen || (wide ? rows[0] : null); // geniş ekranda ilki açık gelir, telefonda önce liste görünür
  const pick = (id) => { setQuery({ talep: id }, { replace: Boolean(chosen && id) }); window.scrollTo({ top: 0, behavior: 'instant' }); };

  return (
    <Page title="Talepler">
      <Records of="leads" none="Henüz talep yok. İletişim formundan, film formundan ve sohbetten gelenler burada toplanır.">
        <div className="ad-tools"><Tabs label="Talepler" items={LISTS.map(([id, name]) => [id, name, of(id).length])} on={on} onPick={(id) => setQuery({ liste: id, talep: null }, { replace: true })} /></div>
        {!rows.length && !chosen ? <p className="ad-none">{NONE[on] || 'Kayıt yok.'}</p> : (
          <div className="ad-split" data-open={!!chosen}>
            <ul className="ad-pick">
              {rows.map((l) => (
                <li key={l.id}>
                  <button type="button" aria-current={current?.id === l.id || undefined} onClick={() => pick(l.id)}>
                    <b>{l.stage === 'new' && <i className="ad-new" role="img" aria-label="Cevap bekliyor" />}<span>{l.who}</span><small>{seen(l.at)}</small></b>
                    <small>{l.what}</small>
                    {l.text && <small>{l.text}</small>}
                  </button>
                </li>
              ))}
            </ul>
            <div>{current && <Lead key={current.id} lead={current} onBack={() => pick(null)} onDone={() => pick(null)} />}</div>
          </div>
        )}
      </Records>
    </Page>
  );
};

export default AdminMessages;
