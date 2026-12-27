// Örnek kip: panel, gerçek kayıtlar yerine src/dev/adminSample.js'teki uydurma verilerle açılır.
// Yalnızca geliştirme sunucusunda vardır. Çağıran yerde "import.meta.env.DEV &&" yazılıdır; böylece
// yayın derlemesinde bu dallar ve örnek veriler pakete hiç girmez.
const KEY = 'adminOrnek';
export const sampleOn = () => localStorage.getItem(KEY) === '1';
export const openSample = () => { localStorage.setItem(KEY, '1'); window.location.href = '/admin'; };
export const closeSample = () => {
  Object.keys(localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => localStorage.removeItem(k));
  window.location.href = '/admin/login';
};
