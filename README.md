# 城市探索器 Android

React Native + Expo Android app for exploring nearby places, trails, food, map routes, achievements, and an AI travel guide.

[![Build Status](https://img.shields.io/badge/CI-Codemagic-blue)](https://codemagic.io)
[![Platform](https://img.shields.io/badge/platform-Android-3DDC84)](https://play.google.com)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2054-000020)](https://docs.expo.dev)

## Project Status

This repo is the Android-first migration of `Marvin19700118/city-explorer-ios`.

- Source baseline: `city-explorer-ios` `origin/main`
- Baseline commit: `33c123b67536d2756817c2cb2143db265bfb671b`
- Android package: `com.marvinhsu.cityexplorer.android`
- Expo slug: `city-explorer-android`

## Features

- Google Maps based exploration map
- Foreground and background route tracking
- Nearby food and place search through Google Places API
- Trail search and completion tracking
- Daily tasks, XP, achievements, and streaks
- Android notifications
- Pedometer based step tracking
- Gemini powered AI travel guide and place introductions
- Camera and photo upload support for AI analysis

## Tech Stack

```
React Native + Expo SDK 54
Map            react-native-maps + Google Maps Android SDK
Location       expo-location + expo-task-manager
Notifications  expo-notifications
Steps          expo-sensors Pedometer
Storage        @react-native-async-storage/async-storage
Navigation     @react-navigation/native
AI             Google Gemini API
Places         Google Places API
CI/CD          Codemagic Android APK/AAB workflows
```

## Setup

```bash
npm install
copy .env.example .env
npx expo start --android
```

`.env`:

```bash
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_android_sdk_key
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_http_key
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_key
```

Use separate Google API keys:

- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`: Android restricted key for Maps SDK. Restrict by package name and SHA-1 certificate fingerprint.
- `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY`: HTTP key for Places API requests. Do not restrict this key as an Android app key, or Places HTTP calls can fail with `REQUEST_DENIED`.
- `EXPO_PUBLIC_GEMINI_API_KEY`: Google AI Studio Gemini key.

## Android Build

Generate native Android files:

```bash
npm run generate:android
```

Build a debug APK locally after prebuild:

```bash
npm run build:android
```

Build a release APK locally after prebuild:

```bash
npm run build:android:release
```

Build a Play Store AAB locally after prebuild:

```bash
npm run bundle:android
```

For cloud builds, use `eas.json` profiles:

```bash
npx eas build -p android --profile preview
npx eas build -p android --profile production
```

## Codemagic

`codemagic.yaml` defines:

- `android-build-check`: type check, Android prebuild, debug APK
- `android-release`: type check, Android prebuild, release AAB

Required Codemagic variable group:

| Variable | Purpose |
| --- | --- |
| `GOOGLE_MAPS_API_KEY` | Google Maps Android SDK key |
| `GOOGLE_PLACES_API_KEY` | Places API HTTP key |
| `GEMINI_API_KEY` | Gemini API key |

Release signing still needs to be connected before Play Store distribution. Use either EAS managed credentials or a Codemagic keystore setup.

## Important Android Notes

- Background location requires a development or standalone build; it does not fully work in Expo Go.
- Android background location depends on device vendor power settings. Some devices stop tracking after the app is removed from recents or battery optimization is aggressive.
- Android 13+ notification permission is declared through `POST_NOTIFICATIONS`.
- Android 14+ location foreground service permissions are declared through `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_LOCATION`.

## Source Layout

```
src/
  ai/                    Gemini API integration
  components/            Shared UI and StepTracker
  context/               Game state and i18n
  lib/                   API keys, location, notifications, data, map helpers
  navigation/            Bottom tab navigation
  screens/               Map, food, places, trails, records, achievements, settings
```
