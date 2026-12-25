import * as THREE from 'three';
import gsap from 'gsap';
import { castAll, createSpin, createStage, damp } from './stage';
import { PX, createCubeWall, frameWall } from './cubeWall';
import { makeDiorama, makeLaptop, makePaper, makePhone } from './models';
import {
  canvasTexture,
  loadDisplayFonts,
  loadImage,
  paintBack,
  paintLayer,
  paintPiece,
  pictureArea,
  repaint,
} from './paint';
import { FORMATS, inkById } from '../lib/design';

const SHOWN = ['poster', 'site', 'story'];
const LAYERS = [0, 1, 2, 3];
const FLOAT = 2.7; // how far the piece hangs in front of the wall

// A wall of cubes, the one from the logo, with the visitor's design in front.
//   section  the whole hero, for cursor movement
//   anchor   the empty box on the page where the piece should appear
//   quiet    the text column, where the wall stays flat so words stay readable
export function createHeroScene({
  canvas,
  section,
  anchor,
  quiet,
  design,
  format,
  onReady,
  onLost,
}) {
  const stage = createStage(canvas, { fov: 30, environment: 0.4, onLost });
  const { scene, camera, renderer } = stage;
  const home = { x: 0, y: 0 };
  const wall = createCubeWall(stage, {
    room: inkById(design.ink).room,
    quiet: [quiet],
    origin: home,
  });
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let distance = 10;
  let unit = 1; // pixels per design unit, set in placePiece

  let current = design; // what the objects show
  let wanted = design; // the newest design from the page
  const painted = {}; // the design last painted on each format

  // ---- the piece ----
  const sheets = Object.fromEntries(SHOWN.map((id) => [id, canvasTexture(renderer)]));
  const layers = LAYERS.map(() => canvasTexture(renderer, true)); // shared by all three
  const holder = new THREE.Group(); // placed over the anchor
  const turner = new THREE.Group(); // turned by hand
  holder.add(turner);
  scene.add(holder);
  const objects = {};
  const pictures = {};
  const solids = {}; // the parts of each object that a cube could go through
  const space = new THREE.Box3(); // the room the piece takes up right now
  wall.cover(space);
  const spin = createSpin(anchor, stage.wake);
  const flip = { value: 1, from: format, to: format };
  // The picture springs open when the piece has turned to the front.
  const depth = { at: 0, speed: 0 };
  let over = 0;
  let overTarget = 0;
  let sway = 0;

  function build(logo) {
    let badge = null;
    if (logo) {
      badge = new THREE.Texture(logo);
      badge.colorSpace = THREE.SRGBColorSpace;
      badge.needsUpdate = true;
    }
    const back = canvasTexture(renderer);
    paintBack(back.image, logo);

    objects.poster = makePaper(62, 88, sheets.poster, back);

    const laptop = makeLaptop(sheets.site, badge);
    laptop.position.set(0, -27, -26);
    objects.site = new THREE.Group();
    objects.site.add(laptop);
    objects.site.scale.setScalar(0.87);
    objects.site.rotation.x = 0.2;
    objects.site.userData = laptop.userData;

    objects.story = makePhone(sheets.story, 50, 88, badge?.clone());
    objects.story.scale.setScalar(0.93);

    SHOWN.forEach((id) => {
      castAll(objects[id]);
      solids[id] = [];
      objects[id].traverse((node) => node.castShadow && solids[id].push(node));
      pictures[id] = makeDiorama(layers, FORMATS[id], id === 'poster');
      objects[id].userData.face.add(pictures[id]);
      objects[id].userData.picture = pictures[id];
      objects[id].visible = id === format;
      turner.add(objects[id]);
    });
  }

  function placePiece(width, height) {
    const frame = canvas.getBoundingClientRect();
    const box = anchor.getBoundingClientRect();
    const closer = (distance - FLOAT) / distance;
    home.x = (box.left - frame.left + box.width / 2 - width / 2) / PX;
    home.y = (height / 2 - (box.top - frame.top + box.height / 2)) / PX;
    holder.position.set(home.x * closer, home.y * closer, FLOAT);
    holder.scale.setScalar((box.width / PX / 100) * closer);
    const sharp = Math.max(8, Math.min(16, (box.width / 100) * renderer.getPixelRatio() * 1.4));
    if (Math.abs(sharp / unit - 1) > 0.2) {
      // The window changed size a lot: paint again at the new sharpness.
      unit = sharp;
      SHOWN.forEach((id) => {
        painted[id] = null;
      });
    }
  }

  // ---- painting ----

  function paint(id) {
    if (painted[id] === current) return;
    painted[id] = current;
    repaint(sheets[id], (image) => paintPiece(image, current, id, unit, true));
    pictures[id].userData.fit(pictureArea(current, id));
  }

  // The picture only changes with the name, the sample or the colours.
  function paintPicture() {
    const key = `${current.art}|${current.ink}|${current.title}|${unit}`;
    if (painted.picture === key) return;
    painted.picture = key;
    const size = Math.min(1536, Math.round(unit * 0.62 * 124 * 1.1));
    layers.forEach((texture, index) =>
      repaint(texture, (image) => paintLayer(image, current, LAYERS[index], size)),
    );
  }

  function showWanted() {
    if (wanted.ink !== current.ink) wall.tint(inkById(wanted.ink).room);
    current = wanted;
    paintPicture();
    paint(flip.to);
    // The data on the canvas is for tests, which can't look into the 3D.
    canvas.dataset.title = current.title;
    canvas.dataset.art = current.art;
    canvas.dataset.ink = current.ink;
  }

  // ---- movement ----
  let landed = true;

  function moveFlip() {
    const half = flip.value < 0.5;
    // Edge-on, nobody can see the picture change.
    if (!half && current !== wanted) showWanted();
    if (!landed && flip.value > 0.62) {
      landed = true;
      wall.ripple(home.x, home.y, 0.95);
    }
    return half;
  }

  function openPicture(dt, id) {
    const goal = flip.value < 0.7 ? 0 : 0.82 + over * 0.3;
    depth.speed += ((goal - depth.at) * 90 - depth.speed * 10) * dt;
    depth.at += depth.speed * dt;
    turner.updateWorldMatrix(true, true);
    pictures[id].userData.open(Math.max(0, depth.at), camera);
    return Math.abs(depth.speed) > 0.004 || Math.abs(goal - depth.at) > 0.003;
  }

  function movePiece(dt) {
    const spinning = spin.update(dt);
    const half = moveFlip();
    const shown = half ? flip.from : flip.to;
    const turn = half ? flip.value * Math.PI : (flip.value - 1) * Math.PI;
    SHOWN.forEach((id) => {
      objects[id].visible = id === shown;
    });
    canvas.dataset.shown = shown;

    look.x = damp(look.x, look.tx, 5, dt);
    look.y = damp(look.y, look.ty, 5, dt);
    over = damp(over, overTarget, 7, dt);
    const yaw = turn + spin.yaw + look.x * 0.36 - 0.14 + sway;
    turner.rotation.set(spin.pitch - look.y * 0.2 + 0.02, yaw, 0);
    // Step away from the wall while side-on, so nothing pokes through it.
    turner.position.z = Math.abs(Math.sin(yaw)) * 26;
    canvas.dataset.yaw = spin.yaw.toFixed(2);

    if (shown === 'poster') {
      const flutter = Math.max(-1, Math.min(1, spin.speed * 0.12));
      objects.poster.userData.bend(
        0.1 + Math.abs(flutter) * 0.7 + Math.abs(turn) * 0.25,
        0.36 + look.y * 0.25 + flutter * 0.4,
      );
    }
    if (shown === 'site') {
      const open = half ? 1 - flip.value * 1.2 : 0.35 + (flip.value - 0.5) * 1.3;
      objects.site.userData.open(Math.min(1, open));
    }

    camera.position.set(look.x * 0.55, look.y * 0.35, distance);
    camera.lookAt(0, 0, 0);
    const springing = openPicture(dt, shown);
    space.makeEmpty();
    // Paper bends, so there every point counts. The others are boxes themselves.
    solids[shown].forEach((part) => space.expandByObject(part, shown === 'poster'));
    return (
      spinning ||
      springing ||
      flip.value < 1 ||
      Math.abs(over - overTarget) > 0.005 ||
      Math.abs(look.x - look.tx) > 0.003 ||
      Math.abs(look.y - look.ty) > 0.003
    );
  }

  // ---- input ----
  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    wall.hover(event);
    const ndc = stage.pointer(event);
    look.tx = ndc.x;
    look.ty = ndc.y;
    overTarget = anchor.contains(event.target) ? 1 : 0;
  };
  const onLeave = () => {
    look.tx = 0;
    look.ty = 0;
    overTarget = 0;
    wall.leave();
  };
  const onDown = (event) => {
    if (event.target.closest('a, button, input, label')) return;
    wall.press(event);
  };
  // No cursor on a phone, so the piece leans as it moves up the screen.
  const onScroll = () => {
    const box = anchor.getBoundingClientRect();
    const middle = (box.top + box.height / 2) / window.innerHeight;
    if (middle < -0.3 || middle > 1.3) return;
    look.ty = Math.max(-1, Math.min(1, (0.5 - middle) * 2.2));
    look.tx = look.ty * -0.7;
    stage.wake();
  };
  const touch = window.matchMedia('(hover: none)').matches;
  section.addEventListener('pointermove', onMove);
  section.addEventListener('pointerleave', onLeave);
  section.addEventListener('pointerdown', onDown);
  if (touch) window.addEventListener('scroll', onScroll, { passive: true });

  // ---- public ----
  let disposed = false;
  let started = false;
  let ticket = 0;
  let idle = 0;

  // Paints the formats that are not showing once nothing else is going on.
  const paintRest = () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      const next = SHOWN.find((id) => painted[id] !== current);
      if (disposed || !next) return;
      paint(next);
      paintRest();
    }, 350);
  };

  // Turns the piece round once. What it shows changes behind its back. If it is
  // already turning, it carries on from the angle it is at now.
  function turnTo(next) {
    const early = flip.value > 0 && flip.value < 0.5;
    if (!early) {
      flip.from = flip.to;
      flip.value -= 1;
      landed = false;
    }
    flip.to = next;
    gsap.killTweensOf(flip);
    gsap.to(flip, { value: 1, duration: 1.05, ease: 'power3.inOut', onUpdate: stage.wake });
    stage.wake();
  }

  async function setDesign(next) {
    ticket += 1;
    const mine = ticket;
    await loadDisplayFonts(SHOWN, `${next.title}${next.when}${next.where}`);
    if (disposed || mine !== ticket) return;
    wanted = next;
    if (started && next.art !== current.art) {
      turnTo(flip.to);
    } else if (flip.value >= 0.5) {
      const typed = started && next.title !== current.title;
      const dyed = started && next.ink !== current.ink;
      showWanted();
      if (typed || dyed) wall.ripple(home.x, home.y, dyed ? 0.95 : 0.4);
    }
    paintRest();
    stage.wake();
  }

  function setFormat(next) {
    if (next === flip.to) return;
    paint(next);
    turnTo(next);
  }

  (async () => {
    const logo = await loadImage('/brand/mark.png');
    if (disposed) return;
    build(logo);
    await loadDisplayFonts(SHOWN, `${wanted.title}${wanted.when}${wanted.where}`);
    if (disposed) return;
    await stage.start({
      resize(width, height) {
        distance = frameWall(camera, height);
        placePiece(width, height);
        wall.build(width, height);
        if (!painted[flip.to]) {
          showWanted();
          paintRest();
        }
      },
      frame(dt) {
        // The piece goes first: the cubes make room for it.
        const pieceMoving = movePiece(dt);
        const wallMoving = wall.update(dt);
        return wallMoving || pieceMoving;
      },
    });
    if (disposed) return;
    started = true;
    if (touch) onScroll();
    // One slow look to each side says "this is an object you can turn".
    const hint = { value: 0 };
    gsap
      .timeline({
        onUpdate: () => {
          sway = hint.value;
          stage.wake();
        },
      })
      .to(hint, { value: 0.42, duration: 0.9, ease: 'power2.inOut' }, 0.3)
      .to(hint, { value: 0, duration: 1.1, ease: 'power2.inOut' });
    onReady?.();
  })().catch(onLost);

  return {
    setDesign,
    setFormat,
    turn: spin.turn,
    dispose() {
      disposed = true;
      clearTimeout(idle);
      gsap.killTweensOf(flip);
      spin.dispose();
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      section.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      stage.dispose();
    },
  };
}
