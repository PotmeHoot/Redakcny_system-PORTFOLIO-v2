/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SiteFooter, SiteSettings } from '../../../types/portfolio';

interface FooterProps {
  footer: SiteFooter;
  settings: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ footer, settings }) => {
  return (
    <footer className="py-24 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-6 space-y-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="text-2xl font-black tracking-tighter uppercase">{settings.siteName}</div>
            <p className="text-neutral-500 max-w-xs leading-relaxed">
              {footer.text}
            </p>
          </div>
          <div className="space-y-8">
            <h4 className="text-xs font-bold uppercase tracking-widest opacity-40">Navigation</h4>
            <div className="flex flex-col gap-4">
              {(footer?.links || []).map((link, idx) => (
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
              {(settings.socials || []).map(social => (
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
          <p className="text-xs text-neutral-400 font-medium">{footer.copyright}</p>
          <div className="flex items-center gap-8">
            <a href="#" className="text-[10px] font-bold uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity">Privacy Policy</a>
            <a href="#" className="text-[10px] font-bold uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
