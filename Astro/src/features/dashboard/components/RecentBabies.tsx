import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { theme } from '~/shared/theme';
import { api, baseURL } from '~/shared/api';

const FALLBACK_BABIES = [
  { id: '1', familyName: 'Panigrahi Family', location: '(Bhubaneswar)', imageUrl: '' },
  { id: '2', familyName: 'Mr. & Mrs. Shekhawat', location: '(Barmer, Rajasthan)', imageUrl: '' },
  { id: '3', familyName: 'Mr. & Mrs. Sharma', location: '(Gurgaon)', imageUrl: '' },
];

export const RecentBabies = () => {
  const [babies, setBabies] = useState(FALLBACK_BABIES);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<ScrollView>(null);
  const indexRef = useRef(0);

  const resolvePhotoUri = (url?: string) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${baseURL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const fetchBabies = useCallback(() => {
    api.get('/api/v1/delivered-babies').then((res) => {
      if (res?.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const mapped = res.data.data.map((b: any) => ({
          id: b.id || b._id || String(Math.random()),
          familyName: b.parentsName || b.babyName || 'AstroBaby Family',
          location: b.city ? `(${b.city})` : '',
          imageUrl: resolvePhotoUri(b.imageUrl) || '',
        }));
        setBabies(mapped);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    fetchBabies();
  }, [fetchBabies]);

  useFocusEffect(
    useCallback(() => {
      fetchBabies();
    }, [fetchBabies])
  );

  // Auto-scroll delivered babies smoothly
  useEffect(() => {
    if (babies.length <= 1) return;
    const step = CARD_WIDTH + theme.spacing.lg;
    const timer = setInterval(() => {
      indexRef.current = (indexRef.current + 1) % babies.length;
      scrollRef.current?.scrollTo({ x: indexRef.current * step, animated: true });
    }, 3200);
    return () => clearInterval(timer);
  }, [babies.length]);

  return (
    <View style={styles.container}>
      
      <View style={styles.header}>
        <View style={styles.line} />
        <Text style={styles.headerText}>RECENTLY DELIVERED ASTRO BABIES</Text>
        <View style={styles.line} />
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {babies.map(baby => {
          const useFallback = !baby.imageUrl || failedImages[baby.id];
          return (
            <View key={baby.id} style={styles.card}>
              <Image
                source={useFallback ? require('~/assets/images/baby_cute.png') : { uri: baby.imageUrl }}
                style={styles.imagePlaceholder}
                resizeMode="cover"
                onError={() => setFailedImages(prev => ({ ...prev, [baby.id]: true }))}
              />
              <Text style={styles.nameText} numberOfLines={1}>{baby.familyName}</Text>
              <Text style={styles.locationText} numberOfLines={1}>{baby.location}</Text>
            </View>
          );
        })}
      </ScrollView>

    </View>
  );
};


const { width } = Dimensions.get('window');
// Padding left/right (lg = 24 roughly), margin between cards (lg).
// (width - (padding left + padding right + margin between)) / 2
// Assuming padding lg is 20: (width - 20 - 20 - 20) / 2
const CARD_WIDTH = (width - 60) / 2;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    paddingVertical: theme.spacing.xl,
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
    fontSize: 10,
    fontWeight: 'bold',
    color: theme.colors.textDark,
    marginHorizontal: theme.spacing.md,
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
  },
  card: {
    alignItems: 'center',
    marginRight: theme.spacing.lg,
    width: CARD_WIDTH,
  },
  imagePlaceholder: {
    width: CARD_WIDTH,
    height: CARD_WIDTH,
    borderRadius: CARD_WIDTH / 2, // Circular or rounded depending on design, screenshot has large rounded arch on top
    borderTopLeftRadius: CARD_WIDTH / 2,
    borderTopRightRadius: CARD_WIDTH / 2,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  imgText: {
    color: '#999',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '900',
    color: theme.colors.textDark,
    textAlign: 'center',
  },
  locationText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
