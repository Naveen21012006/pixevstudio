import { motion } from 'framer-motion';

const STEPS = [
  {
    num: '01',
    title: 'Scope & Quote',
    description:
      'Quick call or WhatsApp chat to lock deliverables, timeline, and fixed price.',
  },
  {
    num: '02',
    title: 'Design & Preview',
    description:
      'Share poster concepts and web wireframes early for feedback.',
  },
  {
    num: '03',
    title: 'Build & Refine',
    description:
      'Responsive development, integrations, testing, and 2 revision rounds.',
  },
  {
    num: '04',
    title: 'Launch & Handover',
    description:
      'Deploy live on Vercel, hand over print/social poster files, and provide support.',
  },
];

export default function Process() {
  return (
    <section id="process" className="border-b border-[#0A0A0A] bg-[#F6F6F6] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] mb-2">
            How We Work
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A]">
            From Brief to Live in 4 Clear Steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="border border-[#0A0A0A] bg-white p-6 flex flex-col"
            >
              <span className="font-display text-2xl font-bold text-[#DC2626] mb-4">
                {step.num}
              </span>
              <h3 className="font-display text-lg font-bold text-[#0A0A0A] mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-[#525252] leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
