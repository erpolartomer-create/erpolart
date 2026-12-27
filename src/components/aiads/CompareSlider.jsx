import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronsLeftRight } from 'lucide-react';
import { COMPARE } from './media';

/* eslint-disable react/prop-types */

const STEP = 2; // ok tuşu
const PAGE = 10; // Shift+ok, PageUp/PageDown
const clamp = (v) => Math.min(100, Math.max(0, v));

// Tailwind md kırılımıyla aynı: altında dikey 4:5 kare, üstünde yatay kare
const Shot = ({ kind, alt }) => (
  <picture>
    <source
      media="(max-width: 767px)"
      srcSet={COMPARE.srcSet(kind, 'mobile')}
      sizes="100vw"
      width={COMPARE.mobile.width}
      height={COMPARE.mobile.height}
    />
    <img
      src={COMPARE.src(kind, 'desktop', 1280)}
      srcSet={COMPARE.srcSet(kind, 'desktop')}
      sizes="(min-width: 1536px) 1440px, (min-width: 1024px) 88vw, 100vw"
      width={COMPARE.desktop.width}
      height={COMPARE.desktop.height}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      className="pointer-events-none block h-full w-full select-none object-cover"
    />
  </picture>
);

// Önce / sonra sürgüsü. Değer, soldaki "önce" görüntüsünün görünen yüzdesidir.
// - Fare: kutunun herhangi bir yerinden tıklayıp sürükleyin.
// - Dokunma: yatay hareket sürgüyü taşır, dikey hareket sayfayı kaydırır
//   (touch-action: pan-y); kısa dokunuş çizgiyi o noktaya getirir.
// - Klavye: tutamaç role="slider"; oklar ±2, Shift+ok ve PageUp/Down ±10, Home/End.
const CompareSlider = () => {
  const { t } = useTranslation();
  const hintId = useId();
  const boxRef = useRef(null);
  const handleRef = useRef(null);
  const drag = useRef({ active: false, pending: false, x: 0, y: 0 });
  const [value, setValue] = useState(79);
  const [active, setActive] = useState(false);

  const moveTo = (clientX) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r || !(r.width > 0)) return;
    setValue(clamp(Math.round(((clientX - r.left) / r.width) * 1000) / 10));
  };

  const begin = (e) => {
    drag.current = { ...drag.current, active: true, pending: false };
    setActive(true);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* yakalama desteklenmiyor */ }
    moveTo(e.clientX);
  };

  const end = () => {
    drag.current = { ...drag.current, active: false, pending: false };
    setActive(false);
  };

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') {
      if (e.button !== 0) return;
      e.preventDefault(); // metin seçimi ve görsel sürüklemesi başlamasın
      handleRef.current?.focus({ preventScroll: true });
      begin(e);
      return;
    }
    // Dokunma / kalem: yön belli olana kadar bekle
    drag.current = { active: false, pending: true, x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (d.active) { moveTo(e.clientX); return; }
    if (!d.pending) return;
    const dx = Math.abs(e.clientX - d.x);
    const dy = Math.abs(e.clientY - d.y);
    if (dx > 6 && dx > dy) begin(e);
    else if (dy > 10) drag.current = { ...d, pending: false };
  };

  const onPointerUp = (e) => {
    if (drag.current.pending) moveTo(e.clientX); // kısa dokunuş
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    end();
  };

  const onKeyDown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const step = e.shiftKey ? PAGE : STEP;
    let next;
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown': next = value - step; break;
      case 'ArrowRight':
      case 'ArrowUp': next = value + step; break;
      case 'PageDown': next = value - PAGE; break;
      case 'PageUp': next = value + PAGE; break;
      case 'Home': next = 0; break;
      case 'End': next = 100; break;
      default: return;
    }
    e.preventDefault();
    setValue(clamp(next));
  };

  const rounded = Math.round(value);
  // Görselin üstünde durduğu için temadan bağımsız marka renkleri (krem / patlıcan / bakır)
  const tag = 'pointer-events-none absolute top-3 md:top-5 rounded-full bg-(--tn-aubergine)/80 px-3 py-1.5 text-base font-semibold text-(--tn-cream)';

  return (
    <figure>
      <div
        ref={boxRef}
        className="relative aspect-[4/5] md:aspect-[1920/1086] cursor-ew-resize select-none overflow-hidden rounded-xl bg-surface touch-pan-y touch-pinch-zoom"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={end}
        // Dokunmada tarayıcı işaretçiyi önce iç katmana bağlar; o katmanın kaybı
        // kabarcıkla buraya gelir. Yalnızca kutunun kendi kaybı sürüklemeyi bitirir.
        onLostPointerCapture={(e) => { if (e.target === e.currentTarget) end(); }}
      >
        <div className="absolute inset-0">
          <Shot kind="after" alt={t('aiAds.compare.afterAlt')} />
        </div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}>
          <Shot kind="before" alt={t('aiAds.compare.beforeAlt')} />
        </div>

        <span aria-hidden className={`${tag} left-3 md:left-5`}>{t('aiAds.compare.before')}</span>
        <span aria-hidden className={`${tag} right-3 md:right-5`}>{t('aiAds.compare.after')}</span>

        <div
          ref={handleRef}
          role="slider"
          tabIndex={0}
          aria-label={t('aiAds.compare.slider')}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rounded}
          aria-valuetext={t('aiAds.compare.valueText', { value: rounded })}
          aria-describedby={hintId}
          onKeyDown={onKeyDown}
          className="group absolute inset-y-0 flex w-11 -translate-x-1/2 items-center justify-center outline-none"
          style={{ left: `${value}%` }}
        >
          <span aria-hidden className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-(--tn-cream) shadow-[0_0_14px_rgba(0,0,0,0.45)]" />
          <span
            aria-hidden
            className={`relative flex h-11 w-11 items-center justify-center rounded-full shadow-xl transition-[background-color,transform,box-shadow] duration-200 motion-reduce:transition-none group-focus-visible:ring-4 group-focus-visible:ring-(--tn-copper) ${
              active ? 'scale-110 bg-(--tn-copper) text-(--tn-aubergine)' : 'bg-(--tn-cream) text-(--tn-aubergine)'
            }`}
          >
            <ChevronsLeftRight size={18} />
          </span>
        </div>
      </div>
      <figcaption id={hintId} className="mt-4 text-base text-muted-text">
        {t('aiAds.compare.hint')}
      </figcaption>
    </figure>
  );
};

export default CompareSlider;
