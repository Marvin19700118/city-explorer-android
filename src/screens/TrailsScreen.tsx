import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Linking } from 'react-native';
import * as Location from 'expo-location';
import { useGame } from '../context/GameContext';
import { TRAIL_ROUTES, TrailRoute } from '../lib/trailRoutes';

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: '輕鬆',
  moderate: '普通',
  hard: '困難',
};

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: '#4ade80',
  moderate: '#facc15',
  hard: '#f97316',
};

function calcDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function TrailsScreen() {
  const { trips } = useGame();
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLng, setUserLng] = useState<number | null>(null);
  const [tab, setTab] = useState<'routes' | 'history'>('routes');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    Location.getCurrentPositionAsync({}).then(loc => {
      setUserLat(loc.coords.latitude);
      setUserLng(loc.coords.longitude);
    }).catch(() => {});
  }, []);

  const sortedTrails = [...TRAIL_ROUTES].sort((a, b) => {
    if (userLat === null || userLng === null) return 0;
    return calcDistanceKm(userLat, userLng, a.lat, a.lng) - calcDistanceKm(userLat, userLng, b.lat, b.lng);
  });

  const totalKm = trips.reduce((sum, t) => sum + t.distance, 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>步道</Text>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'routes' && styles.tabActive]}
            onPress={() => setTab('routes')}
          >
            <Text style={[styles.tabText, tab === 'routes' && styles.tabTextActive]}>路線清單</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'history' && styles.tabActive]}
            onPress={() => setTab('history')}
          >
            <Text style={[styles.tabText, tab === 'history' && styles.tabTextActive]}>我的紀錄</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'routes' ? (
          <>
            <Text style={styles.subtitle}>
              {userLat ? `依距離排序・共 ${sortedTrails.length} 條路線` : `共 ${sortedTrails.length} 條路線`}
            </Text>
            {sortedTrails.map(trail => {
              const dist = userLat !== null && userLng !== null
                ? calcDistanceKm(userLat, userLng, trail.lat, trail.lng)
                : null;
              const isOpen = expanded === trail.id;
              return (
                <TouchableOpacity
                  key={trail.id}
                  style={styles.card}
                  onPress={() => setExpanded(isOpen ? null : trail.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardMain}>
                      <Text style={styles.trailName}>{trail.name}</Text>
                      <Text style={styles.trailArea}>{trail.area}</Text>
                    </View>
                    <View style={styles.cardRight}>
                      <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLOR[trail.difficulty] + '33', borderColor: DIFFICULTY_COLOR[trail.difficulty] }]}>
                        <Text style={[styles.diffText, { color: DIFFICULTY_COLOR[trail.difficulty] }]}>
                          {trail.difficultyLabel}
                        </Text>
                      </View>
                      <Text style={styles.distText}>{trail.distanceKm} km</Text>
                      {dist !== null && (
                        <Text style={styles.nearbyText}>距離 {dist.toFixed(1)} km</Text>
                      )}
                    </View>
                  </View>
                  {isOpen && (
                    <View style={styles.cardDetail}>
                      <Text style={styles.detailLabel}>入口／出口</Text>
                      <Text style={styles.detailText}>{trail.entrance}</Text>
                      <Text style={styles.detailLabel}>路線描述</Text>
                      <Text style={styles.detailText}>{trail.description}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </>
        ) : (
          <>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>累計步行距離</Text>
              <Text style={styles.statValue}>{totalKm.toFixed(2)} km</Text>
            </View>
            {trips.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyEmoji}>🥾</Text>
                <Text style={styles.emptyText}>還沒有步行紀錄，去地圖頁開始記錄吧！</Text>
              </View>
            ) : (
              trips.map(trip => (
                <View key={trip.id} style={styles.card}>
                  <Text style={styles.trailName}>{trip.date}</Text>
                  <Text style={styles.trailArea}>{trip.distance.toFixed(2)} km</Text>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  tabs: { flexDirection: 'row', gap: 8 },
  tabBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#374151' },
  tabActive: { backgroundColor: '#4ade80', borderColor: '#4ade80' },
  tabText: { color: '#9ca3af', fontSize: 14 },
  tabTextActive: { color: '#0f0f1a', fontWeight: 'bold' },
  scroll: { padding: 16, paddingTop: 4 },
  subtitle: { color: '#6b7280', fontSize: 13, marginBottom: 12 },
  card: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#16213e' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardMain: { flex: 1, marginRight: 8 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  trailName: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 2 },
  trailArea: { fontSize: 12, color: '#9ca3af' },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, borderWidth: 1 },
  diffText: { fontSize: 11, fontWeight: '600' },
  distText: { fontSize: 13, color: '#4ade80', fontWeight: '600' },
  nearbyText: { fontSize: 11, color: '#6b7280' },
  cardDetail: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#16213e', paddingTop: 10 },
  detailLabel: { fontSize: 11, color: '#6b7280', marginBottom: 2, marginTop: 6 },
  detailText: { fontSize: 13, color: '#d1d5db', lineHeight: 18 },
  statRow: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 14, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between' },
  statLabel: { color: '#9ca3af', fontSize: 14 },
  statValue: { color: '#4ade80', fontSize: 16, fontWeight: 'bold' },
  emptyCard: { alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { color: '#6b7280', fontSize: 14, textAlign: 'center' },
});
