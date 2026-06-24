import React from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, SafeAreaView,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { useI18n } from '../context/I18nContext';
import { DailyTask } from '../lib/types';

const DIFFICULTY_COLOR = {
  easy: '#4ade80',
  normal: '#facc15',
  hard: '#f87171',
};

const DIFFICULTY_LABEL = {
  easy: '簡單',
  normal: '普通',
  hard: '困難',
};

const PET_STAGES = [
  { name: '神秘蛋', emoji: '🥚', threshold: 0 },
  { name: '小幼苗', emoji: '🌱', threshold: 100 },
  { name: '城市探險家', emoji: '🦊', threshold: 500 },
  { name: '城市行家', emoji: '🦁', threshold: 1000 },
  { name: '都市守護者', emoji: '🐉', threshold: 2500 },
];

function getPetStage(totalXp: number) {
  let stage = PET_STAGES[0];
  for (const s of PET_STAGES) {
    if (totalXp >= s.threshold) stage = s;
  }
  const nextIdx = PET_STAGES.indexOf(stage) + 1;
  const next = PET_STAGES[nextIdx];
  const progress = next
    ? ((totalXp - stage.threshold) / (next.threshold - stage.threshold)) * 100
    : 100;
  return { stage, next, progress: Math.min(100, progress) };
}

function TaskCard({ task }: { task: DailyTask }) {
  const progress = Math.min(100, (task.currentValue / task.targetValue) * 100);

  return (
    <View style={[styles.taskCard, task.completed && styles.taskCardDone]}>
      <View style={styles.taskHeader}>
        <View style={styles.taskLeft}>
          <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLOR[task.difficulty] + '33' }]}>
            <Text style={[styles.diffText, { color: DIFFICULTY_COLOR[task.difficulty] }]}>
              {DIFFICULTY_LABEL[task.difficulty]}
            </Text>
          </View>
          <Text style={styles.taskTitle}>{task.title}</Text>
        </View>
        <Text style={styles.xpBadge}>+{task.xpReward} XP</Text>
      </View>
      <Text style={styles.taskDesc}>{task.description}</Text>
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${progress}%` as any,
          backgroundColor: task.completed ? '#4ade80' : DIFFICULTY_COLOR[task.difficulty] }]} />
      </View>
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>
          {task.currentValue} / {task.targetValue}
        </Text>
        {task.completed && <Text style={styles.completedBadge}>✓ 完成</Text>}
      </View>
    </View>
  );
}

export default function AchievementsScreen() {
  const {
    dailyTaskRecord,
    streak,
    getTotalXp,
    cityPoints,
    taskXpTotal,
    completedTrailIds,
    exploredDistricts,
  } = useGame();
  const { t } = useI18n();
  const totalXp = getTotalXp();
  const { stage, next, progress } = getPetStage(totalXp);

  const level = Math.floor(totalXp / 100);
  const levelProgress = (totalXp % 100);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t('achievements.title')}</Text>

        {/* 虛擬寵物 */}
        <View style={styles.petCard}>
          <Text style={styles.petEmoji}>{stage.emoji}</Text>
          <Text style={styles.petName}>{stage.name}</Text>
          <Text style={styles.petXp}>探索 XP：{totalXp}</Text>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${progress}%` as any, backgroundColor: '#818cf8' }]} />
          </View>
          {next
            ? <Text style={styles.petNext}>距離「{next.name}」還需 {next.threshold - totalXp} XP</Text>
            : <Text style={styles.petNext}>👑 已達最高等級！</Text>
          }
        </View>

        {/* 等級 & 連續打卡 */}
        <View style={styles.row}>
          <View style={[styles.statCard, { flex: 1, marginRight: 6 }]}>
            <Text style={styles.statValue}>Lv.{level}</Text>
            <Text style={styles.statLabel}>{t('achievements.level')}</Text>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${levelProgress}%` as any, backgroundColor: '#4ade80' }]} />
            </View>
          </View>
          <View style={[styles.statCard, { flex: 1, marginLeft: 6 }]}>
            <Text style={styles.statValue}>
              {streak.count >= 30 ? '👑' : streak.count >= 7 ? '🔥' : '📅'} {streak.count}
            </Text>
            <Text style={styles.statLabel}>{t('achievements.streak')} ({t('achievements.days')})</Text>
          </View>
        </View>

        {/* 每日任務 */}
        <Text style={styles.sectionTitle}>{t('dailyTasks.title')}</Text>
        {dailyTaskRecord?.allCompleted && (
          <View style={styles.allDoneBanner}>
            <Text style={styles.allDoneText}>🎉 {t('dailyTasks.allDone')}</Text>
            <Text style={styles.allDoneXp}>{t('dailyTasks.xpEarned')}：{dailyTaskRecord.xpEarned} XP</Text>
          </View>
        )}
        {dailyTaskRecord?.tasks.map(task => (
          <TaskCard key={task.id} task={task} />
        ))}

        {/* 已探索地區 */}
        {(Object.keys(cityPoints).length > 0 || taskXpTotal > 0 || completedTrailIds.length > 0 || exploredDistricts.length > 0) && (
          <>
            <Text style={styles.sectionTitle}>探索足跡</Text>
            {taskXpTotal > 0 && (
              <View style={styles.districtRow}>
                <Text style={styles.districtName}>每日任務獎勵</Text>
                <Text style={styles.districtXp}>{taskXpTotal} XP</Text>
              </View>
            )}
            {completedTrailIds.length > 0 && (
              <View style={styles.districtRow}>
                <Text style={styles.districtName}>已完成步道</Text>
                <Text style={styles.districtXp}>{completedTrailIds.length} 條</Text>
              </View>
            )}
            {exploredDistricts.length > 0 && (
              <View style={styles.districtRow}>
                <Text style={styles.districtName}>已探索行政區</Text>
                <Text style={styles.districtXp}>{exploredDistricts.length} 區</Text>
              </View>
            )}
            {Object.entries(cityPoints).map(([key, pts]) => (
              <View key={key} style={styles.districtRow}>
                <Text style={styles.districtName}>{key.replace('_', ' ')}</Text>
                <Text style={styles.districtXp}>{pts} XP</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  scroll: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f0f0ff', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#a5b4fc', marginTop: 20, marginBottom: 10 },

  petCard: {
    backgroundColor: '#1e1e3a', borderRadius: 16, padding: 20,
    alignItems: 'center', marginBottom: 12,
    borderWidth: 1, borderColor: '#818cf833',
  },
  petEmoji: { fontSize: 56 },
  petName: { fontSize: 18, fontWeight: 'bold', color: '#e0e0ff', marginTop: 8 },
  petXp: { fontSize: 13, color: '#818cf8', marginTop: 2, marginBottom: 8 },
  petNext: { fontSize: 12, color: '#6b7280', marginTop: 6 },

  row: { flexDirection: 'row', marginBottom: 4 },
  statCard: {
    backgroundColor: '#1e1e3a', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: '#2d2d50',
  },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#f0f0ff' },
  statLabel: { fontSize: 12, color: '#6b7280', marginTop: 2 },

  progressBg: {
    height: 6, backgroundColor: '#2d2d50', borderRadius: 3, marginTop: 8, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },

  taskCard: {
    backgroundColor: '#1e1e3a', borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: '#2d2d50',
  },
  taskCardDone: { borderColor: '#4ade8033', opacity: 0.8 },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  taskLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, marginRight: 8 },
  diffText: { fontSize: 11, fontWeight: '600' },
  taskTitle: { fontSize: 15, fontWeight: '600', color: '#e0e0ff', flex: 1 },
  xpBadge: { fontSize: 13, color: '#facc15', fontWeight: '600' },
  taskDesc: { fontSize: 12, color: '#6b7280', marginBottom: 8 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  progressText: { fontSize: 11, color: '#6b7280' },
  completedBadge: { fontSize: 11, color: '#4ade80', fontWeight: '600' },

  allDoneBanner: {
    backgroundColor: '#4ade8022', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: '#4ade8044', marginBottom: 10, alignItems: 'center',
  },
  allDoneText: { fontSize: 15, fontWeight: '600', color: '#4ade80' },
  allDoneXp: { fontSize: 13, color: '#86efac', marginTop: 4 },

  districtRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#1e1e3a', borderRadius: 8, padding: 12,
    marginBottom: 6, borderWidth: 1, borderColor: '#2d2d50',
  },
  districtName: { fontSize: 14, color: '#d1d5db' },
  districtXp: { fontSize: 14, color: '#818cf8', fontWeight: '600' },
});
