import { useCallback, useRef, useState } from 'react';
import Boundary from './Boundary';
import LogoBuild from './LogoBuild';
import { useCan3D } from '../lib/use3D';

const STEPS = [
  {
    title: 'Scope and quote',
    description:
      'A quick call or WhatsApp chat to agree what you need, when you need it and the fixed price.',
    pay: ['40%', 'in advance'],
  },
  {
    title: 'Design and preview',
    description: 'You see poster concepts and page layouts early, while changes are easy.',
    pay: ['30%', 'at preview'],
  },
  {
    title: 'Build and refine',
    description:
      'We build the site, finish the posters and test everything. Two rounds of changes are included.',
  },
  {
    title: 'Launch and handover',
    description:
      'Your site goes live, you get every poster and social file, and we stay on hand for support.',
    pay: ['30%', 'at handover'],
  },
];

export default function Process() {
  const steps = useRef(null);
  const can3D = useCan3D();
  const [reached, setReached] = useState(0);
  const reachAll = useCallback(() => setReached(Infinity), []);

  return (
    <section id="process" className="on-dark bg-black py-20 text-white lg:py-28 [&_:is(h2,h3)]:[overflow-wrap:break-word]">
      <div className="shell flex flex-col gap-x-16 gap-y-10 lg:grid lg:grid-cols-[1.2fr_1.6fr]">
        <div className="contents lg:sticky lg:top-28 lg:block lg:self-start">
          <div>
            <h2 className="heading">From first chat to&nbsp;launch</h2>
            <p className="mt-5 max-w-[26rem] text-xl leading-snug text-blush-deep">
              Four steps. You pay 40% in advance and the rest as the work gets done.
            </p>
          </div>
          <Boundary onFail={reachAll}>
            <LogoBuild steps={steps} onReach={setReached} />
          </Boundary>
        </div>

        <ol ref={steps} className={can3D ? 'space-y-16 lg:space-y-44 lg:py-24' : 'space-y-12 lg:space-y-16'}>
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid grid-cols-[3rem_1fr] gap-x-4 gap-y-4 sm:grid-cols-[4.5rem_1fr_auto] sm:gap-x-6"
            >
              <span
                aria-hidden="true"
                className={`font-display text-[4rem] font-black leading-[0.8] transition-colors duration-300 sm:text-[5.5rem] ${
                  !can3D || index < reached ? 'text-red' : 'text-[#4a0613]'
                }`}
                style={{ fontStretch: '50%' }}
              >
                {index + 1}
              </span>
              <div>
                <h3 className="subheading">{step.title}</h3>
                <p className="mt-2 max-w-[34rem] text-lg leading-snug text-blush-deep">
                  {step.description}
                </p>
              </div>
              {step.pay && (
                <p className="col-start-2 flex items-baseline gap-2 leading-tight sm:col-start-3 sm:block sm:w-28 sm:text-right">
                  <span className="subheading block">{step.pay[0]}</span>
                  <span className="text-blush-deep">{step.pay[1]}</span>
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
