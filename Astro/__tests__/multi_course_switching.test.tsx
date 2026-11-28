import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { DashboardScreen } from '../src/features/dashboard/screens/DashboardScreen';
import { ActivityScreen } from '../src/features/dashboard/screens/ActivityScreen';
import { SubscribedScreen } from '../src/features/dashboard/screens/SubscribedScreen';
import { useAuthStore } from '../src/store/useAuthStore';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
    getParent: () => null,
  }),
  useRoute: () => ({
    params: {},
  }),
  useFocusEffect: (cb: any) => {
    if (typeof cb === 'function') cb();
  },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

jest.mock('../src/shared/api', () => ({
  api: {
    get: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: {},
      },
    }),
    post: jest.fn().mockResolvedValue({
      data: { success: true },
    }),
  },
  baseURL: 'http://localhost:8000',
}));

describe('Multi-Course Handling & Dynamic Preconception/Infant Dashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      activeProgramId: 'garbh_sanskar',
      subscribedPrograms: ['garbh_sanskar', 'beej_sanskar'],
      subscriptionStatus: 'active',
      user: {
        id: 'usr_123',
        name: 'Snahangshu',
        phone: '9366128220',
      } as any,
    });
  });

  it('renders BabyDailyGrowthTracker when active course is Garbh Sanskar', async () => {
    useAuthStore.setState({ activeProgramId: 'garbh_sanskar' });
    await render(<DashboardScreen />);

    // Garbh Sanskar fetal growth card
    expect(screen.getByText(/days left till birth/i)).toBeTruthy();
    expect(screen.getByText(/Read Full Letter from Womb/i)).toBeTruthy();
  });

  it('removes fetal growth stages and renders Preconception Follicular Phase Tracker when Beej Sanskar is active', async () => {
    useAuthStore.setState({ activeProgramId: 'beej_sanskar' });
    await render(<DashboardScreen />);

    // Fetal growth womb letter must NOT be displayed
    expect(screen.queryByText(/Read Full Letter from Womb/i)).toBeNull();

    // Follicular Phase & Beej Shuddhi Tracker must be present
    expect(screen.getByText(/FOLLICULAR PHASE \(Days 6–13\)/i)).toBeTruthy();
    expect(screen.getByText(/Oocyte Maturation & Seed Detox/i)).toBeTruthy();
    expect(screen.getByText(/Beej Shuddhi Score/i)).toBeTruthy();
    expect(screen.getByText(/Cycle Day 8 of 28/i)).toBeTruthy();
  });

  it('renders Infant Milestone Tracker when Bal Sanskar is active', async () => {
    useAuthStore.setState({ activeProgramId: 'bal_sanskar' });
    await render(<DashboardScreen />);

    // Fetal womb letter must NOT be displayed
    expect(screen.queryByText(/A Letter From The Womb/i)).toBeNull();

    // Bal Sanskar milestones
    expect(screen.getByText(/BAL SANSKAR • 0-2 YEARS/i)).toBeTruthy();
    expect(screen.getAllByText(/Suvarna Prashan/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Shishu Abhyanga/i).length).toBeGreaterThanOrEqual(1);
  });

  it('adapts ActivityScreen dynamically to Beej Sanskar routines', async () => {
    useAuthStore.setState({ activeProgramId: 'beej_sanskar' });
    await render(<ActivityScreen />);

    expect(screen.getByText('Beej Shuddhi Vidhi')).toBeTruthy();
    expect(screen.getByText('Swara & Prana Yoga')).toBeTruthy();
    expect(screen.getByText('Beej Sanskar Routine')).toBeTruthy();
  });

  it('adapts ActivityScreen dynamically to Bal Sanskar routines', async () => {
    useAuthStore.setState({ activeProgramId: 'bal_sanskar' });
    await render(<ActivityScreen />);

    expect(screen.getByText('Suvarna Prashan Drops')).toBeTruthy();
    expect(screen.getByText('Shishu Abhyanga (Massage)')).toBeTruthy();
    expect(screen.getByText('Bal Sanskar Routine')).toBeTruthy();
  });

  it('renders SubscribedScreen dynamically for multi-course enrollment and switches courses', async () => {
    useAuthStore.setState({
      activeProgramId: 'beej_sanskar',
      subscribedPrograms: ['garbh_sanskar', 'beej_sanskar'],
    });

    await render(<SubscribedScreen />);

    // Should display Beej Sanskar details in program card and routine
    expect(screen.getByText('Preconception Cellular Detox')).toBeTruthy();
    expect(screen.getByText('Beej Shuddhi Vidhi & Snan')).toBeTruthy();
    expect(screen.getByText('Panchakarma Satvik Diet')).toBeTruthy();
    expect(screen.getByText('🌱 Beej Sanskar')).toBeTruthy();

    // Enrolled courses count pill
    expect(screen.getByText('✨ 2 COURSES')).toBeTruthy();

    // Can tap to switch to Garbh Sanskar
    const garbhChip = screen.getByText('Garbh Sanskar');
    expect(garbhChip).toBeTruthy();
    await fireEvent.press(garbhChip);

    expect(useAuthStore.getState().activeProgramId).toBe('garbh_sanskar');
  });

  it('renders dynamic Daily Sanskar Activities on Dashboard when Bal Sanskar is active', async () => {
    useAuthStore.setState({ activeProgramId: 'bal_sanskar' });
    await render(<DashboardScreen />);

    // Header action
    expect(screen.getByText('Milestones')).toBeTruthy();

    // Activities section
    expect(screen.getByText('Suvarna Prashan Drops')).toBeTruthy();
    expect(screen.getByText('Shishu Abhyanga (Massage)')).toBeTruthy();
    expect(screen.getByText('Visual & Motor Stimulation')).toBeTruthy();
  });

  it('renders dynamic Daily Sanskar Activities on Dashboard when Beej Sanskar is active', async () => {
    useAuthStore.setState({ activeProgramId: 'beej_sanskar' });
    await render(<DashboardScreen />);

    // Header action
    expect(screen.getByText('Cycle')).toBeTruthy();

    // Activities section
    expect(screen.getByText('Beej Shuddhi Vidhi')).toBeTruthy();
    expect(screen.getByText('Swara & Prana Yoga')).toBeTruthy();
    expect(screen.getByText('Shatavari & Medha Diet')).toBeTruthy();
  });
});
