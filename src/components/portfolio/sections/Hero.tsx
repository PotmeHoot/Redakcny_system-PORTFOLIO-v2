/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { SectionHero } from '../../../types/portfolio';

interface HeroProps {
  hero: SectionHero;
}

export const Hero: React.FC<HeroProps> = ({ hero }) => {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {hero.backgroundImage && (
        <div className="absolute inset-0 z-0">
          <img src={hero.backgroundImage} alt="Hero" className="w-full h-full object-cover opacity-20" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-transparent to-[var(--bg)]" />
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-6 relative z-10 w-full py-24">
        <div className="max-w-4xl space-y-12">
          <div className="space-y-6">
            {hero.eyebrow && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--accent)]"
              >
                {hero.eyebrow}
              </motion.div>
            )}
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-7xl lg:text-9xl font-black tracking-tighter leading-[0.85] uppercase"
            >
              {hero.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl lg:text-2xl text-neutral-500 max-w-2xl leading-relaxed"
            >
              {hero.subtitle}
            </motion.p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center gap-6"
          >
            <a 
              href={hero.ctaLink}
              className="px-10 py-5 bg-[var(--button)] text-[var(--button-text)] rounded-full text-sm font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-black/20"
            >
              {hero.ctaLabel}
            </a>
            {hero.availabilityLabel && (
              <div className="flex items-center gap-3 px-6 py-4 bg-[var(--surface)] rounded-full border border-[var(--border)]">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-widest opacity-60">{hero.availabilityLabel}</span>
              </div>
            )}
          </motion.div>

          {(hero.stats || []).length > 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-12 pt-12 border-t border-[var(--border)]"
            >
              {(hero.stats || []).map((stat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="text-3xl font-black">{stat.value}</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest opacity-40">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {hero.scrollLabel && (
        <div className="absolute bottom-12 left-6 hidden lg:flex items-center gap-4 origin-left -rotate-90 translate-y-full">
          <span className="text-[10px] font-bold uppercase tracking-[0.5em] opacity-30">{hero.scrollLabel}</span>
          <div className="w-12 h-[1px] bg-[var(--border)]" />
        </div>
      )}
    </section>
  );
};
