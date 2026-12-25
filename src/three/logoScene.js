import * as THREE from 'three';
import { createSpin, createStage, damp } from './stage';

// The studio's mark in 3D. Outlines are measured from design/logo.png, one
// shape per face. It is put together piece by piece as the steps go by.
const CENTRE = [965, 750];
const PARTS = [
  {
    // around the cube, top left
    from: { x: -1.5, y: 1.1, z: 2.2, turn: -1.3 },
    faces: [
      ['#b3172a', [[660, 579], [743, 627], [752, 979], [660, 925]]],
      ['#e6262d', [[662, 571], [962, 393], [961, 495], [748, 617]]],
      ['#c11c2b', [[969, 394], [1090, 465], [1090, 572], [972, 492]]],
    ],
  },
  {
    // underneath
    from: { x: 0.4, y: -1.7, z: 2.2, turn: 1.2 },
    faces: [
      ['#a81528', [[841, 927], [960, 1007], [964, 1106], [841, 1034]]],
      ['#d32029', [[1175, 877], [1175, 983], [968, 1106], [972, 1006]]],
    ],
  },
  {
    // the arrow
    from: { x: 1.9, y: 0.2, z: 2.2, turn: 1.6 },
    faces: [
      ['#dc222b', [[1177, 518], [1272, 573], [1437, 745], [1328, 741], [1219, 648], [1177, 624]]],
      ['#ad1629', [[1437, 752], [1274, 924], [1217, 957], [1217, 853], [1328, 757]]],
    ],
  },
  {
    // the last pixel
    from: { x: 0.9, y: 1.5, z: 3, turn: -2.4 },
    faces: [['#d81f2a', [[1092, 577], [1175, 625], [1175, 726], [1092, 678]]]],
  },
];

const ease = (value) => {
  const t = Math.min(1, Math.max(0, value));
  return 1 - (1 - t) ** 3;
};

export function createLogoScene({ canvas, onReady, onLost }) {
  const stage = createStage(canvas, { fov: 24, shadows: false, environment: 0.28, onLost });
  const { scene, camera } = stage;
  scene.add(new THREE.HemisphereLight('#fff', '#5a0a16', 1.15));
  const key = new THREE.DirectionalLight('#fff', 1.9);
  key.position.set(-3, 4, 7);
  scene.add(key);

  const mark = new THREE.Group();
  scene.add(mark);

  const parts = PARTS.map(({ from, faces }) => {
    const group = new THREE.Group();
    const middle = new THREE.Vector2();
    let count = 0;
    faces.forEach(([, points]) =>
      points.forEach(([x, y]) => {
        middle.x += x;
        middle.y += y;
        count += 1;
      }),
    );
    middle.divideScalar(count);
    faces.forEach(([color, points]) => {
      const shape = new THREE.Shape(
        points.map(([x, y]) => new THREE.Vector2((x - middle.x) / 200, (middle.y - y) / 200)),
      );
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.34,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.02,
        bevelSegments: 2,
      });
      geometry.translate(0, 0, -0.17);
      group.add(
        new THREE.Mesh(
          geometry,
          new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.12 }),
        ),
      );
    });
    const home = new THREE.Vector3(
      (middle.x - CENTRE[0]) / 200,
      (CENTRE[1] - middle.y) / 200,
      0,
    );
    mark.add(group);
    return { group, home, from };
  });

  // The cube is a real cube, turned so three faces show, as in the logo.
  const paint = (color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0.12 });
  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.88), [
    paint('#b3172a'),
    paint('#c11c2b'),
    paint('#ee2a2e'),
    paint('#7a0c1c'),
    paint('#93112a'),
    paint('#c11c2b'),
  ]);
  const tilt = new THREE.Group();
  tilt.rotation.x = Math.atan(1 / Math.SQRT2);
  tilt.add(cube);
  mark.add(tilt);

  const spin = createSpin(canvas, stage.wake);
  let progress = 0;
  let target = 0;
  let shown = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };

  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    look.tx = Math.max(-1.2, Math.min(1.2, stage.pointer(event).x));
    look.ty = Math.max(-1.2, Math.min(1.2, stage.pointer(event).y));
    stage.wake();
  };
  const section = canvas.closest('section');
  section.addEventListener('pointermove', onMove);

  const start = stage.start({
    resize(width, height) {
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      const distance = Math.max(4.6 / (2 * tan), 5 / (2 * tan * (width / height)));
      camera.position.set(0, 0, distance);
    },
    frame(dt) {
      progress = damp(progress, target, 6, dt);
      const turning = spin.update(dt);
      // Finished: one full turn to show it off, in its own time.
      const finished = target >= PARTS.length && progress > PARTS.length - 0.1;
      const before = shown;
      shown = Math.min(1, Math.max(0, shown + (finished ? dt / 2 : -dt)));
      look.x = damp(look.x, look.tx, 5, dt);
      look.y = damp(look.y, look.ty, 5, dt);

      parts.forEach(({ group, home, from }, index) => {
        const t = ease((progress - index) / 0.85);
        const away = 1 - t;
        group.visible = t > 0.001;
        group.position.set(
          home.x + from.x * away,
          home.y + from.y * away,
          from.z * away,
        );
        group.rotation.set(from.turn * away * 0.6, from.turn * away, 0);
        group.scale.setScalar(0.35 + 0.65 * t);
      });
      cube.rotation.y = Math.PI / 4 + ease(progress / 4) * Math.PI * 2;
      cube.scale.setScalar(1 + 0.45 * (1 - ease(progress)));
      mark.position.x = -0.42 * ease(progress - 2);
      mark.rotation.set(
        spin.pitch - look.y * 0.2,
        spin.yaw + look.x * 0.38 + shown * shown * (3 - 2 * shown) * Math.PI * 2,
        0,
      );
      // For tests, which can't look into the 3D.
      canvas.dataset.progress = (progress + shown).toFixed(2);
      return (
        turning ||
        shown !== before ||
        Math.abs(progress - target) > 0.001 ||
        Math.abs(look.x - look.tx) > 0.003 ||
        Math.abs(look.y - look.ty) > 0.003
      );
    },
  });
  start.then(() => onReady?.());

  return {
    // 0: just the cube. 1 to 4: one more part per step.
    setProgress(value) {
      target = value;
      stage.wake();
    },
    dispose() {
      spin.dispose();
      section.removeEventListener('pointermove', onMove);
      stage.dispose();
    },
  };
}
