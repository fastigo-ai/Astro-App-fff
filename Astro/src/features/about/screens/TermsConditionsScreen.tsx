import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '~/shared/theme';

export const TermsConditionsScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top || 40 }]}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              // @ts-ignore - Fallback
              navigation.navigate('MainTabs');
            }
          }}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          activeOpacity={0.7}
        >
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.badgeBanner}>
          <Text style={styles.badgeText}>Effective Date: November 2026 • AstroBaby</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.cardText}>
            By downloading, registering, or accessing the AstroBaby mobile application and related services (&quot;Service&quot;), you agree to be bound by these Terms and Conditions (&quot;Terms&quot;). If you do not agree with any part of these terms, you must not use our application.
          </Text>
        </View>

        <View style={[styles.card, styles.alertCard]}>
          <Text style={[styles.cardTitle, styles.alertTitle]}>2. Vital Medical & Health Disclaimer</Text>
          <Text style={[styles.cardText, styles.alertText]}>
            AstroBaby is an educational, cultural, and spiritual lifestyle application designed to provide Vedic Garbh Sanskar knowledge, positive pregnancy affirmations, relaxation music, and self-guided wellness routines.
            {'\n\n'}• <Text style={styles.bold}>Not a Medical Device:</Text> AstroBaby is NOT a licensed medical care provider, diagnostic tool, or emergency healthcare service.
            {'\n\n'}• <Text style={styles.bold}>No Clinical Substitute:</Text> The content, fetal kick records, and tips provided do not substitute for professional medical advice, diagnosis, or clinical obstetrical treatment.
            {'\n\n'}• <Text style={styles.bold}>Emergency Action:</Text> If you experience severe cramping, vaginal bleeding, decreased fetal movement, or any acute symptoms, contact your attending OB-GYN, doctor, or local emergency hospital immediately.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>3. User Accounts & Verification</Text>
          <Text style={styles.cardText}>
            To use the Service, you must register with a valid mobile phone number and verify ownership via One-Time Password (OTP). You are responsible for maintaining the confidentiality of your session credentials and ensuring that information you provide (such as pregnancy stage and due date) is accurate for tailored milestone delivery.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>4. Subscriptions, Payments & Access</Text>
          <Text style={styles.cardText}>
            AstroBaby provides both free preview content and paid subscription plans (including Sampurna Vedic Garbh Sanskar, Beej Sanskar, and Bal Sanskar programs).
            {'\n\n'}• <Text style={styles.bold}>Billing:</Text> Program fees are billed securely via authorized payment gateways (Razorpay) as indicated upon checkout.
            {'\n\n'}• <Text style={styles.bold}>Access Duration:</Text> Subscribed programs unlock daily Vedic activities, live classes, audio libraries, and doctor consult features for the duration of your active subscription plan.
            {'\n\n'}• <Text style={styles.bold}>Refunds:</Text> Digital content access is subject to our standard satisfaction and refund guidelines. For assistance regarding duplicate charges or billing disputes, contact support@astrobaby.in within 7 days of the transaction.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>5. Intellectual Property Rights</Text>
          <Text style={styles.cardText}>
            All trademarks, logos, audio recordings (432Hz Garbh Sanskar Raagas), Vedic chants, video masterclasses, curriculum designs, and illustrations available within AstroBaby are the exclusive intellectual property of AstroBaby Technologies. Unauthorized copying, downloading, redistributing, or commercial exploitation is strictly prohibited.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>6. Code of Conduct</Text>
          <Text style={styles.cardText}>
            When participating in live Zoom sessions, Q&amp;A sessions, or support chats, you agree to communicate respectfully. You must not upload offensive, defamatory, or harmful content, or attempt to reverse-engineer or tamper with the application infrastructure.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>7. Account Deletion & Termination</Text>
          <Text style={styles.cardText}>
            You may terminate your account at any time directly through the app under <Text style={styles.bold}>Profile &gt; Settings &gt; Delete My Account</Text>, or via our web portal. AstroBaby reserves the right to suspend or terminate accounts that breach these Terms or engage in fraudulent activities.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>8. Governing Law & Contact</Text>
          <Text style={styles.cardText}>
            These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising in connection with these Terms shall be subject to the exclusive jurisdiction of the competent courts in New Delhi, India.
            {'\n\n'}For questions regarding these Terms, please email: <Text style={styles.bold}>legal@astrobaby.in</Text> / <Text style={styles.bold}>support@astrobaby.in</Text>.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.primary,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  backButton: {
    width: 40,
    height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    elevation: 4,
  },
  backIcon: {
    fontSize: 28,
    fontWeight: '500',
    color: '#000',
    lineHeight: 30,
    marginLeft: -2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  badgeBanner: {
    backgroundColor: '#EDE9FE',
    borderWidth: 1,
    borderColor: '#C4B5FD',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6D28D9',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  alertCard: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1.5,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 10,
  },
  alertTitle: {
    color: '#B45309',
  },
  cardText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },
  alertText: {
    color: '#78350F',
  },
  bold: {
    fontWeight: '700',
    color: '#1E293B',
  },
});
