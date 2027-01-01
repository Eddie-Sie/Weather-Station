import { useId } from 'react';

// Lumi the firefly. Her glow and expression reflect the station's real state:
//   good | moderate | poor | warming | offline
// Idle motion (float, wing flutter, blink) is always gentle; the state itself
// comes from `mood`, which the page derives from actual readings.
const GLOW = {
  good:     '#3ee6d0',
  moderate: '#ffd24a',
  poor:     '#ff8a3d',
  warming:  '#7fb2ff',
  offline:  '#7b8aa8',
};

export default function Lumi({ mood = 'good', size = 150, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const glow = GLOW[mood] || GLOW.good;
  const offline = mood === 'offline';
  const asleep = offline;

  const mouth = {
    good:     'M92 93 Q100 101 108 93',
    moderate: 'M93 96 L107 96',
    poor:     'M93 99 Q100 93 107 99',
    warming:  null,
    offline:  'M95 96 Q100 98 105 96',
  }[mood];

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`${offline ? 'lumi-offline' : ''} ${className}`}
      role="img"
      aria-label={`Lumi the firefly, ${mood === 'offline' ? 'resting' : mood === 'warming' ? 'waiting for sensors' : mood + ' air'}`}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={`g-${uid}`} cx="50%" cy="45%" r="60%">
          <stop offset="0%"  stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="35%" stopColor={glow} stopOpacity="1" />
          <stop offset="100%" stopColor={glow} stopOpacity="0.15" />
        </radialGradient>
        <linearGradient id={`w-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"  stopColor="#bfe3ff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#6fb4ff" stopOpacity="0.7" />
        </linearGradient>
        <radialGradient id={`h-${uid}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%"  stopColor="#1d3a78" />
          <stop offset="100%" stopColor="#0b1d46" />
        </radialGradient>
      </defs>

      <g className="lumi-float">
        {/* glow halo behind the abdomen */}
        <circle className="lumi-glow" cx="100" cy="142" r="34" fill={glow} opacity={offline ? 0.18 : 0.35} />

        {/* wings */}
        <g className="lumi-wing-l">
          <ellipse cx="62" cy="104" rx="34" ry="17" transform="rotate(-28 62 104)" fill={`url(#w-${uid})`} stroke="#eaf5ff" strokeWidth="1.4" />
          <path d="M40 112 Q60 100 86 106" stroke="#eaf5ff" strokeWidth="1" opacity="0.7" fill="none" />
          <ellipse cx="66" cy="126" rx="24" ry="11" transform="rotate(-12 66 126)" fill={`url(#w-${uid})`} opacity="0.85" stroke="#eaf5ff" strokeWidth="1.2" />
        </g>
        <g className="lumi-wing-r">
          <ellipse cx="138" cy="104" rx="34" ry="17" transform="rotate(28 138 104)" fill={`url(#w-${uid})`} stroke="#eaf5ff" strokeWidth="1.4" />
          <path d="M160 112 Q140 100 114 106" stroke="#eaf5ff" strokeWidth="1" opacity="0.7" fill="none" />
          <ellipse cx="134" cy="126" rx="24" ry="11" transform="rotate(12 134 126)" fill={`url(#w-${uid})`} opacity="0.85" stroke="#eaf5ff" strokeWidth="1.2" />
        </g>

        {/* body */}
        <ellipse cx="100" cy="128" rx="23" ry="30" fill="#0b1d46" />
        <ellipse cx="100" cy="143" rx="17" ry="17" fill={`url(#g-${uid})`} />

        {/* antennae */}
        <path d="M90 56 Q84 40 72 32"  stroke="#7ed957" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M110 56 Q116 40 128 32" stroke="#7ed957" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="72"  cy="32" r="5" fill="#7ed957" />
        <circle cx="128" cy="32" r="5" fill="#7ed957" />
        {!offline && (
          <g stroke="#ffd24a" strokeWidth="3" strokeLinecap="round">
            <path d="M138 24 L148 18" /><path d="M141 34 L152 32" /><path d="M134 14 L138 5" />
          </g>
        )}

        {/* head */}
        <circle cx="100" cy="82" r="30" fill={`url(#h-${uid})`} stroke="#2a4c94" strokeWidth="1.5" />

        {/* eyes */}
        {asleep ? (
          <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M83 79 Q89 84 95 79" /><path d="M105 79 Q111 84 117 79" />
          </g>
        ) : (
          <g className="lumi-eye">
            <circle cx="89"  cy="78" r="10" fill="#ffffff" />
            <circle cx="111" cy="78" r="10" fill="#ffffff" />
            <circle cx={mood === 'poor' ? 89 : 91}  cy={mood === 'poor' ? 81 : 80} r="5" fill="#0b1d46" />
            <circle cx={mood === 'poor' ? 111 : 113} cy={mood === 'poor' ? 81 : 80} r="5" fill="#0b1d46" />
            <circle cx="93"  cy="77" r="1.8" fill="#ffffff" />
            <circle cx="115" cy="77" r="1.8" fill="#ffffff" />
          </g>
        )}

        {/* mouth */}
        {mouth && <path d={mouth} stroke="#7fe8ff" strokeWidth="2.6" strokeLinecap="round" fill="none" />}
        {mood === 'warming' && <ellipse cx="100" cy="96" rx="3.2" ry="3.8" fill="#7fe8ff" />}

        {/* sparkles drift up only while she is awake */}
        {!offline && (
          <g fill={glow}>
            <circle className="lumi-spark" cx="70"  cy="150" r="2.6" style={{ animationDelay: '0s' }} />
            <circle className="lumi-spark" cx="132" cy="146" r="2.2" style={{ animationDelay: '1.2s' }} />
            <circle className="lumi-spark" cx="100" cy="168" r="2.4" style={{ animationDelay: '2.2s' }} />
          </g>
        )}
        {offline && (
          <g fill="#9fb3d9" fontWeight="800" fontFamily="Nunito Variable, sans-serif">
            <text x="132" y="52" fontSize="16">z</text>
            <text x="144" y="38" fontSize="12">z</text>
          </g>
        )}
      </g>
    </svg>
  );
}
