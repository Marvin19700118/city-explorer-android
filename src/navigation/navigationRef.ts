import { createNavigationContainerRef } from '@react-navigation/native';

type RootTabParamList = {
  Map: undefined;
  Attractions: undefined;
  Trails: undefined;
  Achievements: undefined;
  Settings: undefined;
};

const SCREEN_NAMES = new Set(Object.keys({
  Map: true,
  Attractions: true,
  Trails: true,
  Achievements: true,
  Settings: true,
}));

export const navigationRef = createNavigationContainerRef<RootTabParamList>();

let pendingScreen: keyof RootTabParamList | null = null;

function isRootTabName(screen: unknown): screen is keyof RootTabParamList {
  return typeof screen === 'string' && SCREEN_NAMES.has(screen);
}

export function navigateToTab(screen: unknown) {
  if (!isRootTabName(screen)) return;

  if (navigationRef.isReady()) {
    navigationRef.navigate(screen);
    return;
  }

  pendingScreen = screen;
}

export function flushPendingNavigation() {
  if (!pendingScreen || !navigationRef.isReady()) return;
  const screen = pendingScreen;
  pendingScreen = null;
  navigationRef.navigate(screen);
}
