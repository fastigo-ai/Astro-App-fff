'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  Link2,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Utensils,
  CheckCircle2,
  Edit3,
  X,
  ChefHat,
  Flame,
  Music,
  Upload,
  Headphones,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Repeat,
  BookOpen,
  Download,
  Printer,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';

const ALL_COURSES = [
  { id: 'beej_sanskar', title: 'Beej Sanskar' },
  { id: 'garbhdhaan_sanskar', title: 'Garbhadhan' },
  { id: 'garbh_sanskar', title: 'Garbh Sanskar' },
  { id: 'astrology', title: 'Astrology & Kundali' },
  { id: 'bal_sanskar', title: 'Bal Sanskar' },
  { id: 'post_natal', title: 'Post-Natal Care' },
  { id: 'prodigy', title: 'Prodigy (0–6 Yrs)' },
  { id: 'parenting', title: 'Parenting' },
];

const RECIPE_CATEGORIES = [
  'Satvik Conception',
  'Morning Rasayana',
  'Hormonal Balance',
  'Iron & Folate',
  'Garbh Sanskar',
  'Post-Natal Lactation',
];

const AUDIO_CATEGORIES = [
  { id: 'raagas', label: '432Hz Raagas' },
  { id: 'mantras', label: 'Vedic Mantras' },
  { id: 'lullabies', label: 'Womb Lullabies' },
  { id: 'brain', label: 'Brain Boost' },
  { id: 'sleep', label: 'Sleep & Rest' },
];

const STORY_CATEGORIES = [
  { id: 'dharma', label: 'Dharma & Truth' },
  { id: 'shaurya', label: 'Mahabharata & Bravery' },
  { id: 'bhakti', label: 'Ramayana & Devotion' },
  { id: 'values', label: 'Bal Sanskar Values' },
  { id: 'panchatantra', label: 'Panchatantra Wisdom' },
];

const formatShortDate = (iso?: string): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const parseBbtNumber = (raw?: string): number | null => {
  if (!raw) return null;
  const m = String(raw).match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
};

const parseRecipeLines = (val?: string | string[]): string[] => {
  if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
  if (!val || typeof val !== 'string') return [];
  return val
    .split(/\r?\n/)
    .map((line) => line.replace(/^([•\-\*]|\d+[\.\)])\s*/, '').trim())
    .filter(Boolean);
};

export default function ToolStudioPage() {
  const params = useParams();
  const toolId = String(params?.id || '');

  const [tool, setTool] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [studioError, setStudioError] = useState<string | null>(null);

  // Recipes state (used when tool.toolType === 'recipes')
  const [recipes, setRecipes] = useState<any[]>([]);
  const [featuredRecipes, setFeaturedRecipes] = useState<any[]>([]);
  const [recipePage, setRecipePage] = useState(1);
  const [hasMoreRecipes, setHasMoreRecipes] = useState(false);
  const [totalRecipes, setTotalRecipes] = useState(0);
  const [recipeSearch, setRecipeSearch] = useState('');
  const [debouncedRecipeSearch, setDebouncedRecipeSearch] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<any | null>(null);
  const [showRecipeForm, setShowRecipeForm] = useState(false);
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null);
  const [savingRecipe, setSavingRecipe] = useState(false);

  const [recipeForm, setRecipeForm] = useState({
    titleEn: '',
    titleHi: '',
    categoryLabelEn: 'Satvik Conception',
    prepTime: '15 mins',
    dayNumber: '1',
    descriptionEn: '',
    benefitsEn: '',
    imageUrl: '',
    isFeatured: false,
    linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'] as string[],
    ingredients: ['1 cup A2 Cow Milk', '1 tsp Shatavari Churna'] as string[],
    steps: ['Warm the milk gently on low flame.', 'Stir in herbs and serve warm.'] as string[],
  });
  const [newIngredient, setNewIngredient] = useState('');
  const [newStep, setNewStep] = useState('');

  // Music Studio state (used when tool.toolType === 'music')
  const [audios, setAudios] = useState<any[]>([]);
  const [featuredAudios, setFeaturedAudios] = useState<any[]>([]);
  const [audioSearch, setAudioSearch] = useState('');
  const [debouncedAudioSearch, setDebouncedAudioSearch] = useState('');
  const [audioFeaturedOnly, setAudioFeaturedOnly] = useState(false);
  const [selectedAudio, setSelectedAudio] = useState<any | null>(null);
  const [showAudioForm, setShowAudioForm] = useState(false);
  const [editingAudioId, setEditingAudioId] = useState<string | null>(null);
  const [savingAudio, setSavingAudio] = useState(false);
  const [uploadingAudioFile, setUploadingAudioFile] = useState(false);
  const [uploadingAudioPhoto, setUploadingAudioPhoto] = useState(false);
  const [isTonePlaying, setIsTonePlaying] = useState(false);
  const [playerCurrentTime, setPlayerCurrentTime] = useState(0);
  const [playerDuration, setPlayerDuration] = useState(900);
  const [playerVolume, setPlayerVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const toneCtxRef = useRef<AudioContext | null>(null);
  const toneGainRef = useRef<GainNode | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const [audioForm, setAudioForm] = useState({
    title: '',
    titleHi: '',
    category: 'raagas',
    categoryLabel: '432Hz Raagas',
    duration: '15 mins',
    frequency: '432Hz Healing Frequency',
    instrument: 'Bansuri (Flute) & Tanpura',
    audioUrl: '',
    imageUrl: '',
    shortDesc: '',
    fetalBenefit: '',
    sanskritText: '',
    pronunciationGuide: '',
    meaningEn: '',
    isFeatured: false,
    linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbh_sanskar'] as string[],
  });

  // Story Library Studio state (used when tool.toolType === 'story_library')
  const [stories, setStories] = useState<any[]>([]);
  const [featuredStories, setFeaturedStories] = useState<any[]>([]);
  const [storySearch, setStorySearch] = useState('');
  const [debouncedStorySearch, setDebouncedStorySearch] = useState('');
  const [storyFeaturedOnly, setStoryFeaturedOnly] = useState(false);
  const [selectedStory, setSelectedStory] = useState<any | null>(null);
  const [showStoryForm, setShowStoryForm] = useState(false);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [savingStory, setSavingStory] = useState(false);
  const [uploadingStoryPhoto, setUploadingStoryPhoto] = useState(false);
  const [storyForm, setStoryForm] = useState({
    title: '',
    titleHi: '',
    category: 'dharma',
    categoryLabel: 'Dharma & Truth',
    readTime: '4 min read',
    imageUrl: '',
    shortDesc: '',
    fullStory: '',
    sanskarMoral: '',
    babyBrainBenefit: '',
    isFeatured: false,
    linkedCourses: ['bal_sanskar', 'garbh_sanskar'] as string[],
  });

  // Fertility Tracker Studio state (used when tool.toolType === 'fertility_tracker')
  const [fertilityUsers, setFertilityUsers] = useState<any[]>([]);
  const [fertilitySummary, setFertilitySummary] = useState<{
    totalUsers: number;
    ovulatingCount: number;
    totalDailyLogs: number;
  }>({ totalUsers: 0, ovulatingCount: 0, totalDailyLogs: 0 });
  const [fertilitySearch, setFertilitySearch] = useState('');
  const [debouncedFertilitySearch, setDebouncedFertilitySearch] = useState('');
  const [fertilityPhaseFilter, setFertilityPhaseFilter] = useState('ALL');
  const [selectedFertilityUser, setSelectedFertilityUser] = useState<any | null>(null);
  const [fertilitySubTab, setFertilitySubTab] = useState<'users' | 'guidance'>('users');

  // Daily Progress Report Studio state (used when tool.toolType === 'daily_progress')
  const [dpUsers, setDpUsers] = useState<any[]>([]);
  const [dpSummary, setDpSummary] = useState<{
    totalUsers: number;
    activeStreakUsers: number;
    atRiskCount: number;
    totalDaysLogged: number;
  }>({ totalUsers: 0, activeStreakUsers: 0, atRiskCount: 0, totalDaysLogged: 0 });
  const [dpSearch, setDpSearch] = useState('');
  const [debouncedDpSearch, setDebouncedDpSearch] = useState('');
  const [dpCourseFilter, setDpCourseFilter] = useState('all');
  const [dpAtRiskOnly, setDpAtRiskOnly] = useState(false);
  const [selectedDpUser, setSelectedDpUser] = useState<any | null>(null);
  const [dpSubTab, setDpSubTab] = useState<'users' | 'guidance'>('users');

  // Generic Live Analytics state for remaining specialized tools
  const [toolAnalytics, setToolAnalytics] = useState<{
    summary: Record<string, any>;
    items: any[];
  }>({ summary: {}, items: [] });
  const [analyticsSearch, setAnalyticsSearch] = useState('');
  const [debouncedAnalyticsSearch, setDebouncedAnalyticsSearch] = useState('');

  // Admin-to-User Monitoring & Improvement Guidance state
  const [guidanceHistory, setGuidanceHistory] = useState<any[]>([]);
  const [showGuidanceModal, setShowGuidanceModal] = useState(false);
  const [sendingGuidance, setSendingGuidance] = useState(false);
  const [guidanceSentToast, setGuidanceSentToast] = useState<string | null>(null);
  const [guidanceForm, setGuidanceForm] = useState({
    phone: '',
    userName: '',
    issueSummary: '',
    message: '',
  });

  // Generic Tool Entries state (used for all other tools)
  const [selectedEntry, setSelectedEntry] = useState<any | null>(null);
  const [entrySearch, setEntrySearch] = useState('');
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [entryForm, setEntryForm] = useState({
    title: '',
    subtitle: '',
    details: '',
    mediaUrl: '',
    isFeatured: false,
  });

  const loadTool = async () => {
    setLoading(true);
    setStudioError(null);
    try {
      const res = await api.listCourseTools();
      if (res.success && Array.isArray(res.data)) {
        const found = res.data.find((t: any) => t.id === toolId);
        setTool(found || null);
        if (found?.entries?.length > 0 && !selectedEntry) {
          setSelectedEntry(found.entries[0]);
        }
      }
    } catch (err: any) {
      setStudioError(err?.message || 'Failed to load tool studio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedRecipeSearch(recipeSearch), 300);
    return () => clearTimeout(t);
  }, [recipeSearch]);

  const loadRecipes = async (pageToLoad = 1, append = false) => {
    try {
      const res = await api.listRecipes({
        search: debouncedRecipeSearch.trim() || undefined,
        featured: featuredOnly || undefined,
        page: pageToLoad,
        limit: 6,
      });
      if (res.success) {
        const incoming = Array.isArray(res.data) ? res.data : [];
        setRecipes((prev) => (append ? [...prev, ...incoming] : incoming));
        if (Array.isArray(res.featured)) setFeaturedRecipes(res.featured);
        setHasMoreRecipes(Boolean(res.pagination?.hasMore));
        setTotalRecipes(res.pagination?.total ?? incoming.length);
        setRecipePage(pageToLoad);
        if (!append) {
          if (incoming.length === 0) {
            setSelectedRecipe(null);
          } else if (
            !selectedRecipe ||
            !incoming.some((r: any) => (r.id || r._id) === (selectedRecipe.id || selectedRecipe._id))
          ) {
            setSelectedRecipe(incoming[0]);
          }
        }
      }
    } catch (err: any) {
      setStudioError(err?.message || 'Failed to load recipes');
    }
  };

  useEffect(() => {
    loadTool();
  }, [toolId]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedAudioSearch(audioSearch), 300);
    return () => clearTimeout(t);
  }, [audioSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedStorySearch(storySearch), 300);
    return () => clearTimeout(t);
  }, [storySearch]);

  const loadAudios = async () => {
    try {
      const res = await api.listAudios({
        search: debouncedAudioSearch.trim() || undefined,
        featured: audioFeaturedOnly || undefined,
        category: tool?.toolType === 'shloka_audio' ? 'mantras' : undefined,
        courseId: tool?.toolType === 'bal_audio' ? 'bal_sanskar' : undefined,
      });
      if (res.success) {
        const incoming = Array.isArray(res.data) ? res.data : [];
        setAudios(incoming);
        setFeaturedAudios(
          Array.isArray(res.featured) ? res.featured : incoming.filter((a: any) => a.isFeatured)
        );
        if (incoming.length === 0) {
          setSelectedAudio(null);
        } else if (
          !selectedAudio ||
          !incoming.some((a: any) => (a.id || a._id) === (selectedAudio.id || selectedAudio._id))
        ) {
          setSelectedAudio(incoming[0]);
        }
      }
    } catch (err: any) {
      setStudioError(err?.message || 'Failed to load audios');
    }
  };

  const loadStories = async () => {
    try {
      const res = await api.listStories({
        search: debouncedStorySearch.trim() || undefined,
        featured: storyFeaturedOnly || undefined,
      });
      if (res.success) {
        const incoming = Array.isArray(res.data) ? res.data : [];
        setStories(incoming);
        setFeaturedStories(
          Array.isArray(res.featured) ? res.featured : incoming.filter((s: any) => s.isFeatured)
        );
        if (incoming.length === 0) {
          setSelectedStory(null);
        } else if (
          !selectedStory ||
          !incoming.some((s: any) => (s.id || s._id) === (selectedStory.id || selectedStory._id))
        ) {
          setSelectedStory(incoming[0]);
        }
      }
    } catch (err: any) {
      setStudioError(err?.message || 'Failed to load stories');
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedFertilitySearch(fertilitySearch), 300);
    return () => clearTimeout(t);
  }, [fertilitySearch]);

  const loadFertilityUsers = async () => {
    try {
      const res = await api.listFertilityUsers(debouncedFertilitySearch.trim() || undefined);
      if (res.success) {
        const incoming = Array.isArray(res.data) ? res.data : [];
        setFertilityUsers(incoming);
        if (res.summary) setFertilitySummary(res.summary);
        if (incoming.length === 0) {
          setSelectedFertilityUser(null);
        } else if (
          !selectedFertilityUser ||
          !incoming.some((u: any) => u.phone === selectedFertilityUser.phone)
        ) {
          setSelectedFertilityUser(incoming[0]);
        }
      }
    } catch (err: any) {
      setStudioError(err?.message || 'Failed to load fertility users');
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedDpSearch(dpSearch), 300);
    return () => clearTimeout(t);
  }, [dpSearch]);

  const loadDailyProgressUsers = async () => {
    const res = await api.listDailyProgressUsers(
      debouncedDpSearch.trim() || undefined,
      dpCourseFilter !== 'all' ? dpCourseFilter : undefined
    );
    if (res.success) {
      const incoming = Array.isArray(res.data) ? res.data : [];
      setDpUsers(incoming);
      if (res.summary) setDpSummary(res.summary);
      if (incoming.length === 0) {
        setSelectedDpUser(null);
      } else if (
        !selectedDpUser ||
        !incoming.some((u: any) => u.id === selectedDpUser.id)
      ) {
        setSelectedDpUser(incoming[0]);
      }
    }
  };

  const handleExportDpCsv = (u: any) => {
    if (!u) return;
    const rows: string[][] = [
      ['User Name', u.userName || 'Mother / User'],
      ['Phone', u.phone || ''],
      ['Program', u.programId || ''],
      ['Current Streak (days)', String(u.streak || 0)],
      ['Days Completed', `${u.totalDaysCompleted} / ${u.targetDays} (${u.completionPct}%)`],
      ['Last Completed Date', u.lastCompletedDate || 'Never'],
      ['Days Missed', String(u.daysMissed || 0)],
      ['Total Activities Logged', String(u.totalActivitiesCompleted || 0)],
      [],
      ['Date', 'Day Completed', 'Activities Completed Count', 'Activity IDs'],
      ...((u.dailyHistory || []).map((h: any) => [
        h.date || '',
        h.dayCompleted ? 'Yes' : 'No',
        String(h.activityCount || 0),
        (h.activityIds || []).join('; '),
      ])),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-progress-${String(u.phone || 'user').replace(/[^0-9a-zA-Z]/g, '')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintDpSummary = (u: any) => {
    if (!u) return;
    const win = window.open('', '_blank', 'width=820,height=900');
    if (!win) {
      window.print();
      return;
    }
    const histHtml = (u.dailyHistory || [])
      .map(
        (h: any) =>
          `<tr><td>${h.date || ''}</td><td>${h.dayCompleted ? 'Completed' : 'Partial'}</td><td>${h.activityCount || 0}</td><td>${(h.activityIds || []).join(', ') || '—'}</td></tr>`
      )
      .join('');
    win.document.write(`
      <html><head><title>Daily Progress Report - ${u.phone}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 28px; color: #0f172a; }
        h1 { margin: 0 0 4px; font-size: 20px; }
        .sub { color: #475569; font-size: 13px; margin-bottom: 18px; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }
        .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
        .lbl { font-size: 11px; color: #64748b; text-transform: uppercase; }
        .val { font-size: 14px; font-weight: 700; margin-top: 2px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
        th { background: #f8fafc; }
      </style></head><body>
      <h1>AstroBaby — 150-Day Daily Progress Report</h1>
      <div class="sub">${u.userName || 'Mother / User'} (${u.phone}) • Program: ${u.programId} • Generated ${new Date().toLocaleDateString()}</div>
      <div class="grid">
        <div class="card"><div class="lbl">Current Streak</div><div class="val">${u.streak} days</div></div>
        <div class="card"><div class="lbl">Milestone Progress</div><div class="val">${u.totalDaysCompleted} / ${u.targetDays} days (${u.completionPct}%)</div></div>
        <div class="card"><div class="lbl">Last Check-In</div><div class="val">${u.lastCompletedDate || 'Never'} (${u.daysMissed}d ago)</div></div>
      </div>
      <h3>Daily Completion History (${(u.dailyHistory || []).length})</h3>
      <table><thead><tr><th>Date</th><th>Status</th><th>Activities</th><th>Activity IDs</th></tr></thead><tbody>${histHtml || '<tr><td colspan="4">No daily check-ins recorded yet.</td></tr>'}</tbody></table>
      <script>window.onload = function(){ window.print(); };</script>
      </body></html>
    `);
    win.document.close();
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedAnalyticsSearch(analyticsSearch), 300);
    return () => clearTimeout(t);
  }, [analyticsSearch]);

  const ANALYTICS_TOOL_TYPES = [
    'kick_counter',
    'baby_bump',
    'mood_calming',
    'kundali',
    'astrology_pdf',
    'baby_weight',
    'baby_sleep',
    'feeding_tracker',
    'vaccination_tracker',
    'recovery_tracker',
    'mothers_diary',
    'moment_capture',
    'progress_tracker',
    'discipline_tracker',
    'dev_videos',
    'slab_selector',
    'kit_option',
    'vedic_knowledge',
    'iq_activities',
  ];

  const loadToolAnalytics = async (tType: string) => {
    const res = await api.getAdminToolAnalytics(
      tType,
      debouncedAnalyticsSearch.trim() || undefined
    );
    if (res.success) {
      setToolAnalytics({
        summary: res.summary || {},
        items: Array.isArray(res.data) ? res.data : [],
      });
    }
  };

  const loadGuidanceHistory = async (tType: string) => {
    const res = await api.listToolGuidance(tType).catch(() => null);
    if (res?.success && Array.isArray(res.data)) {
      setGuidanceHistory(res.data);
    }
  };

  const openGuidanceModal = (target: {
    phone: string;
    userName?: string;
    issueSummary?: string;
    suggestedMessage?: string;
  }) => {
    setGuidanceForm({
      phone: target.phone || '',
      userName: target.userName || 'Mother / User',
      issueSummary: target.issueSummary || '',
      message: target.suggestedMessage || '',
    });
    setShowGuidanceModal(true);
  };

  const handleSendGuidance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tool || !guidanceForm.phone || !guidanceForm.message.trim()) return;
    setSendingGuidance(true);
    try {
      const res = await api.sendToolGuidance({
        phone: guidanceForm.phone,
        userName: guidanceForm.userName,
        toolType: tool.toolType,
        toolTitle: tool.title,
        issueSummary: guidanceForm.issueSummary,
        message: guidanceForm.message.trim(),
      });
      if (res?.success) {
        setShowGuidanceModal(false);
        setGuidanceSentToast(`Improvement tip sent to ${guidanceForm.userName} (${guidanceForm.phone})`);
        setTimeout(() => setGuidanceSentToast(null), 4000);
        await loadGuidanceHistory(tool.toolType);
      }
    } finally {
      setSendingGuidance(false);
    }
  };

  useEffect(() => {
    if (tool?.toolType) {
      loadGuidanceHistory(tool.toolType);
    }
    if (tool?.toolType === 'recipes') {
      loadRecipes(1, false);
    } else if (
      tool?.toolType === 'music' ||
      tool?.toolType === 'shloka_audio' ||
      tool?.toolType === 'bal_audio' ||
      tool?.toolType === 'garbh_samvad'
    ) {
      loadAudios();
    } else if (tool?.toolType === 'story_library') {
      loadStories();
    } else if (tool?.toolType === 'fertility_tracker') {
      loadFertilityUsers();
    } else if (tool?.toolType === 'daily_progress') {
      loadDailyProgressUsers();
    } else if (tool?.toolType && ANALYTICS_TOOL_TYPES.includes(tool.toolType)) {
      loadToolAnalytics(tool.toolType);
    }
  }, [
    tool?.id,
    debouncedRecipeSearch,
    featuredOnly,
    debouncedAudioSearch,
    audioFeaturedOnly,
    debouncedStorySearch,
    storyFeaturedOnly,
    debouncedFertilitySearch,
    debouncedDpSearch,
    dpCourseFilter,
    debouncedAnalyticsSearch,
  ]);

  const toggleCourseInList = (list: string[], targetId: string): string[] => {
    if (targetId === 'all') {
      return list.includes('all') ? ['beej_sanskar'] : ['all'];
    }
    const withoutAll = list.filter((x) => x !== 'all');
    if (withoutAll.includes(targetId)) {
      const next = withoutAll.filter((x) => x !== targetId);
      return next.length > 0 ? next : [targetId];
    }
    return [...withoutAll, targetId];
  };

  const handleToggleToolCourse = async (targetCourseId: string) => {
    if (!tool) return;
    const nextLinks = toggleCourseInList(tool.linkedCourses || [], targetCourseId);
    await api.updateCourseTool(tool.id, { linkedCourses: nextLinks });
    await loadTool();
  };

  // ==================== RECIPES HANDLERS ====================
  const openCreateRecipe = () => {
    setEditingRecipeId(null);
    setRecipeForm({
      titleEn: '',
      titleHi: '',
      categoryLabelEn: 'Satvik Conception',
      prepTime: '15 mins',
      dayNumber: '1',
      descriptionEn: '',
      benefitsEn: '',
      imageUrl: '',
      isFeatured: false,
      linkedCourses: tool?.linkedCourses?.length ? tool.linkedCourses : ['beej_sanskar'],
      ingredients: [],
      steps: [],
    });
    setShowRecipeForm(true);
  };

  const openEditRecipe = (rec: any) => {
    setEditingRecipeId(rec.id || rec._id);
    setRecipeForm({
      titleEn: rec.titleEn || '',
      titleHi: rec.titleHi || '',
      categoryLabelEn: rec.categoryLabelEn || 'Satvik Conception',
      prepTime: rec.prepTime || '15 mins',
      dayNumber: String(rec.dayNumber || '1'),
      descriptionEn: rec.descriptionEn || '',
      benefitsEn: rec.benefitEn || rec.benefitsEn || '',
      imageUrl: rec.photoUrl || rec.imageUrl || '',
      isFeatured: Boolean(rec.isFeatured),
      linkedCourses: Array.isArray(rec.linkedCourses) && rec.linkedCourses.length > 0 ? rec.linkedCourses : ['beej_sanskar'],
      ingredients: parseRecipeLines(rec.ingredientsEn || rec.ingredients),
      steps: parseRecipeLines(rec.stepsEn || rec.steps),
    });
    setShowRecipeForm(true);
  };

  const handleSaveRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeForm.titleEn.trim()) return;
    setSavingRecipe(true);
    try {
      const ingredientsText = recipeForm.ingredients.map((i) => `• ${i}`).join('\n');
      const stepsText = recipeForm.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n');
      const payload = {
        titleEn: recipeForm.titleEn.trim(),
        titleHi: recipeForm.titleHi.trim() || recipeForm.titleEn.trim(),
        categoryLabelEn: recipeForm.categoryLabelEn,
        prepTime: recipeForm.prepTime.trim() || '15 mins',
        dayNumber: Number(recipeForm.dayNumber) || 1,
        benefitEn: recipeForm.benefitsEn.trim() || recipeForm.descriptionEn.trim(),
        ingredientsEn: ingredientsText,
        stepsEn: stepsText,
        photoUrl: recipeForm.imageUrl.trim(),
        isFeatured: recipeForm.isFeatured,
        linkedCourses: recipeForm.linkedCourses,
        courseId: recipeForm.linkedCourses[0] || 'beej_sanskar',
      };
      if (editingRecipeId) {
        const res = await api.updateContentItem('recipes', editingRecipeId, payload);
        if (res?.data) setSelectedRecipe(res.data);
      } else {
        const res = await api.createContentItem('recipes', payload);
        if (res?.data) setSelectedRecipe(res.data);
      }
      setShowRecipeForm(false);
      await loadRecipes(1, false);
    } finally {
      setSavingRecipe(false);
    }
  };

  const handleToggleFeaturedRecipe = async (rec: any) => {
    const id = rec.id || rec._id;
    await api.toggleRecipeFeatured(id, !rec.isFeatured);
    await loadRecipes(1, false);
    if (selectedRecipe && (selectedRecipe.id === id || selectedRecipe._id === id)) {
      setSelectedRecipe({ ...selectedRecipe, isFeatured: !rec.isFeatured });
    }
  };

  const handleDeleteRecipe = async (rec: any) => {
    if (!confirm(`Delete "${rec.titleEn}"?`)) return;
    const id = rec.id || rec._id;
    await api.deleteContentItem('recipes', id);
    if (selectedRecipe && (selectedRecipe.id === id || selectedRecipe._id === id)) {
      setSelectedRecipe(null);
    }
    await loadRecipes(1, false);
  };

  // ==================== GENERIC TOOL ENTRY HANDLERS ====================
  const openCreateEntry = () => {
    setEditingEntryId(null);
    setEntryForm({ title: '', subtitle: '', details: '', mediaUrl: '', isFeatured: false });
    setShowEntryModal(true);
  };

  const openEditEntry = (entry: any) => {
    setEditingEntryId(entry.id);
    setEntryForm({
      title: entry.title || '',
      subtitle: entry.subtitle || '',
      details: entry.details || '',
      mediaUrl: entry.mediaUrl || '',
      isFeatured: Boolean(entry.isFeatured),
    });
    setShowEntryModal(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tool || !entryForm.title.trim()) return;
    const existing = Array.isArray(tool.entries) ? tool.entries : [];
    let nextEntries;
    let savedEntry: any;
    if (editingEntryId) {
      nextEntries = existing.map((en: any) =>
        en.id === editingEntryId ? { ...en, ...entryForm } : en
      );
      savedEntry = nextEntries.find((en: any) => en.id === editingEntryId);
    } else {
      savedEntry = {
        id: `ent_${Date.now()}`,
        ...entryForm,
        linkedCourses: tool.linkedCourses || ['beej_sanskar'],
      };
      nextEntries = [...existing, savedEntry];
    }
    await api.updateCourseTool(tool.id, { entries: nextEntries });
    setShowEntryModal(false);
    setSelectedEntry(savedEntry);
    await loadTool();
  };

  const handleToggleEntryFeatured = async (entry: any) => {
    if (!tool) return;
    const nextEntries = (tool.entries || []).map((en: any) =>
      en.id === entry.id ? { ...en, isFeatured: !en.isFeatured } : en
    );
    await api.updateCourseTool(tool.id, { entries: nextEntries });
    setSelectedEntry({ ...entry, isFeatured: !entry.isFeatured });
    await loadTool();
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!tool || !confirm('Delete this item?')) return;
    const nextEntries = (tool.entries || []).filter((en: any) => en.id !== entryId);
    await api.updateCourseTool(tool.id, { entries: nextEntries });
    if (selectedEntry?.id === entryId) setSelectedEntry(nextEntries[0] || null);
    await loadTool();
  };

  // ==================== MUSIC STUDIO HANDLERS ====================
  const openCreateAudio = () => {
    setEditingAudioId(null);
    const isShloka = tool?.toolType === 'shloka_audio';
    setAudioForm({
      title: '',
      titleHi: '',
      category: isShloka ? 'mantras' : 'raagas',
      categoryLabel: isShloka ? 'Vedic Mantras' : '432Hz Raagas',
      duration: isShloka ? '10 mins' : '15 mins',
      frequency: isShloka ? '528Hz Vedic Resonance' : '432Hz Healing Frequency',
      instrument: isShloka ? 'Vedic Chanting & Tanpura' : 'Bansuri (Flute) & Tanpura',
      audioUrl: '',
      imageUrl: '',
      shortDesc: '',
      fetalBenefit: '',
      sanskritText: '',
      pronunciationGuide: '',
      meaningEn: '',
      isFeatured: false,
      linkedCourses: tool?.linkedCourses?.length ? tool.linkedCourses : ['beej_sanskar'],
    });
    setShowAudioForm(true);
  };

  const openEditAudio = (track: any) => {
    setEditingAudioId(track.id || track._id);
    const links =
      Array.isArray(track.linkedCourses) && track.linkedCourses.length > 0
        ? track.linkedCourses
        : Array.isArray(track.programIds) && track.programIds.length > 0
        ? track.programIds
        : [track.programId || 'all'];
    setAudioForm({
      title: track.title || '',
      titleHi: track.titleHi || '',
      category: track.category || 'raagas',
      categoryLabel: track.categoryLabel || '432Hz Raagas',
      duration: track.duration || '15 mins',
      frequency: track.frequency || '432Hz Healing Frequency',
      instrument: track.instrument || '',
      audioUrl: track.audioUrl || '',
      imageUrl: track.imageUrl || '',
      shortDesc: track.shortDesc || '',
      fetalBenefit: track.fetalBenefit || '',
      sanskritText: track.sanskritText || '',
      pronunciationGuide: track.pronunciationGuide || '',
      meaningEn: track.meaningEn || '',
      isFeatured: Boolean(track.isFeatured),
      linkedCourses: links,
    });
    setShowAudioForm(true);
  };

  const handleUploadAudioAsset = async (
    file: File,
    field: 'audioUrl' | 'imageUrl'
  ) => {
    if (field === 'audioUrl') setUploadingAudioFile(true);
    else setUploadingAudioPhoto(true);
    try {
      const res = await api.uploadMedia(file);
      if (res?.success && res?.url) {
        setAudioForm((prev) => ({ ...prev, [field]: res.url }));
      }
    } finally {
      if (field === 'audioUrl') setUploadingAudioFile(false);
      else setUploadingAudioPhoto(false);
    }
  };

  const handleSaveAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioForm.title.trim()) return;
    setSavingAudio(true);
    try {
      const catMeta = AUDIO_CATEGORIES.find((c) => c.id === audioForm.category);
      const payload = {
        ...audioForm,
        title: audioForm.title.trim(),
        titleHi: audioForm.titleHi.trim() || audioForm.title.trim(),
        categoryLabel: catMeta?.label || audioForm.categoryLabel,
        programId: audioForm.linkedCourses[0] || 'all',
        programIds: audioForm.linkedCourses,
        linkedCourses: audioForm.linkedCourses,
      };
      if (editingAudioId) {
        const res = await api.updateContentItem('audios', editingAudioId, payload);
        if (res?.data) setSelectedAudio(res.data);
      } else {
        const res = await api.createContentItem('audios', payload);
        if (res?.data) setSelectedAudio(res.data);
      }
      setShowAudioForm(false);
      await loadAudios();
    } finally {
      setSavingAudio(false);
    }
  };

  const handleToggleFeaturedAudio = async (track: any) => {
    const id = track.id || track._id;
    await api.toggleAudioFeatured(id, !track.isFeatured);
    await loadAudios();
    if (selectedAudio && (selectedAudio.id === id || selectedAudio._id === id)) {
      setSelectedAudio({ ...selectedAudio, isFeatured: !track.isFeatured });
    }
  };

  const handleToggleTrackCourse = async (track: any, targetCourseId: string) => {
    const id = track.id || track._id;
    const current: string[] =
      Array.isArray(track.linkedCourses) && track.linkedCourses.length > 0
        ? track.linkedCourses
        : Array.isArray(track.programIds) && track.programIds.length > 0
        ? track.programIds
        : [track.programId || 'all'];
    const nextLinks = toggleCourseInList(current, targetCourseId);
    await api.updateContentItem('audios', id, {
      linkedCourses: nextLinks,
      programIds: nextLinks,
      programId: nextLinks[0] || 'all',
    });
    if (selectedAudio && (selectedAudio.id === id || selectedAudio._id === id)) {
      setSelectedAudio({
        ...selectedAudio,
        linkedCourses: nextLinks,
        programIds: nextLinks,
        programId: nextLinks[0] || 'all',
      });
    }
    await loadAudios();
  };

  const parseDurationSeconds = (durStr?: string): number => {
    const m = String(durStr || '').match(/(\d+)/);
    return m ? Math.max(60, Number(m[1]) * 60) : 900;
  };

  const formatPlayerTime = (sec: number): string => {
    const s = Math.max(0, Math.floor(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const stopAllPlayback = () => {
    if (toneCtxRef.current) {
      toneCtxRef.current.close().catch(() => {});
      toneCtxRef.current = null;
      toneGainRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    setIsTonePlaying(false);
  };

  const handleTogglePlayPause = () => {
    if (!selectedAudio) return;
    if (selectedAudio.audioUrl && audioElRef.current) {
      if (isTonePlaying) {
        audioElRef.current.pause();
        setIsTonePlaying(false);
      } else {
        audioElRef.current.volume = isMuted ? 0 : playerVolume;
        audioElRef.current.loop = isLooping;
        audioElRef.current.play().catch(() => {});
        setIsTonePlaying(true);
      }
      return;
    }

    // Built-in 432Hz / 528Hz harmonic synth fallback
    if (isTonePlaying) {
      if (toneCtxRef.current) {
        toneCtxRef.current.close().catch(() => {});
        toneCtxRef.current = null;
        toneGainRef.current = null;
      }
      setIsTonePlaying(false);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const baseHz = String(selectedAudio.frequency || '').includes('528') ? 528 : 432;
      const masterGain = ctx.createGain();
      const targetVol = isMuted ? 0.0001 : Math.max(0.0001, playerVolume * 0.12);
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(targetVol, ctx.currentTime + 0.4);
      masterGain.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = baseHz;
      osc1.connect(masterGain);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = baseHz / 2;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.45;
      osc2.connect(subGain);
      subGain.connect(masterGain);

      osc1.start();
      osc2.start();
      toneCtxRef.current = ctx;
      toneGainRef.current = masterGain;
      setIsTonePlaying(true);
    } catch {
      setIsTonePlaying(false);
    }
  };

  const handleSeek = (nextSeconds: number) => {
    const clamped = Math.max(0, Math.min(playerDuration, nextSeconds));
    setPlayerCurrentTime(clamped);
    if (selectedAudio?.audioUrl && audioElRef.current) {
      audioElRef.current.currentTime = clamped;
    }
  };

  const handleSkipSeconds = (delta: number) => {
    handleSeek(playerCurrentTime + delta);
  };

  const handleStepTrack = (direction: -1 | 1) => {
    if (!audios.length || !selectedAudio) return;
    const idx = audios.findIndex((a) => (a.id || a._id) === (selectedAudio.id || selectedAudio._id));
    if (idx < 0) return;
    const nextIdx = (idx + direction + audios.length) % audios.length;
    setSelectedAudio(audios[nextIdx]);
  };

  useEffect(() => {
    if (!isTonePlaying || selectedAudio?.audioUrl) return;
    const id = setInterval(() => {
      setPlayerCurrentTime((prev) => {
        if (prev + 1 >= playerDuration) {
          if (isLooping) return 0;
          stopAllPlayback();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isTonePlaying, selectedAudio?.audioUrl, playerDuration, isLooping]);

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = isMuted ? 0 : playerVolume;
      audioElRef.current.loop = isLooping;
    }
    if (toneGainRef.current && toneCtxRef.current) {
      toneGainRef.current.gain.setTargetAtTime(
        isMuted ? 0.0001 : Math.max(0.0001, playerVolume * 0.12),
        toneCtxRef.current.currentTime,
        0.05
      );
    }
  }, [playerVolume, isMuted, isLooping]);

  const handleExportFertilityCsv = (u: any) => {
    if (!u) return;
    const rows: string[][] = [
      ['User Name', u.userName || 'Mother / User'],
      ['Phone', u.phone || ''],
      ['Partner', u.partnerName || ''],
      ['LMP Date', u.lmpDate ? String(u.lmpDate).slice(0, 10) : ''],
      ['Cycle Length (days)', String(u.cycleLength || 28)],
      ['Period Length (days)', String(u.periodLength || 5)],
      ['Current Cycle Day', String(u.cycleDay || '')],
      ['Current Phase', String(u.currentPhase || '')],
      ['Fertility Score (%)', String(u.fertilityScore || '')],
      ['Fertile Window', `Days ${u.fertileStartDay}-${u.fertileEndDay} (${formatShortDate(u.fertileStart)} - ${formatShortDate(u.fertileEnd)})`],
      ['Ovulation Day', `Day ${u.ovulationDay} (${formatShortDate(u.ovulationDate)})`],
      ['Next Period Date', formatShortDate(u.nextPeriodDate)],
      [],
      ['Date', 'BBT Temp', 'OPK Result', 'Cervical Mucus', 'Flow', 'Intimacy', 'Symptoms', 'Notes'],
      ...((u.logsList || []).map((log: any) => [
        log.date || '',
        log.bbtTemp || '',
        log.opkResult || '',
        log.cervicalMucus || '',
        log.flow || '',
        log.intimacy ? 'Yes' : 'No',
        Array.isArray(log.symptoms) ? log.symptoms.join('; ') : '',
        log.notes || '',
      ])),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fertility-tracker-${String(u.phone || 'user').replace(/[^0-9a-zA-Z]/g, '')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintFertilitySummary = (u: any) => {
    if (!u) return;
    const win = window.open('', '_blank', 'width=820,height=900');
    if (!win) {
      window.print();
      return;
    }
    const logsHtml = (u.logsList || [])
      .map(
        (l: any) =>
          `<tr><td>${l.date || ''}</td><td>${l.bbtTemp || '—'}</td><td>${l.opkResult || '—'}</td><td>${l.cervicalMucus || '—'}</td><td>${l.flow || '—'}</td><td>${l.intimacy ? 'Yes' : 'No'}</td><td>${(l.symptoms || []).join(', ') || '—'}</td><td>${l.notes || '—'}</td></tr>`
      )
      .join('');
    win.document.write(`
      <html><head><title>Fertility Cycle Report - ${u.phone}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 28px; color: #0f172a; }
        h1 { margin: 0 0 4px; font-size: 20px; }
        .sub { color: #475569; font-size: 13px; margin-bottom: 18px; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }
        .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
        .lbl { font-size: 11px; color: #64748b; text-transform: uppercase; }
        .val { font-size: 14px; font-weight: 700; margin-top: 2px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
        th { background: #f8fafc; }
      </style></head><body>
      <h1>AstroBaby — Fertility Consultation Report</h1>
      <div class="sub">${u.userName || 'Mother / User'} (${u.phone}) • Generated ${new Date().toLocaleDateString()}</div>
      <div class="grid">
        <div class="card"><div class="lbl">Cycle Day &amp; Phase</div><div class="val">Day ${u.cycleDay} / ${u.cycleLength} (${String(u.currentPhase || '').replace(/_/g, ' ')})</div></div>
        <div class="card"><div class="lbl">Fertile Window</div><div class="val">Days ${u.fertileStartDay}–${u.fertileEndDay} (${formatShortDate(u.fertileStart)} – ${formatShortDate(u.fertileEnd)})</div></div>
        <div class="card"><div class="lbl">Ovulation &amp; Next Period</div><div class="val">Ovulation: ${formatShortDate(u.ovulationDate)} • Next: ${formatShortDate(u.nextPeriodDate)}</div></div>
      </div>
      <h3>Daily BBT, OPK &amp; Symptom Logs (${(u.logsList || []).length})</h3>
      <table><thead><tr><th>Date</th><th>BBT</th><th>OPK</th><th>Mucus</th><th>Flow</th><th>Intimacy</th><th>Symptoms</th><th>Notes</th></tr></thead><tbody>${logsHtml || '<tr><td colspan="8">No daily logs recorded yet.</td></tr>'}</tbody></table>
      <script>window.onload = function(){ window.print(); };</script>
      </body></html>
    `);
    win.document.close();
  };

  useEffect(() => {
    stopAllPlayback();
    setPlayerCurrentTime(0);
    setPlayerDuration(parseDurationSeconds(selectedAudio?.duration));
  }, [selectedAudio?.id]);

  const handleDeleteAudio = async (track: any) => {
    if (!confirm(`Delete "${track.title}"?`)) return;
    const id = track.id || track._id;
    await api.deleteContentItem('audios', id);
    if (selectedAudio && (selectedAudio.id === id || selectedAudio._id === id)) {
      setSelectedAudio(null);
    }
    await loadAudios();
  };

  // ==================== STORY LIBRARY STUDIO HANDLERS ====================
  const openCreateStory = () => {
    setEditingStoryId(null);
    setStoryForm({
      title: '',
      titleHi: '',
      category: 'dharma',
      categoryLabel: 'Dharma & Truth',
      readTime: '4 min read',
      imageUrl: '',
      shortDesc: '',
      fullStory: '',
      sanskarMoral: '',
      babyBrainBenefit: '',
      isFeatured: false,
      linkedCourses: tool?.linkedCourses?.length ? tool.linkedCourses : ['bal_sanskar'],
    });
    setShowStoryForm(true);
  };

  const openEditStory = (st: any) => {
    setEditingStoryId(st.id || st._id);
    const links =
      Array.isArray(st.linkedCourses) && st.linkedCourses.length > 0
        ? st.linkedCourses
        : Array.isArray(st.programIds) && st.programIds.length > 0
        ? st.programIds
        : [st.programId || 'bal_sanskar'];
    setStoryForm({
      title: st.title || '',
      titleHi: st.titleHi || '',
      category: st.category || 'dharma',
      categoryLabel: st.categoryLabel || 'Dharma & Truth',
      readTime: st.readTime || '4 min read',
      imageUrl: st.imageUrl || '',
      shortDesc: st.shortDesc || '',
      fullStory: st.fullStory || '',
      sanskarMoral: st.sanskarMoral || '',
      babyBrainBenefit: st.babyBrainBenefit || '',
      isFeatured: Boolean(st.isFeatured),
      linkedCourses: links,
    });
    setShowStoryForm(true);
  };

  const handleUploadStoryPhoto = async (file: File) => {
    setUploadingStoryPhoto(true);
    try {
      const res = await api.uploadMedia(file);
      if (res?.success && res?.url) {
        setStoryForm((prev) => ({ ...prev, imageUrl: res.url }));
      }
    } finally {
      setUploadingStoryPhoto(false);
    }
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyForm.title.trim()) return;
    setSavingStory(true);
    try {
      const catMeta = STORY_CATEGORIES.find((c) => c.id === storyForm.category);
      const payload = {
        ...storyForm,
        title: storyForm.title.trim(),
        titleHi: storyForm.titleHi.trim() || storyForm.title.trim(),
        categoryLabel: catMeta?.label || storyForm.categoryLabel,
        programId: storyForm.linkedCourses[0] || 'bal_sanskar',
        programIds: storyForm.linkedCourses,
        linkedCourses: storyForm.linkedCourses,
      };
      if (editingStoryId) {
        const res = await api.updateContentItem('stories', editingStoryId, payload);
        if (res?.data) setSelectedStory(res.data);
      } else {
        const res = await api.createContentItem('stories', payload);
        if (res?.data) setSelectedStory(res.data);
      }
      setShowStoryForm(false);
      await loadStories();
    } finally {
      setSavingStory(false);
    }
  };

  const handleToggleFeaturedStory = async (st: any) => {
    const id = st.id || st._id;
    await api.toggleStoryFeatured(id, !st.isFeatured);
    await loadStories();
    if (selectedStory && (selectedStory.id === id || selectedStory._id === id)) {
      setSelectedStory({ ...selectedStory, isFeatured: !st.isFeatured });
    }
  };

  const handleToggleStoryCourse = async (st: any, targetCourseId: string) => {
    const id = st.id || st._id;
    const current: string[] =
      Array.isArray(st.linkedCourses) && st.linkedCourses.length > 0
        ? st.linkedCourses
        : Array.isArray(st.programIds) && st.programIds.length > 0
        ? st.programIds
        : [st.programId || 'all'];
    const nextLinks = toggleCourseInList(current, targetCourseId);
    await api.updateContentItem('stories', id, {
      linkedCourses: nextLinks,
      programIds: nextLinks,
      programId: nextLinks[0] || 'all',
    });
    if (selectedStory && (selectedStory.id === id || selectedStory._id === id)) {
      setSelectedStory({
        ...selectedStory,
        linkedCourses: nextLinks,
        programIds: nextLinks,
        programId: nextLinks[0] || 'all',
      });
    }
    await loadStories();
  };

  const handleDeleteStory = async (st: any) => {
    if (!confirm(`Delete "${st.title}"?`)) return;
    const id = st.id || st._id;
    await api.deleteContentItem('stories', id);
    if (selectedStory && (selectedStory.id === id || selectedStory._id === id)) {
      setSelectedStory(null);
    }
    await loadStories();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header title="Loading Tool Studio..." subtitle="Fetching tool configuration & items" />
        <div className="p-8 text-center text-sm text-slate-500">Loading tool workspace...</div>
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header title="Tool Not Found" subtitle="Return to Tools & Course Linking" />
        <div className="p-8 max-w-xl mx-auto text-center space-y-4">
          <p className="text-sm text-slate-600">We could not find this tool.</p>
          <Link
            href="/dashboard/tools"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-saffron-600 text-white text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Tools</span>
          </Link>
        </div>
      </div>
    );
  }

  const isRecipes = tool.toolType === 'recipes';
  const isMusic =
    tool.toolType === 'music' ||
    tool.toolType === 'shloka_audio' ||
    tool.toolType === 'bal_audio' ||
    tool.toolType === 'garbh_samvad';
  const isStories = tool.toolType === 'story_library';
  const isFertility = tool.toolType === 'fertility_tracker';
  const isDailyProgress = tool.toolType === 'daily_progress';
  const filteredFertilityUsers = fertilityUsers.filter((u) =>
    fertilityPhaseFilter === 'ALL' ? true : u.currentPhase === fertilityPhaseFilter
  );
  const filteredDpUsers = dpUsers.filter((u) => (dpAtRiskOnly ? u.isAtRisk : true));
  const filteredEntries = (tool.entries || []).filter((en: any) => {
    const q = entrySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(en.title || '').toLowerCase().includes(q) ||
      String(en.subtitle || '').toLowerCase().includes(q) ||
      String(en.details || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        title={`${tool.emoji || '🛠️'} ${tool.title} Studio`}
        subtitle={tool.description}
      />

      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        {/* Top Navigation + Quick Course Linking Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard/tools"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-saffron-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Tools &amp; Course Linking</span>
            </Link>

            {isRecipes ? (
              <button
                onClick={openCreateRecipe}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Recipe</span>
              </button>
            ) : isMusic ? (
              <button
                onClick={openCreateAudio}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>{tool.toolType === 'shloka_audio' ? 'Add Shloka Audio' : 'Add Music / Raga Track'}</span>
              </button>
            ) : isStories ? (
              <button
                onClick={openCreateStory}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Story</span>
              </button>
            ) : (
              <button
                onClick={openCreateEntry}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Item</span>
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
              <Link2 className="w-3.5 h-3.5 text-purple-600" />
              Linked Courses:
            </span>
            <button
              type="button"
              onClick={() => handleToggleToolCourse('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                (tool.linkedCourses || []).includes('all')
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-purple-50'
              }`}
            >
              All Courses
            </button>
            {ALL_COURSES.map((c) => {
              const active = (tool.linkedCourses || []).includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleToggleToolCourse(c.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-teal-50'
                  }`}
                >
                  {active ? '✓ ' : ''}{c.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== SPECIALIZED RECIPES STUDIO ==================== */}
        {isRecipes ? (
          <div className="space-y-6">
            {/* Featured Recipes Spotlight */}
            {featuredRecipes.length > 0 && (
              <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-2xl border border-amber-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>Featured Recipes Spotlight ({featuredRecipes.length})</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-amber-700">
                    Shown first in the Mobile App Featured Strip
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {featuredRecipes.map((rec) => (
                    <div
                      key={rec.id || rec._id}
                      onClick={() => setSelectedRecipe(rec)}
                      className="cursor-pointer bg-white rounded-xl border border-amber-200 p-4 shadow-sm hover:border-amber-400 transition space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          ★ Featured
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {rec.prepTime || '15 mins'}
                        </span>
                      </div>
                      <div className="font-extrabold text-sm text-slate-900 line-clamp-1">
                        {rec.titleEn}
                      </div>
                      <div className="text-[11px] font-semibold text-purple-700">
                        {rec.categoryLabelEn || 'Satvik Conception'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Search & Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="recipe-search"
                  name="recipeSearch"
                  type="text"
                  placeholder="Search recipes by name, ingredient or benefit..."
                  value={recipeSearch}
                  onChange={(e) => setRecipeSearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-saffron-500 outline-none"
                />
                {recipeSearch && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setRecipeSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setFeaturedOnly(!featuredOnly)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                  featuredOnly
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Featured Only</span>
              </button>
              <span className="text-xs font-semibold text-slate-500">
                Showing {recipes.length} of {totalRecipes} recipes
              </span>
            </div>

            {/* Split Master-Detail Recipes Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Recipe Cards List */}
              <div className="lg:col-span-5 space-y-3">
                {recipes.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                    <ChefHat className="w-10 h-10 text-slate-300 mx-auto" />
                    <div className="text-sm font-bold text-slate-700">No recipes found</div>
                    <button
                      onClick={openCreateRecipe}
                      className="px-4 py-2 rounded-xl bg-saffron-600 text-white text-xs font-bold"
                    >
                      + Create First Recipe
                    </button>
                  </div>
                ) : (
                  <>
                    {recipes.map((rec) => {
                      const id = rec.id || rec._id;
                      const isSel = selectedRecipe && (selectedRecipe.id === id || selectedRecipe._id === id);
                      return (
                        <div
                          key={id}
                          onClick={() => setSelectedRecipe(rec)}
                          className={`cursor-pointer rounded-2xl border p-4 transition space-y-2 ${
                            isSel
                              ? 'bg-amber-50/80 border-amber-400 shadow-sm'
                              : 'bg-white border-slate-200 hover:border-amber-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-0.5">
                              <h4 className="font-extrabold text-sm text-slate-900">{rec.titleEn}</h4>
                              {rec.titleHi && (
                                <div className="text-[11px] text-slate-500">{rec.titleHi}</div>
                              )}
                            </div>
                            {rec.isFeatured && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">
                                ★ Featured
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold">
                              {rec.categoryLabelEn || 'Satvik'}
                            </span>
                            <span className="text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {rec.prepTime || '15 mins'}
                            </span>
                            <span className="text-slate-400">
                              • {parseRecipeLines(rec.ingredientsEn || rec.ingredients).length} ingredients
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {hasMoreRecipes && (
                      <button
                        type="button"
                        onClick={() => loadRecipes(recipePage + 1, true)}
                        className="w-full py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                      >
                        Load More Recipes
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Right: Rich Interactive Recipe Detail Screen */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                {selectedRecipe ? (
                  <div>
                    {/* Recipe Hero Banner */}
                    <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 text-white space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-[11px] font-bold">
                          {selectedRecipe.categoryLabelEn || 'Satvik Conception'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleFeaturedRecipe(selectedRecipe)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                              selectedRecipe.isFeatured
                                ? 'bg-amber-300 text-amber-950'
                                : 'bg-white/20 hover:bg-white/30 text-white'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>{selectedRecipe.isFeatured ? '★ Featured' : 'Make Featured'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditRecipe(selectedRecipe)}
                            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white"
                            title="Edit Recipe"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRecipe(selectedRecipe)}
                            className="p-2 rounded-xl bg-white/20 hover:bg-rose-600 text-white"
                            title="Delete Recipe"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-black tracking-tight">{selectedRecipe.titleEn}</h2>
                        {selectedRecipe.titleHi && (
                          <p className="text-sm text-amber-100 font-medium mt-0.5">{selectedRecipe.titleHi}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-amber-50 pt-1">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          Prep: {selectedRecipe.prepTime || '15 mins'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Utensils className="w-4 h-4" />
                          {parseRecipeLines(selectedRecipe.ingredientsEn || selectedRecipe.ingredients).length} Ingredients
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Flame className="w-4 h-4" />
                          Day {selectedRecipe.dayNumber || 1}
                        </span>
                      </div>
                    </div>

                    {/* Recipe Body */}
                    <div className="p-6 space-y-6">
                      {selectedRecipe.descriptionEn && (
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {selectedRecipe.descriptionEn}
                        </p>
                      )}

                      {(selectedRecipe.benefitEn || selectedRecipe.benefitsEn) && (
                        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                          <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-emerald-600" />
                            <span>Ayurvedic &amp; Fertility Benefits</span>
                          </div>
                          <p className="text-xs text-emerald-800 leading-relaxed">
                            {selectedRecipe.benefitEn || selectedRecipe.benefitsEn}
                          </p>
                        </div>
                      )}

                      {/* Ingredients Checklist */}
                      <div className="space-y-2.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                          Ingredients
                        </h4>
                        {parseRecipeLines(selectedRecipe.ingredientsEn || selectedRecipe.ingredients).length === 0 ? (
                          <p className="text-xs text-slate-400">No ingredients listed yet — click Edit to add.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {parseRecipeLines(selectedRecipe.ingredientsEn || selectedRecipe.ingredients).map((ing: string, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
                              >
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>{ing}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Preparation Steps */}
                      <div className="space-y-2.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                          Step-by-Step Preparation
                        </h4>
                        {parseRecipeLines(selectedRecipe.stepsEn || selectedRecipe.steps).length === 0 ? (
                          <p className="text-xs text-slate-400">No preparation steps added yet — click Edit to add.</p>
                        ) : (
                          <div className="space-y-2">
                            {parseRecipeLines(selectedRecipe.stepsEn || selectedRecipe.steps).map((st: string, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-start gap-3 p-3 rounded-xl bg-amber-50/50 border border-amber-100"
                              >
                                <div className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </div>
                                <p className="text-xs text-slate-700 leading-relaxed pt-0.5">{st}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-xs text-slate-400">
                    Select a recipe on the left to inspect its full ingredients, preparation steps, and featured settings.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : isMusic ? (
          /* ==================== SPECIALIZED MUSIC & RAGA STUDIO ==================== */
          <div className="space-y-6">
            {featuredAudios.length > 0 && (
              <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border border-indigo-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-indigo-950 flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>Featured Ragas &amp; Melodies ({featuredAudios.length})</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-indigo-700">
                    Synced to Mobile App 432Hz Audio Player
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {featuredAudios.map((track) => (
                    <div
                      key={track.id || track._id}
                      onClick={() => setSelectedAudio(track)}
                      className="cursor-pointer bg-white rounded-xl border border-indigo-200 p-4 shadow-sm hover:border-indigo-400 transition space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          ★ Featured
                        </span>
                        <span className="text-[11px] text-slate-500">{track.duration || '15 mins'}</span>
                      </div>
                      <div className="font-extrabold text-sm text-slate-900 line-clamp-1">{track.title}</div>
                      <div className="text-[11px] font-semibold text-purple-700">{track.frequency || '432Hz'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="audio-search"
                  name="audioSearch"
                  type="text"
                  placeholder="Search Ragas, Mantras, 432Hz tracks..."
                  value={audioSearch}
                  onChange={(e) => setAudioSearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-saffron-500 outline-none"
                />
                {audioSearch && (
                  <button
                    type="button"
                    aria-label="Clear audio search"
                    onClick={() => setAudioSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAudioFeaturedOnly(!audioFeaturedOnly)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                  audioFeaturedOnly
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Featured Only</span>
              </button>
              <span className="text-xs font-semibold text-slate-500">
                Showing {audios.length} tracks
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                {audios.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                    <Headphones className="w-10 h-10 text-slate-300 mx-auto" />
                    <div className="text-sm font-bold text-slate-700">No audio tracks found</div>
                    <button
                      onClick={openCreateAudio}
                      className="px-4 py-2 rounded-xl bg-saffron-600 text-white text-xs font-bold"
                    >
                      + Add Music Track
                    </button>
                  </div>
                ) : (
                  audios.map((track) => {
                    const id = track.id || track._id;
                    const isSel = selectedAudio && (selectedAudio.id === id || selectedAudio._id === id);
                    const trackCourses: string[] = Array.isArray(track.linkedCourses) && track.linkedCourses.length > 0
                      ? track.linkedCourses
                      : Array.isArray(track.programIds) && track.programIds.length > 0
                      ? track.programIds
                      : [track.programId || 'all'];
                    return (
                      <div
                        key={id}
                        onClick={() => setSelectedAudio(track)}
                        className={`cursor-pointer rounded-2xl border p-4 transition space-y-2 ${
                          isSel
                            ? 'bg-indigo-50/80 border-indigo-400 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-extrabold text-sm text-slate-900">{track.title}</h4>
                            {track.titleHi && <div className="text-[11px] text-slate-500">{track.titleHi}</div>}
                          </div>
                          {track.isFeatured && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">
                              ★ Featured
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold">
                            {track.categoryLabel || track.category || '432Hz Raagas'}
                          </span>
                          <span className="text-slate-500">{track.duration || '15 mins'}</span>
                          <span className="text-indigo-600 font-semibold">• {track.frequency || '432Hz'}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {trackCourses.map((cid) => (
                            <span
                              key={cid}
                              className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 text-[10px] font-bold"
                            >
                              {cid === 'all' ? 'All Courses' : ALL_COURSES.find((c) => c.id === cid)?.title || cid}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                {selectedAudio ? (
                  <div>
                    <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 p-6 text-white space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold">
                          {selectedAudio.categoryLabel || selectedAudio.category || '432Hz Raagas'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleFeaturedAudio(selectedAudio)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                              selectedAudio.isFeatured
                                ? 'bg-amber-300 text-amber-950'
                                : 'bg-white/20 hover:bg-white/30 text-white'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>{selectedAudio.isFeatured ? '★ Featured' : 'Make Featured'}</span>
                          </button>
                          <button
                            type="button"
                            aria-label="Edit Track"
                            onClick={() => openEditAudio(selectedAudio)}
                            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete Track"
                            onClick={() => handleDeleteAudio(selectedAudio)}
                            className="p-2 rounded-xl bg-white/20 hover:bg-rose-600 text-white"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-black tracking-tight">{selectedAudio.title}</h2>
                        {selectedAudio.titleHi && (
                          <p className="text-sm text-indigo-100 font-medium mt-0.5">{selectedAudio.titleHi}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-indigo-50">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {selectedAudio.duration || '15 mins'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Music className="w-4 h-4" />
                          {selectedAudio.frequency || '432Hz Healing Frequency'}
                        </span>
                        {selectedAudio.instrument && (
                          <span className="inline-flex items-center gap-1.5">
                            <Headphones className="w-4 h-4" />
                            {selectedAudio.instrument}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6 space-y-5">
                      {/* Interactive Music Player with Seekable Progress Bar */}
                      <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md">
                        {selectedAudio.audioUrl && (
                          <audio
                            ref={audioElRef}
                            src={selectedAudio.audioUrl}
                            onLoadedMetadata={(e) => {
                              const d = (e.currentTarget as HTMLAudioElement).duration;
                              if (Number.isFinite(d) && d > 0) setPlayerDuration(d);
                            }}
                            onTimeUpdate={(e) => {
                              setPlayerCurrentTime((e.currentTarget as HTMLAudioElement).currentTime);
                            }}
                            onEnded={() => {
                              if (!isLooping) setIsTonePlaying(false);
                            }}
                          />
                        )}

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center shrink-0">
                              <Music className="w-5 h-5 text-white" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold truncate">{selectedAudio.title}</div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {selectedAudio.audioUrl
                                  ? selectedAudio.instrument || 'Uploaded Audio Track'
                                  : `Built-in ${String(selectedAudio.frequency || '').includes('528') ? '528Hz' : '432Hz'} Calming Synth`}
                              </div>
                            </div>
                          </div>
                          {!selectedAudio.audioUrl && (
                            <button
                              type="button"
                              onClick={() => openEditAudio(selectedAudio)}
                              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-indigo-200 shrink-0"
                            >
                              + Upload MP3
                            </button>
                          )}
                        </div>

                        {/* Swipeable / Draggable Progress Bar */}
                        <div className="space-y-1.5">
                          <input
                            aria-label="Seek audio progress"
                            type="range"
                            min={0}
                            max={Math.max(1, playerDuration)}
                            step={0.5}
                            value={Math.min(playerCurrentTime, playerDuration)}
                            onChange={(e) => handleSeek(Number(e.target.value))}
                            style={{
                              background: `linear-gradient(to right, #818cf8 ${
                                playerDuration > 0 ? (playerCurrentTime / playerDuration) * 100 : 0
                              }%, #334155 ${
                                playerDuration > 0 ? (playerCurrentTime / playerDuration) * 100 : 0
                              }%)`,
                            }}
                            className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-indigo-400"
                          />
                          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                            <span>{formatPlayerTime(playerCurrentTime)}</span>
                            <span>{formatPlayerTime(playerDuration)}</span>
                          </div>
                        </div>

                        {/* Player Transport Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            aria-label="Toggle Loop"
                            onClick={() => setIsLooping(!isLooping)}
                            className={`p-2 rounded-lg transition ${
                              isLooping ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <Repeat className="w-4 h-4" />
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="Previous Track"
                              onClick={() => handleStepTrack(-1)}
                              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
                            >
                              <SkipBack className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Rewind 10 seconds"
                              onClick={() => handleSkipSeconds(-10)}
                              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
                              title="-10s"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={isTonePlaying ? 'Pause' : 'Play'}
                              onClick={handleTogglePlayPause}
                              className="w-11 h-11 rounded-full bg-indigo-500 hover:bg-indigo-400 text-white flex items-center justify-center shadow-lg transition"
                            >
                              {isTonePlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                            </button>
                            <button
                              type="button"
                              aria-label="Forward 10 seconds"
                              onClick={() => handleSkipSeconds(10)}
                              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
                              title="+10s"
                            >
                              <RotateCw className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Next Track"
                              onClick={() => handleStepTrack(1)}
                              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition"
                            >
                              <SkipForward className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Volume Slider */}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={isMuted ? 'Unmute' : 'Mute'}
                              onClick={() => setIsMuted(!isMuted)}
                              className="text-slate-300 hover:text-white"
                            >
                              {isMuted || playerVolume === 0 ? (
                                <VolumeX className="w-4 h-4" />
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                            </button>
                            <input
                              aria-label="Volume"
                              type="range"
                              min={0}
                              max={1}
                              step={0.05}
                              value={isMuted ? 0 : playerVolume}
                              onChange={(e) => {
                                setIsMuted(false);
                                setPlayerVolume(Number(e.target.value));
                              }}
                              className="w-20 h-1 rounded-full appearance-none bg-slate-700 cursor-pointer accent-indigo-400"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Track-Level Multi-Course Linking */}
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                          <Link2 className="w-3.5 h-3.5 text-teal-600" />
                          <span>Courses Receiving This Track (Click to toggle):</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(() => {
                            const trackCourses: string[] =
                              Array.isArray(selectedAudio.linkedCourses) && selectedAudio.linkedCourses.length > 0
                                ? selectedAudio.linkedCourses
                                : Array.isArray(selectedAudio.programIds) && selectedAudio.programIds.length > 0
                                ? selectedAudio.programIds
                                : [selectedAudio.programId || 'all'];
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleToggleTrackCourse(selectedAudio, 'all')}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                    trackCourses.includes('all')
                                      ? 'bg-purple-600 text-white border-purple-600'
                                      : 'bg-white text-slate-600 border-slate-200'
                                  }`}
                                >
                                  All Courses
                                </button>
                                {ALL_COURSES.map((c) => {
                                  const active = trackCourses.includes(c.id);
                                  return (
                                    <button
                                      key={c.id}
                                      type="button"
                                      onClick={() => handleToggleTrackCourse(selectedAudio, c.id)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                        active
                                          ? 'bg-teal-600 text-white border-teal-600'
                                          : 'bg-white text-slate-600 border-slate-200'
                                      }`}
                                    >
                                      {active ? '✓ ' : ''}{c.title}
                                    </button>
                                  );
                                })}
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {selectedAudio.shortDesc && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                            About This Melody
                          </h4>
                          <p className="text-sm text-slate-600 leading-relaxed">{selectedAudio.shortDesc}</p>
                        </div>
                      )}

                      {selectedAudio.sanskritText && (
                        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                          <div className="text-xs font-extrabold text-amber-950">Sanskrit Shloka / Mantra</div>
                          <p className="text-sm font-semibold text-amber-900 whitespace-pre-line">
                            {selectedAudio.sanskritText}
                          </p>
                          {selectedAudio.pronunciationGuide && (
                            <p className="text-xs italic text-amber-800 pt-1">
                              Pronunciation: {selectedAudio.pronunciationGuide}
                            </p>
                          )}
                          {selectedAudio.meaningEn && (
                            <p className="text-xs text-slate-700 pt-1">
                              <strong>Meaning:</strong> {selectedAudio.meaningEn}
                            </p>
                          )}
                        </div>
                      )}

                      {selectedAudio.fetalBenefit && (
                        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                          <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-emerald-600" />
                            <span>Holistic &amp; Fetal Benefit</span>
                          </div>
                          <p className="text-xs text-emerald-800 leading-relaxed">{selectedAudio.fetalBenefit}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-xs text-slate-400">
                    Select a track on the left to listen and edit its details &amp; linked courses.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : isStories ? (
          /* ==================== SPECIALIZED STORY LIBRARY STUDIO ==================== */
          <div className="space-y-6">
            {featuredStories.length > 0 && (
              <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-2xl border border-amber-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>Featured Vedic Stories ({featuredStories.length})</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-amber-700">
                    Synced to Mobile App Story Library
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {featuredStories.map((st) => (
                    <div
                      key={st.id || st._id}
                      onClick={() => setSelectedStory(st)}
                      className="cursor-pointer bg-white rounded-xl border border-amber-200 p-4 shadow-sm hover:border-amber-400 transition space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          ★ Featured
                        </span>
                        <span className="text-[11px] text-slate-500">{st.readTime || '3 min read'}</span>
                      </div>
                      <div className="font-extrabold text-sm text-slate-900 line-clamp-1">{st.title}</div>
                      <div className="text-[11px] font-semibold text-purple-700">
                        {st.categoryLabel || 'Vedic Wisdom'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="story-search"
                  name="storySearch"
                  type="text"
                  placeholder="Search stories by title, moral, or character..."
                  value={storySearch}
                  onChange={(e) => setStorySearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-saffron-500 outline-none"
                />
                {storySearch && (
                  <button
                    type="button"
                    aria-label="Clear story search"
                    onClick={() => setStorySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setStoryFeaturedOnly(!storyFeaturedOnly)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                  storyFeaturedOnly
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Featured Only</span>
              </button>
              <span className="text-xs font-semibold text-slate-500">
                Showing {stories.length} stories
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                {stories.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                    <div className="text-sm font-bold text-slate-700">No stories found</div>
                    <button
                      onClick={openCreateStory}
                      className="px-4 py-2 rounded-xl bg-saffron-600 text-white text-xs font-bold"
                    >
                      + Add New Story
                    </button>
                  </div>
                ) : (
                  stories.map((st) => {
                    const id = st.id || st._id;
                    const isSel = selectedStory && (selectedStory.id === id || selectedStory._id === id);
                    const stCourses: string[] = Array.isArray(st.linkedCourses) && st.linkedCourses.length > 0
                      ? st.linkedCourses
                      : Array.isArray(st.programIds) && st.programIds.length > 0
                      ? st.programIds
                      : [st.programId || 'all'];
                    return (
                      <div
                        key={id}
                        onClick={() => setSelectedStory(st)}
                        className={`cursor-pointer rounded-2xl border p-4 transition space-y-2 ${
                          isSel
                            ? 'bg-amber-50/80 border-amber-400 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-amber-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-extrabold text-sm text-slate-900">{st.title}</h4>
                            {st.titleHi && <div className="text-[11px] text-slate-500">{st.titleHi}</div>}
                          </div>
                          {st.isFeatured && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">
                              ★ Featured
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold">
                            {st.categoryLabel || st.category || 'Vedic Story'}
                          </span>
                          <span className="text-slate-500">{st.readTime || '3 min read'}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {stCourses.map((cid) => (
                            <span
                              key={cid}
                              className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 text-[10px] font-bold"
                            >
                              {cid === 'all' ? 'All Courses' : ALL_COURSES.find((c) => c.id === cid)?.title || cid}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                {selectedStory ? (
                  <div>
                    <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 text-white space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold">
                          {selectedStory.categoryLabel || 'Vedic Story'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleFeaturedStory(selectedStory)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                              selectedStory.isFeatured
                                ? 'bg-amber-200 text-amber-950'
                                : 'bg-white/20 hover:bg-white/30 text-white'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>{selectedStory.isFeatured ? '★ Featured' : 'Make Featured'}</span>
                          </button>
                          <button
                            type="button"
                            aria-label="Edit Story"
                            onClick={() => openEditStory(selectedStory)}
                            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete Story"
                            onClick={() => handleDeleteStory(selectedStory)}
                            className="p-2 rounded-xl bg-white/20 hover:bg-rose-600 text-white"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-black tracking-tight">{selectedStory.title}</h2>
                        {selectedStory.titleHi && (
                          <p className="text-sm text-amber-100 font-medium mt-0.5">{selectedStory.titleHi}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs font-semibold text-amber-50">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {selectedStory.readTime || '3 min read'}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 space-y-5">
                      {selectedStory.imageUrl && (
                        <img
                          src={selectedStory.imageUrl}
                          alt={selectedStory.title}
                          className="w-full h-48 object-cover rounded-2xl border border-slate-200"
                        />
                      )}

                      {/* Story-Level Multi-Course Linking */}
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                          <Link2 className="w-3.5 h-3.5 text-teal-600" />
                          <span>Courses Receiving This Story (Click to toggle):</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(() => {
                            const stCourses: string[] =
                              Array.isArray(selectedStory.linkedCourses) && selectedStory.linkedCourses.length > 0
                                ? selectedStory.linkedCourses
                                : Array.isArray(selectedStory.programIds) && selectedStory.programIds.length > 0
                                ? selectedStory.programIds
                                : [selectedStory.programId || 'all'];
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStoryCourse(selectedStory, 'all')}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                    stCourses.includes('all')
                                      ? 'bg-purple-600 text-white border-purple-600'
                                      : 'bg-white text-slate-600 border-slate-200'
                                  }`}
                                >
                                  All Courses
                                </button>
                                {ALL_COURSES.map((c) => {
                                  const active = stCourses.includes(c.id);
                                  return (
                                    <button
                                      key={c.id}
                                      type="button"
                                      onClick={() => handleToggleStoryCourse(selectedStory, c.id)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                        active
                                          ? 'bg-teal-600 text-white border-teal-600'
                                          : 'bg-white text-slate-600 border-slate-200'
                                      }`}
                                    >
                                      {active ? '✓ ' : ''}{c.title}
                                    </button>
                                  );
                                })}
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {selectedStory.fullStory && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                            Full Story
                          </h4>
                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            {selectedStory.fullStory}
                          </p>
                        </div>
                      )}

                      {selectedStory.sanskarMoral && (
                        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                          <div className="text-xs font-extrabold text-amber-950">Sanskar Moral &amp; Value</div>
                          <p className="text-xs text-amber-900 leading-relaxed">{selectedStory.sanskarMoral}</p>
                        </div>
                      )}

                      {selectedStory.babyBrainBenefit && (
                        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                          <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-emerald-600" />
                            <span>Brain &amp; Character Benefit</span>
                          </div>
                          <p className="text-xs text-emerald-800 leading-relaxed">{selectedStory.babyBrainBenefit}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-xs text-slate-400">
                    Select a story on the left to read its full narration, moral, and linked courses.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : isFertility && fertilitySubTab === 'users' ? (
          /* ==================== SPECIALIZED FERTILITY TRACKER USERS STUDIO ==================== */
          <div className="space-y-6">
            {/* Sub-tab Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => setFertilitySubTab('users')}
                  className="px-4 py-2 rounded-lg text-xs font-extrabold bg-rose-600 text-white"
                >
                  Opted-In Users &amp; Trackers ({fertilitySummary.totalUsers})
                </button>
                <button
                  type="button"
                  onClick={() => setFertilitySubTab('guidance')}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  Tool Guidance &amp; Modules ({(tool.entries || []).length})
                </button>
              </div>
              <button
                type="button"
                onClick={loadFertilityUsers}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Refresh Live Tracker Data
              </button>
            </div>

            {/* Summary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total Opted-In Users
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">{fertilitySummary.totalUsers}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Active cycle profiles</div>
              </div>
              <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  In Fertile / Ovulation Window
                </div>
                <div className="text-2xl font-black text-emerald-900 mt-1">{fertilitySummary.ovulatingCount}</div>
                <div className="text-[11px] text-emerald-700 mt-0.5">Peak conception window today</div>
              </div>
              <div className="bg-purple-50 rounded-2xl border border-purple-200 p-4 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  Total Daily Logs Recorded
                </div>
                <div className="text-2xl font-black text-purple-900 mt-1">{fertilitySummary.totalDailyLogs}</div>
                <div className="text-[11px] text-purple-700 mt-0.5">BBT, OPK &amp; mucus check-ins</div>
              </div>
            </div>

            {/* Search & Phase Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="fertility-user-search"
                  name="fertilitySearch"
                  type="text"
                  placeholder="Search opted-in users by name, phone, phase, or course..."
                  value={fertilitySearch}
                  onChange={(e) => setFertilitySearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-rose-500 outline-none"
                />
                {fertilitySearch && (
                  <button
                    type="button"
                    aria-label="Clear user search"
                    onClick={() => setFertilitySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'ALL', label: 'All Phases' },
                  { id: 'OVULATION_PHASE', label: 'Peak Ovulation' },
                  { id: 'FOLLICULAR_PHASE', label: 'Follicular' },
                  { id: 'MENSTRUAL_PHASE', label: 'Menstrual' },
                  { id: 'LUTEAL_PHASE', label: 'Luteal' },
                  { id: 'LATE_LUTEAL_PHASE', label: 'Late Luteal' },
                ].map((ph) => (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => setFertilityPhaseFilter(ph.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border transition ${
                      fertilityPhaseFilter === ph.id
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50'
                    }`}
                  >
                    {ph.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Master-Detail Users & Tracker Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                {filteredFertilityUsers.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
                    <div className="text-sm font-bold text-slate-700">No Fertility Tracker users found</div>
                    <p className="text-xs text-slate-500">
                      Users who set their LMP / cycle length or log daily BBT &amp; OPK in the mobile app appear here automatically.
                    </p>
                  </div>
                ) : (
                  filteredFertilityUsers.map((u) => {
                    const isSel = selectedFertilityUser?.phone === u.phone;
                    return (
                      <div
                        key={u.phone}
                        onClick={() => setSelectedFertilityUser(u)}
                        className={`cursor-pointer rounded-2xl border p-4 transition space-y-2 ${
                          isSel
                            ? 'bg-rose-50/80 border-rose-400 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-rose-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-extrabold text-sm text-slate-900">{u.userName}</h4>
                            <div className="text-[11px] text-slate-500 font-mono">{u.phone}</div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.isOvulating
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-purple-100 text-purple-800'
                            }`}
                          >
                            {u.isOvulating ? '★ Peak Fertile' : `Score ${u.fertilityScore}%`}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-bold">
                            Day {u.cycleDay} / {u.cycleLength}
                          </span>
                          {(u.cycleLength < 24 || u.cycleLength > 35) && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold">
                              ⚠ Irregular Cycle
                            </span>
                          )}
                          <span className="text-slate-600 font-semibold">
                            {String(u.currentPhase || '').replace(/_/g, ' ')}
                          </span>
                          <span className="text-slate-400">• {u.totalLogsCount || 0} daily logs</span>
                        </div>
                        {Array.isArray(u.enrolledCourses) && u.enrolledCourses.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {u.enrolledCourses.map((cid: string) => (
                              <span
                                key={cid}
                                className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 text-[10px] font-bold"
                              >
                                {ALL_COURSES.find((c) => c.id === cid)?.title || cid}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right: Selected User's Full Fertility Tracker Details */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                {selectedFertilityUser ? (
                  <div>
                    <div className="bg-gradient-to-br from-rose-500 via-pink-600 to-purple-600 p-6 text-white space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold">
                            {String(selectedFertilityUser.currentPhase || '').replace(/_/g, ' ')}
                          </span>
                          {(selectedFertilityUser.cycleLength < 24 || selectedFertilityUser.cycleLength > 35) && (
                            <span className="px-3 py-1 rounded-full bg-amber-300 text-amber-950 text-[11px] font-extrabold inline-flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Irregular Cycle ({selectedFertilityUser.cycleLength}d) — Doctor Follow-Up
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openGuidanceModal({
                                phone: selectedFertilityUser.phone,
                                userName: selectedFertilityUser.userName,
                                issueSummary:
                                  selectedFertilityUser.cycleLength < 24 || selectedFertilityUser.cycleLength > 35
                                    ? `Irregular Cycle (${selectedFertilityUser.cycleLength}d)`
                                    : selectedFertilityUser.totalLogsCount === 0
                                    ? 'No recent BBT/OPK logs'
                                    : 'Cycle Follow-Up',
                                suggestedMessage:
                                  selectedFertilityUser.cycleLength < 24 || selectedFertilityUser.cycleLength > 35
                                    ? `Namaste ${selectedFertilityUser.userName}, we noticed your cycle length is ${selectedFertilityUser.cycleLength} days. Please log morning BBT at 6:30 AM daily and book an Ayurvedic Consultation for cycle balance.`
                                    : `Namaste ${selectedFertilityUser.userName}, please continue logging your morning BBT & cervical mucus during Days ${selectedFertilityUser.fertileStartDay}–${selectedFertilityUser.fertileEndDay} for accurate ovulation guidance.`,
                              })
                            }
                            className="px-2.5 py-1 rounded-lg bg-amber-300 hover:bg-amber-200 text-amber-950 text-[11px] font-extrabold inline-flex items-center gap-1"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Send Tip</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportFertilityCsv(selectedFertilityUser)}
                            className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export CSV</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePrintFertilitySummary(selectedFertilityUser)}
                            className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print Summary</span>
                          </button>
                          <span className="px-3 py-1 rounded-full bg-white text-rose-700 text-xs font-black">
                            Fertility Score: {selectedFertilityUser.fertilityScore}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <h2 className="text-2xl font-black tracking-tight">
                          {selectedFertilityUser.userName}
                        </h2>
                        <p className="text-xs text-rose-100 font-mono mt-0.5">
                          {selectedFertilityUser.phone}
                          {selectedFertilityUser.partnerName
                            ? ` • Partner: ${selectedFertilityUser.partnerName}`
                            : ''}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-rose-100">Cycle Day</div>
                          <div className="text-sm font-black">
                            Day {selectedFertilityUser.cycleDay} / {selectedFertilityUser.cycleLength}
                          </div>
                          <div className="text-[10px] text-rose-100 mt-0.5">
                            Next Period: {formatShortDate(selectedFertilityUser.nextPeriodDate)}
                          </div>
                        </div>
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-rose-100">LMP Date</div>
                          <div className="text-sm font-black">
                            {selectedFertilityUser.lmpDate
                              ? String(selectedFertilityUser.lmpDate).slice(0, 10)
                              : 'Not set'}
                          </div>
                          <div className="text-[10px] text-rose-100 mt-0.5">
                            Period: {selectedFertilityUser.periodLength || 5} days
                          </div>
                        </div>
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-rose-100">Fertile Window</div>
                          <div className="text-sm font-black">
                            Days {selectedFertilityUser.fertileStartDay}–{selectedFertilityUser.fertileEndDay}
                          </div>
                          <div className="text-[10px] text-rose-100 mt-0.5">
                            {formatShortDate(selectedFertilityUser.fertileStart)} – {formatShortDate(selectedFertilityUser.fertileEnd)}
                          </div>
                        </div>
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-rose-100">Ovulation Day</div>
                          <div className="text-sm font-black">
                            Day {selectedFertilityUser.ovulationDay} ({selectedFertilityUser.daysUntilOvulation}d left)
                          </div>
                          <div className="text-[10px] text-rose-100 mt-0.5">
                            Est: {formatShortDate(selectedFertilityUser.ovulationDate)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 space-y-6">
                      {/* Visual Cycle Day Timeline */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                          <span>Cycle Timeline (Days 1–{selectedFertilityUser.cycleLength})</span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            Period: 1–{selectedFertilityUser.periodLength} • Fertile:{' '}
                            {selectedFertilityUser.fertileStartDay}–{selectedFertilityUser.fertileEndDay}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {Array.from({ length: selectedFertilityUser.cycleLength || 28 }).map((_, i) => {
                            const day = i + 1;
                            const isCurrent = day === selectedFertilityUser.cycleDay;
                            const isPeriod = day <= (selectedFertilityUser.periodLength || 5);
                            const isOvulation = day === selectedFertilityUser.ovulationDay;
                            const isFertile =
                              day >= (selectedFertilityUser.fertileStartDay || 10) &&
                              day <= (selectedFertilityUser.fertileEndDay || 15);
                            return (
                              <div
                                key={day}
                                title={`Day ${day}${isOvulation ? ' (Ovulation)' : isFertile ? ' (Fertile)' : isPeriod ? ' (Period)' : ''}`}
                                className={`w-7 h-7 rounded-lg text-[10px] font-bold flex items-center justify-center ${
                                  isOvulation
                                    ? 'bg-amber-400 text-amber-950'
                                    : isFertile
                                    ? 'bg-emerald-500 text-white'
                                    : isPeriod
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                } ${isCurrent ? 'ring-2 ring-slate-900 ring-offset-1 scale-110' : ''}`}
                              >
                                {day}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* BBT Temperature Trend Line */}
                      {(() => {
                        const bbtPoints = [...(selectedFertilityUser.logsList || [])]
                          .reverse()
                          .map((l: any) => ({ date: l.date, val: parseBbtNumber(l.bbtTemp), raw: l.bbtTemp }))
                          .filter((p) => p.val !== null) as Array<{ date: string; val: number; raw: string }>;
                        if (bbtPoints.length === 0) return null;
                        const vals = bbtPoints.map((p) => p.val);
                        const minV = Math.min(...vals);
                        const maxV = Math.max(...vals);
                        const span = Math.max(0.5, maxV - minV);
                        const hasThermalShift = maxV - minV >= 0.4;
                        return (
                          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                                <TrendingUp className="w-4 h-4 text-amber-600" />
                                <span>BBT Temperature Trend ({bbtPoints.length} readings)</span>
                              </div>
                              {hasThermalShift && (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                  ✓ Post-Ovulation Thermal Shift Detected (+{(maxV - minV).toFixed(1)}°)
                                </span>
                              )}
                            </div>
                            <div className="flex items-end gap-3 overflow-x-auto pt-2 pb-1">
                              {bbtPoints.map((pt, idx) => {
                                const heightPct = 28 + Math.round(((pt.val - minV) / span) * 52);
                                return (
                                  <div key={pt.date + idx} className="flex flex-col items-center gap-1 min-w-[56px]">
                                    <span className="text-[10px] font-extrabold text-amber-900">{pt.raw}</span>
                                    <div className="w-full h-16 flex items-end justify-center bg-white/70 rounded-lg p-1 border border-amber-100">
                                      <div
                                        style={{ height: `${heightPct}%` }}
                                        className="w-4 rounded-t-md bg-gradient-to-t from-amber-500 to-rose-500"
                                      />
                                    </div>
                                    <span className="text-[9px] text-slate-500 font-mono">
                                      {String(pt.date).slice(5)}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Daily Logs History */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                          Daily BBT, OPK, Mucus &amp; Symptom Logs ({selectedFertilityUser.totalLogsCount || 0})
                        </h4>
                        {(selectedFertilityUser.logsList || []).length === 0 ? (
                          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                            This user has configured their cycle profile but hasn&apos;t saved daily BBT/OPK logs yet.
                          </div>
                        ) : (
                          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                            {(selectedFertilityUser.logsList || []).map((log: any) => (
                              <div
                                key={log.date}
                                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 space-y-2"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-slate-900">{log.date}</span>
                                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                                    {log.bbtTemp && (
                                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                                        BBT: {log.bbtTemp}
                                      </span>
                                    )}
                                    {log.opkResult && log.opkResult !== 'none' && (
                                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                                        OPK: {log.opkResult}
                                      </span>
                                    )}
                                    {log.cervicalMucus && log.cervicalMucus !== 'none' && (
                                      <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                                        Mucus: {log.cervicalMucus}
                                      </span>
                                    )}
                                    {log.flow && log.flow !== 'none' && (
                                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800">
                                        Flow: {log.flow}
                                      </span>
                                    )}
                                    {log.intimacy && (
                                      <span className="px-2 py-0.5 rounded-md bg-pink-100 text-pink-800">
                                        Intimacy Logged
                                      </span>
                                    )}
                                  </div>
                                </div>
                                {Array.isArray(log.symptoms) && log.symptoms.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {log.symptoms.map((sym: string, idx: number) => (
                                      <span
                                        key={idx}
                                        className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] text-slate-700"
                                      >
                                        {sym}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {log.notes && <p className="text-xs text-slate-600">{log.notes}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-xs text-slate-400">
                    Select a user on the left to inspect their complete Fertility Tracker profile, cycle timeline, and daily logs.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : isDailyProgress && dpSubTab === 'users' ? (
          /* ==================== SPECIALIZED DAILY PROGRESS & 150-DAY STREAK STUDIO ==================== */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => setDpSubTab('users')}
                  className="px-4 py-2 rounded-lg text-xs font-extrabold bg-indigo-600 text-white"
                >
                  User Streaks &amp; 150-Day Logs ({dpSummary.totalUsers})
                </button>
                <button
                  type="button"
                  onClick={() => setDpSubTab('guidance')}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  Tool Guidance &amp; Modules ({(tool.entries || []).length})
                </button>
              </div>
              <button
                type="button"
                onClick={loadDailyProgressUsers}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Refresh Live Progress
              </button>
            </div>

            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Tracked Users
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">{dpSummary.totalUsers}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Active journey logs</div>
              </div>
              <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Active Streaks
                </div>
                <div className="text-2xl font-black text-emerald-900 mt-1">{dpSummary.activeStreakUsers}</div>
                <div className="text-[11px] text-emerald-700 mt-0.5">Consistent daily check-ins</div>
              </div>
              <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  At-Risk (2+ Missed Days)
                </div>
                <div className="text-2xl font-black text-amber-950 mt-1">{dpSummary.atRiskCount}</div>
                <div className="text-[11px] text-amber-700 mt-0.5">Needs counsellor follow-up</div>
              </div>
              <div className="bg-indigo-50 rounded-2xl border border-indigo-200 p-4 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  Total Days Completed
                </div>
                <div className="text-2xl font-black text-indigo-900 mt-1">{dpSummary.totalDaysLogged}</div>
                <div className="text-[11px] text-indigo-700 mt-0.5">Across all programs</div>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="dp-user-search"
                    name="dpSearch"
                    type="text"
                    placeholder="Search users by name, phone, or program..."
                    value={dpSearch}
                    onChange={(e) => setDpSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  {dpSearch && (
                    <button
                      type="button"
                      aria-label="Clear progress search"
                      onClick={() => setDpSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDpAtRiskOnly(!dpAtRiskOnly)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    dpAtRiskOnly
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  ⚠ At-Risk Only
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDpCourseFilter('all')}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    dpCourseFilter === 'all'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  All Courses
                </button>
                {ALL_COURSES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setDpCourseFilter(c.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                      dpCourseFilter === c.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Master-Detail User Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                {filteredDpUsers.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
                    <div className="text-sm font-bold text-slate-700">No Daily Progress records yet</div>
                    <p className="text-xs text-slate-500">
                      When mothers mark daily activities or complete a day in the mobile app, their 150-day streak and adherence logs appear here.
                    </p>
                  </div>
                ) : (
                  filteredDpUsers.map((u) => {
                    const isSel = selectedDpUser?.id === u.id;
                    return (
                      <div
                        key={u.id}
                        onClick={() => setSelectedDpUser(u)}
                        className={`cursor-pointer rounded-2xl border p-4 transition space-y-2.5 ${
                          isSel
                            ? 'bg-indigo-50/80 border-indigo-400 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-extrabold text-sm text-slate-900">{u.userName}</h4>
                            <div className="text-[11px] text-slate-500 font-mono">{u.phone}</div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {u.isAtRisk && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                                ⚠ {u.daysMissed}d missed
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                              🔥 {u.streak}d streak
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 font-bold">
                            {ALL_COURSES.find((c) => c.id === u.programId)?.title || u.programId}
                          </span>
                          <span className="font-semibold text-slate-600">
                            {u.totalDaysCompleted} / {u.targetDays} days ({u.completionPct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            style={{ width: `${u.completionPct}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right: Selected User's 150-Day Progress & Daily History */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                {selectedDpUser ? (
                  <div>
                    <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 p-6 text-white space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold">
                          {ALL_COURSES.find((c) => c.id === selectedDpUser.programId)?.title || selectedDpUser.programId}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openGuidanceModal({
                                phone: selectedDpUser.phone,
                                userName: selectedDpUser.userName,
                                issueSummary: selectedDpUser.isAtRisk
                                  ? `At-Risk (${selectedDpUser.daysMissed} missed days)`
                                  : `Streak ${selectedDpUser.streak}d`,
                                suggestedMessage: selectedDpUser.isAtRisk
                                  ? `Namaste ${selectedDpUser.userName}, we noticed ${selectedDpUser.daysMissed} missed check-in days. Try a gentle 10-minute Yoga Nidra & Raga Yaman today to get back into your 150-day rhythm!`
                                  : `Great consistency ${selectedDpUser.userName}! Keep up your ${selectedDpUser.streak}-day streak across Yoga, Diet & Meditation.`,
                              })
                            }
                            className="px-2.5 py-1 rounded-lg bg-amber-300 hover:bg-amber-200 text-amber-950 text-[11px] font-extrabold inline-flex items-center gap-1"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Send Tip</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportDpCsv(selectedDpUser)}
                            className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export CSV</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePrintDpSummary(selectedDpUser)}
                            className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print Summary</span>
                          </button>
                          <span className="px-3 py-1 rounded-full bg-white text-indigo-700 text-xs font-black">
                            🔥 {selectedDpUser.streak} Day Streak
                          </span>
                        </div>
                      </div>
                      <div>
                        <h2 className="text-2xl font-black tracking-tight">{selectedDpUser.userName}</h2>
                        <p className="text-xs text-indigo-100 font-mono mt-0.5">
                          {selectedDpUser.phone}
                          {selectedDpUser.partnerName ? ` • Partner: ${selectedDpUser.partnerName}` : ''}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-indigo-100">Completion</div>
                          <div className="text-sm font-black">{selectedDpUser.completionPct}%</div>
                        </div>
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-indigo-100">Days Logged</div>
                          <div className="text-sm font-black">
                            {selectedDpUser.totalDaysCompleted} / {selectedDpUser.targetDays}
                          </div>
                        </div>
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-indigo-100">Activities Done</div>
                          <div className="text-sm font-black">{selectedDpUser.totalActivitiesCompleted}</div>
                        </div>
                        <div className="bg-white/15 rounded-xl p-2.5">
                          <div className="text-[10px] text-indigo-100">Last Check-In</div>
                          <div className="text-sm font-black">
                            {selectedDpUser.lastCompletedDate || 'Never'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 space-y-6">
                      {/* 150-Day Milestone Checkpoints */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                          <span>Program Milestone Checkpoints ({selectedDpUser.targetDays} Days)</span>
                          <span className="text-[11px] font-semibold text-indigo-600">
                            {selectedDpUser.totalDaysCompleted} days completed
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-2">
                          {[30, 60, 90, 120, 150].map((m) => {
                            const reached = selectedDpUser.totalDaysCompleted >= m;
                            return (
                              <div
                                key={m}
                                className={`p-2.5 rounded-xl border text-center ${
                                  reached
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-slate-50 border-slate-200 text-slate-500'
                                }`}
                              >
                                <div className="text-xs font-black">{reached ? '✓ ' : ''}Day {m}</div>
                                <div className="text-[10px]">{reached ? 'Achieved' : 'Pending'}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Daily Check-In History */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                          Daily Check-In History ({(selectedDpUser.dailyHistory || []).length})
                        </h4>
                        {(selectedDpUser.dailyHistory || []).length === 0 ? (
                          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                            No daily activity check-ins recorded yet.
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                            {(selectedDpUser.dailyHistory || []).map((h: any) => (
                              <div
                                key={h.date}
                                className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                              >
                                <div>
                                  <div className="text-xs font-extrabold text-slate-900">{h.date}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {h.activityCount} activities checked off
                                  </div>
                                </div>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    h.dayCompleted
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {h.dayCompleted ? '✓ Day Completed' : 'Partial Log'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-xs text-slate-400">
                    Select a user on the left to inspect their 150-day streak, milestones, and daily check-in history.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ==================== GENERIC INTERACTIVE TOOL STUDIO ==================== */
          <div className="space-y-4">
            {isFertility && (
              <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => setFertilitySubTab('users')}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  Opted-In Users &amp; Trackers ({fertilitySummary.totalUsers})
                </button>
                <button
                  type="button"
                  onClick={() => setFertilitySubTab('guidance')}
                  className="px-4 py-2 rounded-lg text-xs font-extrabold bg-rose-600 text-white"
                >
                  Tool Guidance &amp; Modules ({(tool.entries || []).length})
                </button>
              </div>
            )}
            {isDailyProgress && (
              <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => setDpSubTab('users')}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  User Streaks &amp; 150-Day Logs ({dpSummary.totalUsers})
                </button>
                <button
                  type="button"
                  onClick={() => setDpSubTab('guidance')}
                  className="px-4 py-2 rounded-lg text-xs font-extrabold bg-indigo-600 text-white"
                >
                  Tool Guidance &amp; Modules ({(tool.entries || []).length})
                </button>
              </div>
            )}
            {ANALYTICS_TOOL_TYPES.includes(tool.toolType) && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Live User Records &amp; Telemetry ({toolAnalytics.items.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Real-time logs submitted by mothers/parents using {tool.title} in the Mobile App.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="analytics-search"
                        name="analyticsSearch"
                        type="text"
                        placeholder="Filter user logs..."
                        value={analyticsSearch}
                        onChange={(e) => setAnalyticsSearch(e.target.value)}
                        className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => loadToolAnalytics(tool.toolType)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                {Object.keys(toolAnalytics.summary || {}).length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {Object.entries(toolAnalytics.summary).map(([k, v]) => (
                      <div key={k} className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold uppercase text-slate-500">
                          {k.replace(/([A-Z])/g, ' $1')}
                        </div>
                        <div className="text-base font-black text-slate-900">{String(v)}</div>
                      </div>
                    ))}
                  </div>
                )}

                {toolAnalytics.items.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                    No user logs recorded for {tool.title} yet. Records appear here automatically as mothers use the tool in the Mobile App.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                    {toolAnalytics.items.slice(0, 20).map((item: any, idx: number) => (
                      <div
                        key={item.id || item._id || idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            {item.userName || item.title || item.name || 'User Record'}
                          </span>
                          {item.alertFlag ? (
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                              ⚠ {item.alertFlag}
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono text-slate-500">
                              {item.phone || (item.createdAt ? String(item.createdAt).slice(0, 10) : '')}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                          {item.totalKicks !== undefined && <span>Kicks: <strong>{item.totalKicks}</strong></span>}
                          {item.durationSeconds !== undefined && <span>Duration: <strong>{Math.round(item.durationSeconds / 60)}m</strong></span>}
                          {item.mood && <span>Mood: <strong>{item.mood}</strong></span>}
                          {item.stars !== undefined && <span>Mera Sitara: <strong>⭐ {item.stars}</strong></span>}
                          {item.dob && <span>DOB: <strong>{item.dob}</strong></span>}
                          {item.pob && <span>POB: <strong>{item.pob}</strong></span>}
                          {item.tob && <span>TOB: <strong>{item.tob}</strong></span>}
                          {item.weight && <span>Weight: <strong>{item.weight}</strong></span>}
                          {item.vaccine && <span>Vaccine: <strong>{item.vaccine}</strong></span>}
                          {item.date && <span>Date: <strong>{String(item.date).slice(0, 10)}</strong></span>}
                          {item.notes && <span className="w-full text-slate-500">{item.notes}</span>}
                        </div>
                        {item.phone && (
                          <div className="pt-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                openGuidanceModal({
                                  phone: item.phone,
                                  userName: item.userName || 'Mother / User',
                                  issueSummary: item.alertFlag || `${tool.title} Monitoring`,
                                  suggestedMessage: item.alertFlag
                                    ? `Namaste ${item.userName || ''}, we noticed an alert in your ${tool.title} (${item.alertFlag}). Please rest, hydrate, and consult our care team if needed.`
                                    : `Namaste ${item.userName || ''}, here is a quick improvement tip from your ${tool.title} coach:`,
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold inline-flex items-center gap-1"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Send Improvement Tip</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={`Search items inside ${tool.title}...`}
                  value={entrySearch}
                  onChange={(e) => setEntrySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>

              {filteredEntries.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
                  <div className="text-xs text-slate-500">No items match your search.</div>
                  <button
                    onClick={openCreateEntry}
                    className="px-4 py-2 rounded-xl bg-saffron-600 text-white text-xs font-bold"
                  >
                    + Add Item
                  </button>
                </div>
              ) : (
                filteredEntries.map((en: any) => {
                  const isSel = selectedEntry?.id === en.id;
                  return (
                    <div
                      key={en.id}
                      onClick={() => setSelectedEntry(en)}
                      className={`cursor-pointer rounded-2xl border p-4 transition space-y-1.5 ${
                        isSel
                          ? 'bg-amber-50 border-amber-400 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-extrabold text-sm text-slate-900">{en.title}</h4>
                        {en.isFeatured && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">
                            ★ Featured
                          </span>
                        )}
                      </div>
                      {en.subtitle && (
                        <div className="text-[11px] font-semibold text-purple-700">{en.subtitle}</div>
                      )}
                      {en.details && (
                        <p className="text-xs text-slate-500 line-clamp-2">{en.details}</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
              {selectedEntry ? (
                <>
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-black text-slate-900">{selectedEntry.title}</h3>
                        {selectedEntry.isFeatured && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                            ★ Featured
                          </span>
                        )}
                      </div>
                      {selectedEntry.subtitle && (
                        <div className="text-xs font-bold text-purple-700">{selectedEntry.subtitle}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleEntryFeatured(selectedEntry)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                          selectedEntry.isFeatured
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {selectedEntry.isFeatured ? '★ Featured' : 'Make Featured'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditEntry(selectedEntry)}
                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(selectedEntry.id)}
                        className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                    {selectedEntry.details || 'No details provided yet.'}
                  </div>
                  {selectedEntry.mediaUrl && (
                    <div className="text-xs text-slate-500">
                      Media URL:{' '}
                      <a href={selectedEntry.mediaUrl} target="_blank" className="text-saffron-700 underline">
                        {selectedEntry.mediaUrl}
                      </a>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-12 text-center text-xs text-slate-400">
                  Select an item on the left or click + Add New Item.
                </div>
              )}
            </div>
          </div>
          </div>
        )}
      </div>

      {/* ==================== INTERACTIVE RECIPE BUILDER MODAL ==================== */}
      {showRecipeForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingRecipeId ? 'Edit Recipe' : 'Create New Satvik Recipe'}
              </h3>
              <button onClick={() => setShowRecipeForm(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveRecipe} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Recipe Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={recipeForm.titleEn}
                    onChange={(e) => setRecipeForm({ ...recipeForm, titleEn: e.target.value })}
                    placeholder="e.g. Shatavari & Kesar Milk"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Recipe Name (Hindi)</label>
                  <input
                    type="text"
                    value={recipeForm.titleHi}
                    onChange={(e) => setRecipeForm({ ...recipeForm, titleHi: e.target.value })}
                    placeholder="e.g. शतावरी केसर दूध"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-600">Category</label>
                <div className="flex flex-wrap gap-1.5">
                  {RECIPE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setRecipeForm({ ...recipeForm, categoryLabelEn: cat })}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                        recipeForm.categoryLabelEn === cat
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Prep Time</label>
                  <input
                    type="text"
                    value={recipeForm.prepTime}
                    onChange={(e) => setRecipeForm({ ...recipeForm, prepTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Day Number</label>
                  <input
                    type="number"
                    min={1}
                    value={recipeForm.dayNumber}
                    onChange={(e) => setRecipeForm({ ...recipeForm, dayNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={recipeForm.isFeatured}
                      onChange={(e) => setRecipeForm({ ...recipeForm, isFeatured: e.target.checked })}
                    />
                    <span>★ Mark as Featured</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={recipeForm.descriptionEn}
                  onChange={(e) => setRecipeForm({ ...recipeForm, descriptionEn: e.target.value })}
                  placeholder="Overview of this Satvik recipe..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Ayurvedic &amp; Fertility Benefits</label>
                <textarea
                  rows={2}
                  value={recipeForm.benefitsEn}
                  onChange={(e) => setRecipeForm({ ...recipeForm, benefitsEn: e.target.value })}
                  placeholder="Balances Vata/Pitta, nourishes reproductive tissues..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label htmlFor="recipe-photo-url" className="block text-[11px] font-bold text-slate-600 mb-1">
                  Photo URL (Optional)
                </label>
                <input
                  id="recipe-photo-url"
                  name="photoUrl"
                  type="url"
                  value={recipeForm.imageUrl}
                  onChange={(e) => setRecipeForm({ ...recipeForm, imageUrl: e.target.value })}
                  placeholder="https://... (leave blank for default gradient banner)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-600">Link Recipe To Courses</span>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_COURSES.map((c) => {
                    const active = recipeForm.linkedCourses.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setRecipeForm({
                            ...recipeForm,
                            linkedCourses: toggleCourseInList(recipeForm.linkedCourses, c.id),
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          active
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {active ? '✓ ' : ''}{c.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Ingredients Builder */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-slate-700">Ingredients</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 1 tsp A2 Cow Ghee"
                    value={newIngredient}
                    onChange={(e) => setNewIngredient(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newIngredient.trim()) {
                        e.preventDefault();
                        setRecipeForm({
                          ...recipeForm,
                          ingredients: [...recipeForm.ingredients, newIngredient.trim()],
                        });
                        setNewIngredient('');
                      }
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newIngredient.trim()) return;
                      setRecipeForm({
                        ...recipeForm,
                        ingredients: [...recipeForm.ingredients, newIngredient.trim()],
                      });
                      setNewIngredient('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recipeForm.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold"
                    >
                      <span>{ing}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setRecipeForm({
                            ...recipeForm,
                            ingredients: recipeForm.ingredients.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-rose-500 font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Interactive Preparation Steps Builder */}
              <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-2">
                <div className="text-xs font-extrabold text-amber-900">Preparation Steps</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Soak almonds overnight and peel..."
                    value={newStep}
                    onChange={(e) => setNewStep(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newStep.trim()) {
                        e.preventDefault();
                        setRecipeForm({
                          ...recipeForm,
                          steps: [...recipeForm.steps, newStep.trim()],
                        });
                        setNewStep('');
                      }
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newStep.trim()) return;
                      setRecipeForm({
                        ...recipeForm,
                        steps: [...recipeForm.steps, newStep.trim()],
                      });
                      setNewStep('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold"
                  >
                    + Step
                  </button>
                </div>
                <div className="space-y-1.5">
                  {recipeForm.steps.map((st, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-xs"
                    >
                      <span>
                        <strong>{idx + 1}.</strong> {st}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRecipeForm({
                            ...recipeForm,
                            steps: recipeForm.steps.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-rose-500 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingRecipe}
                className="w-full py-3 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-extrabold disabled:opacity-50"
              >
                {savingRecipe ? 'Saving Recipe...' : editingRecipeId ? 'Save Recipe Changes' : 'Publish Recipe'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== GENERIC ENTRY BUILDER MODAL ==================== */}
      {showEntryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingEntryId ? 'Edit Item' : `Add Item to ${tool.title}`}
              </h3>
              <button onClick={() => setShowEntryModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSaveEntry} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Title *"
                value={entryForm.title}
                onChange={(e) => setEntryForm({ ...entryForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder="Subtitle / Timing / Tag"
                value={entryForm.subtitle}
                onChange={(e) => setEntryForm({ ...entryForm, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <textarea
                rows={4}
                placeholder="Full guidance / instructions / details..."
                value={entryForm.details}
                onChange={(e) => setEntryForm({ ...entryForm, details: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder="Optional Media / Audio / Video URL"
                value={entryForm.mediaUrl}
                onChange={(e) => setEntryForm({ ...entryForm, mediaUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={entryForm.isFeatured}
                  onChange={(e) => setEntryForm({ ...entryForm, isFeatured: e.target.checked })}
                />
                <span>★ Mark as Featured</span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold"
              >
                Save Item
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== COACH IMPROVEMENT TIP MODAL ==================== */}
      {guidanceSentToast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-xl">
          ✓ {guidanceSentToast}
        </div>
      )}
      {showGuidanceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Send Improvement Tip to {guidanceForm.userName}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  {guidanceForm.phone}
                  {guidanceForm.issueSummary ? ` • ${guidanceForm.issueSummary}` : ''}
                </p>
              </div>
              <button onClick={() => setShowGuidanceModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSendGuidance} className="space-y-3">
              <div>
                <label htmlFor="guidance-msg" className="block text-[11px] font-bold text-slate-600 mb-1">
                  Personalized Advice / What to Improve *
                </label>
                <textarea
                  id="guidance-msg"
                  name="guidanceMessage"
                  required
                  rows={4}
                  value={guidanceForm.message}
                  onChange={(e) => setGuidanceForm({ ...guidanceForm, message: e.target.value })}
                  placeholder="Write actionable guidance for this user..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={sendingGuidance}
                className="w-full py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {sendingGuidance ? 'Sending to User App...' : 'Send Tip to User'}
              </button>
            </form>

            {guidanceHistory.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2 max-h-40 overflow-y-auto">
                <div className="text-[11px] font-bold text-slate-500 uppercase">
                  Recently Sent Tips ({guidanceHistory.length})
                </div>
                {guidanceHistory.slice(0, 5).map((g: any) => (
                  <div key={g.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px]">
                    <div className="font-bold text-slate-800">
                      {g.userName} ({g.targetPhone})
                    </div>
                    <div className="text-slate-600">{g.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== INTERACTIVE MUSIC TRACK BUILDER MODAL ==================== */}
      {showAudioForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingAudioId ? 'Edit Music / Raga Track' : 'Add New Music / Raga Track'}
              </h3>
              <button onClick={() => setShowAudioForm(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveAudio} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="audio-title" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Track Title (English) *
                  </label>
                  <input
                    id="audio-title"
                    name="title"
                    type="text"
                    required
                    value={audioForm.title}
                    onChange={(e) => setAudioForm({ ...audioForm, title: e.target.value })}
                    placeholder="e.g. Raag Yaman & 432Hz Fetal Calm"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="audio-title-hi" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Track Title (Hindi)
                  </label>
                  <input
                    id="audio-title-hi"
                    name="titleHi"
                    type="text"
                    value={audioForm.titleHi}
                    onChange={(e) => setAudioForm({ ...audioForm, titleHi: e.target.value })}
                    placeholder="e.g. राग यमन व 432Hz शांति नाद"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-600">Category</span>
                <div className="flex flex-wrap gap-1.5">
                  {AUDIO_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setAudioForm({ ...audioForm, category: cat.id, categoryLabel: cat.label })
                      }
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                        audioForm.category === cat.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="audio-duration" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Duration
                  </label>
                  <input
                    id="audio-duration"
                    name="duration"
                    type="text"
                    value={audioForm.duration}
                    onChange={(e) => setAudioForm({ ...audioForm, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="audio-frequency" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Frequency
                  </label>
                  <input
                    id="audio-frequency"
                    name="frequency"
                    type="text"
                    value={audioForm.frequency}
                    onChange={(e) => setAudioForm({ ...audioForm, frequency: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="audio-instrument" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Instrument
                  </label>
                  <input
                    id="audio-instrument"
                    name="instrument"
                    type="text"
                    value={audioForm.instrument}
                    onChange={(e) => setAudioForm({ ...audioForm, instrument: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* Audio File Upload & URL */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                <label htmlFor="audio-url" className="block text-[11px] font-bold text-indigo-950">
                  Audio File (Upload MP3/M4A or Paste URL)
                </label>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    id="audio-url"
                    name="audioUrl"
                    type="text"
                    value={audioForm.audioUrl}
                    onChange={(e) => setAudioForm({ ...audioForm, audioUrl: e.target.value })}
                    placeholder="https://...mp3"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingAudioFile ? 'Uploading...' : 'Upload Audio'}</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadAudioAsset(f, 'audioUrl');
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Cover Photo Upload & URL */}
              <div className="space-y-1.5">
                <label htmlFor="audio-image-url" className="block text-[11px] font-bold text-slate-600">
                  Cover Photo (Upload or Paste URL)
                </label>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    id="audio-image-url"
                    name="imageUrl"
                    type="text"
                    value={audioForm.imageUrl}
                    onChange={(e) => setAudioForm({ ...audioForm, imageUrl: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingAudioPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadAudioAsset(f, 'imageUrl');
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Link Track To Multiple Courses */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-600">
                  Link This Track To Courses (Multi-select)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setAudioForm({
                        ...audioForm,
                        linkedCourses: toggleCourseInList(audioForm.linkedCourses, 'all'),
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      audioForm.linkedCourses.includes('all')
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    All Courses
                  </button>
                  {ALL_COURSES.map((c) => {
                    const active = audioForm.linkedCourses.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setAudioForm({
                            ...audioForm,
                            linkedCourses: toggleCourseInList(audioForm.linkedCourses, c.id),
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          active
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {active ? '✓ ' : ''}{c.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="audio-short-desc" className="block text-[11px] font-bold text-slate-600 mb-1">
                  Short Description
                </label>
                <textarea
                  id="audio-short-desc"
                  name="shortDesc"
                  rows={2}
                  value={audioForm.shortDesc}
                  onChange={(e) => setAudioForm({ ...audioForm, shortDesc: e.target.value })}
                  placeholder="Soothing evening Raga for mind-body harmony..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label htmlFor="audio-benefit" className="block text-[11px] font-bold text-slate-600 mb-1">
                  Holistic / Fetal Benefit
                </label>
                <textarea
                  id="audio-benefit"
                  name="fetalBenefit"
                  rows={2}
                  value={audioForm.fetalBenefit}
                  onChange={(e) => setAudioForm({ ...audioForm, fetalBenefit: e.target.value })}
                  placeholder="Promotes alpha waves, lowers cortisol & calms baby..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              {(tool?.toolType === 'shloka_audio' || audioForm.category === 'mantras') && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                  <div className="text-xs font-extrabold text-amber-950">Shloka Text &amp; Pronunciation</div>
                  <textarea
                    id="audio-sanskrit"
                    name="sanskritText"
                    rows={2}
                    value={audioForm.sanskritText}
                    onChange={(e) => setAudioForm({ ...audioForm, sanskritText: e.target.value })}
                    placeholder="Sanskrit Shloka (Devanagari)..."
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs"
                  />
                  <input
                    id="audio-pronunciation"
                    name="pronunciationGuide"
                    type="text"
                    value={audioForm.pronunciationGuide}
                    onChange={(e) => setAudioForm({ ...audioForm, pronunciationGuide: e.target.value })}
                    placeholder="Pronunciation / Transliteration guide..."
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs"
                  />
                  <textarea
                    id="audio-meaning"
                    name="meaningEn"
                    rows={2}
                    value={audioForm.meaningEn}
                    onChange={(e) => setAudioForm({ ...audioForm, meaningEn: e.target.value })}
                    placeholder="Meaning (English / Hindi)..."
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs"
                  />
                </div>
              )}

              <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={audioForm.isFeatured}
                  onChange={(e) => setAudioForm({ ...audioForm, isFeatured: e.target.checked })}
                />
                <span>★ Mark as Featured Track</span>
              </label>

              <button
                type="submit"
                disabled={savingAudio}
                className="w-full py-3 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-extrabold disabled:opacity-50"
              >
                {savingAudio ? 'Saving Track...' : editingAudioId ? 'Save Track Changes' : 'Publish Music Track'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== INTERACTIVE STORY BUILDER MODAL ==================== */}
      {showStoryForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingStoryId ? 'Edit Vedic Story' : 'Add New Story to Story Library'}
              </h3>
              <button onClick={() => setShowStoryForm(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveStory} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="story-title" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Story Title (English) *
                  </label>
                  <input
                    id="story-title"
                    name="title"
                    type="text"
                    required
                    value={storyForm.title}
                    onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                    placeholder="e.g. Prahlad & Unshakable Devotion"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="story-title-hi" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Story Title (Hindi)
                  </label>
                  <input
                    id="story-title-hi"
                    name="titleHi"
                    type="text"
                    value={storyForm.titleHi}
                    onChange={(e) => setStoryForm({ ...storyForm, titleHi: e.target.value })}
                    placeholder="e.g. भक्त प्रह्लाद की अटल भक्ति"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-600">Category</span>
                <div className="flex flex-wrap gap-1.5">
                  {STORY_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setStoryForm({ ...storyForm, category: cat.id, categoryLabel: cat.label })
                      }
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                        storyForm.category === cat.id
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="story-readtime" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Read Time
                  </label>
                  <input
                    id="story-readtime"
                    name="readTime"
                    type="text"
                    value={storyForm.readTime}
                    onChange={(e) => setStoryForm({ ...storyForm, readTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="story-image-url" className="block text-[11px] font-bold text-slate-600">
                    Cover Photo (Upload or URL)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="story-image-url"
                      name="imageUrl"
                      type="text"
                      value={storyForm.imageUrl}
                      onChange={(e) => setStoryForm({ ...storyForm, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingStoryPhoto ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadStoryPhoto(f);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="story-short" className="block text-[11px] font-bold text-slate-600 mb-1">
                  Short Summary
                </label>
                <textarea
                  id="story-short"
                  name="shortDesc"
                  rows={2}
                  value={storyForm.shortDesc}
                  onChange={(e) => setStoryForm({ ...storyForm, shortDesc: e.target.value })}
                  placeholder="Brief 1-2 line summary shown on story card..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label htmlFor="story-full" className="block text-[11px] font-bold text-slate-600 mb-1">
                  Full Story Narration *
                </label>
                <textarea
                  id="story-full"
                  name="fullStory"
                  required
                  rows={4}
                  value={storyForm.fullStory}
                  onChange={(e) => setStoryForm({ ...storyForm, fullStory: e.target.value })}
                  placeholder="Write the complete story..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="story-moral" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Sanskar Moral
                  </label>
                  <textarea
                    id="story-moral"
                    name="sanskarMoral"
                    rows={2}
                    value={storyForm.sanskarMoral}
                    onChange={(e) => setStoryForm({ ...storyForm, sanskarMoral: e.target.value })}
                    placeholder="Core value taught by this story..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="story-brain" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Brain &amp; Character Benefit
                  </label>
                  <textarea
                    id="story-brain"
                    name="babyBrainBenefit"
                    rows={2}
                    value={storyForm.babyBrainBenefit}
                    onChange={(e) => setStoryForm({ ...storyForm, babyBrainBenefit: e.target.value })}
                    placeholder="Cognitive / emotional benefit for child..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-600">
                  Link Story To Courses (Multi-select)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_COURSES.map((c) => {
                    const active = storyForm.linkedCourses.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setStoryForm({
                            ...storyForm,
                            linkedCourses: toggleCourseInList(storyForm.linkedCourses, c.id),
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          active
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {active ? '✓ ' : ''}{c.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={storyForm.isFeatured}
                  onChange={(e) => setStoryForm({ ...storyForm, isFeatured: e.target.checked })}
                />
                <span>★ Mark as Featured Story</span>
              </label>

              <button
                type="submit"
                disabled={savingStory}
                className="w-full py-3 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-extrabold disabled:opacity-50"
              >
                {savingStory ? 'Saving Story...' : editingStoryId ? 'Save Story Changes' : 'Publish Story'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
