import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { ArrowRight, Check } from 'lucide-react';
import { usePriceFormatter } from '../hooks/useTemplates';
import { getTier } from '../data/webPricing';
import offerTexts from '../locales/offer';
import account from '../locales/seaAccount';

// Müşterinin teklif sayfası. Panelde hazırlanan tekliflerde işin türü yazılıdır (features.kind, bkz. data/offers.js)
// ve içerik ona göre gelir; türü yazılmamış eski teklifler ortak metinle görünür.
const readFeatures = (raw) => {
  let f = raw;
  if (typeof f === 'string') { try { f = JSON.parse(f); } catch { f = null; } }
  return f && typeof f === 'object' && !Array.isArray(f) ? f : {};
};

// Paket maddelerinden, teklifte ayrıca yazanlar çıkar: sayfa sayısı, teslim süresi, revizyon hakkı
const PAGES = /sayfa|pages|seiten/i;
const DAYS = /iş günü|business day|werktag/i;
const ROUNDS = /revizyon|revision/i;

const ProposalPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const price = usePriceFormatter(i18n.language);
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [revisionFailed, setRevisionFailed] = useState(false);
  const [revisionText, setRevisionText] = useState('');
  const [revisionSent, setRevisionSent] = useState(false);
  const [revisionLoading, setRevisionLoading] = useState(false);

  useEffect(() => {
    const fetchProposal = async () => {
      try {
        const { data, error } = await supabase
          .from('proposals')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        setProposal(data);
      } catch {
        setError(t('proposalPage.notFound'));
      } finally {
        setLoading(false);
      }
    };
    fetchProposal();
  }, [id]);

  if (loading) return <div className="sp-mine" role="status"><p className="dz-lead">{t('proposalPage.loading')}</p></div>;

  if (error || !proposal) {
    return (
      <div className="sp-mine">
        <h1>{error || t('proposalPage.notFound')}</h1>
        <div className="dz-row"><Link to="/" className="dz-btn">{t('proposalPage.returnHome')}</Link><Link to="/contact" className="dz-link">{t('proposalPage.questionLink')}</Link></div>
      </div>
    );
  }

  const p = (k) => t(`proposalPage.${k}`);
  const list = (k) => { const x = t(k, { returnObjects: true }); return Array.isArray(x) ? x : []; };
  const f = readFeatures(proposal.features);
  const o = offerTexts[i18n.language.slice(0, 2)] || offerTexts.tr;
  const kind = o.title[f.kind] ? f.kind : null;
  const { tech = [], modules = [], tier } = f;
  const rounds = kind ? f.revision_limit : f.revision_limit ?? 5;
  const isPlatinum = tier === 'Platinum';

  const oldTitle = proposal.project_name?.toLowerCase().includes('automation') ? 'auto' : 'saas';
  const langs = f.langCount > 1 ? o.langs.replace('{n}', f.langCount) : '';
  const items = Array.isArray(f.items) ? f.items : [];
  const work = {
    site: () => [
      f.pages === 1 ? o.pages[0] : o.pages[1].replace('{n}', f.pages),
      ...list(`projectsPage.pricing.${getTier(f.pages)}.features`)
        .filter((x) => !PAGES.test(x) && !(proposal.timeline && DAYS.test(x)) && !(rounds != null && ROUNDS.test(x))),
    ],
    film: () => list('aiVideo.packages.included'),
    custom: () => items,
  }[kind]?.() || [];
  const extras = (kind === 'site' && Array.isArray(f.extras) ? f.extras : [])
    .filter((k) => i18n.exists(`projectsPage.pricing.extras.${k}`))
    .map((k) => {
      const [name, text] = [t(`projectsPage.pricing.extras.${k}`), t(`projectsPage.pricing.extrasDesc.${k}`)];
      // Dil desteğinin ikinci cümlesi fiyat hesabını anlatır; teklifte fiyat zaten bellidir
      return k === 'multilang' ? [langs ? `${name}: ${langs}` : name, `${text.split('. ')[0]}.`] : [name, text];
    });
  const included = list('proposalPage.includedItems').map((x) => [x.title, x.desc.replace('{n}', rounds)]);
  const steps = kind ? o.steps[kind] : list('proposalPage.steps');
  const paidText = (account[i18n.language.slice(0, 2)] || account.tr).order.paidOffer;

  const ticks = (title, rows) => rows.length > 0 && (
    <section><h2>{title}</h2><ul className="sp-tick">{rows.map((x) => <li key={x}><Check size={19} aria-hidden />{x}</li>)}</ul></section>
  );
  const table = (title, rows) => rows.length > 0 && (
    <section><h2>{title}</h2><ul className="sp-rows">{rows.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ul></section>
  );

  const handleRevisionSubmit = async () => {
    if (!revisionText.trim()) return;
    setRevisionLoading(true);
    setRevisionFailed(false);
    try {
      // Gövde tek nesnedir: sunucu dizi gövdeyi kabul etmez (backend dbRoutes)
      const { error } = await supabase.from('leads').insert({
        name: proposal.lead_name,
        // Adressiz tekliflerde "No Email" yazar; sunucu adres olmayan metni kabul etmez
        email: proposal.lead_email?.includes('@') ? proposal.lead_email : null,
        service_type: 'revision_request',
        message: `[Teklif: ${proposal.project_name} | ID: ${id}]\n\n${revisionText}`,
        project_code: 'erpolart',
      });
      if (error) throw error;
      setRevisionSent(true);
      setRevisionText('');
    } catch {
      setRevisionFailed(true);
    } finally {
      setRevisionLoading(false);
    }
  };

  return (
    <div className="sp-mine">
      <Helmet>
        <title>{`${p('badge')} | ErpolArt`}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <h1>{kind ? o.title[kind] : `${p(`${oldTitle}Title`)} ${p(`${oldTitle}TitleAccent`)}`}</h1>
      <p className="dz-lead">{proposal.project_name}</p>

      <div className="sp-pay">
        <div>
          <section>
            <dl className="sp-facts">
              <div><dt>{p('clientLabel')}</dt><dd>{proposal.lead_name}</dd></div>
              <div><dt>{p('issued')}</dt><dd>{new Date(proposal.created_at).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
              {kind === 'film' && f.film && <div><dt>{o.scenes}</dt><dd>{t(`aiVideo.packages.items.${f.film}.scenes`)}</dd></div>}
              {tier && <div><dt>{t('checkout.tier')}</dt><dd>{isPlatinum ? p('tierPlatinum') : p('tierPremium')}</dd></div>}
              {tech.length > 0 && <div><dt>{p('techStack')}</dt><dd>{tech.join(', ')}</dd></div>}
              {proposal.notes && <div><dt>{p('notes')}</dt><dd>{proposal.notes}</dd></div>}
              <div className="sp-stacked"><dt>{p('investment')}</dt><dd>{price(proposal.amount)}</dd></div>
            </dl>
          </section>
          {f.note && <section><h2>{o.note}</h2><p style={{ whiteSpace: 'pre-line' }}>{f.note}</p></section>}
          {ticks(o.job, work)}
          {table(o.extras, extras)}
          {kind !== 'custom' && ticks(o.more, items)}
          {ticks(p('modules'), modules)}
          {!kind && table(p('included'), included)}
          <section>
            <h2>{p('nextSteps')}</h2>
            <ol className="sp-rows">{steps.map((s, i) => <li key={s.title}><h3>{i + 1}. {s.title}</h3><p>{s.desc}</p></li>)}</ol>
          </section>
          <section>
            <h2>{p('revisionTitle')}</h2>
            {revisionSent ? <p className="sp-note" role="status">{p('revisionSent')}</p> : (
              <div className="sp-form">
                <label className="sp-field sp-full">{p('revisionSubtitle')}<textarea rows={4} maxLength={3500} value={revisionText} onChange={(e) => setRevisionText(e.target.value)} placeholder={p('revisionPlaceholder')} /></label>
                {revisionFailed && <p className="sp-error sp-full" role="alert">{t('contact.errorMsg')}</p>}
                <button type="button" onClick={handleRevisionSubmit} disabled={revisionLoading || !revisionText.trim()} className="dz-btn sp-ghost sp-full">{p('revisionCta')}</button>
              </div>
            )}
          </section>
        </div>

        <aside className="sp-sum">
          <h3>{p('investment')}</h3>
          <div className="sp-total"><p>{price(proposal.amount)}</p><span>{p('fixedFee')}</span></div>
          <dl>
            {proposal.timeline && <div><dt>{p('timelineLabel')}</dt><dd>{proposal.timeline}</dd></div>}
            {rounds != null && <div><dt>{p('revisionsLabel')}</dt><dd>{rounds}</dd></div>}
          </dl>
          {/* Ödemesi alınmış teklif ikinci kez ödenmez (sunucu da reddeder) */}
          {proposal.paid ? <p className="sp-note" role="status"><Check size={18} aria-hidden /> {paidText}</p> : (
            <button type="button" onClick={() => navigate(`/checkout/proposal/${id}`)} className="dz-btn">{p('cta')} <ArrowRight size={19} aria-hidden /></button>
          )}
          <small>{!proposal.paid && `${p('secure')}. `}{p('questionLabel')} <Link to="/contact">{p('questionLink')}</Link></small>
        </aside>
      </div>
    </div>
  );
};

export default ProposalPage;
