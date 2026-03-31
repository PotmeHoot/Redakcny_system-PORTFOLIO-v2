/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EditableContent } from '../../types/portfolio';
import { cn } from '../../lib/utils';

// Import sections
import { Navbar } from './sections/Navbar';
import { Hero } from './sections/Hero';
import { Showreel } from './sections/Showreel';
import { Portfolio } from './sections/Portfolio';
import { ARShowcase } from './sections/ARShowcase';
import { Services } from './sections/Services';
import { About } from './sections/About';
import { Pricing } from './sections/Pricing';
import { Collaboration } from './sections/Collaboration';
import { Contact } from './sections/Contact';
import { Footer } from './sections/Footer';
import { ProjectDetail } from './ProjectDetail';

interface PortfolioPageProps {
  data: EditableContent;
  previewMode?: 'draft' | 'published';
  isEmbedded?: boolean;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({ 
  data, 
  previewMode = 'draft',
  isEmbedded = false 
}) => {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNavOpen, setIsNavOpen] = useState(false);

  const { theme, site, sections, collections } = data;

  // Filter projects based on preview mode and visibility
  const filteredProjects = useMemo(() => {
    let projects = [...collections.projects];
    
    if (previewMode === 'published') {
      projects = projects.filter(p => p.status === 'published' && p.visible);
    }
    
    projects.sort((a, b) => a.sortOrder - b.sortOrder);
    
    if (filter !== 'All') {
      projects = projects.filter(p => p.category === filter);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      projects = projects.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.category.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query)
      );
    }
    
    return projects;
  }, [collections.projects, previewMode, filter, searchQuery]);

  const categories = useMemo(() => {
    const cats = new Set((collections?.projects || []).map(p => p.category));
    return ['All', ...Array.from(cats)];
  }, [collections?.projects]);

  const activeProject = useMemo(() => 
    collections.projects.find(p => p.id === activeProjectId), 
    [collections.projects, activeProjectId]
  );

  const themeStyles = {
    '--bg': theme.backgroundColor || '#ffffff',
    '--surface': theme.surfaceColor || '#f5f5f5',
    '--text': theme.textColor || '#000000',
    '--accent': theme.accentColor || '#000000',
    '--border': theme.borderColor || '#e5e5e5',
    '--button': theme.buttonColor || '#000000',
    '--button-text': theme.buttonTextColor || '#ffffff',
    '--font-family': theme.fontFamily || 'Inter, sans-serif',
  } as React.CSSProperties;

  return (
    <div 
      className="min-h-full selection:bg-neutral-900 selection:text-white transition-colors duration-500"
      style={themeStyles}
    >
      <div className="bg-[var(--bg)] text-[var(--text)] font-[family-name:var(--font-family)] min-h-screen">
        
        <Navbar 
          navigation={site.navigation}
          settings={site.settings}
          isEmbedded={isEmbedded}
          isNavOpen={isNavOpen}
          setIsNavOpen={setIsNavOpen}
        />

        <AnimatePresence mode="wait">
          {activeProject ? (
            <div className={cn(isEmbedded ? "pt-0" : "pt-20")}>
              <ProjectDetail 
                key="detail"
                project={activeProject} 
                onBack={() => setActiveProjectId(null)} 
              />
            </div>
          ) : (
            <motion.div 
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn(isEmbedded ? "pt-0" : "pt-20")}
            >
              <Hero hero={sections.hero} />
              
              <Showreel showreel={sections.showreel} />

              <Portfolio 
                portfolio={sections.portfolio}
                projects={filteredProjects}
                categories={categories}
                filter={filter}
                setFilter={setFilter}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onProjectClick={setActiveProjectId}
              />

              <ARShowcase 
                arShowcase={sections.arShowcase}
                arItems={collections.arItems.filter(item => previewMode === 'published' ? item.visible : true).sort((a, b) => a.sortOrder - b.sortOrder)}
              />

              <Services services={sections.services} />

              <About about={sections.about} />

              <Pricing pricing={sections.pricing} />

              <Collaboration collaboration={sections.collaboration} />

              <Contact contact={sections.contact} />

              <Footer footer={site.footer} settings={site.settings} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
