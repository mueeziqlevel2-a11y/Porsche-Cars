import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PorscheWordmark } from './BrandLogos';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  activeSection: string;
  scrollProgress: number;
  onNavigate: (id: string) => void;
}

const NAV_LINKS = [
  { id: 'models', label: 'Models' },
  { id: 'anatomy-trigger', label: 'Anatomy' },
  { id: 'configurator', label: 'Configure' },
  { id: 'performance', label: 'Performance' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'gallery', label: 'Gallery' },
];

export function Navbar({ activeSection, scrollProgress, onNavigate }: NavbarProps) {
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      if (mobileOpen) return;
      const y = window.scrollY;
      if (y > 140 && y > lastY) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Top Guards Red scroll progress line */}
      <div className="fixed top-0 left-0 right-0 z-[110] h-[2px] bg-white/5 pointer-events-none">
        <div
          className="h-full bg-[#D5001C] origin-left"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <header
        className={`fixed top-0 left-0 right-0 z-[100] transition-transform duration-300 ease-out border-b border-white/[0.08] bg-[#060608]/92 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 h-14 md:h-20 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => handleNav('hero')}
            className="shrink-0 whitespace-nowrap focus-visible:outline-[#D5001C] py-2"
            aria-label="Porsche home"
          >
            <PorscheWordmark className="text-[12px] sm:text-[13px] md:text-[15px]" />
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_LINKS.slice(0, 5).map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`relative text-[13px] font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-[#A0A0A8] hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-1 left-0 right-0 h-[1.5px] bg-[#D5001C] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Desktop CTA + Mobile hamburger toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <MagneticButton
              onClick={() => handleNav('test-drive')}
              cursorLabel="BOOK"
              className="hidden sm:flex items-center gap-2 rounded-full border border-white/30 hover:border-[#D5001C] hover:bg-[#D5001C] px-4 md:px-5 py-2 text-[12px] md:text-[13px] font-medium text-white transition-colors"
            >
              <span>Book a test drive</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </MagneticButton>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden w-10 h-10 flex items-center justify-center border border-white/20 bg-black/50 text-white active:bg-[#D5001C] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-down Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-14 z-[95] bg-[#08080b]/98 border-b border-white/15 lg:hidden px-5 py-6 space-y-1 shadow-2xl"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className="w-full text-left py-3 px-2 border-b border-white/[0.06] font-display font-bold text-lg text-white flex items-center justify-between active:text-[#D5001C]"
              >
                <span>{link.label}</span>
                <span className="text-[#D5001C] text-xs font-mono-tech">→</span>
              </button>
            ))}
            <button
              onClick={() => handleNav('test-drive')}
              className="mt-4 w-full py-3.5 bg-[#D5001C] text-white font-display font-bold text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-2"
            >
              <span>Book a test drive</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
