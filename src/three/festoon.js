import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Strings of festival bulbs. The ones near the spotlight glow, and at the end of
// the tour they all do.
const ON = ['#ffd8a3', '#ffa440', '#ffd8a3', '#ff6448'].map((color) => new THREE.Color(color));
const OFF = new THREE.Color('#3d1016');

function glowPicture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, 'rgba(255,255,255,0.85)');
  glow.addColorStop(0.18, 'rgba(255,255,255,0.32)');
  glow.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// swags: [{ from: [x, y, z], to: [x, y, z], sag }]
export function createFestoon(swags, gap = 0.62) {
  const group = new THREE.Group();
  const bulbs = [];
  const cables = swags.map(({ from, to, sag }) => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const at = (t) => {
      const point = start.clone().lerp(end, t);
      point.y -= sag * 4 * t * (1 - t);
      return point;
    };
    const count = Math.max(2, Math.round(start.distanceTo(end) / gap));
    for (let i = 0; i < count; i += 1) bulbs.push(at((i + 0.5) / count));
    const line = Array.from({ length: 13 }, (_, i) => at(i / 12));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 24, 0.014, 5);
  });
  const dark = new THREE.MeshStandardMaterial({ color: '#1c0509', roughness: 0.8 });
  group.add(new THREE.Mesh(mergeGeometries(cables), dark));
  cables.forEach((cable) => cable.dispose());

  const caps = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.036, 0.044, 0.1, 10),
    dark,
    bulbs.length,
  );
  const glass = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.075, 14, 10),
    new THREE.MeshBasicMaterial({ toneMapped: false }),
    bulbs.length,
  );
  const matrix = new THREE.Matrix4();
  bulbs.forEach(({ x, y, z }, index) => {
    caps.setMatrixAt(index, matrix.setPosition(x, y - 0.05, z));
    glass.setMatrixAt(index, matrix.setPosition(x, y - 0.15, z));
    glass.setColorAt(index, OFF);
  });

  const halos = new THREE.BufferGeometry().setFromPoints(
    bulbs.map(({ x, y, z }) => new THREE.Vector3(x, y - 0.15, z + 0.08)),
  );
  const tint = new THREE.BufferAttribute(new Float32Array(bulbs.length * 3), 3);
  halos.setAttribute('color', tint);
  const glow = new THREE.Points(
    halos,
    new THREE.PointsMaterial({
      map: glowPicture(),
      size: 1.25,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    }),
  );
  glow.renderOrder = 20;
  group.add(caps, glass, glow);

  const color = new THREE.Color();
  // x: where the spotlight is. all: 0 lights only the bulbs there, 1 every bulb.
  group.userData.light = (x, all) => {
    bulbs.forEach((bulb, index) => {
      const near = Math.exp(-(((bulb.x - x) / 2.6) ** 2));
      const level = Math.max(all, near * 0.9);
      const on = ON[index % ON.length];
      glass.setColorAt(index, color.lerpColors(OFF, on, level));
      tint.setXYZ(index, on.r * level, on.g * level, on.b * level);
    });
    glass.instanceColor.needsUpdate = true;
    tint.needsUpdate = true;
  };
  group.userData.light(0, 0);
  return group;
}
