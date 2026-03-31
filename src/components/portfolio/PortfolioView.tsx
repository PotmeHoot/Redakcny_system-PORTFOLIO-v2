/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, EditableContent } from '../../types/portfolio';
import { ProjectCard } from './ProjectCard';
import { ProjectDetail } from './ProjectDetail';
import { cn } from '../../lib/utils';
import { LayoutGrid, List, Search, Filter, ArrowUpRight } from 'lucide-react';

interface PortfolioViewProps {
  data: EditableContent;
  previewMode?: 'draft' | 'published';
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ data, previewMode = 'draft' }) => {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter projects based on preview mode and visibility
  const filteredProjects = useMemo(() => {
    let projects = [...data.projects];
    
    // In published mode, only show published and visible projects
    if (previewMode === 'published') {
      projects = projects.filter(p => p.status === 'published' && p.visible);
    }
    
    // Sort by sortOrder
    projects.sort((a, b) => a.sortOrder - b.sortOrder);
    
    // Apply category filter
    if (filter !== 'All') {
      projects = projects.filter(p => p.category === filter);
    }
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      projects = projects.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.category.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query)
      );
    }
    
    return projects;
  }, [data.projects, previewMode, filter, searchQuery]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(data.projects.map(p => p.category));
    return ['All', ...Array.from(cats)];
  }, [data.projects]);

  const activeProject = useMemo(() => 
    data.projects.find(p => p.id === activeProjectId), 
    [data.projects, activeProjectId]
  );

  return (
    <div className="min-h-full bg-white text-neutral-900 font-sans selection:bg-black selection:text-white">
      <AnimatePresence mode="wait">
        {activeProject ? (
          <ProjectDetail 
            key="detail"
            project={activeProject} 
            onBack={() => setActiveProjectId(null)} 
          />
        ) : (
          <motion.div 
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-7xl mx-auto px-6 py-24 space-y-24"
          >
            {/* Hero Section */}
            <header className="space-y-12">
              <div className="space-y-6">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.2em] text-neutral-400"
                >
                  <span className="w-12 h-[1px] bg-neutral-200" />
                  Portfolio
                </motion.div>
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-6xl lg:text-8xl font-extrabold tracking-tighter leading-none text-neutral-900"
                >
                  Selected <br />
                  <span className="text-neutral-400">Works.</span>
                </motion.h1>
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-8 pt-12 border-t border-neutral-100"
              >
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setFilter(cat)}
                      className={cn(
                        "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all",
                        filter === cat 
                          ? "bg-black text-white shadow-lg shadow-black/10" 
                          : "bg-neutral-50 text-neutral-400 hover:bg-neutral-100 hover:text-black"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-300 group-focus-within:text-black transition-colors" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 pr-6 py-3 bg-neutral-50 border border-neutral-100 rounded-full text-sm font-medium focus:ring-2 focus:ring-black outline-none transition-all w-full md:w-64"
                  />
                </div>
              </motion.div>
            </header>

            {/* Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
              {filteredProjects.length > 0 ? (
                filteredProjects.map((project) => (
                  <ProjectCard 
                    key={project.id} 
                    project={project} 
                    onClick={() => setActiveProjectId(project.id)} 
                  />
                ))
              ) : (
                <div className="col-span-full py-24 text-center space-y-4">
                  <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto text-neutral-300">
                    <Search size={32} />
                  </div>
                  <p className="text-neutral-400 font-medium">No projects found matching your criteria.</p>
                </div>
              )}
            </section>

            {/* Footer */}
            <footer className="pt-24 border-t border-neutral-100 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-2 text-center md:text-left">
                <p className="text-sm font-bold text-neutral-900">© 2026 Portfolio Editor</p>
                <p className="text-xs text-neutral-400">Built with AI Studio Build</p>
              </div>
              <div className="flex items-center gap-8">
                <a href="#" className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-black transition-colors">Instagram</a>
                <a href="#" className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-black transition-colors">LinkedIn</a>
                <a href="#" className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-black transition-colors">Dribbble</a>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
