import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, RotateCcw } from 'lucide-react';
import axios from 'axios';
import { io } from 'socket.io-client';
import useChatStore from '../store/chatStore';
import useAuthStore from '../store/authStore';
import { supabase } from '../lib/supabase';
import './chat.css';

// ── Basit Markdown: [bağlantı](adres) ve **kalın**; satır sonlarını balon korur ──
const renderContent = (text) => {
  if (!text) return null;
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*\n]+\*\*)/g);
  return parts.map((part, i) => {
    const bold = part.match(/^\*\*([^*\n]+)\*\*$/);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (match) {
      const [, label, href] = match;
      if (href.startsWith('/') || href.startsWith('#')) {
        return <Link key={i} to={href}>{label}</Link>;
      }
      // Yalnızca http(s) dış bağlantılar; javascript:/data: gibi şemalar düz metin olarak kalır
      if (!/^https?:\/\//i.test(href)) {
        return <span key={i}>{label}</span>;
      }
      return <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
    }
    return <span key={i}>{part}</span>;
  });
};

// ── Cevabı parçalara ayırır: düz paragraflar, madde listeleri ve fiyat kutuları ──
// Bot fiyatları "- Ad: ₺4.500 — kısa not" biçiminde, satır satır yazar (bkz. backend systemPrompt.js).
// İçinde tutar geçen maddeler kutu olur; tutarsız maddeler sade liste, gerisi paragraf kalır.
const BULLET = /^\s*(?:[-•*]|\d+[.)])\s+/;
const PRICE = /(?:[₺$€]\s?\d[\d.,]*|\d[\d.,]*\s?(?:₺|TL|USD|\$|€))(?:\s?\/\s?[^\s,.;)]+)?/;
const trimEdge = (v) => v.replace(/^[\s:：–—\-·,(]+|[\s:：–—\-·,(]+$/g, '').replace(/^\)\s*/, '');
const bare = (v) => v.replace(/\*\*/g, '');

const priceOf = (line) => {
  const m = line.match(PRICE);
  if (!m) return null;
  const name = trimEdge(bare(line.slice(0, m.index)));
  const rest = trimEdge(line.slice(m.index + m[0].length));
  if (!name) return null;
  return { name, price: m[0].replace(/\s+/g, ' '), rest };
};

const blocksOf = (text) => {
  const out = [];
  let para = [];
  let list = [];
  const flushPara = () => { const v = para.join('\n').trim(); if (v) out.push({ kind: 'text', text: v }); para = []; };
  const flushList = () => {
    if (!list.length) return;
    const priced = list.map(priceOf);
    // En az iki tutarlı madde ve hepsi tutarlıysa kutu; yoksa sade liste
    if (list.length >= 2 && priced.every(Boolean)) out.push({ kind: 'prices', items: priced });
    else out.push({ kind: 'list', items: list });
    list = [];
  };
  text.split('\n').forEach((line) => {
    if (BULLET.test(line)) { flushPara(); list.push(line.replace(BULLET, '').trim()); }
    else { flushList(); para.push(line); }
  });
  flushPara(); flushList();
  return out;
};

const renderRich = (text) => {
  if (!text) return null;
  return blocksOf(text).map((b, i) => {
    if (b.kind === 'prices') {
      return (
        <ul key={i} className="chat-prices">
          {b.items.map((it, j) => (
            <li key={j}>
              <span>{it.name}</span>
              <b>{it.price}</b>
              {it.rest && <small>{renderContent(it.rest)}</small>}
            </li>
          ))}
        </ul>
      );
    }
    if (b.kind === 'list') return <ul key={i} className="chat-list">{b.items.map((it, j) => <li key={j}>{renderContent(it)}</li>)}</ul>;
    return <p key={i}>{renderContent(b.text)}</p>;
  });
};

// Ziyaretçiye gösterilen roller. 'system' satırları (ör. "[LEAD CAPTURED …]") yalnızca
// yönetim paneli içindir; eskiden geçmiş yüklenince ziyaretçinin sohbetinde bot balonu olarak görünüyordu.
const VISIBLE_ROLES = new Set(['user', 'assistant', 'admin']);

const visible = (rows) => rows.filter((m) => VISIBLE_ROLES.has(m.role)).map(({ role, content }) => ({ role, content }));

// ── SessionId Yardımcı ──
const getSessionId = (user) => {
  if (user?.id) {
    return `user_${user.id}`;
  }
  let guestId = localStorage.getItem('erpolart_guest_session');
  if (!guestId) {
    guestId = 'guest_' + crypto.randomUUID();
    localStorage.setItem('erpolart_guest_session', guestId);
  }
  return guestId;
};

const ChatBot = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const { messages, dailyCount, isOpen, setIsOpen, addMessage, setMessages, clearHistory, canSendMessage, isTyping, setIsTyping } = useChatStore();
  const { user } = useAuthStore();
  const socketRef = useRef(null);
  const containerRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);
  const prevUserIdRef = useRef(null);

  const [input, setInput] = useState('');
  const [error, setError] = useState(null);
  const [sessionId, setSessionId] = useState('');
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const isBotMutedRef = useRef(false);

  // Admin panelinde chatbot'u gizle (Rules of Hooks: erken return TÜM hook'lardan
  // SONRA olmalı — yoksa render'lar arası hook sayısı değişir ve React çöker).
  const hiddenOnAdmin = location.pathname.startsWith('/admin');

  // ── Scroll ──
  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, []);

  // ── 0. Dışarı tıklayınca kapatma ──
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKey = (event) => { if (event.key === 'Escape') { setIsOpen(false); toggleRef.current?.focus(); } };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKey);
      // Chat açıldığında daima en alta kaydır ve yazmaya hazır ol
      setTimeout(() => { scrollToBottom(); inputRef.current?.focus(); }, 100);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, setIsOpen, scrollToBottom]);

  // ── 1. SessionId Yönetimi (Kullanıcı değişiminde otomatik güncelleme) ──
  useEffect(() => {
    const currentUserId = user?.id || null;
    const prevUserId = prevUserIdRef.current;
    const newSessionId = getSessionId(user);

    // Kullanıcı değiştiyse mesajları sıfırla
    if (prevUserId !== currentUserId && prevUserId !== null) {
      clearHistory();
      setHistoryLoaded(false);
    }

    prevUserIdRef.current = currentUserId;
    setSessionId(newSessionId);
  }, [user]);

  // ── 2. Socket Bağlantısı ──
  useEffect(() => {
    if (!sessionId) return;

    if (window.location.hostname === 'localhost') return;

    socketRef.current = io(import.meta.env.VITE_API_URL, { reconnectionAttempts: 1, timeout: 3000 });
    // user_<uuid> odaları sunucuda token ile doğrulanır; token'ı oturumdan al ve gönder
    supabase.auth.getSession().then(({ data: { session } }) => {
      socketRef.current?.emit('join_session', sessionId, session?.access_token || null);
    });

    socketRef.current.on('connect_error', () => {
      socketRef.current.disconnect();
    });

    // Socket üzerinden admin mesajlarını anında al
    socketRef.current.on('message', (msg) => {
      if (msg.role === 'admin') {
        addMessage({ role: 'admin', content: msg.content });
      }
    });

    socketRef.current.on('bot_status_update', ({ isMuted }) => {
      isBotMutedRef.current = isMuted;
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [sessionId]);

  // ── 3. Sohbet Geçmişini Supabase'den Çek ──
  useEffect(() => {
    // Yalnızca sohbet AÇIKKEN: eskiden her ziyaretçi, sohbeti hiç açmasa da sorgu atıyordu
    if (!sessionId || historyLoaded || !isOpen) return;

    const fetchHistory = async () => {
      try {
        const { data, error: fetchErr } = await supabase
          .from('chat_messages')
          .select('role, content, created_at')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: true });

        if (fetchErr) {
          if (fetchErr.code === 'PGRST205') {
            console.warn('[ChatBot] chat_messages table not found.');
          } else {
            console.error('[ChatBot] History fetch error:', fetchErr);
          }
          setHistoryLoaded(true);
          return;
        }

        if (data && data.length > 0) {
          setMessages(visible(data));
        } else {
          clearHistory();
        }
      } catch (err) {
        console.error('[ChatBot] Unexpected error:', err);
      } finally {
        setHistoryLoaded(true);
      }
    };

    fetchHistory();
  }, [sessionId, historyLoaded, isOpen]);

  // ── 4. Polling Fallback (Sadece yeni mesajları ekler, mevcut mesajları silmez) ──
  // Cevaplar soketten anında gelir, burası yedektir. Sunucu bir adresten 15 dakikada 100 kayıt isteği
  // kabul eder: 4 saniyede bir sorulunca sınır 7 dakikada doluyor, sipariş ve teklif sayfaları da açılmıyordu.
  useEffect(() => {
    if (!sessionId || !historyLoaded || !isOpen) return;
    let timer;
    let alive = true;

    const pollMessages = async () => {
      try {
        const { data } = await supabase
          .from('chat_messages')
          .select('role, content, created_at')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: true });

        if (data && data.length > 0) {
          const rows = visible(data);
          // Sadece DB'de DAHA FAZLA (görünür) mesaj varsa güncelle (asla silme)
          if (rows.length > useChatStore.getState().messages.length) setMessages(rows);
        }
      } catch {
        // Sessizce geç
      }
    };

    const next = () => {
      timer = setTimeout(async () => {
        if (!document.hidden) await pollMessages();
        if (alive) next();
      }, socketRef.current?.connected ? 30000 : 12000);
    };
    next();
    return () => { alive = false; clearTimeout(timer); };
  }, [sessionId, historyLoaded, isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen, scrollToBottom]);

  // ── Yeni Sohbet Başlat ──
  // Yalnızca misafir için: yeni bir oturum açılır. Hesabı olan müşterinin yazışması tek bir konuşmadır
  // (oturum hesabına bağlıdır); orada düğme gösterilmez, çünkü ekran temizlense de sayfa yenilenince eski yazışma geri gelirdi.
  const handleNewChat = () => {
    clearHistory();
    const newGuestId = 'guest_' + crypto.randomUUID();
    localStorage.setItem('erpolart_guest_session', newGuestId);
    setSessionId(newGuestId);
    setHistoryLoaded(false);
    setError(null);
  };

  // ── Mesaj Gönder ──
  const handleSend = async (e, presetText) => {
    e?.preventDefault();
    const raw = presetText ?? input;
    if (!raw.trim() || isTyping) return;

    if (!canSendMessage()) {
      setError(t('chat.errLimit'));
      return;
    }

    const userMessage = raw.trim();
    setInput('');
    setError(null);
    addMessage({ role: 'user', content: userMessage });
    if (!isBotMutedRef.current) setIsTyping(true);

    try {
      const history = [];
      messages.forEach((msg) => {
        const role = msg.role === 'user' ? 'user' : 'model';
        if (history.length === 0 || history[history.length - 1].role !== role) {
          history.push({
            role: role,
            parts: [{ text: msg.content }]
          });
        }
      });

      if (history.length > 0 && history[history.length - 1].role === 'user') {
        history.pop();
      }

      const statusLabel = user ? "Giriş yapmış müşteri" : "Misafir kullanıcı";

      // Kimlik gövdede değil Authorization başlığında gider; sunucu token'dan doğrular.
      const { data: { session } } = await supabase.auth.getSession();
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/ai/chat`, {
        message: userMessage,
        userContext: statusLabel,
        history: history,
        sessionId: sessionId,
      }, {
        headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
      });

      // Muted durumda AI cevap vermez — sessizce geç
      if (response.data?.muted) {
        // Bot susturulmuş, admin canlı devrede
      } else if (response.data?.text) {
        // Polling zaten bu mesajı DB'den çekip eklemiş olabilir — tekrar ekleme
        const currentMessages = useChatStore.getState().messages;
        const lastMsg = currentMessages[currentMessages.length - 1];
        const alreadyAdded = lastMsg?.role === 'assistant' && lastMsg?.content === response.data.text;
        if (!alreadyAdded) {
          addMessage({ role: 'assistant', content: response.data.text });
        }
      }
    } catch (err) {
      console.error("[ChatBot] Send error:", err);
      if (err.response?.status === 204) {
        // Bot susturulmuş, admin canlı devrede — sessizce bekle
      } else if (err.response?.status === 429) {
        setError(t('chat.errRate'));
      } else {
        setError(t('chat.errGeneric'));
      }
    } finally {
      setIsTyping(false);
    }
  };

  if (hiddenOnAdmin) return null;

  const left = Math.max(0, 25 - dailyCount);
  const quick = t('chat.quick', { returnObjects: true });
  // Ödeme sayfasında telefonda alta yapışan özet var; düğme onun üstünde durur
  const lifted = location.pathname === '/order' || location.pathname.startsWith('/checkout/');

  return (
    <div ref={containerRef} className={`chat-dock${isOpen ? ' is-open' : ''}`} data-lifted={lifted || undefined}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-label={t('chat.label')}
            className="chat-panel"
          >
            <div className="chat-head">
              <span className="chat-orb" aria-hidden />
              <div>
                <h2>ErpolArt</h2>
                <p>{t('chat.online')}{left <= 5 ? `, ${t('chat.left', { count: left })}` : ''}</p>
              </div>
              {!user && <button type="button" onClick={handleNewChat} aria-label={t('chat.newChat')} title={t('chat.newChat')}><RotateCcw size={20} aria-hidden /></button>}
              <button type="button" onClick={() => setIsOpen(false)} aria-label={t('chat.close')}><X size={24} aria-hidden /></button>
            </div>

            <div ref={messagesContainerRef} role="log" aria-live="polite" aria-label={t('chat.log')} tabIndex={0} className="chat-log">
              {messages.length === 0 && (
                <div className="chat-start">
                  <h3>{t('chat.emptyTitle')}</h3>
                  <p>{t('chat.emptyText')}</p>
                  {(Array.isArray(quick) ? quick : []).map((q) => <button key={q} type="button" onClick={() => handleSend(null, q)}>{q}</button>)}
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className="chat-msg" data-who={msg.role}>
                  <span className={msg.role === 'admin' ? 'chat-name' : 'sr-only'}>{t(msg.role === 'user' ? 'chat.you' : msg.role === 'admin' ? 'chat.team' : 'chat.bot')}</span>
                  {msg.role === 'user' ? renderContent(msg.content) : renderRich(msg.content)}
                </div>
              ))}

              {isTyping && <div className="chat-msg chat-typing" role="status" aria-label={t('chat.typing')}><i /><i /><i /></div>}
              {error && <p className="chat-error" role="alert">{error}</p>}
            </div>

            <form onSubmit={handleSend}>
              <div>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={dailyCount >= 25 ? t('chat.limitPlaceholder') : t('chat.placeholder')}
                  aria-label={t('chat.placeholder')}
                  maxLength={2000}
                  disabled={dailyCount >= 25 || isTyping}
                />
                <button type="submit" disabled={!input.trim() || isTyping || dailyCount >= 25} aria-label={t('chat.send')}><Send size={19} aria-hidden /></button>
              </div>
              <p>{t('chat.footer')}</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button ref={toggleRef} type="button" className="chat-toggle" onClick={() => setIsOpen(!isOpen)} aria-label={isOpen ? t('chat.close') : t('chat.open')} aria-expanded={isOpen}>
        {isOpen ? <X size={26} aria-hidden /> : <MessageSquare size={24} aria-hidden />}
      </button>
    </div>
  );
};

export default ChatBot;
