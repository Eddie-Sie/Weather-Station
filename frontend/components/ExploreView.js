import { useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceArea,
} from 'recharts';
import { WATER_RAIN_THRESHOLD } from '../lib/sensors';

// ─────────────────────────────────────────────────────────────
// Sensor metadata
// ─────────────────────────────────────────────────────────────
const SENSOR_LABELS = {
  temperature: 'Temperature',
  humidity:    'Humidity',
  pressure:    'Air Pressure',
  pm25:        'Tiny Particles (PM2.5)',
  voc:         'Air Gases (VOC index)',
  nox:         'Pollution Gases (NOx index)',
  water:       'Rain sensor (raw)',
};

const UNITS = { temperature: '°F', humidity: '%', pressure: 'hPa', pm25: 'µg/m³', voc: '', nox: '', water: '' };

// Y axis follows the data so small changes stay visible (a fixed 300-1200 hPa
// axis turns real pressure into a flat line). Floors keep tiny wiggles honest.
function yDomain(key, vals) {
  const nums = vals.filter(v => typeof v === 'number');
  if (!nums.length) return key === 'water' ? [0, 1023] : [0, 'auto'];
  const lo = Math.min(...nums), hi = Math.max(...nums);
  if (key === 'water')    return [0, 1023];
  if (key === 'humidity') return [Math.max(0, Math.floor(lo - 5)), Math.min(100, Math.ceil(hi + 5))];
  if (key === 'temperature') return [Math.floor(lo - 4), Math.ceil(hi + 4)];
  if (key === 'pressure') { const mid = (lo + hi) / 2, half = Math.max((hi - lo) / 2 + 1, 3); return [Math.floor(mid - half), Math.ceil(mid + half)]; }
  const floor = { voc: 300, nox: 20, pm25: 20 }[key] || 10;
  return [0, Math.ceil(Math.max(floor, hi * 1.2))];
}

// Background bands use the same temperature words as the home card.
const ZONES_BG = {
  temperature: [
    { y1: -60, y2: 32,  color: '#3b82f6', opacity: 0.12 },
    { y1: 32,  y2: 45,  color: '#60a5fa', opacity: 0.10 },
    { y1: 45,  y2: 60,  color: '#38bdf8', opacity: 0.08 },
    { y1: 60,  y2: 72,  color: '#22c55e', opacity: 0.10 },
    { y1: 72,  y2: 85,  color: '#f59e0b', opacity: 0.10 },
    { y1: 85,  y2: 95,  color: '#f97316', opacity: 0.12 },
    { y1: 95,  y2: 160, color: '#ef4444', opacity: 0.14 },
  ],
};

// Colors follow the same thresholds as the home cards (lib/sensors.js).
function zoneColor(key, value) {
  if (value == null) return '#94a3b8';
  if (key === 'voc') {
    if (value <= 150) return '#22c55e';
    if (value <= 250) return '#f59e0b';
    return '#ef4444';
  }
  if (key === 'nox') {
    if (value <= 10) return '#22c55e';
    if (value <= 50) return '#f59e0b';
    return '#ef4444';
  }
  if (key === 'pm25') {
    if (value <= 9.0)  return '#22c55e';
    if (value <= 35.4) return '#f59e0b';
    if (value <= 55.4) return '#f97316';
    return '#ef4444';
  }
  // The firmware calls it raining when the raw reading is at or below its threshold.
  if (key === 'water') return value <= WATER_RAIN_THRESHOLD ? '#3b82f6' : '#22c55e';
  return '#0b3d91';
}

const ZONE_LEGENDS = {
  temperature: [
    { label: 'Freezing (<32°F)',  color: '#3b82f6' },
    { label: 'Cold (<45)',        color: '#60a5fa' },
    { label: 'Cool (<60)',        color: '#38bdf8' },
    { label: 'Comfortable (<72)', color: '#22c55e' },
    { label: 'Warm (<85)',        color: '#f59e0b' },
    { label: 'Hot (<95)',         color: '#f97316' },
    { label: 'Very hot',          color: '#ef4444' },
  ],
  voc:  [
    { label: 'Usual (≤150)',    color: '#22c55e' },
    { label: 'Higher (≤250)',   color: '#f59e0b' },
    { label: 'High (>250)',     color: '#ef4444' },
  ],
  nox: [
    { label: 'Usual (≤10)',     color: '#22c55e' },
    { label: 'Higher (≤50)',    color: '#f59e0b' },
    { label: 'High (>50)',      color: '#ef4444' },
  ],
  pm25: [
    { label: 'Low (≤9 µg/m³)',  color: '#22c55e' },
    { label: 'Moderate (≤35)',  color: '#f59e0b' },
    { label: 'High (≤55)',      color: '#f97316' },
    { label: 'Very high (>55)', color: '#ef4444' },
  ],
  water: [
    { label: 'Dry',   color: '#22c55e' },
    { label: 'Wet',   color: '#3b82f6' },
  ],
};


// ─────────────────────────────────────────────────────────────
// Chart tick helpers (unchanged)
// ─────────────────────────────────────────────────────────────
// Ticks land on round local hours. The step follows how much time the chart covers.
function ticksForSpan(min, max) {
  if (!min || !max || max - min < 60 * 60 * 1000) return undefined;
  const H = 3600 * 1000, span = max - min;
  const step = span <= 8 * H ? 1 : span <= 30 * H ? 6 : span <= 4 * 24 * H ? 12 : 24;
  const start = new Date(min);
  start.setMinutes(0, 0, 0);
  start.setHours(Math.ceil(start.getHours() / step) * step);
  const ticks = [];
  for (let t = start.getTime(); t <= max; t += step * H) ticks.push(t);
  return ticks.length ? ticks : undefined;
}

function formatTick(t) {
  const d = new Date(t), h = d.getHours();
  if (h === 0) return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
}

function displayUnit(u) {
  if (u === 'F') return '°F';
  if (u === 'C') return '°C';
  return u || '';
}

function formatValue(key, v) {
  if (v == null) return '—';
  if (typeof v !== 'number') return v;
  if (key === 'temperature' || key === 'pressure') return v.toFixed(1);
  return Math.round(v);
}


// ─────────────────────────────────────────────────────────────
// Explore screen: one history chart per sensor
// ─────────────────────────────────────────────────────────────
const cardStyle = {
  background: '#ffffff',
  borderRadius: '24px',
  padding: '1.1rem 1.2rem',
  marginBottom: '1rem',
  boxShadow: '0 10px 30px -12px rgba(2,10,35,.55)',
};

export default function ExploreView({ history, device, focusKey, onFocusDone }) {
  // Jump to the chart the user tapped "Explore the data" on.
  useEffect(() => {
    if (!focusKey) return;
    const el = document.getElementById(`chart-${focusKey}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onFocusDone && onFocusDone();
  }, [focusKey, history.length]);

  function exportCsv() {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const fmtLocal = (d) => {
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };
    const rows = [['timestamp_local', 'timezone', ...Object.keys(SENSOR_LABELS)]];
    for (const r of history) {
      rows.push([
        fmtLocal(new Date(r.ts)), tz,
        ...Object.keys(SENSOR_LABELS).map(k => r.sensors?.[k]?.value ?? ''),
      ]);
    }
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `${device?.deviceId || 'device'}-readings-${fmtLocal(new Date()).slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-32 pt-5 md:px-6 md:pb-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[28px] font-black leading-tight text-white md:text-[34px]">Explore the data</h2>
          <p className="text-base font-semibold text-white/80">Latest {history.length.toLocaleString()} readings from this station.</p>
        </div>
        <button onClick={exportCsv} className="rounded-full border-2 border-sky-300/70 bg-white/5 px-5 py-2 text-base font-extrabold text-white hover:bg-white/15">
          Export CSV
        </button>
      </div>

      {history.length === 0 && (
        <div style={cardStyle}><p className="font-bold text-ink">No readings yet. They will appear here as soon as the station reports.</p></div>
      )}

      {Object.keys(SENSOR_LABELS).map(k => {
        const data = history
          .map(r => ({
            ts: new Date(r.ts).getTime(),
            value: typeof r.sensors?.[k]?.value === 'number' && r.sensors?.[k]?.status === 'ok' ? r.sensors[k].value : null,
          }))
          .sort((a, b) => a.ts - b.ts);

        const bgZones    = ZONES_BG[k] || [];
        const legends    = ZONE_LEGENDS[k] || [];
        const useDynLine = !ZONES_BG[k];
        const latestVal  = data.filter(d => d.value != null).slice(-1)[0]?.value ?? null;
        const lineColor  = useDynLine ? zoneColor(k, latestVal) : '#0b3d91';

        return (
          <div key={k} id={`chart-${k}`} style={{ ...cardStyle, scrollMarginTop: '7rem' }}>
            <h3 style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.5rem', color: '#0c2247' }}>
              {SENSOR_LABELS[k]}{UNITS[k] ? <span style={{ fontWeight: 700, color: '#64748b', fontSize: '0.95rem' }}> ({UNITS[k]})</span> : null}
            </h3>

            {legends.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', marginBottom: '0.5rem' }}>
                {legends.map(l => (
                  <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', fontWeight: 700, color: '#4a5f85' }}>
                    <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: l.color }} />
                    {l.label}
                  </span>
                ))}
              </div>
            )}

            <div style={{ width: '100%', height: 190 }}>
              <ResponsiveContainer>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" />
                  {bgZones.map((z, i) => (
                    <ReferenceArea key={i} y1={z.y1} y2={z.y2} fill={z.color} fillOpacity={z.opacity} ifOverflow="hidden" />
                  ))}
                  <XAxis
                    dataKey="ts" type="number"
                    domain={['dataMin', 'dataMax']} scale="time"
                    ticks={ticksForSpan(data[0]?.ts, data[data.length-1]?.ts)}
                    tickFormatter={formatTick}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <YAxis
                    domain={yDomain(k, data.map(d => d.value))}
                    allowDataOverflow
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    width={42}
                  />
                  <Tooltip
                    labelFormatter={t => new Date(t).toLocaleString()}
                    contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}
                  />
                  <Line type="monotone" dataKey="value" dot={false} stroke={lineColor} strokeWidth={2.5} isAnimationActive={false} connectNulls={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}

      <details style={cardStyle}>
        <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: '1rem', color: '#0c2247' }}>
          Raw readings table ({history.length})
        </summary>
        <div style={{ overflowX: 'auto', maxHeight: '24rem', marginTop: '0.75rem' }}>
          <table style={{ width: '100%', fontSize: '0.72rem', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                <th style={{ padding: '0.3rem 0.5rem', textAlign: 'left' }}>Time</th>
                {Object.keys(SENSOR_LABELS).map(k => (
                  <th key={k} style={{ padding: '0.3rem 0.5rem', textAlign: 'left' }}>{SENSOR_LABELS[k]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map(r => (
                <tr key={r._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.3rem 0.5rem' }}>{new Date(r.ts).toLocaleString()}</td>
                  {Object.keys(SENSOR_LABELS).map(k => (
                    <td key={k} style={{ padding: '0.3rem 0.5rem' }}>
                      {r.sensors?.[k]?.status === 'ok' ? formatValue(k, r.sensors[k].value) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
