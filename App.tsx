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

export default function App() {
  useEffect(() => {
    (async () => {
      const granted = await requestNotificationPermission();
      if (granted) await scheduleDailyMorningNotification();
    })();

    const sub = Notifications.addNotificationResponseReceivedListener(_response => {
      // Navigation on tap can be wired here
    });
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <I18nProvider>
        <GameProvider>
          <NavigationContainer>
            <StatusBar style="light" />
            <TabNavigator />
          </NavigationContainer>
        </GameProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
