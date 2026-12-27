// Yönetim panelindeki tarih ve saat yazımı
export const day = (d) => (d ? new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
const short = (d) => new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
export const clock = (d) => new Date(d || Date.now()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
// Bugünse yalnızca saat, değilse gün
const today = (d) => new Date(d).toDateString() === new Date().toDateString();
export const seen = (d) => (!d || today(d) ? clock(d) : short(d));
