import { useEffect, useRef } from 'react';
import { REEL } from './media';

/* eslint-disable react/prop-types */

// Açılış kesiti: villa ve ürün filmlerinden sessiz bir döngü, başlığın arkasında oynar.
// - autoPlay özniteliği yok: hareketi azalt tercihi açıksa hiç oynamaz, poster kalır.
// - Ekrandan çıkınca durur (pil ve veri harcamasın), geri gelince sürer.
// - Sessizdir ve denetimi yoktur; sesli izleme aşağıdaki oynatıcıdadır.
const Showreel = ({ label, className = '' }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      poster={REEL.poster}
      width={1280}
      height={720}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
    >
      <source src={REEL.src} type="video/mp4" />
    </video>
  );
};

export default Showreel;
