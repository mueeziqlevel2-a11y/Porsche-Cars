import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Box, Camera, ChevronDown, Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CAR_MODELS, CarModel } from '../../data/cars';
import { PorscheViewport } from '../three/PorscheViewport';

interface HeroSectionProps {
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onScrollToModels: () => void;
  onOpenAnatomy: (car: CarModel) => void;
  scrollProgress: number;
}

const HEADLINE = 'THERE IS NO SUBSTITUTE';

export function HeroSection({
  activeIndex,
  onSelectIndex,
  soundEnabled,
  onToggleSound,
  onScrollToModels,
  onOpenAnatomy,
  scrollProgress,
}: HeroSectionProps) {
  const car = CAR_MODELS[activeIndex];
  const [viewMode, setViewMode] = useState<'studio' | '3d'>('studio');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch) return;
    const onMove = (e: MouseEvent) => {
      setParallax({
        x: (e.clientX / window.innerWidth - 0.5) * 14,
        y: (e.clientY / window.innerHeight - 0.5) * 8,
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const prev = () => onSelectIndex((activeIndex - 1 + CAR_MODELS.length) % CAR_MODELS.length);
  const next = () => onSelectIndex((activeIndex + 1) % CAR_MODELS.length);

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] w-full bg-[#050507] overflow-hidden flex flex-col justify-between pt-24 md:pt-24 pb-5 md:pb-8"
    >
      {/* Background stage — full nose-to-tail framing on portrait phones & desktop */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#050507] flex items-center md:items-end justify-center">
        {viewMode === '3d' ? (
          <PorscheViewport
            car={car}
            sceneKind="hero"
            scrollProgress={Math.min(1, scrollProgress * 4)}
          />
        ) : (
          <motion.img
            key={car.id}
            src={car.image}
            alt={car.name}
            referrerPolicy="no-referrer"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{
              transform: `translate3d(${parallax.x * -0.45}px, ${parallax.y * -0.35}px, 0) scale(${1.0 + Math.min(0.06, scrollProgress * 0.2)})`,
            }}
            className="w-full h-auto max-h-[68svh] md:max-h-[92svh] md:h-[92%] object-contain md:object-cover object-center md:object-bottom select-none pointer-events-none mt-8 md:mt-0"
          />
        )}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,5,7,0.92) 0%, rgba(5,5,7,0.28) 28%, rgba(5,5,7,0.0) 56%, rgba(5,5,7,0.9) 100%)',
          }}
        />
        <div className="absolute inset-0 studio-vignette pointer-events-none" />
      </div>

      {/* Top Headline Stack */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 text-center mt-2 md:mt-5 pointer-events-none">
        <div className="inline-flex items-center gap-3 md:gap-4 mb-2.5 md:mb-4">
          <span className="w-7 sm:w-10 md:w-14 h-[2px] bg-[#D5001C]" aria-hidden="true" />
          <span className="font-display text-[11px] sm:text-xs md:text-sm font-semibold tracking-[0.3em] text-white/95 uppercase whitespace-nowrap">
            {car.shortName}
          </span>
          <span className="w-7 sm:w-10 md:w-14 h-[2px] bg-[#D5001C]" aria-hidden="true" />
        </div>

        <h1
          className="font-display font-extrabold text-white tracking-[-0.03em] leading-[0.95] uppercase mx-auto drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] text-balance"
          style={{ fontSize: 'clamp(2.25rem, 7.2vw, 6.8rem)' }}
        >
          {HEADLINE.split(' ').map((word, wIdx) => (
            <span key={wIdx} className="inline-block mr-[0.22em] last:mr-0">
              {word}
            </span>
          ))}
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.35 }}
            className="inline-block w-[0.14em] h-[0.14em] bg-[#D5001C] ml-[0.06em] align-baseline"
            aria-hidden="true"
          />
        </h1>

        <div className="mt-3 flex sm:hidden items-center justify-center gap-4 text-[11px] font-mono-tech text-[#C8C8C8]">
          <span>{car.specs.powerLabel}</span>
          <span>·</span>
          <span>{car.specs.zeroToHundred}s 0–100</span>
          <span>·</span>
          <span>{car.specs.nurburgring}</span>
        </div>
      </div>

      {/* Bottom Interactive HUD Bar — fully visible & touch-ready on phones AND desktop */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 space-y-3 md:space-y-0">
        {/* Mobile Quick Action Row so phone users immediately access Live 3D & Anatomy */}
        <div className="flex sm:hidden items-center justify-center gap-2">
          <div className="flex items-center border border-white/25 bg-black/70 p-0.5 rounded-full">
            <button
              onClick={() => setViewMode('studio')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-mono-tech tracking-wider whitespace-nowrap ${
                viewMode === 'studio' ? 'bg-white text-black font-semibold' : 'text-white/80'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              PHOTO
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-mono-tech tracking-wider whitespace-nowrap ${
                viewMode === '3d' ? 'bg-[#D5001C] text-white font-semibold' : 'text-white/80'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              LIVE 3D
            </button>
          </div>
          <button
            onClick={() => onOpenAnatomy(car)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#D5001C] text-white text-[11px] font-mono-tech font-semibold tracking-wider uppercase whitespace-nowrap rounded-full"
          >
            <Layers className="w-3.5 h-3.5" />
            Anatomy
          </button>
        </div>

        {/* Main Bar */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: Prev/Next Arrows & Progress */}
          <div className="flex items-center gap-3 md:gap-5">
            <div className="flex items-center gap-2">
              <button
                onClick={prev}
                data-cursor="PREV"
                aria-label="Previous Porsche model"
                className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/30 bg-black/55 hover:border-[#D5001C] active:bg-[#D5001C]/25 flex items-center justify-center text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={next}
                data-cursor="NEXT"
                aria-label="Next Porsche model"
                className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/30 bg-black/55 hover:border-[#D5001C] active:bg-[#D5001C]/25 flex items-center justify-center text-white transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5 font-mono-tech text-xs tracking-[0.14em]">
              <span className="text-white font-semibold">{String(activeIndex + 1).padStart(2, '0')}</span>
              <div className="w-10 sm:w-16 h-[2px] bg-white/25 relative overflow-hidden">
                <div
                  className="h-full bg-[#D5001C] transition-all duration-300"
                  style={{ width: `${((activeIndex + 1) / CAR_MODELS.length) * 100}%` }}
                />
              </div>
              <span className="text-white/55">{String(CAR_MODELS.length).padStart(2, '0')}</span>
            </div>
          </div>

          {/* Center: Scroll indicator */}
          <button
            onClick={onScrollToModels}
            className="hidden lg:flex flex-col items-center gap-1 text-white/80 hover:text-white transition-colors"
            aria-label="Scroll to models"
          >
            <span className="font-mono-tech text-[11px] tracking-[0.26em] uppercase whitespace-nowrap">
              Scroll to explore
            </span>
            <ChevronDown className="w-4 h-4 animate-bounce text-white/75" />
          </button>

          {/* Right: Desktop toggles + Sound toggle */}
          <div className="flex items-center gap-3 md:gap-4">
            <div className="hidden sm:flex items-center border border-white/25 bg-black/65 p-0.5 rounded-full">
              <button
                onClick={() => setViewMode('studio')}
                aria-label="Studio photography view"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-tech tracking-wider transition-colors whitespace-nowrap ${
                  viewMode === 'studio' ? 'bg-white text-black font-semibold' : 'text-white/75 hover:text-white'
                }`}
              >
                <Camera className="w-3 h-3" />
                PHOTO
              </button>
              <button
                onClick={() => setViewMode('3d')}
                aria-label="Interactive 3D view"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-tech tracking-wider transition-colors whitespace-nowrap ${
                  viewMode === '3d' ? 'bg-[#D5001C] text-white font-semibold' : 'text-white/75 hover:text-white'
                }`}
              >
                <Box className="w-3 h-3" />
                LIVE 3D
              </button>
            </div>

            <button
              onClick={() => onOpenAnatomy(car)}
              data-cursor="X-RAY"
              className="hidden sm:flex items-center px-3.5 py-2 border border-white/30 bg-black/50 hover:border-[#D5001C] text-[11px] font-mono-tech tracking-[0.18em] text-white uppercase transition-colors whitespace-nowrap"
            >
              Anatomy
            </button>

            <button
              onClick={onToggleSound}
              data-cursor={soundEnabled ? 'MUTE' : 'SOUND'}
              aria-label={soundEnabled ? 'Mute engine sound' : 'Play engine sound'}
              className="flex items-center gap-2 text-[11px] font-mono-tech tracking-[0.16em] text-white/90 hover:text-white uppercase whitespace-nowrap min-h-[40px] px-1"
            >
              <span className="flex items-end gap-[2px] h-4" aria-hidden="true">
                {[0.5, 1, 0.7, 0.9, 0.45, 0.85, 0.6].map((h, i) => (
                  <span
                    key={i}
                    className={`w-[2px] bg-white transition-all ${soundEnabled ? 'eq-active bg-[#D5001C]' : ''}`}
                    style={{
                      height: `${soundEnabled ? 100 : h * 65}%`,
                      animationDelay: `${i * 75}ms`,
                    }}
                  />
                ))}
              </span>
              <span className="hidden md:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
