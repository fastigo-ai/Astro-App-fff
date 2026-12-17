import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  Modal,
  Share,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  ExternalLink,
  Heart,
  Activity,
  Mic,
  Camera,
  MessageCircle,
  FileText,
  X,
  Share2,
} from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';
import { PROGRAMS_DATA } from '~/features/course/data/programsData';
import { api, baseURL } from '~/shared/api';

interface DigitalInvoice {
  id: string;
  invoiceNumber: string;
  programId: string;
  programTitle: string;
  planName: string;
  durationMonths: number;
  paymentId: string;
  orderId: string;
  method: string;
  status: string;
  totalAmount: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  paidAt: string;
  expiresAt?: string | null;
  customerName: string;
  customerPhone: string;
}

export const SubscriptionDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const user = useAuthStore((state) => state.user);
  const subscriptionStatus = useAuthStore((state) => state.subscriptionStatus);
  const subscribedPrograms = useAuthStore((state) => state.subscribedPrograms);
  const activeSubscriptions = useAuthStore((state) => state.activeSubscriptions);

  const [invoices, setInvoices] = useState<DigitalInvoice[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<DigitalInvoice | null>(null);

  const isActive = subscriptionStatus === 'active';

  useEffect(() => {
    if (!user?.phone) return;
    setLoadingInvoices(true);
    api
      .get('/api/v1/subscriptions/invoices', { params: { phone: user.phone } })
      .then((res) => {
        if (res?.data?.success && Array.isArray(res.data.data)) {
          setInvoices(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingInvoices(false));
  }, [user?.phone]);

  const openInvoiceForProgram = (progId?: string, subDetails?: any, programTitle?: string) => {
    if (progId) {
      const matched = invoices.find((inv) => inv.programId === progId);
      if (matched) {
        setSelectedInvoice(matched);
        setInvoiceModalVisible(true);
        return;
      }
      if (subDetails) {
        const total = Number(subDetails.amount || 0);
        const taxableAmount = Number((total / 1.18).toFixed(2));
        const gst = Number((total - taxableAmount).toFixed(2));
        const cgst = Number((gst / 2).toFixed(2));
        const sgst = Number((gst - cgst).toFixed(2));
        setSelectedInvoice({
          id: `inv_${progId}`,
          invoiceNumber: `INV-AB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${progId.slice(0, 6).toUpperCase()}`,
          programId: progId,
          programTitle: programTitle || progId,
          planName: subDetails.planName || 'Full Program',
          durationMonths: subDetails.durationMonths || 3,
          paymentId: subDetails.paymentId || 'VERIFIED',
          orderId: subDetails.orderId || 'ASTROBABY',
          method: 'Razorpay',
          status: total > 0 ? 'PAID' : 'GRANTED',
          totalAmount: total,
          taxableAmount,
          cgst,
          sgst,
          paidAt: subDetails.startDate || new Date().toISOString(),
          expiresAt: subDetails.expiresAt || null,
          customerName: user?.name || 'Valued Parent',
          customerPhone: user?.phone || '',
        });
        setInvoiceModalVisible(true);
        return;
      }
    }
    if (invoices.length > 0) {
      setSelectedInvoice(invoices[0]);
      setInvoiceModalVisible(true);
    } else if (activeList.length > 0) {
      const first = activeList[0];
      openInvoiceForProgram(first.id, first.subDetails, first.program.title);
    } else {
      Alert.alert('No Invoices Yet', 'Purchase a course or subscription plan to generate your digital invoice.');
    }
  };

  const handleShareInvoice = async (inv: DigitalInvoice) => {
    const text = [
      'ASTROBABY GARBH SANSKAR — DIGITAL TAX INVOICE',
      `Invoice No: ${inv.invoiceNumber}`,
      `Date: ${formatExpiry(inv.paidAt)}`,
      `Status: ${inv.status}`,
      '----------------------------------------',
      `Billed To: ${inv.customerName} (${inv.customerPhone})`,
      `Course: ${inv.programTitle}`,
      `Plan: ${inv.planName}`,
      inv.expiresAt ? `Valid Until: ${formatExpiry(inv.expiresAt)}` : '',
      '----------------------------------------',
      `Taxable Value: ₹${inv.taxableAmount.toFixed(2)}`,
      `CGST (9%): ₹${inv.cgst.toFixed(2)}`,
      `SGST (9%): ₹${inv.sgst.toFixed(2)}`,
      `Total Paid: ₹${inv.totalAmount.toFixed(2)}`,
      `Payment ID: ${inv.paymentId}`,
      `Order ID: ${inv.orderId}`,
      '----------------------------------------',
      'Thank you for choosing AstroBaby!',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await Share.share({ message: text, title: `Invoice ${inv.invoiceNumber}` });
    } catch {}
  };

  // Format expiration date
  const formatExpiry = (isoString?: string) => {
    if (!isoString) {
      return 'Active';
    }
    const d = new Date(isoString);
    return isNaN(d.getTime())
      ? 'Active'
      : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // Subscribed programs array
  const activeList = Object.keys(activeSubscriptions || {}).map((progId) => ({
    id: progId,
    program: PROGRAMS_DATA[progId] || PROGRAMS_DATA['garbh_sanskar'],
    subDetails: activeSubscriptions[progId],
  }));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top || 40 }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#1E1B4B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Subscription Schemes</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Status Hero */}
        <View style={styles.statusCard}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>{isActive ? '💎' : '🔒'}</Text>
          </View>
          <Text style={styles.statusTitle}>
            {isActive ? 'GarbhCompanion Premium Member' : 'Free Explorer Plan'}
          </Text>
          <Text style={styles.statusDescription}>
            {isActive
              ? 'Your account has active program schemes unlocked. You enjoy unrestricted access to daily Vedic activities, doctor sessions, and pregnancy trackers.'
              : 'Upgrade to a Vedic program to unlock unlimited doctor consults, baby kick counter, and personalized diet charts.'}
          </Text>

          {!isActive && (
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={() => navigation.navigate('AllPrograms')}
            >
              <Text style={styles.upgradeButtonText}>Explore & Subscribe to Programs</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ACTIVE PROGRAM SUBSCRIPTIONS */}
        {isActive && activeList.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Subscribed Programs</Text>
            {activeList.map(({ id, program, subDetails }) => (
              <View key={id} style={styles.activeProgramCard}>
                <View style={styles.progCardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.progTitle}>{program.title}</Text>
                    <Text style={styles.progTier}>{subDetails.planName || 'Full Program'}</Text>
                  </View>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>ACTIVE</Text>
                  </View>
                </View>

                <View style={styles.progDetailRow}>
                  <View style={styles.detailItem}>
                    <Clock size={14} color="#6B7280" />
                    <Text style={styles.detailText}>
                      Validity: {formatExpiry(subDetails.expiresAt)}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <ShieldCheck size={14} color="#16A34A" />
                    <Text style={styles.detailText}>Verified Member</Text>
                  </View>
                </View>

                <View style={styles.cardDivider} />

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    style={[styles.openProgBtn, { flex: 1, backgroundColor: program.color }]}
                    onPress={() => navigation.navigate('Course', { courseId: program.id })}
                  >
                    <Text style={styles.openProgBtnText}>View Schedule →</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.invoicePillBtn}
                    onPress={() => openInvoiceForProgram(id, subDetails, program.title)}
                  >
                    <FileText size={14} color="#1E1B4B" />
                    <Text style={styles.invoicePillText}>Invoice</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* UNLOCKED MODULES QUICK SHORTCUTS */}
        {isActive && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Unlocked Inside Modules</Text>
            <Text style={styles.sectionSubtitle}>
              Tap any tool to jump straight in:
            </Text>

            <View style={styles.toolsGrid}>
              <TouchableOpacity
                style={styles.toolItem}
                onPress={() => navigation.navigate('KickCounter')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#FDF2F8' }]}>
                  <Activity size={20} color="#EC4899" />
                </View>
                <Text style={styles.toolName}>Kick Counter</Text>
                <Text style={styles.toolDesc}>Track fetal movements</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolItem}
                onPress={() => navigation.navigate('BabyBump')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#EFF6FF' }]}>
                  <Camera size={20} color="#3B82F6" />
                </View>
                <Text style={styles.toolName}>Baby Bump</Text>
                <Text style={styles.toolDesc}>Weekly photo diary</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolItem}
                onPress={() => navigation.navigate('GarbhSamvad')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#F0FDF4' }]}>
                  <Mic size={20} color="#16A34A" />
                </View>
                <Text style={styles.toolName}>Garbh Samvad</Text>
                <Text style={styles.toolDesc}>Voice bonding diary</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolItem}
                onPress={() => navigation.navigate('MoodTherapy')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#FAF5FF' }]}>
                  <Heart size={20} color="#A855F7" />
                </View>
                <Text style={styles.toolName}>Mood Therapy</Text>
                <Text style={styles.toolDesc}>Calming audio & breath</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* EXPLORE OTHER COMPLEMENTARY PROGRAMS */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Explore Other Programs</Text>
            <TouchableOpacity onPress={() => navigation.navigate('AllPrograms')}>
              <Text style={styles.seeAllText}>See all →</Text>
            </TouchableOpacity>
          </View>

          {Object.values(PROGRAMS_DATA)
            .filter((p) => p.id !== 'garbh_sanskar')
            .slice(0, 3)
            .map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.compactProgramCard}
                onPress={() => navigation.navigate('Course', { courseId: item.id })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.compactTitle}>{item.title}</Text>
                  <Text style={styles.compactSubtitle}>{item.subtitle}</Text>
                  <Text style={[styles.compactPrice, { color: item.color }]}>
                    Tiers from {item.tiers[0]?.calculatedPrice ? `₹${item.tiers[0].calculatedPrice}` : '₹1,999'}
                  </Text>
                </View>
                <View style={styles.compactArrow}>
                  <Text style={styles.compactArrowText}>→</Text>
                </View>
              </TouchableOpacity>
            ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => openInvoiceForProgram()}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#DBEAFE' }]}>
              <Text style={styles.actionIcon}>🧾</Text>
            </View>
            <Text style={styles.actionText}>Digital Invoice</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Contact')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#D1FAE5' }]}>
              <Text style={styles.actionIcon}>🎧</Text>
            </View>
            <Text style={styles.actionText}>Priority Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Digital Invoice Modal */}
      <Modal
        visible={invoiceModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setInvoiceModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalBrand}>ASTROBABY GARBH SANSKAR</Text>
                <Text style={styles.modalTitle}>Digital Tax Invoice</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setInvoiceModalVisible(false)}
              >
                <X size={20} color="#1E1B4B" />
              </TouchableOpacity>
            </View>

            {invoices.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ maxHeight: 40, marginBottom: 12 }}
                contentContainerStyle={{ gap: 8 }}
              >
                {invoices.map((inv) => {
                  const active = selectedInvoice?.id === inv.id;
                  return (
                    <TouchableOpacity
                      key={inv.id}
                      onPress={() => setSelectedInvoice(inv)}
                      style={[
                        styles.invTabChip,
                        active && styles.invTabChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.invTabText,
                          active && styles.invTabTextActive,
                        ]}
                      >
                        {inv.programTitle}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {loadingInvoices && !selectedInvoice ? (
              <View style={{ paddingVertical: 30, alignItems: 'center' }}>
                <ActivityIndicator color="#EC4899" />
              </View>
            ) : selectedInvoice ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.invoiceBox}>
                  <View style={styles.invRowBetween}>
                    <View>
                      <Text style={styles.invLabel}>INVOICE NO.</Text>
                      <Text style={styles.invValueStrong}>{selectedInvoice.invoiceNumber}</Text>
                    </View>
                    <View style={styles.invPaidBadge}>
                      <Text style={styles.invPaidBadgeText}>{selectedInvoice.status}</Text>
                    </View>
                  </View>

                  <View style={styles.invDivider} />

                  <View style={styles.invRowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.invLabel}>BILLED TO</Text>
                      <Text style={styles.invValue}>{selectedInvoice.customerName}</Text>
                      <Text style={styles.invSubValue}>{selectedInvoice.customerPhone}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.invLabel}>INVOICE DATE</Text>
                      <Text style={styles.invValue}>{formatExpiry(selectedInvoice.paidAt)}</Text>
                    </View>
                  </View>

                  <View style={styles.invDivider} />

                  <Text style={styles.invLabel}>COURSE &amp; PLAN</Text>
                  <Text style={styles.invValueStrong}>{selectedInvoice.programTitle}</Text>
                  <Text style={styles.invSubValue}>
                    {selectedInvoice.planName}
                    {selectedInvoice.expiresAt
                      ? ` • Valid until ${formatExpiry(selectedInvoice.expiresAt)}`
                      : ''}
                  </Text>

                  <View style={styles.invDivider} />

                  <View style={styles.invAmountRow}>
                    <Text style={styles.invSubValue}>Taxable Amount</Text>
                    <Text style={styles.invValue}>₹{selectedInvoice.taxableAmount.toFixed(2)}</Text>
                  </View>
                  <View style={styles.invAmountRow}>
                    <Text style={styles.invSubValue}>CGST (9%)</Text>
                    <Text style={styles.invValue}>₹{selectedInvoice.cgst.toFixed(2)}</Text>
                  </View>
                  <View style={styles.invAmountRow}>
                    <Text style={styles.invSubValue}>SGST (9%)</Text>
                    <Text style={styles.invValue}>₹{selectedInvoice.sgst.toFixed(2)}</Text>
                  </View>
                  <View style={[styles.invAmountRow, { marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#E2E8F0' }]}>
                    <Text style={styles.invTotalLabel}>Total Paid</Text>
                    <Text style={styles.invTotalValue}>₹{selectedInvoice.totalAmount.toFixed(2)}</Text>
                  </View>

                  <View style={styles.invDivider} />

                  <View style={styles.invAmountRow}>
                    <Text style={styles.invLabel}>PAYMENT ID</Text>
                    <Text style={styles.invSubValue}>{selectedInvoice.paymentId}</Text>
                  </View>
                  <View style={styles.invAmountRow}>
                    <Text style={styles.invLabel}>ORDER ID</Text>
                    <Text style={styles.invSubValue}>{selectedInvoice.orderId}</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    style={[styles.shareInvBtn, { flex: 1 }]}
                    onPress={() => handleShareInvoice(selectedInvoice)}
                  >
                    <Share2 size={16} color="#FFFFFF" />
                    <Text style={styles.shareInvBtnText}>Share Text</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.shareInvBtn, { flex: 1, backgroundColor: '#059669' }]}
                    onPress={() =>
                      Linking.openURL(
                        `${baseURL}/api/v1/subscriptions/invoices/${encodeURIComponent(selectedInvoice.id)}/print?phone=${encodeURIComponent(selectedInvoice.customerPhone || user?.phone || '')}`
                      )
                    }
                  >
                    <FileText size={16} color="#FFFFFF" />
                    <Text style={styles.shareInvBtnText}>Print / Save PDF</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 24,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FAF5FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 28,
  },
  statusTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1E1B4B',
    marginBottom: 6,
    textAlign: 'center',
  },
  statusDescription: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 16,
  },
  upgradeButton: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },
  upgradeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E1B4B',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EC4899',
  },
  activeProgramCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    padding: 16,
    marginBottom: 12,
  },
  progCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  progTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  progTier: {
    fontSize: 13,
    color: '#15803D',
    fontWeight: '600',
    marginTop: 2,
  },
  activeBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  activeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  progDetailRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: '#4B5563',
    marginLeft: 6,
    fontWeight: '500',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 12,
  },
  openProgBtn: {
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  openProgBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  toolItem: {
    width: (width - 52) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  toolIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  toolName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  toolDesc: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  compactProgramCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  compactSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  compactPrice: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  compactArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactArrowText: {
    fontSize: 16,
    color: '#4B5563',
    fontWeight: '700',
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 10,
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionIcon: {
    fontSize: 20,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  invoicePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  invoicePillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalBrand: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
    letterSpacing: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  invTabChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  invTabChipActive: {
    backgroundColor: '#1E1B4B',
  },
  invTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  invTabTextActive: {
    color: '#FFFFFF',
  },
  invoiceBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  invRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  invLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  invValueStrong: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  invValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  invSubValue: {
    fontSize: 12,
    color: '#475569',
  },
  invPaidBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  invPaidBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  invDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  invAmountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  invTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  invTotalValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#059669',
  },
  shareInvBtn: {
    marginTop: 14,
    marginBottom: 10,
    backgroundColor: '#1E1B4B',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shareInvBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
