import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { FILM } from './media';

/* eslint-disable react/prop-types */

// TANEN tanıtım filmi (15 sn, 16:9, sesli).
// - Her zaman sessiz başlar. Ekrandayken sessiz oynar, ekrandan çıkınca durur.
// - Hareket azaltma ya da veri tasarrufu açıksa kendiliğinden oynamaz; poster kalır.
// - Ziyaretçi durdurduysa ya da sesi açtıysa ekrana dönünce kendiliğinden başlamaz.
// - Dar ekranda 720p, geniş ekranda 1080p (<source media>); preload="metadata".
const BrandFilm = ({ className = '' }) => {
  const { t } = useTranslation();
  const ref = useRef(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    el.muted = true;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const saveData = navigator.connection?.saveData;
    if (reduced || saveData || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        if (!userPaused.current && el.muted && el.paused) el.play().catch(() => {});
      } else if (!el.paused) {
        el.pause();
      }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
    } else {
      userPaused.current = true;
      el.pause();
    }
  };

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
    if (!el.muted && el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
    }
  };

  // Video üstünde: temadan bağımsız marka renkleri (krem yazı, patlıcan zemin, bakır odak)
  const btn = 'inline-flex h-11 items-center justify-center rounded-full border border-(--tn-cream)/25 bg-(--tn-aubergine)/70 text-(--tn-cream) backdrop-blur-md transition-colors hover:bg-(--tn-cream) hover:text-(--tn-aubergine) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tn-copper) motion-reduce:transition-none';

  return (
    <div className={`relative aspect-video overflow-hidden rounded-xl bg-pure-black ${className}`}>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full cursor-pointer object-cover"
        poster={FILM.poster}
        width={1920}
        height={1080}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={t('aiAds.film.label')}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onClick={toggle}
      >
        {/* Önce 720p: `media` desteklemeyen eski tarayıcılar hafif dosyayı alır */}
        <source src={FILM.sd} type="video/mp4" media="(max-width: 767px)" />
        <source src={FILM.hd} type="video/mp4" />
      </video>

      {/* Duraklatılmışken ortada büyük oynat işareti (tıklama videoya geçer) */}
      {!playing && (
        <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex h-16 w-16 md:h-24 md:w-24 items-center justify-center rounded-full border border-(--tn-cream)/40 bg-(--tn-aubergine)/45 text-(--tn-cream) backdrop-blur-md">
            <Play size={28} fill="currentColor" className="ml-1" />
          </span>
        </span>
      )}

      <div className="absolute bottom-3 left-3 md:bottom-5 md:left-5 flex items-center gap-2">
        <button type="button" onClick={toggle} aria-label={playing ? t('aiAds.film.pause') : t('aiAds.film.play')} className={`${btn} w-11`}>
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
        </button>
        <button type="button" onClick={toggleSound} className={`${btn} gap-2 px-4 text-base font-semibold`}>
          {muted ? <VolumeX size={15} aria-hidden /> : <Volume2 size={15} aria-hidden />}
          {muted ? t('aiAds.film.soundOn') : t('aiAds.film.soundOff')}
        </button>
      </div>
    </div>
  );
};

export default BrandFilm;
