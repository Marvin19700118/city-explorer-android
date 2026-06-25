import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, ActivityIndicator, FlatList, Linking,
} from 'react-native';
import * as Location from 'expo-location';
import { GOOGLE_PLACES_API_KEY, GEMINI_API_KEY } from '../lib/apiKeys';

const MIN_RATING = 4.0;
const SEARCH_RADIUS = 3000;

// ─── Types ────────────────────────────────────────────────────────────────────

interface Restaurant {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  userRatingsTotal: number;
  openNow?: boolean;
  priceLevel?: number;
  distanceKm: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function renderStars(rating: number): string {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5 ? 1 : 0;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
}

function priceLabel(level?: number): string {
  if (!level) return '';
  return ['', '$', '$$', '$$$', '$$$$'][level] ?? '';
}

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchNearbyRestaurants(lat: number, lng: number): Promise<Restaurant[]> {
  if (!GOOGLE_PLACES_API_KEY) throw new Error('Places API 金鑰未設定');
  const url =
    `https://maps.googleapis.com/maps/api/place/nearbysearch/json` +
    `?location=${lat},${lng}&radius=${SEARCH_RADIUS}&type=restaurant` +
    `&language=zh-TW&key=${GOOGLE_PLACES_API_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`${data.status}${data.error_message ? ': ' + data.error_message : ''}`);
  }
  return (data.results ?? [])
    .filter((p: any) => (p.rating ?? 0) >= MIN_RATING)
    .map((p: any) => ({
      placeId: p.place_id,
      name: p.name,
      address: p.vicinity || '',
      lat: p.geometry.location.lat,
      lng: p.geometry.location.lng,
      rating: p.rating,
      userRatingsTotal: p.user_ratings_total ?? 0,
      openNow: p.opening_hours?.open_now,
      priceLevel: p.price_level,
      distanceKm: calcKm(lat, lng, p.geometry.location.lat, p.geometry.location.lng),
    }))
    .sort((a: Restaurant, b: Restaurant) => a.distanceKm - b.distanceKm);
}

async function fetchAiDesc(name: string, address: string): Promise<string> {
  if (!GEMINI_API_KEY) throw new Error('Gemini API 金鑰未設定');
  const body = {
    system_instruction: { parts: [{ text: '你是台灣美食部落客，用繁體中文介紹餐廳，語氣活潑誘人，約80字。' }] },
    contents: [{ role: 'user', parts: [{ text: `請介紹「${name}」，地址：${address}` }] }],
    generationConfig: { temperature: 0.9, maxOutputTokens: 300 },
  };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  );
  if (!res.ok) throw new Error(`Gemini API 錯誤 ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '無法取得 AI 介紹';
}

// ─── RestaurantCard ───────────────────────────────────────────────────────────

function RestaurantCard({ item }: { item: Restaurant }) {
  const [open, setOpen] = useState(false);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  async function handleExpand() {
    setOpen(o => !o);
    if (aiText || open) return;
    setAiLoading(true);
    try { setAiText(await fetchAiDesc(item.name, item.address)); }
    catch (e: any) { setAiText(`AI 介紹載入失敗：${e?.message ?? '未知錯誤'}`); }
    finally { setAiLoading(false); }
  }

  function openMaps() {
    const label = encodeURIComponent(item.name);
    // Try Google Maps app first (comgooglemaps://), fallback to universal URL
    const googleMapsApp = `comgooglemaps://?daddr=${item.lat},${item.lng}&directionsmode=driving&destination_name=${label}`;
    const googleMapsWeb = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}&destination_place_id=${item.placeId}&travelmode=driving`;
    Linking.canOpenURL(googleMapsApp)
      .then(supported => Linking.openURL(supported ? googleMapsApp : googleMapsWeb))
      .catch(() => Linking.openURL(googleMapsWeb));
  }

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.cardRow} onPress={handleExpand} activeOpacity={0.8}>
        <View style={styles.cardMain}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.stars}>{renderStars(item.rating)}</Text>
            <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
            <Text style={styles.reviews}>({item.userRatingsTotal.toLocaleString()})</Text>
            {item.priceLevel ? <Text style={styles.price}>{priceLabel(item.priceLevel)}</Text> : null}
            {item.openNow !== undefined && (
              <Text style={item.openNow ? styles.open : styles.closed}>
                {item.openNow ? '營業中' : '休息中'}
              </Text>
            )}
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.dist}>📍 {item.distanceKm.toFixed(1)} km</Text>
            <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
          </View>
        </View>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.detail}>
          {aiLoading ? (
            <View style={styles.aiLoading}>
              <ActivityIndicator color="#f97316" size="small" />
              <Text style={styles.aiLoadingText}>AI 美食介紹生成中...</Text>
            </View>
          ) : (
            <Text style={styles.aiText}>{aiText}</Text>
          )}
          <TouchableOpacity style={styles.mapsBtn} onPress={openMaps}>
            <Text style={styles.mapsBtnText}>📍 Google Maps 導航前往</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ─── FoodScreen ───────────────────────────────────────────────────────────────

export default function FoodScreen() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);

  const loadNearby = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setError('需要定位權限才能搜尋附近美食'); setLoading(false); return; }
      const loc = await Location.getCurrentPositionAsync({});
      const coords = { lat: loc.coords.latitude, lng: loc.coords.longitude };
      setUserLoc(coords);
      const results = await fetchNearbyRestaurants(coords.lat, coords.lng);
      setRestaurants(results);
      if (results.length === 0) setError(`附近 ${SEARCH_RADIUS / 1000} 公里內沒有 ${MIN_RATING} 星以上餐廳`);
    } catch (e: any) {
      setError(`搜尋失敗：${e?.message ?? '未知錯誤'}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadNearby(); }, [loadNearby]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>🍜 附近美食</Text>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadNearby} disabled={loading}>
            <Text style={styles.refreshTxt}>{loading ? '搜尋中...' : '🔄 重新整理'}</Text>
          </TouchableOpacity>
        </View>
        {userLoc && !loading && (
          <Text style={styles.subtitle}>
            ⭐ {MIN_RATING} 星以上 · 3 公里內 · {restaurants.length} 間餐廳
          </Text>
        )}
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#f97316" />
          <Text style={styles.loadingText}>搜尋附近高評分餐廳中...</Text>
        </View>
      )}

      {!!error && !loading && (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadNearby}>
            <Text style={styles.retryTxt}>重新搜尋</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={restaurants}
          keyExtractor={r => r.placeId}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <RestaurantCard item={item} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: { padding: 16, paddingBottom: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  refreshBtn: { backgroundColor: '#1e1e3a', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: '#2d2d50' },
  refreshTxt: { fontSize: 13, color: '#f97316' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  loadingText: { color: '#9ca3af', marginTop: 12, fontSize: 14 },
  errorText: { color: '#f87171', fontSize: 14, textAlign: 'center', marginBottom: 16 },
  retryBtn: { backgroundColor: '#1e1e3a', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10, borderWidth: 1, borderColor: '#f9731644' },
  retryTxt: { color: '#f97316', fontWeight: '600' },

  list: { paddingHorizontal: 16, paddingBottom: 20 },

  card: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#16213e' },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardMain: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 },
  stars: { fontSize: 12, color: '#facc15' },
  rating: { fontSize: 13, fontWeight: 'bold', color: '#facc15' },
  reviews: { fontSize: 11, color: '#6b7280' },
  price: { fontSize: 12, color: '#9ca3af' },
  open: { fontSize: 11, color: '#4ade80', fontWeight: '600' },
  closed: { fontSize: 11, color: '#f87171', fontWeight: '600' },
  infoRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dist: { fontSize: 12, color: '#818cf8', flexShrink: 0 },
  address: { fontSize: 12, color: '#6b7280', flex: 1 },
  chevron: { color: '#6b7280', fontSize: 12 },

  detail: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#16213e' },
  aiLoading: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  aiLoadingText: { color: '#9ca3af', fontSize: 13 },
  aiText: { fontSize: 14, color: '#d1d5db', lineHeight: 22, marginBottom: 10 },
  mapsBtn: { backgroundColor: '#2563eb', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  mapsBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
