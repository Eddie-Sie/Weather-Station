import { useEffect } from 'react';
import AssistantPanel from './AssistantPanel';
import { AQ_MIN_HOURS } from '../lib/sensors';
import {
  ThermometerIcon, DropletIcon, GaugeIcon, WindIcon, ParticlesIcon, FlaskIcon, FactoryIcon, RainIcon,
} from './MetricIcons';

const TOPICS = [
  {
    icon: <ThermometerIcon f={52} />, title: 'Temperature',
    body: 'How warm or cold the air is, measured by a small sensor at the station. We show it in °F and describe it in everyday words, like cool or warm.',
  },
  {
    icon: <DropletIcon rh={61} />, title: 'Humidity and dew point',
    body: 'Humidity is how much water vapor is in the air. The dew point tells you how the air actually feels: under 40°F feels dry, above 65°F starts to feel muggy. Our label uses the dew point.',
  },
  {
    icon: <GaugeIcon hpa={1013} />, title: 'Air pressure',
    body: 'The weight of the air above us. We compare now with about 3 hours ago. Dropping pressure often comes before clouds, wind or rain. Rising pressure often means calmer weather. It needs about 3 hours of data before we show a trend.',
  },
  {
    icon: <ParticlesIcon pm={8} />, title: 'Tiny particles (PM2.5)',
    body: 'Specks of smoke, dust and exhaust that are about 30 times thinner than a human hair, small enough to get deep into your lungs. Our sensor is a low-cost laser sensor: great for spotting changes, but it is an estimate, not an official monitor.',
  },
  {
    icon: <WindIcon />, title: 'Air quality (24-hour average)',
    body: `We average the tiny particles over the last 24 hours and sort it into the same categories the U.S. EPA uses. We only show it once we have readings from at least ${AQ_MIN_HOURS} different hours, so until then the card says it is still collecting. It is a sensor estimate, not the official AQI.`,
  },
  {
    icon: <FlaskIcon idx={96} />, title: 'Air gases (VOCs)',
    body: 'Volatile organic compounds are gases from things like paint, cleaning products, cooking and fuel. The sensor gives an index where about 100 means typical for this place over the last day. Higher means more gases than usual.',
  },
  {
    icon: <FactoryIcon idx={1} />, title: 'Pollution gases (NOx)',
    body: 'Nitrogen oxides come from burning fuel, like car exhaust and gas stoves. The index sits near 1 when the air is clear of them and climbs when exhaust-type gases show up.',
  },
  {
    icon: <RainIcon raining={false} />, title: 'Rain',
    body: 'A water sensor that reacts when drops land on it. It tells us whether water is on the sensor right now. It does not measure how much rain has fallen.',
  },
];

export default function LearnView({ deviceId, deviceLabel, focusAsk, onFocusDone }) {
  useEffect(() => {
    if (!focusAsk) return;
    const el = document.getElementById('ask-lumi');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onFocusDone && onFocusDone();
  }, [focusAsk]);

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-32 pt-5 md:px-6 md:pb-10">
      <h2 className="text-[28px] font-black leading-tight text-white md:text-[34px]">Learn</h2>
      <p className="mb-5 text-base font-semibold text-white/80">What each card measures, and what the words mean.</p>

      <section className="grid gap-3 md:grid-cols-2 md:gap-4">
        {TOPICS.map((t, i) => (
          <article key={t.title} className="card-in flex gap-4 rounded-[24px] bg-white p-4 shadow-card md:p-5" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="shrink-0">{t.icon}</div>
            <div>
              <h3 className="text-xl font-black text-ink">{t.title}</h3>
              <p className="mt-1 text-[15px] font-semibold leading-snug text-ink-soft">{t.body}</p>
            </div>
          </article>
        ))}
      </section>

      <section id="ask-lumi" className="mt-8" style={{ scrollMarginTop: '7rem' }}>
        <h2 className="text-[26px] font-black leading-tight text-white md:text-[30px]">Ask Lumi</h2>
        <p className="mb-3 text-base font-semibold text-white/80">What do you notice in your neighborhood? Ask about the readings.</p>
        <div className="overflow-hidden rounded-[24px] bg-white shadow-card">
          <AssistantPanel deviceId={deviceId} deviceLabel={deviceLabel} />
        </div>
      </section>
    </div>
  );
}
