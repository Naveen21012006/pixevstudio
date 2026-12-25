import { useLayoutEffect, useRef, useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { ALL_PACKAGE_OPTIONS } from '../data/pricing';
import { STUDIO, emailUrl, instagramUrl, whatsappUrl } from '../data/studio';

const BUDGET_RANGES = [
  'Under ₹5,000',
  '₹5,000 – ₹15,000',
  '₹15,000 – ₹35,000',
  '₹35,000+',
];

const composeMessage = (enquiry) =>
  [
    `Hi Pixev Studio, I'm ${enquiry.name.trim()}.`,
    `Package: ${enquiry.package}`,
    ...(enquiry.budget ? [`Budget: ${enquiry.budget}`] : []),
    '',
    enquiry.brief.trim(),
  ].join('\n');

const validate = (enquiry) => {
  const errors = {};
  if (!enquiry.name.trim()) errors.name = 'Add your name so we know who to reply to.';
  if (enquiry.brief.trim().length < 10)
    errors.brief = 'Tell us a little more. One sentence is enough.';
  return errors;
};

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 font-medium leading-snug text-red-deep">
      {children}
    </p>
  );
}

export default function Contact({ enquiry, onChange }) {
  const [errors, setErrors] = useState({});
  const [sentTo, setSentTo] = useState(null);

  // The price list, the design tool and a project change the enquiry too, so old
  // messages are cleared here and not where somebody types.
  const [about, setAbout] = useState(enquiry);
  if (enquiry !== about) {
    setAbout(enquiry);
    setSentTo(null);
    const still = validate(enquiry);
    setErrors((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => still[key])),
    );
  }

  // The box for the brief grows with its text. Where the browser can't do that by
  // itself (see index.css), set its height here.
  const brief = useRef(null);
  useLayoutEffect(() => {
    if (CSS.supports('field-sizing', 'content')) return undefined;
    const box = brief.current;
    const fit = () => {
      box.style.height = 'auto';
      box.style.height = `${box.scrollHeight + box.offsetHeight - box.clientHeight}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [enquiry.brief]);

  const edit = (key) => (event) => {
    onChange((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const send = (channel) => {
    const nextErrors = validate(enquiry);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      document.getElementById(`enquiry-${firstError}`)?.focus();
      return;
    }
    const message = composeMessage(enquiry);
    if (channel === 'WhatsApp') {
      window.open(whatsappUrl(message), '_blank', 'noopener');
    } else {
      window.location.href = emailUrl(`Project enquiry from ${enquiry.name.trim()}`, message);
    }
    setSentTo(channel);
  };

  return (
    <section id="contact" className="on-dark bg-red py-20 text-white lg:py-28">
      <div className="shell grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <div>
          <h2 className="heading lg:max-xl:text-[6vw]">Tell us what you&apos;re launching</h2>
          <p className="mt-6 max-w-[32rem] text-xl leading-snug">
            A college symposium, a local business, a full web app. We reply within
            24 hours with a clear scope and timeline.
          </p>
          <ul className="mt-8 space-y-3 text-lg">
            <li>
              <a className="link" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp
              </a>{' '}
              for the fastest reply
            </li>
            <li>
              <a className="link" href={instagramUrl} target="_blank" rel="noopener noreferrer">
                @{STUDIO.instagram}
              </a>{' '}
              on Instagram
            </li>
            {STUDIO.email && (
              <li>
                <a className="link" href={`mailto:${STUDIO.email}`}>
                  {STUDIO.email}
                </a>
              </li>
            )}
          </ul>
        </div>

        <form
          id="enquiry-form"
          noValidate
          className="bg-white p-6 text-black [--focus:#000] sm:p-10"
          onSubmit={(event) => {
            event.preventDefault();
            send('WhatsApp');
          }}
        >
          <div className="grid gap-5">
            <div>
              <label htmlFor="enquiry-name" className="mb-1.5 block font-bold leading-tight">
                Your name
              </label>
              <input
                id="enquiry-name"
                className="field"
                type="text"
                required
                autoComplete="name"
                value={enquiry.name}
                onChange={edit('name')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'error-name' : undefined}
              />
              <FieldError id="error-name">{errors.name}</FieldError>
            </div>

            <div className="grid gap-5 sm:grid-cols-[1.5fr_1fr] lg:max-xl:grid-cols-1">
              <div>
                <label htmlFor="enquiry-package" className="mb-1.5 block font-bold leading-tight">
                  Package
                </label>
                <select
                  id="enquiry-package"
                  className="field"
                  value={enquiry.package}
                  onChange={edit('package')}
                >
                  {ALL_PACKAGE_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="enquiry-budget" className="mb-1.5 block font-bold leading-tight">
                  Budget (optional)
                </label>
                <select
                  id="enquiry-budget"
                  className="field"
                  value={enquiry.budget}
                  onChange={edit('budget')}
                >
                  <option value="">No budget yet</option>
                  {BUDGET_RANGES.map((range) => (
                    <option key={range}>{range}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="enquiry-brief" className="mb-1.5 block font-bold leading-tight">
                What do you need, and by when?
              </label>
              <textarea
                ref={brief}
                id="enquiry-brief"
                className="field"
                required
                rows={5}
                value={enquiry.brief}
                onChange={edit('brief')}
                placeholder="For example: posters and a one-page site for our college fest on 20 February"
                aria-invalid={Boolean(errors.brief)}
                aria-describedby={errors.brief ? 'error-brief' : undefined}
              />
              <FieldError id="error-brief">{errors.brief}</FieldError>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button type="submit" className="btn btn-red w-full sm:w-auto">
              <MessageCircle aria-hidden="true" className="h-5 w-5" />
              Send on WhatsApp
            </button>
            {STUDIO.email && (
              <button type="button" onClick={() => send('email')} className="btn btn-black w-full sm:w-auto">
                <Mail aria-hidden="true" className="h-5 w-5" />
                Send by email
              </button>
            )}
          </div>
          <p role="status" className="mt-4 min-h-[1.5rem] leading-snug text-soft">
            {sentTo === 'WhatsApp' &&
              'WhatsApp should now be open with your message. Press send there to reach us.'}
            {sentTo === 'email' &&
              'Your email app should now be open with your message. Press send there to reach us.'}
          </p>
        </form>
      </div>
    </section>
  );
}
