import { DailyTask, DailyTaskRecord, TaskType, TaskDifficulty } from './types';
import { getTodayString } from './dailyStats';

type TaskTemplate = {
  type: TaskType;
  difficulty: TaskDifficulty;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  targetValue: number;
  xpReward: number;
};

const TASK_TEMPLATES: TaskTemplate[] = [
  // Easy
  {
    type: 'open_app',
    difficulty: 'easy',
    titleZh: '打開 App',
    titleEn: 'Open the App',
    descZh: '今天打開城市探索器',
    descEn: 'Open City Explorer today',
    targetValue: 1,
    xpReward: 10,
  },
  {
    type: 'walk_steps',
    difficulty: 'easy',
    titleZh: '走路 2000 步',
    titleEn: 'Walk 2,000 Steps',
    descZh: '今天累積走 2000 步',
    descEn: 'Accumulate 2,000 steps today',
    targetValue: 2000,
    xpReward: 20,
  },
  {
    type: 'walk_distance',
    difficulty: 'easy',
    titleZh: '步行 1 公里',
    titleEn: 'Walk 1 km',
    descZh: '今天步行超過 1 公里',
    descEn: 'Walk more than 1 km today',
    targetValue: 1,
    xpReward: 20,
  },
  // Normal
  {
    type: 'discover_poi',
    difficulty: 'normal',
    titleZh: '發現新景點',
    titleEn: 'Discover a New Place',
    descZh: '探索 1 個你從未去過的景點',
    descEn: 'Explore 1 place you have never been to',
    targetValue: 1,
    xpReward: 50,
  },
  {
    type: 'complete_quiz',
    difficulty: 'normal',
    titleZh: '完成一次問答',
    titleEn: 'Complete a Quiz',
    descZh: '在任一景點完成 AI 問答挑戰',
    descEn: 'Complete an AI quiz at any location',
    targetValue: 1,
    xpReward: 40,
  },
  {
    type: 'walk_steps',
    difficulty: 'normal',
    titleZh: '走路 5000 步',
    titleEn: 'Walk 5,000 Steps',
    descZh: '今天累積走 5000 步',
    descEn: 'Accumulate 5,000 steps today',
    targetValue: 5000,
    xpReward: 50,
  },
  {
    type: 'walk_distance',
    difficulty: 'normal',
    titleZh: '步行 3 公里',
    titleEn: 'Walk 3 km',
    descZh: '今天步行超過 3 公里',
    descEn: 'Walk more than 3 km today',
    targetValue: 3,
    xpReward: 50,
  },
  // Hard
  {
    type: 'complete_trail',
    difficulty: 'hard',
    titleZh: '完成一條步道',
    titleEn: 'Complete a Trail',
    descZh: '完整走完任何一條步道',
    descEn: 'Complete any trail from start to finish',
    targetValue: 1,
    xpReward: 100,
  },
  {
    type: 'explore_district',
    difficulty: 'hard',
    titleZh: '探索新行政區',
    titleEn: 'Explore a New District',
    descZh: '前往一個你從未造訪的行政區',
    descEn: 'Visit a district you have never explored',
    targetValue: 1,
    xpReward: 80,
  },
  {
    type: 'walk_steps',
    difficulty: 'hard',
    titleZh: '走路 10000 步',
    titleEn: 'Walk 10,000 Steps',
    descZh: '今天累積走 10000 步',
    descEn: 'Accumulate 10,000 steps today',
    targetValue: 10000,
    xpReward: 80,
  },
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function templateToTask(template: TaskTemplate, index: number, date = getTodayString()): DailyTask {
  return {
    id: `task_${date}_${index}`,
    type: template.type,
    difficulty: template.difficulty,
    title: template.titleZh,
    description: template.descZh,
    targetValue: template.targetValue,
    currentValue: 0,
    completed: false,
    xpReward: template.xpReward,
  };
}

export function generateDailyTasks(date = getTodayString()): DailyTask[] {
  const easy = TASK_TEMPLATES.filter(t => t.difficulty === 'easy');
  const normal = TASK_TEMPLATES.filter(t => t.difficulty === 'normal');
  const hard = TASK_TEMPLATES.filter(t => t.difficulty === 'hard');

  return [
    templateToTask(pickRandom(easy), 0, date),
    templateToTask(pickRandom(normal), 1, date),
    templateToTask(pickRandom(hard), 2, date),
  ];
}

export function createTodayRecord(date = getTodayString()): DailyTaskRecord {
  return {
    date,
    tasks: generateDailyTasks(date),
    allCompleted: false,
    xpEarned: 0,
  };
}

export function updateTaskProgress(
  record: DailyTaskRecord,
  taskType: TaskType,
  newValue: number
): DailyTaskRecord {
  const updatedTasks = record.tasks.map(task => {
    if (task.type !== taskType || task.completed) return task;
    const currentValue = Math.max(task.currentValue, newValue);
    const completed = currentValue >= task.targetValue;
    return { ...task, currentValue, completed };
  });

  const allCompleted = updatedTasks.every(t => t.completed);
  const xpEarned = updatedTasks
    .filter(t => t.completed)
    .reduce((sum, t) => sum + t.xpReward, 0);

  return { ...record, tasks: updatedTasks, allCompleted, xpEarned };
}

export function getTaskTitle(task: DailyTask, locale: 'zh' | 'en'): string {
  const template = TASK_TEMPLATES.find(t => t.type === task.type && t.difficulty === task.difficulty);
  if (!template) return task.title;
  return locale === 'zh' ? template.titleZh : template.titleEn;
}

export function getTaskDesc(task: DailyTask, locale: 'zh' | 'en'): string {
  const template = TASK_TEMPLATES.find(t => t.type === task.type && t.difficulty === task.difficulty);
  if (!template) return task.description;
  return locale === 'zh' ? template.descZh : template.descEn;
}
