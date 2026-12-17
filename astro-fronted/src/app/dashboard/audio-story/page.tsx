'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Headphones,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Star,
  Save,
  Search,
  Sparkles,
  FolderPlus,
  CheckCircle2,
  Smartphone,
  X,
  Eye,
} from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';
import RichBlogEditor from '@/components/audio-story/RichBlogEditor';

const COURSES = [
  { id: 'garbh_sanskar', label: 'Garbh Sanskar' },
  { id: 'beej_sanskar', label: 'Beej Sanskar' },
  { id: 'garbhdhaan_sanskar', label: 'Garbhadhaan' },
  { id: 'post_natal', label: 'Post-Natal Care' },
  { id: 'prodigy', label: 'Prodigy (0-6 Yrs)' },
  { id: 'parenting', label: 'Parenting (10 Modules)' },
  { id: 'bal_sanskar', label: 'Bal Sanskar' },
  { id: 'astrology', label: 'Astrology & Kundali' },
];

const DEFAULT_HOME_BANNERS: Record<
  string,
  { audioSub: string; audioTitle: string; audioTap: string; audioImageUrl: string; libTitle: string; libTap: string; libraryImageUrl: string }
> = {
  garbh_sanskar: {
    audioSub: 'Garbh Sanskar',
    audioTitle: 'Garbh Sangeet & Audio',
    audioTap: 'Tap to listen to 432Hz Vedic ragas & mantras...',
    audioImageUrl: '',
    libTitle: 'Vedic Story Library',
    libTap: 'Tap to read sacred stories for baby...',
    libraryImageUrl: '',
  },
  beej_sanskar: {
    audioSub: 'Beej Sanskar',
    audioTitle: 'Dhyan & Audio',
    audioTap: 'Tap to listen to Beej mantras...',
    audioImageUrl: '',
    libTitle: 'Detox Protocols & Stories',
    libTap: 'Tap to read Ayurvedic detox & wisdom guides...',
    libraryImageUrl: '',
  },
  garbhdhaan_sanskar: {
    audioSub: 'Garbhadhaan',
    audioTitle: 'Sankalp Audio',
    audioTap: 'Tap to listen to conception mantras...',
    audioImageUrl: '',
    libTitle: 'Garbhadhaan Guide',
    libTap: 'Tap to read sacred conception wisdom...',
    libraryImageUrl: '',
  },
  bal_sanskar: {
    audioSub: 'Bal Sanskar',
    audioTitle: 'Lullabies & Audio',
    audioTap: 'Tap to listen to soothing lullabies...',
    audioImageUrl: '',
    libTitle: 'Infant Milestones & Stories',
    libTap: 'Tap to read child milestone stories...',
    libraryImageUrl: '',
  },
};

export default function AudioStoryLibraryPage() {
  const [selectedCourse, setSelectedCourse] = useState<string>('garbh_sanskar');
  const [uiConfig, setUiConfig] = useState<Record<string, any>>({});
  const [bannerForm, setBannerForm] = useState(DEFAULT_HOME_BANNERS.garbh_sanskar);
  const [savingBanner, setSavingBanner] = useState(false);
  const [bannerSavedMsg, setBannerSavedMsg] = useState(false);

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCatSlug, setSelectedCatSlug] = useState<string>('all');
  const [showCatForm, setShowCatForm] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    type: 'both' as 'audio' | 'story' | 'both',
    description: '',
    bannerUrl: '',
  });

  const [activeTab, setActiveTab] = useState<'audio' | 'story'>('audio');
  const [audios, setAudios] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [itemSavedMsg, setItemSavedMsg] = useState<string | null>(null);

  const [editingAudioId, setEditingAudioId] = useState<string | null>(null);
  const [audioForm, setAudioForm] = useState({
    title: '',
    category: 'raagas',
    shortDesc: '',
    fullDesc: '',
    audioUrl: '',
    imageUrl: '',
    duration: '',
    frequency: '432Hz Healing Frequency',
    instrument: 'Bansuri & Tanpura',
    isFeatured: false,
  });

  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [readingStory, setReadingStory] = useState<any | null>(null);
  const [storyForm, setStoryForm] = useState({
    title: '',
    category: 'krishna',
    shortDesc: '',
    fullStory: '',
    fullStoryHtml: '',
    sanskarMoral: '',
    imageUrl: '',
    audioUrl: '',
    readTime: '4 min read',
    isFeatured: false,
  });

  const loadData = useCallback(async (courseId: string) => {
    try {
      const [cfgRes, catRes, audRes, stoRes] = await Promise.all([
        api.getUiConfig().catch(() => null),
        api.listLibraryCategories(courseId).catch(() => null),
        api.listAudios({ courseId }).catch(() => null),
        api.listStories({ courseId }).catch(() => null),
      ]);

      if (cfgRes?.success && cfgRes.data) {
        setUiConfig(cfgRes.data);
        const courseBanners = cfgRes.data.courseBanners || {};
        const fallback = DEFAULT_HOME_BANNERS[courseId] || {
          audioSub: COURSES.find((c) => c.id === courseId)?.label || courseId,
          audioTitle: 'Audio Library',
          audioTap: 'Tap to listen to guided audio...',
          audioImageUrl: '',
          libTitle: 'Story Library',
          libTap: 'Tap to read sacred stories...',
          libraryImageUrl: '',
        };
        setBannerForm({ ...fallback, ...(courseBanners[courseId] || {}) });
      }
      if (catRes?.success && Array.isArray(catRes.data)) {
        setCategories(catRes.data);
        const firstAudioCat = catRes.data.find((c: any) => c.type === 'audio' || c.type === 'both');
        const firstStoryCat = catRes.data.find((c: any) => c.type === 'story' || c.type === 'both');
        setAudioForm((f) => ({
          ...f,
          category:
            selectedCatSlug !== 'all'
              ? selectedCatSlug
              : catRes.data.some((c: any) => c.slug === f.category)
              ? f.category
              : firstAudioCat?.slug || f.category,
        }));
        setStoryForm((f) => ({
          ...f,
          category:
            selectedCatSlug !== 'all'
              ? selectedCatSlug
              : catRes.data.some((c: any) => c.slug === f.category)
              ? f.category
              : firstStoryCat?.slug || f.category,
        }));
      }
      if (audRes?.success && Array.isArray(audRes.data)) {
        setAudios(audRes.data);
      }
      if (stoRes?.success && Array.isArray(stoRes.data)) {
        setStories(stoRes.data);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    loadData(selectedCourse);
  }, [selectedCourse, loadData]);

  const uploadFile = async (file: File, onUrl: (url: string) => void) => {
    setUploading(true);
    try {
      const res = await api.uploadMedia(file);
      if (res?.success && res?.url) onUrl(res.url);
    } finally {
      setUploading(false);
    }
  };

  const detectAudioDuration = (source: File | string) => {
    if (typeof window === 'undefined') return;
    const isFile = source instanceof File;
    const url = isFile ? URL.createObjectURL(source) : source.trim();
    if (!url) return;
    const el = document.createElement('audio');
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        const m = Math.floor(el.duration / 60);
        const s = Math.floor(el.duration % 60);
        setAudioForm((f) => ({ ...f, duration: `${m}:${s < 10 ? '0' : ''}${s}` }));
      }
      if (isFile) URL.revokeObjectURL(url);
    };
    el.onerror = () => {
      if (isFile) URL.revokeObjectURL(url);
    };
    el.src = url;
  };

  const handleSaveHomeBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      const nextBanners = {
        ...(uiConfig.courseBanners || {}),
        [selectedCourse]: bannerForm,
      };
      const res = await api.updateUiConfig({ courseBanners: nextBanners });
      if (res?.success) {
        setUiConfig(res.data || { ...uiConfig, courseBanners: nextBanners });
        setBannerSavedMsg(true);
        setTimeout(() => setBannerSavedMsg(false), 3000);
      }
    } finally {
      setSavingBanner(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    if (editingCatId) {
      await api.updateLibraryCategory(editingCatId, {
        ...catForm,
        courseId: selectedCourse,
      });
    } else {
      await api.createLibraryCategory({
        ...catForm,
        courseId: selectedCourse,
      });
    }
    setEditingCatId(null);
    setShowCatForm(false);
    setCatForm({ name: '', type: 'both', description: '', bannerUrl: '' });
    loadData(selectedCourse);
  };

  const handleDeleteCategory = async (id: string) => {
    await api.deleteLibraryCategory(id);
    if (selectedCatSlug !== 'all') setSelectedCatSlug('all');
    loadData(selectedCourse);
  };

  const handleSaveAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioForm.title.trim()) return;
    setSavingItem(true);
    try {
      const catObj = categories.find((c) => c.slug === audioForm.category);
      const payload = {
        ...audioForm,
        categoryLabel: catObj?.name || audioForm.category,
        programId: selectedCourse,
        linkedCourses: [selectedCourse],
        programIds: [selectedCourse],
      };
      if (editingAudioId) {
        await api.updateContentItem('audios', editingAudioId, payload);
      } else {
        await api.createContentItem('audios', payload);
      }
      setEditingAudioId(null);
      setAudioForm((f) => ({
        ...f,
        title: '',
        shortDesc: '',
        fullDesc: '',
        audioUrl: '',
        imageUrl: '',
        duration: '',
        isFeatured: false,
      }));
      setItemSavedMsg('✓ Audio saved to category!');
      setTimeout(() => setItemSavedMsg(null), 3000);
      loadData(selectedCourse);
    } finally {
      setSavingItem(false);
    }
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyForm.title.trim()) return;
    setSavingItem(true);
    try {
      const catObj = categories.find((c) => c.slug === storyForm.category);
      const payload = {
        ...storyForm,
        categoryLabel: catObj?.name || storyForm.category,
        programId: selectedCourse,
        linkedCourses: [selectedCourse],
        programIds: [selectedCourse],
      };
      if (editingStoryId) {
        await api.updateContentItem('stories', editingStoryId, payload);
      } else {
        await api.createContentItem('stories', payload);
      }
      setEditingStoryId(null);
      setStoryForm((f) => ({
        ...f,
        title: '',
        shortDesc: '',
        fullStory: '',
        fullStoryHtml: '',
        sanskarMoral: '',
        imageUrl: '',
        audioUrl: '',
        isFeatured: false,
      }));
      setItemSavedMsg('✓ Story saved to category!');
      setTimeout(() => setItemSavedMsg(null), 3000);
      loadData(selectedCourse);
    } finally {
      setSavingItem(false);
    }
  };

  const filteredAudios = audios.filter((a) => {
    const matchCat = selectedCatSlug === 'all' || a.category === selectedCatSlug;
    const matchSearch =
      !search.trim() ||
      `${a.title || ''} ${a.shortDesc || ''} ${a.categoryLabel || ''}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());
    return matchCat && matchSearch;
  });

  const filteredStories = stories.filter((s) => {
    const matchCat = selectedCatSlug === 'all' || s.category === selectedCatSlug;
    const matchSearch =
      !search.trim() ||
      `${s.title || ''} ${s.shortDesc || ''} ${s.categoryLabel || ''}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());
    return matchCat && matchSearch;
  });

  const courseLabel = COURSES.find((c) => c.id === selectedCourse)?.label || selectedCourse;

  return (
    <div className="flex-1 pb-16">
      <Header
        title="Audio & Story Library"
        subtitle="Manage course-wise Home Dashboard banners, categories, audio tracks, and stories separately from Content CMS."
      />

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Step 1: Course Selector */}
        <div className="bg-white rounded-2xl border border-teal-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Headphones className="w-4 h-4 text-teal-600" />
              <span>1. Select Course</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize Home Dashboard Audio &amp; Story banners, categories, and tracks for each course.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="audio-story-course-select" className="text-xs font-bold text-slate-600">
              Course:
            </label>
            <select
              id="audio-story-course-select"
              name="selectedCourse"
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setSelectedCatSlug('all');
              }}
              className="px-4 py-2 rounded-xl border border-teal-300 bg-teal-50/60 text-xs font-extrabold text-teal-950 outline-none focus:ring-2 focus:ring-teal-500"
            >
              {COURSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 2: Home Dashboard Audio & Story Banner + Mini Content Line (Per Course) */}
        <form
          onSubmit={handleSaveHomeBanner}
          className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-indigo-600" />
                <span>2. Home Dashboard Audio &amp; Story Section — {courseLabel}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sets the mini content line and banner image shown on the Mobile App Home Dashboard for {courseLabel}.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {bannerSavedMsg && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved to Mobile Home
                </span>
              )}
              <button
                type="submit"
                disabled={savingBanner}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingBanner ? 'Saving...' : 'Save Home Banners'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Audio Home Banner */}
            <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-200 space-y-3">
              <div className="text-xs font-extrabold text-purple-950 flex items-center gap-1.5">
                <Headphones className="w-4 h-4 text-purple-600" />
                <span>Home Audio Card ({courseLabel})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="banner-audio-sub" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Course Tag / Subheading
                  </label>
                  <input
                    id="banner-audio-sub"
                    type="text"
                    value={bannerForm.audioSub}
                    onChange={(e) => setBannerForm((b) => ({ ...b, audioSub: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="banner-audio-title" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Audio Section Title
                  </label>
                  <input
                    id="banner-audio-title"
                    type="text"
                    value={bannerForm.audioTitle}
                    onChange={(e) => setBannerForm((b) => ({ ...b, audioTitle: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="banner-audio-tap" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                  Mini Content Line (Shown on Home Card)
                </label>
                <input
                  id="banner-audio-tap"
                  type="text"
                  placeholder="e.g. Tap to listen to Beej mantras..."
                  value={bannerForm.audioTap}
                  onChange={(e) => setBannerForm((b) => ({ ...b, audioTap: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                />
              </div>
              <div>
                <label htmlFor="banner-audio-img" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                  Audio Banner Image (Upload or URL)
                </label>
                <div className="flex gap-2">
                  <input
                    id="banner-audio-img"
                    type="text"
                    placeholder="https://.../audio-banner.jpg"
                    value={bannerForm.audioImageUrl}
                    onChange={(e) => setBannerForm((b) => ({ ...b, audioImageUrl: e.target.value }))}
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-purple-700 text-white text-[11px] font-bold shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadFile(f, (url) => setBannerForm((b) => ({ ...b, audioImageUrl: url })));
                      }}
                    />
                  </label>
                </div>
              </div>
              {bannerForm.audioImageUrl && (
                <img
                  src={bannerForm.audioImageUrl}
                  alt="Audio Banner Preview"
                  className="w-full h-24 object-cover rounded-lg border border-purple-200"
                />
              )}
            </div>

            {/* Story / Library Home Banner */}
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-3">
              <div className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-amber-600" />
                <span>Home Story / Library Card ({courseLabel})</span>
              </div>
              <div>
                <label htmlFor="banner-lib-title" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                  Story / Library Title
                </label>
                <input
                  id="banner-lib-title"
                  type="text"
                  value={bannerForm.libTitle}
                  onChange={(e) => setBannerForm((b) => ({ ...b, libTitle: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
              </div>
              <div>
                <label htmlFor="banner-lib-tap" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                  Mini Content Line (Shown on Home Card)
                </label>
                <input
                  id="banner-lib-tap"
                  type="text"
                  placeholder="e.g. Tap to read sacred stories..."
                  value={bannerForm.libTap}
                  onChange={(e) => setBannerForm((b) => ({ ...b, libTap: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
              </div>
              <div>
                <label htmlFor="banner-lib-img" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                  Story Banner Image (Upload or URL)
                </label>
                <div className="flex gap-2">
                  <input
                    id="banner-lib-img"
                    type="text"
                    placeholder="https://.../story-banner.jpg"
                    value={bannerForm.libraryImageUrl}
                    onChange={(e) => setBannerForm((b) => ({ ...b, libraryImageUrl: e.target.value }))}
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-600 text-white text-[11px] font-bold shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadFile(f, (url) => setBannerForm((b) => ({ ...b, libraryImageUrl: url })));
                      }}
                    />
                  </label>
                </div>
              </div>
              {bannerForm.libraryImageUrl && (
                <img
                  src={bannerForm.libraryImageUrl}
                  alt="Story Banner Preview"
                  className="w-full h-24 object-cover rounded-lg border border-amber-200"
                />
              )}
            </div>
          </div>
        </form>

        {/* Step 3: Categories for Selected Course */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>3. Categories in {courseLabel} ({categories.length})</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Create categories for {courseLabel}, then click any category to add Audios or Stories inside it.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedCatSlug !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedCatSlug('all')}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 hover:bg-slate-200"
                >
                  Show All Categories
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingCatId(null);
                  setCatForm({ name: '', type: 'both', description: '', bannerUrl: '' });
                  setShowCatForm((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>{showCatForm ? 'Close' : '+ Create Category'}</span>
              </button>
            </div>
          </div>

          {showCatForm && (
            <form
              onSubmit={handleSaveCategory}
              className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label htmlFor="libcat-name" className="block text-[10.5px] font-bold text-teal-950 mb-1">
                  Category Name *
                </label>
                <input
                  id="libcat-name"
                  type="text"
                  required
                  placeholder="e.g. Fertility Mantras"
                  value={catForm.name}
                  onChange={(e) => setCatForm((c) => ({ ...c, name: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-teal-200 bg-white"
                />
              </div>
              <div>
                <label htmlFor="libcat-type" className="block text-[10.5px] font-bold text-teal-950 mb-1">
                  Category For
                </label>
                <select
                  id="libcat-type"
                  value={catForm.type}
                  onChange={(e) =>
                    setCatForm((c) => ({ ...c, type: e.target.value as 'audio' | 'story' | 'both' }))
                  }
                  className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-teal-200 bg-white"
                >
                  <option value="both">Audio &amp; Story</option>
                  <option value="audio">Audio Only</option>
                  <option value="story">Story Only</option>
                </select>
              </div>
              <div>
                <label htmlFor="libcat-desc" className="block text-[10.5px] font-bold text-teal-950 mb-1">
                  Description
                </label>
                <input
                  id="libcat-desc"
                  type="text"
                  placeholder="Short description..."
                  value={catForm.description}
                  onChange={(e) => setCatForm((c) => ({ ...c, description: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-teal-200 bg-white"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Banner URL..."
                  value={catForm.bannerUrl}
                  onChange={(e) => setCatForm((c) => ({ ...c, bannerUrl: e.target.value }))}
                  className="flex-1 px-2.5 py-2 text-xs rounded-lg border border-teal-200 bg-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shrink-0"
                >
                  {editingCatId ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => {
              const isSel = selectedCatSlug === cat.slug;
              const audioCount = audios.filter((a) => a.category === cat.slug).length;
              const storyCount = stories.filter((s) => s.category === cat.slug).length;
              return (
                <div
                  key={cat.id}
                  onClick={() => {
                    setSelectedCatSlug(isSel ? 'all' : cat.slug);
                    setAudioForm((f) => ({ ...f, category: cat.slug }));
                    setStoryForm((f) => ({ ...f, category: cat.slug }));
                  }}
                  className={`cursor-pointer rounded-2xl border overflow-hidden transition flex flex-col justify-between ${
                    isSel
                      ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/30'
                      : 'border-slate-200 bg-white hover:border-teal-300'
                  }`}
                >
                  {cat.bannerUrl && (
                    <img src={cat.bannerUrl} alt={cat.name} className="w-full h-24 object-cover bg-slate-100" />
                  )}
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-slate-900">{cat.name}</div>
                        <div className="text-[11px] text-slate-500">{cat.description}</div>
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatForm({
                              name: cat.name || '',
                              type: cat.type || 'both',
                              description: cat.description || '',
                              bannerUrl: cat.bannerUrl || '',
                            });
                            setShowCatForm(true);
                          }}
                          className="p-1 text-slate-500 hover:text-teal-700"
                          title="Edit Category"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1 text-rose-500 hover:text-rose-700"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1 text-[10px] font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                        {audioCount} Audios
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {storyCount} Stories
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 4: Add Audio or Story Inside Category (with Details & Banner) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('audio')}
                className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  activeTab === 'audio' ? 'bg-white text-purple-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Add Audio ({filteredAudios.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('story')}
                className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  activeTab === 'story' ? 'bg-white text-amber-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Add Story ({filteredStories.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {itemSavedMsg && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  {itemSavedMsg}
                </span>
              )}
              {uploading && <span className="text-xs font-bold text-amber-700">Uploading...</span>}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search audios/stories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>
            </div>
          </div>

          {activeTab === 'audio' ? (
            <form onSubmit={handleSaveAudio} className="p-4 rounded-xl bg-purple-50/50 border border-purple-200 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="aud-title" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Audio Title *
                  </label>
                  <input
                    id="aud-title"
                    type="text"
                    required
                    placeholder="e.g. Raag Yaman & 432Hz Calm"
                    value={audioForm.title}
                    onChange={(e) => setAudioForm((f) => ({ ...f, title: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="aud-cat" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    id="aud-cat"
                    value={audioForm.category}
                    onChange={(e) => setAudioForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-purple-200 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="aud-file" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Audio File Upload or URL * {audioForm.duration ? `(${audioForm.duration})` : ''}
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="aud-file"
                      type="text"
                      placeholder="https://.../track.mp3"
                      value={audioForm.audioUrl}
                      onChange={(e) => {
                        setAudioForm((f) => ({ ...f, audioUrl: e.target.value }));
                        detectAudioDuration(e.target.value);
                      }}
                      className="flex-1 px-2.5 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-900 text-white text-[11px] font-bold shrink-0">
                      <Upload className="w-3 h-3" /> Upload
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            detectAudioDuration(f);
                            uploadFile(f, (url) => setAudioForm((af) => ({ ...af, audioUrl: url })));
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="aud-short" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Audio Details / Short Description *
                  </label>
                  <input
                    id="aud-short"
                    type="text"
                    required
                    placeholder="Details shown to students..."
                    value={audioForm.shortDesc}
                    onChange={(e) => setAudioForm((f) => ({ ...f, shortDesc: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="aud-banner" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Audio Banner / Cover Image
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="aud-banner"
                      type="text"
                      placeholder="https://.../banner.jpg"
                      value={audioForm.imageUrl}
                      onChange={(e) => setAudioForm((f) => ({ ...f, imageUrl: e.target.value }))}
                      className="flex-1 px-2.5 py-2 text-xs rounded-lg border border-purple-200 bg-white"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-purple-200 text-purple-900 text-[11px] font-bold shrink-0">
                      <Upload className="w-3 h-3" /> Banner
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadFile(f, (url) => setAudioForm((af) => ({ ...af, imageUrl: url })));
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={audioForm.isFeatured}
                    onChange={(e) => setAudioForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                  />
                  <span>Mark as ★ Featured Audio</span>
                </label>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{editingAudioId ? 'Save Audio Changes' : 'Add Audio to Category'}</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSaveStory} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="sto-title" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Story Title *
                  </label>
                  <input
                    id="sto-title"
                    type="text"
                    required
                    placeholder="e.g. Prahlad's Unwavering Faith"
                    value={storyForm.title}
                    onChange={(e) => setStoryForm((f) => ({ ...f, title: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="sto-cat" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    id="sto-cat"
                    value={storyForm.category}
                    onChange={(e) => setStoryForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-amber-200 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sto-banner" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Story Banner / Cover Image
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="sto-banner"
                      type="text"
                      placeholder="https://.../story-banner.jpg"
                      value={storyForm.imageUrl}
                      onChange={(e) => setStoryForm((f) => ({ ...f, imageUrl: e.target.value }))}
                      className="flex-1 px-2.5 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-amber-200 text-amber-900 text-[11px] font-bold shrink-0">
                      <Upload className="w-3 h-3" /> Banner
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadFile(f, (url) => setStoryForm((sf) => ({ ...sf, imageUrl: url })));
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="sto-short" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Short Description *
                  </label>
                  <input
                    id="sto-short"
                    type="text"
                    required
                    placeholder="Summary shown on story card..."
                    value={storyForm.shortDesc}
                    onChange={(e) => setStoryForm((f) => ({ ...f, shortDesc: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="sto-moral" className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Sanskar Moral / Takeaway
                  </label>
                  <input
                    id="sto-moral"
                    type="text"
                    placeholder="e.g. Builds courage & truth..."
                    value={storyForm.sanskarMoral}
                    onChange={(e) => setStoryForm((f) => ({ ...f, sanskarMoral: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                    Blog-Style Story Content &amp; Inline Images *
                  </label>
                  <RichBlogEditor
                    valueHtml={storyForm.fullStoryHtml}
                    onChange={(html, text) =>
                      setStoryForm((f) => ({ ...f, fullStoryHtml: html, fullStory: text }))
                    }
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={storyForm.isFeatured}
                    onChange={(e) => setStoryForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                  />
                  <span>Mark as ★ Featured Story</span>
                </label>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{editingStoryId ? 'Save Story Changes' : 'Add Story to Category'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Items Grid */}
          {activeTab === 'audio' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAudios.map((aud) => (
                <div key={aud.id} className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col justify-between">
                  {aud.imageUrl && (
                    <img src={aud.imageUrl} alt={aud.title} className="w-full h-32 object-cover bg-slate-200" />
                  )}
                  <div className="p-4 space-y-2 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
                          {aud.categoryLabel || aud.category}
                        </span>
                        <h4 className="text-xs font-extrabold text-slate-900 mt-1">{aud.title}</h4>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            await api.toggleAudioFeatured(aud.id, !aud.isFeatured);
                            loadData(selectedCourse);
                          }}
                          className={`p-1 ${aud.isFeatured ? 'text-amber-500' : 'text-slate-400'}`}
                          title="Toggle Featured"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAudioId(aud.id);
                            setAudioForm({
                              title: aud.title || '',
                              category: aud.category || 'raagas',
                              shortDesc: aud.shortDesc || '',
                              fullDesc: aud.fullDesc || '',
                              audioUrl: aud.audioUrl || '',
                              imageUrl: aud.imageUrl || '',
                              duration: aud.duration || '',
                              frequency: aud.frequency || '',
                              instrument: aud.instrument || '',
                              isFeatured: Boolean(aud.isFeatured),
                            });
                          }}
                          className="p-1 text-slate-500 hover:text-purple-700"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteContentItem('audios', aud.id);
                            loadData(selectedCourse);
                          }}
                          className="p-1 text-rose-500 hover:text-rose-700"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600">{aud.shortDesc}</p>
                    {aud.audioUrl && <audio controls className="w-full h-8" src={aud.audioUrl} />}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStories.map((sto) => (
                <div key={sto.id} className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col justify-between">
                  {sto.imageUrl && (
                    <img src={sto.imageUrl} alt={sto.title} className="w-full h-32 object-cover bg-slate-200" />
                  )}
                  <div className="p-4 space-y-2 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          {sto.categoryLabel || sto.category}
                        </span>
                        <h4 className="text-xs font-extrabold text-slate-900 mt-1">{sto.title}</h4>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            await api.toggleStoryFeatured(sto.id, !sto.isFeatured);
                            loadData(selectedCourse);
                          }}
                          className={`p-1 ${sto.isFeatured ? 'text-amber-500' : 'text-slate-400'}`}
                          title="Toggle Featured"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStoryId(sto.id);
                            const htmlVal =
                              sto.fullStoryHtml ||
                              (sto.fullStory
                                ? `<p>${String(sto.fullStory).replace(/\n/g, '</p><p>')}</p>`
                                : '');
                            setStoryForm({
                              title: sto.title || '',
                              category: sto.category || 'krishna',
                              shortDesc: sto.shortDesc || '',
                              fullStory: sto.fullStory || '',
                              fullStoryHtml: htmlVal,
                              sanskarMoral: sto.sanskarMoral || '',
                              imageUrl: sto.imageUrl || '',
                              audioUrl: sto.audioUrl || '',
                              readTime: sto.readTime || '4 min read',
                              isFeatured: Boolean(sto.isFeatured),
                            });
                          }}
                          className="p-1 text-slate-500 hover:text-amber-700"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteContentItem('stories', sto.id);
                            loadData(selectedCourse);
                          }}
                          className="p-1 text-rose-500 hover:text-rose-700"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600">{sto.shortDesc}</p>
                    {sto.sanskarMoral && (
                      <p className="text-[10.5px] font-semibold text-amber-900 bg-amber-100/60 px-2 py-1 rounded">
                        Moral: {sto.sanskarMoral}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setReadingStory(sto)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 hover:underline pt-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Read Full Blog Story
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Blog Story Reader Modal */}
      {readingStory && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl">
            {readingStory.imageUrl && (
              <img
                src={readingStory.imageUrl}
                alt={readingStory.title}
                className="w-full h-56 object-cover bg-slate-200"
              />
            )}
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10.5px] font-bold">
                    {readingStory.categoryLabel || readingStory.category} • {readingStory.readTime || '4 min read'}
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900 mt-1.5">{readingStory.title}</h2>
                  {readingStory.shortDesc && (
                    <p className="text-xs text-slate-500 mt-1">{readingStory.shortDesc}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setReadingStory(null)}
                  className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"
                  title="Close reader"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {readingStory.fullStoryHtml ? (
                <div
                  className="text-xs leading-relaxed text-slate-800 space-y-2 [&_h1]:text-lg [&_h1]:font-extrabold [&_h2]:text-base [&_h2]:font-bold [&_blockquote]:border-l-4 [&_blockquote]:border-amber-400 [&_blockquote]:pl-3 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                  dangerouslySetInnerHTML={{ __html: readingStory.fullStoryHtml }}
                />
              ) : (
                <p className="text-xs leading-relaxed text-slate-800 whitespace-pre-line">
                  {readingStory.fullStory}
                </p>
              )}
              {readingStory.sanskarMoral && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                  Sanskar Moral: {readingStory.sanskarMoral}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
