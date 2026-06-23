import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: '城市探索通知',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyMorningNotification(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  // 每天早上 08:00 推播
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🗺️ 今日任務已更新！',
      body: '新的城市探索任務等著你，快去看看吧！',
      data: { screen: 'Achievements' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour: 8,
      minute: 0,
      repeats: true,
    },
  });

  // 每天晚上 20:00 提醒（若未完成）
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⏰ 今日任務提醒',
      body: '今天的任務還沒完成，趁現在出去走走！',
      data: { screen: 'Achievements' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour: 20,
      minute: 0,
      repeats: true,
    },
  });
}

export async function sendTaskCompletedNotification(taskTitle: string, xp: number): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🎉 任務完成！',
      body: `「${taskTitle}」完成！獲得 ${xp} XP`,
      data: { screen: 'Achievements' },
    },
    trigger: null, // 立即發送
  });
}

export async function sendAllTasksCompletedNotification(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🏆 今日任務全部完成！',
      body: '太棒了！你完成了今天所有的探索任務！',
      data: { screen: 'Achievements' },
    },
    trigger: null,
  });
}

export async function sendStreakNotification(streakCount: number): Promise<void> {
  let message = '';
  if (streakCount === 7) message = '🔥 連續探索 7 天！你是真正的城市探索者！';
  else if (streakCount === 30) message = '👑 連續 30 天！傳說等級達成！';
  else if (streakCount % 10 === 0) message = `🎯 連續探索 ${streakCount} 天！繼續保持！`;
  else return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌟 連續打卡里程碑！',
      body: message,
      data: { screen: 'Achievements' },
    },
    trigger: null,
  });
}

export async function sendNearbyPoiNotification(count: number, district: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📍 附近有未探索景點！',
      body: `${district} 附近還有 ${count} 個景點等你發現`,
      data: { screen: 'Map' },
    },
    trigger: null,
  });
}
