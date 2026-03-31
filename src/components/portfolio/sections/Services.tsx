/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SectionServices } from '../../../types/portfolio';
import { Wrench } from 'lucide-react';

interface ServicesProps {
  services: SectionServices;
}

export const Services: React.FC<ServicesProps> = ({ services }) => {
  if (!(services.items || []).length) return null;

  return (
    <section id="services" className="py-32 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-6 space-y-24">
        <div className="max-w-3xl space-y-6">
          {services.eyebrow && (
            <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{services.eyebrow}</div>
          )}
          <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{services.title}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(services.items || []).map((service, idx) => (
            <div key={idx} className="p-10 bg-[var(--surface)] rounded-[2.5rem] space-y-6 border border-[var(--border)] hover:border-[var(--accent)] transition-all group">
              <div className="w-14 h-14 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center group-hover:scale-110 transition-transform">
                {service.icon ? (
                  <img src={service.icon} alt={service.title} className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                ) : (
                  <Wrench size={24} className="text-[var(--accent)]" />
                )}
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl font-bold">{service.title}</h3>
                <p className="text-neutral-500 leading-relaxed">{service.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
