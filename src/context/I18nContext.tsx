import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import zh from '../locales/zh.json';
import en from '../locales/en.json';
import type { Locale } from '../lib/types';

type Translations = typeof zh;

interface I18nContextType {
  locale: Locale;
  t: (key: string) => string;
  toggleLocale: () => void;
}

const translations: Record<Locale, Translations> = { zh, en };

const I18nContext = createContext<I18nContextType | null>(null);

function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((acc, key) => acc?.[key], obj) ?? path;
}

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [locale, setLocale] = useState<Locale>('zh');

  const t = useCallback((key: string): string => {
    return getNestedValue(translations[locale], key);
  }, [locale]);

  const toggleLocale = useCallback(async () => {
    const next: Locale = locale === 'zh' ? 'en' : 'zh';
    setLocale(next);
    await AsyncStorage.setItem('locale', next);
  }, [locale]);

  React.useEffect(() => {
    AsyncStorage.getItem('locale').then(saved => {
      if (saved === 'en' || saved === 'zh') setLocale(saved);
    });
  }, []);

  return (
    <I18nContext.Provider value={{ locale, t, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
};
