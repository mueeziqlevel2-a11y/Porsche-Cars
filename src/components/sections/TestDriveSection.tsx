import { CheckCircle2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { CAR_MODELS } from '../../data/cars';
import { MagneticButton } from '../ui/MagneticButton';

export function TestDriveSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [model, setModel] = useState(CAR_MODELS[0].id);
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter your full name and a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section
      id="test-drive"
      className="relative w-full min-h-[560px] sm:min-h-[640px] py-16 md:py-32 overflow-hidden flex items-center"
    >
      {/* Full-bleed wet Nürburgring Guards Red GT3 RS track photo */}
      <img
        src="/src/assets/images/porsche_911_track_cta_1798212351484.jpg"
        alt="Guards Red Porsche 911 GT3 RS on wet circuit at dusk"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050507]/95 via-[#050507]/82 to-[#050507]/55" />

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          <p className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.22em] sm:tracking-[0.26em] text-[#D5001C] uppercase">
            Porsche Experience Center
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-6xl tracking-[-0.03em] leading-[0.98] text-white">
            Take the Apex Yourself.
          </h2>
          <p className="text-sm sm:text-base text-[#C8C8C8] max-w-lg leading-relaxed">
            Reserve a private track session with factory instructors and experience 9,000 rpm, ceramic stopping power, and active aerodynamics firsthand.
          </p>
        </div>

        <div className="lg:col-span-5 lg:col-start-8 bg-[#0b0b0e]/92 border border-white/15 p-5 sm:p-7 md:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#D5001C] mx-auto" />
              <h3 className="font-display font-bold text-2xl text-white">Request Received</h3>
              <p className="text-sm text-[#A6A6AE]">
                Thank you, {name}. A Porsche Experience concierge will contact {email} with available track dates.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setCity('');
                }}
                className="text-xs font-mono-tech uppercase tracking-widest text-[#D5001C] hover:underline"
              >
                Book another session
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-[#9A9AA2] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full bg-transparent border-b border-white/25 focus:border-[#D5001C] py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-[#9A9AA2] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="driver@domain.com"
                  className="w-full bg-transparent border-b border-white/25 focus:border-[#D5001C] py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-[#9A9AA2] mb-1.5">
                    Preferred Model
                  </label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value as typeof model)}
                    className="w-full bg-[#121216] border-b border-white/25 focus:border-[#D5001C] py-2.5 text-sm text-white outline-none"
                  >
                    {CAR_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.shortName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-[#9A9AA2] mb-1.5">
                    Circuit / City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Leipzig / Hockenheim"
                    className="w-full bg-transparent border-b border-white/25 focus:border-[#D5001C] py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-[#ff4d63]">{error}</p>}

              <MagneticButton
                type="submit"
                cursorLabel="SEND"
                className="w-full py-3.5 bg-[#D5001C] hover:bg-[#b50018] text-white font-display font-bold text-xs tracking-[0.22em] uppercase transition-colors mt-2"
              >
                Book a Test Drive
              </MagneticButton>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
