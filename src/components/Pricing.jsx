import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Check } from 'lucide-react';
import {
  PRICING_GROUPS,
  PRICING_PLANS,
  extrasFor,
  packageLabel,
} from '../data/pricing';

const ALL_PLANS = PRICING_GROUPS.flatMap((group) => PRICING_PLANS[group.id]);

// A line may end with the slash in a name, but not start with it.
const holdSlash = (name) => name.replace(' /', '\u00a0/');

function PlanDetail({ plan, extras, onToggleExtra, onAsk }) {
  return (
    <div className="bg-white p-6 sm:p-8">
      <h3 className="subheading">{holdSlash(plan.name)}</h3>
      <p className="mt-2 text-soft">{plan.description}</p>
      <ul className="mt-6 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 leading-snug">
            <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red" strokeWidth={3} />
            {feature}
          </li>
        ))}
      </ul>

      {!plan.noExtras && (
        <fieldset className="mt-8">
          <legend className="mb-1 font-bold">Add extras</legend>
          {extrasFor(plan).map((extra) => (
            <label
              key={extra.name}
              className="-mx-2 flex min-h-[2.75rem] cursor-pointer items-start gap-3 px-2 py-2.5 leading-snug hover:bg-blush"
            >
              <input
                type="checkbox"
                autoComplete="off"
                className="mt-0.5 h-5 w-5 shrink-0"
                checked={extras.includes(extra.name)}
                onChange={() => onToggleExtra(extra.name)}
              />
              <span className="flex flex-1 flex-wrap gap-x-3 max-sm:flex-col">
                <span className="sm:flex-1">{extra.name}</span>
                <span className="tabular-nums text-soft sm:ml-auto sm:whitespace-nowrap">
                  {extra.price}
                </span>
                {extra.note && <span className="w-full text-soft">{extra.note}</span>}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      <button type="button" onClick={onAsk} className="btn btn-red mt-8 w-full">
        Ask for this package
      </button>
    </div>
  );
}

export default function Pricing({ onEnquire }) {
  const [selectedId, setSelectedId] = useState('growth-business-bundle');
  const [extras, setExtras] = useState([]);
  const selected = ALL_PLANS.find((plan) => plan.id === selectedId);
  const offered = extrasFor(selected).map((extra) => extra.name);
  const wanted = extras.filter((name) => offered.includes(name));

  // On phones the details open under the row. Closing a longer one above would
  // push the tapped row off screen, so hold it exactly where it was.
  const select = (id, row) => {
    const before = row.getBoundingClientRect().top;
    flushSync(() => setSelectedId(id));
    const shift = row.getBoundingClientRect().top - before;
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
  };

  const detail = (
    <PlanDetail
      plan={selected}
      extras={extras}
      onToggleExtra={(name) =>
        setExtras((current) =>
          current.includes(name)
            ? current.filter((item) => item !== name)
            : [...current, name],
        )
      }
      onAsk={() =>
        onEnquire({
          package: packageLabel(selected),
          source: 'extras',
          note: wanted.length > 0 ? `Extras I'd like: ${wanted.join(', ')}.` : '',
        })
      }
    />
  );

  return (
    <section id="pricing" className="bg-blush py-20 lg:py-28">
      <div className="shell">
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <h2 className="heading">Clear prices, no surprises</h2>
          <p className="max-w-[36rem] text-xl leading-snug">
            Pick the closest fit to see what&apos;s included. Each price is a range.
            We agree one fixed price with you before any work starts.
          </p>
        </div>

        <div className="mt-12 grid gap-x-12 gap-y-10 lg:mt-16 lg:grid-cols-[1.45fr_1fr] lg:items-start">
          <div className="space-y-10">
            {PRICING_GROUPS.map((group) => (
              <div key={group.id}>
                <h3 className="subheading mb-3">{group.label}</h3>
                <ul>
                  {PRICING_PLANS[group.id].map((plan) => {
                    const isSelected = plan.id === selectedId;
                    return (
                      <li key={plan.id} className="mb-1.5">
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={(event) => select(plan.id, event.currentTarget)}
                          className={`flex w-full flex-wrap items-center justify-between gap-x-5 px-4 py-4 text-left transition-colors duration-150 sm:px-5 ${
                            isSelected
                              ? 'bg-red text-white'
                              : 'bg-white hover:bg-blush-deep'
                          }`}
                        >
                          <span className="flex-1 leading-snug">
                            <span className="block text-lg font-bold leading-snug">
                              {holdSlash(plan.name)}
                            </span>
                            <span className={isSelected ? 'text-white' : 'text-soft'}>
                              {plan.turnaround}
                              {plan.popular && `, our ${plan.popular}`}
                            </span>
                          </span>
                          <span
                            className="whitespace-nowrap text-right font-display text-lg font-bold leading-[1.15] sm:text-2xl"
                            style={{ fontStretch: '76%' }}
                          >
                            {plan.price.replace('+', '')}
                            {/* The plus of the display font is as small as a dot. */}
                            {plan.price.endsWith('+') && <span className="font-sans">+</span>}
                          </span>
                        </button>
                        <div className="fold lg:hidden" data-open={isSelected}>
                          <div>{isSelected && detail}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div aria-live="polite" className="sticky top-24 hidden lg:block">
            {detail}
          </div>
        </div>
      </div>
    </section>
  );
}
