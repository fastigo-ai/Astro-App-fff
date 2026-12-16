'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Music,
  ShieldCheck,
  Leaf,
  Camera,
  Award,
  Users,
  HelpCircle,
  Star,
  LayoutTemplate,
  Smartphone,
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Flame,
  CheckCircle2,
  Save,
  Heart,
  GraduationCap,
  BookMarked,
  Utensils,
  Activity,
} from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';

type CmsType =
  | 'ui-config'
  | 'shlokas'
  | 'samvad'
  | 'doctor-school'
  | 'mama-guide'
  | 'recipes'
  | 'conception-poses'
  | 'faqs'
  | 'reviews'
  | 'dignitaries'
  | 'professors'
  | 'stories'
  | 'audios'
  | 'safety'
  | 'remedies'
  | 'bump-frames';

const TABS: { id: CmsType; label: string; icon: any; appLocation: string }[] = [
  { id: 'ui-config', label: 'App UI Text', icon: LayoutTemplate, appLocation: 'Home, Reviews, Support & Banners' },
  { id: 'shlokas', label: 'Shlokas & Chants', icon: Music, appLocation: 'Mood Therapy → Shlokas & Chants' },
  { id: 'samvad', label: 'Garbh Samvad', icon: Heart, appLocation: 'Garbh Sanskar → Garbh Samvad (Womb Talk)' },
  { id: 'doctor-school', label: 'Doctor School', icon: GraduationCap, appLocation: 'Power Pack → Doctor School' },
  { id: 'mama-guide', label: 'Mama Guide', icon: BookMarked, appLocation: 'Power Pack → Mama Guide' },
  { id: 'recipes', label: 'Recipes', icon: Utensils, appLocation: 'Beej Sanskar → Fertility Recipes' },
  { id: 'conception-poses', label: 'Conception Poses', icon: Activity, appLocation: 'Beej Sanskar → Conception-Helping Poses' },
  { id: 'faqs', label: 'Dynamic FAQs', icon: HelpCircle, appLocation: 'Home FAQ, Trackers & Courses' },
  { id: 'reviews', label: 'Course Reviews', icon: Star, appLocation: 'Community & Course Reviews' },
  { id: 'dignitaries', label: 'Dignitaries', icon: Award, appLocation: 'Home → Appreciated by Dignitaries' },
  { id: 'professors', label: 'Professors', icon: Users, appLocation: 'Home → All Videos of Experts' },
  { id: 'stories', label: 'Vedic Stories', icon: BookOpen, appLocation: 'Library → Vedic Stories' },
  { id: 'audios', label: 'Audio Tracks', icon: Music, appLocation: 'Library → 432Hz Audio Player' },
  { id: 'safety', label: 'Safety Guide', icon: ShieldCheck, appLocation: 'Tools → Pregnancy Safety' },
  { id: 'remedies', label: 'Dadi Ke Nuskhe', icon: Leaf, appLocation: 'Tools → Dadi Ke Nuskhe' },
  { id: 'bump-frames', label: 'Bump Frames', icon: Camera, appLocation: 'Tools → Baby Bump Photo' },
];

const FAQ_SCREENS = [
  { id: 'all', label: 'All Screens' },
  { id: 'dashboard', label: 'Home / Dashboard' },
  { id: 'kick_counter', label: 'Kick Counter' },
  { id: 'weight_tracker', label: 'Weight Tracker' },
  { id: 'pregnancy_safety', label: 'Pregnancy Safety' },
  { id: 'dadi_nuskha', label: 'Dadi Ke Nuskhe' },
  { id: 'course_garbh_sanskar', label: 'Course: Garbh Sanskar' },
  { id: 'course_parenting', label: 'Course: Parenting' },
];

const COURSE_FILTERS: { id: string; label: string; tabs: CmsType[] }[] = [
  {
    id: 'all',
    label: 'All Courses & Global',
    tabs: TABS.map((t) => t.id),
  },
  {
    id: 'garbh_sanskar',
    label: 'Garbh Sanskar',
    tabs: ['shlokas', 'samvad', 'doctor-school', 'mama-guide', 'audios', 'stories', 'safety', 'remedies', 'bump-frames', 'faqs', 'reviews'],
  },
  {
    id: 'beej_sanskar',
    label: 'Beej Sanskar / Garbhadhaan',
    tabs: ['recipes', 'conception-poses', 'audios', 'doctor-school', 'mama-guide', 'faqs', 'reviews'],
  },
  {
    id: 'parenting',
    label: 'Parenting (0–3 Yrs)',
    tabs: ['doctor-school', 'mama-guide', 'audios', 'stories', 'faqs', 'reviews'],
  },
  {
    id: 'prodigy',
    label: 'Prodigy / Bal Sanskar',
    tabs: ['doctor-school', 'mama-guide', 'audios', 'stories', 'faqs', 'reviews'],
  },
];

export default function ContentCmsPage() {
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [bannerCourseId, setBannerCourseId] = useState<string>('beej_sanskar');
  const [uploadingBannerKey, setUploadingBannerKey] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<CmsType>('ui-config');
  const [items, setItems] = useState<any[]>([]);
  const [uiConfig, setUiConfig] = useState<Record<string, any>>({
    faqSectionTitle: 'Frequently Asked Questions',
    faqSectionSubtitle: 'Everything you need to know about Garbh Sanskar & AstroBaby',
    faqSectionTitleHi: 'अक्सर पूछे जाने वाले प्रश्न',
    faqSectionSubtitleHi: 'गर्भ संस्कार व एस्ट्रोबेबी से जुड़े आपके सभी सवालों के उत्तर',
    reviewsBadgeText: 'Verified Mother Experiences',
    reviewsHeroTitle: 'Transforming lives, one miracle at a time.',
    reviewsHeroSubtitle: 'Hear from expecting mothers experiencing the magic of Garbhsanskar.',
    dignitariesHeading: 'APPRECIATED BY DIGNITARIES',
    professorsHeading: 'All Videos of',
    thoughtOfTheDay: 'A calm mother nurtures a radiant, confident soul within.',
    thoughtOfTheDayHi: 'शांत और प्रसन्न माँ अपने भीतर एक तेजस्वी और आत्मविश्वासी शिशु का निर्माण करती है।',
    promoBannerText: 'Special Vedic Maternity Offer Active',
    supportBannerTitle: 'Still have questions?',
    supportBannerSubtitle: 'Chat with our senior maternal counselor for free guidance',
    moodShlokaText: '॥ ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥',
    moodShlokaMeaning: 'May the divine light of wisdom dispel all fears, blessing both mother and womb with auspicious serenity.',
    moodShlokaMeaningHi: 'हे परमात्मा, उस प्राणस्वरूप, दुःखनाशक तेजस्वी परमात्मा को हम अंतःकरण में धारण करें, जो हमारी व शिशु की बुद्धि को सन्मार्ग पर प्रेरित करे।',
    moodAudioTitle: 'Gayatri Mantra & Shloka Chants',
    moodAudioUrlHi: '',
    moodAudioUrlEn: '',
  });
  const [faqScreenFilter, setFaqScreenFilter] = useState('all');
  const [reviewCourseFilter, setReviewCourseFilter] = useState('all');
  const [reviewStats, setReviewStats] = useState({ averageRating: 5.0, totalReviews: 0 });

  const [loading, setLoading] = useState(false);
  const [savingUi, setSavingUi] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [recipeSearch, setRecipeSearch] = useState('');
  const [recipeFeaturedOnly, setRecipeFeaturedOnly] = useState(false);
  const [recipeVisibleCount, setRecipeVisibleCount] = useState(5);

  const handleCloudinaryUpload = async (fieldKey: string, file?: File | null) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const res = await api.uploadMedia(file);
      if (res.success && res.url) {
        setForm((prev) => ({ ...prev, [fieldKey]: res.url }));
      } else {
        alert('Upload failed');
      }
    } catch (err: any) {
      alert(err.message || 'Cloudinary upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const loadData = async (type: CmsType) => {
    setLoading(true);
    try {
      if (type === 'ui-config') {
        const res = await api.getUiConfig();
        if (res.success && res.data) setUiConfig((prev) => ({ ...prev, ...res.data }));
        setItems([]);
      } else if (type === 'reviews') {
        const res = await api.getReviews(reviewCourseFilter);
        if (res.success && Array.isArray(res.data)) setItems(res.data);
        if (res.stats) setReviewStats(res.stats);
      } else {
        const res = await api.getContentList(type);
        if (res.success && Array.isArray(res.data)) {
          setItems(res.data);
        } else {
          setItems([]);
        }
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('type') as CmsType | null;
      const cid = params.get('courseId');
      if (cid && COURSE_FILTERS.some((c) => c.id === cid)) {
        setSelectedCourseFilter(cid);
      }
      if (t && TABS.some((tab) => tab.id === t)) {
        setActiveType(t);
        return;
      }
    }
    loadData(activeType);
  }, []);

  useEffect(() => {
    loadData(activeType);
  }, [activeType, reviewCourseFilter]);

  const handleSaveUiConfig = async () => {
    setSavingUi(true);
    try {
      const res = await api.updateUiConfig(uiConfig);
      if (res.success) {
        alert('App UI text updated live! Users will see these changes immediately.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update UI config');
    } finally {
      setSavingUi(false);
    }
  };

  const openModal = (item?: any) => {
    setEditingItem(item || null);
    if (activeType === 'shlokas') {
      setForm({
        title: item?.title || '',
        shlokaText: item?.shlokaText || '',
        meaningEn: item?.meaningEn || '',
        meaningHi: item?.meaningHi || '',
        duration: item?.duration || '432Hz Womb Relaxation',
        audioUrlHi: item?.audioUrlHi || '',
        audioUrlEn: item?.audioUrlEn || '',
      });
    } else if (activeType === 'samvad') {
      setForm({
        courseId: item?.courseId || 'all',
        category: item?.category || 'morning',
        categoryLabelEn: item?.categoryLabelEn || '',
        categoryLabelHi: item?.categoryLabelHi || '',
        titleEn: item?.titleEn || '',
        titleHi: item?.titleHi || '',
        sanskritVerse: item?.sanskritVerse || '',
        guideEn: item?.guideEn || '',
        guideHi: item?.guideHi || '',
        scriptEn: item?.scriptEn || '',
        scriptHi: item?.scriptHi || '',
        audioUrlHi: item?.audioUrlHi || '',
        audioUrlEn: item?.audioUrlEn || '',
      });
    } else if (activeType === 'doctor-school') {
      setForm({
        courseId: item?.courseId || 'garbh_sanskar',
        category: item?.category || 'nutrition',
        categoryLabelEn: item?.categoryLabelEn || '',
        categoryLabelHi: item?.categoryLabelHi || '',
        titleEn: item?.titleEn || '',
        titleHi: item?.titleHi || '',
        doctorName: item?.doctorName || '',
        doctorRole: item?.doctorRole || '',
        duration: item?.duration || '10 min clinical lesson',
        summaryEn: item?.summaryEn || '',
        summaryHi: item?.summaryHi || '',
        keyTakeawaysEn: item?.keyTakeawaysEn || '',
        keyTakeawaysHi: item?.keyTakeawaysHi || '',
        videoUrl: item?.videoUrl || '',
        audioUrl: item?.audioUrl || '',
        thumbnailUrl: item?.thumbnailUrl || '',
      });
    } else if (activeType === 'mama-guide') {
      setForm({
        courseId: item?.courseId || (selectedCourseFilter !== 'all' ? selectedCourseFilter : 'garbh_sanskar'),
        category: item?.category || 'checklist',
        categoryLabelEn: item?.categoryLabelEn || '',
        categoryLabelHi: item?.categoryLabelHi || '',
        titleEn: item?.titleEn || '',
        titleHi: item?.titleHi || '',
        subtitleEn: item?.subtitleEn || '',
        subtitleHi: item?.subtitleHi || '',
        badgeText: item?.badgeText || 'Essential',
        contentEn: item?.contentEn || '',
        contentHi: item?.contentHi || '',
        checklistEn: item?.checklistEn || '',
        checklistHi: item?.checklistHi || '',
      });
    } else if (activeType === 'recipes') {
      setForm({
        courseId: item?.courseId || (selectedCourseFilter !== 'all' ? selectedCourseFilter : 'beej_sanskar'),
        category: item?.category || 'hormonal',
        categoryLabelEn: item?.categoryLabelEn || '',
        categoryLabelHi: item?.categoryLabelHi || '',
        titleEn: item?.titleEn || '',
        titleHi: item?.titleHi || '',
        prepTime: item?.prepTime || '10 mins',
        dayNumber: item?.dayNumber ?? '',
        isFeatured: Boolean(item?.isFeatured),
        benefitEn: item?.benefitEn || '',
        benefitHi: item?.benefitHi || '',
        ingredientsEn: item?.ingredientsEn || '',
        ingredientsHi: item?.ingredientsHi || '',
        stepsEn: item?.stepsEn || '',
        stepsHi: item?.stepsHi || '',
        photoUrl: item?.photoUrl || '',
      });
    } else if (activeType === 'conception-poses') {
      setForm({
        courseId: item?.courseId || (selectedCourseFilter !== 'all' ? selectedCourseFilter : 'beej_sanskar'),
        category: item?.category || 'pelvic',
        categoryLabelEn: item?.categoryLabelEn || '',
        categoryLabelHi: item?.categoryLabelHi || '',
        titleEn: item?.titleEn || '',
        titleHi: item?.titleHi || '',
        duration: item?.duration || '5 mins',
        bestPhaseEn: item?.bestPhaseEn || 'Follicular & Ovulation Phase',
        bestPhaseHi: item?.bestPhaseHi || '',
        benefitEn: item?.benefitEn || '',
        benefitHi: item?.benefitHi || '',
        stepsEn: item?.stepsEn || '',
        stepsHi: item?.stepsHi || '',
        precautionsEn: item?.precautionsEn || '',
        precautionsHi: item?.precautionsHi || '',
        photoUrl: item?.photoUrl || '',
        videoUrl: item?.videoUrl || '',
      });
    } else if (activeType === 'faqs') {
      setForm({
        screen: item?.screen || (faqScreenFilter !== 'all' ? faqScreenFilter : 'dashboard'),
        question: item?.question || '',
        answer: item?.answer || '',
        questionHi: item?.questionHi || '',
        answerHi: item?.answerHi || '',
        askCount: item?.askCount ? String(item.askCount) : '1',
        order: item?.order ? String(item.order) : '1',
        status: item?.status || 'published',
      });
    } else if (activeType === 'stories') {
      setForm({
        title: item?.title || '',
        titleHi: item?.titleHi || '',
        category: item?.category || 'krishna',
        readTime: item?.readTime || '4 min read',
        imageUrl: item?.imageUrl || '',
        shortDesc: item?.shortDesc || '',
        fullStory: item?.fullStory || '',
        sanskarMoral: item?.sanskarMoral || '',
      });
    } else if (activeType === 'audios') {
      setForm({
        programId: item?.programId || (selectedCourseFilter !== 'all' ? selectedCourseFilter : 'garbh_sanskar'),
        title: item?.title || '',
        titleHi: item?.titleHi || '',
        category: item?.category || 'raagas',
        duration: item?.duration || '12 mins',
        frequency: item?.frequency || '432Hz Healing Frequency',
        audioUrl: item?.audioUrl || '',
        imageUrl: item?.imageUrl || '',
        shortDesc: item?.shortDesc || '',
      });
    } else if (activeType === 'safety') {
      setForm({
        name: item?.name || '',
        hindiName: item?.hindiName || '',
        category: item?.category || 'food',
        status: item?.status || 'safe',
        trimesterNote: item?.trimesterNote || '',
        explanation: item?.explanation || '',
        ayurvedicView: item?.ayurvedicView || '',
      });
    } else if (activeType === 'bump-frames') {
      setForm({
        name: item?.name || '',
        week: item?.week ? String(item.week) : '',
        emoji: item?.emoji || '🌸',
        sizeLabel: item?.sizeLabel || '',
        accentColor: item?.accentColor || '#EC4899',
        bgTint: item?.bgTint || '#FDF2F8',
        borderColor: item?.borderColor || '#F472B6',
        borderRadius: item?.borderRadius ? String(item.borderRadius) : '18',
        bgImageUrl: item?.bgImageUrl || '',
      });
    } else if (activeType === 'dignitaries') {
      setForm({
        title: item?.title || '',
        name: item?.name || '',
        photoUrl: item?.photoUrl || '',
        bgColor: item?.bgColor || '#F0FBFC',
      });
    } else if (activeType === 'professors') {
      setForm({
        name: item?.name || '',
        role: item?.role || '',
        highlights: Array.isArray(item?.highlights) ? item.highlights.join('\n') : '',
        photoUrl: item?.photoUrl || '',
        videoUrl: item?.videoUrl || '',
      });
    } else {
      setForm({
        title: item?.title || '',
        hindiTitle: item?.hindiTitle || '',
        category: item?.category || 'nausea',
        symptom: item?.symptom || '',
        ingredients: Array.isArray(item?.ingredients) ? item.ingredients.join(', ') : '',
        dosage: item?.dosage || '',
        precautions: item?.precautions || '',
      });
    }
    setSelectedFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeType === 'ui-config' || activeType === 'reviews') return;
    setSaving(true);
    try {
      let payload: Record<string, any> = { ...form };
      if (activeType === 'faqs') {
        payload.askCount = Number(form.askCount) || 1;
        payload.order = Number(form.order) || 1;
        payload.category = form.screen || 'dashboard';
      } else if (activeType === 'stories') {
        payload.categoryLabel = (form.category || 'krishna').toUpperCase();
        payload.imageUrl =
          editingItem?.imageUrl ||
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=500&auto=format&fit=crop&q=80';
      } else if (activeType === 'audios') {
        payload.categoryLabel = (form.category || 'raagas').toUpperCase();
        payload.imageUrl =
          editingItem?.imageUrl ||
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80';
      } else if (activeType === 'bump-frames') {
        payload.week = form.week ? Number(form.week) : undefined;
        payload.borderRadius = form.borderRadius ? Number(form.borderRadius) : 18;
      } else if (activeType === 'remedies') {
        payload.ingredients = String(form.ingredients || '')
          .split(',')
          .map((s: string) => s.trim())
          .filter(Boolean);
        payload.preparation = editingItem?.preparation || [
          'Follow traditional Ayurvedic preparation steps carefully.',
        ];
      }

      if (activeType === 'dignitaries' || activeType === 'professors') {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (selectedFile) fd.append('photo', selectedFile);
        await api.saveContentFormData(activeType, fd, editingItem?.id);
        setModalOpen(false);
        await loadData(activeType);
        setSaving(false);
        return;
      }

      if (editingItem?.id) {
        await api.updateContentItem(activeType, editingItem.id, payload);
      } else {
        await api.createContentItem(activeType, payload);
      }
      setModalOpen(false);
      await loadData(activeType);
    } catch (err: any) {
      alert(err.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    try {
      if (activeType === 'reviews') {
        await api.deleteReview(id);
      } else if (activeType !== 'ui-config') {
        await api.deleteContentItem(activeType, id);
      }
      await loadData(activeType);
    } catch (err: any) {
      alert(err.message || 'Failed to delete item');
    }
  };

  const handleToggleFeaturedRecipe = async (item: any) => {
    try {
      await api.updateContentItem('recipes', item.id, { isFeatured: !item.isFeatured });
      await loadData('recipes');
    } catch (err: any) {
      alert(err.message || 'Failed to update featured status');
    }
  };

  const activeCourseMeta = COURSE_FILTERS.find((c) => c.id === selectedCourseFilter) || COURSE_FILTERS[0];
  const visibleTabs = TABS.filter((t) => activeCourseMeta.tabs.includes(t.id));

  const displayedItems = items.filter((i) => {
    if (activeType === 'faqs' && faqScreenFilter !== 'all') {
      if ((i.screen || 'dashboard') !== faqScreenFilter) return false;
    }
    if (activeType === 'recipes') {
      if (recipeFeaturedOnly && !i.isFeatured) return false;
      const q = recipeSearch.trim().toLowerCase();
      if (q) {
        const match =
          String(i.titleEn || '').toLowerCase().includes(q) ||
          String(i.titleHi || '').toLowerCase().includes(q) ||
          String(i.categoryLabelEn || '').toLowerCase().includes(q) ||
          String(i.ingredientsEn || '').toLowerCase().includes(q);
        if (!match) return false;
      }
    }
    if (selectedCourseFilter !== 'all') {
      const itemCourse = i.courseId || i.programId;
      if (itemCourse && itemCourse !== 'all') {
        if (selectedCourseFilter === 'garbh_sanskar') {
          return itemCourse.startsWith('garbh_sanskar');
        }
        if (selectedCourseFilter === 'beej_sanskar') {
          return itemCourse.includes('beej') || itemCourse.includes('garbhd');
        }
        return itemCourse === selectedCourseFilter;
      }
    }
    return true;
  });

  const activeTabMeta = TABS.find((t) => t.id === activeType)!;

  return (
    <div className="flex-1 pb-16">
      <Header
        title="Unified App Content & Live UI Studio"
        subtitle="Update every section's text, FAQs, reviews, and media from one place with a live mobile preview."
        actionButton={
          activeType === 'ui-config' ? (
            <button
              onClick={handleSaveUiConfig}
              disabled={savingUi}
              className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 text-white shadow-md hover:opacity-95 transition disabled:opacity-60"
            >
              <Save className="w-4 h-4 mr-1.5" /> {savingUi ? 'Publishing...' : 'Publish UI Text Live'}
            </button>
          ) : activeType !== 'reviews' ? (
            <button
              onClick={() => openModal()}
              className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 text-white shadow-md hover:opacity-95 transition"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add New Item
            </button>
          ) : null
        }
      />

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Course Categorization Bar */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider px-2">
            Course Filter:
          </span>
          {COURSE_FILTERS.map((cf) => {
            const isSel = selectedCourseFilter === cf.id;
            return (
              <button
                key={cf.id}
                onClick={() => {
                  setSelectedCourseFilter(cf.id);
                  if (!cf.tabs.includes(activeType)) {
                    setActiveType(cf.tabs[0]);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  isSel
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cf.label}
              </button>
            );
          })}
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveType(tab.id)}
                className={`inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  active ? 'bg-saffron-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 mr-1.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Main Split Layout: Editor (Left) + Live Mobile App Demo (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Content / UI Editor */}
          <div className="lg:col-span-7 space-y-4">
            {activeType === 'ui-config' ? (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Global App UI Text & Sections</h2>
                    <p className="text-xs text-slate-500">
                      Edit any heading or message below and watch the live mobile demo update on the right.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">FAQ Section Title (EN)</label>
                    <input
                      type="text"
                      value={uiConfig.faqSectionTitle || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, faqSectionTitle: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">FAQ Section Subtitle (EN)</label>
                    <input
                      type="text"
                      value={uiConfig.faqSectionSubtitle || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, faqSectionSubtitle: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Dignitaries Heading</label>
                    <input
                      type="text"
                      value={uiConfig.dignitariesHeading || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, dignitariesHeading: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Professors Heading</label>
                    <input
                      type="text"
                      value={uiConfig.professorsHeading || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, professorsHeading: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Reviews Badge Text</label>
                    <input
                      type="text"
                      value={uiConfig.reviewsBadgeText || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, reviewsBadgeText: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Promo Banner Text</label>
                    <input
                      type="text"
                      value={uiConfig.promoBannerText || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, promoBannerText: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Thought of the Day (EN)</label>
                    <textarea
                      rows={2}
                      value={uiConfig.thoughtOfTheDay || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, thoughtOfTheDay: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Support Banner Title</label>
                    <input
                      type="text"
                      value={uiConfig.supportBannerTitle || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, supportBannerTitle: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Support Banner Subtitle</label>
                    <input
                      type="text"
                      value={uiConfig.supportBannerSubtitle || ''}
                      onChange={(e) => setUiConfig({ ...uiConfig, supportBannerSubtitle: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Course Audio & Library Home Banners */}
                <div className="pt-6 border-t border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">Course Audio &amp; Library Home Banners</h3>
                      <p className="text-xs text-slate-500">
                        Upload the left-side banner photos and customize the titles/subtitles shown on the Home Dashboard for each course.
                      </p>
                    </div>
                    <select
                      value={bannerCourseId}
                      onChange={(e) => setBannerCourseId(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                    >
                      {COURSE_FILTERS.filter((c) => c.id !== 'all').map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(() => {
                    const allBanners = uiConfig.courseBanners || {};
                    const cur = allBanners[bannerCourseId] || {};
                    const setCur = (patch: Record<string, string>) =>
                      setUiConfig({
                        ...uiConfig,
                        courseBanners: {
                          ...allBanners,
                          [bannerCourseId]: { ...cur, ...patch },
                        },
                      });
                    const uploadBannerPhoto = async (field: 'audioImageUrl' | 'libraryImageUrl', file: File) => {
                      setUploadingBannerKey(field);
                      try {
                        const res = await api.uploadMedia(file);
                        if (res?.url) setCur({ [field]: res.url });
                      } catch (err: any) {
                        alert(err?.message || 'Failed to upload banner photo');
                      } finally {
                        setUploadingBannerKey(null);
                      }
                    };
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200 space-y-2.5">
                          <div className="text-xs font-extrabold text-purple-950">Audio Banner (Top Card)</div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Audio Banner Image URL"
                              value={cur.audioImageUrl || ''}
                              onChange={(e) => setCur({ audioImageUrl: e.target.value })}
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                            />
                            <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-purple-700 text-white text-xs font-bold shrink-0">
                              {uploadingBannerKey === 'audioImageUrl' ? '...' : 'Upload'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) uploadBannerPhoto('audioImageUrl', f);
                                }}
                              />
                            </label>
                          </div>
                          <input
                            type="text"
                            placeholder="Course Label (e.g. Beej Sanskar)"
                            value={cur.audioSub || ''}
                            onChange={(e) => setCur({ audioSub: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Banner Title (e.g. Dhyan & Audio)"
                            value={cur.audioTitle || ''}
                            onChange={(e) => setCur({ audioTitle: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Tap Prompt (e.g. Tap to listen to Beej mantras...)"
                            value={cur.audioTap || ''}
                            onChange={(e) => setCur({ audioTap: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>

                        <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-2.5">
                          <div className="text-xs font-extrabold text-amber-950">Library Banner (Bottom Card)</div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Library Banner Image URL"
                              value={cur.libraryImageUrl || ''}
                              onChange={(e) => setCur({ libraryImageUrl: e.target.value })}
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                            />
                            <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold shrink-0">
                              {uploadingBannerKey === 'libraryImageUrl' ? '...' : 'Upload'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) uploadBannerPhoto('libraryImageUrl', f);
                                }}
                              />
                            </label>
                          </div>
                          <input
                            type="text"
                            placeholder="Banner Title (e.g. Detox Protocols)"
                            value={cur.libTitle || ''}
                            onChange={(e) => setCur({ libTitle: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Tap Prompt (e.g. Tap to read Ayurvedic detox guides...)"
                            value={cur.libTap || ''}
                            onChange={(e) => setCur({ libTap: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {/* Filter Bar for FAQs & Reviews */}
                {activeType === 'faqs' && (
                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-2 items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {FAQ_SCREENS.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setFaqScreenFilter(s.id)}
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            faqScreenFilter === s.id
                              ? 'bg-rose-600 text-white'
                              : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeType === 'reviews' && (
                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {['all', 'garbh_sanskar', 'parenting', 'beej_sanskar', 'prodigy', 'bal_sanskar'].map((c) => (
                        <button
                          key={c}
                          onClick={() => setReviewCourseFilter(c)}
                          className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                            reviewCourseFilter === c
                              ? 'bg-amber-500 text-white'
                              : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          {c.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                    <div className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                      ⭐ {reviewStats.averageRating} Avg • {reviewStats.totalReviews} Reviews
                    </div>
                  </div>
                )}

                {activeType === 'recipes' && (
                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                    <input
                      type="text"
                      value={recipeSearch}
                      onChange={(e) => {
                        setRecipeSearch(e.target.value);
                        setRecipeVisibleCount(5);
                      }}
                      placeholder="Search recipes by name, category, or ingredients..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                    />
                    <button
                      onClick={() => {
                        setRecipeFeaturedOnly((prev) => !prev);
                        setRecipeVisibleCount(5);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                        recipeFeaturedOnly
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-amber-50'
                      }`}
                    >
                      ★ {recipeFeaturedOnly ? 'Showing Featured Only' : 'Featured Only'}
                    </button>
                  </div>
                )}

                {loading ? (
                  <div className="p-10 text-center text-slate-500 text-sm">Loading content...</div>
                ) : displayedItems.length === 0 ? (
                  <div className="p-10 text-center text-slate-500 text-sm">No items found for this filter.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                          <th className="py-3 px-4">Title / Question</th>
                          <th className="py-3 px-4">{activeType === 'faqs' ? 'Screen & Popularity' : 'Category / Course'}</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {(activeType === 'recipes' ? displayedItems.slice(0, recipeVisibleCount) : displayedItems).map((item) => (
                          <tr key={item.id || item._id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 max-w-xs">
                              <div className="font-semibold text-slate-900 truncate flex items-center gap-1.5">
                                {activeType === 'recipes' && item.isFeatured && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold shrink-0">
                                    ★ FEATURED
                                  </span>
                                )}
                                <span className="truncate">{item.question || item.title || item.titleEn || item.name}</span>
                              </div>
                              <div className="text-xs text-slate-500 truncate">
                                {item.answer || item.text || item.shortDesc || item.scriptEn || item.summaryEn || item.contentEn || item.trimesterNote || item.symptom || item.role || ''}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              {activeType === 'faqs' ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                                    {item.screen || 'dashboard'}
                                  </span>
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">
                                    <Flame className="w-3 h-3 mr-0.5" /> {item.askCount || 0} asks
                                  </span>
                                  {item.status === 'pending' && (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                                      User Question (Needs Answer)
                                    </span>
                                  )}
                                </div>
                              ) : activeType === 'reviews' ? (
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">
                                    ⭐ {item.rating}.0
                                  </span>
                                  <span className="text-xs text-slate-500">{item.programId || 'General'}</span>
                                </div>
                              ) : (
                                <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                  {item.categoryLabel || item.categoryLabelEn || item.category || item.role || item.title || 'Item'}
                                  {(item.programId || item.courseId) && (item.programId || item.courseId) !== 'all'
                                    ? ` • ${item.programId || item.courseId}`
                                    : ''}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                              {activeType === 'recipes' && (
                                <button
                                  onClick={() => handleToggleFeaturedRecipe(item)}
                                  className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                    item.isFeatured
                                      ? 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200'
                                      : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50'
                                  }`}
                                >
                                  <Star className="w-3.5 h-3.5 mr-1" />
                                  {item.isFeatured ? 'Featured' : 'Make Featured'}
                                </button>
                              )}
                              {activeType !== 'reviews' && (
                                <button
                                  onClick={() => openModal(item)}
                                  className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                                >
                                  <Pencil className="w-3.5 h-3.5 mr-1" />
                                  {item.status === 'pending' ? 'Answer & Publish' : 'Edit'}
                                </button>
                              )}
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700"
                              >
                                <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {activeType === 'recipes' && displayedItems.length > recipeVisibleCount && (
                      <div className="p-4 border-t border-slate-100 text-center bg-slate-50">
                        <button
                          onClick={() => setRecipeVisibleCount((c) => c + 5)}
                          className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition"
                        >
                          Load More Recipes ({displayedItems.length - recipeVisibleCount} remaining)
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Live Mobile App Demo Preview */}
          <div className="lg:col-span-5 sticky top-6">
            <div className="bg-slate-900 rounded-[36px] p-3.5 shadow-2xl border-4 border-slate-800 max-w-sm mx-auto">
              <div className="bg-white rounded-[28px] overflow-hidden min-h-[540px] flex flex-col">
                {/* Phone Status & Live Demo Location Banner */}
                <div className="bg-gradient-to-r from-rose-600 to-amber-500 px-4 py-2.5 text-white flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>LIVE USER APP DEMO</span>
                  </div>
                  <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-semibold">
                    {activeTabMeta.appLocation}
                  </span>
                </div>

                {/* Live Rendered App Section Preview */}
                <div className="p-4 space-y-4 bg-[#FAF9F6] flex-1 overflow-y-auto max-h-[500px]">
                  {(activeType === 'ui-config' || activeType === 'faqs') && (
                    <div className="space-y-3">
                      {activeType === 'ui-config' && (
                        <>
                          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <div className="text-[10px] font-bold text-amber-700 uppercase">Thought of the Day</div>
                            <p className="text-xs text-slate-800 mt-1 font-medium">
                              ✨ {uiConfig.thoughtOfTheDay}
                            </p>
                          </div>
                          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
                            <div className="text-xs font-bold text-rose-900">{uiConfig.supportBannerTitle}</div>
                            <div className="text-[11px] text-rose-700">{uiConfig.supportBannerSubtitle}</div>
                          </div>
                        </>
                      )}

                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {uiConfig.faqSectionTitle || 'Frequently Asked Questions'}
                        </h3>
                        <p className="text-[11px] text-slate-500 mb-2.5">
                          {uiConfig.faqSectionSubtitle}
                        </p>
                        <div className="space-y-2">
                          {(activeType === 'faqs' ? displayedItems.slice(0, 4) : [
                            { question: 'What is Garbh Sanskar and when should I start?', answer: 'Ancient Vedic science of nurturing baby inside the womb.', askCount: 120 },
                            { question: "How do daily Vedic activities boost baby's IQ?", answer: '432Hz mantras & calm breathing nurture neural growth.', askCount: 95 },
                          ]).map((f: any, idx: number) => (
                            <div key={idx} className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-bold text-slate-900">{f.question}</span>
                                <span className="text-[10px] font-bold text-amber-600 shrink-0">🔥 {f.askCount || 1}</span>
                              </div>
                              {idx === 0 && f.answer && (
                                <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">{f.answer}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeType === 'reviews' && (
                    <div className="space-y-3">
                      <div className="text-center bg-pink-50 rounded-xl p-3 border border-pink-100">
                        <span className="text-[11px] font-bold text-pink-600">{uiConfig.reviewsBadgeText}</span>
                        <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                          ⭐ {reviewStats.averageRating} ({reviewStats.totalReviews} Reviews)
                        </div>
                      </div>
                      {displayedItems.slice(0, 4).map((r: any, i: number) => (
                        <div key={i} className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-900">{r.name}</span>
                            <span className="text-amber-500">⭐ {r.rating}.0</span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-1">"{r.text}"</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeType === 'dignitaries' && (
                    <div className="space-y-2.5">
                      <div className="text-center text-[11px] font-extrabold tracking-widest text-slate-500">
                        {uiConfig.dignitariesHeading}
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        {displayedItems.slice(0, 4).map((d: any, i: number) => (
                          <div key={i} className="rounded-xl p-2.5 border border-slate-200 text-center" style={{ backgroundColor: d.bgColor || '#F0FBFC' }}>
                            <div className="text-[11px] font-bold text-slate-800">{d.title}</div>
                            <div className="my-2 h-14 rounded-lg bg-white/70 flex items-center justify-center text-[10px] text-slate-400">
                              {d.photoUrl ? 'Photo Ready' : 'Photo'}
                            </div>
                            <div className="bg-white rounded-full py-1 px-2 text-[10px] font-bold text-rose-700 shadow-sm truncate">
                              {d.name}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeType !== 'ui-config' && activeType !== 'faqs' && activeType !== 'reviews' && activeType !== 'dignitaries' && (
                    <div className="space-y-2.5">
                      <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Showing {displayedItems.length} live items in {activeTabMeta.appLocation}
                      </div>
                      {displayedItems.slice(0, 4).map((it: any, i: number) => (
                        <div key={i} className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
                          <div className="text-xs font-bold text-slate-900">{it.title || it.titleEn || it.name}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {it.shortDesc || it.scriptEn || it.summaryEn || it.contentEn || it.explanation || it.symptom || it.role || it.sizeLabel || ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="font-bold text-slate-900">
                {editingItem ? 'Edit' : 'Add'} {TABS.find((t) => t.id === activeType)?.label}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {(activeType === 'dignitaries' || activeType === 'professors') && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    Upload Photo (or paste URL below)
                  </label>
                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer text-xs font-semibold text-slate-700">
                    <Upload className="w-4 h-4 text-saffron-600" />
                    <span>{selectedFile ? selectedFile.name : 'Choose photo from computer...'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              )}
              {Object.entries(form).map(([key, val]) => {
                const isPhotoField = key === 'photoUrl' || key === 'imageUrl' || key === 'bgImageUrl' || key === 'thumbnailUrl';
                const isAudioField = key === 'audioUrl' || key === 'audioUrlHi' || key === 'audioUrlEn';
                const isVideoField = key === 'videoUrl';
                const acceptType = isPhotoField ? 'image/*' : isAudioField ? 'audio/*' : isVideoField ? 'video/*' : '';

                return (
                  <div key={key}>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">{key}</label>
                    {acceptType && (
                      <div className="mb-2 flex items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-amber-400 bg-amber-50 hover:bg-amber-100 cursor-pointer text-xs font-bold text-amber-800">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingField === key
                              ? 'Uploading to Cloudinary...'
                              : isPhotoField
                              ? 'Upload Photo (Cloudinary)'
                              : isAudioField
                              ? 'Upload Audio (Cloudinary)'
                              : 'Upload Video (Cloudinary)'}
                          </span>
                          <input
                            type="file"
                            accept={acceptType}
                            className="hidden"
                            disabled={uploadingField === key}
                            onChange={(e) => handleCloudinaryUpload(key, e.target.files?.[0])}
                          />
                        </label>
                        {val && isPhotoField && (
                          <img src={val} alt="preview" className="w-9 h-9 rounded-lg object-cover border border-slate-200" />
                        )}
                      </div>
                    )}
                    {(key === 'courseId' || key === 'programId') && (activeType === 'samvad' || activeType === 'doctor-school' || activeType === 'mama-guide' || activeType === 'audios' || activeType === 'recipes' || activeType === 'conception-poses') ? (
                      <select
                        value={val}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                      >
                        <option value="all">All Courses (Universal)</option>
                        <option value="garbh_sanskar">Garbh Sanskar</option>
                        <option value="garbh_sanskar_essential">Garbhankur (Essential)</option>
                        <option value="garbh_sanskar_premium">Garbhprabha (Premium)</option>
                        <option value="garbh_sanskar_elite">Garbhdivyam (Elite)</option>
                        <option value="parenting">Parenting (0-3 Yrs)</option>
                        <option value="beej_sanskar">Beej Sanskar</option>
                        <option value="garbhdhaan_sanskar">Garbhadhaan Sanskar</option>
                        <option value="prodigy">Prodigy Program</option>
                        <option value="post_natal">Post Natal</option>
                        <option value="bal_sanskar">Bal Sanskar</option>
                      </select>
                    ) : key === 'category' && activeType === 'audios' ? (
                      <select
                        value={val}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                      >
                        <option value="raagas">432Hz Raagas (Vedic Music)</option>
                        <option value="mantras">Vedic Mantras</option>
                        <option value="lullabies">Womb Lullabies</option>
                        <option value="brain">Brain Boost</option>
                        <option value="sleep">Sleep & Rest</option>
                      </select>
                    ) : key === 'isFeatured' ? (
                      <label className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-amber-200 bg-amber-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                          className="w-4 h-4 accent-amber-600"
                        />
                        <span className="text-sm font-bold text-amber-900">
                          ★ Mark as Featured Recipe (Shown at top of Beej Sanskar)
                        </span>
                      </label>
                    ) : key === 'screen' ? (
                      <select
                        value={val}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                      >
                        {FAQ_SCREENS.filter((s) => s.id !== 'all').map((s) => (
                          <option key={s.id} value={s.id}>{s.label}</option>
                        ))}
                      </select>
                    ) : key === 'status' && activeType === 'faqs' ? (
                      <select
                        value={val}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                      >
                        <option value="published">Published (Visible in App)</option>
                        <option value="pending">Pending Review</option>
                      </select>
                    ) : key === 'fullStory' || key === 'explanation' || key === 'shortDesc' || key === 'highlights' || key === 'answer' || key === 'answerHi' || key === 'shlokaText' || key === 'meaningEn' || key === 'meaningHi' || key === 'guideEn' || key === 'guideHi' || key === 'scriptEn' || key === 'scriptHi' || key === 'summaryEn' || key === 'summaryHi' || key === 'keyTakeawaysEn' || key === 'keyTakeawaysHi' || key === 'contentEn' || key === 'contentHi' || key === 'checklistEn' || key === 'checklistHi' || key === 'benefitEn' || key === 'benefitHi' || key === 'ingredientsEn' || key === 'ingredientsHi' || key === 'stepsEn' || key === 'stepsHi' || key === 'precautionsEn' || key === 'precautionsHi' ? (
                      <textarea
                        rows={3}
                        value={val}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    ) : (
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    )}
                  </div>
                );
              })}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-saffron-600 hover:bg-saffron-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save & Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
