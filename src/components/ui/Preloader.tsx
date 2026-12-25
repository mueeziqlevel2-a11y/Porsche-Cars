import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { PorscheCrestSvg, PorscheWordmark } from './BrandLogos';

export function Preloader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let val = 0;
    const timer = window.setInterval(() => {
      // Smooth acceleration curve feeling like an engine spooling up
      const step = val < 65 ? 3.4 : val < 90 ? 2.2 : 1.5;
      val += step + Math.random() * 1.4;
      if (val >= 100) {
        val = 100;
        setProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => {
          setDone(true);
          window.setTimeout(onComplete, 480);
        }, 380);
      } else {
        setProgress(Math.min(99, Math.floor(val)));
      }
    }, 36);
    return () => window.clearInterval(timer);
  }, [onComplete]);

  // Gauge sweeps from -135deg (0%) to +135deg (100%)
  const needleDeg = -135 + (progress / 100) * 270;
  const arcCircumference = 2 * Math.PI * 108;
  const arcVisible = arcCircumference * 0.75; // 270 degrees
  const dashOffset = arcVisible * (1 - progress / 100);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[9990] bg-[#050507] flex flex-col items-center justify-center gap-6 px-4"
          role="status"
          aria-label="Loading Porsche showcase"
        >
          {/* Subtle radial glow behind meter */}
          <div
            className="absolute w-[380px] h-[380px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(213,0,28,0.22) 0%, rgba(213,0,28,0.04) 48%, transparent 72%)',
            }}
            aria-hidden="true"
          />

          {/* Porsche Crest & Wordmark above meter */}
          <div className="relative z-10 flex flex-col items-center gap-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="text-white"
            >
              <PorscheCrestSvg className="w-12 h-14" strokeDraw />
            </motion.div>
            <PorscheWordmark className="text-xs sm:text-sm" />
          </div>

          {/* 0 → 100 Automotive Tachometer Boot Meter */}
          <div className="relative z-10 w-[264px] h-[264px] sm:w-[292px] sm:h-[292px] flex items-center justify-center">
            <svg viewBox="0 0 260 260" className="w-full h-full overflow-visible">
              {/* Outer housing ring */}
              <circle
                cx="130"
                cy="130"
                r="122"
                fill="rgba(12,12,16,0.92)"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1.5"
              />
              <circle
                cx="130"
                cy="130"
                r="92"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />

              {/* Background 270° track */}
              <circle
                cx="130"
                cy="130"
                r="108"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${arcVisible} ${arcCircumference}`}
                transform="rotate(135 130 130)"
              />

              {/* Active progress sweep arc */}
              <circle
                cx="130"
                cy="130"
                r="108"
                fill="none"
                stroke={progress >= 82 ? '#ff1f3a' : '#D5001C'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${arcVisible} ${arcCircumference}`}
                strokeDashoffset={dashOffset}
                transform="rotate(135 130 130)"
                style={{ transition: 'stroke-dashoffset 60ms linear' }}
              />

              {/* Radial tick marks & numbers (0 to 100) */}
              {Array.from({ length: 21 }).map((_, i) => {
                const angleRad = ((-135 + i * 13.5 - 90) * Math.PI) / 180;
                const isMajor = i % 4 === 0;
                const isRed = i >= 16;
                const rInner = isMajor ? 86 : 94;
                const rOuter = 102;
                const lit = progress >= i * 5;
                return (
                  <g key={i}>
                    <line
                      x1={130 + Math.cos(angleRad) * rInner}
                      y1={130 + Math.sin(angleRad) * rInner}
                      x2={130 + Math.cos(angleRad) * rOuter}
                      y2={130 + Math.sin(angleRad) * rOuter}
                      stroke={isRed ? '#D5001C' : lit ? '#ffffff' : 'rgba(255,255,255,0.32)'}
                      strokeWidth={isMajor ? 2.6 : 1.2}
                    />
                    {isMajor && (
                      <text
                        x={130 + Math.cos(angleRad) * 72}
                        y={130 + Math.sin(angleRad) * 72 + 4}
                        textAnchor="middle"
                        fill={isRed ? '#ff3a52' : lit ? '#ffffff' : '#6c6c75'}
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {i * 5}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Sweeping tachometer needle */}
              <g
                transform={`rotate(${needleDeg} 130 130)`}
                style={{ transition: 'transform 60ms linear' }}
              >
                <line
                  x1="130"
                  y1="142"
                  x2="130"
                  y2="34"
                  stroke="#D5001C"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </g>

              {/* Center hub */}
              <circle cx="130" cy="130" r="10" fill="#18181c" stroke="#D5001C" strokeWidth="2.5" />
              <circle cx="130" cy="130" r="3.5" fill="#ffffff" />
            </svg>

            {/* Digital % Readout nestled inside bottom of dial */}
            <div className="absolute bottom-7 left-0 right-0 flex flex-col items-center">
              <span className="font-mono-tech font-bold text-3xl text-white tracking-tight leading-none">
                {String(progress).padStart(3, '0')}
                <span className="text-[#D5001C] text-base ml-0.5">%</span>
              </span>
              <span className="font-mono-tech text-[9px] tracking-[0.28em] text-[#8A8A91] uppercase mt-1">
                {progress < 100 ? 'Calibrating Chassis' : 'Ready to Launch'}
              </span>
            </div>
          </div>

          {/* Prominent Boot Creator Attribution */}
          <motion.a
            href="https://mueez-80.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="relative z-10 flex items-center gap-3 px-4 py-2 border border-[#D5001C]/60 bg-[#D5001C]/12 hover:bg-[#D5001C]/24 hover:border-[#ff334b] transition-colors"
          >
            <span className="w-2 h-2 bg-[#D5001C] shrink-0" aria-hidden="true" />
            <span className="font-mono-tech text-xs tracking-[0.22em] text-white uppercase font-semibold hover:underline underline-offset-4">
              Made by Mueez Ahmed
            </span>
          </motion.a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
