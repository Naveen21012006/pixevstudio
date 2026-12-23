import { useSyncExternalStore } from 'react';

// Fits a title into a box at the largest size that works, then reports where
// each word landed. Positioning words one by one is what lets the hero morph
// between formats without lines re-wrapping halfway through.

const TRIAL = 200; // font size in px while measuring
const LARGEST = 44; // in units of the piece
const DISPLAY = '"Anybody Variable", "Anek Tamil Variable", sans-serif';
const TAMIL = /[\u0B80-\u0BFF]/;

let measurer;
let version = 0;
const cache = new Map();
const listeners = new Set();

function getMeasurer() {
  if (measurer) return measurer;
  measurer = document.createElement('div');
  measurer.setAttribute('aria-hidden', 'true');
  Object.assign(measurer.style, {
    position: 'fixed',
    left: '-20000px',
    top: '0',
    width: '10000px',
    height: '1px',
    visibility: 'hidden',
    pointerEvents: 'none',
    contain: 'strict',
    fontFamily: DISPLAY,
    fontSize: `${TRIAL}px`,
    fontWeight: '800',
    letterSpacing: '0',
    whiteSpace: 'pre',
    textSizeAdjust: 'none', // the same as .piece in index.css
    webkitTextSizeAdjust: 'none',
  });
  document.body.appendChild(measurer);
  return measurer;
}

// How wide each word is at size 1. Letters grow evenly, so this is measured once
// and every other size is arithmetic.
function measure(words, wdth) {
  const el = getMeasurer();
  el.style.fontStretch = `${wdth}%`;
  el.replaceChildren(
    ...words.map((word) => {
      const span = document.createElement('span');
      span.style.display = 'inline-block';
      span.textContent = word;
      return span;
    }),
  );
  return [...el.children].map((span) => span.getBoundingClientRect().width / TRIAL);
}

// Fills lines from the left at one size, the way a browser does.
function wrap(widths, space, size, w) {
  let line = 0;
  let end = 0;
  let widest = 0;
  const places = widths.map((width) => {
    let x = end && end + space * size;
    if (x && x + width * size > w) {
      line += 1;
      x = 0;
    }
    end = x + width * size;
    widest = Math.max(widest, end);
    return { x, line };
  });
  return { places, lines: line + 1, widest };
}

export const lineHeightFor = (text) => (TAMIL.test(text) ? 1.22 : 0.9);

export function fitTitle(rawText, { w, h, wdth }) {
  const text = rawText.trim() || 'Your event';
  const key = `${version}|${w}|${h}|${wdth}|${text}`;
  const hit = cache.get(key);
  if (hit) return hit;
  titleReady(text);

  const words = text.split(/\s+/);
  const lineHeight = lineHeightFor(text);
  const [space, ...widths] = measure([' ', ...words], wdth);

  let low = 0.5;
  let high = LARGEST;
  for (let i = 0; i < 20; i += 1) {
    const size = (low + high) / 2;
    const { lines, widest } = wrap(widths, space, size, w);
    if (widest <= w && lines * lineHeight * size <= h) low = size;
    else high = size;
  }

  const { places, lines } = wrap(widths, space, low, w);
  const result = {
    size: low,
    lineHeight,
    height: lines * lineHeight * low,
    words: places.map(({ x, line }, index) => ({
      text: words[index],
      x,
      y: line * lineHeight * low,
    })),
  };
  if (cache.size > 400) cache.clear();
  cache.set(key, result);
  return result;
}

let pen;

// How wide one line of the small text is at size 1.
export function lineWidth(text) {
  titleReady(text);
  pen ??= document.createElement('canvas').getContext('2d');
  pen.font = '600 100px "Anek Tamil Variable", sans-serif';
  return pen.measureText(text).width / 100;
}

// Measurements taken before the web fonts arrive are wrong, so measure again once
// they do.
const refresh = () => {
  version += 1;
  cache.clear();
  listeners.forEach((listener) => listener());
};
const load = (letters) => document.fonts.load(`800 40px ${DISPLAY}`, letters).then(refresh, refresh);
load('a');

// Tamil letters and the rupee sign are in files of their own, fetched the first time
// a text needs them. Safari never reports that they are in, so ask for them by name.
const RARE = [TAMIL, /[\u0100-\u02ff\u1d00-\u1eff\u20a0-\u20c0]/];
const asked = new Map();

export const titleReady = (text) =>
  Promise.all(
    RARE.filter((letters) => letters.test(text)).map((letters) => {
      if (!asked.has(letters)) asked.set(letters, load(text.match(letters)[0]));
      return asked.get(letters);
    }),
  );

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useFontVersion = () =>
  useSyncExternalStore(subscribe, () => version);
