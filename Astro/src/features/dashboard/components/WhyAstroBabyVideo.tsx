import React, { useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Video from 'react-native-video';
import { PlayCircle, Pause, Play } from 'lucide-react-native';
import { useScrollStore } from '~/store/useScrollStore';

const { width, height: windowHeight } = Dimensions.get('window');

export const WhyAstroBabyVideo = () => {
  const [isPaused, setIsPaused] = useState(true);
  const [componentY, setComponentY] = useState(0);
  const videoRef = useRef<any>(null);

  const scrollY = useScrollStore(state => state.scrollY);

  useEffect(() => {
    if (componentY === 0) return;

    const isInView =
      scrollY + windowHeight > componentY + 120 &&
      scrollY < componentY + 320;

    // Never auto-play on scroll; only pause if user scrolls out of view while playing
    if (!isInView && !isPaused) {
      setIsPaused(true);
    }
  }, [scrollY, componentY, isPaused]);

  const togglePlay = () => {
    setIsPaused(prev => !prev);
  };

  return (
    <View
      style={styles.container}
      onLayout={(e) => setComponentY(e.nativeEvent.layout.y)}
    >
      <Text style={styles.title}>Why Choose AstroBaby?</Text>
      <Text style={styles.subtitle}>Discover the science and soul behind our approach.</Text>

      <TouchableOpacity
        activeOpacity={0.92}
        onPress={togglePlay}
        style={styles.videoContainer}
      >
        <Video
          ref={videoRef}
          source={require('~/assets/videos/why.mp4')}
          style={styles.video}
          resizeMode="cover"
          paused={isPaused}
          repeat={true}
        />

        {isPaused && (
          <View style={styles.overlay}>
            <PlayCircle size={64} color="#FFF" strokeWidth={1.5} />
          </View>
        )}

        <TouchableOpacity
          style={styles.controlPill}
          onPress={togglePlay}
          activeOpacity={0.85}
        >
          {isPaused ? (
            <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
          ) : (
            <Pause size={14} color="#FFFFFF" fill="#FFFFFF" />
          )}
          <Text style={styles.controlPillText}>{isPaused ? 'Play' : 'Pause'}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    backgroundColor: '#FAF9F6',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#3B3B6D',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  videoContainer: {
    width: width - 40,
    height: (width - 40) * (9 / 16), // 16:9 aspect ratio
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#000',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...(StyleSheet.absoluteFill as any),
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlPill: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  controlPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
