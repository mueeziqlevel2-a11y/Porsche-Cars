import { ArrowUpRight } from 'lucide-react';

export function Watermark() {
  return (
    <a
      href="https://mueez-80.netlify.app/"
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="VIEW"
      aria-label="Made By Mueez Ahmed — visit portfolio"
      className="fixed top-[62px] right-3 md:top-[88px] md:right-10 z-[75] pointer-events-auto select-none flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 bg-[#0d0d11]/92 border border-[#D5001C]/80 hover:border-[#ff334b] hover:bg-[#171216] shadow-[0_0_18px_rgba(213,0,28,0.34)] hover:shadow-[0_0_24px_rgba(213,0,28,0.58)] transition-all group"
    >
      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#D5001C] shadow-[0_0_8px_#D5001C] shrink-0" aria-hidden="true" />
      <span className="font-mono-tech text-[9px] sm:text-[10px] md:text-[11px] font-semibold tracking-[0.14em] sm:tracking-[0.18em] text-white uppercase whitespace-nowrap">
        Made By <span className="text-[#ff334b] group-hover:underline underline-offset-2">Mueez Ahmed</span>
      </span>
      <ArrowUpRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#ff334b] opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" aria-hidden="true" />
    </a>
  );
}
