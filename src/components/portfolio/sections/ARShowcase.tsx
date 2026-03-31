/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ARItem, SectionARShowcase } from '../../../types/portfolio';
import { Box } from 'lucide-react';

interface ARShowcaseProps {
  arShowcase: SectionARShowcase;
  arItems: ARItem[];
}

export const ARShowcase: React.FC<ARShowcaseProps> = ({ arShowcase, arItems }) => {
  if (!arShowcase.title) return null;

  return (
    <section id="ar" className="py-32 bg-black text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 space-y-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="space-y-8">
            {arShowcase.eyebrow && (
              <div className="text-xs font-bold uppercase tracking-widest text-neutral-500">{arShowcase.eyebrow}</div>
            )}
            <h2 className="text-6xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.85]">{arShowcase.title}</h2>
            <p className="text-xl text-neutral-400 leading-relaxed max-w-lg">{arShowcase.subtitle}</p>
            <div className="flex items-center gap-4 pt-8">
              <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center">
                <Box size={24} />
              </div>
              <span className="text-sm font-bold uppercase tracking-widest">Experience in AR</span>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square rounded-full bg-neutral-900 border border-neutral-800 animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Box size={120} className="text-neutral-700" />
            </div>
          </div>
        </div>

        {/* AR Items Grid */}
        {arItems && arItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {arItems.map((item) => (
              <div key={item.id} className="group bg-neutral-900/50 border border-neutral-800 rounded-[2.5rem] overflow-hidden hover:border-neutral-600 transition-all">
                <div className="aspect-square relative overflow-hidden">
                  <img 
                    src={item.thumbnail} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                  {item.modelUrl && (
                    <div className="absolute bottom-6 right-6">
                      <button className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center shadow-xl hover:scale-110 transition-transform">
                        <Box size={20} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="p-8 space-y-4">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">{item.category}</div>
                    <h3 className="text-2xl font-bold">{item.title}</h3>
                  </div>
                  <p className="text-sm text-neutral-400 leading-relaxed line-clamp-2">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
