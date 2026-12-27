import { useTranslation } from 'react-i18next';
import LegalDoc from './LegalDoc';

const SEO_DESC = { tr: 'ErpolArt KVKK aydınlatma metni: 6698 sayılı Kanun kapsamında hangi kişisel verilerin, neden ve nasıl işlendiği.', en: 'How ErpolArt processes personal data under Turkish data protection law No. 6698 (KVKK), and the rights you have.', de: 'Wie ErpolArt personenbezogene Daten nach dem türkischen Datenschutzgesetz Nr. 6698 (KVKK) verarbeitet und welche Rechte Sie haben.' };

const KvkkPage = () => {
  const { t, i18n } = useTranslation();
  return (
    <LegalDoc title={t('legal.kvkk.title')} updated={t('legal.kvkk.lastUpdate')} desc={SEO_DESC[i18n.language] || SEO_DESC.tr}>
        <section>
          <h2>{t('legal.kvkk.controller')}</h2>
          <ul>
            <li><strong>{t('legal.preInfo.sellerName').split(':')[0]}:</strong> {t('legal.preInfo.sellerName').split(':')[1]}</li>
            <li><strong>{t('legal.preInfo.sellerAddress').split(':')[0]}:</strong> {t('legal.preInfo.sellerAddress').split(':')[1]}</li>
            <li><strong>{t('legal.preInfo.sellerEmail').split(':')[0]}:</strong> {t('legal.preInfo.sellerEmail').split(':')[1]}</li>
            <li><strong>{t('legal.preInfo.sellerPhone').split(':')[0]}:</strong> {t('legal.preInfo.sellerPhone').split(':')[1]}</li>
          </ul>
        </section>

        <section>
          <p>{t('legal.kvkk.intro')}</p>
        </section>

        <section>
          <h2>{t('legal.kvkk.article1')}</h2>
          <p>{t('legal.kvkk.a1Desc')}</p>
          <ul>
            <li>{t('legal.kvkk.a1Li1')}</li>
            <li>{t('legal.kvkk.a1Li2')}</li>
            <li>{t('legal.kvkk.a1Li3')}</li>
            <li>{t('legal.kvkk.a1Li4')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.kvkk.article2')}</h2>
          <p>{t('legal.kvkk.a2Desc')}</p>
          <ul>
            <li>{t('legal.kvkk.a2Li1')}</li>
            <li>{t('legal.kvkk.a2Li2')}</li>
            <li>{t('legal.kvkk.a2Li3')}</li>
          </ul>
          <p>{t('legal.kvkk.a2Outro')}</p>
        </section>

        <section>
          <h2>{t('legal.kvkk.article3')}</h2>
          <p>{t('legal.kvkk.a3Desc1')}</p>
          <p>{t('legal.kvkk.a3Desc2')}</p>
          <ul>
            <li>{t('legal.kvkk.a3Li1')}</li>
            <li>{t('legal.kvkk.a3Li2')}</li>
            <li>{t('legal.kvkk.a3Li3')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.kvkk.article4')}</h2>
          <p>{t('legal.kvkk.a4Desc')}</p>
        </section>

        <section>
          <h2>{t('legal.kvkk.article5')}</h2>
          <p>{t('legal.kvkk.a5Desc')}</p>
          <ul>
            <li>{t('legal.kvkk.a5Li1')}</li>
            <li>{t('legal.kvkk.a5Li2')}</li>
            <li>{t('legal.kvkk.a5Li3')}</li>
            <li>{t('legal.kvkk.a5Li4')}</li>
            <li>{t('legal.kvkk.a5Li5')}</li>
            <li>{t('legal.kvkk.a5Li6')}</li>
            <li>{t('legal.kvkk.a5Li7')}</li>
            <li>{t('legal.kvkk.a5Li8')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.kvkk.article6')}</h2>
          <p>{t('legal.kvkk.a6Desc')}</p>
          <ul>
            <li><strong>{t('legal.preInfo.sellerEmail').split(':')[0]}:</strong> {t('legal.preInfo.sellerEmail').split(':')[1]}</li>
            <li><strong>Adres:</strong> Pınarlı Mah. 24096 Sk. Kapı No: 19 A Aksu / ANTALYA</li>
            <li><strong>{t('legal.preInfo.sellerPhone').split(':')[0]}:</strong> {t('legal.preInfo.sellerPhone').split(':')[1]}</li>
          </ul>
          <p>{t('legal.kvkk.a6Outro')}</p>
        </section>

        <section>
          <p>FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK</p>
          <p>Pınarlı Mah. 24096 Sk. Kapı No: 19 A Aksu / ANTALYA</p>
          <p>hello@erpolart.com | +90 530 944 07 01</p>
        </section>
    </LegalDoc>
  );
};

export default KvkkPage;
