import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

export const NotificationScreen: React.FC<any> = ({ navigation: propNavigation }) => {
  const hookNavigation = useNavigation();
  const navigation = propNavigation || hookNavigation;
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(() => {
    if (!user?.phone) {
      setLoading(false);
      return;
    }
    api
      .get('/api/v1/notifications', {
        params: {
          phone: user.phone,
          programId: activeProgramId,
        },
      })
      .then((res) => {
        if (res?.data?.success && Array.isArray(res.data.data)) {
          setNotifications(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.phone, activeProgramId]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [fetchNotifications])
  );

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    if (!user?.phone) return;
    api
      .put('/api/v1/notifications/read-all', {
        phone: user.phone,
        programId: activeProgramId,
      })
      .catch(() => {});
  };

  const handleMarkSingleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
    if (!user?.phone) return;
    api.put(`/api/v1/notifications/${id}/read`, { phone: user.phone }).catch(() => {});
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'live': return { icon: '🔴', bgColor: '#FFE4E6' }; // Soft Rose
      case 'content': return { icon: '🎧', bgColor: '#FEF3C7' }; // Soft Gold
      case 'tip': return { icon: '💡', bgColor: '#FFEDD5' }; // Soft Orange
      default: return { icon: '🔔', bgColor: '#F3E8FF' }; // Soft Purple
    }
  };

  return (
    <View style={styles.container}>
      {/* Sleek Header */}
      <View style={[styles.header, { paddingTop: insets.top || 40 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#374151" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity 
          style={styles.placeholder} 
          onPress={handleMarkAllRead}
          accessibilityRole="button"
          accessibilityLabel="Mark all read"
        >
          <Text style={styles.markAllText}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading && notifications.length === 0 ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0F766E" />
          </View>
        ) : notifications.length === 0 ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#64748B' }}>
              No new notifications yet
            </Text>
          </View>
        ) : (
          notifications.map((notif) => {
            const { icon, bgColor } = getIconForType(notif.type);
            return (
              <TouchableOpacity
                key={notif.id}
                style={[styles.notifCard, notif.read && styles.notifCardRead]}
                onPress={() => handleMarkSingleRead(notif.id)}
                activeOpacity={0.8}
              >
                {!notif.read && <View style={styles.unreadDot} />}
                <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
                  <Text style={styles.icon}>{icon}</Text>
                </View>
                <View style={styles.notifContent}>
                  <Text style={[styles.notifTitle, notif.read && styles.textRead]}>{notif.title}</Text>
                  <Text style={[styles.notifMessage, notif.read && styles.textRead]} numberOfLines={2}>
                    {notif.message}
                  </Text>
                  <Text style={styles.notifTime}>{notif.time}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Soft creamy ethereal background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#FEF3C7',
  },
  backButton: {
    width: 44,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  backIcon: {
    fontSize: 22,
    color: '#374151',
    marginTop: -2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#4B5563',
    letterSpacing: 0.5,
  },
  placeholder: {
    height: 40,
    justifyContent: 'center',
  },
  markAllText: {
    fontSize: 12,
    color: '#F59E0B', // Warm gold instead of blue
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 30,
    paddingBottom: 50,
  },
  notifCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFDF9', // Warm white
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FEF3C7', // Faint gold border
  },
  notifCardRead: {
    backgroundColor: '#FDFBF7', // Slightly muted cream
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  unreadDot: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EC4899', // Pink dot for unread
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 24,
  },
  notifContent: {
    flex: 1,
    justifyContent: 'center',
  },
  notifTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4B5563', // Warm dark gray
    marginBottom: 4,
    paddingRight: 10,
  },
  notifMessage: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 8,
  },
  notifTime: {
    fontSize: 11,
    color: '#D97706', // Warm amber for time
    fontWeight: '600',
  },
  textRead: {
    color: '#9CA3AF',
  },
});
