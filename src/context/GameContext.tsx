import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  PointOfInterest,
  Trip,
  CityPoints,
  Settings,
  Trail,
  DailyTaskRecord,
  TaskType,
} from '../lib/types';
import { DailyStats, Streak, getTodayString, updateStreak } from '../lib/dailyStats';
import { createTodayRecord, updateTaskProgress } from '../lib/dailyTasks';
import {
  sendTaskCompletedNotification,
  sendAllTasksCompletedNotification,
  sendStreakNotification,
} from '../lib/notifications';

const STORAGE_KEY = 'city_explorer_game_data';

interface GameContextType {
  // Core data
  pois: PointOfInterest[];
  trips: Trip[];
  trails: Trail[];
  cityPoints: CityPoints;
  settings: Settings;
  dailyStats: DailyStats;
  streak: Streak;
  dailyTaskRecord: DailyTaskRecord | null;

  // Actions
  discoverPoi: (poi: PointOfInterest) => void;
  addTrip: (trip: Trip) => void;
  addCityPoints: (county: string, district: string, points: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  updateDailyDistance: (km: number) => void;
  updateDailySteps: (steps: number) => void;
  progressTask: (type: TaskType, value: number) => void;
  getTotalXp: () => number;
}

const defaultSettings: Settings = {
  fogOpacity: 0.7,
  areaNotifications: true,
  dailyGoalKm: 3,
  language: 'zh',
};

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
  const [pois, setPois] = useState<PointOfInterest[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [trails, setTrails] = useState<Trail[]>([]);
  const [cityPoints, setCityPoints] = useState<CityPoints>({});
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [dailyStats, setDailyStats] = useState<DailyStats>({
    date: getTodayString(),
    distance: 0,
    goalKm: 3,
    steps: 0,
  });
  const [streak, setStreak] = useState<Streak>({ lastWalkDate: '', count: 0 });
  const [dailyTaskRecord, setDailyTaskRecord] = useState<DailyTaskRecord | null>(null);

  // Load persisted data on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (!raw) return;
      try {
        const saved = JSON.parse(raw);
        if (saved.pois) setPois(saved.pois);
        if (saved.trips) setTrips(saved.trips);
        if (saved.trails) setTrails(saved.trails);
        if (saved.cityPoints) setCityPoints(saved.cityPoints);
        if (saved.settings) setSettings({ ...defaultSettings, ...saved.settings });
        if (saved.streak) setStreak(saved.streak);

        const today = getTodayString();
        if (saved.dailyStats?.date === today) {
          setDailyStats(saved.dailyStats);
        }
        if (saved.dailyTaskRecord?.date === today) {
          setDailyTaskRecord(saved.dailyTaskRecord);
        } else {
          setDailyTaskRecord(createTodayRecord());
        }
      } catch (_) {}
    });
  }, []);

  // Initialize today's task record if missing
  useEffect(() => {
    if (!dailyTaskRecord) {
      setDailyTaskRecord(createTodayRecord());
    }
  }, [dailyTaskRecord]);

  const persist = useCallback(async (patch: object) => {
    const current = await AsyncStorage.getItem(STORAGE_KEY);
    const existing = current ? JSON.parse(current) : {};
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existing, ...patch }));
  }, []);

  const getTotalXp = useCallback((): number => {
    return Object.values(cityPoints).reduce((sum, pts) => sum + pts, 0);
  }, [cityPoints]);

  const discoverPoi = useCallback((poi: PointOfInterest) => {
    setPois(prev => {
      const updated = prev.find(p => p.id === poi.id)
        ? prev.map(p => p.id === poi.id ? { ...p, discovered: true } : p)
        : [...prev, { ...poi, discovered: true }];
      persist({ pois: updated });
      return updated;
    });
  }, [persist]);

  const addTrip = useCallback((trip: Trip) => {
    setTrips(prev => {
      const updated = [...prev, trip];
      persist({ trips: updated });
      return updated;
    });
  }, [persist]);

  const addCityPoints = useCallback((county: string, district: string, points: number) => {
    const key = `${county}_${district}`;
    setCityPoints(prev => {
      const updated = { ...prev, [key]: (prev[key] || 0) + points };
      persist({ cityPoints: updated });
      return updated;
    });
  }, [persist]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...patch };
      persist({ settings: updated });
      return updated;
    });
  }, [persist]);

  const updateDailyDistance = useCallback((km: number) => {
    const today = getTodayString();
    setDailyStats(prev => {
      const reset = prev.date !== today
        ? { date: today, distance: 0, goalKm: settings.dailyGoalKm, steps: prev.steps }
        : prev;
      const updated = { ...reset, distance: Math.max(reset.distance, km) };
      persist({ dailyStats: updated });
      return updated;
    });

    // Update streak
    setStreak(prev => {
      const updated = updateStreak(prev, today);
      if (updated.count !== prev.count) {
        persist({ streak: updated });
        sendStreakNotification(updated.count);
      }
      return updated;
    });

    // Progress walk_distance task
    progressTask('walk_distance', km);
  }, [settings.dailyGoalKm, persist]);

  const updateDailySteps = useCallback((steps: number) => {
    setDailyStats(prev => {
      const updated = { ...prev, steps: Math.max(prev.steps, steps) };
      persist({ dailyStats: updated });
      return updated;
    });
    progressTask('walk_steps', steps);
  }, [persist]);

  const progressTask = useCallback((type: TaskType, value: number) => {
    setDailyTaskRecord(prev => {
      if (!prev) return prev;
      const before = prev.tasks.find(t => t.type === type && !t.completed);
      const updated = updateTaskProgress(prev, type, value);
      const after = updated.tasks.find(t => t.type === type);

      // Fire notification if task just completed
      if (before && !before.completed && after?.completed) {
        sendTaskCompletedNotification(after.title, after.xpReward);
      }
      if (updated.allCompleted && !prev.allCompleted) {
        sendAllTasksCompletedNotification();
      }

      persist({ dailyTaskRecord: updated });
      return updated;
    });
  }, [persist]);

  return (
    <GameContext.Provider value={{
      pois, trips, trails, cityPoints, settings,
      dailyStats, streak, dailyTaskRecord,
      discoverPoi, addTrip, addCityPoints,
      updateSettings, updateDailyDistance,
      updateDailySteps, progressTask, getTotalXp,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
};
