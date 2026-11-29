import * as THREE from 'three';

/* Geometry shared by the scene layers. Built once at module scope rather
   than per frame or per component, and disposed by the Canvas on unmount. */

export const ACCENT = new THREE.Color('#d9a441');
export const INK = new THREE.Color('#94a3b8');
export const DIM = new THREE.Color('#475569');

export const RADIUS = {
  core: 1,
  operations: 2.15,
  distribution: 3.35,
} as const;

/** Points evenly spaced around a circle on the XY plane. */
export function ringPoints(radius: number, segments: number): THREE.Vector3[] {
  return Array.from({ length: segments }, (_, i) => {
    const angle = (i / segments) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
  });
}

/** A closed circle as a line, for the continuous distribution ring. */
export function circleGeometry(radius: number, segments = 128): THREE.BufferGeometry {
  const points = ringPoints(radius, segments);
  points.push(points[0].clone());
  return new THREE.BufferGeometry().setFromPoints(points);
}

/* The dashed operations ring is built as discrete segments rather than a
   dashed material, because dash scaling depends on camera distance and
   would drift as the group tilts. */
export function dashedRingGeometry(
  radius: number,
  dashes = 48,
  fill = 0.45
): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const step = (Math.PI * 2) / dashes;

  for (let i = 0; i < dashes; i++) {
    const start = i * step;
    const end = start + step * fill;
    points.push(
      new THREE.Vector3(Math.cos(start) * radius, Math.sin(start) * radius, 0),
      new THREE.Vector3(Math.cos(end) * radius, Math.sin(end) * radius, 0)
    );
  }

  return new THREE.BufferGeometry().setFromPoints(points);
}

/** Spokes from the core out to each distribution node. */
export function spokeGeometry(angles: number[]): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];

  for (const angle of angles) {
    const rad = (angle * Math.PI) / 180;
    points.push(
      new THREE.Vector3(Math.cos(rad) * (RADIUS.core * 1.1), Math.sin(rad) * (RADIUS.core * 1.1), 0),
      new THREE.Vector3(Math.cos(rad) * RADIUS.distribution, Math.sin(rad) * RADIUS.distribution, 0)
    );
  }

  return new THREE.BufferGeometry().setFromPoints(points);
}

/* A uniform sphere renders as a flat disc with a hard silhouette, so the
   glow is a billboarded sprite carrying a real radial falloff instead. */
export function glowTexture(): THREE.Texture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(217, 164, 65, 0.40)');
  gradient.addColorStop(0.35, 'rgba(217, 164, 65, 0.12)');
  gradient.addColorStop(1, 'rgba(217, 164, 65, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Matches the SVG fallback: iOS at the top, then Android and Web. */
export const DISTRIBUTION_ANGLES = [90, -30, 210];

export function nodePosition(angle: number, radius = RADIUS.distribution): [number, number, number] {
  const rad = (angle * Math.PI) / 180;
  return [Math.cos(rad) * radius, Math.sin(rad) * radius, 0];
}
