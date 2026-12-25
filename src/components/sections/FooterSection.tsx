import { ArrowUp } from 'lucide-react';
import { motion } from 'framer-motion';

export function FooterSection({ onNavigate }: { onNavigate: (id: string) => void }) {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="w-full bg-[#050507] border-t border-white/[0.08] pt-16 md:pt-24 pb-12 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        {/* Giant scroll-revealed Porsche wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14 border-b border-white/10 pb-10 flex items-center justify-between gap-4"
        >
          <span
            className="font-display font-black text-white uppercase tracking-[0.26em] leading-none select-none"
            style={{ fontSize: 'clamp(2.2rem, 8.8vw, 7.6rem)' }}
          >
            PORSCHE
          </span>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-14 text-sm">
          <div className="space-y-3">
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8A91]">
              Lineup
            </h3>
            <ul className="space-y-2 text-[#C8C8C8]">
              <li><button onClick={() => onNavigate('models')} className="hover:text-white transition-colors">911 GT3 RS</button></li>
              <li><button onClick={() => onNavigate('models')} className="hover:text-white transition-colors">911 Turbo S</button></li>
              <li><button onClick={() => onNavigate('models')} className="hover:text-white transition-colors">Taycan Turbo GT</button></li>
              <li><button onClick={() => onNavigate('models')} className="hover:text-white transition-colors">718 Cayman GT4 RS</button></li>
              <li><button onClick={() => onNavigate('models')} className="hover:text-white transition-colors">918 Spyder</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8A91]">
              Experience
            </h3>
            <ul className="space-y-2 text-[#C8C8C8]">
              <li><button onClick={() => onNavigate('configurator')} className="hover:text-white transition-colors">360° Configurator</button></li>
              <li><button onClick={() => onNavigate('performance')} className="hover:text-white transition-colors">Performance</button></li>
              <li><button onClick={() => onNavigate('heritage')} className="hover:text-white transition-colors">Heritage Timeline</button></li>
              <li><button onClick={() => onNavigate('gallery')} className="hover:text-white transition-colors">Gallery</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8A91]">
              Motorsport
            </h3>
            <ul className="space-y-2 text-[#C8C8C8]">
              <li>Nürburgring Nordschleife</li>
              <li>Weissach Engineering</li>
              <li>Porsche Experience Center</li>
              <li>Exclusive Manufaktur</li>
            </ul>
          </div>

          <div className="flex flex-col justify-between items-start md:items-end gap-4">
            <button
              onClick={scrollTop}
              aria-label="Back to top"
              className="flex items-center gap-2 px-4 py-2.5 border border-white/20 hover:border-[#D5001C] text-xs font-mono-tech uppercase tracking-[0.18em] text-white transition-colors"
            >
              Back to Top
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Explicit user-requested creator credit & prototype note */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-sm font-medium text-white/90">
            Its just a prototype made by Fast Nuces SE student Mueez Ahmed
          </p>
          <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#8A8A91] uppercase">
            Made By Mueez Ahmed
          </p>
        </div>
      </div>
    </footer>
  );
}
