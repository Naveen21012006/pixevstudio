import { memo, useEffect, useRef } from 'react';
import { paintArt } from '../../lib/art/canvas';

// Closer in than the full picture, so the subject reads at this size.
const ZOOM = 1.3;

// Thumbnails wait their turn and are painted in the browser's spare time, so they
// never hold up the page.
const spareTime = () =>
  new Promise((go) => {
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1000 });
    else setTimeout(go, 40);
  });
let queue = Promise.resolve();

// A small picture. Drawn on a canvas because eight SVGs of this detail would
// put thousands of elements on the page.
function Thumb({ kind, seed, ink }) {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    let gone = false;
    const paint = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (gone || !width || !height) return;
      const sharp = Math.min(3, Math.max(2, window.devicePixelRatio));
      el.width = Math.round(width * sharp);
      el.height = Math.round(height * sharp);
      const w = el.width * ZOOM;
      const h = el.height * ZOOM;
      const box = [(el.width - w) / 2, (el.height - h) / 2, w, h];
      // Kept in ordinary memory: a phone that runs short can wipe what is on its graphics
      // chip while the page is in the background.
      const pen = el.getContext('2d', { willReadFrequently: true });
      paintArt(pen, { kind, seed, ink }, ...box);
    };
    const sizes = new ResizeObserver(() => {
      queue = queue.then(spareTime).then(paint).catch(console.warn);
    });
    sizes.observe(el);
    return () => {
      gone = true;
      sizes.disconnect();
    };
  }, [kind, seed, ink]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="block h-full w-full"
      style={{ background: ink.art.sky[1] }}
    />
  );
}

export default memo(Thumb);
