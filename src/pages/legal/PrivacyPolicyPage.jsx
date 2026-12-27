import { useTranslation } from 'react-i18next';
import LegalDoc from './LegalDoc';

const SEO_DESC = { tr: 'ErpolArt gizlilik politikası: kişisel verilerinizin nasıl toplandığı, kullanıldığı ve korunduğu.', en: 'ErpolArt privacy policy: how your personal data is collected, used and protected on erpolart.com.', de: 'Datenschutzerklärung von ErpolArt: wie Ihre personenbezogenen Daten erhoben, genutzt und geschützt werden.' };

const PrivacyPolicyPage = () => {
  const { t, i18n } = useTranslation();
  return (
    <LegalDoc title={t('legal.privacy.title')} updated={t('legal.privacy.lastUpdate')} desc={SEO_DESC[i18n.language] || SEO_DESC.tr}>
        <section>
          <p>{t('legal.privacy.intro')}</p>
        </section>

        <section>
          <h2>{t('legal.privacy.article1')}</h2>
          <p>{t('legal.privacy.a1Desc')}</p>
          <ul>
            <li>{t('legal.privacy.a1Li1')}</li>
            <li>{t('legal.privacy.a1Li2')}</li>
            <li>{t('legal.privacy.a1Li3')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.privacy.article2')}</h2>
          <p>{t('legal.privacy.a2Desc')}</p>
          <ul>
            <li>{t('legal.privacy.a2Li1')}</li>
            <li>{t('legal.privacy.a2Li2')}</li>
            <li>{t('legal.privacy.a2Li3')}</li>
            <li>{t('legal.privacy.a2Li4')}</li>
            <li>{t('legal.privacy.a2Li5')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.privacy.article3')}</h2>
          <p>{t('legal.privacy.a3Desc')}</p>
          <ul>
            <li>{t('legal.privacy.a3Li1')}</li>
            <li>{t('legal.privacy.a3Li2')}</li>
            <li>{t('legal.privacy.a3Li3')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.privacy.article4')}</h2>
          <p>{t('legal.privacy.a4Desc')}</p>
        </section>

        <section>
          <h2>{t('legal.privacy.article5')}</h2>
          <p>{t('legal.privacy.a5Desc')}</p>
        </section>

        <section>
          <h2>{t('legal.privacy.article6')}</h2>
          <p>{t('legal.privacy.a6Desc')}</p>
        </section>

        <section>
          <h2>{t('legal.privacy.article7')}</h2>
          <p>{t('legal.privacy.a7Desc')}</p>
          <ul>
            <li><strong>{t('legal.preInfo.sellerEmail').split(':')[0]}:</strong> {t('legal.preInfo.sellerEmail').split(':')[1]}</li>
            <li><strong>{t('legal.preInfo.sellerPhone').split(':')[0]}:</strong> {t('legal.preInfo.sellerPhone').split(':')[1]}</li>
            <li><strong>{t('legal.preInfo.sellerAddress').split(':')[0]}:</strong> {t('legal.preInfo.sellerAddress').split(':')[1]}</li>
          </ul>
        </section>

        <section>
          <p>FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK</p>
        </section>
    </LegalDoc>
  );
};

export default PrivacyPolicyPage;
