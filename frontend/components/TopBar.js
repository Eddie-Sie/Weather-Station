import Link from 'next/link';
import BrandLogo from './BrandLogo';

// Slim header for pages that sit outside a single station (station list, admin).
export default function TopBar({ me, onSignOut, current }) {
  const onAdmin = current === 'admin';
  return (
    <header className="border-b border-white/15 bg-navy-800/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1100px] items-center gap-2 px-3 py-3 md:gap-3 md:px-6">
        <Link href="/dashboard" aria-label="ClimateSignal home" className="flex items-center gap-3">
          <BrandLogo imgClass="h-9 md:h-12" />
          <span className="hidden text-sm font-bold leading-tight text-white/85 lg:block">Youth<br />Environmental<br />Sensing</span>
        </Link>
        <div className="ml-auto flex min-w-0 items-center gap-2 md:gap-4">
          {onAdmin && (
            <>
              <span className="hidden whitespace-nowrap rounded-full bg-sky-300/25 px-3 py-1.5 text-sm font-extrabold text-white lg:inline" aria-current="page">Admin: All Devices</span>
              <Link href="/dashboard" className="shrink-0 rounded-full border-2 border-sky-300/70 px-3 py-1.5 text-sm font-extrabold text-white hover:bg-white/15">My devices</Link>
            </>
          )}
          {!onAdmin && me?.role === 'admin' && (
            <Link href="/admin" className="shrink-0 rounded-full border-2 border-sky-300/70 px-3 py-1.5 text-sm font-extrabold text-white hover:bg-white/15"><span className="md:hidden">Admin</span><span className="hidden md:inline">Admin view</span></Link>
          )}
          {me?.email && <span className="hidden min-w-0 truncate text-sm font-bold text-white/80 sm:block">{onAdmin ? 'Admin view · ' : ''}{me.email}</span>}
          <button onClick={onSignOut} className="shrink-0 rounded-full bg-white/90 px-3 py-1.5 md:px-4 text-sm font-extrabold text-ink hover:bg-white">Sign out</button>
        </div>
      </div>
    </header>
  );
}
