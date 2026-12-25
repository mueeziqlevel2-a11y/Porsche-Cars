import { Car, Eye } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CALIPER_OPTIONS,
  CAR_MODELS,
  CarModel,
  PAINT_OPTIONS,
  WHEEL_OPTIONS,
} from '../../data/cars';
import { PorscheViewport } from '../three/PorscheViewport';
import { MagneticButton } from '../ui/MagneticButton';

interface ConfiguratorSectionProps {
  initialCar: CarModel;
  onBookConfig: () => void;
}

export function ConfiguratorSection({ initialCar, onBookConfig }: ConfiguratorSectionProps) {
  const [selectedCarId, setSelectedCarId] = useState(initialCar.id);
  const [paintId, setPaintId] = useState('guards-red');
  const [wheelId, setWheelId] = useState('satin-black');
  const [caliperId, setCaliperId] = useState('yellow');
  const [cameraView, setCameraView] = useState<'exterior' | 'interior'>('exterior');

  const car = CAR_MODELS.find((c) => c.id === selectedCarId) || initialCar;
  const paint = PAINT_OPTIONS.find((p) => p.id === paintId) || PAINT_OPTIONS[0];
  const wheel = WHEEL_OPTIONS.find((w) => w.id === wheelId) || WHEEL_OPTIONS[0];
  const caliper = CALIPER_OPTIONS.find((c) => c.id === caliperId) || CALIPER_OPTIONS[0];

  const totalPrice = useMemo(
    () => car.basePrice + paint.price + wheel.price + caliper.price,
    [car, paint, wheel, caliper]
  );

  return (
    <section id="configurator" className="w-full bg-[#0A0A0A] border-t border-white/[0.08] py-14 md:py-28">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10">
          <div>
            <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.22em] sm:tracking-[0.26em] text-[#D5001C] uppercase mb-1.5 sm:mb-2">
              Porsche Exclusive Manufaktur
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-5xl tracking-[-0.03em] text-white">
              360° Configurator
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0">
            {CAR_MODELS.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedCarId(m.id)}
                className={`px-3.5 py-2.5 min-h-[40px] text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  selectedCarId === m.id
                    ? 'border-[#D5001C] bg-[#D5001C] text-white'
                    : 'border-white/15 text-[#A0A0A8] hover:border-white/40 hover:text-white'
                }`}
              >
                {m.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-stretch">
          {/* Interactive 3D Canvas */}
          <div className="lg:col-span-8 relative h-[300px] sm:h-[420px] md:h-[540px] bg-[#060709] border border-white/10 overflow-hidden">
            <PorscheViewport
              car={car}
              sceneKind="configurator"
              paintOption={paint}
              wheelFinish={{ hex: wheel.hex, roughness: wheel.roughness }}
              caliperHex={caliper.hex}
              cameraView={cameraView}
            />

            {/* Interior / Exterior toggle */}
            <div className="absolute bottom-4 left-4 z-10 flex items-center bg-[#0a0a0c]/90 border border-white/15 p-1">
              <button
                onClick={() => setCameraView('exterior')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-mono-tech uppercase tracking-wider transition-colors ${
                  cameraView === 'exterior' ? 'bg-white text-black font-semibold' : 'text-white/75 hover:text-white'
                }`}
              >
                <Car className="w-3.5 h-3.5" /> Exterior
              </button>
              <button
                onClick={() => setCameraView('interior')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-mono-tech uppercase tracking-wider transition-colors ${
                  cameraView === 'interior' ? 'bg-white text-black font-semibold' : 'text-white/75 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Interior
              </button>
            </div>
          </div>

          {/* Right Configuration Panel */}
          <div className="lg:col-span-4 bg-[#121215] border border-white/10 p-4 sm:p-6 md:p-7 flex flex-col justify-between gap-6 sm:gap-7">
            <div className="space-y-6">
              {/* Paint Swatches */}
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-mono-tech text-[#8A8A91] uppercase tracking-widest">Exterior Paint</span>
                  <span className="text-white font-medium">{paint.name}</span>
                </div>
                <div className="grid grid-cols-6 gap-2.5">
                  {PAINT_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPaintId(p.id)}
                      aria-label={p.name}
                      title={p.name}
                      className={`h-10 rounded-full border-2 transition-transform ${
                        paintId === p.id ? 'border-[#D5001C] scale-110' : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: p.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Wheel Finish */}
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-mono-tech text-[#8A8A91] uppercase tracking-widest">Wheel Finish</span>
                  <span className="text-white font-medium">{wheel.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {WHEEL_OPTIONS.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => setWheelId(w.id)}
                      className={`px-3 py-2 text-left text-xs border transition-colors flex items-center gap-2 ${
                        wheelId === w.id
                          ? 'border-[#D5001C] bg-white/[0.06] text-white'
                          : 'border-white/10 text-[#A0A0A8] hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: w.hex }}
                      />
                      <span className="truncate">{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brake Calipers */}
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-mono-tech text-[#8A8A91] uppercase tracking-widest">Brake Calipers</span>
                  <span className="text-white font-medium">{caliper.name}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {CALIPER_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCaliperId(c.id)}
                      aria-label={c.name}
                      className={`h-9 border flex items-center justify-center transition-colors ${
                        caliperId === c.id ? 'border-[#D5001C] bg-white/[0.06]' : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: c.hex }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary & Live Price */}
            <div className="border-t border-white/10 pt-5 space-y-4">
              <div className="space-y-1.5 text-xs text-[#9A9AA2]">
                <div className="flex justify-between">
                  <span>Base MSRP ({car.shortName})</span>
                  <span className="font-mono-tech text-white">${car.basePrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Configured Options</span>
                  <span className="font-mono-tech text-white">
                    +${(paint.price + wheel.price + caliper.price).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-[#8A8A91]">
                  Total Build
                </span>
                <span className="font-display font-extrabold text-3xl text-white font-mono-tech">
                  ${totalPrice.toLocaleString()}
                </span>
              </div>

              <MagneticButton
                onClick={onBookConfig}
                className="w-full py-3.5 bg-[#D5001C] hover:bg-[#b50018] text-white font-display font-bold text-xs tracking-[0.2em] uppercase transition-colors"
              >
                Reserve This Build
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
