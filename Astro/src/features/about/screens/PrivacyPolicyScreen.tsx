import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '~/shared/theme';

export const PrivacyPolicyScreen = () => {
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
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.badgeBanner}>
          <Text style={styles.badgeText}>Last Updated: November 2026 • Google Play Compliant</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Introduction & Overview</Text>
          <Text style={styles.cardText}>
            Welcome to AstroBaby (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;). We are deeply dedicated to honoring the sacred journey of motherhood and protecting the privacy of expectant parents and families. This Privacy Policy governs your use of the AstroBaby mobile application and describes how we collect, handle, protect, and process your personal and pregnancy data in strict adherence with Google Play Developer Program Policies, India's Digital Personal Data Protection Act (DPDP), and international privacy standards.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>2. Information We Collect</Text>
          <Text style={styles.cardText}>
            We only collect information strictly necessary to provide authentic, personalized Vedic Garbh Sanskar guidance, fetal milestone calculations, and live support:
            {'\n\n'}• <Text style={styles.bold}>Account & Identity:</Text> Mobile phone number (used for secure OTP verification), user name, mother's Date of Birth (to calculate gestational age and birth month).
            {'\n\n'}• <Text style={styles.bold}>Pregnancy & Gestational Data:</Text> Last Menstrual Period (LMP) date, Estimated Due Date (EDD), confirmed pregnancy month, and current trimester.
            {'\n\n'}• <Text style={styles.bold}>Wellness & Clinical Tracking:</Text> Fetal kick session duration, kick counts, timestamps, daily water hydration logs, and mood logs.
            {'\n\n'}• <Text style={styles.bold}>Family & Hospital Reference:</Text> Husband/partner name, consulting doctor name, hospital, and blood group (provided voluntarily to organize personal prenatal care).
            {'\n\n'}• <Text style={styles.bold}>Photos & Avatars:</Text> Profile images selected voluntarily by the user. Photos are processed solely for in-app profile customization.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>3. How We Use Your Data</Text>
          <Text style={styles.cardText}>
            Your data is used strictly for the following purposes:
            {'\n\n'}1. Providing day-by-day and month-by-month Garbh Sanskar activities, Vedic mantras, and nutritional guidance customized to your pregnancy stage.
            {'\n\n'}2. Tracking fetal vitality and kick sessions for personal monitoring and clinical consultation summaries.
            {'\n\n'}3. Delivering live doctor classes, interactive support chat, and notifications you have opted to receive.
            {'\n\n'}4. Ensuring strict account security, fraud prevention, and session integrity.
            {'\n\n'}• <Text style={styles.bold}>Zero Data Monetization:</Text> We do NOT sell, rent, lease, or monetize your personal or health data to advertisers, data brokers, or third parties under any circumstances.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>4. Payments & Financial Data</Text>
          <Text style={styles.cardText}>
            All program subscription transactions are processed directly through certified, PCI-DSS Level 1 compliant payment gateways (Razorpay). AstroBaby never collects, stores, or accesses your credit card numbers, debit card numbers, CVVs, or net banking passwords.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>5. Data Security & Storage</Text>
          <Text style={styles.cardText}>
            We deploy multi-layered security measures including HTTPS / TLS 1.3 encryption for all data in transit and restricted, role-based access control (RBAC) on our backend infrastructure. Your information is safeguarded against unauthorized access, alteration, or disclosure.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>6. User Rights & Account Deletion</Text>
          <Text style={styles.cardText}>
            In compliance with Google Play's Account Deletion Policy, you have the full right to:
            {'\n\n'}• <Text style={styles.bold}>Access & Update:</Text> View and update your profile, pregnancy details, and preferences at any time in the app.
            {'\n\n'}• <Text style={styles.bold}>In-App Account Deletion:</Text> You can initiate account and data deletion directly inside the app by going to <Text style={styles.bold}>Profile &gt; Settings &gt; Delete My Account</Text>. Upon confirmation, all active plans are terminated, personal identifiers are deactivated, and your account is permanently purged.
            {'\n\n'}• <Text style={styles.bold}>Web Deletion Portal:</Text> You may also submit an account deletion request online without opening the app at our official web portal: <Text style={styles.linkText}>https://astrobaby.in/delete-account</Text>.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>7. Children&apos;s & Family Privacy</Text>
          <Text style={styles.cardText}>
            AstroBaby is designed for expectant mothers, fathers, and adult caregivers. We do not knowingly solicit or collect personal information directly from children under the age of 13.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>8. Medical & Wellness Disclaimer</Text>
          <Text style={styles.cardText}>
            AstroBaby is an educational, cultural, and spiritual lifestyle companion. Content and tracking tools (including the fetal kick counter) are provided for general prenatal awareness and do not constitute medical diagnosis, treatment, or clinical advice. Always consult your obstetrician or qualified healthcare professional regarding any medical concerns.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>9. Contact & Grievance Officer</Text>
          <Text style={styles.cardText}>
            If you have questions, concerns, or requests regarding this Privacy Policy or your data, please contact our Grievance Officer:
            {'\n\n'}• <Text style={styles.bold}>Email:</Text> support@astrobaby.in / privacy@astrobaby.in
            {'\n'}• <Text style={styles.bold}>Entity:</Text> AstroBaby Garbh Sanskar Technologies
            {'\n'}• <Text style={styles.bold}>Support Response SLA:</Text> Within 48 business hours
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
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 10,
  },
  cardText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },
  bold: {
    fontWeight: '700',
    color: '#1E293B',
  },
  linkText: {
    color: '#4F46E5',
    fontWeight: '700',
  },
});
