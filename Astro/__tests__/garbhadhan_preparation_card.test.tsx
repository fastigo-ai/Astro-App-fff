import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { GarbhadhanPreparationCard } from '../src/features/dashboard/components/GarbhadhanPreparationCard';
import { useAuthStore } from '../src/store/useAuthStore';
import { api } from '../src/shared/api';
import '~/shared/i18n';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
  useFocusEffect: jest.fn(),
}));

describe('GarbhadhanPreparationCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: { id: 'u1', name: 'Snahangshu', phone: '+919366128220' } as any,
      activeProgramId: 'garbhdhaan_sanskar',
      fatherDetails: null,
      journeyData: null,
      activeSubscriptions: {
        garbhdhaan_sanskar: {
          planName: 'Garbhadhan Complete (90 Days)',
          startDate: new Date(Date.now() - 24 * 86400000).toISOString(),
        },
      },
    });
  });

  it('renders 90-day preparation phases, readiness metrics, and navigates to FertilityTracker', async () => {
    const lmp12DaysAgo = new Date(Date.now() - 11 * 86400000).toISOString();
    jest.spyOn(api, 'get').mockImplementation((url: string) => {
      if (url.includes('/mom/fertility')) {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              lmpDate: lmp12DaysAgo,
              cycleLength: 28,
              periodLength: 5,
              fertilityScore: 86,
              currentPhase: 'OVULATION_PHASE',
            },
          },
        });
      }
      if (url.includes('/activities/daily')) {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              currentCourseDay: 25,
              activities: [
                { id: '1', completed: true },
                { id: '2', completed: true },
                { id: '3', completed: false },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: {} } });
    });

    await render(<GarbhadhanPreparationCard />);

    expect(screen.getByText('GARBHADHAAN PREPARATION')).toBeTruthy();
    expect(screen.getByText('Conception Readiness & Muhurat')).toBeTruthy();
    expect(screen.getByText(/Phase 2: Rasayana \(Nourishing\) • Day 25 of 90/)).toBeTruthy();
    expect(screen.getByText(/Active Now/)).toBeTruthy();
    expect(screen.getByText(/Daily Sadhana: 2\/3 Done/)).toBeTruthy();
    expect(screen.getByText(/Partner Routine: Setup/)).toBeTruthy();

    await fireEvent.press(screen.getByText(/Muhurat & Calendar/));
    expect(mockNavigate).toHaveBeenCalledWith('FertilityTracker');
  });

  it('shows Partner Routine: Synced when fatherDetails is populated', async () => {
    useAuthStore.setState({
      fatherDetails: { name: 'Rohan', phone: '+919999999999' } as any,
    });
    jest.spyOn(api, 'get').mockResolvedValue({ data: { success: true, data: {} } });

    await render(<GarbhadhanPreparationCard />);

    expect(screen.getByText(/Partner Routine: Synced/)).toBeTruthy();
  });
});
