'use client';

import React, { useEffect, useState } from 'react';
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
    try {
      const res = await api.listCourseTools();
      if (res.success && Array.isArray(res.data)) {
        const found = res.data.find((t: any) => t.id === toolId);
        setTool(found || null);
        if (found?.entries?.length > 0 && !selectedEntry) {
          setSelectedEntry(found.entries[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedRecipeSearch(recipeSearch), 300);
    return () => clearTimeout(t);
  }, [recipeSearch]);

  const loadRecipes = async (pageToLoad = 1, append = false) => {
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
  };

  useEffect(() => {
    loadTool();
  }, [toolId]);

  useEffect(() => {
    if (tool?.toolType === 'recipes') {
      loadRecipes(1, false);
    }
  }, [tool?.id, debouncedRecipeSearch, featuredOnly]);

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
        ) : (
          /* ==================== GENERIC INTERACTIVE TOOL STUDIO ==================== */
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
    </div>
  );
}
