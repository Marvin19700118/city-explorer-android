import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useGame } from '../context/GameContext';
import { Trip } from '../lib/types';

const ACTIVITY_ICON: Record<string, string> = {
  '步行': '🚶',
  '登山': '🏔️',
  '腳踏車': '🚴',
};

function formatDuration(start: string | null, end: string | null): string {
  if (!start || !end) return '--';
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (ms <= 0) return '--';
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h}h ${m}m` : `${m} 分鐘`;
}

function formatTime(iso: string | null): string {
  if (!iso) return '--';
  const d = new Date(iso);
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

function TripCard({ trip }: { trip: Trip }) {
  const [open, setOpen] = useState(false);
  const navigation = useNavigation<any>();
  const icon = ACTIVITY_ICON[trip.activityType ?? '步行'] ?? '🚶';
  const duration = formatDuration(trip.startTime, trip.endTime);
  const hasArea = trip.county && trip.district;

  return (
    <TouchableOpacity style={styles.card} onPress={() => setOpen(o => !o)} activeOpacity={0.85}>
      {/* Main row */}
      <View style={styles.cardRow}>
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>{icon}</Text>
        </View>
        <View style={styles.cardMain}>
          <View style={styles.cardTopRow}>
            <Text style={styles.cardDate}>{trip.date}</Text>
            <View style={styles.statsRight}>
              <Text style={styles.distNum}>{trip.distance.toFixed(2)}</Text>
              <Text style={styles.distUnit}>km</Text>
            </View>
          </View>
          <View style={styles.metaRow}>
            {hasArea && (
              <Text style={styles.areaTag}>{trip.county}{trip.district}</Text>
            )}
            {trip.activityType && trip.activityType !== '步行' && (
              <Text style={styles.actTag}>{trip.activityType}</Text>
            )}
          </View>
        </View>
      </View>

      {/* Expanded detail */}
      {open && (
        <View style={styles.detail}>
          <View style={styles.detailGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>⏱ 時長</Text>
              <Text style={styles.detailValue}>{duration}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>🕐 開始</Text>
              <Text style={styles.detailValue}>{formatTime(trip.startTime)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>🕐 結束</Text>
              <Text style={styles.detailValue}>{formatTime(trip.endTime)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>📍 地點</Text>
              <Text style={styles.detailValue}>
                {hasArea ? `${trip.county}${trip.district}` : '未記錄'}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.detailItem, trip.path.length > 1 && styles.detailItemTappable]}
              onPress={() => {
                if (trip.path.length > 1) navigation.navigate('Map', { replayTrip: trip });
              }}
              disabled={trip.path.length <= 1}
            >
              <Text style={styles.detailLabel}>🗺️ 軌跡點</Text>
              <Text style={styles.detailValue}>{trip.path.length} 個</Text>
              {trip.path.length > 1 && <Text style={styles.viewMapHint}>點擊查看地圖 →</Text>}
            </TouchableOpacity>
            {trip.elevationGainM != null && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>⛰️ 爬升</Text>
                <Text style={styles.detailValue}>{trip.elevationGainM} m</Text>
              </View>
            )}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function RecordsScreen() {
  const { trips } = useGame();

  const sorted = useMemo(
    () => [...trips].sort((a, b) => b.date.localeCompare(a.date)),
    [trips]
  );

  const totalKm = trips.reduce((s, t) => s + t.distance, 0);
  const totalMin = trips.reduce((s, t) => {
    if (!t.startTime || !t.endTime) return s;
    return s + (new Date(t.endTime).getTime() - new Date(t.startTime).getTime()) / 60000;
  }, 0);
  const totalH = Math.floor(totalMin / 60);
  const remMin = Math.floor(totalMin % 60);

  // Group by month for section headers
  const grouped = useMemo(() => {
    const map: Record<string, Trip[]> = {};
    for (const trip of sorted) {
      const month = trip.date.slice(0, 7); // "2025-06"
      if (!map[month]) map[month] = [];
      map[month].push(trip);
    }
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [sorted]);

  type ListItem = { type: 'header'; month: string } | { type: 'trip'; trip: Trip };

  const listData: ListItem[] = grouped.flatMap(([month, monthTrips]) => [
    { type: 'header', month } as ListItem,
    ...monthTrips.map(trip => ({ type: 'trip', trip } as ListItem)),
  ]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Summary */}
      <View style={styles.summary}>
        <Text style={styles.title}>📋 我的紀錄</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{trips.length}</Text>
            <Text style={styles.statLbl}>次</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{totalKm.toFixed(1)}</Text>
            <Text style={styles.statLbl}>公里</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{totalH > 0 ? `${totalH}h${remMin}m` : `${Math.floor(totalMin)}m`}</Text>
            <Text style={styles.statLbl}>總時長</Text>
          </View>
        </View>
      </View>

      {trips.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🗺️</Text>
          <Text style={styles.emptyText}>還沒有紀錄{'\n'}前往地圖頁開始錄製第一條路線吧！</Text>
        </View>
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item, i) => item.type === 'header' ? `h_${item.month}` : `t_${item.trip.id}_${i}`}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              const [y, m] = item.month.split('-');
              return (
                <View style={styles.monthHeader}>
                  <Text style={styles.monthText}>{y} 年 {parseInt(m)} 月</Text>
                </View>
              );
            }
            return <TripCard trip={item.trip} />;
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  summary: { padding: 16, paddingBottom: 12 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1, backgroundColor: '#1a1a2e', borderRadius: 10,
    padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#16213e',
  },
  statNum: { fontSize: 18, fontWeight: 'bold', color: '#22d3ee' },
  statLbl: { fontSize: 11, color: '#9ca3af', marginTop: 2 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 14, color: '#9ca3af', textAlign: 'center', lineHeight: 22 },

  list: { paddingHorizontal: 16, paddingBottom: 24 },

  monthHeader: { paddingVertical: 8, paddingTop: 16 },
  monthText: { fontSize: 13, fontWeight: '600', color: '#6b7280' },

  card: {
    backgroundColor: '#1a1a2e', borderRadius: 14, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: '#16213e',
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  iconCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#22d3ee18', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#22d3ee33',
  },
  iconText: { fontSize: 20 },
  cardMain: { flex: 1 },
  cardDate: { fontSize: 15, fontWeight: '600', color: '#fff' },
  metaRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  areaTag: {
    fontSize: 11, color: '#22d3ee', backgroundColor: '#22d3ee18',
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
    borderWidth: 1, borderColor: '#22d3ee33',
  },
  actTag: {
    fontSize: 11, color: '#facc15', backgroundColor: '#facc1518',
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
    borderWidth: 1, borderColor: '#facc1533',
  },
  statsRight: { alignItems: 'flex-end', flexShrink: 0 },
  distNum: { fontSize: 20, fontWeight: 'bold', color: '#4ade80' },
  distUnit: { fontSize: 11, color: '#9ca3af' },

  detail: {
    marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: '#16213e',
  },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  detailItem: {
    backgroundColor: '#0f0f1a', borderRadius: 8, padding: 10,
    minWidth: '30%', flex: 1,
  },
  detailLabel: { fontSize: 11, color: '#6b7280', marginBottom: 4 },
  detailValue: { fontSize: 14, fontWeight: '600', color: '#d1d5db' },
  detailItemTappable: { borderWidth: 1, borderColor: '#4ade8044' },
  viewMapHint: { fontSize: 10, color: '#4ade80', marginTop: 4 },
});
