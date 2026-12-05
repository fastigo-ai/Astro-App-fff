import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import ImagePicker from 'react-native-image-crop-picker';
import { ArrowLeft, Download, Send, Upload, Video } from 'lucide-react-native';
import { AppStackParamList } from '~/app/navigation/types';
import { api, baseURL } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

type Props = NativeStackScreenProps<AppStackParamList, 'AstrologyChat'>;

export const AstrologyChatScreen: React.FC<Props> = ({ navigation }) => {
  const [record, setRecord] = useState<any>(null);
  const [chatText, setChatText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [wsLive, setWsLive] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    api
      .get('/api/v1/krishna/kundli/status')
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          setRecord(res.data.data);
        }
      })
      .catch(() => {});

    let ws: WebSocket | null = null;
    try {
      const wsUrl = baseURL.replace(/^http/, 'ws') + '/ws/astrology';
      ws = new WebSocket(wsUrl);
      ws.onopen = () => setWsLive(true);
      ws.onclose = () => setWsLive(false);
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'CONSULTATION_UPDATED' && msg.data) {
            setRecord((prev: any) => {
              const prevId = prev?._id || prev?.id;
              const nextId = msg.data?._id || msg.data?.id;
              if (!prevId || prevId === nextId) return msg.data;
              return prev;
            });
          }
        } catch {}
      };
    } catch {}

    return () => {
      ws?.close();
    };
  }, []);

  const handleSend = async () => {
    if (!chatText.trim()) return;
    try {
      setSending(true);
      const user = useAuthStore.getState().user;
      const res = await api.post('/api/v1/krishna/kundli/chat', {
        text: chatText.trim(),
        senderName: user?.name || record?.motherName || 'Parent',
      });
      if (res.data?.success && res.data?.data) {
        setRecord(res.data.data);
        setChatText('');
      }
    } catch (e: any) {
      Alert.alert('Chat Error', e?.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const handleUploadUserKundali = async () => {
    try {
      const picked = await ImagePicker.openPicker({
        mediaType: 'photo',
        includeBase64: true,
        compressImageQuality: 0.8,
      });
      if (!picked || !(picked as any).data) return;
      setUploading(true);
      const user = useAuthStore.getState().user;
      const mime = picked.mime || 'image/jpeg';
      const res = await api.post('/api/v1/krishna/kundli/upload', {
        fileBase64: `data:${mime};base64,${(picked as any).data}`,
        fileName: (picked as any).filename || `My_Kundali_${Date.now()}.jpg`,
        senderName: user?.name || record?.motherName || 'Parent',
      });
      if (res.data?.success && res.data?.data) {
        setRecord(res.data.data);
      }
    } catch (e: any) {
      if (e?.message !== 'User cancelled image selection') {
        Alert.alert('Upload Error', e?.message || 'Could not upload your Kundali.');
      }
    } finally {
      setUploading(false);
    }
  };

  const astrologerName = record?.assignedAstrologer || 'Acharya Vidyadhar Bhatt';
  const isAccepted = record && record.status !== 'pending';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
      {/* Chat Header with Assigned Astrologer Name + Live indicator */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#1E1B4B" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {isAccepted ? astrologerName : 'Astrology Consultation'}
          </Text>
          <View style={styles.liveRow}>
            <View
              style={[
                styles.liveDot,
                { backgroundColor: wsLive && isAccepted ? '#16A34A' : '#F59E0B' },
              ]}
            />
            <Text style={styles.liveText}>
              {isAccepted
                ? `${wsLive ? 'Live' : 'Connected'} • Assigned Astrologer`
                : 'Waiting for Astrologer to accept...'}
            </Text>
          </View>
        </View>
        {!!record?.withKundaliPdf && (
          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={handleUploadUserKundali}
            disabled={uploading}
          >
            <Upload size={13} color="#6D28D9" />
            <Text style={styles.uploadBtnText}>{uploading ? 'Uploading...' : 'Upload Kundali'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* In-Chat Action Bar: Zoom Link & Plan-Based Download PDF */}
      {(record?.zoomLink || (record?.withKundaliPdf && record?.kundliPdfUrl)) && (
        <View style={styles.actionBar}>
          {!!record?.zoomLink && (
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => Linking.openURL(record.zoomLink).catch(() => {})}
            >
              <Video size={14} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Join Zoom Consult</Text>
            </TouchableOpacity>
          )}
          {record?.withKundaliPdf && !!record?.kundliPdfUrl && (
            <TouchableOpacity
              style={styles.pdfBtn}
              onPress={() => Linking.openURL(record.kundliPdfUrl).catch(() => {})}
            >
              <Download size={14} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Download Kundali PDF</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messagesWrap}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {(record?.messages || []).map((m: any) => {
            const isUser = m.sender === 'user';
            return (
              <View
                key={m.id}
                style={[styles.bubble, isUser ? styles.userBubble : styles.astroBubble]}
              >
                <Text style={[styles.senderName, isUser ? styles.userSender : styles.astroSender]}>
                  {m.senderName}
                </Text>
                <Text style={[styles.msgText, isUser ? styles.userText : styles.astroText]}>
                  {m.text}
                </Text>
                {!!m.zoomLink && (
                  <TouchableOpacity
                    style={styles.inlineZoomBtn}
                    onPress={() => Linking.openURL(m.zoomLink).catch(() => {})}
                  >
                    <Text style={styles.inlineBtnText}>🎥 Join Zoom Consultation</Text>
                  </TouchableOpacity>
                )}
                {!!record?.withKundaliPdf && !!m.pdfUrl && (
                  <TouchableOpacity
                    style={styles.inlinePdfBtn}
                    onPress={() => Linking.openURL(m.pdfUrl).catch(() => {})}
                  >
                    <Download size={14} color="#FFFFFF" />
                    <Text style={styles.inlineBtnText}>
                      Download {m.pdfName || 'Kundali PDF'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Message your astrologer..."
            placeholderTextColor="#9CA3AF"
            value={chatText}
            onChangeText={setChatText}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={sending}>
            <Send size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAF9F6' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDE9FE',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#1E1B4B' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  liveText: { fontSize: 11, fontWeight: '600', color: '#4B5563' },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  uploadBtnText: { fontSize: 11, fontWeight: '700', color: '#6D28D9' },
  actionBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  zoomBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    paddingVertical: 9,
  },
  pdfBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#059669',
    borderRadius: 10,
    paddingVertical: 9,
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  messagesWrap: { padding: 14, gap: 10 },
  bubble: { borderRadius: 14, padding: 12, maxWidth: '84%' },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#7C3AED' },
  astroBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  senderName: { fontSize: 10, fontWeight: '700', marginBottom: 3 },
  userSender: { color: '#DDD6FE' },
  astroSender: { color: '#6B7280' },
  msgText: { fontSize: 14, lineHeight: 19 },
  userText: { color: '#FFFFFF' },
  astroText: { color: '#111827' },
  inlineZoomBtn: { marginTop: 8, backgroundColor: '#4F46E5', padding: 8, borderRadius: 8 },
  inlinePdfBtn: {
    marginTop: 8,
    backgroundColor: '#059669',
    padding: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inlineBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  input: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  sendBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
