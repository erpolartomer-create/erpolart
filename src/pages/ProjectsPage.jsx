import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import SeaStage from '../components/sea/SeaStage';
import { Seo, Ask, End, Steps, Beats, faqSchema } from '../components/sea/SeaParts';
import { WORKS } from '../components/sea/works';
import ProjectsPricing from '../components/projects/ProjectsPricing';
import GuideLinks from '../components/GuideLinks';
import copy from '../locales/seaPages';
import { guideUi } from '../data/guides';
import { priceRangeOffer } from '../data/webPricing';
import { absoluteUrl, LOCALES } from '../lib/locale';

const BASE = 'https://erpolart.com';

// Web siteleri: söz → yayındaki altı site (denizde, tek tek) → fiyat hesaplayıcı (her sayfa bir ekran) →
// eskizden yayına üç adım → büyük sistemler → sorular. Sahne: scene.js → stage('projects')
const ProjectsPage = () => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const c = copy[locale].projects;
  const [pick, setPick] = useState({ pages: 5, front: 'site' });
  const onChange = useCallback((v) => setPick(v), []);
  const list = (key) => { const v = t(key, { returnObjects: true }); return Array.isArray(v) ? v : []; };
  const title = t('projectsHub.seoTitle');
  const desc = t('projectsHub.seoDesc');
  const faq = list('projectsPage.faq.items');
  const steps = list('home.custom.steps'); const systems = list('home.custom.systems');

  // Hesaplayıcı görünürken filo seçilen sayfa kadardır; kalabalıklaştıkça kamera geri çekilir
  const live = (out, engine) => {
    if (out.pg <= 0) return;
    const k = 1 - out.pg * (1 - (0.6 + 0.4 * Math.min(1, pick.pages / 12)));
    out.vw *= k; out.vh *= k; out.pg *= pick.pages;
    engine?.front(pick.front);
  };

  return (
    <>
      <Seo title={title} desc={desc} schema={[
        { '@context': 'https://schema.org', '@type': 'Service', name: title, description: desc, url: absoluteUrl('/projects', locale), provider: { '@id': `${BASE}/#organization` }, serviceType: 'Custom web development', offers: priceRangeOffer(locale) },
        faqSchema(faq),
      ]} />
      <SeaStage id="projects" live={live}>
        {({ mode, beat }) => (
          <>
            <section data-act="ust" className="dz-act dz-hero" style={{ '--len': 1.3 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <h1>{c.title}</h1>
                  <p className="dz-lead">{c.lead}</p>
                  <div className="dz-row">
                    <a href="#fiyat" className="dz-btn">{c.calc} <ArrowDown size={19} aria-hidden /></a>
                    <Link to="/contact" className="dz-link">{c.tell}</Link>
                  </div>
                </div>
                {mode === 'off' && <img className="dz-still" src={`${WORKS[0].shot}-1440.webp`} alt={WORKS[0].name} />}
              </div>
            </section>

            <section data-act="isler" data-n="6" data-veil="low" id="referanslar" className="dz-act sp-base" style={{ '--len': 4.6 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <div>
                    <h2>{c.works}</h2>
                    <Steps id="isler" on={beat.isler} names={WORKS.map((w) => w.name)} />
                  </div>
                  <Beats on={beat.isler} items={WORKS.map((w) => ({
                    title: w.name, text: w.scope[locale],
                    more: <a href={w.url} target="_blank" rel="noopener" className="dz-btn" aria-label={`${w.name}: ${c.open}`}>{c.open} <ArrowUpRight size={19} aria-hidden /></a>,
                  }))} />
                </div>
              </div>
            </section>

            <section data-act="fiyat" data-veil="wash" data-peek="" id="fiyat" className="dz-act dz-flow sp-beside">
              <div className="sp-head"><h2>{c.price}</h2><p className="dz-lead">{t('projectsHub.pricing.text')}</p></div>
              <ProjectsPricing onChange={onChange} />
            </section>

            <section data-act="adimlar" data-n="3" data-veil="right" className="dz-act sp-right" style={{ '--len': 3 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <h2>{c.steps}</h2>
                  <Steps id="adimlar" on={beat.adimlar} names={steps.map((s) => s.title)} />
                  <Beats on={beat.adimlar} items={steps} />
                </div>
              </div>
            </section>

            <section data-act="sistemler" data-n="4" className="dz-act" style={{ '--len': 3.6 }}>
              <div className="dz-pin">
                <div className="dz-copy sp-tight">
                  <h2>{t('projectsHub.system.title')}</h2>
                  <Steps id="sistemler" on={beat.sistemler} names={systems.map((s) => s.title)} />
                  <Beats on={beat.sistemler} items={systems} />
                  <div className="dz-row"><Link to="/contact" className="dz-btn">{t('projectsHub.system.cta')}</Link></div>
                  <p className="sp-fine">{t('projectsHub.system.text')}</p>
                </div>
              </div>
            </section>

            <Ask title={t('projectsHub.faqTitle')} items={faq}>
              <nav aria-label={guideUi(locale).menu}>
                <h3>{guideUi(locale).menu}</h3>
                <GuideLinks linkClass="dz-link" />
              </nav>
            </Ask>

            <End title={c.endTitle} text={c.endText} cta={c.endCta} />
          </>
        )}
      </SeaStage>
    </>
  );
};

export default ProjectsPage;
