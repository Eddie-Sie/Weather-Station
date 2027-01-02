// The CORE Futures Lab weather-station mascot, taken from Eddie's mockup.
// Desktop shows the lettered-sign version, phones show the smiling-face
// version, exactly as in the design. Decorative only.
export default function CoreMascot({ className = '' }) {
  return (
    <div className={className} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/core-mascot-desktop.png" alt="" width="420" height="388" className="hidden h-full w-full object-contain md:block" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/core-mascot-mobile.png" alt="" width="390" height="312" className="block h-full w-full object-contain md:hidden" />
    </div>
  );
}
