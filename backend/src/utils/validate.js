// İstekle gelen metin alanları için ortak denetimler (form, sipariş, veritabanı ara katmanı).

// Tek satırlık kısa metin: metin değilse boş sayılır, kırpılır ve boyu sınırlanır.
export const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// E-posta biçimi. Boy sınırı desenden ÖNCE gelir: bu desen çok uzun bir girdide karesel süre harcar
// (200 KB'lik tek istek sunucuyu bir dakikadan uzun kilitleyebiliyordu); 254 karakterde süresi ölçülemez.
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (v) => typeof v === 'string' && v.length <= 254 && EMAIL_RX.test(v);
