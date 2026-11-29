import { Canvas } from '@react-three/fiber';
import Scene from './Scene';

interface Props {
  visible: boolean;
  onReady: () => void;
}

/* Everything that pulls in three.js lives in this module so it can be
   code-split away from the island that decides whether to load it. */
export default function CanvasStage({ visible, onReady }: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8.4], fov: 42 }}
      dpr={[1, 1.75]}
      frameloop={visible ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={onReady}
    >
      <Scene reduced={false} />
    </Canvas>
  );
}
