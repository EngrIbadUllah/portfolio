'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  MessageSquare,
  Sparkles,
  User,
  Cpu,
  Layers,
  Briefcase,
  Star,
  Mail,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Shield,
  Save,
  X,
  Eye,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Copy,
  Check,
  ArrowUp,
  ArrowDown,
  Palette,
  Settings as SettingsIcon,
  Database,
  Download,
  RotateCcw,
  FileText,
  Compass,
  Code2,
  Rocket,
  Search,
  Sliders,
  Globe,
  Lock,
  ChevronRight,
  TrendingUp,
  MapPin,
  CheckSquare,
  Square,
} from 'lucide-react';

const PALETTE_PRESETS = [
  { name: 'Cobalt Studio', primary: '#4263EB', secondary: '#0B0C0E', accent: '#748ffc' },
  { name: 'Obsidian Minimal', primary: '#2563EB', secondary: '#090A0C', accent: '#60A5FA' },
  { name: 'Indigo Creative', primary: '#6366F1', secondary: '#0A0A12', accent: '#A5B4FC' },
  { name: 'Emerald Tech', primary: '#10B981', secondary: '#061410', accent: '#34D399' },
  { name: 'Amber Forge', primary: '#D97706', secondary: '#130F08', accent: '#FBBF24' },
  { name: 'Crimson Edge', primary: '#E11D48', secondary: '#140608', accent: '#FB7185' },
];

const RADIUS_OPTIONS = [
  { label: 'Subtle (rounded-lg)', value: 'rounded-lg' },
  { label: 'Modern (rounded-xl)', value: 'rounded-xl' },
  { label: 'Studio (rounded-2xl)', value: 'rounded-2xl' },
  { label: 'Soft (rounded-3xl)', value: 'rounded-3xl' },
];

const STATUS_OPTIONS = ['Planned', 'Prototype', 'In Progress', 'Completed', 'Live Platform'];
const ICON_OPTIONS = ['Globe', 'Code2', 'TrendingUp', 'MapPin', 'Layout', 'Zap', 'Compass', 'Rocket', 'Layers', 'Cpu'];

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Database Content State
  const [data, setData] = useState({
    hero: {},
    about: {},
    skills: [],
    projects: [],
    experience: [],
    services: [],
    testimonials: [],
    contact: {},
    settings: {},
    theme: {
      primaryColor: '#4263EB',
      secondaryColor: '#0B0C0E',
      accentColor: '#748ffc',
      borderRadius: 'rounded-2xl',
      fontPreset: 'Inter / Space Grotesk',
      enableAnimations: true,
      sectionVisibility: {
        hero: true,
        about: true,
        experience: true,
        projects: true,
        services: true,
        configurator: true,
        process: true,
        skills: true,
        testimonials: false,
        contact: true,
      },
    },
    process: [],
    media: [],
  });

  const [messages, setMessages] = useState([]);
  const [backups, setBackups] = useState([]);
  const [mediaList, setMediaList] = useState([]);

  // Search & Filter States
  const [projectSearch, setProjectSearch] = useState('');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('all');
  const [mediaSearch, setMediaSearch] = useState('');

  // Media Picker Drawer / Modal State
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerCallback, setMediaPickerCallback] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(null);

  // Modals
  const [projectModal, setProjectModal] = useState({ open: false, isEdit: false, data: null });
  const [serviceModal, setServiceModal] = useState({ open: false, isEdit: false, data: null });
  const [skillModal, setSkillModal] = useState({ open: false, isEdit: false, data: null });
  const [experienceModal, setExperienceModal] = useState({ open: false, isEdit: false, data: null });
  const [testimonialModal, setTestimonialModal] = useState({ open: false, isEdit: false, data: null });
  const [processModal, setProcessModal] = useState({ open: false, isEdit: false, data: null });
  const [messageViewModal, setMessageViewModal] = useState(null);

  // File Upload State
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(text);
    showToast('Asset URL copied to clipboard');
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // 1. Fetch full content
      const contentRes = await fetch('/api/content/all');
      if (contentRes.ok) {
        const json = await contentRes.json();
        if (json.success && json.data) {
          setData(json.data);
          if (json.data.media) setMediaList(json.data.media);
        }
      }

      // 2. Fetch messages
      const msgRes = await fetch('/api/contact');
      if (msgRes.ok) {
        const msgJson = await msgRes.json();
        if (msgJson.success) {
          setMessages(msgJson.messages || []);
        }
      }

      // 3. Fetch media
      const mediaRes = await fetch('/api/media');
      if (mediaRes.ok) {
        const mJson = await mediaRes.json();
        if (mJson.success && Array.isArray(mJson.data)) {
          setMediaList(mJson.data);
        }
      }

      // 4. Fetch backups
      const bRes = await fetch('/api/backup');
      if (bRes.ok) {
        const bJson = await bRes.json();
        if (bJson.success && Array.isArray(bJson.data)) {
          setBackups(bJson.data);
        }
      }
    } catch (err) {
      showToast('Error loading CMS data from server', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Section Save Handler
  const handleSaveSection = async (sectionName, updatedContent) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/content/${sectionName}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedContent),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setData((prev) => ({ ...prev, [sectionName]: json.data }));
        showToast(`${sectionName.toUpperCase()} saved & synchronized successfully!`);
      } else {
        showToast(json.message || 'Failed to save section', 'error');
      }
    } catch (err) {
      showToast('A network error occurred while saving', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Generic Item Operations
  const handleCreateItem = async (collection, itemData) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/content/${collection}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setData((prev) => ({
          ...prev,
          [collection]: [json.data, ...(prev[collection] || [])],
        }));
        showToast('Created successfully!');
        return true;
      } else {
        showToast(json.message || 'Failed to create item', 'error');
        return false;
      }
    } catch (err) {
      showToast('A network error occurred', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateItem = async (collection, id, updates) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/content/${collection}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setData((prev) => ({
          ...prev,
          [collection]: (prev[collection] || []).map((item) =>
            item.id === id || item.slug === id ? json.data : item
          ),
        }));
        showToast('Updated successfully!');
        return true;
      } else {
        showToast(json.message || 'Failed to update item', 'error');
        return false;
      }
    } catch (err) {
      showToast('A network error occurred', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (collection, id) => {
    if (!confirm('Are you sure you wish to delete this item? This action is permanent.')) {
      return;
    }

    try {
      const res = await fetch(`/api/content/${collection}?id=${id}`, {
        method: 'DELETE',
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setData((prev) => ({
          ...prev,
          [collection]: (prev[collection] || []).filter(
            (item) => item.id !== id && item.slug !== id
          ),
        }));
        showToast('Deleted successfully!');
      } else {
        showToast(json.message || 'Failed to delete item', 'error');
      }
    } catch (err) {
      showToast('A network error occurred', 'error');
    }
  };

  // Reorder Item Handler (Move up / down)
  const handleReorder = async (collection, index, direction) => {
    const list = [...(data[collection] || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    const [moved] = list.splice(index, 1);
    list.splice(targetIndex, 0, moved);

    // Optimistic UI update
    setData((prev) => ({ ...prev, [collection]: list }));

    try {
      const itemIds = list.map((i) => i.id);
      const res = await fetch(`/api/content/${collection}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reorder', itemIds }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast('Failed to persist order', 'error');
        fetchAllData();
      } else {
        showToast('Order updated & saved.');
      }
    } catch (err) {
      showToast('Failed to save reordered items', 'error');
    }
  };

  // Toggle Published State directly from table
  const handleTogglePublish = async (collection, item) => {
    const newStatus = item.published === false ? true : false;
    await handleUpdateItem(collection, item.id, { published: newStatus });
  };

  // Direct File Upload to Media Library
  const handleFileUpload = async (e, onComplete) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt', file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (res.ok && json.success) {
        showToast('File uploaded and added to Media Library!');
        if (json.media) {
          setMediaList((prev) => [json.media, ...prev]);
        }
        if (onComplete) {
          onComplete(json.url);
        }
      } else {
        showToast(json.message || 'Upload failed', 'error');
      }
    } catch (err) {
      showToast('Upload failed due to network error', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Delete Media Asset
  const handleDeleteMedia = async (id) => {
    if (!confirm('Permanently delete this media asset? Any sections using this URL will lose their image.')) {
      return;
    }
    try {
      const res = await fetch(`/api/media?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (res.ok && json.success) {
        setMediaList((prev) => prev.filter((m) => m.id !== id));
        showToast('Media asset deleted.');
      } else {
        showToast(json.message || 'Failed to delete media', 'error');
      }
    } catch (err) {
      showToast('Network error deleting media', 'error');
    }
  };

  // Open Media Picker Drawer
  const openMediaPicker = (onSelectCallback) => {
    setMediaPickerCallback(() => onSelectCallback);
    setMediaPickerOpen(true);
  };

  const handleSelectMedia = (url) => {
    if (mediaPickerCallback) {
      mediaPickerCallback(url);
    }
    setMediaPickerOpen(false);
  };

  // Backup & Restore Actions
  const handleCreateBackup = async () => {
    const note = prompt('Enter a label or note for this snapshot (optional):', 'Pre-update snapshot');
    if (note === null) return;

    setSaving(true);
    try {
      const res = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setBackups((prev) => [json.data, ...prev]);
        showToast('Database snapshot created successfully!');
      } else {
        showToast(json.message || 'Failed to create backup', 'error');
      }
    } catch (err) {
      showToast('Error creating backup', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreBackup = async (backupId) => {
    if (!confirm(`CAUTION: Restoring this backup will replace current website content with the snapshot data. Are you sure?`)) {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/backup', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backupId }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        showToast('Backup restored successfully! Reloading data...');
        fetchAllData();
      } else {
        showToast(json.message || 'Failed to restore backup', 'error');
      }
    } catch (err) {
      showToast('Error restoring backup', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Message Actions
  const handleToggleMessageRead = async (id) => {
    try {
      const res = await fetch(`/api/contact?id=${id}`, { method: 'PATCH' });
      const json = await res.json();
      if (res.ok && json.success) {
        setMessages((prev) =>
          prev.map((msg) => (msg.id === id ? { ...msg, isRead: !msg.isRead } : msg))
        );
        showToast('Message status updated.');
      }
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!confirm('Permanently delete this message?')) return;
    try {
      const res = await fetch(`/api/contact?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (res.ok && json.success) {
        setMessages((prev) => prev.filter((msg) => msg.id !== id));
        showToast('Message deleted.');
        if (messageViewModal?.id === id) setMessageViewModal(null);
      }
    } catch (err) {
      showToast('Failed to delete message', 'error');
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080A] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#4263EB] flex items-center justify-center animate-pulse shadow-lg shadow-[#4263EB]/40">
            <RefreshCw className="w-6 h-6 text-white animate-spin" />
          </div>
          <div className="text-center">
            <h2 className="text-base font-bold font-heading text-white">Loading IBAD ULLAH TECH CMS</h2>
            <p className="text-xs text-slate-400 mt-1">Connecting to dynamic database &amp; media engine...</p>
          </div>
        </div>
      </div>
    );
  }

  // Filtered lists
  const filteredProjects = (data.projects || []).filter((p) => {
    const matchesSearch =
      (p.title || '').toLowerCase().includes(projectSearch.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(projectSearch.toLowerCase());
    const matchesCategory =
      projectCategoryFilter === 'all' ||
      (p.category || '').toLowerCase().includes(projectCategoryFilter.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const filteredMedia = mediaList.filter((m) =>
    (m.name || '').toLowerCase().includes(mediaSearch.toLowerCase()) ||
    (m.alt || '').toLowerCase().includes(mediaSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#07080A] text-slate-100 flex flex-col font-sans selection:bg-[#4263EB] selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl text-xs sm:text-sm font-medium border backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200 shadow-emerald-950/50'
                : 'bg-rose-950/90 border-rose-500/40 text-rose-200 shadow-rose-950/50'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Application Header */}
      <header className="sticky top-0 z-40 bg-[#0B0C0E]/95 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#4263EB] flex items-center justify-center text-white font-bold font-heading text-sm shadow-md shadow-[#4263EB]/30">
            I
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold font-heading text-white tracking-tight">
                IBAD ULLAH TECH
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                Dynamic CMS Live
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Complete Website Content, Media &amp; Design Engine
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchAllData}
            title="Refresh database state"
            className="p-2 text-slate-400 hover:text-white hover:bg-white/[0.06] rounded-xl transition-colors border border-white/[0.08]"
          >
            <RefreshCw className={`w-4 h-4 ${saving ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleCreateBackup}
            disabled={saving}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl transition-all"
            title="Save quick snapshot"
          >
            <Database className="w-3.5 h-3.5 text-[#748ffc]" />
            <span>Snapshot</span>
          </button>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#4263EB] hover:bg-[#3b5bdb] rounded-xl shadow-sm transition-all"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 rounded-xl transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">

        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-[#090A0D] border-r border-white/[0.08] p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto shrink-0">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 hidden md:block">
            Core Engine
          </div>

          {[
            { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
            { id: 'media', label: 'Media Library', icon: ImageIcon, badge: mediaList.length },
            { id: 'settings', label: 'Global Settings & SEO', icon: SettingsIcon },
            { id: 'theme', label: 'Design & Appearance', icon: Palette },
            { id: 'messages', label: 'Form Inquiries', icon: MessageSquare, badge: unreadCount, badgeColor: 'bg-rose-500' },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  isActive
                    ? 'bg-[#4263EB] text-white shadow-md shadow-[#4263EB]/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.badgeColor
                        ? `${item.badgeColor} text-white`
                        : isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white/[0.08] text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="px-3 py-2 mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 hidden md:block border-t border-white/[0.06] pt-3">
            Content Sections
          </div>

          {[
            { id: 'hero', label: 'Hero Section', icon: Sparkles },
            { id: 'about', label: 'About Me & Bio', icon: User },
            { id: 'projects', label: 'Projects Manager', icon: Layers, count: (data.projects || []).length },
            { id: 'services', label: 'Services & Pricing', icon: Briefcase, count: (data.services || []).length },
            { id: 'process', label: 'Process Steps', icon: Compass, count: (data.process || []).length },
            { id: 'skills', label: 'Skills & Tech', icon: Cpu, count: (data.skills || []).length },
            { id: 'experience', label: 'Experience & Milestones', icon: AwardIconFallback },
            { id: 'testimonials', label: 'Testimonials', icon: Star, count: (data.testimonials || []).length },
            { id: 'contact', label: 'Contact Details', icon: Mail },
            { id: 'backups', label: 'Backups & Snapshots', icon: Database, count: backups.length },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  isActive
                    ? 'bg-[#4263EB] text-white shadow-md shadow-[#4263EB]/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white/[0.08] text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Content Pane */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto bg-[#07080A]">

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-6xl mx-auto">
              <div>
                <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
                  Management Center
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white">
                  Welcome to IBAD ULLAH TECH CMS
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Every change you make here is written atomically to the live database and rendered on the public website.
                </p>
              </div>

              {/* Metric Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-[#0E0F14] border border-white/[0.08] shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Published Projects</span>
                    <Layers className="w-4 h-4 text-[#748ffc]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-heading text-white">
                    {(data.projects || []).filter((p) => p.published !== false).length}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    of {(data.projects || []).length} total projects
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#0E0F14] border border-white/[0.08] shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Active Services</span>
                    <Briefcase className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-heading text-white">
                    {(data.services || []).filter((s) => s.published !== false).length}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    of {(data.services || []).length} studio disciplines
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#0E0F14] border border-white/[0.08] shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Media Assets</span>
                    <ImageIcon className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-heading text-white">
                    {mediaList.length}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    In persistent media library
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#0E0F14] border border-white/[0.08] shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Client Inquiries</span>
                    <MessageSquare className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-heading text-white">
                    {unreadCount}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    unread / {messages.length} total received
                  </p>
                </div>
              </div>

              {/* Quick Action Bar */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-[#4263EB]/15 via-purple-500/10 to-transparent border border-[#4263EB]/25 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold font-heading text-white">Quick CMS Actions</h3>
                  <p className="text-xs text-slate-400">Publish content, add media, or customize styling instantly</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => setProjectModal({ open: true, isEdit: false, data: null })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Project</span>
                  </button>
                  <button
                    onClick={() => setServiceModal({ open: true, isEdit: false, data: null })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-semibold border border-white/[0.1] transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Service</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('media')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-semibold border border-white/[0.1] transition-all"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#748ffc]" />
                    <span>Upload Media</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('theme')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-semibold border border-white/[0.1] transition-all"
                  >
                    <Palette className="w-3.5 h-3.5 text-amber-400" />
                    <span>Theme &amp; Visibility</span>
                  </button>
                </div>
              </div>

              {/* Database & Architecture Overview Card */}
              <div className="p-6 rounded-2xl bg-[#0E0F14] border border-white/[0.08] space-y-3">
                <div className="flex items-center gap-2.5">
                  <Database className="w-5 h-5 text-[#748ffc]" />
                  <h3 className="text-base font-bold font-heading text-white">Database &amp; Storage Architecture</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  The CMS currently operates on an atomic, file-backed JSON database at <code className="text-[#748ffc] bg-white/[0.05] px-1.5 py-0.5 rounded">data/db.json</code> with static media stored in <code className="text-[#748ffc] bg-white/[0.05] px-1.5 py-0.5 rounded">public/uploads/</code>. All writes are verified and authenticated with JWT session tokens.
                </p>
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-200 flex items-start gap-3">
                  <Shield className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Production Deployment Note:</span>
                    For serverless cloud hosts like Vercel or Netlify where the local filesystem is ephemeral, simply connect your Supabase project URL &amp; Service Role key. The architecture is modular and ready for direct Supabase Postgres migration without frontend code changes.
                  </div>
                </div>
              </div>

              {/* Recent Inquiries Quick View */}
              <div className="p-6 rounded-2xl bg-[#0E0F14] border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#748ffc]" />
                    <h3 className="text-base font-bold font-heading text-white">Recent Client Inquiries</h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('messages')}
                    className="text-xs font-semibold text-[#748ffc] hover:underline"
                  >
                    View All ({messages.length}) &rarr;
                  </button>
                </div>

                {messages.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No inquiries received yet.</p>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {messages.slice(0, 3).map((m) => (
                      <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white truncate">{m.name}</span>
                            {!m.isRead && (
                              <span className="w-2 h-2 rounded-full bg-rose-500" title="Unread" />
                            )}
                            <span className="text-[10px] text-slate-500">
                              {new Date(m.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate mt-0.5">{m.message}</p>
                        </div>
                        <button
                          onClick={() => setMessageViewModal(m)}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-medium text-slate-300 shrink-0"
                        >
                          Read
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MEDIA LIBRARY */}
          {activeTab === 'media' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
                    Asset Manager
                  </span>
                  <h2 className="text-2xl font-bold font-heading text-white">Dedicated Media Library</h2>
                  <p className="text-xs text-slate-400">
                    Upload, organize, preview, and copy persistent URLs for website assets, logos, and screenshots.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => handleFileUpload(e)}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <Upload className={`w-3.5 h-3.5 ${uploading ? 'animate-spin' : ''}`} />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search media by filename or description..."
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#4263EB]"
                />
              </div>

              {/* Media Grid */}
              {filteredMedia.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-[#0E0F14] border border-white/[0.08] space-y-3">
                  <ImageIcon className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="text-sm font-semibold text-slate-400">No media assets found</p>
                  <p className="text-xs text-slate-500">Upload your first image to populate the media library.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredMedia.map((m) => (
                    <div
                      key={m.id}
                      className="group rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden flex flex-col justify-between hover:border-[#4263EB]/50 transition-all shadow-sm"
                    >
                      <div
                        onClick={() => setPreviewImage(m.url)}
                        className="relative aspect-video bg-black/40 overflow-hidden cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.url}
                          alt={m.alt || m.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Eye className="w-5 h-5 text-white" />
                        </div>
                      </div>

                      <div className="p-3">
                        <p className="text-xs font-semibold text-white truncate" title={m.name}>
                          {m.name}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                          <span>{m.size ? `${(m.size / 1024).toFixed(0)} KB` : 'Asset'}</span>
                          <span>{m.type?.split('/')[1] || 'img'}</span>
                        </div>

                        <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-white/[0.06]">
                          <button
                            onClick={() => copyToClipboard(m.url)}
                            className="flex-1 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[11px] font-medium text-slate-300 flex items-center justify-center gap-1"
                          >
                            {copiedUrl === m.url ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>Copy URL</span>
                          </button>
                          <button
                            onClick={() => handleDeleteMedia(m.id)}
                            className="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                            title="Delete Media"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GLOBAL SETTINGS & SEO */}
          {activeTab === 'settings' && (
            <SettingsManager
              settings={data.settings || {}}
              onSave={(updated) => handleSaveSection('settings', updated)}
              saving={saving}
              onOpenMediaPicker={openMediaPicker}
            />
          )}

          {/* TAB 4: DESIGN & THEME */}
          {activeTab === 'theme' && (
            <ThemeManager
              theme={data.theme || {}}
              onSave={(updated) => handleSaveSection('theme', updated)}
              saving={saving}
            />
          )}

          {/* TAB 5: HERO SECTION */}
          {activeTab === 'hero' && (
            <HeroManager
              hero={data.hero || {}}
              onSave={(updated) => handleSaveSection('hero', updated)}
              saving={saving}
              onOpenMediaPicker={openMediaPicker}
            />
          )}

          {/* TAB 6: ABOUT ME */}
          {activeTab === 'about' && (
            <AboutManager
              about={data.about || {}}
              onSave={(updated) => handleSaveSection('about', updated)}
              saving={saving}
              onOpenMediaPicker={openMediaPicker}
            />
          )}

          {/* TAB 7: PROJECTS MANAGER */}
          {activeTab === 'projects' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
                    Portfolio Showcase
                  </span>
                  <h2 className="text-2xl font-bold font-heading text-white">Projects Manager</h2>
                  <p className="text-xs text-slate-400">
                    Create, edit, publish/unpublish, reorder, and link multiple screenshots for project case studies.
                  </p>
                </div>

                <button
                  onClick={() => setProjectModal({ open: true, isEdit: false, data: null })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Project</span>
                </button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#4263EB]"
                  />
                </div>
                <select
                  value={projectCategoryFilter}
                  onChange={(e) => setProjectCategoryFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-slate-300 focus:outline-none focus:border-[#4263EB]"
                >
                  <option value="all">All Categories</option>
                  <option value="software">Custom Software &amp; ERP</option>
                  <option value="web">Web Applications</option>
                </select>
              </div>

              {/* Projects Table / List */}
              <div className="rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden">
                <div className="divide-y divide-white/[0.06]">
                  {filteredProjects.map((p, index) => (
                    <div
                      key={p.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-4">
                        {/* Order Reorder Buttons */}
                        <div className="flex flex-col gap-1 shrink-0">
                          <button
                            onClick={() => handleReorder('projects', index, 'up')}
                            disabled={index === 0}
                            className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleReorder('projects', index, 'down')}
                            disabled={index === (data.projects || []).length - 1}
                            className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Thumbnail */}
                        <div className="w-14 h-10 rounded-lg bg-black/40 overflow-hidden shrink-0 border border-white/[0.08]">
                          {p.image || p.img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.image || p.img}
                              alt={p.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-600">
                              <Layers className="w-4 h-4" />
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold font-heading text-white">{p.title}</h3>
                            <span className="text-[10px] font-mono text-slate-500">/{p.slug}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/[0.05] text-slate-300">
                              {p.status || 'Active'}
                            </span>
                            {p.featured && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5 max-w-xl">
                            {p.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {/* Publish/Unpublish Toggle */}
                        <button
                          onClick={() => handleTogglePublish('projects', p)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                            p.published !== false
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}
                        >
                          {p.published !== false ? 'Published' : 'Draft / Hidden'}
                        </button>

                        <Link
                          href={`/project/${p.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white"
                          title="View Case Study"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          onClick={() => setProjectModal({ open: true, isEdit: true, data: p })}
                          className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white"
                          title="Edit Project"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteItem('projects', p.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: SERVICES & PRICING */}
          {activeTab === 'services' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
                    Studio Offerings
                  </span>
                  <h2 className="text-2xl font-bold font-heading text-white">Services &amp; Pricing Manager</h2>
                  <p className="text-xs text-slate-400">
                    Manage service disciplines, deliverables, custom pricing quotes, and display hierarchy.
                  </p>
                </div>

                <button
                  onClick={() => setServiceModal({ open: true, isEdit: false, data: null })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Service</span>
                </button>
              </div>

              {/* Services List */}
              <div className="rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden">
                <div className="divide-y divide-white/[0.06]">
                  {(data.services || []).map((s, index) => (
                    <div
                      key={s.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-4">
                        <div className="flex flex-col gap-1 shrink-0">
                          <button
                            onClick={() => handleReorder('services', index, 'up')}
                            disabled={index === 0}
                            className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleReorder('services', index, 'down')}
                            disabled={index === (data.services || []).length - 1}
                            className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold font-heading text-white">{s.title}</h3>
                            <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 rounded-full bg-white/[0.05]">
                              {s.badge || 'Available'}
                            </span>
                            {s.price && (
                              <span className="text-xs font-bold text-[#748ffc] bg-[#4263EB]/15 px-2.5 py-0.5 rounded-full border border-[#4263EB]/30">
                                {s.price}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5 max-w-xl">
                            {s.description}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Deliverables: {(s.features || []).length} items
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => handleTogglePublish('services', s)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                            s.published !== false
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}
                        >
                          {s.published !== false ? 'Published' : 'Hidden'}
                        </button>

                        <button
                          onClick={() => setServiceModal({ open: true, isEdit: true, data: s })}
                          className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white"
                          title="Edit Service"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteItem('services', s.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          title="Delete Service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: PROCESS STEPS */}
          {activeTab === 'process' && (
            <ProcessManager
              processList={data.process || []}
              onSave={(updatedList) => handleSaveSection('process', updatedList)}
              saving={saving}
            />
          )}

          {/* TAB 10: SKILLS & EXPERIENCE */}
          {activeTab === 'skills' && (
            <SkillsManager
              skills={data.skills || []}
              onCreateSkill={(item) => handleCreateItem('skills', item)}
              onUpdateSkill={(id, updates) => handleUpdateItem('skills', id, updates)}
              onDeleteSkill={(id) => handleDeleteItem('skills', id)}
              saving={saving}
            />
          )}

          {activeTab === 'experience' && (
            <ExperienceManager
              experience={data.experience || []}
              onCreateExp={(item) => handleCreateItem('experience', item)}
              onUpdateExp={(id, updates) => handleUpdateItem('experience', id, updates)}
              onDeleteExp={(id) => handleDeleteItem('experience', id)}
              saving={saving}
            />
          )}

          {/* TAB 11: TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <TestimonialsManager
              testimonials={data.testimonials || []}
              onCreateTestimonial={(item) => handleCreateItem('testimonials', item)}
              onUpdateTestimonial={(id, updates) => handleUpdateItem('testimonials', id, updates)}
              onDeleteTestimonial={(id) => handleDeleteItem('testimonials', id)}
              onOpenMediaPicker={openMediaPicker}
              saving={saving}
            />
          )}

          {/* TAB 12: CONTACT */}
          {activeTab === 'contact' && (
            <ContactManager
              contact={data.contact || {}}
              onSave={(updated) => handleSaveSection('contact', updated)}
              saving={saving}
            />
          )}

          {/* TAB 13: MESSAGES / INQUIRIES */}
          {activeTab === 'messages' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div>
                <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
                  Communications
                </span>
                <h2 className="text-2xl font-bold font-heading text-white">Client Inquiries</h2>
                <p className="text-xs text-slate-400">
                  Submissions from the homepage contact form and scope configurator.
                </p>
              </div>

              {messages.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-[#0E0F14] border border-white/[0.08]">
                  <MessageSquare className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-400">No client inquiries received</p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden">
                  <div className="divide-y divide-white/[0.06]">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                          !m.isRead ? 'bg-[#4263EB]/5' : ''
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold font-heading text-white">{m.name}</h3>
                            <span className="text-xs text-slate-400">&lt;{m.email}&gt;</span>
                            {!m.isRead && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                New
                              </span>
                            )}
                          </div>
                          {m.service && (
                            <span className="inline-block mt-1 text-[11px] font-semibold text-[#748ffc]">
                              Subject: {m.service} {m.subject ? `— ${m.subject}` : ''}
                            </span>
                          )}
                          <p className="text-xs text-slate-300 line-clamp-2 mt-1 max-w-2xl">
                            {m.message}
                          </p>
                          <span className="text-[10px] text-slate-500 block mt-1.5">
                            Received: {new Date(m.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => handleToggleMessageRead(m.id)}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-medium text-slate-300"
                          >
                            {m.isRead ? 'Mark Unread' : 'Mark Read'}
                          </button>
                          <button
                            onClick={() => setMessageViewModal(m)}
                            className="px-2.5 py-1 rounded-lg bg-[#4263EB] hover:bg-[#3b5bdb] text-xs font-semibold text-white"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleDeleteMessage(m.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 14: BACKUPS & SNAPSHOTS */}
          {activeTab === 'backups' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
                    Disaster Recovery &amp; Safety
                  </span>
                  <h2 className="text-2xl font-bold font-heading text-white">Database Snapshots &amp; Backups</h2>
                  <p className="text-xs text-slate-400">
                    Create instant point-in-time snapshots, download database JSON, or restore prior configurations.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href="/api/backup?action=export"
                    download
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-semibold border border-white/[0.1] transition-all"
                  >
                    <Download className="w-3.5 h-3.5 text-[#748ffc]" />
                    <span>Download JSON</span>
                  </a>
                  <button
                    onClick={handleCreateBackup}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Create Snapshot</span>
                  </button>
                </div>
              </div>

              {/* Snapshots List */}
              <div className="rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden">
                {backups.length === 0 ? (
                  <p className="p-8 text-center text-xs text-slate-500">
                    No backup snapshots created yet. Click "Create Snapshot" to capture current site state.
                  </p>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {backups.map((b) => (
                      <div
                        key={b.id}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <Database className="w-4 h-4 text-[#748ffc]" />
                            <h3 className="text-xs sm:text-sm font-bold font-heading text-white">{b.note}</h3>
                            <span className="text-[10px] font-mono text-slate-500">{b.id}</span>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                            <span>Created: {new Date(b.timestamp).toLocaleString()}</span>
                            <span>Size: {(b.size / 1024).toFixed(1)} KB</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleRestoreBackup(b.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all self-end sm:self-center"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore Snapshot</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* MEDIA PICKER MODAL */}
      {mediaPickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-[#0E0F14] border border-white/[0.1] rounded-3xl p-6 max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <h3 className="text-base font-bold font-heading text-white">Select Asset from Media Library</h3>
                <p className="text-xs text-slate-400">Click any asset to insert it into your form</p>
              </div>
              <button
                onClick={() => setMediaPickerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4">
              <input
                type="text"
                placeholder="Search assets by filename..."
                value={mediaSearch}
                onChange={(e) => setMediaSearch(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
              {filteredMedia.map((m) => (
                <div
                  key={m.id}
                  onClick={() => handleSelectMedia(m.url)}
                  className="group rounded-xl border border-white/[0.08] hover:border-[#4263EB] bg-black/30 p-2 cursor-pointer transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-black/50 mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.alt} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <p className="text-[11px] font-medium text-slate-300 truncate">{m.name}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex justify-between items-center">
              <span className="text-xs text-slate-500">{mediaList.length} total library assets</span>
              <button
                onClick={() => setMediaPickerOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN IMAGE PREVIEW MODAL */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewImage} alt="Preview" className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl" />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* MESSAGE VIEW MODAL */}
      {messageViewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0E0F14] border border-white/[0.1] rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-bold font-heading text-white">Client Inquiry Details</h3>
              <button
                onClick={() => setMessageViewModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-bold text-[10px]">Client Name</span>
                <span className="text-sm font-semibold text-white">{messageViewModal.name}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-bold text-[10px]">Email Address</span>
                <a href={`mailto:${messageViewModal.email}`} className="text-[#748ffc] underline font-medium">
                  {messageViewModal.email}
                </a>
              </div>
              {messageViewModal.service && (
                <div>
                  <span className="text-slate-500 uppercase tracking-wider block font-bold text-[10px]">Service Scope</span>
                  <span className="text-slate-300 font-medium">{messageViewModal.service}</span>
                </div>
              )}
              {messageViewModal.subject && (
                <div>
                  <span className="text-slate-500 uppercase tracking-wider block font-bold text-[10px]">Subject</span>
                  <span className="text-slate-300 font-medium">{messageViewModal.subject}</span>
                </div>
              )}
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-bold text-[10px]">Full Message</span>
                <div className="mt-1 p-3.5 rounded-xl bg-black/40 border border-white/[0.06] text-slate-300 whitespace-pre-line leading-relaxed">
                  {messageViewModal.message}
                </div>
              </div>
              <div className="text-[10px] text-slate-500">
                Timestamp: {new Date(messageViewModal.createdAt).toLocaleString()}
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.08] flex justify-between items-center">
              <button
                onClick={() => handleDeleteMessage(messageViewModal.id)}
                className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-xs font-semibold"
              >
                Delete
              </button>
              <button
                onClick={() => setMessageViewModal(null)}
                className="px-4 py-2 rounded-xl bg-[#4263EB] text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT MODAL (Create / Edit) */}
      {projectModal.open && (
        <ProjectEditorModal
          isEdit={projectModal.isEdit}
          initialData={projectModal.data}
          onClose={() => setProjectModal({ open: false, isEdit: false, data: null })}
          onSave={async (itemData) => {
            const success = projectModal.isEdit
              ? await handleUpdateItem('projects', projectModal.data.id, itemData)
              : await handleCreateItem('projects', itemData);
            if (success) setProjectModal({ open: false, isEdit: false, data: null });
          }}
          onOpenMediaPicker={openMediaPicker}
          saving={saving}
        />
      )}

      {/* SERVICE MODAL (Create / Edit) */}
      {serviceModal.open && (
        <ServiceEditorModal
          isEdit={serviceModal.isEdit}
          initialData={serviceModal.data}
          onClose={() => setServiceModal({ open: false, isEdit: false, data: null })}
          onSave={async (itemData) => {
            const success = serviceModal.isEdit
              ? await handleUpdateItem('services', serviceModal.data.id, itemData)
              : await handleCreateItem('services', itemData);
            if (success) setServiceModal({ open: false, isEdit: false, data: null });
          }}
          saving={saving}
        />
      )}

    </div>
  );
}

// Subcomponent: Settings & SEO Manager
function SettingsManager({ settings, onSave, saving, onOpenMediaPicker }) {
  const [form, setForm] = useState({
    businessName: settings.businessName || 'IBAD ULLAH TECH',
    founderName: settings.founderName || 'Ibad Ullah',
    tagline: settings.tagline || 'Digital Growth. Smart Technology. Real Results.',
    description: settings.description || '',
    logo: settings.logo || '',
    favicon: settings.favicon || '/favicon.ico',
    ogImage: settings.ogImage || '/Meta.png',
    email: settings.email || '',
    phone: settings.phone || '+92 315 8896730',
    whatsapp: settings.whatsapp || 'https://wa.me/923158896730',
    location: settings.location || 'Islamabad, Pakistan',
    githubUrl: settings.githubUrl || '',
    linkedinUrl: settings.linkedinUrl || '',
    instagramUrl: settings.instagramUrl || '',
    copyright: settings.copyright || '© 2026 IBAD ULLAH TECH. All rights reserved.',
    availabilityStatus: settings.availabilityStatus || 'Available for Projects & Collaboration',
    seoKeywords: settings.seoKeywords || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Global Metadata &amp; Branding
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Global Settings &amp; SEO</h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-md shadow-[#4263EB]/25"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Business / Studio Name</label>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Founder Name</label>
          <input
            type="text"
            value={form.founderName}
            onChange={(e) => setForm({ ...form, founderName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Tagline / Mission Statement</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Default Meta Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        {/* Brand Logo & Favicon Picker */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Website Logo URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.logo}
              onChange={(e) => setForm({ ...form, logo: e.target.value })}
              placeholder="/logo.png or leave empty for wordmark"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
            />
            <button
              type="button"
              onClick={() => onOpenMediaPicker((url) => setForm((prev) => ({ ...prev, logo: url })))}
              className="px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-slate-300 border border-white/[0.08]"
            >
              Library
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Social Share / OG Image URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.ogImage}
              onChange={(e) => setForm({ ...form, ogImage: e.target.value })}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
            />
            <button
              type="button"
              onClick={() => onOpenMediaPicker((url) => setForm((prev) => ({ ...prev, ogImage: url })))}
              className="px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-slate-300 border border-white/[0.08]"
            >
              Library
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Direct WhatsApp Link</label>
          <input
            type="text"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Official Phone Number</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Official Contact Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Headquarters Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">LinkedIn Profile URL</label>
          <input
            type="text"
            value={form.linkedinUrl}
            onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">GitHub Profile URL</label>
          <input
            type="text"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Availability Status Badge</label>
          <input
            type="text"
            value={form.availabilityStatus}
            onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Footer Copyright Text</label>
          <input
            type="text"
            value={form.copyright}
            onChange={(e) => setForm({ ...form, copyright: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#4263EB]"
          />
        </div>
      </div>
    </form>
  );
}

// Subcomponent: Design & Theme Manager
function ThemeManager({ theme, onSave, saving }) {
  const [form, setForm] = useState({
    primaryColor: theme.primaryColor || '#4263EB',
    secondaryColor: theme.secondaryColor || '#0B0C0E',
    accentColor: theme.accentColor || '#748ffc',
    borderRadius: theme.borderRadius || 'rounded-2xl',
    fontPreset: theme.fontPreset || 'Inter / Space Grotesk',
    enableAnimations: theme.enableAnimations !== false,
    sectionVisibility: {
      hero: true,
      about: true,
      experience: true,
      projects: true,
      services: true,
      configurator: true,
      process: true,
      skills: true,
      testimonials: false,
      contact: true,
      ...(theme.sectionVisibility || {}),
    },
  });

  const toggleSection = (key) => {
    setForm((prev) => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [key]: !prev.sectionVisibility[key],
      },
    }));
  };

  const applyPalette = (p) => {
    setForm((prev) => ({
      ...prev,
      primaryColor: p.primary,
      secondaryColor: p.secondary,
      accentColor: p.accent,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Studio Aesthetic &amp; Architecture
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Design &amp; Appearance Controls</h2>
          <p className="text-xs text-slate-400">
            Control brand tokens, layout curves, and toggle section visibility across the public site.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-md shadow-[#4263EB]/25"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Apply Theme'}</span>
        </button>
      </div>

      {/* Preset Palette Swatches */}
      <div className="p-6 rounded-2xl bg-[#0E0F14] border border-white/[0.08] space-y-4">
        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
          Editorial Studio Palettes
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PALETTE_PRESETS.map((p) => {
            const isSelected = form.primaryColor.toLowerCase() === p.primary.toLowerCase();
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPalette(p)}
                className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                  isSelected
                    ? 'border-[#4263EB] bg-[#4263EB]/10'
                    : 'border-white/[0.08] bg-black/30 hover:border-white/20'
                }`}
              >
                <div>
                  <span className="text-xs font-semibold text-white block">{p.name}</span>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: p.primary }} />
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: p.secondary }} />
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: p.accent }} />
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-[#4263EB]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Color Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#0E0F14] border border-white/[0.08] space-y-2">
          <label className="text-xs font-semibold text-slate-300">Primary Brand Accent</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              className="w-9 h-9 rounded-lg border-0 bg-transparent cursor-pointer"
            />
            <input
              type="text"
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-xs font-mono text-white"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0E0F14] border border-white/[0.08] space-y-2">
          <label className="text-xs font-semibold text-slate-300">Dark Secondary Color</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.secondaryColor}
              onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
              className="w-9 h-9 rounded-lg border-0 bg-transparent cursor-pointer"
            />
            <input
              type="text"
              value={form.secondaryColor}
              onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
              className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-xs font-mono text-white"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0E0F14] border border-white/[0.08] space-y-2">
          <label className="text-xs font-semibold text-slate-300">Corner Radius Preset</label>
          <select
            value={form.borderRadius}
            onChange={(e) => setForm({ ...form, borderRadius: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/[0.08] text-xs text-white"
          >
            {RADIUS_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SECTION VISIBILITY TOGGLES */}
      <div className="p-6 rounded-2xl bg-[#0E0F14] border border-white/[0.08] space-y-4">
        <div>
          <h3 className="text-sm font-bold font-heading text-white">Section Visibility Controls</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Hide or show any section on the live homepage without deleting any data.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {[
            { key: 'hero', label: 'Hero Header' },
            { key: 'about', label: 'About Me & Bio' },
            { key: 'experience', label: 'Education & Experience' },
            { key: 'projects', label: 'Selected Works (Projects)' },
            { key: 'services', label: 'Services & Pricing' },
            { key: 'configurator', label: 'Scope Configurator' },
            { key: 'process', label: 'Engineering Process Steps' },
            { key: 'skills', label: 'Technical Skills Matrix' },
            { key: 'testimonials', label: 'Client Testimonials' },
            { key: 'contact', label: 'Direct Contact Section' },
          ].map((sec) => {
            const isVisible = form.sectionVisibility[sec.key] !== false;
            return (
              <div
                key={sec.key}
                onClick={() => toggleSection(sec.key)}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                  isVisible
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-white/[0.06] bg-black/30 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {isVisible ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500" />
                  )}
                  <span className="text-xs font-semibold text-white">{sec.label}</span>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  isVisible ? 'text-emerald-400' : 'text-slate-500'
                }`}>
                  {isVisible ? 'Visible' : 'Hidden'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </form>
  );
}

// Subcomponent: Hero Manager
function HeroManager({ hero, onSave, saving, onOpenMediaPicker }) {
  const [form, setForm] = useState({
    name: hero.name || 'IBAD ULLAH TECH',
    title: hero.title || 'Digital Growth. Smart Technology. Real Results.',
    tagline: hero.tagline || 'Websites, software and digital services for businesses, schools and startups.',
    statusBadge: hero.statusBadge || 'Available for Projects & Collaboration',
    ctaPrimaryText: hero.ctaPrimaryText || 'Explore Projects',
    ctaPrimaryLink: hero.ctaPrimaryLink || '#projects',
    ctaSecondaryText: hero.ctaSecondaryText || 'Contact Us',
    ctaSecondaryLink: hero.ctaSecondaryLink || '#contact',
    roles: Array.isArray(hero.roles) ? [...hero.roles] : [],
  });

  const [newRole, setNewRole] = useState('');

  const handleAddRole = () => {
    if (!newRole.trim()) return;
    setForm((prev) => ({ ...prev, roles: [...prev.roles, newRole.trim()] }));
    setNewRole('');
  };

  const handleRemoveRole = (idx) => {
    setForm((prev) => ({ ...prev, roles: prev.roles.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Homepage Hero
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Hero Section Editor</h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-md shadow-[#4263EB]/25"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Hero'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Brand Title / Studio Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Hero Main Heading</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Subheading / Description</label>
          <textarea
            rows={2}
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Availability Status Badge</label>
          <input
            type="text"
            value={form.statusBadge}
            onChange={(e) => setForm({ ...form, statusBadge: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Primary Button Label</label>
          <input
            type="text"
            value={form.ctaPrimaryText}
            onChange={(e) => setForm({ ...form, ctaPrimaryText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Primary Button Target Link</label>
          <input
            type="text"
            value={form.ctaPrimaryLink}
            onChange={(e) => setForm({ ...form, ctaPrimaryLink: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        {/* Dynamic Rotating Roles */}
        <div className="md:col-span-2 space-y-3 pt-3 border-t border-white/[0.06]">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
            Rotating Studio Subtitles &amp; Roles
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add rotating role..."
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
            />
            <button
              type="button"
              onClick={handleAddRole}
              className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white"
            >
              Add
            </button>
          </div>
          <div className="space-y-2">
            {form.roles.map((r, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/[0.06]">
                <span className="text-xs text-slate-200">{r}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRole(i)}
                  className="p-1 text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}

// Subcomponent: About Me Manager
function AboutManager({ about, onSave, saving, onOpenMediaPicker }) {
  const [form, setForm] = useState({
    name: about.name || 'Ibad Ullah',
    role: about.role || 'Software Engineering Student & Founder',
    institution: about.institution || 'Air University, Islamabad',
    semester: about.semester || '3rd Semester',
    location: about.location || 'Islamabad, Pakistan',
    photoUrl: about.photoUrl || '/Photo.jpg',
    bio: about.bio || '',
    careerGoal: about.careerGoal || '',
    languages: Array.isArray(about.languages) ? about.languages.join(', ') : 'English, Urdu, Pashto',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...about,
      ...form,
      languages: form.languages.split(',').map((l) => l.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Founder Profile
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">About Me &amp; Biography</h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-md shadow-[#4263EB]/25"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Full Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Professional Title / Role</label>
          <input
            type="text"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Institution / University</label>
          <input
            type="text"
            value={form.institution}
            onChange={(e) => setForm({ ...form, institution: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Academic Semester / Year</label>
          <input
            type="text"
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        {/* Profile Picture URL + Media Picker */}
        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Profile Portrait Photo URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.photoUrl}
              onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
            />
            <button
              type="button"
              onClick={() => onOpenMediaPicker((url) => setForm((prev) => ({ ...prev, photoUrl: url })))}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-slate-300 border border-white/[0.08]"
            >
              Media Library
            </button>
          </div>
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Detailed Biography Narrative</label>
          <textarea
            rows={5}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white leading-relaxed"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Long-Term Career Vision</label>
          <textarea
            rows={2}
            value={form.careerGoal}
            onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Spoken Languages (comma-separated)</label>
          <input
            type="text"
            value={form.languages}
            onChange={(e) => setForm({ ...form, languages: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>
      </div>
    </form>
  );
}

// Subcomponent: Process Steps Manager
function ProcessManager({ processList, onSave, saving }) {
  const [list, setList] = useState(processList);

  const handleUpdateStep = (index, field, value) => {
    const updated = [...list];
    updated[index] = { ...updated[index], [field]: value };
    setList(updated);
  };

  const handleDeliverablesChange = (index, text) => {
    const updated = [...list];
    updated[index] = {
      ...updated[index],
      deliverables: text.split('\n').filter((l) => l.trim().length > 0),
    };
    setList(updated);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Methodology
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Engineering Process Steps</h2>
          <p className="text-xs text-slate-400">
            Control the 4 roadmap steps displayed in the studio methodology section.
          </p>
        </div>
        <button
          onClick={() => onSave(list)}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-md shadow-[#4263EB]/25"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Process Steps'}</span>
        </button>
      </div>

      <div className="space-y-5">
        {list.map((step, idx) => (
          <div key={step.id || idx} className="p-5 rounded-2xl bg-[#0E0F14] border border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#748ffc] font-mono">
                Step {step.number || `0${idx + 1}`}
              </span>
              <select
                value={step.icon || 'Compass'}
                onChange={(e) => handleUpdateStep(idx, 'icon', e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/[0.08] text-xs text-slate-300"
              >
                {ICON_OPTIONS.map((ico) => (
                  <option key={ico} value={ico}>
                    Icon: {ico}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Step Title</label>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => handleUpdateStep(idx, 'title', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Subtitle / Tagline</label>
                <input
                  type="text"
                  value={step.tagline}
                  onChange={(e) => handleUpdateStep(idx, 'tagline', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Description</label>
                <textarea
                  rows={2}
                  value={step.description}
                  onChange={(e) => handleUpdateStep(idx, 'description', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">
                  Key Deliverables (one per line)
                </label>
                <textarea
                  rows={3}
                  value={(step.deliverables || []).join('\n')}
                  onChange={(e) => handleDeliverablesChange(idx, e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Subcomponent: Skills Manager
function SkillsManager({ skills, onCreateSkill, onUpdateSkill, onDeleteSkill, saving }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Frontend',
    level: 'Familiar',
    icon: '',
    description: '',
  });

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: '', category: 'Frontend', level: 'Familiar', icon: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditItem(s);
    setForm({
      name: s.name,
      category: s.category || 'Frontend',
      level: s.level || 'Familiar',
      icon: s.icon || '',
      description: s.description || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editItem) {
      await onUpdateSkill(editItem.id, form);
    } else {
      await onCreateSkill(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Capabilities
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Technical Skills Matrix</h2>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Skill</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden">
        <div className="divide-y divide-white/[0.06]">
          {skills.map((s) => (
            <div key={s.id} className="p-4 flex items-center justify-between gap-4 hover:bg-white/[0.02]">
              <div className="flex items-center gap-3">
                {s.icon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.icon} alt={s.name} className="w-6 h-6 object-contain" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{s.name}</span>
                    <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded bg-white/[0.05]">
                      {s.category}
                    </span>
                    <span className="text-[10px] text-[#748ffc]">{s.level}</span>
                  </div>
                  {s.description && (
                    <p className="text-[11px] text-slate-400 mt-0.5">{s.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEdit(s)}
                  className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteSkill(s.id)}
                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-md bg-[#0E0F14] border border-white/[0.1] rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold font-heading text-white">
              {editItem ? 'Edit Skill' : 'Add New Skill'}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Skill Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Programming">Programming</option>
                  <option value="Backend">Backend &amp; DB</option>
                  <option value="Tools">Tools &amp; Workflow</option>
                  <option value="Marketing">Marketing &amp; SEO</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Proficiency Level</label>
                <input
                  type="text"
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                  placeholder="Familiar, Project Experience, Learning, Advanced"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Icon URL</label>
                <input
                  type="text"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  placeholder="https://img.icons8.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Short Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#4263EB] text-xs font-semibold text-white"
              >
                Save Skill
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// Subcomponent: Experience Manager
function ExperienceManager({ experience, onCreateExp, onUpdateExp, onDeleteExp, saving }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    title: '',
    company: '',
    period: '',
    location: '',
    description: '',
    highlights: '',
  });

  const openCreate = () => {
    setEditItem(null);
    setForm({ title: '', company: '', period: '', location: '', description: '', highlights: '' });
    setModalOpen(true);
  };

  const openEdit = (exp) => {
    setEditItem(exp);
    setForm({
      title: exp.title || '',
      company: exp.company || '',
      period: exp.period || '',
      location: exp.location || '',
      description: exp.description || '',
      highlights: Array.isArray(exp.highlights) ? exp.highlights.join('\n') : '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      highlights: form.highlights.split('\n').filter((l) => l.trim().length > 0),
    };
    if (editItem) {
      await onUpdateExp(editItem.id, payload);
    } else {
      await onCreateExp(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Trajectory
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Experience &amp; Education Milestones</h2>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Milestone</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden">
        <div className="divide-y divide-white/[0.06]">
          {experience.map((exp) => (
            <div key={exp.id} className="p-4 flex items-center justify-between gap-4 hover:bg-white/[0.02]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{exp.title}</span>
                  <span className="text-xs text-[#748ffc]">@ {exp.company}</span>
                  <span className="text-[10px] text-slate-500 font-mono">{exp.period}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 max-w-xl">{exp.description}</p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEdit(exp)}
                  className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteExp(exp.id)}
                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg bg-[#0E0F14] border border-white/[0.1] rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold font-heading text-white">
              {editItem ? 'Edit Milestone' : 'Add Experience / Education'}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Title / Degree</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Company / Institution</label>
                <input
                  type="text"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Period (e.g. 2024 - Present)</label>
                  <input
                    type="text"
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Highlights &amp; Achievements (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.highlights}
                  onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#4263EB] text-xs font-semibold text-white"
              >
                Save Milestone
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// Subcomponent: Testimonials Manager
function TestimonialsManager({ testimonials, onCreateTestimonial, onUpdateTestimonial, onDeleteTestimonial, onOpenMediaPicker, saving }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    name: '',
    role: '',
    company: '',
    avatar: '',
    rating: 5,
    text: '',
  });

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: '', role: '', company: '', avatar: '', rating: 5, text: '' });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditItem(t);
    setForm({
      name: t.name || '',
      role: t.role || '',
      company: t.company || '',
      avatar: t.avatar || '',
      rating: t.rating || 5,
      text: t.text || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editItem) {
      await onUpdateTestimonial(editItem.id, form);
    } else {
      await onCreateTestimonial(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Social Proof
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Client Testimonials &amp; Reviews</h2>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-sm transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Testimonial</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#0E0F14] border border-white/[0.08] overflow-hidden">
        {testimonials.length === 0 ? (
          <p className="p-8 text-center text-xs text-slate-500">
            No testimonials added yet. Click "Add Testimonial" to publish client reviews.
          </p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {testimonials.map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between gap-4 hover:bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 overflow-hidden shrink-0">
                    {t.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-white">
                        {t.name?.[0] || 'C'}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{t.name}</span>
                      <span className="text-[11px] text-slate-400">({t.role} @ {t.company})</span>
                      <span className="text-amber-400 text-xs">{'★'.repeat(t.rating || 5)}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 max-w-xl">{t.text}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEdit(t)}
                    className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteTestimonial(t.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-md bg-[#0E0F14] border border-white/[0.1] rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold font-heading text-white">
              {editItem ? 'Edit Testimonial' : 'New Testimonial'}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Role / Position</label>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Avatar Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.avatar}
                    onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenMediaPicker((url) => setForm((prev) => ({ ...prev, avatar: url })))}
                    className="px-3 py-2 rounded-xl bg-white/[0.06] text-xs text-slate-300 font-semibold"
                  >
                    Library
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Rating (1 to 5 Stars)</label>
                <select
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                >
                  <option value={5}>5 Stars ★★★★★</option>
                  <option value={4}>4 Stars ★★★★</option>
                  <option value={3}>3 Stars ★★★</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Review Statement</label>
                <textarea
                  rows={3}
                  required
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#4263EB] text-xs font-semibold text-white"
              >
                Save Testimonial
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// Subcomponent: Contact Details Manager
function ContactManager({ contact, onSave, saving }) {
  const [form, setForm] = useState({
    email: contact.email || '',
    phone: contact.phone || '+92 315 8896730',
    whatsapp: contact.whatsapp || 'https://wa.me/923158896730',
    whatsappUrl: contact.whatsappUrl || 'https://wa.me/923158896730',
    location: contact.location || 'Islamabad, Pakistan',
    availability: contact.availability || 'Available for Projects & Collaboration',
    githubUrl: contact.githubUrl || '',
    linkedinUrl: contact.linkedinUrl || '',
    instagramUrl: contact.instagramUrl || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-bold text-[#748ffc] uppercase tracking-widest block mb-1">
            Official Channels
          </span>
          <h2 className="text-2xl font-bold font-heading text-white">Contact &amp; Social Links</h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4263EB] hover:bg-[#3b5bdb] text-white text-xs font-semibold shadow-md shadow-[#4263EB]/25"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Contact Info'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">WhatsApp Link</label>
          <input
            type="text"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value, whatsappUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Official Phone Number</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Official Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Studio Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">LinkedIn URL</label>
          <input
            type="text"
            value={form.linkedinUrl}
            onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">GitHub Profile URL</label>
          <input
            type="text"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Availability Banner Text</label>
          <input
            type="text"
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
          />
        </div>
      </div>
    </form>
  );
}

// Subcomponent: Project Editor Modal
function ProjectEditorModal({ isEdit, initialData, onClose, onSave, onOpenMediaPicker, saving }) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    category: initialData?.category || 'Custom Software',
    status: initialData?.status || 'In Progress',
    description: initialData?.description || '',
    tagline: initialData?.tagline || '',
    image: initialData?.image || initialData?.img || '',
    screenshots: Array.isArray(initialData?.screenshots) ? [...initialData.screenshots] : [],
    tags: Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : '',
    liveUrl: initialData?.liveUrl || initialData?.live || '',
    githubUrl: initialData?.githubUrl || initialData?.github || '',
    featured: initialData?.featured || false,
    published: initialData?.published !== false,
  });

  const [newScreenshotUrl, setNewScreenshotUrl] = useState('');

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleTitleChange = (val) => {
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: isEdit ? prev.slug : generateSlug(val),
    }));
  };

  const handleAddScreenshot = (url) => {
    if (!url.trim()) return;
    setForm((prev) => ({ ...prev, screenshots: [...prev.screenshots, url.trim()] }));
    setNewScreenshotUrl('');
  };

  const handleRemoveScreenshot = (idx) => {
    setForm((prev) => ({ ...prev, screenshots: prev.screenshots.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const tagsArr = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
    onSave({
      ...form,
      img: form.image,
      live: form.liveUrl,
      github: form.githubUrl,
      tags: tagsArr,
      techStack: tagsArr,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-2xl bg-[#0E0F14] border border-white/[0.1] rounded-3xl p-6 max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <h3 className="text-base font-bold font-heading text-white">
            {isEdit ? 'Edit Project Case Study' : 'Create New Project'}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 py-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Project Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-300 block mb-1">URL Slug</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Custom Software, Web Applications, etc."
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Short Tagline / Catchphrase</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">System Overview &amp; Architecture Description</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white leading-relaxed"
            />
          </div>

          {/* Cover Image */}
          <div>
            <label className="font-semibold text-slate-300 block mb-1">Cover Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker((url) => setForm((prev) => ({ ...prev, image: url })))}
                className="px-3 py-2 rounded-xl bg-white/[0.06] text-slate-300 font-semibold"
              >
                Library
              </button>
            </div>
          </div>

          {/* Multiple Screenshots Manager */}
          <div className="space-y-2 pt-2 border-t border-white/[0.06]">
            <label className="font-semibold text-slate-300 block">
              Additional Screenshots ({form.screenshots.length})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Screenshot image URL..."
                value={newScreenshotUrl}
                onChange={(e) => setNewScreenshotUrl(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker((url) => handleAddScreenshot(url))}
                className="px-3 py-2 rounded-xl bg-white/[0.06] text-slate-300 font-semibold"
              >
                Pick
              </button>
              <button
                type="button"
                onClick={() => handleAddScreenshot(newScreenshotUrl)}
                className="px-3.5 py-2 rounded-xl bg-[#4263EB] text-white font-semibold"
              >
                Add
              </button>
            </div>

            {form.screenshots.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-2">
                {form.screenshots.map((s, idx) => (
                  <div key={idx} className="relative aspect-video rounded-lg overflow-hidden bg-black/40 group border border-white/[0.08]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s} alt="Screenshot" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveScreenshot(idx)}
                      className="absolute top-1 right-1 p-1 rounded bg-black/70 text-rose-400 hover:text-white"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Live Demo / Deployment URL</label>
              <input
                type="text"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-300 block mb-1">GitHub Repository URL</label>
              <input
                type="text"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Technologies / Tags (comma-separated)</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="Next.js, Supabase, Tailwind CSS, TypeScript"
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="rounded bg-black/40 border-white/[0.1] text-[#4263EB] focus:ring-0"
              />
              <span className="font-semibold text-slate-300">Featured Showcase Case Study</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="rounded bg-black/40 border-white/[0.1] text-emerald-500 focus:ring-0"
              />
              <span className="font-semibold text-slate-300">Published Live</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#4263EB] text-xs font-semibold text-white shadow-md shadow-[#4263EB]/25"
          >
            {saving ? 'Saving...' : 'Save Project'}
          </button>
        </div>
      </form>
    </div>
  );
}

// Subcomponent: Service Editor Modal
function ServiceEditorModal({ isEdit, initialData, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    badge: initialData?.badge || 'Available',
    price: initialData?.price || '',
    description: initialData?.description || '',
    features: Array.isArray(initialData?.features) ? initialData.features.join('\n') : '',
    icon: initialData?.icon || 'Globe',
    published: initialData?.published !== false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      features: form.features.split('\n').filter((l) => l.trim().length > 0),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-lg bg-[#0E0F14] border border-white/[0.1] rounded-3xl p-6 max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <h3 className="text-base font-bold font-heading text-white">
            {isEdit ? 'Edit Service Offering' : 'Create New Service'}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 py-3 text-xs">
          <div>
            <label className="font-semibold text-slate-300 block mb-1">Service Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Availability Badge</label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder="Available, Limited, Booking Open"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Price / Investment (Optional)</label>
              <input
                type="text"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Starting at $350 or PKR 45,000"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Icon Representation</label>
            <select
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white"
            >
              {ICON_OPTIONS.map((ico) => (
                <option key={ico} value={ico}>
                  {ico}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Narrative Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white leading-relaxed"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">
              Standard Deliverables (one bullet per line)
            </label>
            <textarea
              rows={4}
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              placeholder="Landing pages & e-commerce development&#10;DNS & SSL setup&#10;WhatsApp integration"
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-white font-mono"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="rounded bg-black/40 border-white/[0.1] text-emerald-500 focus:ring-0"
            />
            <span className="font-semibold text-slate-300">Published in Studio Index</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#4263EB] text-xs font-semibold text-white shadow-md shadow-[#4263EB]/25"
          >
            {saving ? 'Saving...' : 'Save Service'}
          </button>
        </div>
      </form>
    </div>
  );
}

// Fallback icon helper
function AwardIconFallback(props) {
  return <Clock {...props} />;
}
