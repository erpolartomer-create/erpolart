import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import copy from '../locales/seaAccount';

const PaymentResultPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();

  useEffect(() => {
    const status  = params.get('status');
    const rawId   = params.get('orderId') || '';
    const orderId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(rawId) ? rawId : null;

    const target = status === 'success' && orderId
      ? `/order-success/${orderId}?odeme=1`
      : '/order-cancel';

    if (window.top !== window.self) {
      // PayTR iframe içinden üst pencereyi yönlendir
      window.top.location.href = target;
    } else {
      navigate(target, { replace: true });
    }
  }, []);

  return <div className="sp-mine" role="status"><p className="dz-lead">{(copy[i18n.language] || copy.tr).wait}</p></div>;
};

export default PaymentResultPage;
