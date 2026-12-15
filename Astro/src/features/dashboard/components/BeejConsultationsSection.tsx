import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Stethoscope, Utensils, Activity, Sparkles, ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

const CONSULT_ITEMS = [
  {
    category: 'ayurvedic',
    route: 'BeejAyurvedicConsult',
    title: 'Ayurvedic Consultation',
    highlights: 'Call / video call • Prescription document • Follow-up',
    defaultPrice: 2100,
    color: '#059669',
    bg: '#ECFDF5',
    Icon: Stethoscope,
  },
  {
    category: 'lifestyle_diet',
    route: 'BeejLifestyleDiet',
    title: 'Lifestyle and Diet',
    highlights: 'Dietician consultation • Fertility-based diet chart',
    defaultPrice: 2100,
    color: '#D97706',
    bg: '#FEF3C7',
    Icon: Utensils,
  },
  {
    category: 'live_yoga',
    route: 'BeejLiveYoga',
    title: 'Live Yoga (Fertility)',
    highlights: 'Asanas • Pranayama • Kumbhaka • Yoga Nidra call • Remedies',
    defaultPrice: 2100,
    color: '#0F766E',
    bg: '#CCFBF1',
    Icon: Activity,
  },
  {
    category: 'astrological',
    route: 'BeejAstrologyConsult',
    title: 'Astrological Consultation',
    highlights: 'Couple DOB / POB / TOB form • Telephonic / video call',
    defaultPrice: 2100,
    color: '#7C3AED',
    bg: '#F3E8FF',
    Icon: Sparkles,
  },
] as const;

export const BeejConsultationsSection: React.FC = () => {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const phoneNumber = useAuthStore((s) => s.phoneNumber);
  const phone = user?.phone || phoneNumber || '';

  const [priceMap, setPriceMap] = useState<Record<string, number>>({});
  const [unlockedSet, setUnlockedSet] = useState<Record<string, boolean>>({});

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      api
        .get('/api/v1/beej-consultations/catalog', {
          params: phone ? { phone } : undefined,
        })
        .then((res) => {
          if (!mounted) return;
          const data = res.data?.data;
          if (data) {
            const pMap: Record<string, number> = {};
            (data.plans || []).forEach((p: any) => {
              pMap[p.category] = Number(p.price) || 0;
            });
            setPriceMap(pMap);

            const uMap: Record<string, boolean> = {};
            (data.unlockedCategories || []).forEach((cat: string) => {
              uMap[cat] = true;
            });
            setUnlockedSet(uMap);
          }
        })
        .catch(() => {});
      return () => {
        mounted = false;
      };
    }, [phone])
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.sectionTitle}>Consultations</Text>
          <Text style={styles.sectionSub}>Personalised 1-on-1 Add-On Care for Beej Sanskar</Text>
        </View>
      </View>

      <View style={styles.list}>
        {CONSULT_ITEMS.map((item) => {
          const Icon = item.Icon;
          const isUnlocked = Boolean(unlockedSet[item.category]);
          const price = priceMap[item.category] ?? item.defaultPrice;

          return (
            <TouchableOpacity
              key={item.category}
              style={styles.card}
              activeOpacity={0.82}
              onPress={() => navigation.navigate(item.route)}
            >
              <View style={[styles.iconWrap, { backgroundColor: item.bg }]}>
                <Icon size={20} color={item.color} />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardSub} numberOfLines={2}>
                  {item.highlights}
                </Text>
              </View>
              <View style={styles.rightCol}>
                {isUnlocked ? (
                  <View style={styles.unlockedPill}>
                    <CheckCircle2 size={12} color="#059669" />
                    <Text style={styles.unlockedTxt}>Unlocked</Text>
                  </View>
                ) : (
                  <View style={[styles.pricePill, { backgroundColor: item.bg }]}>
                    <Text style={[styles.priceTxt, { color: item.color }]}>₹{price}</Text>
                  </View>
                )}
                <ChevronRight size={16} color="#9CA3AF" />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
  },
  headerRow: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
  },
  sectionSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 2,
  },
  list: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#1F2937',
  },
  cardSub: {
    fontSize: 11.5,
    color: '#6B7280',
    marginTop: 2,
    lineHeight: 16,
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pricePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  priceTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  unlockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  unlockedTxt: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
  },
});
