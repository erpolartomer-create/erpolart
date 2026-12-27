import express from 'express';
import rateLimit from 'express-rate-limit';
import { translateText, chatWithAI } from '../controllers/aiController.js';
import { adminProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Çok fazla istek gönderildi. Lütfen bekleyin.' },
});

// Günlük sohbet sınırları (SUNUCUDA): tarayıcıdaki 25/gün sayacı localStorage'dadır ve
// silinerek atlatılabilir. Burada hem oturum hem de adres başına sayılır; ikisi de aşılamaz.
// Sayaçlar bellek içidir: sunucu yeniden başlayınca sıfırlanır.
const DAY = 24 * 60 * 60 * 1000;
const dailyMessage = { success: false, code: 'CHAT_DAILY_LIMIT', message: 'Günlük sohbet sınırına ulaştınız. Lütfen yarın tekrar deneyin ya da iletişim formunu kullanın.' };
const chatSessionDaily = rateLimit({
  windowMs: DAY,
  max: 30,
  standardHeaders: false,
  legacyHeaders: false,
  keyGenerator: (req) => `s:${String(req.body?.sessionId || '').slice(0, 120)}`,
  message: dailyMessage,
});
const chatIpDaily = rateLimit({
  windowMs: DAY,
  max: 60,
  standardHeaders: false,
  legacyHeaders: false,
  message: dailyMessage,
});

// Bütün ziyaretçiler için günlük toplam: adres değiştirerek gelen biri de asistanın (Anthropic) faturasını
// sınırsız büyütemesin. Normal kullanım bunun çok altındadır; CHAT_DAILY_MAX ile değiştirilebilir.
const chatAllDaily = rateLimit({
  windowMs: DAY,
  max: () => Math.max(1, Number(process.env.CHAT_DAILY_MAX) || 1000),
  standardHeaders: false,
  legacyHeaders: false,
  keyGenerator: () => 'all',
  message: dailyMessage,
});

// Yalnızca admin şablon editörü kullanıyor — herkese açık çeviri proxy'si olmasın
router.post('/translate', aiLimiter, adminProtect, translateText);
router.post('/chat', aiLimiter, chatIpDaily, chatSessionDaily, chatAllDaily, chatWithAI);

export default router;
