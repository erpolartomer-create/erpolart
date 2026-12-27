import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { FORMATS, FORMAT_LABEL, FORMAT_SIZE, WALL } from './media';

const FILTERS = ['all', ...FORMATS];
const COUNTS = FILTERS.reduce((acc, f) => ({ ...acc, [f]: f === 'all' ? WALL.length : WALL.filter((w) => w.format === f).length }), {});
// Telefonda "Tümü" bu kadar kareyle açılır; kalanı düğmeyle gelir (sayfa çok uzuyordu).
const PHONE_FIRST = 8;
const pad = (n) => String(n).padStart(2, '0');

// Izgara satırı = sütun genişliğinin 1/9'u: 1:1 kare 9 satır, 9:16 kare 16 satır
// tutar; 16:9 kare iki sütuna yayılır (10 satır). `dense` boşlukları doldurur.
const ROWS = { '9x16': 16, '1x1': 9, '16x9': 10 };

// Tek marka, her format: aynı kimlik farklı yüzey ve formatlarda.
// Filtre gerçek düğmelerdir (aria-pressed); seçim değişince kareler yeniden belirir.
const BrandWall = () => {
  const { t } = useTranslation();
  const labelId = useId();
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const cut = filter === 'all' && !open;
  const tiles = useMemo(() => (filter === 'all' ? WALL : WALL.filter((w) => w.format === filter)), [filter]);

  return (
    <div>
      <p id={labelId} className="mb-3 font-semibold">{t('aiAds.wall.filter')}</p>
      <div role="group" aria-labelledby={labelId} className="mb-6 grid grid-cols-2 gap-2 md:mb-8 md:grid-cols-4">
        {FILTERS.map((id) => {
          const on = filter === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(id)}
              className={`flex min-h-11 flex-col items-start gap-1 rounded-[10px] border px-4 py-3 text-left transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet ${
                on ? 'border-pure-white bg-pure-white text-[#0b1220]' : 'border-(--tn-control) bg-surface/70 text-white hover:border-violet'
              }`}
            >
              <span className="flex w-full items-baseline justify-between gap-3 text-base font-bold">
                {id === 'all' ? t('aiAds.wall.all') : FORMAT_LABEL[id]}
                <span className={`text-[15px] tabular-nums ${on ? 'opacity-75' : 'text-muted-text'}`}>{pad(COUNTS[id])}</span>
              </span>
              <span className={`text-[15px] font-medium leading-snug ${on ? 'opacity-80' : 'text-muted-text'}`}>
                {id === 'all' ? t('aiAds.wall.allHint') : t(`aiAds.wall.platforms.${id}`)}
              </span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">{t('aiAds.wall.shown', { count: tiles.length })}</p>

      <div className="@container [--cols:2] min-[360px]:[--cols:3] md:[--cols:4] lg:[--cols:6]">
        <ul
          key={filter}
          aria-label={t('aiAds.wall.list')}
          className="-m-1 grid grid-flow-row-dense grid-cols-[repeat(var(--cols),minmax(0,1fr))] auto-rows-[calc(100cqw/var(--cols)/9)]"
        >
          {tiles.map((tile, i) => {
            const [w, h] = FORMAT_SIZE[tile.format];
            const description = t(`aiAds.wall.descriptions.${tile.surface}`);
            return (
              <li
                key={tile.id}
                className={`min-w-0 p-1 ${cut && i >= PHONE_FIRST ? 'max-md:hidden' : ''}`}
                style={{ gridRow: `span ${ROWS[tile.format]}`, gridColumn: tile.format === '16x9' ? 'span 2' : undefined }}
              >
                <figure className="relative h-full overflow-hidden rounded-lg bg-surface">
                  <img
                    src={tile.src}
                    width={w}
                    height={h}
                    alt={t('aiAds.wall.alt', { description, format: FORMAT_LABEL[tile.format] })}
                    loading="lazy"
                    decoding="async"
                    className="block h-full w-full object-cover"
                  />
                  {/* Görselin üstünde: temadan bağımsız krem yazı, patlıcan geçiş */}
                  <figcaption aria-hidden className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-(--tn-aubergine)/90 to-transparent px-2.5 pb-2 pt-7 text-[11px] font-bold text-(--tn-cream) sm:px-3 sm:pb-2.5">
                    <span className="font-black tracking-[0.12em]">{FORMAT_LABEL[tile.format]}</span>
                    <span className="hidden min-w-0 flex-1 truncate opacity-85 sm:block">{t(`aiAds.wall.surfaces.${tile.surface}`)}</span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>

      {cut && (
        <button type="button" onClick={() => setOpen(true)} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-(--tn-control) text-base font-bold text-white md:hidden">
          <Plus size={17} aria-hidden /> {t('aiAds.wall.more')}
        </button>
      )}
    </div>
  );
};

export default BrandWall;
