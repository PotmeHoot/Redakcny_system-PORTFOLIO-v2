/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import JSZip from 'jszip';
import { 
  EditableContent, 
  Project, 
  MediaItem, 
  LegacyEditableContent,
  PortfolioTheme,
  SiteSettings,
  SiteNavigation,
  SiteFooter,
  SiteError,
  PortfolioSections,
  PortfolioCollections
} from '../../types/portfolio';

export interface ZipImportResult {
  success: boolean;
  data?: EditableContent;
  error?: string;
}

/**
 * Default values for a new portfolio document
 */
export const createDefaultPortfolio = (name: string = 'Portfolio User', contactEmail: string = ''): EditableContent => ({
  theme: {
    primaryColor: '#000000',
    backgroundColor: '#ffffff',
    textColor: '#000000',
    darkMode: false
  },
  site: {
    settings: {
      title: name,
      description: 'My Portfolio',
      contactEmail: contactEmail,
      socials: []
    },
    navigation: {
      items: [
        { label: 'Work', path: '#portfolio' },
        { label: 'About', path: '#about' },
        { label: 'Contact', path: '#contact' }
      ]
    },
    footer: {
      text: `© ${new Date().getFullYear()} ${name}`,
      links: [],
      copyright: `© ${new Date().getFullYear()} ${name}. All rights reserved.`
    },
    error: {
      title: '404',
      message: 'Page not found',
      buttonLabel: 'Go Home'
    }
  },
  sections: {
    hero: {
      title: `Hi, I'm ${name}`,
      subtitle: 'Creative Developer & Designer'
    },
    showreel: {
      title: 'Showreel',
      videoUrl: ''
    },
    portfolio: {
      title: 'Selected Work',
      filterEnabled: true
    },
    arShowcase: {
      title: 'AR Experience'
    },
    services: {
      title: 'Services',
      items: []
    },
    collaboration: {
      title: 'Trusted By',
      logos: []
    },
    contact: {
      title: 'Get in Touch',
      description: 'Have a project in mind? Let\'s talk.',
      contactEmail: contactEmail,
      formEnabled: true
    },
    about: {
      title: 'About Me',
      content: 'I am a creative professional with a passion for building beautiful and functional experiences.'
    },
    pricing: {
      title: 'Pricing',
      plans: []
    }
  },
  collections: {
    projects: [],
    arItems: []
  }
});

/**
 * Transforms legacy content into the new full portfolio structure
 */
export const transformLegacyToFull = (legacy: LegacyEditableContent): EditableContent => {
  const base = createDefaultPortfolio(legacy.config.name, legacy.config.email);
  
  return {
    ...base,
    site: {
      ...base.site,
      settings: {
        ...base.site.settings,
        title: legacy.config.name,
        description: legacy.config.description,
        contactEmail: legacy.config.email,
        socials: legacy.config.socials
      }
    },
    sections: {
      ...base.sections,
      hero: {
        ...base.sections.hero,
        title: `Hi, I'm ${legacy.config.name}`,
        subtitle: legacy.config.description
      },
      contact: {
        ...base.sections.contact,
        contactEmail: legacy.config.email
      }
    },
    collections: {
      ...base.collections,
      projects: legacy.projects
    }
  };
};

/**
 * Finds a file in the ZIP archive that ends with the given suffix.
 * Returns the file with the shortest path if multiple matches exist.
 */
const findFileBySuffix = (zip: JSZip, suffix: string) => {
  const files = Object.keys(zip.files);
  const matches = files.filter(f => f.endsWith(suffix));
  if (matches.length === 0) return null;
  
  // Sort by length to pick the most "root-like" match
  matches.sort((a, b) => a.length - b.length);
  return zip.file(matches[0]);
};

/**
 * Maps legacy project data to the internal Project structure.
 */
const mapLegacyProject = (legacy: any): Project => {
  const id = legacy.id || `project-${Math.random().toString(36).substring(2, 11)}`;
  
  // Map assets to gallery
  const gallery: MediaItem[] = (legacy.assets || []).map((asset: any, idx: number) => ({
    id: asset.id || `m-${idx}-${Math.random().toString(36).substring(2, 7)}`,
    type: asset.type === 'video' ? 'video' : 'image',
    url: asset.file || asset.url || '',
    caption: asset.caption || '',
    poster: asset.poster || ''
  }));

  return {
    id,
    slug: legacy.slug || '',
    title: legacy.title || 'Untitled Project',
    subtitle: legacy.subtitle || '',
    client: legacy.client || '',
    year: legacy.year || '',
    category: legacy.category || 'Uncategorized',
    tags: legacy.tags || [],
    shortDescription: legacy.shortDescription || '',
    longDescription: legacy.longDescription || '',
    credits: legacy.credits || '',
    ctaLabel: legacy.ctaLabel || '',
    poster: legacy.poster || '',
    cover: legacy.cover || '',
    gallery,
    additionalAssets: legacy.additionalAssets || [],
    featured: !!legacy.featured,
    visible: legacy.visible !== undefined ? !!legacy.visible : true,
    status: legacy.status || (legacy.visible !== false ? 'published' : 'draft'),
    sortOrder: typeof legacy.sortOrder === 'number' ? legacy.sortOrder : 0,
    accentColor: legacy.accentColor || '',
    createdAt: legacy.createdAt || new Date().toISOString(),
    updatedAt: legacy.updatedAt || new Date().toISOString()
  };
};

/**
 * Validates the imported content structure.
 */
const validateContent = (data: any): string | null => {
  if (data.theme && data.site && data.sections && data.collections) return null;
  if (data.config && data.projects) return null; // Legacy valid
  return 'Invalid portfolio data structure.';
};

export const importPortfolioZip = async (file: File): Promise<ZipImportResult> => {
  try {
    const zip = await JSZip.loadAsync(file);
    
    // 1. Try to find editable-content.json first (modern format)
    const combinedFile = findFileBySuffix(zip, 'public/data/editable-content.json') || findFileBySuffix(zip, 'editable-content.json');
    
    if (combinedFile) {
      try {
        const content = await combinedFile.async('string');
        const data = JSON.parse(content);
        
        // Check if it's already in the new format
        if (data.theme && data.site && data.sections && data.collections) {
          return { success: true, data };
        }
        
        // Check if it's in legacy format
        if (data.projects && Array.isArray(data.projects) && data.config) {
          return { success: true, data: transformLegacyToFull(data) };
        }
      } catch (e) {
        console.warn('Failed to parse editable-content.json, falling back to legacy files.');
      }
    }

    // 2. Look for legacy config.json and projects.json
    const configFile = findFileBySuffix(zip, 'public/data/config.json') || findFileBySuffix(zip, 'config.json');
    const projectsFile = findFileBySuffix(zip, 'public/data/projects.json') || findFileBySuffix(zip, 'projects.json');

    if (!configFile && !projectsFile) {
      return { success: false, error: 'Could not find config.json or projects.json in the ZIP archive.' };
    }

    let config: any = {};
    let rawProjects: any[] = [];

    if (configFile) {
      const content = await configFile.async('string');
      const parsedConfig = JSON.parse(content);
      config = parsedConfig.config || parsedConfig;
    }

    if (projectsFile) {
      const content = await projectsFile.async('string');
      const projectsData = JSON.parse(content);
      
      // Handle projects.json structure: { projects: [...], arItems: [...] }
      if (projectsData && Array.isArray(projectsData.projects)) {
        rawProjects = projectsData.projects;
      } else if (Array.isArray(projectsData)) {
        rawProjects = projectsData;
      }
    }

    // Map legacy projects to internal format
    const projects = rawProjects.map(mapLegacyProject);

    const legacyData: LegacyEditableContent = {
      config: {
        name: config.name || 'Portfolio User',
        description: config.description || '',
        email: config.email || '',
        socials: config.socials || []
      },
      projects
    };

    return { success: true, data: transformLegacyToFull(legacyData) };
  } catch (error) {
    console.error('ZIP Import Error:', error);
    return { success: false, error: `Failed to process ZIP file: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
};
