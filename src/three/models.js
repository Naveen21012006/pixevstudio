import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Every model is built in the same units as the flat designs (a poster is
// 62 x 88), then scaled by the scene that uses it.

const box = (w, h, d, r, material) =>
  new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), material);

const standard = (color, roughness, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const screenMaterial = (map) =>
  new THREE.MeshBasicMaterial({ map, toneMapped: false });

function flat(w, h, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.position.set(x, y, z);
  mesh.userData.noShadow = true;
  return mesh;
}

function roundedRect(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  const geometry = new THREE.ShapeGeometry(shape, 8);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i += 1) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  return geometry;
}

// ---- A picture with depth: its four layers sit one behind the other, seen
// through a window in the sheet, like a shadow box. ----

// How far behind the sheet each layer sits, back to front, in design units. The
// front one stands a little out of the window.
const DEPTHS = [7.8, 4, 0.4, -3.6];
const DEEPEST = 7.8;
// Pictures are drawn on a board of 100 that runs on past its edges by this much,
// so a layer can slide without showing where it ends.
export const MARGIN = 12;

// Textures with see-through edges, sampled without the dark fringe they usually
// get: the canvas is stored premultiplied and undone after filtering.
function cleanEdges(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `vec4 cut = texture2D( map, vMapUv );
      cut.rgb /= max( cut.a, 0.0001 );
      diffuseColor *= sRGBTransferEOTF( cut );`,
    );
  };
  return material;
}

const PLACE = `
  varying vec2 at;
  void main() {
    at = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  }`;

// The soft shadow a layer drops on whatever is behind it: the same picture,
// blurred by reading a smaller copy of it.
const shadowOf = (map) =>
  new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, strength: { value: 0 } },
    vertexShader: PLACE,
    fragmentShader: `
      uniform sampler2D map;
      uniform float strength;
      varying vec2 at;
      void main() {
        gl_FragColor = vec4( 0.09, 0.0, 0.03, texture2D( map, at, 3.2 ).a * strength );
      }`,
  });

// The shadow the edge of the window drops into the box, from the top left.
const frameShadow = () =>
  new THREE.ShaderMaterial({
    uniforms: { size: { value: new THREE.Vector2(1, 1) }, depth: { value: 0 } },
    vertexShader: PLACE,
    fragmentShader: `
      uniform vec2 size;
      uniform float depth;
      varying vec2 at;
      void main() {
        float side = 1.0 - at.x * size.x / ( depth * 0.34 + 0.2 );
        float top = 1.0 - ( 1.0 - at.y ) * size.y / ( depth * 0.5 + 0.2 );
        float edge = clamp( max( side, top ), 0.0, 1.0 );
        gl_FragColor = vec4( 0.09, 0.0, 0.03, edge * edge * 0.5 * min( 1.0, depth * 0.3 ) );
      }`,
  });

let windows = 0;

// maps: the whole board, one texture per layer, back to front. Every format shows
// the same board through a different window, so they can all share one set.
// sheet: the size of the design. lit: paper takes the light of the room, a
// screen glows by itself.
export function makeDiorama(maps, sheet, lit = true) {
  windows += 1;
  const ref = (windows % 250) + 1;
  const group = new THREE.Group();
  group.userData.noShadow = true;

  // The window marks where its layers may be drawn. They ignore depth, so they
  // can sit deeper than the object (or the wall) the sheet is on.
  const grid = new THREE.PlaneGeometry(1, 1, 14, 12);
  const pane = new THREE.Mesh(
    grid,
    new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      transparent: true,
      stencilWrite: true,
      stencilRef: ref,
      stencilZPass: THREE.ReplaceStencilOp,
    }),
  );
  pane.renderOrder = 1;
  const inside = {
    transparent: true,
    depthTest: false,
    depthWrite: false,
    stencilWrite: true,
    stencilRef: ref,
    stencilFunc: THREE.EqualStencilFunc,
  };
  const plane = new THREE.PlaneGeometry(1, 1);
  const add = (material, order) => {
    material.setValues(inside);
    const mesh = new THREE.Mesh(plane, material);
    mesh.renderOrder = order;
    group.add(mesh);
    return mesh;
  };

  const layers = maps.map((map, index) =>
    add(
      cleanEdges(
        lit
          ? new THREE.MeshStandardMaterial({ map, roughness: 0.82 })
          : new THREE.MeshBasicMaterial({ map, toneMapped: false }),
      ),
      3 + index * 2,
    ),
  );
  const shadows = maps.slice(1).map((map, index) => add(shadowOf(map), 4 + index * 2));
  const frame = add(frameShadow(), 8.5);
  group.add(pane);
  group.traverse((node) => {
    node.userData.noShadow = true;
  });

  let area = { x: 0, y: 0, w: sheet.w, h: sheet.h };
  let room = 1; // how far a layer can slide before its edge shows
  let height = () => 0; // the bend of the paper at a point

  const shapePane = () => {
    const position = grid.attributes.position;
    const uv = grid.attributes.uv;
    for (let i = 0; i < position.count; i += 1) {
      const x = area.x - sheet.w / 2 + uv.getX(i) * area.w;
      const y = sheet.h / 2 - area.y - area.h + uv.getY(i) * area.h;
      position.setXYZ(i, x, y, height(x, y) + 0.12);
    }
    position.needsUpdate = true;
  };

  // Where the picture sits on the sheet, in design units from its top left.
  group.userData.fit = (next) => {
    area = next;
    const x = area.x + area.w / 2 - sheet.w / 2;
    const y = sheet.h / 2 - area.y - area.h / 2;
    // Cropped from the centre to fill the window, like the flat version.
    const scale = Math.max(area.w, area.h) / 100;
    room = MARGIN * scale - 0.3;
    [...layers, ...shadows].forEach((mesh) => {
      mesh.scale.setScalar((100 + MARGIN * 2) * scale);
      mesh.position.set(x, y, 0);
      mesh.userData.home = { x, y };
    });
    frame.scale.set(area.w, area.h, 1);
    frame.position.set(x, y, 0.1);
    frame.material.uniforms.size.value.set(area.w, area.h);
    shapePane();
  };

  // How bright a screen is, from 0 (off) to 1.
  group.userData.glow = (level) => {
    if (!lit) layers.forEach((mesh) => mesh.material.color.setScalar(level));
  };

  group.userData.follow = (bendAt) => {
    height = bendAt;
    shapePane();
  };

  const eye = new THREE.Vector3();
  // amount: 0 is a flat print, 1 is full depth. Seen from the side the box gets
  // shallower, so nobody ever looks past the edge of a layer.
  group.userData.open = (amount, camera) => {
    group.worldToLocal(eye.copy(camera.position));
    const slant = Math.max(Math.abs(eye.x), Math.abs(eye.y)) / Math.max(0.001, eye.z);
    const depth = Math.min(amount, room / (DEEPEST * Math.max(0.01, slant)));
    layers.forEach((mesh, index) => {
      mesh.position.z = -DEPTHS[index] * depth;
    });
    shadows.forEach((mesh, index) => {
      // Falls on the layer behind, down and to the right.
      const gap = (DEPTHS[index] - DEPTHS[index + 1]) * depth;
      mesh.position.set(
        mesh.userData.home.x + gap * 0.3,
        mesh.userData.home.y - gap * 0.42,
        -DEPTHS[index] * depth,
      );
      mesh.material.uniforms.strength.value = 0.42 * Math.min(1, Math.max(0, depth));
    });
    frame.material.uniforms.depth.value = Math.max(0, DEPTHS[1] * depth);
  };
  return group;
}

// The surface of an object that carries the design: 1 unit is 1 design unit,
// with the middle of the design at 0,0.
function face(parent, x = 0, y = 0, z = 0, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.scale.setScalar(scale);
  parent.add(group);
  return group;
}

// ---- Paper: a real sheet that bends ----
export function makePaper(w, h, front, back) {
  const group = new THREE.Group();
  const geometry = new THREE.PlaneGeometry(w, h, 20, 28);
  const rest = geometry.attributes.position.array.slice();
  const front3d = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ map: front, roughness: 0.82 }),
  );
  const rear = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      ...(back ? { map: back } : { color: '#F1E9E7' }),
      roughness: 0.9,
      side: THREE.BackSide,
    }),
  );
  if (back) {
    // Seen from behind, the picture would be mirrored.
    back.wrapS = THREE.RepeatWrapping;
    back.repeat.x = -1;
  }
  group.add(front3d, rear);
  group.userData.face = face(group);

  // bend: the sheet bows around its height. curl: the bottom edge lifts.
  group.userData.bend = (bend, curl) => {
    const bendAt = (px, py) => {
      const x = px / (w / 2);
      const y = py / (h / 2);
      const low = Math.max(0, -y - 0.35);
      const high = Math.max(0, y - 0.6);
      return (
        bend * w * 0.16 * (x * x - 0.33) +
        curl * h * (0.16 * low * low + 0.1 * high * high) +
        curl * h * 0.05 * low * x
      );
    };
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
      position.setZ(i, bendAt(rest[i * 3], rest[i * 3 + 1]));
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    // The window of the picture bends with the paper.
    group.userData.picture?.userData.follow(bendAt);
  };
  group.userData.bend(0.1, 0.35);
  return group;
}

// ---- Laptop ----
export function makeLaptop(map, logo) {
  const group = new THREE.Group();
  const shell = standard('#D9D3D3', 0.36, 0.85);
  const dark = standard('#0E0A0B', 0.5, 0.1);

  const base = box(100, 3, 64, 1.4, shell);
  base.position.set(0, -1.5, 32);
  group.add(base);

  const keys = new THREE.InstancedMesh(
    new RoundedBoxGeometry(5, 0.9, 4.6, 2, 0.4),
    dark,
    60,
  );
  const matrix = new THREE.Matrix4();
  let index = 0;
  for (let row = 0; row < 5; row += 1) {
    for (let column = 0; column < 12; column += 1) {
      const isSpace = row === 4 && column > 3 && column < 8;
      matrix.makeScale(isSpace ? 1.18 : 1, 1, 1);
      matrix.setPosition((column - 5.5) * 6.2, 0.25, 8 + row * 5.9);
      keys.setMatrixAt(index, matrix);
      index += 1;
    }
  }
  group.add(keys);

  const pad = box(30, 0.4, 18, 0.2, standard('#C4BCBC', 0.3, 0.7));
  pad.position.set(0, 0.05, 50);
  group.add(pad);

  // The lid turns on a hinge at the back edge of the base.
  const lid = new THREE.Group();
  lid.position.set(0, 0.4, 0.6);
  const panel = box(100, 67, 2, 0.95, shell);
  panel.position.set(0, 33.5, -0.6);
  const bezel = new THREE.Mesh(roundedRect(97.6, 64.6, 2), dark);
  bezel.position.set(0, 33.5, 0.43);
  const screen = flat(94, 62.04, screenMaterial(map), 0, 33.8, 0.52);
  lid.add(panel, bezel, screen);
  group.userData.face = face(lid, 0, 33.8, 0.54, 0.94);
  group.userData.glow = (level) => screen.material.color.setScalar(level);
  if (logo) {
    const badge = flat(
      15,
      13.8,
      new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: 0.4 }),
      0,
      34,
      -1.68,
    );
    badge.rotation.y = Math.PI;
    lid.add(badge);
  }
  group.add(lid);

  // 0 is shut, 1 is open to a comfortable angle.
  group.userData.open = (amount) => {
    lid.rotation.x = Math.PI / 2 - amount * (Math.PI / 2 + 0.24);
  };
  group.userData.open(1);
  return group;
}

// ---- Phone ----
export function makePhone(map, w, h, logo) {
  const group = new THREE.Group();
  const body = box(w + 4, h + 4, 5, 2.4, standard('#1A1214', 0.3, 0.75));
  const glass = new THREE.Mesh(roundedRect(w + 2.6, h + 2.6, 4.4), standard('#000', 0.2, 0.2));
  glass.position.z = 2.52;
  const screen = new THREE.Mesh(roundedRect(w, h, 3.4), screenMaterial(map));
  screen.position.z = 2.62;
  screen.userData.noShadow = true;
  const side = box(0.9, 11, 1.6, 0.4, standard('#2B2023', 0.3, 0.8));
  side.position.set(w / 2 + 2.2, h * 0.16, 0);

  const bump = box(17, 17, 1.6, 0.78, standard('#241A1C', 0.35, 0.6));
  bump.position.set(w / 2 - 9, h / 2 - 9, -2.9);
  const lensMaterial = standard('#050304', 0.08, 0.4);
  const lenses = [
    [-4, 4],
    [4, 4],
    [-4, -4],
  ].map(([x, y]) => {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1.2, 28), lensMaterial);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(bump.position.x + x, bump.position.y + y, -3.9);
    return lens;
  });
  group.add(body, glass, screen, side, bump, ...lenses);
  group.userData.face = face(group, 0, 0, 2.64);
  group.userData.glow = (level) => screen.material.color.setScalar(level);
  if (logo) {
    const badge = flat(
      13,
      12,
      new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: 0.4 }),
      0,
      -4,
      -2.56,
    );
    badge.rotation.y = Math.PI;
    group.add(badge);
  }
  return group;
}

// ---- Roll-up standee ----
export function makeStandee(map, w, h) {
  const group = new THREE.Group();
  const metal = standard('#CFC7C7', 0.3, 0.85);
  const print = box(w, h, 0.5, 0.2, standard('#fff', 0.8));
  print.position.y = h / 2 + 4;
  const picture = flat(
    w,
    h,
    new THREE.MeshStandardMaterial({ map, roughness: 0.75 }),
    0,
    h / 2 + 4,
    0.3,
  );
  picture.receiveShadow = true;
  const foot = box(w + 3, 4, 9, 1.2, metal);
  foot.position.y = 2;
  const rail = box(w + 1.2, 1.4, 1.6, 0.6, metal);
  rail.position.y = h + 4;
  group.add(print, picture, foot, rail);
  group.userData.face = face(group, 0, h / 2 + 4, 0.32);
  return group;
}

// ---- A printed card, for the Instagram carousel ----
export function makeCard(map, w, h) {
  const group = new THREE.Group();
  const stock = box(w + 1.5, h + 1.5, 1.6, 0.7, standard('#fff', 0.6));
  const picture = flat(
    w,
    h,
    new THREE.MeshStandardMaterial({ map, roughness: 0.65 }),
    0,
    0,
    0.86,
  );
  picture.receiveShadow = true;
  group.add(stock, picture);
  group.userData.face = face(group, 0, 0, 0.88);
  return group;
}

// ---- Props. These are in scene units, not design units. ----

const turned = (points, material) =>
  new THREE.Mesh(
    new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 44),
    material,
  );

const disc = (r, y, material) => {
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(r, 36), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  return mesh;
};

// Filter coffee: a brass tumbler standing in its davarah.
export function makeCoffee() {
  const group = new THREE.Group();
  const brass = standard('#f2a552', 0.22, 0.95);
  group.add(
    turned(
      [
        [0, 0], [0.25, 0], [0.285, 0.03], [0.31, 0.16], [0.385, 0.185],
        [0.375, 0.2], [0.295, 0.175], [0.265, 0.05], [0, 0.03],
      ],
      brass,
    ),
    turned(
      [
        [0, 0.035], [0.155, 0.035], [0.17, 0.06], [0.185, 0.4], [0.22, 0.46],
        [0.21, 0.47], [0.172, 0.405], [0.155, 0.08], [0, 0.07],
      ],
      brass,
    ),
    disc(0.176, 0.41, standard('#b9804c', 0.5)),
    disc(0.12, 0.413, standard('#e3bd8d', 0.7)),
  );
  return group;
}

// The bamboo ladder of whoever put the posters up, with the paste bucket and brush
// still hanging on it. It leans on whatever is behind it, `lean` radians.
export function makeLadder(height, lean) {
  const group = new THREE.Group();
  const bamboo = standard('#c08a4a', 0.65);
  const frame = new THREE.Group();
  [-0.27, 0.27].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.05, height, 10), bamboo);
    rail.position.set(x, height / 2, 0);
    frame.add(rail);
  });
  const gap = 0.42;
  for (let y = gap; y < height - 0.1; y += gap) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 8), bamboo);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, y, 0.02);
    frame.add(rung);
  }
  frame.rotation.x = -lean;
  group.add(frame);

  const bucket = new THREE.Group();
  const steel = standard('#c9c4c4', 0.34, 0.85);
  bucket.add(
    turned([[0, 0], [0.15, 0], [0.2, 0.3], [0.215, 0.31], [0.19, 0.29], [0.14, 0.02], [0, 0.02]], steel),
    disc(0.187, 0.24, standard('#fbf3e6', 0.9)),
  );
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.01, 6, 24, Math.PI), steel);
  handle.position.y = 0.3;
  const brush = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), bamboo);
  stick.position.y = 0.25;
  const hair = box(0.17, 0.14, 0.05, 0.015, standard('#2b1510', 0.9));
  brush.add(stick, hair);
  brush.position.set(0.02, 0.26, 0);
  brush.rotation.z = -0.5;
  bucket.add(handle, brush);
  // Hooked over the side, a little above half way.
  const at = Math.round((height * 0.62) / gap) * gap;
  bucket.position.set(0.12, Math.cos(lean) * at - 0.52, -Math.sin(lean) * at + 0.27);
  group.add(bucket);
  return group;
}
