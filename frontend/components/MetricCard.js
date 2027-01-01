import { useAnimatedNumber, useFlashOnChange } from '../lib/hooks';

const TONE = {
  calm:  'bg-signal text-white',
  watch: 'bg-amber-400 text-ink',
  alert: 'bg-rose-500 text-white',
  info:  'bg-violet-600 text-white',
  off:   'bg-slate-300 text-slate-600',
};

export function AnimatedNumber({ value, decimals = 0, fallback = '—', format }) {
  const v = useAnimatedNumber(value, { decimals });
  if (v == null || !Number.isFinite(v)) return <>{fallback}</>;
  return <>{format ? format(v) : v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</>;
}

export function Pill({ tone = 'calm', children, className = '' }) {
  return (
    <span className={`inline-flex max-w-full min-w-0 items-center justify-center rounded-full px-2.5 py-1 text-[14px] md:px-4 md:py-1.5 md:text-lg font-extrabold leading-tight text-center shadow-sm break-words ${TONE[tone] || TONE.calm} ${className}`}>
      {children}
    </span>
  );
}

// One sensor card. `chip` is the big reading box, `chipSm` an optional shorter
// version for phones. `state` is 'ok' | 'disconnected' | 'error'.
export default function MetricCard({
  title, icon, chip, chipSm, pill, tip, note, state = 'ok', flashKey = null, delay = 0, onExplore, spanTwoOnMobile = false,
}) {
  // Ring flash only when the value this card shows actually changed.
  const flash = useFlashOnChange(flashKey);
  const off = state !== 'ok';
  const waiting = state === 'waiting';
  const pillTone = off ? 'off' : pill?.tone;
  const pillText = waiting ? 'Waiting' : state === 'disconnected' ? 'Not connected' : state === 'error' ? 'Sensor error' : (pill?.short || pill?.label);
  const tipText = waiting ? 'Waiting for the first reading.' : state === 'disconnected' ? "This sensor isn't connected to the station." : state === 'error' ? 'The sensor reported an error.' : tip;

  return (
    <div
      className={`card-in relative flex flex-col rounded-[22px] md:rounded-[26px] bg-white p-3 md:p-5 shadow-card ${flash ? 'card-fresh' : ''} ${spanTwoOnMobile ? 'col-span-2 md:col-span-1' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <button
        type="button"
        onClick={onExplore}
        aria-label={`${title}: explore the data`}
        className="absolute inset-0 rounded-[inherit] focus:outline-none focus-visible:ring-4 focus-visible:ring-signal/50 md:hidden"
      />
      <div className="flex items-center gap-2 md:gap-3">
        <div className={`shrink-0 [&>svg]:h-9 [&>svg]:w-9 md:[&>svg]:h-14 md:[&>svg]:w-14 ${off ? 'opacity-40 grayscale' : ''}`}>{icon}</div>
        <h3 className="min-w-0 break-words text-[15.5px] md:text-[21px] font-black leading-tight text-ink">{title}</h3>
      </div>

      <div className="mt-3 flex flex-wrap items-stretch gap-2 md:flex-nowrap md:gap-3">
        <div className={`flex min-w-[62px] shrink-0 flex-col md:max-w-[48%] md:shrink items-center justify-center rounded-xl bg-[#eef3fb] px-2 py-2 md:min-w-[78px] md:px-3 text-center ${off ? 'text-slate-400' : 'text-ink'}`}>
          <div className="hidden md:block">{chip ?? '—'}</div>
          <div className="md:hidden">{chipSm ?? chip ?? '—'}</div>
        </div>
        <div className="hidden w-px bg-slate-200 md:block" />
        <div className="flex flex-[1_0_auto] flex-col justify-center gap-1 md:min-w-0 md:flex-[1_1_0%] md:gap-1.5">
          {pillText && <Pill tone={pillTone} className="self-start md:self-auto">{pillText}</Pill>}
          <p className="hidden text-[15px] font-bold leading-snug text-ink md:block">{tipText}</p>
        </div>
      </div>

      <p className="mt-2 pr-4 text-[14px] font-bold leading-snug text-ink md:hidden">{tipText}</p>
      {note && <p className="mt-1 text-[12.5px] font-semibold leading-snug text-ink-soft">{note}</p>}

      <div className="mt-auto hidden pt-4 md:block">
        <button
          type="button"
          onClick={onExplore}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-signal to-signal-dark px-4 py-2.5 text-[15px] font-extrabold text-white shadow-md transition hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-signal/40"
        >
          <BarsIcon /> Explore the data <span aria-hidden>→</span>
        </button>
      </div>
      <span aria-hidden className="absolute bottom-3 right-3 text-xl font-black text-ink md:hidden">›</span>
    </div>
  );
}

export function BarsIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" className={className} fill="currentColor" aria-hidden>
      <rect x="3" y="12" width="4.5" height="9" rx="1.2" /><rect x="9.75" y="6" width="4.5" height="15" rx="1.2" /><rect x="16.5" y="3" width="4.5" height="18" rx="1.2" />
    </svg>
  );
}
