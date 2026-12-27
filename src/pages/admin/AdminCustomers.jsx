import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useCrm } from '../../store/adminDataStore';
import { Box, Facts, Mail, Page, Reach, Records, Tabs, Timeline } from '../../components/admin/AdminParts';
import { useOpen } from '../../components/admin/adminTools';
import { eventsOf, has, mailHref, telLink, tl } from '../../data/crm';
import { letter } from '../../locales/replies';
import { day } from '../../lib/when';

/* eslint-disable react/prop-types */

// Aynı e-posta ya da telefonla gelen bütün kayıtlar tek kişide toplanır: data/crm.js → people
const langOf = (p) => p.orders[0]?.lang || p.offers[0]?.f.lang || p.leads[0]?.lang;

const Card = ({ person: p, onClose }) => (
  <Box title={p.name} sub={p.paid ? `Müşteri, ilk kayıt ${day(p.first)}` : `Henüz sipariş vermedi, ilk kayıt ${day(p.first)}`} onClose={onClose}>
    <Reach email={p.email} phone={p.phone} letter={letter('hello', langOf(p), { ad: [p.email, p.phone].includes(p.name) ? '' : p.name })} />
    <Facts rows={[
      ['Toplam ödemesi', p.tl > 0 && tl(p.tl)],
      ['E-posta', p.email && <a href={mailHref(p.email)}><Mail>{p.email}</Mail></a>],
      ['Telefon', p.phone && <a href={telLink(p.phone)}>{p.phone}</a>],
      ['Firma', p.company],
    ]} />
    {p.about && <p className="ad-none">Toplam yaklaşıktır: dolarla gelen ya da tutarı kayıtlı olmayan ödemeler ₺’ye çevrildi.</p>}
    <section>
      <h3>Geçmişi</h3>
      <Timeline events={eventsOf(p)} own />
    </section>
    {p.email && <section><Link to={`/admin/offers?yeni=1&kime=${encodeURIComponent(p.key)}`} className="dz-btn dz-btn-s sp-ghost"><FileText size={18} aria-hidden /> Teklif hazırla</Link></section>}
  </Box>
);

const AdminCustomers = () => {
  const { people } = useCrm();
  const [open, setOpen] = useOpen('musteri');
  const [kind, setKind] = useState('hepsi');
  const [q, setQ] = useState('');

  const found = people.filter((p) => has(q, p.name, p.email, p.phone, p.company));
  const of = { hepsi: found, musteri: found.filter((p) => p.paid), aday: found.filter((p) => !p.paid) };
  const current = people.find((p) => p.key === open);

  return (
    <Page title="Müşteriler">
      <Records of={['orders', 'leads', 'offers']} none="Henüz kimse yazmadı, sipariş de vermedi.">
        <div className="ad-tools">
          <label className="sp-field"><span className="sr-only">Müşterilerde ara</span><input type="search" placeholder="Ad, e-posta, telefon, firma" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Tabs label="Kimler" items={[['hepsi', 'Hepsi', of.hepsi.length], ['musteri', 'Müşteri', of.musteri.length], ['aday', 'Aday', of.aday.length]]} on={kind} onPick={setKind} />
        </div>
        {!of[kind].length && <p className="ad-none" role="status">{q ? 'Aramanıza uyan kimse yok.' : 'Bu listede kimse yok.'}</p>}
        <ul className="ad-list">
          {of[kind].map((p) => {
            const last = eventsOf(p)[0];
            return (
              <li key={p.key}>
                <button type="button" onClick={() => setOpen(p.key)}>
                  <span><b><Mail>{p.name}</Mail></b><small>{p.company || [p.email, p.phone].find((x) => x && x !== p.name)}</small></span>
                  <span>{last ? `${last.text.charAt(0).toLocaleUpperCase('tr')}${last.text.slice(1)}` : ''}<small>{day(p.last)}</small></span>
                  <span className="ad-sum">{p.tl > 0 && tl(p.tl)}</span>
                  <span className="sp-state" data-state={p.paid ? 'customer' : 'open'}>{p.paid ? 'Müşteri' : 'Aday'}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Records>
      {current && <Card key={current.key} person={current} onClose={() => setOpen(null)} />}
    </Page>
  );
};

export default AdminCustomers;
