import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, FileClock, Hammer, MessageSquareText, MessagesSquare, PencilLine, PencilRuler, Wallet } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import RevenueChart from '../../components/admin/RevenueChart';
import { Timeline, Title } from '../../components/admin/AdminParts';
import { eventsOf, flow, months, tl, waited } from '../../data/crm';

// Panelin ilk ekranı: sırada ne var, bu ay ne kadar ödeme geldi, son günlerde ne oldu.
// Sıralama ve kapsam: data/crm.js → todos()
const ICON = { chat: MessagesSquare, paid: Wallet, info: PencilLine, lead: MessageSquareText, fix: PencilRuler, make: Hammer, failed: AlertCircle, offer: FileClock };
const FIRST = 7;
const NAMES = { orders: 'Siparişler', leads: 'Talepler', offers: 'Teklifler', chats: 'Sohbetler' };

const AdminDashboard = () => {
  const crm = useCrm();
  const { state, load } = useAdminData();
  const [all, setAll] = useState(false);
  const { jobs } = crm;
  const loading = Object.values(state).includes('loading');
  const failed = Object.keys(NAMES).filter((k) => state[k] === 'failed').map((k) => NAMES[k]);
  const year = months(crm.orders);
  const [before, now] = year.slice(-2);
  const steps = flow(crm);
  const most = Math.max(1, ...steps.map(([, n]) => n));
  const events = eventsOf(crm).slice(0, 7);

  return (
    <>
      <Title>Genel bakış</Title>
      <div className="ad-top">
        <div className="ad-sea" aria-hidden><img src="/deniz/ilk-film.webp" alt="" width="1600" height="1000" /></div>
        <div className="ad-now">
          <p>{new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}</p>
          <h1>{loading ? 'Kayıtlar yükleniyor…' : jobs.length ? `Sizi bekleyen ${jobs.length} iş var` : 'Bekleyen işiniz yok'}</h1>
          {state.orders === 'ready' && (
            <p className="ad-hero">
              <span>Bu ay gelen ödeme</span>
              <strong>{tl(now.tl)}</strong>
              <span>{before.date.toLocaleDateString('tr-TR', { month: 'long' })} ayının tamamında {tl(before.tl)}</span>
            </p>
          )}
        </div>
        {state.orders === 'ready' && <RevenueChart months={year} />}
      </div>

      {failed.length > 0 && <p className="sp-note sp-error" role="alert">{failed.join(', ')} yüklenemedi. <button type="button" className="underline" onClick={() => load()}>Tekrar dene</button></p>}

      <div className="ad-two">
        <section>
          <h2>Sıradaki işler</h2>
          {!loading && !jobs.length && <p className="ad-none">Cevap bekleyen talep, başlanacak ya da yarım kalan sipariş yok.</p>}
          <ul className="ad-jobs">
            {(all ? jobs : jobs.slice(0, FIRST)).map((j) => {
              const Icon = ICON[j.kind];
              return (
                <li key={`${j.kind}${j.id}`} data-kind={j.kind}>
                  <Link to={j.to}>
                    <i><Icon size={20} aria-hidden /></i>
                    <span><b>{j.who}</b> {j.text}{j.more && <small>{j.more}</small>}</span>
                    {j.at && <small>{waited(j.at)}</small>}
                    <em>{j.act} <ArrowRight size={18} aria-hidden /></em>
                  </Link>
                </li>
              );
            })}
          </ul>
          {jobs.length > FIRST && <button type="button" className="dz-link" onClick={() => setAll(!all)}>{all ? 'Daha az göster' : `Kalan ${jobs.length - FIRST} işi göster`}</button>}
        </section>

        <div>
          <section>
            <h2>Son 90 gün</h2>
            <ul className="ad-flow">
              {steps.map(([name, n, to]) => <li key={name}><Link to={to}><span>{name}</span><i style={{ '--v': n / most }} /><b>{n}</b></Link></li>)}
            </ul>
          </section>
          <section>
            <h2>Son hareketler</h2>
            {!loading && !events.length && <p className="ad-none">Henüz bir hareket yok.</p>}
            <Timeline events={events} />
          </section>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
