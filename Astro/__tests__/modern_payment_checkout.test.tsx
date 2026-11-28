import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { CourseScreen } from '../src/features/course/screens/CourseScreen';
import { useAuthStore } from '../src/store/useAuthStore';
import { api } from '../src/shared/api';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
    getParent: () => null,
  }),
  useRoute: () => ({
    params: { courseId: 'bal_sanskar', initialTab: 'pricing' },
  }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

jest.mock('../src/shared/api', () => ({
  api: {
    post: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: {
          orderId: 'order_test_12345',
          paymentId: 'pay_test_98765',
        },
      },
    }),
  },
  baseURL: 'http://localhost:8000',
}));

describe('Modern Blinkit-Grade Razorpay Checkout in CourseScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      subscribedPrograms: [],
      activeSubscriptions: {},
      user: {
        id: 'usr_123',
        name: 'Snahangshu',
        phone: '9366128220',
      } as any,
    });
  });

  it('renders modern payment checkout sheet with UPI 1-click apps and transparent bill summary', async () => {
    await render(<CourseScreen />);

    // Click enroll/subscribe button
    const enrollBtn = screen.getByText(/Enroll Now with Razorpay/i);
    await fireEvent.press(enrollBtn);

    // Verify Blinkit modal sheet elements
    expect(screen.getByText('Checkout & Enrollment')).toBeTruthy();
    expect(screen.getByText('256-Bit SSL')).toBeTruthy();
    expect(screen.getByText('Instant 1-Click Pay')).toBeTruthy();
    expect(screen.getByText('Google Pay')).toBeTruthy();
    expect(screen.getByText('PhonePe')).toBeTruthy();
    expect(screen.getByText('Paytm UPI')).toBeTruthy();
    expect(screen.getByText('Detailed Bill Summary')).toBeTruthy();

    // Verify Pay Button
    expect(screen.getByText(/Pay ₹\d+ via Razorpay/i)).toBeTruthy();
  });

  it('processes payment through authorization and unlocks course syllabus in-place on success', async () => {
    await render(<CourseScreen />);

    // Open checkout
    const enrollBtn = screen.getByText(/Enroll Now with Razorpay/i);
    await fireEvent.press(enrollBtn);

    // Tap Pay Now
    const payBtn = screen.getByText(/Pay ₹\d+ via Razorpay/i);
    await fireEvent.press(payBtn);

    // Verify backend order creation was invoked
    expect(api.post).toHaveBeenCalledWith(
      '/api/v1/subscription/razorpay/create-order',
      expect.objectContaining({
        phone: '9366128220',
        programId: 'bal_sanskar',
      })
    );

    // Wait for success screen
    await waitFor(() => {
      expect(screen.getByText(/Payment Successful! 🎉/i)).toBeTruthy();
    }, { timeout: 6000 });

    // Verify direct in-course unlock CTA
    const startSyllabusBtn = screen.getByText('Start Course Syllabus Now →');
    expect(startSyllabusBtn).toBeTruthy();

    // Tap start learning: verify does not boot user to MainTabs
    await fireEvent.press(startSyllabusBtn);
    expect(mockNavigate).not.toHaveBeenCalledWith('MainTabs');

    // Program should now be marked subscribed in Zustand
    expect(useAuthStore.getState().isProgramSubscribed('bal_sanskar')).toBe(true);
  });
});
