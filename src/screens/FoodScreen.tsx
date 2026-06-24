import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, TextInput, Linking, ActivityIndicator, FlatList,
} from 'react-native';
import * as Location from 'expo-location';
import { FOOD_SPOTS, FOOD_CITIES, FOOD_TYPES, FoodSpot } from '../lib/foodData';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';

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

async function fetchFoodDesc(spot: FoodSpot): Promise<string> {
  const body = {
    system_instruction: { parts: [{ text: '你是台灣美食部落客，用繁體中文介紹美食景點，語氣活潑誘人，強調必吃美食與在地體驗，約120字。' }] },
    contents: [{ role: 'user', parts: [{ text: `請介紹「${spot.name}」（${spot.city}），類型：${FOOD_TYPES[spot.type]}，招牌：${spot.specialty}` }] }],
    generationConfig: { temperature: 0.9, maxOutputTokens: 512 },
  };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  );
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '無法取得 AI 美食介紹';
}

function FoodCard({ spot, dist }: { spot: FoodSpot; dist: number | null }) {
  const [open, setOpen] = useState(false);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const typeLabel = FOOD_TYPES[spot.type];

  async function handleExpand() {
    setOpen(o => !o);
    if (aiText || open) return;
    setAiLoading(true);
    try { setAiText(await fetchFoodDesc(spot)); }
    catch { setAiText('AI 美食介紹載入失敗，請稍後再試。'); }
    finally { setAiLoading(false); }
  }

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.cardRow} onPress={handleExpand} activeOpacity={0.8}>
        <View style={styles.cardMain}>
          <Text style={styles.spotName}>{spot.name}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>{typeLabel}</Text>
            </View>
            <Text style={styles.cityText}>{spot.city}</Text>
            {dist !== null && <Text style={styles.distText}>📍 {dist.toFixed(1)} km</Text>}
          </View>
          <Text style={styles.specialtyText}>🍴 {spot.specialty}</Text>
        </View>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.detail}>
          {aiLoading ? (
            <View style={styles.aiLoading}>
              <ActivityIndicator color="#f97316" />
              <Text style={styles.aiLoadingText}>AI 美食介紹生成中...</Text>
            </View>
          ) : (
            <Text style={styles.aiText}>{aiText}</Text>
          )}
          <Text style={styles.addressText}>📍 {spot.address}</Text>
          <TouchableOpacity
            style={styles.mapsBtn}
            onPress={() => spot.mapsUrl ? Linking.openURL(spot.mapsUrl) : null}
          >
            <Text style={styles.mapsBtnText}>📍 Google Maps 導航前往</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function FoodScreen() {
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLng, setUserLng] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('全部');

  useEffect(() => {
    Location.getCurrentPositionAsync({}).then(loc => {
      setUserLat(loc.coords.latitude);
      setUserLng(loc.coords.longitude);
    }).catch(() => {});
  }, []);

  const filteredSpots = useMemo(() => {
    return [...FOOD_SPOTS]
      .filter(s => {
        const matchCity = selectedCity === '全部' || s.city === selectedCity;
        const matchSearch = !search || s.name.includes(search) || s.specialty.includes(search) || s.city.includes(search);
        return matchCity && matchSearch;
      })
      .sort((a, b) => {
        if (userLat === null || userLng === null) return 0;
        return calcDistanceKm(userLat, userLng, a.lat, a.lng) - calcDistanceKm(userLat, userLng, b.lat, b.lng);
      });
  }, [search, selectedCity, userLat, userLng]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🍜 台灣美食</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}><Text style={styles.statNum}>{FOOD_SPOTS.length}</Text><Text style={styles.statLbl}>美食地點</Text></View>
          <View style={styles.statBox}><Text style={styles.statNum}>{filteredSpots.length}</Text><Text style={styles.statLbl}>顯示中</Text></View>
        </View>
        <TextInput
          style={styles.searchBox}
          placeholder="搜尋夜市、小吃、城市..."
          placeholderTextColor="#6b7280"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cityTabBar} contentContainerStyle={styles.cityTabContent}>
        {FOOD_CITIES.map(city => (
          <TouchableOpacity
            key={city}
            style={[styles.cityTab, selectedCity === city && styles.cityTabActive]}
            onPress={() => setSelectedCity(city)}
          >
            <Text style={[styles.cityTabText, selectedCity === city && styles.cityTabTextActive]}>{city}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.resultCount}>
        {selectedCity === '全部' ? '' : `${selectedCity} · `}
        {filteredSpots.length} 個{userLat ? '（由近到遠）' : ''}
      </Text>

      <FlatList
        data={filteredSpots}
        keyExtractor={s => s.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const dist = userLat !== null && userLng !== null
            ? calcDistanceKm(userLat, userLng, item.lat, item.lng)
            : null;
          return <FoodCard spot={item} dist={dist} />;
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
  statBox: { flex: 1, backgroundColor: '#1a1a2e', borderRadius: 10, padding: 10, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: 'bold', color: '#f97316' },
  statLbl: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  searchBox: { backgroundColor: '#1a1a2e', borderRadius: 10, padding: 10, color: '#fff', fontSize: 14, borderWidth: 1, borderColor: '#16213e' },
  cityTabBar: { maxHeight: 44 },
  cityTabContent: { paddingHorizontal: 12, gap: 8, paddingVertical: 6 },
  cityTab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#374151' },
  cityTabActive: { backgroundColor: '#f97316', borderColor: '#f97316' },
  cityTabText: { color: '#9ca3af', fontSize: 13 },
  cityTabTextActive: { color: '#fff', fontWeight: 'bold' },
  resultCount: { color: '#6b7280', fontSize: 12, paddingHorizontal: 16, paddingBottom: 6 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  card: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#16213e' },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardMain: { flex: 1 },
  spotName: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 4 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 },
  typeBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: '#f9731622', borderWidth: 1, borderColor: '#f9731644' },
  typeText: { fontSize: 11, color: '#f97316', fontWeight: '600' },
  cityText: { fontSize: 12, color: '#9ca3af' },
  distText: { fontSize: 12, color: '#6b7280' },
  specialtyText: { fontSize: 12, color: '#facc15' },
  chevron: { color: '#6b7280', fontSize: 12 },
  detail: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#16213e' },
  aiLoading: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  aiLoadingText: { color: '#9ca3af', fontSize: 13 },
  aiText: { fontSize: 14, color: '#d1d5db', lineHeight: 22, marginBottom: 10 },
  addressText: { fontSize: 12, color: '#6b7280', marginBottom: 10 },
  mapsBtn: { backgroundColor: '#2563eb', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  mapsBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
