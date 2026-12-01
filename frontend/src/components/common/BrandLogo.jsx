export default function BrandLogo({ dark = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl' : 'text-2xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-[#FF6B2C] to-[#E04D0F] flex items-center justify-center shadow-orangeGlow relative overflow-hidden`}
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5 text-white" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="11" stroke="currentColor" strokeWidth="2.4" />
          <path
            d="M7.5 11.5C11.5 14 20.5 14 24.5 11.5M7.5 20.5C11.5 18 20.5 18 24.5 20.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M16 5V27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-display font-extrabold tracking-tight uppercase ${
            dark ? 'text-white' : 'text-[#101827]'
          }`}
        >
          Sports<span className="text-[#FF6B2C]">Sphere</span>
        </span>
        <span className={`text-[9px] font-semibold tracking-[0.2em] uppercase ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          AI Sports Gear
        </span>
      </div>
    </div>
  );
}
