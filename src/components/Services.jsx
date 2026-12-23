import { useCallback, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Piece } from './piece/Piece';
import Boundary from './Boundary';
import SizesTour from './SizesTour';
import { FORMATS } from '../lib/design';
import { useCan3D } from '../lib/use3D';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// `share` is how wide each piece hangs relative to the others.
const WALL = [
  { format: 'standee', name: 'Standee', use: 'At the entrance', share: 13 },
  { format: 'poster', name: 'Poster', use: 'On walls and notice boards', share: 20 },
  { format: 'post', name: 'Instagram post', use: 'In the feed', share: 15 },
  { format: 'site', name: 'Website', use: 'On a laptop', share: 31 },
  { format: 'phone', name: 'Website', use: 'On a phone', share: 10.5 },
  { format: 'story', name: 'Story', use: 'On Instagram', share: 11.5 },
];

const LISTS = [
  {
    title: 'Posters and visuals',
    stretch: '58%',
    size: 'clamp(3.25rem, 2rem + 4.6vw, 6rem)',
    items: [
      'Event and symposium posters',
      'Instagram carousels and stories',
      'Brand flyers and QR standees',
      'Launch packs that match your website',
      'Files ready for print (CMYK) and for web',
    ],
  },
  {
    title: 'Websites and web apps',
    stretch: '150%',
    size: 'clamp(1.5rem, 0.9rem + 2.1vw, 2.75rem)',
    items: [
      'One-page sites and business websites',
      'Sites you can edit yourself, with an admin panel',
      'Web apps with login, bookings and a database',
      'WhatsApp and Google Maps built in, and online payments if you need them',
      'Fast on phones, with free hosting',
    ],
  },
];

// The flat version, for reduced motion and devices without 3D.
function FlatWall({ design }) {
  const wall = useRef(null);

  // One scroll moment: the formats start as a single stack and spread out.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          const items = gsap.utils.toArray('li', wall.current);
          const centre = () => wall.current.offsetWidth / 2;
          const timeline = gsap.timeline({
            defaults: { ease: 'power2.out', duration: 1 },
            scrollTrigger: {
              trigger: wall.current,
              start: 'top 92%',
              end: 'top 38%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });
          items.forEach((item, index) => {
            timeline.from(
              item,
              {
                x: () => centre() - (item.offsetLeft + item.offsetWidth / 2),
                rotation: (index - 2.5) * 4,
              },
              0,
            );
          });
          timeline.from('[data-caption]', { autoAlpha: 0, duration: 0.3 }, 0.7);
        },
      );
    },
    { scope: wall },
  );

  return (
    <ul
      ref={wall}
      tabIndex={0}
      aria-label="The design in six formats"
      className="wall -mx-5 mt-12 px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-16 lg:px-0"
    >
      {WALL.map(({ format, name, use, share }) => (
        <li
          key={format}
          style={{
            '--ratio': FORMATS[format].w / FORMATS[format].h,
            '--share': share,
          }}
        >
          <div className="shadow-[0_18px_36px_rgb(74_6_19/0.18)]">
            <Piece design={design} format={format} />
          </div>
          <p data-caption className="mt-4 leading-snug lg:h-[4.5rem]">
            <strong className="block font-bold">{name}</strong>
            <span className="text-soft">{use}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function Services({ design }) {
  const can3D = useCan3D();
  const [broken, setBroken] = useState(false);
  const flatten = useCallback(() => setBroken(true), []);
  const flat = broken || !can3D;

  return (
    <section id="services" className="overflow-clip bg-blush py-20 lg:py-28">
      <div className="shell">
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <h2 className="heading">One design, every&nbsp;size</h2>
          <p className="max-w-[36rem] text-xl leading-snug">
            This is the design from the top of the page. We draw it once, then fit
            it to every place people will see it.
          </p>
        </div>

        {flat && <FlatWall design={design} />}
      </div>

      {!flat && (
        <Boundary onFail={flatten}>
          <SizesTour design={design} onFail={flatten} />
        </Boundary>
      )}

      <div className="shell">
        <div
          id="what-we-make"
          className="mt-20 grid gap-x-16 gap-y-14 lg:mt-24 lg:grid-cols-[1fr_1.55fr]"
        >
          {LISTS.map((list) => (
            <div key={list.title} className="flex flex-col justify-end">
              <h3
                className="font-display font-extrabold leading-[0.95] text-red"
                style={{ fontStretch: list.stretch, fontSize: list.size }}
              >
                {list.title}
              </h3>
              <ul className="mt-6 space-y-2.5 text-lg leading-snug">
                {list.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
