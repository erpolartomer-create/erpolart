import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Check, Loader2, Phone, X } from 'lucide-react';
import { toast } from '../components/Toast';
import useAuthStore from '../store/authStore';
import { supabase } from '../lib/supabase';
import { uploadToStorage } from '../services/storageService';
import { usePriceFormatter } from '../hooks/useTemplates';
import { MAX_REVISIONS, amountOf, isUnpaid, kindOf, orderNo, retryOf } from '../data/orders';
import { PHONE, PHONE_HREF } from '../data/contact';
import { LAST_CHECKOUT, PENDING_ORDER, drop } from '../lib/keep';
import copy from '../locales/seaAccount';
import offerTexts from '../locales/offer';

// Logo kuralı services/storageService.js ile aynıdır: sayfanın kabul ettiği dosya yüklemede reddedilmesin
const LOGO_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const LOGO_MAX = 2 * 1024 * 1024;
const STEPS = ['paid', 'development', 'active'];

const statusOf = (id) => supabase.from('orders').select('status').eq('id', id).eq('project_code', 'erpolart').single();

// Siparişin sayfası. Ödeme alınmışsa müşteri marka bilgilerini ve isteklerini buradan gönderir;
// alınmamışsa neden beklediğini ve ödemeyi nasıl tamamlayacağını görür.
const OrderSuccessPage = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isInitialized } = useAuthStore();
  const lang = (i18n.language || 'tr').slice(0, 2);
  const c = copy[lang] || copy.tr;
  const said = c.order;
  // Ödeme sayfasından az önce dönüldü (bkz. backend → paymentSuccessRedirect): onay birkaç saniyede gelir
  const fresh = new URLSearchParams(location.search).has('odeme');

  const [order, setOrder] = useState(null);
  const [orderStatus, setOrderStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [late, setLate] = useState(false);
  const [logo, setLogo] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [editCount, setEditCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [answers, setAnswers] = useState({ chatbotContext: '', targetLanguages: '', liveChat: '' });
  const [formData, setFormData] = useState({ brandName: '', primaryColor: '#5c73ff', secondaryColor: '#00d1ff', notes: '' });

  // Sipariş. PayTR dönüşünde sayfa baştan açılır ve oturum biraz sonra hazır olur: o zamana kadar beklenir.
  useEffect(() => {
    if (!isInitialized) return undefined;
    let alive = true;
    const load = async () => {
      setLoading(true);
      setMissing(false);
      const { data, error } = await supabase.from('orders').select('*').eq('id', id).eq('project_code', 'erpolart').single();
      if (!alive) return;
      if (error || !data) {
        // Hesaba bağlı siparişi yalnızca sahibi açar: giriş yapılmamışsa önce girişe, oradan yine buraya
        if (!user) { navigate('/login', { replace: true, state: { from: location } }); return; }
        setMissing(true);
        setLoading(false);
        return;
      }
      setOrder(data);
      setOrderStatus(data.status || 'pending');
      setFormData({
        brandName: data.brand_name || '',
        primaryColor: data.brand_colors?.primary || '#5c73ff',
        secondaryColor: data.brand_colors?.secondary || '#00d1ff',
        notes: data.project_notes || '',
      });
      setLogo(data.logo_url || null);
      setEditCount(data.edit_count || 0);
      setAnswers({
        chatbotContext: data.addon_configs?.chatbotContext || '',
        targetLanguages: data.addon_configs?.targetLanguages || '',
        liveChat: data.addon_configs?.liveChat || '',
      });
      setLoading(false);
    };
    load();
    window.scrollTo(0, 0);
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isInitialized, user?.id]);

  // Ödemeden yeni dönen müşteri: PayTR'nin bildirimi siparişi "ödendi" yapana kadar durum sorulur.
  // İlk dakika sık, sonra beş dakika seyrek (istek sınırını zorlamadan).
  useEffect(() => {
    if (!order || !fresh || orderStatus !== 'pending') return undefined;
    let n = 0;
    let timer;
    const ask = async () => {
      n += 1;
      const { data } = await statusOf(id);
      if (data?.status && data.status !== 'pending') { setOrderStatus(data.status); return; }
      if (n === 15) setLate(true);
      if (n < 25) timer = setTimeout(ask, n < 15 ? 4000 : 30000);
    };
    timer = setTimeout(ask, 3000);
    return () => clearTimeout(timer);
  }, [order, fresh, orderStatus, id]);

  // Sekmeye dönülünce durum tazelenir (panelde aşama değiştiyse müşteri sayfayı yenilemeden görür)
  useEffect(() => {
    const refresh = async () => {
      if (document.visibilityState !== 'visible') return;
      const { data } = await statusOf(id);
      if (data?.status) setOrderStatus(data.status);
    };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [id]);

  // Ödeme alındı: yarım kalan sepet kaydına gerek kalmadı
  useEffect(() => {
    if (!order || !fresh || isUnpaid({ status: orderStatus })) return;
    drop(PENDING_ORDER);
    drop(LAST_CHECKOUT);
    try { sessionStorage.removeItem('erpolart_checkout_order'); } catch { /* depolama kapalı */ }
  }, [order, fresh, orderStatus]);

  useEffect(() => {
    const warn = (e) => { if (isDirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const isLocked = editCount >= MAX_REVISIONS;

  const takeLogo = (file) => {
    if (!file || isLocked) return;
    if (!LOGO_TYPES[file.type]) { setFileError(said.logoType); return; }
    if (file.size > LOGO_MAX) { setFileError(said.logoBig); return; }
    const reader = new FileReader();
    reader.onload = (e) => { setLogo(e.target.result); setIsDirty(true); setSaved(false); setFileError(null); };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked) return;
    setSubmitting(true);
    setSaved(false);
    try {
      let finalLogoUrl = logo;
      // Yeni seçilen logo henüz tarayıcıdadır: önce depoya yüklenir
      if (logo && logo.startsWith('data:image')) {
        const ext = LOGO_TYPES[logo.slice(5, logo.indexOf(';'))] || 'png';
        try {
          finalLogoUrl = await uploadToStorage('logos', `orders/${id}/logo_${Date.now()}.${ext}`, logo);
        } catch {
          setFileError(said.logoFail);
          return;
        }
      }

      const { data, error } = await supabase.from('orders').update({
        brand_name: formData.brandName,
        project_notes: formData.notes,
        brand_colors: { primary: formData.primaryColor, secondary: formData.secondaryColor },
        logo_url: finalLogoUrl,
        edit_count: editCount + 1,
        addon_configs: answers,
      }).eq('id', id).eq('project_code', 'erpolart').select().single();
      if (error) throw error;

      setEditCount(data.edit_count);
      setLogo(finalLogoUrl);
      setIsDirty(false);
      setSaved(true);
    } catch (err) {
      console.error('Save configuration error:', err);
      toast.error(t('orderSuccess.form.saveError'));
    } finally {
      setSubmitting(false);
    }
  };

  const head = (title) => (
    <Helmet>
      <title>{`${title} | ErpolArt`}</title>
      <meta name="robots" content="noindex, follow" />
    </Helmet>
  );
  const reach = (
    <>
      <Link to="/contact" className="dz-link">{c.write}</Link>
      <a href={PHONE_HREF} className="dz-link dz-tel"><Phone size={18} aria-hidden /> {PHONE}</a>
    </>
  );

  if (loading) return <div className="sp-mine" role="status"><Loader2 className="animate-spin" size={32} aria-label={t('common.loading')} /></div>;

  if (missing || !order) {
    return (
      <div className="sp-mine">
        {head(said.missing)}
        <h1>{said.missing}</h1>
        <p className="dz-lead">{said.missingText}</p>
        <div className="dz-row"><Link to="/dashboard" className="dz-btn">{said.mine} <ArrowRight size={19} aria-hidden /></Link>{reach}</div>
      </div>
    );
  }

  const state = <p className="sp-state" data-state={orderStatus}>{[c.status[orderStatus] || c.status.processing, `${c.no} ${orderNo(order)}`, amountOf({ ...order, status: orderStatus }, usePriceFormatter)].filter(Boolean).join(' · ')}</p>;

  // Ödeme alınmamış: marka formu gösterilmez (iş başlamadı), müşteri ne yapacağını görür
  if (isUnpaid({ status: orderStatus })) {
    const waiting = fresh && orderStatus === 'pending';
    const retry = retryOf(order);
    const [title, text] = waiting ? (late ? [said.late, said.lateText] : [said.checking, said.checkingText]) : [said.unpaid, said.unpaidText];
    return (
      <div className="sp-mine">
        {head(title)}
        {state}
        <h1 role={waiting ? 'status' : undefined}>{title}</h1>
        <p className="dz-lead">{text}</p>
        {waiting && !late ? <Loader2 className="animate-spin" size={30} aria-hidden style={{ marginTop: '1.6rem' }} /> : (
          <div className="dz-row">
            {/* Onay gecikmişse yeniden ödeme önerilmez: banka ödemeyi almış olabilir */}
            {!waiting && retry && <Link to={retry.to} state={retry.state} className="dz-btn">{said.pay} <ArrowRight size={19} aria-hidden /></Link>}
            {reach}
          </div>
        )}
      </div>
    );
  }

  const kind = kindOf(order);
  const revisionsLeft = Math.max(0, MAX_REVISIONS - editCount);
  // Biten adım sayısı ve sürmekte olan adım (hazırlık sürerken "Hazırlanıyor" bitmiş sayılmaz)
  const progress = { paid: 1, development: 1, revision: 1, active: 3 }[orderStatus] ?? 0;
  const current = ['development', 'revision'].includes(orderStatus) ? 1 : -1;
  const edit = (patch) => { setFormData({ ...formData, ...patch }); setIsDirty(true); setSaved(false); };
  const answer = (patch) => { setAnswers({ ...answers, ...patch }); setIsDirty(true); setSaved(false); };
  const f = (k) => t(`orderSuccess.form.${k}`);
  const extras = Array.isArray(order.order_details?.extras) ? order.order_details.extras : [];
  const addons = Array.isArray(order.selected_addons) ? order.selected_addons : [];
  // "Sırada ne var?": teklif sayfasındaki adımların ödemeden sonrası (locales/offer.js)
  const next = (offerTexts[lang] || offerTexts.tr).steps[kind].slice(1);
  const title = `${t('orderSuccess.title')} ${t('orderSuccess.titleAccent')}`;

  return (
    <div className="sp-mine">
      {head(title)}
      {state}
      <h1>{title}</h1>
      <p className="dz-lead">{said.lead[kind]}</p>
      <ol className="sp-stage">
        {STEPS.map((k, n) => (
          <li key={k} data-done={progress > n || undefined} aria-current={current === n ? 'step' : undefined}>
            {progress > n && <Check size={19} aria-hidden />}{k === 'active' && kind !== 'site' ? said.done : t(`orderSuccess.steps.${k}`)}
          </li>
        ))}
      </ol>

      <section className="sp-pair">
        <div>
          <h2>{f('setupTitle')}</h2>
          <p className="sp-hint">{f('manualReview')}</p>
          <p className="sp-hint">{isLocked ? c.none : (revisionsLeft === 1 ? c.leftOne : c.left.replace('{n}', revisionsLeft))}</p>
        </div>
        <form onSubmit={handleSubmit} className="sp-form">
          <label className="sp-field sp-full">{f('brandName')}<input type="text" maxLength={120} disabled={isLocked} value={formData.brandName} onChange={(e) => edit({ brandName: e.target.value })} /></label>

          <div className="sp-full sp-file" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); takeLogo(e.dataTransfer.files[0]); }}>
            <label className="sp-field" htmlFor="logo-upload">{f('uploadLogo')}</label>
            <div>
              {logo && <img src={logo} alt={f('uploadLogo')} />}
              <input id="logo-upload" type="file" onChange={(e) => { takeLogo(e.target.files[0]); e.target.value = ''; }} disabled={isLocked} accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" aria-describedby="logo-ipucu" />
              {logo && !isLocked && <button type="button" className="sp-round" aria-label={t('common.remove')} onClick={() => { setLogo(null); setIsDirty(true); setSaved(false); }}><X size={18} aria-hidden /></button>}
            </div>
            <p id="logo-ipucu" className="sp-hint">{said.logoRule}</p>
            {fileError && <p className="sp-error" role="alert">{fileError}</p>}
          </div>

          {['primaryColor', 'secondaryColor'].map((k) => (
            <label key={k} className="sp-field sp-color">{f(k)}<span><input type="color" value={formData[k]} disabled={isLocked} onChange={(e) => edit({ [k]: e.target.value })} />{formData[k].toUpperCase()}</span></label>
          ))}

          <label className="sp-field sp-full">{f('revisionTitle')}<textarea rows={5} maxLength={4000} disabled={isLocked} value={formData.notes} onChange={(e) => edit({ notes: e.target.value })} placeholder={said.ask[kind]} /></label>

          {/* Satın alınan eklerin gerektirdiği bilgiler (ekler order_details.extras içinde durur; eski siparişlerde selected_addons) */}
          {(extras.includes('multilang') || addons.includes('language')) && (
            <label className="sp-field sp-full">{f('targetLanguagesLabel')}<input type="text" maxLength={200} disabled={isLocked} value={answers.targetLanguages} onChange={(e) => answer({ targetLanguages: e.target.value })} placeholder={f('targetLanguagesPlaceholder')} /></label>
          )}
          {extras.includes('livechat') && (
            <label className="sp-field sp-full">{said.chat}<input type="text" maxLength={300} disabled={isLocked} value={answers.liveChat} onChange={(e) => answer({ liveChat: e.target.value })} placeholder={said.chatHint} /></label>
          )}
          {addons.includes('chatbot') && (
            <label className="sp-field sp-full">{f('aiContextLabel')}<textarea rows={4} maxLength={2000} disabled={isLocked} value={answers.chatbotContext} onChange={(e) => answer({ chatbotContext: e.target.value })} placeholder={f('aiContextPlaceholder')} /></label>
          )}

          <button type="submit" disabled={submitting || isLocked} className="dz-btn sp-full">{submitting ? f('submitting') : isLocked ? c.none : f('submit')}</button>
          {saved && <p className="sp-note sp-full" role="status">{f('saveSuccess')}</p>}
        </form>
      </section>

      <section className="sp-pair">
        <h2>{t('orderSuccess.deliveryInfo.title')}</h2>
        <ol className="sp-rows">
          {next.map((s, i) => <li key={s.title}><h3>{i + 1}. {s.title}</h3><p>{s.desc}</p></li>)}
        </ol>
      </section>
    </div>
  );
};

export default OrderSuccessPage;
