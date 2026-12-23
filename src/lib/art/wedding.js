import { arc, curve, halftone, move, oval, petal, poly, rect, roundPetal, spot } from './kit.js';

// A Tamil wedding: bride and groom in thick garlands greet the guests with
// joined hands. Behind them a wheel of petals and two banana plants; in front
// brass lamps, a few strings of jasmine and a bank of flowers.

// ---- Which of the palette's accents suit silk and flowers ----
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const bright = (hex) => channels(hex).reduce((a, b) => a + b);
const isGreen = (hex) => channels(hex)[1] - channels(hex)[0] > 60;
const isYellow = (hex) => channels(hex)[1] - channels(hex)[2] > 90;
const isPink = (hex) => channels(hex)[0] > 150 && channels(hex)[1] < 60;
const isLeafGreen = (hex) => isGreen(hex) && channels(hex)[1] - channels(hex)[2] > 30;

function dress(p) {
  const pops = [p.pop, p.pop2];
  // Two sets have a pale sky and a dark sun, the others the other way round.
  const paleSky = bright(p.sky[3]) > bright(p.sun);
  // A warm pink or coral, for flowers and for cheeks.
  const bloom = pops.find((color) => !isGreen(color) && !isYellow(color)) ?? p.mid;
  return {
    ...p,
    // Her blouse and his shoulder cloth: silk that stands out from the gold. A
    // green sari goes with deep red, as in Kanchipuram. Orange next to his white
    // shirt and green garland would look like a flag.
    accent: isLeafGreen(p.strong) ? p.kumkum : isYellow(p.pop) ? p.pop2 : p.pop,
    sari: pops.find(isPink) ?? p.strong,
    bloom,
    // The disc behind the faces is always pale, the petals round it one step on.
    disc: paleSky ? p.sky[3] : p.sun,
    petals: paleSky ? p.light : p.sky[3],
    fold: paleSky ? p.sky[2] : p.light,
    // Petals thrown over the couple. In the pink and red sets the wheel is as pink
    // as the flowers, so there they are marigold.
    thrown: bloom === p.mid && !paleSky ? p.gold : bloom,
    flame: p.sun === p.strong ? p.gold : p.sun,
  };
}

// ---- Small helpers ----

// Evenly spaced points along a smooth line, each with its direction.
function trail(points, gap) {
  const fine = [];
  const get = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i += 1) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let s = 0; s < 24; s += 1) {
      const t = s / 24;
      fine.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        ),
      );
    }
  }
  fine.push(points[points.length - 1]);
  const out = [];
  let left = 0;
  for (let i = 1; i < fine.length; i += 1) {
    const [x, y] = fine[i - 1];
    const dx = fine[i][0] - x;
    const dy = fine[i][1] - y;
    const step = Math.hypot(dx, dy);
    while (left <= step) {
      out.push([x + (dx * left) / step, y + (dy * left) / step, Math.atan2(dy, dx)]);
      left += gap;
    }
    left -= step;
  }
  return out;
}

// A ruffled round flower: marigold, rose, chrysanthemum.
function ruffle(cx, cy, r, lobes = 9, turn = 0) {
  const at = (radius, i) => {
    const [x, y] = spot(cx, cy, radius, turn + (i * 360) / lobes);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  let d = `M${at(r * 0.86, 0)}`;
  for (let i = 0; i < lobes; i += 1) d += `Q${at(r * 1.2, i + 0.5)} ${at(r * 0.86, i + 1)}`;
  return `${d}Z`;
}

// Big shapes with many petals don't need two decimals.
const coarse = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(n * 10) / 10));

// Round dots of one size, joined into one line.
const dots = (list) => list.map(([x, y]) => `M${x.toFixed(2)} ${y.toFixed(2)}L${(x + 0.02).toFixed(2)} ${y.toFixed(2)}`).join('');

function marigold(pen, color, heart, spots) {
  if (!spots.length) return;
  pen.fill(color, coarse(spots.map(([x, y, r], i) => ruffle(x, y, r, 8, i * 17)).join('')));
  pen.line(heart, spots[0][2] * 1.05, dots(spots));
}

// One half of a petal, folded towards the light.
function halfPetal(cx, cy, angle, length, width) {
  return roundPetal(cx, cy, angle, length, width).replace(/^(M\S+ \S+(?:C[^CZ]+){2}).*$/, '$1Z');
}

// ---- Behind: the wheel of petals and the banana plants ----
function wheel(pen, p, cx, cy, turn, count) {
  const step = 360 / count;
  const ring = (outer, length, shift) => {
    // As wide as the circle allows, with a thin gap between neighbours.
    const width = ((outer - 4) * Math.PI * 2) / count - 0.6;
    let whole = '';
    let half = '';
    for (let i = 0; i < count; i += 1) {
      const angle = turn + (i + shift) * step;
      const [x, y] = spot(cx, cy, outer - length, angle);
      whole += roundPetal(x, y, angle, length, width);
      half += halfPetal(x, y, angle, length - 0.9, width - 1.4);
    }
    return [coarse(whole), coarse(half)];
  };
  const [back, backFold] = ring(43, 14, 0.5);
  pen.fill(p.sky[2], back);
  pen.fill(p.sky[1], backFold, 0.4);
  pen.dot(p.sky[2], cx, cy, 34);
  const [front, frontFold] = ring(37.6, 13, 0);
  pen.fill(p.petals, front);
  pen.fill(p.fold, frontFold, 0.4);
  pen.dot(p.gold, cx, cy, 27.3);
  pen.dot(p.disc, cx, cy, 26.3);
}

// A long leaf bent along its midrib, torn by the wind in a few places. put
// places it, shaded says which half lies in the shade.
function bananaLeaf(pen, p, put, [x0, y0], [x1, y1], [x2, y2], width, cuts, shaded) {
  const sides = [[], []];
  const rib = [[], []];
  const spine = [];
  const steps = 24;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * x1 + t * t * x2;
    const y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
    const dx = 2 * u * (x1 - x0) + 2 * t * (x2 - x1);
    const dy = 2 * u * (y1 - y0) + 2 * t * (y2 - y1);
    const long = Math.hypot(dx, dy);
    // A bare stalk first, then the blade.
    const w = width * Math.sin(Math.PI * Math.max(0, (t - 0.12) / 0.88) ** 0.8) ** 0.55;
    spine.push([x, y]);
    [1, -1].forEach((sign, k) => {
      const off = (reach) => [x - (dy / long) * reach * sign, y + (dx / long) * reach * sign];
      sides[k].push(off(w * (cuts.includes(i + k) ? 0.5 : 1)));
      if (i % 2 === 0) rib[k].push(off(0.55 - 0.45 * t));
    });
  }
  let veins = '';
  for (let i = 5; i < steps - 2; i += 2) {
    sides.forEach((side) => {
      const [x, y] = spine[i];
      const [ex, ey] = side[i + 2];
      veins += poly([[x, y], [x + (ex - x) * 0.82, y + (ey - y) * 0.82]], false);
    });
  }
  pen.fill(p.leaf, coarse(put(poly([...sides[0], ...[...sides[1]].reverse()]))));
  pen.fill(p.deep, coarse(put(poly([...sides[shaded], ...[...spine].reverse()]))), 0.28);
  pen.line(p.deep, 0.35, coarse(put(veins)), 0.35);
  // A pale green rib, quieter than the white flowers that hang in front.
  pen.fill(p.light, coarse(put(poly([...rib[0], ...rib[1].reverse()]))), 0.5);
}

// Drawn at the left edge; put mirrors it for the right one.
function bananaPlant(pen, p, put) {
  const leaf = (...shape) => bananaLeaf(pen, p, put, ...shape);
  leaf([-1, 54], [-4, 22], [10, -6], 6.4, [8, 14, 19], 0);
  leaf([1, 54], [4.5, 27], [20, 38], 6, [9, 14, 19], 0);
  leaf([1, 55], [13, 46], [15.5, 82], 6.2, [10, 15, 20], 1);
  // The youngest leaf, still rolled up.
  const young = put(petal(0.6, 57, -86, 27, 3, 0.4));
  pen.fill(p.leaf, young);
  pen.fill(p.light, young, 0.3);
  // The stem: leaf bases wrapped around each other, ringed with scars.
  const stem = put('M-14 116L-5.8 58Q-4.6 51 -2.4 48.4Q-1.4 51.4 0.4 52.6Q2.4 51 3.2 47.6Q4 51 4.1 57L5.8 116Z');
  pen.fill(p.leaf, stem);
  pen.fill(p.light, stem, 0.42);
  pen.fill(p.leaf, put('M3.2 47.6Q4 51 4.1 57L5.8 116L2.4 116L1.8 61Q1.8 53 3.2 47.6Z'), 0.6);
  const rings = [60, 67, 74.5, 82.5, 91, 100].map((y, i) => `M-9 ${y - 1}Q0 ${y + 1.6} ${(4.2 + i * 0.2).toFixed(1)} ${y - 1}`);
  pen.line(p.leaf, 0.5, put(rings.join('')));
}

// ---- The couple. Both are drawn around the middle of the face. ----
const BRIDE = { x: 34.8, y: 43, size: 0.98, tilt: 4 };
const GROOM = { x: 64.1, y: 40, size: 1.03, tilt: -3 };
const FACE =
  'M-7.4 -3C-7.4 -9 -4.4 -11 0 -11C4.4 -11 7.4 -9 7.4 -3C7.4 1.2 6.9 4 5.2 6.4C3.7 8.4 1.8 9.6 0 9.6C-1.8 9.6 -3.7 8.4 -5.2 6.4C-6.9 4 -7.4 1.2 -7.4 -3Z';
const EARS = oval(-7.6, 0.6, 1.3, 1.9) + oval(7.6, 0.6, 1.3, 1.9);
const NECK = 'M-3.1 5L3.1 5L3.1 11.4C3.4 12.8 5 13.6 7 14.2L0 22L-7 14.2C-5 13.6 -3.4 12.8 -3.1 11.4Z';
const CHIN_SHADOW = 'M-3.1 7L3.1 7L3.1 9.8C1.6 12 -1.6 12 -3.1 9.8Z';

// A bent arm from the shoulder to the wrist, and a shirt sleeve that ends just
// below the elbow.
const ARM = 'M10.5 25L15.6 25C16.4 28.4 17 31.4 17 34.6C17 38.4 14.4 41 11.4 39.4L1.6 33.6L3.4 29.4L10.5 33Z';
const SLEEVE = 'M10.8 13.7C13.5 14.9 15.3 16.6 16 19.4L17.5 34.4C17.5 38.9 14.6 41.5 11.3 39.9L9 38.6L10.85 33.1L10.3 32.85L10.3 22Z';
const CUFF = 'M10.9 32.9L9 38.6L11.3 39.9C12.5 40.5 13.6 40.6 14.6 40.2';
// One hand from its back: three fingertips, then the side down to the wrist.
const HAND =
  'M0 17.9C0.3 17.3 1.2 17.3 1.4 18.55C2 18.3 2.45 18.9 2.55 20.15C3 20.05 3.4 20.8 3.45 22C3.6 24.1 3.95 26.2 3.85 28.2C3.75 31.1 2.8 34.1 0 34.1Z';
const FINGERS = 'M1.42 18.7L1.62 24.2M2.57 20.3L2.76 24.6';
const THUMB = 'M3.1 30.7C3 28.4 2.2 27.2 1.65 26C1.25 25 0.5 24.7 0 25.3L0 31Z';
const THUMB_EDGE = 'M3.1 30.3C3 28.4 2.2 27.2 1.65 26C1.25 25 0.5 24.7 0 25.3';
const PALMS = 'M0 18.2L0 33.8';
// Maruthani: a small red cap on every fingertip and a dot on the back.
const HENNA =
  'M0 17.9C0.3 17.3 1.2 17.3 1.4 18.55L1.47 19.7Q0.8 20.1 0 19.8Z' +
  'M1.4 18.55C2 18.3 2.45 18.9 2.55 20.15L2.62 21.2Q2.1 21.6 1.52 21.2Z' +
  'M2.55 20.15C3 20.05 3.4 20.8 3.45 22L3.53 22.9Q3.2 23.2 2.69 22.9Z' +
  oval(2.8, 26.4, 0.7);
const flipped = (d) => move(d, { flip: true });
const both = (d) => d + flipped(d);

// A ring round the wrist, far units up the arm from the hand.
const bangle = (far) => {
  const x = 2.9 + far * 0.87;
  const y = 31.6 + far * 0.49;
  return `M${x + 1.15} ${y - 2.05}Q${x - 0.5} ${y - 0.3} ${x - 1.15} ${y + 2.05}`;
};

// The thick wedding garland: a long U of steady width, with big flowers
// between two rows of buds, and the largest flower at the bottom.
const LOOP = [[0, 46.2], [3.6, 44.7], [6.1, 40.2], [7, 32], [7, 23], [6.2, 15], [4.2, 9.4]];

function garland(pen, p, put, size, { buds, flowers, hearts, medal }) {
  const mirror = (points) => [...[...points].reverse().map(([x, y]) => [-x, y]), ...points.slice(1)];
  const half = trail(LOOP, 1.5).filter((_, i) => i % 2 === 0);
  const edge = (offset) => curve(mirror(half.map(([x, y, a]) => [x - Math.sin(a) * offset, y + Math.cos(a) * offset])));
  pen.line(buds, 5 * size, put(curve(mirror(half))));
  pen.beads(buds, 2 * size, 1.7 * size, put(edge(2.2)) + put(edge(-2.2)));
  const lists = flowers.map(() => []);
  // Counted from the bottom up, so the first ones always clear the big flower.
  trail(LOOP, 4.35).forEach(([x, y], i) => i > 1 && lists[i % flowers.length].push([x, y], [-x, y]));
  lists.forEach((list, k) => {
    pen.fill(flowers[k], put(list.map(([x, y], i) => ruffle(x, y, 2.4, 8, i * 19)).join('')));
    pen.line(hearts[k], 1.8 * size, put(dots(list)));
  });
  pen.fill(medal[0], put(ruffle(0, 45.4, 4.8, 12)));
  pen.fill(medal[1], put(ruffle(0, 45.4, 3, 9)));
  pen.fill(medal[0], put(oval(0, 45.4, 1.25)));
}

function joinedHands(pen, p, put, size, henna = false) {
  pen.fill(p.brown, put(both(HAND)));
  if (henna) pen.fill(p.kumkum, put(both(HENNA)));
  pen.line(p.umber, 0.38 * size, put(both(FINGERS)), 0.8);
  pen.fill(p.brown, put(both(THUMB)));
  pen.line(p.umber, 0.45 * size, put(both(THUMB_EDGE) + PALMS));
}

function smile(pen, p, head, s) {
  pen.fill(p.bloom, head(oval(-4.7, 3, 1.6, 1.15)) + head(oval(4.7, 3, 1.6, 1.15)), 0.36);
  pen.line(p.deep, 0.5 * s, head('M-0.6 2.2Q0 2.9 0.7 2.2'), 0.6);
  pen.line(p.deep, 0.75 * s, head('M-5 0.4Q-3.3 -1.8 -1.6 0.4M1.6 0.4Q3.3 -1.8 5 0.4'));
}

// Jasmine pinned behind her crown, fullest at the top: two strands of buds with
// green between them, and a few orange kanakambaram flowers. It stops at the
// temples, so that it never frames the face like a bonnet.
function jasmineCrown(pen, p, head) {
  const strand = (count, rx, ry, cy) => {
    let buds = '';
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const size = 0.72 + 0.28 * Math.sin(Math.PI * t);
      const angle = -180 + t * 180;
      const [x, y] = spot(0, cy, rx - 4, angle, ry - 4);
      buds += roundPetal(x, y, angle, 3 + size, 1.95 * size);
    }
    pen.fill(p.leaf, head(`${arc(0, cy, rx - 1, -180, 0, ry - 1)}Z`));
    pen.fill(p.light, head(buds));
  };
  strand(19, 11, 12.2, -4.2);
  strand(17, 9.8, 10.4, -3.2);
  let orange = '';
  [-154, -122, -90, -58, -26].forEach((angle, i) => {
    const [x, y] = spot(0, -3.8, 9.8, angle, 10.8);
    for (let k = 0; k < 5; k += 1) orange += roundPetal(x, y, i * 33 + k * 72, 1.35, 1.3);
  });
  pen.fill(p.gold, head(orange));
}

// A short string on each side, from behind the ear to the shoulder.
function jasmineStrings(pen, p, put, s) {
  const line = [[8.2, -1], [10.1, 5], [11.4, 11], [12.2, 17.6]];
  let buds = petal(12.2, 17.2, 84, 3, 1.6, 0.5);
  trail(line, 1.6).forEach(([x, y, a]) => {
    const down = (a * 180) / Math.PI;
    buds += petal(x, y, down - 46, 2.4, 1.5) + petal(x, y, down + 46, 2.4, 1.5);
  });
  pen.line(p.leaf, 1.4 * s, put(both(curve(line))));
  pen.fill(p.light, put(both(coarse(buds))));
}

function bride(pen, p, { x, y, size, tilt }, look) {
  const put = (d) => move(d, { x, y, size });
  const head = (d) => move(d, { x, y, size, turn: tilt });
  const s = size;

  // Blouse, neck, and the sari over one shoulder with its gold border.
  pen.fill(p.accent, put('M-5.6 13.2C-10.6 14 -13.6 15.6 -14.6 19.4L-11 26L-10.6 44L10.6 44L11 26L14.6 19.4C13.6 15.6 10.6 14 5.6 13.2L0 22Z'));
  pen.fill(p.brown, put(NECK));
  pen.fill(p.umber, put(CHIN_SHADOW), 0.6);
  pen.fill(
    p.sari,
    put('M4 13C9.6 13.2 13.4 15 14.6 19L11.6 24L11 40C13.4 44 15 52 15.6 80L-15.6 80C-15 52 -13.4 44 -11 40L-10.8 30C-3.6 27.4 1.8 21.4 4 13Z'),
  );
  // Small gold dots, with room left round the garland's big flower.
  pen.beads(p.gold, 0.95 * s, 3.8 * s, put('M-11.4 49.4L-7.5 49.4M7.6 49.4L11.5 49.4M-9.5 52.6L10 52.6'));
  pen.line(p.gold, 2.3 * s, put('M4.8 13.8C3.2 21.4 -1.4 26.8 -7 29.8'));
  pen.beads(p.sari, 0.9 * s, 1.7 * s, put('M4.8 13.8C3.2 21.4 -1.4 26.8 -7 29.8'));
  // The gold waist belt.
  pen.line(p.gold, 2.2 * s, put('M-11.7 44.7Q0 47.8 11.7 44.7'));
  pen.beads(p.sari, 0.9 * s, 2 * s, put('M-11.7 44.7Q0 47.8 11.7 44.7'));

  jasmineCrown(pen, p, head);
  pen.fill(p.deep, head(oval(0, -1.6, 9, 10.2)));

  // Necklaces.
  pen.beads(p.gold, 1.35 * s, 1.2 * s, put(arc(0, 9.2, 3.3, 12, 168, 3.2)));
  pen.line(p.gold, 0.7 * s, put('M-3.4 13.4Q0 18 3.4 13.4'));
  pen.fill(p.gold, put(oval(0, 16, 1.1, 1.2)));

  garland(pen, p, put, s, look.garland);

  pen.fill(p.brown, put(both(ARM)));
  // Short blouse sleeves with a gold hem.
  pen.fill(p.accent, put(both('M11 14.8C13.4 15.4 14.6 17 15.2 19.8L16.7 26.4L10.6 27.8L10.2 20Z')));
  pen.line(p.gold, 1.6 * s, put(both('M10.9 27.3L16.3 26.1')));
  joinedHands(pen, p, put, s, true);
  pen.line(p.gold, 0.9 * s, put(both(bangle(1.9) + bangle(4.7))));
  pen.line(p.accent, 0.9 * s, put(both(bangle(3.3))));
  jasmineStrings(pen, p, put, s);

  // Head.
  pen.fill(p.brown, head(EARS));
  pen.fill(p.brown, head(FACE));
  pen.fill(
    p.deep,
    head('M-8.6 2C-9.8 -7 -6.4 -11.8 0 -11.8C6.4 -11.8 9.8 -7 8.6 2C7.8 -2.4 5 -6 0 -8.4C-5 -6 -7.8 -2.4 -8.6 2Z'),
  );
  pen.beads(p.gold, 0.8 * s, 0.95 * s, head('M0 -11.6L0 -7M0 -8.2C-4.6 -6 -7.2 -3 -8 0.6M0 -8.2C4.6 -6 7.2 -3 8 0.6'));
  pen.fill(p.gold, head(oval(0, -5.9, 1.2, 1.5)));
  pen.fill(p.kumkum, head(oval(0, -2.5, 1.15)));
  smile(pen, p, head, s);
  pen.line(p.deep, 0.5 * s, head('M-5 0.4L-6 0M-4.5 -0.4L-5.3 -1.1M5 0.4L6 0M4.5 -0.4L5.3 -1.1'));
  pen.line(p.deep, 0.5 * s, head('M-5.2 -2.6Q-3.4 -3.9 -1.8 -3M5.2 -2.6Q3.4 -3.9 1.8 -3'), 0.8);
  pen.fill(p.umber, head('M-2.4 4.8C-1.4 4.4 -0.5 4.5 0 4.8C0.5 4.5 1.4 4.4 2.4 4.8C1.6 6.6 0.8 7 0 7C-0.8 7 -1.6 6.6 -2.4 4.8Z'));
  pen.fill(p.bloom, head('M-1.5 5.6Q0 6 1.5 5.6Q0.8 6.6 0 6.6Q-0.8 6.6 -1.5 5.6Z'), 0.6);
  pen.fill(p.gold, head(oval(1.5, 1.7, 0.5)));
  // Ear jewels: a stud and a bell.
  [-7.8, 7.8].forEach((ex) =>
    pen.fill(
      p.gold,
      head(`${oval(ex, 2.2, 1.1)}M${ex - 0.5} 3.4L${ex + 0.5} 3.4L${ex + 1.7} 6.4L${ex - 1.7} 6.4Z`) +
        head(oval(ex, 6.6, 1.7, 0.6)),
    ),
  );
}

function groom(pen, p, { x, y, size, tilt }, look) {
  const put = (d) => move(d, { x, y, size });
  const head = (d) => move(d, { x, y, size, turn: tilt });
  const s = size;

  // Silk shirt.
  pen.fill(p.light, put('M-4.4 11.8C-10.6 13 -14.8 14.8 -16 19.4L-12.4 26L-12.8 80L12.8 80L12.4 26L16 19.4C14.8 14.8 10.6 13 4.4 11.8L0 13.6Z'));
  pen.fill(p.brown, put('M-3.2 5L3.2 5L3.2 11.4L4 12.6L0 14.9L-4 12.6L-3.2 11.4Z'));
  pen.fill(p.umber, put(CHIN_SHADOW), 0.6);
  pen.line(p.deep, 0.45 * s, put('M0 19L0 70'), 0.3);
  pen.fill(p.light, put('M-3.4 10.4L-5.6 12.6L-3 17.4L0 14.8Z'));
  pen.fill(p.light, put('M3.4 10.4L0 14.8L3 17.4L5.6 12.6Z'));
  pen.line(p.deep, 0.4 * s, put('M-5.4 12.8L-3 17.4L0 14.8L3 17.4L5.4 12.8'), 0.35);

  garland(pen, p, put, s, look.garland);

  pen.fill(p.brown, put(both(ARM)));
  pen.fill(p.light, put(both(SLEEVE)));
  // The bride's shadow on his sleeve. It also parts his shoulder from the disc.
  pen.fill(p.strong, put(flipped(SLEEVE)), 0.14);
  pen.line(p.deep, 0.45 * s, put(both(CUFF)), 0.35);
  joinedHands(pen, p, put, s);
  pen.line(p.gold, 1.3 * s, put(both(bangle(2.2))));

  // A folded cloth over one shoulder, down over the bent arm. It is gold with a
  // panel of silk on top, so the woven borders run right over the shoulder.
  pen.fill(p.gold, put('M10.8 13C14.2 13.2 17 14.8 17.8 18.2C18.5 27 18 37 18.4 46.6L12 46.6C12.5 37 12.6 25 10.8 13Z'));
  pen.fill(p.accent, put('M11.4 13.1C12.7 13.2 14 13.6 15.2 14.4C16.4 23 16.1 35 16.5 45L12.6 45C13.1 36 13.2 24 11.4 13.1Z'));
  pen.beads(p.gold, 0.95 * s, 1.5 * s, put('M15.6 17C16.4 25 16.1 35 16.4 44.4'));
  pen.line(p.gold, 0.6 * s, put('M12.4 46.6L12.2 49M13.8 46.6L13.7 49M15.2 46.6L15.2 49M16.6 46.6L16.7 49M18 46.6L18.2 49'));

  // Head.
  pen.fill(p.brown, head(EARS));
  pen.fill(p.brown, head(FACE));
  pen.fill(
    p.deep,
    head('M-7.9 0C-9.2 -4.4 -9.4 -10.4 -5.4 -12.6C-2 -14.6 3.8 -14.4 6.8 -11.8C9.4 -9.4 9 -4 7.9 0L6.9 0C6.9 -2.4 6.6 -4.2 5.4 -6C2 -5.2 -2.4 -5.8 -4.6 -7.8C-5.4 -5.4 -6.8 -4 -6.9 0Z'),
  );
  pen.line(p.mid, 0.45 * s, head('M-4.4 -8.4C-3 -10.6 1.6 -12 5 -10'), 0.45);
  smile(pen, p, head, s);
  pen.line(p.deep, 0.95 * s, head('M-5.4 -2.8Q-3.6 -4 -1.7 -3.1M5.4 -2.8Q3.6 -4 1.7 -3.1'));
  pen.fill(p.light, head('M-2.9 5Q0 5.6 2.9 5C2.2 7.2 1.2 7.8 0 7.8C-1.2 7.8 -2.2 7.2 -2.9 5Z'));
  if (look.moustache) pen.fill(p.deep, head('M0 3.6C1.4 3 3 3.6 4.2 5C2.8 5.6 1.2 5.6 0 5.2C-1.2 5.6 -2.8 5.6 -4.2 5C-3 3.6 -1.4 3 0 3.6Z'));
}

// ---- In front: flower strings, lamps and petals ----

// A brass part turned on a lathe: half widths down its height.
const turned = (profile, right = false) => {
  const side = profile.map(([y, w]) => [w, y]);
  const back = [...profile].reverse().map(([y, w]) => [right ? 0 : -w, y]);
  return poly([...side, ...back]);
};

const LAMP = [
  [-13.5, 0], [-12.6, 0.7], [-11, 1.5], [-9.6, 1.7], [-8.4, 1.1], [-7.6, 0.6], [-7.2, 1.8], [-6.4, 1.8],
  [-6, 0.8], [-0.2, 1.1], [0, 8], [0.9, 8], [1.6, 7.2], [3, 4.6], [3.8, 1.6], [4.4, 1.2], [4.8, 2.6],
  [6.2, 2.6], [6.6, 1.2], [8, 1.7], [9.8, 1.7], [11, 1], [11.4, 2.2], [12.4, 2.2], [12.8, 1], [27, 1.3],
  [27.4, 2.7], [28.8, 2.7], [29.2, 1.5], [32, 1.9], [36, 3.6], [39, 6], [41, 8.6], [43.4, 8.6], [60, 9],
];

function lamp(pen, p, x, y, size) {
  const put = (d) => move(d, { x, y, size });
  const flames = [[-7, 0.2], [-3.6, 0.6], [0, 1], [3.6, 0.6], [7, 0.2]];
  pen.fill(p.gold, coarse(put(turned(LAMP))));
  pen.fill(p.umber, coarse(put(turned(LAMP, true))), 0.4);
  pen.line(p.light, 0.5 * size, put('M-6.6 1.2L-2.4 1.2M-0.5 13.6L-0.6 26M-5.4 40L-3 36.6'), 0.8);
  pen.fill(p.flame, flames.map(([fx, fy]) => put(petal(fx, fy, -90, 6.4, 2.9, 0.3))).join(''));
  pen.fill(p.light, flames.map(([fx, fy]) => put(petal(fx, fy - 0.3, -90, 3.4, 1.4, 0.3))).join(''));
}

// Strings of jasmine with a marigold every so often, ending in a flower.
function strings(pen, p, random, mix) {
  const spots = [[], []];
  let white = '';
  let ends = '';
  const drop = (x, length, which) => {
    white += `M${x} -12L${x} ${length}`;
    let k = which;
    for (let y = length; y > -12; y -= 9.6) {
      spots[k % 2].push([x, y, y === length ? 2.7 : 2.3]);
      k += 1;
    }
    ends += petal(x, length + 1.4, 90, 6, 2.2, 0.62) + petal(x, length + 1.4, 62, 4.6, 1.9, 0.62) + petal(x, length + 1.4, 118, 4.6, 1.9, 0.62);
  };
  [
    [5, 26], [15, 15], [25, 4],
  ].forEach(([x, length], i) => {
    const shift = Math.round(random() * 4 - 2);
    drop(x, length + shift, i);
    drop(100 - x, length + shift, i);
  });
  pen.beads(p.light, 1.9, 1.6, white);
  pen.fill(p.light, ends);
  marigold(pen, mix[0], p.strong, spots[0]);
  marigold(pen, mix[1], p.strong, spots[1]);
}

// The heap of flowers along the bottom. In turmeric the pink flowers are as pink
// as her sari, so the ones in front of her skirt turn orange.
function flowerBank(pen, p, random, mix) {
  let leaves = '';
  for (let x = -10; x <= 112; x += 7) leaves += petal(x, 107, -90 + (random() - 0.5) * 70, 14, 6, 0.55);
  pen.fill(p.leaf, coarse(leaves));
  pen.fill(p.deep, rect(-12, 103, 124, 10));
  const back = [[], []];
  const front = [[], []];
  for (let i = 0; i < 17; i += 1) back[i % 2].push([-10 + i * 7.6, 100 + (i % 3) * 0.6, 4]);
  for (let i = 0; i < 17; i += 1) front[i % 2].push([-13.5 + i * 7.6, 105.5 + (i % 2), 4.6]);
  const plant = (list, color) => {
    const lost = ([x]) => color === p.sari && Math.abs(x - BRIDE.x) < 20;
    marigold(pen, color, p.strong, list.filter((flower) => !lost(flower)));
    marigold(pen, p.sun, p.strong, list.filter(lost));
  };
  back.forEach((list, i) => plant(list, mix[i]));
  front.forEach((list, i) => plant(list, mix[1 - i]));
}

// A few petals thrown over the couple, falling at the sides. The highest ones
// keep clear of the long strings at the edge.
function loosePetals(pen, random, color) {
  let d = '';
  for (let i = 0; i < 8; i += 1) {
    const row = Math.floor(i / 2);
    const x = 50 + (i % 2 ? 1 : -1) * (30 + random() * (row ? 17 : 8));
    const y = 27 + row * 9 + random() * 5;
    d += petal(x, y, random() * 360, 2.8 + random(), 1.9, 0.6, 0.5);
  }
  pen.fill(color, d);
}

export default function wedding(pen, random, colors) {
  const p = dress(colors);
  const mix = random() < 0.5 ? [p.gold, p.bloom] : [p.bloom, p.gold];

  const pick = (list) => list[Math.floor(random() * list.length)];
  const hisFlowers = pick([[p.gold, p.light], [p.light, p.gold]]);
  const herFlowers = pick([[p.gold, p.bloom], [p.bloom, p.gold]]);
  const heartOf = (color) => (color === p.gold ? p.strong : color === p.light ? p.gold : p.light);
  const moustache = random() < 0.7;
  const turn = random() * 15;
  const petals = pick([22, 24, 26]);

  pen.on(0);
  pen.fill(p.sky[0], rect(-12, -12, 124, 124));
  pen.dot(p.sky[1], 50, 41, 53);

  pen.on(1);
  wheel(pen, p, 50, 41, turn, petals);
  // The stage, dark in every colour set.
  pen.fill(p.deep, rect(-12, 78, 124, 34));
  halftone(pen, p.strong, { x: -12, y: 81, w: 124, rows: 7, gap: 3, size: 1.8, up: false, opacity: 0.8 });
  bananaPlant(pen, p, (d) => d);
  bananaPlant(pen, p, (d) => move(d, { x: 100, flip: true }));

  pen.on(2);
  groom(pen, p, GROOM, {
    garland: { buds: p.strong, flowers: hisFlowers, hearts: hisFlowers.map(heartOf), medal: [p.gold, p.strong] },
    moustache,
  });
  // The big flower lies half on her sari, so it never has the same colour.
  const medal = herFlowers[0] === p.sari ? p.gold : herFlowers[0];
  bride(pen, p, BRIDE, {
    garland: { buds: p.light, flowers: herFlowers, hearts: herFlowers.map(heartOf), medal: [medal, p.strong] },
  });

  pen.on(3);
  strings(pen, p, random, mix);
  lamp(pen, p, 8.3, 73, 0.88);
  lamp(pen, p, 91.7, 73, 0.88);
  flowerBank(pen, p, random, mix);
  loosePetals(pen, random, p.thrown);
}
