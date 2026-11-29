import { createRoot } from 'react-dom/client';
import HeroStage from './HeroStage';

/* The React entry point for the hero canvas. Imported dynamically, so
   react-dom and three.js stay out of the page's initial payload. */

export function mountHeroStage(element: HTMLElement): () => void {
  const root = createRoot(element);
  root.render(<HeroStage />);
  return () => root.unmount();
}
