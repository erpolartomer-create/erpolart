import { useTranslation } from 'react-i18next';
import LegalDoc from './LegalDoc';

const SEO_DESC = { tr: 'ErpolArt mesafeli satış sözleşmesi: hizmet satın alımlarına ilişkin yasal koşullar ve tarafların hakları.', en: 'ErpolArt distance selling agreement: the legal terms and the rights of both parties for service purchases.', de: 'Fernabsatzvertrag von ErpolArt: rechtliche Bedingungen und Rechte beider Parteien beim Kauf von Leistungen.' };

const DistanceSellingPage = () => {
  const { t, i18n } = useTranslation();
  return (
    <LegalDoc title={t('legal.distanceSelling.title')} updated={t('legal.distanceSelling.lastUpdate')} desc={SEO_DESC[i18n.language] || SEO_DESC.tr}>
        <section>
          <h2>{t('legal.distanceSelling.article1')}</h2>
          
          <div>
            <h3>{t('legal.distanceSelling.seller')}</h3>
            <ul>
              <li><strong>{t('legal.preInfo.sellerName').split(':')[0]}:</strong> {t('legal.preInfo.sellerName').split(':')[1]}</li>
              <li><strong>{t('legal.preInfo.sellerAddress').split(':')[0]}:</strong> {t('legal.preInfo.sellerAddress').split(':')[1]}</li>
              <li><strong>Vergi Kimlik Numarası:</strong> 9080295761</li>
              <li><strong>{t('legal.preInfo.sellerPhone').split(':')[0]}:</strong> {t('legal.preInfo.sellerPhone').split(':')[1]}</li>
              <li><strong>{t('legal.preInfo.sellerEmail').split(':')[0]}:</strong> {t('legal.preInfo.sellerEmail').split(':')[1]}</li>
            </ul>
          </div>

          <div>
            <h3>{t('legal.distanceSelling.buyer')}</h3>
            <p>{t('legal.distanceSelling.buyerDesc')}</p>
          </div>
        </section>

        <section>
          <h2>{t('legal.distanceSelling.article2')}</h2>
          <p>{t('legal.distanceSelling.subjectDesc')}</p>
        </section>

        <section>
          <h2>{t('legal.distanceSelling.article3')}</h2>
          <p>{t('legal.distanceSelling.servicesIntro')}</p>
          <ul>
            <li>{t('legal.preInfo.s1')}</li>
            <li>{t('legal.preInfo.s2')}</li>
            <li>{t('legal.preInfo.s3')}</li>
            <li>{t('legal.preInfo.s4')}</li>
            <li>{t('legal.preInfo.s5')}</li>
          </ul>
          <p>{t('legal.distanceSelling.servicesOutro')}</p>
        </section>

        <section>
          <h2>{t('legal.distanceSelling.article4')}</h2>
          <p>{t('legal.distanceSelling.withdrawalDesc1')}</p>
          <p>{t('legal.distanceSelling.withdrawalDesc2')}</p>
        </section>

        <section>
          <h2>{t('legal.distanceSelling.article5')}</h2>
          <p>{t('legal.distanceSelling.subIntro')}</p>
          <ul>
            <li>{t('legal.distanceSelling.sb1')}</li>
            <li>{t('legal.distanceSelling.sb2')}</li>
            <li>{t('legal.distanceSelling.sb3')}</li>
            <li>{t('legal.distanceSelling.sb4')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.distanceSelling.article6')}</h2>
          <ul>
            <li>{t('legal.distanceSelling.gp1')}</li>
            <li>{t('legal.distanceSelling.gp2')}</li>
            <li>{t('legal.distanceSelling.gp3')}</li>
            <li>{t('legal.distanceSelling.gp4')}</li>
            <li>{t('legal.distanceSelling.gp5')}</li>
          </ul>
        </section>

        <section>
          <h2>{t('legal.distanceSelling.article7')}</h2>
          <p>{t('legal.distanceSelling.jurisdictionText')}</p>
        </section>

        <section>
          <p>{t('legal.distanceSelling.seller')}: FİDAN ÜNAL ERPOLAT - ERPOLART MİMARLIK</p>
          <p>{t('legal.preInfo.sellerAddress').split(':')[0]}: Pınarlı Mah. 24096 Sk. Kapı No: 19 A Aksu / ANTALYA</p>
          <p>{t('legal.preInfo.sellerPhone').split(':')[0]}: +90 530 944 07 01 | {t('legal.preInfo.sellerEmail').split(':')[0]}: hello@erpolart.com</p>
        </section>
    </LegalDoc>
  );
};

export default DistanceSellingPage;
