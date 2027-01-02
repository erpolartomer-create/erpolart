import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, SkipForward, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SECTOR_FILMS, cut } from './media';

// Sektör filmleri: villa, otel, restoran, klinik, güzellik merkezi ve ürün markaları için
// reklam filmleri (22–60 saniye).
// - Üstte tam genişlikte perde, altında film şeridi (telefonda yana kayar), sonra künye ve çağrı.
// - Hiçbiri kendiliğinden oynamaz; ziyaretçi seçince sesli başlar (kullanıcı eylemi).
// - Film bitince perdede "tekrar izle" ve "sıradaki film" çıkar; kendiliğinden geçmez.
// - preload="none": seçilmeyen filmler indirilmez; kartlarda yalnızca poster görünür.
// - ctaTo: '#brief' (AI reklam sayfası) ya da '/ai-video#brief' (anasayfa).
// - Görüntü üstündeki yazılar tema ne olursa olsun açık kalır (text-pure-white).
// - Bu filmler kurgusal işletmeler için AI ile üretildi; sayfadaki not bunu söyler.
const clock = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

// eslint-disable-next-line react/prop-types
const SectorFilms = ({ ctaTo = '#brief' }) => {
  const { t } = useTranslation();
  const ref = useRef(null);
  const rail = useRef(null);
  const control = useRef(null);
  const [active, setActive] = useState(SECTOR_FILMS[0].id);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const at = Math.max(0, SECTOR_FILMS.findIndex((f) => f.id === active));
  const film = SECTOR_FILMS[at];
  const next = SECTOR_FILMS[(at + 1) % SECTOR_FILMS.length];
  const show = cut(film, typeof window !== 'undefined' && window.innerWidth < 900);
  const started = playing || time > 0;
  const item = (id, field) => t(`aiAds.sectors.items.${id}.${field}`);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  // Düğme oynatınca kaybolur; klavyedeki odak denetimlere geçer
  const start = () => {
    toggle();
    setPlaying(true);
    requestAnimationFrame(() => control.current?.focus({ preventScroll: true }));
  };

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  const seek = (e) => {
    const el = ref.current;
    const v = Number(e.target.value);
    setTime(v);
    setEnded(false);
    if (el) el.currentTime = v;
  };

  const fullscreen = () => {
    const el = ref.current;
    // iPhone'da yalnızca video öğesinin kendi tam ekranı var
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => {});
    else el?.webkitEnterFullscreen?.();
  };

  // Seçilen kartı şeridin ortasına getirir (sayfayı kaydırmaz)
  const center = (id) => {
    const card = rail.current?.querySelector(`[data-film="${id}"]`);
    if (!card) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.current.scrollTo({ left: card.offsetLeft - (rail.current.clientWidth - card.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  };

  // Aynı film seçildiyse oynat/durdur, başka film seçildiyse onu baştan oynat.
  const choose = (id) => {
    if (id === active) {
      toggle();
      return;
    }
    setActive(id);
    setPlaying(false);
    setEnded(false);
    setTime(0);
    center(id);
    // <video key> değiştiği için yeni öğe bir sonraki karede hazır olur.
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.muted = muted;
      el.play().catch(() => {});
    });
  };

  const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none';
  const round = `inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-pure-white transition-colors hover:bg-pure-white hover:text-pure-black ${focus}`;
  const pill = `inline-flex min-h-12 items-center justify-center gap-2.5 rounded-[10px] px-5 md:px-6 text-base font-bold transition-colors ${focus}`;
  const cta = 'dz-btn shrink-0';
  const ctaInner = <>{t('aiAds.sectors.cta')} <ArrowUpRight size={17} aria-hidden /></>;

  return (
    <div>
      {/* Perde */}
      <div className={`relative overflow-hidden rounded-xl bg-pure-black ${show.up ? 'mx-auto aspect-[9/16] max-h-[82svh]' : 'aspect-video lg:aspect-[2/1]'}`}>
        <video
          key={film.id}
          ref={ref}
          className="absolute inset-0 h-full w-full cursor-pointer object-cover"
          poster={show.poster}
          width={show.up ? 720 : 1280}
          height={show.up ? 1280 : 720}
          playsInline
          preload="none"
          aria-label={item(film.id, 'label')}
          onPlay={() => { setPlaying(true); setEnded(false); }}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setEnded(true); }}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          onClick={toggle}
        >
          <source src={show.src} type="video/mp4" />
        </video>

        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 md:h-40 bg-gradient-to-t from-black/75 to-transparent" />

        {/* İlk çağrı sol altta: karedeki yüzlerin üstünü kapatmaz */}
        {!started && (
          <button type="button" onClick={start} className={`${pill} absolute bottom-3 left-3 md:bottom-7 md:left-7 md:min-h-14 md:px-7 bg-pure-white text-pure-black hover:bg-white/85`}>
            <Play size={18} fill="currentColor" aria-hidden /> {t('aiAds.film.play')}
          </button>
        )}

        {ended && (
          <div className="absolute inset-0 flex flex-wrap content-center items-center justify-center gap-3 px-4 pb-10">
            <img src={next.poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span aria-hidden className="absolute inset-0 bg-black/55" />
            <button type="button" onClick={toggle} className={`${pill} relative border border-[#ffffff80] bg-black/40 text-pure-white hover:bg-black/70`}>
              <RotateCcw size={17} aria-hidden /> {t('aiAds.sectors.replay')}
            </button>
            <button type="button" onClick={() => choose(next.id)} className={`${pill} relative bg-pure-white text-pure-black hover:bg-white/85`}>
              <SkipForward size={17} aria-hidden /> {t('aiAds.sectors.next')}: {item(next.id, 'sector')}
            </button>
          </div>
        )}

        <span className="pointer-events-none absolute left-3 top-3 md:left-6 md:top-6 rounded-full bg-black/60 px-3.5 py-1.5 text-base font-semibold text-pure-white">
          {item(film.id, 'sector')} · {t('aiAds.sectors.meta', { s: film.seconds })}
        </span>

        {/* Denetimler */}
        {started && <div className="absolute inset-x-2 bottom-1.5 md:inset-x-5 md:bottom-4 flex items-center gap-1 md:gap-2">
          <button ref={control} type="button" onClick={toggle} aria-label={playing ? t('aiAds.film.pause') : t('aiAds.film.play')} className={round}>
            {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>
          <input
            type="range"
            min="0"
            max={film.seconds}
            step="0.1"
            value={Math.min(time, film.seconds)}
            onChange={seek}
            aria-label={t('aiAds.sectors.seek')}
            aria-valuetext={`${clock(time)} / ${clock(film.seconds)}`}
            className="film-seek min-w-0 flex-1"
            style={{ '--p': `${Math.min(100, (time / film.seconds) * 100)}%` }}
          />
          <span aria-hidden className="shrink-0 px-1.5 text-base font-semibold tabular-nums text-pure-white">{clock(time)}<span className="hidden sm:inline"> / {clock(film.seconds)}</span></span>
          <button type="button" onClick={toggleSound} aria-label={muted ? t('aiAds.film.soundOn') : t('aiAds.film.soundOff')} className={round}>
            {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
          <button type="button" onClick={fullscreen} aria-label={t('aiAds.sectors.fullscreen')} className={round}>
            <Maximize size={18} />
          </button>
        </div>}
      </div>

      {/* Film şeridi: telefonda ve tablette yana kayar, masaüstünde hepsi birden görünür */}
      <ul
        ref={rail}
        aria-label={t('aiAds.sectors.list')}
        className="relative mx-[calc(var(--pad)*-1)] mt-3 flex snap-x scroll-px-(--pad) gap-2.5 overflow-x-auto px-(--pad) py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-4 lg:mx-0 lg:grid lg:grid-cols-9 lg:gap-3 lg:overflow-visible lg:px-0"
      >
        {SECTOR_FILMS.map((f) => {
          const on = f.id === active;
          return (
            <li key={f.id} data-film={f.id} className="w-[8.5rem] shrink-0 snap-start sm:w-40 lg:w-auto">
              <button type="button" onClick={() => choose(f.id)} aria-pressed={on} className={`group block w-full rounded-xl text-left ${focus}`}>
                <span className={`relative block aspect-video overflow-hidden rounded-xl bg-pure-black ring-2 ring-offset-2 ring-offset-deep-black transition-shadow ${on ? 'ring-violet' : 'ring-transparent'}`}>
                  <img src={f.thumb} alt="" width="320" height="180" loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 group-hover:scale-105 group-hover:opacity-100 motion-reduce:transition-none ${on ? '' : 'opacity-70'}`} />
                  {on && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left bg-violet" style={{ transform: `scaleX(${Math.min(1, time / film.seconds)})` }} />}
                </span>
                <span className={`mt-2.5 block text-base font-semibold leading-snug hyphens-auto wrap-break-word transition-colors ${on ? 'text-white' : 'text-muted-text group-hover:text-white'}`}>{item(f.id, 'sector')}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Künye ve çağrı */}
      <div className="mt-6 md:mt-8 flex flex-col gap-6 border-t border-border-adaptive pt-6 md:pt-8 md:flex-row md:items-center md:justify-between md:gap-12">
        <div className="max-w-2xl">
          <h3 className="sp-h3">{item(film.id, 'title')}</h3>
          <p className="mt-2.5 text-muted-text text-pretty">{item(film.id, 'text')}</p>
        </div>
        {ctaTo.startsWith('#') ? <a href={ctaTo} className={cta}>{ctaInner}</a> : <Link to={ctaTo} className={cta}>{ctaInner}</Link>}
      </div>
    </div>
  );
};

export default SectorFilms;
