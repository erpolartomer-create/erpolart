// Panelin bütün kayıtları tek yerde: her sayfa aynı veriyi kullanır, sayfa değişince yeniden indirilmez.
// (Sunucu adres başına 15 dakikada 100 veritabanı isteğine izin verir.) Canlı bağlantı da buradan kurulur.
import { create } from 'zustand';
import { io } from 'socket.io-client';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { sampleOn } from '../lib/sample';
import { ding, soundOn } from '../lib/ding';
import API from '../services/api';
import { toast } from '../components/Toast';
import { PAID, offerState, orderOfOffer, people, readLead, readOffer, sessionsOf, stageOf, todos, who, workOf } from '../data/crm';

const TABLES = {
  orders: () => supabaseAdmin.from('orders').select('*, templates:template_id(name, preview_image)').eq('project_code', 'erpolart'),
  leads: () => supabaseAdmin.from('leads').select('*').eq('project_code', 'erpolart'),
  offers: () => supabaseAdmin.from('proposals').select('*'),
  chats: () => supabaseAdmin.from('chat_messages').select('*'),
};
const EVERY = 3 * 60 * 1000; // açık duran panel kendini bu aralıkla yeniler
const time = (d) => new Date(d || 0).getTime();

/* ── Bu tarayıcıda saklananlar ── */
const keep = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* depolama kapalı */ } };
const kept = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return empty; } };
// İlk açılışta eski sohbetler okunmuş sayılır; yalnızca son bir günün mesajları "yeni" görünür
const chatStart = () => {
  const t = kept('adminChatStart', 0) || Date.now() - 24 * 60 * 60 * 1000;
  keep('adminChatStart', t);
  return t;
};

/* ── Bildirimler ── */
export const desktopOn = () => 'Notification' in window && Notification.permission === 'granted' && kept('adminBildirim', false);
export const setDesktop = async (on) => {
  if (on && 'Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
  keep('adminBildirim', on);
  return desktopOn();
};
const tell = (title, text, to) => {
  toast.info(`${title}: ${text}`, { duration: 7000 });
  if (soundOn()) ding();
  if (!document.hidden || !desktopOn()) return;
  const n = new Notification(title, { body: text, icon: '/favicon.png', tag: to });
  n.onclick = () => { window.focus(); window.location.assign(to); };
};
// Yenilemede gelen farktan ne olduğunu söyler; ilk yüklemede sessizdir
const news = (before, after) => {
  const was = new Map(before.orders.map((o) => [o.id, o]));
  after.orders.forEach((o) => {
    const old = was.get(o.id);
    const to = `/admin/orders?siparis=${o.id}`;
    if (PAID.includes(o.status) && !(old && PAID.includes(old.status))) tell('Ödeme geldi', `${who(o)}, ${workOf(o)}`, to);
    else if (!old) tell('Yeni sipariş', `${who(o)}, ${workOf(o)}`, to);
    else if ((o.edit_count || 0) > (old.edit_count || 0)) tell('Müşteri bilgi gönderdi', `${who(o)}, ${workOf(o)}`, to);
  });
  const seen = new Set(before.leads.map((l) => l.id));
  after.leads.filter((l) => !seen.has(l.id)).map(readLead).filter((l) => !['order', 'chat'].includes(l.kind))
    .forEach((l) => tell('Yeni talep', `${l.who}, ${l.what.toLocaleLowerCase('tr')}`, `/admin/messages?talep=${l.id}`));
};

/* ── Sohbet mesajları ── */
// Canlı bağlantıdan gelen mesajın numarası yoktur; veritabanından aynısı gelince o kullanılır
// (kendi yazdığınızın saati bu bilgisayardan gelir; iki saat biraz farklı olabilir)
const same = (a, b) => a.session_id === b.session_id && a.role === b.role && a.content === b.content
  && Math.abs(time(a.created_at) - time(b.created_at)) < (a.role === 'admin' ? 120000 : 10000);
const merge = (fresh, old) => {
  const ids = new Set(fresh.map((m) => m.id));
  const rest = old.filter((m) => (m.id ? !ids.has(m.id) : !fresh.some((f) => same(f, m))));
  return [...fresh, ...rest].sort((a, b) => time(b.created_at) - time(a.created_at));
};
const ours = (rows) => rows.filter((m) => !m.project_code || m.project_code === 'erpolart');

let socket = null;

const useAdminData = create((set, get) => ({
  orders: [], leads: [], offers: [], chats: [],
  state: { orders: 'loading', leads: 'loading', offers: 'loading', chats: 'loading' }, // loading | ready | failed
  at: 0, busy: false, lost: false, // lost: son yenileme başarısız, ekrandaki kayıtlar eskide kalmış olabilir
  online: null, muted: {}, alert: null, // online: null → bağlanıyor
  start: chatStart(), seen: kept('adminChatSeen', {}), marks: kept('adminDone', {}),
  edits: kept('adminOrderSeen', null), // { sipariş: açıldığında kaçıncı gönderimdeydi }; ilk kullanımda bütün eskiler görülmüş sayılır

  load: async (names = Object.keys(TABLES)) => {
    if (get().busy) return;
    set({ busy: true });
    const got = await Promise.all(names.map((name) => TABLES[name]().order('created_at', { ascending: false })));
    const before = get();
    const next = {}; const state = { ...before.state }; let lost = false;
    names.forEach((name, i) => {
      const rows = got[i].error ? null : got[i].data;
      if (!Array.isArray(rows)) {
        lost = true;
        if (state[name] !== 'ready') state[name] = 'failed';
        return;
      }
      next[name] = name === 'chats' ? merge(ours(rows), before.chats) : rows;
      state[name] = 'ready';
    });
    if (next.orders && !before.edits) {
      next.edits = Object.fromEntries(next.orders.map((o) => [o.id, o.edit_count || 0]));
      keep('adminOrderSeen', next.edits);
    }
    set({ ...next, state, lost, busy: false, at: lost ? before.at : Date.now() });
    if (before.at && !lost) news(before, get());
  },

  /* Siparişler */
  readOrder: (o) => {
    if ((get().edits?.[o.id] ?? 0) >= (o.edit_count || 0)) return;
    const edits = { ...get().edits, [o.id]: o.edit_count };
    keep('adminOrderSeen', edits);
    set({ edits });
  },
  saveOrder: async (id, fields) => {
    const { error } = await supabaseAdmin.from('orders').update(fields).eq('id', id);
    if (!error) set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...fields } : o)) }));
    return error;
  },

  /* Talepler: işaret veritabanında done_at sütunu varsa orada, yoksa bu tarayıcıda durur */
  markLead: async (id, on) => {
    const at = on ? new Date().toISOString() : null;
    if (get().leads.some((l) => 'done_at' in l)) {
      const { error } = await supabaseAdmin.from('leads').update({ done_at: at }).eq('id', id);
      if (!error) set((s) => ({ leads: s.leads.map((l) => (l.id === id ? { ...l, done_at: at } : l)) }));
      return error;
    }
    const marks = { ...get().marks };
    if (on) marks[id] = at; else delete marks[id];
    keep('adminDone', marks);
    set({ marks });
    return null;
  },

  /* Teklifler */
  saveOffer: async (id, fields) => {
    const q = supabaseAdmin.from('proposals');
    const { data, error } = await (id ? q.update(fields).eq('id', id) : q.insert([fields])).select().single();
    if (error) return { error };
    set((s) => ({ offers: id ? s.offers.map((p) => (p.id === id ? { ...p, ...data } : p)) : [data, ...s.offers] }));
    return { data };
  },
  removeOffer: async (id) => {
    const { error } = await supabaseAdmin.from('proposals').delete().eq('id', id);
    if (!error) set((s) => ({ offers: s.offers.filter((p) => p.id !== id) }));
    return error;
  },

  // Bağlantıyı ve metni sunucu hazırlar (backend → controllers/proposalController.js); gönderildiği an teklife yazılır
  mailOffer: async (id) => {
    try {
      if (!(import.meta.env.DEV && sampleOn())) await API.post(`/admin/proposals/${id}/email`);
    } catch (err) {
      return { message: err.response?.data?.message || 'Sunucuya ulaşılamadı.' };
    }
    const { f } = readOffer(get().offers.find((p) => p.id === id));
    await get().saveOffer(id, { features: JSON.stringify({ ...f, sent_at: new Date().toISOString() }) });
    return null;
  },

  /* Sohbetler */
  openChat: async (id) => {
    get().readChat(id);
    if (socket?.connected) socket.emit('check_mute_status', id);
    const { data } = await supabaseAdmin.from('chat_messages').select('*').eq('session_id', id).order('created_at', { ascending: false });
    if (Array.isArray(data)) set((s) => ({ chats: merge(data, s.chats) }));
  },
  readChat: (id) => {
    const seen = { ...get().seen, [id]: new Date().toISOString() };
    keep('adminChatSeen', seen);
    set({ seen });
  },
  mute: (id, on) => {
    if (!get().online) { toast.error('Canlı bağlantı yok, botun durumu değiştirilemedi.'); return; }
    socket?.emit(on ? 'mute_bot' : 'unmute_bot', id);
    set((s) => ({ muted: { ...s.muted, [id]: on } }));
  },
  // Siz yazınca bot susar; ziyaretçi iki ayrı cevap almaz
  say: async (id, content, local = `yerel-${Date.now()}`) => {
    const again = get().chats.some((m) => m.local === local);
    if (!again) {
      set((s) => ({ chats: [{ local, session_id: id, role: 'admin', content, created_at: new Date().toISOString() }, ...s.chats] }));
      if (get().online && !get().muted[id]) get().mute(id, true);
      socket?.emit('admin_send_message', { sessionId: id, content });
    }
    const { error } = await supabaseAdmin.from('chat_messages').insert([{ session_id: id, role: 'admin', content, project_code: 'erpolart' }]);
    set((s) => ({ chats: s.chats.map((m) => (m.local === local ? { ...m, failed: Boolean(error) } : m)) }));
    if (!error) get().readChat(id);
  },
  hear: (m) => {
    const row = { session_id: m.sessionId, user_id: m.userId, role: m.role, content: m.content, created_at: m.timestamp || new Date().toISOString() };
    if (get().chats.some((x) => same(x, row))) return;
    set((s) => ({ chats: [row, ...s.chats] }));
    if (row.role !== 'user') return;
    // Ekranda açık olan sohbet okunmuş sayılır
    if (!document.hidden && new URLSearchParams(window.location.search).get('oturum') === row.session_id) { get().readChat(row.session_id); if (soundOn()) ding(); return; }
    tell('Sohbette yeni mesaj', row.content.slice(0, 90), `/admin/chat?oturum=${encodeURIComponent(row.session_id)}`);
  },
}));

// Panel açıkken: canlı bağlantı, düzenli yenileme ve sekmeye dönünce yenileme
export const startAdmin = () => {
  const { load, hear } = useAdminData.getState();
  const set = useAdminData.setState;
  const stale = (ms) => Date.now() - useAdminData.getState().at > ms;
  load();
  const tick = setInterval(() => { if (!document.hidden && stale(EVERY - 1000)) load(); }, EVERY / 3);
  const back = () => { if (!document.hidden && stale(2 * 60 * 1000)) load(); };
  document.addEventListener('visibilitychange', back);
  // Sunucu yalnızca "bir şey değişti" der; ne olduğu yenilenen kayıtlardan anlaşılır.
  // Art arda gelen haberler tek yenilemede toplanır, süren bir yenileme varsa bitmesi beklenir.
  let soon;
  const refresh = () => {
    clearTimeout(soon);
    soon = setTimeout(() => (useAdminData.getState().busy ? refresh() : load(['orders', 'leads'])), 1200);
  };

  const events = {
    new_message: hear,
    admin_message_sent: ({ sessionId, content }) => hear({ sessionId, content, role: 'admin' }),
    new_lead_alert: (lead) => { set({ alert: { ...lead, at: new Date().toISOString() } }); if (soundOn()) ding(); refresh(); },
    bot_status_update: ({ sessionId, isMuted }) => set((s) => ({ muted: { ...s.muted, [sessionId]: isMuted } })),
    panel_update: refresh,
  };

  let stop = () => {};
  if (import.meta.env.DEV && sampleOn()) {
    import('../dev/adminSample.js').then((m) => { set({ online: true }); [socket, stop] = m.live(events); });
  } else {
    const s = io(window.location.hostname === 'localhost' ? 'http://localhost:5001' : import.meta.env.VITE_API_URL);
    socket = s;
    s.on('connect', async () => {
      const { data: { session } } = await supabaseAdmin.auth.getSession();
      if (!session?.access_token) return;
      s.emit('admin_join', session.access_token);
      set({ online: true });
      // Sunucu odaya girişi bildirmez; son sohbetlerde botun durumu kısa bir süre sonra sorulur
      setTimeout(() => {
        const open = new URLSearchParams(window.location.search).get('oturum');
        new Set([open, ...useAdminData.getState().chats.slice(0, 200).map((m) => m.session_id)].filter(Boolean).slice(0, 60))
          .forEach((id) => s.emit('check_mute_status', id));
      }, 1200);
    });
    s.on('disconnect', () => set({ online: false }));
    s.on('connect_error', () => set({ online: false }));
    Object.entries(events).forEach(([name, fn]) => s.on(name, fn));
    stop = () => s.disconnect();
  }

  return () => {
    clearInterval(tick);
    clearTimeout(soon);
    document.removeEventListener('visibilitychange', back);
    stop();
    socket = null;
    set({ online: null });
  };
};

/* ── Kayıtlardan türetilenler; kayıt değişmedikçe yeniden hesaplanmaz ── */
let memo = { keys: [] };
const derive = (s) => {
  const keys = [s.orders, s.leads, s.offers, s.chats, s.seen, s.marks, s.edits];
  if (memo.out && keys.every((k, i) => k === memo.keys[i])) return memo.out;
  const { chats } = s;
  const orders = s.orders.map((o) => ({ ...o, news: (o.edit_count || 0) > (s.edits?.[o.id] ?? 0) }));
  const plain = s.offers.map(readOffer);
  const leads = s.leads.map((l) => {
    const x = readLead(s.marks[l.id] && !l.done_at ? { ...l, done_at: s.marks[l.id] } : l);
    return { ...x, stage: stageOf(x, { orders, offers: plain, chats }) };
  });
  const offers = plain.map((p) => ({ ...p, order: orderOfOffer(p, orders), state: offerState(p, { orders, leads }) }));
  const members = Object.fromEntries(orders.filter((o) => o.user_id).map((o) => [o.user_id, o.full_name || o.email]));
  const sessions = sessionsOf(chats, { seen: s.seen, start: s.start, members });
  const all = { orders, leads, offers, sessions };
  memo = { keys, out: { ...all, people: people(all), jobs: todos(all) } };
  return memo.out;
};
export const useCrm = () => useAdminData(derive);

export default useAdminData;
