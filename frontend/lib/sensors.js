// Turns raw station readings into the plain-language states the UI shows.
// Everything here is derived from real readings. When the data needed for a
// label does not exist yet, the function returns an explicit "collecting" /
// "warming" / "disconnected" state instead of guessing.

const MIN = 60 * 1000;

// ─── Freshness ────────────────────────────────────────────────────────────
// Stations in battery-saver mode send a burst of readings, then sleep ~5 min,
// so a gap of several minutes is normal. "Live" means a reading arrived in the
// last 3 minutes; beyond 20 minutes we call the station offline.
export function freshness(ts, now = Date.now()) {
  if (!ts) return { state: 'none', ageMs: null };
  const ageMs = Math.max(0, now - new Date(ts).getTime());
  if (ageMs <= 3 * MIN)  return { state: 'live',    ageMs };
  if (ageMs <= 20 * MIN) return { state: 'recent',  ageMs };
  return { state: 'offline', ageMs };
}

export function agoText(ageMs) {
  if (ageMs == null) return '';
  const m = Math.round(ageMs / MIN);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

export function dayPart(hour) {
  if (hour >= 5  && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

// ─── Small helpers ────────────────────────────────────────────────────────
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
export const toF = (v, unit) => (v == null ? null : unit === 'C' ? (v * 9) / 5 + 32 : v);

// Every sensor reports { status, value, unit }. Returns a normalized view or
// a non-ok marker so cards can show "Not connected" / "Sensor error".
export function sensorState(s) {
  if (!s || s.status === 'disconnected') return { kind: 'disconnected' };
  if (s.status === 'error')              return { kind: 'error' };
  return { kind: 'ok', value: num(s.value), unit: s.unit, raw: s };
}

// Dew point (°F) from temperature (°F) and relative humidity (%), Magnus formula.
export function dewPointF(tF, rh) {
  if (tF == null || rh == null || rh <= 0) return null;
  const c = ((tF - 32) * 5) / 9;
  const g = Math.log(rh / 100) + (17.62 * c) / (243.12 + c);
  const dp = (243.12 * g) / (17.62 - g);
  return (dp * 9) / 5 + 32;
}

// ─── Per-sensor interpretation ────────────────────────────────────────────
// tone: 'calm' (blue) | 'watch' (amber) | 'alert' (orange/red) | 'info' (purple) | 'off' (grey)

export function tempInfo(value, unit) {
  const f = toF(value, unit);
  if (f == null) return null;
  if (f < 32) return { f, label: 'Freezing',    tip: 'Below freezing. Bundle up.',         tone: 'calm' };
  if (f < 45) return { f, label: 'Cold',        tip: 'Wear a warm coat.',                  tone: 'calm' };
  if (f < 60) return { f, label: 'Cool',        tip: 'Bring a jacket.',                    tone: 'calm' };
  if (f < 72) return { f, label: 'Comfortable', tip: 'A comfortable temperature.',         tone: 'calm' };
  if (f < 85) return { f, label: 'Warm',        tip: 'Light clothes are fine.',            tone: 'calm' };
  if (f < 95) return { f, label: 'Hot',         tip: 'Drink water and find shade.',        tone: 'watch' };
  return             { f, label: 'Very hot',    tip: 'Limit time outside and stay cool.',  tone: 'alert' };
}

// Comfort follows dew point (how the air actually feels), not raw humidity:
// 61% humidity at 52°F has a 38°F dew point and feels dry.
export function humidityInfo(rh, tF) {
  if (rh == null) return null;
  const dew = dewPointF(tF, rh);
  if (dew == null) {
    if (rh < 30) return { rh, dew, label: 'Dry',         tip: 'The air feels dry.',         tone: 'calm' };
    if (rh < 60) return { rh, dew, label: 'Comfortable', tip: 'The air feels comfortable.', tone: 'calm' };
    return             { rh, dew, label: 'Humid',       tip: 'The air feels damp.',        tone: 'watch' };
  }
  if (dew < 40) return { rh, dew, label: 'Dry',         tip: 'The air feels dry.',              tone: 'calm' };
  if (dew < 55) return { rh, dew, label: 'Comfortable', tip: 'The air feels comfortable.',      tone: 'calm' };
  if (dew < 65) return { rh, dew, label: 'Humid',       tip: 'The air feels a bit sticky.',     tone: 'watch' };
  if (dew < 70) return { rh, dew, label: 'Muggy',       tip: 'The air feels muggy.',            tone: 'watch' };
  return               { rh, dew, label: 'Oppressive',  tip: 'The air feels heavy and sticky.', tone: 'alert' };
}

// Pressure tendency over ~3 hours (hPa). `delta` is null until there are 3
// hours of data, in which case we say so instead of claiming "steady".
export function pressureInfo(hpa, delta) {
  if (hpa == null) return null;
  if (delta == null) return { hpa, delta, label: 'Collecting', tip: 'Need about 3 hours of data for the trend.', tone: 'info' };
  const a = Math.abs(delta);
  if (a < 1)  return { hpa, delta, label: 'Steady',  tip: 'No big change in pressure.',           tone: 'calm' };
  if (delta > 0) {
    return a < 3
      ? { hpa, delta, label: 'Rising',       tip: 'Pressure is slowly rising.',             tone: 'calm' }
      : { hpa, delta, label: 'Rising fast',  tip: 'Pressure is rising quickly.',            tone: 'watch' };
  }
  return a < 3
    ? { hpa, delta, label: 'Falling',      tip: 'Pressure is dropping. Weather may change.', tone: 'watch' }
    : { hpa, delta, label: 'Falling fast', tip: 'Pressure is dropping quickly. Watch the sky.', tone: 'alert' };
}

// Instantaneous PM2.5 (µg/m³). Breakpoints follow the U.S. EPA PM2.5 AQI
// categories (2024 revision: Good 0–9.0, Moderate 9.1–35.4, ...).
export function pm25Info(v) {
  if (v == null) return null;
  if (v <= 9.0)   return { v, label: 'Low',       tip: 'Few fine particles right now.',                 tone: 'calm' };
  if (v <= 35.4)  return { v, label: 'Moderate',  tip: 'Some fine particles in the air.',               tone: 'watch' };
  if (v <= 55.4)  return { v, label: 'High',      tip: 'Many fine particles. Sensitive people take care.', tone: 'alert' };
  if (v <= 125.4) return { v, label: 'Very high', tip: 'Lots of fine particles. Limit time outside.',   tone: 'alert' };
  return                 { v, label: 'Extreme',   tip: 'Hazardous particle levels. Stay indoors.',      tone: 'alert' };
}

// 24-hour PM2.5 average → EPA-style category. Needs data from at least 12
// different hours of the last 24; before that we say we are still collecting.
export const AQ_MIN_HOURS = 12;
export function airQualityInfo(pm) {
  if (!pm || pm.avg24h == null || pm.hoursCovered < AQ_MIN_HOURS) {
    return { ready: false, hoursCovered: pm?.hoursCovered || 0, label: 'Collecting', tone: 'info' };
  }
  const v = pm.avg24h;
  const out = { ready: true, v, hoursCovered: pm.hoursCovered };
  if (v <= 9.0)   return { ...out, label: 'Good',                   tone: 'calm' };
  if (v <= 35.4)  return { ...out, label: 'Moderate',               tone: 'watch' };
  if (v <= 55.4)  return { ...out, label: 'Unhealthy for sensitive groups', short: 'Sensitive groups', tone: 'alert' };
  if (v <= 125.4) return { ...out, label: 'Unhealthy',              tone: 'alert' };
  if (v <= 225.4) return { ...out, label: 'Very unhealthy',         tone: 'alert' };
  return                 { ...out, label: 'Hazardous',              tone: 'alert' };
}

// VOC index (Sensirion): the sensor normalises itself so ~100 means "typical
// for this place over the last day". 0 means the sensor is still warming up.
export function vocInfo(idx) {
  if (idx == null || idx <= 0) return { idx: null, label: 'Warming up', tip: 'The sensor is still getting ready.', tone: 'info', warming: true };
  if (idx < 60)   return { idx, label: 'Lower',     tip: 'Fewer gases than usual here.',  tone: 'calm' };
  if (idx <= 150) return { idx, label: 'Usual',     tip: 'Compared with usual here.',     tone: 'calm' };
  if (idx <= 250) return { idx, label: 'Higher',    tip: 'More gases than usual here.',   tone: 'watch' };
  if (idx <= 400) return { idx, label: 'High',      tip: 'Many more gases than usual.',   tone: 'alert' };
  return                 { idx, label: 'Very high', tip: 'Far more gases than usual.',    tone: 'alert' };
}

// NOx index: 1 is the clean baseline and it only climbs during events
// (exhaust, gas stoves, combustion), so the thresholds are much lower.
export function noxInfo(idx) {
  if (idx == null || idx <= 0) return { idx: null, label: 'Warming up', tip: 'The sensor is still getting ready.', tone: 'info', warming: true };
  if (idx <= 10)  return { idx, label: 'Usual',     tip: 'Compared with usual here.',        tone: 'calm' };
  if (idx <= 50)  return { idx, label: 'Higher',    tip: 'A little more than usual here.',   tone: 'watch' };
  if (idx <= 150) return { idx, label: 'High',      tip: 'Exhaust-type gases are elevated.', tone: 'alert' };
  return                 { idx, label: 'Very high', tip: 'Exhaust-type gases are far above usual.', tone: 'alert' };
}

// Rain: trust the station's own verdict (`state`), which uses the threshold
// calibrated in the firmware. Only fall back to the raw value if it is missing.
export const WATER_RAIN_THRESHOLD = 210;
export function rainInfo(s) {
  const raw = num(s?.value);
  const raining = s?.state ? s.state === 'raining' : raw != null && raw <= WATER_RAIN_THRESHOLD;
  return raining
    ? { raining: true,  raw, label: 'Wet', tip: 'Water detected on the sensor.',    tone: 'watch' }
    : { raining: false, raw, label: 'Dry', tip: 'No water on the sensor right now.', tone: 'calm' };
}

// ─── Trends ───────────────────────────────────────────────────────────────
// 3-hour pressure change from the 15-minute buckets. Returns null unless the
// data really reaches back ~3 hours.
export function pressureDelta3h(buckets, currentHpa, now = Date.now()) {
  if (currentHpa == null || !buckets?.length) return null;
  const target = now - 3 * 60 * MIN;
  const past = buckets.filter(b => b.pressure != null && Math.abs(b.t - target) <= 30 * MIN);
  if (!past.length) return null;
  const avg = past.reduce((s, b) => s + b.pressure, 0) / past.length;
  return currentHpa - avg;
}

export function series(buckets, key) {
  return (buckets || []).filter(b => b[key] != null).map(b => ({ t: b.t, v: b[key] }));
}

// ─── Overall mood (drives Lumi's glow and face) ───────────────────────────
const SEVERITY = { off: 0, info: 0, calm: 1, watch: 2, alert: 3 };

export function overallMood({ fresh, aq, pm, voc, nox }) {
  if (fresh.state === 'offline' || fresh.state === 'none') return 'offline';
  const parts = [aq?.ready ? aq.tone : null, pm?.tone, voc?.warming ? null : voc?.tone, nox?.warming ? null : nox?.tone].filter(Boolean);
  if (!parts.length) return 'warming';
  const worst = Math.max(...parts.map(t => SEVERITY[t] ?? 0));
  if (worst >= 3) return 'poor';
  if (worst === 2) return 'moderate';
  return 'good';
}

export function lumiMessage(mood, lastSeenText) {
  switch (mood) {
    case 'offline':  return lastSeenText ? `I haven't heard from the station since ${lastSeenText}.` : "I haven't heard from the station yet.";
    case 'warming':  return "The sensors are warming up. I'll have numbers soon.";
    case 'moderate': return "Some readings are a bit higher than usual. Let's take a look.";
    case 'poor':     return 'Heads up! Some readings are high right now.';
    default:         return "Let's check today's air, weather, and environment.";
  }
}
