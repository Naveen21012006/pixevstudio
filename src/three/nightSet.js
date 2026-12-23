import * as THREE from 'three';
import { createCubes, seedOf } from './cubes';
import { createFestoon } from './festoon';

export const CUBE = 0.8; // the size of one cube
export const WALL = -4 * CUBE; // where the back wall stands
const DIM = 0.34; // the light outside the spotlight

// The light you can see in the air under the spotlight.
function makeBeam() {
  const cone = new THREE.ConeGeometry(1, 1, 48, 1, true);
  cone.translate(0, -0.5, 0);
  cone.rotateX(-Math.PI / 2); // the tip at 0,0,0, opening towards +z
  const beam = new THREE.Mesh(
    cone,
    new THREE.ShaderMaterial({
      uniforms: { strength: { value: 0 } },
      vertexShader: `
        varying float along;
        varying vec3 facing;
        varying vec3 view;
        void main() {
          along = position.z;
          vec4 at = modelViewMatrix * vec4( position, 1.0 );
          view = normalize( -at.xyz );
          facing = normalize( normalMatrix * normal );
          gl_Position = projectionMatrix * at;
        }`,
      fragmentShader: `
        uniform float strength;
        varying float along;
        varying vec3 facing;
        varying vec3 view;
        void main() {
          float middle = pow( abs( dot( normalize( facing ), normalize( view ) ) ), 1.8 );
          gl_FragColor = vec4( 1.0, 0.8, 0.66, middle * ( 1.0 - along ) * strength );
        }`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  beam.renderOrder = 19;
  beam.frustumCulled = false;
  return beam;
}

// A stage at night: a floor and a back wall of cubes, strings of bulbs, and one
// spotlight that goes where the camera goes. room: its colours, see lib/design.js.
export function createNightSet(stage, room) {
  const { scene, small } = stage;
  scene.background = new THREE.Color(room.night);
  scene.fog = new THREE.Fog(room.night, 10, 40);

  const detail = small ? 1 : 2;
  const floor = createCubes(stage, { size: CUBE, depth: 2.4, detail, color: room.bricks });
  floor.group.rotation.x = -Math.PI / 2; // now x is x, and y runs away from you
  const wall = createCubes(stage, { size: CUBE, depth: 1.6, detail, color: room.bricks });
  wall.group.position.z = WALL;
  scene.add(floor.group, wall.group);

  // Plain ground and wall where the cubes end, too far off to be seen well.
  const plain = new THREE.MeshStandardMaterial({ color: room.plain, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 80), plain);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.03, 40 + WALL);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(160, 50), plain);
  back.position.set(0, 25, WALL - 0.03);
  scene.add(ground, back);

  const glow = new THREE.HemisphereLight(room.glow, room.under, DIM);
  const edge = new THREE.DirectionalLight(room.edge, 0.9); // from behind, left
  edge.position.set(-9, 5, -1.6);
  const house = new THREE.DirectionalLight('#ffe7d6', 0); // comes up at the end
  house.position.set(5, 7, 10);
  const spot = new THREE.SpotLight('#fff5ea', 4.7, 0, 0.3, 0.45, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(small ? 1024 : 2048);
  spot.shadow.camera.near = 2;
  spot.shadow.camera.far = 60;
  spot.shadow.bias = -0.0003;
  spot.shadow.normalBias = 0.03;
  spot.shadow.radius = 5;
  const beam = makeBeam();
  scene.add(glow, edge, house, spot, spot.target, beam);

  let bulbs = null;

  // columns, rows, storeys: how many cubes to lay, as [from, to].
  // platforms: { name: { x: [from, to], z: [from, to] } }.
  // bare: the part of the wall behind the posters, as [left, right, bottom, top]. It
  //       never moves, or the cubes would come through the paper.
  // swags: the strings of bulbs, see festoon.js.
  function place({ columns, rows, storeys, platforms, bare, swags }) {
    const platformAt = (x, z) =>
      Object.keys(platforms).find((name) => {
        const { x: across, z: deep } = platforms[name];
        return x > across[0] && x < across[1] && z > deep[0] && z < deep[1];
      });
    const toneOf = (seed) => 0.95 + ((seed * 7.3) % 1) * 0.1 - ((seed * 7.3) % 1 > 0.86 ? 0.28 : 0);

    const tiles = [];
    const bricks = [];
    for (let column = columns[0]; column < columns[1]; column += 1) {
      const x = (column + 0.5) * CUBE;
      for (let row = rows[0]; row < rows[1]; row += 1) {
        const z = (row + 0.5) * CUBE;
        const seed = seedOf(column, row);
        tiles.push({
          x,
          y: -z,
          tone: toneOf(seed),
          rest: Math.floor(seed * 3) * 0.08,
          freedom: 0.35,
          platform: platformAt(x, z),
        });
      }
      for (let storey = storeys[0]; storey < storeys[1]; storey += 1) {
        const y = (storey + 0.5) * CUBE;
        const seed = seedOf(column, storey + 50);
        const flat = x > bare[0] && x < bare[1] && y > bare[2] && y < bare[3];
        bricks.push({
          x,
          y,
          tone: toneOf(seed),
          rest: Math.floor(seed * 4) * 0.15,
          freedom: 1,
          platform: flat ? 'bare' : undefined,
        });
      }
    }
    floor.fill(tiles);
    wall.fill(bricks);

    if (bulbs) {
      scene.remove(bulbs);
      bulbs.traverse((node) => {
        node.geometry?.dispose();
        node.material?.map?.dispose();
        node.material?.dispose();
      });
    }
    bulbs = createFestoon(swags);
    scene.add(bulbs);
  }

  // From the top left, a little in front.
  const from = new THREE.Vector3(-3.7, 6, 6.4).normalize();

  // at: what the spotlight points at. reach: how large that is. all: 1 when every
  // light in the house is on. far: how far away the camera is.
  function light(at, reach, all, far) {
    const away = 5 + reach * 1.7;
    spot.target.position.copy(at);
    spot.position.copy(at).addScaledVector(from, away);
    spot.angle = Math.atan((reach * (0.66 - all * 0.06)) / away);
    beam.position.copy(spot.position);
    beam.lookAt(at);
    const width = Math.tan(spot.angle) * away * 1.15;
    beam.scale.set(width, width, away * 1.15);
    beam.material.uniforms.strength.value = 0.13 * (1 - all);
    beam.visible = all < 0.99;
    glow.intensity = DIM + all * 0.8;
    house.intensity = all * 0.7;
    bulbs.userData.light(at.x, all);
    scene.fog.near = far + 3;
    scene.fog.far = far + 24;
  }

  function tint(next) {
    scene.background.set(next.night);
    scene.fog.color.set(next.night);
    plain.color.set(next.plain);
    glow.color.set(next.glow);
    glow.groundColor.set(next.under);
    edge.color.set(next.edge);
    floor.tint(next.bricks);
    wall.tint(next.bricks);
  }

  return {
    place,
    light,
    tint,
    platforms: floor.platforms, // the height of each platform, by name
    update(dt) {
      const floorMoves = floor.update(dt);
      const wallMoves = wall.update(dt);
      return floorMoves || wallMoves;
    },
    hover(event) {
      floor.hover(event);
      wall.hover(event);
    },
    leave() {
      floor.leave();
      wall.leave();
    },
    press(event) {
      floor.press(event, 0.5);
      wall.press(event, 0.8);
    },
  };
}
