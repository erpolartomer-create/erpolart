import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/authStore';
import { supabase } from '../lib/supabase';
import OrderRows, { NoOrders } from '../components/sea/OrderRows';
import copy from '../locales/seaAccount';

const CustomerDashboard = () => {
  const { i18n } = useTranslation();
  const c = copy[i18n.language] || copy.tr;
  const { user } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user?.email) return;
    try {
      const orFilter = user?.id
        ? `email.eq.${user.email},user_id.eq.${user.id}`
        : `email.eq.${user.email}`;
      const { data, error } = await supabase
        .from('orders')
        .select('*, templates:template_id(name)')
        .or(orFilter)
        .eq('project_code', 'erpolart')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
      setFailed(false);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [user?.email, user?.id]);

  // İlk yükleme
  useEffect(() => { fetchData(); }, [fetchData]);

  // Otomatik tazeleme: panelde aşama değişince ya da ödeme onaylanınca müşteri sayfayı yenilemeden görür.
  // Sekmeye dönünce ve açık dururken dakikada bir sorulur (istek sınırını zorlamadan). Siparişler sunucu
  // üzerinden okunduğu için tarayıcıdan veritabanı dinlenmez.
  useEffect(() => {
    if (!user?.email) return undefined;
    const refresh = () => { if (document.visibilityState === 'visible') fetchData(); };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    const interval = setInterval(refresh, 60000);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
      clearInterval(interval);
    };
  }, [fetchData, user?.email]);

  const name = (user?.user_metadata?.full_name || user?.name || user?.email?.split('@')[0] || '').split(' ')[0];

  return (
    <div className="sp-mine">
      <Helmet>
        <title>{`${c.orders} | ErpolArt`}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <h1>{c.hello.replace('{name}', name)}</h1>
      <p className="dz-lead">{c.lead} {orders.length > 0 && c.allLead}</p>

      <section>
        <h2>{c.orders}</h2>
        {loading && <p role="status">{c.loading}</p>}
        {!loading && failed && !orders.length && (
          <div role="alert"><p className="sp-error">{c.failed}</p><button type="button" className="dz-link" onClick={fetchData}>{c.again}</button></div>
        )}
        {!loading && !failed && !orders.length && <NoOrders c={c} />}
        {orders.length > 0 && <OrderRows orders={orders} c={c} rights />}
      </section>

      <section>
        <h2>{c.links}</h2>
        <ul className="sp-rows">
          <li><h3><Link to="/account" className="dz-link">{c.settings}</Link></h3><p>{c.settingsText}</p></li>
          <li><h3><Link to="/contact" className="dz-link">{c.help}</Link></h3><p>{c.helpText}</p></li>
        </ul>
      </section>
    </div>
  );
};

export default CustomerDashboard;
