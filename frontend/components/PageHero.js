import Lumi from './Lumi';

// Lumi, her speech bubble and the page title. Shared by the station list and
// the admin page so both read the same on desktop and phone.
export default function PageHero({ bubble, title, subtitle, mood = 'good' }) {
  return (
    <>
      <div className="mb-5 flex items-center gap-3 md:gap-5">
        <Lumi mood={mood} size={150} className="h-[96px] w-[96px] shrink-0 md:h-[150px] md:w-[150px]" />
        <div className="card-in relative rounded-[22px] bg-white px-4 py-2.5 shadow-card md:hidden" style={{ animationDelay: '100ms' }}>
          <span aria-hidden className="absolute -left-1.5 bottom-4 h-3 w-3 rotate-45 bg-white" />
          <p className="relative text-[15px] font-black leading-snug text-ink">Hi! I'm Lumi!<br /><span className="font-bold">{bubble}</span></p>
        </div>
        <div className="card-in relative hidden rounded-[24px] bg-white px-5 py-3 shadow-card md:block" style={{ animationDelay: '100ms' }}>
          <span aria-hidden className="absolute -left-2 bottom-5 h-4 w-4 rotate-45 bg-white" />
          <p className="relative text-[20px] font-black leading-snug text-ink">Hi! I'm Lumi!<br /><span className="text-[17px] font-bold">{bubble}</span></p>
        </div>
        <div className="hidden min-w-0 md:block">
          <h1 className="text-[38px] font-black leading-tight text-white">{title}</h1>
          <p className="text-lg font-semibold text-white/80">{subtitle}</p>
        </div>
      </div>
      <h1 className="mb-1 text-[30px] font-black leading-tight text-white md:hidden">{title}</h1>
      <p className="mb-5 text-base font-semibold text-white/80 md:hidden">{subtitle}</p>
    </>
  );
}
