import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, LayoutTemplate } from 'lucide-react';
import { supabaseAdmin } from '../../lib/supabaseAdmin';
import useAdminAuthStore from '../../store/adminAuthStore';
import useAdminData, { desktopOn, setDesktop } from '../../store/adminDataStore';
import { toast } from '../../components/Toast';
import { Facts, Page, Tabs } from '../../components/admin/AdminParts';
import { OFFER_LANGS } from '../../data/offers';
import { quickReplies, saveQuick } from '../../locales/replies';
import { ding, setSound, soundOn, unlock } from '../../lib/ding';
import { clock } from '../../lib/when';

const API = import.meta.env.VITE_API_URL || '';
const TOOLS = [
  ['Arama sonuçları', 'https://search.google.com/search-console', 'Google’da hangi aramalarda çıktığınız'],
  ['Ziyaretçiler', 'https://analytics.google.com', 'Kaç kişi geldi, hangi sayfalara baktı'],
  ['Site hızı', 'https://pagespeed.web.dev/analysis?url=https://erpolart.com', 'Google’ın hız ölçümü'],
];

const Alerts = () => {
  const [sound, setS] = useState(soundOn);
  const [desk, setD] = useState(desktopOn);
  const flipDesk = async () => {
    const on = await setDesktop(!desk);
    setD(on);
    if (!desk && !on) toast.error('Tarayıcı izin vermedi. Adres çubuğundaki site ayarlarından bildirimlere izin verin.');
  };
  return (
    <section>
      <h2>Bildirimler</h2>
      <label className="ad-check"><input type="checkbox" checked={sound} onChange={() => { unlock(); setSound(!sound); setS(!sound); if (!sound) ding(); }} /><span>Ses<small>Yeni mesaj, talep, sipariş ve ödeme gelince kısa bir ses çalar</small></span></label>
      {'Notification' in window && <label className="ad-check"><input type="checkbox" checked={desk} onChange={flipDesk} /><span>Masaüstü bildirimi<small>Panel başka bir sekmenin arkasındayken de haber verir</small></span></label>}
      <p className="ad-none">Bildirimler panel bir sekmede açıkken gelir. Yeni ödeme ve talep ayrıca e-postanıza da gelir.</p>
    </section>
  );
};

const Quick = () => {
  const [all, setAll] = useState(quickReplies);
  const [lang, setLang] = useState('tr');
  const [text, setText] = useState(() => all.tr.join('\n'));
  const pick = (l) => { setLang(l); setText(all[l].join('\n')); };
  const save = (list) => {
    const next = saveQuick(lang, list);
    setAll(next); setText(next[lang].join('\n'));
    toast.success('Hazır cevaplar kaydedildi.');
  };
  return (
    <section>
      <h2>Sohbetteki hazır cevaplar</h2>
      <div className="ad-pickone"><Tabs label="Dil" items={Object.entries(OFFER_LANGS)} on={lang} onPick={pick} /></div>
      <label className="sp-field ad-gap">Her satıra bir cevap
        <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="ad-act ad-gap">
        <button type="button" className="dz-btn dz-btn-s" onClick={() => save(text.split('\n').map((x) => x.trim()).filter(Boolean))}>Kaydet</button>
        <button type="button" className="dz-link" onClick={() => save([])}>İlk hâline döndür</button>
      </div>
      <p className="ad-none">Bu tarayıcıda saklanır.</p>
    </section>
  );
};

const AdminSettings = () => {
  const email = useAdminAuthStore((s) => s.adminUser?.email);
  const { online, at } = useAdminData();
  const [mfa, setMfa] = useState('Bakılıyor…');
  const [server, setServer] = useState('Bakılıyor…');
  useEffect(() => {
    supabaseAdmin.auth.mfa.listFactors().then(({ data, error }) => {
      if (error) setMfa('Bilinmiyor, bağlantı kurulamadı');
      else setMfa((data?.totp || []).some((f) => f.status === 'verified') ? 'Açık' : 'Kapalı. Çıkış yapıp yeniden girdiğinizde kurabilirsiniz.');
    }).catch(() => setMfa('Bilinmiyor, bağlantı kurulamadı'));
    fetch(`${API}/api/health`).then((r) => setServer(r.ok ? 'Çalışıyor' : `Hata veriyor (${r.status})`)).catch(() => setServer('Ulaşılamadı'));
  }, []);

  return (
    <Page title="Ayarlar">
      <div className="ad-prefs">
        <div>
          <Alerts />
          <section>
            <h2>Hesap ve sistem</h2>
            <Facts rows={[
              ['Giriş yapan', email],
              ['İki aşamalı giriş', mfa],
              ['Sunucu', server],
              ['Canlı bağlantı', online ? 'Açık' : online === null ? 'Bağlanıyor…' : 'Yok, kayıtlar üç dakikada bir yenileniyor'],
              ['Son yenileme', at > 0 && clock(at)],
              ['Çalıştığı yer', import.meta.env.PROD ? 'Yayındaki site' : 'Bu bilgisayar (deneme)'],
            ]} />
          </section>
        </div>
        <div>
          <Quick />
          <section>
            <h2>Google ve eski sayfalar</h2>
            <ul className="ad-rows ad-tool">
              {TOOLS.map(([name, url, what]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer"><span><b>{name}</b><small>{what}</small></span><ArrowUpRight size={20} aria-hidden /></a></li>)}
              <li><Link to="/admin/templates"><span><b>Hazır şablonlar</b><small>Satışı kaldırıldı, sitede görünmüyor; kayıtları duruyor</small></span><LayoutTemplate size={20} aria-hidden /></Link></li>
            </ul>
          </section>
        </div>
      </div>
    </Page>
  );
};

export default AdminSettings;
