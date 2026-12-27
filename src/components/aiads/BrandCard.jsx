import { useTranslation } from 'react-i18next';
import { PALETTE } from './media';

const DECISIONS = ['wordmark', 'emblem', 'palette', 'material'];

// Marka kartı: markayı kuran dört karar tek panelde (logo yazısı, amblem,
// renkler, malzeme). Ambalaj ve etiket görselleri yüzey duvarında yer alır.
const BrandCard = () => {
  const { t } = useTranslation();
  return (
    <section aria-label={t('aiAds.brand.sheet')} className="h-full rounded-3xl border border-border-adaptive bg-surface/70 p-6 backdrop-blur-xl md:p-8">
      <p className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-text">{t('aiAds.brand.sheet')}</p>
      {/* Harf aralığı sağda boşluk bırakır; negatif sağ boşlukla dengelenir */}
      <p className="mt-5 -mr-[0.42em] whitespace-nowrap font-serif text-4xl font-light leading-none tracking-[0.42em] text-white">TANEN</p>
      <p className="mt-3 text-sm text-muted-text font-medium">{t('aiAds.brand.kind')}</p>

      <dl className="mt-6 border-t border-border-adaptive">
        {DECISIONS.map((id, i) => (
          <div key={id} className="border-b border-border-adaptive py-4 last:border-b-0 last:pb-0">
            <dt className="flex items-baseline gap-3">
              <span aria-hidden className="text-[11px] font-black tracking-[0.2em] text-violet">0{i + 1}</span>
              <span className="text-lg font-display font-black italic tracking-tight text-white">{t(`aiAds.brand.decisions.${id}.name`)}</span>
            </dt>
            <dd className="mt-1.5 pl-8 text-sm text-muted-text font-medium leading-relaxed">
              {t(`aiAds.brand.decisions.${id}.text`)}
              {id === 'palette' && (
                <span className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                  {PALETTE.map((c) => (
                    <span key={c.id} className="inline-flex items-center gap-2">
                      <span aria-hidden className="h-5 w-7 rounded-md border border-white/20" style={{ backgroundColor: c.hex }} />
                      <span className="text-[13px] font-semibold text-white">{t(`aiAds.brand.colors.${c.id}`)}</span>
                      <span className="font-mono text-[11px] uppercase text-muted-text">{c.hex}</span>
                    </span>
                  ))}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default BrandCard;
