import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useGame } from '../context/GameContext';
import { useI18n } from '../context/I18nContext';
import { PointOfInterest } from '../lib/types';
import AttractionInfoModal from '../components/AttractionInfoModal';
import ChatbotModal from '../components/ChatbotModal';

const POI_EMOJI: Record<string, string> = {
  temple: '⛩️', summit: '🏔️', waterfall: '💧',
  viewpoint: '👁️', trailhead: '🥾', general: '📍',
};

export default function AttractionsScreen() {
  const { pois } = useGame();
  const { t } = useI18n();

  const [selectedPoi, setSelectedPoi] = useState<PointOfInterest | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const discovered = pois.filter(p => p.discovered);

  function openInfo(poi: PointOfInterest) {
    setSelectedPoi(poi);
    setShowInfo(true);
  }

  function openChat(poi: PointOfInterest) {
    setSelectedPoi(poi);
    setShowChat(true);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('nav.attractions')}</Text>
        <Text style={styles.subtitle}>已發現 {discovered.length} / {pois.length} 個景點</Text>

        {discovered.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🗺️</Text>
            <Text style={styles.emptyText}>前往地圖探索，發現你附近的景點！</Text>
          </View>
        )}

        {discovered.map(poi => (
          <View key={poi.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>{POI_EMOJI[poi.poiType ?? 'general']}</Text>
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{poi.name}</Text>
                <Text style={styles.cardArea}>{poi.district}・{poi.county}</Text>
              </View>
              {(poi.visitCount ?? 0) > 0 && (
                <Text style={styles.visitCount}>x{poi.visitCount}</Text>
              )}
            </View>

            {poi.areaDescription ? (
              <Text style={styles.cardDesc} numberOfLines={2}>{poi.areaDescription}</Text>
            ) : null}

            {/* AI 功能按鈕 */}
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.aiBtn} onPress={() => openInfo(poi)}>
                <Text style={styles.aiBtnText}>🏛️ AI 介紹</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.aiBtn, styles.chatBtn]} onPress={() => openChat(poi)}>
                <Text style={styles.aiBtnText}>💬 在地問答</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Modals */}
      {selectedPoi && (
        <>
          <AttractionInfoModal
            visible={showInfo}
            attractionName={selectedPoi.name}
            attractionAddress={`${selectedPoi.district}${selectedPoi.county}`}
            onClose={() => setShowInfo(false)}
          />
          <ChatbotModal
            visible={showChat}
            locationName={selectedPoi.district || selectedPoi.name}
            onClose={() => setShowChat(false)}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  scroll: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f0f0ff', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#6b7280', marginBottom: 16 },

  emptyCard: {
    backgroundColor: '#1e1e3a', borderRadius: 16, padding: 32,
    alignItems: 'center', borderWidth: 1, borderColor: '#2d2d50',
  },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 14, color: '#9ca3af', textAlign: 'center' },

  card: {
    backgroundColor: '#1e1e3a', borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: '#2d2d50',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  cardEmoji: { fontSize: 28, marginRight: 12 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '600', color: '#e0e0ff' },
  cardArea: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  visitCount: { fontSize: 13, color: '#818cf8', fontWeight: '600' },
  cardDesc: { fontSize: 13, color: '#9ca3af', marginTop: 8, lineHeight: 18 },

  btnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  aiBtn: {
    flex: 1, backgroundColor: '#818cf822', borderRadius: 8,
    paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: '#818cf844',
  },
  chatBtn: { backgroundColor: '#4ade8022', borderColor: '#4ade8044' },
  aiBtnText: { fontSize: 13, color: '#e0e0ff', fontWeight: '500' },
});
