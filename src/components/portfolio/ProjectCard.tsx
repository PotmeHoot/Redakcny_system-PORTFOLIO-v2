/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Project } from '../../types/portfolio';
import { cn } from '../../lib/utils';
import { ArrowRight, Star } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-neutral-100 shadow-sm hover:shadow-xl transition-all duration-300"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        <img 
          src={project.poster} 
          alt={project.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            View Project <ArrowRight size={16} />
          </div>
        </div>
        {project.featured && (
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-sm">
            <Star size={14} className="fill-amber-400 text-amber-400" />
          </div>
        )}
      </div>
      
      <div className="p-6 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">{project.category}</span>
          {project.year && <span className="text-[10px] font-medium text-neutral-400">{project.year}</span>}
        </div>
        <h3 className="text-lg font-bold tracking-tight text-neutral-900 group-hover:text-black transition-colors">
          {project.title}
        </h3>
        <p className="text-sm text-neutral-500 line-clamp-2 leading-relaxed">
          {project.shortDescription}
        </p>
      </div>
    </motion.div>
  );
};
