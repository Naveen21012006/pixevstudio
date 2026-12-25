import { useState } from 'react';
import { Plus } from 'lucide-react';

const QUESTIONS = [
  {
    q: 'Do I have to pay for hosting?',
    a: "Not for a website. We put it online for you, with free hosting and a free web address. A web app with a database can have a monthly cost, which we agree with you before any work starts. If you'd like your own domain name, it costs about ₹500 to ₹1,500 a year and you pay the provider directly. We can set it up for ₹500 to ₹1,000.",
  },
  {
    q: 'How long will it take?',
    a: 'Posters alone take 2 to 3 days. A one-page site takes 2 to 4 days, or 3 to 5 with posters. A business website takes 5 to 8 days, or 7 to 10 with posters. A site with an admin panel takes 1.5 to 2.5 weeks, and a web app 2 to 4 weeks.',
  },
  {
    q: 'Can I ask for changes?',
    a: 'Yes. Two rounds of changes are included in every project.',
  },
  {
    q: 'Which files do I get with a poster pack?',
    a: 'High-resolution PNG and PDF files in print and social sizes, plus the source files.',
  },
  {
    q: 'Can I update the website myself?',
    a: 'Yes, with the "Dynamic Site + Admin / CMS" package or a web app. You get an admin panel or a dashboard where you make the changes yourself.',
  },
];

export default function Questions() {
  const [open, setOpen] = useState(0);
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="shell grid gap-x-16 gap-y-10 lg:grid-cols-[1.2fr_1.6fr]">
        <h2 className="heading">Good to&nbsp;know</h2>
        <div>
          {QUESTIONS.map(({ q, a }, index) => {
            const isOpen = open === index;
            return (
              <div key={q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`answer-${index}`}
                    onClick={() => setOpen(isOpen ? -1 : index)}
                    className="subheading flex w-full items-center justify-between gap-6 py-4 text-left hover:text-red-deep"
                  >
                    {q}
                    <Plus
                      aria-hidden="true"
                      strokeWidth={2.5}
                      className={`h-7 w-7 shrink-0 text-red transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}
                    />
                  </button>
                </h3>
                <div id={`answer-${index}`} className="fold" data-open={isOpen}>
                  <div>
                    <p className="max-w-[60ch] pb-6 text-lg text-soft">{a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
