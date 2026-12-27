import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useSearchParams } from 'react-router-dom';
import { ExternalLink, FileText, Inbox, LayoutDashboard, LogOut, Menu, MessagesSquare, Search, Settings, ShoppingBag, Users, X } from 'lucide-react';
import useAdminAuthStore from '../../store/adminAuthStore';
import useAdminData, { startAdmin, useCrm } from '../../store/adminDataStore';
import AdminFind from '../../components/admin/AdminFind';
import { closeSample, sampleOn } from '../../lib/sample';
import { clock } from '../../lib/when';
import '../../components/sea/sea.css';
import '../../components/sea/sea-page.css';
import './admin.css';

// İşin geliş sırası: yazan kişi → teklif → sipariş → müşteri
const PAGES = [
  ['/admin', LayoutDashboard, 'Genel bakış'],
  ['/admin/messages', Inbox, 'Talepler'],
  ['/admin/offers', FileText, 'Teklifler'],
  ['/admin/orders', ShoppingBag, 'Siparişler'],
  ['/admin/customers', Users, 'Müşteriler'],
  ['/admin/chat', MessagesSquare, 'Sohbetler'],
  ['/admin/settings', Settings, 'Ayarlar'],
];
// Telefonda altta duran sayfalar; ötekiler Menü'dedir
const THUMB = PAGES.filter(([to]) => ['/admin', '/admin/messages', '/admin/orders', '/admin/chat'].includes(to));
const LEFT = { Email: 'e-posta adresini', Phone: 'telefon numarasını' };
const mac = /Mac|iPhone|iPad/.test(navigator.platform);

const Live = () => {
  const online = useAdminData((s) => s.online);
  return <p className="ad-live" data-on={online}>{online ? 'Canlı bağlantı açık' : online === null ? 'Bağlanıyor…' : 'Canlı bağlantı yok'}</p>;
};

// Sohbette iletişim bilgisi bırakan ziyaretçi: hangi sayfada olursanız olun görünür
const Caught = () => {
  const [query] = useSearchParams();
  const { alert, muted, mute } = useAdminData();
  const close = () => useAdminData.setState({ alert: null });
  if (!alert || query.get('oturum') === alert.sessionId) return null;
  return (
    <section className="ad-alert" role="alert">
      <button type="button" className="ad-x" aria-label="Bildirimi kapat" onClick={close}><X size={22} aria-hidden /></button>
      <h2>Bir ziyaretçi {LEFT[alert.type] ? `sohbette ${LEFT[alert.type]} bıraktı` : 'sohbette kendisine ulaşmanızı istedi'}</h2>
      <p>“{alert.message}” <small>Saat {clock(alert.at)}</small></p>
      <div className="dz-row">
        <Link to={`/admin/chat?oturum=${encodeURIComponent(alert.sessionId)}`} className="dz-btn dz-btn-s" onClick={close}>Sohbeti aç</Link>
        <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={() => mute(alert.sessionId, !muted[alert.sessionId])}>{muted[alert.sessionId] ? 'Botu yeniden aç' : 'Botu sustur, ben yazacağım'}</button>
      </div>
    </section>
  );
};

const AdminLayout = () => {
  const menu = useRef(null);
  const [find, setFind] = useState(false);
  const logout = useAdminAuthStore((s) => s.logout);
  const { lost, load } = useAdminData();
  const { leads, orders, sessions } = useCrm();

  useEffect(startAdmin, []);
  useEffect(() => {
    const key = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); menu.current?.close(); setFind(true); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  const waiting = {
    '/admin/messages': leads.filter((l) => l.stage === 'new').length,
    '/admin/orders': orders.filter((o) => ['paid', 'processing'].includes(o.status) || o.news).length,
    '/admin/chat': sessions.filter((s) => s.unread).length,
  };
  const link = ([to, Icon, name]) => (
    <NavLink key={to} to={to} end={to === '/admin'}>
      <Icon size={20} aria-hidden /><span>{name}</span>
      {waiting[to] > 0 && <b>{waiting[to]}<span className="sr-only"> yeni</span></b>}
    </NavLink>
  );
  const logo = <Link to="/admin" className="dz-logo"><img src="/logo-beyaz.png" alt="ErpolArt yönetim" width="110" height="34" /></Link>;
  const site = <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={20} aria-hidden /><span>Siteyi aç</span></a>;
  const out = <button type="button" onClick={logout}><LogOut size={20} aria-hidden /><span>Çıkış yap</span></button>;

  return (
    <div className="dz dz-page ad">
      <aside className="ad-side" aria-label="Yönetim menüsü">
        {logo}
        <button type="button" className="ad-seekbtn" onClick={() => setFind(true)}><Search size={19} aria-hidden /> Ara <kbd>{mac ? '⌘ K' : 'Ctrl K'}</kbd></button>
        <nav className="ad-nav" aria-label="Yönetim">{PAGES.map(link)}</nav>
        <div className="ad-nav">{site}{out}</div>
        <Live />
      </aside>

      <header className="dz-bar ad-bar" data-solid="true">
        {logo}
        <button type="button" className="ad-icon" aria-label="Ara" onClick={() => setFind(true)}><Search size={24} aria-hidden /></button>
      </header>

      <main className="ad-main">
        {import.meta.env.DEV && sampleOn() && <p className="ad-sample">Örnek verilerle geziyorsunuz: kişiler ve tutarlar uydurma, hiçbir şey gönderilmez. <button type="button" className="underline" onClick={closeSample}>Örnekten çık</button></p>}
        {lost && <p className="ad-sample" role="alert">Kayıtlar yenilenemedi, ekrandakiler eski olabilir. <button type="button" className="underline" onClick={() => load()}>Tekrar dene</button></p>}
        <Caught />
        <Outlet />
      </main>

      <nav className="ad-foot" aria-label="Yönetim">
        {THUMB.map(link)}
        <button type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><Menu size={20} aria-hidden /><span>Menü</span></button>
      </nav>
      <dialog ref={menu} className="dz-menu ad-menu" aria-label="Menü" onClick={(e) => { if (e.target === menu.current || e.target.closest('a')) menu.current.close(); }}>
        <div>
          <button type="button" className="dz-burger" aria-label="Menüyü kapat" onClick={() => menu.current?.close()}><X size={28} aria-hidden /></button>
          <nav className="ad-nav" aria-label="Bütün sayfalar">{PAGES.map(link)}</nav>
          <div className="ad-nav">{site}{out}</div>
          <Live />
        </div>
      </dialog>

      {find && <AdminFind pages={PAGES} onClose={() => setFind(false)} />}
    </div>
  );
};

export default AdminLayout;
