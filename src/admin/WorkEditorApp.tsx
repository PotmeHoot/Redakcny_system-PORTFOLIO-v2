/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Save, 
  Download, 
  Upload, 
  Trash2, 
  Copy, 
  GripVertical, 
  Eye, 
  EyeOff, 
  Star, 
  ChevronRight, 
  ChevronUp,
  ChevronDown,
  LayoutGrid, 
  List,
  Image as ImageIcon,
  Video as VideoIcon,
  X,
  Check,
  AlertCircle,
  Menu,
  Settings,
  ArrowLeft,
  LogOut,
  LogIn,
  Loader2,
  Globe,
  Archive,
  FileText,
  Monitor,
  Smartphone,
  Columns,
  Maximize2,
  Palette,
  Navigation,
  Play,
  Briefcase,
  User as UserIcon,
  DollarSign,
  Wrench,
  Box,
  Users,
  Mail,
  Layout,
  AlertTriangle,
  Link
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, EditableContent, MediaItem, ARItem } from '../types/portfolio';
import { PortfolioView } from '../components/portfolio/PortfolioView';
import { saveDraft, loadDraft, exportToJson, clearDraft } from './utils/contentImportExport';
import { importPortfolioZip, createDefaultPortfolio } from './import/portfolioZipImport';
import { cn } from '../lib/utils';
import { 
  auth, 
  db, 
  storage, 
  loginWithGoogle, 
  logout, 
  onAuthStateChanged, 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  ref, 
  uploadBytes, 
  getDownloadURL,
  Timestamp,
  User,
  handleFirestoreError,
  OperationType
} from '../lib/firebase';
import { migrateToFirestore } from '../lib/migration';

// --- Sub-components ---

interface ProjectCardProps {
  project: Project;
  isActive: boolean;
  onClick: () => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ 
  project, 
  isActive, 
  onClick, 
  onDelete, 
  onDuplicate 
}) => {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200",
        isActive 
          ? "bg-white shadow-sm border border-neutral-200" 
          : "hover:bg-neutral-100 border border-transparent"
      )}
    >
      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-neutral-200 flex-shrink-0">
        <img 
          src={project.poster} 
          alt={project.title} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        {!project.visible && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <EyeOff size={14} className="text-white" />
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className={cn(
            "text-sm font-medium truncate",
            isActive ? "text-black" : "text-neutral-600"
          )}>
            {project.title || "Untitled Project"}
          </h3>
          {project.featured && <Star size={12} className="fill-amber-400 text-amber-400" />}
        </div>
        <p className="text-xs text-neutral-400 truncate">{project.category}</p>
      </div>

      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={(e) => { e.stopPropagation(); onDuplicate(project.id); }}
          className="p-1.5 hover:bg-neutral-200 rounded-md text-neutral-500"
          title="Duplicate"
        >
          <Copy size={14} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(project.id); }}
          className="p-1.5 hover:bg-red-100 rounded-md text-red-500"
          title="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

interface MediaAssetRowProps {
  item: MediaItem;
  onUpdate: (updates: Partial<MediaItem>) => void;
  onDelete: () => void;
  onUpload?: (file: File) => Promise<void>;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isUploading?: boolean;
}

const MediaAssetRow: React.FC<MediaAssetRowProps> = ({ 
  item, 
  onUpdate, 
  onDelete, 
  onUpload,
  onMoveUp, 
  onMoveDown,
  isUploading
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="flex gap-4 p-4 bg-white border border-neutral-200 rounded-xl group hover:border-neutral-300 transition-all">
      <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-neutral-100 flex-shrink-0 border border-neutral-100 group/thumb">
        {item.url ? (
          <img src={item.url} alt="Media" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-300">
            {item.type === 'video' ? <VideoIcon size={24} /> : <ImageIcon size={24} />}
          </div>
        )}
        
        {onUpload && (
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center text-white"
            disabled={isUploading}
          >
            {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
          </button>
        )}
        <input 
          type="file" 
          ref={fileInputRef}
          className="hidden" 
          accept={item.type === 'video' ? "video/*" : "image/*"}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload?.(file);
          }}
        />
      </div>
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3">
          <select 
            value={item.type}
            onChange={(e) => onUpdate({ type: e.target.value as 'image' | 'video' })}
            className="p-2 bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-medium"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <input 
            type="text" 
            value={item.url}
            onChange={(e) => onUpdate({ url: e.target.value })}
            className="flex-1 p-2 bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-mono"
            placeholder="Media URL..."
          />
        </div>
        <input 
          type="text" 
          value={item.caption || ""}
          onChange={(e) => onUpdate({ caption: e.target.value })}
          className="w-full p-2 bg-neutral-50 border border-neutral-200 rounded-lg text-xs"
          placeholder="Caption (optional)"
        />
      </div>
      <div className="flex flex-col gap-1">
        <button 
          onClick={onDelete}
          className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
          title="Remove"
        >
          <Trash2 size={16} />
        </button>
        <div className="flex flex-col border-t border-neutral-100 pt-1 mt-1">
          <button 
            disabled={!onMoveUp}
            onClick={onMoveUp}
            className={cn(
              "p-1 rounded transition-colors",
              onMoveUp ? "text-neutral-400 hover:bg-neutral-100 hover:text-black" : "text-neutral-200 cursor-not-allowed"
            )}
            title="Move Up"
          >
            <ChevronUp size={16} />
          </button>
          <button 
            disabled={!onMoveDown}
            onClick={onMoveDown}
            className={cn(
              "p-1 rounded transition-colors",
              onMoveDown ? "text-neutral-400 hover:bg-neutral-100 hover:text-black" : "text-neutral-200 cursor-not-allowed"
            )}
            title="Move Down"
          >
            <ChevronDown size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function WorkEditorApp() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [data, setData] = useState<EditableContent | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeARItemId, setActiveARItemId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUploading, setIsUploading] = useState<string | null>(null); // Stores ID of item being uploaded
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [viewMode, setViewMode] = useState<'editor' | 'split' | 'preview'>('split');
  const [activeSection, setActiveSection] = useState<string>('projects');
  const [previewTab, setPreviewTab] = useState<'draft' | 'published'>('draft');
  const [isMobile, setIsMobile] = useState(false);

  // Check for mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Force editor mode on mobile if in split
  useEffect(() => {
    if (isMobile && viewMode === 'split') {
      setViewMode('editor');
    }
  }, [isMobile, viewMode]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync with Firestore
  useEffect(() => {
    if (!user) {
      setData(null);
      return;
    }

    // 1. Sync Settings (theme, site, sections)
    const settingsRef = doc(db, "settings", "portfolio");
    const unsubscribeSettings = onSnapshot(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        const settings = snapshot.data();
        setData(prev => {
          if (!prev) {
            const defaults = createDefaultPortfolio();
            return {
              ...defaults,
              theme: settings.theme || defaults.theme,
              site: settings.site || defaults.site,
              sections: settings.sections || defaults.sections
            };
          }
          return {
            ...prev,
            theme: settings.theme || prev.theme,
            site: settings.site || prev.site,
            sections: settings.sections || prev.sections
          };
        });
      } else {
        // If no settings in Firestore, initialize with defaults
        setData(prev => {
          if (!prev) return createDefaultPortfolio();
          return prev;
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "settings/portfolio");
    });

    // 2. Sync Projects
    const projectsQuery = query(collection(db, "projects"), orderBy("sortOrder", "asc"));
    const unsubscribeProjects = onSnapshot(projectsQuery, (snapshot) => {
      const projects = snapshot.docs.map(doc => ({ ...doc.data() } as Project));
      
      setData(prev => {
        if (!prev) {
          const defaults = createDefaultPortfolio();
          return {
            ...defaults,
            collections: {
              ...defaults.collections,
              projects
            }
          };
        }
        return {
          ...prev,
          collections: {
            ...prev.collections,
            projects
          }
        };
      });

      if (!activeProjectId && projects.length > 0) {
        setActiveProjectId(projects[0].id);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "projects");
    });

    // 3. Sync AR Items
    const arItemsQuery = query(collection(db, "arItems"), orderBy("sortOrder", "asc"));
    const unsubscribeARItems = onSnapshot(arItemsQuery, (snapshot) => {
      const arItems = snapshot.docs.map(doc => ({ ...doc.data() } as ARItem));
      
      setData(prev => {
        if (!prev) {
          const defaults = createDefaultPortfolio();
          return {
            ...defaults,
            collections: {
              ...defaults.collections,
              arItems
            }
          };
        }
        return {
          ...prev,
          collections: {
            ...prev.collections,
            arItems
          }
        };
      });

      if (!activeARItemId && arItems.length > 0) {
        setActiveARItemId(arItems[0].id);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "arItems");
    });

    return () => {
      unsubscribeSettings();
      unsubscribeProjects();
      unsubscribeARItems();
    };
  }, [user]);

  const showMessage = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const activeProject = data?.collections.projects.find(p => p.id === activeProjectId);

  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (!data || !user) return;
    
    // Optimistic update
    setData(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        collections: {
          ...prev.collections,
          projects: prev.collections.projects.map(p => p.id === id ? { ...p, ...updates } : p)
        }
      };
    });
    setHasUnsavedChanges(true);

    try {
      const projectRef = doc(db, "projects", id);
      await updateDoc(projectRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
      setHasUnsavedChanges(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
    }
  };

  const addProject = async () => {
    if (!data || !user) return;
    const newId = `project-${Date.now()}`;
    const newProject: Project = {
      id: newId,
      slug: `new-project-${data.collections.projects.length + 1}`,
      title: "New Project",
      category: "Category",
      tags: [],
      shortDescription: "",
      longDescription: "",
      poster: "https://picsum.photos/seed/new/1920/1080",
      gallery: [],
      additionalAssets: [],
      featured: false,
      visible: true,
      status: 'draft',
      sortOrder: data.collections.projects.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "projects", newId), newProject);
      setActiveProjectId(newId);
      showMessage('New project added', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${newId}`);
    }
  };

  const duplicateProject = async (id: string) => {
    if (!data || !user) return;
    const original = data.collections.projects.find(p => p.id === id);
    if (!original) return;
    
    const newId = `project-${Date.now()}`;
    const duplicate: Project = {
      ...original,
      id: newId,
      title: `${original.title} (Copy)`,
      slug: `${original.slug}-copy`,
      sortOrder: data.collections.projects.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    try {
      await setDoc(doc(db, "projects", newId), duplicate);
      setActiveProjectId(newId);
      showMessage('Project duplicated', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${newId}`);
    }
  };

  const updateARItem = async (id: string, updates: Partial<ARItem>) => {
    if (!data || !user) return;
    
    // Optimistic update
    setData(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        collections: {
          ...prev.collections,
          arItems: prev.collections.arItems.map(item => item.id === id ? { ...item, ...updates } : item)
        }
      };
    });
    setHasUnsavedChanges(true);

    try {
      const itemRef = doc(db, "arItems", id);
      await updateDoc(itemRef, updates);
      setHasUnsavedChanges(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `arItems/${id}`);
    }
  };

  const addARItem = async () => {
    if (!data || !user) return;
    const newId = `ar-${Date.now()}`;
    const newItem: ARItem = {
      id: newId,
      title: "New AR Item",
      description: "",
      thumbnail: "https://picsum.photos/seed/ar/800/800",
      modelUrl: "",
      visible: true,
      sortOrder: data.collections.arItems.length
    };

    try {
      await setDoc(doc(db, "arItems", newId), newItem);
      setActiveARItemId(newId);
      setActiveSection('arItems');
      showMessage("AR Item added successfully", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `arItems/${newId}`);
    }
  };

  const deleteARItem = async (id: string) => {
    if (!data || !user || !confirm("Are you sure you want to delete this AR item?")) return;

    try {
      await deleteDoc(doc(db, "arItems", id));
      if (activeARItemId === id) setActiveARItemId(null);
      showMessage("AR Item deleted successfully", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `arItems/${id}`);
    }
  };

  const duplicateARItem = async (id: string) => {
    if (!data || !user) return;
    const item = data.collections.arItems.find(i => i.id === id);
    if (!item) return;

    const newId = `ar-${Date.now()}`;
    const newItem: ARItem = {
      ...item,
      id: newId,
      title: `${item.title} (Copy)`,
      sortOrder: data.collections.arItems.length
    };

    try {
      await setDoc(doc(db, "arItems", newId), newItem);
      setActiveARItemId(newId);
      showMessage("AR Item duplicated successfully", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `arItems/${newId}`);
    }
  };

  const handlePublish = async () => {
    if (!data || !user) return;
    setIsPublishing(true);
    try {
      // 1. Update all projects to published status
      const batch = writeBatch(db);
      data.collections.projects.forEach(project => {
        if (project.status === 'draft') {
          const projectRef = doc(db, "projects", project.id);
          batch.update(projectRef, { status: 'published' });
        }
      });
      
      // 2. Save a snapshot of the current settings to a 'published' field if needed
      // For now, we'll just update the projects status
      await batch.commit();
      
      showMessage("Site published successfully!", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "publish");
    } finally {
      setIsPublishing(false);
    }
  };

  const deleteProject = async (id: string) => {
    if (!data || !user) return;
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await deleteDoc(doc(db, "projects", id));
        if (activeProjectId === id) {
          setActiveProjectId(data.collections.projects.find(p => p.id !== id)?.id || null);
        }
        showMessage('Project deleted', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    }
  };

  const updateSettings = async (updates: Partial<Pick<EditableContent, 'theme' | 'site' | 'sections'>>) => {
    if (!data || !user) return;

    // Optimistic update
    setData(prev => {
      if (!prev) return prev;
      return { ...prev, ...updates };
    });
    setHasUnsavedChanges(true);

    try {
      const settingsRef = doc(db, "settings", "portfolio");
      await setDoc(settingsRef, {
        theme: updates.theme || data.theme,
        site: updates.site || data.site,
        sections: updates.sections || data.sections,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setHasUnsavedChanges(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "settings/portfolio");
    }
  };

  const handleFileUpload = async (projectId: string, file: File, type: 'poster' | 'cover' | 'gallery' | 'additional', assetId?: string) => {
    if (!user) return;
    
    const fileId = assetId || Date.now().toString();
    const storagePath = `projects/${projectId}/${type}/${fileId}_${file.name}`;
    const storageRef = ref(storage, storagePath);
    
    setIsUploading(assetId || type);
    try {
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      const project = data?.collections.projects.find(p => p.id === projectId);
      if (!project) return;

      if (type === 'poster') {
        await updateProject(projectId, { poster: url, posterStoragePath: storagePath });
      } else if (type === 'cover') {
        await updateProject(projectId, { cover: url, coverStoragePath: storagePath });
      } else if (type === 'gallery') {
        const newGallery = project.gallery.map(item => 
          item.id === assetId ? { ...item, url, storagePath } : item
        );
        await updateProject(projectId, { gallery: newGallery });
      } else if (type === 'additional') {
        const newAssets = (project.additionalAssets || []).map(item => 
          item.id === assetId ? { ...item, url, storagePath } : item
        );
        await updateProject(projectId, { additionalAssets: newAssets });
      }
      
      showMessage('File uploaded successfully', 'success');
    } catch (error) {
      console.error('Upload failed', error);
      showMessage('Upload failed', 'error');
    } finally {
      setIsUploading(null);
    }
  };

  const handleSectionFileUpload = async (section: string, file: File, field: string = 'image') => {
    if (!user || !data) return;
    
    const storagePath = `sections/${section}/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, storagePath);
    
    setIsUploading(section);
    try {
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      const updatedSections = { ...data.sections };
      if (updatedSections[section as keyof typeof data.sections]) {
        (updatedSections[section as keyof typeof data.sections] as any)[field] = url;
      }
      
      await updateSettings({ sections: updatedSections });
      showMessage('Section image updated', 'success');
    } catch (error) {
      console.error('Upload failed', error);
      showMessage('Upload failed', 'error');
    } finally {
      setIsUploading(null);
    }
  };

  const handleCollectionFileUpload = async (collectionName: string, id: string, file: File, field: string) => {
    if (!user || !data) return;
    
    const storagePath = `${collectionName}/${id}/${field}/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, storagePath);
    
    setIsUploading(`${collectionName}_${id}_${field}`);
    try {
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      if (collectionName === 'arItems') {
        await updateARItem(id, { [field]: url });
      } else if (collectionName === 'projects') {
        await updateProject(id, { [field]: url });
      }
      
      showMessage('File uploaded successfully', 'success');
    } catch (error) {
      console.error('Upload failed', error);
      showMessage('Upload failed', 'error');
    } finally {
      setIsUploading(null);
    }
  };

  const handleZipImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsSaving(true);
    const result = await importPortfolioZip(file);
    if (result.success && result.data) {
      try {
        // 1. Sync Settings (theme, site, sections)
        const settingsRef = doc(db, "settings", "portfolio");
        await setDoc(settingsRef, {
          theme: result.data.theme,
          site: result.data.site,
          sections: result.data.sections,
          updatedAt: new Date().toISOString()
        }, { merge: true });

        // 2. Sync Projects
        for (const project of result.data.collections.projects) {
          const firebaseProject: Project = {
            ...project,
            status: project.status || (project.visible ? 'published' : 'draft'),
            createdAt: project.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          await setDoc(doc(db, "projects", project.id), firebaseProject);
        }

        // 3. Sync AR Items if any
        if (result.data.collections.arItems) {
          for (const item of result.data.collections.arItems) {
            await setDoc(doc(db, "arItems", item.id), item);
          }
        }

        showMessage('Portfolio imported and synced to Firestore', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, "import");
      }
    } else {
      showMessage(result.error || 'Import failed', 'error');
    }
    setIsSaving(false);
    e.target.value = ''; // Reset input
  };

  const handleExport = () => {
    if (!data) return;
    exportToJson(data, `portfolio-export-${new Date().toISOString().split('T')[0]}.json`);
    setHasUnsavedChanges(false);
    showMessage('Data exported successfully', 'success');
  };

  const handleReset = () => {
    if (window.confirm('Discard all draft changes and reload from server?')) {
      clearDraft();
      window.location.reload();
    }
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-50">
        <Loader2 className="animate-spin text-neutral-400" size={32} />
      </div>
    );
  }

  const isAdmin = user?.email === 'jurajzacek13@gmail.com';

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-50 p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-neutral-200 text-center space-y-6"
        >
          <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto">
            <LayoutGrid size={32} className="text-white" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">Portfolio Editor</h1>
            <p className="text-neutral-500">Sign in to manage your work and portfolio projects.</p>
          </div>
          <button 
            onClick={loginWithGoogle}
            className="flex items-center justify-center gap-3 w-full p-4 bg-black text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all active:scale-[0.98]"
          >
            <LogIn size={20} />
            Sign in with Google
          </button>
        </motion.div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-50 p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-neutral-200 text-center space-y-6">
          <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">Unauthorized Access</h1>
            <p className="text-neutral-500">
              You are logged in as <span className="font-bold text-black">{user.email}</span>, but this editor is restricted to <span className="font-bold text-black">jurajzacek13@gmail.com</span>.
            </p>
          </div>
          <button 
            onClick={logout}
            className="flex items-center justify-center gap-3 w-full p-4 bg-neutral-100 text-black rounded-2xl font-bold hover:bg-neutral-200 transition-all"
          >
            <LogOut size={20} />
            Sign out and switch account
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-neutral-200 rounded-full"></div>
          <div className="h-4 w-32 bg-neutral-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-neutral-50 text-neutral-900 overflow-hidden font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 320 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="relative flex flex-col bg-white border-r border-neutral-200 z-20"
      >
        <div className="p-6 border-bottom border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <LayoutGrid size={18} className="text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">Work Editor</h1>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 hover:bg-neutral-100 rounded-md text-neutral-400 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Global Settings */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 px-2 mb-2 block">Global Settings</span>
            {[
              { id: 'theme', label: 'Theme & Style', icon: Palette },
              { id: 'site', label: 'Site Settings', icon: Globe },
              { id: 'navigation', label: 'Navigation', icon: Navigation },
              { id: 'footer', label: 'Footer', icon: Layout },
              { id: 'error', label: 'Error Labels', icon: AlertTriangle },
            ].map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id as any)}
                className={cn(
                  "w-full flex items-center gap-3 p-2.5 rounded-xl text-sm font-medium transition-all",
                  activeSection === section.id 
                    ? "bg-black text-white shadow-lg shadow-black/10" 
                    : "text-neutral-500 hover:bg-neutral-100 hover:text-black"
                )}
              >
                <section.icon size={18} />
                {section.label}
              </button>
            ))}
          </div>

          {/* Collections */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 px-2 mb-2 block">Collections</span>
            {[
              { id: 'projects', label: 'Projects', icon: Briefcase },
              { id: 'arItems', label: 'AR Items', icon: Box },
            ].map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id as any)}
                className={cn(
                  "w-full flex items-center gap-3 p-2.5 rounded-xl text-sm font-medium transition-all",
                  activeSection === section.id 
                    ? "bg-black text-white shadow-lg shadow-black/10" 
                    : "text-neutral-500 hover:bg-neutral-100 hover:text-black"
                )}
              >
                <section.icon size={18} />
                {section.label}
              </button>
            ))}
          </div>

          {/* Page Sections */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 px-2 mb-2 block">Page Sections</span>
            {[
              { id: 'hero', label: 'Hero', icon: Monitor },
              { id: 'showreel', label: 'Showreel', icon: Play },
              { id: 'portfolio', label: 'Portfolio Section', icon: List },
              { id: 'about', label: 'About', icon: UserIcon },
              { id: 'services', label: 'Services', icon: Wrench },
              { id: 'pricing', label: 'Pricing', icon: DollarSign },
              { id: 'arShowcase', label: 'AR Showcase', icon: Box },
              { id: 'collaboration', label: 'Collaboration', icon: Users },
              { id: 'contact', label: 'Contact', icon: Mail },
            ].map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id as any)}
                className={cn(
                  "w-full flex items-center gap-3 p-2.5 rounded-xl text-sm font-medium transition-all",
                  activeSection === section.id 
                    ? "bg-black text-white shadow-lg shadow-black/10" 
                    : "text-neutral-500 hover:bg-neutral-100 hover:text-black"
                )}
              >
                <section.icon size={18} />
                {section.label}
              </button>
            ))}
          </div>

          {/* Projects List (only show if projects section is active) */}
          {activeSection === 'projects' && (
            <div className="space-y-1 pt-4 border-t border-neutral-100">
              <div className="flex items-center justify-between px-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Project List</span>
                <button 
                  onClick={addProject}
                  className="p-1 hover:bg-neutral-100 rounded-md text-neutral-600"
                  title="Add Project"
                >
                  <Plus size={16} />
                </button>
              </div>
              
              {data.collections.projects.sort((a, b) => a.sortOrder - b.sortOrder).map(project => (
                <ProjectCard 
                  key={project.id}
                  project={project}
                  isActive={activeProjectId === project.id}
                  onClick={() => setActiveProjectId(project.id)}
                  onDelete={deleteProject}
                  onDuplicate={duplicateProject}
                />
              ))}
            </div>
          )}

          {/* AR Items List */}
          {activeSection === 'arItems' && (
            <div className="space-y-1 pt-4 border-t border-neutral-100">
              <div className="flex items-center justify-between px-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">AR Items List</span>
                <button 
                  onClick={addARItem}
                  className="p-1 hover:bg-neutral-100 rounded-md text-neutral-600"
                  title="Add AR Item"
                >
                  <Plus size={16} />
                </button>
              </div>
              
              {data.collections.arItems.sort((a, b) => a.sortOrder - b.sortOrder).map(item => (
                <div 
                  key={item.id}
                  onClick={() => setActiveARItemId(item.id)}
                  className={cn(
                    "group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200",
                    activeARItemId === item.id 
                      ? "bg-white shadow-sm border border-neutral-200" 
                      : "hover:bg-neutral-100 border border-transparent"
                  )}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-200 flex-shrink-0">
                    <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium truncate">{item.title}</h3>
                    <p className="text-[10px] text-neutral-400 uppercase tracking-widest">{item.category || 'No Category'}</p>
                  </div>
                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); duplicateARItem(item.id); }}
                      className="p-1.5 hover:bg-neutral-200 rounded-md text-neutral-500"
                    >
                      <Copy size={14} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteARItem(item.id); }}
                      className="p-1.5 hover:bg-red-100 rounded-md text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-neutral-100 space-y-2">
          <label className="flex items-center justify-center gap-2 w-full p-2.5 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-sm font-medium transition-colors cursor-pointer">
            <Upload size={16} />
            Import ZIP
            <input type="file" accept=".zip" onChange={handleZipImport} className="hidden" />
          </label>
          <button 
            onClick={handleExport}
            className="flex items-center justify-center gap-2 w-full p-2.5 bg-black text-white hover:bg-neutral-800 rounded-xl text-sm font-medium transition-colors"
          >
            <Download size={16} />
            Export JSON
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-6 z-[60]">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-600"
              >
                <Menu size={20} />
              </button>
            )}
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <span className="capitalize">{activeSection}</span>
              {activeSection === 'projects' && (
                <>
                  <ChevronRight size={14} />
                  <span className="text-neutral-900 font-medium">{activeProject?.title || "No project selected"}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* View Mode Toggles */}
            <div className="hidden lg:flex items-center bg-neutral-100 p-1 rounded-xl">
              <button 
                onClick={() => setViewMode('editor')}
                className={cn(
                  "p-1.5 rounded-lg transition-all flex items-center gap-2 text-xs font-bold",
                  viewMode === 'editor' ? "bg-white text-black shadow-sm" : "text-neutral-400 hover:text-neutral-600"
                )}
              >
                <FileText size={14} />
                Editor
              </button>
              <button 
                onClick={() => setViewMode('split')}
                className={cn(
                  "p-1.5 rounded-lg transition-all flex items-center gap-2 text-xs font-bold",
                  viewMode === 'split' ? "bg-white text-black shadow-sm" : "text-neutral-400 hover:text-neutral-600"
                )}
              >
                <Columns size={14} />
                Split
              </button>
              <button 
                onClick={() => setViewMode('preview')}
                className={cn(
                  "p-1.5 rounded-lg transition-all flex items-center gap-2 text-xs font-bold",
                  viewMode === 'preview' ? "bg-white text-black shadow-sm" : "text-neutral-400 hover:text-neutral-600"
                )}
              >
                <Monitor size={14} />
                Preview
              </button>
            </div>

            {/* Mobile View Toggle */}
            <div className="lg:hidden flex items-center bg-neutral-100 p-1 rounded-xl">
              <button 
                onClick={() => setViewMode('editor')}
                className={cn(
                  "p-1.5 rounded-lg transition-all text-xs font-bold",
                  viewMode === 'editor' ? "bg-white text-black shadow-sm" : "text-neutral-400"
                )}
              >
                Editor
              </button>
              <button 
                onClick={() => setViewMode('preview')}
                className={cn(
                  "p-1.5 rounded-lg transition-all text-xs font-bold",
                  viewMode === 'preview' ? "bg-white text-black shadow-sm" : "text-neutral-400"
                )}
              >
                Preview
              </button>
            </div>

            <div className="h-4 w-[1px] bg-neutral-200" />

            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Logged in as</span>
                <span className="text-xs font-medium text-neutral-600">{user.email}</span>
              </div>
              <button 
                onClick={logout}
                className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
              {hasUnsavedChanges && (
                <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-1 rounded-full flex items-center gap-1">
                  <AlertCircle size={12} />
                  Unsaved Changes
                </span>
              )}
              <button 
                onClick={handleReset}
                className="p-2 text-neutral-400 hover:text-neutral-600 transition-colors"
                title="Reset Draft"
              >
                <Trash2 size={18} />
              </button>

              <button 
                onClick={handlePublish}
                disabled={isPublishing}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                  isPublishing ? "bg-neutral-100 text-neutral-400" : "bg-black text-white hover:bg-neutral-800 shadow-lg shadow-black/10"
                )}
              >
                {isPublishing ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} fill="currentColor" />}
                {isPublishing ? "Publishing..." : "Publish Site"}
              </button>
            </div>
          </div>
        </header>

        {/* Editor Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Editor Panel */}
          <AnimatePresence mode="wait">
            {viewMode !== 'preview' && (
              <motion.div 
                key={activeSection + (activeProject?.id || '')}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={cn(
                  "flex-1 overflow-y-auto bg-white border-r border-neutral-200",
                  viewMode === 'split' ? "max-w-2xl" : "w-full"
                )}
              >
                {activeSection === 'arItems' ? (
                  (() => {
                    const activeARItem = data.collections.arItems.find(i => i.id === activeARItemId);
                    return activeARItem ? (
                      <div className="p-8 max-w-3xl mx-auto space-y-12 pb-32">
                        <section className="space-y-6">
                          <h2 className="text-2xl font-bold tracking-tight">AR Item Details</h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Title</label>
                              <input 
                                type="text" 
                                value={activeARItem.title}
                                onChange={(e) => updateARItem(activeARItem.id, { title: e.target.value })}
                                className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                placeholder="AR Item Title"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Category</label>
                              <input 
                                type="text" 
                                value={activeARItem.category || ""}
                                onChange={(e) => updateARItem(activeARItem.id, { category: e.target.value })}
                                className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                placeholder="e.g. Furniture, Art"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Description</label>
                            <textarea 
                              value={activeARItem.description}
                              onChange={(e) => updateARItem(activeARItem.id, { description: e.target.value })}
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-black outline-none transition-all min-h-[100px]"
                              placeholder="Brief description of the AR experience..."
                            />
                          </div>
                        </section>

                        <section className="space-y-6">
                          <h3 className="text-lg font-bold">Assets</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Thumbnail</label>
                              <div className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group flex items-center justify-center">
                                {activeARItem.thumbnail ? (
                                  <img src={activeARItem.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <ImageIcon size={32} className="text-neutral-300" />
                                )}
                                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                  <Upload size={20} className="text-white" />
                                  <input 
                                    type="file" 
                                    className="hidden" 
                                    onChange={(e) => e.target.files?.[0] && handleCollectionFileUpload('arItems', activeARItem.id, e.target.files[0], 'thumbnail')}
                                  />
                                </label>
                              </div>
                            </div>
                            <div className="space-y-4">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Model URL (.glb / .usdz)</label>
                                <div className="flex gap-2">
                                  <input 
                                    type="text" 
                                    value={activeARItem.modelUrl}
                                    onChange={(e) => updateARItem(activeARItem.id, { modelUrl: e.target.value })}
                                    className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-black outline-none transition-all"
                                    placeholder="https://..."
                                  />
                                  <label className="p-3 bg-neutral-100 hover:bg-neutral-200 rounded-xl cursor-pointer transition-colors">
                                    <Upload size={16} />
                                    <input 
                                      type="file" 
                                      className="hidden" 
                                      onChange={(e) => e.target.files?.[0] && handleCollectionFileUpload('arItems', activeARItem.id, e.target.files[0], 'modelUrl')}
                                    />
                                  </label>
                                </div>
                              </div>
                              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                                <div className="flex gap-3">
                                  <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
                                  <div className="space-y-1">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-amber-900">AR Compatibility</p>
                                    <p className="text-[10px] leading-relaxed text-amber-700">
                                      For best results, use .glb for Android/Web and .usdz for iOS. You can upload either here.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </section>

                        <section className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Visibility & Order</h3>
                            <div className="flex items-center gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input 
                                  type="checkbox" 
                                  checked={activeARItem.visible}
                                  onChange={(e) => updateARItem(activeARItem.id, { visible: e.target.checked })}
                                  className="w-4 h-4 rounded border-neutral-300 text-black focus:ring-black"
                                />
                                <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">Visible</span>
                              </label>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Sort Order</label>
                            <input 
                              type="number" 
                              value={activeARItem.sortOrder}
                              onChange={(e) => updateARItem(activeARItem.id, { sortOrder: parseInt(e.target.value) || 0 })}
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                            />
                          </div>
                        </section>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-neutral-400 space-y-4">
                        <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center">
                          <Box size={32} />
                        </div>
                        <p className="text-sm font-medium">Select an AR item to edit or add a new one.</p>
                      </div>
                    );
                  })()
                ) : activeSection === 'projects' ? (
                  activeProject ? (
                    <div className="p-8 max-w-3xl mx-auto space-y-12 pb-32">
                      {/* Project Header */}
                      <section className="space-y-6">
                        <div className="flex items-center justify-between">
                          <h2 className="text-2xl font-bold tracking-tight">Project Details</h2>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateProject(activeProject.id, { featured: !activeProject.featured })}
                              className={cn(
                                "p-2 rounded-lg transition-all",
                                activeProject.featured ? "bg-amber-50 text-amber-500" : "bg-neutral-50 text-neutral-400 hover:bg-neutral-100"
                              )}
                              title={activeProject.featured ? "Unfeature" : "Feature"}
                            >
                              <Star size={18} fill={activeProject.featured ? "currentColor" : "none"} />
                            </button>
                            <button
                              onClick={() => updateProject(activeProject.id, { visible: !activeProject.visible })}
                              className={cn(
                                "p-2 rounded-lg transition-all",
                                activeProject.visible ? "bg-neutral-50 text-neutral-600" : "bg-red-50 text-red-500"
                              )}
                              title={activeProject.visible ? "Hide" : "Show"}
                            >
                              {activeProject.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Title</label>
                            <input 
                              type="text" 
                              value={activeProject.title}
                              onChange={(e) => updateProject(activeProject.id, { title: e.target.value })}
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Category</label>
                            <input 
                              type="text" 
                              value={activeProject.category}
                              onChange={(e) => updateProject(activeProject.id, { category: e.target.value })}
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Short Description</label>
                          <textarea 
                            value={activeProject.shortDescription}
                            onChange={(e) => updateProject(activeProject.id, { shortDescription: e.target.value })}
                            className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[100px] resize-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Long Description</label>
                          <textarea 
                            value={activeProject.longDescription}
                            onChange={(e) => updateProject(activeProject.id, { longDescription: e.target.value })}
                            className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[200px] resize-none"
                          />
                        </div>
                      </section>

                      {/* Media Section */}
                      <section className="space-y-8">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                          <h2 className="text-2xl font-bold tracking-tight">Media & Assets</h2>
                        </div>

                        {/* Poster Upload */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Poster Image</label>
                          <div className="relative aspect-video rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
                            <img 
                              src={activeProject.poster} 
                              alt="Poster" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                              <div className="bg-white p-3 rounded-full shadow-xl">
                                {isUploading === 'poster' ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                              </div>
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => e.target.files?.[0] && handleFileUpload(activeProject.id, e.target.files[0], 'poster')}
                              />
                            </label>
                          </div>
                        </div>

                        {/* Cover Upload */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Cover Image</label>
                          <div className="relative aspect-[21/9] rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
                            {activeProject.cover ? (
                              <img 
                                src={activeProject.cover} 
                                alt="Cover" 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                <ImageIcon size={48} />
                              </div>
                            )}
                            <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                              <div className="bg-white p-3 rounded-full shadow-xl">
                                {isUploading === 'cover' ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                              </div>
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => e.target.files?.[0] && handleFileUpload(activeProject.id, e.target.files[0], 'cover')}
                              />
                            </label>
                          </div>
                        </div>

                        {/* Gallery */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Gallery</label>
                            <button 
                              onClick={() => {
                                const newId = `media-${Date.now()}`;
                                const newItem: MediaItem = { id: newId, type: 'image', url: 'https://picsum.photos/seed/gallery/1920/1080', caption: 'New Image' };
                                updateProject(activeProject.id, { gallery: [...activeProject.gallery, newItem] });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Image
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            {(activeProject.gallery || []).map((item, idx) => (
                              <div key={item.id} className="relative group aspect-video rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
                                <img src={item.url} alt={item.caption} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-between">
                                  <div className="flex justify-end gap-2">
                                    <label className="p-2 bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer transition-colors">
                                      {isUploading === item.id ? <Loader2 className="animate-spin text-white" size={16} /> : <Upload size={16} className="text-white" />}
                                      <input 
                                        type="file" 
                                        className="hidden" 
                                        onChange={(e) => e.target.files?.[0] && handleFileUpload(activeProject.id, e.target.files[0], 'gallery', item.id)}
                                      />
                                    </label>
                                    <button 
                                      onClick={() => {
                                        const newGallery = (activeProject.gallery || []).filter(g => g.id !== item.id);
                                        updateProject(activeProject.id, { gallery: newGallery });
                                      }}
                                      className="p-2 bg-white/10 hover:bg-red-500/20 rounded-lg text-white transition-colors"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                  <input 
                                    type="text"
                                    value={item.caption}
                                    onChange={(e) => {
                                      const newGallery = (activeProject.gallery || []).map(g => g.id === item.id ? { ...g, caption: e.target.value } : g);
                                      updateProject(activeProject.id, { gallery: newGallery });
                                    }}
                                    placeholder="Caption..."
                                    className="bg-transparent border-b border-white/30 text-white text-xs outline-none focus:border-white transition-colors"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>

                      {/* Project Settings */}
                      <section className="space-y-8">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                          <h2 className="text-2xl font-bold tracking-tight">Project Settings</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">CTA Label</label>
                            <input 
                              type="text" 
                              value={activeProject.ctaLabel || ''}
                              onChange={(e) => updateProject(activeProject.id, { ctaLabel: e.target.value })}
                              placeholder="e.g. Visit Website"
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Accent Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={activeProject.accentColor || '#000000'}
                                onChange={(e) => updateProject(activeProject.id, { accentColor: e.target.value })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={activeProject.accentColor || '#000000'}
                                onChange={(e) => updateProject(activeProject.id, { accentColor: e.target.value })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Sort Order</label>
                            <input 
                              type="number" 
                              value={activeProject.sortOrder}
                              onChange={(e) => updateProject(activeProject.id, { sortOrder: parseInt(e.target.value) || 0 })}
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Year</label>
                            <input 
                              type="text" 
                              value={activeProject.year || ''}
                              onChange={(e) => updateProject(activeProject.id, { year: e.target.value })}
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                        </div>
                      </section>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-6">
                      <div className="w-20 h-20 bg-neutral-50 rounded-3xl flex items-center justify-center text-neutral-300">
                        <LayoutGrid size={40} />
                      </div>
                      <div className="space-y-2 max-w-sm">
                        <h3 className="text-xl font-bold">No project selected</h3>
                        <p className="text-neutral-500">Select a project from the sidebar to start editing its content and media.</p>
                      </div>
                      <button 
                        onClick={addProject}
                        className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all"
                      >
                        <Plus size={20} />
                        Create New Project
                      </button>
                    </div>
                  )
                ) : (
                  <div className="p-8 max-w-3xl mx-auto space-y-12 pb-32">
                    <header className="space-y-2">
                      <h2 className="text-3xl font-bold tracking-tight capitalize">{activeSection} Section</h2>
                      <p className="text-neutral-500">Edit the content and settings for the {activeSection} part of your portfolio.</p>
                    </header>

                    {activeSection === 'hero' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.hero.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, eyebrow: e.target.value } } })}
                            placeholder="e.g. Available for Freelance"
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Main Title</label>
                          <input 
                            type="text" 
                            value={data.sections.hero.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Subtitle</label>
                          <input 
                            type="text" 
                            value={data.sections.hero.subtitle || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, subtitle: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Description</label>
                          <textarea 
                            value={data.sections.hero.description || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, description: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[120px] resize-none"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Primary CTA Label</label>
                            <input 
                              type="text" 
                              value={data.sections.hero.ctaLabel || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, ctaLabel: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Primary CTA Link</label>
                            <input 
                              type="text" 
                              value={data.sections.hero.ctaLink || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, ctaLink: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Secondary CTA Label</label>
                            <input 
                              type="text" 
                              value={data.sections.hero.secondaryCtaLabel || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, secondaryCtaLabel: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Secondary CTA Link</label>
                            <input 
                              type="text" 
                              value={data.sections.hero.secondaryCtaLink || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, secondaryCtaLink: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Availability Label</label>
                            <input 
                              type="text" 
                              value={data.sections.hero.availabilityLabel || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, availabilityLabel: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Scroll Label</label>
                            <input 
                              type="text" 
                              value={data.sections.hero.scrollLabel || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, scrollLabel: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                        </div>

                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Hero Stats</h3>
                            <button 
                              onClick={() => {
                                const newStats = [...(data.sections.hero.stats || []), { label: 'Label', value: 'Value' }];
                                updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, stats: newStats } } });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Stat
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(data.sections.hero.stats || []).map((stat, idx) => (
                              <div key={idx} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3 relative group">
                                <button 
                                  onClick={() => {
                                    const newStats = data.sections.hero.stats?.filter((_, i) => i !== idx);
                                    updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, stats: newStats } } });
                                  }}
                                  className="absolute top-2 right-2 p-1.5 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={14} />
                                </button>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Label</label>
                                  <input 
                                    type="text" 
                                    value={stat.label}
                                    onChange={(e) => {
                                      const newStats = [...(data.sections.hero.stats || [])];
                                      newStats[idx] = { ...stat, label: e.target.value };
                                      updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, stats: newStats } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Value</label>
                                  <input 
                                    type="text" 
                                    value={stat.value}
                                    onChange={(e) => {
                                      const newStats = [...(data.sections.hero.stats || [])];
                                      newStats[idx] = { ...stat, value: e.target.value };
                                      updateSettings({ sections: { ...data.sections, hero: { ...data.sections.hero, stats: newStats } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-xs font-bold"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Hero Background Image</label>
                          <div className="relative aspect-video rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
                            {data.sections.hero.backgroundImage ? (
                              <img src={data.sections.hero.backgroundImage} alt="Hero" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                <ImageIcon size={48} />
                              </div>
                            )}
                            <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                              <div className="bg-white p-3 rounded-full shadow-xl">
                                {isUploading === 'hero' ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                              </div>
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => e.target.files?.[0] && handleSectionFileUpload('hero', e.target.files[0], 'backgroundImage')}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'showreel' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.showreel.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Title</label>
                          <input 
                            type="text" 
                            value={data.sections.showreel.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Description</label>
                          <textarea 
                            value={data.sections.showreel.description || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, description: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[100px] resize-none"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">CTA Label</label>
                            <input 
                              type="text" 
                              value={data.sections.showreel.ctaLabel || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, ctaLabel: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">CTA Link</label>
                            <input 
                              type="text" 
                              value={data.sections.showreel.ctaLink || ''}
                              onChange={(e) => updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, ctaLink: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Video URL</label>
                          <input 
                            type="text" 
                            value={data.sections.showreel.videoUrl}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, videoUrl: e.target.value } } })}
                            placeholder="Direct video link or YouTube/Vimeo"
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>

                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Highlights</h3>
                            <button 
                              onClick={() => {
                                const newHighlights = [...(data.sections.showreel.highlights || []), { title: 'New Highlight', description: 'Highlight description' }];
                                updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, highlights: newHighlights } } });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Highlight
                            </button>
                          </div>
                          <div className="space-y-3">
                            {(data.sections.showreel.highlights || []).map((highlight, idx) => (
                              <div key={idx} className="space-y-3 p-4 bg-neutral-50 rounded-2xl border border-neutral-200 group relative">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Highlight Title</label>
                                  <input 
                                    type="text" 
                                    value={highlight.title}
                                    onChange={(e) => {
                                      const newHighlights = [...(data.sections.showreel.highlights || [])];
                                      newHighlights[idx] = { ...highlight, title: e.target.value };
                                      updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, highlights: newHighlights } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Highlight Description</label>
                                  <input 
                                    type="text" 
                                    value={highlight.description}
                                    onChange={(e) => {
                                      const newHighlights = [...(data.sections.showreel.highlights || [])];
                                      newHighlights[idx] = { ...highlight, description: e.target.value };
                                      updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, highlights: newHighlights } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm"
                                  />
                                </div>
                                <button 
                                  onClick={() => {
                                    const newHighlights = data.sections.showreel.highlights?.filter((_, i) => i !== idx);
                                    updateSettings({ sections: { ...data.sections, showreel: { ...data.sections.showreel, highlights: newHighlights } } });
                                  }}
                                  className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Poster Image</label>
                          <div className="relative aspect-video rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
                            {data.sections.showreel.poster ? (
                              <img src={data.sections.showreel.poster} alt="Showreel Poster" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                <ImageIcon size={48} />
                              </div>
                            )}
                            <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                              <div className="bg-white p-3 rounded-full shadow-xl">
                                {isUploading === 'showreel' ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                              </div>
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => e.target.files?.[0] && handleSectionFileUpload('showreel', e.target.files[0], 'poster')}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'portfolio' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.portfolio.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, portfolio: { ...data.sections.portfolio, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Section Title</label>
                          <input 
                            type="text" 
                            value={data.sections.portfolio.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, portfolio: { ...data.sections.portfolio, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Description</label>
                          <textarea 
                            value={data.sections.portfolio.description || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, portfolio: { ...data.sections.portfolio, description: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[100px] resize-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Helper Text</label>
                          <input 
                            type="text" 
                            value={data.sections.portfolio.helperText || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, portfolio: { ...data.sections.portfolio, helperText: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">View All Projects Label</label>
                          <input 
                            type="text" 
                            value={data.sections.portfolio.viewAllLabel || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, portfolio: { ...data.sections.portfolio, viewAllLabel: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="flex items-center gap-3 p-4 bg-neutral-50 rounded-2xl border border-neutral-200">
                          <input 
                            type="checkbox" 
                            id="filterEnabled"
                            checked={data.sections.portfolio.filterEnabled}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, portfolio: { ...data.sections.portfolio, filterEnabled: e.target.checked } } })}
                            className="w-5 h-5 rounded border-neutral-300 text-black focus:ring-black"
                          />
                          <label htmlFor="filterEnabled" className="text-sm font-bold text-neutral-700 cursor-pointer">Enable Category Filtering</label>
                        </div>
                      </div>
                    )}

                    {activeSection === 'about' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.about.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, about: { ...data.sections.about, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Section Title</label>
                          <input 
                            type="text" 
                            value={data.sections.about.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, about: { ...data.sections.about, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">About Content</label>
                          <textarea 
                            value={data.sections.about.content}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, about: { ...data.sections.about, content: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[300px] resize-none leading-relaxed"
                          />
                        </div>
                        <div className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">About Image</label>
                          <div className="relative aspect-square max-w-sm rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
                            {data.sections.about.image ? (
                              <img src={data.sections.about.image} alt="About" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                <ImageIcon size={48} />
                              </div>
                            )}
                            <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                              <div className="bg-white p-3 rounded-full shadow-xl">
                                {isUploading === 'about' ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                              </div>
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => e.target.files?.[0] && handleSectionFileUpload('about', e.target.files[0])}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'services' && (
                      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.services.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, services: { ...data.sections.services, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Section Title</label>
                          <input 
                            type="text" 
                            value={data.sections.services.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, services: { ...data.sections.services, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Service Items</h3>
                            <button 
                              onClick={() => {
                                const newItems = [...(data.sections.services.items || []), { title: 'New Service', description: 'Description of the service' }];
                                updateSettings({ sections: { ...data.sections, services: { ...data.sections.services, items: newItems } } });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Service
                            </button>
                          </div>
                          
                          <div className="space-y-4">
                            {(data.sections.services.items || []).map((service, idx) => (
                              <div key={idx} className="p-6 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-4 relative group">
                                <button 
                                  onClick={() => {
                                    const newItems = (data.sections.services.items || []).filter((_, i) => i !== idx);
                                    updateSettings({ sections: { ...data.sections, services: { ...data.sections.services, items: newItems } } });
                                  }}
                                  className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={16} />
                                </button>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Title</label>
                                  <input 
                                    type="text" 
                                    value={service.title}
                                    onChange={(e) => {
                                      const newItems = [...(data.sections.services.items || [])];
                                      newItems[idx] = { ...service, title: e.target.value };
                                      updateSettings({ sections: { ...data.sections, services: { ...data.sections.services, items: newItems } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm font-bold"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Description</label>
                                  <textarea 
                                    value={service.description}
                                    onChange={(e) => {
                                      const newItems = [...(data.sections.services.items || [])];
                                      newItems[idx] = { ...service, description: e.target.value };
                                      updateSettings({ sections: { ...data.sections, services: { ...data.sections.services, items: newItems } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm min-h-[80px] resize-none"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'contact' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.contact.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, contact: { ...data.sections.contact, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Section Title</label>
                          <input 
                            type="text" 
                            value={data.sections.contact.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, contact: { ...data.sections.contact, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Description</label>
                          <textarea 
                            value={data.sections.contact.description}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, contact: { ...data.sections.contact, description: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[120px] resize-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Contact Email</label>
                          <input 
                            type="email" 
                            value={data.sections.contact.contactEmail}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, contact: { ...data.sections.contact, contactEmail: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                      </div>
                    )}

                    {activeSection === 'theme' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Primary Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.primaryColor}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, primaryColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.primaryColor}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, primaryColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Background Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.backgroundColor}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, backgroundColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.backgroundColor}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, backgroundColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Surface Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.surfaceColor || '#ffffff'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, surfaceColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.surfaceColor || '#ffffff'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, surfaceColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Text Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.textColor}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, textColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.textColor}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, textColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Accent Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.accentColor || '#000000'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, accentColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.accentColor || '#000000'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, accentColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Border Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.borderColor || '#e5e5e5'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, borderColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.borderColor || '#e5e5e5'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, borderColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Button Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.buttonColor || '#000000'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, buttonColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.buttonColor || '#000000'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, buttonColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Button Text Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={data.theme.buttonTextColor || '#ffffff'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, buttonTextColor: e.target.value } })}
                                className="w-12 h-12 rounded-xl border-none cursor-pointer"
                              />
                              <input 
                                type="text" 
                                value={data.theme.buttonTextColor || '#ffffff'}
                                onChange={(e) => updateSettings({ theme: { ...data.theme, buttonTextColor: e.target.value } })}
                                className="flex-1 p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-sm"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Font Family</label>
                            <select 
                              value={data.theme.fontFamily}
                              onChange={(e) => updateSettings({ theme: { ...data.theme, fontFamily: e.target.value } })}
                              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-medium"
                            >
                              <option value="Inter, sans-serif">Inter (Sans)</option>
                              <option value="'Space Grotesk', sans-serif">Space Grotesk (Modern)</option>
                              <option value="'Playfair Display', serif">Playfair Display (Serif)</option>
                              <option value="'JetBrains Mono', monospace">JetBrains Mono (Technical)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'pricing' && (
                      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.pricing.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Section Title</label>
                          <input 
                            type="text" 
                            value={data.sections.pricing.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Pricing Plans</h3>
                            <button 
                              onClick={() => {
                                const newPlans = [...(data.sections.pricing.plans || []), { name: 'New Plan', price: '$0', features: [], ctaLabel: 'Get Started' }];
                                updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, plans: newPlans } } });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Plan
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {(data.sections.pricing.plans || []).map((plan, idx) => (
                              <div key={idx} className="p-6 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-4 relative group">
                                <button 
                                  onClick={() => {
                                    const newPlans = data.sections.pricing.plans.filter((_, i) => i !== idx);
                                    updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, plans: newPlans } } });
                                  }}
                                  className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={16} />
                                </button>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Plan Name</label>
                                  <input 
                                    type="text" 
                                    value={plan.name}
                                    onChange={(e) => {
                                      const newPlans = [...data.sections.pricing.plans];
                                      newPlans[idx] = { ...plan, name: e.target.value };
                                      updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, plans: newPlans } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm font-bold"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Price</label>
                                  <input 
                                    type="text" 
                                    value={plan.price}
                                    onChange={(e) => {
                                      const newPlans = [...data.sections.pricing.plans];
                                      newPlans[idx] = { ...plan, price: e.target.value };
                                      updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, plans: newPlans } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">CTA Label</label>
                                  <input 
                                    type="text" 
                                    value={plan.ctaLabel}
                                    onChange={(e) => {
                                      const newPlans = [...data.sections.pricing.plans];
                                      newPlans[idx] = { ...plan, ctaLabel: e.target.value };
                                      updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, plans: newPlans } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Features (one per line)</label>
                                  <textarea 
                                    value={plan.features.join('\n')}
                                    onChange={(e) => {
                                      const newPlans = [...data.sections.pricing.plans];
                                      newPlans[idx] = { ...plan, features: e.target.value.split('\n').filter(f => f.trim()) };
                                      updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, plans: newPlans } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-xs min-h-[80px]"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <input 
                                    type="checkbox" 
                                    checked={plan.featured}
                                    onChange={(e) => {
                                      const newPlans = [...data.sections.pricing.plans];
                                      newPlans[idx] = { ...plan, featured: e.target.checked };
                                      updateSettings({ sections: { ...data.sections, pricing: { ...data.sections.pricing, plans: newPlans } } });
                                    }}
                                    id={`featured-${idx}`}
                                  />
                                  <label htmlFor={`featured-${idx}`} className="text-xs font-bold">Featured Plan</label>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'arShowcase' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.arShowcase.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, arShowcase: { ...data.sections.arShowcase, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Section Title</label>
                          <input 
                            type="text" 
                            value={data.sections.arShowcase.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, arShowcase: { ...data.sections.arShowcase, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Subtitle</label>
                          <input 
                            type="text" 
                            value={data.sections.arShowcase.subtitle || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, arShowcase: { ...data.sections.arShowcase, subtitle: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="p-6 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200 text-center space-y-2">
                          <Box className="mx-auto text-neutral-300" size={32} />
                          <p className="text-sm text-neutral-500">AR Items are managed in the Collections tab.</p>
                        </div>
                      </div>
                    )}

                    {activeSection === 'collaboration' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Eyebrow Text</label>
                          <input 
                            type="text" 
                            value={data.sections.collaboration.eyebrow || ''}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, collaboration: { ...data.sections.collaboration, eyebrow: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Section Title</label>
                          <input 
                            type="text" 
                            value={data.sections.collaboration.title}
                            onChange={(e) => updateSettings({ sections: { ...data.sections, collaboration: { ...data.sections.collaboration, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Partner Logos</h3>
                            <label className="flex items-center gap-1 text-xs font-bold text-black hover:underline cursor-pointer">
                              <Plus size={14} />
                              Add Logo
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleSectionFileUpload('collaboration', file, 'logos');
                                  }
                                }}
                              />
                            </label>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {(data.sections.collaboration.logos || []).map((logo, idx) => (
                              <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-white border border-neutral-200 group p-4 flex items-center justify-center">
                                <img src={logo} alt={`Logo ${idx}`} className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                                <button 
                                  onClick={() => {
                                    const newLogos = data.sections.collaboration.logos.filter((_, i) => i !== idx);
                                    updateSettings({ sections: { ...data.sections, collaboration: { ...data.sections.collaboration, logos: newLogos } } });
                                  }}
                                  className="absolute top-2 right-2 p-1.5 bg-white shadow-md rounded-full text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'navigation' && (
                      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <section className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Navigation Links</h3>
                            <button 
                              onClick={() => {
                                const newItems = [...(data.site.navigation.items || []), { label: 'New Link', path: '/' }];
                                updateSettings({ site: { ...data.site, navigation: { ...data.site.navigation, items: newItems } } });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Link
                            </button>
                          </div>
                          <div className="space-y-3">
                            {(data.site.navigation.items || []).map((item, idx) => (
                              <div key={idx} className="flex gap-4 items-end p-4 bg-neutral-50 rounded-2xl border border-neutral-200 relative group">
                                <button 
                                  onClick={() => {
                                    const newItems = (data.site.navigation.items || []).filter((_, i) => i !== idx);
                                    updateSettings({ site: { ...data.site, navigation: { ...data.site.navigation, items: newItems } } });
                                  }}
                                  className="absolute top-2 right-2 p-1.5 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={14} />
                                </button>
                                <div className="flex-1 space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Label</label>
                                  <input 
                                    type="text" 
                                    value={item.label}
                                    onChange={(e) => {
                                      const newItems = [...(data.site.navigation.items || [])];
                                      newItems[idx] = { ...item, label: e.target.value };
                                      updateSettings({ site: { ...data.site, navigation: { ...data.site.navigation, items: newItems } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm"
                                  />
                                </div>
                                <div className="flex-1 space-y-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Path</label>
                                  <input 
                                    type="text" 
                                    value={item.path}
                                    onChange={(e) => {
                                      const newItems = [...(data.site.navigation.items || [])];
                                      newItems[idx] = { ...item, path: e.target.value };
                                      updateSettings({ site: { ...data.site, navigation: { ...data.site.navigation, items: newItems } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-sm"
                                  />
                                </div>
                                <div className="flex items-center gap-2 pb-2">
                                  <input 
                                    type="checkbox" 
                                    checked={item.external}
                                    onChange={(e) => {
                                      const newItems = [...(data.site.navigation.items || [])];
                                      newItems[idx] = { ...item, external: e.target.checked };
                                      updateSettings({ site: { ...data.site, navigation: { ...data.site.navigation, items: newItems } } });
                                    }}
                                    id={`nav-external-${idx}`}
                                  />
                                  <label htmlFor={`nav-external-${idx}`} className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">External</label>
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                        <section className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Logo</label>
                          <div className="relative h-20 w-48 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 group flex items-center justify-center">
                            {data.site.navigation.logo ? (
                              <img src={data.site.navigation.logo} alt="Logo" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="text-neutral-300 text-xs font-bold uppercase">No Logo</div>
                            )}
                            <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                              <Upload size={16} className="text-white" />
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => e.target.files?.[0] && handleSectionFileUpload('navigation', e.target.files[0], 'logo')}
                              />
                            </label>
                          </div>
                        </section>
                      </div>
                    )}

                    {activeSection === 'footer' && (
                      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Footer Text</label>
                            <textarea 
                              value={data.site.footer.text}
                              onChange={(e) => updateSettings({ site: { ...data.site, footer: { ...data.site.footer, text: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[100px]"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Copyright Text</label>
                            <input 
                              type="text" 
                              value={data.site.footer.copyright}
                              onChange={(e) => updateSettings({ site: { ...data.site, footer: { ...data.site.footer, copyright: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                        </div>
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Footer Links</h3>
                            <button 
                              onClick={() => {
                                const newLinks = [...(data.site.footer.links || []), { label: 'New Link', path: '/' }];
                                updateSettings({ site: { ...data.site, footer: { ...data.site.footer, links: newLinks } } });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Link
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(data.site.footer.links || []).map((link, idx) => (
                              <div key={idx} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3 relative group">
                                <button 
                                  onClick={() => {
                                    const newLinks = (data.site.footer.links || []).filter((_, i) => i !== idx);
                                    updateSettings({ site: { ...data.site, footer: { ...data.site.footer, links: newLinks } } });
                                  }}
                                  className="absolute top-2 right-2 p-1.5 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={14} />
                                </button>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Label</label>
                                  <input 
                                    type="text" 
                                    value={link.label}
                                    onChange={(e) => {
                                      const newLinks = [...(data.site.footer.links || [])];
                                      newLinks[idx] = { ...link, label: e.target.value };
                                      updateSettings({ site: { ...data.site, footer: { ...data.site.footer, links: newLinks } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Path</label>
                                  <input 
                                    type="text" 
                                    value={link.path}
                                    onChange={(e) => {
                                      const newLinks = [...(data.site.footer.links || [])];
                                      newLinks[idx] = { ...link, path: e.target.value };
                                      updateSettings({ site: { ...data.site, footer: { ...data.site.footer, links: newLinks } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <input 
                                    type="checkbox" 
                                    checked={link.external}
                                    onChange={(e) => {
                                      const newLinks = [...(data.site.footer.links || [])];
                                      newLinks[idx] = { ...link, external: e.target.checked };
                                      updateSettings({ site: { ...data.site, footer: { ...data.site.footer, links: newLinks } } });
                                    }}
                                    id={`footer-external-${idx}`}
                                  />
                                  <label htmlFor={`footer-external-${idx}`} className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">External</label>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'error' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Error Title</label>
                          <input 
                            type="text" 
                            value={data.site.error.title}
                            onChange={(e) => updateSettings({ site: { ...data.site, error: { ...data.site.error, title: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Error Message</label>
                          <textarea 
                            value={data.site.error.message}
                            onChange={(e) => updateSettings({ site: { ...data.site, error: { ...data.site.error, message: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[120px]"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Button Label</label>
                          <input 
                            type="text" 
                            value={data.site.error.buttonLabel}
                            onChange={(e) => updateSettings({ site: { ...data.site, error: { ...data.site.error, buttonLabel: e.target.value } } })}
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                          />
                        </div>
                      </div>
                    )}

                    {activeSection === 'site' && (
                      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <section className="space-y-6">
                          <h3 className="text-lg font-bold">General Settings</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Site Name</label>
                              <input 
                                type="text" 
                                value={data.site.settings.siteName || ''}
                                onChange={(e) => updateSettings({ site: { ...data.site, settings: { ...data.site.settings, siteName: e.target.value } } })}
                                className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Page Title</label>
                              <input 
                                type="text" 
                                value={data.site.settings.title}
                                onChange={(e) => updateSettings({ site: { ...data.site, settings: { ...data.site.settings, title: e.target.value } } })}
                                className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Site Description</label>
                            <textarea 
                              value={data.site.settings.description}
                              onChange={(e) => updateSettings({ site: { ...data.site, settings: { ...data.site.settings, description: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium min-h-[100px]"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Contact Email</label>
                            <input 
                              type="email" 
                              value={data.site.settings.contactEmail}
                              onChange={(e) => updateSettings({ site: { ...data.site, settings: { ...data.site.settings, contactEmail: e.target.value } } })}
                              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                            />
                          </div>
                        </section>

                        <section className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Social Links</h3>
                            <button 
                              onClick={() => {
                                const newSocials = [...(data.site.settings.socials || []), { platform: 'New Platform', url: 'https://' }];
                                updateSettings({ site: { ...data.site, settings: { ...data.site.settings, socials: newSocials } } });
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
                            >
                              <Plus size={14} />
                              Add Social
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(data.site.settings.socials || []).map((social, idx) => (
                              <div key={idx} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3 relative group">
                                <button 
                                  onClick={() => {
                                    const newSocials = (data.site.settings.socials || []).filter((_, i) => i !== idx);
                                    updateSettings({ site: { ...data.site, settings: { ...data.site.settings, socials: newSocials } } });
                                  }}
                                  className="absolute top-2 right-2 p-1.5 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={14} />
                                </button>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Platform</label>
                                  <input 
                                    type="text" 
                                    value={social.platform}
                                    onChange={(e) => {
                                      const newSocials = [...(data.site.settings.socials || [])];
                                      newSocials[idx] = { ...social, platform: e.target.value };
                                      updateSettings({ site: { ...data.site, settings: { ...data.site.settings, socials: newSocials } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">URL</label>
                                  <input 
                                    type="text" 
                                    value={social.url}
                                    onChange={(e) => {
                                      const newSocials = [...(data.site.settings.socials || [])];
                                      newSocials[idx] = { ...social, url: e.target.value };
                                      updateSettings({ site: { ...data.site, settings: { ...data.site.settings, socials: newSocials } } });
                                    }}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="space-y-6">
                          <h3 className="text-lg font-bold">Assets</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">Favicon</label>
                              <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 group flex items-center justify-center">
                                {data.site.settings.favicon ? (
                                  <img src={data.site.settings.favicon} alt="Favicon" className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="text-neutral-300 text-[10px] font-bold uppercase">No Icon</div>
                                )}
                                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                  <Upload size={14} className="text-white" />
                                  <input 
                                    type="file" 
                                    className="hidden" 
                                    onChange={(e) => e.target.files?.[0] && handleSectionFileUpload('site', e.target.files[0], 'favicon')}
                                  />
                                </label>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">OG Image (Social Share)</label>
                              <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 group flex items-center justify-center">
                                {data.site.settings.ogImage ? (
                                  <img src={data.site.settings.ogImage} alt="OG" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="text-neutral-300 text-xs font-bold uppercase">No Image</div>
                                )}
                                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                  <Upload size={16} className="text-white" />
                                  <input 
                                    type="file" 
                                    className="hidden" 
                                    onChange={(e) => e.target.files?.[0] && handleSectionFileUpload('site', e.target.files[0], 'ogImage')}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        </section>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Preview Panel */}
          <AnimatePresence mode="wait">
            {viewMode !== 'editor' && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={cn(
                  "flex-1 flex flex-col bg-neutral-100 relative",
                  viewMode === 'split' ? "hidden lg:flex" : "flex"
                )}
              >
                {/* Preview Tabs */}
                <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 flex items-center bg-white/80 backdrop-blur-md p-1 rounded-2xl shadow-xl border border-white/20">
                  <button 
                    onClick={() => setPreviewTab('draft')}
                    className={cn(
                      "px-6 py-2 rounded-xl text-xs font-bold transition-all",
                      previewTab === 'draft' ? "bg-black text-white shadow-lg" : "text-neutral-400 hover:text-neutral-600"
                    )}
                  >
                    Draft
                  </button>
                  <button 
                    onClick={() => setPreviewTab('published')}
                    className={cn(
                      "px-6 py-2 rounded-xl text-xs font-bold transition-all",
                      previewTab === 'published' ? "bg-black text-white shadow-lg" : "text-neutral-400 hover:text-neutral-600"
                    )}
                  >
                    Published
                  </button>
                </div>

                <div className="flex-1 overflow-hidden">
                  <div className="h-full w-full overflow-y-auto bg-white shadow-2xl">
                    <PortfolioView data={data} previewMode={previewTab} isEmbedded={true} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating Messages */}
        <AnimatePresence>
          {message && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className={cn(
                "fixed bottom-8 right-8 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 z-50",
                message.type === 'success' ? "bg-black text-white" : 
                message.type === 'error' ? "bg-red-600 text-white" : "bg-neutral-800 text-white"
              )}
            >
              {message.type === 'success' ? <Check size={18} /> : 
               message.type === 'error' ? <AlertCircle size={18} /> : <Settings size={18} />}
              <span className="text-sm font-bold">{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
