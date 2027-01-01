import { useId } from 'react';

// Icons whose shapes are driven by the actual reading. Nothing here is
// decorative-only: mercury height, droplet fill, needle angle, particle count,
// liquid level, smoke puffs and falling rain all follow real sensor values.
// When a sensor is missing, `value` is null and the icon shows its empty state.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const INK = '#0c2247';
const WATER = '#39b6ff';

function Svg({ children, size = 56, label }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={label} style={{ overflow: 'visible', flexShrink: 0 }}>
      {children}
    </svg>
  );
}

// ─── Temperature: mercury rises with °F (0°F empty → 110°F full) ──────────
export function ThermometerIcon({ f, size }) {
  const frac = f == null ? 0.05 : clamp(f / 110, 0.05, 1);
  const warm = f != null && f >= 85;
  const color = f == null ? '#b8c4da' : warm ? '#ef4444' : f < 45 ? '#3b82f6' : '#e53935';
  return (
    <Svg size={size} label="Thermometer">
      <rect x="25" y="6" width="14" height="40" rx="7" fill="#fff" stroke={INK} strokeWidth="3" />
      <g clipPath="url(#tclip)">
        <rect className="tween" x="29" y="9" width="6" height="38" rx="3" fill={color}
              style={{ transform: `scaleY(${frac})`, transformBox: 'fill-box', transformOrigin: 'bottom' }} />
      </g>
      <defs><clipPath id="tclip"><rect x="25" y="6" width="14" height="40" rx="7" /></clipPath></defs>
      <circle cx="32" cy="50" r="10" fill={color} stroke={INK} strokeWidth="3" />
      <g stroke="#f4b400" strokeWidth="3" strokeLinecap="round"><path d="M46 14h8" /><path d="M46 24h6" /><path d="M46 34h8" /></g>
    </Svg>
  );
}

// ─── Humidity: the droplet fills to the relative-humidity percentage ──────
export function DropletIcon({ rh, size }) {
  const id = useId().replace(/:/g, '');
  const frac = rh == null ? 0.1 : clamp(rh / 100, 0.08, 1);
  const d = 'M32 5 C32 5 12 27 12 40 a20 20 0 0 0 40 0 C52 27 32 5 32 5 Z';
  return (
    <Svg size={size} label="Humidity droplet">
      <defs><clipPath id={`dc-${id}`}><path d={d} /></clipPath></defs>
      <path d={d} fill="#dff3ff" />
      <g clipPath={`url(#dc-${id})`}>
        <rect className="tween" x="8" y="4" width="48" height="56" fill={WATER}
              style={{ transform: `scaleY(${frac})`, transformBox: 'fill-box', transformOrigin: 'bottom' }} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 38 a10 10 0 0 0 6 9" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".8" />
    </Svg>
  );
}

// ─── Pressure: the needle points at the real hPa (980 → 1040) ─────────────
export function GaugeIcon({ hpa, size }) {
  const frac = hpa == null ? 0.5 : clamp((hpa - 980) / 60, 0, 1);
  const angle = -75 + frac * 150;
  return (
    <Svg size={size} label="Pressure gauge">
      <path d="M8 46 A24 24 0 0 1 56 46" fill="#fff" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M8 46 H56" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <g stroke={INK} strokeWidth="2" strokeLinecap="round">
        <path d="M14 34 l3 2" /><path d="M32 22 v4" /><path d="M50 34 l-3 2" /><path d="M22 26 l2 3" /><path d="M42 26 l-2 3" />
      </g>
      <g className="tween" style={{ transform: `rotate(${angle}deg)`, transformOrigin: '32px 46px' }}>
        <path d="M32 46 L32 24" stroke="#e53935" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="46" r="4.5" fill={INK} />
    </Svg>
  );
}

// ─── Air quality: wind streaks ────────────────────────────────────────────
export function WindIcon({ active = true, color = '#39b6ff', size }) {
  return (
    <Svg size={size} label="Air">
      <g fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round">
        <path className={active ? 'wind-line' : ''} d="M6 22 H38 a7 7 0 1 0 -7 -7" />
        <path className={active ? 'wind-line' : ''} style={{ animationDelay: '.5s' }} d="M4 34 H50 a8 8 0 1 1 -8 8" />
        <path className={active ? 'wind-line' : ''} style={{ animationDelay: '1s' }} d="M10 46 H28" />
      </g>
    </Svg>
  );
}

// ─── PM2.5: more particles = more µg/m³ ───────────────────────────────────
const DOTS = [
  [10, 14], [30, 8], [50, 16], [20, 26], [42, 28], [8, 38], [28, 40], [54, 40], [16, 52], [38, 52], [50, 54], [24, 16],
  [46, 6], [6, 26], [34, 20], [58, 28], [12, 60], [30, 58], [44, 42], [20, 44], [56, 8], [4, 50], [48, 62], [36, 32],
];
export function ParticlesIcon({ pm, size }) {
  const n = pm == null ? 5 : clamp(Math.round(4 + pm * 0.8), 4, DOTS.length);
  return (
    <Svg size={size} label="Fine particles">
      {DOTS.slice(0, n).map(([x, y], i) => (
        <circle key={i} className="particle" cx={x} cy={y} r={i % 3 === 0 ? 3.6 : i % 3 === 1 ? 2.6 : 1.9}
                fill={INK} style={{ animationDelay: `${(i % 7) * 0.45}s` }} opacity={pm == null ? 0.25 : 1} />
      ))}
    </Svg>
  );
}

// ─── VOC: liquid rises with the gas index, bubbles only when measuring ────
export function FlaskIcon({ idx, warming, size }) {
  const id = useId().replace(/:/g, '');
  const frac = idx == null ? 0.12 : clamp(idx / 300, 0.1, 1);
  const body = 'M25 6 H39 V24 L54 52 a5 5 0 0 1 -4.4 7.4 H14.4 A5 5 0 0 1 10 52 L25 24 Z';
  return (
    <Svg size={size} label="Gas flask">
      <defs><clipPath id={`fc-${id}`}><path d={body} /></clipPath></defs>
      <g clipPath={`url(#fc-${id})`}>
        <rect x="6" y="4" width="52" height="58" fill="#e9f7ff" />
        <rect className="tween" x="6" y="4" width="52" height="58" fill={WATER}
              style={{ transform: `scaleY(${frac * 0.62})`, transformBox: 'fill-box', transformOrigin: 'bottom' }} />
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 6 H42" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {!warming && idx != null && (
        <g fill="#fff" opacity=".9">
          <circle className="bubble" cx="28" cy="50" r="2.2" />
          <circle className="bubble" cx="37" cy="52" r="1.8" style={{ animationDelay: '.9s' }} />
          <circle className="bubble" cx="32" cy="54" r="1.5" style={{ animationDelay: '1.7s' }} />
        </g>
      )}
    </Svg>
  );
}

// ─── NOx: puffs of smoke grow with the index ──────────────────────────────
export function FactoryIcon({ idx, warming, size }) {
  const puffs = warming || idx == null ? 0 : idx <= 10 ? 1 : idx <= 50 ? 2 : 3;
  const dark = idx != null && idx > 50;
  return (
    <Svg size={size} label="Exhaust gases">
      <path d="M8 58 V30 l14 8 V30 l14 8 V22 h10 V58 Z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <g fill="#dfe8f7" stroke={INK} strokeWidth="2">
        <rect x="14" y="44" width="6" height="6" /><rect x="26" y="44" width="6" height="6" />
      </g>
      {[0, 1, 2].slice(0, puffs).map(i => (
        <circle key={i} className="smoke" cx={41 + i * 2} cy={16 - i * 2} r={5 + i * 1.2}
                fill={dark ? '#6b7a96' : '#c9d4e8'} style={{ animationDelay: `${i * 1.05}s` }} />
      ))}
    </Svg>
  );
}

// ─── Rain: drops fall only while the sensor is actually wet ───────────────
export function RainIcon({ raining, size }) {
  return (
    <Svg size={size} label={raining ? 'Raining' : 'Dry'}>
      <g className={raining ? 'cloud-drift' : ''}>
        <path d="M18 38 a10 10 0 0 1 2 -19.8 a14 14 0 0 1 26.6 3.6 A8.5 8.5 0 0 1 46 38 Z"
              fill="#eaf4ff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      </g>
      <g fill={WATER}>
        {[[22, 46], [32, 50], [42, 46]].map(([x, y], i) => (
          <path key={i} className={raining ? 'rain-drop' : ''} style={{ animationDelay: `${i * 0.35}s` }}
                d={`M${x} ${y} q-3.2 4.6 0 7 q3.2 -2.4 0 -7 Z`} opacity={raining ? 1 : 0.22} />
        ))}
      </g>
    </Svg>
  );
}
