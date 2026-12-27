import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, ChevronDown, Send } from 'lucide-react';
import ScrollReveal from '../ScrollReveal';
import API from '../../services/api';
import { toast } from '../Toast';

// Sayfadaki başka yerler `/templates#sablon-iste` ile bu bölüme bağlanır.
const SECTION_ID = 'sablon-iste';
const TITLE_ID = 'sablon-iste-baslik';

// TemplateGrid.jsx'teki kategori listesi (id = katalogdaki `category` değeri) + "Diğer".
const SECTORS = [
  { id: 'Beauty Salon', key: 'beauty' },
  { id: 'Health & Fitness', key: 'fitness' },
  { id: 'Corporate', key: 'corporate' },
  { id: 'Law Firm', key: 'law' },
  { id: 'Rent-a-Car', key: 'rent' },
  { id: 'Restaurant', key: 'restaurant' },
  { id: 'Portfolio', key: 'portfolio' },
  { id: 'E-commerce', key: 'ecommerce' },
  { id: 'Real Estate', key: 'realestate' },
  { id: 'Other', key: 'other' },
];

// Sunucu (messageController.js) name 120 / email 254 / message 4000 karakterde keser.
// Başlık satırları ~450 karaktere kadar çıkabildiği için açıklama 3000 ile sınırlı.
const LIMITS = { name: 120, email: 254, phone: 25, reference: 300, description: 3000, descriptionMin: 15 };
// backend/src/controllers/messageController.js içindeki EMAIL_RX ile birebir aynı
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELD_ORDER = ['name', 'email', 'phone', 'sector', 'reference', 'description'];
const EMPTY = { name: '', email: '', phone: '', sector: '', reference: '', description: '', trap: '' };

// "ornek.com" → "https://ornek.com". Boşsa '', geçersizse null döner.
const normalizeReference = (raw) => {
  const v = raw.trim();
  if (!v) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname.includes('.') || u.hostname.endsWith('.')) return null;
    return withScheme;
  } catch {
    return null;
  }
};

// Hata kodları döner; metne `tplRequest.errors.<kod>` ile çevrilir.
const validate = (v) => {
  const e = {};
  const name = v.name.trim();
  if (!name) e.name = 'nameRequired';
  else if (name.length < 2) e.name = 'nameShort';

  const email = v.email.trim();
  if (!email) e.email = 'emailRequired';
  else if (!EMAIL_RX.test(email) || email.length > LIMITS.email) e.email = 'emailInvalid';

  const phone = v.phone.trim();
  if (phone) {
    const digits = phone.replace(/\D/g, '').length;
    if (!/^[+\d\s().-]+$/.test(phone) || digits < 7 || digits > 15) e.phone = 'phoneInvalid';
  }

  if (!v.sector) e.sector = 'sectorRequired';

  if (normalizeReference(v.reference) === null || v.reference.trim().length > LIMITS.reference) {
    e.reference = 'referenceInvalid';
  }

  const description = v.description.trim();
  if (!description) e.description = 'descriptionRequired';
  else if (description.length < LIMITS.descriptionMin) e.description = 'descriptionShort';

  return e;
};

const labelClass = 'block mb-2 ml-1 text-[11px] font-black uppercase tracking-[0.2em] text-white/80';
const fieldClass = (hasError, textColor = 'text-white') =>
  `w-full rounded-2xl border bg-deep-black/70 px-4 py-3.5 text-base sm:text-sm font-medium ${textColor} placeholder:text-muted-text/70 outline-none transition-all focus:ring-4 ${
    hasError
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
      : 'border-white/15 hover:border-white/30 focus:border-indigo focus:ring-indigo/15'
  }`;

// Etiket + hata/ipucu metni + aria bağları tek yerde. `renderControl` input'a verilecek aria props'unu alır.
const renderField = ({ id, label, optionalText, error, hint }, renderControl) => {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {label}
        {optionalText && (
          <span className="ml-2 normal-case tracking-normal font-semibold text-muted-text">({optionalText})</span>
        )}
      </label>
      {renderControl({ id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': describedBy })}
      {hint && <p id={hintId} className="mt-2 ml-1 text-xs font-medium leading-relaxed text-muted-text">{hint}</p>}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 ml-1 flex items-start gap-1.5 text-xs font-semibold leading-relaxed text-red-600 [.dark_&]:text-red-400"
        >
          <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

const TemplateRequest = () => {
  const { t, i18n } = useTranslation();
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading | success
  const [submitError, setSubmitError] = useState('');
  const fieldRefs = useRef({});
  const successRef = useRef(null);

  const errors = useMemo(() => validate(values), [values]);
  const errorText = (field) => {
    const code = errors[field];
    if (!code || !(touched[field] || attempted)) return undefined;
    return t(`tplRequest.errors.${code}`, { min: LIMITS.descriptionMin });
  };

  const steps = (() => {
    const v = t('tplRequest.steps', { returnObjects: true });
    return Array.isArray(v) ? v : [];
  })();

  // Gönderim başarılı olunca durum başlığına odaklan ve görünür tut (ekran okuyucu + klavye).
  useEffect(() => {
    if (status !== 'success' || !successRef.current) return;
    successRef.current.focus({ preventScroll: true });
    successRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [status]);

  const bind = (field) => ({
    name: field,
    value: values[field],
    onChange: (e) => setValues((p) => ({ ...p, [field]: e.target.value })),
    onBlur: () => setTouched((p) => ({ ...p, [field]: true })),
    ref: (el) => { fieldRefs.current[field] = el; },
  });

  const buildPayload = () => {
    const sector = SECTORS.find((s) => s.key === values.sector);
    // Yönetici paneli Türkçe: sektör adı arayüz dilinden bağımsız olarak Türkçe gönderilir.
    const sectorTr = i18n.getFixedT('tr')(`tplRequest.sectors.${sector.key}`);
    const sectorLine = sector.key === 'other' ? sectorTr : `${sectorTr} (${sector.id})`;
    const reference = normalizeReference(values.reference);
    return {
      name: values.name.trim(),
      email: values.email.trim(),
      // Yönetici panelinde rozet olarak görünür; normal iletişim mesajlarından ayırır.
      service_type: 'template_request',
      // Mesaj önizlemesi ilk 50 karakteri gösterir; başlık bu yüzden ilk satırlarda.
      message: [
        '[ŞABLON TALEBİ]',
        `Sektör: ${sectorLine}`,
        `Referans site: ${reference || '-'}`,
        `Telefon: ${values.phone.trim() || '-'}`,
        '',
        'İstek:',
        values.description.trim(),
      ].join('\n'),
      project_code: 'erpolart',
      lang: (i18n.language || 'tr').slice(0, 2),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading') return;
    setAttempted(true);
    setSubmitError('');

    const firstInvalid = FIELD_ORDER.find((f) => errors[f]);
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }
    // Bal küpü: botlar görünmeyen alanı doldurur. Sessizce başarılı gibi davran, gönderme.
    if (values.trap) {
      setStatus('success');
      return;
    }

    setStatus('loading');
    try {
      // İletişim formuyla aynı uç: lead'i kaydeder + müşteriye otomatik yanıt + admin'e bildirim.
      await API.post('/messages', buildPayload());
      setStatus('success');
    } catch (err) {
      console.error(err);
      const message = err?.response?.status === 429 ? t('tplRequest.errors.rateLimited') : t('tplRequest.errors.submit');
      setSubmitError(message);
      toast.error(message);
      setStatus('idle');
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setAttempted(false);
    setSubmitError('');
    setStatus('idle');
    requestAnimationFrame(() => fieldRefs.current.name?.focus());
  };

  const loading = status === 'loading';

  return (
    <section id={SECTION_ID} aria-labelledby={TITLE_ID} className="relative scroll-mt-24">
      <ScrollReveal>
        <div className="relative rounded-[2.25rem] md:rounded-[3.5rem] p-px bg-gradient-to-br from-cyan/60 via-indigo/30 to-violet/60">
          <div className="relative rounded-[calc(2.25rem-1px)] md:rounded-[calc(3.5rem-1px)] bg-deep-black/60 overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(var(--grid-color)_1px,transparent_1px),linear-gradient(90deg,var(--grid-color)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
            <div className="absolute -top-32 -left-24 w-[480px] h-[480px] bg-cyan/10 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute -bottom-32 -right-24 w-[480px] h-[480px] bg-violet/10 rounded-full blur-[140px] pointer-events-none" />

            <div className="relative grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-14 p-3 sm:p-8 lg:p-14">
              {/* Sol: başlık, kısa açıklama, üç adım */}
              <div className="px-2 pt-3 sm:px-0 sm:pt-0">
                <div className="flex items-center gap-3 mb-6">
                  <span className="shrink-0 text-[11px] font-black uppercase tracking-[0.3em] text-cyan">{t('tplRequest.eyebrow')}</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-cyan/50 to-transparent" />
                </div>
                <h2
                  id={TITLE_ID}
                  tabIndex={-1}
                  className="text-[2rem] sm:text-4xl md:text-[52px] font-display font-black italic tracking-tighter leading-[0.95] text-white outline-none"
                >
                  <span className="block">{t('tplRequest.title1')}</span>
                  <span className="block w-fit max-w-full text-transparent bg-clip-text bg-gradient-to-r from-cyan via-indigo to-violet pr-3 pb-1">{t('tplRequest.title2')}</span>
                </h2>
                <p className="mt-6 text-base md:text-lg text-muted-text font-medium leading-relaxed max-w-md">{t('tplRequest.text')}</p>

                <ol aria-label={t('tplRequest.stepsLabel')} className="relative mt-10 space-y-8">
                  <span aria-hidden="true" className="absolute left-[21px] top-2 bottom-2 w-px bg-gradient-to-b from-cyan via-indigo to-violet opacity-50" />
                  {steps.map((step, i) => (
                    <li key={step.title} className="relative flex gap-5">
                      <span className="relative z-10 shrink-0 w-11 h-11 rounded-full bg-deep-black border border-cyan/60 text-cyan flex items-center justify-center font-display font-black italic text-lg shadow-[0_0_24px_-4px_var(--cyan)]">{i + 1}</span>
                      <div className="min-w-0 pt-0.5">
                        <h3 className="text-lg md:text-xl font-display font-black italic tracking-tight text-white mb-1.5">{step.title}</h3>
                        <p className="text-[15px] text-muted-text font-medium leading-relaxed max-w-sm">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Sağ: talep formu / başarı durumu */}
              <div className="relative min-w-0 rounded-3xl border border-border-adaptive bg-surface/70 backdrop-blur-xl p-5 sm:p-8 shadow-xl">
                {status === 'success' ? (
                  <div role="status" className="py-6 sm:py-10 text-center">
                    <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(34,197,94,0.12)]">
                      <CheckCircle2 size={40} className="text-green-500" aria-hidden="true" />
                    </div>
                    <h3
                      ref={successRef}
                      tabIndex={-1}
                      className="text-2xl md:text-3xl font-display font-black italic tracking-tight text-white mb-3 outline-none"
                    >
                      {t('tplRequest.success.title')}
                    </h3>
                    <p className="text-base text-muted-text font-medium leading-relaxed max-w-sm mx-auto mb-8">{t('tplRequest.success.text')}</p>
                    <button
                      type="button"
                      onClick={reset}
                      className="text-cyan text-[11px] font-black uppercase tracking-[0.2em] border-b-2 border-cyan/30 pb-1 hover:border-cyan transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan/30 rounded-sm"
                    >
                      {t('tplRequest.success.again')}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <h3 className="text-xl md:text-2xl font-display font-black italic tracking-tight text-white">{t('tplRequest.form.title')}</h3>

                    {/* Bal küpü alanı: insanlara görünmez, ekran okuyucudan gizli */}
                    <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
                      <label>
                        Leave this field empty
                        <input
                          type="text"
                          name="hp_confirm"
                          tabIndex={-1}
                          autoComplete="off"
                          value={values.trap}
                          onChange={(e) => setValues((p) => ({ ...p, trap: e.target.value }))}
                        />
                      </label>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      {renderField({ id: `${uid}-name`, label: t('tplRequest.form.name'), error: errorText('name') }, (aria) => (
                          <input
                            {...aria}
                            {...bind('name')}
                            type="text"
                            required
                            aria-required="true"
                            autoComplete="name"
                            maxLength={LIMITS.name}
                            placeholder={t('tplRequest.form.namePlaceholder')}
                            className={fieldClass(!!errorText('name'))}
                          />
                        ))}
                      {renderField({ id: `${uid}-email`, label: t('tplRequest.form.email'), error: errorText('email') }, (aria) => (
                          <input
                            {...aria}
                            {...bind('email')}
                            type="email"
                            required
                            aria-required="true"
                            autoComplete="email"
                            autoCapitalize="none"
                            spellCheck={false}
                            maxLength={LIMITS.email}
                            placeholder={t('tplRequest.form.emailPlaceholder')}
                            className={fieldClass(!!errorText('email'))}
                          />
                        ))}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      {renderField({ id: `${uid}-phone`, label: t('tplRequest.form.phone'), optionalText: t('tplRequest.form.optional'), error: errorText('phone') }, (aria) => (
                          <input
                            {...aria}
                            {...bind('phone')}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={LIMITS.phone}
                            placeholder={t('tplRequest.form.phonePlaceholder')}
                            className={fieldClass(!!errorText('phone'))}
                          />
                        ))}
                      {renderField({ id: `${uid}-sector`, label: t('tplRequest.form.sector'), error: errorText('sector') }, (aria) => (
                          <div className="relative">
                            <select
                              {...aria}
                              {...bind('sector')}
                              required
                              aria-required="true"
                              className={`${fieldClass(!!errorText('sector'), values.sector ? 'text-white' : 'text-muted-text')} appearance-none pr-11 cursor-pointer [&>option]:bg-surface [&>option]:text-white`}
                            >
                              <option value="">{t('tplRequest.form.sectorPlaceholder')}</option>
                              {SECTORS.map((s) => (
                                <option key={s.key} value={s.key}>{t(`tplRequest.sectors.${s.key}`)}</option>
                              ))}
                            </select>
                            <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-indigo" />
                          </div>
                        ))}
                    </div>

                    {renderField({
                      id: `${uid}-reference`,
                      label: t('tplRequest.form.reference'),
                      optionalText: t('tplRequest.form.optional'),
                      hint: t('tplRequest.form.referenceHint'),
                      error: errorText('reference'),
                    }, (aria) => (
                        <input
                          {...aria}
                          {...bind('reference')}
                          type="url"
                          inputMode="url"
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          maxLength={LIMITS.reference}
                          placeholder={t('tplRequest.form.referencePlaceholder')}
                          className={fieldClass(!!errorText('reference'))}
                        />
                      ))}

                    {renderField({ id: `${uid}-description`, label: t('tplRequest.form.description'), error: errorText('description') }, (aria) => (
                        <textarea
                          {...aria}
                          {...bind('description')}
                          required
                          aria-required="true"
                          rows={5}
                          maxLength={LIMITS.description}
                          placeholder={t('tplRequest.form.descriptionPlaceholder')}
                          className={`${fieldClass(!!errorText('description'))} resize-none`}
                        />
                      ))}

                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold leading-relaxed text-red-600 [.dark_&]:text-red-400"
                      >
                        <AlertCircle size={18} className="mt-px shrink-0" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      aria-busy={loading}
                      className="group w-full inline-flex items-center justify-center gap-3 px-8 py-5 rounded-2xl bg-cyan text-pure-black text-[11px] font-black uppercase tracking-[0.22em] hover:scale-[1.01] active:scale-[0.98] transition-transform shadow-2xl shadow-cyan/20 disabled:opacity-70 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan/40"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          {t('tplRequest.form.submitting')}
                        </>
                      ) : (
                        <>
                          {t('tplRequest.form.submit')}
                          <Send size={15} aria-hidden="true" className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </>
                      )}
                    </button>

                    <p className="text-xs font-medium leading-relaxed text-muted-text text-center">
                      {t('tplRequest.form.consentBefore')}{' '}
                      <Link to="/kvkk-metni" className="font-bold text-white underline underline-offset-2 hover:text-cyan transition-colors">
                        {t('tplRequest.form.consentLink')}
                      </Link>
                      {t('tplRequest.form.consentAfter')}
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default TemplateRequest;
