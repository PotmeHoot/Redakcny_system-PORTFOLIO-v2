/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Project, MediaItem } from '../../types/portfolio';
import { cn } from '../../lib/utils';
import { ArrowLeft, ExternalLink, Calendar, User, Tag } from 'lucide-react';

interface ProjectDetailProps {
  project: Project;
  onBack: () => void;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({ project, onBack }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-7xl mx-auto px-6 py-12 space-y-24"
    >
      {/* Header */}
      <header className="space-y-12">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-bold text-neutral-400 hover:text-black transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Work
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-neutral-100 text-[10px] font-bold uppercase tracking-widest rounded-full text-neutral-500">
                {project.category}
              </span>
              {project.featured && (
                <span className="px-3 py-1 bg-amber-50 text-amber-600 text-[10px] font-bold uppercase tracking-widest rounded-full border border-amber-100">
                  Featured
                </span>
              )}
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tighter leading-none text-neutral-900">
              {project.title}
            </h1>
            <p className="text-xl text-neutral-500 leading-relaxed font-medium max-w-xl">
              {project.subtitle || project.shortDescription}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 border-t border-neutral-100 pt-8 lg:border-t-0 lg:pt-0">
            {project.client && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1.5">
                  <User size={12} /> Client
                </span>
                <p className="text-sm font-bold text-neutral-900">{project.client}</p>
              </div>
            )}
            {project.year && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1.5">
                  <Calendar size={12} /> Year
                </span>
                <p className="text-sm font-bold text-neutral-900">{project.year}</p>
              </div>
            )}
            {project.tags && project.tags.length > 0 && (
              <div className="col-span-2 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-1.5">
                  <Tag size={12} /> Services
                </span>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map(tag => (
                    <span key={tag} className="text-xs font-medium text-neutral-600 bg-neutral-50 px-2 py-1 rounded-md border border-neutral-100">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Image */}
      <section className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-neutral-100 shadow-2xl">
        <img 
          src={project.cover || project.poster} 
          alt={project.title} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </section>

      {/* Description & Details */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-24">
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">The Story</h2>
          <div className="prose prose-neutral max-w-none">
            <p className="text-lg text-neutral-600 leading-relaxed whitespace-pre-wrap">
              {project.longDescription}
            </p>
          </div>
        </div>
        
        <div className="space-y-12">
          {project.credits && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Credits</h3>
              <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-wrap">
                {project.credits}
              </p>
            </div>
          )}
          
          {project.ctaLabel && (
            <button 
              style={{ backgroundColor: project.accentColor || 'black' }}
              className="w-full flex items-center justify-center gap-2 py-4 text-white rounded-2xl font-bold hover:opacity-90 transition-all active:scale-[0.98] shadow-lg shadow-black/10"
            >
              {project.ctaLabel}
              <ExternalLink size={18} />
            </button>
          )}
        </div>
      </section>

      {/* Gallery */}
      {project.gallery && project.gallery.length > 0 && (
        <section className="space-y-12">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Gallery</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {project.gallery.map((item, index) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={cn(
                  "relative rounded-2xl overflow-hidden bg-neutral-50 border border-neutral-100",
                  index % 3 === 0 ? "md:col-span-2 aspect-[16/9]" : "aspect-square"
                )}
              >
                {item.type === 'video' ? (
                  <video 
                    src={item.url} 
                    className="w-full h-full object-cover" 
                    controls 
                    poster={item.poster}
                  />
                ) : (
                  <img 
                    src={item.url} 
                    alt={item.caption || `Gallery ${index}`} 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                )}
                {item.caption && (
                  <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/60 to-transparent">
                    <p className="text-sm text-white font-medium">{item.caption}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Additional Assets */}
      {project.additionalAssets && project.additionalAssets.length > 0 && (
        <section className="space-y-8">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Additional Assets</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {project.additionalAssets.map((item) => (
              <div key={item.id} className="relative aspect-square rounded-xl overflow-hidden bg-neutral-50 border border-neutral-100 group">
                <img 
                  src={item.url} 
                  alt={item.caption || "Asset"} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
};
