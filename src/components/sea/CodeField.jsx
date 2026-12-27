import { useState } from 'react';

/* eslint-disable react/prop-types */

// Tek kullanımlık kod: görünüşte altı kutu, altında tek bir gerçek alan.
// Böylece yapıştırma, telefonun önerdiği kod, silme tuşu ve ekran okuyucu olağan çalışır;
// kutular yalnızca yazılanı gösterir.
const CodeField = ({ label, value, onChange, length = 6, invalid = false, autoFocus = false }) => {
  const [on, setOn] = useState(false);
  const at = Math.min(value.length, length - 1);
  // İmleç hep sonda dursun: ortaya tıklanınca rakam araya girmesin
  const toEnd = (e) => { const el = e.target; const n = el.value.length; requestAnimationFrame(() => { try { el.setSelectionRange(n, n); } catch { /* yut */ } }); };
  return (
    <label className="sp-field sp-code">
      {label}
      <span className="sp-code-row" data-on={on} data-bad={invalid || undefined}>
        <input
          type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="one-time-code" maxLength={length} required
          autoFocus={autoFocus} aria-invalid={invalid || undefined} value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, length))}
          onFocus={(e) => { setOn(true); toEnd(e); }} onClick={toEnd} onBlur={() => setOn(false)}
        />
        {Array.from({ length }, (_, i) => <span key={i} aria-hidden="true" data-at={on && i === at ? '' : undefined}>{value[i] || ''}</span>)}
      </span>
    </label>
  );
};

export default CodeField;
