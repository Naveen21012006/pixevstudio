import * as THREE from 'three';
import gsap from 'gsap';
import { castAll, createStage, damp } from './stage';
import { WALL, createNightSet } from './nightSet';
import {
  makeCard,
  makeCoffee,
  makeDiorama,
  makeLadder,
  makeLaptop,
  makePaper,
  makePhone,
  makeStandee,
} from './models';
import {
  canvasTexture,
  loadDisplayFonts,
  loadImage,
  paintLayer,
  paintPiece,
  pictureArea,
  pictureOf,
  repaint,
} from './paint';
import { paintArt } from '../lib/art/canvas';
import { FORMATS, inkById } from '../lib/design';

const SIZES = ['poster', 'standee', 'site', 'phone', 'story', 'post'];
const LAYERS = [0, 1, 2, 3];
const LAST = 5; // the stop that shows everything together
const FASTEST = 3.4; // stops a second, so a long jump is still a flight

// Where everything stands, for wide and for tall screens.
//   platforms  the cubes each object stands on, and how high they rise (h)
//   posters    the middle of the group of posters on the wall
//   room       the part of the screen an object may fill, as [left, right, top,
//              bottom] fractions. The caption has the rest.
//   stops      what the camera looks at, how much of it must fit, and from where:
//              side and rise are angles
const LAYOUTS = {
  wide: {
    columns: [-20, 17],
    rows: [-4, 9],
    storeys: [0, 14],
    platforms: {
      standee: { x: [-4.8, -3.2], z: [-2.4, -0.8], h: 0.24 },
      laptop: { x: [-2.4, 1.6], z: [0, 2.4], h: 0.8 },
      phone: { x: [0.8, 2.4], z: [-1.6, 0], h: 1.3 },
      story: { x: [2.4, 4], z: [-1.6, 0], h: 1.75 },
      cards: { x: [1.6, 5.6], z: [0.8, 2.4], h: 0.3 },
    },
    posters: [-1, 4.3],
    ladder: { x: 1.42, tall: 5.7 },
    bare: [-3.2, 2.4, 0, 6.4],
    swags: [
      ...[-10.6, -6.6, -2.6, 1.4, 5.4].map((x) => ({
        from: [x, 7.05, WALL + 0.5],
        to: [x + 4, 7.05, WALL + 0.5],
        sag: 0.72,
      })),
      ...[-9.4, -3.6, 2.2].map((x) => ({
        from: [x, 7.5, 0.4],
        to: [x + 5.8, 7.5, 0.4],
        sag: 1.15,
      })),
    ],
    room: { one: [0.4, 0.96, 0.08, 0.84], all: [0.3, 0.98, 0.05, 0.87] },
    stops: [
      { at: [-0.75, 4.25, WALL], fit: [4.5, 3.8], side: -0.3, rise: 0.05 },
      { at: [-4, 1.8, -1.6], fit: [2.2, 3.8], side: 0.3, rise: 0.1 },
      { at: [-0.5, 1.7, 1.2], fit: [3.9, 2.9], side: 0.32, rise: 0.24 },
      { at: [2.45, 2.75, -0.8], fit: [3.3, 3.2], side: -0.28, rise: 0.1 },
      { at: [3.6, 1.3, 1.6], fit: [4.5, 2.7], side: -0.28, rise: 0.13 },
      { at: [0.55, 3.15, -0.8], fit: [11.3, 7], side: 0.1, rise: 0.15 },
    ],
  },
  tall: {
    columns: [-11, 11],
    rows: [-4, 10],
    storeys: [0, 17],
    platforms: {
      standee: { x: [-3.2, -1.6], z: [-2.4, -0.8], h: 0.9 },
      laptop: { x: [-3.2, 0.8], z: [0, 2.4], h: 0.5 },
      phone: { x: [0, 1.6], z: [-1.6, 0], h: 1.7 },
      story: { x: [1.6, 3.2], z: [-1.6, 0], h: 2.15 },
      cards: { x: [-0.8, 3.2], z: [2.4, 4], h: 0.16 },
    },
    posters: [-0.2, 6.6],
    ladder: { x: 2.25, tall: 8 },
    bare: [-2.4, 3.2, 0, 8.8],
    swags: [
      ...[-7.4, -3.7, 0, 3.7].map((x) => ({
        from: [x, 9.4, WALL + 0.5],
        to: [x + 3.7, 9.4, WALL + 0.5],
        sag: 0.7,
      })),
      ...[-6.9, -2.3, 2.3].map((x) => ({
        from: [x, 10.1, 0.4],
        to: [x + 4.6, 10.1, 0.4],
        sag: 1.05,
      })),
    ],
    room: { one: [0.05, 0.95, 0.04, 0.6], all: [0.03, 0.97, 0.03, 0.6] },
    stops: [
      { at: [0.05, 6.55, WALL], fit: [4.3, 3.8], side: -0.26, rise: 0.03 },
      { at: [-2.4, 2.5, -1.6], fit: [2, 3.8], side: 0.28, rise: 0.08 },
      { at: [-1.2, 1.45, 1.2], fit: [3.9, 2.7], side: -0.3, rise: 0.26 },
      { at: [1.65, 3.15, -0.8], fit: [3.3, 3.2], side: -0.26, rise: 0.08 },
      { at: [1.15, 1.15, 3.2], fit: [4.3, 2.6], side: -0.2, rise: 0.16 },
      { at: [0, 4.35, -0.6], fit: [6.9, 9.4], side: 0.08, rise: 0.17 },
    ],
  },
};

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const middle = ([from, to]) => (from + to) / 2;

// The visitor's design in six sizes, on a stage at night. Scrolling moves the
// camera and the spotlight from one to the next; at the end all the lights go on.
export function createSizesScene({ canvas, design, onReady, onPick, onLost }) {
  const stage = createStage(canvas, { fov: 28, environment: 0.05, onLost });
  const { scene, camera, renderer, small } = stage;
  const night = createNightSet(stage, inkById(design.ink).room);

  let layout = null;
  let progress = 0; // which stop the camera is at, 0 to LAST
  let target = 0;
  let arrive = 0; // 0 to 1 while the section scrolls into view

  // How far an object has got with its entrance: 0 before the camera comes, 1 when
  // it is there.
  const entered = (stop) => (stop === 0 ? arrive : clamp((progress - stop + 0.64) / 0.52));
  // 1 while the camera is at this stop.
  const here = (stop) => ease((0.6 - Math.abs(progress - stop)) / 0.3);
  const finale = () => ease((progress - 4.2) / 0.65);

  const sheets = Object.fromEntries(SIZES.map((id) => [id, canvasTexture(renderer)]));
  const layers = LAYERS.map(() => canvasTexture(renderer, true)); // shared by every picture
  const cards = { art: canvasTexture(renderer), note: canvasTexture(renderer) };
  const acts = []; // how each object makes its entrance
  const pictures = []; // the pictures with depth
  const screens = []; // things that glow by themselves
  const targets = []; // things that can be hovered and clicked
  const movers = []; // puts things in their place when the layout changes

  const add = (object, stop, poke) => {
    castAll(object);
    stage.shine(object, 0.9);
    scene.add(object);
    if (poke) {
      object.userData.rest = object.scale.x;
      targets.push({ object, stop, poke, lift: 0 });
    }
    return object;
  };

  const addPicture = (object, format, stop, lit = true) => {
    const picture = makeDiorama(layers, FORMATS[format], lit);
    object.userData.face.add(picture);
    object.userData.picture = picture;
    pictures.push({ object, picture, format, stop });
    if (!lit) {
      screens.push({ stop, glow: object.userData.glow }, { stop, glow: picture.userData.glow });
    }
  };

  // Always ends facing the front, also when it is clicked again halfway.
  const spin = (object) => {
    const turn = Math.PI * 2;
    return gsap.to(object.rotation, {
      y: (Math.round(object.rotation.y / turn) + 1) * turn,
      duration: 1.25,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: stage.wake,
    });
  };

  function build(logo) {
    let badge = null;
    if (logo) {
      badge = new THREE.Texture(logo);
      badge.colorSpace = THREE.SRGBColorSpace;
      badge.needsUpdate = true;
    }

    // One large poster and two small ones, pasted up from the top.
    const posters = [
      [0.0382, -0.67, 0],
      [0.0178, 1.23, 0.9],
      [0.0178, 1.23, -0.9],
    ].map(([scale, x, y], index) => {
      const paper = makePaper(62, 88, sheets.poster);
      paper.scale.setScalar(scale);
      const flick = { value: 0 };
      add(paper, 0, () =>
        gsap.fromTo(
          flick,
          { value: 1 },
          { value: 0, duration: 1.4, ease: 'elastic.out(1, 0.35)', onUpdate: stage.wake },
        ),
      );
      movers.push(({ posters: [px, py] }) => paper.position.set(px + x, py + y, 0));
      return { paper, flick, index };
    });
    addPicture(posters[0].paper, 'poster', 0);
    acts.push(() =>
      posters.forEach(({ paper, flick, index }) => {
        const stuck = ease(arrive * 1.5 - index * 0.25);
        const loose = 1 - stuck;
        paper.userData.bend(
          0.02 + loose * 0.6 + flick.value * 0.25,
          loose * 2.4 + 0.08 + flick.value * 1.1,
        );
        const out = (0.035 + loose * 0.012 + Math.abs(flick.value) * 0.003) * 88;
        paper.position.z = WALL + 0.02 + out * paper.scale.x * 0.55;
      }),
    );

    // The ladder is built 1 unit tall per unit, then stretched to reach.
    const ladder = add(makeLadder(5.7, 0.2));
    movers.push(({ ladder: { x, tall } }) => {
      ladder.scale.y = tall / 5.7;
      ladder.position.set(x, 0.1, WALL + 0.2 + Math.sin(0.2) * 5.7);
    });

    const standOn = (object, name, dx = 0, dz = 0) => {
      movers.push(({ platforms }) => {
        const { x, z } = platforms[name];
        object.position.x = middle(x) + dx;
        object.position.z = middle(z) + dz;
      });
      acts.push(() => {
        object.position.y = night.platforms[name];
      });
    };

    // The standee rolls up out of its base.
    const standee = makeStandee(sheets.standee, 36, 90);
    standee.scale.setScalar(0.0325);
    const [print, front, , rail] = standee.children;
    add(standee, 1, () => spin(standee));
    addPicture(standee, 'standee', 1);
    standOn(standee, 'standee');
    acts.push(() => {
      const up = 0.03 + 0.97 * ease(entered(1) * 1.1);
      print.scale.y = up;
      print.position.y = 4 + 45 * up;
      front.position.y = 4 + 45 * up;
      front.scale.y = up;
      rail.position.y = 90 * up + 4;
    });

    // The laptop opens, next to a filter coffee.
    const laptop = makeLaptop(sheets.site, badge);
    laptop.scale.setScalar(0.0265);
    const desk = new THREE.Group();
    laptop.position.set(-0.42, 0.08, -1.05);
    const coffee = makeCoffee();
    coffee.position.set(1.42, 0, 0.55);
    desk.add(laptop, coffee);
    const lid = { value: 1 };
    castAll(desk);
    stage.shine(desk, 0.9);
    scene.add(desk);
    laptop.userData.rest = laptop.scale.x;
    targets.push({
      object: laptop,
      stop: 2,
      lift: 0,
      poke: () =>
        gsap
          .timeline({ onUpdate: stage.wake })
          .to(lid, { value: 0.12, duration: 0.45, ease: 'power2.inOut' })
          .to(lid, { value: 1, duration: 0.8, ease: 'back.out(1.4)' }),
    });
    addPicture(laptop, 'site', 2, false);
    standOn(desk, 'laptop');
    acts.push(() => laptop.userData.open(ease(entered(2) * 1.15) * lid.value));

    // Two phones stand up: the site and the story.
    [
      ['phone', makePhone(sheets.phone, 42, 84, badge?.clone()), 0.2],
      ['story', makePhone(sheets.story, 50, 88, badge?.clone()), -0.16],
    ].forEach(([name, phone, yaw], index) => {
      const stand = new THREE.Group();
      phone.position.y = 45;
      stand.add(phone);
      stand.scale.setScalar(0.0232);
      stand.rotation.order = 'YXZ';
      stand.rotation.y = yaw;
      add(stand, 3, () => spin(phone));
      addPicture(phone, name, 3, false);
      standOn(stand, name, 0, 0.2);
      acts.push(() => {
        const up = ease(entered(3) * 1.3 - index * 0.3);
        stand.rotation.x = -0.12 - (1 - up) * 1.35;
      });
    });

    // The carousel fans out. Click a card to bring it to the front.
    const deck = [sheets.post, cards.art, cards.note].map((map, slot) => {
      const card = makeCard(map, 64, 80);
      card.scale.setScalar(0.0235);
      return { card, slot };
    });
    const slots = [
      { x: -1.18, z: 0.46, turn: 0.2 },
      { x: 0.1, z: 0.14, turn: 0.02 },
      { x: 1.36, z: -0.18, turn: -0.18 },
    ];
    deck.forEach((item) => {
      item.live = { ...slots[item.slot], hop: 0 };
      add(item.card, 4, () => {
        const old = item.slot;
        const swap = deck.find((other) => other.slot === (old === 0 ? 2 : 0));
        item.slot = swap.slot;
        swap.slot = old;
        [item, swap].forEach((moved) => {
          gsap.to(moved.live, {
            ...slots[moved.slot],
            duration: 0.7,
            ease: 'power3.inOut',
            onUpdate: stage.wake,
          });
        });
        gsap.fromTo(item.live, { hop: 0 }, { hop: 1, duration: 0.7, ease: 'none' });
      });
    });
    addPicture(deck[0].card, 'post', 4);
    acts.push(() => {
      const { x, z } = layout.platforms.cards;
      const out = ease(entered(4) * 1.15);
      deck.forEach(({ card, live }) => {
        card.position.set(
          middle(x) - 0.12 + live.x * out,
          night.platforms.cards + 0.97 + Math.sin(live.hop * Math.PI) * 0.5,
          middle(z) + live.z * out - (1 - out) * live.x * 0.06,
        );
        card.rotation.set(-0.05, live.turn * out, 0);
      });
    });
  }

  function arrange(next) {
    layout = LAYOUTS[next];
    night.place(layout);
    movers.forEach((move) => move(layout));
  }

  // ---- painting ----
  let shown = null; // the design last painted
  let wanted = design;

  function paintCards(next) {
    const ink = inkById(next.ink);
    const picture = pictureOf(next);
    repaint(cards.art, (image) => {
      image.width = 640;
      image.height = 800;
      paintArt(image.getContext('2d'), picture, 0, 0, 640, 800);
    });
    repaint(cards.note, (image) => {
      image.width = 640;
      image.height = 800;
      const ctx = image.getContext('2d');
      ctx.fillStyle = ink.bg;
      ctx.fillRect(0, 0, 640, 800);
      paintArt(ctx, picture, 0, 400, 640, 400);
      ctx.fillStyle = ink.fg;
      // The card in front covers the left of this one, so the words keep right.
      ctx.textAlign = 'right';
      const lines = [next.when, next.where].filter((line) => line.trim());
      lines.forEach((line, index) => {
        let size = 84;
        const font = () =>
          `800 ${size}px "Anybody w96", "Anek w96", "Anek Tamil Variable", sans-serif`;
        ctx.font = font();
        while (ctx.measureText(line).width > 410 && size > 24) {
          size -= 4;
          ctx.font = font();
        }
        ctx.fillText(line, 600, 150 + index * 110);
      });
    });
  }

  function paint() {
    if (shown === wanted) return;
    if (shown && shown.ink !== wanted.ink) night.tint(inkById(wanted.ink).room);
    shown = wanted;
    const unit = small ? 11 : 16;
    SIZES.forEach((id) => repaint(sheets[id], (image) => paintPiece(image, shown, id, unit)));
    layers.forEach((texture, index) =>
      repaint(texture, (image) => paintLayer(image, shown, LAYERS[index], small ? 900 : 1400)),
    );
    pictures.forEach(({ picture, format }) => picture.userData.fit(pictureArea(shown, format)));
    paintCards(shown);
    // The data on the canvas is for tests, which can't look into the 3D.
    canvas.dataset.title = shown.title;
    canvas.dataset.art = shown.art;
    canvas.dataset.ink = shown.ink;
  }

  // ---- camera ----
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const newPose = () => ({ at: new THREE.Vector3(), from: new THREE.Vector3(), x: 0, y: 0, reach: 1 });
  const before = newPose();
  const after = newPose();
  const pose = newPose();

  function setPose(stop, result) {
    const { at, fit, side, rise } = layout.stops[stop];
    const [left, right, top, bottom] = stop === LAST ? layout.room.all : layout.room.one;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(
      fit[1] / (2 * tan * (bottom - top)),
      fit[0] / (2 * tan * camera.aspect * (right - left)),
    );
    result.at.set(...at);
    result.from
      .set(Math.sin(side) * Math.cos(rise), Math.sin(rise), Math.cos(side) * Math.cos(rise))
      .multiplyScalar(distance);
    result.x = (left + right) / 2;
    result.y = (top + bottom) / 2;
    result.reach = Math.max(...fit);
  }

  function moveCamera(dt) {
    const step = damp(progress, target, 7, dt) - progress;
    progress += Math.max(-FASTEST * dt, Math.min(FASTEST * dt, step));
    look.x = damp(look.x, look.tx, 5, dt);
    look.y = damp(look.y, look.ty, 5, dt);

    const index = Math.min(LAST - 1, Math.floor(progress));
    const blend = ease((progress - index - 0.16) / 0.68);
    setPose(index, before);
    setPose(index + 1, after);
    pose.at.lerpVectors(before.at, after.at, blend);
    pose.from.lerpVectors(before.from, after.from, blend);
    // Pull back a little on the way, like a crane.
    pose.from.multiplyScalar(1 + Math.sin(blend * Math.PI) * 0.1);
    pose.x = before.x + (after.x - before.x) * blend;
    pose.y = before.y + (after.y - before.y) * blend;
    pose.reach = before.reach + (after.reach - before.reach) * blend;

    const distance = pose.from.length();
    camera.position.copy(pose.at).add(pose.from);
    camera.position.x += look.x * distance * 0.075;
    camera.position.y = Math.max(0.4, camera.position.y + look.y * distance * 0.045);
    camera.lookAt(pose.at);
    // Slides the picture so the object sits in its own part of the screen.
    const { width, height } = stage;
    camera.setViewOffset(
      width,
      height,
      (0.5 - pose.x) * width,
      (0.5 - pose.y) * height,
      width,
      height,
    );
    night.light(pose.at, pose.reach, finale(), distance);

    canvas.dataset.stop = Math.round(progress);
    return (
      Math.abs(progress - target) > 0.0008 ||
      Math.abs(look.x - look.tx) > 0.003 ||
      Math.abs(look.y - look.ty) > 0.003
    );
  }

  function playActs() {
    // Each platform lifts its object into the light.
    const stops = { standee: 1, laptop: 2, phone: 3, story: 3, cards: 4 };
    Object.entries(stops).forEach(([name, stop]) => {
      night.platforms[name] = layout.platforms[name].h * (0.12 + 0.88 * ease(entered(stop)));
    });
    acts.forEach((act) => act());
    screens.forEach(({ stop, glow }) => {
      const on = ease((entered(stop) - 0.35) / 0.4);
      glow(0.03 + on * (0.09 + 0.88 * Math.max(here(stop), finale())));
    });
    pictures.forEach(({ object, picture, stop }) => {
      const amount = here(stop) * ease((entered(stop) - 0.8) / 0.2) * (1 - finale());
      picture.visible = amount > 0.01;
      if (!picture.visible) return;
      object.updateWorldMatrix(true, true);
      picture.userData.open(amount * 0.95, camera);
    });
  }

  // ---- input ----
  const ray = new THREE.Raycaster();
  let hovered = null;
  const pick = (event) => {
    ray.setFromCamera(stage.pointer(event), camera);
    let best = null;
    targets.forEach((item) => {
      const [first] = ray.intersectObject(item.object, true);
      if (first && (!best || first.distance < best.distance)) {
        best = { distance: first.distance, item };
      }
    });
    return best?.item ?? null;
  };
  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    const ndc = stage.pointer(event);
    look.tx = ndc.x;
    look.ty = ndc.y;
    hovered = pick(event);
    canvas.style.cursor = hovered ? 'pointer' : '';
    if (hovered) night.leave();
    else night.hover(event);
    stage.wake();
  };
  const onLeave = () => {
    look.tx = 0;
    look.ty = 0;
    hovered = null;
    night.leave();
    stage.wake();
  };
  const onClick = (event) => {
    const item = pick(event);
    if (!item) {
      night.press(event);
      return;
    }
    // From the wide view, a click goes to the object. Up close, it plays.
    if (Math.abs(progress - item.stop) > 0.5) onPick?.(item.stop);
    else item.poke();
    canvas.dataset.poked = String(item.stop);
    stage.wake();
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);

  // ---- public ----
  let disposed = false;
  let ticket = 0;
  let idle = 0;

  async function setDesign(next) {
    ticket += 1;
    const mine = ticket;
    await loadDisplayFonts(SIZES, `${next.title}${next.when}${next.where}`);
    if (disposed || mine !== ticket) return;
    wanted = next;
    // While it is off the screen, wait until the visitor has stopped typing.
    clearTimeout(idle);
    idle = setTimeout(paint, 500);
    stage.wake();
  }

  (async () => {
    const [logo] = await Promise.all([
      loadImage('/brand/mark.png'),
      loadDisplayFonts(SIZES, `${design.title}${design.when}${design.where}`),
    ]);
    if (disposed) return;
    build(logo);
    paint();
    await stage.start({
      resize() {
        // The same test as the caption uses in index.css.
        const next = window.matchMedia('(min-aspect-ratio: 1/1)').matches ? 'wide' : 'tall';
        if (layout !== LAYOUTS[next]) arrange(next);
      },
      frame(dt) {
        paint();
        let moving = moveCamera(dt);
        playActs();
        if (night.update(dt)) moving = true;
        targets.forEach((item) => {
          const goal = item === hovered ? 1 : 0;
          item.lift = damp(item.lift, goal, 12, dt);
          if (Math.abs(item.lift - goal) > 0.004) moving = true;
          item.object.scale.setScalar(item.object.userData.rest * (1 + item.lift * 0.035));
        });
        return moving;
      },
    });
    if (!disposed) onReady?.();
  })().catch(onLost);

  return {
    setDesign,
    // value: 0 to 1 through the whole section. entering: 0 to 1 while it scrolls in.
    setProgress(value, entering) {
      target = value * LAST;
      arrive = entering;
      stage.wake();
    },
    dispose() {
      disposed = true;
      clearTimeout(idle);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      stage.dispose();
    },
  };
}
