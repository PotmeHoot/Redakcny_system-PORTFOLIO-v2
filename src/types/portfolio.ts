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

export interface EditableContent {
  projects: Project[];
  config: {
    name: string;
    description: string;
    email: string;
    socials: {
      platform: string;
      url: string;
    }[];
  };
}
