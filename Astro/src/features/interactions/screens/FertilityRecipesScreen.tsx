import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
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
}

export const FertilityRecipesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { i18n } = useTranslation();
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const [useHindi, setUseHindi] = useState(i18n.language === 'hi');
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/api/v1/content/recipes', {
        params: { courseId: activeProgramId || 'beej_sanskar' },
      })
      .then((res) => {
        const list = res?.data?.data;
        if (active && Array.isArray(list)) {
          setRecipes(list);
          if (list.length > 0) setExpandedId(list[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeProgramId]);

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; en: string; hi: string }>();
    recipes.forEach((r) => {
      if (!map.has(r.category)) {
        map.set(r.category, {
          id: r.category,
          en: r.categoryLabelEn || r.category,
          hi: r.categoryLabelHi || r.categoryLabelEn || r.category,
        });
      }
    });
    return [{ id: 'all', en: 'All Recipes', hi: 'सभी रेसिपी' }, ...Array.from(map.values())];
  }, [recipes]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return recipes;
    return recipes.filter((r) => r.category === selectedCategory);
  }, [recipes, selectedCategory]);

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
            {useHindi ? 'बीज शुद्धि रेसिपी' : 'Fertility Recipes'}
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
        <View style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <Utensils size={24} color="#B45309" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>
              {useHindi ? 'ओजस व प्रजनन पोषण व्यंजन' : 'Ojas-Building Conception Recipes'}
            </Text>
            <Text style={styles.heroDesc}>
              {useHindi
                ? 'बीज संस्कार के अनुसार हार्मोन संतुलन, गर्भाशय पोषण व पाचन शुद्धि के लिए ताज़े सात्विक व्यंजन।'
                : 'Fresh Ayurvedic recipes curated for hormonal balance, uterine nourishment, and Beej Shuddhi.'}
            </Text>
          </View>
        </View>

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
        ) : filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Utensils size={34} color="#D97706" />
            <Text style={styles.emptyTitle}>
              {useHindi ? 'अभी कोई रेसिपी उपलब्ध नहीं है' : 'No recipes available yet'}
            </Text>
            <Text style={styles.emptySub}>
              {useHindi
                ? 'एडमिन पैनल (Content CMS → Recipes) से जोड़ी गई रेसिपी यहाँ दिखेंगी।'
                : 'Recipes added in Content CMS → Recipes will appear here automatically.'}
            </Text>
          </View>
        ) : (
          filtered.map((recipe) => {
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
              <View key={recipe.id} style={styles.card}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setExpandedId(isExpanded ? null : recipe.id)}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.badge}>
                      <Sparkles size={11} color="#B45309" />
                      <Text style={styles.badgeText}>
                        {useHindi ? recipe.categoryLabelHi : recipe.categoryLabelEn}
                      </Text>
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
          })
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
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#1F2937' },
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
  heroCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 12,
    marginBottom: 14,
    alignItems: 'center',
  },
  heroIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937', marginBottom: 3 },
  heroDesc: { fontSize: 12, color: '#6B7280', lineHeight: 17 },
  catScroll: { gap: 8, paddingBottom: 14 },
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
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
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
});
