import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { I18nProvider } from './src/context/I18nContext';
import { GameProvider } from './src/context/GameContext';
import TabNavigator from './src/navigation/TabNavigator';
import { requestNotificationPermission, scheduleDailyMorningNotification } from './src/lib/notifications';
import StepTracker from './src/components/StepTracker';
import { flushPendingNavigation, navigateToTab, navigationRef } from './src/navigation/navigationRef';

export default function App() {
  useEffect(() => {
    (async () => {
      const granted = await requestNotificationPermission();
      if (granted) await scheduleDailyMorningNotification();
    })();

    const sub = Notifications.addNotificationResponseReceivedListener(response => {
      navigateToTab(response.notification.request.content.data?.screen);
    });
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <I18nProvider>
        <GameProvider>
          <StepTracker />
          <NavigationContainer ref={navigationRef} onReady={flushPendingNavigation}>
            <StatusBar style="light" />
            <TabNavigator />
          </NavigationContainer>
        </GameProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
