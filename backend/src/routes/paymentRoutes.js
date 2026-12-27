import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  getAllOrders,
  createOrder,
  createPayTRDirectToken,
  paytrCallback,
  paymentSuccessRedirect,
  paymentFailRedirect,
  binDetail,
  getExchangeRates,
  getInstallmentRates,
} from '../controllers/paymentController.js';
import { emailProposal } from '../controllers/proposalController.js';
import { adminProtect, customerProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Rate limit — kötüye kullanım/spam'e karşı (IP başına). PayTR callback'i ve
// 302 redirect'leri HARİÇ tutulur (onlar PayTR sunucusundan gelir).
const payLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40, // bir checkout ~2-4 istek; 40/15dk normal kullanıcıya bol, spam'i durdurur
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla istek. Lütfen birazdan tekrar deneyin.' },
});
const binLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 90, // kart girilirken (debounced + cache'li) çağrılır → BIN enumeration'ı sınırlar
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla istek. Lütfen birazdan tekrar deneyin.' },
});

// Sipariş oluşturma — üyelik zorunlu (giriş yapmış müşteri). user_id req.user'dan gelir.
router.post('/orders', payLimiter, customerProtect, createOrder);

// PayTR Direkt API token — giriş zorunlu; sipariş sahipliği controller'da doğrulanır
// (sipariş ID bilen herkesin müşteri e-postasını/token'ı almasını engeller).
// Form doğrudan paytr.com/odeme'ye POST atar.
// (Eski iFrame token ucu /payment/paytr-token kaldırıldı — frontend kullanmıyordu.)
router.post('/payment/paytr-direct-token', payLimiter, customerProtect, createPayTRDirectToken);

// PayTR BIN sorgulama (public — kart markası/banka tespiti, taksit için)
router.post('/payment/bin-detail', binLimiter, binDetail);

// Döviz kurları (public — frontend fiyat gösterimi için, cache'li)
router.get('/payment/rates', getExchangeRates);

// Taksit oranları (public — kart markasına göre taksit tutarı gösterimi, cache'li)
router.get('/payment/installment-rates', getInstallmentRates);

// PayTR callback (public — PayTR server-to-server POST)
router.post('/payment/paytr-callback', paytrCallback);

// PayTR sonuç yönlendirmeleri (PayTR POST/GET ile çağırır → 302 frontend'e)
router.all('/payment/success/:orderId', paymentSuccessRedirect);
router.all('/payment/success/:orderId/:lang', paymentSuccessRedirect);
router.all('/payment/fail', paymentFailRedirect);
router.all('/payment/fail/:lang', paymentFailRedirect);

// Admin
router.get('/admin/orders', adminProtect, getAllOrders);
router.post('/admin/proposals/:id/email', adminProtect, emailProposal);

export default router;
