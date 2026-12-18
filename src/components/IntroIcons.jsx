// Three icons for the intro, drawn to match the glass key: a tinted glass body, a cyan-to-glass-blue edge and frost-white details.
// Each gradient has its own id; there is only ever one of each icon on the page.
const Grad = ({ id, a, b }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);
const svg = { viewBox: '0 0 48 48', fill: 'none', 'aria-hidden': true, style: { width: '100%', height: '100%', overflow: 'visible' } };

export function ChipIcon() {
  const pins = [17, 24, 31];
  return (
    <svg {...svg}>
      <defs><Grad id="ic-chip" a="#3FD0E0" b="#5A7FB8" /></defs>
      <g stroke="url(#ic-chip)" strokeWidth="2" strokeLinecap="round">
        {pins.map((p) => <path key={p} d={`M${p} 5v6M${p} 37v6M5 ${p}h6M37 ${p}h6`} />)}
      </g>
      <rect x="11" y="11" width="26" height="26" rx="6" fill="url(#ic-chip)" fillOpacity=".16" stroke="url(#ic-chip)" strokeWidth="2" />
      <rect x="17" y="17" width="14" height="14" rx="3" fill="url(#ic-chip)" />
      <text x="24" y="27.6" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontSize="9" fontWeight="800" fill="#050507">AI</text>
      <circle cx="11" cy="11" r="1.6" fill="#E8EEF8" />
    </svg>
  );
}

export function CardIcon() {
  return (
    <svg {...svg}>
      <defs><Grad id="ic-card" a="#3FD0E0" b="#5A7FB8" /><Grad id="ic-card-hi" a="#E8EEF8" b="#3FD0E0" /></defs>
      {/* a second card behind, tilted: more capital stacked up */}
      <rect x="9" y="7" width="34" height="22" rx="4" transform="rotate(-8 26 18)" stroke="url(#ic-card)" strokeWidth="1.5" strokeOpacity=".5" />
      <rect x="4" y="14" width="36" height="24" rx="4.5" fill="url(#ic-card)" fillOpacity=".18" stroke="url(#ic-card)" strokeWidth="2" />
      <rect x="9" y="20" width="8" height="6" rx="1.5" fill="url(#ic-card-hi)" />
      <path d="M22 21.5a4 4 0 0 1 0 4M25 19.5a7 7 0 0 1 0 8" stroke="#E8EEF8" strokeWidth="1.5" strokeLinecap="round" strokeOpacity=".8" />
      <path d="M9 32h10" stroke="#E8EEF8" strokeWidth="1.5" strokeLinecap="round" strokeOpacity=".5" />
      {/* funded: a badge with an upward arrow */}
      <circle cx="38" cy="34" r="7" fill="#050507" stroke="url(#ic-card-hi)" strokeWidth="2" />
      <path d="M38 37.5v-7M35 33.5l3-3 3 3" stroke="#E8EEF8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RupeeIcon() {
  return (
    <svg {...svg}>
      <defs><Grad id="ic-coin" a="#3FD0E0" b="#5A7FB8" /></defs>
      {/* coin edge below, so it reads as a coin and not a ring */}
      <path d="M6 26v4c0 6.6 8 12 18 12s18-5.4 18-12v-4" stroke="url(#ic-coin)" strokeWidth="2" strokeOpacity=".55" />
      <ellipse cx="24" cy="24" rx="18" ry="17" fill="url(#ic-coin)" fillOpacity=".16" stroke="url(#ic-coin)" strokeWidth="2" />
      <ellipse cx="24" cy="24" rx="13" ry="12" stroke="url(#ic-coin)" strokeWidth="1" strokeOpacity=".6" />
      <path d="M18.5 17h11M18.5 21.5h11M21 17h2.5a4.5 4.5 0 0 1 0 9H19l8.5 7" stroke="#E8EEF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 6l1 2.4 2.4 1-2.4 1L40 13l-1-2.6-2.4-1 2.4-1z" fill="#E8EEF8" />
    </svg>
  );
}
