import sendEmail from './sendEmail.js';
import { adminCustomerRequestEmail } from '../templates/notifyEmails.js';

// Site sahibine haber vermenin iki yolu: panel açıksa canlı, panel kapalıyken de görülmesi gerekenler e-postayla.

// Açık panele "kayıtlar değişti" der. Kişisel bilgi taşımaz: panel kayıtları kendi yetkisiyle yeniden okur
// (src/store/adminDataStore.js → panel_update). Haber gidemezse asıl iş (ödeme, form) bozulmaz.
export const notifyPanel = (req, kind) => {
  try {
    req.app.get('io')?.to('admin_room').emit('panel_update', { kind });
  } catch (err) {
    console.error('[PANEL UPDATE ERROR]', err?.message);
  }
};

const send = (mail) =>
  sendEmail({ email: process.env.ADMIN_NOTIFY_EMAIL || 'hello@erpolart.com', subject: mail.subject, html: mail.html });

// Herkesin tetikleyebildiği bildirimler (form, sohbet, sipariş bilgisi) saatte en fazla bu kadar gönderilir.
// Biri formu ya da sohbeti makineyle doldurursa gelen kutunuz ve e-posta kotanız tükenmesin: sipariş onayları
// da aynı kotadan gider. Ödeme bildirimleri bu sınıra girmez (paymentController onları doğrudan yollar).
const HOUR = 60 * 60 * 1000;
const maxPerHour = () => Math.max(1, Number(process.env.OWNER_MAIL_MAX_PER_HOUR) || 30);
let sentAt = [];   // son bir saatte giden bildirimlerin zamanı (süreç başına; sunucu yeniden başlayınca sıfırlanır)
let warnedAt = 0;  // "çok bildirim var" uyarısının son gittiği an
export const __resetOwnerMail = () => { sentAt = []; warnedAt = 0; };

// mail: { subject, html } (templates/notifyEmails.js). Gönderilemezse hatayı çağıran yakalar.
// Sınır aşıldıysa e-posta gitmez (false döner); saatte bir kez durumu anlatan tek bir e-posta gider.
// Kayıtların hepsi panelde durur.
export const mailOwner = async (mail, now = Date.now()) => {
  sentAt = sentAt.filter((t) => now - t < HOUR);
  if (sentAt.length >= maxPerHour()) {
    if (now - warnedAt >= HOUR) {
      warnedAt = now;
      await send(adminCustomerRequestEmail({
        title: 'Çok Sayıda Bildirim',
        name:  'Panel',
        rows:  [['Durum', `Son bir saatte ${maxPerHour()} bildirim e-postası gitti. Kalanlar e-postayla gönderilmiyor; hepsi panelde duruyor.`]],
        path:  '/admin',
      }));
    }
    return false;
  }
  sentAt.push(now);
  await send(mail);
  return true;
};
