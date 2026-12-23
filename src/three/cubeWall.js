import * as THREE from 'three';
import { createCubes, seedOf } from './cubes';

export const PX = 100; // 100 screen pixels = 1 unit on the wall

// The wall of cubes behind the hero, filling the screen. Where there is text, the
// wall lies flat.
//   quiet   the elements that hold the text
//   origin  the point the wall builds up from
export function createCubeWall(stage, { quiet = [], origin = { x: 0, y: 0 } } = {}) {
  const { scene, canvas, small } = stage;
  const size = small ? 0.5 : 0.64;
  const cubes = createCubes(stage, { size, depth: 2.4 });
  scene.add(cubes.group);

  scene.add(new THREE.HemisphereLight('#fff', '#5c0a16', 0.62));
  const sun = new THREE.DirectionalLight('#fff4f0', 2.05);
  sun.position.set(-4.5, 6.5, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  let built = false;

  function build(width, height) {
    const w = width / PX;
    const h = height / PX;
    const columns = Math.ceil(w / size) + 3;
    const rows = Math.ceil(h / size) + 3;

    const reach = Math.max(w, h) / 2 + 2;
    Object.assign(sun.shadow.camera, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: 1,
      far: 34,
    });
    sun.shadow.camera.updateProjectionMatrix();

    const frame = canvas.getBoundingClientRect();
    const calm = quiet.map((element) => {
      const box = element.getBoundingClientRect();
      return {
        left: box.left - frame.left - 40,
        right: box.right - frame.left + 30,
        top: box.top - frame.top - 40,
        bottom: box.bottom - frame.top + 40,
      };
    });
    // How far a point on the screen is from the nearest text.
    const clear = (px, py) =>
      calm.reduce(
        (least, box) =>
          Math.min(
            least,
            Math.max(box.left - px, px - box.right, box.top - py, py - box.bottom, 0),
          ),
        Infinity,
      );

    const list = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const x = (column - (columns - 1) / 2) * size;
        const y = (row - (rows - 1) / 2) * size;
        const freedom = Math.min(1, clear((x + w / 2) * PX, (h / 2 - y) * PX) / 130);
        const seed = seedOf(column, row);
        const tone = (seed * 7.3) % 1;
        list.push({
          x,
          y,
          freedom,
          rest: freedom * Math.floor(seed * 4) * 0.17,
          tone: 0.93 + tone * 0.1 - (tone > 0.86 ? 0.3 * freedom : 0),
        });
      }
    }
    cubes.fill(list);
    if (!built) cubes.enter(origin);
    built = true;
  }

  return {
    build,
    update: cubes.update,
    ripple: cubes.ripple,
    hover: cubes.hover,
    leave: cubes.leave,
    press: cubes.press,
  };
}

// Sets the camera so that 1 unit on the wall is exactly 100 screen pixels.
export function frameWall(camera, height) {
  const distance = height / PX / 2 / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(0, 0, distance);
  camera.far = distance + 20;
  return distance;
}
