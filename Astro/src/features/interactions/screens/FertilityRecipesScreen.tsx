import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Utensils,
  Clock,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Search,
  Star,
  X,
} from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

interface RecipeItem {
  id: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  prepTime: string;
  benefitEn: string;
  benefitHi: string;
  ingredientsEn: string;
  ingredientsHi: string;
  stepsEn: string;
  stepsHi: string;
  photoUrl?: string;
  isFeatured?: boolean;
  dayNumber?: number;
}

const PAGE_LIMIT = 4;

export const FertilityRecipesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { i18n } = useTranslation();
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const [useHindi, setUseHindi] = useState(i18n.language === 'hi');
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [featuredRecipes, setFeaturedRecipes] = useState<RecipeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchRecipes = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const res = await api.get('/api/v1/content/recipes', {
          params: {
            courseId: activeProgramId || 'beej_sanskar',
            category: selectedCategory !== 'all' ? selectedCategory : undefined,
            search: debouncedSearch || undefined,
            page: targetPage,
            limit: PAGE_LIMIT,
          },
        });

        const list: RecipeItem[] = Array.isArray(res?.data?.data) ? res.data.data : [];
        const featured: RecipeItem[] = Array.isArray(res?.data?.featured)
          ? res.data.featured
          : list.filter((r) => r.isFeatured);
        const pagination = res?.data?.pagination;

        setRecipes((prev) => {
          if (!append) return list;
          const existingIds = new Set(prev.map((item) => item.id));
          return [...prev, ...list.filter((item) => !existingIds.has(item.id))];
        });

        if (!append) {
          setFeaturedRecipes(featured);
          if (list.length > 0) setExpandedId(list[0].id);
        }

        setPage(targetPage);
        setHasMore(Boolean(pagination?.hasMore));
        setTotalCount(Number(pagination?.total ?? list.length));
      } catch {
        // Safe fallback: keep current list
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeProgramId, selectedCategory, debouncedSearch]
  );

  useEffect(() => {
    fetchRecipes(1, false);
  }, [fetchRecipes]);

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    fetchRecipes(page + 1, true);
  };

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; en: string; hi: string }>();
    [...featuredRecipes, ...recipes].forEach((r) => {
      if (r.category && !map.has(r.category)) {
        map.set(r.category, {
          id: r.category,
          en: r.categoryLabelEn || r.category,
          hi: r.categoryLabelHi || r.categoryLabelEn || r.category,
        });
      }
    });
    return [{ id: 'all', en: 'All Recipes', hi: 'सभी रेसिपी' }, ...Array.from(map.values())];
  }, [recipes, featuredRecipes]);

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
            {useHindi ? 'बीज शुद्धि दैनिक रेसिपी' : 'Beej Sanskar Daily Recipes'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? 'सात्विक व आयुर्वेदिक गर्भाधान आहार' : 'Satvik & Ayurvedic Conception Nutrition'}
          </Text>
        </View>
        <TouchableOpacity style={styles.langBtn} onPress={() => setUseHindi((p) => !p)}>
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search Input */}
        <View style={styles.searchBar}>
          <Search size={17} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={
              useHindi
                ? 'रेसिपी नाम या सामग्री खोजें...'
                : 'Search recipes by name or ingredient...'
            }
            placeholderTextColor="#9CA3AF"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        {/* Featured Recipes Strip */}
        {!debouncedSearch && featuredRecipes.length > 0 && (
          <View style={styles.featuredSection}>
            <View style={styles.featuredHeaderRow}>
              <Star size={15} color="#D97706" fill="#F59E0B" />
              <Text style={styles.featuredSectionTitle}>
                {useHindi ? 'विशेष (Featured) रेसिपी' : 'Featured Recipes'}
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredScroll}
            >
              {featuredRecipes.map((f) => (
                <TouchableOpacity
                  key={`feat_${f.id}`}
                  style={styles.featuredCard}
                  activeOpacity={0.85}
                  onPress={() => {
                    if (!recipes.some((r) => r.id === f.id)) {
                      setRecipes((prev) => [f, ...prev]);
                    }
                    setExpandedId(f.id);
                  }}
                >
                  <View style={styles.featuredTag}>
                    <Star size={10} color="#FFFFFF" fill="#FFFFFF" />
                    <Text style={styles.featuredTagText}>FEATURED</Text>
                  </View>
                  <Text style={styles.featuredCardTitle} numberOfLines={2}>
                    {useHindi ? f.titleHi : f.titleEn}
                  </Text>
                  <Text style={styles.featuredCardMeta}>
                    {useHindi ? f.categoryLabelHi : f.categoryLabelEn} • {f.prepTime}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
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
            <ActivityIndicator size="large" color="#D97706" />
          </View>
        ) : recipes.length === 0 ? (
          <View style={styles.emptyBox}>
            <Utensils size={34} color="#D97706" />
            <Text style={styles.emptyTitle}>
              {useHindi ? 'कोई रेसिपी नहीं मिली' : 'No recipes found'}
            </Text>
            <Text style={styles.emptySub}>
              {debouncedSearch
                ? useHindi
                  ? `"${debouncedSearch}" से मेल खाने वाली कोई रेसिपी नहीं मिली।`
                  : `No recipes matched "${debouncedSearch}". Try another keyword.`
                : useHindi
                ? 'एडमिन पैनल (Content CMS → Recipes) से जोड़ी गई रेसिपी यहाँ दिखेंगी।'
                : 'Recipes added in Content CMS → Recipes will appear here automatically.'}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.countSummary}>
              {useHindi
                ? `दिखाई जा रही हैं ${recipes.length} / ${totalCount} रेसिपी`
                : `Showing ${recipes.length} of ${totalCount} recipes`}
            </Text>

            {recipes.map((recipe) => {
              const isExpanded = expandedId === recipe.id;
              const ingredients = (useHindi ? recipe.ingredientsHi : recipe.ingredientsEn)
                .split('\n')
                .map((s) => s.replace(/^[•\-]\s*/, '').trim())
                .filter(Boolean);
              const steps = (useHindi ? recipe.stepsHi : recipe.stepsEn)
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean);

              return (
                <View key={recipe.id} style={[styles.card, recipe.isFeatured && styles.cardFeatured]}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setExpandedId(isExpanded ? null : recipe.id)}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.badgesRow}>
                        {recipe.isFeatured && (
                          <View style={styles.featuredBadge}>
                            <Star size={10} color="#FFFFFF" fill="#FFFFFF" />
                            <Text style={styles.featuredBadgeText}>Featured</Text>
                          </View>
                        )}
                        <View style={styles.badge}>
                          <Sparkles size={11} color="#B45309" />
                          <Text style={styles.badgeText}>
                            {useHindi ? recipe.categoryLabelHi : recipe.categoryLabelEn}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.timeRow}>
                        <Clock size={12} color="#6B7280" />
                        <Text style={styles.timeText}>{recipe.prepTime}</Text>
                        {isExpanded ? <ChevronUp size={16} color="#B45309" /> : <ChevronDown size={16} color="#6B7280" />}
                      </View>
                    </View>

                    {Boolean(recipe.photoUrl) && (
                      <Image source={{ uri: recipe.photoUrl }} style={styles.recipeImg} />
                    )}

                    <Text style={styles.cardTitle}>{useHindi ? recipe.titleHi : recipe.titleEn}</Text>
                    <Text style={styles.cardBenefit}>{useHindi ? recipe.benefitHi : recipe.benefitEn}</Text>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.expandedSection}>
                      {ingredients.length > 0 && (
                        <View style={styles.ingredientsBox}>
                          <Text style={styles.sectionHeading}>
                            {useHindi ? 'सामग्री' : 'Ingredients'}
                          </Text>
                          {ingredients.map((ing, i) => (
                            <View key={i} style={styles.listRow}>
                              <CheckCircle2 size={14} color="#059669" style={{ marginTop: 2 }} />
                              <Text style={styles.listText}>{ing}</Text>
                            </View>
                          ))}
                        </View>
                      )}

                      {steps.length > 0 && (
                        <View style={styles.stepsBox}>
                          <Text style={styles.sectionHeading}>
                            {useHindi ? 'बनाने की विधि' : 'Preparation Steps'}
                          </Text>
                          {steps.map((st, i) => (
                            <Text key={i} style={styles.stepText}>
                              {st}
                            </Text>
                          ))}
                        </View>
                      )}
                    </View>
                  )}
                </View>
              );
            })}

            {hasMore && (
              <TouchableOpacity
                style={styles.loadMoreBtn}
                activeOpacity={0.85}
                onPress={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.loadMoreText}>
                    {useHindi
                      ? `और रेसिपी लोड करें (${totalCount - recipes.length} शेष)`
                      : `Load More Recipes (${totalCount - recipes.length} more)`}
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFDF9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#1F2937' },
  headerSub: { fontSize: 11, fontWeight: '600', color: '#B45309', marginTop: 2 },
  langBtn: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  langBtnText: { fontSize: 12, fontWeight: '800', color: '#B45309' },
  scrollContent: { padding: 16 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#111827',
    padding: 0,
  },
  featuredSection: { marginBottom: 14 },
  featuredHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  featuredSectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#92400E',
  },
  featuredScroll: { gap: 10, paddingBottom: 4 },
  featuredCard: {
    width: 210,
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#FCD34D',
    gap: 6,
  },
  featuredTag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D97706',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  featuredTagText: { fontSize: 9.5, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.4 },
  featuredCardTitle: { fontSize: 13.5, fontWeight: '800', color: '#1F2937', lineHeight: 18 },
  featuredCardMeta: { fontSize: 11, fontWeight: '600', color: '#B45309' },
  catScroll: { gap: 8, paddingBottom: 12 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catPillActive: { backgroundColor: '#D97706', borderColor: '#D97706' },
  catText: { fontSize: 12, fontWeight: '700', color: '#4B5563' },
  catTextActive: { color: '#FFFFFF' },
  countSummary: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#6B7280',
    marginBottom: 10,
  },
  centerBox: { paddingVertical: 48, alignItems: 'center' },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937' },
  emptySub: { fontSize: 12, color: '#6B7280', textAlign: 'center', lineHeight: 18 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardFeatured: {
    borderColor: '#FCD34D',
    backgroundColor: '#FFFDF7',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  badgesRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#D97706',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  featuredBadgeText: { fontSize: 10.5, fontWeight: '800', color: '#FFFFFF' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#B45309' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  timeText: { fontSize: 11, fontWeight: '600', color: '#6B7280' },
  recipeImg: { width: '100%', height: 150, borderRadius: 14, marginBottom: 10 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#111827', lineHeight: 22, marginBottom: 4 },
  cardBenefit: { fontSize: 13, color: '#4B5563', lineHeight: 19 },
  expandedSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 12,
  },
  ingredientsBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 6,
  },
  sectionHeading: { fontSize: 12, fontWeight: '800', color: '#1F2937', marginBottom: 2 },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  listText: { flex: 1, fontSize: 12.5, color: '#064E3B', lineHeight: 18 },
  stepsBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 6,
  },
  stepText: { fontSize: 12.5, color: '#78350F', lineHeight: 19 },
  loadMoreBtn: {
    backgroundColor: '#D97706',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: '#B45309',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  loadMoreText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
