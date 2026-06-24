import { z } from 'zod';

export type Locale = 'en' | 'zh';

export const QuizQuestionSchema = z.object({
  question: z.string(),
  answers: z.array(z.string()),
  correctAnswerIndex: z.number(),
});

export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type QuizData = { questions: QuizQuestion[] };

export type PoiType = 'general' | 'trailhead' | 'summit' | 'waterfall' | 'viewpoint' | 'temple';
export type TrailDifficulty = 'easy' | 'moderate' | 'hard' | 'expert';

export type TrailPoint = { lat: number; lng: number; elevation?: number };
export type TrailWaypoint = {
  id: string;
  name: string;
  position: { lat: number; lng: number };
  poiType: PoiType;
  elevation?: number;
};

export type Trail = {
  id: string;
  name: string;
  difficulty: TrailDifficulty;
  points: TrailPoint[];
  waypoints: TrailWaypoint[];
  totalDistanceKm: number;
  elevationGainM: number;
  walkedPoints: number[];
  walkedDistanceKm: number;
  completionPercent: number;
  importedAt: string;
};

export type PointOfInterest = {
  id: string;
  name: string;
  position: { lat: number; lng: number };
  areaDescription: string;
  discovered: boolean;
  county: string;
  district: string;
  previousQuestions?: string[];
  poiType?: PoiType;
  quizzable?: boolean;
  visitCount?: number;
  lastVisitedAt?: string;
};

export type LatLng = { lat: number; lng: number };
export type ActivityType = '步行' | '登山' | '腳踏車';

export type Trip = {
  id: string;
  name?: string;
  notes?: string;
  date: string;
  distance: number;
  path: LatLng[];
  startTime: string | null;
  endTime: string | null;
  county?: string;
  district?: string;
  elevationGainM?: number;
  trailId?: string;
  activityType?: ActivityType;
};

export type Settings = {
  fogOpacity: number;
  areaNotifications: boolean;
  dailyGoalKm: number;
  language: Locale;
};

export type CityPoints = { [cityName: string]: number };

export type CurrentArea = {
  city: string;
  district: string;
  village?: string;
  fullAddress: string;
  county: string;
};

export type GameSaveData = {
  version: number;
  pois: PointOfInterest[];
  trips: Trip[];
  trails: Trail[];
  cityPoints: CityPoints;
  settings: Settings;
  completedTrailIds: string[];
  exploredDistricts: string[];
  taskXpTotal: number;
  dailyTaskRecord?: DailyTaskRecord;
  lastUpdated: string;
};

// Daily task types (new feature)
export type TaskType =
  | 'walk_steps'
  | 'walk_distance'
  | 'discover_poi'
  | 'complete_quiz'
  | 'open_app'
  | 'complete_trail'
  | 'explore_district';

export type TaskDifficulty = 'easy' | 'normal' | 'hard';

export type DailyTask = {
  id: string;
  type: TaskType;
  difficulty: TaskDifficulty;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  completed: boolean;
  xpReward: number;
};

export type DailyTaskRecord = {
  date: string; // YYYY-MM-DD
  tasks: DailyTask[];
  allCompleted: boolean;
  xpEarned: number;
};

// AI Schemas
export const GenerateLocationIntroInputSchema = z.object({
  locationName: z.string(),
});
export type GenerateLocationIntroInput = z.infer<typeof GenerateLocationIntroInputSchema>;

export const GenerateLocationIntroOutputSchema = z.object({
  introduction: z.string(),
  audioDataUri: z.string().nullable(),
});
export type GenerateLocationIntroOutput = z.infer<typeof GenerateLocationIntroOutputSchema>;

export const GenerateAreaQuizInputSchema = z.object({
  areaDescription: z.string(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  previousQuestions: z.array(z.string()).optional(),
});
export type GenerateAreaQuizInput = z.infer<typeof GenerateAreaQuizInputSchema>;

export const GenerateAreaQuizOutputSchema = z.object({
  quiz: z.array(QuizQuestionSchema),
});
export type GenerateAreaQuizOutput = z.infer<typeof GenerateAreaQuizOutputSchema>;

export const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type Message = z.infer<typeof MessageSchema>;

export const ChatbotInputSchema = z.object({
  locationName: z.string(),
  query: z.string(),
  history: z.array(MessageSchema),
  photoDataUri: z.string().optional(),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

export const ChatbotResponseSchema = z.object({
  response: z.string(),
});
export type ChatbotResponse = z.infer<typeof ChatbotResponseSchema>;

export const GenerateRestaurantDescriptionInputSchema = z.object({
  restaurantName: z.string(),
  restaurantAddress: z.string(),
});
export type GenerateRestaurantDescriptionInput = z.infer<typeof GenerateRestaurantDescriptionInputSchema>;

export const GenerateRestaurantDescriptionOutputSchema = z.object({
  description: z.string(),
});
export type GenerateRestaurantDescriptionOutput = z.infer<typeof GenerateRestaurantDescriptionOutputSchema>;

export const GenerateAttractionInfoInputSchema = z.object({
  attractionName: z.string(),
  attractionAddress: z.string(),
});
export type GenerateAttractionInfoInput = z.infer<typeof GenerateAttractionInfoInputSchema>;

export const GenerateAttractionInfoOutputSchema = z.object({
  introduction: z.string(),
  quiz: z.array(QuizQuestionSchema),
  audioDataUri: z.string().nullable(),
});
export type GenerateAttractionInfoOutput = z.infer<typeof GenerateAttractionInfoOutputSchema>;
