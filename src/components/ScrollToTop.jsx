import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Sayfa değişince hemen en üstten başlar; adres bir bölümü gösteriyorsa (#fiyat) doğrudan o bölüme konur.
// Geri / İleri ile dönülen sayfa bırakıldığı yerde açılır.
// (Önceden yeni sayfa, önceki sayfanın kaydırma yerinde açılıp bütün sahnelerin içinden yukarı kayıyordu;
//  Geri tuşu da ziyaretçiyi uzun sayfanın en başına atıyordu.)
const STORE = 'erp:kaydirma';
const hasWindow = typeof window !== 'undefined';
const useIsoLayoutEffect = hasWindow ? useLayoutEffect : useEffect;

// Geçmişteki her kayıt için son kaydırma yeri. Sekme açık kaldıkça durur (dil değişimi ve yenileme de dahil).
const pos = new Map((() => {
  if (!hasWindow) return [];
  try { const v = JSON.parse(window.sessionStorage.getItem(STORE)); return Array.isArray(v) ? v : []; } catch { return []; }
})());
const persist = () => {
  try { window.sessionStorage.setItem(STORE, JSON.stringify([...pos].slice(-60))); } catch { /* kayıt tutulamıyorsa sayfa baştan açılır */ }
};
// Belge Geri/İleri ya da yenilemeyle mi yüklendi? Yeni gelen ziyaretçi her zaman baştan başlar.
const returning = () => {
  try { return ['back_forward', 'reload'].includes(performance.getEntriesByType('navigation')[0]?.type); } catch { return false; }
};
const jump = (top) => window.scrollTo({ top, left: 0, behavior: 'instant' });

const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const last = useRef(null); const cur = useRef(''); const timer = useRef(0);

  useEffect(() => {
    // Yeri tarayıcı değil bu bileşen geri koyar: tarayıcı, sayfa daha çizilmeden denediği için tutturamıyordu
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    // Yer her kaydırma olayında okunmaz (okumak, sayfa düzenini o anda hesaplatır): kaydırma durunca
    // ve sayfadan ayrılmadan hemen önce (bağlantıya basılınca, Geri/İleri'de, sekme kapanırken) okunur.
    let wait = 0;
    const save = () => { clearTimeout(wait); wait = 0; if (cur.current) pos.set(cur.current, Math.round(window.scrollY)); };
    const onScroll = () => { clearTimeout(wait); wait = setTimeout(save, 160); };
    const leave = () => { save(); persist(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', save, true);
    window.addEventListener('popstate', save);
    window.addEventListener('pagehide', leave);
    return () => {
      window.removeEventListener('scroll', onScroll); document.removeEventListener('click', save, true);
      window.removeEventListener('popstate', save); window.removeEventListener('pagehide', leave);
      clearTimeout(wait); clearTimeout(timer.current); last.current = null;
    };
  }, []);

  useIsoLayoutEffect(() => {
    const prev = last.current; last.current = { pathname, hash };
    const id = `${key}|${window.location.pathname}${hash}`; cur.current = id;
    const pathChanged = !prev || prev.pathname !== pathname;
    const hashChanged = Boolean(prev) && prev.hash !== hash;

    // Geri / İleri: sayfa bırakıldığı yerde açılır. İçerik sonradan uzuyorsa kısa süre yeniden denenir.
    if (type === 'POP' && (pathChanged || !hashChanged) && (prev || returning())) {
      const saved = pos.get(id);
      if (saved != null) {
        clearTimeout(timer.current);
        let tries = 0; let set = -1;
        const back = () => {
          if (set >= 0 && Math.abs(window.scrollY - set) > 2) return; // ziyaretçi kendi kaydırdı
          jump(saved); set = window.scrollY;
          if (Math.abs(set - saved) > 2 && (tries += 1) < 30) timer.current = setTimeout(back, 100);
        };
        back();
        return;
      }
    }
    if (!pathChanged && !hashChanged) return; // yalnızca sorgu değişti (panel süzgeçleri): sayfa yerinde kalır
    clearTimeout(timer.current);
    persist();

    if (!hash) {
      // Yeni sayfa anında baştan başlar; aynı sayfada bölüm adresi kalktıysa tarayıcının kaydırma biçimiyle çıkar
      if (pathChanged) jump(0); else window.scrollTo(0, 0);
      return;
    }
    let target = hash.slice(1);
    try { target = decodeURIComponent(target); } catch { /* olduğu gibi kalır */ }
    if (pathChanged) jump(0);
    let tries = 0;
    const go = () => {
      const el = document.getElementById(target);
      // Sayfalar sonradan yüklendiği için bölüm hemen bulunamayabilir: görünene kadar kısa süre beklenir
      if (!el) { if ((tries += 1) < 40) timer.current = setTimeout(go, 100); return; }
      if (!pathChanged) { el.scrollIntoView({ behavior: 'auto' }); return; } // aynı sayfada: yumuşak (CSS)
      // Başka sayfadan gelindi: doğrudan bölüme konur. Sahne ve yazı tipleri yerleşince bölüm biraz kayabilir;
      // ziyaretçi dokunmadıysa iki kez daha düzeltilir.
      let at = -1; let n = 0;
      const place = () => {
        if (at >= 0 && Math.abs(window.scrollY - at) > 2) return;
        document.getElementById(target)?.scrollIntoView({ behavior: 'instant' }); at = window.scrollY;
        if ((n += 1) < 3) timer.current = setTimeout(place, n === 1 ? 60 : 600);
      };
      place();
    };
    if (pathChanged) go(); else timer.current = setTimeout(go, 0);
  }, [pathname, hash, key]);

  return null;
};

export default ScrollToTop;
