/* Plain module, no React and no three.js, so it can run from the page's
   inline script. Everything behind it — React, react-dom, fiber, three —
   is only fetched once this returns true. */

const hasWebGL = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return false;
    // A software rasteriser reports a context but animates at single-digit
    // frame rates, so treat it the same as no WebGL at all.
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : '';
    return !/swiftshader|llvmpipe|software/i.test(renderer);
  } catch {
    return false;
  }
};

const isLowPower = (): boolean => {
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || memory <= 4;
};

const saveData = (): boolean =>
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

export function canvasEligible(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (saveData()) return false;
  if (isLowPower()) return false;
  return hasWebGL();
}
