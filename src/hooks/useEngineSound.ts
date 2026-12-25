import { useCallback, useEffect, useRef, useState } from 'react';
import { PowertrainType } from '../data/cars';

export function useEngineSound() {
  const [enabled, setEnabled] = useState(false);
  const [rpm, setRpm] = useState(1100);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscRefs = useRef<OscillatorNode[]>([]);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const powertrainRef = useRef<PowertrainType>('flat6-na');

  const stopNodes = useCallback(() => {
    oscRefs.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    oscRefs.current = [];
  }, []);

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new AudioCtx();
      masterGainRef.current = ctxRef.current.createGain();
      masterGainRef.current.gain.value = 0.0;
      masterGainRef.current.connect(ctxRef.current.destination);
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const startEngine = useCallback(
    (type: PowertrainType = powertrainRef.current) => {
      powertrainRef.current = type;
      const ctx = ensureContext();
      stopNodes();

      const filter = ctx.createBiquadFilter();
      filter.type = type === 'ev-dual' ? 'bandpass' : 'lowpass';
      filter.frequency.value = type === 'ev-dual' ? 680 : 380;
      filter.Q.value = type === 'ev-dual' ? 4.2 : 2.1;
      filter.connect(masterGainRef.current!);
      filterRef.current = filter;

      const freqs =
        type === 'ev-dual'
          ? [180, 360, 540]
          : type === 'v8-hybrid'
            ? [42, 84, 126, 210]
            : type === 'flat6-tt'
              ? [54, 108, 162, 240]
              : [58, 116, 174, 290];

      oscRefs.current = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = type === 'ev-dual' ? 'sine' : idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = type === 'ev-dual' ? 0.14 / (idx + 1) : 0.16 / (idx + 1);
        osc.connect(g);
        g.connect(filter);
        osc.start();
        return osc;
      });

      const now = ctx.currentTime;
      masterGainRef.current!.gain.cancelScheduledValues(now);
      masterGainRef.current!.gain.setValueAtTime(masterGainRef.current!.gain.value, now);
      masterGainRef.current!.gain.linearRampToValueAtTime(0.16, now + 0.18);
      setEnabled(true);
    },
    [ensureContext, stopNodes]
  );

  const stopEngine = useCallback(() => {
    if (ctxRef.current && masterGainRef.current) {
      const now = ctxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setValueAtTime(masterGainRef.current.gain.value, now);
      masterGainRef.current.gain.linearRampToValueAtTime(0.0, now + 0.22);
    }
    setEnabled(false);
  }, []);

  const toggleSound = useCallback(
    (type?: PowertrainType) => {
      if (enabled) {
        stopEngine();
      } else {
        startEngine(type || powertrainRef.current);
      }
    },
    [enabled, startEngine, stopEngine]
  );

  const triggerRev = useCallback(
    (peakRpm = 6200) => {
      if (!enabled || !ctxRef.current || !filterRef.current) return;
      const now = ctxRef.current.currentTime;
      setRpm(peakRpm);
      const baseMult = peakRpm / 1100;
      const baseFreqs =
        powertrainRef.current === 'ev-dual'
          ? [180, 360, 540]
          : powertrainRef.current === 'v8-hybrid'
            ? [42, 84, 126, 210]
            : [58, 116, 174, 290];

      oscRefs.current.forEach((osc, i) => {
        osc.frequency.cancelScheduledValues(now);
        osc.frequency.setValueAtTime(osc.frequency.value, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, baseFreqs[i] * baseMult), now + 0.45);
        osc.frequency.exponentialRampToValueAtTime(baseFreqs[i] * 1.15, now + 1.25);
      });
      filterRef.current.frequency.cancelScheduledValues(now);
      filterRef.current.frequency.setValueAtTime(filterRef.current.frequency.value, now);
      filterRef.current.frequency.exponentialRampToValueAtTime(Math.min(2800, 420 * baseMult), now + 0.45);
      filterRef.current.frequency.exponentialRampToValueAtTime(420, now + 1.25);
    },
    [enabled]
  );

  const setLiveRpm = useCallback((nextRpm: number, type?: PowertrainType) => {
    setRpm(nextRpm);
    if (type) powertrainRef.current = type;
    if (!ctxRef.current || !filterRef.current || oscRefs.current.length === 0) return;

    const now = ctxRef.current.currentTime;
    const isEv = powertrainRef.current === 'ev-dual';
    const ratio = isEv ? nextRpm / 4000 : nextRpm / 1200;
    const baseFreqs = isEv
      ? [180, 360, 540]
      : powertrainRef.current === 'v8-hybrid'
        ? [42, 84, 126, 210]
        : powertrainRef.current === 'flat6-tt'
          ? [54, 108, 162, 240]
          : [58, 116, 174, 290];

    oscRefs.current.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(Math.max(28, baseFreqs[i] * ratio), now, 0.08);
    });
    filterRef.current.frequency.setTargetAtTime(
      isEv ? Math.min(2600, 320 + ratio * 520) : Math.min(2600, 220 + ratio * 380),
      now,
      0.08
    );
  }, []);

  useEffect(() => {
    return () => {
      stopNodes();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, [stopNodes]);

  return { enabled, rpm, toggleSound, setLiveRpm, triggerRev };
}
