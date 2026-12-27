/* eslint-disable react/prop-types -- proje genelinde PropTypes kullanılmıyor */
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, BadgeCheck, ExternalLink, KeyRound, Lock } from 'lucide-react';
import { usePriceFormatter } from '../../hooks/useTemplates';

// Şablon kartı: satılık hazır bir web sitesinin ürün ilanı.
// Ekran görüntüsü ince bir tarayıcı çerçevesinde durur; kartın üzerine gelince
// görsel çerçeveden uzunsa yukarıdan aşağı kayar (site geziliyormuş gibi), kısaysa hafifçe yakınlaşır.

// Ekran alanının oranı (16:10, yükseklik / genişlik)
const FRAME_RATIO = 10 / 16;
// Görsel çerçeveden en az bu kadar (kare yüksekliği oranında) uzunsa kaydırılır
const MIN_SCROLL = 0.08;

// Her seviyenin tek vurgu rengi: tema token'ları açık/koyu temada kendiliğinden değişir.
// Tailwind sınıfları derlemede taranabilsin diye tam metin olarak yazıldı.
const TIERS = {
  1: {
    key: 'corporate',
    line: 'from-transparent via-cyan to-transparent',
    wash: 'from-cyan/[0.08]',
    dot: 'bg-cyan',
    accent: 'text-cyan',
    chip: 'border-cyan/35 bg-cyan/10',
    deco: 'decoration-cyan',
    hover: 'hover:border-cyan/45 focus-within:border-cyan/45 hover:shadow-[0_30px_80px_-40px_var(--cyan)] focus-within:shadow-[0_30px_80px_-40px_var(--cyan)]',
  },
  2: {
    key: 'pro',
    line: 'from-transparent via-indigo to-transparent',
    wash: 'from-indigo/[0.08]',
    dot: 'bg-indigo',
    accent: 'text-indigo',
    chip: 'border-indigo/35 bg-indigo/10',
    deco: 'decoration-indigo',
    hover: 'hover:border-indigo/45 focus-within:border-indigo/45 hover:shadow-[0_30px_80px_-40px_var(--indigo)] focus-within:shadow-[0_30px_80px_-40px_var(--indigo)]',
  },
  3: {
    key: 'premium',
    line: 'from-transparent via-violet to-transparent',
    wash: 'from-violet/[0.07]',
    dot: 'bg-violet',
    accent: 'text-violet',
    chip: 'border-violet/35 bg-violet/10',
    deco: 'decoration-violet',
    hover: 'hover:border-violet/45 focus-within:border-violet/45 hover:shadow-[0_30px_80px_-40px_var(--violet)] focus-within:shadow-[0_30px_80px_-40px_var(--violet)]',
  },
  // En üst seviye: mürekkep rengi (koyu temada inci, açık temada siyah) + tam marka gradyanı
  4: {
    key: 'platinum',
    line: 'from-cyan via-indigo to-violet',
    wash: 'from-indigo/[0.08]',
    dot: 'bg-white',
    accent: 'text-white',
    chip: 'border-white/30 bg-white/[0.06]',
    deco: 'decoration-white',
    hover: 'hover:border-white/30 focus-within:border-white/30 hover:shadow-[0_30px_80px_-40px_var(--indigo)] focus-within:shadow-[0_30px_80px_-40px_var(--indigo)]',
  },
};

const BAR_HEIGHTS = ['h-1.5', 'h-2', 'h-2.5', 'h-3'];

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan';

// "Gülüş Atölyesi" → "gulus-atolyesi", "Dental & Healthcare" → "dental-healthcare"
const slugify = (value) =>
  String(value || '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const TemplateCard = forwardRef(({ template, index = 0 }, ref) => {
  const { t, i18n } = useTranslation();
  const formatPrice = usePriceFormatter(i18n.language);
  const reduceMotion = useReducedMotion();

  const level = Math.min(4, Math.max(1, Math.round(Number(template.tier) || 2)));
  const tier = TIERS[level];
  const isSold = template.is_sold || template.status === 'sold';
  const name = template.name || '';
  const detailsHref = `/templates/${template.id}`;

  // short_pitch (veya description) düz metin ya da {tr, en, de} JSON'u olabilir
  const lang = String(i18n.resolvedLanguage || i18n.language || 'tr').split('-')[0];
  const localize = (field) => {
    let data = field;
    if (typeof field === 'string' && field.trim().startsWith('{')) {
      try { data = JSON.parse(field); } catch { data = field; }
    }
    if (data && typeof data === 'object') return data[lang] || data.en || data.tr || '';
    return typeof data === 'string' ? data : '';
  };
  const pitch = localize(template.short_pitch) || localize(template.description);

  const sectorKey = slugify(template.category);
  const sector = sectorKey
    ? t(`tplCard.sectors.${sectorKey}`, { defaultValue: template.category })
    : t('tplCard.sectorFallback');

  const host = `${slugify(name) || 'site'}.erpolart.studio`;
  // Yalnızca http(s) demo bağlantıları (javascript:/data: engeli)
  const demoUrl = /^https?:\/\//i.test(String(template.demo_url || '')) ? template.demo_url : null;

  const hasPrice = (parseFloat(String(template.price ?? '').replace(/[^0-9.]/g, '')) || 0) > 0;

  // Ekran görüntüsü: oranını ölç, çerçeveden ne kadar uzun olduğuna göre kaydırma süresini belirle
  const imageSrc = template.image_url || template.preview_image || '';
  const imgRef = useRef(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [overflow, setOverflow] = useState(0);

  const measure = useCallback(() => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    setOverflow(Math.max(0, img.naturalHeight / img.naturalWidth / FRAME_RATIO - 1));
  }, []);

  useEffect(() => {
    setImageFailed(false);
    setOverflow(0);
    if (imgRef.current?.complete) measure();
  }, [imageSrc, measure]);

  const showImage = Boolean(imageSrc) && !imageFailed;
  const scrollable = showImage && overflow > MIN_SCROLL;
  // Bir ekran yüksekliği ≈ 2.4 sn; kısa sayfalar çok yavaş, uzun sayfalar çok uzun sürmesin
  const panSeconds = Math.min(12, Math.max(1.6, overflow * 2.4));

  const shotMotion = scrollable
    ? 'motion-safe:group-hover:translate-y-[calc(100cqh_-_100%)] motion-safe:group-focus-within:translate-y-[calc(100cqh_-_100%)] group-hover:duration-(--pan) group-focus-within:duration-(--pan)'
    : 'motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-within:scale-[1.04]';

  return (
    <motion.div
      ref={ref}
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.93 }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <article
        className={`group relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-muted-text/15 bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-28px_rgba(0,0,0,0.25)] transition-[border-color,box-shadow,translate] duration-500 ease-out motion-safe:hover:-translate-y-1 motion-safe:focus-within:-translate-y-1 ${tier.hover}`}
      >
        {/* Seviye rengi: üst çizgi + hafif renk yıkaması */}
        <span aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 z-[2] h-px bg-gradient-to-r ${tier.line}`} />
        <span aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b ${tier.wash} to-transparent`} />

        {/* ── Tarayıcı çerçevesi ── */}
        <div className="relative z-[1] p-2.5 pb-0">
          <div className="overflow-hidden rounded-[0.95rem] border border-muted-text/15 bg-deep-black">
            <div className="flex h-9 items-center gap-3 border-b border-muted-text/15 px-3.5">
              <span aria-hidden className="flex shrink-0 gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-muted-text/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-muted-text/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-muted-text/30" />
              </span>
              <span aria-hidden className="flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-md border border-muted-text/10 bg-surface px-2.5 text-[11px] font-medium text-muted-text">
                <Lock size={10} className="shrink-0" />
                <span className="truncate">{host}</span>
              </span>
              {demoUrl && (
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-bold text-white/70 transition-colors hover:text-white ${FOCUS_RING}`}
                >
                  {t('tplCard.demo')}
                  <span className="sr-only">: {name} ({t('tplCard.newTab')})</span>
                  <ExternalLink size={11} aria-hidden />
                </a>
              )}
            </div>

            <div className="relative">
              {/* Görsel alanı da detay sayfasına gider; klavye ve ekran okuyucu için asıl bağlantı başlıktadır */}
              <Link
                to={detailsHref}
                tabIndex={-1}
                aria-hidden="true"
                className="group/shot relative block aspect-[16/10] overflow-hidden bg-deep-black [container-type:size]"
              >
                {showImage ? (
                  <img
                    ref={imgRef}
                    src={imageSrc}
                    alt={t('tplCard.shotAlt', { name })}
                    loading="lazy"
                    decoding="async"
                    onLoad={measure}
                    onError={() => setImageFailed(true)}
                    style={{ '--pan': `${panSeconds}s` }}
                    className={`absolute inset-x-0 top-0 h-auto min-h-full w-full object-cover object-top transition-[translate,scale,filter] duration-700 ease-[cubic-bezier(0.45,0,0.2,1)] ${shotMotion} ${isSold ? 'grayscale-[0.7] group-hover:grayscale-0' : ''}`}
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-cyan/10 via-indigo/10 to-violet/10 px-6 text-center font-display text-2xl font-black italic tracking-tighter text-white/40">
                    {name}
                  </span>
                )}

                {/* Uzun sayfalarda kaydırma çubuğu: sayfanın aşağı uzandığını gösterir, kaydırmayla birlikte iner */}
                {scrollable && (
                  <span
                    aria-hidden
                    style={{ '--pan': `${panSeconds}s`, height: `calc(${(100 / (1 + overflow)).toFixed(2)}% - 12px)` }}
                    className="absolute right-1.5 top-1.5 w-1 rounded-full bg-pure-white/70 ring-1 ring-pure-black/20 transition-[translate] duration-700 ease-[cubic-bezier(0.45,0,0.2,1)] motion-safe:group-hover:translate-y-[calc(100cqh_-_100%_-_12px)] motion-safe:group-focus-within:translate-y-[calc(100cqh_-_100%_-_12px)] group-hover:duration-(--pan) group-focus-within:duration-(--pan)"
                  />
                )}

                <span className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition-[opacity,translate] duration-300 motion-safe:translate-y-1.5 group-hover/shot:translate-y-0 group-hover/shot:opacity-100">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-pure-white/15 bg-pure-black/70 px-3.5 py-2 text-[11px] font-bold text-pure-white backdrop-blur-md">
                    {t('tplCard.preview')}
                    <ArrowUpRight size={13} />
                  </span>
                </span>
              </Link>

              {/* Durum: satışta mı, satıldı mı (ekran görüntüsünün üstünde, her temada okunur) */}
              {isSold ? (
                <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-pure-white px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-pure-black shadow-lg">
                  <BadgeCheck size={13} aria-hidden />
                  {t('tplCard.sold')}
                </span>
              ) : (
                <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-pure-white/15 bg-pure-black/65 px-3 py-1.5 text-[11px] font-bold text-pure-white backdrop-blur-md">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-400 ring-[3px] ring-emerald-400/25" />
                  {t('tplCard.ready')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Bilgi ── */}
        <div className="relative z-[1] flex flex-1 flex-col px-5 pb-5 pt-5 md:px-6 md:pb-6">
          <div className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-white/60">
              <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${tier.dot}`} />
              <span className="truncate">{sector}</span>
            </span>
            <span className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-white ${tier.chip}`}>
              <span aria-hidden className={`flex items-end gap-[2px] ${tier.accent}`}>
                {BAR_HEIGHTS.map((h, i) => (
                  <span key={h} className={`w-[3px] rounded-full bg-current ${h} ${i < level ? '' : 'opacity-25'}`} />
                ))}
              </span>
              <span className="sr-only">{t('tplCard.tierSr', { level })} </span>
              {t(`templatesPage.tiers.${tier.key}`)}
            </span>
          </div>

          <h3 className="mt-3 font-display text-[1.6rem] font-black italic leading-[1.05] tracking-tight text-white">
            <Link
              to={detailsHref}
              className={`rounded-sm pr-1 decoration-2 underline-offset-4 transition-colors hover:underline ${tier.deco} ${FOCUS_RING}`}
            >
              {name}
            </Link>
          </h3>

          {pitch && (
            <p className="mt-2.5 line-clamp-2 text-sm font-medium leading-relaxed text-white/65">{pitch}</p>
          )}

          {!isSold && (
            <p className="mt-4 flex items-start gap-2.5 text-[12.5px] font-medium leading-snug text-white/65">
              <KeyRound size={15} aria-hidden className={`mt-px shrink-0 ${tier.accent}`} />
              <span>
                <strong className="font-bold text-white">{t('tplCard.onceTitle')}</strong> {t('tplCard.onceText')}
              </span>
            </p>
          )}

          <div className="mt-auto pt-5">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-muted-text/15 pt-4">
              {isSold ? (
                <>
                  <div className="min-w-0">
                    <p className="font-display text-xl font-black italic leading-none tracking-tight text-white/75">{t('tplCard.soldTitle')}</p>
                    <p className="mt-1.5 text-[12.5px] font-medium leading-snug text-white/55">{t('tplCard.soldText')}</p>
                  </div>
                  <Link
                    to="/templates#sablon-iste"
                    className={`group/cta inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3.5 text-[11px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:border-white/50 ${FOCUS_RING}`}
                  >
                    {t('tplCard.requestSimilar')}
                    <span className="sr-only normal-case">: {name}</span>
                    <ArrowUpRight size={15} aria-hidden className="transition-transform group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
                  </Link>
                </>
              ) : (
                <>
                  {hasPrice && (
                    <div className="min-w-0">
                      <span className="block text-[11px] font-black uppercase tracking-[0.2em] text-white/55">{t('templatesPage.priceLabel')}</span>
                      <span className="mt-1.5 block pr-1 font-display text-[2rem] font-black italic leading-none tracking-tighter text-white">
                        {formatPrice(template.price)}
                      </span>
                    </div>
                  )}
                  <Link
                    to={`/checkout/${template.id}`}
                    className={`group/buy inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-[11px] font-black uppercase tracking-[0.18em] text-deep-black shadow-lg transition-transform active:scale-[0.98] motion-safe:hover:scale-[1.03] ${hasPrice ? '' : 'w-full'} ${FOCUS_RING}`}
                  >
                    {t('latest.buyNow')}
                    <span className="sr-only normal-case">: {name}</span>
                    <ArrowUpRight size={15} aria-hidden className="transition-transform group-hover/buy:-translate-y-0.5 group-hover/buy:translate-x-0.5" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </article>
    </motion.div>
  );
});

TemplateCard.displayName = 'TemplateCard';

export default TemplateCard;
