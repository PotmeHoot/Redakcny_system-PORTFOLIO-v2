/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SectionPricing } from '../../../types/portfolio';
import { Check } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface PricingProps {
  pricing: SectionPricing;
}

export const Pricing: React.FC<PricingProps> = ({ pricing }) => {
  if (!(pricing.plans || []).length) return null;

  return (
    <section id="pricing" className="py-32">
      <div className="max-w-7xl mx-auto px-6 space-y-24">
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          {pricing.eyebrow && (
            <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{pricing.eyebrow}</div>
          )}
          <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{pricing.title}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {(pricing.plans || []).map((plan, idx) => (
            <div 
              key={idx} 
              className={cn(
                "p-10 rounded-[3rem] border flex flex-col gap-8 transition-all",
                plan.featured 
                  ? "bg-black text-white border-black shadow-2xl scale-105 z-10" 
                  : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)]"
              )}
            >
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-widest opacity-60">{plan.name}</div>
                <div className="text-5xl font-black">{plan.price}</div>
              </div>
              <ul className="space-y-4 flex-1">
                {(plan.features || []).map((feature, fidx) => (
                  <li key={fidx} className="flex items-center gap-3 text-sm font-medium">
                    <div className={cn("w-5 h-5 rounded-full flex items-center justify-center", plan.featured ? "bg-white/10" : "bg-black/5")}>
                      <Check size={12} />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>
              <button className={cn(
                "w-full py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all",
                plan.featured ? "bg-white text-black" : "bg-black text-white"
              )}>
                {plan.ctaLabel || 'Get Started'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
