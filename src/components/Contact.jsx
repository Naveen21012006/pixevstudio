import { useState, useEffect } from 'react';
import { MessageCircle, AtSign, Mail, CheckCircle2, Send } from 'lucide-react';
import { ALL_PACKAGE_OPTIONS } from '../data/pricing';

const BUDGET_RANGES = [
  'Under ₹5,000',
  '₹5,000 – ₹15,000',
  '₹15,000 – ₹35,000',
  '₹35,000+',
];

export default function Contact({ selectedPackage }) {
  const [form, setForm] = useState({
    name: '',
    contact: '',
    package: ALL_PACKAGE_OPTIONS[0],
    budget: BUDGET_RANGES[1],
    brief: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (selectedPackage) {
      setForm((prev) => ({ ...prev, package: selectedPackage }));
      setSubmitted(false);
    }
  }, [selectedPackage]);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!form.contact.trim())
      nextErrors.contact = 'Please enter an email or WhatsApp number.';
    if (!form.brief.trim() || form.brief.trim().length < 10)
      nextErrors.brief = 'Please share a short brief (at least 10 characters).';
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <section id="contact" className="border-b border-[#0A0A0A] bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 border border-[#0A0A0A] bg-[#F6F6F6] px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest text-[#0A0A0A]">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
              Bookings open for freelance &amp; events
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0A0A0A] leading-tight">
              Let&apos;s build something sharp.
            </h2>

            <p className="text-sm sm:text-base text-[#525252] leading-relaxed">
              Tell us what you&apos;re launching—whether it&apos;s a college
              symposium, local business site, or full-stack web app. We&apos;ll
              reply within 24 hours with a clear scope and timeline.
            </p>

            <div className="space-y-3 pt-2">
              <a
                href="https://wa.me/919000000000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[#0A0A0A] bg-[#F6F6F6] hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] px-5 py-3.5 text-sm font-medium transition-colors"
              >
                <span className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Chat
                </span>
                <span className="text-xs opacity-75">Fastest reply</span>
              </a>

              <a
                href="https://instagram.com/pixevstudio"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[#0A0A0A] bg-[#F6F6F6] hover:bg-[#0A0A0A] hover:text-white px-5 py-3.5 text-sm font-medium transition-colors"
              >
                <span className="flex items-center gap-3">
                  <AtSign className="w-4 h-4" />
                  Instagram (@pixevstudio)
                </span>
                <span className="text-xs opacity-75">DM us</span>
              </a>

              <a
                href="mailto:hello@pixevstudio.in"
                className="flex items-center justify-between border border-[#0A0A0A] bg-[#F6F6F6] hover:bg-[#0A0A0A] hover:text-white px-5 py-3.5 text-sm font-medium transition-colors"
              >
                <span className="flex items-center gap-3">
                  <Mail className="w-4 h-4" />
                  hello@pixevstudio.in
                </span>
                <span className="text-xs opacity-75">Email</span>
              </a>
            </div>
          </div>

          {/* Right Column: Inquiry Form */}
          <div className="lg:col-span-7 border border-[#0A0A0A] bg-[#F6F6F6] p-6 sm:p-8">
            {submitted ? (
              <div className="bg-white border border-[#0A0A0A] p-8 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#DC2626] mx-auto" />
                <h3 className="font-display text-2xl font-bold text-[#0A0A0A]">
                  Inquiry Received!
                </h3>
                <p className="text-sm text-[#525252] max-w-md mx-auto">
                  Thanks, <span className="font-medium text-[#0A0A0A]">{form.name}</span>.
                  We&apos;ve noted your interest in{' '}
                  <span className="font-medium text-[#0A0A0A]">{form.package}</span>{' '}
                  and will reach out via <span className="font-medium text-[#0A0A0A]">{form.contact}</span> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm((prev) => ({ ...prev, brief: '' }));
                  }}
                  className="inline-flex items-center justify-center border border-[#0A0A0A] bg-white hover:bg-[#0A0A0A] hover:text-white text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="block text-xs font-semibold uppercase tracking-widest text-[#0A0A0A] mb-2"
                    >
                      Name *
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your name"
                      className="w-full border border-[#0A0A0A] bg-white px-4 py-2.5 text-sm text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-contact"
                      className="block text-xs font-semibold uppercase tracking-widest text-[#0A0A0A] mb-2"
                    >
                      Email or WhatsApp Number *
                    </label>
                    <input
                      id="inquiry-contact"
                      type="text"
                      value={form.contact}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, contact: e.target.value }))
                      }
                      placeholder="+91 98765 43210 or you@domain.com"
                      className="w-full border border-[#0A0A0A] bg-white px-4 py-2.5 text-sm text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                    {errors.contact && (
                      <p className="mt-1 text-xs text-[#DC2626]">
                        {errors.contact}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="inquiry-package"
                      className="block text-xs font-semibold uppercase tracking-widest text-[#0A0A0A] mb-2"
                    >
                      Service / Package
                    </label>
                    <select
                      id="inquiry-package"
                      value={form.package}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, package: e.target.value }))
                      }
                      className="w-full border border-[#0A0A0A] bg-white px-4 py-2.5 text-sm text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    >
                      {ALL_PACKAGE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-budget"
                      className="block text-xs font-semibold uppercase tracking-widest text-[#0A0A0A] mb-2"
                    >
                      Budget Range
                    </label>
                    <select
                      id="inquiry-budget"
                      value={form.budget}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, budget: e.target.value }))
                      }
                      className="w-full border border-[#0A0A0A] bg-white px-4 py-2.5 text-sm text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    >
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-brief"
                    className="block text-xs font-semibold uppercase tracking-widest text-[#0A0A0A] mb-2"
                  >
                    Short Project Brief *
                  </label>
                  <textarea
                    id="inquiry-brief"
                    rows={4}
                    value={form.brief}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, brief: e.target.value }))
                    }
                    placeholder="Tell us about your website, event, or poster requirements and target launch date..."
                    className="w-full border border-[#0A0A0A] bg-white px-4 py-2.5 text-sm text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                  />
                  {errors.brief && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.brief}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-medium text-sm px-7 py-3.5 transition-colors"
                >
                  Send Inquiry
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
