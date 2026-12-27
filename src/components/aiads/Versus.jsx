import { useTranslation } from 'react-i18next';

// Klasik çekim ↔ yapay zekâ filmi. Klasik sütunda rakam verilmez (genel durumu anlatır);
// diğer sütundaki rakamlar paketlerle (site.js → aiVideo.packages) aynıdır.
// Alttaki not, klasik çekimin daha doğru olduğu durumu açıkça söyler.
const Versus = () => {
  const { t } = useTranslation();
  const rows = t('aiAds.versus.rows', { returnObjects: true });
  return (
    <>
      <table className="sp-table sp-vs">
        <thead><tr><th scope="col">{t('aiAds.versus.topic')}</th><th scope="col">{t('aiAds.versus.classic')}</th><th scope="col">{t('aiAds.versus.ai')}</th></tr></thead>
        <tbody>
          {(Array.isArray(rows) ? rows : []).map((r) => (
            <tr key={r.topic}><th scope="row">{r.topic}</th><td><b>{t('aiAds.versus.classic')}</b>{r.classic}</td><td><b>{t('aiAds.versus.ai')}</b>{r.ai}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="sp-fine"><strong>{t('aiAds.versus.honestLabel')}.</strong> {t('aiAds.versus.honest')}</p>
    </>
  );
};

export default Versus;
