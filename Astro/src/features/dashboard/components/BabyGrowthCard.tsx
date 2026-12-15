import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Lock } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthStore } from '~/store/useAuthStore';
import { MainTabParamList } from '~/app/navigation/types';

export const BabyGrowthCard = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const user = useAuthStore(state => state.user);
  const journeyData = useAuthStore(state => state.journeyData);
  const subscriptionStatus = useAuthStore(state => state.subscriptionStatus);
  const isPregnant = !journeyData?.stage || journeyData.stage === 'pregnant';
  const userName = user?.name || "Mumma";

  if (!isPregnant) {
    return null; // Don't show if not pregnant
  }

  // Calculate real-time gestational age from LMP / EDD / confirmed_month
  const lmpDateStr = journeyData?.lmp_date || user?.lmp_date;
  let weeks = 0;
  let days = 0;
  let totalDays = 0;
  let trimester = '1st';

  if (lmpDateStr) {
    const lmp = new Date(lmpDateStr);
    const today = new Date();
    const diffTime = today.getTime() - lmp.getTime();
    if (!isNaN(lmp.getTime()) && diffTime > 0) {
      totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      weeks = Math.floor(totalDays / 7);
      days = totalDays % 7;
    }
  } else if (journeyData?.confirmed_month) {
    totalDays = Math.max(7, (journeyData.confirmed_month - 1) * 30 + 15);
    weeks = Math.floor(totalDays / 7);
    days = totalDays % 7;
  }

  if (weeks >= 28) trimester = '3rd';
  else if (weeks >= 14) trimester = '2nd';

  // Estimate size & weight dynamically by gestational week
  const estSizeLabel =
    weeks >= 36 ? '~48cm / ~2.9kg' :
    weeks >= 28 ? '~38cm / ~1.1kg' :
    weeks >= 20 ? '~25cm / ~300g' :
    weeks >= 12 ? '~6cm / ~14g' :
    weeks >= 8 ? '~1.6cm / ~1g' :
    weeks > 0 ? '~2mm / <1g' : '--';

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Top section */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>{t('dashboard.babyGrowthToday', { name: userName })}</Text>
          <TouchableOpacity 
            style={styles.arrowButton}
            activeOpacity={0.8}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                (parent as any).navigate('Activity');
              } else {
                (navigation as any).navigate('Activity');
              }
            }}
            accessibilityRole="button"
            accessibilityLabel="View Growth Details"
          >
            <ChevronRight size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Middle Stats Section */}
        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statLabel}>{t('dashboard.weekMonth')}</Text>
            <Text style={styles.statValue}>{weeks}{t('dashboard.week')} & {days}{t('dashboard.day')}/{trimester}</Text>
          </View>
          
          <View style={styles.imagePlaceholder}>
            {/* Fallback emoji for the cute baby vector art */}
            <Text style={styles.emojiArt}>👼</Text>
          </View>

          <View style={styles.statPill}>
            <Text style={styles.statLabel}>{t('dashboard.heightWeight')}</Text>
            <Text style={styles.statValue}>{estSizeLabel}</Text>
          </View>
        </View>

        {/* Concise Bulleted Metrics (Replacing paragraph text) */}
        <View style={styles.metricsBox}>
          <Text style={styles.metricItem}>• Gestation: {totalDays} days in womb ({trimester} Trimester)</Text>
          <Text style={styles.metricItem}>• Est. Size & Weight: {estSizeLabel}</Text>
          <Text style={styles.metricItem}>• Stage: Week {weeks}, Day {days}</Text>
        </View>

        {/* Quick Interaction Links Row */}
        <View style={styles.quickLinksRow}>
          <TouchableOpacity 
            style={styles.quickKickLink}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                (parent as any).navigate('KickCounter');
              } else {
                (navigation as any).navigate('KickCounter');
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.quickKickLinkText}>
              🌸 {t('dashboard.recordKick', 'Baby Kicks')} →
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickBumpLink}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                (parent as any).navigate('BabyBump');
              } else {
                (navigation as any).navigate('BabyBump');
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.quickBumpLinkText}>
              📸 Baby Bump Photo →
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Routine Section Below Card */}
      <View style={styles.routineSection}>
        <Text style={styles.routineTitle}>Your Garbhsanskar Routine</Text>
        {subscriptionStatus === 'active' ? (
          <TouchableOpacity 
            style={[styles.trialButton, { backgroundColor: '#FEF9C3', borderColor: '#FDE047' }]}
            onPress={() => navigation.navigate('Activity')}
          >
            <Text style={[styles.trialButtonText, { color: '#CA8A04' }]}>Play Today's Routine ✨</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={styles.trialButton}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                (parent as any).navigate('Pricing');
              } else {
                (navigation as any).navigate('Pricing');
              }
            }}
            activeOpacity={0.8}
          >
            <Lock size={14} color="#854D0E" style={styles.lockIcon} />
            <Text style={styles.trialButtonText}>{t('dashboard.unlockPlan', 'Unlock Your Plan')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingTop: 24, 
    paddingHorizontal: 16,
    paddingBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB', // Clean light border
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E1B4B',
    letterSpacing: -0.2,
  },
  arrowButton: {
    backgroundColor: '#F9FAFB',
    padding: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  statPill: {
    backgroundColor: '#FDFBF7', // Cream pill
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 100,
    borderWidth: 1,
    borderColor: '#FEF08A', // Soft gold border
  },
  statLabel: {
    fontSize: 10,
    color: '#92400E', // Warm golden brown
    marginBottom: 4,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  imagePlaceholder: {
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiArt: {
    fontSize: 40,
  },
  metricsBox: {
    width: '100%',
    backgroundColor: '#FAF9F6',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 3,
  },
  metricItem: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '500',
    lineHeight: 18,
  },
  footerText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '400',
    fontStyle: 'italic',
  },
  quickLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  quickKickLink: {
    backgroundColor: '#FFF1F2',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  quickKickLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E11D48',
  },
  quickBumpLink: {
    backgroundColor: '#FDF2F8',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FBCFE8',
  },
  quickBumpLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DB2777',
  },
  routineSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  routineTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  trialButton: {
    backgroundColor: '#FDFBF7', // Pillowy cream color like the stitched button
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB', // Faint border mimicking stitching
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  lockIcon: {
    marginRight: 6,
  },
  trialButtonText: {
    color: '#854D0E', // Dark warm gold/brown text
    fontWeight: '600',
    fontSize: 14,
  }
});
