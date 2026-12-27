import { EXTRA_PRICES, LANG_PRICE, getBasePrice, getTier } from './webPricing.js';

// Sipariş başına değişiklik hakkı (sipariş sayfası ve sipariş listeleri ortak kullanır)
export const MAX_REVISIONS = 5;

// Ödemesi alınmamış sipariş (bkz. backend paymentController → PAYABLE_STATUSES)
export const isUnpaid = (o) => o?.status === 'pending' || o?.status === 'failed';

// Siparişin türü: teklifle gelen işte türü teklif belirler; hesaplayıcıdan gelen sipariş web sitesidir
export const kindOf = (o) => (['film', 'custom'].includes(o?.order_details?.kind) ? o.order_details.kind : 'site');

// Ödemesi tamamlanmamış siparişi yeniden ödemeye götüren yol. Yeni sipariş açılmaz, aynı sipariş ödenir (retryOrderId).
// Hesaplayıcı siparişinde sepet siparişin kendisinden kurulur; toplam, siparişte yazan (karttan çekilecek) tutardır.
export const retryOf = (o) => {
  const d = o?.order_details || {};
  // retryAmount: ödeme sayfası, gösterdiği tutar siparişteki tutarla aynıysa bu siparişi öder (teklif tutarı sonradan değişmiş olabilir)
  const again = { retryOrderId: o?.id, retryAmount: Number(o?.amount) || 0 };
  if (d.proposal_id) return { to: `/checkout/proposal/${d.proposal_id}`, state: again };
  if (o?.template_id) return { to: `/checkout/${o.template_id}`, state: again };
  if (d.source !== 'projects' || !d.pages) return null;
  const pages = Math.max(1, Number(d.pages) || 1);
  const langCount = Math.max(2, Number(d.langCount) || 2);
  const extras = Array.isArray(d.extras) ? d.extras : [];
  const extTotal = extras.reduce((sum, k) => sum + (k === 'multilang' ? (langCount - 1) * LANG_PRICE : EXTRA_PRICES[k] || 0), 0);
  const total = Number(o.amount) || getBasePrice(pages) + extTotal;
  const monthly = Number(o.monthly_fee) || 0;
  return {
    to: '/order',
    state: { source: 'projects', tier: getTier(pages), pages, langCount, extras, extTotal, base: total - extTotal, total, maintenance: monthly > 0, monthly, ...again },
  };
};

// Müşterinin sayfasında ve yönetim panelinde aynı sipariş numarası görünür
export const orderNo = (o) => String(o.id).split('-')[0].toUpperCase();

// Tahsil edilen tutar varsa o yazılır. Ödenmemiş Türkçe sipariş sabit ₺ ile, diğerleri $ liste fiyatıyla.
// list: hooks/useTemplates.js → usePriceFormatter
export const amountOf = (o, list) => {
  if (Number(o.paid_amount) > 0) {
    const sign = o.paid_currency === 'USD' ? '$' : '₺';
    return `${sign}${Number(o.paid_amount).toLocaleString(sign === '$' ? 'en-US' : 'tr-TR')}`;
  }
  const open = o.status === 'pending' || o.status === 'failed';
  return o.amount ? list(open && o.lang === 'tr' ? 'tr' : 'en')(o.amount) : '';
};
