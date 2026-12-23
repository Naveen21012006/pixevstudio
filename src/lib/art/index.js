import { createPen, seededRandom } from './kit.js';
import clinic from './clinic.js';
import coffee from './coffee.js';
import film from './film.js';
import market from './market.js';
import music from './music.js';
import peacock from './peacock.js';
import pongal from './pongal.js';
import space from './space.js';
import sport from './sport.js';
import wedding from './wedding.js';

const PICTURES = { clinic, coffee, film, market, music, peacock, pongal, space, sport, wedding };

const cache = new Map();

// The shapes of a picture on a 100 x 100 board, back to front. The same words
// always give the same picture, whatever the colours.
export function artShapes(kind, seed, ink) {
  const key = `${kind}|${ink.id}|${seed}`;
  let shapes = cache.get(key);
  if (!shapes) {
    const pen = createPen();
    (PICTURES[kind] ?? market)(pen, seededRandom(seed), ink.art);
    shapes = pen.shapes.sort((a, b) => a.layer - b.layer);
    if (cache.size > 60) cache.clear();
    cache.set(key, shapes);
  }
  return shapes;
}
