import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Check, Loader2, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import useAuthStore from '../store/authStore';
import API from '../services/api';
import { TRY_PER_USD } from '../data/webPricing';
import { LAST_CHECKOUT, PENDING_ORDER, keep, kept } from '../lib/keep';
import account from '../locales/seaAccount';
import PayMarks from '../components/PayMarks';

// ─── Para birimi ───────────────────────────────────────────────────────
const CURRENCY_SYMBOLS = { TL: '₺', USD: '$' };

// ─── Bekleyen siparişin yeniden kullanımı ─────────────────────────────────────
// Aynı sepet için tekrar "Öde"ye basıldığında (ör. başarısız bir denemeden sonra)
// her seferinde yeni sipariş açmak yerine bekleyen sipariş yeniden kullanılır.
// Anahtar, sipariş içeriğinin özetidir (kişisel veri sessionStorage'a yazılmaz).
const REUSE_KEY = 'erpolart_checkout_order';
const REUSE_TTL_MS = 30 * 60 * 1000;
const hashPayload = (payload) => {
  const s = JSON.stringify(payload);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${s.length}:${h}`;
};
const readReusableOrder = (key) => {
  try {
    const v = JSON.parse(sessionStorage.getItem(REUSE_KEY) || 'null');
    return v && v.key === key && Date.now() - v.ts < REUSE_TTL_MS ? v.orderId : null;
  } catch { return null; }
};
const saveReusableOrder = (key, orderId) => {
  try { sessionStorage.setItem(REUSE_KEY, JSON.stringify({ key, orderId, ts: Date.now() })); } catch { /* yut */ }
};
const clearReusableOrder = () => {
  try { sessionStorage.removeItem(REUSE_KEY); } catch { /* yut */ }
};

// ─── Source config ────────────────────────────────────────────────────────────
// ─── Input field component ────────────────────────────────────────────────────
/* eslint-disable react/prop-types */
const Field = ({ label, error, className = '', ...props }) => (
  <div className={className}>
    <label className="sp-field">{label}<input {...props} aria-invalid={error ? true : undefined} /></label>
    {error && <p className="sp-error">{error}</p>}
  </div>
);

// ─── Card number formatter ────────────────────────────────────────────────────
const formatCardNumber = (v) =>
  v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

const formatExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : d;
};

// ─── Main Component ───────────────────────────────────────────────────────────
const OrderPage = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  // Giriş sayfayı baştan açınca location.state kaybolur: seçim tarayıcıdaki kayıttan gelir (lib/keep.js)
  const orderDataState = location.state?.source
    ? location.state
    : id ? null : kept(PENDING_ORDER); // teklif akışı ID ile çalışır, kayda gerek yok
  // Ödemesi tamamlanmamış bir siparişten gelindiyse yeni sipariş açılmaz, o sipariş ödenir
  const retryOrderId = location.state?.retryOrderId || orderDataState?.retryOrderId || null;
  const retryAmount = location.state?.retryAmount ?? orderDataState?.retryAmount ?? null;
  const { user } = useAuthStore();

  // Billing form
  const [billing, setBilling] = useState({ name: '', email: '', phone: '', company: '', address: '', notes: '' });
  const [agreed, setAgreed] = useState(false);
  // Card form
  const [card, setCard] = useState({ owner: '', number: '', expiry: '', cvv: '' });
  const [installment, setInstallment] = useState('0');
  // BIN detection (kart markası/banka tespiti)
  const [binInfo, setBinInfo] = useState(null); // { brand, bank, schema, cardType, status }
  const binCacheRef = useRef({}); // bin → result cache
  // Taksit oranları (mağazaya tanımlı max taksit + kart markasına göre oranlar)
  const [maxInstallment, setMaxInstallment] = useState(0);
  const [ratesByBrand, setRatesByBrand] = useState({}); // { axess: { 2: 3.5, ... }, ... }

  const [errors, setErrors]         = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dynamicOrderData, setDynamicOrderData] = useState(null);

  // PayTR Direkt API response — when set, hidden form auto-submits
  const [paytrData, setPaytrData] = useState(null);
  const hiddenFormRef = useRef(null);

  // Türkçe sayfa: sabit ₺ (TRY_PER_USD). Diğer diller: PayTR'de dolar açıksa sabit $,
  // değilse günün kuruyla ₺ (kur ve açık para birimleri backend'den gelir).
  const isTr = (i18n.language || 'tr').startsWith('tr');
  const [rates, setRates] = useState(null);
  const [usdActive, setUsdActive] = useState(false);
  const currency = !isTr && usdActive ? 'USD' : 'TL';

  const isProposal = location.pathname.includes('/proposal/');

  // Pre-fill from auth
  useEffect(() => {
    if (user) setBilling(prev => ({
      ...prev,
      name:  prev.name  || user.user_metadata?.full_name || '',
      email: prev.email || user.email || '',
    }));
  }, [user]);

  // Exchange rates — backend üzerinden (CSP open.er-api.com'a izin vermiyor)
  useEffect(() => {
    API.get('/payment/rates')
      .then(({ data }) => { if (data?.rates) setRates(data.rates); setUsdActive(Boolean(data?.currencies?.includes('USD'))); })
      .catch(() => {});
  }, []);

  // Taksit oranları — max taksit + kart markasına göre vade farkı oranları
  useEffect(() => {
    API.get('/payment/installment-rates')
      .then(({ data }) => {
        if (data?.status === 'success') {
          setMaxInstallment(Number(data.maxInstallment) || 0);
          setRatesByBrand(data.ratesByBrand || {});
        }
      })
      .catch(() => {});
  }, []);

  // Fetch order/template data if no state
  useEffect(() => {
    if (orderDataState?.source) return;
    if (paytrData) return; // PayTR'ye gönderim sürüyor, yönlendirme yapma
    if (!id) { navigate('/projects', { replace: true }); return; }
    const load = async () => {
      setLoadingData(true);
      try {
        if (isProposal) {
          const { data, error } = await supabase.from('proposals').select('*').eq('id', id).single();
          if (error) throw error;
          setDynamicOrderData({ source: 'projects', tier: data.parsedFeatures?.tier || 'Custom', base: data.amount, extras: [], extTotal: 0, total: data.amount, maintenance: false, monthly: 0, projectName: data.project_name });
        } else {
          const { data, error } = await supabase.from('templates').select('*').eq('id', id).single();
          if (error) throw error;
          if (data.is_sold || data.status === 'sold') { navigate('/projects', { replace: true }); return; }
          const p = parseFloat(String(data.price).replace(/[$,]/g, '')) || 0;
          setDynamicOrderData({ source: 'projects', tier: data.tier === 4 ? 'Platinum' : data.tier === 3 ? 'Premium' : data.tier === 2 ? 'Pro' : 'Corporate', base: p, extras: [], extTotal: 0, total: p, maintenance: false, monthly: 0, projectName: data.name });
        }
      } catch { navigate('/projects', { replace: true }); }
      finally { setLoadingData(false); }
    };
    load();
  }, [id, isProposal, orderDataState, navigate]);

  // PayTR'ye gönderim başladıysa (paytrData) asla /projects'e atma — yoksa gizli form gönderilemez
  // Sepet yoksa fiyat hesaplayıcıya döner (sayfanın başına değil)
  useEffect(() => { if (!orderDataState?.source && !id && !paytrData) navigate('/projects#fiyat', { replace: true }); }, [orderDataState, id, navigate, paytrData]);

  // Auto-submit hidden form when paytrData is ready
  useEffect(() => {
    if (paytrData && hiddenFormRef.current) {
      // Seçim kaydı burada silinmez: ödeme geçmezse müşteri "Yeniden dene" ile aynı sepete döner.
      // Ödeme alınınca sipariş sayfası siler (OrderSuccessPage).
      hiddenFormRef.current.submit();
    }
  }, [paytrData]);

  // BIN sorgulama — kart numarası 6+ haneye ulaşınca markayı/bankayı tespit et
  const cardDigits = card.number.replace(/\s/g, '');
  useEffect(() => {
    const bin = cardDigits.slice(0, 8);
    if (cardDigits.length < 6) { setBinInfo(null); return; }
    if (binCacheRef.current[bin]) { setBinInfo(binCacheRef.current[bin]); return; }

    const timer = setTimeout(async () => {
      try {
        const { data } = await API.post('/payment/bin-detail', { binNumber: bin });
        binCacheRef.current[bin] = data;
        setBinInfo(data);
        // Yabancı kart / taksitsiz kart → tek çekime zorla
        if (data.status !== 'success' || data.brand === 'none') {
          setInstallment('0');
        }
      } catch {
        setBinInfo(null);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [cardDigits]);

  // Kart markasının oran tablosu (vade farkı %)
  const brandRates = (binInfo?.brand && binInfo.brand !== 'none')
    ? (ratesByBrand[binInfo.brand] || ratesByBrand[String(binInfo.brand).toLowerCase()] || null)
    : null;
  // Taksit seçenekleri: hem mağaza maksimumu hem de o markada oranı OLAN taksitler
  const installmentOptions = [2, 3, 6, 9, 12].filter(
    n => currency === 'TL' && n <= maxInstallment && brandRates && Number(brandRates[n]) > 0
  );
  const installmentAvailable = installmentOptions.length > 0;

  if (loadingData || (!orderDataState?.source && !dynamicOrderData)) {
    return (
      <div className="sp-mine" role="status"><Loader2 className="animate-spin" size={32} aria-label={t('common.loading')} /></div>
    );
  }

  const orderData = orderDataState || dynamicOrderData;
  const { source, tier, base, extras = [], total, monthly = 0 } = orderData;
  // Aylık bakım / yönetim seçimi (otomasyon sayfası bunu `management` adıyla gönderir).
  const wantsMaintenance = Boolean(orderData.maintenance || orderData.management) && Number(monthly) > 0;
  // Bugün tahsil edilecek tutar (USD): proje bedeli + seçildiyse bakımın ilk ayı.
  // Yalnızca gösterim içindir — sunucu aynı hesabı kendi fiyat tablosundan yapar.
  const payTotal = Number(total) + (wantsMaintenance ? Number(monthly) : 0);
  const sourceName = orderData.projectName || t(`orderPage.summary.source.${source}`);

  // Paket adı ve ek hizmet adlarını sayfa diline göre yerelleştir (ham anahtar yerine).
  // Çeviri yoksa güvenli geri dönüş = ham değer.
  const PRICING_PREFIX = { projects: 'projectsPage', saas: 'saasPage', automations: 'automationsPage' };
  const _prefix = PRICING_PREFIX[source] || 'saasPage';
  const _tierKey = source === 'projects'
    ? `${_prefix}.pricing.${String(tier).toLowerCase()}.tierName`
    : `${_prefix}.pricing.tiers.${String(tier).toLowerCase()}.tierName`;
  const tierLabel = t(_tierKey, { defaultValue: tier });
  const extraLabel = (k) => t(`${_prefix}.pricing.extras.${k}`, { defaultValue: k });

  const activeRate = currency === 'USD' ? 1 : isTr ? TRY_PER_USD : (Number(rates?.TRY) || null);
  // Almanca sayfada binlik ayırıcı noktadır ("$1,360" orada 1 dolar 36 sent diye okunur)
  const fmtUsd = (usd) => `$${(Number(usd) || 0).toLocaleString((i18n.language || '').startsWith('de') ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 })}`;
  const fmt = (usd) => {
    // Kur yoksa uydurma bir kurla TL göstermek yerine liste fiyatını (USD) göster.
    if (!activeRate || currency === 'USD') return fmtUsd(usd);
    // Kuruşlu tutar kuruşuyla gösterilir: ekrandaki tutar karttan çekilenle aynı olsun.
    const v = Math.round((Number(usd) || 0) * activeRate * 100) / 100;
    const digits = Number.isInteger(v) ? 0 : 2;
    return `${CURRENCY_SYMBOLS.TL}${v.toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
  };

  // Taksitli toplam (vade farkı dahil) — USD cinsinden döner, fmt ile formatlanır.
  // Formül (PayTR): toplam = tutar / ((100 - oran) / 100). Oran yoksa null.
  const installmentTotalUsd = (n) => {
    const oran = brandRates ? Number(brandRates[n]) : 0;
    if (!(oran > 0 && oran < 100)) return null;
    return payTotal / ((100 - oran) / 100);
  };
  const selectedInstTotalUsd = installment !== '0' ? installmentTotalUsd(Number(installment)) : null;

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!billing.name.trim())  e.name  = t('checkout.vName');
    if (!billing.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = t('checkout.vEmail');
    if (!billing.phone.trim()) e.phone = t('checkout.vPhone');
    if (billing.address.trim().length < 10) e.address = t('checkout.vAddress');
    if (!agreed) e.agree = t('checkout.vAgree');
    if (!card.owner.trim())    e.cardOwner = t('checkout.vCardOwner');
    const rawCard = card.number.replace(/\s/g, '');
    if (rawCard.length < 15 || rawCard.length > 16) e.cardNumber = t('checkout.vCardNumber');
    const expiryDigits = card.expiry.replace(/\D/g, '');
    if (expiryDigits.length !== 4) e.expiry = t('checkout.vExpiry');
    if (card.cvv.length < 3)   e.cvv = t('checkout.vCvv');
    return e;
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    // Ödeme geçmezse dönülecek yer: bu sayfa ve (hesaplayıcıdan gelindiyse) aynı seçim
    keep(LAST_CHECKOUT, location.pathname);
    if (!id) keep(PENDING_ORDER, orderData);

    const lang = (i18n.language || 'tr').slice(0, 2);
    try {
      // 1. Create order
      const orderPayload = isProposal
        ? { proposalId: id, isProposal: true, lang, email: billing.email, full_name: billing.name, phone: billing.phone, company: billing.company || null, address: billing.address.trim(), notes: billing.notes || null }
        : id
          ? { templateId: id, lang, email: billing.email, full_name: billing.name, phone: billing.phone, company: billing.company || null, address: billing.address.trim(), notes: billing.notes || null }
          : { tier, source, extras, pages: orderData.pages, langCount: orderData.langCount, maintenance: wantsMaintenance, lang, email: billing.email, full_name: billing.name, phone: billing.phone, company: billing.company || null, address: billing.address.trim(), notes: billing.notes || null };

      // 2. PayTR Direkt API token
      // Dönüş (ok/fail) adresleri sunucuda sabittir; istemciden gönderilmez.
      const requestToken = (orderId) => API.post('/payment/paytr-direct-token', {
        orderId,
        userPhone:        billing.phone,
        userName:         billing.name,
        userAddress:      billing.address.trim(),
        installment_count: installment,
        currency,
        cardType:          binInfo?.brand || '',
      });

      // Aynı sepet için bekleyen bir sipariş varsa onu yeniden kullan (yeni sipariş açma).
      // Tutar da anahtardadır: panelden düzenlenen teklif, eski tutarla bekleyen siparişi kullanmaz.
      const payloadKey = hashPayload({ ...orderPayload, payTotal });
      // Yeniden denenen sipariş yalnızca tutarı bu sayfada görünenle aynıysa kullanılır
      const retryId = retryOrderId && (retryAmount == null || Number(retryAmount) === Number(total)) ? retryOrderId : null;
      let orderId = readReusableOrder(payloadKey) || retryId;
      let tokenData = null;
      let fresh = false;
      if (orderId) {
        try {
          ({ data: tokenData } = await requestToken(orderId));
        } catch (reuseErr) {
          // Sipariş artık kullanılamıyor (ödenmiş / silinmiş / başka hesaba ait) → yenisini aç.
          const st = reuseErr?.response?.status;
          const code = reuseErr?.response?.data?.code;
          if (code === 'ORDER_NOT_PAYABLE' && orderId === retryId) {
            // Yeniden denenen siparişin ödemesi bu arada alınmış: ikinci sipariş açma, siparişin sayfasını göster
            navigate(`/order-success/${retryId}`, { replace: true });
            return;
          }
          if (st === 403 || st === 404 || code === 'ORDER_NOT_PAYABLE') {
            clearReusableOrder();
            orderId = null;
          } else {
            throw reuseErr;
          }
        }
      }
      if (!orderId) {
        fresh = true;
        const { data: orderResult } = await API.post('/orders', orderPayload);
        orderId = orderResult.order.id;
        saveReusableOrder(payloadKey, orderId);
        // NOT: 'erpolart_pending_order' yedeğini burada SİLME — setPaytrData
        // re-render'ında orderData null olup /projects'e bounce'a sebep oluyordu.
        ({ data: tokenData } = await requestToken(orderId));
      }

      // 3. Trigger auto-submit of hidden form (card data + paytrData → paytr.com/odeme)
      setPaytrData(tokenData);

      // Lead capture (fire-and-forget); yeniden denemede aynı kayıt ikinci kez açılmaz
      if (fresh) supabase.from('leads').insert({ name: billing.name, email: billing.email, phone: billing.phone, company: billing.company || null, message: billing.notes || null, service_type: source, budget: String(total), timeline: tier, project_code: 'erpolart' }).then(() => {}).catch(() => {});

    } catch (err) {
      console.error('Checkout error:', err);
      // Bilinen durumlar sayfanın dilinde söylenir; sunucunun Türkçe iletisi yalnızca Türkçe sayfada gösterilir
      const code = err?.response?.data?.code;
      const said = account[lang]?.order || account.tr.order;
      const known = { OFFER_PAID: said.paidOffer, ORDER_NOT_PAYABLE: said.paid }[code];
      const fromServer = isTr ? (err?.response?.data?.error || err?.response?.data?.message) : null;
      setErrors({ _global: known || fromServer || t('checkout.errGeneric') });
      setSubmitting(false);
    }
  };

  // Expiry → month + year
  const expiryDigits = card.expiry.replace(/\D/g, '');
  const expiryMonth  = expiryDigits.slice(0, 2);
  const expiryYear   = expiryDigits.slice(2, 4);

  return (
    <>
      <Helmet><title>{`${t('checkout.titlePre')} ${t('checkout.titleAccent')} | ErpolArt`}</title></Helmet>

      {/* Hidden PayTR Direct API form — auto-submitted when paytrData is ready */}
      {paytrData && (
        <form ref={hiddenFormRef} action="https://www.paytr.com/odeme" method="POST" style={{ display: 'none' }}>
          {/* Kart alanları — kullanıcının girdiği değerler, sunucuya uğramadan PayTR'ye gider */}
          <input name="cc_owner"      defaultValue={card.owner} />
          <input name="card_number"   defaultValue={card.number.replace(/\s/g, '')} />
          <input name="expiry_month"  defaultValue={expiryMonth} />
          <input name="expiry_year"   defaultValue={expiryYear} />
          <input name="cvv"           defaultValue={card.cvv} />
          {/* Tüm backend alanları */}
          <input name="paytr_token"       defaultValue={paytrData.paytr_token} />
          <input name="merchant_id"       defaultValue={paytrData.merchant_id} />
          <input name="user_ip"           defaultValue={paytrData.user_ip} />
          <input name="merchant_oid"      defaultValue={paytrData.merchant_oid} />
          <input name="email"             defaultValue={paytrData.email} />
          <input name="payment_type"      defaultValue={paytrData.payment_type} />
          <input name="payment_amount"    defaultValue={paytrData.payment_amount} />
          <input name="currency"          defaultValue={paytrData.currency} />
          <input name="test_mode"         defaultValue={paytrData.test_mode} />
          <input name="non_3d"            defaultValue={paytrData.non_3d} />
          <input name="merchant_ok_url"   defaultValue={paytrData.merchant_ok_url} />
          <input name="merchant_fail_url" defaultValue={paytrData.merchant_fail_url} />
          <input name="user_name"         defaultValue={paytrData.user_name} />
          <input name="user_address"      defaultValue={paytrData.user_address} />
          <input name="user_phone"        defaultValue={paytrData.user_phone} />
          <input name="user_basket"       defaultValue={paytrData.user_basket} />
          <input name="debug_on"          defaultValue={paytrData.debug_on} />
          <input name="client_lang"       defaultValue={paytrData.client_lang} />
          <input name="non3d_test_failed" defaultValue={paytrData.non3d_test_failed} />
          <input name="installment_count" defaultValue={paytrData.installment_count} />
          <input name="card_type"         defaultValue={paytrData.card_type} />
        </form>
      )}

      <div className="sp-mine">
        <h1>{t('checkout.titlePre')} {t('checkout.titleAccent')}</h1>
        <p className="dz-lead">{t('checkout.subtitle')}</p>

        <form onSubmit={handleSubmit} className="sp-pay" noValidate>
          <div>
            <section>
              <h2>{t('checkout.billingTitle')}</h2>
              <div className="sp-form">
                <Field label={t('checkout.name')} autoComplete="name" value={billing.name} onChange={e => setBilling({ ...billing, name: e.target.value })} error={errors.name} />
                <Field label={t('checkout.email')} type="email" autoComplete="email" value={billing.email} onChange={e => setBilling({ ...billing, email: e.target.value })} error={errors.email} />
                <Field label={t('checkout.phone')} type="tel" autoComplete="tel" value={billing.phone} onChange={e => setBilling({ ...billing, phone: e.target.value })} error={errors.phone} />
                <Field label={t('checkout.company')} autoComplete="organization" value={billing.company} onChange={e => setBilling({ ...billing, company: e.target.value })} />
                <Field className="sp-full" label={t('checkout.address')} autoComplete="street-address" maxLength={400} value={billing.address} onChange={e => setBilling({ ...billing, address: e.target.value })} error={errors.address} />
                <label className="sp-field sp-full">{t('checkout.notes')}<textarea rows={2} placeholder={t('checkout.notesPlaceholder')} value={billing.notes} onChange={e => setBilling({ ...billing, notes: e.target.value })} /></label>
              </div>
            </section>

            <section>
              <h2>{t('checkout.cardTitle')}</h2>
              <PayMarks locale={(i18n.language || 'tr').slice(0, 2)} />
              <div className="sp-form">
                <Field className="sp-full" label={t('checkout.cardNumber')} autoComplete="cc-number" placeholder="0000 0000 0000 0000" value={card.number} onChange={e => setCard({ ...card, number: formatCardNumber(e.target.value) })} maxLength={19} inputMode="numeric" error={errors.cardNumber} />
                <Field className="sp-full" label={t('checkout.cardOwner')} autoComplete="cc-name" value={card.owner} onChange={e => setCard({ ...card, owner: e.target.value.toUpperCase() })} error={errors.cardOwner} />
                <Field label={t('checkout.expiry')} autoComplete="cc-exp" placeholder="MM / YY" value={card.expiry} onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })} maxLength={7} inputMode="numeric" error={errors.expiry} />
                <Field label="CVV" type="password" autoComplete="cc-csc" placeholder="•••" value={card.cvv} onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} maxLength={4} inputMode="numeric" error={errors.cvv} />
                <div className="sp-full">
                  <label className="sp-field">{t('checkout.installmentLabel')}
                    <select value={installment} onChange={e => setInstallment(e.target.value)} disabled={!installmentAvailable}>
                      <option value="0">{t('checkout.single')} — {fmt(payTotal)}</option>
                      {installmentAvailable && installmentOptions.map(n => {
                        const totalN = installmentTotalUsd(n);
                        const label = totalN
                          ? `${n} ${t('checkout.installmentWord')} · ${fmt(totalN / n)}${t('checkout.perMonth')}`
                          : `${n} ${t('checkout.installmentWord')}`;
                        return <option key={n} value={String(n)}>{label}</option>;
                      })}
                    </select>
                  </label>
                  {/* Taksitli toplam (vade farkı dahil) ve kart tespiti */}
                  {selectedInstTotalUsd && (
                    <p className="sp-hint">{installment} × {fmt(selectedInstTotalUsd / Number(installment))} = <b>{fmt(selectedInstTotalUsd)}</b> {t('checkout.withInterest')}</p>
                  )}
                  {cardDigits.length >= 6 && binInfo && (
                    <p className="sp-hint">
                      {binInfo.status === 'success'
                        ? [binInfo.schema, binInfo.bank, !installmentAvailable && t('checkout.installmentNoCard')].filter(Boolean).join(' · ')
                        : t('checkout.foreignCard')}
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          <aside className="sp-sum">
            <h3>{isProposal ? sourceName : `${sourceName}: ${tierLabel}`}</h3>
            {/* Teklifin içeriği kendi sayfasında yazar; burada yalnızca adı ve toplamı durur */}
            {!isProposal && (
              <dl>
                <div><dt>{t('checkout.basePrice')}</dt><dd>{fmt(base)}</dd></div>
                {extras.length > 0 && <div><dt>{t('checkout.extras')}<small>{extras.map(extraLabel).join(', ')}</small></dt><dd>{Number(orderData.extTotal) > 0 && fmt(orderData.extTotal)}</dd></div>}
                {wantsMaintenance && <div><dt>{t('checkout.maintenanceFirst')}</dt><dd>{fmt(monthly)}</dd></div>}
              </dl>
            )}
            <div className="sp-total">
              <span>{t('checkout.total')}</span>
              <p>{fmt(selectedInstTotalUsd ?? payTotal)}</p>
              {!isTr && currency === 'TL' && <span>{fmtUsd(payTotal)}</span>}
            </div>
            {!isTr && currency === 'TL' && <small>{t('checkout.chargedInTry')}</small>}
            {/* Sözleşme onayı: kutu işaretlenmeden ödeme başlamaz (Mesafeli Sözleşmeler Yönetmeliği, PayTR mağaza koşulu) */}
            <label className="sp-agree">
              <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} aria-invalid={errors.agree ? true : undefined} />
              <span>
                {t('checkout.agree1')}<Link to="/mesafeli-satis-sozlesmesi" target="_blank">{t('checkout.distance')}</Link>{t('checkout.agree2')}<Link to="/iptal-ve-iade-kosullari" target="_blank">{t('checkout.refund')}</Link>{t('checkout.agree3')}<Link to="/gizlilik-politikasi" target="_blank">{t('checkout.privacy')}</Link>{t('checkout.agree4')}
              </span>
            </label>
            {errors.agree && <p className="sp-stop" role="alert">{errors.agree}</p>}
            {errors._global && <p className="sp-stop" role="alert">{errors._global}</p>}
            <button type="submit" disabled={submitting} className="dz-btn">
              {submitting
                ? <><Loader2 size={18} className="animate-spin" aria-hidden />{t('checkout.preparing')}</>
                : <><Lock size={17} aria-hidden />{fmt(selectedInstTotalUsd ?? payTotal)} {t('checkout.payCta')}</>}
            </button>
            <ul>
              {[!isProposal && 'trustCodes', 'trustEmail', !isProposal && 'trustLaunch', 'secSsl', 'secNoStore', 'sec3d'].filter(Boolean).map(k => <li key={k}><Check size={17} aria-hidden />{t(`checkout.${k}`)}</li>)}
            </ul>
          </aside>
        </form>
      </div>
    </>
  );
};

export default OrderPage;
