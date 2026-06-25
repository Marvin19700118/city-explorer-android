const mapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
const placesKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
const geminiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';

module.exports = {
  expo: {
    name: '城市探索器',
    slug: 'city-explorer-android',
    version: '1.0.0',
    platforms: ['android'],
    githubUrl: 'https://github.com/Marvin19700118/city-explorer-android',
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
    android: {
      versionCode: 1,
      backgroundColor: '#0f0f1a',
      adaptiveIcon: {
        backgroundColor: '#0f0f1a',
        foregroundImage: './assets/android-icon-foreground.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      package: 'com.marvinhsu.cityexplorer.android',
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
        'android.permission.FOREGROUND_SERVICE',
        'android.permission.FOREGROUND_SERVICE_LOCATION',
        'android.permission.POST_NOTIFICATIONS',
        'android.permission.RECEIVE_BOOT_COMPLETED',
        'android.permission.VIBRATE',
      ],
      blockedPermissions: ['android.permission.RECORD_AUDIO'],
      predictiveBackGestureEnabled: false,
    },
    plugins: [
      [
        'expo-location',
        {
          isAndroidBackgroundLocationEnabled: true,
          isAndroidForegroundServiceEnabled: true,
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
