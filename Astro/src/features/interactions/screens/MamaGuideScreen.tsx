import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ArrowLeft,
  BookMarked,
  CheckSquare,
  Square,
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

export interface MamaGuideItem {
  id: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  badgeText?: string;
  contentEn: string;
  contentHi: string;
  checklistEn?: string;
  checklistHi?: string;
}

const CHECK_STORAGE_KEY = '@astrobaby_mama_guide_checks';

const COURSE_LABELS: Record<string, { en: string; hi: string }> = {
  garbh_sanskar: { en: 'Garbh Sanskar', hi: 'गर्भ संस्कार' },
  garbh_sanskar_essential: { en: 'Garbhankur (Essential)', hi: 'गर्भांकुर' },
  garbh_sanskar_premium: { en: 'Garbhprabha (Premium)', hi: 'गर्भप्रभा' },
  garbh_sanskar_elite: { en: 'Garbhdivyam (Elite)', hi: 'गर्भदिव्यम' },
  parenting_0_3: { en: 'Parenting (0–3 Yrs)', hi: 'पैरेंटिंग (0–3 वर्ष)' },
  beej_sanskar: { en: 'Beej Sanskar', hi: 'बीज संस्कार' },
  prodigy: { en: 'Prodigy Program', hi: 'प्रॉडिजी प्रोग्राम' },
  bal_sanskar: { en: 'Bal Sanskar', hi: 'बाल संस्कार' },
};

export const MamaGuideScreen = () => {
  const navigation = useNavigation();
  const { i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const [useHindi, setUseHindi] = useState(i18n.language === 'hi');
  const [guides, setGuides] = useState<MamaGuideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  const activeCourseId = user?.selected_module || 'garbh_sanskar';
  const courseBadge = COURSE_LABELS[activeCourseId] || {
    en: activeCourseId.replace(/_/g, ' '),
    hi: activeCourseId.replace(/_/g, ' '),
  };

  useEffect(() => {
    AsyncStorage.getItem(CHECK_STORAGE_KEY)
      .then((raw) => {
        if (raw) setCheckedMap(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/api/v1/content/mama-guide', {
        params: activeCourseId ? { courseId: activeCourseId } : undefined,
      })
      .then((res) => {
        const list = res?.data?.data;
        if (active && Array.isArray(list)) {
          setGuides(list);
          if (list.length > 0) {
            setExpandedId(list[0].id);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCourseId]);

  const toggleCheck = async (key: string) => {
    const next = { ...checkedMap, [key]: !checkedMap[key] };
    setCheckedMap(next);
    try {
      await AsyncStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; en: string; hi: string }>();
    guides.forEach((g) => {
      if (!map.has(g.category)) {
        map.set(g.category, {
          id: g.category,
          en: g.categoryLabelEn || g.category,
          hi: g.categoryLabelHi || g.categoryLabelEn || g.category,
        });
      }
    });
    return [{ id: 'all', en: 'All Guides', hi: 'सभी गाइड' }, ...Array.from(map.values())];
  }, [guides]);

  const filteredGuides = useMemo(() => {
    return guides.filter((g) => {
      const catOk = selectedCategory === 'all' || g.category === selectedCategory;
      if (!catOk) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        (g.titleEn || '').toLowerCase().includes(q) ||
        (g.titleHi || '').toLowerCase().includes(q) ||
        (g.contentEn || '').toLowerCase().includes(q) ||
        (g.contentHi || '').toLowerCase().includes(q)
      );
    });
  }, [guides, selectedCategory, searchQuery]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={22} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {useHindi ? 'मामा गाइड' : 'Mama Guide'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? `${courseBadge.hi} • व्यावहारिक पुस्तिका` : `${courseBadge.en} • Practical Handbook`}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.langBtn}
          onPress={() => setUseHindi((prev) => !prev)}
        >
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <BookMarked size={26} color="#4F46E5" />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroTitle}>
              {useHindi ? 'हर चरण के लिए सरल चेकलिस्ट व नियम' : 'Practical Checklists & Daily Care'}
            </Text>
            <Text style={styles.heroDesc}>
              {useHindi
                ? 'हॉस्पिटल बैग, सोने की सही मुद्रा और दैनिक संस्कार दिनचर्या को आसानी से ट्रैक करें।'
                : 'Track your hospital bag, sleep comfort, and course-specific daily habits step by step.'}
            </Text>
          </View>
        </View>

        {/* Search Input */}
        <View style={styles.searchWrap}>
          <Search size={16} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder={useHindi ? 'गाइड या चेकलिस्ट खोजें...' : 'Search guides & checklists...'}
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catPill, active && styles.catPillActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>
                  {useHindi ? cat.hi : cat.en}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#4F46E5" />
            <Text style={styles.loadingText}>
              {useHindi ? 'मामा गाइड लोड हो रही है...' : 'Loading Mama Guide...'}
            </Text>
          </View>
        ) : filteredGuides.length === 0 ? (
          <View style={styles.emptyBox}>
            <BookMarked size={36} color="#4F46E5" />
            <Text style={styles.emptyTitle}>
              {useHindi ? 'कोई गाइड नहीं मिली' : 'No guides match your filter'}
            </Text>
            <Text style={styles.emptySub}>
              {useHindi
                ? 'एडमिन पैनल से इस कोर्स के लिए नई गाइड और चेकलिस्ट जोड़ी जा सकती हैं।'
                : 'New handbooks and checklists added from the Admin Panel will appear here.'}
            </Text>
          </View>
        ) : (
          filteredGuides.map((guide) => {
            const isExpanded = expandedId === guide.id;
            const rawList = useHindi ? guide.checklistHi : guide.checklistEn;
            const checklist = (rawList || '')
              .split('\n')
              .map((line) => line.replace(/^[•\-]\s*/, '').trim())
              .filter(Boolean);
            const completedCount = checklist.filter((_, idx) => checkedMap[`${guide.id}_${idx}`]).length;

            return (
              <View key={guide.id} style={styles.guideCard}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setExpandedId(isExpanded ? null : guide.id)}
                >
                  <View style={styles.guideTopRow}>
                    <View style={styles.badgePill}>
                      <Sparkles size={11} color="#4F46E5" />
                      <Text style={styles.badgeText}>
                        {guide.badgeText || (useHindi ? guide.categoryLabelHi : guide.categoryLabelEn)}
                      </Text>
                    </View>
                    {isExpanded ? (
                      <ChevronUp size={18} color="#4F46E5" />
                    ) : (
                      <ChevronDown size={18} color="#6B7280" />
                    )}
                  </View>

                  <Text style={styles.guideTitle}>
                    {useHindi ? guide.titleHi : guide.titleEn}
                  </Text>
                  <Text style={styles.guideSub}>
                    {useHindi ? guide.subtitleHi : guide.subtitleEn}
                  </Text>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.expandedBody}>
                    <Text style={styles.guideContent}>
                      {useHindi ? guide.contentHi : guide.contentEn}
                    </Text>

                    {checklist.length > 0 && (
                      <View style={styles.checklistWrap}>
                        <View style={styles.checklistHeader}>
                          <Text style={styles.checklistHeading}>
                            {useHindi ? 'चेकलिस्ट' : 'Action Checklist'}
                          </Text>
                          <Text style={styles.checklistCount}>
                            {completedCount}/{checklist.length}
                          </Text>
                        </View>
                        {checklist.map((item, idx) => {
                          const checkKey = `${guide.id}_${idx}`;
                          const checked = Boolean(checkedMap[checkKey]);
                          return (
                            <TouchableOpacity
                              key={checkKey}
                              style={styles.checkRow}
                              onPress={() => toggleCheck(checkKey)}
                              activeOpacity={0.75}
                            >
                              {checked ? (
                                <CheckSquare size={18} color="#4F46E5" />
                              ) : (
                                <Square size={18} color="#9CA3AF" />
                              )}
                              <Text style={[styles.checkText, checked && styles.checkTextDone]}>
                                {item}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 36 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E7FF',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#312E81',
  },
  headerSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4F46E5',
    marginTop: 2,
  },
  langBtn: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
  },
  scrollContent: {
    padding: 16,
  },
  heroCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    gap: 12,
    marginBottom: 14,
    alignItems: 'center',
  },
  heroIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 3,
  },
  heroDesc: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 17,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#1F2937',
    padding: 0,
  },
  catScroll: {
    gap: 8,
    paddingBottom: 14,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catPillActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  catText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  catTextActive: {
    color: '#FFFFFF',
  },
  centerBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E7FF',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
  },
  emptySub: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  guideCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  guideTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4F46E5',
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 22,
  },
  guideSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    lineHeight: 17,
  },
  expandedBody: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEF2FF',
  },
  guideContent: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
  },
  checklistWrap: {
    backgroundColor: '#F5F7FF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    gap: 8,
  },
  checklistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checklistHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#312E81',
  },
  checklistCount: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4F46E5',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkText: {
    flex: 1,
    fontSize: 12.5,
    color: '#1F2937',
    lineHeight: 18,
  },
  checkTextDone: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
});
