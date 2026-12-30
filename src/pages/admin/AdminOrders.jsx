import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Download } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import { toast } from '../../components/Toast';
import { Box, Confirm, Facts, Mail, Page, Reach, Records, Tabs } from '../../components/admin/AdminParts';
import { download, useOpen, useWide } from '../../components/admin/adminTools';
import { usePriceFormatter } from '../../hooks/useTemplates';
import { amountOf, orderNo } from '../../data/orders';
import { COLUMNS, MAILED, PAID, STATES, TIERS, csv, has, income, mailHref, paidAt, telLink, tl, who, workOf } from '../../data/crm';
import { letter } from '../../locales/replies';
import { day } from '../../lib/when';

/* eslint-disable react/prop-types */

const STEPS = { Ödeme: ['pending', 'paid', 'failed'], Süreç: ['development', 'revision', 'active'] };
const KNOWN = COLUMNS.flatMap((c) => c.has);
const MOST = 8; // panoda sütun başına kart; gerisi listede
const VIEW = 'adminSiparisGorunum';

// Sıradaki adım: [yeni durum, düğme]
const NEXT = {
  paid: ['development', 'İşe başla'],
  processing: ['development', 'İşe başla'],
  development: ['active', 'Yayına al'],
  revision: ['active', 'Düzeltme bitti, yayına al'],
  active: ['revision', 'Düzeltmeye al'],
};
// Sunucunun müşteriye yolladığı e-posta (backend → templates/notifyEmails.js)
const TELL = { development: 'işe başladığınız', revision: 'düzeltme üzerinde çalıştığınız', active: 'projesinin yayında olduğu' };
const effect = (o, status) => [
  PAID.includes(status) && !PAID.includes(o.status) && 'Bu siparişin kartla ödemesi görünmüyor; parayı başka yoldan aldıysanız devam edin.',
  !PAID.includes(status) && PAID.includes(o.status) && 'Sipariş ödenmemiş sayılır, müşteri yeniden ödeme yapabilir.',
  !MAILED.includes(status) ? 'Müşteriye e-posta gitmez, yeni durumu hesabında görür.'
    : o.email ? `Müşteriye ${TELL[status]} e-postayla bildirilir.` : 'E-posta adresi olmadığı için müşteriye haber gitmez.',
].filter(Boolean).join(' ');

const Status = ({ order, busy, onPick }) => (
  <label className="ad-state" data-state={order.status}>
    <span className="sr-only">{who(order)}, durum</span>
    <select value={order.status} aria-busy={busy} onChange={(e) => { if (!busy) onPick(e.target.value); }}>
      {!Object.values(STEPS).flat().includes(order.status) && <option value={order.status}>{STATES[order.status] || order.status}</option>}
      {Object.entries(STEPS).map(([name, list]) => (
        <optgroup key={name} label={name}>{list.map((s) => <option key={s} value={s}>{STATES[s]}</option>)}</optgroup>
      ))}
    </select>
  </label>
);

const Track = ({ status }) => {
  const at = { paid: 1, processing: 1, development: 1, revision: 1, active: 3 }[status] || 0;
  const steps = [
    at ? 'Ödendi' : STATES[status] || STATES.pending,
    at > 1 ? 'Yapıldı' : at ? COLUMNS.find((c) => c.has.includes(status)).name : 'Yapım',
    at > 1 ? STATES.active : 'Yayın',
  ];
  return <ol className="ad-track">{steps.map((name, i) => <li key={name} data-done={i < at || undefined} aria-current={i === at ? 'step' : undefined}>{name}</li>)}</ol>;
};

/* ── Ayrıntı ── */
const Sent = ({ order: o, fresh }) => (
  <section>
    <h3>{fresh ? 'Müşterinin yeni gönderdikleri' : 'Müşterinin gönderdikleri'}</h3>
    {!(o.brand_name || o.project_notes || o.logo_url) ? <p className="ad-none">Müşteri marka formunu henüz doldurmadı.</p> : (
      <>
        {o.project_notes && <p className="ad-quote">{o.project_notes}</p>}
        <Facts rows={[
          ['Marka adı', o.brand_name],
          ['Renkler', (o.brand_colors?.primary || o.brand_colors?.secondary) && ['primary', 'secondary'].filter((k) => o.brand_colors[k]).map((k) => <span key={k} className="ad-color"><i style={{ background: o.brand_colors[k] }} />{String(o.brand_colors[k]).toUpperCase()}</span>)],
          ['Logo', o.logo_url ? <a href={o.logo_url} target="_blank" rel="noopener noreferrer"><img src={o.logo_url} alt="Müşterinin logosu" style={{ maxHeight: '7rem' }} /></a> : 'Yüklenmedi'],
          ['Sitenin dilleri', o.addon_configs?.targetLanguages],
          ['Canlı destek', o.addon_configs?.liveChat],
          ['Sohbet asistanı', o.addon_configs?.chatbotContext],
          ['Kaç kez gönderdi', o.edit_count || null],
        ]} />
      </>
    )}
  </section>
);

const Detail = ({ order: o, busy, onStatus, onClose }) => {
  const { t } = useTranslation();
  const { people, offers } = useCrm();
  const { saveOrder, readOrder } = useAdminData();
  const [fresh] = useState(o.news); // açınca okunmuş sayılır, başlık pencere kapanana kadar kalır
  const [note, setNote] = useState(o.admin_notes || '');
  const [saved, setSaved] = useState('');
  const last = useRef(note); // sunucuya son gönderilen not
  useEffect(() => { readOrder(o); }, [readOrder, o]);

  const d = o.order_details || {};
  const phone = o.customer_phone || o.phone;
  const person = people.find((p) => p.orders.some((x) => x.id === o.id));
  const offer = offers.find((p) => p.order?.id === o.id);
  const paid = PAID.includes(o.status);
  const next = NEXT[o.status];
  const words = letter(paid ? 'order' : 'pay', o.lang, { ad: o.full_name || '', is: workOf(o) });

  const save = async () => {
    if (note === last.current) return;
    const before = last.current;
    last.current = note;
    setSaved('');
    const error = await saveOrder(o.id, { admin_notes: note });
    if (error) {
      last.current = before;
      setSaved(`Not kaydedilemedi: ${error.message}`);
      toast.error('Not kaydedilemedi.');
      return;
    }
    setSaved('Not kaydedildi.');
  };
  // Esc ile kapanınca not alanı "blur" olayı göndermez; yazılan kaybolmasın
  const close = () => { save(); onClose(); };

  return (
    <Box title={who(o)} sub={`${workOf(o)}, ${orderNo(o)}`} onClose={close}>
      <Track status={o.status} />
      <div className="ad-next">
        {next && <button type="button" className="dz-btn dz-btn-s" disabled={busy} onClick={() => onStatus(next[0])}>{next[1]} <ArrowRight size={18} aria-hidden /></button>}
        {next ? <small>{effect(o, next[0])}</small> : <small>Para çekilmedi. Bir sorun yaşadıysa yardımcı olmak için yazın ya da arayın.</small>}
      </div>
      {!paid && <Reach email={o.email} phone={phone} letter={words} />}

      {fresh && <Sent order={o} fresh />}

      <section>
        <h3>Müşteri</h3>
        <Facts rows={[
          ['E-posta', o.email && <a href={mailHref(o.email)}><Mail>{o.email}</Mail></a>],
          ['Telefon', phone && <a href={telLink(phone)}>{phone}</a>],
          ['Firma', d.company || o.company],
          ['Dili', { en: 'İngilizce', de: 'Almanca' }[o.lang]],
          ['Geçmişi', person && <Link to={`/admin/customers?musteri=${encodeURIComponent(person.key)}`}>{person.orders.length > 1 ? `${person.orders.length} siparişi var, kartını aç` : 'Müşteri kartını aç'}</Link>],
        ]} />
        {paid && <Reach email={o.email} phone={phone} letter={words} quiet />}
      </section>

      <section>
        <h3>Ne satın aldı</h3>
        <Facts rows={[
          ['İş', workOf(o)],
          ['Teklif', offer && <Link to={`/admin/offers?teklif=${offer.id}`}>{offer.project_name}</Link>],
          ['Paket', TIERS[String(d.tier).toLowerCase()] || d.tier],
          ['Dil sayısı', d.langCount > 1 && d.langCount],
          ['Ek hizmetler', d.extras?.length ? d.extras.map((k) => t(`projectsPage.pricing.extras.${k}`, { defaultValue: k })).join(', ') : null],
          ['Aylık bakım', d.maintenance ? `Evet, ayda $${d.monthly_fee} (ilk ay tahsil edildi)` : null],
          ['Barındırma', o.has_own_hosting && 'Müşterinin kendi sunucusu'],
          ['Abonelik', o.subscription_plan && o.subscription_plan !== 'None' ? `${o.subscription_plan}, ayda $${o.monthly_fee || 0}` : null],
        ]} />
      </section>

      <section>
        <h3>Ödeme</h3>
        <Facts rows={[
          ['Sipariş tarihi', day(o.created_at)],
          ['Ödeme tarihi', o.paid_at && day(o.paid_at)],
          ['Liste fiyatı', o.amount ? `$${o.amount}` : null],
          ['Tahsil edilen', o.paid_amount != null ? `${Number(o.paid_amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ${o.paid_currency || 'TL'}` : paid ? 'Kayıtlı tutar yok' : 'Henüz yok'],
          ['Ödeme şekli', o.paid_amount != null ? (o.installment_count > 1 ? `${o.installment_count} taksit` : 'Tek çekim') : null],
          ['PayTR işlem no', o.paytr_merchant_oid],
          ['Fatura adresi', o.order_details?.address],
        ]} />
      </section>

      {!fresh && <Sent order={o} />}

      <section>
        <label className="sp-field">Notunuz <small>(müşteriye gösterilmez)</small>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} onBlur={save} placeholder="Yazıp başka bir yere tıklayın, kendiliğinden kaydedilir." />
        </label>
        <p role="status" className={saved.startsWith('Not kaydedilemedi') ? 'sp-error' : ''} style={{ minHeight: '1.6rem', marginTop: '0.4rem' }}>{saved}</p>
      </section>

      <section>
        <h3 style={{ marginBottom: '0.7rem' }}>Durumu elle değiştir</h3>
        <Status order={o} busy={busy} onPick={onStatus} />
      </section>
    </Box>
  );
};

/* ── Pano: kart başka sütuna sürüklenince durumu değişir ── */
const Board = ({ orders, onOpen, onMove, onMore }) => {
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState('');
  const other = [...new Set(orders.map((o) => o.status).filter((s) => !KNOWN.includes(s)))];
  const columns = other.length ? [...COLUMNS, { id: 'diger', name: 'Diğer', has: other }] : COLUMNS;
  const can = (c) => drag && c.set && !c.has.includes(drag.status);
  return (
    <div className="ad-board">
      {columns.map((c) => {
        const mine = orders.filter((o) => c.has.includes(o.status));
        return (
          <section
            key={c.id}
            data-over={over === c.id || undefined}
            onDragOver={(e) => { if (can(c)) { e.preventDefault(); setOver(c.id); } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(''); }}
            onDrop={(e) => { e.preventDefault(); setOver(''); if (can(c)) onMove(drag, c.set); }}
          >
            <h2>{c.name} <span>{mine.length}</span></h2>
            <ul>
              {mine.slice(0, MOST).map((o) => (
                <li key={o.id}>
                  <button
                    type="button" className="ad-slip" draggable data-drag={drag?.id === o.id || undefined} onClick={() => onOpen(o.id)}
                    onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', orderNo(o)); setDrag(o); }}
                    onDragEnd={() => { setDrag(null); setOver(''); }}
                  >
                    <b><Mail>{who(o)}</Mail></b>
                    <small>{workOf(o)}</small>
                    {o.news && <em className="ad-flag">Bilgi gönderdi</em>}
                    {o.status === 'failed' && <em className="ad-flag" data-bad>Ödemesi geçmedi</em>}
                    <span>{amountOf(o, usePriceFormatter)}<small>{new Date(paidAt(o)).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</small></span>
                  </button>
                </li>
              ))}
            </ul>
            {mine.length > MOST && <button type="button" className="dz-link" onClick={() => onMore(c.id)}>{mine.length - MOST} sipariş daha</button>}
          </section>
        );
      })}
    </div>
  );
};

const Table = ({ orders, busy, onOpen, onMove }) => (
  <table className="ad-table">
    <thead><tr><th>Müşteri</th><th>Sipariş</th><th>Tutar</th><th>Durum</th><th><span className="sr-only">Ayrıntı</span></th></tr></thead>
    <tbody>
      {orders.map((o) => (
        <tr key={o.id}>
          <td><strong><Mail>{who(o)}</Mail></strong>{o.full_name && <small><Mail>{o.email}</Mail></small>}{o.news && <em className="ad-flag">Bilgi gönderdi</em>}</td>
          <td>{workOf(o)}<small>{orderNo(o)}, {day(o.created_at)}</small></td>
          <td className="ad-sum">{amountOf(o, usePriceFormatter)}</td>
          <td><Status order={o} busy={busy === o.id} onPick={(status) => onMove(o, status)} /></td>
          <td><button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={() => onOpen(o.id)}>Ayrıntı</button></td>
        </tr>
      ))}
    </tbody>
  </table>
);

/* ── Sayfa ── */
// Excel'e giden sütunlar
const HEAD = ['Sipariş no', 'Sipariş tarihi', 'Ödeme tarihi', 'Müşteri', 'E-posta', 'Telefon', 'Firma', 'İş', 'Durum', 'Liste fiyatı ($)', 'Tahsil edilen', 'Para birimi', 'PayTR işlem no'];
const date = (d) => (d ? new Date(d).toLocaleDateString('tr-TR') : '');
const row = (o) => [orderNo(o), date(o.created_at), date(o.paid_at), who(o), o.email, o.customer_phone, o.order_details?.company, workOf(o), STATES[o.status] || o.status, Number(o.amount) || 0, o.paid_amount == null ? '' : Number(o.paid_amount), o.paid_amount == null ? '' : o.paid_currency || 'TL', o.paytr_merchant_oid];

const AdminOrders = () => {
  const { orders } = useCrm();
  const saveOrder = useAdminData((s) => s.saveOrder);
  const wide = useWide();
  const [open, setOpen] = useOpen('siparis');
  const [stage, setStage] = useOpen('asama');
  const [view, setView] = useState(() => localStorage.getItem(VIEW) || 'pano');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(null);
  const [ask, setAsk] = useState(null); // { order, status }

  const board = wide && view === 'pano';
  const look = (v) => { setView(v); localStorage.setItem(VIEW, v); };
  const found = orders.filter((o) => has(q, who(o), o.email, o.customer_phone, workOf(o), orderNo(o), o.paytr_merchant_oid, o.brand_name, o.order_details?.company));
  const column = !board && COLUMNS.find((c) => c.id === stage);
  const shown = column ? found.filter((o) => column.has.includes(o.status)) : found;
  const paid = orders.map(income).filter(Boolean);
  const current = orders.find((o) => o.id === open);

  const move = (order, status) => { if (status !== order.status) setAsk({ order, status }); };
  const change = async () => {
    const { order, status } = ask;
    setAsk(null);
    setBusy(order.id);
    const error = await saveOrder(order.id, { status });
    if (error) toast.error(`Durum değişmedi: ${error.message}`);
    else toast.success(`${who(order)}: ${STATES[status]}`);
    setBusy(null);
  };

  return (
    <Page
      title="Siparişler"
      lead={orders.length > 0 && `${orders.length} sipariş. ${paid.length} tanesi ödendi, toplam ${tl(paid.reduce((n, x) => n + x.tl, 0))}.`}
      action={orders.length > 0 && <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={() => download(`siparisler-${new Date().toLocaleDateString('sv')}.csv`, csv([HEAD, ...shown.map(row)]))}><Download size={18} aria-hidden /> Excel’e aktar</button>}
    >
      <Records of="orders" none="Henüz sipariş yok.">
        <div className="ad-tools">
          <label className="sp-field"><span className="sr-only">Siparişlerde ara</span><input type="search" placeholder="Ad, e-posta, telefon, sipariş no" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          {wide && <Tabs label="Görünüm" items={[['pano', 'Pano'], ['liste', 'Liste']]} on={view} onPick={look} />}
        </div>
        {!board && <div className="ad-tools"><Tabs label="Aşama" items={[['', 'Hepsi', found.length], ...COLUMNS.map((c) => [c.id, c.name, found.filter((o) => c.has.includes(o.status)).length])]} on={stage || ''} onPick={(id) => setStage(id, { replace: true })} /></div>}
        {!shown.length && <p className="ad-none" role="status">{q ? 'Aramanıza uyan sipariş yok.' : 'Bu aşamada sipariş yok.'}</p>}
        {shown.length > 0 && (board
          ? <Board orders={shown} onOpen={setOpen} onMove={move} onMore={(id) => { look('liste'); setStage(id); }} />
          : <Table orders={shown} busy={busy} onOpen={setOpen} onMove={move} />)}
      </Records>

      {current && <Detail key={current.id} order={current} busy={busy === current.id} onStatus={(status) => move(current, status)} onClose={() => setOpen(null)} />}
      {ask && <Confirm title={`${STATES[ask.status]} olsun mu?`} text={<><strong>{who(ask.order)}</strong>, {workOf(ask.order)}. {effect(ask.order, ask.status)}</>} yes="Evet, değiştir" onYes={change} onClose={() => setAsk(null)} />}
    </Page>
  );
};

export default AdminOrders;
