import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone } from 'lucide-react';
import SeaStage from '../components/sea/SeaStage';
import { Seo, End, Steps, Beats } from '../components/sea/SeaParts';
import copy from '../locales/seaPages';
import homeCopy from '../locales/homeSea';
import { LOCALES } from '../lib/locale';
import { PHONE, PHONE_HREF, EMAIL } from '../data/contact';
import omer from '../assets/team/omer-erpolat.webp';

// Hakkımızda: denizde logo → neden böyle çalıştığımız → verdiğimiz dört söz (her birinin nesnesi) →
// kurucunun portresi (gece, kıvılcımlar çerçeveden taşar). Sahne: scene.js → stage('about')
// Kısa telefonda dikey portre üst çubuğun altından başlar
const live = (out, engine, slim) => { if (slim && window.innerHeight <= 760) out.sy -= 0.075 * out.po; };

const AboutPage = () => {
  const { t, i18n } = useTranslation();
  const locale = LOCALES.includes(i18n.language) ? i18n.language : 'tr';
  const c = copy[locale].about;
  return (
    <>
      <Seo title={t('aboutPage.seo.title')} desc={t('aboutPage.seo.description')} />
      <SeaStage id="about" portrait={omer} live={live}>
        {({ mode, beat }) => (
          <>
            <section data-act="ust" data-veil="low" className="dz-act sp-base" style={{ '--len': 1.35 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <h1>{c.title}</h1>
                  <div>
                    <p className="dz-lead">{c.lead}</p>
                    <div className="dz-row"><Link to="/contact" className="dz-btn">{c.cta}</Link><Link to="/projects" className="dz-link">{homeCopy[locale].bar.sites}</Link></div>
                  </div>
                </div>
              </div>
            </section>

            <section data-act="neden" data-n="2" className="dz-act" style={{ '--len': 2.4 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <h2>{c.whyTitle}</h2>
                  <div className="dz-beats sp-say">
                    {c.why.map((p, i) => (
                      <div key={p} data-on={(beat.neden || 0) === i}>
                        <p>{p}</p>
                        {i === 1 && <p className="sp-fine"><strong>{c.tools}.</strong> {c.toolsText}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section data-act="sozler" data-n="4" className="dz-act" style={{ '--len': 4 }}>
              <div className="dz-pin">
                <div className="dz-copy">
                  <h2>{c.rulesTitle}</h2>
                  <Steps id="sozler" on={beat.sozler} names={c.rules.map((r) => r.t)} />
                  <Beats on={beat.sozler} items={c.rules.map((r) => ({ title: r.t, text: r.d }))} />
                </div>
              </div>
            </section>

            <section data-act="kurucu" className="dz-act" style={{ '--len': 1.8 }}>
              <div className="dz-pin">
                <div className="dz-copy sp-by">
                  <h2>{c.founder}</h2>
                  <p>{c.founderText}</p>
                  <div className="dz-row">
                    <a href={PHONE_HREF} className="dz-btn dz-tel"><Phone size={19} aria-hidden /> {PHONE}</a>
                    <a href={`mailto:${EMAIL}`} className="dz-link"><Mail size={19} aria-hidden /> {EMAIL}</a>
                  </div>
                  <p className="dz-note">{c.portrait}</p>
                </div>
                <img className={mode === 'off' ? 'dz-still sp-face' : 'sr-only'} src={omer} alt={`Ömer Erpolat, ${c.role}`} width="1086" height="1500" loading="lazy" />
              </div>
            </section>

            <End title={c.endTitle} cta={c.endCta} />
          </>
        )}
      </SeaStage>
    </>
  );
};

export default AboutPage;
