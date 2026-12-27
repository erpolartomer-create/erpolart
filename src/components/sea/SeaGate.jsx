import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import SeaShell from './SeaShell';
import SeaScene from './SeaScene';

/* eslint-disable react/prop-types */

// Giriş ve şifre sayfalarının çerçevesi: deniz, denizde marka, tek panel.
// bare: yönetici girişi. Sitenin menüsü yoktur; üstte yalnızca logo ve siteye dönüş durur.
// scene: scene.js → SCENES anahtarı · aside: denizin üstünde, panelin dışında duran ek (saat gibi)
const SeaGate = ({ title, children, scene = 'gate', bare = false, aside = null }) => {
  const frame = (
    <>
      <Helmet>
        <title>{`${title} | ErpolArt`}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <section className={`sp-hero sp-gate${bare ? ' sp-watch' : ''}`}>
        <SeaScene page={scene} />
        {aside}
        <div className="sp-panel">{children}</div>
      </section>
    </>
  );
  if (!bare) return <SeaShell foot={false}>{frame}</SeaShell>;
  return (
    <div className="dz dz-page">
      <header className="sp-helm">
        <Link to="/" aria-label="ErpolArt ana sayfa"><img src="/logo-beyaz.png" alt="ErpolArt" width="110" height="34" /></Link>
        <Link to="/" className="dz-link">Siteye dön</Link>
      </header>
      <main>{frame}</main>
    </div>
  );
};

export default SeaGate;
