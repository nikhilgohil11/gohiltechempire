import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import HeroScene from './HeroScene';

/* Everything that touches three.js lives in this module. It is imported
   lazily by HeroCanvas, so the three.js chunk is only ever requested by a
   device that has already passed the capability gate. */

export default function HeroStage() {
  const [ready, setReady] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);

  useEffect(() => {
    // Pointer is tracked on the window rather than the canvas so the tilt
    // responds while the cursor is over the headline beside it.
    const onPointerMove = (event: PointerEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };

    const onScroll = () => {
      const element = container.current;
      if (!element) return;
      const { top, height } = element.getBoundingClientRect();
      // 0 while the figure sits in place, approaching 1 as it leaves.
      scroll.current = Math.min(Math.max(-top / Math.max(height, 1), 0), 1);
    };

    onScroll();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div ref={container} className="hero-canvas" data-ready={ready} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 8.5], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => setReady(true)}
      >
        <HeroScene pointer={pointer} scroll={scroll} />
      </Canvas>
    </div>
  );
}
