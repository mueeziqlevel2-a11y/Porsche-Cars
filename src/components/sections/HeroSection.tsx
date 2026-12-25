import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Box, Camera, ChevronDown } from 'lucide-react';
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
      className="relative min-h-screen h-[100svh] w-full bg-[#050507] overflow-hidden flex flex-col justify-between pt-20 md:pt-24 pb-6 md:pb-8"
    >
      {/* Background stage (spotless text-free studio render or live interactive 3D) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#050507]">
        {viewMode === '3d' ? (
          <PorscheViewport
            car={car}
            sceneKind="hero"
            scrollProgress={Math.min(1, scrollProgress * 4)}
          />
        ) : (
          <div className="relative w-full h-full flex items-end justify-center">
            <motion.img
              key={car.id}
              src={car.image}
              alt={car.name}
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              style={{
                transform: `translate3d(${parallax.x * -0.5}px, ${parallax.y * -0.4}px, 0) scale(${1.01 + Math.min(0.08, scrollProgress * 0.25)})`,
              }}
              className="w-full h-[90%] md:h-[94%] object-cover object-bottom select-none pointer-events-none"
            />
          </div>
        )}
        {/* Seamless dark top headroom fade + subtle bottom control readability scrim */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,5,7,0.96) 0%, rgba(5,5,7,0.42) 30%, rgba(5,5,7,0.0) 56%, rgba(5,5,7,0.86) 100%)',
          }}
        />
        <div className="absolute inset-0 studio-vignette pointer-events-none" />
      </div>

      {/* Top Headline Stack */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 md:px-10 text-center mt-2 md:mt-5 pointer-events-none">
        <div className="inline-flex items-center gap-4 mb-2.5 md:mb-4">
          <span className="w-10 md:w-14 h-[2px] bg-[#D5001C]" aria-hidden="true" />
          <span className="font-display text-xs md:text-sm font-semibold tracking-[0.34em] text-white/95 uppercase whitespace-nowrap">
            {car.shortName}
          </span>
          <span className="w-10 md:w-14 h-[2px] bg-[#D5001C]" aria-hidden="true" />
        </div>

        <h1
          className="font-display font-extrabold text-white tracking-[-0.03em] leading-[0.94] uppercase mx-auto drop-shadow-[0_6px_30px_rgba(0,0,0,0.8)]"
          style={{ fontSize: 'clamp(2.3rem, 7.2vw, 6.8rem)' }}
        >
          {HEADLINE.split('').map((char, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.08 + idx * 0.016,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block"
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          ))}
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.32, delay: 0.52 }}
            className="inline-block w-[0.14em] h-[0.14em] bg-[#D5001C] ml-[0.06em] align-baseline"
            aria-hidden="true"
          />
        </h1>
      </div>

      {/* Bottom Interactive HUD Bar — crisp & collision-free */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 md:px-10 flex items-center justify-between gap-4">
        {/* Left: Prev/Next Arrows & Progress */}
        <div className="flex items-center gap-3 md:gap-5">
          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              data-cursor="PREV"
              aria-label="Previous Porsche model"
              className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/30 bg-black/50 hover:border-[#D5001C] hover:bg-[#D5001C]/20 flex items-center justify-center text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={next}
              data-cursor="NEXT"
              aria-label="Next Porsche model"
              className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/30 bg-black/50 hover:border-[#D5001C] hover:bg-[#D5001C]/20 flex items-center justify-center text-white transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3 font-mono-tech text-xs tracking-[0.14em]">
            <span className="text-white font-semibold">{String(activeIndex + 1).padStart(2, '0')}</span>
            <div className="w-16 h-[2px] bg-white/25 relative overflow-hidden">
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

        {/* Right: Photo / Live 3D switcher + Anatomy + Sound toggle */}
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
            className="hidden xl:flex items-center px-3.5 py-2 border border-white/30 bg-black/50 hover:border-[#D5001C] text-[11px] font-mono-tech tracking-[0.18em] text-white uppercase transition-colors whitespace-nowrap"
          >
            Anatomy
          </button>

          <button
            onClick={onToggleSound}
            data-cursor={soundEnabled ? 'MUTE' : 'SOUND'}
            aria-label={soundEnabled ? 'Mute engine sound' : 'Play engine sound'}
            className="flex items-center gap-2.5 text-[11px] font-mono-tech tracking-[0.18em] text-white/90 hover:text-white uppercase whitespace-nowrap"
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
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
