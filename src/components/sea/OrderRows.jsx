import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { usePriceFormatter } from '../../hooks/useTemplates';
import { MAX_REVISIONS, amountOf, isUnpaid, orderNo } from '../../data/orders';

/* eslint-disable react/prop-types */

const OrderRows = ({ orders, c, rights = false }) => {
  const { i18n } = useTranslation();
  return (
    <ul className="sp-orders">
      {orders.map((o) => {
        const left = Math.max(0, MAX_REVISIONS - (o.edit_count || 0));
        return (
          <li key={o.id}>
            <div>
              <h3>{o.templates?.name || o.order_details?.project || c.project}</h3>
              <p>{o.created_at && new Date(o.created_at).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })} · {c.no} {orderNo(o)}</p>
              {/* Değişiklik hakkı ödemeden sonra başlar */}
              {rights && !isUnpaid(o) && <p>{left === 1 ? c.leftOne : left ? c.left.replace('{n}', left) : c.none}</p>}
            </div>
            <p className="sp-state" data-state={o.status}>{c.status[o.status] || c.status.processing}</p>
            <strong>{amountOf(o, usePriceFormatter)}</strong>
            <Link to={`/order-success/${o.id}`} className={isUnpaid(o) ? 'dz-btn' : 'dz-btn sp-ghost'}>{isUnpaid(o) ? c.order.pay : c.open} <ArrowRight size={18} aria-hidden /></Link>
          </li>
        );
      })}
    </ul>
  );
};

export const NoOrders = ({ c }) => (
  <div className="sp-none">
    <h3>{c.empty}</h3>
    <p>{c.emptyText}</p>
    <Link to="/projects#fiyat" className="dz-btn">{c.calc} <ArrowRight size={19} aria-hidden /></Link>
  </div>
);

export default OrderRows;
