import { useEffect, useRef, useState } from 'react';
import { ArrowDown, RotateCw } from 'lucide-react';
import HeroWords from './HeroWords';
import { LivePiece } from './piece/Piece';
import Thumb from './piece/Thumb';
import { FORMATS, INKS, SAMPLES, inkById, roomStyle, sampleById } from '../lib/design';
import { useFontVersion } from '../lib/fitTitle';
import { use3D } from '../lib/use3D';

const loadScene = () => import('../three/heroScene').then((module) => module.createHeroScene);

const HERO_FORMATS = ['poster', 'site', 'story'];

const FIELDS = [
  { key: 'title', label: 'Event or business', max: 48 },
  { key: 'when', label: 'When', max: 32 },
  { key: 'where', label: 'Where', max: 32 },
];

const HEADER = 72;

const scrollSoftly = (top) =>
  window.scrollBy({
    top,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });

function FormatIcon({ id }) {
  const { w, h } = FORMATS[id];
  const scale = 16 / Math.max(w, h);
  return (
    <span
      aria-hidden="true"
      className="border-2 border-current"
      style={{ width: w * scale, height: h * scale }}
    />
  );
}

export default function Hero({ design, onChange, onEnquire }) {
  const [format, setFormat] = useState('poster');
  const touched = useRef(false);
  const fontVersion = useFontVersion();
  const section = useRef(null);
  const anchor = useRef(null);
  const quiet = useRef(null);
  const form = useRef(null);
  const { canvas, scene, enabled, ready } = use3D(loadScene, () => ({
    section: section.current,
    anchor: anchor.current,
    quiet: quiet.current,
    design,
    format,
  }));

  useEffect(() => {
    if (ready) scene.current?.setDesign(design);
  }, [ready, scene, design]);

  useEffect(() => {
    if (ready) scene.current?.setFormat(format);
  }, [ready, scene, format]);

  // Show the idea once: the poster becomes the website a moment after the page
  // is ready. Anything the visitor does first cancels it.
  useEffect(() => {
    if (fontVersion === 0 || touched.current || (enabled && !ready)) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => {
      const held = anchor.current.dataset.dragging;
      if (!touched.current && !held) setFormat('site');
      touched.current = true;
    }, enabled ? 2600 : 1500);
    return () => clearTimeout(timer);
  }, [fontVersion, enabled, ready]);

  // A phone's keyboard covers half of the screen. Once it is open, move the field to
  // just above it, so that the design shows above the field while it changes.
  const timer = useRef(0);
  const aboveKeyboard = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const view = window.visualViewport;
      const field = document.activeElement;
      const open = view && view.height < document.documentElement.clientHeight - 120;
      if (!open || view.scale > 1.1 || !form.current?.contains(field)) return;
      const below = view.offsetTop + view.height - 12 - field.getBoundingClientRect().bottom;
      const hidden = HEADER + 8 - anchor.current.getBoundingClientRect().top;
      const by = below < 0 ? below : Math.min(below, Math.max(0, hidden));
      if (Math.abs(by) > 8) scrollSoftly(-by);
    }, 300);
  };

  useEffect(() => {
    const view = window.visualViewport;
    view?.addEventListener('resize', aboveKeyboard);
    return () => {
      clearTimeout(timer.current);
      view?.removeEventListener('resize', aboveKeyboard);
    };
  }, []);

  // Done typing: bring the design back if it has gone off the screen.
  const showDesign = () => {
    const { top } = anchor.current.getBoundingClientRect();
    if (top < HEADER) scrollSoftly(top - HEADER - 68); // with the buttons above it
  };

  const edit = (change) => {
    touched.current = true;
    onChange((current) => ({ ...current, ...change }));
  };

  // A sample brings its own words and colours, but never replaces anything the
  // visitor has already typed or chosen.
  const typed = useRef({});
  const [ownInk, setOwnInk] = useState(false);

  const type = (key, value) => {
    typed.current[key] = value.trim() !== '';
    edit({ [key]: value });
  };

  const pickSample = (sample) => {
    const words = FIELDS.filter(({ key }) => !typed.current[key]);
    edit({
      art: sample.id,
      ...Object.fromEntries(words.map(({ key }) => [key, sample[key]])),
      ...(ownInk ? null : { ink: sample.ink }),
    });
  };

  // Only what the visitor typed goes into the message. The date and the town of a
  // sample are not theirs.
  const askForThis = () => {
    const own = (key) => (typed.current[key] ? design[key].trim() : '');
    const title = own('title');
    const details = [own('when'), own('where')].filter(Boolean).join(', ');
    onEnquire({
      source: 'design',
      note: `I tried the design tool on your site and would like something like the "${sampleById(design.art).name}" sample${title && ` for "${title}"`}${details && ` (${details})`}. Colours: ${inkById(design.ink).name.toLowerCase()}.`,
    });
  };

  return (
    <section
      ref={section}
      id="top"
      className="room relative isolate overflow-clip"
      style={roomStyle(design.ink)}
    >
      {enabled && (
        <canvas
          ref={canvas}
          aria-hidden="true"
          className={`absolute inset-0 -z-10 h-full w-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
        />
      )}
      <div className="shell grid gap-x-16 gap-y-12 pb-16 pt-11 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:items-center lg:pb-16 lg:pt-8">
        <div ref={quiet} className="room-words">
          <HeroWords />
        </div>

        <div className="tool min-w-0">
          <div className="studio">
            <div role="group" aria-label="Show this design as" className="flex flex-wrap justify-center">
              {HERO_FORMATS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={format === id}
                  onClick={() => {
                    touched.current = true;
                    setFormat(id);
                  }}
                  className={`choice max-[359px]:!gap-1.5 max-[359px]:!px-2.5 ${format === id ? 'bg-[var(--room-text)] text-[var(--room-deep)]' : 'hover:bg-[var(--room-deep)]'}`}
                >
                  <FormatIcon id={id} />
                  {FORMATS[id].label}
                </button>
              ))}
            </div>

            <div
              ref={anchor}
              // Not when a finger only scrolled over it: the browser cancels that touch.
              onPointerUp={() => {
                touched.current = true;
              }}
              className={enabled ? 'turnable' : ''}
              {...(ready && {
                role: 'img',
                'aria-label': `${FORMATS[format].label} design for ${design.title.trim() || 'your event'}, in 3D`,
              })}
            >
              <div
                aria-hidden={ready}
                className={`transition-opacity duration-300 ${ready ? 'pointer-events-none opacity-0' : ''}`}
              >
                <LivePiece design={design} format={format} covered={ready} />
              </div>
            </div>

            <fieldset className="samples">
              <legend className="sr-only">Start from a sample</legend>
              {SAMPLES.map((sample) => (
                <label key={sample.id} title={sample.name} className="sample">
                  <input
                    type="radio"
                    name="sample"
                    autoComplete="off"
                    checked={design.art === sample.id}
                    onChange={() => pickSample(sample)}
                  />
                  <span className="sr-only">{sample.name}</span>
                  <span className="sample-picture">
                    <Thumb
                      kind={sample.id}
                      seed={sample.title.toLowerCase()}
                      ink={inkById(ownInk ? design.ink : sample.ink)}
                    />
                  </span>
                </label>
              ))}
            </fieldset>
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-x-6">
              <h2 className="subheading">Now try it with yours</h2>
              {/* Takes its place from the start, so nothing moves when the 3D is ready. */}
              {enabled && (
                <button
                  type="button"
                  onClick={() => {
                    touched.current = true;
                    scene.current?.turn();
                  }}
                  className={`link inline-flex min-h-[2.75rem] items-center gap-2 ${ready ? '' : 'invisible'}`}
                >
                  <RotateCw aria-hidden="true" className="h-5 w-5" />
                  Drag it, or spin it
                </button>
              )}
            </div>
            <div
              ref={form}
              onFocus={aboveKeyboard}
              className="grid grid-cols-[1.4fr_1fr] gap-3 max-[359px]:grid-cols-1 sm:mt-3 sm:grid-cols-[1.4fr_1.25fr_1fr] lg:max-xl:grid-cols-[1fr_min(10.5rem,40%)_min(6.5rem,25%)] lg:max-xl:gap-2"
            >
              {FIELDS.map(({ key, label, max }) => (
                <label
                  key={key}
                  className="block font-medium leading-tight max-sm:first:col-span-full"
                >
                  <span className="mb-1.5 block">{label}</span>
                  <input
                    className="field !border-[var(--room-text)] lg:max-xl:px-2"
                    type="text"
                    autoComplete="off"
                    lang={/[\u0B80-\u0BFF]/.test(design[key]) ? 'ta' : undefined}
                    maxLength={max}
                    value={design[key]}
                    enterKeyHint="done"
                    onFocus={(event) => event.target.select()}
                    onKeyDown={(event) => {
                      if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
                      event.target.blur(); // puts a phone's keyboard away
                      showDesign();
                    }}
                    onChange={(event) => type(key, event.target.value)}
                  />
                </label>
              ))}
            </div>

            <div className="tool-colours flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-5">
              <fieldset className="flex min-w-0 flex-wrap items-center min-[400px]:gap-1">
                <legend className="sr-only">Colours</legend>
                {INKS.map((ink) => (
                  <label
                    key={ink.id}
                    title={ink.name}
                    className="relative grid h-11 w-11 cursor-pointer place-items-center max-[359px]:w-10"
                  >
                    <input
                      type="radio"
                      name="ink"
                      autoComplete="off"
                      className="peer absolute inset-0 cursor-pointer opacity-0"
                      checked={design.ink === ink.id}
                      onChange={() => {
                        setOwnInk(true);
                        edit({ ink: ink.id });
                      }}
                    />
                    <span className="sr-only">{ink.name}</span>
                    <span
                      aria-hidden="true"
                      className="ink h-8 w-8 rounded-full border-2 border-current outline outline-0 outline-offset-[3px] outline-current peer-checked:outline-[3px] peer-focus-visible:outline-[3px] peer-focus-visible:shadow-[0_0_0_3px_#fff] peer-focus-visible:outline-black"
                      style={{
                        background: `linear-gradient(135deg, ${ink.bg} 50%, ${ink.art.strong} 50%)`,
                      }}
                    />
                  </label>
                ))}
              </fieldset>

              <button
                type="button"
                onClick={askForThis}
                className="link ml-auto inline-flex min-h-[2.75rem] items-center gap-2"
              >
                Ask us to make this
                <ArrowDown aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
