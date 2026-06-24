import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const GOOGLE_MAPS_API_KEY: string =
  extra.googleMapsApiKey || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

export const GOOGLE_PLACES_API_KEY: string =
  extra.googlePlacesApiKey || process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY ||
  extra.googleMapsApiKey || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

export const GEMINI_API_KEY: string =
  extra.geminiApiKey || process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
