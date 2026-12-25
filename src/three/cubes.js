import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { damp } from './stage';

const SPEED = 8.5; // how fast a wave travels

// The cube from the logo, many times over, laid out on x and y. Cubes rise along
// z: under the cursor, in ripples, or together as a platform. Turn `group` to use
// them as a floor instead of a wall.
export function createCubes(stage, { size, depth, detail = 2, color }) {
  const group = new THREE.Group();
  // Every cube has a colour of its own, so a new one can travel across them.
  const material = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const paint = new THREE.Color(color);
  const geometry = new RoundedBoxGeometry(size - 0.008, size - 0.008, depth, detail, 0.026);
  geometry.translate(0, 0, -depth / 2);

  const cursor = { x: 0, y: 0, heat: 0, target: 0 };
  const ripples = [];
  const platforms = {};
  const origin = { x: 0, y: 0 };
  let intro = 1;
  let wave = null; // a new colour on its way
  let mesh = null;
  let cubes = [];
  let cover = null; // the box around something that hangs in front of the cubes

  // Each cube: { x, y, tone, rest, freedom, platform }. rest is its own height,
  // freedom (0 to 1) how much it may move, platform the name of the group it
  // rises with, if any.
  function fill(list) {
    if (mesh) {
      group.remove(mesh);
      mesh.dispose();
    }
    mesh = new THREE.InstancedMesh(geometry, material, list.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    const matrix = new THREE.Matrix4();
    const shade = new THREE.Color();
    cubes = list.map((cube, index) => {
      matrix.setPosition(cube.x, cube.y, 0);
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, shade.copy(paint).multiplyScalar(cube.tone));
      return { ...cube, z: cubes[index]?.z ?? 0 };
    });
    group.add(mesh);
    wave = null; // they all have the new colour now
  }

  // Gives the cubes another colour: all at once, or in a wave from a point.
  function tint(next, from) {
    paint.set(next);
    if (!mesh) return;
    wave = { x: 0, y: 0, ...from, age: from ? 0 : Infinity, old: mesh.instanceColor.array.slice() };
    stage.wake();
  }

  function moveWave(dt) {
    wave.age += dt;
    const { array } = mesh.instanceColor;
    let done = true;
    for (let i = 0; i < cubes.length; i += 1) {
      const { x, y, tone } = cubes[i];
      const past = (wave.age * SPEED - Math.hypot(x - wave.x, y - wave.y)) / 0.8;
      const t = Math.min(1, Math.max(0, past));
      if (t < 1) done = false;
      array[i * 3] = wave.old[i * 3] + (paint.r * tone - wave.old[i * 3]) * t;
      array[i * 3 + 1] = wave.old[i * 3 + 1] + (paint.g * tone - wave.old[i * 3 + 1]) * t;
      array[i * 3 + 2] = wave.old[i * 3 + 2] + (paint.b * tone - wave.old[i * 3 + 2]) * t;
    }
    mesh.instanceColor.needsUpdate = true;
    if (done) wave = null;
  }

  function heightOf(cube) {
    let height = cube.rest;
    if (cursor.heat > 0.01) {
      const dx = cube.x - cursor.x;
      const dy = cube.y - cursor.y;
      height += cursor.heat * (0.3 + 0.8 * cube.freedom) * Math.exp(-(dx * dx + dy * dy) / 1.7);
    }
    for (let i = 0; i < ripples.length; i += 1) {
      const { x, y, age, power } = ripples[i];
      const d = Math.hypot(cube.x - x, cube.y - y) - age * SPEED;
      height +=
        power * (0.35 + 0.65 * cube.freedom) * Math.exp(-age * 1.7) * Math.exp(-d * d * 1.4);
    }
    return height;
  }

  // How high a cube can stand before it touches what hangs over it.
  function roofOver({ x, y }) {
    if (!cover) return Infinity;
    const { min, max } = cover;
    const half = size / 2;
    const under = x + half > min.x && x - half < max.x && y + half > min.y && y - half < max.y;
    return under ? min.z - 0.05 : Infinity;
  }

  function update(dt) {
    let moving = false;
    if (wave) {
      moveWave(dt);
      moving = true;
    }
    cursor.heat = damp(cursor.heat, cursor.target, 6, dt);
    if (Math.abs(cursor.heat - cursor.target) > 0.01) moving = true;
    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      ripples[i].age += dt;
      if (ripples[i].age > 2) ripples.splice(i, 1);
    }
    if (intro < 1) {
      intro = Math.min(1, intro + dt / 1.7);
      moving = true;
    }
    const matrices = mesh.instanceMatrix.array;
    for (let i = 0; i < cubes.length; i += 1) {
      const cube = cubes[i];
      const roof = roofOver(cube);
      if (cube.platform) {
        cube.z = platforms[cube.platform] ?? 0;
      } else if (intro < 1) {
        const wait = Math.hypot(cube.x - origin.x, cube.y - origin.y) * 0.045;
        const t = Math.min(1, Math.max(0, intro * 1.55 - wait));
        cube.z = Math.min(heightOf(cube) - 1.9 * (1 - t) ** 3, roof);
      } else {
        const goal = Math.min(heightOf(cube), roof);
        const next = Math.min(damp(cube.z, goal, 9, dt), roof);
        if (Math.abs(next - cube.z) > 0.0006) moving = true;
        cube.z = next;
      }
      matrices[i * 16 + 14] = cube.z;
    }
    mesh.instanceMatrix.needsUpdate = true;
    return moving || ripples.length > 0;
  }

  // Where the pointer meets the tops of the cubes.
  const ray = new THREE.Raycaster();
  const surface = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.4);
  const inverse = new THREE.Matrix4();
  const hit = new THREE.Vector3();
  const find = (event) => {
    ray.setFromCamera(stage.pointer(event), stage.camera);
    ray.ray.applyMatrix4(inverse.copy(group.matrixWorld).invert());
    return ray.ray.intersectPlane(surface, hit);
  };

  const ripple = (x, y, power) => {
    ripples.push({ x, y, age: 0, power });
    if (ripples.length > 5) ripples.shift();
    stage.wake();
  };

  return {
    group,
    fill,
    update,
    tint,
    ripple,
    platforms, // the height of each platform, by name
    // Keeps the cubes out of this box, a THREE.Box3 that may change all the time.
    cover(box) {
      cover = box;
    },
    // The first time they show, the cubes rise in a wave from this point.
    enter(from) {
      Object.assign(origin, from);
      intro = 0;
    },
    hover(event) {
      if (!find(event)) return;
      cursor.x = hit.x;
      cursor.y = hit.y;
      cursor.target = 1;
      stage.wake();
    },
    leave() {
      cursor.target = 0;
      stage.wake();
    },
    press(event, power = 1.15) {
      if (find(event)) ripple(hit.x, hit.y, power);
    },
  };
}

// A number from 0 to 1 that is always the same for the same cube.
export const seedOf = (column, row) =>
  Math.abs(Math.sin(column * 127.1 + row * 311.7) * 43758.5453) % 1;
