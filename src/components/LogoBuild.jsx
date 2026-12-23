import { useEffect } from 'react';
import { use3D } from '../lib/use3D';

const loadScene = () => import('../three/logoScene').then((module) => module.createLogoScene);

// The studio's logo comes together, one part per step.
export default function LogoBuild({ steps, onReach }) {
  const { canvas, scene, enabled, ready } = use3D(loadScene, () => ({}));

  // Without the logo there is nothing to follow, so light every step.
  useEffect(() => {
    if (!enabled) onReach(Infinity);
  }, [enabled, onReach]);

  useEffect(() => {
    if (!ready) return undefined;
    const items = steps.current.children;
    const update = () => {
      const line = window.innerHeight * 0.68;
      let reached = 0;
      [...items].forEach((item, index) => {
        const box = item.getBoundingClientRect();
        const part = (line - box.top) / Math.max(120, box.height);
        if (part > 0) reached = index + Math.min(1, part);
      });
      scene.current?.setProgress(reached);
      onReach(Math.ceil(reached));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ready, scene, steps, onReach]);

  if (!enabled) return null;
  return (
    <div className="logo-build">
      <canvas
        ref={canvas}
        role="img"
        aria-label="The Pixev Studio logo being put together in 3D"
        className={`turnable block h-full w-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
      />
    </div>
  );
}
