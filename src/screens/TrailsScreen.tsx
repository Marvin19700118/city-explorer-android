import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useGame } from '../context/GameContext';
import { useI18n } from '../context/I18nContext';

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: '輕鬆',
  moderate: '普通',
  hard: '困難',
  expert: '專家',
};

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: '#4ade80',
  moderate: '#facc15',
  hard: '#f97316',
  expert: '#f87171',
};

export default function TrailsScreen() {
  const { trips, trails } = useGame();
  const { t } = useI18n();

  const totalKm = trips.reduce((sum, t) => sum + t.distance, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('nav.history')}</Text>

        {/* Stats summary */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{trips.length}</Text>
            <Text style={styles.statLbl}>行程</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{totalKm.toFixed(1)}</Text>
            <Text style={styles.statLbl}>公里</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{trails.length}</Text>
            <Text style={styles.statLbl}>步道</Text>
          </View>
        </View>

        {/* Walk records */}
        <Text style={styles.sectionTitle}>行程紀錄</Text>
        {trips.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🥾</Text>
            <Text style={styles.emptyText}>還沒有行程紀錄，去地圖開始探索吧！</Text>
          </View>
        ) : (
          trips.slice().reverse().map(trip => (
            <View key={trip.id} style={styles.tripCard}>
              <View style={styles.tripHeader}>
                <Text style={styles.tripEmoji}>
                  {trip.activityType === '登山' ? '🏔️' :
                   trip.activityType === '腳踏車' ? '🚴' : '🚶'}
                </Text>
                <View style={styles.tripInfo}>
                  <Text style={styles.tripName}>{trip.name || trip.date}</Text>
                  <Text style={styles.tripMeta}>{trip.activityType || '步行'}</Text>
                </View>
                <Text style={styles.tripDist}>{trip.distance.toFixed(2)} km</Text>
              </View>
            </View>
          ))
        )}

        {/* Trails */}
        {trails.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>步道</Text>
            {trails.map(trail => (
              <View key={trail.id} style={styles.trailCard}>
                <View style={styles.trailHeader}>
                  <Text style={styles.trailName}>{trail.name}</Text>
                  <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLOR[trail.difficulty] + '22' }]}>
                    <Text style={[styles.diffText, { color: DIFFICULTY_COLOR[trail.difficulty] }]}>
                      {DIFFICULTY_LABEL[trail.difficulty]}
                    </Text>
                  </View>
                </View>
                <Text style={styles.trailMeta}>
                  {trail.totalDistanceKm.toFixed(1)} km・↑{trail.elevationGainM}m
                </Text>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, {
                    width: `${trail.completionPercent}%` as any,
                    backgroundColor: DIFFICULTY_COLOR[trail.difficulty],
                  }]} />
                </View>
                <Text style={styles.progressText}>{trail.completionPercent.toFixed(0)}% 完成</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  scroll: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f0f0ff', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#a5b4fc', marginTop: 16, marginBottom: 10 },

  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  statBox: {
    flex: 1, backgroundColor: '#1e1e3a', borderRadius: 12,
    padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2d2d50',
  },
  statVal: { fontSize: 22, fontWeight: 'bold', color: '#f0f0ff' },
  statLbl: { fontSize: 12, color: '#6b7280', marginTop: 2 },

  emptyCard: {
    backgroundColor: '#1e1e3a', borderRadius: 16, padding: 32,
    alignItems: 'center', borderWidth: 1, borderColor: '#2d2d50',
  },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 14, color: '#9ca3af', textAlign: 'center' },

  tripCard: {
    backgroundColor: '#1e1e3a', borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#2d2d50',
  },
  tripHeader: { flexDirection: 'row', alignItems: 'center' },
  tripEmoji: { fontSize: 24, marginRight: 12 },
  tripInfo: { flex: 1 },
  tripName: { fontSize: 15, fontWeight: '600', color: '#e0e0ff' },
  tripMeta: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  tripDist: { fontSize: 16, fontWeight: 'bold', color: '#4ade80' },

  trailCard: {
    backgroundColor: '#1e1e3a', borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#2d2d50',
  },
  trailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  trailName: { fontSize: 15, fontWeight: '600', color: '#e0e0ff', flex: 1 },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  diffText: { fontSize: 11, fontWeight: '600' },
  trailMeta: { fontSize: 12, color: '#6b7280', marginTop: 4, marginBottom: 8 },
  progressBg: { height: 6, backgroundColor: '#2d2d50', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  progressText: { fontSize: 11, color: '#6b7280', marginTop: 4 },
});
