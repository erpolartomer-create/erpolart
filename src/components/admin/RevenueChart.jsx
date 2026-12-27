import { useRef, useState } from 'react';
import { Box } from './AdminParts';
import { niceTop, shortTl, tl } from '../../data/crm';

/* eslint-disable react/prop-types */

// Aylara göre gelen ödeme: ufukta duran ışık sütunları, suda yansımaları. Veri: data/crm.js → months()
// İçinde bulunulan ay şeftali, ötekiler soluk mavi. Sütun üstünde yalnızca bu ay ve en yüksek ay yazar;
// hepsi fareyle, dokunarak ya da ok tuşlarıyla okunur, "Tablo" aynı bilgiyi satır satır verir.
// Sütunun üstündeki yuvarlak tutar düğmenin dışındadır: düğmenin adı kesin tutarı söyler, görünen kısa yazı onunla çelişmez.
const month = (d, how = 'long') => d.toLocaleDateString('tr-TR', { month: how, ...(how === 'long' ? { year: 'numeric' } : {}) });
const round = (n) => (n >= 10000 ? Math.round(n / 100) * 100 : n);
const WHY = {
  usd: 'Dolarla gelen ödemeler 1 $ = ₺50 sayılarak çevrildi.',
  list: 'Tahsil edilen tutarı kayıtlı olmayan eski siparişlerde liste fiyatı yazıldı.',
};

const RevenueChart = ({ months }) => {
  const [at, setAt] = useState(null); // okunan ay
  const [table, setTable] = useState(false);
  const bars = useRef([]);
  const last = months.length - 1;
  const best = months.reduce((b, m, i) => (m.tl > months[b].tl ? i : b), 0);
  const top = niceTop(months[best].tl);
  const about = [...new Set(months.flatMap((m) => m.about))];
  // Yan yana iki yazı birbirine değmesin: en yüksek ay geçen aysa yalnızca bu ay yazar
  const named = (i) => months[i].tl > 0 && (i === last || (i === best && last - best > 1));

  const keys = (e, i) => {
    const to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: last }[e.key];
    if (to === undefined || to < 0 || to > last) return;
    e.preventDefault();
    bars.current[to].focus();
  };

  return (
    <figure className="ad-chart">
      <figcaption>
        <h2>Gelen ödemeler</h2>
        <button type="button" className="dz-link" onClick={() => setTable(true)}>Tablo</button>
      </figcaption>
      <div className="ad-plot" onMouseLeave={() => setAt(null)}>
        {top > 0 && [1, 0.5].map((k) => <i key={k} style={{ bottom: `${k * 100}%` }}><span>{shortTl(top * k)}</span></i>)}
        {!top && <p>Son 12 ayda kayıtlı ödeme yok.</p>}
        <ol aria-label="Aylara göre gelen ödeme">
          {months.map((m, i) => (
            <li key={m.key} style={{ '--v': top ? m.tl / top : 0, '--i': i }} data-now={i === last || undefined} data-on={i === at || undefined}>
              <button
                type="button"
                ref={(el) => { bars.current[i] = el; }}
                tabIndex={i === (at ?? last) ? 0 : -1}
                aria-label={`${month(m.date)}: ${tl(m.tl)}, ${m.count} ödeme`}
                onMouseEnter={() => setAt(i)}
                onFocus={() => setAt(i)}
                onBlur={() => setAt(null)}
                onKeyDown={(e) => keys(e, i)}
              >
                <s />
              </button>
              {at === null && named(i) && <b aria-hidden>{shortTl(round(m.tl))}</b>}
              <small aria-hidden>{month(m.date, 'short')}</small>
              {i === at && <p className="ad-tip" aria-hidden><b>{tl(m.tl)}</b>{month(m.date)}, {m.count} ödeme</p>}
            </li>
          ))}
        </ol>
      </div>
      {table && (
        <Box title="Gelen ödemeler" sub="Ödemenin yapıldığı aya göre, son 12 ay" onClose={() => setTable(false)}>
          <table className="ad-mini">
            <thead><tr><th>Ay</th><th>Ödeme sayısı</th><th>Tutar</th></tr></thead>
            <tbody>{[...months].reverse().map((m) => <tr key={m.key}><td>{month(m.date)}</td><td>{m.count}</td><td>{tl(m.tl)}</td></tr>)}</tbody>
            <tfoot><tr><th>Toplam</th><td>{months.reduce((n, m) => n + m.count, 0)}</td><td>{tl(months.reduce((n, m) => n + m.tl, 0))}</td></tr></tfoot>
          </table>
          {about.map((k) => <p key={k} className="ad-none">{WHY[k]}</p>)}
        </Box>
      )}
    </figure>
  );
};

export default RevenueChart;
