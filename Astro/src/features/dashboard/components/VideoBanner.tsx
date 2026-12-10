import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Dimensions, Linking } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { theme } from '~/shared/theme';
import { api, baseURL } from '~/shared/api';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 48;

const DEFAULT_PROFESSORS = [
  {
    id: 'prof_shashi',
    name: 'Dr. Shashi Kumar Dwivedi',
    role: 'Astrologer',
    highlights: [
      '• Vedic Jyotish & Garbh Kundali Specialist',
      '• Nakshatra, Muhurat & Santan Yog Guidance',
      '• Mentor to thousands of Parents & Expectant Mothers',
    ],
    localPhoto: require('~/assets/images/dr_shashi.jpg'),
    photoUrl: '',
    videoUrl: '',
  },
  {
    id: 'prof_anjali',
    name: 'Dr. Anjali Dwivedi',
    role: 'Yoga and lifestyle expert',
    highlights: [
      '• Prenatal & Post-Natal Yoga and Lifestyle Expert',
      '• Garbh Samvad, Pranayama & Mindful Parenting',
      '• Holistic Wellness Mentor for Mothers & Families',
    ],
    localPhoto: require('~/assets/images/dr_anjali.jpg'),
    photoUrl: '',
    videoUrl: '',
  },
];

export const VideoBanner = () => {
  const navigation = useNavigation<any>();
  const [professors, setProfessors] = useState<any[]>(DEFAULT_PROFESSORS);

  const fetchProfessors = useCallback(() => {
    api
      .get('/api/v1/content/professors')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setProfessors(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchProfessors();
  }, [fetchProfessors]);

  useFocusEffect(
    useCallback(() => {
      fetchProfessors();
    }, [fetchProfessors])
  );

  const getPhotoSource = (prof: any) => {
    if (prof.localPhoto && !prof.photoUrl) return prof.localPhoto;
    if (prof.photoUrl) {
      if (prof.photoUrl.startsWith('http://') || prof.photoUrl.startsWith('https://')) {
        return { uri: prof.photoUrl };
      }
      if (prof.id === 'prof_shashi' || prof.photoUrl.includes('dr_shashi')) {
        return require('~/assets/images/dr_shashi.jpg');
      }
      if (prof.id === 'prof_anjali' || prof.photoUrl.includes('dr_anjali')) {
        return require('~/assets/images/dr_anjali.jpg');
      }
      return { uri: `${baseURL}${prof.photoUrl.startsWith('/') ? '' : '/'}${prof.photoUrl}` };
    }
    return require('~/assets/images/dr_shashi.jpg');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>All Videos of</Text>
        <View style={styles.line} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12 }}
      >
        {professors.map((prof, idx) => (
          <View key={prof.id || idx} style={[styles.card, { width: CARD_WIDTH }]}>
            <View style={styles.content}>
              <View style={styles.nameTag}>
                <Text style={styles.nameText} numberOfLines={1}>{prof.name}</Text>
              </View>
              {!!prof.role && (
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#0F766E', marginBottom: 6 }}>
                  {prof.role}
                </Text>
              )}

              <View style={styles.points}>
                {(Array.isArray(prof.highlights) ? prof.highlights : []).map((pt: string, pIdx: number) => (
                  <Text key={pIdx} style={styles.pointText}>
                    {pt.startsWith('•') ? pt : `• ${pt}`}
                  </Text>
                ))}
              </View>

              <TouchableOpacity
                style={styles.watchLink}
                onPress={() => {
                  if (prof.videoUrl && prof.videoUrl.startsWith('http')) {
                    Linking.openURL(prof.videoUrl).catch(() => navigation.navigate('LiveSessions'));
                  } else {
                    navigation.navigate('LiveSessions');
                  }
                }}
              >
                <Text style={styles.watchText}>Watch now ⟶</Text>
              </TouchableOpacity>
            </View>

            <Image
              source={getPhotoSource(prof)}
              style={styles.imagePlaceholder}
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  headerText: {
    fontSize: 16,
    color: theme.colors.textDark,
    marginRight: theme.spacing.md,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#333',
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 160,
  },
  content: {
    padding: theme.spacing.lg,
    justifyContent: 'center',
    paddingRight: 150, // Leave space for the absolute image
  },
  nameTag: {
    backgroundColor: '#C2185B', // Deep pink
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: theme.spacing.md,
  },
  nameText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  points: {
    marginBottom: theme.spacing.md,
  },
  pointText: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginBottom: 4,
    lineHeight: 14,
  },
  watchLink: {
    marginTop: theme.spacing.sm,
  },
  watchText: {
    color: '#C2185B',
    fontWeight: 'bold',
    fontSize: 12,
  },
  imagePlaceholder: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 140,
    height: '100%',
    backgroundColor: '#FFF0F5',
  },
});
