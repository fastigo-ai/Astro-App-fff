import React from 'react';
import { View } from 'react-native';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import { store } from '~/store';
import { useAuthStore } from '~/store/useAuthStore';
import { CoursePreviewScreen } from '~/features/course/screens/CoursePreviewScreen';
import '~/shared/i18n';

const Stack = createNativeStackNavigator();
const DummyScreen = () => <View />;

let lastNavigatedTo: { screen: string; params?: any } | null = null;
const DummyPricingScreen = ({ route }: any) => {
  lastNavigatedTo = { screen: 'Pricing', params: route.params };
  return <View testID="pricing-screen" />;
};
const DummyCourseScreen = ({ route }: any) => {
  lastNavigatedTo = { screen: 'Course', params: route.params };
  return <View testID="course-screen" />;
};

const renderScreen = async (params = {}) => {
  return render(
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="CoursePreview">
          <Stack.Screen name="CoursePreview" component={CoursePreviewScreen} initialParams={params} />
          <Stack.Screen name="Pricing" component={DummyPricingScreen} />
          <Stack.Screen name="Course" component={DummyCourseScreen} />
          <Stack.Screen name="MainTabs" component={DummyScreen} />
          <Stack.Screen name="LiveSessions" component={DummyScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
};

describe('CoursePreviewScreen Enhancements', () => {
  beforeEach(async () => {
    lastNavigatedTo = null;
    useAuthStore.getState().resetState();
    useAuthStore.setState({
      journeyData: { stage: 'pregnant', confirmed_month: 2 },
    });
  });

  it('removes the top Plans button and shows Month 2 Demo selector for Garbh Sanskar', async () => {
    await renderScreen({ courseId: 'garbh_sanskar' });

    // 1. Top Plans button should NOT exist
    expect(screen.queryByText(/👑 Plans/i)).toBeNull();

    // 2. Month selector pill should exist for Garbh Sanskar
    expect(screen.getByText(/Pregnancy Month 2 \(Free Demo\)/i)).toBeTruthy();

    // 3. Thought of the day is present
    expect(screen.getByText(/Thought of the day/i)).toBeTruthy();
  });

  it('does NOT show the pregnancy month selector for Beej Sanskar', async () => {
    await renderScreen({ courseId: 'beej_sanskar' });

    // 1. Top Plans button should NOT exist
    expect(screen.queryByText(/👑 Plans/i)).toBeNull();

    // 2. Pregnancy Month selector pill should NOT exist for Beej Sanskar
    expect(screen.queryByText(/Pregnancy Month/i)).toBeNull();
    expect(screen.queryByText(/Pregnancy Month 2 \(Free Demo\)/i)).toBeNull();

    // 3. Beej Sanskar specific title and protocols are rendered
    expect(screen.getAllByText(/Beej Sanskar/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/PRECONCEPTION DETOX/i)).toBeTruthy();
  });

  it('opens dynamic importance modal when clicking the importance card in Garbh Sanskar', async () => {
    await renderScreen({ courseId: 'garbh_sanskar' });

    const importanceCard = screen.getByText(/SECOND MONTH/i);
    expect(importanceCard).toBeTruthy();

    fireEvent.press(importanceCard);

    await waitFor(() => {
      // Dynamic modal title & milestones should be visible
      expect(screen.getByText(/2nd Month: Vital Organogenesis & Heartbeat/i)).toBeTruthy();
      expect(screen.getByText(/Fetus Growth & Key Milestones/i)).toBeTruthy();
      expect(screen.getByText(/Vigorous Heartbeat \(150-160 BPM\)/i)).toBeTruthy();
      expect(screen.getByText(/Vedic Garbh Sanskar Care & Nutrition/i)).toBeTruthy();
    });
  });

  it('opens dynamic importance modal when clicking the importance card in Beej Sanskar', async () => {
    await renderScreen({ courseId: 'beej_sanskar' });

    const importanceCard = screen.getByText(/PRECONCEPTION DETOX/i);
    expect(importanceCard).toBeTruthy();

    fireEvent.press(importanceCard);

    await waitFor(() => {
      expect(screen.getByText(/Preconception Cellular Detox \(Beej Shuddhi\)/i)).toBeTruthy();
      expect(screen.getByText(/90-Day Cellular Maturation/i)).toBeTruthy();
      expect(screen.getByText(/Balancing Tridosha & Agni/i)).toBeTruthy();
    });
  });

  it('plays audio directly inside course detail screen without navigating to home dashboard', async () => {
    await renderScreen({ courseId: 'garbh_sanskar' });

    // Tap on an activity in circle grid (e.g. Jeevan Sutra)
    const activityBtn = screen.getByRole('button', { name: /Jeevan Sutra/i });
    expect(activityBtn).toBeTruthy();
    fireEvent.press(activityBtn);

    // Audio preview modal should be visible and playing
    await waitFor(() => {
      expect(screen.getByText(/GUIDED DEMO SESSION/i)).toBeTruthy();
      expect(screen.getByText(/Pause Demo Session/i)).toBeTruthy();
    });

    // Tapping Pause should toggle state to Play
    fireEvent.press(screen.getByText(/Pause Demo Session/i));
    await waitFor(() => {
      expect(screen.getByText(/Play Free Demo Session/i)).toBeTruthy();
    });
  });

  it('navigates to course-specific pricing tab instead of pregnancy pricing when clicking READ MORE on non-Garbh course', async () => {
    await renderScreen({ courseId: 'bal_sanskar' });

    const readMoreBtn = screen.getByText(/Read More/i);
    expect(readMoreBtn).toBeTruthy();

    fireEvent.press(readMoreBtn);

    await waitFor(() => {
      expect(lastNavigatedTo).toEqual({
        screen: 'Course',
        params: {
          courseId: 'bal_sanskar',
          initialTab: 'pricing',
        },
      });
    });
  });

  it('displays prominent pricing buttons on non-Garbh course detail screen (Beej Sanskar) and navigates to pricing packages', async () => {
    await renderScreen({ courseId: 'beej_sanskar' });

    // 1. Check dedicated pricing plan card
    expect(screen.getByText(/Packages & Tiers/i)).toBeTruthy();

    // 2. Check sticky bottom bar action button
    const bottomPlansBtn = screen.getByText(/View Plans ↗/i);
    expect(bottomPlansBtn).toBeTruthy();

    // 3. Pressing sticky bottom button navigates to Course pricing tab
    fireEvent.press(bottomPlansBtn);

    await waitFor(() => {
      expect(lastNavigatedTo).toEqual({
        screen: 'Course',
        params: {
          courseId: 'beej_sanskar',
          initialTab: 'pricing',
        },
      });
    });
  });
});
