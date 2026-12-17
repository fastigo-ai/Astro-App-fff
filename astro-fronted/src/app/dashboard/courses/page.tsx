'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Plus,
  Clock,
  CheckCircle,
  Eye,
  Trash2,
  Sparkles,
  Layers,
  ArrowRight,
  Edit2,
  X,
  Save,
  Sliders,
} from 'lucide-react';
import Header from '@/components/Header';
import CourseMobilePreview from '@/components/CourseMobilePreview';
import { api } from '@/lib/api';

export default function CoursesListPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit Modal State
  const [editingCourse, setEditingCourse] = useState<any | null>(null);
  const [editFormData, setEditFormData] = useState<any>({
    title: '',
    subtitle: '',
    bullet1: '',
    bullet2: '',
    bullet3: '',
    category: '',
    stage: 'pregnant',
    durationMonths: 6,
    price: 2499,
    originalPrice: 4499,
    gstPercent: 18,
    gstInclusive: true,
    platformFee: 0,
    taglinePill: '',
    tiers: [],
    showThoughtOfDay: true,
    showLiveSessions: true,
    showBrainupedia: true,
    showAudioLibrary: true,
    showTools: true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const res = await api.listCourses();
      if (res.success && res.data) {
        const currentUser = api.getStoredUser();
        const assigned = Array.isArray(currentUser?.assignedCourses) ? currentUser.assignedCourses : [];
        const visibleCourses =
          currentUser?.role === 'course_master' && assigned.length > 0
            ? res.data.filter((c: any) => assigned.includes(String(c.id || c._id)))
            : res.data;
        setCourses(visibleCourses);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch courses list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleOpenEdit = (course: any) => {
    const highlights = course.cardHighlights || [];
    const exp = course.experienceConfig || {};
    const reelItems = exp.reelItems || [];
    setEditingCourse(course);
    setSaveSuccessMsg(null);
    setSaveErrorMsg(null);
    setEditFormData({
      title: course.title || '',
      subtitle: course.subtitle || '',
      bullet1: highlights[0] || '',
      bullet2: highlights[1] || '',
      bullet3: highlights[2] || '',
      category: course.category || 'Vedic Garbh Sanskar',
      stage: course.stage || 'pregnant',
      durationMonths: course.durationMonths || 6,
      price: course.pricing?.currentPrice || course.price || 2499,
      originalPrice: course.pricing?.originalPrice || course.originalPrice || 4499,
      gstPercent: course.gstPercent ?? course.pricing?.gstPercent ?? 18,
      gstInclusive: course.gstInclusive ?? course.pricing?.gstInclusive ?? true,
      platformFee: course.platformFee ?? course.pricing?.platformFee ?? 0,
      taglinePill: exp.taglinePill || '',
      tiers:
        Array.isArray(course.tiers) && course.tiers.length > 0
          ? course.tiers.map((t: any) => ({
              id: t.id || `tier_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
              name: t.name || '',
              tagline: t.tagline || '',
              badge: t.badge || '',
              duration: t.duration || `${t.durationMonths || 1} Months`,
              durationDays: t.durationDays || (t.durationMonths || 1) * 30,
              durationMonths: t.durationMonths || 1,
              originalPrice: t.originalPrice || 4499,
              calculatedPrice: t.calculatedPrice || t.price || 2499,
              gstPercent: t.gstPercent ?? course.gstPercent ?? 18,
              gstInclusive: t.gstInclusive ?? course.gstInclusive ?? true,
              platformFee: t.platformFee ?? course.platformFee ?? 0,
              featuresText: Array.isArray(t.features) ? t.features.join('\n') : t.features || '',
            }))
          : [
              {
                id: `${course.id || 'tier'}-1`,
                name: `${course.title || 'Course'} Complete`,
                tagline: 'Complete Program Access',
                badge: 'RECOMMENDED',
                duration: `${course.durationMonths || 6} Months`,
                durationMonths: course.durationMonths || 6,
                originalPrice: course.pricing?.originalPrice || course.originalPrice || 4499,
                calculatedPrice: course.pricing?.currentPrice || course.price || 2499,
                featuresText: 'Daily guided audio & meditation\nLive doctor sessions\nComprehensive course materials',
              },
            ],
      showThoughtOfDay: exp.widgets?.showThoughtOfDay ?? true,
      showLiveSessions: exp.widgets?.showLiveSessions ?? true,
      showBrainupedia: exp.widgets?.showBrainupedia ?? true,
      showAudioLibrary: exp.widgets?.showAudioLibrary ?? true,
      showTools: exp.widgets?.showTools ?? true,
      featureReelTitle: exp.featureReelTitle || `${course.title || 'Course'} Masterclass Features`,
      activityCardTitle: exp.activityCard?.title || course.title || 'Course Activities',
      activityCardSubtitle: exp.activityCard?.subtitle || 'of this Month',
      reel1Title: reelItems[0]?.title || '',
      reel1Subtitle: reelItems[0]?.subtitle || '',
      reel1Duration: reelItems[0]?.duration || '8:00 Mins',
      reel2Title: reelItems[1]?.title || '',
      reel2Subtitle: reelItems[1]?.subtitle || '',
      reel2Duration: reelItems[1]?.duration || '15:00 Mins',
      reel3Title: reelItems[2]?.title || '',
      reel3Subtitle: reelItems[2]?.subtitle || '',
      reel3Duration: reelItems[2]?.duration || '10:00 Mins',
      reel4Title: reelItems[3]?.title || '',
      reel4Subtitle: reelItems[3]?.subtitle || '',
      reel4Duration: reelItems[3]?.duration || '12:00 Mins',
      reel5Title: reelItems[4]?.title || '',
      reel5Subtitle: reelItems[4]?.subtitle || '',
      reel5Duration: reelItems[4]?.duration || '14:00 Mins',
    });
  };

  const handleAddTier = () => {
    const newTier = {
      id: `tier_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: '30 Days Starter Plan',
      tagline: 'Package Duration & Benefits',
      badge: '',
      duration: '30 Days',
      durationDays: 30,
      durationMonths: 1,
      calculatedPrice: 1999,
      originalPrice: 3999,
      gstPercent: editFormData.gstPercent ?? 18,
      gstInclusive: editFormData.gstInclusive ?? true,
      platformFee: editFormData.platformFee ?? 0,
      featuresText: 'Full access to daily guided sessions\nDoctor & mentor support',
    };
    setEditFormData({
      ...editFormData,
      tiers: [...(editFormData.tiers || []), newTier],
    });
  };

  const handleRemoveTier = (index: number) => {
    const updated = [...(editFormData.tiers || [])];
    updated.splice(index, 1);
    setEditFormData({ ...editFormData, tiers: updated });
  };

  const handleTierChange = (index: number, field: string, value: any) => {
    const updated = [...(editFormData.tiers || [])];
    updated[index] = { ...updated[index], [field]: value };
    setEditFormData({ ...editFormData, tiers: updated });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;

    try {
      setIsSaving(true);
      setSaveSuccessMsg(null);
      setSaveErrorMsg(null);

      const cardHighlights = [editFormData.bullet1, editFormData.bullet2, editFormData.bullet3]
        .map((s) => String(s || '').trim())
        .filter(Boolean);

      const payload = {
        title: editFormData.title,
        subtitle: editFormData.subtitle,
        category: editFormData.category,
        stage: editFormData.stage,
        durationMonths: Number(editFormData.durationMonths),
        price: Number(editFormData.price),
        originalPrice: Number(editFormData.originalPrice),
        gstPercent: Number(editFormData.gstPercent) || 0,
        gstInclusive: Boolean(editFormData.gstInclusive),
        platformFee: Number(editFormData.platformFee) || 0,
        cardHighlights,
        taglinePill: editFormData.taglinePill,
        tiers: (editFormData.tiers || []).map((t: any) => ({
          id: t.id,
          name: t.name,
          tagline: t.tagline,
          badge: t.badge,
          duration: t.duration || `${t.durationDays || (t.durationMonths || 1) * 30} Days`,
          durationDays: Number(t.durationDays) || (Number(t.durationMonths) || 1) * 30,
          durationMonths: Number(t.durationMonths) || Math.max(1, Math.round((Number(t.durationDays) || 30) / 30)),
          originalPrice: Number(t.originalPrice) || Number(t.calculatedPrice) || 3999,
          calculatedPrice: Number(t.calculatedPrice) || 1999,
          gstPercent: Number(t.gstPercent ?? editFormData.gstPercent ?? 0),
          gstInclusive: Boolean(t.gstInclusive ?? editFormData.gstInclusive ?? true),
          platformFee: Number(t.platformFee ?? editFormData.platformFee ?? 0),
          features: String(t.featuresText || '')
            .split('\n')
            .map((s: string) => s.trim())
            .filter(Boolean),
        })),
        showThoughtOfDay: editFormData.showThoughtOfDay,
        showLiveSessions: editFormData.showLiveSessions,
        showBrainupedia: editFormData.showBrainupedia,
        showAudioLibrary: editFormData.showAudioLibrary,
        showTools: editFormData.showTools,
        featureReelTitle: editFormData.featureReelTitle,
        activityCardTitle: editFormData.activityCardTitle,
        activityCardSubtitle: editFormData.activityCardSubtitle,
        reel1Title: editFormData.reel1Title,
        reel1Subtitle: editFormData.reel1Subtitle,
        reel1Duration: editFormData.reel1Duration,
        reel2Title: editFormData.reel2Title,
        reel2Subtitle: editFormData.reel2Subtitle,
        reel2Duration: editFormData.reel2Duration,
        reel3Title: editFormData.reel3Title,
        reel3Subtitle: editFormData.reel3Subtitle,
        reel3Duration: editFormData.reel3Duration,
        reel4Title: editFormData.reel4Title,
        reel4Subtitle: editFormData.reel4Subtitle,
        reel4Duration: editFormData.reel4Duration,
        reel5Title: editFormData.reel5Title,
        reel5Subtitle: editFormData.reel5Subtitle,
        reel5Duration: editFormData.reel5Duration,
      };

      await api.updateCourse(editingCourse.id || editingCourse._id, payload);
      setSaveSuccessMsg('Course details updated successfully!');
      await loadCourses();
      setTimeout(() => {
        setEditingCourse(null);
        setSaveSuccessMsg(null);
      }, 700);
    } catch (err: any) {
      setSaveErrorMsg(err.message || 'Failed to update course');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Courses & Programs"
        subtitle="Manage Garbh Sanskar curriculum tiers, durations, card contents, and mobile preview styling."
        actionButton={
          <Link
            href="/dashboard/courses/create"
            className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 hover:from-saffron-500 hover:to-amber-400 text-white shadow-md shadow-saffron-900/20 transition"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Create New Course
          </Link>
        }
      />

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {/* Top Info Banner */}
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start space-x-3">
          <Sparkles className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900">
            <p className="font-bold">Dynamic Course Engine & Mobile Card Styling Active:</p>
            <p className="mt-0.5 text-amber-800">
              Card highlights configured here (e.g. <i>"Baby Planning"</i>, <i>"Natural Conception"</i>) dynamically shape the 2-column course selection boxes on the mobile app. Keep bullet text concise for optimal elegance.
            </p>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
            <span className="font-semibold">{error}</span>
            <button
              type="button"
              onClick={loadCourses}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Courses Table / Cards */}
        {loading ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading Garbh Sanskar courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-700">No courses found</h4>
            <p className="text-xs text-slate-400 mt-1">Get started by creating your first Garbh Sanskar course.</p>
            <Link
              href="/dashboard/courses/create"
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-saffron-600 text-white mt-4"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Program
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const highlights = course.cardHighlights || [];
              return (
                <div
                  key={course.id || course._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition"
                >
                  <div className="p-6">
                    {/* Category & Status */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-saffron-100 text-saffron-800">
                        {course.category || 'Garbh Sanskar'}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center">
                        <CheckCircle className="w-3 h-3 mr-1" /> Active
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-slate-900 leading-snug">{course.title}</h4>
                    {course.subtitle && <p className="text-xs text-slate-500 mt-1">{course.subtitle}</p>}

                    {/* App Card Box Highlights Badge Preview */}
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        App Card Box Bullets:
                      </p>
                      {highlights.length > 0 ? (
                        <div className="space-y-1">
                          {highlights.map((h: string, idx: number) => (
                            <p key={idx} className="text-xs font-medium text-slate-700 flex items-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-saffron-500 mr-2 flex-shrink-0" />
                              <span className="truncate">{h}</span>
                            </p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-400">Default presets active</p>
                      )}
                    </div>

                    {/* Highlights / Badges */}
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center text-slate-500">
                          <Clock className="w-4 h-4 mr-1 text-slate-400" /> Duration:
                        </span>
                        <span className="font-semibold text-slate-800">
                          {course.duration || (course.durationMonths ? `${course.durationMonths} Months` : 'Dynamic (Month 1-9)')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center text-slate-500">
                          <Layers className="w-4 h-4 mr-1 text-slate-400" /> Lessons:
                        </span>
                        <span className="font-semibold text-slate-800">
                          {course.lessonsCount || course.totalLessons || '30+ Daily Activities'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Life Stage:</span>
                        <span className="font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                          {({
                            planning: 'Before Conception',
                            conception: 'Conception',
                            pregnant: 'Pregnant',
                            all_stages: 'All Stages',
                            child: 'Child',
                            post_natal: 'Post-Natal',
                            child_0_6: 'Child (0–6 Years)',
                            parents: 'Parents',
                            parenting: 'Parents / Child',
                          } as Record<string, string>)[course.stage] || course.category || 'Pregnant'}
                        </span>
                      </div>
                    </div>

                    {/* Enabled Modules Pill Row */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {course.experienceConfig?.widgets?.showAudioLibrary !== false && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          🎵 Audio Lib
                        </span>
                      )}
                      {course.experienceConfig?.widgets?.showBrainupedia !== false && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
                          🧠 Games
                        </span>
                      )}
                      {course.experienceConfig?.widgets?.showTools !== false && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          🩺 Tools
                        </span>
                      )}
                      {course.experienceConfig?.widgets?.showLiveSessions !== false && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                          🔴 Live
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/courses/${course.id || course._id}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-saffron-600 hover:bg-saffron-700 text-white transition shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" /> View Course
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(course)}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition shadow-sm"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1.5 text-saffron-600" /> Edit
                      </button>
                    </div>

                    <Link
                      href={`/dashboard/activities?courseId=${course.id || course._id}`}
                      className="inline-flex items-center text-xs font-bold text-saffron-700 hover:text-saffron-800"
                    >
                      <span>Curriculum</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Course Modal with Live App Preview */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-6xl w-full border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Course Details &amp; Real App Preview</h3>
                <p className="text-xs text-slate-500">
                  Update course title, pricing, and short card highlights shown in the mobile app.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {saveErrorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl">
                {saveErrorMsg}
              </div>
            )}

            {saveSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 text-emerald-600" />
                {saveSuccessMsg}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-5">
              {/* Title & Subtitle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={editFormData.subtitle}
                    onChange={(e) => setEditFormData({ ...editFormData, subtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>
              </div>

              {/* Short App Card Box Highlights */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-amber-700" />
                  <span className="text-xs font-bold text-amber-900">
                    App Card Box Content (Keep 2-3 words each):
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Card Bullet #1 *</label>
                    <input
                      type="text"
                      required
                      value={editFormData.bullet1}
                      onChange={(e) => setEditFormData({ ...editFormData, bullet1: e.target.value })}
                      placeholder="e.g. Baby Planning"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Card Bullet #2 *</label>
                    <input
                      type="text"
                      required
                      value={editFormData.bullet2}
                      onChange={(e) => setEditFormData({ ...editFormData, bullet2: e.target.value })}
                      placeholder="e.g. Natural Conception"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Card Bullet #3 (Optional)</label>
                    <input
                      type="text"
                      value={editFormData.bullet3}
                      onChange={(e) => setEditFormData({ ...editFormData, bullet3: e.target.value })}
                      placeholder="e.g. Great Child"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                </div>
              </div>

              {/* Category & Life Stage */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">Category</label>
                    <button
                      type="button"
                      onClick={() => {
                        const custom = prompt('Enter new category name:');
                        if (custom && custom.trim()) {
                          const trimmed = custom.trim();
                          setEditFormData({ ...editFormData, category: trimmed });
                          try {
                            const saved = JSON.parse(localStorage.getItem('astrobaby_course_categories') || '[]');
                            localStorage.setItem('astrobaby_course_categories', JSON.stringify(Array.from(new Set([...saved, trimmed]))));
                          } catch {}
                        }
                      }}
                      className="text-[11px] font-bold text-saffron-600 hover:text-saffron-700"
                    >
                      + New Category
                    </button>
                  </div>
                  <select
                    value={editFormData.category}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  >
                    {Array.from(
                      new Set([
                        'Vedic Garbh Sanskar',
                        'Prenatal Yoga & Meditation',
                        'Trimester Diet & Nutrition',
                        'Ayurvedic Doctor Guidance',
                        'Beej Sanskar / Pre-Pregnancy',
                        'Bal Sanskar / Infant Care',
                        'Conception',
                        'Pregnancy',
                        'Newborn',
                        'Postpartum',
                        'Consultations',
                        ...(typeof window !== 'undefined'
                          ? JSON.parse(localStorage.getItem('astrobaby_course_categories') || '[]')
                          : []),
                        ...(editFormData.category ? [editFormData.category] : []),
                      ])
                    ).map((cat: string) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Life Stage</label>
                  <select
                    value={editFormData.stage}
                    onChange={(e) => setEditFormData({ ...editFormData, stage: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  >
                    <option value="pregnant">Pregnant (गर्भवती)</option>
                    <option value="planning">Before Conception / Planning (गर्भाधान से पूर्व)</option>
                    <option value="conception">Conception (गर्भाधान)</option>
                    <option value="post_natal">Post-Natal / After Childbirth (प्रसवोत्तर)</option>
                    <option value="child">Child / Bal Sanskar (बाल संस्कार)</option>
                    <option value="child_0_6">Child 0–6 Years / Prodigy</option>
                    <option value="parents">Parents / Parenting</option>
                    <option value="all_stages">All Stages / Astrology</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration (Months)</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={editFormData.durationMonths}
                    onChange={(e) => setEditFormData({ ...editFormData, durationMonths: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>
              </div>

              {/* Pricing & Tagline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={editFormData.price}
                    onChange={(e) => setEditFormData({ ...editFormData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={editFormData.originalPrice}
                    onChange={(e) => setEditFormData({ ...editFormData, originalPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tagline Pill</label>
                  <input
                    type="text"
                    value={editFormData.taglinePill}
                    onChange={(e) => setEditFormData({ ...editFormData, taglinePill: e.target.value })}
                    placeholder="e.g. मैं से माँ तक की आनंदमयी यात्रा"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>
              </div>

              {/* GST & Platform Fee Breakdown */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
                <div className="text-xs font-bold text-emerald-950">Course GST &amp; Fee Breakdown (Handled per Course)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">GST (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={28}
                      value={editFormData.gstPercent}
                      onChange={(e) => setEditFormData({ ...editFormData, gstPercent: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tax Mode</label>
                    <select
                      value={editFormData.gstInclusive ? 'inclusive' : 'exclusive'}
                      onChange={(e) => setEditFormData({ ...editFormData, gstInclusive: e.target.value === 'inclusive' })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                    >
                      <option value="inclusive">GST Included in Price</option>
                      <option value="exclusive">Add GST Extra on Top</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Platform / Gateway Fee (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={editFormData.platformFee}
                      onChange={(e) => setEditFormData({ ...editFormData, platformFee: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Course Pricing Schemes & Packages (Tiers) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/70 to-purple-50/50 border border-indigo-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-indigo-950 flex items-center">
                      <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                      Dynamic Course Pricing Schemes & Packages (Tiers)
                    </span>
                    <p className="text-[11px] text-indigo-700 mt-0.5">
                      Configure custom packages for this course. These appear in the mobile app packages screen and Blinkit-grade checkout.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTier}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition inline-flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    <span>Add Package Plan</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(editFormData.tiers || []).map((tier: any, index: number) => (
                    <div
                      key={tier.id || index}
                      className="p-3.5 bg-white rounded-xl border border-indigo-100 shadow-xs space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold flex items-center justify-center">
                            {index + 1}
                          </span>
                          <span>{tier.name || `Plan Scheme #${index + 1}`}</span>
                        </span>
                        {(editFormData.tiers || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveTier(index)}
                            className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded transition inline-flex items-center"
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Package Plan Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={tier.name}
                            onChange={(e) => handleTierChange(index, 'name', e.target.value)}
                            placeholder="e.g. Beej Sanskar Starter (30 Days)"
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Badge (Optional)
                          </label>
                          <input
                            type="text"
                            value={tier.badge || ''}
                            onChange={(e) => handleTierChange(index, 'badge', e.target.value)}
                            placeholder="e.g. MOST EFFECTIVE"
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Duration Label
                          </label>
                          <input
                            type="text"
                            value={tier.duration}
                            onChange={(e) => handleTierChange(index, 'duration', e.target.value)}
                            placeholder="e.g. 30 Days Detox Routine"
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Plan Days *
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={730}
                            value={tier.durationDays || (tier.durationMonths || 1) * 30}
                            onChange={(e) => {
                              const d = Number(e.target.value) || 30;
                              const updated = [...(editFormData.tiers || [])];
                              updated[index] = {
                                ...updated[index],
                                durationDays: d,
                                durationMonths: Math.max(1, Math.round(d / 30)),
                                duration: `${d} Days`,
                              };
                              setEditFormData({ ...editFormData, tiers: updated });
                            }}
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Calculated Fee (₹) *
                          </label>
                          <input
                            type="number"
                            required
                            value={tier.calculatedPrice}
                            onChange={(e) => handleTierChange(index, 'calculatedPrice', Number(e.target.value))}
                            placeholder="3499"
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Original Fee (₹)
                          </label>
                          <input
                            type="number"
                            value={tier.originalPrice}
                            onChange={(e) => handleTierChange(index, 'originalPrice', Number(e.target.value))}
                            placeholder="9999"
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Key Plan Features (one per line)
                        </label>
                        <textarea
                          rows={2}
                          value={tier.featuresText}
                          onChange={(e) => handleTierChange(index, 'featuresText', e.target.value)}
                          placeholder="e.g. Dual partner Ayurvedic health evaluation&#10;Personalized Beej Shuddhi herbal detox guidance&#10;Ovulation & fertile window hormonal tracker"
                          className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Included Support Modules & Widget Toggles */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                <span className="text-xs font-bold text-amber-900 block">
                  Included Support Modules & Features (Enabled for this Course):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <label className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.showAudioLibrary}
                      onChange={(e) => setEditFormData({ ...editFormData, showAudioLibrary: e.target.checked })}
                      className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800">🎵 Audio Library</p>
                      <p className="text-[10px] text-slate-500">432Hz Raagas, Mantras & Samvad</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.showBrainupedia}
                      onChange={(e) => setEditFormData({ ...editFormData, showBrainupedia: e.target.checked })}
                      className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800">🧠 Brainupedia & Games</p>
                      <p className="text-[10px] text-slate-500">Cognitive quiz & puzzle sessions</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.showTools}
                      onChange={(e) => setEditFormData({ ...editFormData, showTools: e.target.checked })}
                      className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800">🩺 Interactive Tools</p>
                      <p className="text-[10px] text-slate-500">Kick counter, womb game, water tracker</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.showLiveSessions}
                      onChange={(e) => setEditFormData({ ...editFormData, showLiveSessions: e.target.checked })}
                      className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800">🔴 Live Sessions</p>
                      <p className="text-[10px] text-slate-500">Live doctor & zoom sessions</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.showThoughtOfDay}
                      onChange={(e) => setEditFormData({ ...editFormData, showThoughtOfDay: e.target.checked })}
                      className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800">💡 Thought of Day</p>
                      <p className="text-[10px] text-slate-500">Daily Vedic inspirational quote</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Course Masterclass Feature Activities (Reel 1 to 5) - Shown on next Course Preview Screen */}
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-950 flex items-center">
                      <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                      Course Preview Feature Activities (Masterclass Reel 1 to 5)
                    </span>
                    <span className="text-[10px] text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full font-bold">
                      Next Screen in Mobile App
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-700 mt-0.5">
                    These 5 activity names appear horizontally immediately after selecting this course in the app.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Feature Reel Header Pill</label>
                    <input
                      type="text"
                      value={editFormData.featureReelTitle || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, featureReelTitle: e.target.value })}
                      placeholder="e.g. Beej Sanskar Masterclass Features"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Monthly Activity Card Title</label>
                    <input
                      type="text"
                      value={editFormData.activityCardTitle || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, activityCardTitle: e.target.value })}
                      placeholder="e.g. Beej Sanskar Protocols"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Monthly Card Subtitle</label>
                    <input
                      type="text"
                      value={editFormData.activityCardSubtitle || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, activityCardSubtitle: e.target.value })}
                      placeholder="e.g. for Couples / of this Month"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                </div>

                {/* 5 Numbered Activities */}
                <div className="space-y-2.5 pt-2 border-t border-indigo-100">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-[10px] font-bold text-indigo-900 px-1">
                    <span className="sm:col-span-1 text-center">#</span>
                    <span className="sm:col-span-4">Activity Name</span>
                    <span className="sm:col-span-5">Short Description / Benefits</span>
                    <span className="sm:col-span-2">Duration</span>
                  </div>

                  {[
                    { num: 1, title: 'reel1Title', sub: 'reel1Subtitle', dur: 'reel1Duration', ph: 'e.g. 1. Beej Shuddhi Vidhi' },
                    { num: 2, title: 'reel2Title', sub: 'reel2Subtitle', dur: 'reel2Duration', ph: 'e.g. 2. Panchakarma Diet' },
                    { num: 3, title: 'reel3Title', sub: 'reel3Subtitle', dur: 'reel3Duration', ph: 'e.g. 3. Swara & Prana Yoga' },
                    { num: 4, title: 'reel4Title', sub: 'reel4Subtitle', dur: 'reel4Duration', ph: 'e.g. 4. Beej Dhyan' },
                    { num: 5, title: 'reel5Title', sub: 'reel5Subtitle', dur: 'reel5Duration', ph: 'e.g. 5. Vedic Mantra Jaap' },
                  ].map((act) => (
                    <div key={act.num} className="p-2 rounded-xl bg-white border border-slate-200/90 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <div className="sm:col-span-1 flex items-center justify-center">
                        <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-[11px] font-extrabold flex items-center justify-center">
                          {act.num}
                        </span>
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={(editFormData as any)[act.title] || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, [act.title]: e.target.value })}
                          placeholder={act.ph}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={(editFormData as any)[act.sub] || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, [act.sub]: e.target.value })}
                          placeholder="Short Description / Benefit details"
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          value={(editFormData as any)[act.dur] || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, [act.dur]: e.target.value })}
                          placeholder="e.g. 10:00 Mins"
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 hover:from-saffron-500 hover:to-amber-400 text-white shadow-md shadow-saffron-900/20 flex items-center space-x-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
            <div className="pt-4 border-t border-slate-100">
              <CourseMobilePreview
                title={editFormData.title}
                subtitle={editFormData.subtitle}
                category={editFormData.category}
                highlights={[editFormData.bullet1, editFormData.bullet2, editFormData.bullet3]}
                gstPercent={Number(editFormData.gstPercent) || 0}
                gstInclusive={Boolean(editFormData.gstInclusive)}
                platformFee={Number(editFormData.platformFee) || 0}
                tiers={editFormData.tiers || []}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
