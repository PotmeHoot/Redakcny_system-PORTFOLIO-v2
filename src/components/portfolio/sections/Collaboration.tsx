/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SectionCollaboration } from '../../../types/portfolio';

interface CollaborationProps {
  collaboration: SectionCollaboration;
}

export const Collaboration: React.FC<CollaborationProps> = ({ collaboration }) => {
  if (!(collaboration.logos || []).length) return null;

  return (
    <section className="py-32 bg-[var(--surface)] border-y border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center space-y-4">
          {collaboration.eyebrow && (
            <div className="text-xs font-bold uppercase tracking-widest opacity-40">{collaboration.eyebrow}</div>
          )}
          <h2 className="text-2xl font-bold uppercase tracking-tighter">{collaboration.title}</h2>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-12 lg:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all">
          {(collaboration.logos || []).map((logo, idx) => (
            <img key={idx} src={logo} alt="Partner" className="h-8 w-auto object-contain" referrerPolicy="no-referrer" />
          ))}
        </div>
      </div>
    </section>
  );
};
