export function Watermark() {
  return (
    <div
      className="fixed top-[72px] right-4 md:top-[88px] md:right-10 z-[75] pointer-events-none select-none flex items-center gap-2.5 px-3.5 py-1.5 bg-[#0d0d11]/90 border border-[#D5001C]/75 shadow-[0_0_22px_rgba(213,0,28,0.32)]"
      aria-label="Creator watermark"
    >
      <span className="w-2 h-2 bg-[#D5001C] shadow-[0_0_8px_#D5001C] shrink-0" aria-hidden="true" />
      <span className="font-mono-tech text-[10px] md:text-[11px] font-semibold tracking-[0.18em] text-white uppercase whitespace-nowrap">
        Made By <span className="text-[#ff334b]">Mueez Ahmed</span>
      </span>
    </div>
  );
}
