/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SectionAbout } from '../../../types/portfolio';

interface AboutProps {
  about: SectionAbout;
}

export const About: React.FC<AboutProps> = ({ about }) => {
  return (
    <section id="about" className="py-32 bg-[var(--surface)] border-y border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="order-2 lg:order-1 space-y-12">
            <div className="space-y-6">
              {about.eyebrow && (
                <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{about.eyebrow}</div>
              )}
              <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{about.title}</h2>
            </div>
            <p className="text-xl text-neutral-500 leading-relaxed whitespace-pre-wrap font-medium">
              {about.content}
            </p>
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-[var(--border)]">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest opacity-40 mb-2">Location</div>
                <div className="text-lg font-bold">San Francisco, CA</div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest opacity-40 mb-2">Experience</div>
                <div className="text-lg font-bold">10+ Years</div>
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <div className="aspect-[4/5] rounded-[3rem] overflow-hidden bg-neutral-200 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-700">
              {about.image && (
                <img src={about.image} alt="About" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
