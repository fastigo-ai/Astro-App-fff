import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { theme } from '~/shared/theme';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { Footprints, Bell, ChevronDown, Sparkles, Heart } from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CourseSwitcherModal } from './CourseSwitcherModal';

type NavigationProp = NativeStackNavigationProp<AppStackParamList>;

import { useTranslation } from 'react-i18next';

export const DashboardHeader: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi');
  const navigation = useNavigation<NavigationProp>();
  const babyKicks = useAuthStore(state => state.babyKicks);
  const activeProgramId = useAuthStore(state => state.activeProgramId);
  const user = useAuthStore(state => state.user);
  const journeyData = useAuthStore(state => state.journeyData);
  const insets = useSafeAreaInsets();
  const [showCourseModal, setShowCourseModal] = useState(false);

  const getCourseConfig = (id: string) => {
    switch (id) {
      case 'beej_sanskar':
        return { label: isHindi ? 'बीज संस्कार' : 'Beej Sanskar', icon: '🌱', color: '#059669', bg: '#ECFDF5' };
      case 'bal_sanskar':
        return { label: isHindi ? 'बाल संस्कार' : 'Bal Sanskar', icon: '👶', color: '#D97706', bg: '#FFFBEB' };
      case 'garbhdhaan_sanskar':
      case 'garbhadhaan':
        return { label: isHindi ? 'गर्भाधान' : 'Garbhadhaan', icon: '🌸', color: '#7C3AED', bg: '#FAF5FF' };
      case 'astrology':
        return { label: isHindi ? 'ज्योतिष' : 'Astrology', icon: '🔮', color: '#4338CA', bg: '#EEF2FF' };
      case 'post_natal':
        return { label: isHindi ? 'प्रसवोत्तर' : 'Post-Natal', icon: '🤱', color: '#B45309', bg: '#FFFBEB' };
      case 'prodigy':
        return { label: isHindi ? 'प्रॉडिजी' : 'Prodigy', icon: '🧠', color: '#0369A1', bg: '#F0F9FF' };
      case 'parenting':
        return { label: isHindi ? 'पेरेंटिंग' : 'Parenting', icon: '🏡', color: '#0F766E', bg: '#F0FDFA' };
      default:
        return { label: isHindi ? 'गर्भ संस्कार' : 'Garbh Sanskar', icon: '🤰', color: '#9F1239', bg: '#FFF5F5' };
    }
  };

  const courseConfig = getCourseConfig(activeProgramId);
  const isPreconception = activeProgramId === 'beej_sanskar' || activeProgramId === 'garbhdhaan_sanskar' || activeProgramId === 'garbhadhaan';
  const isBalSanskar = activeProgramId === 'bal_sanskar' || activeProgramId === 'infant_care';
  const isParenting = activeProgramId === 'parenting';
  const isProdigy = activeProgramId === 'prodigy';
  const isPostNatal = activeProgramId === 'post_natal';
  const isAstrology = activeProgramId === 'astrology';

  return (
    <View style={[styles.container, { paddingTop: insets.top + 4 }]}>
      {/* Left Side: Designed Logo + User Profile Summary */}
      <View style={styles.leftContainer}>
        <Image
          source={require('~/assets/images/logo.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />
        {!!user?.name && (
          <TouchableOpacity
            style={{
              marginLeft: 6,
              backgroundColor: '#F8FAFC',
              paddingHorizontal: 9,
              paddingVertical: 3,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: '#E2E8F0',
              maxWidth: 110,
            }}
            onPress={() => (navigation as any).navigate('Profile')}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#334155' }} numberOfLines={1}>
              {user.name.split(' ')[0]}
              {journeyData?.confirmed_month ? ` • M${journeyData.confirmed_month}` : ''}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Right Side: Interactive Actions */}
      <View style={styles.rightContainer}>
        {/* Active Course Switcher Button */}
        <TouchableOpacity
          style={[styles.courseSwitcherPill, { borderColor: courseConfig.color, backgroundColor: courseConfig.bg }]}
          onPress={() => setShowCourseModal(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.courseSwitcherEmoji}>{courseConfig.icon}</Text>
          <Text style={[styles.courseSwitcherText, { color: courseConfig.color }]} numberOfLines={1}>
            {courseConfig.label}
          </Text>
          <ChevronDown size={13} color={courseConfig.color} style={{ marginLeft: 2 }} />
        </TouchableOpacity>

        {/* Dynamic Action: Baby Kicks for Pregnant vs Cycle/Fertility for Preconception vs Milestones for Infant */}
        {isPreconception ? (
          <TouchableOpacity
            style={[styles.kickButton, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                (parent as any).navigate('FertilityTracker');
              } else {
                (navigation as any).navigate('FertilityTracker');
              }
            }}
            activeOpacity={0.7}
          >
            <View style={styles.kickIconWrapper}>
              <Heart size={15} color="#059669" strokeWidth={2.5} />
            </View>
            <Text style={[styles.kickButtonText, { color: '#059669' }]}>
              {isHindi ? 'ऋतु चक्र' : 'Cycle'}
            </Text>
          </TouchableOpacity>
        ) : isBalSanskar ? (
          <TouchableOpacity
            style={[styles.kickButton, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                (parent as any).navigate('Subscribed');
              } else {
                (navigation as any).navigate('Subscribed');
              }
            }}
            activeOpacity={0.7}
          >
            <View style={styles.kickIconWrapper}>
              <Sparkles size={15} color="#D97706" strokeWidth={2.5} />
            </View>
            <Text style={[styles.kickButtonText, { color: '#D97706' }]}>
              {isHindi ? 'शिशु विकास' : 'Milestones'}
            </Text>
          </TouchableOpacity>
        ) : isParenting ? (
          <TouchableOpacity
            style={[styles.kickButton, { backgroundColor: '#F0FDFA', borderColor: '#99F6E4' }]}
            onPress={() => {
              const parent = navigation.getParent();
              (parent || (navigation as any)).navigate('Parenting');
            }}
            activeOpacity={0.7}
          >
            <View style={styles.kickIconWrapper}>
              <Sparkles size={15} color="#0F766E" strokeWidth={2.5} />
            </View>
            <Text style={[styles.kickButtonText, { color: '#0F766E' }]}>
              {isHindi ? 'ट्रैकर' : 'Trackers'}
            </Text>
          </TouchableOpacity>
        ) : isProdigy ? (
          <TouchableOpacity
            style={[styles.kickButton, { backgroundColor: '#F0F9FF', borderColor: '#BAE6FD' }]}
            onPress={() => {
              const parent = navigation.getParent();
              (parent || (navigation as any)).navigate('Prodigy');
            }}
            activeOpacity={0.7}
          >
            <View style={styles.kickIconWrapper}>
              <Sparkles size={15} color="#0369A1" strokeWidth={2.5} />
            </View>
            <Text style={[styles.kickButtonText, { color: '#0369A1' }]}>
              {isHindi ? 'गतिविधि' : 'Slabs'}
            </Text>
          </TouchableOpacity>
        ) : isPostNatal ? (
          <TouchableOpacity
            style={[styles.kickButton, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}
            onPress={() => {
              const parent = navigation.getParent();
              (parent || (navigation as any)).navigate('PostNatal');
            }}
            activeOpacity={0.7}
          >
            <View style={styles.kickIconWrapper}>
              <Heart size={15} color="#B45309" strokeWidth={2.5} />
            </View>
            <Text style={[styles.kickButtonText, { color: '#B45309' }]}>
              {isHindi ? 'रिकवरी' : 'Recovery'}
            </Text>
          </TouchableOpacity>
        ) : isAstrology ? (
          <TouchableOpacity
            style={[styles.kickButton, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' }]}
            onPress={() => {
              const parent = navigation.getParent();
              (parent || (navigation as any)).navigate('Astrology');
            }}
            activeOpacity={0.7}
          >
            <View style={styles.kickIconWrapper}>
              <Sparkles size={15} color="#4338CA" strokeWidth={2.5} />
            </View>
            <Text style={[styles.kickButtonText, { color: '#4338CA' }]}>
              {isHindi ? 'कुंडली' : 'Kundali'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.kickButton}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                (parent as any).navigate('KickCounter');
              } else {
                (navigation as any).navigate('KickCounter');
              }
            }}
            activeOpacity={0.7}
          >
            <View style={styles.kickIconWrapper}>
              <Footprints size={15} color="#9F1239" strokeWidth={2.5} />
            </View>
            <Text style={styles.kickButtonText}>
              {babyKicks > 0 ? `${babyKicks} ${t('dashboard.kicks')}` : t('dashboard.recordKick')}
            </Text>
          </TouchableOpacity>
        )}

        {/* Notification Bell */}
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.navigate('Notifications')}
          activeOpacity={0.7}
        >
          <Bell size={24} color="#111827" strokeWidth={1.5} />
          <View style={styles.dotBadge} />
        </TouchableOpacity>
      </View>

      {/* Universal Course Switcher Modal */}
      <CourseSwitcherModal
        visible={showCourseModal}
        onClose={() => setShowCourseModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8, // Drastically reduced from 16 to make the header thin
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    // Subtle drop shadow to visually lift the header off the page
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 3, // For Android shadow
    zIndex: 10,
  },
  leftContainer: {
    justifyContent: 'center',
  },
  logoImage: {
    height: 32, // Slightly reduced to fit the thinner profile
    width: 120,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  courseSwitcherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: 130,
  },
  courseSwitcherEmoji: {
    fontSize: 12,
    marginRight: 4,
  },
  courseSwitcherText: {
    fontSize: 11.5,
    fontWeight: '800',
    maxWidth: 82,
  },
  iconButton: {
    position: 'relative',
    padding: 2,
  },
  kickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginRight: 4,
  },
  kickIconWrapper: {
    marginRight: 6,
  },
  kickButtonText: {
    color: '#9F1239',
    fontWeight: '700',
    fontSize: 13,
  },
  dotBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});


