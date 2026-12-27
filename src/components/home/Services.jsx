// "Ne yapıyorsunuz?" sorusunun cevabı: iki hizmet yan yana, her birinde ne alındığı,
// başlangıç fiyatı ve teslim süresi. Renkler hizmeti sayfa boyunca işaretler:
// camgöbeği = web, gül = film.
import { useTranslation } from 'react-i18next';
import { ArrowDown, Check } from 'lucide-react';
import { usePriceFormatter } from '../../hooks/useTemplates';
import { references } from '../../data/references';
import { Browser, SiteShot } from './HeroShow';
import { START_USD } from '../../data/contact';
import { Head } from './Story';

const SITE = references.find((r) => r.shot?.endsWith('tadilat'));
const POSTER = '/ai-ads/sector/villa-evening-poster.webp';
// Aynı kare üç formatta, üst üste: yatay arkada, kare ve dikey önde
const FORMATS = [
  ['left-6 top-7 w-[72%] aspect-video md:left-10 md:top-10', '16:9', 'object-center'],
  ['left-[36%] -bottom-6 w-[27%] aspect-square md:-bottom-8', '1:1', 'object-[36%_50%]'],
  ['right-6 bottom-5 w-[25%] aspect-[9/16] md:right-10 md:bottom-8 md:w-[24%]', '9:16', 'object-[40%_50%]'],
];

const SiteVisual = () => (
  <div className="absolute inset-0 pt-8 pl-8 md:pt-12 md:pl-12">
    <Browser address={SITE.url.replace('https://', '')} className="w-[112%]">
      <SiteShot site={SITE} alt="" sizes="(min-width:1024px) 640px, 100vw" />
    </Browser>
    <span className="absolute right-6 md:right-10 -bottom-10 w-24 md:w-36 aspect-[390/780] rounded-[1.2rem] md:rounded-[1.6rem] border-4 border-[#1c1c22] overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]">
      <img src={`${SITE.shot}-m.webp`} alt="" width="390" height="844" loading="lazy" className="w-full h-full object-cover object-top" />
    </span>
  </div>
);

const FilmVisual = () => {
  const { t } = useTranslation();
  const alts = t('home.flow.services.formatsAlt', { returnObjects: true });
  return (
    <div className="absolute inset-0">
      {FORMATS.map(([cls, label, pos], i) => (
        <span key={label} className={`absolute block overflow-hidden rounded-xl md:rounded-2xl ${i ? 'border-2 md:border-[3px] border-[#f4f1ea] shadow-[0_24px_50px_-12px_rgba(0,0,0,0.85)]' : ''} ${cls}`}>
          <img src={POSTER} alt={Array.isArray(alts) ? alts[i] : ''} width="1280" height="720" loading="lazy" className={`absolute inset-0 w-full h-full object-cover ${pos}`} />
          <span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-1 text-xs font-bold tabular-nums text-pure-white">{label}</span>
        </span>
      ))}
    </div>
  );
};

const CARDS = [
  { href: '#yazilim', Visual: SiteVisual, accent: 'text-cyan', tint: 'bg-[linear-gradient(160deg,color-mix(in_srgb,var(--cyan)_20%,var(--surface)),var(--surface)_75%)]' },
  { href: '#ai-reklam', Visual: FilmVisual, accent: 'text-violet', tint: 'bg-[linear-gradient(160deg,color-mix(in_srgb,var(--violet)_20%,var(--surface)),var(--surface)_75%)]' },
];

const Services = () => {
  const { t, i18n } = useTranslation();
  const formatPrice = usePriceFormatter(i18n.language);
  const items = t('home.flow.services.items', { returnObjects: true });
  const prices = [formatPrice(START_USD.site), t('home.flow.pricing.lanes.2.price')];
  if (!Array.isArray(items)) return null;
  return (
    <section id="hizmetler" className="relative scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-12 pt-10 pb-20 md:pt-16 md:pb-28">
        <Head title={t('home.flow.services.title')} text={t('home.flow.services.text')} holo="browser,film" />
        <ul className="grid lg:grid-cols-2 gap-5 md:gap-6">
          {items.map((item, i) => {
            const { href, Visual, accent, tint } = CARDS[i];
            return (
              <li key={item.title} className="flex flex-col rounded-3xl border border-white/10 bg-surface overflow-hidden">
                <div className={`relative h-52 md:h-80 overflow-hidden ${tint}`}><Visual /></div>
                <div className="relative flex-1 flex flex-col p-6 md:p-9 bg-surface">
                  <h3 className="text-2xl md:text-[32px] font-display font-black italic tracking-tight leading-[1.1] text-white">{item.title}</h3>
                  <p className="mt-3 text-base md:text-lg text-muted-text font-medium leading-relaxed">{item.text}</p>
                  <ul className="mt-6 space-y-3">
                    {item.points.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-base font-semibold text-white"><Check size={18} aria-hidden className={`mt-0.5 shrink-0 ${accent}`} /> {p}</li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
                    <p>
                      <span className="text-sm font-semibold text-muted-text">{t('home.flow.services.from')}</span>
                      <span className="block text-4xl font-display font-black italic tracking-tight leading-tight text-white tabular-nums">{prices[i]}</span>
                      <span className="text-sm font-medium text-muted-text">{item.time}</span>
                    </p>
                    <a href={href} className={`group inline-flex items-center gap-2 py-2 text-[15px] font-bold ${accent} hover:text-white transition-colors`}>
                      {item.cta} <ArrowDown size={16} aria-hidden className="group-hover:translate-y-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Services;
