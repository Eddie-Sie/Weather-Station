import { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { api, setToken } from '../../lib/api';
import { freshness, agoText } from '../../lib/sensors';
import { useNow } from '../../lib/hooks';
import PageHero from '../../components/PageHero';
import TopBar from '../../components/TopBar';

// Leaflet needs the browser, so it is never rendered on the server.
const StationsMap = dynamic(() => import('../../components/StationsMap'), { ssr: false, loading: () => <div className="h-[260px] animate-pulse rounded-2xl bg-slate-100 md:h-[380px]" /> });

// Sensor keys as the firmware reports them → the short labels shown on a chip.
const SENSORS = [
  { key: 'temperature', label: 'Temp',     tone: 'bg-rose-100 text-rose-800' },
  { key: 'humidity',    label: 'Humid',    tone: 'bg-sky-100 text-sky-800' },
  { key: 'pressure',    label: 'Pressure', tone: 'bg-cyan-100 text-cyan-800' },
  { key: 'voc',         label: 'VOC',      tone: 'bg-amber-100 text-amber-800' },
  { key: 'nox',         label: 'NOx',      tone: 'bg-violet-100 text-violet-800' },
  { key: 'pm25',        label: 'PM2.5',    tone: 'bg-fuchsia-100 text-fuchsia-800' },
  { key: 'water',       label: 'Rain',     tone: 'bg-blue-100 text-blue-800' },
];

// Chips come straight from the station's last report: coloured = working,
// grey = reported as disconnected, red outline = reported an error.
function SensorChips({ status }) {
  const known = SENSORS.filter(s => status && s.key in status);
  if (!known.length) return <span className="text-sm font-semibold text-slate-400">No report yet</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {known.map(s => {
        const st = status[s.key];
        const cls = st === 'ok' ? s.tone
          : st === 'disconnected' ? 'bg-slate-200 text-slate-500 line-through'
          : 'border border-rose-400 bg-white text-rose-700';
        const words = st === 'ok' ? 'working' : st === 'disconnected' ? 'disconnected' : `problem: ${st}`;
        return <span key={s.key} title={`${s.label}: ${words} (last report)`} className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${cls}`}>{s.label}{st !== 'ok' && st !== 'disconnected' ? ' !' : ''}</span>;
      })}
    </div>
  );
}

const DOT = { live: 'bg-emerald-500', recent: 'bg-amber-400', offline: 'bg-slate-400', none: 'bg-slate-300' };

function LastSeen({ ts, now }) {
  if (!ts) return <span className="text-slate-400">never</span>;
  const f = freshness(ts, now);
  const when = new Date(ts).toLocaleString('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return (
    <span className="inline-flex items-center gap-2" title={f.state === 'live' ? 'Reporting now' : `${agoText(f.ageMs)}`}>
      <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[f.state]}`} />
      <span>{when}</span>
    </span>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" />
    </svg>
  );
}

const goBtn = 'inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-lg bg-gradient-to-b from-leaf to-[#3fa52b] px-3 py-1.5 text-sm font-extrabold text-ink shadow-sm transition hover:brightness-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-leaf/50';

export default function Admin() {
  const [me, setMe] = useState(null);
  const [devices, setDevices] = useState(null);   // null while loading
  const [filter, setFilter] = useState('');
  const [err, setErr] = useState('');
  const router = useRouter();
  const now = useNow();

  useEffect(() => {
    (async () => {
      try {
        const who = await api('/api/auth/me');
        if (who.user.role !== 'admin') return router.push('/dashboard');
        setMe(who.user);
        const { devices } = await api('/api/devices?all=1');
        setDevices(devices);
      } catch (e) {
        if (e.status === 401) router.push('/');
        else { setErr(e.message || 'Could not load the stations.'); setDevices([]); }
      }
    })();
  }, []);

  // Most recently heard-from first; stations that never connected go last.
  const sorted = useMemo(() => [...(devices || [])].sort((a, b) =>
    (b.lastSeenAt ? new Date(b.lastSeenAt).getTime() : -1) - (a.lastSeenAt ? new Date(a.lastSeenAt).getTime() : -1)), [devices]);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return sorted.filter(d => !q || (d.deviceId || '').toLowerCase().includes(q)
      || (d.locationName || '').toLowerCase().includes(q)
      || (d.owner?.email || '').toLowerCase().includes(q));
  }, [sorted, filter]);

  function logout() { setToken(null); router.push('/'); }

  const total = devices ? devices.length : 0;
  const placed = (devices || []).filter(d => typeof d.latitude === 'number' && typeof d.longitude === 'number').length;
  const subtitle = devices ? `Manage and explore all ${total} environmental sensing station${total === 1 ? '' : 's'}` : 'Loading stations…';

  return (
    <div className="min-h-screen">
      <Head><title>Admin · All stations · ClimateSignal</title></Head>
      <TopBar me={me} onSignOut={logout} current="admin" />

      <main className="mx-auto w-full max-w-[1180px] px-4 pb-16 pt-6 md:px-6 md:pt-8">
        <PageHero bubble={devices && total === 0 ? 'No stations yet.' : "Let's check all stations!"} title="Admin: All Devices" subtitle={subtitle} />

        {err && <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-[15px] font-bold text-rose-700">{err}</p>}

        <section className="card-in mb-5 rounded-[22px] bg-white p-4 shadow-card md:p-5" style={{ animationDelay: '60ms' }}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-black text-ink"><span aria-hidden>🌍 </span>Station Map</h2>
            {devices && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">{placed} of {total} stations on map</span>}
            <span className="ml-auto flex items-center gap-3 text-xs font-bold text-ink-soft">
              <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Reporting now</span>
              <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-2.5 rounded-full bg-slate-400" />Not reporting</span>
            </span>
          </div>
          <StationsMap devices={devices || []} />
        </section>

        <label className="relative mb-4 block">
          <span className="sr-only">Filter stations</span>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><SearchIcon /></span>
          <input type="search" value={filter} onChange={e => setFilter(e.target.value)}
                 placeholder="Filter by ID, location or owner…"
                 className="w-full rounded-2xl border-2 border-transparent bg-white py-3 pl-11 pr-4 text-base font-semibold text-ink shadow-card placeholder:text-slate-400 focus:border-leaf focus:outline-none md:max-w-[480px]" />
        </label>

        <section className="card-in rounded-[22px] bg-white shadow-card" style={{ animationDelay: '120ms' }}>
          {devices === null && !err && <p className="p-6 text-base font-bold text-ink-soft">Loading stations…</p>}
          {devices && filtered.length === 0 && (
            <p className="p-6 text-base font-bold text-ink-soft">{total === 0 ? 'No stations have been added yet.' : 'No stations match that filter.'}</p>
          )}

          {filtered.length > 0 && (
            <>
              {/* Wide screens: table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-sm font-semibold text-ink">
                  <thead>
                    <tr className="bg-slate-100 text-left text-[13px] font-black text-ink">
                      <th className="rounded-tl-[22px] px-4 py-3">Device ID</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Owner</th>
                      <th className="px-4 py-3">Last Seen</th>
                      <th className="px-4 py-3">Sensors</th>
                      <th className="rounded-tr-[22px] px-4 py-3"><span className="sr-only">Action</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(d => (
                      <tr key={d._id} className="border-t border-slate-200 align-middle hover:bg-slate-50">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px]">{d.deviceId || <span className="text-slate-500">(unpaired)</span>}</td>
                        <td className="px-4 py-3">{d.locationName || '—'}</td>
                        <td className="max-w-[190px] truncate px-4 py-3" title={d.owner?.email || ''}>{d.owner?.email || '—'}</td>
                        <td className="whitespace-nowrap px-4 py-3"><LastSeen ts={d.lastSeenAt} now={now} /></td>
                        <td className="px-4 py-3"><SensorChips status={d.lastStatus} /></td>
                        <td className="px-3 py-3 text-right"><Link href={`/device/${d._id}`} className={goBtn}>{d.deviceId ? 'View Station' : 'View'} <span aria-hidden>→</span></Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Phone and tablet: one card per station */}
              <ul className="divide-y divide-slate-200 lg:hidden">
                {filtered.map(d => (
                  <li key={d._id} className="p-4">
                    <p className="break-words text-base font-black text-ink">
                      {d.deviceId ? <>Device {d.deviceId}{d.locationName ? ` · ${d.locationName}` : ''}</> : <>(unpaired){d.locationName ? ` · ${d.locationName}` : ''}</>}
                    </p>
                    <p className="mt-1 break-all text-sm font-semibold text-ink-soft">Owner: {d.owner?.email || '—'}</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink-soft">Last seen: <LastSeen ts={d.lastSeenAt} now={now} /></p>
                    {d.deviceId && <div className="mt-2"><SensorChips status={d.lastStatus} /></div>}
                    <Link href={`/device/${d._id}`} className={`${goBtn} mt-3 w-full justify-center py-2`}>{d.deviceId ? 'View Station' : 'View'} <span aria-hidden>→</span></Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        {devices && filtered.length > 0 && filter.trim() && <p className="mt-3 text-sm font-bold text-white/70">Showing {filtered.length} of {total} stations</p>}
      </main>
    </div>
  );
}
