import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { theme } from '~/shared/theme';
import { api, baseURL } from '~/shared/api';

const { width } = Dimensions.get('window');
// Screen width minus padding on left (20), right (20), and gap (16)
const CARD_WIDTH = (width - 56) / 2;

const DEFAULT_DIGNITARIES = [
  { id: 'dig_1', title: 'Yoga & Lifestyle Expert', name: 'Dr. Anjali Dwivedi', photoUrl: '', localImage: require('~/assets/images/dr_anjali.jpg'), bgColor: '#F0FBFC' },
  { id: 'dig_2', title: 'Vedic Astrologer', name: 'Dr. Shashi Kumar Dwivedi', photoUrl: '', localImage: require('~/assets/images/dr_shashi.jpg'), bgColor: '#FFF9F0' },
  { id: 'dig_3', title: 'Academic Mentor', name: 'Prof. Vipin Joshi', photoUrl: '', localImage: require('~/assets/images/mentor_prof.png'), bgColor: '#F5F3FF' },
];

export const Dignitaries = () => {
  const [dignitaries, setDignitaries] = useState<any[]>(DEFAULT_DIGNITARIES);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const fetchDignitaries = useCallback(() => {
    api
      .get('/api/v1/content/dignitaries')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const hasLegacy = res.data.data.some(
            (d: any) =>
              d.name === 'Shri. Narendra Modi' ||
              d.name === 'Shri. Mohan Bhagwat'
          );
          if (!hasLegacy) {
            setDignitaries(res.data.data);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchDignitaries();
  }, [fetchDignitaries]);

  useFocusEffect(
    useCallback(() => {
      fetchDignitaries();
    }, [fetchDignitaries])
  );

  const resolvePhotoUri = (url?: string) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${baseURL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.line} />
        <Text style={styles.headerText}>APPRECIATED BY DIGNITARIES</Text>
        <View style={styles.line} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {dignitaries.map((item, idx) => {
          const photoUri = resolvePhotoUri(item.photoUrl);
          const fallbackAsset =
            item.localImage ||
            (idx % 3 === 0
              ? require('~/assets/images/dr_anjali.jpg')
              : idx % 3 === 1
              ? require('~/assets/images/dr_shashi.jpg')
              : require('~/assets/images/mentor_prof.png'));
          const useLocal = !photoUri || failedImages[item.id || idx];
          return (
            <View
              key={item.id || idx}
              style={[styles.card, { backgroundColor: item.bgColor || (idx % 2 === 0 ? '#F0FBFC' : '#FFF9F0') }]}
            >
              <Image
                source={useLocal ? fallbackAsset : { uri: photoUri! }}
                style={styles.photoImage}
                resizeMode="cover"
                onError={() => setFailedImages(prev => ({ ...prev, [item.id || idx]: true }))}
              />
              <View style={styles.bannerBottom}>
                <Text style={styles.bannerText} numberOfLines={1}>{item.name}</Text>
                {!!item.title && (
                  <Text style={styles.bannerSubText} numberOfLines={1}>{item.title}</Text>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing.xl,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#EAEAEA',
  },
  headerText: {
    fontSize: 12,
    color: '#888',
    marginHorizontal: theme.spacing.md,
    letterSpacing: 1.5,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
  },
  card: {
    width: CARD_WIDTH,
    height: 220,
    borderRadius: 22,
    marginRight: theme.spacing.md,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    padding: 8,
  },
  photoImage: {
    width: '100%',
    height: 150,
    borderRadius: 16,
  },
  bannerBottom: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: '#FFF',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  bannerText: {
    color: '#BE123C',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.2,
  },
  bannerSubText: {
    color: '#64748B',
    fontWeight: '600',
    fontSize: 10,
    marginTop: 1,
  },
});
