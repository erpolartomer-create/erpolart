import { getBasePrice, EXTRA_PRICES } from './webPricing.js';

// Anasayfa ve footer'da görünen iletişim bilgileri (Layout.jsx'teki şema ile aynı)
export const PHONE = '+90 530 944 07 01';
export const PHONE_HREF = 'tel:+905309440701';
export const EMAIL = 'hello@erpolart.com';

// Başlangıç fiyatı örnekleri (USD): webPricing.js'ten hesaplanır.
//   site: tek sayfa · booking: üç sayfa + rezervasyon sistemi · film: 15 saniyelik reklam filmi (₺5.000)
export const START_USD = { site: getBasePrice(1), booking: getBasePrice(3) + EXTRA_PRICES.reservation, film: 100 };
