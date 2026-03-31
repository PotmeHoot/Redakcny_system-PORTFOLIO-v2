/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, EditableContent } from '../../types/portfolio';
import { ProjectCard } from './ProjectCard';
import { ProjectDetail } from './ProjectDetail';
import { cn } from '../../lib/utils';
import { 
  LayoutGrid, 
  List, 
  Search, 
  Filter, 
  ArrowUpRight, 
  Play, 
  ArrowRight, 
  Check, 
  Mail, 
  Globe, 
  Box,
  ChevronRight,
  Menu,
  X,
  Wrench
} from 'lucide-react';

interface PortfolioViewProps {
  data: EditableContent;
  previewMode?: 'draft' | 'published';
  isEmbedded?: boolean;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ 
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
    const cats = new Set(collections.projects.map(p => p.category));
    return ['All', ...Array.from(cats)];
  }, [collections.projects]);

  const activeProject = useMemo(() => 
    collections.projects.find(p => p.id === activeProjectId), 
    [collections.projects, activeProjectId]
  );

  // Apply theme styles to body if needed, but since this is a component, we use a wrapper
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
        
        {/* Navigation */}
        <nav className={cn(
          "inset-x-0 z-50 bg-[var(--bg)]/80 backdrop-blur-md border-b border-[var(--border)]",
          isEmbedded ? "sticky top-0" : "fixed top-0"
        )}>
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {site.navigation.logo ? (
                <img src={site.navigation.logo} alt={site.settings.siteName} className="h-8 w-auto object-contain" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-xl font-black tracking-tighter uppercase">{site.settings.siteName}</span>
              )}
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {(site.navigation.items || []).map((item, idx) => (
                <a 
                  key={idx} 
                  href={item.path}
                  target={item.external ? "_blank" : "_self"}
                  rel={item.external ? "noopener noreferrer" : ""}
                  className="text-xs font-bold uppercase tracking-widest hover:text-[var(--accent)] transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <a 
                href={`mailto:${site.settings.contactEmail}`}
                className="px-6 py-2.5 bg-[var(--button)] text-[var(--button-text)] rounded-full text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all"
              >
                Let's Talk
              </a>
            </div>

            {/* Mobile Nav Toggle */}
            <button 
              onClick={() => setIsNavOpen(!isNavOpen)}
              className="md:hidden p-2 text-[var(--text)]"
            >
              {isNavOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isNavOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden bg-[var(--bg)] border-b border-[var(--border)] overflow-hidden"
              >
                <div className="px-6 py-8 flex flex-col gap-6">
                  {(site.navigation.items || []).map((item, idx) => (
                    <a 
                      key={idx} 
                      href={item.path}
                      onClick={() => setIsNavOpen(false)}
                      className="text-lg font-bold"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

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
              {/* Hero Section */}
              <section className="relative min-h-[90vh] flex items-center overflow-hidden">
                {sections.hero.backgroundImage && (
                  <div className="absolute inset-0 z-0">
                    <img src={sections.hero.backgroundImage} alt="Hero" className="w-full h-full object-cover opacity-20" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-transparent to-[var(--bg)]" />
                  </div>
                )}
                
                <div className="max-w-7xl mx-auto px-6 relative z-10 w-full py-24">
                  <div className="max-w-4xl space-y-12">
                    <div className="space-y-6">
                      {sections.hero.eyebrow && (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--accent)]"
                        >
                          {sections.hero.eyebrow}
                        </motion.div>
                      )}
                      <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-7xl lg:text-9xl font-black tracking-tighter leading-[0.85] uppercase"
                      >
                        {sections.hero.title}
                      </motion.h1>
                      <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl lg:text-2xl text-neutral-500 max-w-2xl leading-relaxed"
                      >
                        {sections.hero.subtitle}
                      </motion.p>
                    </div>

                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="flex flex-wrap items-center gap-6"
                    >
                      <a 
                        href={sections.hero.ctaLink}
                        className="px-10 py-5 bg-[var(--button)] text-[var(--button-text)] rounded-full text-sm font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-black/20"
                      >
                        {sections.hero.ctaLabel}
                      </a>
                      {sections.hero.availabilityLabel && (
                        <div className="flex items-center gap-3 px-6 py-4 bg-[var(--surface)] rounded-full border border-[var(--border)]">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-xs font-bold uppercase tracking-widest opacity-60">{sections.hero.availabilityLabel}</span>
                        </div>
                      )}
                    </motion.div>

                    {(sections.hero.stats || []).length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-12 pt-12 border-t border-[var(--border)]"
                      >
                        {(sections.hero.stats || []).map((stat, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="text-3xl font-black">{stat.value}</div>
                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-40">{stat.label}</div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </div>
                </div>

                {sections.hero.scrollLabel && (
                  <div className="absolute bottom-12 left-6 hidden lg:flex items-center gap-4 origin-left -rotate-90 translate-y-full">
                    <span className="text-[10px] font-bold uppercase tracking-[0.5em] opacity-30">{sections.hero.scrollLabel}</span>
                    <div className="w-12 h-[1px] bg-[var(--border)]" />
                  </div>
                )}
              </section>

              {/* Showreel Section */}
              {sections.showreel.videoUrl && (
                <section className="py-24 bg-[var(--surface)]">
                  <div className="max-w-7xl mx-auto px-6 space-y-16">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                      <div className="space-y-4">
                        {sections.showreel.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{sections.showreel.eyebrow}</div>
                        )}
                        <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{sections.showreel.title}</h2>
                        <p className="text-lg text-neutral-500 max-w-xl">{sections.showreel.subtitle}</p>
                      </div>
                      {sections.showreel.ctaLabel && (
                        <a 
                          href={sections.showreel.ctaLink}
                          className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest group"
                        >
                          {sections.showreel.ctaLabel}
                          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </a>
                      )}
                    </div>

                    <div className="relative aspect-video rounded-[2rem] overflow-hidden shadow-2xl group">
                      {sections.showreel.videoUrl.includes('youtube') || sections.showreel.videoUrl.includes('vimeo') ? (
                        <iframe 
                          src={sections.showreel.videoUrl} 
                          className="w-full h-full border-0"
                          allow="autoplay; fullscreen; picture-in-picture"
                        />
                      ) : (
                        <video 
                          src={sections.showreel.videoUrl} 
                          poster={sections.showreel.poster}
                          className="w-full h-full object-cover"
                          controls
                        />
                      )}
                    </div>

                    {(sections.showreel.highlights || []).length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {(sections.showreel.highlights || []).map((h, idx) => (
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
              )}

              {/* Portfolio Section */}
              <section id="work" className="max-w-7xl mx-auto px-6 py-32 space-y-24">
                <header className="space-y-12">
                  <div className="space-y-6">
                    {sections.portfolio.eyebrow && (
                      <div className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">
                        {sections.portfolio.eyebrow}
                      </div>
                    )}
                    <h2 className="text-6xl lg:text-8xl font-black tracking-tighter uppercase">
                      {sections.portfolio.title}
                    </h2>
                    {sections.portfolio.subtitle && (
                      <p className="text-xl text-neutral-500 max-w-2xl">
                        {sections.portfolio.subtitle}
                      </p>
                    )}
                  </div>

                  {sections.portfolio.filterEnabled && (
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
                      <div className="w-20 h-20 bg-[var(--surface)] rounded-full flex items-center justify-center mx-auto text-neutral-300">
                        <Search size={40} />
                      </div>
                      <p className="text-neutral-400 font-medium">No projects found matching your criteria.</p>
                    </div>
                  )}
                </div>
              </section>

              {/* AR Showcase */}
              {sections.arShowcase.title && (
                <section id="ar" className="py-32 bg-black text-white overflow-hidden">
                  <div className="max-w-7xl mx-auto px-6 space-y-24">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                      <div className="space-y-8">
                        {sections.arShowcase.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-widest text-neutral-500">{sections.arShowcase.eyebrow}</div>
                        )}
                        <h2 className="text-6xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.85]">{sections.arShowcase.title}</h2>
                        <p className="text-xl text-neutral-400 leading-relaxed max-w-lg">{sections.arShowcase.subtitle}</p>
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
                    {collections.arItems && collections.arItems.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {collections.arItems
                          .filter(item => previewMode === 'published' ? item.visible : true)
                          .sort((a, b) => a.sortOrder - b.sortOrder)
                          .map((item) => (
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
              )}

              {/* Services Section */}
              {(sections.services.items || []).length > 0 && (
                <section id="services" className="py-32 border-t border-[var(--border)]">
                  <div className="max-w-7xl mx-auto px-6 space-y-24">
                    <div className="max-w-3xl space-y-6">
                      {sections.services.eyebrow && (
                        <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{sections.services.eyebrow}</div>
                      )}
                      <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{sections.services.title}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {(sections.services.items || []).map((service, idx) => (
                        <div key={idx} className="p-10 bg-[var(--surface)] rounded-[2.5rem] space-y-6 border border-[var(--border)] hover:border-[var(--accent)] transition-all group">
                          <div className="w-14 h-14 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center group-hover:scale-110 transition-transform">
                            {service.icon ? (
                              <img src={service.icon} alt={service.title} className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                            ) : (
                              <Wrench size={24} className="text-[var(--accent)]" />
                            )}
                          </div>
                          <div className="space-y-4">
                            <h3 className="text-2xl font-bold">{service.title}</h3>
                            <p className="text-neutral-500 leading-relaxed">{service.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* About Section */}
              <section id="about" className="py-32 bg-[var(--surface)] border-y border-[var(--border)]">
                <div className="max-w-7xl mx-auto px-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <div className="order-2 lg:order-1 space-y-12">
                      <div className="space-y-6">
                        {sections.about.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{sections.about.eyebrow}</div>
                        )}
                        <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{sections.about.title}</h2>
                      </div>
                      <p className="text-xl text-neutral-500 leading-relaxed whitespace-pre-wrap font-medium">
                        {sections.about.content}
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
                        {sections.about.image && (
                          <img src={sections.about.image} alt="About" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Pricing Section */}
              {(sections.pricing.plans || []).length > 0 && (
                <section id="pricing" className="py-32">
                  <div className="max-w-7xl mx-auto px-6 space-y-24">
                    <div className="text-center space-y-6 max-w-3xl mx-auto">
                      {sections.pricing.eyebrow && (
                        <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{sections.pricing.eyebrow}</div>
                      )}
                      <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase">{sections.pricing.title}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {(sections.pricing.plans || []).map((plan, idx) => (
                        <div 
                          key={idx} 
                          className={cn(
                            "p-10 rounded-[3rem] border flex flex-col gap-8 transition-all",
                            plan.featured 
                              ? "bg-black text-white border-black shadow-2xl scale-105 z-10" 
                              : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)]"
                          )}
                        >
                          <div className="space-y-2">
                            <div className="text-xs font-bold uppercase tracking-widest opacity-60">{plan.name}</div>
                            <div className="text-5xl font-black">{plan.price}</div>
                          </div>
                          <ul className="space-y-4 flex-1">
                            {(plan.features || []).map((feature, fidx) => (
                              <li key={fidx} className="flex items-center gap-3 text-sm font-medium">
                                <div className={cn("w-5 h-5 rounded-full flex items-center justify-center", plan.featured ? "bg-white/10" : "bg-black/5")}>
                                  <Check size={12} />
                                </div>
                                {feature}
                              </li>
                            ))}
                          </ul>
                          <button className={cn(
                            "w-full py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all",
                            plan.featured ? "bg-white text-black" : "bg-black text-white"
                          )}>
                            {plan.ctaLabel || 'Get Started'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* Collaboration Section */}
              {(sections.collaboration.logos || []).length > 0 && (
                <section className="py-32 bg-[var(--surface)] border-y border-[var(--border)]">
                  <div className="max-w-7xl mx-auto px-6 space-y-16">
                    <div className="text-center space-y-4">
                      {sections.collaboration.eyebrow && (
                        <div className="text-xs font-bold uppercase tracking-widest opacity-40">{sections.collaboration.eyebrow}</div>
                      )}
                      <h2 className="text-2xl font-bold uppercase tracking-tighter">{sections.collaboration.title}</h2>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-12 lg:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all">
                      {(sections.collaboration.logos || []).map((logo, idx) => (
                        <img key={idx} src={logo} alt="Partner" className="h-8 w-auto object-contain" referrerPolicy="no-referrer" />
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* Contact Section */}
              <section id="contact" className="py-32">
                <div className="max-w-7xl mx-auto px-6">
                  <div className="bg-black text-white rounded-[4rem] p-12 lg:p-24 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--accent)] opacity-20 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
                    
                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                      <div className="space-y-12">
                        <div className="space-y-6">
                          {sections.contact.eyebrow && (
                            <div className="text-xs font-bold uppercase tracking-widest text-neutral-500">{sections.contact.eyebrow}</div>
                          )}
                          <h2 className="text-6xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.85]">{sections.contact.title}</h2>
                          <p className="text-xl text-neutral-400 leading-relaxed max-w-lg">
                            {sections.contact.description}
                          </p>
                        </div>
                        <div className="flex flex-col gap-4">
                          <a href={`mailto:${sections.contact.contactEmail}`} className="text-2xl lg:text-4xl font-bold hover:text-[var(--accent)] transition-colors flex items-center gap-4">
                            {sections.contact.contactEmail}
                            <ArrowUpRight size={32} />
                          </a>
                        </div>
                      </div>

                      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] space-y-8">
                        <h3 className="text-2xl font-bold">Quick Message</h3>
                        <div className="space-y-4">
                          <input type="text" placeholder="Name" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-white/40" />
                          <input type="email" placeholder="Email" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-white/40" />
                          <textarea placeholder="Message" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-white/40 min-h-[120px]" />
                          <button className="w-full py-5 bg-white text-black rounded-xl font-bold uppercase tracking-widest text-xs">Send Message</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Footer */}
              <footer className="py-24 border-t border-[var(--border)]">
                <div className="max-w-7xl mx-auto px-6 space-y-24">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    <div className="lg:col-span-2 space-y-8">
                      <div className="text-2xl font-black tracking-tighter uppercase">{site.settings.siteName}</div>
                      <p className="text-neutral-500 max-w-xs leading-relaxed">
                        {site.footer.text}
                      </p>
                    </div>
                    <div className="space-y-8">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-40">Navigation</h4>
                      <div className="flex flex-col gap-4">
                        {(site.footer.links || []).map((link, idx) => (
                          <a 
                            key={idx} 
                            href={link.path}
                            target={link.external ? "_blank" : "_self"}
                            rel={link.external ? "noopener noreferrer" : ""}
                            className="text-sm font-bold hover:text-[var(--accent)] transition-colors"
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-8">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-40">Social</h4>
                      <div className="flex flex-col gap-4">
                        {(site.settings.socials || []).map(social => (
                          <a 
                            key={social.platform}
                            href={social.url} 
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold hover:text-[var(--accent)] transition-colors"
                          >
                            {social.platform}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="pt-12 border-t border-[var(--border)] flex flex-col md:flex-row items-center justify-between gap-8">
                    <p className="text-xs text-neutral-400 font-medium">{site.footer.copyright}</p>
                    <div className="flex items-center gap-8">
                      <a href="#" className="text-[10px] font-bold uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity">Privacy Policy</a>
                      <a href="#" className="text-[10px] font-bold uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity">Terms of Service</a>
                    </div>
                  </div>
                </div>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

