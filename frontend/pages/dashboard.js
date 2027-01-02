import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { api, setToken } from '../lib/api';
import { freshness, agoText } from '../lib/sensors';
import { useNow } from '../lib/hooks';
import Lumi from '../components/Lumi';
import TopBar from '../components/TopBar';
import BackdropDoodles from '../components/BackdropDoodles';
import { inputClass, friendlyError } from '../components/AuthShell';

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

// Friendly picture of a weather station for the empty state.
function StationArt() {
  return (
    <svg viewBox="0 0 160 140" width="150" height="131" aria-hidden className="shrink-0">
      <circle cx="122" cy="32" r="13" fill="#ffd84a" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <rect key={a} x="121" y="10" width="2.6" height="7" rx="1.3" fill="#ffc83d" transform={`rotate(${a} 122 32)`} />)}
      <g fill="#fff" stroke="#c6d6ec" strokeWidth="1.5"><ellipse cx="116" cy="44" rx="26" ry="10" /><circle cx="108" cy="36" r="10" /><circle cx="124" cy="34" r="12" /></g>
      <rect x="20" y="14" width="5" height="64" rx="2" fill="#5b7396" />
      {[18, 26, 34, 42].map(y => <rect key={y} x="10" y={y} width="25" height="5" rx="2.5" fill="#dfe8f5" stroke="#5b7396" />)}
      <rect x="22" y="70" width="60" height="6" rx="3" fill="#5b7396" />
      <rect x="44" y="76" width="8" height="50" rx="3" fill="#5b7396" />
      <rect x="30" y="76" width="52" height="38" rx="10" fill="#ffffff" stroke="#3d5a85" strokeWidth="2.5" />
      <circle cx="48" cy="92" r="3" fill="#17367f" /><circle cx="64" cy="92" r="3" fill="#17367f" />
      <path d="M50 101 Q56 107 62 101" stroke="#17367f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="36" y="124" width="40" height="6" rx="3" fill="#5b7396" />
    </svg>
  );
}

function Binoculars() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="9" cy="21" r="5.5" /><circle cx="23" cy="21" r="5.5" /><path d="M14.5 21h3M5 17l3-11h4l1 6M27 17l-3-11h-4l-1 6" />
    </svg>
  );
}

function statusOf(d, now) {
  if (!d.deviceId) return { tone: 'wait', label: 'Waiting for first connection' };
  const f = freshness(d.lastSeenAt, now);
  if (f.state === 'live')    return { tone: 'live',   label: 'Live' };
  if (f.state === 'recent')  return { tone: 'recent', label: `Updated ${agoText(f.ageMs)}` };
  if (f.state === 'offline') return { tone: 'off',    label: `Offline · last seen ${agoText(f.ageMs)}` };
  return { tone: 'off', label: 'Not reporting yet' };
}

const TONE = {
  live:   'bg-emerald-100 text-emerald-800',
  recent: 'bg-sky-100 text-sky-800',
  off:    'bg-slate-200 text-slate-700',
  wait:   'bg-amber-100 text-amber-800',
};

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [devices, setDevices] = useState(null);      // null = still loading
  const [locationName, setLocationName] = useState('');
  const [err, setErr] = useState('');
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [newCode, setNewCode] = useState(null);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const now = useNow(30000);

  const refresh = useCallback(async () => {
    try {
      const who = await api('/api/auth/me');
      setMe(who.user);
      const { devices } = await api('/api/devices');
      setDevices(devices); setErr('');
    } catch (e) {
      if (e.status === 401) router.push('/');
      else setErr(friendlyError(e));
    }
  }, [router]);

  useEffect(() => {
    refresh();
    const i = setInterval(refresh, 30000);
    return () => clearInterval(i);
  }, [refresh]);

  async function addDevice(e) {
    e.preventDefault();
    setFormErr(''); setBusy(true);
    try {
      const { device } = await api('/api/devices', { method: 'POST', body: { locationName: locationName.trim() } });
      setNewCode(device.pairingCode); setCopied(false);
      setLocationName('');
      refresh();
    } catch (e) { setFormErr(friendlyError(e)); }
    setBusy(false);
  }

  async function copyCode() {
    try { await navigator.clipboard.writeText(newCode); setCopied(true); } catch { /* user can select it by hand */ }
  }

  function logout() { setToken(null); router.push('/'); }

  const empty = devices && devices.length === 0;
  const bubble = empty ? "Let's connect your station!" : devices ? 'Pick a station below.' : 'Getting your stations…';

  return (
    <div className="relative min-h-screen">
      <Head><title>My stations · ClimateSignal</title></Head>
      <BackdropDoodles />
      <div className="relative z-10"><TopBar me={me} onSignOut={logout} /></div>

      <main className="relative z-10 mx-auto w-full max-w-[1000px] px-4 pb-16 pt-6 md:px-6 md:pt-8">
        <div className="mb-5 flex items-center gap-3 md:gap-5">
          <Lumi mood="good" size={150} className="h-[96px] w-[96px] shrink-0 md:h-[150px] md:w-[150px]" />
          <div className="card-in relative rounded-[22px] bg-white px-4 py-2.5 shadow-card md:hidden" style={{ animationDelay: '100ms' }}>
            <span aria-hidden className="absolute -left-1.5 bottom-4 h-3 w-3 rotate-45 bg-white" />
            <p className="relative text-[15px] font-black leading-snug text-ink">Hi! I'm Lumi!<br /><span className="font-bold">{bubble}</span></p>
          </div>
          <div className="card-in relative hidden rounded-[24px] bg-white px-5 py-3 shadow-card md:block" style={{ animationDelay: '100ms' }}>
            <span aria-hidden className="absolute -left-2 bottom-5 h-4 w-4 rotate-45 bg-white" />
            <p className="relative text-[20px] font-black leading-snug text-ink">Hi! I'm Lumi!<br /><span className="text-[17px] font-bold">{bubble}</span></p>
          </div>
          <div className="hidden min-w-0 md:block">
            <h1 className="text-[38px] font-black leading-tight text-white">My Weather Devices</h1>
            <p className="text-lg font-semibold text-white/80">Manage and connect your environmental sensing stations</p>
          </div>
        </div>
        <h1 className="mb-1 text-[30px] font-black leading-tight text-white md:hidden">My Weather Devices</h1>
        <p className="mb-5 text-base font-semibold text-white/80 md:hidden">Manage and connect your environmental sensing stations</p>

        <section className="card-in mb-4 rounded-[22px] bg-white p-5 shadow-card md:p-6" style={{ animationDelay: '60ms' }}>
          <h2 className="mb-3 text-xl font-black text-ink">Add a new device</h2>
          <form onSubmit={addDevice}>
            <label className="relative mb-3 block">
              <span className="sr-only">Location name</span>
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><PinIcon /></span>
              <input className={`${inputClass} pl-11`} placeholder="Location name (e.g. Community Center Kumasi)" required
                     value={locationName} onChange={e => setLocationName(e.target.value)} />
            </label>
            {formErr && <p role="alert" className="mb-3 rounded-xl bg-rose-50 px-4 py-3 text-[15px] font-bold text-rose-700">{formErr}</p>}
            <button disabled={busy} className="w-full rounded-full bg-gradient-to-b from-leaf to-[#3fa52b] px-5 py-3 text-lg font-black text-ink shadow-md transition hover:brightness-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-leaf/50 disabled:opacity-70">
              {busy ? 'Making your code…' : 'Generate pairing code →'}
            </button>
          </form>

          {newCode && (
            <div className="mt-4 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 p-4" aria-live="polite">
              <p className="text-sm font-bold text-ink">Type this code into the Weather Node's setup page:</p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <p className="text-[40px] font-black leading-none tracking-[0.25em] text-amber-900">{newCode}</p>
                <button onClick={copyCode} className="rounded-full border-2 border-amber-400 px-4 py-1.5 text-sm font-extrabold text-amber-900 hover:bg-amber-100">{copied ? 'Copied!' : 'Copy'}</button>
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-600">It stays valid until a device successfully pairs with it.</p>
            </div>
          )}
        </section>

        {err && <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-[15px] font-bold text-rose-700">{err}</p>}

        {empty && (
          <section className="card-in mb-4 flex flex-col items-center gap-4 rounded-[22px] bg-[#eaf3ff] p-5 text-center shadow-card md:flex-row md:p-6 md:text-left" style={{ animationDelay: '120ms' }}>
            <StationArt />
            <div>
              <h2 className="text-[26px] font-black leading-tight text-ink md:text-[30px]">No sensors connected yet.</h2>
              <p className="mt-1 text-base font-semibold text-ink-soft md:text-lg">Add your first station above to start collecting air &amp; weather data.</p>
              <p className="mt-3 inline-block rounded-xl border-2 border-dashed border-slate-300 bg-white/70 px-3 py-2 text-sm font-bold text-ink-soft"><span aria-hidden>💡 </span>Tip: Ask an adult or teacher if you need help setting up your sensor!</p>
            </div>
          </section>
        )}

        {devices && devices.length > 0 && (
          <section className="mb-4 grid gap-3 md:grid-cols-2 md:gap-4" aria-label="Your stations">
            {devices.map((d, i) => {
              const st = statusOf(d, now);
              return (
                <Link key={d._id} href={`/device/${d._id}`}
                      className="card-in group flex flex-col rounded-[22px] bg-white p-5 shadow-card transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-signal/40"
                      style={{ animationDelay: `${120 + i * 50}ms` }}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 break-words text-[21px] font-black leading-tight text-ink">{d.locationName || '(unnamed location)'}</h3>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${TONE[st.tone]}`}>{st.label}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-500">Device ID: {d.deviceId || 'waiting for first connection'}</p>
                  {!d.deviceId && d.pairingCode && <p className="text-sm font-semibold text-slate-500">Pairing code: <span className="font-black tracking-widest text-ink">{d.pairingCode}</span></p>}
                  <span className="mt-4 inline-flex items-center gap-1 self-start rounded-full bg-gradient-to-b from-signal to-signal-dark px-4 py-2 text-[15px] font-extrabold text-white shadow-md group-hover:brightness-110">Open station <span aria-hidden>→</span></span>
                </Link>
              );
            })}
          </section>
        )}

        <div className="flex items-center justify-center gap-3 rounded-[18px] border-2 border-sky-300/60 bg-navy-800/60 px-4 py-4 text-center text-white">
          <Binoculars />
          <p className="text-lg font-black md:text-2xl">What will you discover in your neighborhood today?</p>
        </div>
      </main>
    </div>
  );
}
