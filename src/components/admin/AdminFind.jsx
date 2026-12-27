import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import { OFFER_STATES, STAGES, STATES, chatsWith, has, who, workOf } from '../../data/crm';
import { orderNo } from '../../data/orders';
import { Box } from './AdminParts';

/* eslint-disable react/prop-types */

// Hızlı arama (⌘K): sayfalar, müşteriler, talepler, teklifler, siparişler ve sohbetler tek kutuda.
// Ok tuşlarıyla gezilir, Enter açar. pages: AdminLayout.jsx → [[adres, simge, ad]]
const MOST = 5; // bölüm başına en çok sonuç

const AdminFind = ({ pages, onClose }) => {
  const navigate = useNavigate();
  const crm = useCrm();
  const chats = useAdminData((s) => s.chats);
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);

  const groups = useMemo(() => {
    const go = [...pages.map(([to, , name]) => ({ to, name })), { to: '/admin/offers?yeni=1', name: 'Yeni teklif hazırla' }];
    if (!q.trim()) return [['Sayfalar', go]];
    return [
      ['Sayfalar', go.filter((x) => has(q, x.name))],
      ['Müşteriler', crm.people.filter((p) => has(q, p.name, p.email, p.phone, p.company))
        .map((p) => ({ to: `/admin/customers?musteri=${encodeURIComponent(p.key)}`, name: p.name, sub: [p.company, p.email || p.phone].filter((x) => x && x !== p.name).join(', ') }))],
      ['Talepler', crm.leads.filter((l) => l.kind !== 'order' && has(q, l.who, l.email, l.phone, l.company, l.text, l.what))
        .map((l) => ({ to: `/admin/messages?talep=${l.id}`, name: `${l.who}: ${l.what}`, sub: STAGES[l.stage] }))],
      ['Teklifler', crm.offers.filter((p) => has(q, p.lead_name, p.lead_email, p.project_name))
        .map((p) => ({ to: `/admin/offers?teklif=${p.id}`, name: `${p.lead_name || p.lead_email}: ${p.project_name}`, sub: OFFER_STATES[p.state] }))],
      ['Siparişler', crm.orders.filter((o) => has(q, who(o), o.email, o.customer_phone, workOf(o), orderNo(o), o.paytr_merchant_oid, o.brand_name, o.order_details?.company))
        .map((o) => ({ to: `/admin/orders?siparis=${o.id}`, name: `${who(o)}: ${workOf(o)}`, sub: STATES[o.status] || o.status }))],
      ['Sohbetler', chatsWith(q, crm.sessions, chats).map((s) => ({ to: `/admin/chat?oturum=${encodeURIComponent(s.id)}`, name: s.name, sub: s.found || s.last.content }))],
    ].map(([name, rows]) => [name, rows.slice(0, MOST)]).filter(([, rows]) => rows.length);
  }, [q, crm, chats, pages]);

  const rows = groups.flatMap(([, list]) => list);
  const on = Math.min(at, rows.length - 1);
  const open = (x) => { if (!x) return; onClose(); navigate(x.to); };
  const keys = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === 'Enter') { e.preventDefault(); open(rows[on]); }
    if (!step || !rows.length) return;
    e.preventDefault();
    const next = (on + step + rows.length) % rows.length;
    setAt(next);
    document.getElementById(`bul-${next}`)?.scrollIntoView({ block: 'nearest' });
  };

  let n = -1;
  return (
    <Box kind="find" title="Ara" onClose={onClose}>
      <label className="ad-seek">
        <Search size={22} aria-hidden />
        <span className="sr-only">Müşteri, sipariş, mesaj ya da sayfa ara</span>
        <input
          type="search" role="combobox" aria-expanded="true" aria-controls="bul" aria-activedescendant={rows.length ? `bul-${on}` : undefined}
          autoFocus autoComplete="off" placeholder="Müşteri, sipariş, mesaj ya da sayfa" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={keys}
        />
      </label>
      <div id="bul" role="listbox" aria-label="Sonuçlar" className="ad-found">
        {groups.map(([name, list]) => (
          <div key={name} role="group" aria-label={name}>
            <p aria-hidden>{name}</p>
            {list.map((x) => {
              n += 1; const i = n;
              return (
                <div key={x.to} id={`bul-${i}`} role="option" aria-selected={i === on} onMouseMove={() => setAt(i)} onClick={() => open(x)}>
                  <b>{x.name}</b>{x.sub && <small>{x.sub}</small>}
                </div>
              );
            })}
          </div>
        ))}
        {!rows.length && <p role="status">“{q}” için sonuç yok.</p>}
      </div>
    </Box>
  );
};

export default AdminFind;
