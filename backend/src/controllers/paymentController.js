import crypto from 'crypto';
import { supabase } from '../config/supabase.js';
import sendEmail from '../utils/sendEmail.js';
import { notifyPanel } from '../utils/notifyOwner.js';
import { customerProductName, describeOrder } from '../utils/orderNames.js';
import { getOrderConfirmationTemplate, getOrderConfirmationSubject } from '../templates/orderConfirmation.js';
import { paymentFailedEmail, adminNewOrderEmail, adminPaymentAlertEmail } from '../templates/notifyEmails.js';
import { computeServiceTotal, computeServiceMonthly, projectsTier, SERVICE_SOURCES, isKnownExtra, TRY_PER_USD } from '../config/pricing.js';
import { getUsdRates, getUsdRate } from '../utils/fxRates.js';
import { isEmail, text } from '../utils/validate.js';

const ADMIN_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || 'hello@erpolart.com';

// Ödeme alınabilecek sipariş durumları. Bunların dışındaki her durum (paid,
// development, revision, active) "ödeme zaten alınmış" demektir: yeni token
// verilmez, callback durumu geri almaz.
const PAYABLE_STATUSES = ['pending', 'failed'];
const isPayable = (order) => PAYABLE_STATUSES.includes(order?.status || 'pending');

// PostgREST "kolon yok" hatası — opsiyonel kolonlar (SQL migration) henüz
// uygulanmamışsa onlarsız tekrar denemek için.
const isMissingColumn = (err) => Boolean(err) && (err.code === 'PGRST204' || /column/i.test(err.message || ''));

// Gerçek istemci IP'si: `trust proxy` ayarlı olduğu için req.ip güvenilir
// (x-forwarded-for'u doğrudan okumak istemcinin IP sahtelemesine izin verir).
// Yalnızca IPv4-eşlemeli önek soyulur; IPv6 adresine dokunulmaz.
const clientIp = (req) => {
  let ip = String(req.ip || '').trim();
  if (ip.toLowerCase().startsWith('::ffff:')) ip = ip.slice(7);
  if (!ip || ip === '::1') return '1.2.3.4'; // yerel geliştirme
  return ip.slice(0, 39);
};

// Tutar gösterimi (e-postalar): 6549.5 → "6.549,50"
const formatMoney = (n) => Number(n || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const CURRENCY_SIGN = { TL: '₺', TRY: '₺', USD: '$', EUR: '€', GBP: '£' };

// PayTR mağazasında açık para birimleri. Yalnızca TL ile başlar; PayTR dolar tahsilatını
// açınca Railway'de PAYTR_CURRENCIES=TL,USD yapmak yeterlidir (kod değişmez).
const activeCurrencies = () => {
  const list = String(process.env.PAYTR_CURRENCIES || 'TL').toUpperCase().split(',').map((c) => c.trim());
  return ['TL', ...(list.includes('USD') ? ['USD'] : [])];
};
// Türkçe sipariş her zaman sabit ₺ fiyatla tahsil edilir (ekrandaki tutarın aynısı).
const hasFixedTry = (order) => (order?.lang || 'tr') === 'tr';
// USD liste fiyatını tahsil edilen para birimine çeviren çarpan; kur gerekip alınamazsa null.
const chargeRate = async (order, currency) => {
  if (currency === 'USD') return 1;
  return hasFixedTry(order) ? TRY_PER_USD : getUsdRate('TRY');
};

const SITE_URL = 'https://erpolart.com';
// Ödemesi geçmeyen müşterinin yeniden başlayacağı sayfa, kendi dilinde
const retryUrlFor = (order, lang) => {
  // Siparişin kendi sayfası: "Ödemeyi tamamla" düğmesi aynı siparişi, aynı seçimle yeniden ödemeye götürür
  return `${SITE_URL}${['en', 'de'].includes(lang) ? `/${lang}` : ''}/order-success/${order.id}`;
};
// PayTR dönüş adresleri SUNUCUDA sabittir — istemciden alınan merchantOkUrl/merchantFailUrl
// yok sayılır (PayTR üzerinden açık yönlendirme engeli).
const BACKEND_URL = (process.env.BACKEND_URL || 'https://erpolart-production.up.railway.app').replace(/\/$/, '');
// Türkçe dışındaki siparişte dil adresin sonuna eklenir: müşteri ödemeden sonra kendi dilindeki sayfaya döner.
const langPart = (lang) => (['en', 'de'].includes(lang) ? `/${lang}` : '');
const okUrlFor = (order) => `${BACKEND_URL}/api/payment/success/${order.id}${langPart(order.lang)}`;
const failUrlFor = (order) => `${BACKEND_URL}/api/payment/fail${langPart(order.lang)}`;

// Bir teklif bir kez ödenir. Aynı teklif için ödemesi alınmış başka bir sipariş varsa true döner.
// order_details sütunu yoksa (SQL henüz uygulanmamış) sorgu hata verir; o durumda ödeme engellenmez.
export const offerPaid = async (proposalId, exceptOrderId = null) => {
  if (!proposalId) return false;
  const { data, error } = await supabase.from('orders').select('id, status').eq('order_details->>proposal_id', String(proposalId));
  if (error || !Array.isArray(data)) return false;
  return data.some((o) => o.id !== exceptOrderId && !isPayable(o));
};

// Siparişin istek sahibine ait olduğunu doğrula. GÜVENLİK: sahipsiz (user_id null) eski misafir
// sipariş KİMSEYE ait sayılmaz; aksi halde ID'yi bilen herkes ödeme belirteci isteyip yanıttaki
// e-posta ve adı okuyabiliyordu. Yeni siparişlerin hepsi bir hesaba bağlıdır.
const ownsOrder = (order, user) => Boolean(user && order.user_id && String(order.user_id) === String(user.id));

const isUUID = (str) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

// --- Order Controller ---

// @route   POST /api/orders
export const createOrder = async (req, res) => {
  const {
    templateId,
    proposalId,
    isProposal = false,
    direct_amount,
    selectedAddons = [],
    isMaintenanceActive = false,
    maintenance = false,
    email,
    full_name,
    phone,
    source,
    tier,
    company,
    address,
    notes,
    extras = [],
    pages,
    langCount,
    lang,
  } = req.body;

  try {
    const userId = req.user?.uid || req.user?.id || null;

    // Girdi denetimi. Tutar zaten sunucuda hesaplanır; burada kayda ve e-postalara giren metinlerin
    // türü ve boyu sınırlanır (gövde sınırı 200 KB: tek alanla veritabanı ve e-postalar şişirilebiliyordu).
    const orderEmail = text(email, 254) || req.user?.email || '';
    if (!isEmail(orderEmail)) {
      return res.status(400).json({ success: false, message: 'Geçerli bir e-posta adresi gerekli.' });
    }
    const addons = (Array.isArray(selectedAddons) ? selectedAddons : [])
      .filter((x) => typeof x === 'number' || (typeof x === 'string' && x.length <= 80))
      .slice(0, 30);

    let totalAmount = 0;
    let monthlyFee = 0;
    let dbTemplateId = null;
    let subscriptionPlan = 'Pro';
    let orderDetails = null; // ne satıldığı (order_details kolonu)
    const firm = typeof company === 'string' && company.trim() ? company.trim().slice(0, 200) : null;

    if (isProposal && proposalId) {
      const { data: proposal, error: proposalError } = await supabase
        .from('proposals')
        .select('*')
        .eq('id', proposalId)
        .single();

      if (proposalError || !proposal) {
        return res.status(404).json({ message: 'Proposal not found' });
      }

      if (await offerPaid(proposal.id)) {
        return res.status(409).json({ success: false, code: 'OFFER_PAID', message: 'Bu teklifin ödemesi daha önce alındı.' });
      }

      totalAmount = Number(proposal.amount) || 0;

      const isPlatinum = proposal.project_name?.includes('Platinum') ||
        (proposal.features && (() => { try { return JSON.parse(proposal.features).tier === 'Platinum'; } catch { return false; } })());
      subscriptionPlan = isPlatinum ? 'Platinum' : 'Premium';
      const MAINTENANCE_TIERS = { Corporate: 29, Pro: 49, Premium: 150, Platinum: 250 };
      monthlyFee = isMaintenanceActive ? (MAINTENANCE_TIERS[subscriptionPlan] || 150) : 0;
      // İşin adı siparişte de durur: e-postalar ve panel bunu yazar, teklif sonradan değişse ya da silinse bile
      // İşin türü (site / film / custom) de yazılır: sipariş sayfası müşteriden ona göre bilgi ister
      const offerKind = (() => {
        let f = proposal.features;
        if (typeof f === 'string') { try { f = JSON.parse(f); } catch { f = null; } }
        return ['site', 'film', 'custom'].includes(f?.kind) ? f.kind : null;
      })();
      orderDetails = { source: 'proposal', proposal_id: proposal.id, project: proposal.project_name || null, company: firm };
      if (offerKind) orderDetails.kind = offerKind;

    } else if (templateId) {
      const { data: template, error: templateError } = await supabase
        .from('templates')
        .select('*')
        .eq('id', templateId)
        .eq('project_code', 'erpolart')
        .single();

      if (templateError || !template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      // Satılmış şablon yeniden satılamaz (istemci kontrolü tek başına yetmez).
      if (template.is_sold || template.status === 'sold') {
        return res.status(409).json({ success: false, message: 'Bu şablon satılmış, artık sipariş edilemez.' });
      }

      const basePrice = Number(template.price.toString().replace(/[^0-9.]/g, '')) || 0;
      const addonTotal = (template.extra_services || []).reduce((sum, addon) => {
        if (addons.includes(addon.id)) return sum + (Number(addon.price) || 0);
        return sum;
      }, 0);

      totalAmount = basePrice + addonTotal;
      dbTemplateId = template.id;

      const MAINTENANCE_TIERS = { Corporate: 29, Pro: 49, Premium: 150, Platinum: 250 };
      const tierMap = { 1: 'Corporate', 2: 'Pro', 3: 'Premium', 4: 'Platinum' };
      subscriptionPlan = tierMap[template.tier] || 'Pro';
      monthlyFee = isMaintenanceActive ? (MAINTENANCE_TIERS[subscriptionPlan] || 49) : 0;

    } else {
      // Service order (projects / saas / automations)
      // GÜVENLİK: tutarı SUNUCUDA otoriter hesapla — istemciden gelen direct_amount'a
      // güvenme (aksi halde 1$'a hizmet alınabilir).
      if (SERVICE_SOURCES.has(source)) {
        const computed = computeServiceTotal({ source, tier, extras, pages, langCount });
        if (computed == null || computed <= 0) {
          return res.status(400).json({
            success: false,
            message: 'Geçersiz sipariş parametreleri. Lütfen seçiminizi yenileyip tekrar deneyin.',
          });
        }
        totalAmount = computed;
      } else {
        // Bilinmeyen kaynak — güvenli taraf: reddet (sessizce direct_amount'a düşme).
        return res.status(400).json({ success: false, message: 'Geçersiz sipariş kaynağı.' });
      }
      // Paket: projelerde sayfa sayısından türetilir; diğerlerinde computeServiceTotal doğruladı.
      const serviceTier = source === 'projects' ? projectsTier(pages) : tier;
      subscriptionPlan = serviceTier || 'Custom';

      // Aylık bakım / yönetim: ücret SUNUCUDA hesaplanır, ilk ay ödemeye dahil edilir.
      const wantsMaintenance = maintenance === true || isMaintenanceActive === true;
      if (wantsMaintenance) {
        monthlyFee = computeServiceMonthly({ source, tier: serviceTier, pages }) || 0;
      }

      // Yalnızca fiyatlanan ekler kayda girer (computeServiceTotal bilinmeyeni zaten reddetti).
      const cleanExtras = (Array.isArray(extras) ? extras : []).filter((k) => isKnownExtra(source, k));
      orderDetails = {
        source,
        tier:        serviceTier,
        extras:      cleanExtras,
        maintenance: monthlyFee > 0,
        monthly_fee: monthlyFee,
        company:     firm,
      };
      if (source === 'projects') {
        orderDetails.pages = Math.max(1, Math.floor(Number(pages) || 1));
        if (cleanExtras.includes('multilang')) orderDetails.langCount = Math.max(1, Math.floor(Number(langCount) || 2));
      }
    }

    // Şablon siparişinde de firma adını kaybetme.
    if (!orderDetails && firm) orderDetails = { source: 'template', company: firm };

    // Fatura adresi: PayTR her ödemede müşterinin adresini ister (user_address). Sipariş ayrıntısında saklanır.
    const addr = text(address, 400);
    if (addr) orderDetails = { ...(orderDetails || { source: 'template', company: firm }), address: addr };

    // Tutarı 0 veya geçersiz olan sipariş açılmaz (ör. fiyatı boş şablon/teklif).
    if (!(Number.isFinite(totalAmount) && totalAmount > 0)) {
      return res.status(400).json({ success: false, message: 'Sipariş tutarı hesaplanamadı. Lütfen bizimle iletişime geçin.' });
    }

    const baseInsert = {
      user_id:           userId,
      template_id:       dbTemplateId,
      amount:            totalAmount,
      status:            'pending',
      email:             orderEmail,
      full_name:         text(full_name, 120) || null,
      project_code:      'erpolart',
      has_own_hosting:   false,
      subscription_plan: monthlyFee > 0 ? 'Maintenance' : 'None',
      monthly_fee:       monthlyFee,
      selected_addons:   addons,
      project_notes:     text(notes, 4000) || null,
      customer_phone:    text(phone, 40) || null,
      lang:              ['tr', 'en', 'de'].includes(String(lang || '').slice(0, 2)) ? String(lang).slice(0, 2) : 'tr',
      order_details:     orderDetails,
    };

    const insertOrder = (row) => supabase.from('orders').insert([row]).select().single();

    let { data: order, error: orderError } = await insertOrder(baseInsert);

    // Opsiyonel kolonlar henüz eklenmemişse (SQL migration uygulanmadıysa) kademeli
    // olarak onlarsız tekrar dene — createOrder her durumda çalışsın.
    //   1) order_details (en yeni kolon) olmadan
    //   2) customer_phone / lang de olmadan
    if (isMissingColumn(orderError)) {
      const { order_details: _details, ...withoutDetails } = baseInsert;
      ({ data: order, error: orderError } = await insertOrder(withoutDetails));

      if (isMissingColumn(orderError)) {
        const { customer_phone: _phone, lang: _lang, ...withoutOptional } = withoutDetails;
        ({ data: order, error: orderError } = await insertOrder(withoutOptional));
      }
    }

    if (orderError) throw orderError;
    notifyPanel(req, 'orders');

    res.status(201).json({
      success: true,
      order,
      message: 'Order created successfully.',
    });
  } catch (error) {
    console.error('[CREATE ORDER ERROR]', error);
    res.status(500).json({
      success: false,
      message: 'Sipariş oluşturulurken bir hata oluştu. Lütfen tekrar deneyiniz.',
    });
  }
};

// --- PayTR Callback ---

// PayTR "OK" dışındaki her yanıtı başarısız bildirim sayar ve TEKRAR DENER.
// Bildirimi işleyemediğimizde (DB hatası vb.) istediğimiz tam olarak budur:
// aksi halde müşteri öder, sipariş 'pending' kalır ve PayTR bir daha haber vermez.
const callbackRetry = (res, why) => {
  console.error(`[PAYTR CALLBACK] işlenemedi (${why}) → PayTR tekrar deneyecek`);
  return res.status(500).send('PAYTR notification failed: retry');
};

// @route   POST /api/payment/paytr-callback
// @access  Public (PayTR server-to-server POST)
export const paytrCallback = async (req, res) => {
  try {
    const { merchant_oid, status, total_amount, hash } = req.body;
    console.log(`[PAYTR CALLBACK] geldi → oid=${merchant_oid} status=${status} total=${total_amount}`);

    const merchant_key  = process.env.PAYTR_MERCHANT_KEY;
    const merchant_salt = process.env.PAYTR_MERCHANT_SALT;

    if (!merchant_key || !merchant_salt || typeof merchant_oid !== 'string' || typeof hash !== 'string' ||
        !/^[0-9a-f]{32}[0-9a-z]*$/i.test(merchant_oid)) {
      console.error('[PAYTR CALLBACK] Eksik/bozuk parametre');
      return res.send('PAYTR notification failed: bad request');
    }

    // Hash doğrulama (sabit zamanlı karşılaştırma)
    const expected = crypto
      .createHmac('sha256', merchant_key)
      .update(merchant_oid + merchant_salt + status + total_amount)
      .digest('base64');
    const a = Buffer.from(expected), b = Buffer.from(hash);

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      console.error('[PAYTR CALLBACK] Bad hash — possible spoofing attempt');
      return res.send('PAYTR notification failed: bad hash');
    }

    // merchant_oid → original UUID
    // İlk 32 karakter UUID (dashesiz), sonrası benzersizlik suffix'i (yok sayılır)
    const r = merchant_oid.slice(0, 32);
    const orderId = `${r.slice(0,8)}-${r.slice(8,12)}-${r.slice(12,16)}-${r.slice(16,20)}-${r.slice(20)}`;
    const shortId = orderId.slice(0, 8).toUpperCase();

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('*, templates:template_id(name)')
      .eq('id', orderId)
      .single();

    if (!order) {
      // PGRST116 = böyle bir satır yok → tekrar denemek anlamsız. Diğer hatalar geçicidir.
      if (orderErr && orderErr.code !== 'PGRST116') {
        return callbackRetry(res, `sipariş okunamadı: ${orderErr.message}`);
      }
      console.error('[PAYTR CALLBACK] Order not found:', orderId);
      return res.send('OK');
    }

    const lang       = order.lang || 'tr';
    const paidKurus  = Number(total_amount) || 0; // PayTR kuruş (×100) gönderir
    const cbCurrency = typeof req.body.currency === 'string' && req.body.currency ? req.body.currency : 'TL';
    const instCount  = Number.parseInt(req.body.installment_count, 10);
    const sign       = CURRENCY_SIGN[cbCurrency] || cbCurrency;
    // E-postalarda gerçekte TAHSİL EDİLEN tutar gösterilir (liste fiyatı USD değil).
    const paidLabel  = paidKurus > 0
      ? { amount: formatMoney(paidKurus / 100), currency: sign }
      : { amount: order.amount, currency: '$' };

    // Aynı sipariş için İKİNCİ başarılı tahsilat: yöneticiye iade uyarısı (ikinci işlem no ile).
    const alertDoublePayment = async (firstOid) => {
      console.error(`[PAYTR CALLBACK] ⚠️ ÇİFT ÖDEME → sipariş=${orderId} ilk_oid=${firstOid} ikinci_oid=${merchant_oid} tutar=${paidKurus}kr`);
      try {
        const alert = adminPaymentAlertEmail({
          title:         'Çift Ödeme',
          detail:        'Bu sipariş daha önce ödenmişti; aynı sipariş için ikinci bir başarılı tahsilat geldi. İkinci işlemi PayTR panelinden iade edin.',
          orderId:       shortId,
          merchantOid:   merchant_oid,
          amount:        paidLabel.amount,
          currency:      paidLabel.currency,
          customerName:  order.full_name,
          customerEmail: order.email,
          path:          `/admin/orders?siparis=${orderId}`,
        });
        await sendEmail({ email: ADMIN_EMAIL, subject: alert.subject, html: alert.html });
      } catch (alertErr) {
        console.error('[ADMIN ALERT FAILED]', alertErr?.message);
      }
    };

    if (status === 'success') {
      // ── Sipariş zaten ödenmiş/işlemde: durumu ASLA geri alma ──
      if (!isPayable(order)) {
        // Kayıtlı işlemden farklı bir merchant_oid başarılı geldiyse bu tekrarlayan
        // bildirim değil, aynı sipariş için İKİNCİ bir tahsilattır.
        if (order.paytr_merchant_oid && order.paytr_merchant_oid !== merchant_oid) {
          await alertDoublePayment(order.paytr_merchant_oid);
        }
        return res.send('OK'); // tekrarlayan bildirim → yalnızca OK
      }

      // ── Tutar doğrulama (derinlemesine savunma) ──
      // Tutar token'da bizim imzamızla sabitlenir; burada yine de beklenen tutarla
      // karşılaştırırız. Para zaten tahsil edildiği için ödeme reddedilemez →
      // sipariş 'paid' olur ama admin'e açık bir uyarı gider.
      let amountWarning = null;
      const baseUsd = Number(order.amount || 0) + Number(order.monthly_fee || 0);
      if (baseUsd > 0 && ['TL', 'TRY', 'USD'].includes(cbCurrency)) {
        const fx = await chargeRate(order, cbCurrency).catch(() => null);
        if (fx) {
          const expectedKurus = baseUsd * fx * 100;
          if (paidKurus < expectedKurus * 0.95) {
            amountWarning = `Tahsil edilen ${formatMoney(paidKurus / 100)} ${sign}, beklenen yaklaşık ${formatMoney(expectedKurus / 100)} ${sign} (liste ${baseUsd} $, kur ${fx}).`;
            console.error(`[PAYTR CALLBACK] ⚠️ TUTAR DÜŞÜK → oid=${merchant_oid} ${amountWarning}`);
          }
        } else {
          console.warn(`[PAYTR CALLBACK] kur alınamadı → tutar doğrulanamadı (oid=${merchant_oid})`);
        }
      }

      // ── Atomik "paid" ──
      // Koşullu güncelleme: yalnızca hâlâ ödenebilir durumdaysa yazar. Eşzamanlı iki
      // bildirimden yalnızca biri satırı alır (e-postalar bir kez gider).
      // Yeni kolonlar yoksa (migration uygulanmadıysa) kademeli olarak onlarsız dener.
      const paidAt = new Date().toISOString();
      const claim = (fields) => supabase
        .from('orders')
        .update(fields)
        .eq('id', orderId)
        .in('status', PAYABLE_STATUSES)
        .select('id');

      const attempts = [
        {
          status: 'paid', paid_at: paidAt,
          paytr_merchant_oid: merchant_oid,
          paid_amount:        paidKurus / 100,
          paid_currency:      cbCurrency,
          installment_count:  Number.isInteger(instCount) ? instCount : null,
        },
        { status: 'paid', paid_at: paidAt },
        { status: 'paid' },
      ];

      let claimed = null, paidErr = null;
      for (const fields of attempts) {
        ({ data: claimed, error: paidErr } = await claim(fields));
        if (!isMissingColumn(paidErr)) break;
      }

      if (paidErr) return callbackRetry(res, `sipariş 'paid' yapılamadı (${orderId}): ${paidErr.message}`);
      if (!claimed || claimed.length === 0) {
        // Satırı eşzamanlı başka bir bildirim aldı. Aynı işlemin tekrarı mı, yoksa aynı siparişe
        // İKİNCİ bir tahsilat mı? Kayıtlı işlem numarasını yeniden oku; farklıysa çift ödemedir.
        // (Eskiden burada sorgusuz OK dönülüyor, ikinci tahsilat hiçbir yere yazılmıyordu.)
        const { data: now, error: reErr } = await supabase
          .from('orders').select('paytr_merchant_oid').eq('id', orderId).single();
        if (reErr) return callbackRetry(res, `sipariş yeniden okunamadı (${orderId}): ${reErr.message}`);
        if (now?.paytr_merchant_oid && now.paytr_merchant_oid !== merchant_oid) {
          await alertDoublePayment(now.paytr_merchant_oid);
        } else {
          console.log(`[PAYTR CALLBACK] sipariş başka bir bildirimle zaten işlenmiş → ${orderId}`);
        }
        return res.send('OK');
      }
      console.log(`[PAYTR CALLBACK] sipariş 'paid' yapıldı → ${orderId} oid=${merchant_oid} tutar=${paidKurus}kr`);
      notifyPanel(req, 'orders');

      try {
        // Müşterinin dili (sipariş anında kaydedildi) → mail o dilde gider.
        const localeMap = { tr: 'tr-TR', en: 'en-US', de: 'de-DE' };
        await sendEmail({
          email:   order.email,
          subject: getOrderConfirmationSubject(lang),
          html: getOrderConfirmationTemplate({
            customerName:    order.full_name,
            customerEmail:   order.email,
            customerPhone:   order.customer_phone || order.phone,
            customerAddress: order.address,
            customerTaxId:   order.tax_id,
            orderId:         shortId,
            orderDate:       new Date(order.created_at).toLocaleDateString(localeMap[lang] || 'tr-TR'),
            amount:          paidLabel.amount,
            productName:     customerProductName(order, lang),
            isSubscription:  Boolean(order.subscription_plan) && order.subscription_plan !== 'None',
            currency:        paidLabel.currency,
            lang,
          }),
        });
      } catch (emailErr) {
        console.error(`[EMAIL FAILED] orderId: ${orderId}`, emailErr);
      }

      // Admin'e "yeni ödeme" bildirimi (engellemez)
      try {
        const monthly = Number(order.monthly_fee || 0);
        const adminMail = adminNewOrderEmail({
          orderId:       shortId,
          productName:   describeOrder(order),
          amount:        paidLabel.amount,
          currency:      paidLabel.currency,
          customerName:  order.full_name,
          customerEmail: order.email,
          customerPhone: order.customer_phone || order.phone,
          listPrice:     `${order.amount} $${monthly > 0 ? ` + ${monthly} $ (bakım, 1. ay)` : ''}`,
          installments:  Number.isInteger(instCount) && instCount > 1 ? `${instCount} taksit` : 'Tek çekim',
          merchantOid:   merchant_oid,
          company:       order.order_details?.company || null,
          warning:       amountWarning,
          path:          `/admin/orders?siparis=${orderId}`,
        });
        await sendEmail({ email: ADMIN_EMAIL, subject: adminMail.subject, html: adminMail.html });
      } catch (adminErr) {
        console.error('[ADMIN NOTIFY FAILED]', adminErr?.message);
      }

    } else {
      // ── Başarısız bildirim ──
      // Yalnızca hâlâ 'pending' olan siparişi 'failed' yapar. Ödenmiş/işlemdeki bir
      // siparişe (başka bir denemenin geç gelen başarısız bildirimi) dokunmaz.
      console.log(`[PAYTR CALLBACK] başarısız → oid=${merchant_oid} kod=${req.body.failed_reason_code ?? '-'} neden=${req.body.failed_reason_msg ?? '-'}`);

      const { data: failedRows, error: failErr } = await supabase
        .from('orders')
        .update({ status: 'failed' })
        .eq('id', orderId)
        .eq('status', 'pending')
        .select('id');

      if (failErr) return callbackRetry(res, `sipariş 'failed' yapılamadı (${orderId}): ${failErr.message}`);

      // Müşteriye "ödeme başarısız" maili — yalnızca durum gerçekten değiştiyse (engellemez)
      if (failedRows && failedRows.length > 0) {
        notifyPanel(req, 'orders');
        try {
          const f = paymentFailedEmail({
            lang,
            orderId:     shortId,
            productName: customerProductName(order, lang),
            amount:      hasFixedTry(order) ? formatMoney(Number(order.amount || 0) * TRY_PER_USD) : order.amount,
            currency:    hasFixedTry(order) ? '₺' : '$',
            retryUrl:    retryUrlFor(order, lang),
          });
          await sendEmail({ email: order.email, subject: f.subject, html: f.html });
        } catch (failErr2) {
          console.error('[PAYMENT FAILED EMAIL ERROR]', failErr2?.message);
        }
      }
    }

    res.send('OK'); // PayTR mutlaka "OK" bekliyor
  } catch (error) {
    // Beklenmeyen hata: OK DÖNME — PayTR tekrar denesin, ödeme kaybolmasın.
    return callbackRetry(res, error?.message || 'beklenmeyen hata');
  }
};

// --- Döviz Kurları ---
// Frontend doğrudan kur servisine çağrı yapamıyor (CSP engeli) — backend üzerinden
// servis ediyoruz. Tahsilat da AYNI önbelleği kullanır (utils/fxRates.js), böylece
// ekranda gösterilen fiyat ile çekilen tutar aynı kurdan hesaplanır.

// @route   GET /api/payment/rates
export const getExchangeRates = async (req, res) => {
  try {
    res.json({ rates: await getUsdRates(), currencies: activeCurrencies() });
  } catch {
    res.json({ rates: null, currencies: activeCurrencies() });
  }
};

// --- PayTR Taksit Oranları Sorgulama (cache'li) ---
// Mağazaya tanımlı taksit oranlarını kart markasına göre döner.
// Oranlar günlük değişebilir → 6 saat cache.
// ÖNEMLİ (PayTR Direkt API): taksitli işlemde vade farkı OTOMATİK eklenmez.
// Vade farkını müşteriye yansıtmak için taksitli tutarı biz hesaplayıp göndeririz:
//   taksitliTutar = tutar / ((100 - oran) / 100)
let _instCache = { data: null, ts: 0, ttl: 0 };

// PayTR 'oranlar' yapısını { brand: { taksitSayısı: oran } } biçimine normalize et.
// Farklı olası yapıları (obje/array, farklı alan adları) savunmacı şekilde ele alır.
const normalizeInstallmentRates = (oranlar) => {
  const out = {};
  for (const [brand, val] of Object.entries(oranlar || {})) {
    const map = {};
    if (Array.isArray(val)) {
      // [{taksit:2, oran:3.5}, ...] veya [sayı, sayı, ...]
      val.forEach((item, idx) => {
        if (item && typeof item === 'object') {
          const t = Number(item.taksit ?? item.installment ?? item.ay ?? item.count ?? item.taksit_sayisi);
          const o = Number(item.oran ?? item.rate ?? item.ratio ?? item.yuzde ?? item.komisyon);
          if (t > 1 && isFinite(o) && o > 0) map[t] = o;
        } else if (item != null && !isNaN(Number(item))) {
          const o = Number(item);
          if (idx + 1 > 1 && o > 0) map[idx + 1] = o; // index → taksit sayısı (1 bazlı)
        }
      });
    } else if (val && typeof val === 'object') {
      // { "taksit_2": 3.5, "taksit_3": 5.0, ... } (PayTR) veya { "2": 3.5, ... }
      // Taksit sayısı anahtarın SONUNDAKİ sayıdan okunur. (Number("taksit_2") NaN
      // olduğu için eski sürüm tüm oranları atıyor, taksit hiç açılmıyordu.)
      for (const [k, v] of Object.entries(val)) {
        const m = /(\d+)\s*$/.exec(String(k));
        const t = m ? Number(m[1]) : NaN;
        const o = Number(v);
        if (t > 1 && t <= 12 && isFinite(o) && o > 0) map[t] = o;
      }
    }
    out[String(brand).toLowerCase()] = map;
  }
  return out;
};

// Paylaşılan: normalize edilmiş taksit verisini (cache'li) getir.
const fetchInstallmentData = async () => {
  if (_instCache.data && Date.now() - _instCache.ts < _instCache.ttl) {
    return _instCache.data;
  }
  const merchant_id   = process.env.PAYTR_MERCHANT_ID;
  const merchant_key  = process.env.PAYTR_MERCHANT_KEY;
  const merchant_salt = process.env.PAYTR_MERCHANT_SALT;
  if (!merchant_id || !merchant_key || !merchant_salt) {
    return { status: 'error', err_msg: 'PayTR credentials eksik.', maxInstallment: 0, ratesByBrand: {} };
  }

  const request_id  = Date.now().toString();
  const paytr_token = crypto
    .createHmac('sha256', merchant_key)
    .update(merchant_id + request_id + merchant_salt)
    .digest('base64');

  const form = new URLSearchParams({ merchant_id, request_id, paytr_token });
  const r = await fetch('https://www.paytr.com/odeme/taksit-oranlari', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    form.toString(),
    signal:  AbortSignal.timeout(8000),
  });
  const data = await r.json();

  if (data.status === 'success') {
    const payload = {
      status:         'success',
      maxInstallment: Number(data.max_inst_non_bus) || 0,
      ratesByBrand:   normalizeInstallmentRates(data.oranlar || {}),
    };
    // PayTR oran döndürdüğü halde hiçbiri çözülemediyse yapı beklenenden farklıdır:
    // ham veriyi logla ve yalnızca kısa süre önbelleğe al (6 saat taksitsiz kalmayalım).
    const parsed = Object.values(payload.ratesByBrand).some((m) => Object.keys(m).length > 0);
    if (!parsed) {
      console.error('[INSTALLMENT RATES] hiçbir oran çözülemedi — ham veri:', JSON.stringify(data.oranlar || {}).slice(0, 1500));
    }
    _instCache = { data: payload, ts: Date.now(), ttl: parsed ? 6 * 3600000 : 10 * 60000 };
    return payload;
  }

  console.error('[INSTALLMENT RATES ERROR]', data);
  return { status: 'error', err_msg: data.err_msg || 'Taksit oranları alınamadı.', maxInstallment: 0, ratesByBrand: {} };
};

// Belirli kart markası + taksit sayısı için oranı çöz (yoksa null).
const resolveInstallmentRate = (data, brand, count) => {
  if (!data?.ratesByBrand || !brand || !(count > 1)) return null;
  const map = data.ratesByBrand[brand] || data.ratesByBrand[String(brand).toLowerCase()];
  const rate = map ? Number(map[count]) : NaN;
  return isFinite(rate) && rate > 0 && rate < 100 ? rate : null;
};

// @route   GET /api/payment/installment-rates
export const getInstallmentRates = async (req, res) => {
  try {
    const data = await fetchInstallmentData();
    res.json(data);
  } catch (error) {
    console.error('[INSTALLMENT RATES EXCEPTION]', error);
    res.json({ status: 'error', err_msg: 'Taksit oranları alınamadı.', maxInstallment: 0, ratesByBrand: {} });
  }
};

// --- PayTR BIN Sorgulama ---
// Kart numarasının ilk 6-8 hanesiyle kart markası/bankası/şeması öğrenilir.
// brand (axess/bonus/world...) → taksit için card_type olarak kullanılır.
// brand 'none' veya status 'failed' (yabancı kart) → taksit yapılamaz.

// @route   POST /api/payment/bin-detail
export const binDetail = async (req, res) => {
  try {
    const { binNumber } = req.body;
    const bin = String(binNumber || '').replace(/\D/g, '').slice(0, 8);
    if (bin.length < 6) {
      return res.status(400).json({ status: 'error', err_msg: 'BIN en az 6 hane olmalı.' });
    }

    const merchant_id   = process.env.PAYTR_MERCHANT_ID;
    const merchant_key  = process.env.PAYTR_MERCHANT_KEY;
    const merchant_salt = process.env.PAYTR_MERCHANT_SALT;
    if (!merchant_id || !merchant_key || !merchant_salt) {
      return res.status(500).json({ status: 'error', err_msg: 'PayTR credentials eksik.' });
    }

    const paytr_token = crypto
      .createHmac('sha256', merchant_key)
      .update(bin + merchant_id + merchant_salt)
      .digest('base64');

    const form = new URLSearchParams({ merchant_id, bin_number: bin, paytr_token });

    const r = await fetch('https://www.paytr.com/odeme/api/bin-detail', {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    form.toString(),
    });
    const data = await r.json();

    // Sadece gerekli alanları dön (kart no asla loglanmaz/saklanmaz)
    res.json({
      status:       data.status,
      brand:        data.brand || 'none',     // axess, bonus, world... veya none
      cardType:     data.cardType || null,    // credit / debit
      bank:         data.bank || null,
      schema:       data.schema || null,      // VISA, MASTERCARD, TROY, AMEX, OTHER
      businessCard: data.businessCard || null,
    });
  } catch (error) {
    console.error('[BIN DETAIL ERROR]', error);
    res.status(500).json({ status: 'error', err_msg: 'BIN sorgusu başarısız.' });
  }
};

// --- PayTR Sonuç Yönlendirmeleri ---
// PayTR ödeme sonrası merchant_ok_url / merchant_fail_url'e POST atar.
// Cloudflare Pages (statik SPA) POST'a index.html döndüremez → bu endpoint'ler
// POST'u Express'te karşılayıp 302 ile frontend SPA rotasına (GET) yönlendirir.

const FRONTEND = process.env.FRONTEND_URL || 'https://erpolart.com';

// Adresteki dil yalnızca bilinen iki önekten biri olabilir (açık yönlendirme olmasın)
const siteFor = (lang) => `${FRONTEND}${langPart(lang)}`;

// @route   GET|POST /api/payment/success/:orderId(/:lang)
export const paymentSuccessRedirect = (req, res) => {
  const { orderId, lang } = req.params;
  if (!isUUID(String(orderId || ''))) return res.redirect(302, `${siteFor(lang)}/order-cancel`);
  // Uyarı: bu noktada ödeme henüz onaylanmamış olabilir — kesin durum callback'ten gelir.
  // ?odeme=1: sipariş sayfası onayı beklediğini gösterir (bkz. src/pages/OrderSuccessPage.jsx)
  res.redirect(302, `${siteFor(lang)}/order-success/${orderId}?odeme=1`);
};

// @route   GET|POST /api/payment/fail(/:lang)
export const paymentFailRedirect = (req, res) => {
  // PayTR başarısız ödemede nedeni fail_message alanında, müşteriye gösterilecek biçimde gönderir
  const why = text(req.body?.fail_message, 200);
  res.redirect(302, `${siteFor(req.params.lang)}/order-cancel${why ? `?neden=${encodeURIComponent(why)}` : ''}`);
};

// --- PayTR Direkt API Token ---

// @route   POST /api/payment/paytr-direct-token
// @access  Public
export const createPayTRDirectToken = async (req, res) => {
  try {
    const {
      orderId,
      userPhone,
      userName,
      userAddress,
      installment_count = '0',
      currency: reqCurrency,
      cardType: reqCardType,
    } = req.body;

    if (!orderId || !isUUID(String(orderId))) {
      return res.status(400).json({ error: 'Geçersiz sipariş.' });
    }

    const { data: order, error } = await supabase
      .from('orders')
      .select('*, templates:template_id(name)')
      .eq('id', orderId)
      .single();

    if (error || !order) {
      return res.status(404).json({ error: 'Sipariş bulunamadı.' });
    }
    if (!ownsOrder(order, req.user)) {
      return res.status(403).json({ error: 'Bu sipariş size ait değil.' });
    }
    // Yalnızca ödenebilir durumdaki (pending / failed) sipariş için token verilir.
    // 'paid' yanında 'development' / 'revision' / 'active' de ödenmiş demektir →
    // yeniden token vermek müşteriden ikinci kez tahsilat yapılmasına yol açar.
    if (!isPayable(order)) {
      return res.status(400).json({ error: 'Bu sipariş zaten ödenmiş.', code: 'ORDER_NOT_PAYABLE' });
    }
    if (await offerPaid(order.order_details?.proposal_id, order.id)) {
      return res.status(400).json({ error: 'Bu teklifin ödemesi daha önce alındı.', code: 'OFFER_PAID' });
    }
    const merchantOkUrl = okUrlFor(order);
    const merchantFailUrl = failUrlFor(order);

    const merchant_id   = process.env.PAYTR_MERCHANT_ID;
    const merchant_key  = process.env.PAYTR_MERCHANT_KEY;
    const merchant_salt = process.env.PAYTR_MERCHANT_SALT;

    if (!merchant_id || !merchant_key || !merchant_salt) {
      return res.status(500).json({ error: 'PayTR credentials eksik.' });
    }

    // Para birimi ve kur dönüşümü
    // Türkçe sipariş: sabit ₺. Diğer diller: PayTR'de açıksa USD, değilse günün kuruyla TL.
    const currency = !hasFixedTry(order) && activeCurrencies().includes(reqCurrency) ? reqCurrency : 'TL';

    // DB'deki tutar USD. Aylık bakım varsa ilk ay ücreti de dahildir.
    const usdAmount = Number(order.amount) + Number(order.monthly_fee || 0);
    if (!(Number.isFinite(usdAmount) && usdAmount > 0)) {
      console.error(`[PAYTR] Geçersiz sipariş tutarı → sipariş=${order.id} amount=${order.amount}`);
      return res.status(400).json({ error: 'Sipariş tutarı geçersiz. Lütfen bizimle iletişime geçin.' });
    }

    // KUR: doğrulanmış kur yoksa ödeme BAŞLATILMAZ. Kur olmadan devam etmek (USD
    // rakamını TL diye çekmek) ya da sabit eski bir kur kullanmak eksik tahsilattır.
    const fxRate = await chargeRate(order, currency);
    if (!fxRate) {
      console.error(`[PAYTR] Kur alınamadı (${currency}) → token verilmedi, sipariş=${order.id}`);
      return res.status(503).json({
        error: 'Döviz kuru şu an alınamıyor. Lütfen birkaç dakika sonra tekrar deneyin.',
        code:  'FX_UNAVAILABLE',
      });
    }
    const convertedAmount = usdAmount * fxRate;

    // VADE FARKI (PayTR Direkt API): taksitte komisyon otomatik EKLENMEZ.
    // Müşteriye yansıtmak için taksitli tutarı hesapla:
    //   taksitliTutar = tutar / ((100 - oran) / 100)
    // Taksit sayısı ve kart markası doğrulanır; oran çözülemezse işlem REDDEDİLİR
    // (müşterinin seçtiği taksiti sessizce tek çekime çevirmeyiz).
    //
    // NOT: Kart markası istemciden gelir ve PayTR imzasına dahil DEĞİLDİR (kart
    // numarası sunucumuza hiç uğramaz). Bu yüzden marka yalnızca mağazada tanımlı
    // markalarla sınırlanabilir; kalan risk markalar arası oran farkı kadardır.
    const requestedInst = Number.parseInt(installment_count, 10);
    let finalInstallment = '0';
    let chargeAmount = convertedAmount;
    let card_type = '';
    if (Number.isInteger(requestedInst) && requestedInst !== 0) {
      const instData = await fetchInstallmentData().catch((err) => {
        console.error('[PAYTR] Taksit oranları alınamadı:', err?.message);
        return null;
      });
      const brand = typeof reqCardType === 'string' ? reqCardType.trim().toLowerCase() : '';
      const withinLimit = currency === 'TL' && requestedInst >= 2 && requestedInst <= Number(instData?.maxInstallment || 0);
      const knownBrand  = Boolean(brand) && Object.prototype.hasOwnProperty.call(instData?.ratesByBrand || {}, brand);
      const oran = withinLimit && knownBrand ? resolveInstallmentRate(instData, brand, requestedInst) : null;
      if (oran == null) {
        console.warn(`[PAYTR] Taksit reddedildi (brand=${brand || '-'}, taksit=${installment_count})`);
        return res.status(400).json({
          error: 'Seçilen taksit seçeneği bu kart için kullanılamıyor. Lütfen tek çekim ya da başka bir taksit seçin.',
          code:  'INSTALLMENT_UNAVAILABLE',
        });
      }
      chargeAmount     = convertedAmount / ((100 - oran) / 100); // vade farkı dahil toplam
      finalInstallment = String(requestedInst);
      card_type        = brand; // taksitli işlemde kart markası gönderilmeli; tek çekimde boş
    }

    // ÖNEMLİ: Direkt API payment_amount = decimal string "100.99" (×100 değil)
    const payment_amount = chargeAmount.toFixed(2);

    // merchant_oid: order UUID (32 hex char) + benzersiz suffix.
    // Aynı sipariş için ödeme tekrar denenebilsin diye her denemede farklı olmalı.
    // Callback'te ilk 32 karakter UUID'ye geri çevrilir; başarılı işlemin tam
    // merchant_oid'i siparişe (paytr_merchant_oid) yazılır — iade için gereklidir.
    const merchant_oid = order.id.replace(/-/g, '') + Date.now().toString(36);
    const user_ip      = clientIp(req);

    // PayTR telefon formatı: 05XXXXXXXXX
    const rawPhone   = userPhone || '05000000000';
    const user_phone = rawPhone.startsWith('+90')
      ? '0' + rawPhone.slice(3)
      : rawPhone.startsWith('90') && rawPhone.length === 12
        ? '0' + rawPhone.slice(2)
        : rawPhone;

    // Basket — Direkt API: PLAIN JSON string (base64 DEĞİL).
    // Tek satır = toplam tutar (vade farkı dahil) → sepet toplamı payment_amount ile birebir uyumlu.
    const productName = (order.templates?.name
      || (finalInstallment !== '0' ? 'Dijital Hizmet (Taksitli)' : 'Dijital Hizmet')).slice(0, 100);
    const user_basket = JSON.stringify([[productName, chargeAmount.toFixed(2), 1]]);

    const payment_type = 'card';
    const non_3d       = '0';
    const test_mode    = process.env.PAYTR_TEST_MODE || '0';
    const debug_on     = test_mode === '1' ? '1' : '0';

    // Hash formülü Direkt API'ye özgü (iFrame'den farklı!) — finalInstallment kullanılır
    const hashSTR = `${merchant_id}${user_ip}${merchant_oid}${order.email}${payment_amount}${payment_type}${finalInstallment}${currency}${test_mode}${non_3d}`;
    const paytr_token = crypto
      .createHmac('sha256', merchant_key)
      .update(hashSTR + merchant_salt)
      .digest('base64');

    res.json({
      paytr_token,
      merchant_id,
      user_ip,
      merchant_oid,
      email:             order.email,
      payment_type,
      payment_amount,
      currency,
      test_mode,
      non_3d,
      merchant_ok_url:   merchantOkUrl,
      merchant_fail_url: merchantFailUrl,
      user_name:         userName || order.full_name || 'Guest',
      // Müşterinin ödeme sayfasında yazdığı adres; eski siparişlerde yoksa hizmetin teslim biçimi yazılır
      user_address:      text(userAddress, 400) || text(order.order_details?.address, 400) || 'Digital Delivery',
      user_phone,
      user_basket,
      debug_on,
      client_lang:       hasFixedTry(order) ? 'tr' : 'en',
      non3d_test_failed: '0',
      installment_count: finalInstallment,
      card_type,
    });
  } catch (error) {
    console.error('[PAYTR DIRECT TOKEN ERROR]', error);
    res.status(500).json({ error: 'Ödeme başlatılamadı.' });
  }
};

// --- Order Config ---

// @route   GET /api/templates/order-config/:orderId
export const getOrderConfig = async (req, res) => {
  try {
    const { orderId } = req.params;

    const { data: order, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error || !order) return res.status(404).json({ message: 'Order not found' });

    const currentUserId = req.user.uid || req.user.id;
    if (!order.user_id || order.user_id.toString() !== currentUserId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ configuration: order.configuration, editCount: order.edit_count || 0 });
  } catch (error) {
    console.error('[GET ORDER CONFIG ERROR]', error?.message);
    res.status(500).json({ message: 'Yapılandırma alınamadı.' });
  }
};

// @route   POST /api/templates/order-config
export const updateOrderConfig = async (req, res) => {
  const { orderId, configuration } = req.body;

  try {
    if (!orderId || !isUUID(orderId)) {
      return res.status(400).json({ message: 'Invalid Order ID' });
    }

    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fetchError || !order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const currentUserId = req.user.uid || req.user.id;
    // Guard: guest siparişte (user_id=null) .toString() çökerdi → 403 dön.
    if (!order.user_id || order.user_id.toString() !== currentUserId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (order.edit_count >= 3) {
      return res.status(400).json({ message: 'Revision limit reached' });
    }

    const configSource = configuration || req.body.siteData || {};

    const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
    const color = (v, def) => (/^#[0-9a-fA-F]{3,8}$/.test(String(v || '')) ? v : def);
    const cleanConfig = {
      brandName:        str(configSource.brandName, 120),
      primaryColor:     color(configSource.primaryColor, '#5c73ff'),
      secondaryColor:   color(configSource.secondaryColor, '#00d1ff'),
      notes:            str(configSource.notes, 4000),
      logo:             typeof configSource.logo === 'string' && /^https:\/\//.test(configSource.logo) ? configSource.logo.slice(0, 1000) : null,
      headline:         str(configSource.headline, 200),
      description:      str(configSource.description, 2000),
    };

    // GÜVENLİK: sipariş durumu (status) istemciden ASLA alınmaz — 'paid' yalnızca
    // PayTR callback'inden, diğer aşamalar yalnızca admin'den gelir.
    // Sayaç okunduğu değerdeyse yazılır: aynı anda gelen iki istek aynı hakkı iki kez harcayamaz
    let write = supabase
      .from('orders')
      .update({
        configuration: cleanConfig,
        edit_count:    (order.edit_count || 0) + 1,
      })
      .eq('id', orderId);
    write = order.edit_count == null ? write.is('edit_count', null) : write.eq('edit_count', order.edit_count);
    const { data: updated, error: updateError } = await write.select('configuration, edit_count');

    if (updateError) throw updateError;
    if (!updated?.length) return res.status(409).json({ message: 'Sipariş az önce güncellendi. Sayfayı yenileyip tekrar deneyin.' });

    // Yalnızca yazılan alanlar döner: satırın tamamı özel notu ve ödeme işlem numarasını da taşır
    res.json({ configuration: updated[0].configuration, edit_count: updated[0].edit_count });
  } catch (error) {
    console.error('[CONFIG UPDATE FAILED]', error);
    res.status(500).json({ message: 'Yapılandırma kaydedilemedi.' });
  }
};

// @route   GET /api/admin/orders
export const getAllOrders = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, full_name, email, status, amount, edit_count, created_at,
        project_code, brand_name, brand_colors, logo_url, project_notes,
        has_own_hosting, subscription_plan, monthly_fee,
        templates:template_id (name, image_url)
      `)
      .eq('project_code', 'erpolart')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formattedData = data.map(order => ({
      _id:        order.id,
      userId:     { email: order.email || 'Guest Member' },
      templateId: {
        name:      order.templates?.name      || 'Unknown Architecture',
        image_url: order.templates?.image_url || null,
      },
      editCount:        order.edit_count || 0,
      amount:           order.amount,
      status:           order.status,
      created_at:       order.created_at,
      brand_name:       order.brand_name,
      brand_colors:     order.brand_colors,
      logo_url:         order.logo_url,
      project_notes:    order.project_notes,
      has_own_hosting:  order.has_own_hosting,
      subscription_plan: order.subscription_plan,
      monthly_fee:      order.monthly_fee,
    }));

    res.json(formattedData);
  } catch (error) {
    console.error('[GET ALL ORDERS ERROR]', error?.message);
    res.status(500).json({ message: 'Siparişler alınamadı.' });
  }
};
