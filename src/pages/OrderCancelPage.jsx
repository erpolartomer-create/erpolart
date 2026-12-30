import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { PHONE, PHONE_HREF } from '../data/contact';
import copy from '../locales/seaAccount';
import { LAST_CHECKOUT, keptPath } from '../lib/keep';

const OrderCancelPage = () => {
  const { i18n } = useTranslation();
  const c = copy[i18n.language] || copy.tr;
  // Müşteri az önce ödemeyi denediği sayfaya döner (seçimi kayıtlıdır); kayıt yoksa hesaplayıcıya gider
  // PayTR'nin müşteriye gösterilmek üzere gönderdiği neden (ör. "Kart limiti yetersiz"); düz yazı olarak basılır
  const why = (useSearchParams()[0].get('neden') || '').slice(0, 200);
  const back = keptPath(LAST_CHECKOUT) || '/projects#fiyat';
  return (
    <div className="sp-mine">
      <Helmet>
        <title>{`${c.cancel} | ErpolArt`}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <h1>{c.cancel}</h1>
      <p className="dz-lead">{c.cancelText}</p>
      {why && <p className="sp-stop" role="status">{why}</p>}
      <div className="dz-row">
        <Link to={back} className="dz-btn">{c.retry}</Link>
        <Link to="/contact" className="dz-link">{c.write}</Link>
        <a href={PHONE_HREF} className="dz-link dz-tel"><Phone size={18} aria-hidden /> {PHONE}</a>
      </div>
    </div>
  );
};

export default OrderCancelPage;
