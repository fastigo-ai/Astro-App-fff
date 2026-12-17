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

beforeEach(() => {
  jest.clearAllMocks();
  const postSpy = jest.spyOn(api, 'post').mockResolvedValue({
    data: {
      success: true,
      data: {
        orderId: 'order_test_12345',
        keyId: 'rzp_test_12345',
        paymentId: 'pay_test_98765',
      },
    },
  });
  jest.spyOn(api, 'get').mockImplementation(() => {
    const verified = postSpy.mock.calls.some((c: any[]) =>
      String(c[0]).includes('verify-payment')
    );
    return Promise.resolve({
      data: {
        success: true,
        data: verified
          ? {
              status: 'active',
              subscribedPrograms: ['bal_sanskar'],
              activeSubscriptions: { bal_sanskar: { status: 'active' } },
            }
          : { status: 'free', subscribedPrograms: [], activeSubscriptions: {} },
      },
    });
  });
});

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

  it('renders pricing packages and initiates Razorpay checkout on enroll', async () => {
    await render(<CourseScreen />);

    const enrollBtn = screen.getByText(/Enroll Now with Razorpay/i);
    expect(enrollBtn).toBeTruthy();
    await fireEvent.press(enrollBtn);

    expect(api.post).toHaveBeenCalledWith(
      '/api/v1/subscription/razorpay/create-order',
      expect.objectContaining({
        phone: '9366128220',
        programId: 'bal_sanskar',
      }),
      expect.anything()
    );
  });

  it('processes payment through authorization and unlocks course syllabus in-place on success', async () => {
    await render(<CourseScreen />);

    // Open checkout
    const enrollBtn = screen.getByText(/Enroll Now with Razorpay/i);
    await fireEvent.press(enrollBtn);

    // Verify backend order creation was invoked
    expect(api.post).toHaveBeenCalledWith(
      '/api/v1/subscription/razorpay/create-order',
      expect.objectContaining({
        phone: '9366128220',
        programId: 'bal_sanskar',
      }),
      expect.anything()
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
