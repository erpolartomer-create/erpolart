import { useTranslation } from 'react-i18next';
import LegalDoc from './LegalDoc';

const SEO_DESC = { tr: 'ErpolArt iptal ve iade koşulları: hizmet iptali ve geri ödeme nasıl işler, hangi durumda ne iade edilir.', en: 'ErpolArt cancellation and refund policy: how to cancel a service and how refunds are handled.', de: 'Stornierung und Rückerstattung bei ErpolArt: wie Sie eine Leistung stornieren und wie Rückzahlungen ablaufen.' };

const RefundPolicyPage = () => {
  const { t, i18n } = useTranslation();
  return (
    <LegalDoc title={t('legal.refund.title')} updated={t('legal.refund.lastUpdate')} desc={SEO_DESC[i18n.language] || SEO_DESC.tr}>
        <section>
          <h2>{t('legal.refund.article1')}</h2>
          <p>{t('legal.refund.a1P1')}</p>
          <p>{t('legal.refund.a1P2')}</p>
        </section>

        <section>
          <h2>{t('legal.refund.article2')}</h2>
          <p>{t('legal.refund.a2Desc')}</p>
          <ul>
            <li>{t('legal.refund.a2Li1')}</li>
            <li>{t('legal.refund.a2Li2')}</li>
            <li>{t('legal.refund.a2Li3')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.refund.article3')}</h2>
          <p>{t('legal.refund.a3Desc')}</p>
          <ul>
            <li>{t('legal.refund.a3Li1')}</li>
            <li>{t('legal.refund.a3Li2')}</li>
          </ul>
          <p>{t('legal.refund.a3Outro')}</p>
        </section>

        <section>
          <h2>{t('legal.refund.article4')}</h2>
          <p>{t('legal.refund.a4Desc')}</p>
        </section>

        <section>
          <p>FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK</p>
        </section>
    </LegalDoc>
  );
};

export default RefundPolicyPage;
