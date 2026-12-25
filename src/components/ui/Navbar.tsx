import { ArrowUpRight } from 'lucide-react';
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
  { id: 'performance', label: 'Performance' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'gallery', label: 'Gallery' },
];

export function Navbar({ activeSection, scrollProgress, onNavigate }: NavbarProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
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
  }, []);

  return (
    <>
      {/* Top Guards Red scroll progress line */}
      <div className="fixed top-0 left-0 right-0 z-[100] h-[2px] bg-white/5 pointer-events-none">
        <div
          className="h-full bg-[#D5001C] origin-left"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <header
        className={`fixed top-0 left-0 right-0 z-[90] transition-transform duration-300 ease-out border-b border-white/[0.06] bg-[#060608]/85 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => onNavigate('hero')}
            className="shrink-0 whitespace-nowrap focus-visible:outline-[#D5001C]"
            aria-label="Porsche home"
          >
            <PorscheWordmark className="text-[13px] md:text-[15px]" />
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-9" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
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

          {/* Zone 3: Single primary action */}
          <MagneticButton
            onClick={() => onNavigate('test-drive')}
            cursorLabel="BOOK"
            className="flex items-center gap-2 rounded-full border border-white/30 hover:border-[#D5001C] hover:bg-[#D5001C] px-4 md:px-5 py-2 text-[12px] md:text-[13px] font-medium text-white transition-colors"
          >
            <span>Book a test drive</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </MagneticButton>
        </div>
      </header>
    </>
  );
}
