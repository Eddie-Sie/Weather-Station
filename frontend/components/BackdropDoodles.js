// Faint leaves, sparkles, a cloud and wind swirls floating in the page margins.
// Purely decorative (no data behind them): hidden from screen readers, ignores
// the mouse, sits behind all content, and stops moving for reduced-motion users.

const SPARKLE = 'M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z';
const VEIN = 'rgba(8,28,70,.55)';

function Sparkle({ size, x, y, delay = 0 }) {
  return (
    <svg className="doodle doodle-twinkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }} width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d={SPARKLE} /></svg>
  );
}

function Leaf({ size, x, y, rot, delay = 0 }) {
  return (
    <svg className="doodle doodle-sway" style={{ left: `${x}%`, top: `${y}%`, '--rot': `${rot}deg`, animationDelay: `${delay}s` }} width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 21C2 10 9 3 22 2C22 14 15 22 3 21Z" />
      <path d="M3 21L15 9" stroke={VEIN} strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function Sprig({ size, x, y, rot, delay = 0 }) {
  return (
    <svg className="doodle doodle-sway" style={{ left: `${x}%`, top: `${y}%`, '--rot': `${rot}deg`, animationDelay: `${delay}s` }} width={size} height={size} viewBox="0 0 40 48" fill="currentColor">
      <path d="M20 46V10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M20 8C16 3 17 0 20 0C23 0 24 3 20 8Z" />
      {[[34, -1], [24, -1], [14, -1]].map(([yy], i) => (
        <g key={i}>
          <path d={`M20 ${yy + 6}C12 ${yy + 6} 6 ${yy + 1} 6 ${yy - 5}C14 ${yy - 5} 20 ${yy} 20 ${yy + 6}Z`} transform="translate(0 6)" />
          <path d={`M20 ${yy + 6}C28 ${yy + 6} 34 ${yy + 1} 34 ${yy - 5}C26 ${yy - 5} 20 ${yy} 20 ${yy + 6}Z`} transform="translate(0 6)" />
        </g>
      ))}
    </svg>
  );
}

function Cloud({ size, x, y, delay = 0 }) {
  return (
    <svg className="doodle doodle-drift" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }} width={size} height={size * 0.62} viewBox="0 0 50 31" fill="currentColor">
      <path d="M13 30C5 30 0 25 0 19C0 13 4.5 9 10 8.6C11.5 3.6 16 0 22 0C28.5 0 33.4 4 34.5 9.6C35.2 9.5 35.6 9.5 36 9.5C43 9.5 48 14 48 20C48 26 43.5 30 37 30Z" />
    </svg>
  );
}

function Wind({ size, x, y, delay = 0 }) {
  return (
    <svg className="doodle doodle-drift" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }} width={size} height={size * 0.6} viewBox="0 0 50 30" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <path d="M2 8H30C37 8 38 0 32 0C29 0 27.5 2 27.5 4" />
      <path d="M2 16H40C47 16 48 24 42 24C39 24 37.5 22 37.5 20" />
      <path d="M2 24H20" />
    </svg>
  );
}

function Dot({ size, x, y }) {
  return <span className="doodle rounded-full bg-current" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }} />;
}

// One screenful of doodles; stacked (and mirrored) so a long list of stations
// still has something in its margins.
function Block({ mirror }) {
  return (
    <div className="relative h-[760px]" style={mirror ? { transform: 'scaleX(-1)' } : undefined}>
      <Sparkle size={40} x={8} y={9} />
      <Leaf size={46} x={91} y={9} rot={20} delay={1} />
      <Sprig size={59} x={4} y={24} rot={-8} delay={2} />
      <Cloud size={62} x={93} y={22} delay={1} />
      <Leaf size={49} x={7} y={45} rot={-25} delay={3} />
      <Sparkle size={24} x={8} y={63} delay={1.5} />
      <Dot size={8} x={95} y={42} />
      <Leaf size={51} x={92} y={60} rot={15} delay={2} />
      <Wind size={62} x={3} y={77} />
      <Sparkle size={40} x={95} y={78} delay={0.8} />
      <Dot size={9} x={8} y={92} />
      <Sparkle size={24} x={91} y={91} delay={2.2} />
    </div>
  );
}

export default function BackdropDoodles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[84px] z-0 hidden overflow-hidden text-[#8fb4ff] opacity-[0.22] md:block" style={{ bottom: 0 }}>
      <Block />
      <Block mirror />
      <Block />
      <Block mirror />
    </div>
  );
}
