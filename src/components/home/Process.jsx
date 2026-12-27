// Güven bölümü: dört adım ve aralarındaki karar çizgisi. İlk iki adım ücretsizdir; ziyaretçi
// tasarımı gördükten sonra karar verir, ödeme ancak yazılı teklifi onaylayınca başlar.
import { useTranslation } from 'react-i18next';
import { Head, Primary } from './Story';

const Process = () => {
  const { t } = useTranslation();
  const p = (k) => t(`home.flow.process.${k}`);
  const steps = t('home.flow.process.steps', { returnObjects: true });
  if (!Array.isArray(steps)) return null;
  const phases = [
    { label: p('free'), steps: steps.slice(0, 2), free: true },
    { label: p('fixed'), steps: steps.slice(2) },
  ];
  return (
    <section id="surec" className="relative scroll-mt-20 bg-surface border-y border-border-adaptive">
      <div className="container mx-auto px-6 lg:px-12 py-16 md:py-28">
        <Head title={p('title')} text={p('text')} />
        <div className="grid lg:grid-cols-[1fr_auto_1fr]">
          {phases.map((ph, n) => [
            n === 1 && (
              <div key="decide" className="flex lg:flex-col items-center gap-4 py-7 lg:py-0 lg:px-7">
                <span aria-hidden className="flex-1 h-px lg:h-auto lg:w-px bg-white/25" />
                <span className="rounded-full bg-white px-5 py-2.5 text-[15px] font-bold text-deep-black lg:max-w-[9rem] lg:rounded-2xl lg:text-center lg:leading-snug">{p('decide')}</span>
                <span aria-hidden className="flex-1 h-px lg:h-auto lg:w-px bg-white/25" />
              </div>
            ),
            <div key={ph.label}>
              <p className={`text-lg md:text-xl font-display font-black italic tracking-tight ${ph.free ? 'text-cyan' : 'text-white'}`}>{ph.label}</p>
              <span aria-hidden className={`block mt-3 h-1 rounded-full ${ph.free ? 'bg-cyan' : 'bg-white/25'}`} />
              <ol start={n * 2 + 1} className="mt-6 grid sm:grid-cols-2 gap-x-8 gap-y-7">
                {ph.steps.map((s) => (
                  <li key={s.title}>
                    <h3 className="text-xl md:text-2xl font-display font-bold tracking-tight leading-tight text-white">{s.title}</h3>
                    <p className="mt-2.5 text-base text-muted-text font-medium leading-relaxed">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>,
          ])}
        </div>
        <Primary to="/contact" className="mt-12">{t('home.flow.cta')}</Primary>
      </div>
    </section>
  );
};

export default Process;
