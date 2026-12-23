import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock } from 'lucide-react';
import { PRICING_TABS, PRICING_PLANS, ADD_ONS } from '../data/pricing';

export default function Pricing({ onChoosePlan }) {
  const [activeTab, setActiveTab] = useState('bundles');
  const plans = PRICING_PLANS[activeTab];

  return (
    <section id="pricing" className="border-b border-[#0A0A0A] bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] mb-2">
              Transparent Pricing (INR)
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A]">
              Fixed-Scope Packages. Zero Surprises.
            </h2>
          </div>

          {/* Pill Toggle */}
          <div
            role="tablist"
            aria-label="Pricing categories"
            className="inline-flex bg-[#F6F6F6] border border-[#0A0A0A] p-1 rounded-full self-start md:self-auto"
          >
            {PRICING_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#0A0A0A] hover:text-[#DC2626]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pricing-tab-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-[#DC2626] rounded-full"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`relative flex flex-col justify-between p-6 border bg-white ${
                plan.popular
                  ? 'border-2 border-[#DC2626]'
                  : 'border-[#0A0A0A]'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-6 bg-[#DC2626] text-white text-[11px] font-semibold uppercase tracking-widest px-3 py-0.5">
                  Most Popular
                </span>
              )}

              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#525252] mb-2">
                  <Clock className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>{plan.turnaround}</span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#0A0A0A] mb-2">
                  {plan.name}
                </h3>

                <div className="font-display text-2xl font-bold text-[#0A0A0A] mb-2">
                  {plan.price}
                </div>

                <p className="text-xs text-[#525252] leading-relaxed mb-5">
                  {plan.description}
                </p>

                <ul className="space-y-2.5 border-t border-[#E5E5E5] pt-4 mb-6">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#0A0A0A]"
                    >
                      <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onChoosePlan(`${plan.name} (${plan.price})`)}
                className={`w-full py-2.5 px-4 text-sm font-medium transition-colors border ${
                  plan.popular
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white border-[#DC2626]'
                    : 'bg-[#0A0A0A] hover:bg-[#DC2626] text-white border-[#0A0A0A] hover:border-[#DC2626]'
                }`}
              >
                Choose Plan
              </button>
            </motion.div>
          ))}
        </div>

        {/* Optional Add-Ons Row */}
        <div className="mt-10 border border-[#0A0A0A] bg-[#F6F6F6] p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0A0A0A] mb-4">
            Optional Add-Ons
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ADD_ONS.map((addon) => (
              <div
                key={addon.name}
                className="bg-white border border-[#E5E5E5] px-4 py-3 flex items-center justify-between gap-2"
              >
                <span className="text-xs sm:text-sm font-medium text-[#0A0A0A]">
                  {addon.name}
                </span>
                <span className="text-xs font-display font-bold text-[#DC2626] shrink-0">
                  {addon.price}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Footnote */}
        <p className="mt-6 text-xs sm:text-sm text-[#525252] leading-relaxed max-w-4xl">
          Prices exclude custom domain registration (~₹500–₹1,500/yr), paid
          directly by the client if needed. Free Vercel subdomains are included
          at ₹0. Standard terms: 40% advance / 30% preview / 30% handover, with 2
          revision rounds included per project.
        </p>
      </div>
    </section>
  );
}
