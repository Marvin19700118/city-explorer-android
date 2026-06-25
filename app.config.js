const mapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
const placesKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
const geminiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';

module.exports = {
  expo: {
    name: '城市探索器',
    slug: 'city-explorer',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    splash: {
      backgroundColor: '#0f0f1a',
    },
    extra: {
      googleMapsApiKey: mapsKey,
      googlePlacesApiKey: placesKey,
      geminiApiKey: geminiKey,
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'com.cityexplorers.app',
      buildNumber: '29',
      appleTeamId: '562J883QRC',
      config: {
        googleMapsApiKey: mapsKey,
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription: '我們需要您的位置來顯示附近景點並記錄您的探索路線。',
        NSLocationAlwaysAndWhenInUseUsageDescription: '我們需要您的位置來記錄您的探索路線。',
        NSMotionUsageDescription: '我們需要讀取您的步數來更新每日探索任務。',
        NSCameraUsageDescription: '允許拍照上傳給 AI 導遊分析。',
        NSPhotoLibraryUsageDescription: '允許從相簿選取照片上傳給 AI 導遊分析。',
        UIBackgroundModes: ['location'],
        LSApplicationQueriesSchemes: ['comgooglemaps', 'googlemaps'],
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#0f0f1a',
        foregroundImage: './assets/adaptive-icon.png',
      },
      package: 'com.cityexplorers.app',
      config: {
        googleMaps: {
          apiKey: mapsKey,
        },
      },
      permissions: [
        'android.permission.ACCESS_FINE_LOCATION',
        'android.permission.ACCESS_COARSE_LOCATION',
        'android.permission.ACCESS_BACKGROUND_LOCATION',
        'android.permission.ACTIVITY_RECOGNITION',
        'android.permission.RECEIVE_BOOT_COMPLETED',
        'android.permission.VIBRATE',
      ],
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: [
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission: '我們需要您的位置來記錄您的探索路線。',
        },
      ],
      [
        'expo-notifications',
        {
          icon: './assets/icon.png',
          color: '#4ade80',
          sounds: [],
        },
      ],
      [
        'expo-sensors',
        {
          motionPermission: '我們需要讀取您的步數來更新每日探索任務。',
        },
      ],
      'expo-asset',
      [
        'expo-image-picker',
        {
          photosPermission: '允許從相簿選取照片上傳給 AI 導遊分析。',
          cameraPermission: '允許拍照上傳給 AI 導遊分析。',
        },
      ],
    ],
  },
};
