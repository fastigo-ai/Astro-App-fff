'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Sparkles, BookOpen, Sliders, UserCheck, Layers, Plus } from 'lucide-react';
import Header from '@/components/Header';
import CourseMobilePreview from '@/components/CourseMobilePreview';
import { api } from '@/lib/api';

const DEFAULT_CATEGORIES = [
  'Vedic Garbh Sanskar',
  'Prenatal Yoga & Meditation',
  'Trimester Diet & Nutrition',
  'Ayurvedic Doctor Guidance',
  'Beej Sanskar / Pre-Pregnancy',
  'Bal Sanskar / Infant Care',
];

export default function CreateCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('astrobaby_course_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCategories(Array.from(new Set([...DEFAULT_CATEGORIES, ...parsed])));
        }
      }
    } catch {}
  }, []);

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const updated = Array.from(new Set([...categories, trimmed]));
    setCategories(updated);
    setFormData((prev) => ({ ...prev, category: trimmed }));
    setNewCategoryName('');
    setShowNewCategory(false);
    try {
      localStorage.setItem('astrobaby_course_categories', JSON.stringify(updated));
    } catch {}
  };

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    bullet1: '',
    bullet2: '',
    bullet3: '',
    overview: '',
    category: 'Vedic Garbh Sanskar',
    stage: 'pregnant',
    durationMonths: 6,
    price: 2499,
    originalPrice: 4499,
    gstPercent: 18,
    gstInclusive: true,
    platformFee: 0,
    // Mobile App Screen Dynamic Experience Config
    taglinePill: '',
    timelineMode: 'pregnancy_months',
    timelineLabel: 'Pregnancy Month',
    showMentorBanner: true,
    classTitle: '',
    mentorName: 'Prof. Vipin Joshi',
    mentorSubtitle: 'Course Masterclass',
    activityCardTitle: '',
    activityCardTitleBig: 'Activities',
    activityCardSub: 'of this Month',
    activityCardSubtitle: 'of this Month',
    featureReelTitle: '',
    reel1Title: '',
    reel1Subtitle: '',
    reel1Duration: '8:00 Mins',
    reel2Title: '',
    reel2Subtitle: '',
    reel2Duration: '15:00 Mins',
    reel3Title: '',
    reel3Subtitle: '',
    reel3Duration: '10:00 Mins',
    reel4Title: '',
    reel4Subtitle: '',
    reel4Duration: '12:00 Mins',
    reel5Title: '',
    reel5Subtitle: '',
    reel5Duration: '14:00 Mins',
    showThoughtOfDay: true,
    showLiveSessions: true,
    showBrainupedia: true,
    showAudioLibrary: true,
    showTools: true,
  });

  const [tiers, setTiers] = useState([
    {
      id: 'tier_90d',
      name: '90 Days Plan',
      durationDays: 90,
      originalPrice: 3999,
      calculatedPrice: 1999,
      featuresText: 'Daily Vedic routine & audios\nDoctor Q&A support',
    },
    {
      id: 'tier_180d',
      name: '180 Days Complete',
      durationDays: 180,
      originalPrice: 5999,
      calculatedPrice: 2999,
      featuresText: 'Full 180-day curriculum\nLive Zoom masterclasses',
    },
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim()) {
      setError('Course title is required');
      return;
    }

    try {
      setLoading(true);
      const cardHighlights = [formData.bullet1, formData.bullet2, formData.bullet3]
        .map((s) => s.trim())
        .filter(Boolean);

      await api.createCourse({
        ...formData,
        tiers: tiers.map((t) => ({
          ...t,
          duration: `${t.durationDays} Days`,
          durationMonths: Math.max(1, Math.round(t.durationDays / 30)),
          features: String(t.featuresText || '').split('\n').map((s) => s.trim()).filter(Boolean),
        })),
        cardHighlights,
      });
      router.push('/dashboard/courses');
    } catch (err: any) {
      setError(err.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Create Course & Define Duration"
        subtitle="Set up a new Garbh Sanskar curriculum, assign trimester duration, and configure pricing tiers."
        actionButton={
          <Link
            href="/dashboard/courses"
            className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Courses
          </Link>
        }
      />

      <div className="p-8 max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Title & Subtitle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Program Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Sampurna Vedic Garbh Sanskar"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Subtitle / Tagline
              </label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="e.g. Complete 9-Month Holistic Journey till Delivery"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              />
            </div>
          </div>

          {/* Photo URL & Short App Card Bullet Highlights */}
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900">
              <span className="font-bold">App Card Box Contents:</span> Keep highlight bullets short and concise (2 to 4 words each, e.g. <i>"Baby Planning"</i>, <i>"Natural Conception"</i>, <i>"Safe Delivery"</i>) so the course card boxes in the app remain clean, elegant, and readable.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://... card banner"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 whitespace-nowrap">
                  Card Bullet #1 *
                </label>
                <input
                  type="text"
                  value={formData.bullet1}
                  onChange={(e) => setFormData({ ...formData, bullet1: e.target.value })}
                  placeholder="e.g. Baby Planning"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 whitespace-nowrap">
                  Card Bullet #2 *
                </label>
                <input
                  type="text"
                  value={formData.bullet2}
                  onChange={(e) => setFormData({ ...formData, bullet2: e.target.value })}
                  placeholder="e.g. Natural Conception"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 whitespace-nowrap">
                  Card Bullet #3 (Optional)
                </label>
                <input
                  type="text"
                  value={formData.bullet3}
                  onChange={(e) => setFormData({ ...formData, bullet3: e.target.value })}
                  placeholder="e.g. Great Child"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500 text-xs font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Category & Life Stage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Category
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewCategory((prev) => !prev)}
                  className="inline-flex items-center text-[11px] font-bold text-saffron-600 hover:text-saffron-700"
                >
                  <Plus className="w-3.5 h-3.5 mr-0.5" /> {showNewCategory ? 'Cancel' : 'New Category'}
                </button>
              </div>
              {showNewCategory ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Enter new category name..."
                    className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-saffron-600 text-white hover:bg-saffron-700"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Target Stage
              </label>
              <select
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              >
                <option value="pregnant">Pregnant (गर्भवती)</option>
                <option value="planning">Preconception / Planning (गर्भाधान)</option>
                <option value="postnatal">Bal Sanskar / Postnatal (बाल संस्कार)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Duration (Months)
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={formData.durationMonths}
                onChange={(e) => setFormData({ ...formData, durationMonths: Number(e.target.value) })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              />
            </div>
          </div>

          {/* Pricing & GST Breakdown */}
          <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-900">
              Pricing, GST &amp; Multi-Day Plans
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">GST (%)</label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  value={formData.gstPercent}
                  onChange={(e) => setFormData({ ...formData, gstPercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">GST Mode</label>
                <select
                  value={formData.gstInclusive ? 'inclusive' : 'exclusive'}
                  onChange={(e) => setFormData({ ...formData, gstInclusive: e.target.value === 'inclusive' })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900"
                >
                  <option value="inclusive">GST Included in Price</option>
                  <option value="exclusive">Add GST Extra on Top</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Platform Fee (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={formData.platformFee}
                  onChange={(e) => setFormData({ ...formData, platformFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Different Day Plans for Same Course</span>
                <button
                  type="button"
                  onClick={() =>
                    setTiers([
                      ...tiers,
                      {
                        id: `tier_${Date.now()}`,
                        name: '30 Days Starter',
                        durationDays: 30,
                        originalPrice: 1999,
                        calculatedPrice: 999,
                        featuresText: 'Full 30-day access',
                      },
                    ])
                  }
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Day Plan
                </button>
              </div>
              {tiers.map((t, idx) => (
                <div key={t.id} className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-white p-3 rounded-xl border border-emerald-100">
                  <input
                    type="text"
                    value={t.name}
                    onChange={(e) => {
                      const next = [...tiers];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setTiers(next);
                    }}
                    placeholder="Plan Name"
                    className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold"
                  />
                  <input
                    type="number"
                    value={t.durationDays}
                    onChange={(e) => {
                      const next = [...tiers];
                      next[idx] = { ...next[idx], durationDays: Number(e.target.value) || 30 };
                      setTiers(next);
                    }}
                    placeholder="Days (e.g. 90)"
                    className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                  <input
                    type="number"
                    value={t.calculatedPrice}
                    onChange={(e) => {
                      const next = [...tiers];
                      next[idx] = { ...next[idx], calculatedPrice: Number(e.target.value) || 0 };
                      setTiers(next);
                    }}
                    placeholder="Sale Price ₹"
                    className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-emerald-700"
                  />
                  <input
                    type="number"
                    value={t.originalPrice}
                    onChange={(e) => {
                      const next = [...tiers];
                      next[idx] = { ...next[idx], originalPrice: Number(e.target.value) || 0 };
                      setTiers(next);
                    }}
                    placeholder="MRP ₹"
                    className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Calculated Price (₹)
              </label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Original Price (₹)
              </label>
              <input
                type="number"
                value={formData.originalPrice}
                onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              />
            </div>
          </div>

          {/* App Dynamic Screen Experience (Universal Frame Styling) */}
          <div className="p-6 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-5">
            <div className="flex items-center space-x-2.5">
              <Sliders className="w-5 h-5 text-saffron-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">App Screen Styling & Experience Config</h3>
                <p className="text-xs text-slate-600">
                  Configure how this course renders inside the mobile app course preview and dashboard frame.
                </p>
              </div>
            </div>

            {/* Tagline & Timeline Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tagline Pill (Hindi/Eng)
                </label>
                <input
                  type="text"
                  value={formData.taglinePill}
                  onChange={(e) => setFormData({ ...formData, taglinePill: e.target.value })}
                  placeholder="e.g. मैं से माँ तक की आनंदमयी यात्रा"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Timeline Mode
                </label>
                <select
                  value={formData.timelineMode}
                  onChange={(e) => {
                    const mode = e.target.value;
                    const defaultLabels: Record<string, string> = {
                      pregnancy_months: 'Pregnancy Month',
                      conception_phases: 'Conception Phase',
                      infant_months: 'Infant Age Month',
                      consultations: 'Consultation Session',
                    };
                    setFormData({
                      ...formData,
                      timelineMode: mode,
                      timelineLabel: defaultLabels[mode] || 'Program Month',
                    });
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                >
                  <option value="pregnancy_months">Pregnancy Months (Month 1-9)</option>
                  <option value="conception_phases">Conception Phases (Pre-Pregnancy)</option>
                  <option value="infant_months">Infant Age Months (0-2 Yrs)</option>
                  <option value="consultations">Consultation Sessions (Astrology / 1-on-1)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Timeline Selector Label
                </label>
                <input
                  type="text"
                  value={formData.timelineLabel}
                  onChange={(e) => setFormData({ ...formData, timelineLabel: e.target.value })}
                  placeholder="e.g. Pregnancy Month / Conception Phase"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                />
              </div>
            </div>

            {/* Mentor Banner Details */}
            <div className="pt-2 border-t border-amber-200/60">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-800">Featured Class / Mentor Banner</span>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showMentorBanner}
                    onChange={(e) => setFormData({ ...formData, showMentorBanner: e.target.checked })}
                    className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-slate-700">Show Free Class Banner</span>
                </label>
              </div>

              {formData.showMentorBanner && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Mentor Name</label>
                    <input
                      type="text"
                      value={formData.mentorName}
                      onChange={(e) => setFormData({ ...formData, mentorName: e.target.value })}
                      placeholder="e.g. Prof. Vipin Joshi"
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Free Class Title</label>
                    <input
                      type="text"
                      value={formData.classTitle}
                      onChange={(e) => setFormData({ ...formData, classTitle: e.target.value })}
                      placeholder="e.g. Miraculous Pregnancy"
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Class Subtitle</label>
                    <input
                      type="text"
                      value={formData.mentorSubtitle}
                      onChange={(e) => setFormData({ ...formData, mentorSubtitle: e.target.value })}
                      placeholder="e.g. Garbh Sanskar Class"
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Widget & Tool Toggles */}
            <div className="pt-2 border-t border-amber-200/60">
              <span className="text-xs font-bold text-slate-800 block mb-2">
                Included Support Modules & Widgets (Enabled for this Course)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showAudioLibrary}
                    onChange={(e) => setFormData({ ...formData, showAudioLibrary: e.target.checked })}
                    className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">🎵 Audio Library</p>
                    <p className="text-[10px] text-slate-500">432Hz Raagas, Mantras & Samvad</p>
                  </div>
                </label>

                <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showBrainupedia}
                    onChange={(e) => setFormData({ ...formData, showBrainupedia: e.target.checked })}
                    className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">🧠 Brainupedia & Games</p>
                    <p className="text-[10px] text-slate-500">Cognitive quiz & puzzle sessions</p>
                  </div>
                </label>

                <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showTools}
                    onChange={(e) => setFormData({ ...formData, showTools: e.target.checked })}
                    className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">🩺 Interactive Tools</p>
                    <p className="text-[10px] text-slate-500">Kick counter, womb game, water tracker</p>
                  </div>
                </label>

                <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showLiveSessions}
                    onChange={(e) => setFormData({ ...formData, showLiveSessions: e.target.checked })}
                    className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">🔴 Live Sessions</p>
                    <p className="text-[10px] text-slate-500">Live doctor & interactive zoom</p>
                  </div>
                </label>

                <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showThoughtOfDay}
                    onChange={(e) => setFormData({ ...formData, showThoughtOfDay: e.target.checked })}
                    className="rounded text-saffron-600 focus:ring-saffron-500 w-4 h-4"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">💡 Thought of Day</p>
                    <p className="text-[10px] text-slate-500">Daily inspirational Vedic quote</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Course Masterclass Feature Activities (Reel 1 to 5) */}
            <div className="pt-4 border-t border-amber-200/60 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    Course Preview Feature Activities (Masterclass Reel 1 to 5)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    These 5 activity names appear horizontally immediately after selecting this course in the mobile app.
                  </span>
                </div>
                <span className="text-[10px] text-saffron-700 bg-saffron-50 px-2 py-0.5 rounded-full font-bold border border-saffron-200">
                  Mobile Preview Reel
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Feature Reel Header Pill
                  </label>
                  <input
                    type="text"
                    value={formData.featureReelTitle}
                    onChange={(e) => setFormData({ ...formData, featureReelTitle: e.target.value })}
                    placeholder="e.g. Masterclass Key Features"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Monthly Activity Card Subtitle
                  </label>
                  <input
                    type="text"
                    value={formData.activityCardSubtitle}
                    onChange={(e) => setFormData({ ...formData, activityCardSubtitle: e.target.value })}
                    placeholder="e.g. of this Month / for Couples"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>
              </div>

              {/* 5 Activity Rows */}
              <div className="space-y-2.5 pt-2">
                {[
                  { num: 1, title: 'reel1Title', sub: 'reel1Subtitle', dur: 'reel1Duration', ph: 'Activity 1 Name (e.g. 1. Pratah Shuddhi)' },
                  { num: 2, title: 'reel2Title', sub: 'reel2Subtitle', dur: 'reel2Duration', ph: 'Activity 2 Name (e.g. 2. 432Hz Raagas)' },
                  { num: 3, title: 'reel3Title', sub: 'reel3Subtitle', dur: 'reel3Duration', ph: 'Activity 3 Name (e.g. 3. Spiritual Sutra)' },
                  { num: 4, title: 'reel4Title', sub: 'reel4Subtitle', dur: 'reel4Duration', ph: 'Activity 4 Name (e.g. 4. Soul-to-Soul Samvad)' },
                  { num: 5, title: 'reel5Title', sub: 'reel5Subtitle', dur: 'reel5Duration', ph: 'Activity 5 Name (e.g. 5. Vedic Mantra Jaap)' },
                ].map((act) => (
                  <div key={act.num} className="p-2.5 rounded-xl bg-white border border-slate-200/90 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-1 flex items-center justify-center">
                      <span className="w-6 h-6 rounded-lg bg-saffron-600 text-white text-[11px] font-extrabold flex items-center justify-center">
                        {act.num}
                      </span>
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={(formData as any)[act.title] || ''}
                        onChange={(e) => setFormData({ ...formData, [act.title]: e.target.value })}
                        placeholder={act.ph}
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={(formData as any)[act.sub] || ''}
                        onChange={(e) => setFormData({ ...formData, [act.sub]: e.target.value })}
                        placeholder="Short Description / Benefit details"
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={(formData as any)[act.dur] || ''}
                        onChange={(e) => setFormData({ ...formData, [act.dur]: e.target.value })}
                        placeholder="e.g. 10:00 Mins"
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Overview */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Detailed Overview & Vedic Methodology
            </label>
            <textarea
              rows={4}
              value={formData.overview}
              onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
              placeholder="Explain the month-wise goals, spiritual benefits, and cognitive baby milestones..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
            />
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <Link
              href="/dashboard/courses"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-saffron-600 to-amber-500 text-white shadow-md shadow-saffron-900/20 flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save & Configure Lessons'}</span>
            </button>
          </div>
        </form>

        {/* Live Mobile App Preview for Course Details & Bill Breakup */}
        <div className="mt-8">
          <CourseMobilePreview
            title={formData.title}
            subtitle={formData.subtitle}
            overview={formData.overview}
            category={formData.category}
            highlights={[formData.bullet1, formData.bullet2, formData.bullet3]}
            gstPercent={Number(formData.gstPercent) || 0}
            gstInclusive={Boolean(formData.gstInclusive)}
            platformFee={Number(formData.platformFee) || 0}
            tiers={tiers}
          />
        </div>
      </div>
    </div>
  );
}
