import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import MapScreen from '../screens/MapScreen';
import AchievementsScreen from '../screens/AchievementsScreen';
import AttractionsScreen from '../screens/AttractionsScreen';
import TrailsScreen from '../screens/TrailsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useI18n } from '../context/I18nContext';

const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, string> = {
  Map: '🗺️',
  Attractions: '🏛️',
  Trails: '🥾',
  Achievements: '🏆',
  Settings: '⚙️',
};

export default function TabNavigator() {
  const { t } = useI18n();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1a1a2e',
          borderTopColor: '#16213e',
          paddingBottom: 4,
        },
        tabBarActiveTintColor: '#4ade80',
        tabBarInactiveTintColor: '#6b7280',
        tabBarIcon: ({ color, size }) => (
          <Text style={{ fontSize: size - 4 }}>{TAB_ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Map" component={MapScreen} options={{ tabBarLabel: t('nav.map') }} />
      <Tab.Screen name="Attractions" component={AttractionsScreen} options={{ tabBarLabel: t('nav.attractions') }} />
      <Tab.Screen name="Trails" component={TrailsScreen} options={{ tabBarLabel: t('nav.history') }} />
      <Tab.Screen name="Achievements" component={AchievementsScreen} options={{ tabBarLabel: t('nav.achievements') }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: t('nav.settings') }} />
    </Tab.Navigator>
  );
}
