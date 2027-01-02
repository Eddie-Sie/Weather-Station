// The CORE Futures Lab weather-station mascot, redrawn as a vector so it stays
// sharp at any size. Desktop shows the lettered sign version; phones show the
// smiling-face version (same character as the mockup). Decorative only.
const INK = '#2f4a73';
const FONT = 'Nunito Variable, Nunito, system-ui, sans-serif';
const line = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' };

function Shell() {
  return (
    <>
      <rect x="70" y="112" width="11" height="36" rx="2" fill="#a9b7cc" {...line} />
      <rect x="112" y="12" width="5" height="34" rx="2.5" fill="#9fb0c8" {...line} />
      <polygon points="28,64 66,72 66,120 28,110" fill="#c3cfe1" {...line} />
      <g stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity=".55"><path d="M37 88 L53 91" /><path d="M37 95 L53 98" /><path d="M37 102 L53 105" /></g>
      <polygon points="66,72 94,40 126,68 126,111 66,120" fill="#eaf0f9" {...line} />
      <polygon points="14,62 92,24 136,64 126,72 92,42 28,72" fill="#cdd8e8" {...line} />
      <polygon points="28,72 92,42 92,46 30,77" fill="#8fa2bd" {...line} />
      <polygon points="28,60 78,35 88,43 38,68" fill="#1f4fae" {...line} />
      <g stroke="#8db6ff" strokeWidth="1.2" opacity=".9"><path d="M40 54 L50 62" /><path d="M52 48 L62 56" /><path d="M64 42 L74 50" /><path d="M33 64 L83 39" /></g>
    </>
  );
}

function Arms() {
  return (
    <>
      <path d="M34 92 C24 94 18 102 19 112" fill="none" stroke={INK} strokeWidth="9.5" strokeLinecap="round" />
      <path d="M34 92 C24 94 18 102 19 112" fill="none" stroke="#dfe7f3" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M13 111 C12 120 16 126 21 126 C26 126 27 119 25 112 Z" fill="#eef3fa" {...line} />
      <g className="mascot-wave" style={{ transformOrigin: '126px 86px' }}>
        <path d="M126 86 C136 86 142 80 144 70" fill="none" stroke={INK} strokeWidth="9.5" strokeLinecap="round" />
        <path d="M126 86 C136 86 142 80 144 70" fill="none" stroke="#dfe7f3" strokeWidth="5.5" strokeLinecap="round" />
        <path transform="translate(12 8)" d="M126 58 C125 50 128 44 132 44 C134 44 134 48 134 50 C135 46 139 45 140 47 C141 49 139 54 139 56 C143 55 146 57 144 60 C142 66 138 69 132 69 C128 69 126 63 126 58 Z" fill="#eef3fa" {...line} />
      </g>
    </>
  );
}

function Lettered() {
  return (
    <>
      <text x="96" y="94" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="19" fill={INK} letterSpacing="-.5">CORE</text>
      <text x="96" y="105" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="6.6" fill={INK} letterSpacing=".3">FUTURES LAB</text>
      <g stroke="#f0b429" strokeWidth="2" strokeLinecap="round"><path d="M120 28 l3 -3" /><path d="M126 33 l4 -2" /><path d="M117 22 l1 -4" /></g>
    </>
  );
}

function Face() {
  return (
    <g transform="translate(5 -2)">
      <ellipse cx="82" cy="88" rx="4.2" ry="5.6" fill={INK} /><ellipse cx="104" cy="86" rx="4.2" ry="5.6" fill={INK} />
      <circle cx="83.3" cy="86.2" r="1.5" fill="#fff" /><circle cx="105.3" cy="84.2" r="1.5" fill="#fff" />
      <path d="M76 77 C79 73 84 73 87 76" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M99 74 C102 71 107 71 110 74" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="74" cy="98" rx="4" ry="2.6" fill="#ffb3c1" opacity=".75" /><ellipse cx="112" cy="95" rx="4" ry="2.6" fill="#ffb3c1" opacity=".75" />
      <path d="M85 97 C89 104 99 104 102 96 Z" fill="#e0567a" {...line} />
      <text x="93" y="111" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="4.6" fill={INK} letterSpacing=".2">CORE FUTURES LAB</text>
    </g>
  );
}

export default function CoreMascot({ className = '' }) {
  const box = { viewBox: '0 0 162 150', 'aria-hidden': true, className: 'h-full w-full' };
  return (
    <div className={className} aria-hidden>
      <svg {...box} className="hidden h-full w-full md:block"><Shell /><Lettered /><Arms /></svg>
      <svg {...box} className="h-full w-full md:hidden"><Shell /><Face /><Arms /></svg>
    </div>
  );
}
