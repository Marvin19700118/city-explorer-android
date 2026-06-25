import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, TextInput, ActivityIndicator,
  Linking, ScrollView,
} from 'react-native';
import * as Location from 'expo-location';
import ChatbotModal from '../components/ChatbotModal';
import AttractionInfoModal from '../components/AttractionInfoModal';

import { GOOGLE_PLACES_API_KEY as PLACES_KEY, GEMINI_API_KEY as GEMINI_KEY } from '../lib/apiKeys';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  userRatingsTotal?: number;
  openNow?: boolean;
  types: string[];
  distanceKm?: number;
}

// ─── Categories ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  { type: 'tourist_attraction', label: '景點', icon: '🗺️' },
  { type: 'restaurant',         label: '餐廳', icon: '🍽️' },
  { type: 'cafe',               label: '咖啡', icon: '☕' },
  { type: 'museum',             label: '博物館', icon: '🏛️' },
  { type: 'park',               label: '公園', icon: '🌿' },
];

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

function renderStars(rating?: number): string {
  if (!rating) return '';
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

// ─── API ──────────────────────────────────────────────────────────────────────

async function searchNearby(lat: number, lng: number, type: string): Promise<PlaceResult[]> {
  if (!PLACES_KEY) throw new Error('Places API 金鑰未設定（EXPO_PUBLIC_GOOGLE_PLACES_API_KEY）');
  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json` +
    `?location=${lat},${lng}&radius=3000&type=${type}&language=zh-TW&key=${PLACES_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`${data.status}${data.error_message ? ': ' + data.error_message : ''}`);
  }
  return (data.results ?? []).map((p: any) => ({
    placeId: p.place_id,
    name: p.name,
    address: p.vicinity || p.formatted_address || '',
    lat: p.geometry.location.lat,
    lng: p.geometry.location.lng,
    rating: p.rating,
    userRatingsTotal: p.user_ratings_total,
    openNow: p.opening_hours?.open_now,
    types: p.types ?? [],
    distanceKm: calcKm(lat, lng, p.geometry.location.lat, p.geometry.location.lng),
  }));
}

async function searchByText(query: string, lat?: number, lng?: number): Promise<PlaceResult[]> {
  if (!PLACES_KEY) throw new Error('Places API 金鑰未設定（EXPO_PUBLIC_GOOGLE_PLACES_API_KEY）');
  let url = `https://maps.googleapis.com/maps/api/place/textsearch/json` +
    `?query=${encodeURIComponent(query)}&language=zh-TW&key=${PLACES_KEY}`;
  if (lat && lng) url += `&location=${lat},${lng}&radius=50000`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`${data.status}${data.error_message ? ': ' + data.error_message : ''}`);
  }
  return (data.results ?? []).map((p: any) => ({
    placeId: p.place_id,
    name: p.name,
    address: p.formatted_address || '',
    lat: p.geometry.location.lat,
    lng: p.geometry.location.lng,
    rating: p.rating,
    userRatingsTotal: p.user_ratings_total,
    openNow: p.opening_hours?.open_now,
    types: p.types ?? [],
    distanceKm: lat && lng
      ? calcKm(lat, lng, p.geometry.location.lat, p.geometry.location.lng)
      : undefined,
  }));
}

async function fetchAiIntro(name: string, address: string): Promise<string> {
  if (!GEMINI_KEY) throw new Error('Gemini API 金鑰未設定（EXPO_PUBLIC_GEMINI_API_KEY）');
  const body = {
    system_instruction: { parts: [{ text: '你是台灣在地旅遊達人，用繁體中文介紹地點，語氣生動有趣，約100字。' }] },
    contents: [{ role: 'user', parts: [{ text: `請介紹「${name}」，地址：${address}` }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 300 },
  };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API 錯誤 ${res.status}: ${errText}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '無法取得 AI 簡介';
}

// ─── PlaceCard ────────────────────────────────────────────────────────────────

function PlaceCard({ place, onChat, onInfo }: {
  place: PlaceResult;
  onChat: (place: PlaceResult) => void;
  onInfo: (place: PlaceResult) => void;
}) {
  const [open, setOpen] = useState(false);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  async function handleExpand() {
    setOpen(o => !o);
    if (aiText || open) return;
    setAiLoading(true);
    try { setAiText(await fetchAiIntro(place.name, place.address)); }
    catch (e: any) { setAiText(`AI 簡介載入失敗：${e?.message ?? '未知錯誤'}`); }
    finally { setAiLoading(false); }
  }

  function openMaps() {
    const label = encodeURIComponent(place.name);
    const googleMapsApp = `comgooglemaps://?daddr=${place.lat},${place.lng}&directionsmode=driving&destination_name=${label}`;
    const googleMapsWeb = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}&destination_place_id=${place.placeId}&travelmode=driving`;
    Linking.canOpenURL(googleMapsApp)
      .then(supported => Linking.openURL(supported ? googleMapsApp : googleMapsWeb))
      .catch(() => Linking.openURL(googleMapsWeb));
  }

  const openStatus = place.openNow === true
    ? <Text style={styles.openTag}>● 營業中</Text>
    : place.openNow === false
      ? <Text style={styles.closedTag}>● 已打烊</Text>
      : null;

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.cardRow} onPress={handleExpand} activeOpacity={0.85}>
        <View style={styles.cardMain}>
          <Text style={styles.placeName} numberOfLines={1}>{place.name}</Text>
          <Text style={styles.placeAddr} numberOfLines={1}>{place.address}</Text>
          <View style={styles.metaRow}>
            {place.rating != null && (
              <Text style={styles.stars}>{renderStars(place.rating)} {place.rating.toFixed(1)}</Text>
            )}
            {place.userRatingsTotal != null && (
              <Text style={styles.ratingCount}>({place.userRatingsTotal})</Text>
            )}
            {openStatus}
            {place.distanceKm != null && (
              <Text style={styles.dist}>📍 {place.distanceKm.toFixed(1)} km</Text>
            )}
          </View>
        </View>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.detail}>
          {aiLoading ? (
            <View style={styles.aiRow}>
              <ActivityIndicator size="small" color="#818cf8" />
              <Text style={styles.aiLoadingText}>AI 介紹生成中...</Text>
            </View>
          ) : (
            <Text style={styles.aiText}>{aiText}</Text>
          )}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.mapsBtn} onPress={openMaps}>
              <Text style={styles.mapsBtnText}>📍 導航</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.infoBtn} onPress={() => onInfo(place)}>
              <Text style={styles.infoBtnText}>🏛️ 介紹+測驗</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.chatBtn} onPress={() => onChat(place)}>
              <Text style={styles.chatBtnText}>💬 問 AI</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function PlacesSearchScreen() {
  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [chatTarget, setChatTarget] = useState<PlaceResult | null>(null);
  const [infoTarget, setInfoTarget] = useState<PlaceResult | null>(null);
  const inputRef = useRef<TextInput>(null);

  async function getUserLocation() {
    try {
      const loc = await Location.getCurrentPositionAsync({});
      const coords = { lat: loc.coords.latitude, lng: loc.coords.longitude };
      setUserLoc(coords);
      return coords;
    } catch {
      return null;
    }
  }

  const doNearbySearch = useCallback(async (type: string) => {
    setLoading(true);
    setError(null);
    setResults([]);
    setActiveCategory(type);
    setSearchText('');
    try {
      const loc = userLoc ?? await getUserLocation();
      if (!loc) { setError('無法取得定位，請確認已開啟定位權限。'); return; }
      const res = await searchNearby(loc.lat, loc.lng, type);
      setResults(res.sort((a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99)));
    } catch (e: any) {
      setError(`Places API 錯誤：${e.message}\n請確認 Google Cloud Console 已啟用 Places API。`);
    } finally {
      setLoading(false);
    }
  }, [userLoc]);

  const doTextSearch = useCallback(async (query: string) => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResults([]);
    setActiveCategory(null);
    inputRef.current?.blur();
    try {
      const loc = userLoc ?? await getUserLocation();
      const res = await searchByText(query, loc?.lat, loc?.lng);
      setResults(res);
    } catch (e: any) {
      setError(`Places API 錯誤：${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [userLoc]);

  const listHeader = (
    <>
      {/* Category chips — inside FlatList header so they scroll with content and never get covered */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catBar}
        contentContainerStyle={styles.catContent}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.type}
            style={[styles.catChip, activeCategory === cat.type && styles.catChipActive]}
            onPress={() => doNearbySearch(cat.type)}
          >
            <Text style={styles.catIcon}>{cat.icon}</Text>
            <Text style={[styles.catLabel, activeCategory === cat.type && styles.catLabelActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#818cf8" />
          <Text style={styles.loadingText}>Google Maps 搜尋中...</Text>
        </View>
      )}

      {!loading && error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorHint}>
            💡 前往 Google Cloud Console → APIs & Services → 啟用「Places API」
          </Text>
        </View>
      )}

      {!loading && !error && results.length === 0 && (
        <View style={styles.center}>
          <Text style={styles.emptyEmoji}>🗺️</Text>
          <Text style={styles.emptyText}>
            選擇上方類別搜尋附近地點{'\n'}或輸入關鍵字搜尋全台灣
          </Text>
        </View>
      )}

      {!loading && results.length > 0 && (
        <Text style={styles.resultCount}>{results.length} 個結果</Text>
      )}
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🔍 景點搜尋</Text>
        <View style={styles.searchRow}>
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            placeholder="搜尋景點、餐廳、咖啡廳..."
            placeholderTextColor="#6b7280"
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
            onSubmitEditing={() => doTextSearch(searchText)}
          />
          <TouchableOpacity
            style={[styles.searchBtn, !searchText.trim() && styles.searchBtnDisabled]}
            onPress={() => doTextSearch(searchText)}
            disabled={!searchText.trim()}
          >
            <Text style={styles.searchBtnText}>搜尋</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={p => p.placeId}
        contentContainerStyle={styles.list}
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => (
          <PlaceCard
            place={item}
            onChat={place => setChatTarget(place)}
            onInfo={place => setInfoTarget(place)}
          />
        )}
      />

      {chatTarget && (
        <ChatbotModal
          visible={!!chatTarget}
          locationName={chatTarget.name}
          onClose={() => setChatTarget(null)}
        />
      )}
      {infoTarget && (
        <AttractionInfoModal
          visible={!!infoTarget}
          attractionName={infoTarget.name}
          attractionAddress={infoTarget.address}
          onClose={() => setInfoTarget(null)}
        />
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  searchRow: { flexDirection: 'row', gap: 8 },
  searchInput: {
    flex: 1, backgroundColor: '#1a1a2e', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10, color: '#fff',
    fontSize: 14, borderWidth: 1, borderColor: '#16213e',
  },
  searchBtn: {
    backgroundColor: '#818cf8', borderRadius: 10,
    paddingHorizontal: 16, justifyContent: 'center',
  },
  searchBtnDisabled: { backgroundColor: '#2d2d50' },
  searchBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  catBar: { maxHeight: 60 },
  catContent: { paddingHorizontal: 12, gap: 8, paddingVertical: 8 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#374151',
  },
  catChipActive: { backgroundColor: '#818cf8', borderColor: '#818cf8' },
  catIcon: { fontSize: 14 },
  catLabel: { fontSize: 12, color: '#9ca3af' },
  catLabelActive: { color: '#fff', fontWeight: '600' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  loadingText: { color: '#9ca3af', marginTop: 12, fontSize: 14 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyText: { color: '#9ca3af', textAlign: 'center', lineHeight: 22, fontSize: 14 },

  errorBox: { margin: 16, backgroundColor: '#2a1010', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#7f1d1d' },
  errorText: { color: '#fca5a5', fontSize: 13, lineHeight: 20, marginBottom: 8 },
  errorHint: { color: '#9ca3af', fontSize: 12, lineHeight: 18 },

  resultCount: { color: '#6b7280', fontSize: 12, paddingBottom: 8 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },

  card: {
    backgroundColor: '#1a1a2e', borderRadius: 14, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: '#16213e',
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardMain: { flex: 1 },
  placeName: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 3 },
  placeAddr: { fontSize: 12, color: '#6b7280', marginBottom: 5 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  stars: { fontSize: 12, color: '#facc15' },
  ratingCount: { fontSize: 11, color: '#6b7280' },
  openTag: { fontSize: 11, color: '#4ade80' },
  closedTag: { fontSize: 11, color: '#f87171' },
  dist: { fontSize: 11, color: '#6b7280' },
  chevron: { color: '#6b7280', fontSize: 12, marginTop: 2 },

  detail: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#16213e' },
  aiRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 4, marginBottom: 10 },
  aiLoadingText: { color: '#9ca3af', fontSize: 13 },
  aiText: { fontSize: 14, color: '#d1d5db', lineHeight: 22, marginBottom: 12 },
  btnRow: { flexDirection: 'row', gap: 8 },
  mapsBtn: {
    flex: 1, backgroundColor: '#2563eb', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
  },
  mapsBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  infoBtn: {
    flex: 1, backgroundColor: '#4ade8022', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#4ade8044',
  },
  infoBtnText: { color: '#4ade80', fontSize: 12, fontWeight: '600' },
  chatBtn: {
    flex: 1, backgroundColor: '#818cf822', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#818cf844',
  },
  chatBtnText: { color: '#818cf8', fontSize: 12, fontWeight: '600' },
});
