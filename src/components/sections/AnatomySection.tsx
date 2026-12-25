import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  ListTree,
  Pause,
  Play,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ANATOMY_PARTS, CarModel, PartCategory } from '../../data/cars';
import { AnatomyMode, PorscheViewport, PorscheViewportHandle } from '../three/PorscheViewport';

interface AnatomySectionProps {
  car: CarModel;
  isOpen: boolean;
  onClose: () => void;
  onRpmChange: (rpm: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const MODES: Array<{ id: AnatomyMode; label: string }> = [
  { id: 'exterior', label: 'Exterior' },
  { id: 'xray', label: 'X-Ray' },
  { id: 'exploded', label: 'Exploded' },
  { id: 'engine', label: 'Engine' },
  { id: 'interior', label: 'Interior' },
  { id: 'cutaway', label: 'Cutaway' },
];

const CATEGORIES: PartCategory[] = ['Powertrain', 'Chassis', 'Body', 'Interior', 'Electronics'];

export function AnatomySection({
  car,
  isOpen,
  onClose,
  onRpmChange,
  soundEnabled,
  onToggleSound,
}: AnatomySectionProps) {
  const viewportRef = useRef<PorscheViewportHandle | null>(null);
  const [mode, setMode] = useState<AnatomyMode>('exterior');
  const [explode, setExplode] = useState(0);
  const [isPlayingExplode, setIsPlayingExplode] = useState(false);
  const [rpm, setRpm] = useState(2200);
  const [cutawayAxis, setCutawayAxis] = useState<'z' | 'y'>('z');
  const [cutawayPos, setCutawayPos] = useState(0.55);
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);
  const [photoMode, setPhotoMode] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [treeOpen, setTreeOpen] = useState(false);

  // Auto-play explode timeline
  useEffect(() => {
    if (!isPlayingExplode || mode !== 'exploded') return;
    let dir = explode >= 0.99 ? -1 : 1;
    let val = explode;
    const id = window.setInterval(() => {
      val += dir * 0.025;
      if (val >= 1) {
        val = 1;
        dir = -1;
      } else if (val <= 0) {
        val = 0;
        dir = 1;
      }
      setExplode(val);
    }, 30);
    return () => window.clearInterval(id);
  }, [isPlayingExplode, mode]);

  // Keyboard shortcut H to hide/show controls, ESC to close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key.toLowerCase() === 'h') setDockCollapsed((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleRpm = (next: number) => {
    setRpm(next);
    onRpmChange(next);
  };

  const handleScreenshot = () => {
    const dataUrl = viewportRef.current?.capturePng();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `porsche-${car.id}-${mode}.png`;
    link.click();
  };

  const activeSpec = ANATOMY_PARTS.find((p) => p.id === (hoveredPartId || isolatedPartId));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[200] blueprint-grid text-white overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`${car.name} Anatomy Explorer`}
        >
          {/* Full-screen unobstructed 3D viewport */}
          <div className="absolute inset-0">
            <PorscheViewport
              ref={viewportRef}
              car={car}
              sceneKind="anatomy"
              anatomyMode={mode}
              explodeAmount={explode}
              rpm={rpm}
              cutawayAxis={cutawayAxis}
              cutawayPos={cutawayPos}
              photoMode={photoMode}
              isolatedPartId={isolatedPartId}
              onHoverPart={setHoveredPartId}
              onSelectPart={(id) => setIsolatedPartId((prev) => (prev === id ? null : id))}
            />
          </div>

          {/* Minimal Top Header Bar (zero side-panel clutter covering the car!) */}
          <div className="relative z-20 px-3 sm:px-8 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-4 pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-3 min-w-0">
              <button
                onClick={onClose}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[40px] bg-[#0a0c12]/90 border border-white/20 hover:border-[#D5001C] text-[11px] sm:text-xs font-mono-tech tracking-[0.14em] sm:tracking-[0.16em] uppercase transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Back</span>
                <span className="hidden sm:inline">Back to Lineup</span>
              </button>
              <div className="hidden md:block truncate">
                <div className="font-display font-bold text-lg leading-tight truncate">{car.name}</div>
                <div className="font-mono-tech text-[11px] text-[#9aa0ac]">
                  {car.specs.powerLabel} · {car.specs.weightKg} kg · {car.specs.zeroToHundred}s 0–100
                </div>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => setTreeOpen((v) => !v)}
                aria-label="Toggle component tree"
                className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[40px] min-w-[40px] justify-center border text-xs font-mono-tech tracking-wider uppercase transition-colors whitespace-nowrap ${
                  treeOpen
                    ? 'bg-[#D5001C] border-[#D5001C] text-white'
                    : 'bg-[#0a0c12]/90 border-white/20 text-white/85 hover:border-white/50'
                }`}
              >
                <ListTree className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Parts</span>
              </button>
              <button
                onClick={() => setPhotoMode((v) => !v)}
                aria-label="Toggle photo mode"
                className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[40px] min-w-[40px] justify-center border text-xs font-mono-tech tracking-wider uppercase transition-colors whitespace-nowrap ${
                  photoMode
                    ? 'bg-white text-black border-white'
                    : 'bg-[#0a0c12]/90 border-white/20 text-white/85 hover:border-white/50'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Photo Mode</span>
              </button>
              <label
                aria-label="Load custom GLB model"
                className="cursor-pointer flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[40px] min-w-[40px] justify-center bg-[#0a0c12]/90 border border-white/20 hover:border-[#D5001C] text-xs font-mono-tech tracking-wider uppercase transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Load .GLB</span>
                <input
                  type="file"
                  accept=".glb,.gltf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) viewportRef.current?.loadGlbFile(file);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
              <button
                onClick={handleScreenshot}
                aria-label="Export PNG screenshot"
                className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[40px] min-w-[40px] justify-center bg-[#0a0c12]/90 border border-white/20 hover:border-[#D5001C] text-xs font-mono-tech tracking-wider uppercase transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">PNG</span>
              </button>
            </div>
          </div>

          {/* Slide-over Parts Tree Drawer (closed by default so viewport stays 100% open) */}
          <AnimatePresence>
            {treeOpen && (
              <motion.aside
                initial={{ x: -320, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -320, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-16 sm:top-20 left-3 sm:left-8 bottom-44 sm:bottom-32 z-30 w-[min(288px,88vw)] bg-[#090c12]/95 border border-white/15 overflow-y-auto p-4 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#D5001C] uppercase">
                    Component Tree
                  </span>
                  {isolatedPartId && (
                    <button
                      onClick={() => {
                        setIsolatedPartId(null);
                        viewportRef.current?.resetCamera();
                      }}
                      className="text-[11px] font-mono-tech text-white/70 hover:text-white flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  )}
                </div>
                {CATEGORIES.map((cat) => (
                  <div key={cat} className="space-y-1">
                    <div className="text-[11px] font-mono-tech text-[#8A8A91] uppercase tracking-widest mb-1">
                      {cat}
                    </div>
                    {ANATOMY_PARTS.filter((p) => p.category === cat).map((part) => {
                      const active = isolatedPartId === part.id;
                      return (
                        <button
                          key={part.id}
                          onClick={() => {
                            setIsolatedPartId(active ? null : part.id);
                            viewportRef.current?.focusPart(active ? null : part.id);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 text-xs flex items-center justify-between transition-colors ${
                            active
                              ? 'bg-[#D5001C] text-white'
                              : 'text-white/80 hover:bg-white/10'
                          }`}
                        >
                          <span className="truncate">{part.name}</span>
                          <span className="font-mono-tech text-[10px] opacity-70">{part.weight}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Compact Hover/Selected Part Spec Readout */}
          {activeSpec && (
            <div className="pointer-events-none absolute top-16 left-3 right-3 sm:top-20 sm:left-auto sm:right-8 z-20 sm:w-64 bg-[#090c12]/92 border border-white/15 p-3 sm:p-3.5">
              <div className="text-[10px] font-mono-tech tracking-[0.2em] text-[#D5001C] uppercase mb-1">
                {activeSpec.category} · {activeSpec.weight}
              </div>
              <div className="font-display font-bold text-sm text-white mb-0.5 sm:mb-1">{activeSpec.name}</div>
              <div className="text-[11px] text-[#9aa0ac] mb-1 sm:mb-1.5">{activeSpec.material}</div>
              <p className="text-xs text-white/80 leading-snug line-clamp-2 sm:line-clamp-none">{activeSpec.description}</p>
            </div>
          )}

          {/* Collapsible Unified Bottom Control Dock */}
          <div className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(940px,94vw)] flex flex-col items-center pb-[env(safe-area-inset-bottom)]">
            <button
              onClick={() => setDockCollapsed((v) => !v)}
              className="mb-1.5 flex items-center gap-1.5 px-3 py-1 bg-[#090c12]/92 border border-white/15 text-[10px] font-mono-tech tracking-[0.2em] text-white/75 hover:text-white uppercase"
            >
              {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {dockCollapsed ? 'Show Controls' : 'Hide Controls'}
            </button>

            <AnimatePresence initial={false}>
              {!dockCollapsed && (
                <motion.div
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 24, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-full bg-[#0a0c12]/95 border border-white/15 p-3 space-y-3"
                >
                  {/* Mode Switcher Tabs */}
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                    {MODES.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setMode(m.id);
                          setIsolatedPartId(null);
                          if (m.id === 'exploded' && explode < 0.2) setExplode(0.75);
                        }}
                        className={`px-3.5 py-2 text-[11px] font-mono-tech tracking-[0.16em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                          mode === m.id
                            ? 'bg-[#D5001C] text-white font-semibold'
                            : 'bg-white/[0.04] text-white/75 hover:bg-white/[0.1] hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {/* Contextual Controls per Mode */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-2.5">
                    {mode === 'exploded' && (
                      <div className="flex items-center gap-3 flex-1 min-w-[220px]">
                        <button
                          onClick={() => setIsPlayingExplode((v) => !v)}
                          aria-label={isPlayingExplode ? 'Pause explode' : 'Play explode'}
                          className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-[#D5001C] transition-colors shrink-0"
                        >
                          {isPlayingExplode ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                        <span className="font-mono-tech text-[11px] text-[#9aa0ac] uppercase whitespace-nowrap">
                          Explode {Math.round(explode * 100)}%
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.01}
                          value={explode}
                          onChange={(e) => {
                            setIsPlayingExplode(false);
                            setExplode(Number(e.target.value));
                          }}
                          className="porsche-slider flex-1"
                        />
                      </div>
                    )}

                    {mode === 'engine' && (
                      <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                        <button
                          onClick={onToggleSound}
                          className={`px-3 py-1.5 text-[10px] font-mono-tech uppercase tracking-wider border whitespace-nowrap ${
                            soundEnabled ? 'border-[#D5001C] bg-[#D5001C] text-white' : 'border-white/25 text-white/80'
                          }`}
                        >
                          {soundEnabled ? 'Audio On' : 'Audio Off'}
                        </button>
                        <span className="font-mono-tech text-[11px] text-white whitespace-nowrap w-24">
                          {rpm} RPM
                        </span>
                        <input
                          type="range"
                          min={1000}
                          max={9000}
                          step={100}
                          value={rpm}
                          onChange={(e) => handleRpm(Number(e.target.value))}
                          className="porsche-slider flex-1"
                        />
                      </div>
                    )}

                    {mode === 'cutaway' && (
                      <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                        <div className="flex border border-white/20">
                          <button
                            onClick={() => setCutawayAxis('z')}
                            className={`px-2.5 py-1 text-[10px] font-mono-tech uppercase ${
                              cutawayAxis === 'z' ? 'bg-white text-black' : 'text-white/70'
                            }`}
                          >
                            Length
                          </button>
                          <button
                            onClick={() => setCutawayAxis('y')}
                            className={`px-2.5 py-1 text-[10px] font-mono-tech uppercase ${
                              cutawayAxis === 'y' ? 'bg-white text-black' : 'text-white/70'
                            }`}
                          >
                            Height
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0.1}
                          max={0.95}
                          step={0.01}
                          value={cutawayPos}
                          onChange={(e) => setCutawayPos(Number(e.target.value))}
                          className="porsche-slider flex-1"
                        />
                      </div>
                    )}

                    {mode !== 'exploded' && mode !== 'engine' && mode !== 'cutaway' && (
                      <div className="text-xs text-[#9aa0ac] flex-1">
                        {mode === 'xray'
                          ? 'Fresnel GLSL scanline reveals color-coded internal engineering systems.'
                          : mode === 'interior'
                            ? 'Move cursor across the cockpit to turn the steering wheel and inspect live gauges.'
                            : 'Drag to orbit 360°, scroll to zoom, or click any component to isolate.'}
                      </div>
                    )}

                    <button
                      onClick={() => {
                        setIsolatedPartId(null);
                        viewportRef.current?.resetCamera();
                      }}
                      className="flex items-center gap-1.5 text-[11px] font-mono-tech text-white/70 hover:text-white uppercase whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Cam
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
