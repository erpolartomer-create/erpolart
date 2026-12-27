import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone } from 'lucide-react';
import SeaStage from '../components/sea/SeaStage';
import { realOf } from '../components/sea/preview';
import { Seo } from '../components/sea/SeaParts';
import copy from '../locales/seaPages';
import homeCopy from '../locales/homeSea';
import { usePriceFormatter } from '../hooks/useTemplates';
import { LOCALES } from '../lib/locale';
import { PHONE, PHONE_HREF, EMAIL } from '../data/contact';
import API from '../services/api';

/* eslint-disable react/prop-types */

// Bütçe aralıklarının sınırları (USD). Yönetim paneline dilden bağımsız anahtar gider.
const LIMITS = [250, 1000, 2500];

// onChange({ biz, service }): yazılan ad ve seçilen hizmet denizdeki ekrana işlenir
const Form = ({ c, locale, onChange }) => {
  const price = usePriceFormatter(locale);
  const brand = useLocation().state?.brand; // ana sayfada yazılan işletme adı
  const [form, setForm] = useState({ biz: brand || '', name: '', email: '', service: 'custom_design', budget: 'unsure', time: 't4', message: '' });
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  useEffect(() => { onChange({ biz: form.biz, service: form.service }); }, [form.biz, form.service, onChange]);
  const range = (s) => s.replace(/\{(\d)\}/g, (_, i) => price(LIMITS[i]));

  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      // Kaydı tutar, müşteriye otomatik yanıt ve yöneticiye bildirim gönderir
      await API.post('/messages', { name: form.name, email: form.email, service_type: form.service, budget: form.budget, timeline: form.time, message: form.biz.trim() ? `${c.brand}${form.biz.trim()}\n\n${form.message}` : form.message, project_code: 'erpolart', lang: locale });
      setState('done');
    } catch (err) {
      console.error(err);
      setState('error');
    }
  };

  if (state === 'done') {
    return (
      <div role="status">
        <h2>{c.okTitle}</h2>
        <p className="dz-lead">{c.okText} <strong>{form.email}</strong></p>
        <button type="button" className="dz-link" onClick={() => { setForm((f) => ({ ...f, message: '' })); setState('idle'); }}>{c.again}</button>
      </div>
    );
  }
  const pick = (k, label, items) => (
    <label className="sp-field">{label}
      <select value={form[k]} onChange={set(k)}>{Object.entries(items).map(([v, l]) => <option key={v} value={v}>{range(l)}</option>)}</select>
    </label>
  );
  return (
    <form onSubmit={submit} className="sp-form">
      <label className="sp-field">{c.biz}<input autoComplete="organization" maxLength={40} placeholder={c.bizPh} value={form.biz} onChange={set('biz')} /></label>
      {pick('service', c.service, c.services)}
      <label className="sp-field">{c.name}<input required autoComplete="name" placeholder={c.namePh} value={form.name} onChange={set('name')} /></label>
      <label className="sp-field">{c.email}<input type="email" required autoComplete="email" placeholder={c.emailPh} value={form.email} onChange={set('email')} /></label>
      <label className="sp-field sp-full">{c.message}<textarea required rows={4} placeholder={c.messagePh} value={form.message} onChange={set('message')} /></label>
      {pick('budget', c.budget, c.budgets)}
      {pick('time', c.time, c.times)}
      {state === 'error' && <p role="alert" className="sp-full sp-error">{c.error}</p>}
      <button type="submit" disabled={state === 'sending'} className="dz-btn sp-full">{state === 'sending' ? c.sending : c.send}</button>
    </form>
  );
};

// Hizmet → denizde öne gelen ekran
const SHOW = {
  custom_design: { site: 1, pl: 0, phone: 1 }, booking: { site: 1, pl: 1, phone: 0 }, ecommerce: { site: 1, pl: 0, phone: 1 },
  ai_video: { film: 1, site: 0, phone: 0 }, social_media: { site: 0, phone: 1 }, other: { site: 1, pl: 2, phone: 0 },
};
// Seçilen hizmette öndeki ekran (köşedeki not buna göre "yaptığımız site" ya da "örnek görünüm" der)
const FRONT = { custom_design: 'site', booking: 'booking', ecommerce: 'site', social_media: 'phone', other: 'panel' };

// İletişim: solda form, sağda yazdıkça değişen ekran. Sahne: scene.js → stage('contact')
const ContactPage = () => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const c = copy[locale].contact;
  const [seen, setSeen] = useState({ biz: '', service: 'custom_design' });
  const [sea, setSea] = useState(null);
  const onChange = useCallback((v) => setSeen(v), []);
  const sector = seen.service === 'ecommerce' ? 'magaza' : 'otel';
  const shot = realOf(FRONT[seen.service], seen.biz, sector);
  useEffect(() => {
    const timer = setTimeout(() => sea?.setSite(sector, seen.biz), 90);
    return () => clearTimeout(timer);
  }, [sea, seen.biz, sector]);
  const live = (out, engine, slim) => {
    if (out.site <= 0) return;
    const on = out.site; Object.entries(SHOW[seen.service] || SHOW.custom_design).forEach(([k, v]) => { out[k] = k === 'pl' ? v : v * on; });
    if (seen.service === 'social_media') out.sx -= (2.2 / out.vw) * on;
    if (out.film && !slim) { out.vw *= 1 + 0.75 * on; out.vh *= 1 + 0.75 * on; }
  };
  return (
    <>
      <Seo title={t('contact.seoTitle')} desc={t('contact.seoDesc')} />
      <SeaStage id="contact" live={live} onEngine={setSea}>
        {() => (
          <>
            <section data-act="form" data-veil="wash" data-peek="" className="dz-act dz-flow sp-beside sp-ask">
              <h1>{c.title}</h1>
              <p className="dz-lead">{c.lead} {c.see}</p>
              <Form c={c} locale={locale} onChange={onChange} />
              <div className="dz-row">
                <a href={PHONE_HREF} className="dz-link dz-tel"><Phone size={19} aria-hidden /> {PHONE}</a>
                <a href={`mailto:${EMAIL}`} className="dz-link"><Mail size={19} aria-hidden /> {EMAIL}</a>
              </div>
              <p className="dz-note">{shot ? ((shot.system && homeCopy[locale].system) || homeCopy[locale].shot).replace('{name}', shot.name) : homeCopy[locale].sample}</p>
            </section>
            <section data-act="sirket" data-veil="wash" className="dz-act dz-flow sp-short sp-side">
              <h2>{c.company}</h2>
              <ul className="sp-rows" style={{ marginTop: '2rem' }}>
                <li><strong>{c.legal.t}</strong><p>FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK</p></li>
                <li><strong>{c.legal.a}</strong><p>Pınarlı Mah. 24096 Sk. No: 19 A, Aksu / Antalya</p></li>
                <li><strong>{c.legal.v}</strong><p>9080295761</p></li>
              </ul>
            </section>
          </>
        )}
      </SeaStage>
    </>
  );
};

export default ContactPage;
