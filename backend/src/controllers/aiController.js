import { translate } from '@vitalets/google-translate-api';
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';
import { buildSystemPrompt } from '../config/systemPrompt.js';
import { mailOwner } from '../utils/notifyOwner.js';
import { adminCustomerRequestEmail } from '../templates/notifyEmails.js';
import { PROJECTS_MAINT, PROJECTS_EXTRAS, projectsBasePrice, TRY_PER_USD } from '../config/pricing.js';

// Özel proje fiyat tablosunun bot için özeti — rakamlar pricing.js'ten türetilir
const usd = (n) => `$${Number(n).toLocaleString('en-US')} (₺${(Number(n) * TRY_PER_USD).toLocaleString('tr-TR')})`;
const projectPriceSummary = () => {
  const p = projectsBasePrice;
  const x = PROJECTS_EXTRAS;
  return [
    `- Site: 1 sayfa ${usd(p(1))}, 2 sayfa ${usd(p(2))}, 3 sayfa ${usd(p(3))}, 5 sayfa ${usd(p(5))}, 8 sayfa ${usd(p(8))}, 10 sayfa ${usd(p(10))}, 14 sayfa ${usd(p(14))}, 20 sayfa ${usd(p(20))} (aradaki sayfa sayıları orantılı; hesaplayıcı 20 sayfaya kadar gösterir).`,
    `- Ek hizmetler (sitedeki adlarıyla): e-ticaret +${usd(x.ecommerce)}, blog +${usd(x.blog)}, yönetim paneli +${usd(x.admin)}, rezervasyon sistemi +${usd(x.reservation)}, yorumlar bölümü +${usd(x.reviews)}, canlı sohbet +${usd(x.livechat)}, SEO paketi +${usd(x.seo)}, marka kimliği +${usd(x.branding)}, çoklu dil desteği: ek dil başına +${usd(x.multilang)}.`,
    '- E-ticaret, blog, yönetim paneli ve rezervasyon sistemi tek ve iki sayfalık sitelere eklenemez.',
  ].join('\n');
};

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

/**
 * @desc    Translate text to multiple languages
 */
export const translateText = async (req, res) => {
  try {
    const { text, targetLanguages } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Text is required for translation' });
    }

    if (!targetLanguages || !Array.isArray(targetLanguages)) {
      return res.status(400).json({ message: 'targetLanguages must be an array (e.g., ["en", "de"])' });
    }
    if (typeof text !== 'string' || text.length > 5000 || targetLanguages.length > 5 ||
        !targetLanguages.every((l) => typeof l === 'string' && /^[a-z]{2}(-[A-Z]{2})?$/.test(l))) {
      return res.status(400).json({ message: 'Invalid translation request' });
    }

    const results = {};

    await Promise.all(
      targetLanguages.map(async (lang) => {
        try {
          const res = await translate(text, { to: lang });
          results[lang] = res.text;
        } catch (err) {
          console.error(`Translation to ${lang} failed:`, err.message);
          results[lang] = '';
        }
      })
    );

    res.status(200).json({ translations: results });
  } catch (error) {
    console.error(`[TRANSLATION ERROR] ${error.message}`);
    res.status(500).json({ message: 'Internal Server Error during translation' });
  }
};

// Sohbette bırakılan iletişim bilgisi. Telefon: "0532 111 22 33", "(532) 111 2233", "+49 30 1234567"
const EMAIL_RX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_RX = /(?:\+|\b00)\d(?:[\s().\-/]{0,2}\d){7,13}|(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{2}[-.\s]?\d{2}/;
const mailedLeads = new Set(); // hangi sohbet için size e-posta gitti (süreç başına)

// Lead Kayıt Yardımcısı (Supabase)
const saveLead = async (leadData) => {
  try {
    // 1. Chat geçmişine sistem mesajı olarak işaretle (admin chat'te görünsün)
    await supabase.from('chat_messages').insert([{
      session_id: leadData.sessionId,
      user_id: leadData.userId || null,
      role: 'system',
      content: `[LEAD CAPTURED - ${leadData.type}] ${leadData.message}`,
      project_code: 'erpolart'
    }]);

    // 2. Leads tablosuna da yaz (admin panelde ve Supabase'de doğrudan görünsün)
    const extractedEmail = EMAIL_RX.exec(leadData.message)?.[0] || null;
    const extractedPhone = PHONE_RX.exec(leadData.message)?.[0]?.trim() || null;

    await supabase.from('leads').insert([{
      name: 'Chat Lead',
      email: extractedEmail,
      phone: extractedPhone,
      message: `[Chatbot – ${leadData.type}] ${leadData.message} | session: ${leadData.sessionId}`,
      service_type: 'chat',
      project_code: 'erpolart',
    }]);

    console.log(`[LEAD] ${leadData.type} captured → leads tablosuna yazıldı`);

    // 3. Panel kapalıyken de haberiniz olsun: sohbet başına e-posta adresi için bir, telefon için bir e-posta
    const once = `${leadData.type} ${leadData.sessionId}`;
    if ((extractedEmail || extractedPhone) && !mailedLeads.has(once)) {
      if (mailedLeads.size > 5000) mailedLeads.clear();
      mailedLeads.add(once);
      await mailOwner(adminCustomerRequestEmail({
        title: 'Sohbette İletişim Bilgisi',
        name:  extractedEmail || extractedPhone,
        rows:  [['Mesaj', leadData.message]],
        path:  `/admin/chat?oturum=${encodeURIComponent(leadData.sessionId)}`,
      }));
    }
  } catch (err) {
    console.error('[LEAD SAVE ERROR]', err.message);
  }
};

// Geçmiş öğesinin metni (Gemini biçimi `parts` ya da düz `content`/`text`), öğe başına 4000 karakter.
const historyText = (h) => (Array.isArray(h?.parts)
  ? h.parts.map((p) => (typeof p?.text === 'string' ? p.text : '')).join('')
  : String(h?.content ?? h?.text ?? '')).slice(0, 4000);

/**
 * @desc    Sohbet asistanı (Claude)
 * @route   POST /api/ai/chat
 */
export const chatWithAI = async (req, res) => {
  try {
    const { message, userContext, history, sessionId } = req.body;
    const io = req.app.get('io');
    const mutedSessions = req.app.get('mutedSessions');

    if (!sessionId || typeof sessionId !== 'string' || sessionId.length > 120) {
      return res.status(400).json({ error: "sessionId is required" });
    }

    // GÜVENLİK: userId gövdeden değil, doğrulanmış token'dan alınır. `user_<uuid>` oturumuna
    // yalnızca o kullanıcı yazabilir; aksi halde başkasının sohbetine mesaj enjekte edilebilirdi.
    let userId = null;
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      try {
        const { data: { user }, error } = await supabase.auth.getUser(authHeader.slice(7));
        if (!error && user) userId = user.id;
      } catch { /* geçersiz token → anonim */ }
    }
    if (sessionId.startsWith('user_') && sessionId !== `user_${userId}`) {
      return res.status(403).json({ error: "Session does not belong to you" });
    }
    // Maliyet sınırı: son 20 mesaj ve toplam ~16k karakter (Anthropic token maliyeti kötüye kullanımı)
    // GÜVENLİK: metin TEK yerde çıkarılır; sınır da gönderim de aynı metin üzerinden yapılır.
    // (Eskiden sınır `content` alanını sayıp modele `parts` alanını gönderiyordu → 5 kat aşım.)
    let budget = 16000;
    const safeHistory = (Array.isArray(history) ? history.slice(-20) : [])
      .map((h) => ({
        role: h?.role === 'assistant' || h?.role === 'model' ? 'assistant' : 'user',
        content: historyText(h),
      }))
      .reverse()
      .filter((h) => (budget -= h.content.length) >= 0)
      .reverse();
    const safeUserContext = typeof userContext === 'string' ? userContext.slice(0, 200) : '';

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: "Message is required" });
    }
    if (message.length > 4000) {
      return res.status(400).json({ error: "Message too long" });
    }

    // 0. MESAJI VERİTABANINA KAYDET (Temiz kullanıcı mesajı — context etiketi olmadan)
    try {
      await supabase.from('chat_messages').insert([{
        session_id: sessionId,
        user_id: userId || null,
        role: 'user',
        content: message,
        project_code: 'erpolart'
      }]);

      // Admin odasına yeni mesaj bilgisini uçur
      if (io) {
        io.to('admin_room').emit('new_message', {
          sessionId,
          userId,
          role: 'user',
          content: message,
          timestamp: new Date().toISOString()
        });
      }
    } catch (dbErr) {
      console.error('[DB SAVE ERROR - USER]', dbErr.message);
    }

    // 1. BOT SUSTURULMUŞ MU KONTROLÜ
    if (mutedSessions.has(sessionId)) {
      return res.status(200).json({ text: null, muted: true });
    }

    // 2. LEAD TESPİTİ (Mevcut mantık korunuyor)
    // Kelime sınırıyla eşleşir: "ara" → "fiyat aralığı", "karar", "para" içinde yanlış alarm veriyordu
    const channelRx = /(^|[^\p{L}])(whatsapp|telefon|e-?posta|e-?mail|beni ara(yın)?|arayın|ulaşın|iletişime geç)/iu;

    const hasEmail = EMAIL_RX.test(message);
    const hasPhone = PHONE_RX.test(message);
    const hasKeyword = channelRx.test(message);

    if (hasEmail || hasPhone || (message.length < 50 && hasKeyword)) {
      const leadInfo = {
        sessionId: sessionId,
        userId: userId || null,
        message: message,
        type: hasEmail ? 'Email' : hasPhone ? 'Phone' : 'Channel Preference'
      };
      saveLead(leadInfo);
      if (io) {
        io.to('admin_room').emit('new_lead_alert', leadInfo);
      }
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Sistem Hatası: API anahtarı eksik." });
    }

    const anthropic = new Anthropic({ apiKey });

    // Hazır şablon satışı kaldırıldı: katalog isteme eklenmez, ürün kartı dönülmez.

    // userContext'i system prompt'a ekle (mesaj gövdesine DEĞİL — AI tekrarlıyordu)
    // İki blok: ilki (talimatlar + katalog) ziyaretçiler arasında aynıdır ve önbelleğe alınır;
    // ikincisi ziyaretçiye özeldir ve önbellek sınırından SONRA gelir.
    const systemBlocks = [
      {
        type: 'text',
        text: buildSystemPrompt({ maint: PROJECTS_MAINT, projectPrices: projectPriceSummary() }),
        cache_control: { type: 'ephemeral' },
      },
    ];
    if (safeUserContext) {
      systemBlocks.push({ type: 'text', text: `Ziyaretçi durumu: ${safeUserContext.trim()}. Bu bilgiyi cevaplarında yazma.` });
    }

    // Gemini format (model/parts) → Claude format (assistant/content)
    const formattedMessages = safeHistory.map((h) => ({ role: h.role, content: h.content || ' ' }));

    // API ilk mesajın kullanıcıdan gelmesini ister; geçmiş kırpılınca asistanla başlayabiliyor
    while (formattedMessages.length && formattedMessages[0].role !== 'user') formattedMessages.shift();

    formattedMessages.push({
      role: 'user',
      content: String(message || ' '),
    });

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: systemBlocks,
      messages: formattedMessages,
    });

    const aiText = response.content?.find?.((b) => b?.type === 'text' || typeof b?.text === 'string')?.text || 'Anlıyorum. Size daha iyi yardımcı olabilmem için iletişim bilgilerinizi bırakabilir misiniz?';

    // 3. ASİSTAN CEVABINI VERİTABANINA KAYDET
    try {
      await supabase.from('chat_messages').insert([{
        session_id: sessionId,
        user_id: userId || null,
        role: 'assistant',
        content: aiText,
        project_code: 'erpolart'
      }]);

      if (io) {
        io.to('admin_room').emit('new_message', {
          sessionId,
          role: 'assistant',
          content: aiText,
          timestamp: new Date().toISOString()
        });
      }
    } catch (dbErr) {
      console.error('[DB SAVE ERROR - AI]', dbErr.message);
    }

    res.status(200).json({ text: aiText, products: [] });

  } catch (error) {
    console.error("═══════════════════════════════════════");
    console.error("[CLAUDE ERROR]", error?.message || error);
    console.error("[CLAUDE STATUS]", error?.status || error?.response?.status || 'N/A');
    console.error("[CLAUDE DETAILS]", JSON.stringify(error?.error || error?.response?.data || {}, null, 2));
    console.error("═══════════════════════════════════════");
    const fallbackMessage = "Şu an sistemlerimizde yoğunluk yaşanıyor. Projenizi detaylandırmak için lütfen telefon numaranızı veya e-posta adresinizi bırakın, size dönüş yapalım.";
    res.status(200).json({ text: fallbackMessage });
  }
};