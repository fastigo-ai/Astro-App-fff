import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Video from 'react-native-video';
import {
  ChevronLeft,
  Bookmark,
  Sparkles,
  BookOpen,
  Headphones,
  Check,
  Play,
  Pause,
  Lightbulb,
} from 'lucide-react-native';

interface QuizData {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface ReadingPageItem {
  id?: string;
  pageNumber?: number;
  heading?: string;
  body: string;
  imageUrl?: string;
}

interface ParchmentStoryReaderProps {
  overline?: string;
  title: string;
  themePill?: string;
  readTimeLabel?: string;
  imageUrl?: string;
  storyHeading?: string;
  storyBody: string;
  readingPages?: ReadingPageItem[];
  moralText?: string;
  audioUrl?: string;
  quiz?: QuizData;
  steps?: string[];
  checkedSteps?: Record<number, boolean>;
  onToggleStep?: (idx: number) => void;
  completed?: boolean;
  ctaLabel?: string;
  onComplete?: () => void;
  onBack: () => void;
}

const DEFAULT_STORY_IMAGE =
  'https://images.unsplash.com/photo-1518495973542-4542c06a5843?q=80&w=1000&auto=format&fit=crop';

export const ParchmentStoryReader: React.FC<ParchmentStoryReaderProps> = ({
  overline = 'STORY READING ACTIVITY',
  title,
  themePill,
  readTimeLabel = '15 MIN READ',
  imageUrl,
  storyHeading,
  storyBody,
  readingPages,
  moralText,
  audioUrl,
  quiz,
  steps = [],
  checkedSteps = {},
  onToggleStep,
  completed = false,
  ctaLabel = 'Mark Activity as Complete',
  onComplete,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const [bookmarked, setBookmarked] = useState(false);
  const [fontSize, setFontSize] = useState(15.5);
  const [mode, setMode] = useState<'read' | 'listen'>('read');
  const [pageIdx, setPageIdx] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);

  useEffect(() => {
    setPageIdx(0);
  }, [title, readingPages]);

  const pages = useMemo<Array<{ heading?: string; body: string; imageUrl?: string }>>(() => {
    if (Array.isArray(readingPages) && readingPages.length > 0) {
      const sorted = [...readingPages].sort(
        (a, b) => (a.pageNumber ?? 0) - (b.pageNumber ?? 0)
      );
      return sorted.map((rp) => ({
        heading: rp.heading || storyHeading,
        body: String(rp.body || '').trim() || ' ',
        imageUrl: rp.imageUrl || imageUrl,
      }));
    }

    const clean = String(storyBody || '').trim();
    if (!clean) {
      return [
        {
          heading: storyHeading,
          body: 'Begin your mindful reading session in a calm, comfortable space.',
          imageUrl,
        },
      ];
    }
    const rawParas = clean
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const result: string[] = [];
    for (const para of rawParas) {
      if (para.length <= 360) {
        result.push(para);
      } else {
        const sentences = para.match(/[^.!?]+[.!?]+/g) || [para];
        let buf = '';
        for (const s of sentences) {
          if ((buf + ' ' + s).trim().length > 340 && buf.trim()) {
            result.push(buf.trim());
            buf = s;
          } else {
            buf = (buf + ' ' + s).trim();
          }
        }
        if (buf.trim()) result.push(buf.trim());
      }
    }
    const textPages = result.length > 0 ? result : [clean];
    return textPages.map((body) => ({
      heading: storyHeading,
      body,
      imageUrl,
    }));
  }, [readingPages, storyBody, storyHeading, imageUrl]);

  const safePageIdx = Math.min(pageIdx, Math.max(0, pages.length - 1));
  const currentPage = pages[safePageIdx];
  const currentText = currentPage?.body || '';
  const currentHeading = currentPage?.heading || storyHeading;
  const currentImageUrl = currentPage?.imageUrl || imageUrl || DEFAULT_STORY_IMAGE;
  const firstChar = currentText.charAt(0);
  const restText = currentText.slice(1);
  const readPct = Math.round(((safePageIdx + 1) / Math.max(1, pages.length)) * 100);

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            setIsAudioPlaying(false);
            onBack();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ChevronLeft size={19} color="#1F2937" />
          <Text style={styles.backTxt}>Back</Text>
        </TouchableOpacity>

        <View style={styles.topRightRow}>
          <TouchableOpacity
            onPress={() => setBookmarked((b) => !b)}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Bookmark
              size={18}
              color={bookmarked ? '#D97706' : '#374151'}
              fill={bookmarked ? '#D97706' : 'transparent'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFontSize((f) => (f >= 18 ? 14 : f + 1.5))}
            style={styles.iconBtn}
          >
            <Text style={styles.aaTxt}>Aa</Text>
          </TouchableOpacity>
          <View style={styles.readPill}>
            <Sparkles size={11} color="#B45309" />
            <Text style={styles.readPillTxt}>{readTimeLabel}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Editorial Header */}
        <View style={styles.heroHeader}>
          <Text style={styles.overline}>{overline}</Text>
          <Text style={styles.heroTitle}>{title}</Text>
          {!!themePill && (
            <View style={styles.themePill}>
              <Text style={styles.themePillTxt}>{themePill}</Text>
            </View>
          )}
        </View>

        {/* Read Story / Listen (Audio) Toggle — only shown when Admin provides audio */}
        {Boolean(audioUrl) && (
          <View style={styles.segmentWrap}>
            <TouchableOpacity
              style={[styles.segmentBtn, mode === 'read' && styles.segmentBtnActive]}
              onPress={() => {
                setIsAudioPlaying(false);
                setMode('read');
              }}
            >
              <BookOpen size={15} color={mode === 'read' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.segmentTxt, mode === 'read' && styles.segmentTxtActive]}>
                Read Story
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segmentBtn, mode === 'listen' && styles.segmentBtnActive]}
              onPress={() => setMode('listen')}
            >
              <Headphones size={15} color={mode === 'listen' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.segmentTxt, mode === 'listen' && styles.segmentTxtActive]}>
                Listen (Audio)
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {Boolean(audioUrl) && mode === 'listen' && (
          <View style={styles.audioBar}>
            <Video
              source={{ uri: audioUrl! }}
              paused={!isAudioPlaying}
              repeat={false}
              onEnd={() => setIsAudioPlaying(false)}
              style={{ width: 0, height: 0 }}
            />
            <TouchableOpacity
              style={styles.audioPlayCircle}
              onPress={() => setIsAudioPlaying((p) => !p)}
            >
              {isAudioPlaying ? (
                <Pause size={18} color="#FFFFFF" />
              ) : (
                <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
              )}
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.audioTitle}>
                {isAudioPlaying ? 'Playing Calm Narration...' : 'Tap to Listen to Calm Audio'}
              </Text>
              <Text style={styles.audioSub}>Close your eyes or read along peacefully</Text>
            </View>
          </View>
        )}

        {/* Main Parchment Story Card */}
        <View style={styles.storyCard}>
          <Image
            source={{ uri: currentImageUrl }}
            style={styles.storyImg}
            resizeMode="cover"
          />

          <View style={styles.storyBodyWrap}>
            {!!currentHeading && <Text style={styles.storyHeading}>{currentHeading}</Text>}
            <Text style={[styles.storyText, { fontSize, lineHeight: fontSize * 1.55 }]}>
              <Text style={styles.dropCap}>{firstChar}</Text>
              {restText}
            </Text>

            {!!moralText && (
              <View style={styles.moralBox}>
                <Text style={styles.moralTitle}>✨ Reflection & Moral</Text>
                <Text style={styles.moralBody}>{moralText}</Text>
              </View>
            )}

            {/* Pagination Footer */}
            <View style={styles.pageFooter}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={styles.pageCountTxt}>
                  Page {safePageIdx + 1} of {pages.length} • {readPct}% read
                </Text>
                <View style={styles.pageTrack}>
                  <View style={[styles.pageFill, { width: `${readPct}%` }]} />
                </View>
              </View>
              <View style={styles.pageBtnsRow}>
                <TouchableOpacity
                  disabled={safePageIdx === 0}
                  onPress={() => setPageIdx((p) => Math.max(0, p - 1))}
                  style={[styles.pageNavBtn, safePageIdx === 0 && { opacity: 0.4 }]}
                >
                  <Text style={styles.pageNavTxt}>◀ Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  disabled={safePageIdx >= pages.length - 1}
                  onPress={() => setPageIdx((p) => Math.min(pages.length - 1, p + 1))}
                  style={[styles.pageNavBtn, safePageIdx >= pages.length - 1 && { opacity: 0.4 }]}
                >
                  <Text style={[styles.pageNavTxt, { color: '#1F2937' }]}>Next ▶</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Brain Teaser Quiz (from Admin Panel) */}
        {quiz && quiz.question && Array.isArray(quiz.options) && quiz.options.length >= 2 && (
          <View style={styles.quizCard}>
            <View style={styles.quizBadge}>
              <Lightbulb size={13} color="#B45309" />
              <Text style={styles.quizBadgeTxt}>Quick Brain Teaser</Text>
            </View>
            <Text style={styles.quizQuestion}>{quiz.question}</Text>
            <View style={styles.quizOptionsRow}>
              {quiz.options.slice(0, 2).map((opt, idx) => {
                const isSelected = selectedQuizIdx === idx;
                const isCorrect = idx === quiz.correctIndex;
                const showCorrect = selectedQuizIdx !== null && isCorrect;
                const showWrong = isSelected && !isCorrect;
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.85}
                    onPress={() => setSelectedQuizIdx(idx)}
                    style={[
                      styles.quizOptionBtn,
                      showCorrect && styles.quizOptionCorrect,
                      showWrong && styles.quizOptionWrong,
                    ]}
                  >
                    <Text
                      style={[
                        styles.quizOptionTxt,
                        showCorrect && { color: '#065F46', fontWeight: '800' },
                        showWrong && { color: '#991B1B', fontWeight: '800' },
                      ]}
                    >
                      {idx === 0 ? 'A. ' : 'B. '}
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {selectedQuizIdx !== null && (
              <Text
                style={[
                  styles.quizFeedbackTxt,
                  selectedQuizIdx === quiz.correctIndex ? { color: '#059669' } : { color: '#B45309' },
                ]}
              >
                {selectedQuizIdx === quiz.correctIndex
                  ? '✓ Correct! Great comprehension.'
                  : `Answer: ${quiz.correctIndex === 0 ? 'A' : 'B'}. ${quiz.options[quiz.correctIndex] || ''}`}
              </Text>
            )}
          </View>
        )}

        {/* Interactive Practice Checklist */}
        {steps.length > 0 && (
          <View style={styles.checklistCard}>
            <View style={styles.checklistHeader}>
              <BookOpen size={16} color="#B45309" />
              <Text style={styles.checklistTitle}>Interactive Practice Checklist:</Text>
            </View>
            {steps.map((step, idx) => {
              const checked = !!checkedSteps[idx];
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.stepRow, checked && styles.stepRowDone]}
                  activeOpacity={0.8}
                  onPress={() => onToggleStep?.(idx)}
                >
                  <View style={[styles.stepNum, checked && { backgroundColor: '#059669' }]}>
                    <Text style={styles.stepNumTxt}>{idx + 1}</Text>
                  </View>
                  <Text style={[styles.stepTxt, checked && styles.stepTxtDone]}>{step}</Text>
                  <View style={[styles.stepRadio, checked && styles.stepRadioDone]}>
                    {checked && <Check size={12} color="#FFFFFF" />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {onComplete && (
          <TouchableOpacity
            style={[styles.ctaBtn, completed && { backgroundColor: '#059669' }]}
            activeOpacity={0.85}
            onPress={onComplete}
          >
            <Check size={18} color="#FFFFFF" />
            <Text style={styles.ctaTxt}>
              {completed ? 'Completed' : ctaLabel}
            </Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 28 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7EF' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  backTxt: { fontSize: 15, fontWeight: '700', color: '#1F2937' },
  topRightRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { padding: 4 },
  aaTxt: { fontSize: 15, fontWeight: '800', color: '#374151' },
  readPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F5EAD5',
    borderWidth: 1,
    borderColor: '#E8D5B5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  readPillTxt: { fontSize: 10.5, fontWeight: '800', color: '#92400E' },
  scrollContent: { paddingHorizontal: 16 },
  heroHeader: { alignItems: 'center', paddingVertical: 10 },
  overline: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.9,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#1F2937',
    textAlign: 'center',
    lineHeight: 28,
  },
  themePill: {
    marginTop: 10,
    backgroundColor: '#F3E9D7',
    borderWidth: 1,
    borderColor: '#E5D3B3',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
  },
  themePillTxt: { fontSize: 11.5, fontWeight: '700', color: '#78350F' },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: '#F3EBDD',
    borderRadius: 999,
    padding: 4,
    marginTop: 8,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E7DAC2',
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 999,
  },
  segmentBtnActive: { backgroundColor: '#2C3A47' },
  segmentTxt: { fontSize: 13, fontWeight: '700', color: '#6B7280' },
  segmentTxtActive: { color: '#FFFFFF' },
  audioBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E7DAC2',
  },
  audioPlayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#B45309',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioTitle: { fontSize: 13.5, fontWeight: '800', color: '#1F2937' },
  audioSub: { fontSize: 11.5, color: '#6B7280', marginTop: 1 },
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EDE3D2',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  storyImg: { width: '100%', height: 185 },
  storyBodyWrap: { padding: 16 },
  storyHeading: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#1F2937',
    marginBottom: 8,
  },
  storyText: { color: '#374151', fontWeight: '400' },
  dropCap: {
    fontSize: 28,
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#D97706',
  },
  moralBox: {
    marginTop: 14,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 12,
  },
  moralTitle: { fontSize: 12.5, fontWeight: '800', color: '#92400E', marginBottom: 3 },
  moralBody: { fontSize: 13, color: '#78350F', lineHeight: 19 },
  pageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3EFE6',
  },
  pageCountTxt: { fontSize: 11, fontWeight: '700', color: '#6B7280', marginBottom: 5 },
  pageTrack: { height: 4, borderRadius: 2, backgroundColor: '#F3EFE6', overflow: 'hidden' },
  pageFill: { height: '100%', backgroundColor: '#D97706', borderRadius: 2 },
  pageBtnsRow: { flexDirection: 'row', gap: 10 },
  pageNavBtn: { paddingVertical: 4, paddingHorizontal: 4 },
  pageNavTxt: { fontSize: 12, fontWeight: '700', color: '#9CA3AF' },
  checklistCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDE3D2',
    marginBottom: 16,
    gap: 10,
  },
  checklistHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  checklistTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937' },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FCF9F3',
    borderWidth: 1,
    borderColor: '#ECE2D0',
    borderRadius: 12,
    padding: 11,
  },
  stepRowDone: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#D9825B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  stepTxt: { flex: 1, fontSize: 13, color: '#374151', lineHeight: 18 },
  stepTxtDone: { color: '#065F46', textDecorationLine: 'line-through' },
  stepRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#D9825B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRadioDone: { backgroundColor: '#059669', borderColor: '#059669' },
  ctaBtn: {
    backgroundColor: '#D9825B',
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  quizCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDE3D2',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  quizBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: '#F5EAD5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
  },
  quizBadgeTxt: { fontSize: 11.5, fontWeight: '800', color: '#92400E' },
  quizQuestion: { fontSize: 14.5, fontWeight: '800', color: '#1F2937', marginBottom: 12, lineHeight: 20 },
  quizOptionsRow: { flexDirection: 'row', gap: 10 },
  quizOptionBtn: {
    flex: 1,
    backgroundColor: '#FCF9F3',
    borderWidth: 1,
    borderColor: '#E5D8C0',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  quizOptionCorrect: {
    backgroundColor: '#FDE68A',
    borderColor: '#D97706',
  },
  quizOptionWrong: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  quizOptionTxt: { fontSize: 13.5, fontWeight: '600', color: '#1F2937' },
  quizFeedbackTxt: { marginTop: 10, fontSize: 12, fontWeight: '700' },
});
