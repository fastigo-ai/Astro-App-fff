import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { User, MapPin, Calendar, Phone, ChevronRight, Sparkles } from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';
import { getProgramById } from '~/features/course/data/programsData';
import { CircularAvatarProgress } from '~/features/profile/components/CircularAvatarProgress';
import { getProfileCompletion } from '~/features/profile/utils/profileCompletion';

export const HomeProfileCard: React.FC = () => {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const motherDetails = useAuthStore((s) => s.motherDetails);
  const fatherDetails = useAuthStore((s) => s.fatherDetails);
  const doctorDetails = useAuthStore((s) => s.doctorDetails);
  const journeyData = useAuthStore((s) => s.journeyData);
  const fetchFamilyDetails = useAuthStore((s) => s.fetchFamilyDetails);
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const subscriptionStatus = useAuthStore((s) => s.subscriptionStatus);

  useEffect(() => {
    if (user?.phone) {
      fetchFamilyDetails().catch(() => {});
    }
  }, [user?.phone, fetchFamilyDetails]);

  const completion = getProfileCompletion(user, motherDetails, fatherDetails, journeyData, doctorDetails);

  const program = getProgramById(activeProgramId);
  const displayName = user?.name?.trim() || 'Astrobaby Parent';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'AB';

  const locationText = [user?.city, user?.state].filter(Boolean).join(', ');
  const dobText = user?.dob || journeyData?.baby_dob || '';
  const stageLabel = program?.title || 'Garbh Sanskar';

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => navigation.navigate('ProfileSettings')}
    >
      <View style={styles.topRow}>
        <View style={styles.avatarRingCol}>
          <CircularAvatarProgress
            size={58}
            strokeWidth={3.5}
            percent={completion.percent}
            progressColor={completion.ringColor}
            trackColor="#E2E8F0"
          >
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImg} />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: `${program.color}18` }]}>
                <Text style={[styles.avatarInitials, { color: program.color }]}>{initials}</Text>
              </View>
            )}
          </CircularAvatarProgress>
          <View style={[styles.percentPill, { backgroundColor: `${completion.ringColor}18` }]}>
            <Text style={[styles.percentPillText, { color: completion.ringColor }]}>
              {completion.percent}%
            </Text>
          </View>
        </View>

        <View style={styles.infoCol}>
          <View style={styles.nameRow}>
            <Text style={styles.nameText} numberOfLines={1}>
              {displayName}
            </Text>
            <View style={[styles.stagePill, { backgroundColor: `${program.color}14` }]}>
              <Sparkles size={10} color={program.color} />
              <Text style={[styles.stageText, { color: program.color }]} numberOfLines={1}>
                {stageLabel}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            {user?.phone ? (
              <View style={styles.metaItem}>
                <Phone size={11} color="#64748B" />
                <Text style={styles.metaText}>{user.phone}</Text>
              </View>
            ) : null}

            {locationText ? (
              <View style={styles.metaItem}>
                <MapPin size={11} color="#64748B" />
                <Text style={styles.metaText} numberOfLines={1}>
                  {locationText}
                </Text>
              </View>
            ) : null}

            {dobText ? (
              <View style={styles.metaItem}>
                <Calendar size={11} color="#64748B" />
                <Text style={styles.metaText}>{dobText}</Text>
              </View>
            ) : null}

            {!user?.phone && !locationText && !dobText ? (
              <View style={styles.metaItem}>
                <User size={11} color="#64748B" />
                <Text style={styles.metaText}>Tap to complete registration profile</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.actionCol}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: subscriptionStatus === 'active' ? '#10B981' : '#F59E0B' },
            ]}
          />
          <ChevronRight size={18} color="#94A3B8" />
        </View>
      </View>

      {completion.percent < 100 ? (
        <TouchableOpacity
          style={styles.completionBar}
          activeOpacity={0.8}
          onPress={(e) => {
            e.stopPropagation?.();
            const firstRoute = completion.missingSections[0]?.route;
            navigation.navigate(
              !firstRoute || firstRoute === 'PICK_AVATAR' ? 'ProfileSettings' : firstRoute
            );
          }}
        >
          <Text style={styles.completionText} numberOfLines={1}>
            Profile {completion.percent}% complete • Add{' '}
            <Text style={styles.completionBold}>
              {completion.missingSections.map((m) => m.label).slice(0, 2).join(', ') || 'Details'}
            </Text>
          </Text>
          <Text style={styles.editHint}>Complete →</Text>
        </TouchableOpacity>
      ) : user?.partnerName ? (
        <View style={styles.partnerBar}>
          <Text style={styles.partnerText} numberOfLines={1}>
            Partner: <Text style={styles.partnerBold}>{user.partnerName}</Text>
            {journeyData?.confirmed_month ? `  •  Month ${journeyData.confirmed_month}` : ''}
          </Text>
          <Text style={styles.editHint}>Edit Profile</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarRingCol: {
    alignItems: 'center',
    gap: 4,
  },
  percentPill: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 999,
  },
  percentPillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  avatarImg: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1F5F9',
  },
  avatarFallback: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completionBar: {
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  completionText: {
    flex: 1,
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  completionBold: {
    color: '#B45309',
    fontWeight: '800',
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: '800',
  },
  infoCol: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  nameText: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#0F172A',
    maxWidth: '58%',
  },
  stagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  stageText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  actionCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  partnerBar: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  partnerText: {
    fontSize: 11.5,
    color: '#475569',
    flex: 1,
  },
  partnerBold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  editHint: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
});
