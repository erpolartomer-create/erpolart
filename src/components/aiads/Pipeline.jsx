import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const STAGES = ['brief', 'identity', 'packaging', 'campaign', 'formats', 'delivery'];

// Her adımın çizgi çizimi (64×64)
const GLYPHS = {
  // Brief: bir sayfa ve satırları
  brief: ['M16 8h24l8 8v40H16z', 'M40 8v8h8', 'M23 28h18M23 36h18M23 44h10'],
  // Kimlik: amblem ve altında logo çizgisi
  identity: ['M32 8a14 14 0 1 0 .01 0', 'M32 14v16M25 22l7 8 7-8', 'M12 46h40M22 54h20'],
  // Ambalaj: kutu ve etiketli şişe
  packaging: ['M8 12h24v44H8z', 'M42 10h8v10c4 2 6 5 6 10v26H36V30c0-5 2-8 6-10z', 'M36 36h20v12H36'],
  // Senaryo ve film: kadraj, içinde oynat işareti, altında zaman çizgisi
  campaign: ['M8 12h48v34H8z', 'M28 21l12 8-12 8z', 'M8 54h48M20 51v6'],
  // Üç format: 9:16, 1:1, 16:9
  formats: ['M8 10h15v27H8z', 'M29 10h20v20H29z', 'M8 43h28v14H8z'],
  // Teslim: dışarı çıkan ok
  delivery: ['M10 44v8h44v-8', 'M32 42V12M22 22l10-10 10 10'],
};

const draw = {
  hidden: { pathLength: 0 },
  show: ({ base, k }) => ({ pathLength: 1, transition: { duration: 0.8, delay: base + k * 0.1, ease: 'easeInOut' } }),
};

// Süreç şeridi: altı kısa adım. Mobilde iki, geniş ekranda altı sütun; ince
// ayraçlarla. Ekrana girince çizimler çizilir; hareket azaltmada baştan çizilidir.
const Pipeline = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const anim = reduce ? {} : { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } };

  return (
    <motion.ol {...anim} className="grid grid-cols-2 border-t border-border-adaptive lg:grid-cols-6">
      {STAGES.map((id, i) => (
        <li
          key={id}
          className={`border-b border-border-adaptive py-5 md:py-6 ${i % 2 ? 'border-l pl-4' : 'pr-4'} ${i ? 'lg:border-l lg:pl-5' : ''} ${i < STAGES.length - 1 ? 'lg:pr-5' : 'lg:pr-0'}`}
        >
          <svg aria-hidden viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" className="h-10 w-10 overflow-visible text-indigo">
            {GLYPHS[id].map((d, k) => (
              <motion.path key={d} d={d} variants={draw} custom={{ base: i * 0.12, k }} />
            ))}
          </svg>
          <h3 className="mt-4 flex items-baseline gap-2.5">
            <span aria-hidden className="text-[11px] font-black tracking-[0.2em] text-violet">0{i + 1}</span>
            <span className="text-lg md:text-xl font-display font-black italic tracking-tight text-white">{t(`aiAds.process.stages.${id}.name`)}</span>
          </h3>
          <p className="mt-1.5 text-sm text-muted-text font-medium leading-relaxed">{t(`aiAds.process.stages.${id}.text`)}</p>
        </li>
      ))}
    </motion.ol>
  );
};

export default Pipeline;
