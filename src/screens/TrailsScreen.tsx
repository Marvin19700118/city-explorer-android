import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, TextInput, Linking, ActivityIndicator, FlatList,
} from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGame } from '../context/GameContext';
import { TRAIL_ROUTES, TRAIL_CITIES, TrailRoute } from '../lib/trailRoutes';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
const TRAIL_AI_CACHE_PREFIX = 'city_explorer_ai_cache:trail_intro:';
const TRAIL_AI_TIMEOUT_MS = 20000;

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

async function fetchTrailIntro(trail: TrailRoute): Promise<string> {
  if (!API_KEY) {
    return '尚未設定 Gemini API key，因此無法產生 AI 簡介。';
  }

  const cacheKey = `${TRAIL_AI_CACHE_PREFIX}${trail.id}`;
  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) return cached;
  } catch (_) {}

  const body = {
    system_instruction: { parts: [{ text: '你是台灣登山步道專家，用繁體中文介紹步道，語氣生動有趣，約150字。' }] },
    contents: [{ role: 'user', parts: [{ text: `請介紹「${trail.name}」（${trail.area}），難度：${trail.difficultyLabel}，所需時間：${trail.timeLabel}，類型：${trail.trailType}，入口：${trail.entrance}` }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 512 },
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TRAIL_AI_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      }
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) return '無法取得 AI 簡介，請稍後再試。';
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '無法取得 AI 簡介';
  try {
    await AsyncStorage.setItem(cacheKey, text);
  } catch (_) {}
  return text;
}

function getTrailMapsUrl(trail: TrailRoute): string {
  const query = [trail.name, trail.entrance, trail.area].filter(Boolean).join(' ');
  if (query) return `https://maps.google.com/?q=${encodeURIComponent(query)}`;
  return `https://maps.google.com/?q=${trail.lat},${trail.lng}`;
}

function TrailCard({ trail, dist, done, onToggleDone }: {
  trail: TrailRoute; dist: number | null; done: boolean; onToggleDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'route' | 'ai'>('route');
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  async function handleAiTab() {
    setActiveTab('ai');
    if (aiText) return;
    setAiLoading(true);
    try { setAiText(await fetchTrailIntro(trail)); }
    catch { setAiText('AI 簡介載入失敗，請稍後再試。'); }
    finally { setAiLoading(false); }
  }

  return (
    <View style={[styles.card, done && styles.cardDone]}>
      <TouchableOpacity style={styles.cardRow} onPress={() => setOpen(!open)} activeOpacity={0.8}>
        <TouchableOpacity style={[styles.checkCircle, done && styles.checkCircleDone]} onPress={onToggleDone}>
          {done && <Text style={styles.checkMark}>✓</Text>}
        </TouchableOpacity>
        <View style={styles.cardMain}>
          <Text style={[styles.trailName, done && styles.trailNameDone]}>{trail.name}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLOR[trail.difficulty] + '33', borderColor: DIFFICULTY_COLOR[trail.difficulty] }]}>
              <Text style={[styles.diffText, { color: DIFFICULTY_COLOR[trail.difficulty] }]}>{trail.difficultyLabel}</Text>
            </View>
            <Text style={styles.kmText}>{trail.timeLabel}</Text>
            <Text style={styles.areaText}>{trail.area}</Text>
          </View>
          {dist !== null && <Text style={styles.nearbyText}>📍 {dist.toFixed(1)} km</Text>}
        </View>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.detail}>
          <View style={styles.detailTabs}>
            <TouchableOpacity style={[styles.detailTab, activeTab === 'route' && styles.detailTabActive]} onPress={() => setActiveTab('route')}>
              <Text style={[styles.detailTabText, activeTab === 'route' && styles.detailTabTextActive]}>🗺️ 路線導覽</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.detailTab, activeTab === 'ai' && styles.detailTabActive]} onPress={handleAiTab}>
              <Text style={[styles.detailTabText, activeTab === 'ai' && styles.detailTabTextActive]}>✨ AI 簡介</Text>
            </TouchableOpacity>
          </View>
          {activeTab === 'route' ? (
            <>
              <Text style={styles.detailLabel}>⏱ 所需時間：{trail.timeLabel}</Text>
              <Text style={styles.detailLabel}>🥾 類型：{trail.trailType}</Text>
              <Text style={styles.detailLabel}>📍 入口：{trail.entrance}</Text>
              <TouchableOpacity
                style={styles.mapsBtn}
                onPress={() => Linking.openURL(getTrailMapsUrl(trail))}
              >
                <Text style={styles.mapsBtnText}>📍 Google Maps 導航前往起點</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.aiBox}>
              {aiLoading
                ? <View style={styles.aiLoading}><ActivityIndicator color="#4ade80" /><Text style={styles.aiLoadingText}>AI 生成中...</Text></View>
                : <Text style={styles.aiText}>{aiText}</Text>
              }
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export default function TrailsScreen() {
  const { completedTrailIds, completeTrail } = useGame();
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLng, setUserLng] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('全部');
  const [showCompleted, setShowCompleted] = useState(false);

  useEffect(() => {
    Location.getCurrentPositionAsync({}).then(loc => {
      setUserLat(loc.coords.latitude);
      setUserLng(loc.coords.longitude);
    }).catch(() => {});
  }, []);

  const completedIdSet = useMemo(() => new Set(completedTrailIds), [completedTrailIds]);

  const filteredTrails = useMemo(() => {
    return [...TRAIL_ROUTES]
      .filter(t => {
        if (showCompleted) return completedIdSet.has(t.id);
        const matchCity = selectedCity === '全部' || t.city === selectedCity;
        const matchSearch = !search || t.name.includes(search) || t.area.includes(search) || t.trailType.includes(search);
        return matchCity && matchSearch && !completedIdSet.has(t.id);
      })
      .sort((a, b) => {
        if (userLat === null || userLng === null) return 0;
        return calcDistanceKm(userLat, userLng, a.lat, a.lng) - calcDistanceKm(userLat, userLng, b.lat, b.lng);
      });
  }, [search, selectedCity, userLat, userLng, showCompleted, completedIdSet]);

  function toggleComplete(id: string) {
    const isCurrentlyDone = completedIdSet.has(id);
    completeTrail(id, !isCurrentlyDone);
    // If unchecking while in completed view, return to all-trails list
    if (isCurrentlyDone && showCompleted) {
      setShowCompleted(false);
    }
  }

  const listHeader = (
    <>
      {/* City tabs — only shown when not in completed mode */}
      {!showCompleted && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cityTabBar} contentContainerStyle={styles.cityTabContent}>
          {TRAIL_CITIES.map(city => (
            <TouchableOpacity
              key={city}
              style={[styles.cityTab, selectedCity === city && styles.cityTabActive]}
              onPress={() => setSelectedCity(city)}
            >
              <Text style={[styles.cityTabText, selectedCity === city && styles.cityTabTextActive]}>{city}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Result count — lives inside FlatList header so it's never covered */}
      <Text style={styles.resultCount}>
        {showCompleted
          ? `已完成 ${filteredTrails.length} 條步道 🎉`
          : `${selectedCity === '全部' ? '' : `${selectedCity} · `}${filteredTrails.length} 條${userLat ? '（由近到遠）' : ''}`
        }
      </Text>
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🏔️ 步道管理</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{TRAIL_ROUTES.length}</Text>
            <Text style={styles.statLbl}>步道</Text>
          </View>
          <TouchableOpacity
            style={[styles.statBox, showCompleted && styles.statBoxActive]}
            onPress={() => setShowCompleted(v => !v)}
            activeOpacity={0.75}
          >
            <Text style={[styles.statNum, showCompleted && styles.statNumActive]}>{completedTrailIds.length}</Text>
            <Text style={[styles.statLbl, showCompleted && styles.statLblActive]}>已完成 {showCompleted ? '▲' : '▼'}</Text>
          </TouchableOpacity>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{((completedTrailIds.length / TRAIL_ROUTES.length) * 100).toFixed(0)}%</Text>
            <Text style={styles.statLbl}>完成率</Text>
          </View>
        </View>
        {!showCompleted && (
          <TextInput
            style={styles.searchBox}
            placeholder="搜尋步道名稱、地區或類型..."
            placeholderTextColor="#6b7280"
            value={search}
            onChangeText={setSearch}
          />
        )}
        {showCompleted && (
          <TouchableOpacity style={styles.backToAllBtn} onPress={() => setShowCompleted(false)}>
            <Text style={styles.backToAllText}>← 返回全部步道</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Trail list — ListHeaderComponent ensures city tabs + count are never covered */}
      <FlatList
        data={filteredTrails}
        keyExtractor={t => t.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>{showCompleted ? '🏅' : '🔍'}</Text>
            <Text style={styles.emptyText}>
              {showCompleted ? '還沒完成任何步道\n勾選步道完成後會出現在這裡' : '找不到符合條件的步道'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const dist = userLat !== null && userLng !== null
            ? calcDistanceKm(userLat, userLng, item.lat, item.lng)
            : null;
          return (
            <TrailCard
              trail={item}
              dist={dist}
              done={completedIdSet.has(item.id)}
              onToggleDone={() => toggleComplete(item.id)}
            />
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  statBox: { flex: 1, backgroundColor: '#1a1a2e', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  statBoxActive: { borderColor: '#4ade80', backgroundColor: '#1a2e1a' },
  statNum: { fontSize: 20, fontWeight: 'bold', color: '#4ade80' },
  statNumActive: { color: '#86efac' },
  statLbl: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  statLblActive: { color: '#4ade80', fontWeight: '600' },
  backToAllBtn: { marginTop: 8, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#1a1a2e', borderRadius: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#374151' },
  backToAllText: { color: '#9ca3af', fontSize: 13 },
  emptyBox: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { color: '#6b7280', fontSize: 14, textAlign: 'center', lineHeight: 22 },
  searchBox: { backgroundColor: '#1a1a2e', borderRadius: 10, padding: 10, color: '#fff', fontSize: 14, borderWidth: 1, borderColor: '#16213e' },
  cityTabBar: { marginBottom: 4 },
  cityTabContent: { paddingHorizontal: 12, gap: 8, paddingVertical: 6 },
  cityTab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#374151' },
  cityTabActive: { backgroundColor: '#4ade80', borderColor: '#4ade80' },
  cityTabText: { color: '#9ca3af', fontSize: 13 },
  cityTabTextActive: { color: '#0f0f1a', fontWeight: 'bold' },
  resultCount: { color: '#6b7280', fontSize: 12, paddingHorizontal: 16, paddingBottom: 6 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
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
  kmText: { fontSize: 12, color: '#9ca3af' },
  areaText: { fontSize: 12, color: '#9ca3af' },
  nearbyText: { fontSize: 12, color: '#6b7280', marginTop: 3 },
  chevron: { color: '#6b7280', fontSize: 12 },
  detail: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#16213e' },
  detailTabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  detailTab: { flex: 1, paddingVertical: 7, borderRadius: 8, alignItems: 'center', backgroundColor: '#0f0f1a', borderWidth: 1, borderColor: '#374151' },
  detailTabActive: { backgroundColor: '#16213e', borderColor: '#4ade80' },
  detailTabText: { fontSize: 13, color: '#9ca3af' },
  detailTabTextActive: { color: '#4ade80', fontWeight: '600' },
  detailLabel: { fontSize: 13, color: '#9ca3af', marginBottom: 8 },
  mapsBtn: { backgroundColor: '#2563eb', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  mapsBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  aiBox: { minHeight: 80 },
  aiLoading: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  aiLoadingText: { color: '#9ca3af', fontSize: 13 },
  aiText: { fontSize: 14, color: '#d1d5db', lineHeight: 22 },
});
