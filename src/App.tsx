import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { CAR_MODELS, CarModel } from './data/cars';
import { useEngineSound } from './hooks/useEngineSound';
import { useReducedMotion } from './hooks/useReducedMotion';
import { CustomCursor } from './components/ui/CustomCursor';
import { Preloader } from './components/ui/Preloader';
import { Navbar } from './components/ui/Navbar';
import { Watermark } from './components/ui/Watermark';
import { HeroSection } from './components/sections/HeroSection';
import { CarSelectorSection } from './components/sections/CarSelectorSection';
import { AnatomySection } from './components/sections/AnatomySection';
import { ConfiguratorSection } from './components/sections/ConfiguratorSection';
import { PerformanceSection } from './components/sections/PerformanceSection';
import { HeritageSection } from './components/sections/HeritageSection';
import { PartnersSection } from './components/sections/PartnersSection';
import { GallerySection } from './components/sections/GallerySection';
import { TestDriveSection } from './components/sections/TestDriveSection';
import { FooterSection } from './components/sections/FooterSection';

export default function App() {
  const [ready, setReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [anatomyOpen, setAnatomyOpen] = useState(false);
  const [anatomyCar, setAnatomyCar] = useState<CarModel>(CAR_MODELS[0]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const reducedMotion = useReducedMotion();
  const engineSound = useEngineSound();

  const activeCar = CAR_MODELS[activeIndex];

  // Lenis smooth scroll (desktop pointer devices only — native momentum on mobile/touch)
  useEffect(() => {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (reducedMotion || anatomyOpen || isTouch) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [reducedMotion, anatomyOpen]);

  // Global scroll progress & active nav section
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0);

      const ids = ['hero', 'models', 'configurator', 'performance', 'heritage', 'gallery', 'test-drive'];
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.getBoundingClientRect().top <= 240) {
          setActiveSection(ids[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavigate = (id: string) => {
    if (id === 'anatomy-trigger') {
      setAnatomyCar(activeCar);
      setAnatomyOpen(true);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleOpenAnatomy = (car: CarModel) => {
    setAnatomyCar(car);
    setAnatomyOpen(true);
    if (engineSound.enabled) {
      engineSound.setLiveRpm(1800, car.powertrainType);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white relative">
      {!ready && <Preloader onComplete={() => setReady(true)} />}

      <CustomCursor />
      <Watermark />

      {/* Subtle ambient film grain overlay */}
      <div className="film-grain pointer-events-none fixed inset-0 z-[60]" aria-hidden="true" />

      <Navbar
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={handleNavigate}
      />

      <main>
        <HeroSection
          activeIndex={activeIndex}
          onSelectIndex={(idx) => {
            setActiveIndex(idx);
            if (engineSound.enabled) engineSound.triggerRev(5200);
          }}
          soundEnabled={engineSound.enabled}
          onToggleSound={() => engineSound.toggleSound(activeCar.powertrainType)}
          onScrollToModels={() => handleNavigate('models')}
          onOpenAnatomy={handleOpenAnatomy}
          scrollProgress={scrollProgress}
        />

        <CarSelectorSection
          activeIndex={activeIndex}
          onSelectIndex={(idx) => {
            setActiveIndex(idx);
            if (engineSound.enabled) engineSound.triggerRev(4600);
          }}
          onOpenAnatomy={handleOpenAnatomy}
        />

        <ConfiguratorSection
          initialCar={activeCar}
          onBookConfig={() => handleNavigate('test-drive')}
        />

        <PerformanceSection car={activeCar} />

        <HeritageSection />

        <PartnersSection />

        <GallerySection />

        <TestDriveSection />
      </main>

      <FooterSection onNavigate={handleNavigate} />

      <AnatomySection
        car={anatomyCar}
        isOpen={anatomyOpen}
        onClose={() => setAnatomyOpen(false)}
        onRpmChange={(rpm) => engineSound.setLiveRpm(rpm, anatomyCar.powertrainType)}
        soundEnabled={engineSound.enabled}
        onToggleSound={() => engineSound.toggleSound(anatomyCar.powertrainType)}
      />
    </div>
  );
}
