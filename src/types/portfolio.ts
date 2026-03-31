/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  storagePath?: string; // Path in Firebase Storage
  caption?: string;
  poster?: string; // For videos
  order?: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  client?: string;
  year?: string;
  category: string;
  tags: string[];
  shortDescription: string;
  longDescription: string;
  credits?: string;
  ctaLabel?: string;
  poster: string;
  posterStoragePath?: string;
  cover?: string;
  coverStoragePath?: string;
  gallery: MediaItem[];
  additionalAssets?: MediaItem[];
  featured: boolean;
  visible: boolean;
  status: 'draft' | 'published' | 'archived';
  sortOrder: number;
  accentColor?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ARItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  modelUrl: string;
  category?: string;
  visible: boolean;
  sortOrder: number;
}

export interface PortfolioTheme {
  primaryColor: string;
  backgroundColor: string;
  surfaceColor?: string;
  textColor: string;
  accentColor?: string;
  borderColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  fontFamily?: string;
  darkMode: boolean;
}

export interface SiteSettings {
  title: string;
  siteName?: string;
  description: string;
  favicon?: string;
  ogImage?: string;
  contactEmail: string;
  socials?: {
    platform: string;
    url: string;
  }[];
}

export interface NavigationItem {
  label: string;
  path: string;
  external?: boolean;
}

export interface SiteNavigation {
  items?: NavigationItem[];
  logo?: string;
}

export interface SiteFooter {
  text: string;
  links?: NavigationItem[];
  copyright: string;
}

export interface SiteError {
  title: string;
  message: string;
  buttonLabel: string;
}

export interface SectionHero {
  eyebrow?: string;
  title: string;
  subtitle: string;
  description?: string;
  backgroundImage?: string;
  ctaLabel?: string;
  ctaLink?: string;
  secondaryCtaLabel?: string;
  secondaryCtaLink?: string;
  availabilityLabel?: string;
  scrollLabel?: string;
  stats?: {
    label: string;
    value: string;
  }[];
}

export interface SectionShowreel {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  description?: string;
  videoUrl: string;
  poster?: string;
  highlights?: {
    title: string;
    description: string;
  }[];
  ctaLabel?: string;
  ctaLink?: string;
}

export interface SectionPortfolio {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  description?: string;
  helperText?: string;
  filterEnabled: boolean;
  viewAllLabel?: string;
}

export interface SectionARShowcase {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

export interface SectionServices {
  eyebrow?: string;
  title: string;
  items?: {
    title: string;
    description: string;
    icon?: string;
  }[];
}

export interface SectionCollaboration {
  eyebrow?: string;
  title: string;
  logos?: string[];
}

export interface SectionContact {
  eyebrow?: string;
  title: string;
  description: string;
  contactEmail: string;
  formEnabled: boolean;
}

export interface SectionAbout {
  eyebrow?: string;
  title: string;
  content: string;
  image?: string;
}

export interface SectionPricing {
  eyebrow?: string;
  title: string;
  plans?: {
    name: string;
    price: string;
    features?: string[];
    ctaLabel: string;
    featured?: boolean;
  }[];
}

export interface PortfolioSections {
  hero: SectionHero;
  showreel: SectionShowreel;
  portfolio: SectionPortfolio;
  arShowcase: SectionARShowcase;
  services: SectionServices;
  collaboration: SectionCollaboration;
  contact: SectionContact;
  about: SectionAbout;
  pricing: SectionPricing;
}

export interface PortfolioCollections {
  projects: Project[];
  arItems: ARItem[];
}

export interface EditableContent {
  theme: PortfolioTheme;
  site: {
    settings: SiteSettings;
    navigation: SiteNavigation;
    footer: SiteFooter;
    error: SiteError;
  };
  sections: PortfolioSections;
  collections: PortfolioCollections;
}

// Legacy support types
export interface LegacyConfig {
  name: string;
  description: string;
  email: string;
  socials: {
    platform: string;
    url: string;
  }[];
}

export interface LegacyEditableContent {
  projects: Project[];
  config: LegacyConfig;
}
