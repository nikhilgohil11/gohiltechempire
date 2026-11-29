import { useEffect, useState } from 'react';

/* The canvas is an enhancement, never a requirement. This resolves to
   false until we have positively confirmed the device can run it well,
   so the SVG fallback is what ships by default. */

const supportsWebGL = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
};

/* Rough proxy for a device that would struggle with a continuous render
   loop. Both hints are advisory and often absent, so a missing value is
   treated as capable rather than as a failure. */
const isLowPower = (): boolean => {
  const cores = navigator.hardwareConcurrency;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof cores === 'number' && cores > 0 && cores <= 2) return true;
  if (typeof memory === 'number' && memory > 0 && memory <= 2) return true;
  return false;
};

export const useCanvasCapability = (): boolean => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(hover: none)');

    const evaluate = () => {
      setEnabled(!motion.matches && !coarse.matches && !isLowPower() && supportsWebGL());
    };

    evaluate();
    motion.addEventListener('change', evaluate);
    return () => motion.removeEventListener('change', evaluate);
  }, []);

  return enabled;
};
