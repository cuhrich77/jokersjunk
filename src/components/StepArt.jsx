import React from 'react';

// Polished scene illustrations for the "How It Works" cards (brand green/purple).
const G = '#2d7a3a', P = '#7b2d8b';

function Defs({ id }) {
  return (
    <defs>
      <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e7f4ea" /><stop offset="1" stopColor="#f6eefa" />
      </linearGradient>
      <linearGradient id={`body${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a9a4a" /><stop offset="1" stopColor="#1f5e2b" />
      </linearGradient>
      <linearGradient id={`glass${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#dff1fb" /><stop offset="1" stopColor="#8fc3e0" />
      </linearGradient>
      <linearGradient id={`phone${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3b3b45" /><stop offset="1" stopColor="#15151b" />
      </linearGradient>
      <radialGradient id={`shadow${id}`}>
        <stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function Book() {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="Booking a pickup on a phone" style={{ width: '100%', display: 'block' }}>
      <Defs id="a" />
      <rect width="320" height="200" fill="url(#skya)" />
      <circle cx="262" cy="42" r="22" fill="#fff" opacity=".7" />
      <ellipse cx="160" cy="184" rx="70" ry="9" fill="url(#shadowa)" />
      {/* phone */}
      <rect x="112" y="14" width="96" height="172" rx="14" fill="url(#phonea)" />
      <rect x="118" y="24" width="84" height="152" rx="8" fill="#fff" />
      <rect x="146" y="17" width="28" height="4" rx="2" fill="#555" />
      <rect x="118" y="24" width="84" height="26" rx="8" fill={G} />
      <rect x="118" y="40" width="84" height="10" fill={G} />
      <text x="160" y="42" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" fontFamily="Barlow Condensed, sans-serif">BOOK A PICKUP</text>
      <rect x="126" y="58" width="68" height="14" rx="4" fill="#f1f3f5" stroke="#dde1e4" />
      <rect x="130" y="63" width="34" height="4" rx="2" fill="#b9bfc4" />
      <rect x="126" y="78" width="68" height="14" rx="4" fill="#f1f3f5" stroke="#dde1e4" />
      <rect x="130" y="83" width="42" height="4" rx="2" fill="#b9bfc4" />
      {/* calendar */}
      <rect x="126" y="98" width="68" height="40" rx="5" fill="#fff" stroke="#dde1e4" />
      {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={131 + i * 10} y="105" width="6" height="5" rx="1" fill="#d5d9dd" />)}
      {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={131 + i * 10} y="114" width="6" height="5" rx="1" fill={i === 3 ? P : '#d5d9dd'} />)}
      {[0, 1, 2, 3, 4].map(i => <rect key={i} x={131 + i * 10} y="123" width="6" height="5" rx="1" fill="#d5d9dd" />)}
      <rect x="126" y="146" width="68" height="20" rx="10" fill={P} />
      <text x="160" y="159" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" fontFamily="Barlow Condensed, sans-serif">CONFIRM ✓</text>
      {/* confirmation bubble */}
      <g transform="translate(214,70)">
        <rect width="86" height="34" rx="10" fill="#fff" stroke="#e1e5e8" />
        <circle cx="16" cy="17" r="9" fill={G} />
        <path d="M11.5 17.5l3.2 3.2 6-6.4" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="32" y="15" fontSize="8" fontWeight="700" fill="#222" fontFamily="sans-serif">Booked!</text>
        <text x="32" y="26" fontSize="7" fill="#777" fontFamily="sans-serif">Today 2:00 PM</text>
      </g>
    </svg>
  );
}

function Truck() {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="Junk removal truck arriving at a house" style={{ width: '100%', display: 'block' }}>
      <Defs id="b" />
      <rect width="320" height="200" fill="url(#skyb)" />
      <circle cx="40" cy="40" r="18" fill="#fff" opacity=".75" />
      {/* house */}
      <rect x="196" y="72" width="104" height="82" fill="#f3ece0" />
      <path d="M186 76l62-46 62 46z" fill="#9b4d5a" />
      <rect x="236" y="106" width="22" height="48" rx="2" fill={P} />
      <circle cx="253" cy="131" r="1.8" fill="#f1c40f" />
      <rect x="206" y="92" width="22" height="22" rx="2" fill="url(#glassb)" stroke="#fff" strokeWidth="2" />
      <rect x="268" y="92" width="22" height="22" rx="2" fill="url(#glassb)" stroke="#fff" strokeWidth="2" />
      {/* junk pile at curb */}
      <rect x="176" y="136" width="30" height="18" rx="3" fill="#a97b50" />
      <rect x="168" y="144" width="22" height="10" rx="2" fill="#7c8a96" />
      <ellipse cx="204" cy="150" rx="9" ry="5" fill="#2f2f36" />
      {/* ground */}
      <rect y="154" width="320" height="46" fill="#7c8189" />
      <rect y="154" width="320" height="5" fill="#b9bdc2" />
      {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={10 + i * 55} y="180" width="30" height="3" fill="#f4f4f4" opacity=".8" />)}
      <ellipse cx="96" cy="176" rx="82" ry="7" fill="url(#shadowb)" />
      {/* truck box */}
      <rect x="14" y="70" width="108" height="84" rx="5" fill="url(#bodyb)" />
      <rect x="14" y="70" width="108" height="8" rx="4" fill="#fff" opacity=".15" />
      <text x="68" y="106" textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff" fontFamily="Barlow Condensed, sans-serif">JOKERS</text>
      <text x="68" y="124" textAnchor="middle" fontSize="11" fontWeight="800" fill="#e9c6f2" fontFamily="Barlow Condensed, sans-serif">JUNK REMOVAL</text>
      <rect x="30" y="132" width="76" height="3" rx="1.5" fill={P} />
      {/* cab */}
      <path d="M122 154V92c0-4 3-7 7-7h30c4 0 6 2 8 5l14 22c1 2 2 4 2 7v35z" fill="#fff" stroke="#d6dadd" />
      <path d="M134 94h24l12 20h-36z" fill="url(#glassb)" />
      <rect x="164" y="136" width="14" height="5" rx="2" fill="#f1c40f" />
      <rect x="120" y="148" width="62" height="8" rx="3" fill="#555b63" />
      {/* wheels */}
      {[52, 150].map(x => (
        <g key={x}><circle cx={x} cy="156" r="15" fill="#1d1d22" /><circle cx={x} cy="156" r="7" fill="#c7ccd1" /><circle cx={x} cy="156" r="2.5" fill="#6b7178" /></g>
      ))}
      {/* crew member */}
      <g transform="translate(206,104)">
        <circle cx="0" cy="0" r="7" fill="#f1c9a5" />
        <path d="M-8 -2a8 8 0 0116 0z" fill={P} />
        <rect x="-8" y="7" width="16" height="22" rx="4" fill={G} />
        <rect x="-7" y="28" width="6" height="16" fill="#2f3a4a" />
        <rect x="1" y="28" width="6" height="16" fill="#2f3a4a" />
      </g>
    </svg>
  );
}

function Clean() {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="A clean empty space after junk removal" style={{ width: '100%', display: 'block' }}>
      <Defs id="c" />
      <rect width="320" height="200" fill="#f4f6f7" />
      {/* back wall + floor */}
      <rect width="320" height="128" fill="#eef1f3" />
      <rect y="128" width="320" height="72" fill="#d8b98d" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <line key={i} x1={i * 46} y1="128" x2={i * 46 - 30 + (i - 3.5) * 14} y2="200" stroke="#c7a572" strokeWidth="1.2" />)}
      <rect y="124" width="320" height="6" fill="#fff" />
      {/* window with light */}
      <rect x="40" y="26" width="92" height="76" rx="3" fill="url(#glassc)" stroke="#fff" strokeWidth="5" />
      <line x1="86" y1="26" x2="86" y2="102" stroke="#fff" strokeWidth="3" />
      <line x1="40" y1="64" x2="132" y2="64" stroke="#fff" strokeWidth="3" />
      <path d="M44 130L130 130 196 200 60 200z" fill="#fff" opacity=".28" />
      {/* garage / door */}
      <rect x="196" y="40" width="84" height="84" rx="3" fill="#fff" stroke="#dfe3e6" strokeWidth="2" />
      {[0, 1, 2, 3].map(i => <rect key={i} x="202" y={46 + i * 19} width="72" height="15" rx="2" fill="#f1f3f5" stroke="#e1e5e8" />)}
      {/* sparkles */}
      {[[84, 150, 7], [150, 168, 5], [236, 156, 8], [270, 182, 5]].map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z`} fill={i % 2 ? P : G} opacity=".85" />
      ))}
      {/* broom + happy checkmark badge */}
      <g transform="translate(150,98)">
        <circle r="22" fill={G} /><circle r="22" fill="none" stroke="#fff" strokeWidth="3" />
        <path d="M-9 1l7 7 13-14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <ellipse cx="150" cy="190" rx="60" ry="6" fill="url(#shadowc)" />
    </svg>
  );
}

const ART = { 1: Book, 2: Truck, 3: Clean };

export default function StepArt({ n }) {
  const Scene = ART[n];
  return Scene ? <Scene /> : null;
}
