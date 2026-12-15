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
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  const [preparedTodayIds, setPreparedTodayIds] = useState<string[]>([]);

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const recipeStorageKey = `@astrobaby_beej_recipes_${todayKey}`;

  useEffect(() => {
    AsyncStorage.getItem(recipeStorageKey)
      .then((raw) => {
        if (raw) setPreparedTodayIds(JSON.parse(raw));
      })
      .catch(() => {});
  }, [recipeStorageKey]);

  const togglePreparedToday = async (recipeId: string) => {
    const next = preparedTodayIds.includes(recipeId)
      ? preparedTodayIds.filter((id) => id !== recipeId)
      : [...preparedTodayIds, recipeId];
    setPreparedTodayIds(next);
    await AsyncStorage.setItem(recipeStorageKey, JSON.stringify(next)).catch(() => {});
  };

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
    return [{ id: 'all', en: 'All', hi: 'सभी' }, ...Array.from(map.values())];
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
          <ArrowLeft size={20} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {useHindi ? 'बीज शुद्धि रेसिपी' : 'Fertility Recipes'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? 'सात्विक व आयुर्वेदिक आहार' : 'Simple Ayurvedic Conception Meals'}
          </Text>
        </View>
        <TouchableOpacity style={styles.langBtn} onPress={() => setUseHindi((p) => !p)}>
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
            <Utensils size={30} color="#D97706" />
            <Text style={styles.emptyTitle}>
              {useHindi ? 'अभी कोई रेसिपी उपलब्ध नहीं है' : 'No recipes available yet'}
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
                  <Text style={styles.cardBenefit} numberOfLines={isExpanded ? undefined : 2}>
                    {useHindi ? recipe.benefitHi : recipe.benefitEn}
                  </Text>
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
                            <CheckCircle2 size={13} color="#059669" style={{ marginTop: 2 }} />
                            <Text style={styles.listText}>{ing}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {steps.length > 0 && (
                      <View style={styles.stepsBox}>
                        <Text style={styles.sectionHeading}>
                          {useHindi ? 'बनाने की विधि' : 'Method'}
                        </Text>
                        {steps.map((st, i) => (
                          <Text key={i} style={styles.stepText}>
                            {st}
                          </Text>
                        ))}
                      </View>
                    )}

                    <TouchableOpacity
                      style={[
                        styles.preparedBtn,
                        preparedTodayIds.includes(recipe.id) && styles.preparedBtnDone,
                      ]}
                      onPress={() => togglePreparedToday(recipe.id)}
                    >
                      <CheckCircle2
                        size={15}
                        color={preparedTodayIds.includes(recipe.id) ? '#FFFFFF' : '#059669'}
                      />
                      <Text
                        style={[
                          styles.preparedBtnText,
                          preparedTodayIds.includes(recipe.id) && { color: '#FFFFFF' },
                        ]}
                      >
                        {preparedTodayIds.includes(recipe.id)
                          ? useHindi
                            ? 'आज लिया गया ✓'
                            : 'Prepared Today ✓'
                          : useHindi
                            ? 'आज के आहार में जोड़ें'
                            : 'Mark Taken Today'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 28 }} />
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
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16.5, fontWeight: '800', color: '#1F2937' },
  headerSub: { fontSize: 11, fontWeight: '600', color: '#B45309', marginTop: 1 },
  langBtn: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  langBtnText: { fontSize: 11.5, fontWeight: '800', color: '#B45309' },
  scrollContent: { padding: 16 },
  catScroll: { gap: 8, paddingBottom: 14 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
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
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 8,
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#B45309' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  timeText: { fontSize: 11, fontWeight: '600', color: '#6B7280' },
  recipeImg: { width: '100%', height: 140, borderRadius: 12, marginBottom: 8 },
  cardTitle: { fontSize: 15.5, fontWeight: '800', color: '#1F2937', marginBottom: 3 },
  cardBenefit: { fontSize: 12.5, color: '#4B5563', lineHeight: 18 },
  expandedSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 10,
  },
  ingredientsBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 11,
    gap: 5,
  },
  sectionHeading: { fontSize: 12, fontWeight: '800', color: '#1F2937', marginBottom: 2 },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  listText: { flex: 1, fontSize: 12, color: '#064E3B', lineHeight: 17 },
  stepsBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 11,
    gap: 5,
  },
  stepText: { fontSize: 12, color: '#78350F', lineHeight: 18 },
  preparedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  preparedBtnDone: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  preparedBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#047857',
  },
});
