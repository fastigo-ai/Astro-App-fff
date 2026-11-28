import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { FertilityTrackerScreen } from '../src/features/interactions/screens/FertilityTrackerScreen';
import { CourseScreen } from '../src/features/course/screens/CourseScreen';
import { CourseSwitcherModal } from '../src/features/dashboard/components/CourseSwitcherModal';
import { useAuthStore } from '../src/store/useAuthStore';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: mockNavigate,
      goBack: mockGoBack,
      canGoBack: () => true,
      getParent: () => ({
        navigate: mockNavigate,
      }),
    }),
    useRoute: () => ({
      params: { courseId: 'beej_sanskar', initialTab: 'pricing' },
    }),
  };
});

describe('Dynamic Course Pricing Plans & Specific Course Navigation', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockGoBack.mockClear();
    useAuthStore.setState({
      activeProgramId: 'beej_sanskar',
      activeSubscriptions: [],
      subscribedPrograms: [],
      subscriptionStatus: 'inactive',
      user: {
        id: 'usr_test',
        name: 'Snahangshu',
        phone: '9366128220',
      } as any,
    });
  });

  it('navigates directly to Beej Sanskar pricing packages from FertilityTracker unlock button', async () => {
    await render(<FertilityTrackerScreen />);

    const unlockBtn = screen.getByText(/Unlock Beej Sanskar Course →/i);
    expect(unlockBtn).toBeTruthy();

    fireEvent.press(unlockBtn);

    // Must navigate to Course with beej_sanskar and initialTab: 'pricing', NOT to Garbh Sanskar 'Pricing'
    expect(mockNavigate).toHaveBeenCalledWith('Course', {
      courseId: 'beej_sanskar',
      initialTab: 'pricing',
    });
    expect(mockNavigate).not.toHaveBeenCalledWith('Pricing', expect.anything());
  });

  it('renders dynamic course packages for Beej Sanskar in CourseScreen on pricing tab', async () => {
    await render(<CourseScreen />);

    // Must render Beej Sanskar packages
    expect(screen.getByText(/Choose Your Package Scheme/i)).toBeTruthy();
    expect(screen.getAllByText(/Beej Shuddhi Complete \(Couple\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/₹7999/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Beej Sanskar Starter \(30 Days\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/₹3499/i).length).toBeGreaterThan(0);
  });

  it('navigates to specific course pricing when exploring an un-enrolled course in CourseSwitcherModal', async () => {
    const mockClose = jest.fn();
    await render(<CourseSwitcherModal visible={true} onClose={mockClose} />);

    // View Course buttons for un-enrolled courses
    const exploreButtons = screen.getAllByText(/View Course ↗/i);
    expect(exploreButtons.length).toBeGreaterThan(0);

    fireEvent.press(exploreButtons[0]);

    expect(mockClose).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('Course', expect.objectContaining({
      initialTab: 'pricing',
    }));
  });
});
