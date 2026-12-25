import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { CarModel } from '../../data/cars';

function CountUp({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const dur = 1200;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      setDisplay(value * ease);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="font-mono-tech">
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function PerformanceSection({ car }: { car: CarModel }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });

  // Needle sweeps dynamically when visible
  const needleAngle = inView ? 38 : -118;

  return (
    <section
      id="performance"
      ref={sectionRef}
      className="relative w-full blueprint-grid border-t border-white/[0.08] py-14 md:py-28 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Metrics & Headline */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div>
              <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.22em] sm:tracking-[0.26em] text-[#D5001C] uppercase mb-1.5 sm:mb-2">
                Motorsport Telemetry · {car.shortName}
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-5xl tracking-[-0.03em] text-white">
                Numbers Earned on the Nordschleife
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-6 sm:gap-y-8 border-t border-white/10 pt-6 sm:pt-8">
              <div>
                <div className="text-3xl sm:text-5xl font-display font-black text-white">
                  <CountUp value={car.specs.zeroToHundred} decimals={1} suffix="s" />
                </div>
                <div className="text-[10px] sm:text-xs font-mono-tech tracking-[0.14em] sm:tracking-[0.16em] text-[#8A8A91] uppercase mt-1">
                  0–100 km/h Sprint
                </div>
              </div>

              <div>
                <div className="text-3xl sm:text-5xl font-display font-black text-white">
                  <CountUp value={car.specs.powerPS} suffix=" PS" />
                </div>
                <div className="text-[10px] sm:text-xs font-mono-tech tracking-[0.14em] sm:tracking-[0.16em] text-[#8A8A91] uppercase mt-1">
                  Peak Power Output
                </div>
              </div>

              <div>
                <div className="text-3xl sm:text-5xl font-display font-black text-white">
                  <CountUp value={car.specs.topSpeedKmh} suffix=" km/h" />
                </div>
                <div className="text-[10px] sm:text-xs font-mono-tech tracking-[0.14em] sm:tracking-[0.16em] text-[#8A8A91] uppercase mt-1">
                  Top Track Speed
                </div>
              </div>

              <div>
                <div className="text-3xl sm:text-5xl font-display font-black text-[#D5001C] font-mono-tech">
                  {car.specs.nurburgring}
                </div>
                <div className="text-[10px] sm:text-xs font-mono-tech tracking-[0.14em] sm:tracking-[0.16em] text-[#8A8A91] uppercase mt-1">
                  Nürburgring Lap
                </div>
              </div>
            </div>

            {/* Power / Torque SVG Curve */}
            <div className="pt-4">
              <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#8A8A91] mb-2">
                <span>POWER / TORQUE DELIVERY CURVE</span>
                <span>REDLINE {car.specs.redlineRpm.toLocaleString()} RPM</span>
              </div>
              <svg viewBox="0 0 440 120" className="w-full h-28 overflow-visible" aria-label="Power and torque delivery curve">
                <line x1="0" y1="110" x2="440" y2="110" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                <line x1="0" y1="60" x2="440" y2="60" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                <line x1="0" y1="15" x2="440" y2="15" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                <motion.path
                  d="M0 105 C 90 95, 180 55, 290 28 S 390 12, 430 16"
                  fill="none"
                  stroke="#D5001C"
                  strokeWidth="2.6"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: inView ? 1 : 0 }}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.path
                  d="M0 95 C 80 48, 175 44, 295 50 S 390 66, 430 74"
                  fill="none"
                  stroke="#C8C8C8"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: inView ? 1 : 0 }}
                  transition={{ duration: 1.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
            </div>
          </div>

          {/* Right: Animated SVG Tachometer Dial */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[270px] sm:max-w-[420px] aspect-square flex items-center justify-center">
              <svg viewBox="0 0 320 320" className="w-full h-full" aria-label="Animated speedometer dial">
                {/* Outer precision ring */}
                <circle cx="160" cy="160" r="146" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                <circle cx="160" cy="160" r="126" fill="rgba(10,12,18,0.8)" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />

                {/* Tick marks */}
                {Array.from({ length: 19 }).map((_, i) => {
                  const angle = (-135 + i * 15) * (Math.PI / 180);
                  const isRed = i >= 15;
                  const r1 = 104;
                  const r2 = i % 2 === 0 ? 118 : 112;
                  return (
                    <line
                      key={i}
                      x1={160 + Math.cos(angle - Math.PI / 2) * r1}
                      y1={160 + Math.sin(angle - Math.PI / 2) * r1}
                      x2={160 + Math.cos(angle - Math.PI / 2) * r2}
                      y2={160 + Math.sin(angle - Math.PI / 2) * r2}
                      stroke={isRed ? '#D5001C' : '#ffffff'}
                      strokeWidth={i % 2 === 0 ? 2.6 : 1.2}
                      opacity={isRed ? 1 : 0.72}
                    />
                  );
                })}

                {/* Redline arc */}
                <path
                  d="M254 114 A 104 104 0 0 1 242 222"
                  fill="none"
                  stroke="#D5001C"
                  strokeWidth="6"
                />

                {/* Sweeping needle */}
                <motion.g
                  initial={{ rotate: -128 }}
                  animate={{ rotate: needleAngle }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{ originX: '160px', originY: '160px' }}
                >
                  <line x1="160" y1="168" x2="160" y2="56" stroke="#D5001C" strokeWidth="3.5" strokeLinecap="round" />
                </motion.g>

                <circle cx="160" cy="160" r="10" fill="#D5001C" />
                <circle cx="160" cy="160" r="4" fill="#ffffff" />

                <text x="160" y="214" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                  {car.specs.topSpeedKmh}
                </text>
                <text x="160" y="232" textAnchor="middle" fill="#8A8A91" fontSize="10" letterSpacing="3" fontFamily="JetBrains Mono, monospace">
                  KM/H MAX
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
