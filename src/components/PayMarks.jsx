/* eslint-disable react/prop-types */
// Kabul edilen kartlar ve ödeme altyapısı. Ödeme sayfasında ve sayfa sonunda durur.
// İşaretler küçük çizimlerdir (dışarıdan görsel inmez).
const CARDS = { tr: 'Kabul edilen kartlar', en: 'Accepted cards', de: 'Akzeptierte Karten' };
const SAFE = {
  tr: 'Ödemeler PayTR altyapısıyla, 3D Secure ile alınır.',
  en: 'Payments are taken through PayTR with 3D Secure.',
  de: 'Zahlungen laufen über PayTR mit 3D Secure.',
};

const Chip = ({ label, children }) => (
  <li>
    <svg viewBox="0 0 56 36" width="56" height="36" role="img" aria-label={label}>
      <rect width="56" height="36" rx="5" fill="#fff" />
      {children}
    </svg>
  </li>
);

const PayMarks = ({ locale = 'tr', note = true }) => (
  <div className="pay-marks">
    <ul aria-label={CARDS[locale] || CARDS.tr}>
      <Chip label="Visa">
        <text x="28" y="24.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="17" fontWeight="900" fontStyle="italic" fill="#1a1f71">VISA</text>
      </Chip>
      <Chip label="Mastercard">
        <circle cx="22.5" cy="18" r="10" fill="#eb001b" />
        <circle cx="33.5" cy="18" r="10" fill="#f79e1b" />
        <path d="M28 9.65a10 10 0 0 1 0 16.7a10 10 0 0 1 0-16.7z" fill="#ff5f00" />
      </Chip>
      <Chip label="Troy">
        <text x="28" y="24" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="16" fontWeight="700" fill="#1c2b39">tr<tspan fill="#00a3ad">o</tspan>y</text>
      </Chip>
    </ul>
    {note && <p>{SAFE[locale] || SAFE.tr}</p>}
  </div>
);

export default PayMarks;
