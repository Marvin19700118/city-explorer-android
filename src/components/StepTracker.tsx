import React, { useEffect, useRef } from 'react';
import { Pedometer } from 'expo-sensors';
import { useGame } from '../context/GameContext';
import { getTodayStartDate } from '../lib/dailyStats';

type RemovableSubscription = {
  remove: () => void;
};

export default function StepTracker() {
  const { updateDailySteps } = useGame();
  const baselineSteps = useRef(0);

  useEffect(() => {
    let active = true;
    let subscription: RemovableSubscription | null = null;

    async function subscribe() {
      try {
        const isAvailable = await Pedometer.isAvailableAsync();
        if (!active || !isAvailable) return;

        const permission = await Pedometer.requestPermissionsAsync();
        if (!active || !permission.granted) return;

        const now = new Date();
        try {
          const todaySteps = await Pedometer.getStepCountAsync(getTodayStartDate(now), now);
          baselineSteps.current = todaySteps.steps;
          updateDailySteps(todaySteps.steps);
        } catch (_) {
          baselineSteps.current = 0;
        }

        if (!active) return;
        subscription = Pedometer.watchStepCount(result => {
          updateDailySteps(baselineSteps.current + result.steps);
        });
      } catch (_) {}
    }

    subscribe();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, [updateDailySteps]);

  return null;
}
