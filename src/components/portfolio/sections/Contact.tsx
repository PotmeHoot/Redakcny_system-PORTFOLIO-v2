/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SectionContact } from '../../../types/portfolio';
import { ArrowUpRight } from 'lucide-react';

interface ContactProps {
  contact: SectionContact;
}

export const Contact: React.FC<ContactProps> = ({ contact }) => {
  return (
    <section id="contact" className="py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-black text-white rounded-[4rem] p-12 lg:p-24 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--accent)] opacity-20 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-12">
              <div className="space-y-6">
                {contact.eyebrow && (
                  <div className="text-xs font-bold uppercase tracking-widest text-neutral-500">{contact.eyebrow}</div>
                )}
                <h2 className="text-6xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.85]">{contact.title}</h2>
                <p className="text-xl text-neutral-400 leading-relaxed max-w-lg">
                  {contact.description}
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <a href={`mailto:${contact.contactEmail}`} className="text-2xl lg:text-4xl font-bold hover:text-[var(--accent)] transition-colors flex items-center gap-4">
                  {contact.contactEmail}
                  <ArrowUpRight size={32} />
                </a>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] space-y-8">
              <h3 className="text-2xl font-bold">Quick Message</h3>
              <div className="space-y-4">
                <input type="text" placeholder="Name" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-white/40" />
                <input type="email" placeholder="Email" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-white/40" />
                <textarea placeholder="Message" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-white/40 min-h-[120px]" />
                <button className="w-full py-5 bg-white text-black rounded-xl font-bold uppercase tracking-widest text-xs">Send Message</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
