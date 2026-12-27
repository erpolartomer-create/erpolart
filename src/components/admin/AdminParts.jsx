import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AlertCircle, FileText, Mail as MailIcon, MessageCircle, MessageSquareText, Phone, ShoppingBag, Wallet, X } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import { mailLink, telLink, waLink } from '../../data/crm';
import { day, seen } from '../../lib/when';

/* eslint-disable react/prop-types */

// Yönetim sayfalarının ortak parçaları. Görünüm: pages/admin/admin.css

// Sekme adı; okunmamış sohbet sayısı başında yazar
export const Title = ({ children }) => {
  const n = useCrm().sessions.filter((s) => s.unread).length;
  return (
    <Helmet>
      <title>{`${n ? `(${n}) ` : ''}${children} | ErpolArt yönetim`}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );
};

export const Page = ({ title, lead, action, children }) => (
  <>
    <Title>{title}</Title>
    <div className="ad-head">
      <div><h1>{title}</h1>{lead && <p>{lead}</p>}</div>
      {action}
    </div>
    {children}
  </>
);

// Kayıtlar gelene kadar, hiç gelmezse ve hiç yoksa ne görüneceği. of: orders, leads, offers, chats (bir ya da birkaçı)
export const Records = ({ of, none, children }) => {
  const names = [].concat(of);
  const state = useAdminData((s) => ['loading', 'failed'].find((x) => names.some((k) => s.state[k] === x)));
  const count = useAdminData((s) => names.reduce((n, k) => n + s[k].length, 0));
  const load = useAdminData((s) => s.load);
  if (state === 'loading') return <p className="ad-none" role="status">Yükleniyor…</p>;
  if (state === 'failed') return <p className="sp-note sp-error" role="alert">Kayıtlar yüklenemedi. <button type="button" className="underline" onClick={() => load()}>Tekrar dene</button></p>;
  return count ? children : <p className="ad-none">{none}</p>;
};

// Dar yerde e-posta adresi önce @ işaretinden sonra bölünür
export const Mail = ({ children }) => String(children || '').split('@').map((x, i) => (i ? <span key={x}>@<wbr />{x}</span> : x));

// Boş değerler yazılmaz
export const Facts = ({ rows }) => (
  <dl className="ad-facts">
    {rows.filter(([, v]) => v != null && v !== '' && v !== false).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
  </dl>
);

// Müşteriye ulaşma düğmeleri. letter: locales/replies.js → { subject, text }
export const Reach = ({ email, phone, letter = {}, quiet = false }) => {
  const wa = waLink(phone, letter.text);
  const look = (main) => `dz-btn dz-btn-s${main && !quiet ? '' : ' sp-ghost'}`;
  if (!email && !phone) return null;
  return (
    <div className="ad-reach">
      {email && <a className={look(true)} href={mailLink(email, letter.subject, letter.text)}><MailIcon size={18} aria-hidden /> E-posta yaz</a>}
      {wa && <a className={look(!email)} href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden /> WhatsApp</a>}
      {phone && <a className={look(!email && !wa)} href={telLink(phone)}><Phone size={18} aria-hidden /> Ara</a>}
    </div>
  );
};

// Tek seçimli süzgeç; sayı verilirse yanında yazar. items: [[id, ad, sayı]]
export const Tabs = ({ label, items, on, onPick }) => (
  <div className="ad-tabs" role="group" aria-label={label}>
    {items.map(([id, name, n]) => <button key={id} type="button" aria-pressed={on === id} onClick={() => onPick(id)}>{name}{n != null && <span>{n}</span>}</button>)}
  </div>
);

// Olay sırası: son hareketler ve bir müşterinin geçmişi (data/crm.js → eventsOf)
const EVENT = { lead: MessageSquareText, offer: FileText, order: ShoppingBag, paid: Wallet, failed: AlertCircle };
export const Timeline = ({ events, own = false }) => (
  <ol className="ad-time">
    {events.map((e) => {
      const Icon = EVENT[e.kind];
      return (
        <li key={e.id} data-kind={e.kind}>
          <Icon size={18} aria-hidden />
          <p>
            <Link to={e.to}>{own ? `${e.text.charAt(0).toLocaleUpperCase('tr')}${e.text.slice(1)}` : <><b>{e.who}</b> {e.text}</>}</Link>
            {e.more && <small>{e.more}</small>}
          </p>
          <time dateTime={e.at}>{own ? day(e.at) : seen(e.at)}</time>
        </li>
      );
    })}
  </ol>
);

// Tarayıcının kendi penceresi: odak içeride kalır. Esc, dışına basma ve kapat düğmesi onClose'u çağırır.
//   kind: sheet (sağdan açılan ayrıntı) · ask (ortada kısa soru) · find (hızlı arama)
export const Box = ({ kind = 'sheet', title, sub, onClose, children }) => {
  const box = useRef(null);
  // useLayoutEffect: pencere sayfadan kalkmadan kapanır, odak açan düğmeye geri döner
  useLayoutEffect(() => {
    const el = box.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={box}
      className={`ad-box ad-${kind}`}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === box.current) onClose(); }}
    >
      <div>
        {kind === 'sheet' && <button type="button" className="ad-x" aria-label="Kapat" onClick={onClose}><X size={24} aria-hidden /></button>}
        {kind !== 'find' && <h2>{title}</h2>}
        {sub && <p className="ad-sub">{sub}</p>}
        {children}
      </div>
    </dialog>
  );
};

export const Confirm = ({ title, text, yes, onYes, onClose }) => (
  <Box kind="ask" title={title} onClose={onClose}>
    <p>{text}</p>
    <div className="dz-row">
      <button type="button" className="dz-btn dz-btn-s" onClick={onYes}>{yes}</button>
      <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={onClose}>Vazgeç</button>
    </div>
  </Box>
);
