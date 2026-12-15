import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, Text as SvgText } from 'react-native-svg';

export const GooglePayIcon = ({ size = 34 }: { size?: number }) => (
  <View style={[styles.iconFrame, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderWidth: 1 }]}>
    <Svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24">
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  </View>
);

export const PhonePeIcon = ({ size = 34 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Circle cx="18" cy="18" r="18" fill="#5F259F" />
    <SvgText
      x="18"
      y="23.5"
      fontSize="17"
      fontWeight="bold"
      fill="#FFFFFF"
      textAnchor="middle"
    >
      पे
    </SvgText>
  </Svg>
);

export const PaytmIcon = ({ size = 34 }: { size?: number }) => (
  <View style={[styles.iconFrame, { width: size * 1.35, height: size, borderRadius: 10, backgroundColor: '#F0F9FF', borderColor: '#BAE6FD', borderWidth: 1 }]}>
    <Text style={{ fontSize: 11, fontWeight: '900', letterSpacing: -0.3 }}>
      <Text style={{ color: '#002970' }}>pay</Text>
      <Text style={{ color: '#00BAF2' }}>tm</Text>
    </Text>
  </View>
);

export const CredIcon = ({ size = 34 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Rect x="2" y="2" width="32" height="32" rx="10" fill="#111827" />
    <Path
      d="M18 8L26 11.5V18.5C26 23.2 22.6 27.1 18 28.5C13.4 27.1 10 23.2 10 18.5V11.5L18 8Z"
      stroke="#FFFFFF"
      strokeWidth="2"
      fill="none"
    />
    <Path d="M15 18L17.2 20.2L21.5 15.8" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);

export const RazorpayBadge = () => (
  <View style={styles.rzpBadge}>
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path d="M14.5 2L5 14h6.5L9.5 22L19 10h-6.5L14.5 2Z" fill="#3395FF" />
    </Svg>
    <Text style={styles.rzpText}>Razorpay</Text>
  </View>
);

const styles = StyleSheet.create({
  iconFrame: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rzpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#072654',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  rzpText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
