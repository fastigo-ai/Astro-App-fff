'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Wrench,
  Plus,
  Link2,
  Trash2,
  Search,
  ExternalLink,
  X,
  Upload,
  Image as ImageIcon,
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

export default function ToolsDirectoryPage() {
  const [tools, setTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTool, setActiveTool] = useState<any | null>(null);
  const [entryForm, setEntryForm] = useState({
    title: '',
    subtitle: '',
    details: '',
    isFeatured: false,
  });
  const [newTool, setNewTool] = useState({
    title: '',
    emoji: '🛠️',
    description: '',
    toolType: 'custom',
    bannerUrl: '',
    linkedCourses: ['beej_sanskar'] as string[],
  });
  const [uploadingBannerId, setUploadingBannerId] = useState<string | null>(null);

  const loadTools = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await api.listCourseTools();
      if (res.success && Array.isArray(res.data)) {
        setTools(res.data);
      } else {
        setApiError((res as any).error || 'Could not load tools from backend API.');
      }
    } catch (err: any) {
      setApiError(err?.message || 'Failed to connect to backend API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTools();
  }, []);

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

  const handleToggleToolCourse = async (tool: any, targetCourseId: string) => {
    if (saving) return;
    setSaving(true);
    setApiError(null);
    try {
      const current = Array.isArray(tool.linkedCourses) ? tool.linkedCourses : [];
      const nextLinks = toggleCourseInList(current, targetCourseId);
      await api.updateCourseTool(tool.id, { linkedCourses: nextLinks });
      await loadTools();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to update tool links');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTool.title.trim() || saving) return;
    setSaving(true);
    setApiError(null);
    try {
      await api.createCourseTool(newTool);
      setShowCreateModal(false);
      setNewTool({
        title: '',
        emoji: '🛠️',
        description: '',
        toolType: 'custom',
        bannerUrl: '',
        linkedCourses: ['beej_sanskar'],
      });
      await loadTools();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to create tool');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTool = async (id: string) => {
    if (saving || !confirm('Delete this tool?')) return;
    setSaving(true);
    setApiError(null);
    try {
      await api.deleteCourseTool(id);
      await loadTools();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to delete tool');
    } finally {
      setSaving(false);
    }
  };

  const handleAddToolEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTool || !entryForm.title.trim() || saving) return;
    setSaving(true);
    setApiError(null);
    try {
      const newEntry = {
        id: `ent_${Date.now()}`,
        title: entryForm.title.trim(),
        subtitle: entryForm.subtitle.trim(),
        details: entryForm.details.trim(),
        isFeatured: entryForm.isFeatured,
        linkedCourses: activeTool.linkedCourses || ['beej_sanskar'],
      };
      const nextEntries = [...(activeTool.entries || []), newEntry];
      await api.updateCourseTool(activeTool.id, { entries: nextEntries });

      // If adding inside the Recipes tool, also sync to /content/recipes so Featured + Load More works
      if (activeTool.toolType === 'recipes') {
        await api
          .createContentItem('recipes', {
            titleEn: newEntry.title,
            categoryLabelEn: newEntry.subtitle || 'Satvik Fertility',
            descriptionEn: newEntry.details,
            isFeatured: newEntry.isFeatured,
            linkedCourses: activeTool.linkedCourses || ['beej_sanskar'],
            courseId: (activeTool.linkedCourses || [])[0] || 'beej_sanskar',
          })
          .catch(() => {});
      }

      setEntryForm({ title: '', subtitle: '', details: '', isFeatured: false });
      const refreshed = { ...activeTool, entries: nextEntries };
      setActiveTool(refreshed);
      await loadTools();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to add tool entry');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEntryFeatured = async (entryId: string) => {
    if (!activeTool || saving) return;
    setSaving(true);
    setApiError(null);
    try {
      const nextEntries = (activeTool.entries || []).map((en: any) =>
        en.id === entryId ? { ...en, isFeatured: !en.isFeatured } : en
      );
      await api.updateCourseTool(activeTool.id, { entries: nextEntries });
      setActiveTool({ ...activeTool, entries: nextEntries });
      await loadTools();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to toggle featured entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteToolEntry = async (entryId: string) => {
    if (!activeTool || saving) return;
    setSaving(true);
    setApiError(null);
    try {
      const nextEntries = (activeTool.entries || []).filter((en: any) => en.id !== entryId);
      await api.updateCourseTool(activeTool.id, { entries: nextEntries });
      setActiveTool({ ...activeTool, entries: nextEntries });
      await loadTools();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to delete tool entry');
    } finally {
      setSaving(false);
    }
  };

  const filteredTools = tools.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      String(t.title || '').toLowerCase().includes(q) ||
      String(t.description || '').toLowerCase().includes(q);
    const linked = Array.isArray(t.linkedCourses) ? t.linkedCourses : [];
    const matchCourse =
      filterCourse === 'all' || linked.includes('all') || linked.includes(filterCourse);
    return matchSearch && matchCourse;
  });

  return (
    <div className="flex-1 pb-16">
      <Header
        title="Program Tools & Course Linking"
        subtitle="Create tools independently and mark which courses each tool is linked with."
        actionButton={
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 text-white shadow-md"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Create Independent Tool
          </button>
        }
      />

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {/* Search & Filter */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools by name or description..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs"
            />
          </div>
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <option value="all">Filter: All Courses</option>
            {ALL_COURSES.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </div>

        {/* Tools Matrix */}
        {apiError && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-700 font-semibold flex items-center justify-between">
            <span>Backend error loading tools: {apiError}</span>
            <button onClick={loadTools} className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold">Retry</button>
          </div>
        )}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            Loading tools...
          </div>
        ) : filteredTools.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            No tools match your search or course filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredTools.map((tool) => {
              const linked: string[] = Array.isArray(tool.linkedCourses) ? tool.linkedCourses : [];
              const firstCourseId = linked.includes('all') ? 'beej_sanskar' : linked[0] || 'beej_sanskar';
              return (
                <div
                  key={tool.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl">
                          {tool.emoji || '🛠️'}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-base text-slate-900">{tool.title}</h4>
                          <p className="text-xs text-slate-500">{tool.description}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteTool(tool.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete tool"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Tool Banner Preview & Upload */}
                    <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-amber-50/50 border border-amber-200/70">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {tool.bannerUrl ? (
                          <img
                            src={tool.bannerUrl}
                            alt={tool.title}
                            className="w-14 h-9 rounded-lg object-cover border border-amber-200 shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-9 rounded-lg bg-white border border-dashed border-amber-300 flex items-center justify-center text-amber-400 shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                        <div className="text-[11px] text-slate-600 truncate">
                          {tool.bannerUrl ? 'Tool Banner Active' : 'No tool banner uploaded yet'}
                        </div>
                      </div>
                      <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                        <Upload className="w-3 h-3" />
                        <span>{uploadingBannerId === tool.id ? 'Uploading...' : tool.bannerUrl ? 'Change Banner' : 'Upload Banner'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setUploadingBannerId(tool.id);
                            setApiError(null);
                            try {
                              const up = await api.uploadMedia(f);
                              if (up?.url) {
                                await api.updateCourseTool(tool.id, { bannerUrl: up.url });
                                await loadTools();
                              }
                            } catch (err: any) {
                              setApiError(err?.message || 'Failed to upload tool banner');
                            } finally {
                              setUploadingBannerId(null);
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Linked Courses Checkboxes */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        <Link2 className="w-3.5 h-3.5 text-purple-600" />
                        <span>Linked Courses (Click to toggle):</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleToolCourse(tool, 'all')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                            linked.includes('all')
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-purple-50'
                          }`}
                        >
                          {linked.includes('all') ? '✓ ' : ''}All Courses
                        </button>
                        {ALL_COURSES.map((c) => {
                          const active = linked.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => handleToggleToolCourse(tool, c.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                                active
                                  ? 'bg-teal-600 text-white border-teal-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-teal-50'
                              }`}
                            >
                              {active ? '✓ ' : ''}{c.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <Link
                      href={`/dashboard/tools/${tool.id}`}
                      className="px-3.5 py-1.5 rounded-lg bg-saffron-600 hover:bg-saffron-700 text-white font-bold transition inline-flex items-center gap-1.5"
                    >
                      <span>Open Tool Studio ({(tool.entries || []).length})</span>
                    </Link>
                    <Link
                      href={`/dashboard/courses/${firstCourseId}`}
                      className="inline-flex items-center font-bold text-slate-600 hover:text-saffron-700"
                    >
                      <span>Course View</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Independent Tool Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Create Independent Tool</h3>
              <button onClick={() => setShowCreateModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateTool} className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Emoji"
                  value={newTool.emoji}
                  onChange={(e) => setNewTool({ ...newTool, emoji: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm text-center"
                />
                <input
                  type="text"
                  required
                  placeholder="Tool Name *"
                  value={newTool.title}
                  onChange={(e) => setNewTool({ ...newTool, title: e.target.value })}
                  className="col-span-3 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Tool description..."
                value={newTool.description}
                onChange={(e) => setNewTool({ ...newTool, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Tool Banner Image URL (optional)"
                  value={newTool.bannerUrl}
                  onChange={(e) => setNewTool({ ...newTool, bannerUrl: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <label className="cursor-pointer px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold shrink-0">
                  {uploadingBannerId === 'new_tool' ? '...' : 'Upload Banner'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUploadingBannerId('new_tool');
                      try {
                        const up = await api.uploadMedia(f);
                        if (up?.url) setNewTool((p) => ({ ...p, bannerUrl: up.url }));
                      } finally {
                        setUploadingBannerId(null);
                      }
                    }}
                  />
                </label>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Link to Courses:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setNewTool((p) => ({
                        ...p,
                        linkedCourses: toggleCourseInList(p.linkedCourses, 'all'),
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      newTool.linkedCourses.includes('all')
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    All Courses
                  </button>
                  {ALL_COURSES.map((c) => {
                    const active = newTool.linkedCourses.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setNewTool((p) => ({
                            ...p,
                            linkedCourses: toggleCourseInList(p.linkedCourses, c.id),
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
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
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-saffron-600 hover:bg-saffron-700 text-white"
              >
                Create &amp; Link Tool
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Manage Tool Items / Entries Modal */}
      {activeTool && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <span>{activeTool.emoji}</span>
                  <span>{activeTool.title} — Items &amp; Details</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{activeTool.description}</p>
              </div>
              <button onClick={() => setActiveTool(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleAddToolEntry} className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="text-xs font-extrabold text-amber-900">
                + Add New {activeTool.toolType === 'recipes' ? 'Recipe' : 'Item'} to {activeTool.title}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder={activeTool.toolType === 'recipes' ? 'Recipe Name *' : 'Item Title *'}
                  value={entryForm.title}
                  onChange={(e) => setEntryForm({ ...entryForm, title: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder={activeTool.toolType === 'recipes' ? 'Category / Timing (e.g. Morning Rasayana)' : 'Subtitle / Timing'}
                  value={entryForm.subtitle}
                  onChange={(e) => setEntryForm({ ...entryForm, subtitle: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder={activeTool.toolType === 'recipes' ? 'Ingredients, benefits & preparation steps...' : 'Details, instructions or guidance...'}
                value={entryForm.details}
                onChange={(e) => setEntryForm({ ...entryForm, details: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={entryForm.isFeatured}
                    onChange={(e) => setEntryForm({ ...entryForm, isFeatured: e.target.checked })}
                    className="rounded border-amber-400"
                  />
                  <span>★ Mark as Featured</span>
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold"
                >
                  Save Item
                </button>
              </div>
            </form>

            <div className="space-y-2.5">
              {(activeTool.entries || []).length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">No items added to this tool yet.</div>
              ) : (
                (activeTool.entries || []).map((entry: any) => (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-900">{entry.title}</span>
                        {entry.isFeatured && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                            ★ Featured
                          </span>
                        )}
                      </div>
                      {entry.subtitle && (
                        <div className="text-[11px] font-semibold text-purple-700">{entry.subtitle}</div>
                      )}
                      {entry.details && <p className="text-xs text-slate-600">{entry.details}</p>}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleEntryFeatured(entry.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          entry.isFeatured
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50'
                        }`}
                      >
                        {entry.isFeatured ? '★ Featured' : 'Make Featured'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteToolEntry(entry.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
