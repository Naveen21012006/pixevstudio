import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Has the graphics chip prepare every material, without holding up the page.
async function prepare({ renderer, scene, camera }, gone) {
  const gl = renderer.getContext();
  const linked = ({ program }) => gl.getProgramParameter(program, gl.LINK_STATUS);
  if (gl.getExtension('KHR_parallel_shader_compile')) {
    await renderer.compileAsync(scene, camera);
  } else {
    // Firefox can't do it in the background, so take them one at a time and let the page
    // move in between.
    const parts = [];
    scene.traverse((node) => (node.isMesh || node.isPoints) && parts.push(node));
    for (const part of parts) {
      if (gone()) return;
      const before = renderer.info.programs.length;
      renderer.compile(part, camera, scene);
      const fresh = renderer.info.programs.slice(before);
      fresh.forEach(linked);
      if (fresh.length) await new Promise((next) => setTimeout(next));
    }
  }
  // Nobody else notices: the things made of that material would just stay black.
  if (!gone() && !renderer.info.programs.every(linked)) {
    throw new Error('The graphics chip refused a material.');
  }
}

const DOTS = 5e6; // the most one picture may have, unless the screen itself has more
const SLOW = 40; // ms for one frame. Phones that save power draw one every 33 ms.
const CRAWL = 110;

// Shared set-up for every 3D scene: one renderer, sized to its box, that only
// draws while it is on screen and something is moving.
export function createStage(
  canvas,
  { fov = 30, shadows = true, environment = 0.5, onLost } = {},
) {
  // Phones, also when they are held sideways.
  const small = window.matchMedia(
    '(max-width: 767px), (max-height: 500px) and (hover: none)',
  ).matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    stencil: true, // for the windows in models.js
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true, // no graphics chip: use the flat version
  });
  // Asking the graphics chip for errors makes the page wait for it.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);

  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(room, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = environment;
  room.dispose();
  pmrem.dispose();

  const stage = { renderer, scene, camera, canvas, small, width: 1, height: 1 };
  let frame = () => false;
  let onSize = () => {};
  let raf = 0;
  let last = 0;
  let visible = false;
  let disposed = false;

  // Fits the picture to its box. This empties the canvas.
  let sharpness = 1;
  const fit = () => {
    const { width, height } = stage;
    const most = Math.min(small ? 1.5 : 1.75, Math.max(1, Math.sqrt(DOTS / (width * height))));
    renderer.setDrawingBufferSize(
      width,
      height,
      Math.min(window.devicePixelRatio, most) * sharpness,
    );
  };

  // Looks at two seconds of drawing at a time. If most frames came late, it makes the
  // picture less sharp, so a weak graphics chip can keep up. If it still crawls after
  // that, the flat version is better.
  const late = { time: 0, frames: 0, slow: 0, crawl: 0 };
  const watch = (time) => {
    late.time += time;
    late.frames += 1;
    late.slow += time > SLOW;
    late.crawl += time > CRAWL;
    if (late.time < 2000 || late.frames < 8) return;
    const { slow, crawl } = late;
    const most = late.frames * 0.66;
    Object.assign(late, { time: 0, frames: 0, slow: 0, crawl: 0 });
    if (slow > most && sharpness > 0.6) {
      sharpness *= crawl > most ? 0.6 : 0.8;
      fit();
    } else if (crawl > most) {
      stop('This device is too slow for it.');
    }
  };

  const tick = (now) => {
    raf = 0;
    const time = now - last;
    last = now;
    try {
      watch(time);
      // The first frame can be stamped slightly before wake() was called.
      const moving = frame(Math.min(0.05, Math.max(0.001, time / 1000)), now / 1000);
      renderer.render(scene, camera);
      // Something in this frame may have asked for the next one already.
      if (moving && visible && !disposed && !raf) raf = requestAnimationFrame(tick);
    } catch (error) {
      stop(error);
    }
  };

  stage.wake = () => {
    if (raf || disposed || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const measure = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    stage.width = width;
    stage.height = height;
    fit();
    camera.aspect = width / height;
    onSize(width, height);
    camera.updateProjectionMatrix();
    // Draw at once, or the page shows an empty canvas while a window is being resized.
    if (!visible) return;
    // Standing still since the last frame is not the same as being slow.
    if (!raf) last = performance.now();
    cancelAnimationFrame(raf);
    tick(performance.now());
  };

  // Something broke. Say so, and the page goes back to its flat version.
  const stop = (reason) => {
    if (disposed) return;
    disposed = true;
    onLost?.(reason);
  };
  // The browser can take the graphics chip away, for example on a phone that is
  // short of memory.
  const lost = () => stop('The browser took the graphics chip away.');
  canvas.addEventListener('webglcontextlost', lost);

  const sizes = new ResizeObserver(measure);
  const views = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) stage.wake();
    },
    { rootMargin: '80px' },
  );

  // Resolves when the first frame can be drawn, or never if it can't. The graphics
  // chip prepares all the materials first, so the page doesn't stall halfway
  // through a scroll.
  stage.start = (handlers) =>
    new Promise((begin) => {
      frame = handlers.frame;
      onSize = handlers.resize ?? onSize;
      measure();
      prepare(stage, () => disposed).then(() => {
        if (disposed) return;
        sizes.observe(canvas);
        views.observe(canvas);
        begin();
      }, stop);
    });

  stage.pointer = (event) => {
    const box = canvas.getBoundingClientRect();
    return new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      -((event.clientY - box.top) / box.height) * 2 + 1,
    );
  };

  // Metal looks dead without something to reflect. This gives the metal parts of
  // an object the studio's reflections, however dark the scene around them is.
  stage.shine = (object, strength) =>
    object.traverse((node) => {
      if (!(node.material?.metalness > 0.5)) return;
      node.material.envMap = envTarget.texture;
      node.material.envMapIntensity = strength;
    });

  stage.dispose = () => {
    disposed = true;
    canvas.removeEventListener('webglcontextlost', lost);
    cancelAnimationFrame(raf);
    sizes.disconnect();
    views.disconnect();
    scene.traverse((node) => {
      node.geometry?.dispose();
      [node.material].flat().forEach((material) => {
        if (!material) return;
        material.map?.dispose();
        material.dispose();
      });
    });
    envTarget.dispose();
    renderer.dispose();
  };

  return stage;
}

// Moves a value towards a target at the same speed on any frame rate.
export const damp = (value, target, speed, dt) =>
  value + (target - value) * (1 - Math.exp(-speed * dt));

export function castAll(object, receive = true) {
  object.traverse((node) => {
    if (!node.isMesh || node.userData.noShadow) return;
    node.castShadow = true;
    node.receiveShadow = receive;
  });
  return object;
}

// Drag to turn. Let go and it carries on a little, then settles facing front.
// Vertical swipes on a touch screen still scroll the page.
export function createSpin(element, wake) {
  const spin = { yaw: 0, pitch: 0, speed: 0, dragging: false };
  let targetYaw = 0;
  let targetPitch = 0;
  let startX = 0;
  let startY = 0;
  let startYaw = 0;
  let lastX = 0;
  let throwSpeed = 0;

  // Only the first finger turns it. With two, people zoom in.
  const down = (event) => {
    if (event.button || !event.isPrimary) return;
    spin.dragging = true;
    startX = lastX = event.clientX;
    startY = event.clientY;
    startYaw = spin.yaw;
    targetYaw = spin.yaw;
    throwSpeed = 0;
    element.setPointerCapture(event.pointerId);
    element.dataset.dragging = 'true';
    wake();
  };
  const move = (event) => {
    if (!spin.dragging || !event.isPrimary) return;
    throwSpeed = throwSpeed * 0.6 + (event.clientX - lastX) * 0.4;
    lastX = event.clientX;
    targetYaw = startYaw + (event.clientX - startX) * 0.0095;
    if (event.pointerType === 'mouse') {
      targetPitch = Math.max(-0.5, Math.min(0.5, (event.clientY - startY) * 0.004));
    }
    wake();
  };
  const up = (event) => {
    if (!spin.dragging || !event.isPrimary) return;
    spin.dragging = false;
    delete element.dataset.dragging;
    // The browser cancels a touch that turns out to scroll or zoom the page.
    const thrown = event.type === 'pointerup' ? throwSpeed * 0.12 : 0;
    const turn = Math.PI * 2;
    targetYaw = Math.round((spin.yaw + thrown) / turn) * turn;
    targetPitch = 0;
    wake();
  };

  element.addEventListener('pointerdown', down);
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerup', up);
  element.addEventListener('pointercancel', up);

  spin.turn = () => {
    targetYaw = (Math.round(targetYaw / (Math.PI * 2)) + 1) * Math.PI * 2;
    wake();
  };

  spin.update = (dt) => {
    const stiffness = spin.dragging ? 260 : 34;
    const friction = spin.dragging ? 30 : 9.5;
    spin.speed += ((targetYaw - spin.yaw) * stiffness - spin.speed * friction) * dt;
    spin.yaw += spin.speed * dt;
    spin.pitch = damp(spin.pitch, targetPitch, 9, dt);
    return (
      spin.dragging ||
      Math.abs(spin.speed) > 0.002 ||
      Math.abs(targetYaw - spin.yaw) > 0.002 ||
      Math.abs(targetPitch - spin.pitch) > 0.002
    );
  };

  spin.dispose = () => {
    element.removeEventListener('pointerdown', down);
    element.removeEventListener('pointermove', move);
    element.removeEventListener('pointerup', up);
    element.removeEventListener('pointercancel', up);
  };
  return spin;
}
