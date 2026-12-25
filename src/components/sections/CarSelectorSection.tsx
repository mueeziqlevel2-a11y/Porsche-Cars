import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react';
import { useRef } from 'react';
import { CAR_MODELS, CarModel } from '../../data/cars';
import { PorscheViewport } from '../three/PorscheViewport';
import { MagneticButton } from '../ui/MagneticButton';

interface CarSelectorSectionProps {
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  onOpenAnatomy: (car: CarModel) => void;
}

export function CarSelectorSection({ activeIndex, onSelectIndex, onOpenAnatomy }: CarSelectorSectionProps) {
  const car = CAR_MODELS[activeIndex];
  const dragStartX = useRef<number | null>(null);

  const goPrev = () => onSelectIndex((activeIndex - 1 + CAR_MODELS.length) % CAR_MODELS.length);
  const goNext = () => onSelectIndex((activeIndex + 1) % CAR_MODELS.length);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };
  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 55) goPrev();
    else if (dx < -55) goNext();
  };
  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (dragStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;
    const dx = endX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 48) goPrev();
    else if (dx < -48) goNext();
  };

  return (
    <section
      id="models"
      className="relative min-h-[100svh] w-full overflow-hidden py-14 md:py-24 flex flex-col justify-between transition-colors duration-700"
      style={{ backgroundColor: car.tintHex }}
    >
      {/* Top heading row */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-10 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.22em] sm:tracking-[0.26em] text-[#D5001C] uppercase mb-1.5 sm:mb-2">
            Interactive 3D Lineup · Swipe or Select
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-5xl tracking-[-0.03em] text-white">
            The Five Flagships
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={goPrev}
            aria-label="Previous model"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/20 hover:border-[#D5001C] flex items-center justify-center text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={goNext}
            aria-label="Next model"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/20 hover:border-[#D5001C] flex items-center justify-center text-white transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center 3D Turntable Stage */}
      <div
        className="relative flex-1 min-h-[290px] sm:min-h-[420px] md:min-h-[520px] w-full my-4 sm:my-6 select-none"
        data-cursor="DRAG"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Giant parallax outlined backdrop model name */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <span
            className="font-display font-black uppercase tracking-[-0.04em] text-stroke-subtle whitespace-nowrap"
            style={{ fontSize: 'clamp(3rem, 13vw, 13rem)' }}
          >
            {car.shortName}
          </span>
        </div>

        {/* Live 3D Turntable Car */}
        <div className="relative z-10 w-full h-[290px] sm:h-[420px] md:h-[520px]">
          <PorscheViewport car={car} sceneKind="selector" />
        </div>
      </div>

      {/* Active Car Info + Magnetic Explore Anatomy CTA + Thumbnails */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-10 space-y-6 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 border-t border-white/10 pt-5 sm:pt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={car.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-mono-tech text-[#C8C8C8] mb-1.5 sm:mb-2">
                <span>{car.year}</span>
                <span aria-hidden="true">·</span>
                <span>{car.generation} Series</span>
                <span aria-hidden="true">·</span>
                <span>{car.powertrainLabel}</span>
              </div>
              <h3 className="font-display font-bold text-2xl sm:text-4xl text-white tracking-tight mb-1.5 sm:mb-2">
                {car.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#B4B4BC] leading-relaxed">{car.description}</p>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-5 lg:gap-8">
            <div className="grid grid-cols-3 gap-4 sm:gap-6 font-mono-tech">
              <div>
                <div className="text-base sm:text-2xl font-semibold text-white">{car.specs.powerLabel}</div>
                <div className="text-[10px] sm:text-[11px] text-[#8A8A91] tracking-wider uppercase">Output</div>
              </div>
              <div>
                <div className="text-base sm:text-2xl font-semibold text-white">{car.specs.zeroToHundred}s</div>
                <div className="text-[10px] sm:text-[11px] text-[#8A8A91] tracking-wider uppercase">0–100 km/h</div>
              </div>
              <div>
                <div className="text-base sm:text-2xl font-semibold text-white">{car.specs.nurburgring}</div>
                <div className="text-[10px] sm:text-[11px] text-[#8A8A91] tracking-wider uppercase">Nürburgring</div>
              </div>
            </div>

            <MagneticButton
              onClick={() => onOpenAnatomy(car)}
              cursorLabel="EXPLORE"
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#D5001C] hover:bg-[#b50018] text-white font-display font-bold text-xs tracking-[0.18em] uppercase transition-colors"
            >
              <Layers className="w-4 h-4" />
              Explore Anatomy
            </MagneticButton>
          </div>
        </div>

        {/* Bottom thumbnail strip: horizontal snap rail on mobile, 5-col grid on desktop */}
        <div className="flex lg:grid lg:grid-cols-5 gap-3 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
          {CAR_MODELS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                onClick={() => onSelectIndex(idx)}
                data-cursor="VIEW"
                className={`group relative overflow-hidden text-left transition-all border shrink-0 w-[148px] sm:w-[180px] lg:w-auto snap-start ${
                  isActive ? 'border-[#D5001C] bg-white/[0.06]' : 'border-white/10 hover:border-white/30 bg-black/30'
                }`}
              >
                <div className="aspect-[16/9] overflow-hidden bg-black">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      isActive ? 'scale-105 opacity-100' : 'opacity-65 group-hover:opacity-95 group-hover:scale-105'
                    }`}
                  />
                </div>
                <div className="px-2.5 sm:px-3 py-2 flex items-center justify-between gap-2">
                  <span className={`text-[11px] sm:text-xs font-medium truncate ${isActive ? 'text-white' : 'text-[#A0A0A8]'}`}>
                    {item.shortName}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#8A8A91]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                {isActive && <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D5001C]" />}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
