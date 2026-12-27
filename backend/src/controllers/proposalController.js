import { supabase } from '../config/supabase.js';
import sendEmail from '../utils/sendEmail.js';
import { proposalEmail } from '../templates/notifyEmails.js';
import { TRY_PER_USD } from '../config/pricing.js';

const SITE = 'https://erpolart.com';
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Teklifin dili features içinde yazar (src/data/offers.js); eski tekliflerde yoktur.
const langOf = (features) => {
  try {
    const f = typeof features === 'string' ? JSON.parse(features) : features;
    return ['en', 'de'].includes(f?.lang) ? f.lang : 'tr';
  } catch { return 'tr'; }
};

// @desc    Teklifin bağlantısını müşteriye e-postayla gönder
// @route   POST /api/admin/proposals/:id/email
// @access  Private (Admin Only)
// Alıcı, tutar ve bağlantı istekten değil, kayıtlı tekliften gelir.
export const emailProposal = async (req, res) => {
  try {
    const { data: offer } = await supabase.from('proposals').select('*').eq('id', req.params.id).single();
    if (!offer) return res.status(404).json({ message: 'Teklif bulunamadı.' });

    const email = String(offer.lead_email || '').trim();
    if (!EMAIL_RX.test(email)) return res.status(400).json({ message: 'Teklifte müşterinin e-posta adresi yazmıyor.' });

    const lang = langOf(offer.features);
    const usd = Number(offer.amount) || 0;
    const mail = proposalEmail({
      lang,
      name: offer.lead_name,
      project: offer.project_name,
      // Teklif sayfasındaki tutarın aynısı (src/hooks/useTemplates.js → usePriceFormatter)
      price: lang === 'tr' ? `₺${Math.round(usd * TRY_PER_USD).toLocaleString('tr-TR')}` : `$${usd.toLocaleString('en-US')}`,
      timeline: offer.timeline,
      url: `${SITE}${lang === 'tr' ? '' : `/${lang}`}/proposal/${offer.id}`,
    });
    const sent = await sendEmail({ email, subject: mail.subject, html: mail.html });
    if (sent?.mock) return res.status(503).json({ message: 'Sunucuda e-posta ayarı eksik, teklif gönderilmedi.' });
    res.json({ success: true });
  } catch (error) {
    console.error('[PROPOSAL EMAIL ERROR]', error?.message);
    res.status(502).json({ message: 'E-posta gönderilemedi. Birazdan tekrar deneyin.' });
  }
};
