import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import MapView, { Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
import * as Location from 'expo-location';
import { useGame } from '../context/GameContext';
import { useI18n } from '../context/I18nContext';
import { LatLng } from '../lib/types';

export default function MapScreen() {
  const { t } = useI18n();
  const { updateDailyDistance, addCityPoints, addTrip } = useGame();

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [path, setPath] = useState<LatLng[]>([]);
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const locationSub = useRef<Location.LocationSubscription | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<string | null>(null);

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
    })();
    return () => {
      locationSub.current?.remove();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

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
    startTimeRef.current = new Date().toISOString();
    setIsRecording(true);

    timerRef.current = setInterval(() => setElapsedSec(s => s + 1), 1000);

    locationSub.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 },
      loc => {
        const pt: LatLng = { lat: loc.coords.latitude, lng: loc.coords.longitude };
        setLocation(loc);
        setPath(prev => {
          if (prev.length === 0) return [pt];
          const last = prev[prev.length - 1];
          const d = calcDistanceKm(last, pt);
          setDistanceKm(total => {
            const updated = total + d;
            updateDailyDistance(updated);
            return updated;
          });
          return [...prev, pt];
        });
      }
    );
  }

  function stopRecording() {
    locationSub.current?.remove();
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);

    if (path.length > 1) {
      addTrip({
        id: `trip_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        distance: distanceKm,
        path,
        startTime: startTimeRef.current,
        endTime: new Date().toISOString(),
        activityType: '步行',
      });
      // Award XP (10 XP per km)
      addCityPoints('未知縣市', '未知區', Math.floor(distanceKm * 10));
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
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        showsUserLocation
        showsMyLocationButton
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
        {path.length > 1 && (
          <Polyline
            coordinates={path.map(p => ({ latitude: p.lat, longitude: p.lng }))}
            strokeColor="#4ade80"
            strokeWidth={3}
          />
        )}
      </MapView>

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
  center: { flex: 1, backgroundColor: '#0f0f1a', justifyContent: 'center', alignItems: 'center' },
  permText: { color: '#9ca3af', fontSize: 16 },

  statsBar: {
    position: 'absolute', top: 50, alignSelf: 'center',
    flexDirection: 'row', backgroundColor: '#1a1a2eee',
    borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10,
    borderWidth: 1, borderColor: '#4ade8044',
    gap: 32,
  },
  statItem: { alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: 'bold', color: '#4ade80' },
  statLbl: { fontSize: 11, color: '#9ca3af' },

  buttonArea: {
    position: 'absolute', bottom: 20, left: 0, right: 0, alignItems: 'center',
  },
  recordBtn: {
    backgroundColor: '#4ade80', paddingHorizontal: 32, paddingVertical: 14,
    borderRadius: 999, elevation: 4,
    shadowColor: '#4ade80', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4,
  },
  recordBtnStop: { backgroundColor: '#f87171', shadowColor: '#f87171' },
  recordBtnText: { fontSize: 16, fontWeight: 'bold', color: '#0f0f1a' },
});
