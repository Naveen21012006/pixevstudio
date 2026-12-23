import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { whenNear } from './whenNear';

// Reduced motion, data saver, and devices without a real graphics chip keep the
// flat version of each section. Testing the chip takes a tenth of a second, so
// the page starts out hopeful and tests it only when a scene fails to start.
let possible =
  typeof WebGL2RenderingContext !== 'undefined' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !navigator.connection?.saveData;
const listeners = new Set();

function testChip() {
  if (!possible) return;
  const gl = document
    .createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  if (gl) return;
  possible = false;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useCan3D = () => useSyncExternalStore(subscribe, () => possible);

// Everything the page asks of a scene goes through here, so a mistake in the 3D
// code brings back the flat version and never takes the page down with it.
const guard = (scene, onError) =>
  Object.fromEntries(
    Object.entries(scene).map(([name, run]) => [
      name,
      (...args) => {
        try {
          run(...args)?.catch?.(onError);
        } catch (error) {
          onError(error);
        }
      },
    ]),
  );

// The flat version of a section is shorter. Whatever was in the middle of the screen
// stays there, which Safari doesn't see to by itself.
function holdPlace(change) {
  const page = document.documentElement;
  const seen = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  const section = seen?.closest('section');
  const before = seen?.getBoundingClientRect().top;
  page.style.overflowAnchor = 'none';
  flushSync(change);
  if (seen?.isConnected) {
    const after = seen.getBoundingClientRect().top;
    window.scrollBy({ top: after - before, behavior: 'instant' });
  } else {
    section?.scrollIntoView({ behavior: 'instant' });
  }
  page.style.overflowAnchor = '';
}

// Loads a scene when its canvas comes near the screen and cleans it up after.
//   load     () => import('…') that resolves to a create function
//   options  () => what to pass to it, read at the moment it is created
export function use3D(load, options) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const latest = useRef({ load, options });
  const can3D = useCan3D();
  const [broken, setBroken] = useState(false);
  const [ready, setReady] = useState(false);
  const enabled = can3D && !broken;

  useEffect(() => {
    latest.current = { load, options };
  });

  useEffect(() => {
    if (!enabled) return undefined;
    let gone = false;
    const fail = (error) => {
      if (gone) return;
      console.warn('3D scene stopped, showing the flat version.', error);
      // Not straight away: React may be busy with the page at this moment.
      queueMicrotask(() =>
        holdPlace(() => {
          setBroken(true);
          testChip();
        }),
      );
    };
    const start = async () => {
      try {
        const create = await latest.current.load();
        if (gone) return;
        scene.current = guard(
          create({
            canvas: canvas.current,
            ...latest.current.options(),
            onReady: () => !gone && setReady(true),
            onLost: fail,
          }),
          fail,
        );
      } catch (error) {
        fail(error);
      }
    };
    const forget = whenNear(canvas.current, '400px', start);
    return () => {
      gone = true;
      forget();
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [enabled]);

  return { canvas, scene, enabled, ready };
}
