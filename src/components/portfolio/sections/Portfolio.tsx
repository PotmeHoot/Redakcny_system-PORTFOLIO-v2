/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Project, SectionPortfolio } from '../../../types/portfolio';
import { ProjectCard } from '../ProjectCard';
import { Search } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface PortfolioProps {
  portfolio: SectionPortfolio;
  projects: Project[];
  categories: string[];
  filter: string;
  setFilter: (filter: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onProjectClick: (projectId: string) => void;
}

export const Portfolio: React.FC<PortfolioProps> = ({ 
  portfolio, 
  projects, 
  categories, 
  filter, 
  setFilter, 
  searchQuery, 
  setSearchQuery, 
  onProjectClick 
}) => {
  return (
    <section id="work" className="max-w-7xl mx-auto px-6 py-32 space-y-24">
      <header className="space-y-12">
        <div className="space-y-6">
          {portfolio.eyebrow && (
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">
              {portfolio.eyebrow}
            </div>
          )}
          <h2 className="text-6xl lg:text-8xl font-black tracking-tighter uppercase">
            {portfolio.title}
          </h2>
          {portfolio.subtitle && (
            <p className="text-xl text-neutral-500 max-w-2xl">
              {portfolio.subtitle}
            </p>
          )}
        </div>

        {portfolio.filterEnabled && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pt-12 border-t border-[var(--border)]">
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={cn(
                    "px-6 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
                    filter === cat 
                      ? "bg-[var(--button)] text-[var(--button-text)] shadow-xl" 
                      : "bg-[var(--surface)] text-neutral-400 hover:text-[var(--text)] border border-[var(--border)]"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-300 group-focus-within:text-[var(--text)] transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-4 bg-[var(--surface)] border border-[var(--border)] rounded-full text-sm font-medium focus:ring-2 focus:ring-[var(--accent)] outline-none transition-all w-full md:w-80"
              />
            </div>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
        {projects.length > 0 ? (
          projects.map((project) => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onClick={() => onProjectClick(project.id)} 
            />
          ))
        ) : (
          <div className="col-span-full py-24 text-center space-y-4">
            <div className="w-20 h-20 bg-[var(--surface)] rounded-full flex items-center justify-center mx-auto text-neutral-300">
              <Search size={40} />
            </div>
            <p className="text-neutral-400 font-medium">No projects found matching your criteria.</p>
          </div>
        )}
      </div>
    </section>
  );
};
