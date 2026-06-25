import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LatLng } from './types';

export const BG_LOCATION_TASK = 'city-explorer-bg-location';
const STORAGE_KEY = 'city_explorer_bg_points';

// Must be defined at module top level (TaskManager requirement)
TaskManager.defineTask(BG_LOCATION_TASK, async ({ data, error }: any) => {
  if (error || !data?.locations?.length) return;
  const locations: Location.LocationObject[] = data.locations;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const existing: LatLng[] = raw ? JSON.parse(raw) : [];
    const incoming: LatLng[] = locations.map(l => ({
      lat: l.coords.latitude,
      lng: l.coords.longitude,
    }));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, ...incoming]));
  } catch (_) {}
});

export async function requestBackgroundPermission(): Promise<boolean> {
  const { status: fg } = await Location.requestForegroundPermissionsAsync();
  if (fg !== 'granted') return false;
  const { status: bg } = await Location.requestBackgroundPermissionsAsync();
  return bg === 'granted';
}

export async function startBackgroundTracking(): Promise<void> {
  await clearAccumulatedPoints();
  await Location.startLocationUpdatesAsync(BG_LOCATION_TASK, {
    accuracy: Location.Accuracy.BestForNavigation,
    distanceInterval: 5,
    showsBackgroundLocationIndicator: true,
    activityType: Location.ActivityType.Fitness,
  });
}

export async function stopBackgroundTracking(): Promise<void> {
  try {
    const registered = await TaskManager.isTaskRegisteredAsync(BG_LOCATION_TASK);
    if (registered) await Location.stopLocationUpdatesAsync(BG_LOCATION_TASK);
  } catch (_) {}
}

export async function getAccumulatedPoints(): Promise<LatLng[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function clearAccumulatedPoints(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
