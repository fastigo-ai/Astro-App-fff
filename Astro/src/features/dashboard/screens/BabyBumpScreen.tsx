import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions, Alert, ActivityIndicator, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Camera, Sparkles, Image as ImageIcon, Plus } from 'lucide-react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

const { width } = Dimensions.get('window');
const FRAME_WIDTH = width * 0.4;

interface BumpFrame {
  id: string;
  name: string;
  week?: number;
  emoji?: string;
  sizeLabel?: string;
  accentColor?: string;
  bgTint?: string;
  bgImage?: any;
  style?: any;
}

const BIWEEKLY_FRAMES: BumpFrame[] = [
  { id: 'w4', week: 4, name: 'Week 4 • Poppy Seed', emoji: '🌱', sizeLabel: 'Poppy Seed', accentColor: '#EC4899', bgTint: '#FDF2F8', style: { borderColor: '#F472B6', borderWidth: 8, backgroundColor: '#FDF2F8', borderRadius: 16 } },
  { id: 'w6', week: 6, name: 'Week 6 • Sweet Pea', emoji: '🫛', sizeLabel: 'Sweet Pea', accentColor: '#10B981', bgTint: '#ECFDF5', style: { borderColor: '#34D399', borderWidth: 8, backgroundColor: '#ECFDF5', borderRadius: 20 } },
  { id: 'w8', week: 8, name: 'Week 8 • Raspberry', emoji: '🫐', sizeLabel: 'Raspberry', accentColor: '#8B5CF6', bgTint: '#F5F3FF', style: { borderColor: '#A78BFA', borderWidth: 9, backgroundColor: '#F5F3FF', borderRadius: 18 } },
  { id: 'w10', week: 10, name: 'Week 10 • Strawberry', emoji: '🍓', sizeLabel: 'Strawberry', accentColor: '#E11D48', bgTint: '#FFF1F2', style: { borderColor: '#FB7185', borderWidth: 9, backgroundColor: '#FFF1F2', borderRadius: 22 } },
  { id: 'w12', week: 12, name: 'Week 12 • Lime', emoji: '🍋', sizeLabel: 'Lime', accentColor: '#65A30D', bgTint: '#F7FEE7', style: { borderColor: '#A3E635', borderWidth: 10, backgroundColor: '#F7FEE7', borderRadius: 16 } },
  { id: 'w14', week: 14, name: 'Week 14 • Peach', emoji: '🍑', sizeLabel: 'Peach', accentColor: '#EA580C', bgTint: '#FFF7ED', style: { borderColor: '#FB923C', borderWidth: 10, backgroundColor: '#FFF7ED', borderRadius: 24 } },
  { id: 'w16', week: 16, name: 'Week 16 • Avocado', emoji: '🥑', sizeLabel: 'Avocado', accentColor: '#059669', bgTint: '#ECFDF5', style: { borderColor: '#10B981', borderWidth: 10, backgroundColor: '#ECFDF5', borderRadius: 18 } },
  { id: 'w18', week: 18, name: 'Week 18 • Pomegranate', emoji: '🍎', sizeLabel: 'Pomegranate', accentColor: '#DC2626', bgTint: '#FEF2F2', style: { borderColor: '#F87171', borderWidth: 10, backgroundColor: '#FEF2F2', borderRadius: 20 } },
  { id: 'w20', week: 20, name: 'Week 20 • Mango', emoji: '🥭', sizeLabel: 'Mango (Halfway!)', accentColor: '#D97706', bgTint: '#FFFBEB', style: { borderColor: '#FBBF24', borderWidth: 11, backgroundColor: '#FFFBEB', borderRadius: 22 } },
  { id: 'w22', week: 22, name: 'Week 22 • Papaya', emoji: '🍈', sizeLabel: 'Papaya', accentColor: '#0284C7', bgTint: '#F0F9FF', style: { borderColor: '#38BDF8', borderWidth: 10, backgroundColor: '#F0F9FF', borderRadius: 18 } },
  { id: 'w24', week: 24, name: 'Week 24 • Corn', emoji: '🌽', sizeLabel: 'Ear of Corn', accentColor: '#CA8A04', bgTint: '#FEFCE8', style: { borderColor: '#FACC15', borderWidth: 10, backgroundColor: '#FEFCE8', borderRadius: 24 } },
  { id: 'w26', week: 26, name: 'Week 26 • Lotus', emoji: '🪷', sizeLabel: 'Lettuce Head', accentColor: '#DB2777', bgTint: '#FDF2F8', style: { borderColor: '#F472B6', borderWidth: 11, backgroundColor: '#FDF2F8', borderRadius: 20 } },
  { id: 'w28', week: 28, name: 'Week 28 • Eggplant', emoji: '🍆', sizeLabel: 'Eggplant (Tri 3!)', accentColor: '#7C3AED', bgTint: '#FAF5FF', style: { borderColor: '#C084FC', borderWidth: 11, backgroundColor: '#FAF5FF', borderRadius: 22 } },
  { id: 'w30', week: 30, name: 'Week 30 • Cabbage', emoji: '🥬', sizeLabel: 'Cabbage', accentColor: '#0D9488', bgTint: '#F0FDFA', style: { borderColor: '#2DD4BF', borderWidth: 10, backgroundColor: '#F0FDFA', borderRadius: 18 } },
  { id: 'w32', week: 32, name: 'Week 32 • Coconut', emoji: '🥥', sizeLabel: 'Coconut', accentColor: '#B45309', bgTint: '#FFFBEB', style: { borderColor: '#F59E0B', borderWidth: 11, backgroundColor: '#FFFBEB', borderRadius: 24 } },
  { id: 'w34', week: 34, name: 'Week 34 • Pineapple', emoji: '🍍', sizeLabel: 'Pineapple', accentColor: '#4F46E5', bgTint: '#EEF2FF', style: { borderColor: '#818CF8', borderWidth: 11, backgroundColor: '#EEF2FF', borderRadius: 20 } },
  { id: 'w36', week: 36, name: 'Week 36 • Honeydew', emoji: '🍈', sizeLabel: 'Honeydew Melon', accentColor: '#16A34A', bgTint: '#F0FDF4', style: { borderColor: '#4ADE80', borderWidth: 11, backgroundColor: '#F0FDF4', borderRadius: 22 } },
  { id: 'w38', week: 38, name: 'Week 38 • Pumpkin', emoji: '🎃', sizeLabel: 'Pumpkin', accentColor: '#C2410C', bgTint: '#FFF7ED', style: { borderColor: '#FB923C', borderWidth: 12, backgroundColor: '#FFF7ED', borderRadius: 24 } },
  { id: 'w40', week: 40, name: 'Week 40 • Watermelon', emoji: '🍉', sizeLabel: 'Ready for Baby!', accentColor: '#BE185D', bgTint: '#FFF1F2', style: { borderColor: '#F43F5E', borderWidth: 12, backgroundColor: '#FFF1F2', borderRadius: 26 } },
];

const FRAMES: BumpFrame[] = [
  ...BIWEEKLY_FRAMES,
  { id: 'floral', name: 'Floral Dreams', emoji: '🌸', bgImage: require('~/assets/images/frame_floral.jpg') },
  { id: 'astro', name: 'Astro Night', emoji: '🌙', bgImage: require('~/assets/images/frame_astro.jpg') },
  { id: 'minimal', name: 'Minimalist White', emoji: '🤍', style: { borderColor: '#FFFFFF', borderWidth: 8, backgroundColor: '#FFFFFF' } },
  { id: 'polaroid', name: 'Vintage Polaroid', emoji: '📷', style: { borderTopWidth: 8, borderLeftWidth: 8, borderRightWidth: 8, borderBottomWidth: 30, borderColor: '#FFFFFF', backgroundColor: '#FFFFFF' } },
];

export const BabyBumpScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(state => state.user);

  const getCurrentBiweekFrame = (): BumpFrame => {
    if (!user?.lmp_date) return BIWEEKLY_FRAMES[0];
    const lmp = new Date(user.lmp_date);
    if (isNaN(lmp.getTime())) return BIWEEKLY_FRAMES[0];
    const days = Math.max(0, Math.floor((Date.now() - lmp.getTime()) / (1000 * 60 * 60 * 24)));
    const weeks = Math.max(4, Math.min(40, Math.floor(days / 7)));
    const roundedBiweek = Math.max(4, Math.min(40, Math.round(weeks / 2) * 2));
    return BIWEEKLY_FRAMES.find(f => f.week === roundedBiweek) || BIWEEKLY_FRAMES[0];
  };

  const [framesList, setFramesList] = useState<BumpFrame[]>(FRAMES);
  const [selectedFrame, setSelectedFrame] = useState<BumpFrame>(() => getCurrentBiweekFrame());
  const [journey, setJourney] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const [showPermissionModal, setShowPermissionModal] = useState(false);

  useEffect(() => {
    fetchJourney();
    fetchAdminFrames();
  }, []);

  const fetchAdminFrames = async () => {
    try {
      const res = await api.get('/api/v1/content/bump-frames');
      if (res?.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const dynamicFrames: BumpFrame[] = res.data.data.map((f: any) => ({
          id: f.id,
          name: f.name,
          week: f.week,
          emoji: f.emoji || '✨',
          sizeLabel: f.sizeLabel,
          accentColor: f.accentColor || '#EC4899',
          bgTint: f.bgTint || '#FDF2F8',
          bgImage: f.bgImageUrl ? { uri: f.bgImageUrl } : undefined,
          style: !f.bgImageUrl
            ? {
                borderColor: f.borderColor || f.accentColor || '#F472B6',
                borderWidth: 10,
                backgroundColor: f.bgTint || '#FDF2F8',
                borderRadius: Number(f.borderRadius) || 18,
              }
            : undefined,
        }));
        const dynamicIds = new Set(dynamicFrames.map(d => d.id));
        const merged = [...dynamicFrames, ...FRAMES.filter(f => !dynamicIds.has(f.id))];
        setFramesList(merged);
        const current = getCurrentBiweekFrame();
        const updatedCurrent = merged.find(m => m.id === current.id || (m.week && m.week === current.week));
        if (updatedCurrent) setSelectedFrame(updatedCurrent);
      }
    } catch (e) {}
  };

  const fetchJourney = async () => {
    try {
      const res = await api.get('/api/v1/bump/journey');
      if (res.data.success) {
        setJourney(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateMonth = () => {
    if (!user?.lmp_date) return 1;
    const lmp = new Date(user.lmp_date);
    if (isNaN(lmp.getTime())) return 1;
    const diffTime = Date.now() - lmp.getTime();
    const days = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const month = Math.max(1, Math.ceil(days / 30.44));
    return month > 9 ? 9 : month;
  };

  const handleCapture = () => {
    setShowPermissionModal(true);
  };

  const handleAllowCamera = async () => {
    setShowPermissionModal(false);
    
    try {
      // 1. OPEN REAL CAMERA
      const image = await ImagePicker.openCamera({
        width: 800,
        height: 1000,
        cropping: true,
        includeBase64: true,
        compressImageQuality: 0.8,
      });

      const img = image as any;
      if (!img || !img.data) return;

      // 2. START UPLOADING
      setIsUploading(true);
      
      const res = await api.post('/api/v1/bump/upload', {
        imageBase64: `data:${img.mime};base64,${img.data}`,
        frameType: selectedFrame.id,
        month: calculateMonth(),
        notes: selectedFrame.week
          ? `${selectedFrame.emoji || '✨'} Week ${selectedFrame.week} (${selectedFrame.sizeLabel}) bump memory captured!`
          : 'Just captured my beautiful bump today! ✨',
      });

      if (res.data.success) {
        setJourney([res.data.data, ...journey]);
        Alert.alert("Beautiful! 📸", "Your memory has been safely stored in your AstroBaby vault!");
      }
    } catch (err: any) {
      if (err.message !== 'User cancelled image selection') {
        Alert.alert("Error", "Could not upload photo. " + (err.message || ''));
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top || 40 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#374151" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bump Diary</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* HERO SECTION */}
        <View style={styles.heroSection}>
          <View style={styles.badgeContainer}>
            <Sparkles size={16} color="#D97706" />
            <Text style={styles.badgeText}>Capture the Magic</Text>
          </View>
          <Text style={styles.heroSubtitle}>Store your beautiful journey safely on our secure cloud. Watch your miracle grow.</Text>
        </View>

        {/* FRAME SELECTION */}
        <Text style={styles.sectionTitle}>1. 2-Week Milestone Frame (Auto-Picked)</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.framesScroll}
          snapToInterval={FRAME_WIDTH + 16} // 16 is the gap
          decelerationRate="fast"
          snapToAlignment="start"
        >
          {framesList.map(frame => (
            <TouchableOpacity 
              key={frame.id} 
              activeOpacity={0.8}
              onPress={() => setSelectedFrame(frame)}
              style={[
                styles.frameCard, 
                selectedFrame.id === frame.id && styles.frameCardSelected
              ]}
            >
              {frame.bgImage ? (
                <Image 
                  source={frame.bgImage} 
                  style={[styles.framePreview]} 
                  resizeMode="cover" 
                />
              ) : (
                <View style={[styles.framePreview, frame.style]}>
                  {frame.emoji ? (
                    <View style={{ alignItems: 'center', paddingHorizontal: 6 }}>
                      <Text style={{ fontSize: 34, marginBottom: 6 }}>{frame.emoji}</Text>
                      {frame.week && (
                        <Text style={{ fontSize: 11, fontWeight: '800', color: frame.accentColor || '#374151', textAlign: 'center' }}>
                          WEEK {frame.week}
                        </Text>
                      )}
                      {frame.sizeLabel && (
                        <Text style={{ fontSize: 10, fontWeight: '600', color: '#6B7280', textAlign: 'center', marginTop: 2 }}>
                          {frame.sizeLabel}
                        </Text>
                      )}
                    </View>
                  ) : (
                    <ImageIcon size={24} color="#D1D5DB" />
                  )}
                </View>
              )}
              <Text style={[styles.frameName, selectedFrame.id === frame.id && styles.frameNameSelected]}>
                {frame.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* CAPTURE BUTTON */}
        <TouchableOpacity 
          style={styles.captureBtn} 
          activeOpacity={0.8}
          onPress={handleCapture}
          disabled={isUploading}
        >
          {isUploading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Camera size={24} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.captureBtnText}>Capture Photo</Text>
            </>
          )}
        </TouchableOpacity>

        {/* TIMELINE SECTION */}
        <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Your Journey So Far</Text>
        
        {loading ? (
          <ActivityIndicator color="#EC4899" style={{ marginTop: 40 }} />
        ) : journey.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No memories yet. Take your first photo today!</Text>
          </View>
        ) : (
          <View style={styles.timeline}>
            {journey.map((item, index) => (
              <View key={item._id || item.id || String(index)} style={styles.timelineItem}>
                {/* Vertical Line */}
                {index !== journey.length - 1 && <View style={styles.timelineLine} />}
                
                {/* Month Dot */}
                <View style={styles.timelineDot}>
                  <Text style={styles.timelineMonth}>M{item.month}</Text>
                </View>

                {/* Photo Card */}
                <View style={styles.timelineContent}>
                  {/* Custom Frame Wrapper */}
                  {(() => {
                    const frameDef = framesList.find(f => f.id === item.frameType);
                    
                    if (frameDef?.bgImage) {
                      // Image background frame
                      return (
                        <View style={styles.timelinePhotoWrapper}>
                          <Image source={frameDef.bgImage} style={styles.frameBgImage} />
                          <View style={styles.innerPhotoBox}>
                            <Image source={{ uri: item.imageUrl }} style={styles.timelineImage} resizeMode="cover" />
                          </View>
                        </View>
                      );
                    } else {
                      // Distinct 2-week milestone themed frame
                      return (
                        <View style={[
                          styles.timelinePhotoWrapper, 
                          frameDef?.style
                        ]}>
                          <Image source={{ uri: item.imageUrl }} style={styles.timelineImage} resizeMode="cover" />
                          {frameDef?.week && (
                            <View style={{
                              position: 'absolute',
                              bottom: 10,
                              left: 10,
                              right: 10,
                              backgroundColor: 'rgba(255,255,255,0.92)',
                              borderRadius: 12,
                              paddingVertical: 6,
                              paddingHorizontal: 10,
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              borderWidth: 1,
                              borderColor: frameDef.accentColor || '#EC4899',
                            }}>
                              <Text style={{ fontSize: 12, fontWeight: '800', color: frameDef.accentColor || '#EC4899' }}>
                                {frameDef.emoji} Week {frameDef.week}
                              </Text>
                              <Text style={{ fontSize: 11, fontWeight: '700', color: '#374151' }}>
                                {frameDef.sizeLabel}
                              </Text>
                            </View>
                          )}
                        </View>
                      );
                    }
                  })()}
                  <View style={styles.timelineTextWrapper}>
                    <Text style={styles.timelineDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                    <Text style={styles.timelineNotes}>{item.notes}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

      </ScrollView>

      {/* CUSTOM PERMISSION MODAL */}
      <Modal
        visible={showPermissionModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPermissionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconBox}>
              <Camera size={32} color="#EC4899" />
            </View>
            <Text style={styles.modalTitle}>Allow 'AstroBaby' to access your camera?</Text>
            <Text style={styles.modalSubtitle}>
              AstroBaby needs camera access so you can capture beautiful memories of your baby bump journey.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalBtnCancel]} 
                onPress={() => setShowPermissionModal(false)}
              >
                <Text style={styles.modalBtnCancelText}>Don't Allow</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalBtnAllow]} 
                onPress={handleAllowCamera}
              >
                <Text style={styles.modalBtnAllowText}>Allow</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#FEF3C7',
    zIndex: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#4B5563',
  },
  scrollContent: {
    paddingBottom: 80,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeText: {
    color: '#B45309',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  framesScroll: {
    paddingHorizontal: 20,
    gap: 16,
    marginBottom: 24,
  },
  frameCard: {
    width: FRAME_WIDTH,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  frameCardSelected: {
    borderColor: '#EC4899',
  },
  framePreview: {
    width: FRAME_WIDTH - 24,
    height: (FRAME_WIDTH - 24) * 1.2,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  frameName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  frameNameSelected: {
    color: '#EC4899',
    fontWeight: '800',
  },
  captureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EC4899',
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 24,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  captureBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  timeline: {
    paddingHorizontal: 20,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 32,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    left: 19,
    top: 40,
    bottom: -40,
    width: 2,
    backgroundColor: '#FCE7F3', // Soft pink line
    zIndex: -1,
  },
  timelineDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EC4899',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  timelineMonth: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  timelinePhotoWrapper: {
    width: '100%',
    aspectRatio: 3/4,
    backgroundColor: '#F3F4F6',
    marginBottom: 12,
    overflow: 'hidden', // to keep image inside border if any
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  frameBgImage: {
    ...(StyleSheet.absoluteFill as any),
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  innerPhotoBox: {
    position: 'absolute',
    top: '12%',
    bottom: '12%',
    left: '12%',
    right: '12%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  timelineImage: {
    width: '100%',
    height: '100%',
  },
  timelineTextWrapper: {
    paddingHorizontal: 4,
  },
  timelineDate: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  timelineNotes: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalIconBox: {
    width: 64,
    height: 64,
    backgroundColor: '#FDF2F8',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnCancel: {
    backgroundColor: '#F3F4F6',
  },
  modalBtnCancelText: {
    color: '#4B5563',
    fontSize: 15,
    fontWeight: '700',
  },
  modalBtnAllow: {
    backgroundColor: '#EC4899',
  },
  modalBtnAllowText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  }
});
