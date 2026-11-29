import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const ACCENT = '#d9a441';
const HAIRLINE = '#8fa0b8';
const CORE_SURFACE = '#141820';

const CORE_RADIUS = 0.78;
const OPS_RADIUS = 1.62;
const DIST_RADIUS = 2.45;

/* Same three angles as the SVG fallback, so the two readings of the
   diagram stay consistent with each other. */
const NODES = [
  { label: 'iOS', angle: Math.PI / 2 },
  { label: 'Android', angle: -Math.PI / 6 },
  { label: 'Web', angle: (Math.PI * 7) / 6 },
];

const circlePoints = (radius: number, segments = 192) =>
  Array.from({ length: segments + 1 }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0);
  });

/* WebGL line width is locked to 1px on virtually every platform, which is
   exactly the hairline weight this design wants — so the rings are lines
   rather than extruded tubes. */
const useRings = () =>
  useMemo(() => {
    const distribution = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(circlePoints(DIST_RADIUS)),
      new THREE.LineBasicMaterial({ color: HAIRLINE, transparent: true, opacity: 0.28 })
    );

    const operations = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(circlePoints(OPS_RADIUS)),
      new THREE.LineDashedMaterial({
        color: HAIRLINE,
        transparent: true,
        opacity: 0.45,
        dashSize: 0.03,
        gapSize: 0.07,
      })
    );
    operations.computeLineDistances();

    const spokes = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(
        NODES.flatMap(({ angle }) => [
          new THREE.Vector3(Math.cos(angle) * CORE_RADIUS, Math.sin(angle) * CORE_RADIUS, 0),
          new THREE.Vector3(Math.cos(angle) * DIST_RADIUS, Math.sin(angle) * DIST_RADIUS, 0),
        ])
      ),
      new THREE.LineBasicMaterial({ color: HAIRLINE, transparent: true, opacity: 0.22 })
    );

    return { distribution, operations, spokes };
  }, []);

export default function Scene({ reduced }: { reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const { distribution, operations, spokes } = useRings();
  const { size } = useThree();

  // Objects built outside the React tree are not auto-disposed.
  useEffect(
    () => () => {
      for (const object of [distribution, operations, spokes]) {
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      }
    },
    [distribution, operations, spokes]
  );

  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      scroll.current = window.scrollY;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useFrame((state, delta) => {
    if (!root.current || !rings.current) return;

    // Clamp delta so a backgrounded tab cannot resume with one huge jump.
    const step = Math.min(delta, 1 / 30);

    if (reduced) {
      root.current.rotation.set(-0.18, 0.32, 0);
      return;
    }

    // Tilt toward the cursor, eased rather than tracked exactly.
    const targetY = pointer.current.x * 0.34 + 0.22;
    const targetX = -pointer.current.y * 0.24 - 0.14;
    root.current.rotation.y += (targetY - root.current.rotation.y) * step * 2.4;
    root.current.rotation.x += (targetX - root.current.rotation.x) * step * 2.4;

    // Scroll pushes the structure back and slightly off-centre.
    const depth = Math.min(scroll.current / Math.max(size.height, 1), 1);
    root.current.position.z = -depth * 2.2;
    root.current.position.y = depth * 0.45;

    rings.current.rotation.z += step * 0.08;

    if (core.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 0.9) * 0.015;
      core.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={root} rotation={[-0.14, 0.22, 0]}>
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 0, 1.4]} intensity={6} color={ACCENT} distance={7} />
      <pointLight position={[3, 3, 4]} intensity={14} color="#ffffff" distance={14} />

      <group ref={rings}>
        <primitive object={distribution} />
        <primitive object={operations} />
        <primitive object={spokes} />

        {NODES.map(({ label, angle }) => (
          <mesh
            key={label}
            position={[Math.cos(angle) * DIST_RADIUS, Math.sin(angle) * DIST_RADIUS, 0]}
          >
            <sphereGeometry args={[0.052, 20, 20]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.1} />
          </mesh>
        ))}
      </group>

      {/* Agent core: a solid body, a faceted shell, and a single gold point */}
      <mesh ref={core}>
        <sphereGeometry args={[CORE_RADIUS, 48, 48]} />
        <meshStandardMaterial color={CORE_SURFACE} roughness={0.52} metalness={0.35} />
      </mesh>

      <mesh>
        <icosahedronGeometry args={[CORE_RADIUS * 1.11, 1]} />
        <meshBasicMaterial color={ACCENT} wireframe transparent opacity={0.17} />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.072, 20, 20]} />
        <meshBasicMaterial color={ACCENT} />
      </mesh>
    </group>
  );
}
