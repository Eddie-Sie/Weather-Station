import { useMemo } from 'react';
import Lumi from './Lumi';
import MetricCard, { AnimatedNumber, Pill } from './MetricCard';
import {
  ThermometerIcon, DropletIcon, GaugeIcon, WindIcon, ParticlesIcon, FlaskIcon, FactoryIcon, RainIcon,
} from './MetricIcons';
import {
  sensorState, tempInfo, humidityInfo, pressureInfo, pressureDelta3h, pm25Info, airQualityInfo, AQ_MIN_HOURS,
  vocInfo, noxInfo, rainInfo, overallMood, lumiMessage, dayPart, agoText,
} from '../lib/sensors';

function timeText(ts) {
  const d = new Date(ts);
  const sameDay = d.toDateString() === new Date().toDateString();
  const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return sameDay ? t : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${t}`;
}

const SKY = {
  morning:   ['#8fd0ff', '#d9f0ff'],
  afternoon: ['#3f9dff', '#a9dcff'],
  evening:   ['#ff9d5c', '#7a5fd0'],
  night:     ['#0f2a66', '#1d4190'],
};

function SkyBanner({ part, raining, temp, tempInfoObj, disconnected, offline }) {
  // Honest sky: grey when we have no live data, overcast only when the rain sensor is wet.
  const [a, b] = offline ? ['#6f7d99', '#aab5cb'] : raining ? ['#5b6f8f', '#9db1ca'] : SKY[part];
  const clearSky = !offline && !raining;
  const sunY = part === 'afternoon' ? 30 : 44;
  return (
    <div className="card-in relative overflow-hidden rounded-3xl border-4 border-sky-300/80 shadow-card md:hidden"
         style={{ background: `linear-gradient(180deg, ${a}, ${b})` }}>
      <svg viewBox="0 0 360 110" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {!clearSky ? null : part === 'night' ? (
          <g>
            <circle cx="312" cy="34" r="20" fill="#f6f1c8" /><circle cx="320" cy="28" r="18" fill="#17367f" />
            {[[40, 20], [90, 42], [150, 16], [230, 30], [250, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#fff" opacity=".85" />)}
          </g>
        ) : (
          <circle cx="314" cy={sunY} r="24" fill="#ffd84a" />
        )}
        {raining && (
          <g className="cloud-drift">
            <path d="M210 40 a16 16 0 0 1 3 -31 a22 22 0 0 1 42 6 a13 13 0 0 1 -2 25 Z" fill="#dbe7f7" />
            {[222, 236, 250].map((x, i) => <path key={i} className="rain-drop" style={{ animationDelay: `${i * .3}s` }} d={`M${x} 48 q-3 5 0 8 q3 -3 0 -8Z`} fill="#39b6ff" />)}
          </g>
        )}
        <path d="M0 96 Q60 70 130 88 T260 84 T360 90 V110 H0Z" fill="#59b943" />
        <path d="M0 104 Q90 84 180 100 T360 98 V110 H0Z" fill="#3f9a31" />
        <g transform="translate(256 66)"><rect x="-2" y="18" width="4" height="14" fill="#7a4b24" /><circle cx="0" cy="12" r="14" fill="#2f8f2a" /></g>
      </svg>
      <div className="relative flex items-center gap-3 px-5 py-4">
        {disconnected || offline || temp == null ? (
          <p className="text-[22px] font-black leading-tight text-white drop-shadow">
            {offline ? 'Waiting for the station to report' : 'No temperature sensor connected'}
          </p>
        ) : (
          <>
            <span className="text-[56px] font-black leading-none text-white drop-shadow-md">
              <AnimatedNumber value={temp} decimals={0} />°F
            </span>
            <span className="h-10 w-px bg-white/70" />
            <Pill tone="calm" className="!bg-lime-300 !text-ink !text-lg">{tempInfoObj?.label}</Pill>
          </>
        )}
      </div>
    </div>
  );
}

function Hills() {
  return (
    <svg viewBox="0 0 420 120" className="pointer-events-none absolute bottom-0 right-0 hidden h-28 w-[420px] lg:block" aria-hidden>
      <path d="M0 120 Q80 70 170 96 T330 84 T420 70 V120Z" fill="#4fb23a" />
      <path d="M60 120 Q160 92 250 108 T420 96 V120Z" fill="#3a9a2e" />
      <g><rect x="372" y="34" width="5" height="34" fill="#1e5a2b" /><circle cx="374" cy="28" r="20" fill="#2f8f2a" /><circle cx="392" cy="44" r="14" fill="#3aa534" /></g>
      <g><rect x="326" y="52" width="4" height="24" fill="#1e5a2b" /><circle cx="328" cy="48" r="14" fill="#2f8f2a" /></g>
    </svg>
  );
}

function Binoculars() {
  return (
    <svg viewBox="0 0 64 48" width="64" height="48" aria-hidden>
      <rect x="20" y="4" width="8" height="14" rx="2" fill="#fff" /><rect x="36" y="4" width="8" height="14" rx="2" fill="#fff" />
      <circle cx="17" cy="32" r="14" fill="none" stroke="#fff" strokeWidth="5" /><circle cx="47" cy="32" r="14" fill="none" stroke="#fff" strokeWidth="5" />
      <circle cx="17" cy="32" r="6" fill="#39b6ff" opacity=".9" /><circle cx="47" cy="32" r="6" fill="#39b6ff" opacity=".9" />
      <path d="M28 30h8" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <g stroke="#ffd24a" strokeWidth="3" strokeLinecap="round"><path d="M56 6l5-4" /><path d="M58 14h6" /></g>
    </svg>
  );
}

export default function HomeView({ latest, summary, summaryStatus, fresh, now, onExplore, onAsk }) {
  const sensors = latest?.sensors || {};
  const hour = new Date(now).getHours();
  const part = dayPart(hour);
  const offline = fresh.state === 'offline' || fresh.state === 'none';

  const d = useMemo(() => {
    const tS = sensorState(sensors.temperature);
    const hS = sensorState(sensors.humidity);
    const pS = sensorState(sensors.pressure);
    const mS = sensorState(sensors.pm25);
    const vS = sensorState(sensors.voc);
    const nS = sensorState(sensors.nox);
    const wS = sensorState(sensors.water);

    const temp  = tS.kind === 'ok' ? tempInfo(tS.value, tS.unit) : null;
    const tF    = temp?.f ?? null;
    const hum   = hS.kind === 'ok' ? humidityInfo(hS.value, tF) : null;
    const delta = pS.kind === 'ok' && summaryStatus === 'ready' ? pressureDelta3h(summary?.buckets, pS.value) : null;
    const pres  = pS.kind === 'ok' ? pressureInfo(pS.value, delta) : null;
    const pm    = mS.kind === 'ok' ? pm25Info(mS.value) : null;
    const aq    = airQualityInfo(summaryStatus === 'ready' ? summary?.pm25 : null);
    const voc   = vS.kind === 'ok' ? vocInfo(vS.value) : null;
    const nox   = nS.kind === 'ok' ? noxInfo(nS.value) : null;
    const rain  = wS.kind === 'ok' ? rainInfo(wS.raw) : null;

    return { tS, hS, pS, mS, vS, nS, wS, temp, tF, hum, pres, pm, aq, voc, nox, rain };
  }, [sensors, summary, summaryStatus]);

  const mood = overallMood({ fresh, aq: d.aq, pm: d.pm, voc: d.voc, nox: d.nox });
  const lastSeenText = latest?.ts ? timeText(latest.ts) : '';
  const message = lumiMessage(mood, lastSeenText);

  // Headline: "It's a [cool] morning at our station." — the highlighted word is
  // the real temperature category.
  let headPre = "It's a ", headWord = null, headPost = '';
  if (offline) {
    headPre = lastSeenText ? `Our station went quiet at ${lastSeenText}.` : 'Our station has not reported yet.';
  } else if (d.temp) {
    const w = d.temp.label.toLowerCase();
    headPre = /^[aeiou]/.test(w) ? "It's an " : "It's a ";
    headWord = w;
    headPost = ` ${part} at our station.`;
  } else {
    headPre = `Here's the air at our station this ${part}.`;
  }

  const sub = offline
    ? (latest?.ts ? `Last reading ${timeText(latest.ts)} · ${agoText(fresh.ageMs)}` : 'Waiting for the first reading.')
    : `Live readings · updated ${agoText(fresh.ageMs)}`;

  const rawSummaryBusy = summaryStatus === 'loading';
  const presPill = d.pres && (rawSummaryBusy ? { label: 'Loading', tone: 'off' } : d.pres);
  const aqPill = rawSummaryBusy ? { label: 'Loading', tone: 'off' } : summaryStatus === 'error' ? { label: 'Unavailable', tone: 'off' } : d.aq;

  const cards = [
    {
      key: 'temperature', title: 'Temperature', explore: 'temperature',
      icon: <ThermometerIcon f={d.tF} />,
      state: d.tS.kind,
      chip: <span className="text-[30px] font-black leading-none"><AnimatedNumber value={d.tF} decimals={0} />°F</span>,
      chipSm: <span className="text-[26px] font-black leading-none"><AnimatedNumber value={d.tF} decimals={0} />°F</span>,
      pill: d.temp, tip: d.temp?.tip, flashKey: d.tF == null ? null : Math.round(d.tF),
    },
    {
      key: 'humidity', title: 'Humidity', explore: 'humidity',
      icon: <DropletIcon rh={d.hS.value} />,
      state: d.hS.kind,
      chip: (
        <div className="text-left text-[14px] font-extrabold leading-snug">
          {d.hum?.dew != null && <div>Dew point: <AnimatedNumber value={d.hum.dew} decimals={0} />°F</div>}
          <div>Humidity: <AnimatedNumber value={d.hS.value} decimals={0} />%</div>
        </div>
      ),
      chipSm: <span className="text-[26px] font-black leading-none"><AnimatedNumber value={d.hS.value} decimals={0} />%</span>,
      pill: d.hum, tip: d.hum?.tip, flashKey: d.hS.value == null ? null : Math.round(d.hS.value),
    },
    {
      key: 'pressure', title: 'Air Pressure', explore: 'pressure',
      icon: <GaugeIcon hpa={d.pS.value} />,
      state: d.pS.kind,
      chip: <span className="text-[24px] font-black leading-none"><AnimatedNumber value={d.pS.value} decimals={1} /> <span className="text-base">hPa</span></span>,
      chipSm: <span className="text-[19px] font-black leading-tight"><AnimatedNumber value={d.pS.value} decimals={1} /><br /><span className="text-sm">hPa</span></span>,
      pill: presPill, tip: d.pres?.tip, flashKey: d.pS.value == null ? null : Math.round(d.pS.value * 10),
    },
    {
      key: 'airquality', title: 'Air Quality', explore: 'pm25',
      icon: <WindIcon active={d.aq.ready} color={d.aq.tone === 'alert' ? '#ef4444' : d.aq.tone === 'watch' ? '#f59e0b' : '#39b6ff'} />,
      state: d.mS.kind === 'disconnected' ? 'disconnected' : d.mS.kind === 'error' ? 'error' : 'ok',
      chip: d.aq.ready ? (
        <div className="leading-tight"><div className="text-[24px] font-black"><AnimatedNumber value={d.aq.v} decimals={1} /></div><div className="text-[12.5px] font-extrabold">µg/m³ · 24-hour average</div></div>
      ) : (
        <div className="leading-tight"><div className="text-[15px] font-extrabold">24-hour particle average</div>
          {!rawSummaryBusy && <div className="mt-0.5 text-[12px] font-bold text-ink-soft">{d.aq.hoursCovered} of {AQ_MIN_HOURS} hours so far</div>}</div>
      ),
      chipSm: (
        <div className="leading-tight">
          {d.aq.ready
            ? <div className="text-[22px] font-black"><AnimatedNumber value={d.aq.v} decimals={1} /></div>
            : <div className="text-[13px] font-black">{rawSummaryBusy ? '…' : `${d.aq.hoursCovered}/${AQ_MIN_HOURS} h`}</div>}
          <div className="text-[12px] font-extrabold">24 h avg</div></div>
      ),
      pill: aqPill, tip: d.aq.ready ? `${d.aq.short ? d.aq.label + '. ' : ''}Sensor estimate, not official AQI.` : "Collecting today's average. Sensor estimate, not official AQI.", flashKey: null,
    },
    {
      key: 'pm25', title: 'Tiny Particles (PM2.5)', explore: 'pm25',
      icon: <ParticlesIcon pm={d.mS.value} />,
      state: d.mS.kind,
      chip: <span className="text-[26px] font-black leading-none"><AnimatedNumber value={d.mS.value} decimals={0} /> <span className="text-sm">µg/m³</span></span>,
      chipSm: <span className="text-[22px] font-black leading-tight"><AnimatedNumber value={d.mS.value} decimals={0} /><br /><span className="text-sm">µg/m³</span></span>,
      pill: d.pm, tip: d.pm?.tip, note: 'Right now · Sensor estimate', flashKey: d.mS.value,
    },
    {
      key: 'voc', title: 'Air Gases (VOCs)', explore: 'voc',
      icon: <FlaskIcon idx={d.voc?.idx ?? null} warming={d.voc?.warming} />,
      state: d.vS.kind,
      chip: <span className="text-[17px] font-black leading-tight">Gas index:<br /><span className="text-[22px]">{d.voc?.idx != null ? <AnimatedNumber value={d.voc.idx} decimals={0} /> : '—'}</span></span>,
      chipSm: <span className="text-[15px] font-black leading-tight">Index:<br /><span className="text-[22px]">{d.voc?.idx != null ? <AnimatedNumber value={d.voc.idx} decimals={0} /> : '—'}</span></span>,
      pill: d.voc, tip: d.voc?.tip, flashKey: d.voc?.idx,
    },
    {
      key: 'nox', title: 'Pollution Gases (NOx)', explore: 'nox',
      icon: <FactoryIcon idx={d.nox?.idx ?? null} warming={d.nox?.warming} />,
      state: d.nS.kind,
      chip: <span className="text-[17px] font-black leading-tight">Gas index:<br /><span className="text-[22px]">{d.nox?.idx != null ? <AnimatedNumber value={d.nox.idx} decimals={0} /> : '—'}</span></span>,
      chipSm: <span className="text-[15px] font-black leading-tight">Index:<br /><span className="text-[22px]">{d.nox?.idx != null ? <AnimatedNumber value={d.nox.idx} decimals={0} /> : '—'}</span></span>,
      pill: d.nox, tip: d.nox?.tip, flashKey: d.nox?.idx,
    },
    {
      key: 'water', title: 'Rain', explore: 'water',
      icon: <RainIcon raining={!!d.rain?.raining} />,
      state: d.wS.kind,
      chip: <span className="text-[26px] font-black leading-none">{d.rain ? (d.rain.raining ? 'Wet' : '—') : '—'}</span>,
      pill: d.rain, tip: d.rain?.tip, flashKey: d.rain ? String(d.rain.raining) : null,
    },
  ];

  // When the station has gone quiet the values are old: keep them visible but
  // mark them as the last reading, and drop live advice and flash effects.
  const neverReported = !latest?.ts;
  const shownCards = neverReported
    ? cards.map(c => ({ ...c, state: 'waiting', flashKey: null }))
    : offline
    ? cards.map(c => ({
        ...c,
        pill: c.pill && { ...c.pill, tone: 'off' },
        tip: latest?.ts ? `As of ${lastSeenText}` : c.tip,
        note: c.note ? 'Last reading · Sensor estimate' : c.note,
        flashKey: null,
      }))
    : cards;

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-32 pt-4 md:px-6 md:pb-10 md:pt-6">
      {/* Hero */}
      <section className="relative mb-4 flex items-center gap-3 md:mb-6 md:gap-8 md:overflow-hidden md:pb-2">
        <div className="flex shrink-0 items-center gap-2 md:gap-4">
          <div className="card-in" style={{ animationDelay: '0ms' }}>
            <Lumi mood={mood} size={150} className="h-[110px] w-[110px] md:h-[170px] md:w-[170px]" />
          </div>
          <div className="card-in relative max-w-[210px] rounded-[26px] bg-white px-4 py-3 shadow-card md:max-w-[250px]" style={{ animationDelay: '80ms' }}>
            <span aria-hidden className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 bg-white" />
            <p className="relative text-[20px] font-black leading-tight text-ink md:text-[24px]">Hi! I'm Lumi!</p>
            <p className="relative mt-1 text-[14px] font-bold leading-snug text-ink md:text-[15.5px]">{message}</p>
          </div>
        </div>

        <div className="hidden h-28 w-px bg-white/30 md:block" />

        <div className="card-in relative hidden min-w-0 flex-1 md:block" style={{ animationDelay: '140ms' }}>
          <h1 className="text-[32px] font-black leading-[1.1] tracking-tight text-white lg:text-[44px] xl:text-[52px]">
            {headPre}
            {headWord && (
              <span className="relative inline-block">
                {headWord}
                <svg viewBox="0 0 200 14" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none" aria-hidden>
                  <path d="M2 10 Q50 0 100 7 T198 6" stroke="#39b6ff" strokeWidth="4.5" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            )}
            {headPost}
          </h1>
          <p className="mt-3 text-base font-semibold text-white/90 lg:text-xl">{sub}</p>
        </div>
        <Hills />
      </section>

      <SkyBanner part={part} raining={!!d.rain?.raining && !offline} temp={d.tF} tempInfoObj={d.temp}
                 disconnected={d.tS.kind !== 'ok'} offline={offline} />

      {/* Cards */}
      <section className="mt-4 grid grid-cols-2 gap-3 md:mt-0 md:gap-4 lg:grid-cols-4" aria-label="Station readings">
        {shownCards.map((c, i) => (
          <MetricCard
            key={c.key}
            title={c.title}
            icon={c.icon}
            chip={c.chip}
            chipSm={c.chipSm}
            pill={c.pill}
            tip={c.tip}
            note={c.note}
            state={c.state}
            flashKey={c.flashKey}
            delay={200 + i * 60}
            onExplore={() => onExplore(c.explore)}
          />
        ))}
      </section>

      {/* Prompt */}
      <button
        onClick={onAsk}
        className="card-in mt-5 flex w-full items-center gap-5 rounded-3xl border-2 border-sky-300/70 bg-navy-700/50 px-5 py-4 text-left transition hover:bg-navy-700/80 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40 md:mt-6 md:px-8 md:py-5"
        style={{ animationDelay: '700ms' }}
      >
        <Binoculars />
        <span className="h-10 w-px bg-white/40" />
        <span className="relative text-[24px] font-black leading-tight text-white md:text-[34px]">
          What do you <span className="relative inline-block">notice<svg viewBox="0 0 200 10" className="absolute -bottom-1.5 left-0 w-full" preserveAspectRatio="none" aria-hidden><path d="M2 6 Q60 0 120 5 T198 4" stroke="#7ed957" strokeWidth="4" fill="none" strokeLinecap="round" /></svg></span> in your neighborhood?
        </span>
      </button>
    </div>
  );
}
