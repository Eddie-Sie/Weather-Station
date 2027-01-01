// The official ClimateSignal logo. The artwork has dark navy lettering, so it
// sits on a white rounded badge to stay readable on the navy header.
export default function BrandLogo({ imgClass = 'h-10', className = '' }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-2xl bg-white px-2.5 py-1.5 shadow-sm ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/climatesignal-logo.png" alt="ClimateSignal" width="1100" height="288" className={`block w-auto ${imgClass}`} />
    </span>
  );
}
