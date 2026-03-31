/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SectionShowreel } from '../../../types/portfolio';
import { ArrowRight, Play } from 'lucide-react';

interface ShowreelProps {
  showreel: SectionShowreel;
}

export const Showreel: React.FC<ShowreelProps> = ({ showreel }) => {
  if (!showreel.videoUrl) return null;

  return (
    <section className="py-24 bg-[var(--surface)]">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            {showreel.eyebrow && (
              <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{showreel.eyebrow}</div>
            )}
            <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{showreel.title}</h2>
            <p className="text-lg text-neutral-500 max-w-xl">{showreel.subtitle}</p>
          </div>
          {showreel.ctaLabel && (
            <a 
              href={showreel.ctaLink}
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest group"
            >
              {showreel.ctaLabel}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a>
          )}
        </div>

        <div className="relative aspect-video rounded-[2rem] overflow-hidden shadow-2xl group">
          {showreel.videoUrl.includes('youtube') || showreel.videoUrl.includes('vimeo') ? (
            <iframe 
              src={showreel.videoUrl} 
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; picture-in-picture"
            />
          ) : (
            <video 
              src={showreel.videoUrl} 
              poster={showreel.poster}
              className="w-full h-full object-cover"
              controls
            />
          )}
        </div>

        {(showreel.highlights || []).length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {(showreel.highlights || []).map((h, idx) => (
              <div key={idx} className="p-8 bg-[var(--bg)] rounded-3xl border border-[var(--border)] space-y-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--surface)] flex items-center justify-center text-[var(--accent)]">
                  <Play size={20} fill="currentColor" />
                </div>
                <h3 className="text-xl font-bold">{h.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{h.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
