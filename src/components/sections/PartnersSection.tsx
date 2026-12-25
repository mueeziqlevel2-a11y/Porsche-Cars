import { PartnerLogo } from '../ui/BrandLogos';

const PARTNERS: Array<'michelin' | 'pirelli' | 'bosch' | 'tagheuer'> = [
  'michelin',
  'pirelli',
  'bosch',
  'tagheuer',
];

export function PartnersSection() {
  const repeated = [...PARTNERS, ...PARTNERS, ...PARTNERS, ...PARTNERS];

  return (
    <section
      aria-label="Technology partners"
      className="w-full bg-[#060608] border-y border-white/[0.08] py-12 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 mb-6 flex items-center justify-between">
        <span className="font-mono-tech text-[11px] tracking-[0.26em] text-[#8A8A91] uppercase">
          Official Technology Partners
        </span>
        <span className="hidden sm:inline text-xs text-[#6B6B73]">Hover to reveal livery color</span>
      </div>

      <div className="relative flex overflow-hidden">
        <div className="flex items-center animate-marquee whitespace-nowrap">
          {repeated.map((name, i) => (
            <PartnerLogo key={`${name}-${i}`} name={name} />
          ))}
        </div>
      </div>
    </section>
  );
}
