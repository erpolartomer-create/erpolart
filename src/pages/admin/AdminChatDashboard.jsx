import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Send, Volume2, VolumeX } from 'lucide-react';
import useAdminData, { useCrm } from '../../store/adminDataStore';
import { Mail, Page, Records } from '../../components/admin/AdminParts';
import { useOpen } from '../../components/admin/adminTools';
import { chatsWith, dial, guessLang, mailHref, mailKey, telLink } from '../../data/crm';
import { quickReplies } from '../../locales/replies';
import { clock, seen } from '../../lib/when';
import { setSound, soundOn, unlock } from '../../lib/ding';

/* eslint-disable react/prop-types */

const WHO = { user: 'Ziyaretçi', admin: 'Siz' }; // kalanı bottur
const dayName = (d) => {
  const ago = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  return ago < 1 ? 'Bugün' : ago === 1 ? 'Dün' : new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
};
// Sunucunun sohbete düştüğü iç kayıt ("[LEAD CAPTURED - Phone] …") okunur yazılır
const systemText = (s) => (/^\[LEAD CAPTURED/.test(s) ? 'İletişim bilgisi Talepler’e kaydedildi' : s);

const Chat = ({ session: s, onBack }) => {
  const { chats, muted, online, mute, say, openChat, readChat } = useAdminData();
  const { people, leads } = useCrm();
  const [text, setText] = useState('');
  const log = useRef(null);
  const box = useRef(null);
  const stick = useRef(true); // en alttaysa yeni mesajda da altta kalır; yukarıyı okuyorsanız yeriniz değişmez

  const rows = useMemo(() => chats.filter((m) => m.session_id === s.id).reverse(), [chats, s.id]);
  const lang = guessLang(rows.filter((m) => m.role === 'user').map((m) => m.content).join(' '));
  const lead = leads.find((l) => l.session === s.id);
  const person = people.find((p) => p.orders.some((o) => o.user_id && `user_${o.user_id}` === s.id) || (s.email && p.key === mailKey(s.email)) || (dial(s.phone) && dial(p.phone) === dial(s.phone)));
  const quiet = Boolean(muted[s.id]);

  useEffect(() => {
    openChat(s.id);
    const back = () => { if (!document.hidden) readChat(s.id); };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [s.id, openChat, readChat]);
  useLayoutEffect(() => { const el = log.current; if (stick.current) el.scrollTop = el.scrollHeight; }, [rows.length]);
  // Kutu yazdıkça büyür (en çok admin.css'teki sınıra kadar)
  useLayoutEffect(() => { const el = box.current; el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; }, [text]);

  const send = (e) => {
    e?.preventDefault();
    const content = text.trim();
    if (!content) return;
    stick.current = true;
    setText('');
    say(s.id, content);
  };
  // Klavyede Enter gönderir, Shift + Enter alt satıra geçer; telefonda Enter hep alt satırdır
  const keys = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || !window.matchMedia('(pointer: fine)').matches) return;
    e.preventDefault();
    send();
  };

  return (
    <>
      <header>
        <div>
          <button type="button" className="dz-link ad-back" onClick={onBack}><ArrowLeft size={20} aria-hidden /> Bütün sohbetler</button>
          <h2><Mail>{s.name}</Mail></h2>
          <small>{quiet ? 'Bot susturuldu, yalnızca siz yazıyorsunuz' : 'Sorulara bot cevap veriyor'}</small>
        </div>
        <button type="button" className="dz-btn dz-btn-s sp-ghost" onClick={() => mute(s.id, !quiet)}>{quiet ? 'Botu yeniden aç' : 'Botu sustur'}</button>
        {(s.email || s.phone || person) && (
          <p className="ad-act">
            {s.email && <a href={mailHref(s.email)}><Mail>{s.email}</Mail></a>}
            {s.phone && <a href={telLink(s.phone)}>{s.phone}</a>}
            {person && <Link to={`/admin/customers?musteri=${encodeURIComponent(person.key)}`}>Müşteri kartı</Link>}
            {(lead || person?.email) && <Link to={`/admin/offers?yeni=1&${lead ? `talep=${lead.id}` : `kime=${encodeURIComponent(person.key)}`}`}><FileText size={18} aria-hidden /> Teklif hazırla</Link>}
          </p>
        )}
      </header>

      <div ref={log} className="ad-log" role="log" aria-live="polite" aria-label="Yazışma" tabIndex={0} onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 90; }}>
        {rows.map((m, i) => {
          const key = m.id || m.local || `${m.role}${m.created_at}`;
          const name = dayName(m.created_at);
          const first = !i || dayName(rows[i - 1].created_at) !== name;
          return [
            first && <h3 key={`g${key}`}>{name}</h3>,
            m.role === 'system' ? <p key={key}>{systemText(m.content)}</p> : (
              <div key={key} data-who={m.role}>
                <p>{m.content}</p>
                {m.failed
                  ? <small className="sp-error">Kaydedilemedi. <button type="button" className="underline" onClick={() => say(s.id, m.content, m.local)}>Tekrar dene</button></small>
                  : <small>{WHO[m.role] || 'Bot'}, {clock(m.created_at)}</small>}
              </div>
            ),
          ];
        })}
      </div>

      <form className="ad-write" onSubmit={send}>
        {online === false && <p className="ad-sub">Canlı bağlantı yok. Yazdığınız kaydedilir, ziyaretçi sohbeti açıksa biraz gecikmeyle görür.</p>}
        <div className="ad-chips" role="group" aria-label="Hazır cevaplar">
          {quickReplies()[lang].map((q) => <button key={q} type="button" onClick={() => { setText(text ? `${text.trimEnd()} ${q}` : q); box.current.focus(); }}>{q}</button>)}
        </div>
        <div className="dz-field">
          <textarea ref={box} rows={1} aria-label="Cevabınız" placeholder="Cevabınızı yazın" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={keys} />
          <button type="submit" className="dz-btn dz-btn-s" disabled={!text.trim()}><Send size={18} aria-hidden /> Gönder</button>
        </div>
      </form>
    </>
  );
};

const AdminChatDashboard = () => {
  const { sessions } = useCrm();
  const chats = useAdminData((s) => s.chats);
  const [open, setOpen] = useOpen('oturum'); // bildirimler ve Talepler de bu adresle açar
  const [q, setQ] = useState('');
  const [sound, setOn] = useState(soundOn);
  const shown = chatsWith(q, sessions, chats);
  const current = open && (sessions.find((s) => s.id === open) || { id: open, name: `${open.startsWith('user_') ? 'Üye' : 'Ziyaretçi'} ${open.replace(/^(user_|guest_)/, '').slice(0, 5)}` });
  const flip = () => { unlock(); setSound(!sound); setOn(!sound); };

  return (
    <Page
      title="Sohbetler"
      action={<button type="button" className="dz-btn dz-btn-s sp-ghost" aria-pressed={sound} onClick={flip}>{sound ? <Volume2 size={19} aria-hidden /> : <VolumeX size={19} aria-hidden />} {sound ? 'Ses açık' : 'Ses kapalı'}</button>}
    >
      <Records of="chats" none="Henüz sohbet yok. Sitedeki sohbet kutusuna yazılanlar burada görünür.">
        <div className="ad-split ad-room" data-open={!!current}>
          <div className="ad-hold">
            <label className="sp-field"><span className="sr-only">Sohbetlerde ara</span><input type="search" placeholder="Sohbetlerde ara" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            {!shown.length && <p className="ad-none" role="status">Aramanıza uyan sohbet yok.</p>}
            <ul className="ad-pick">
              {shown.map((s) => (
                <li key={s.id}>
                  <button type="button" aria-current={open === s.id || undefined} onClick={() => setOpen(s.id, { replace: Boolean(open) })}>
                    <b>{s.unread && <i className="ad-new" role="img" aria-label="Okunmadı" />}<span>{s.name}</span><small>{seen(s.at)}</small></b>
                    <small>{s.found || `${WHO[s.last.role] || 'Bot'}: ${s.last.content}`}</small>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="ad-chat">
            {current ? <Chat key={current.id} session={current} onBack={() => setOpen(null)} /> : <p className="ad-none">Okumak ya da cevap yazmak için soldan bir sohbet seçin.</p>}
          </div>
        </div>
      </Records>
    </Page>
  );
};

export default AdminChatDashboard;
