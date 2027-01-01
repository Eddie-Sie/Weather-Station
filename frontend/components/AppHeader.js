import Link from 'next/link';
import { useState } from 'react';
import { useFlashOnChange } from '../lib/hooks';
import { agoText } from '../lib/sensors';

export function LeafLogo({ size = 40 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <path d="M8 40 C6 22 18 8 42 6 C44 28 32 42 12 42 Z" fill="#7ed957" />
      <path d="M10 40 C18 30 26 22 38 12" stroke="#0a2150" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M22 28 l-6 -1 M28 22 l-6 -2 M33 17 l-5 -3" stroke="#0a2150" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden>
      <path d="M12 2C7.6 2 4 5.5 4 9.8 4 15.6 12 22 12 22s8-6.4 8-12.2C20 5.5 16.4 2 12 2Z" fill="#7ed957" />
      <circle cx="12" cy="9.8" r="3" fill="#0a2150" />
    </svg>
  );
}

// Real connection status. The dot pings once each time a genuinely new
// reading arrives (pingKey changes); it never pulses for show.
export function LivePill({ fresh, pingKey, className = '' }) {
  const ping = useFlashOnChange(pingKey);
  let dot = 'bg-emerald-500', text = 'Live';
  if (fresh.state === 'recent')  { dot = 'bg-amber-400';  text = `Updated ${agoText(fresh.ageMs)}`; }
  if (fresh.state === 'offline') { dot = 'bg-slate-400';  text = `Offline · last seen ${agoText(fresh.ageMs)}`; }
  if (fresh.state === 'none')    { dot = 'bg-slate-400';  text = 'Waiting for data'; }
  return (
    <span className={`inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-base font-extrabold text-ink shadow-md ${className}`} role="status">
      <span className="relative inline-flex h-3 w-3">
        {ping && fresh.state === 'live' && <span className={`live-ping absolute inset-0 rounded-full ${dot}`} />}
        <span className={`relative h-3 w-3 rounded-full ${dot} ${fresh.state === 'live' ? 'live-dot' : ''}`} />
      </span>
      {text}
    </span>
  );
}

const NAV = [
  { key: 'home',     label: 'Home',     icon: (c) => <path d="M3 11.5 12 4l9 7.5V21h-6v-6H9v6H3Z" fill={c} /> },
  { key: 'explore',  label: 'Explore',  icon: (c) => <g fill={c}><rect x="3" y="12" width="4.5" height="9" rx="1.2" /><rect x="9.75" y="6" width="4.5" height="15" rx="1.2" /><rect x="16.5" y="3" width="4.5" height="18" rx="1.2" /></g> },
  { key: 'learn',    label: 'Learn',    icon: (c) => <path d="M12 6.5C10 5 7 4.5 3 5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5Zm0 0V20" stroke={c} strokeWidth="2" fill="none" strokeLinejoin="round" /> },
  { key: 'settings', label: 'Settings', icon: (c) => <g fill="none" stroke={c} strokeWidth="2"><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" strokeLinecap="round" /></g> },
];

export default function AppHeader({ tab, setTab, locationName, fresh, pingKey, onSignOut }) {
  const [menu, setMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-navy-800/85 backdrop-blur-md" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      {/* Desktop */}
      <div className="mx-auto hidden max-w-[1320px] items-center gap-3 px-4 py-3 md:flex lg:gap-5 lg:px-6">
        <button onClick={() => setTab('home')} className="flex shrink-0 items-center gap-2 text-left whitespace-nowrap lg:gap-2.5" aria-label="ClimateSignal AI home">
          <LeafLogo size={44} />
          <span className="text-[26px] font-black leading-none tracking-tight text-white lg:text-[34px]">
            ClimateSignal <span className="text-leaf">AI</span>
          </span>
        </button>
        <span className="mx-1 hidden h-9 w-px bg-white/30 lg:block" />
        <Link href="/dashboard" className="flex min-w-0 items-center gap-2 text-2xl font-black text-white hover:opacity-90" title={`${locationName || 'Your station'} · switch station`}>
          <PinIcon /><span className="hidden truncate lg:inline">{locationName || 'Your station'}</span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:gap-3">
          <LivePill fresh={fresh} pingKey={pingKey} />
          {NAV.filter(n => n.key !== 'home').map(n => {
            const active = tab === n.key;
            return (
              <button
                key={n.key}
                onClick={() => setTab(n.key)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-2 text-base font-extrabold lg:px-5 lg:text-lg transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40 ${
                  active ? 'border-white bg-white text-ink' : 'border-sky-300/70 bg-white/5 text-white hover:bg-white/15'
                }`}
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>{n.icon(active ? '#0c2247' : '#ffffff')}</svg>
                {n.label}
              </button>
            );
          })}
          <button onClick={onSignOut} className="hidden whitespace-nowrap text-sm font-bold text-white/70 underline-offset-4 hover:text-white hover:underline lg:block">Sign out</button>
        </div>
      </div>

      {/* Phone */}
      <div className="md:hidden">
        <div className="relative flex items-center justify-center px-4 pb-1 pt-2.5">
          <button onClick={() => setTab('home')} className="flex flex-col items-center" aria-label="ClimateSignal AI home">
            <span className="flex items-center gap-1.5 text-[26px] font-black leading-none tracking-tight text-white">
              <LeafLogo size={30} />ClimateSignal <span className="text-leaf">AI</span>
            </span>
            <span className="mt-0.5 text-[13px] font-bold text-white/85">Youth Environmental Sensing</span>
          </button>
          <button
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-lg text-white"
            onClick={() => setMenu(m => !m)} aria-label="Menu" aria-expanded={menu}
          >
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></svg>
          </button>
          {menu && (
            <div className="absolute right-3 top-14 z-40 w-48 overflow-hidden rounded-2xl bg-white text-ink shadow-card">
              <Link href="/dashboard" className="block px-4 py-3 text-base font-extrabold hover:bg-slate-50">My stations</Link>
              <button onClick={onSignOut} className="block w-full px-4 py-3 text-left text-base font-extrabold hover:bg-slate-50">Sign out</button>
            </div>
          )}
        </div>
        <div className="mx-4 mt-1 flex items-center justify-between gap-2 border-y border-white/20 py-2">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-1.5 text-[20px] font-black text-white">
            <PinIcon /><span className="truncate">{locationName || 'Your station'}</span>
          </Link>
          <LivePill fresh={fresh} pingKey={pingKey} className="!px-3 !py-1.5 !text-sm shrink-0" />
        </div>
      </div>
    </header>
  );
}

export function BottomNav({ tab, setTab }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-navy-900/95 px-3 pt-2 backdrop-blur md:hidden"
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))' }}
      aria-label="Main"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-between rounded-3xl border border-sky-300/30 bg-navy-700/60 px-1.5 py-1.5">
        {NAV.map(n => {
          const active = tab === n.key;
          return (
            <button
              key={n.key}
              onClick={() => setTab(n.key)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[15px] font-extrabold ${active ? 'text-leaf' : 'text-white/90'}`}
            >
              <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden>{n.icon(active ? '#7ed957' : '#ffffff')}</svg>
              {n.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
