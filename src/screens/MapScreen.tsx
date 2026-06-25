import React, { useState, useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert, Modal, ActivityIndicator, ScrollView, AppState, AppStateStatus, Image } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { PIKMIN_MAP_STYLE } from '../lib/pikminMapStyle';
import ChatbotModal from '../components/ChatbotModal';
import AttractionInfoModal from '../components/AttractionInfoModal';
import {
  startBackgroundTracking, stopBackgroundTracking,
  getAccumulatedPoints, requestBackgroundPermission,
} from '../lib/backgroundLocation';

import { GOOGLE_MAPS_API_KEY, GEMINI_API_KEY as GEMINI_KEY } from '../lib/apiKeys';

async function fetchLocationIntro(locationName: string): Promise<string> {
  if (!GEMINI_KEY) throw new Error('Gemini API 金鑰未設定（EXPO_PUBLIC_GEMINI_API_KEY）');
  const body = {
    system_instruction: { parts: [{ text: `你是台灣在地導遊 AI，用繁體中文介紹這個地方。
請涵蓋以下所有面向，每項都要有充足內容：歷史沿革、人文特色、知名人物或名人、特殊風俗習慣、著名景點或地標、在地美食。
字數不限，每個面向至少三句，分段呈現，語氣生動活潑，讓人讀起來輕鬆有趣。內容越豐富越好，不可省略任何面向。` }] },
    contents: [{ role: 'user', parts: [{ text: `請介紹「${locationName}」` }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 2048 },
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
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '無法取得 AI 介紹';
}
import * as Location from 'expo-location';
import { useRoute } from '@react-navigation/native';
import { useGame } from '../context/GameContext';
import { useI18n } from '../context/I18nContext';
import { CurrentArea, LatLng, Trip } from '../lib/types';
import { getTodayString } from '../lib/dailyStats';
import { DISCOVERY_RADIUS_KM, NearbyPoi, getNearbyPois } from '../lib/poiData';

type MapCoordinate = { latitude: number; longitude: number };
type PathSegment = {
  key: string;
  coordinates: MapCoordinate[];
  strokeColor: string;
  strokeWidth: number;
};

const CURRENT_PATH_PALETTE = ['#ffffff', '#c8ff80', '#80ff40'];
const HISTORY_PATH_PALETTE = ['#5abf30', '#7ad840', '#a0f060'];
const MAX_CURRENT_PATH_SEGMENTS = 240;
const MAX_HISTORY_PATH_SEGMENTS = 120;
const MAX_VISIBLE_HISTORY_TRIPS = 120;

function formatAddress(address: Location.LocationGeocodedAddress): string {
  return [
    address.region,
    address.city,
    address.district,
    address.street,
    address.name,
  ].filter(Boolean).join('');
}

const COUNTY_MAP: Record<string, string> = {
  'Taipei City': '臺北市', 'Taipei': '臺北市',
  'New Taipei City': '新北市', 'New Taipei': '新北市',
  'Keelung City': '基隆市', 'Keelung': '基隆市',
  'Taoyuan City': '桃園市', 'Taoyuan': '桃園市',
  'Hsinchu City': '新竹市', 'Hsinchu': '新竹市',
  'Hsinchu County': '新竹縣',
  'Miaoli County': '苗栗縣', 'Miaoli': '苗栗縣',
  'Taichung City': '臺中市', 'Taichung': '臺中市',
  'Changhua County': '彰化縣', 'Changhua': '彰化縣',
  'Nantou County': '南投縣', 'Nantou': '南投縣',
  'Yunlin County': '雲林縣', 'Yunlin': '雲林縣',
  'Chiayi City': '嘉義市', 'Chiayi': '嘉義市',
  'Chiayi County': '嘉義縣',
  'Tainan City': '臺南市', 'Tainan': '臺南市',
  'Kaohsiung City': '高雄市', 'Kaohsiung': '高雄市',
  'Pingtung County': '屏東縣', 'Pingtung': '屏東縣',
  'Yilan County': '宜蘭縣', 'Yilan': '宜蘭縣',
  'Hualien County': '花蓮縣', 'Hualien': '花蓮縣',
  'Taitung County': '臺東縣', 'Taitung': '臺東縣',
  'Penghu County': '澎湖縣', 'Penghu': '澎湖縣',
  'Kinmen County': '金門縣', 'Kinmen': '金門縣',
  'Lienchiang County': '連江縣',
};

function normalizeCounty(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (COUNTY_MAP[raw]) return COUNTY_MAP[raw];
  // Already Chinese
  if (/[一-鿿]/.test(raw)) return raw;
  // Partial match
  for (const [key, value] of Object.entries(COUNTY_MAP)) {
    if (raw.includes(key) || key.includes(raw)) return value;
  }
  return raw;
}

function toCurrentArea(address: Location.LocationGeocodedAddress): CurrentArea | null {
  const rawCounty = address.city || address.region;
  const county = normalizeCounty(rawCounty) || rawCounty;
  const district = address.district || address.subregion || address.name;
  if (!county || !district) return null;

  return {
    city: county,
    county,
    district,
    fullAddress: formatAddress(address) || `${county}${district}`,
  };
}

async function resolveCurrentArea(point: LatLng): Promise<CurrentArea | null> {
  const addresses = await Location.reverseGeocodeAsync({
    latitude: point.lat,
    longitude: point.lng,
  });
  return addresses[0] ? toCurrentArea(addresses[0]) : null;
}

function toMapCoordinate(point: LatLng): MapCoordinate {
  return { latitude: point.lat, longitude: point.lng };
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const value = Number.parseInt(clean, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function interpolateColor(startHex: string, endHex: string, amount: number, opacity: number): string {
  const start = hexToRgb(startHex);
  const end = hexToRgb(endHex);
  const r = Math.round(start.r + (end.r - start.r) * amount);
  const g = Math.round(start.g + (end.g - start.g) * amount);
  const b = Math.round(start.b + (end.b - start.b) * amount);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function getGradientColor(palette: string[], progress: number, opacity: number): string {
  if (palette.length === 1) return interpolateColor(palette[0], palette[0], 0, opacity);

  const clamped = Math.max(0, Math.min(1, progress));
  const scaled = clamped * (palette.length - 1);
  const startIndex = Math.min(Math.floor(scaled), palette.length - 2);
  const endIndex = startIndex + 1;
  return interpolateColor(palette[startIndex], palette[endIndex], scaled - startIndex, opacity);
}

function buildGradientSegments(params: {
  path: LatLng[];
  keyPrefix: string;
  palette: string[];
  opacity: number;
  strokeWidth: number;
  maxSegments: number;
}): PathSegment[] {
  const { path, keyPrefix, palette, opacity, strokeWidth, maxSegments } = params;
  if (path.length < 2) return [];

  const pointStep = Math.max(1, Math.ceil((path.length - 1) / maxSegments));
  const segments: PathSegment[] = [];

  for (let startIndex = 0; startIndex < path.length - 1; startIndex += pointStep) {
    const endIndex = Math.min(startIndex + pointStep, path.length - 1);
    const coordinates = path.slice(startIndex, endIndex + 1).map(toMapCoordinate);
    if (coordinates.length < 2) continue;

    segments.push({
      key: `${keyPrefix}_${startIndex}_${endIndex}`,
      coordinates,
      strokeColor: getGradientColor(palette, startIndex / Math.max(1, path.length - 2), opacity),
      strokeWidth,
    });
  }

  return segments;
}

export default function MapScreen() {
  const route = useRoute<any>();
  const replayTrip: Trip | undefined = route.params?.replayTrip;
  const { t } = useI18n();
  const {
    pois,
    trips,
    discoverPoi,
    updateDailyDistance,
    addCityPoints,
    addTrip,
    visitDistrict,
  } = useGame();

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [path, setPath] = useState<LatLng[]>([]);
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [currentArea, setCurrentArea] = useState<CurrentArea | null>(null);
  const [nearbyPois, setNearbyPois] = useState<NearbyPoi[]>([]);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [replayPath, setReplayPath] = useState<LatLng[]>([]);
  const [introText, setIntroText] = useState('');
  const [introLoading, setIntroLoading] = useState(false);

  async function openIntro() {
    const name = currentArea ? `${currentArea.county}${currentArea.district}` : '台灣';
    setIntroText('');
    setShowIntro(true);
    setIntroLoading(true);
    try { setIntroText(await fetchLocationIntro(name)); }
    catch (e: any) { setIntroText(`AI 介紹載入失敗：${e?.message ?? '未知錯誤'}`); }
    finally { setIntroLoading(false); }
  }

  const locationSub = useRef<Location.LocationSubscription | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<string | null>(null);
  const lastPointRef = useRef<LatLng | null>(null);
  const mapRef = useRef<MapView>(null);

  function centerOnUser() {
    if (!location) return;
    mapRef.current?.animateToRegion({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      latitudeDelta: 0.008,
      longitudeDelta: 0.008,
    }, 600);
  }

  const historicalPathSegments = useMemo(() => {
    const visibleTrips = trips
      .filter(trip => trip.path.length > 1)
      .slice(-MAX_VISIBLE_HISTORY_TRIPS);
    return visibleTrips.flatMap((trip, tripIndex) => {
      const recency = visibleTrips.length <= 1 ? 1 : tripIndex / (visibleTrips.length - 1);
      // Layer 1: wide soft glow (territory coverage feel)
      const glow = buildGradientSegments({
        path: trip.path,
        keyPrefix: `glow_${trip.id}`,
        palette: HISTORY_PATH_PALETTE,
        opacity: 0.13 + recency * 0.08,
        strokeWidth: 28,
        maxSegments: MAX_HISTORY_PATH_SEGMENTS,
      });
      // Layer 2: medium body
      const body = buildGradientSegments({
        path: trip.path,
        keyPrefix: `body_${trip.id}`,
        palette: HISTORY_PATH_PALETTE,
        opacity: 0.28 + recency * 0.12,
        strokeWidth: 14,
        maxSegments: MAX_HISTORY_PATH_SEGMENTS,
      });
      // Layer 3: crisp edge line
      const edge = buildGradientSegments({
        path: trip.path,
        keyPrefix: `edge_${trip.id}`,
        palette: HISTORY_PATH_PALETTE,
        opacity: 0.55 + recency * 0.2,
        strokeWidth: 5,
        maxSegments: MAX_HISTORY_PATH_SEGMENTS,
      });
      return [...glow, ...body, ...edge];
    });
  }, [trips]);

  const currentPathSegments = useMemo(() => {
    if (!isRecording || path.length < 2) return [];
    // Glow under current recording path
    const glow = buildGradientSegments({
      path,
      keyPrefix: 'rec_glow',
      palette: CURRENT_PATH_PALETTE,
      opacity: 0.35,
      strokeWidth: 18,
      maxSegments: MAX_CURRENT_PATH_SEGMENTS,
    });
    // Bright top line
    const line = buildGradientSegments({
      path,
      keyPrefix: 'rec_line',
      palette: CURRENT_PATH_PALETTE,
      opacity: 0.95,
      strokeWidth: 5,
      maxSegments: MAX_CURRENT_PATH_SEGMENTS,
    });
    return [...glow, ...line];
  }, [isRecording, path]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('需要定位權限', '請在設定中允許定位存取以使用地圖功能');
        return;
      }
      setPermissionGranted(true);
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
      resolveCurrentArea({ lat: loc.coords.latitude, lng: loc.coords.longitude })
        .then(setCurrentArea)
        .catch(() => {});
    })();
    // Sync background GPS points when app comes back to foreground
    const appStateSub = AppState.addEventListener('change', async (state: AppStateStatus) => {
      if (state === 'active' && isRecording) {
        const pts = await getAccumulatedPoints();
        if (pts.length > 0) {
          setPath(pts);
          if (pts.length >= 2) {
            let total = 0;
            for (let i = 1; i < pts.length; i++) total += calcDistanceKm(pts[i - 1], pts[i]);
            setDistanceKm(total);
            updateDailyDistance(total);
          }
        }
      }
    });

    return () => {
      locationSub.current?.remove();
      if (timerRef.current) clearInterval(timerRef.current);
      if (pollRef.current) clearInterval(pollRef.current);
      appStateSub.remove();
    };
  }, []);

  // Handle replayTrip from RecordsScreen
  useEffect(() => {
    if (!replayTrip || replayTrip.path.length < 2) return;
    setReplayPath(replayTrip.path);
    const pts = replayTrip.path;
    const lats = pts.map(p => p.lat);
    const lngs = pts.map(p => p.lng);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const pad = 0.002;
    setTimeout(() => {
      mapRef.current?.animateToRegion({
        latitude: (minLat + maxLat) / 2,
        longitude: (minLng + maxLng) / 2,
        latitudeDelta: Math.max(maxLat - minLat + pad, 0.005),
        longitudeDelta: Math.max(maxLng - minLng + pad, 0.005),
      }, 800);
    }, 300);
  }, [replayTrip]);

  useEffect(() => {
    if (!location) return;
    const currentPoint = { lat: location.coords.latitude, lng: location.coords.longitude };
    const nextNearbyPois = getNearbyPois(currentPoint);
    const discoveredIds = new Set(pois.filter(poi => poi.discovered).map(poi => poi.id));

    setNearbyPois(nextNearbyPois);
    nextNearbyPois
      .filter(item => item.distanceKm <= DISCOVERY_RADIUS_KM && !discoveredIds.has(item.poi.id))
      .forEach(item => discoverPoi(item.poi));
  }, [location, pois, discoverPoi]);

  function calcDistanceKm(a: LatLng, b: LatLng): number {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const x =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  async function startRecording() {
    setPath([]);
    setDistanceKm(0);
    setElapsedSec(0);
    lastPointRef.current = null;
    startTimeRef.current = new Date().toISOString();
    setIsRecording(true);

    // Request background permission (gracefully falls back if denied)
    const bgGranted = await requestBackgroundPermission();
    if (!bgGranted) {
      Alert.alert(
        '背景定位未授權',
        '目前只能在「使用 App 期間」定位。若要退出 App 後繼續記錄，請到系統設定 → 城市探索器 → 定位 → 改為「永遠」。',
        [{ text: '知道了' }]
      );
    }

    // Start background location task
    try { await startBackgroundTracking(); } catch (_) {}

    timerRef.current = setInterval(() => setElapsedSec(s => s + 1), 1000);

    // Foreground watchPosition for live UI updates
    locationSub.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 },
      loc => {
        setLocation(loc);
      }
    );

    // Poll accumulated background points every 2s to update path & distance
    pollRef.current = setInterval(async () => {
      const pts = await getAccumulatedPoints();
      if (pts.length === 0) return;
      setPath(pts);
      if (pts.length >= 2) {
        let total = 0;
        for (let i = 1; i < pts.length; i++) total += calcDistanceKm(pts[i - 1], pts[i]);
        setDistanceKm(total);
        updateDailyDistance(total);
      }
    }, 2000);
  }

  async function stopRecording() {
    locationSub.current?.remove();
    if (timerRef.current) clearInterval(timerRef.current);
    if (pollRef.current) clearInterval(pollRef.current);
    setIsRecording(false);

    // Stop background task and get final accumulated points
    await stopBackgroundTracking();
    const finalPath = await getAccumulatedPoints();

    // Use background-accumulated points as authoritative path
    const tripPath = finalPath.length > 1 ? finalPath : path;

    if (tripPath.length > 1) {
      const finalPoint = tripPath[tripPath.length - 1];
      let area = currentArea;
      try {
        area = await resolveCurrentArea(finalPoint);
        setCurrentArea(area);
      } catch (_) {}

      // Recalculate distance from final path
      let totalKm = 0;
      for (let i = 1; i < tripPath.length; i++) totalKm += calcDistanceKm(tripPath[i - 1], tripPath[i]);

      addTrip({
        id: `trip_${Date.now()}`,
        date: getTodayString(),
        distance: totalKm,
        path: tripPath,
        startTime: startTimeRef.current,
        endTime: new Date().toISOString(),
        county: area?.county,
        district: area?.district,
        activityType: '步行',
      });

      if (area) {
        addCityPoints(area.county, area.district, Math.floor(totalKm * 10));
        visitDistrict(area.county, area.district);
      }
    }
  }

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!permissionGranted) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.permText}>需要定位權限才能使用地圖</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        showsUserLocation={false}
        showsMyLocationButton={false}
        customMapStyle={PIKMIN_MAP_STYLE}
        initialRegion={location ? {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        } : {
          latitude: 25.033,
          longitude: 121.565,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {/* Custom user location marker (Pikmin style) */}
        {location && (
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={999}
          >
            <View style={styles.userMarker}>
              <View style={styles.userMarkerInner}>
                <Text style={styles.userMarkerEmoji}>🧭</Text>
              </View>
              <View style={styles.userMarkerDot} />
            </View>
          </Marker>
        )}

        {nearbyPois.map(({ poi, distanceKm }) => {
          const discovered = pois.some(p => p.id === poi.id && p.discovered);
          return (
            <Marker
              key={poi.id}
              coordinate={{ latitude: poi.position.lat, longitude: poi.position.lng }}
              title={poi.name}
              description={`${poi.district} · ${distanceKm.toFixed(1)} km`}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={[styles.poiMarker, discovered && styles.poiMarkerDiscovered]}>
                <Text style={styles.poiMarkerEmoji}>{discovered ? '⭐' : '📍'}</Text>
              </View>
            </Marker>
          );
        })}

        {historicalPathSegments.map(segment => (
          <Polyline
            key={segment.key}
            coordinates={segment.coordinates}
            strokeColor={segment.strokeColor}
            strokeWidth={segment.strokeWidth}
            lineCap="round"
            lineJoin="round"
          />
        ))}

        {currentPathSegments.map(segment => (
          <Polyline
            key={segment.key}
            coordinates={segment.coordinates}
            strokeColor={segment.strokeColor}
            strokeWidth={segment.strokeWidth}
            lineCap="round"
            lineJoin="round"
          />
        ))}

        {replayPath.length > 1 && (
          <Polyline
            key="replay_path"
            coordinates={replayPath.map(toMapCoordinate)}
            strokeColor="#fb923c"
            strokeWidth={5}
            lineCap="round"
            lineJoin="round"
          />
        )}
      </MapView>

      {/* Top AI buttons */}
      <SafeAreaView style={styles.topBar} pointerEvents="box-none">
        <View style={styles.topBtnRow}>
          <TouchableOpacity style={styles.topBtn} onPress={openIntro}>
            <Text style={styles.topBtnIcon}>✨</Text>
            <Text style={styles.topBtnLabel}>在地介紹</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.topBtn, styles.topBtnQuiz]} onPress={() => setShowQuiz(true)}>
            <Text style={styles.topBtnIcon}>🧠</Text>
            <Text style={styles.topBtnLabel}>問答測驗</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {replayPath.length > 1 && (
        <View style={styles.replayBanner}>
          <Text style={styles.replayBannerText}>🔁 軌跡回放中 ({replayPath.length} 個點)</Text>
          <TouchableOpacity onPress={() => setReplayPath([])} style={styles.replayClose}>
            <Text style={styles.replayCloseTxt}>結束回放 ✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {currentArea && (
        <View style={[styles.areaBadge, isRecording && styles.areaBadgeRecording, replayPath.length > 1 && styles.areaBadgeWithReplay]}>
          <Text style={styles.areaBadgeText}>📍 {currentArea.county} {currentArea.district}</Text>
        </View>
      )}

      {/* Stats bar */}
      {isRecording && (
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{distanceKm.toFixed(2)}</Text>
            <Text style={styles.statLbl}>km</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{formatTime(elapsedSec)}</Text>
            <Text style={styles.statLbl}>{t('map.duration')}</Text>
          </View>
        </View>
      )}

      {/* Center on user button */}
      <TouchableOpacity style={styles.centerBtn} onPress={centerOnUser}>
        <Text style={styles.centerBtnText}>⊕</Text>
      </TouchableOpacity>

      {/* Chatbot FAB */}
      <TouchableOpacity style={styles.chatBtn} onPress={() => setShowChatbot(true)}>
        <Text style={styles.chatBtnText}>💬</Text>
      </TouchableOpacity>

      <ChatbotModal
        visible={showChatbot}
        locationName={currentArea ? `${currentArea.county}${currentArea.district}` : '目前位置'}
        onClose={() => setShowChatbot(false)}
      />

      <AttractionInfoModal
        visible={showQuiz}
        attractionName={currentArea ? `${currentArea.county}${currentArea.district}` : '台灣'}
        attractionAddress={currentArea?.fullAddress ?? '台灣'}
        onClose={() => setShowQuiz(false)}
      />

      {/* Location Intro Modal */}
      <Modal visible={showIntro} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.introModal}>
          <View style={styles.introHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.introTitle}>✨ AI 在地介紹</Text>
              <Text style={styles.introSubtitle}>
                📍 {currentArea ? `${currentArea.county}${currentArea.district}` : '台灣'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setShowIntro(false)} style={styles.introClose}>
              <Text style={styles.introCloseTxt}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            style={styles.introScroll}
            contentContainerStyle={styles.introBody}
            showsVerticalScrollIndicator={true}
            bounces={true}
          >
            {introLoading ? (
              <View style={styles.introLoading}>
                <ActivityIndicator size="large" color="#4ade80" />
                <Text style={styles.introLoadingTxt}>AI 介紹生成中...</Text>
              </View>
            ) : (
              <Text style={styles.introText}>{introText}</Text>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Record button */}
      <SafeAreaView style={styles.buttonArea}>
        <TouchableOpacity
          style={[styles.recordBtn, isRecording && styles.recordBtnStop]}
          onPress={isRecording ? stopRecording : startRecording}
        >
          <Text style={styles.recordBtnText}>
            {isRecording ? `⏹ ${t('map.stopRecording')}` : `▶ ${t('map.startRecording')}`}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  center: { flex: 1, backgroundColor: '#d4edaa', justifyContent: 'center', alignItems: 'center' },
  permText: { color: '#4a6035', fontSize: 16 },

  // ── User location marker ─────────────────────────────────────────
  userMarker: { alignItems: 'center' },
  userMarkerInner: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#ffffff',
    borderWidth: 3, borderColor: '#6abf45',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.35, shadowRadius: 4,
    elevation: 6,
  },
  userMarkerEmoji: { fontSize: 26 },
  userMarkerDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#3a9e20', marginTop: 2,
  },

  // ── POI markers ──────────────────────────────────────────────────
  poiMarker: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#ffffffdd',
    borderWidth: 2, borderColor: '#a0c870',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25,
    elevation: 4,
  },
  poiMarkerDiscovered: {
    backgroundColor: '#f0ffd8dd', borderColor: '#6abf45',
  },
  poiMarkerEmoji: { fontSize: 20 },

  // ── Stats bar ────────────────────────────────────────────────────
  statsBar: {
    position: 'absolute', top: 50, alignSelf: 'center',
    flexDirection: 'row', backgroundColor: '#ffffffee',
    borderRadius: 16, paddingHorizontal: 24, paddingVertical: 10,
    borderWidth: 2, borderColor: '#a0d870',
    gap: 32,
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4,
    elevation: 4,
  },
  statItem: { alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: 'bold', color: '#3a8020' },
  statLbl: { fontSize: 11, color: '#6a9050' },

  // ── Top buttons ──────────────────────────────────────────────────
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    alignItems: 'center', pointerEvents: 'box-none',
  },
  topBtnRow: {
    flexDirection: 'row', gap: 10, paddingTop: 12,
  },
  topBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#ffffffee', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 2, borderColor: '#8cd050',
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3,
    elevation: 4,
  },
  topBtnQuiz: { borderColor: '#f0b830' },
  topBtnIcon: { fontSize: 16 },
  topBtnLabel: { fontSize: 13, color: '#2d5a10', fontWeight: '700' },

  // ── Area badge ───────────────────────────────────────────────────
  areaBadge: {
    position: 'absolute', top: 50, alignSelf: 'center',
    backgroundColor: '#ffffffee', borderRadius: 999,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 2, borderColor: '#a0c870',
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.15,
    elevation: 3,
  },
  areaBadgeRecording: { top: 122 },
  areaBadgeWithReplay: { top: 122 },
  areaBadgeText: { color: '#2d5a10', fontSize: 12, fontWeight: '700' },

  // ── Float buttons ────────────────────────────────────────────────
  centerBtn: {
    position: 'absolute', bottom: 155, right: 16,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#ffffffee', borderWidth: 2, borderColor: '#8cd050',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3,
    elevation: 4,
  },
  centerBtnText: { fontSize: 26, color: '#3a8020', lineHeight: 30 },
  chatBtn: {
    position: 'absolute', bottom: 97, right: 16,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#6abf45', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#ffffff88',
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.35,
    elevation: 5,
  },
  chatBtnText: { fontSize: 24 },
  buttonArea: {
    position: 'absolute', bottom: 20, left: 0, right: 0, alignItems: 'center',
  },

  // ── Intro modal ──────────────────────────────────────────────────
  introModal: { flex: 1, backgroundColor: '#f0f9e8' },
  introHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 2, borderBottomColor: '#c0e090',
    backgroundColor: '#e8f8d0', flexShrink: 0,
  },
  introTitle: { fontSize: 18, fontWeight: 'bold', color: '#2d5a10' },
  introSubtitle: { fontSize: 12, color: '#5a9030', marginTop: 2 },
  introClose: { padding: 8 },
  introCloseTxt: { fontSize: 20, color: '#7a9a60' },
  introScroll: { flex: 1 },
  introBody: { padding: 20, paddingBottom: 40 },
  introLoading: { alignItems: 'center', paddingVertical: 48, gap: 16 },
  introLoadingTxt: { color: '#6a9050', fontSize: 14 },
  introText: { fontSize: 16, color: '#2d4a20', lineHeight: 30 },

  // ── Replay banner ────────────────────────────────────────────────
  replayBanner: {
    position: 'absolute', top: 50, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#fb923cee', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 2, borderColor: '#fb923c',
    shadowColor: '#c05010', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3,
    elevation: 5,
  },
  replayBannerText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  replayClose: {
    backgroundColor: '#00000022', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  replayCloseTxt: { fontSize: 12, color: '#fff', fontWeight: '600' },

  // ── Record button ────────────────────────────────────────────────
  recordBtn: {
    backgroundColor: '#6abf45', paddingHorizontal: 36, paddingVertical: 16,
    borderRadius: 999, elevation: 5, borderWidth: 3, borderColor: '#ffffff88',
    shadowColor: '#3a7a20', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4,
  },
  recordBtnStop: {
    backgroundColor: '#f87171', borderColor: '#ffffff88',
    shadowColor: '#c02020',
  },
  recordBtnText: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
});
