import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, Switch, Alert,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { useI18n } from '../context/I18nContext';
import { GOOGLE_MAPS_API_KEY, GOOGLE_PLACES_API_KEY, GEMINI_API_KEY } from '../lib/apiKeys';
import Constants from 'expo-constants';
import {
  requestNotificationPermission,
  scheduleDailyMorningNotification,
} from '../lib/notifications';

export default function SettingsScreen() {
  const { settings, updateSettings, dailyTaskRecord } = useGame();
  const { t, toggleLocale, locale } = useI18n();
  const [notifEnabled, setNotifEnabled] = useState(settings.areaNotifications);

  async function handleNotifToggle(val: boolean) {
    if (val) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert('通知權限', '請在系統設定中允許通知');
        return;
      }
      await scheduleDailyMorningNotification();
    }
    setNotifEnabled(val);
    updateSettings({ areaNotifications: val });
  }

  const goalOptions = [1, 2, 3, 5, 10];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('settings.title')}</Text>

        {/* 每日任務狀態 */}
        {dailyTaskRecord && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>今日任務進度</Text>
            <Text style={styles.cardValue}>
              {dailyTaskRecord.tasks.filter(t => t.completed).length} / {dailyTaskRecord.tasks.length} 完成
            </Text>
            <Text style={styles.cardSub}>已獲得 {dailyTaskRecord.xpEarned} XP</Text>
          </View>
        )}

        {/* 語言 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('settings.language.title')}</Text>
          <TouchableOpacity style={styles.btn} onPress={toggleLocale}>
            <Text style={styles.btnText}>{t('settings.language.toggle')}</Text>
          </TouchableOpacity>
        </View>

        {/* 推播通知 */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.cardTitle}>{t('settings.notifications.title')}</Text>
              <Text style={styles.cardSub}>{t('settings.notifications.description')}</Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={handleNotifToggle}
              trackColor={{ false: '#2d2d50', true: '#4ade8066' }}
              thumbColor={notifEnabled ? '#4ade80' : '#6b7280'}
            />
          </View>
        </View>

        {/* 每日步行目標 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('settings.dailyGoal.title')}</Text>
          <Text style={styles.cardSub}>{t('settings.dailyGoal.description')}</Text>
          <View style={styles.goalRow}>
            {goalOptions.map(km => (
              <TouchableOpacity
                key={km}
                style={[styles.goalBtn, settings.dailyGoalKm === km && styles.goalBtnActive]}
                onPress={() => updateSettings({ dailyGoalKm: km })}
              >
                <Text style={[styles.goalBtnText, settings.dailyGoalKm === km && styles.goalBtnTextActive]}>
                  {km} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* API Key 診斷 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔑 API Key 診斷</Text>
          {[
            { label: 'Maps Key', value: GOOGLE_MAPS_API_KEY },
            { label: 'Places Key', value: GOOGLE_PLACES_API_KEY },
            { label: 'Gemini Key', value: GEMINI_API_KEY },
            { label: 'extra.geminiApiKey', value: String(Constants.expoConfig?.extra?.geminiApiKey ?? '') },
          ].map(({ label, value }) => (
            <Text key={label} style={styles.diagRow}>
              {label}: {value ? `${value.slice(0, 8)}... (${value.length}字)` : '❌ 空值'}
            </Text>
          ))}
        </View>

        {/* App 版本 */}
        <Text style={styles.version}>City Explorer v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  scroll: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f0f0ff', marginBottom: 16 },

  card: {
    backgroundColor: '#1e1e3a', borderRadius: 12, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: '#2d2d50',
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#e0e0ff', marginBottom: 4 },
  cardValue: { fontSize: 22, fontWeight: 'bold', color: '#4ade80' },
  cardSub: { fontSize: 12, color: '#6b7280', marginTop: 4 },

  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLeft: { flex: 1, marginRight: 12 },

  btn: {
    backgroundColor: '#818cf822', borderRadius: 8, paddingHorizontal: 16,
    paddingVertical: 10, alignSelf: 'flex-start', marginTop: 8,
    borderWidth: 1, borderColor: '#818cf844',
  },
  btnText: { color: '#818cf8', fontWeight: '600', fontSize: 14 },

  goalRow: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  goalBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99,
    backgroundColor: '#2d2d50', borderWidth: 1, borderColor: '#3d3d60',
  },
  goalBtnActive: { backgroundColor: '#4ade8022', borderColor: '#4ade80' },
  goalBtnText: { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  goalBtnTextActive: { color: '#4ade80' },

  version: { textAlign: 'center', color: '#374151', fontSize: 12, marginTop: 16 },
  diagRow: { fontSize: 11, color: '#9ca3af', fontFamily: 'monospace', marginTop: 4 },
});
