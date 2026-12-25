import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState } from 'react';
import { GALLERY_ITEMS, GalleryItem } from '../../data/cars';

export function GallerySection() {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  return (
    <section id="gallery" className="w-full bg-[#0A0A0A] py-14 md:py-28">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10">
        <div className="mb-8 sm:mb-12">
          <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.22em] sm:tracking-[0.26em] text-[#D5001C] uppercase mb-1.5 sm:mb-2">
            Studio & Track Archive
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-5xl tracking-[-0.03em] text-white">
            Gallery
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {GALLERY_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelected(item)}
              data-cursor="EXPLORE"
              className={`gallery-tile group relative overflow-hidden bg-[#121215] border border-white/10 text-left ${
                item.span === 'wide' ? 'sm:col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
              }`}
            >
              {/* Base image */}
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Liquid RGB-shift hover channels */}
              <img
                src={item.image}
                alt=""
                aria-hidden="true"
                className="gallery-rgb-r absolute inset-0 w-full h-full object-cover pointer-events-none"
                style={{ filter: 'hue-rotate(-30deg) saturate(1.8)' }}
              />
              <img
                src={item.image}
                alt=""
                aria-hidden="true"
                className="gallery-rgb-b absolute inset-0 w-full h-full object-cover pointer-events-none"
                style={{ filter: 'hue-rotate(180deg) saturate(1.6)' }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="font-display font-bold text-lg text-white">{item.title}</div>
                <div className="text-xs text-[#C8C8C8]">{item.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center p-4 md:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
          >
            <button
              onClick={() => setSelected(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 w-11 h-11 rounded-full border border-white/25 hover:border-[#D5001C] flex items-center justify-center text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full space-y-4"
            >
              <img
                src={selected.image}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[76vh] object-contain bg-black"
              />
              <div className="flex items-center justify-between border-t border-white/15 pt-3">
                <div>
                  <h3 className="font-display font-bold text-xl text-white">{selected.title}</h3>
                  <p className="text-sm text-[#A0A0A8]">{selected.subtitle}</p>
                </div>
                <span className="font-mono-tech text-xs text-[#D5001C] uppercase tracking-widest">
                  Porsche Archive
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
