'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  Sparkles,
  Plus,
  Star,
  Search,
  CheckCircle2,
  Trash2,
  Link2,
  Stethoscope,
  Calendar,
  Wrench,
  X,
} from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';

const ALL_COURSES_META = [
  { id: 'beej_sanskar', title: 'Beej Sanskar' },
  { id: 'garbhdhaan_sanskar', title: 'Garbhadhan' },
  { id: 'garbh_sanskar', title: 'Garbh Sanskar' },
  { id: 'astrology', title: 'Astrology & Kundali' },
  { id: 'bal_sanskar', title: 'Bal Sanskar' },
  { id: 'post_natal', title: 'Post-Natal Care' },
  { id: 'prodigy', title: 'Prodigy (0–6 Yrs)' },
  { id: 'parenting', title: 'Parenting' },
];

const BEEJ_CONSULTATIONS = [
  {
    title: 'Ayurvedic Consultation',
    price: '₹2,100',
    bullets: ['Call / video call option', 'Prescription document', 'Follow-up'],
  },
  {
    title: 'Lifestyle and Diet',
    price: '₹2,100',
    bullets: ['Dietician consultation', 'Fertility-based diet chart (submitted to the user)'],
  },
  {
    title: 'Live Yoga (Fertility)',
    price: '₹2,100',
    bullets: [
      'Fertility-based yoga asanas',
      'Pranayama & Stress management',
      'Kumbhaka (breath-retention) therapy',
      'Yoga Nidra (yogic sleep) call consultation',
      'Remedies',
    ],
  },
  {
    title: 'Astrological Consultation',
    price: '₹2,100',
    bullets: [
      'Basic details form: name, date of birth (DOB), place of birth (POB)',
      'Time of birth (TOB) of both partners (couple)',
      'Telephonic / video call consultation',
    ],
  },
];

const BEEJ_DAILY_PROGRAMME = [
  { category: 'Yoga', activities: 'Daily group yoga; monthly one-to-one session' },
  { category: 'Diet and Nutrition', activities: 'Diet plan' },
  { category: 'Meditation', activities: 'Meditation; Yoga Nidra (yogic sleep)' },
  { category: 'Music', activities: 'Ragas (classical melodies); instrumental soothing music' },
  { category: 'Hymn Recitation', activities: 'Stotra recitation' },
  { category: 'Brainopedia', activities: 'Brainopedia content' },
  { category: 'Astrology-Based Guidance', activities: 'Remedies; affirmations' },
  { category: 'Spiritual Corner', activities: 'Mantra chanting; evening prayer (Sandhya Prarthana)' },
  { category: 'Pampering', activities: 'Self-care; hobby; reading' },
  { category: 'Couple as a Team', activities: 'Bonding; couple exercises' },
];

export default function CourseDetailWorkspacePage() {
  const params = useParams();
  const courseId = String(params?.id || 'beej_sanskar');

  const [course, setCourse] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'tools' | 'consultations' | 'activities'>('tools');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Tools state
  const [tools, setTools] = useState<any[]>([]);
  const [selectedTool, setSelectedTool] = useState<any | null>(null);
  const [showCreateToolModal, setShowCreateToolModal] = useState(false);
  const [newToolForm, setNewToolForm] = useState({
    title: '',
    emoji: '🛠️',
    description: '',
    toolType: 'custom',
    linkedCourses: [courseId] as string[],
  });

  // Recipes inside Recipes tool
  const [recipes, setRecipes] = useState<any[]>([]);
  const [recipeSearch, setRecipeSearch] = useState('');
  const [recipeVisibleCount, setRecipeVisibleCount] = useState(4);
  const [newRecipeForm, setNewRecipeForm] = useState({
    titleEn: '',
    categoryLabelEn: 'Hormonal Balance',
    prepTime: '10 mins',
    benefitEn: '',
    ingredientsEn: '',
    stepsEn: '',
    isFeatured: false,
    linkedCourses: [courseId] as string[],
  });

  // Poses & Music inside tools
  const [poses, setPoses] = useState<any[]>([]);
  const [audios, setAudios] = useState<any[]>([]);
  const [customEntryForm, setCustomEntryForm] = useState({
    title: '',
    subtitle: '',
    details: '',
    isFeatured: false,
  });

  // Course Activities state
  const [courseActivities, setCourseActivities] = useState<any[]>([]);
  const [activityForm, setActivityForm] = useState({
    title: '',
    moduleName: BEEJ_DAILY_PROGRAMME[0].category,
    duration: '15m',
    description: '',
    linkedCourses: [courseId] as string[],
  });

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const [coursesRes, toolsRes, recipesRes, posesRes, audiosRes, actRes] = await Promise.all([
        api.listCourses().catch(() => ({ success: false, data: [] })),
        api.listCourseTools(courseId).catch(() => ({ success: false, data: [] })),
        api.getContentList('recipes').catch(() => ({ success: false, data: [] })),
        api.getContentList('conception-poses').catch(() => ({ success: false, data: [] })),
        api.getContentList('audios').catch(() => ({ success: false, data: [] })),
        api.getCourseActivities(courseId).catch(() => ({ success: false, data: { activities: [] } })),
      ]);

      const foundCourse = (coursesRes.data || []).find(
        (c: any) => c.id === courseId || c._id === courseId
      );
      setCourse(foundCourse || { id: courseId, title: courseId });

      const loadedTools = Array.isArray(toolsRes.data) ? toolsRes.data : [];
      setTools(loadedTools);
      if (loadedTools.length > 0 && !selectedTool) {
        setSelectedTool(loadedTools[0]);
      } else if (selectedTool) {
        const refreshed = loadedTools.find((t: any) => t.id === selectedTool.id);
        if (refreshed) setSelectedTool(refreshed);
      }

      const allRecipes = Array.isArray(recipesRes.data) ? recipesRes.data : [];
      setRecipes(
        allRecipes.filter((r: any) => {
          const linked = Array.isArray(r.linkedCourses) ? r.linkedCourses : [];
          return (
            !r.courseId ||
            r.courseId === 'all' ||
            r.courseId === courseId ||
            linked.includes('all') ||
            linked.includes(courseId)
          );
        })
      );

      setPoses(Array.isArray(posesRes.data) ? posesRes.data : []);
      setAudios(Array.isArray(audiosRes.data) ? audiosRes.data : []);
      setCourseActivities(actRes.data?.activities || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [courseId]);

  const toggleCourseSelection = (list: string[], targetId: string): string[] => {
    if (targetId === 'all') {
      return list.includes('all') ? [courseId] : ['all'];
    }
    const withoutAll = list.filter((x) => x !== 'all');
    if (withoutAll.includes(targetId)) {
      const next = withoutAll.filter((x) => x !== targetId);
      return next.length > 0 ? next : [courseId];
    }
    return [...withoutAll, targetId];
  };

  const formatLinkedCourses = (linked?: string[]) => {
    const arr = Array.isArray(linked) && linked.length > 0 ? linked : [courseId];
    if (arr.includes('all')) return 'All Courses';
    return arr
      .map((id) => ALL_COURSES_META.find((c) => c.id === id)?.title || id)
      .join(', ');
  };

  const handleCreateIndependentTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolForm.title.trim() || saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await api.createCourseTool(newToolForm);
      setShowCreateToolModal(false);
      setNewToolForm({
        title: '',
        emoji: '🛠️',
        description: '',
        toolType: 'custom',
        linkedCourses: [courseId],
      });
      await loadWorkspace();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create tool');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateToolLinks = async (tool: any, targetCourseId: string) => {
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const nextLinks = toggleCourseSelection(tool.linkedCourses || [courseId], targetCourseId);
      await api.updateCourseTool(tool.id, { linkedCourses: nextLinks });
      await loadWorkspace();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update tool links');
    } finally {
      setSaving(false);
    }
  };

  const handleAddToolEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTool || !customEntryForm.title.trim() || saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const nextEntries = [
        {
          id: `ent_${Date.now()}`,
          ...customEntryForm,
          linkedCourses: selectedTool.linkedCourses || [courseId],
          createdAt: new Date().toISOString(),
        },
        ...(selectedTool.entries || []),
      ];
      await api.updateCourseTool(selectedTool.id, { entries: nextEntries });
      setCustomEntryForm({ title: '', subtitle: '', details: '', isFeatured: false });
      await loadWorkspace();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to add tool entry');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRecipeInTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecipeForm.titleEn.trim() || saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await api.createContentItem('recipes', {
        ...newRecipeForm,
        courseId: newRecipeForm.linkedCourses[0] || courseId,
        linkedCourses: newRecipeForm.linkedCourses,
        category: 'hormonal',
      });
      setNewRecipeForm({
        titleEn: '',
        categoryLabelEn: 'Hormonal Balance',
        prepTime: '10 mins',
        benefitEn: '',
        ingredientsEn: '',
        stepsEn: '',
        isFeatured: false,
        linkedCourses: [courseId],
      });
      await loadWorkspace();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create recipe');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRecipeFeatured = async (recipe: any) => {
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await api.updateContentItem('recipes', recipe.id, { isFeatured: !recipe.isFeatured });
      await loadWorkspace();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update recipe');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRecipeCourseLink = async (recipe: any, targetCourseId: string) => {
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const current = Array.isArray(recipe.linkedCourses) && recipe.linkedCourses.length > 0
        ? recipe.linkedCourses
        : [recipe.courseId || courseId];
      const nextLinks = toggleCourseSelection(current, targetCourseId);
      await api.updateContentItem('recipes', recipe.id, {
        courseId: nextLinks[0],
        linkedCourses: nextLinks,
      });
      await loadWorkspace();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update recipe course link');
    } finally {
      setSaving(false);
    }
  };

  const handleAddLinkedActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityForm.title.trim() || saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const targets = activityForm.linkedCourses.includes('all')
        ? ALL_COURSES_META.map((c) => c.id)
        : activityForm.linkedCourses;

      const newAct = {
        id: `act_${Date.now()}`,
        title: activityForm.title.trim(),
        moduleName: activityForm.moduleName,
        duration: activityForm.duration || '15m',
        time: '09:00 AM',
        icon: '✨',
        description: activityForm.description.trim(),
        linkedCourses: activityForm.linkedCourses,
      };

      for (const targetCid of targets) {
        const existingRes = await api.getCourseActivities(targetCid).catch(() => ({ data: { activities: [] } }));
        const existingList = existingRes.data?.activities || [];
        await api.saveCourseActivities(targetCid, [...existingList, { ...newAct, programId: targetCid }]);
      }

      setActivityForm({
        title: '',
        moduleName: BEEJ_DAILY_PROGRAMME[0].category,
        duration: '15m',
        description: '',
        linkedCourses: [courseId],
      });
      await loadWorkspace();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save activity');
    } finally {
      setSaving(false);
    }
  };

  const isBeej = courseId === 'beej_sanskar';
  const displayPrice =
    course?.pricing?.currentPrice ?? course?.price ?? (isBeej ? 31000 : 11000);
  const displayDuration =
    course?.duration || (isBeej ? '150 days' : `${course?.durationMonths || 6} months`);

  const filteredRecipes = recipes.filter((r) => {
    const q = recipeSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(r.titleEn || '').toLowerCase().includes(q) ||
      String(r.categoryLabelEn || '').toLowerCase().includes(q) ||
      String(r.ingredientsEn || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 pb-16">
      <Header
        title={`Program: ${course?.title || courseId}`}
        subtitle={course?.subtitle || 'Manage program tools, consultations, recipes, and daily activities.'}
        actionButton={
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/courses"
              className="inline-flex items-center px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> All Courses
            </Link>
            <button
              onClick={() => setShowCreateToolModal(true)}
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 text-white shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1" /> Create Independent Tool
            </button>
          </div>
        }
      />

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="underline">Dismiss</button>
          </div>
        )}
        {/* Program Summary Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
              {isBeej ? 'Preparation programme for couples planning conception' : course?.category || 'Vedic Program'}
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">
              {course?.title || 'Beej Sanskar'}
            </h2>
            <p className="text-xs text-slate-500">{course?.overview || course?.subtitle}</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <div className="text-[10px] font-bold uppercase text-emerald-700">Price</div>
              <div className="text-lg font-extrabold text-emerald-900">
                ₹{Number(displayPrice).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-purple-50 border border-purple-200 text-center">
              <div className="text-[10px] font-bold uppercase text-purple-700">Duration</div>
              <div className="text-lg font-extrabold text-purple-900 flex items-center gap-1">
                <Clock className="w-4 h-4" /> {displayDuration}
              </div>
            </div>
          </div>
        </div>

        {/* Workspace Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'tools', label: `Tools (${tools.length})`, icon: Wrench },
            { id: 'consultations', label: 'Consultations & Video Pricing', icon: Stethoscope },
            { id: 'activities', label: `Daily Programme & Activities`, icon: Calendar },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 mr-1.5" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: TOOLS & INTERACTIVE ENTRY */}
        {activeTab === 'tools' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Tools List */}
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Linked Course Tools</h3>
                <button
                  onClick={() => setShowCreateToolModal(true)}
                  className="text-xs font-bold text-saffron-700 hover:underline"
                >
                  + New Tool
                </button>
              </div>

              {loading ? (
                <div className="p-6 bg-white rounded-2xl border border-slate-200 text-xs text-slate-400 text-center">
                  Loading tools...
                </div>
              ) : (
                tools.map((tool) => {
                  const isSelected = selectedTool?.id === tool.id;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => setSelectedTool(tool)}
                      className={`w-full text-left p-4 rounded-2xl border transition ${
                        isSelected
                          ? 'bg-amber-50 border-amber-400 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{tool.emoji}</span>
                          <div>
                            <div className="text-sm font-bold text-slate-900">{tool.title}</div>
                            <div className="text-[11px] text-slate-500 line-clamp-1">{tool.description}</div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center gap-1 text-[10.5px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md w-fit">
                        <Link2 className="w-3 h-3" />
                        <span>Linked: {formatLinkedCourses(tool.linkedCourses)}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right: Selected Tool Interactive Workspace */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              {selectedTool ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                        <span>{selectedTool.emoji}</span>
                        <span>{selectedTool.title}</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{selectedTool.description}</p>
                    </div>
                  </div>

                  {/* Course Linking Selector for this Tool */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Link This Tool To Courses:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateToolLinks(selectedTool, 'all')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          (selectedTool.linkedCourses || []).includes('all')
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        All Courses
                      </button>
                      {ALL_COURSES_META.map((c) => {
                        const checked = (selectedTool.linkedCourses || []).includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleUpdateToolLinks(selectedTool, c.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                              checked
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-white text-slate-600 border-slate-200'
                            }`}
                          >
                            {checked ? '✓ ' : ''}{c.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SPECIALIZED WORKSPACE: RECIPES TOOL */}
                  {selectedTool.toolType === 'recipes' ? (
                    <div className="space-y-5">
                      <form onSubmit={handleCreateRecipeInTool} className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                        <div className="text-xs font-extrabold text-amber-900">
                          + Create New Recipe inside {course?.title || courseId}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            required
                            placeholder="Recipe Name *"
                            value={newRecipeForm.titleEn}
                            onChange={(e) => setNewRecipeForm({ ...newRecipeForm, titleEn: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Category (e.g. Hormonal Balance)"
                            value={newRecipeForm.categoryLabelEn}
                            onChange={(e) => setNewRecipeForm({ ...newRecipeForm, categoryLabelEn: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Prep Time (e.g. 10 mins)"
                            value={newRecipeForm.prepTime}
                            onChange={(e) => setNewRecipeForm({ ...newRecipeForm, prepTime: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="Health Benefit..."
                          value={newRecipeForm.benefitEn}
                          onChange={(e) => setNewRecipeForm({ ...newRecipeForm, benefitEn: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          <textarea
                            rows={2}
                            placeholder="Ingredients (one per line)"
                            value={newRecipeForm.ingredientsEn}
                            onChange={(e) => setNewRecipeForm({ ...newRecipeForm, ingredientsEn: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                          <textarea
                            rows={2}
                            placeholder="Preparation Steps"
                            value={newRecipeForm.stepsEn}
                            onChange={(e) => setNewRecipeForm({ ...newRecipeForm, stepsEn: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                        </div>

                        {/* Show in which courses */}
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-slate-600">Show this recipe in courses:</div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setNewRecipeForm((p) => ({
                                  ...p,
                                  linkedCourses: toggleCourseSelection(p.linkedCourses, 'all'),
                                }))
                              }
                              className={`px-2 py-1 rounded text-[11px] font-bold border ${
                                newRecipeForm.linkedCourses.includes('all')
                                  ? 'bg-purple-600 text-white border-purple-600'
                                  : 'bg-white text-slate-600 border-slate-300'
                              }`}
                            >
                              All Courses
                            </button>
                            {ALL_COURSES_META.map((c) => {
                              const active = newRecipeForm.linkedCourses.includes(c.id);
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() =>
                                    setNewRecipeForm((p) => ({
                                      ...p,
                                      linkedCourses: toggleCourseSelection(p.linkedCourses, c.id),
                                    }))
                                  }
                                  className={`px-2 py-1 rounded text-[11px] font-bold border ${
                                    active
                                      ? 'bg-amber-600 text-white border-amber-600'
                                      : 'bg-white text-slate-600 border-slate-300'
                                  }`}
                                >
                                  {active ? '✓ ' : ''}{c.title}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-900 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newRecipeForm.isFeatured}
                              onChange={(e) => setNewRecipeForm({ ...newRecipeForm, isFeatured: e.target.checked })}
                              className="w-4 h-4 accent-amber-600"
                            />
                            <span>★ Mark as Featured Recipe</span>
                          </label>
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white"
                          >
                            + Save Recipe
                          </button>
                        </div>
                      </form>

                      {/* Search & List Recipes with Load More */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={recipeSearch}
                              onChange={(e) => {
                                setRecipeSearch(e.target.value);
                                setRecipeVisibleCount(4);
                              }}
                              placeholder="Search recipes by name or ingredient..."
                              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                            />
                          </div>
                        </div>

                        {filteredRecipes.slice(0, recipeVisibleCount).map((r) => (
                          <div key={r.id} className="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1 flex-1 min-w-[200px]">
                              <div className="flex items-center gap-2">
                                {r.isFeatured && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                                    ★ FEATURED
                                  </span>
                                )}
                                <span className="font-bold text-sm text-slate-900">{r.titleEn}</span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {r.categoryLabelEn} • {r.prepTime}
                              </div>
                              <div className="text-[10.5px] font-semibold text-purple-700">
                                Linked: {formatLinkedCourses(r.linkedCourses || (r.courseId ? [r.courseId] : [courseId]))}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleRecipeFeatured(r)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                  r.isFeatured
                                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                                    : 'bg-white text-slate-600 border-slate-200'
                                }`}
                              >
                                <Star className="w-3 h-3 inline mr-1" />
                                {r.isFeatured ? 'Featured' : 'Make Featured'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleRecipeCourseLink(r, 'all')}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
                              >
                                Toggle All Courses
                              </button>
                            </div>
                          </div>
                        ))}

                        {filteredRecipes.length > recipeVisibleCount && (
                          <div className="text-center pt-1">
                            <button
                              type="button"
                              onClick={() => setRecipeVisibleCount((c) => c + 4)}
                              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-white hover:bg-amber-600"
                            >
                              Load More Recipes ({filteredRecipes.length - recipeVisibleCount} remaining)
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* GENERIC INTERACTIVE TOOL ENTRY WORKSPACE (Fertility Tracker, Daily Progress, Poses, Music, Custom Tools) */
                    <div className="space-y-4">
                      <form onSubmit={handleAddToolEntry} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="text-xs font-extrabold text-slate-800">
                          + Add Detail / Entry to {selectedTool.title}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            required
                            placeholder="Entry Title *"
                            value={customEntryForm.title}
                            onChange={(e) => setCustomEntryForm({ ...customEntryForm, title: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Subtitle / Timing (e.g. Morning 10m)"
                            value={customEntryForm.subtitle}
                            onChange={(e) => setCustomEntryForm({ ...customEntryForm, subtitle: e.target.value })}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Instructions / Guidance / Notes..."
                          value={customEntryForm.details}
                          onChange={(e) => setCustomEntryForm({ ...customEntryForm, details: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <div className="flex items-center justify-between">
                          <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-900 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={customEntryForm.isFeatured}
                              onChange={(e) => setCustomEntryForm({ ...customEntryForm, isFeatured: e.target.checked })}
                              className="w-4 h-4 accent-amber-600"
                            />
                            <span>★ Mark Featured</span>
                          </label>
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
                          >
                            + Save Entry
                          </button>
                        </div>
                      </form>

                      {selectedTool.toolType === 'conception_poses' && poses.length > 0 && (
                        <div className="text-xs text-slate-600 bg-purple-50 border border-purple-200 rounded-xl p-3">
                          <span className="font-bold text-purple-900">{poses.length} Conception Poses</span> synced in Content CMS.{' '}
                          <Link href={`/dashboard/content?type=conception-poses&courseId=${courseId}`} className="underline font-bold">
                            Open Full Poses CMS →
                          </Link>
                        </div>
                      )}
                      {selectedTool.toolType === 'music' && audios.length > 0 && (
                        <div className="text-xs text-slate-600 bg-amber-50 border border-amber-200 rounded-xl p-3">
                          <span className="font-bold text-amber-900">{audios.length} Music &amp; Raga Tracks</span> synced in Content CMS.{' '}
                          <Link href={`/dashboard/content?type=audios&courseId=${courseId}`} className="underline font-bold">
                            Open Full Audio CMS →
                          </Link>
                        </div>
                      )}

                      <div className="space-y-2">
                        {(selectedTool.entries || []).map((ent: any) => (
                          <div key={ent.id} className="p-3.5 rounded-xl border border-slate-200 flex items-start justify-between gap-3">
                            <div>
                              <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                                {ent.isFeatured && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                                    ★ FEATURED
                                  </span>
                                )}
                                <span>{ent.title}</span>
                              </div>
                              {ent.subtitle && <div className="text-xs text-slate-500">{ent.subtitle}</div>}
                              {ent.details && <div className="text-xs text-slate-600 mt-1">{ent.details}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-xs text-slate-400">
                  Select a tool on the left or create a new independent tool.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: CONSULTATIONS & VIDEO PRICING */}
        {activeTab === 'consultations' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {BEEJ_CONSULTATIONS.map((c) => (
                <div key={c.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-base text-slate-900">{c.title}</h4>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-100 text-emerald-800">
                      {c.price}
                    </span>
                  </div>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {c.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200 font-bold text-sm text-slate-900">
                Video Consultation Pricing
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <tr>
                    <th className="px-6 py-3">Consultation</th>
                    <th className="px-6 py-3 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ['Ayurvedic Doctor', '₹2,100'],
                    ['Diet and Nutrition', '₹2,100'],
                    ['Lifestyle and Yoga', '₹2,100'],
                    ['Astrologer', '₹2,100'],
                  ].map(([name, price]) => (
                    <tr key={name}>
                      <td className="px-6 py-3 font-semibold text-slate-800">{name}</td>
                      <td className="px-6 py-3 text-right font-extrabold text-emerald-700">{price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: DAILY PROGRAMME & ACTIVITIES */}
        {activeTab === 'activities' && (
          <div className="space-y-6">
            {/* Add Activity & Link to Courses */}
            <form onSubmit={handleAddLinkedActivity} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">
                + Create Activity &amp; Link to Courses
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Activity Title *"
                  value={activityForm.title}
                  onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <select
                  value={activityForm.moduleName}
                  onChange={(e) => setActivityForm({ ...activityForm, moduleName: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                >
                  {BEEJ_DAILY_PROGRAMME.map((d) => (
                    <option key={d.category} value={d.category}>{d.category}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Duration (e.g. 15m)"
                  value={activityForm.duration}
                  onChange={(e) => setActivityForm({ ...activityForm, duration: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Description / instructions..."
                value={activityForm.description}
                onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-600">Link this activity to courses:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActivityForm((p) => ({
                        ...p,
                        linkedCourses: toggleCourseSelection(p.linkedCourses, 'all'),
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      activityForm.linkedCourses.includes('all')
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    All Courses
                  </button>
                  {ALL_COURSES_META.map((c) => {
                    const active = activityForm.linkedCourses.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setActivityForm((p) => ({
                            ...p,
                            linkedCourses: toggleCourseSelection(p.linkedCourses, c.id),
                          }))
                        }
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
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white"
              >
                + Save &amp; Link Activity
              </button>
            </form>

            {/* 150-Day Daily Programme 10 Categories Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200 font-bold text-sm text-slate-900">
                Daily Programme (150 Days) — 10 Categories
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <tr>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Activities</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BEEJ_DAILY_PROGRAMME.map((row) => (
                    <tr key={row.category}>
                      <td className="px-6 py-3 font-bold text-slate-800">{row.category}</td>
                      <td className="px-6 py-3 text-slate-600">{row.activities}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Custom Linked Activities */}
            {courseActivities.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h4 className="font-bold text-sm text-slate-900">
                  Custom Linked Activities ({courseActivities.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {courseActivities.map((act) => (
                    <div key={act.id} className="p-3.5 rounded-xl border border-slate-200 flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-xs text-slate-900">{act.title}</div>
                        <div className="text-[11px] text-teal-700 font-semibold">{act.moduleName} • {act.duration}</div>
                        {act.linkedCourses && (
                          <div className="text-[10.5px] text-purple-700 mt-1">
                            Linked: {formatLinkedCourses(act.linkedCourses)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Independent Tool Modal */}
      {showCreateToolModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Create Independent Course Tool</h3>
              <button onClick={() => setShowCreateToolModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateIndependentTool} className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Emoji"
                  value={newToolForm.emoji}
                  onChange={(e) => setNewToolForm({ ...newToolForm, emoji: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm text-center"
                />
                <input
                  type="text"
                  required
                  placeholder="Tool Name *"
                  value={newToolForm.title}
                  onChange={(e) => setNewToolForm({ ...newToolForm, title: e.target.value })}
                  className="col-span-3 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Description of what this tool helps parents track or practice..."
                value={newToolForm.description}
                onChange={(e) => setNewToolForm({ ...newToolForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Connect to Courses:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setNewToolForm((p) => ({
                        ...p,
                        linkedCourses: toggleCourseSelection(p.linkedCourses, 'all'),
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      newToolForm.linkedCourses.includes('all')
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    All Courses
                  </button>
                  {ALL_COURSES_META.map((c) => {
                    const checked = newToolForm.linkedCourses.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setNewToolForm((p) => ({
                            ...p,
                            linkedCourses: toggleCourseSelection(p.linkedCourses, c.id),
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          checked
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {checked ? '✓ ' : ''}{c.title}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-saffron-600 hover:bg-saffron-700 text-white"
              >
                Create &amp; Link Tool
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
