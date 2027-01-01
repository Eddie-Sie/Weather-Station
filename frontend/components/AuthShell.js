import { useState } from 'react';
import Lumi from './Lumi';
import { LeafLogo } from './AppHeader';

// Decorative scene only. Nothing here reflects sensor data.
function Scene() {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="authSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc8ff" /><stop offset="1" stopColor="#dff3ff" />
        </linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#authSky)" />

      {/* sun with a friendly face */}
      <g transform="translate(330 150)">
        {[...Array(12)].map((_, i) => (
          <rect key={i} x="-3" y="-78" width="6" height="22" rx="3" fill="#ffc83d" transform={`rotate(${i * 30})`} />
        ))}
        <circle r="46" fill="#ffd84a" />
        <circle cx="-15" cy="-6" r="4" fill="#7a4b00" /><circle cx="15" cy="-6" r="4" fill="#7a4b00" />
        <path d="M-16 10 Q0 26 16 10" stroke="#7a4b00" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="-26" cy="8" r="6" fill="#ffae7a" opacity=".6" /><circle cx="26" cy="8" r="6" fill="#ffae7a" opacity=".6" />
      </g>

      {/* clouds */}
      <g className="cloud-slide" fill="#fff" opacity=".95">
        <g transform="translate(90 120)"><ellipse cx="60" cy="40" rx="70" ry="22" /><ellipse cx="40" cy="26" rx="30" ry="22" /><ellipse cx="80" cy="22" rx="34" ry="26" /></g>
      </g>
      <g className="cloud-slide" fill="#fff" opacity=".9" style={{ animationDelay: '-8s' }}>
        <g transform="translate(560 210)"><ellipse cx="50" cy="34" rx="56" ry="18" /><ellipse cx="34" cy="22" rx="24" ry="18" /><ellipse cx="68" cy="20" rx="28" ry="21" /></g>
      </g>

      {/* hills */}
      <path d="M0 470 Q200 380 420 440 T820 420 T1200 400 V700 H0Z" fill="#a9dd7a" />
      <path d="M0 540 Q260 470 520 530 T1200 500 V700 H0Z" fill="#7ccb52" />
      <path d="M0 620 Q300 570 620 610 T1200 590 V700 H0Z" fill="#4fb23a" />

      {/* wind turbines */}
      {[[585, 425, 1], [665, 445, 0.72]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-4 0 L-2 -120 H2 L4 0Z" fill="#f4f7fb" stroke="#c8d3e3" strokeWidth="1" />
          <g transform="translate(0 -122)">
            <g className="turbine-spin" style={{ animationDuration: `${i ? 19 : 14}s` }}>
              {[0, 120, 240].map(a => <path key={a} d="M-3 0 L0 -62 L3 0Z" fill="#f4f7fb" stroke="#c8d3e3" strokeWidth="1" transform={`rotate(${a})`} />)}
            </g>
            <circle r="5" fill="#dfe7f2" stroke="#c8d3e3" />
          </g>
        </g>
      ))}

      {/* trees */}
      {[[80, 520, 1], [330, 540, 0.8], [760, 470, 0.9], [1010, 440, 1.1], [1130, 490, 0.8]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <rect x="-5" y="0" width="10" height="46" rx="3" fill="#7a4b24" />
          <circle cx="0" cy="-10" r="36" fill="#3aa534" /><circle cx="-22" cy="8" r="24" fill="#2f8f2a" /><circle cx="22" cy="6" r="26" fill="#45b43c" />
        </g>
      ))}

      {/* flowers */}
      {[[40, 640], [140, 660], [420, 650], [700, 640], [930, 655]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle cx="0" cy="-8" r="4" fill="#fff" /><circle cx="6" cy="-2" r="4" fill="#fff" /><circle cx="-6" cy="-2" r="4" fill="#fff" /><circle cx="0" cy="3" r="4" fill="#fff" /><circle cx="0" cy="-2" r="3.5" fill="#ffc83d" />
        </g>
      ))}
    </svg>
  );
}

export default function AuthShell({ bubble, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-white/15 bg-navy-800/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-4 py-3 md:px-6">
          <LeafLogo size={40} />
          <div className="leading-tight">
            <div className="text-[24px] font-black tracking-tight text-white md:text-[30px]">ClimateSignal <span className="text-leaf">AI</span></div>
            <div className="text-[12px] font-bold text-white/80 md:text-sm">Youth Environmental Sensing</div>
          </div>
        </div>
      </header>

      <main className="relative flex-1 overflow-hidden">
        <Scene />
        <div className="relative mx-auto grid min-h-[calc(100vh-72px)] max-w-[1320px] items-center gap-4 px-4 py-6 md:grid-cols-[1fr_minmax(380px,470px)] md:gap-10 md:px-6 md:py-10">
          <div className="flex items-end justify-center gap-2 md:justify-start md:self-center md:gap-6 md:pl-6">
            <Lumi mood="good" size={200} className="h-[120px] w-[120px] shrink-0 md:h-[230px] md:w-[230px]" />
            <div className="card-in relative mb-6 max-w-[230px] rounded-[26px] bg-white px-4 py-3 shadow-card md:mb-28 md:max-w-[270px] md:px-5 md:py-4" style={{ animationDelay: '120ms' }}>
              <span aria-hidden className="absolute -left-2 bottom-5 h-4 w-4 rotate-45 bg-white" />
              <p className="relative text-[16px] font-black leading-snug text-ink md:text-[21px]">{bubble}</p>
            </div>
          </div>

          <div className="card-in w-full rounded-[28px] bg-white p-6 shadow-card md:p-8" style={{ animationDelay: '60ms' }}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

// Shared bits for the login and signup forms.
export function Field({ label, children }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1.5 block text-[15px] font-extrabold text-ink">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  'w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-[17px] font-semibold text-ink placeholder:font-medium focus:border-signal focus:outline-none focus:ring-4 focus:ring-signal/25';

export function PasswordInput({ value, onChange, autoComplete, placeholder = 'Your password' }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'} value={value} onChange={onChange} required
        autoComplete={autoComplete} placeholder={placeholder} className={`${inputClass} pr-14`}
      />
      <button
        type="button" onClick={() => setShow(s => !s)}
        aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}
        className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-signal/30"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
          {show && <path d="M4 20L20 4" />}
        </svg>
      </button>
    </div>
  );
}

export function SubmitButton({ busy, children }) {
  return (
    <button
      disabled={busy}
      className="w-full rounded-full bg-gradient-to-b from-leaf to-[#3fa52b] px-5 py-3.5 text-[20px] font-black text-ink shadow-md transition hover:brightness-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-leaf/50 disabled:opacity-70"
    >
      {busy ? 'One moment…' : children}
    </button>
  );
}

// Friendly, honest messages for what the server can actually say.
export function friendlyError(e) {
  const m = e?.message || '';
  if (m === 'invalid_credentials') return "That email and password don't match. Check them and try again.";
  if (m === 'email_already_registered') return 'That email already has an account. Try logging in instead.';
  if (m === 'password_too_short') return 'Passwords need at least 8 characters.';
  if (m === 'email_and_password_required') return 'Please fill in your email and password.';
  if (/failed to fetch|networkerror|load failed/i.test(m)) return "Couldn't reach the server. It may be waking up, so wait a few seconds and try again.";
  return m || 'Something went wrong. Please try again.';
}

