import * as THREE from 'three';
import anybodyFile from '@fontsource-variable/anybody/files/anybody-latin-wdth-normal.woff2?url';
import tamilFile from '@fontsource-variable/anek-tamil/files/anek-tamil-tamil-wdth-normal.woff2?url';
import { paintArt } from '../lib/art/canvas';
import { FORMATS, inkById, pageName } from '../lib/design';
import { titleReady } from '../lib/fitTitle';
import { layoutPiece } from '../lib/layoutPiece';
import { MARGIN } from './models';

// Paints the visitor's design onto a canvas so it can wrap a 3D object. The
// numbers come from the same layout the page itself uses, so both always match.

const TAMIL = /[\u0B80-\u0BFF]/;
const BODY = '"Anek Tamil Variable", sans-serif';

// Canvas can't set a font's exact width, but a face registered with one fixed
// width is clamped to it. One small face per width, all from the same file.
const faces = new Map();
function face(family, file, stretch) {
  if (!faces.has(family)) {
    const item = new FontFace(family, `url(${file})`, {
      weight: '100 900',
      stretch: `${stretch}%`,
    });
    document.fonts.add(item);
    faces.set(family, item.load().catch(() => {}));
  }
  return faces.get(family);
}

const displayFamily = (wdth) =>
  `"Anybody w${wdth}", "Anek w${wdth}", "Anybody Variable", ${BODY}`;

export async function loadDisplayFonts(formats, text) {
  const jobs = formats.map((id) => {
    const { wdth } = FORMATS[id].box;
    return face(`Anybody w${wdth}`, anybodyFile, wdth);
  });
  if (TAMIL.test(text)) {
    formats.forEach((id) => {
      const { wdth } = FORMATS[id].box;
      const clamped = Math.min(125, Math.max(75, wdth));
      jobs.push(face(`Anek w${wdth}`, tamilFile, clamped));
    });
  }
  jobs.push(document.fonts.load(`600 20px ${BODY}`, text || 'a'), titleReady(text));
  await Promise.all(jobs);
}

function text(ctx, value, x, y, size, lineHeight, font) {
  ctx.font = font;
  const box = ctx.measureText(value);
  const up = box.fontBoundingBoxAscent;
  const down = box.fontBoundingBoxDescent;
  ctx.fillText(value, x, y + (lineHeight * size - (up + down)) / 2 + up);
}

export const pictureOf = (design) => ({
  kind: design.art,
  seed: design.title.trim().toLowerCase(),
  ink: inkById(design.ink),
});

// Where the picture sits on the sheet, in design units.
export function pictureArea(design, formatId) {
  const { sheet } = layoutPiece(design, formatId);
  return { x: sheet['--ax'], y: sheet['--ay'], w: sheet['--aw'], h: sheet['--ah'] };
}

// One layer of the whole picture on a clear, square canvas, for a diorama.
export function paintLayer(canvas, design, layer, size) {
  canvas.width = size;
  canvas.height = size;
  const scale = size / (100 + MARGIN * 2);
  const edge = MARGIN * scale;
  paintArt(canvas.getContext('2d'), pictureOf(design), edge, edge, 100 * scale, 100 * scale, {
    layers: [layer],
    bleed: edge,
  });
}

// The whole sheet. With `deep`, only the backdrop of the picture is painted,
// because a diorama is drawn in its place.
export function paintPiece(canvas, design, formatId, unit, deep = false) {
  const format = FORMATS[formatId];
  const { sheet, title, words } = layoutPiece(design, formatId);
  const ink = inkById(design.ink);
  canvas.width = Math.round(format.w * unit);
  canvas.height = Math.round(format.h * unit);
  const ctx = canvas.getContext('2d');
  const u = (key) => sheet[key] * unit;

  ctx.fillStyle = ink.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paintArt(
    ctx,
    pictureOf(design),
    u('--ax'),
    u('--ay'),
    u('--aw'),
    u('--ah'),
    deep ? { layers: [0] } : undefined,
  );

  if (sheet['--co']) {
    ctx.fillStyle = '#E9DCDA';
    ctx.fillRect(0, 0, canvas.width, 5 * unit);
    ctx.fillStyle = '#B79C9F';
    [2.7, 4.9, 7.1].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x * unit, 2.5 * unit, 0.65 * unit, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#3D2529';
    text(
      ctx,
      pageName(design.title),
      9.4 * unit,
      1.45 * unit,
      2.1 * unit,
      1,
      `500 ${2.1 * unit}px ${BODY}`,
    );
  }

  ctx.fillStyle = ink.fg;
  words.forEach((word, index) => {
    const size = word['--s'] * unit;
    text(
      ctx,
      title.words[index].text,
      word['--x'] * unit,
      word['--y'] * unit,
      size,
      title.lineHeight,
      `800 ${size}px ${displayFamily(format.box.wdth)}`,
    );
  });

  const meta = u('--ms');
  const metaFont = `600 ${meta}px ${BODY}`;
  text(ctx, design.when, u('--mx'), u('--my'), meta, 1.25, metaFont);
  text(ctx, design.where, u('--nx'), u('--ny'), meta, 1.25, metaFont);

  if (sheet['--bo']) {
    ctx.fillRect(u('--bx'), u('--by'), u('--bw'), u('--bh'));
    ctx.fillStyle = ink.bg;
    ctx.textAlign = 'center';
    const size = 2.7 * unit;
    text(
      ctx,
      'WhatsApp us',
      u('--bx') + u('--bw') / 2,
      u('--by') + (u('--bh') - size) / 2,
      size,
      1,
      `700 ${size}px ${BODY}`,
    );
    ctx.textAlign = 'left';
  }
}

// `cut` is for see-through layers: see cleanEdges in models.js.
export function canvasTexture(renderer, cut = false) {
  const texture = new THREE.CanvasTexture(document.createElement('canvas'));
  if (cut) texture.premultiplyAlpha = true;
  else texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

// A canvas that changes size needs its old GPU copy thrown away first.
export function repaint(texture, paint) {
  const { width, height } = texture.image;
  paint(texture.image);
  if (texture.image.width !== width || texture.image.height !== height) texture.dispose();
  texture.needsUpdate = true;
}

// The back of the paper: the studio's stamp on plain stock.
export function paintBack(canvas, logo) {
  canvas.width = 620;
  canvas.height = 880;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F6F1F0';
  ctx.fillRect(0, 0, 620, 880);
  if (logo) ctx.drawImage(logo, 230, 330, 160, 147);
  ctx.fillStyle = '#5C4347';
  ctx.textAlign = 'center';
  ctx.font = `600 26px ${BODY}`;
  ctx.fillText('Designed by', 310, 545);
  ctx.fillText('Pixev Studio, Erode', 310, 580);
}

export const loadImage = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
