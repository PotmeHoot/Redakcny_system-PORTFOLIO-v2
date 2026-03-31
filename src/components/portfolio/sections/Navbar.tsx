/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SiteNavigation, SiteSettings } from '../../../types/portfolio';
import { Menu, X } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface NavbarProps {
  navigation: SiteNavigation;
  settings: SiteSettings;
  isEmbedded?: boolean;
  isNavOpen: boolean;
  setIsNavOpen: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  navigation, 
  settings, 
  isEmbedded, 
  isNavOpen, 
  setIsNavOpen 
}) => {
  return (
    <nav className={cn(
      "inset-x-0 z-50 bg-[var(--bg)]/80 backdrop-blur-md border-b border-[var(--border)]",
      isEmbedded ? "sticky top-0" : "fixed top-0"
    )}>
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {navigation.logo ? (
            <img src={navigation.logo} alt={settings.siteName} className="h-8 w-auto object-contain" referrerPolicy="no-referrer" />
          ) : (
            <span className="text-xl font-black tracking-tighter uppercase">{settings.siteName}</span>
          )}
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {(navigation?.items || []).map((item, idx) => (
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
            href={`mailto:${settings.contactEmail}`}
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
              {(navigation?.items || []).map((item, idx) => (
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
  );
};
