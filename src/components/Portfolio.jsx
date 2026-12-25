import { useState } from 'react';
import Cover from './Cover';
import { coverRatio } from '../lib/coverShapes';
import { PROJECTS, PROJECT_CATEGORIES } from '../data/projects';

// Tall and wide covers alternate so each row fills the page width.
const HANGING_ORDER = [
  'symposium-kit',
  'brand-launch-posters',
  'finemedia',
  'local-booking-portal',
  'admin-dashboard',
  'creator-portfolio',
];

const ordered = [...PROJECTS].sort(
  (a, b) => HANGING_ORDER.indexOf(a.id) - HANGING_ORDER.indexOf(b.id),
);

const lean = (event) => {
  if (event.pointerType !== 'mouse') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty('--tx', ((event.clientX - box.left) / box.width) * 2 - 1);
  el.style.setProperty('--ty', ((event.clientY - box.top) / box.height) * 2 - 1);
  el.dataset.live = '';
};

const settle = (event) => {
  const el = event.currentTarget;
  delete el.dataset.live;
  el.style.setProperty('--tx', 0);
  el.style.setProperty('--ty', 0);
};

export default function Portfolio({ onSelectProject }) {
  const [category, setCategory] = useState('All');
  const shown =
    category === 'All' ? ordered : ordered.filter((p) => p.category === category);

  return (
    <section id="work" className="bg-white py-20 lg:py-28">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h2 className="heading">Work</h2>
            <p className="mt-5 max-w-[36rem] text-xl leading-snug">
              Open a project to read the details. The ones marked as samples show what
              we can make and weren&apos;t made for a client. The drawn covers are illustrations.
            </p>
          </div>
          <div role="group" aria-label="Filter work" className="flex flex-wrap">
            {PROJECT_CATEGORIES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={category === id}
                onClick={() => setCategory(id)}
                className={`choice !px-3.5 sm:!px-4 ${category === id ? 'bg-black text-white' : 'hover:bg-blush'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <ul className="gallery mt-10 lg:mt-12">
          {shown.map((project) => (
            <li key={project.id} style={{ '--ratio': coverRatio(project) }}>
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="work group block w-full text-left"
              >
                <span className="tilt" onPointerMove={lean} onPointerLeave={settle}>
                  <Cover project={project} />
                </span>
                <span className="subheading mt-4 block underline-offset-4 group-hover:underline">
                  {project.name}
                </span>
                <span className="mt-1 block text-soft">
                  {project.sample
                    ? `Sample: ${project.what.toLowerCase()}, about ${project.days}`
                    : [
                        project.what,
                        project.days && `made in ${project.days}`,
                        project.liveUrl && 'live now',
                      ]
                        .filter(Boolean)
                        .join(', ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
