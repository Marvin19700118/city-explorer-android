import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  PointOfInterest,
  Trip,
  CityPoints,
  Settings,
  Trail,
  DailyTaskRecord,
  TaskType,
  GameSaveData,
} from '../lib/types';
import { DailyStats, Streak, getTodayString, updateStreak } from '../lib/dailyStats';
import { createTodayRecord, updateTaskProgress } from '../lib/dailyTasks';
import {
  sendTaskCompletedNotification,
  sendAllTasksCompletedNotification,
  sendStreakNotification,
} from '../lib/notifications';

const STORAGE_KEY = 'city_explorer_game_data';
const SAVE_VERSION = 2;

type PersistedGameData = Partial<GameSaveData> & {
  dailyStats?: DailyStats;
  streak?: Streak;
};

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
  completedTrailIds: string[];
  exploredDistricts: string[];
  taskXpTotal: number;

  // Actions
  discoverPoi: (poi: PointOfInterest) => void;
  addTrip: (trip: Trip) => void;
  addCityPoints: (county: string, district: string, points: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  updateDailyDistance: (km: number) => void;
  updateDailySteps: (steps: number) => void;
  progressTask: (type: TaskType, value: number) => void;
  completeTrail: (trailId: string, completed?: boolean) => void;
  visitDistrict: (county: string, district: string) => void;
  getTotalXp: () => number;
}

const defaultSettings: Settings = {
  fogOpacity: 0.7,
  areaNotifications: true,
  dailyGoalKm: 3,
  language: 'zh',
};

function createDefaultDailyStats(goalKm = defaultSettings.dailyGoalKm): DailyStats {
  return {
    date: getTodayString(),
    distance: 0,
    goalKm,
    steps: 0,
  };
}

function getDistrictKey(county: string, district: string): string {
  return `${county}_${district}`;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string');
}

function ensureTodayRecord(record: DailyTaskRecord | null): DailyTaskRecord {
  const today = getTodayString();
  return record?.date === today ? record : createTodayRecord(today);
}

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
  const [pois, setPois] = useState<PointOfInterest[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [trails, setTrails] = useState<Trail[]>([]);
  const [cityPoints, setCityPoints] = useState<CityPoints>({});
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [dailyStats, setDailyStats] = useState<DailyStats>(createDefaultDailyStats());
  const [streak, setStreak] = useState<Streak>({ lastWalkDate: '', count: 0 });
  const [dailyTaskRecord, setDailyTaskRecord] = useState<DailyTaskRecord | null>(null);
  const [completedTrailIds, setCompletedTrailIds] = useState<string[]>([]);
  const [exploredDistricts, setExploredDistricts] = useState<string[]>([]);
  const [taskXpTotal, setTaskXpTotal] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const openAppTaskDates = useRef<Set<string>>(new Set());

  const persist = useCallback(async (patch: PersistedGameData) => {
    let existing: Record<string, unknown> = {};
    try {
      const current = await AsyncStorage.getItem(STORAGE_KEY);
      existing = current ? JSON.parse(current) : {};
    } catch (_) {
      existing = {};
    }

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...existing,
        ...patch,
        version: SAVE_VERSION,
        lastUpdated: new Date().toISOString(),
      })
    );
  }, []);

  // Load persisted data on mount
  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (!active || !raw) return;
        try {
          const saved = JSON.parse(raw) as PersistedGameData;
          const today = getTodayString();
          const loadedSettings = saved.settings
            ? { ...defaultSettings, ...saved.settings }
            : defaultSettings;

          if (Array.isArray(saved.pois)) setPois(saved.pois);
          if (Array.isArray(saved.trips)) setTrips(saved.trips);
          if (Array.isArray(saved.trails)) setTrails(saved.trails);
          if (saved.cityPoints) setCityPoints(saved.cityPoints);
          setSettings(loadedSettings);
          if (saved.streak) setStreak(saved.streak);
          if (isStringArray(saved.completedTrailIds)) setCompletedTrailIds(saved.completedTrailIds);
          if (isStringArray(saved.exploredDistricts)) setExploredDistricts(saved.exploredDistricts);
          if (typeof saved.taskXpTotal === 'number') setTaskXpTotal(saved.taskXpTotal);

          if (saved.dailyStats?.date === today) {
            setDailyStats({ ...saved.dailyStats, goalKm: loadedSettings.dailyGoalKm });
          } else {
            setDailyStats(createDefaultDailyStats(loadedSettings.dailyGoalKm));
          }

          if (saved.dailyTaskRecord?.date === today) {
            setDailyTaskRecord(saved.dailyTaskRecord);
          } else {
            setDailyTaskRecord(createTodayRecord(today));
          }
        } catch (_) {}
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Initialize today's task record if missing after storage hydration.
  useEffect(() => {
    if (!hydrated || dailyTaskRecord) return;
    const record = createTodayRecord(getTodayString());
    setDailyTaskRecord(record);
    persist({ dailyTaskRecord: record });
  }, [hydrated, dailyTaskRecord, persist]);

  const progressTask = useCallback((type: TaskType, value: number) => {
    setDailyTaskRecord(prev => {
      const record = ensureTodayRecord(prev);
      const completedBefore = new Set(record.tasks.filter(task => task.completed).map(task => task.id));
      const updated = updateTaskProgress(record, type, value);
      const newlyCompleted = updated.tasks.filter(
        task => task.completed && !completedBefore.has(task.id)
      );
      const xpDelta = newlyCompleted.reduce((sum, task) => sum + task.xpReward, 0);

      if (newlyCompleted.length > 0) {
        newlyCompleted.forEach(task => {
          sendTaskCompletedNotification(task.title, task.xpReward);
        });

        setTaskXpTotal(prevXp => {
          const nextXp = prevXp + xpDelta;
          persist({ taskXpTotal: nextXp });
          return nextXp;
        });
      }

      if (updated.allCompleted && !record.allCompleted) {
        sendAllTasksCompletedNotification();
      }

      persist({ dailyTaskRecord: updated });
      return updated;
    });
  }, [persist]);

  // Opening the app is itself a daily task. Run it once per hydrated date.
  useEffect(() => {
    if (!hydrated || !dailyTaskRecord) return;
    if (openAppTaskDates.current.has(dailyTaskRecord.date)) return;
    openAppTaskDates.current.add(dailyTaskRecord.date);
    progressTask('open_app', 1);
  }, [hydrated, dailyTaskRecord?.date, progressTask]);

  const getTotalXp = useCallback((): number => {
    const locationXp = Object.values(cityPoints).reduce((sum, pts) => sum + pts, 0);
    return locationXp + taskXpTotal;
  }, [cityPoints, taskXpTotal]);

  const visitDistrict = useCallback((county: string, district: string) => {
    if (!county || !district) return;
    const key = getDistrictKey(county, district);
    if (exploredDistricts.includes(key)) return;

    const updated = [...exploredDistricts, key];
    setExploredDistricts(updated);
    persist({ exploredDistricts: updated });
    progressTask('explore_district', 1);
  }, [exploredDistricts, persist, progressTask]);

  const discoverPoi = useCallback((poi: PointOfInterest) => {
    const existing = pois.find(p => p.id === poi.id);
    const newlyDiscovered = !existing?.discovered;
    const nextPoi = { ...poi, discovered: true };
    const updated = existing
      ? pois.map(p => p.id === poi.id ? { ...p, ...nextPoi } : p)
      : [...pois, nextPoi];

    setPois(updated);
    persist({ pois: updated });

    if (newlyDiscovered) {
      progressTask('discover_poi', 1);
      visitDistrict(poi.county, poi.district);
    }
  }, [pois, persist, progressTask, visitDistrict]);

  const addTrip = useCallback((trip: Trip) => {
    setTrips(prev => {
      const updated = [...prev, trip];
      persist({ trips: updated });
      return updated;
    });
  }, [persist]);

  const addCityPoints = useCallback((county: string, district: string, points: number) => {
    const key = getDistrictKey(county, district);
    setCityPoints(prev => {
      const updated = { ...prev, [key]: (prev[key] || 0) + points };
      persist({ cityPoints: updated });
      return updated;
    });
  }, [persist]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    const updated = { ...settings, ...patch };
    setSettings(updated);
    persist({ settings: updated });

    if (patch.dailyGoalKm !== undefined) {
      setDailyStats(prev => {
        const next = { ...prev, goalKm: patch.dailyGoalKm ?? prev.goalKm };
        persist({ dailyStats: next });
        return next;
      });
    }
  }, [persist, settings]);

  const updateDailyDistance = useCallback((km: number) => {
    const today = getTodayString();
    setDailyStats(prev => {
      const base = prev.date === today
        ? prev
        : { date: today, distance: 0, goalKm: settings.dailyGoalKm, steps: 0 };
      const updated = {
        ...base,
        distance: Math.max(base.distance, km),
        goalKm: settings.dailyGoalKm,
      };
      persist({ dailyStats: updated });
      return updated;
    });

    setStreak(prev => {
      const updated = updateStreak(prev, today);
      if (updated.count !== prev.count) {
        persist({ streak: updated });
        sendStreakNotification(updated.count);
      }
      return updated;
    });

    progressTask('walk_distance', km);
  }, [settings.dailyGoalKm, persist, progressTask]);

  const updateDailySteps = useCallback((steps: number) => {
    const today = getTodayString();
    setDailyStats(prev => {
      const base = prev.date === today
        ? prev
        : { date: today, distance: 0, goalKm: settings.dailyGoalKm, steps: 0 };
      const updated = { ...base, steps: Math.max(base.steps, steps) };
      persist({ dailyStats: updated });
      return updated;
    });
    progressTask('walk_steps', steps);
  }, [settings.dailyGoalKm, persist, progressTask]);

  const completeTrail = useCallback((trailId: string, completed = true) => {
    if (!trailId) return;
    const hasTrail = completedTrailIds.includes(trailId);

    if (completed && !hasTrail) {
      const updated = [...completedTrailIds, trailId];
      setCompletedTrailIds(updated);
      persist({ completedTrailIds: updated });
      progressTask('complete_trail', 1);
      return;
    }

    if (!completed && hasTrail) {
      const updated = completedTrailIds.filter(id => id !== trailId);
      setCompletedTrailIds(updated);
      persist({ completedTrailIds: updated });
    }
  }, [completedTrailIds, persist, progressTask]);

  return (
    <GameContext.Provider value={{
      pois, trips, trails, cityPoints, settings,
      dailyStats, streak, dailyTaskRecord,
      completedTrailIds, exploredDistricts, taskXpTotal,
      discoverPoi, addTrip, addCityPoints,
      updateSettings, updateDailyDistance,
      updateDailySteps, progressTask, completeTrail,
      visitDistrict, getTotalXp,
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
