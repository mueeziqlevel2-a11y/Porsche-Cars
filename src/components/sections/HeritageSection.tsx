import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { HERITAGE_ITEMS } from '../../data/cars';

export function HeritageSection() {
  const railRef = useRef<HTMLDivElement | null>(null);

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  return (
    <section id="heritage" className="w-full bg-[#09090b] border-t border-white/[0.08] py-14 md:py-28 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 mb-8 sm:mb-10 flex items-end justify-between gap-4 sm:gap-6">
        <div>
          <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.22em] sm:tracking-[0.26em] text-[#D5001C] uppercase mb-1.5 sm:mb-2">
            1948 — 2025 · Stuttgart Archive
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-5xl tracking-[-0.03em] text-white">
            Heritage Timeline
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => scrollRail(-1)}
            aria-label="Scroll timeline left"
            className="w-11 h-11 rounded-full border border-white/20 hover:border-[#D5001C] flex items-center justify-center text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scrollRail(1)}
            aria-label="Scroll timeline right"
            className="w-11 h-11 rounded-full border border-white/20 hover:border-[#D5001C] flex items-center justify-center text-white transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal editorial rail */}
      <div
        ref={railRef}
        className="flex gap-6 overflow-x-auto no-scrollbar px-6 md:px-10 pb-4 snap-x snap-mandatory"
      >
        {HERITAGE_ITEMS.map((item, idx) => (
          <motion.article
            key={item.year}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
            className="snap-start shrink-0 w-[82vw] sm:w-[420px] md:w-[460px] border border-white/10 bg-[#101013] flex flex-col justify-between overflow-hidden"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-black">
              <img
                src={item.image}
                alt={`${item.year} Porsche ${item.model}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101013] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-5 font-display font-black text-5xl text-white/95 tracking-tighter">
                {item.year}
              </div>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono-tech text-[#8A8A91]">
                <span className="text-[#D5001C] uppercase tracking-widest">{item.model}</span>
                <span>{item.stat}</span>
              </div>
              <h3 className="font-display font-bold text-xl text-white">{item.title}</h3>
              <p className="text-sm text-[#A6A6AE] leading-relaxed">{item.description}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
