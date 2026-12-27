// 01 Yazılım bölümünün kart görselleri — her yetenek için küçük, yazısız bir arayüz maketi.
// Görseller yalnızca şekil, ikon ve rakamdan oluşur (çeviri gerektirmez); tema renkleri
// CSS değişkenlerinden gelir, açık ve koyu temada çalışır. Hareketler `motion-safe:` ile
// sınırlıdır: "hareketi azalt" ayarı açık olanlarda durur.
import { motion } from 'framer-motion';
import { Check, ShoppingBag, Star, MapPin, Sparkles, MousePointer2 } from 'lucide-react';

/* eslint-disable react/prop-types */

const Bar = ({ w, className = '' }) => <span className={`block h-1.5 rounded-full bg-white/15 ${className}`} style={{ width: w }} />;

// Pencere çerçevesi: üç nokta + adres çubuğu
const Frame = ({ children, className = '' }) => (
  <div className={`relative h-full rounded-xl border border-border-adaptive bg-deep-black/70 overflow-hidden ${className}`}>
    <div className="flex items-center gap-1.5 px-3 py-2 border-b border-border-adaptive">
      <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
      <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
      <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
      <span className="ml-2 h-1.5 w-1/3 rounded-full bg-white/10" />
    </div>
    {children}
  </div>
);

/* 1 — Etkileşimli web sitesi: katmanlar üzerine gelince farklı derinlikte kayar (paralaks) */
export const MockInteractive = () => (
  <Frame>
    <div className="relative h-[calc(100%-26px)] overflow-hidden">
      <div className="absolute -right-10 -top-10 w-56 h-56 rounded-full bg-cyan/25 blur-3xl transition-transform duration-700 group-hover:-translate-x-6 group-hover:translate-y-4" />
      <div className="absolute -left-12 bottom-0 w-48 h-48 rounded-full bg-indigo/25 blur-3xl transition-transform duration-700 group-hover:translate-x-6" />
      <div className="relative p-4 transition-transform duration-500 group-hover:-translate-y-1">
        <Bar w="38%" className="h-2.5 bg-white/30" />
        <Bar w="62%" className="h-2.5 mt-2 bg-white/30" />
        <Bar w="44%" className="mt-4" />
        <span className="mt-5 inline-flex h-6 w-24 rounded-full bg-cyan/80" />
      </div>
      {/* Yüzen 3B kart yığını */}
      <div className="absolute right-6 bottom-5 [perspective:600px]">
        <div className="relative w-16 h-20 [transform-style:preserve-3d] [transform:rotateX(18deg)_rotateY(-24deg)] transition-transform duration-700 group-hover:[transform:rotateX(8deg)_rotateY(-8deg)]">
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet/60 to-indigo/40 border border-white/10 [transform:translateZ(-30px)]" />
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo/70 to-cyan/40 border border-white/10 [transform:translateZ(0px)]" />
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan/80 to-indigo/50 border border-white/20 [transform:translateZ(30px)] shadow-2xl shadow-cyan/20" />
        </div>
      </div>
      <MousePointer2 size={16} className="absolute left-[52%] top-[58%] text-white/80 motion-safe:animate-[buildfloat_4s_ease-in-out_infinite]" />
      {/* Kaydırma göstergesi */}
      <div className="absolute right-2 top-4 w-1 h-12 rounded-full bg-white/10 overflow-hidden">
        <span className="block w-full h-1/3 rounded-full bg-cyan motion-safe:animate-[buildscroll_3s_ease-in-out_infinite]" />
      </div>
    </div>
  </Frame>
);

/* 2 — Rezervasyon: aylık takvim, dolu günler ve seçili aralık */
const BOOKED = new Set([3, 4, 9, 10, 11, 17, 24, 25]);
const RANGE = [13, 14, 15, 16];
export const MockBooking = () => (
  <div className="h-full flex gap-3 md:gap-4">
    <div className="flex-1 rounded-xl border border-border-adaptive bg-deep-black/70 p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-2.5">
        <Bar w="30%" className="h-2 bg-white/30" />
        <span className="flex gap-1"><span className="w-3 h-3 rounded bg-white/10" /><span className="w-3 h-3 rounded bg-white/10" /></span>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 28 }, (_, i) => {
          const d = i + 1;
          const inRange = RANGE.includes(d);
          const edge = d === RANGE[0] || d === RANGE[RANGE.length - 1];
          const cls = edge
            ? 'bg-cyan text-pure-black'
            : inRange
              ? 'bg-cyan/25 text-white group-hover:bg-cyan/40'
              : BOOKED.has(d) ? 'bg-white/5 text-white/25 line-through' : 'bg-white/[0.06] text-white/60';
          return (
            <span key={d} className={`h-[26px] md:h-7 rounded-md text-[8px] md:text-[9px] font-bold flex items-center justify-center transition-colors duration-500 ${cls}`}>
              {d}
            </span>
          );
        })}
      </div>
    </div>
    <div className="hidden sm:flex w-[38%] flex-col gap-2.5">
      <div className="rounded-xl border border-border-adaptive bg-deep-black/70 p-3">
        <Bar w="60%" className="bg-white/25" />
        <Bar w="40%" className="mt-2" />
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-lg font-display font-black italic text-white">4</span>
          <span className="h-1.5 w-8 rounded-full bg-white/15" />
        </div>
      </div>
      <div className="rounded-xl bg-cyan/15 border border-cyan/30 p-3 flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-cyan text-pure-black flex items-center justify-center motion-safe:group-hover:scale-110 transition-transform"><Check size={13} strokeWidth={3} /></span>
        <Bar w="55%" className="bg-cyan/50" />
      </div>
    </div>
  </div>
);

/* 3 — Kiralama portalı: mülk kartı, puan ve sezona göre fiyat çubukları */
export const MockRental = () => (
  <div className="h-full rounded-xl border border-border-adaptive bg-deep-black/70 overflow-hidden flex flex-col">
    <div className="relative h-24 md:h-28 bg-gradient-to-br from-indigo/50 via-cyan/30 to-violet/30 overflow-hidden">
      <span className="absolute bottom-3 left-4 w-14 h-10 bg-white/20 [clip-path:polygon(50%_0,100%_45%,100%_100%,0_100%,0_45%)] transition-transform duration-700 group-hover:-translate-y-1" />
      <span className="absolute bottom-3 left-16 w-20 h-14 bg-white/25 [clip-path:polygon(50%_0,100%_40%,100%_100%,0_100%,0_40%)] transition-transform duration-700 group-hover:-translate-y-1.5" />
      <span className="absolute bottom-0 inset-x-0 h-3 bg-cyan/40" />
      <span className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 text-[9px] font-bold text-pure-white"><Star size={9} fill="currentColor" /> 4.9</span>
    </div>
    <div className="p-3 md:p-4 flex-1 flex flex-col">
      <div className="flex items-center gap-1.5"><MapPin size={11} className="text-cyan" /><Bar w="50%" className="bg-white/25" /></div>
      <div className="mt-auto pt-4 flex items-end gap-1 h-14">
        {[30, 38, 55, 80, 100, 92, 60, 40].map((h, i) => (
          <motion.span key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.05 }} className={`flex-1 rounded-sm ${h > 75 ? 'bg-cyan' : 'bg-white/15'}`} />
        ))}
      </div>
    </div>
  </div>
);

/* 4 — E-ticaret: ürün ızgarası ve sepet */
const PRODUCTS = ['from-cyan/40 to-indigo/30', 'from-violet/40 to-indigo/30', 'from-indigo/40 to-cyan/20', 'from-white/15 to-white/5'];
export const MockCommerce = () => (
  <div className="h-full rounded-xl border border-border-adaptive bg-deep-black/70 p-3 flex flex-col overflow-hidden">
    <div className="flex items-center justify-between mb-2.5">
      <Bar w="35%" className="h-2 bg-white/30" />
      <span className="relative w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white">
        <ShoppingBag size={13} />
        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan text-pure-black text-[9px] font-black flex items-center justify-center motion-safe:group-hover:animate-bounce">3</span>
      </span>
    </div>
    <div className="grid grid-cols-2 grid-rows-2 gap-2 flex-1 min-h-0">
      {PRODUCTS.map((g, i) => (
        <div key={g} className="rounded-lg bg-white/[0.04] p-1.5 flex flex-col">
          <span className={`flex-1 min-h-[20px] rounded-md bg-gradient-to-br ${g} transition-transform duration-500 ${i === 0 ? 'group-hover:scale-[1.04]' : ''}`} />
          <span className="mt-1.5 flex items-center justify-between"><Bar w="45%" /><span className="w-3 h-3 rounded-full bg-white/15" /></span>
        </div>
      ))}
    </div>
  </div>
);

/* 5 — Yönetim paneli: yan menü, göstergeler ve büyüyen grafik */
const KPIS = [['128', 'text-cyan'], ['36', 'text-white'], ['%92', 'text-white']];
export const MockAdmin = () => (
  <div className="h-full rounded-xl border border-border-adaptive bg-deep-black/70 overflow-hidden flex">
    <div className="w-10 md:w-12 border-r border-border-adaptive flex flex-col items-center gap-2.5 py-3">
      <span className="w-5 h-5 rounded-md bg-cyan" />
      {[0, 1, 2, 3].map((i) => <span key={i} className={`w-5 h-1.5 rounded-full ${i === 0 ? 'bg-white/40' : 'bg-white/10'}`} />)}
    </div>
    <div className="flex-1 p-3 md:p-4 flex flex-col">
      <div className="grid grid-cols-3 gap-2">
        {KPIS.map(([v, c]) => (
          <div key={v} className="rounded-lg bg-white/[0.05] p-2">
            <Bar w="60%" />
            <span className={`block mt-1.5 text-base md:text-lg font-display font-black italic leading-none ${c}`}>{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex-1 min-h-[70px] flex items-end gap-1.5">
        {[35, 50, 42, 64, 58, 78, 70, 92, 85, 100].map((h, i) => (
          <motion.span key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.04 }} className="flex-1 rounded-t bg-gradient-to-t from-indigo/50 to-cyan" />
        ))}
      </div>
    </div>
  </div>
);

/* 6 — Yapay zekâ: sohbet balonları ve yazıyor göstergesi */
export const MockAi = () => (
  <div className="h-full rounded-xl border border-border-adaptive bg-deep-black/70 p-3 md:p-4 flex flex-col gap-2.5 justify-end">
    <div className="self-end w-[62%] rounded-2xl rounded-br-sm bg-white/10 px-3 py-2.5">
      <Bar w="100%" className="bg-white/30" /><Bar w="65%" className="mt-1.5 bg-white/30" />
    </div>
    <div className="self-start flex items-end gap-2 w-[80%]">
      <span className="shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-indigo to-violet flex items-center justify-center text-pure-white"><Sparkles size={12} /></span>
      <div className="rounded-2xl rounded-bl-sm bg-indigo/20 border border-indigo/30 px-3 py-2.5 w-full">
        <Bar w="100%" className="bg-white/30" /><Bar w="85%" className="mt-1.5 bg-white/30" /><Bar w="50%" className="mt-1.5 bg-white/30" />
      </div>
    </div>
    <div className="self-start ml-8 rounded-full bg-white/[0.06] px-3 py-2 flex gap-1">
      {[0, 150, 300].map((d) => <span key={d} className="w-1.5 h-1.5 rounded-full bg-white/60 motion-safe:animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
    </div>
  </div>
);

// Sıra, home.build.items ile aynıdır (TR/EN/DE)
export const BUILD_MOCKS = [MockInteractive, MockBooking, MockRental, MockCommerce, MockAdmin, MockAi];
