import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { roomStyle } from '../lib/design';
import { use3D } from '../lib/use3D';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const loadScene = () => import('../three/sizesScene').then((module) => module.createSizesScene);

const PRESS = window.matchMedia('(hover: none)').matches ? 'Tap' : 'Click';

const STOPS = [
  {
    name: 'Posters',
    text: 'For walls, shop windows and notice boards. You get files ready for print and for web.',
    tip: `${PRESS} a poster to give it a flick`,
  },
  {
    name: 'Standees',
    text: 'For the entrance and the stage. We can add a QR code that opens your website.',
    tip: `${PRESS} it to spin it`,
  },
  {
    name: 'Websites',
    text: 'From a one-page site to a full web app, in the same letters and colours.',
    tip: `${PRESS} to close and open it`,
  },
  {
    name: 'Phones',
    text: 'The same site fits every phone. Beside it is a story for Instagram or WhatsApp.',
    tip: `${PRESS} a phone to spin it`,
  },
  {
    name: 'Carousels',
    text: 'Instagram posts people can swipe through, cut from the same artwork.',
    tip: `${PRESS} a card to bring it forward`,
  },
  {
    name: 'All of it',
    text: 'Drawn once, by the same two people, so every piece matches.',
    tip: `${PRESS} anything to go back to it`,
  },
];

export default function SizesTour({ design, onFail }) {
  const track = useRef(null);
  const [stop, setStop] = useState(0);

  const goTo = (index) => {
    const el = track.current;
    const view = el.firstElementChild;
    const header = parseFloat(getComputedStyle(view).top);
    const room = el.offsetHeight - view.offsetHeight;
    const start = window.scrollY + el.getBoundingClientRect().top - header;
    // While the view is held in place only the camera has to travel.
    const held = Math.abs(view.getBoundingClientRect().top - header) < 2;
    window.scrollTo({
      top: start + (index / (STOPS.length - 1)) * room,
      behavior: held ? 'instant' : 'smooth',
    });
  };

  const { canvas, scene, enabled, ready } = use3D(loadScene, () => ({
    design,
    onPick: goTo,
  }));

  useLayoutEffect(() => {
    if (!enabled) onFail();
  }, [enabled, onFail]);

  useEffect(() => {
    if (ready) scene.current?.setDesign(design);
  }, [ready, scene, design]);

  useGSAP(
    () => {
      if (!ready) return undefined;
      const header = 72;
      let walked = 0;
      let arrived = 0;
      const show = () => {
        scene.current?.setProgress(walked, arrived);
        setStop(Math.round(walked * (STOPS.length - 1)));
      };
      const walk = ({ progress }) => {
        walked = progress;
        show();
      };
      const arrive = ({ progress }) => {
        arrived = progress;
        show();
      };
      const way = ScrollTrigger.create({
        trigger: track.current,
        start: `top ${header}`,
        end: 'bottom bottom',
        onUpdate: walk,
        onRefresh: walk,
      });
      ScrollTrigger.create({
        trigger: track.current,
        start: 'top 70%',
        end: `top ${header}`,
        onUpdate: arrive,
        onRefresh: arrive,
      });

      // Turning a phone or resizing a window changes the length of the tour. So note where
      // the visitor is each time the page comes to rest, and go back there afterwards.
      const sizeNow = () => `${window.innerWidth} ${track.current.offsetHeight}`;
      let size = sizeNow();
      let place = null;
      let timer = 0;
      const note = () => {
        // The browser moves the page as well while the size changes. That is no new place.
        if (sizeNow() !== size) return;
        const middle = window.innerHeight / 2;
        let seen = document.elementFromPoint(window.innerWidth / 2, middle);
        // Between two texts that is a block with the tour in it, which says too little.
        if (seen?.contains(track.current)) seen = track.current.nextElementSibling;
        const box = seen?.getBoundingClientRect();
        place = {
          done: (window.scrollY - way.start) / (way.end - way.start),
          seen,
          part: box ? (middle - box.top) / Math.max(1, box.height) : 0,
        };
      };
      const onScroll = () => {
        clearTimeout(timer);
        timer = setTimeout(note, 120);
      };
      const goBack = () => {
        const changed = sizeNow() !== size;
        size = sizeNow();
        if (changed && place?.done > 0 && place.done < 1) {
          // In the tour: back to the same stop.
          const top = way.start + place.done * (way.end - way.start);
          window.scrollTo({ top, behavior: 'instant' });
        } else if (changed && place?.done >= 1 && place.seen?.isConnected) {
          // Below it: back to what was in the middle, unless the browser kept it in view.
          const box = place.seen.getBoundingClientRect();
          const at = box.top + place.part * box.height;
          if (at < header || at > window.innerHeight) {
            window.scrollBy({ top: at - window.innerHeight / 2, behavior: 'instant' });
          }
        }
        note();
      };
      note();
      window.addEventListener('scroll', onScroll, { passive: true });
      ScrollTrigger.addEventListener('refresh', goBack);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('scroll', onScroll);
        ScrollTrigger.removeEventListener('refresh', goBack);
      };
    },
    { dependencies: [ready], scope: track, revertOnUpdate: true },
  );

  return (
    <div ref={track} className="tour mt-12 lg:mt-16" style={roomStyle(design.ink)}>
      <div className="tour-view on-dark">
        <canvas
          ref={canvas}
          role="img"
          aria-label="A 3D set showing your design as posters, a standee, a laptop, phones and Instagram cards"
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
        />

        <div className="shell tour-words">
          <div className="tour-captions">
            {STOPS.map(({ name, text, tip }, index) => (
              <div
                key={name}
                data-active={index === stop}
                className="tour-caption"
              >
                <h3 className="heading">{name}</h3>
                <p className="mt-3 text-lg leading-snug lg:text-xl">{text}</p>
                {/* About the picture, which a screen reader can't use. */}
                <p aria-hidden="true" className="mt-2 font-semibold text-[var(--room-pale)]">
                  {tip}
                </p>
              </div>
            ))}
          </div>

          <div
            role="group"
            aria-label="Go to"
            className="pointer-events-auto mt-4 flex gap-1.5 lg:gap-2"
          >
            {STOPS.map(({ name }, index) => (
              <button
                key={name}
                type="button"
                aria-current={index === stop ? 'step' : undefined}
                onClick={() => goTo(index)}
                className="group flex min-h-[2.75rem] flex-1 flex-col justify-end gap-1.5 text-left font-semibold leading-none"
              >
                <span className="sr-only lg:not-sr-only">{name}</span>
                <span
                  className={`h-1.5 w-full transition-colors duration-200 ${
                    index <= stop ? 'bg-white' : 'bg-white/40 group-hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
