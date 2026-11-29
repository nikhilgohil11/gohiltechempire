import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ACCENT,
  DIM,
  DISTRIBUTION_ANGLES,
  INK,
  RADIUS,
  circleGeometry,
  dashedRingGeometry,
  glowTexture,
  nodePosition,
  spokeGeometry,
} from './scene';

/* Damping is framerate-independent: the 1 - e^(-k·dt) form converges at the
   same rate whether the display runs at 60Hz or 120Hz. */
const damp = (current: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));

interface Props {
  pointer: React.RefObject<{ x: number; y: number }>;
  scroll: React.RefObject<number>;
}

export default function HeroScene({ pointer, scroll }: Props) {
  const group = useRef<THREE.Group>(null);
  const operations = useRef<THREE.LineSegments>(null);
  const core = useRef<THREE.Mesh>(null);
  const nodes = useRef<THREE.Group>(null);
  const { invalidate } = useThree();

  const geometry = useMemo(
    () => ({
      distribution: circleGeometry(RADIUS.distribution),
      operations: dashedRingGeometry(RADIUS.operations),
      spokes: spokeGeometry(DISTRIBUTION_ANGLES),
      core: new THREE.IcosahedronGeometry(RADIUS.core, 1),
      node: new THREE.SphereGeometry(0.055, 12, 12),
    }),
    []
  );

  const glow = useMemo(() => glowTexture(), []);

  useFrame((state, delta) => {
    // Long frames (a background tab waking up) would otherwise jump the
    // whole scene forward in one step.
    const dt = Math.min(delta, 1 / 30);
    const { x, y } = pointer.current ?? { x: 0, y: 0 };
    const depth = scroll.current ?? 0;

    if (group.current) {
      // Tilt toward the cursor, and sink away as the hero scrolls past.
      group.current.rotation.y = damp(group.current.rotation.y, x * 0.32, 4, dt);
      group.current.rotation.x = damp(group.current.rotation.x, -y * 0.24, 4, dt);
      group.current.position.z = damp(group.current.position.z, depth * -2.2, 4, dt);
      group.current.position.y = damp(group.current.position.y, depth * 0.5, 4, dt);
    }

    // The two rings counter-rotate so the structure reads as layered
    // rather than as one flat disc.
    if (operations.current) operations.current.rotation.z += dt * 0.18;
    if (nodes.current) nodes.current.rotation.z -= dt * 0.06;

    if (core.current) {
      core.current.rotation.y += dt * 0.25;
      core.current.rotation.x += dt * 0.1;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.2) * 0.02;
      core.current.scale.setScalar(pulse);
    }

    invalidate();
  });

  return (
    <group ref={group}>
      {/* Layer 1 — distribution ring */}
      <line>
        <primitive object={geometry.distribution} attach="geometry" />
        <lineBasicMaterial color={DIM} transparent opacity={0.85} />
      </line>

      <group ref={nodes}>
        {DISTRIBUTION_ANGLES.map((angle) => (
          <mesh key={angle} position={nodePosition(angle)} geometry={geometry.node}>
            <meshBasicMaterial color={INK} />
          </mesh>
        ))}
      </group>

      <lineSegments>
        <primitive object={geometry.spokes} attach="geometry" />
        <lineBasicMaterial color={DIM} transparent opacity={0.5} />
      </lineSegments>

      {/* Layer 2 — operations ring, the work that never stops */}
      <lineSegments ref={operations}>
        <primitive object={geometry.operations} attach="geometry" />
        <lineBasicMaterial color={INK} transparent opacity={0.55} />
      </lineSegments>

      {/* Layer 3 — agent core. Gold is kept to a dim lattice and one solid
          centre so the accent still reads as roughly a tenth of the view. */}
      <mesh ref={core} geometry={geometry.core}>
        <meshBasicMaterial color={ACCENT} wireframe transparent opacity={0.28} />
      </mesh>

      {/* Stands in for the SVG's radial glow: cheaper than post-processing
          and it keeps the core from reading as a flat lattice. */}
      <sprite scale={[6, 6, 1]}>
        <spriteMaterial
          map={glow}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      <mesh>
        <sphereGeometry args={[RADIUS.core * 0.2, 16, 16]} />
        <meshBasicMaterial color={ACCENT} />
      </mesh>
    </group>
  );
}
