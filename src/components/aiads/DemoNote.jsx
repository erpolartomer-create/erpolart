import { Info } from 'lucide-react';

/* eslint-disable react/prop-types */

// Gösterim seti uyarısı: TANEN kurgusaldır, görseller/film AI ile üretildi.
// Sayfada iki kez durur: filmin altında ve marka hikâyesinin başında.
const DemoNote = ({ label, children, className = '' }) => (
  <p className={`flex items-start gap-3 border-l-2 border-cyan pl-4 text-sm md:text-[15px] text-muted-text font-medium leading-relaxed ${className}`}>
    <Info size={16} aria-hidden className="mt-[3px] shrink-0 text-cyan" />
    <span>
      <strong className="mr-2 text-[11px] font-black uppercase tracking-[0.22em] text-white">{label}</strong>
      {children}
    </span>
  </p>
);

export default DemoNote;
