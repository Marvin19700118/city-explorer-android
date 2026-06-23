import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, TextInput,
} from 'react-native';
import * as Location from 'expo-location';
import { useGame } from '../context/GameContext';
import { TRAIL_ROUTES, TrailRoute } from '../lib/trailRoutes';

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
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function TrailsScreen() {
  const { trips } = useGame();
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLng, setUserLng] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [expandRoutes, setExpandRoutes] = useState(true);
  const [expandHistory, setExpandHistory] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    Location.getCurrentPositionAsync({}).then(loc => {
      setUserLat(loc.coords.latitude);
      setUserLng(loc.coords.longitude);
    }).catch(() => {});
  }, []);

  const sortedTrails = [...TRAIL_ROUTES]
    .filter(t =>
      t.name.includes(search) || t.area.includes(search)
    )
    .sort((a, b) => {
      if (userLat === null || userLng === null) return 0;
      return calcDistanceKm(userLat, userLng, a.lat, a.lng) -
             calcDistanceKm(userLat, userLng, b.lat, b.lng);
    });

  const totalWalkedKm = trips.reduce((sum, t) => sum + t.distance, 0);

  function toggleComplete(id: string) {
    setCompletedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function renderTrailCard(trail: TrailRoute, dist: number | null) {
    const done = completedIds.has(trail.id);
    const isOpen = expandedId === trail.id;
    return (
      <View key={trail.id} style={[styles.card, done && styles.cardDone]}>
        <TouchableOpacity
          style={styles.cardRow}
          onPress={() => setExpandedId(isOpen ? null : trail.id)}
          activeOpacity={0.8}
        >
          <TouchableOpacity
            style={[styles.checkCircle, done && styles.checkCircleDone]}
            onPress={() => toggleComplete(trail.id)}
          >
            {done && <Text style={styles.checkMark}>✓</Text>}
          </TouchableOpacity>
          <View style={styles.cardMain}>
            <Text style={[styles.trailName, done && styles.trailNameDone]}>{trail.name}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLOR[trail.difficulty] + '33', borderColor: DIFFICULTY_COLOR[trail.difficulty] }]}>
                <Text style={[styles.diffText, { color: DIFFICULTY_COLOR[trail.difficulty] }]}>
                  {trail.difficultyLabel}
                </Text>
              </View>
              <Text style={styles.kmText}>{trail.distanceKm} km</Text>
              <Text style={styles.areaText}>{trail.area}</Text>
            </View>
            {dist !== null && (
              <Text style={styles.nearbyText}>📍 {dist.toFixed(1)} km</Text>
            )}
          </View>
          <Text style={styles.chevron}>{isOpen ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        {isOpen && (
          <View style={styles.detail}>
            <Text style={styles.detailLabel}>入口／出口</Text>
            <Text style={styles.detailText}>{trail.entrance}</Text>
            <Text style={styles.detailLabel}>路線描述</Text>
            <Text style={styles.detailText}>{trail.description}</Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏔️ 步道管理</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{TRAIL_ROUTES.length}</Text>
            <Text style={styles.statLbl}>步道</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{completedIds.size}</Text>
            <Text style={styles.statLbl}>已完成</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{totalWalkedKm.toFixed(1)}</Text>
            <Text style={styles.statLbl}>已走 km</Text>
          </View>
        </View>
        <TextInput
          style={styles.searchBox}
          placeholder="搜尋步道名稱或地區..."
          placeholderTextColor="#6b7280"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 我的散步紀錄 */}
        <TouchableOpacity style={styles.sectionHeader} onPress={() => setExpandHistory(!expandHistory)}>
          <Text style={styles.sectionTitle}>🚶 我的散步紀錄</Text>
          <View style={styles.sectionRight}>
            <View style={styles.countBadge}><Text style={styles.countText}>{trips.length}</Text></View>
            <Text style={styles.chevron}>{expandHistory ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>
        {expandHistory && (
          trips.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>還沒有紀錄，去地圖頁開始記錄！</Text>
            </View>
          ) : (
            trips.map(trip => (
              <View key={trip.id} style={styles.card}>
                <Text style={styles.trailName}>散步紀錄 {trip.date}</Text>
                <View style={styles.badgeRow}>
                  <View style={[styles.diffBadge, { backgroundColor: '#4ade8033', borderColor: '#4ade80' }]}>
                    <Text style={[styles.diffText, { color: '#4ade80' }]}>輕鬆</Text>
                  </View>
                  <Text style={styles.kmText}>{trip.distance.toFixed(1)} km</Text>
                </View>
              </View>
            ))
          )
        )}

        {/* 預設步道 */}
        <TouchableOpacity style={styles.sectionHeader} onPress={() => setExpandRoutes(!expandRoutes)}>
          <Text style={styles.sectionTitle}>🏔️ 預設步道（由近到遠）</Text>
          <View style={styles.sectionRight}>
            <View style={styles.countBadge}><Text style={styles.countText}>{sortedTrails.length}</Text></View>
            <Text style={styles.chevron}>{expandRoutes ? '▲' : '▼'}</Text>
          </View>
        </TouchableOpacity>
        {expandRoutes && sortedTrails.map(trail => {
          const dist = userLat !== null && userLng !== null
            ? calcDistanceKm(userLat, userLng, trail.lat, trail.lng)
            : null;
          return renderTrailCard(trail, dist);
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  statBox: { flex: 1, backgroundColor: '#1a1a2e', borderRadius: 10, padding: 10, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: 'bold', color: '#4ade80' },
  statLbl: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  searchBox: { backgroundColor: '#1a1a2e', borderRadius: 10, padding: 10, color: '#fff', fontSize: 14, borderWidth: 1, borderColor: '#16213e' },
  scroll: { paddingHorizontal: 16, paddingBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#16213e', marginBottom: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#d1d5db' },
  sectionRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countBadge: { backgroundColor: '#4ade8033', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  countText: { color: '#4ade80', fontSize: 12, fontWeight: 'bold' },
  chevron: { color: '#6b7280', fontSize: 12 },
  card: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#16213e' },
  cardDone: { opacity: 0.6 },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#374151', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkCircleDone: { backgroundColor: '#4ade80', borderColor: '#4ade80' },
  checkMark: { color: '#0f0f1a', fontSize: 12, fontWeight: 'bold' },
  cardMain: { flex: 1 },
  trailName: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 4 },
  trailNameDone: { textDecorationLine: 'line-through', color: '#6b7280' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  diffBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, borderWidth: 1 },
  diffText: { fontSize: 11, fontWeight: '600' },
  kmText: { fontSize: 13, color: '#d1d5db' },
  areaText: { fontSize: 12, color: '#9ca3af' },
  nearbyText: { fontSize: 12, color: '#6b7280', marginTop: 3 },
  detail: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#16213e' },
  detailLabel: { fontSize: 11, color: '#6b7280', marginBottom: 2, marginTop: 6 },
  detailText: { fontSize: 13, color: '#d1d5db', lineHeight: 18 },
  emptyCard: { padding: 20, alignItems: 'center' },
  emptyText: { color: '#6b7280', fontSize: 13 },
});
