export function PorscheWordmark({ className = 'h-4' }: { className?: string }) {
  return (
    <span
      className={`font-display font-bold tracking-[0.42em] uppercase text-white inline-block whitespace-nowrap select-none ${className}`}
      style={{ letterSpacing: '0.42em' }}
    >
      PORSCHE
    </span>
  );
}

export function PorscheCrestSvg({ className = 'w-12 h-14', strokeDraw = false }: { className?: string; strokeDraw?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 124"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Porsche Crest"
    >
      <path
        d="M50 4L92 14V60C92 86 73 108 50 120C27 108 8 86 8 60V14L50 4Z"
        stroke="currentColor"
        strokeWidth="2.4"
        className={strokeDraw ? 'crest-path' : ''}
      />
      <path d="M50 12L84 20V58C84 80 68 99 50 110C32 99 16 80 16 58V20L50 12Z" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path d="M16 58H84M50 12V110" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
      <rect x="37" y="42" width="26" height="32" rx="2" stroke="#D5001C" strokeWidth="1.8" />
      {/* Stylized horizontal stripe bars echoing Stuttgart shield */}
      <path d="M19 30H46M19 42H46M54 74H80M54 86H76" stroke="#D5001C" strokeWidth="2.2" />
      <path d="M56 32L76 28M58 44L78 40M22 76L42 72M24 88L42 84" stroke="currentColor" strokeWidth="1.8" opacity="0.8" />
    </svg>
  );
}

export function PartnerLogo({ name }: { name: 'michelin' | 'pirelli' | 'bosch' | 'tagheuer' }) {
  if (name === 'michelin') {
    return (
      <div className="group flex items-center gap-3 px-8 py-4 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
        <span className="w-8 h-8 rounded-full border-2 border-[#0057A8] flex items-center justify-center font-display font-black text-xs text-[#FFD100] bg-[#0057A8]/20">
          M
        </span>
        <span className="font-display font-extrabold tracking-[0.22em] text-xl text-white group-hover:text-[#FFD100] transition-colors">
          MICHELIN
        </span>
      </div>
    );
  }
  if (name === 'pirelli') {
    return (
      <div className="group flex items-center gap-2 px-8 py-4 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
        <div className="px-3 py-1 bg-[#FFD100]/90 text-[#D5001C] font-display font-black tracking-[0.14em] text-lg">
          PIRELLI
        </div>
      </div>
    );
  }
  if (name === 'bosch') {
    return (
      <div className="group flex items-center gap-3 px-8 py-4 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
        <svg viewBox="0 0 28 28" className="w-7 h-7" fill="none">
          <circle cx="14" cy="14" r="11" stroke="#C8C8C8" strokeWidth="2.5" />
          <path d="M9 10v8M19 10v8M9 14h10" stroke="#D5001C" strokeWidth="2" />
        </svg>
        <span className="font-display font-extrabold tracking-[0.18em] text-xl text-[#D5001C]">
          BOSCH
        </span>
      </div>
    );
  }
  return (
    <div className="group flex items-center gap-2 px-8 py-4 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
      <div className="px-2.5 py-1.5 border border-white/40 group-hover:border-[#008C45] flex flex-col items-center leading-none">
        <span className="font-display font-black text-[11px] tracking-[0.2em] text-[#008C45]">TAG</span>
        <span className="font-display font-black text-[11px] tracking-[0.18em] text-[#D5001C]">Heuer</span>
      </div>
    </div>
  );
}
