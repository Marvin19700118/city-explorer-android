import {
  ChatbotInput,
  ChatbotResponse,
  GenerateAreaQuizInput,
  GenerateAreaQuizOutput,
  GenerateAreaQuizOutputSchema,
  GenerateAttractionInfoInput,
  GenerateAttractionInfoOutput,
  GenerateAttractionInfoOutputSchema,
  GenerateLocationIntroInput,
  GenerateLocationIntroOutput,
  GenerateRestaurantDescriptionInput,
  GenerateRestaurantDescriptionOutput,
  QuizQuestionSchema,
} from '../lib/types';
import { z } from 'zod';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL = 'gemini-2.5-flash';

type GeminiContent = {
  role: 'user' | 'model';
  parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }>;
};

async function callGemini(params: {
  system: string;
  contents: GeminiContent[];
  schema?: z.ZodTypeAny;
}): Promise<string> {
  const body: any = {
    system_instruction: { parts: [{ text: params.system }] },
    contents: params.contents,
    generationConfig: {
      temperature: 0.9,
      maxOutputTokens: 2048,
    },
  };

  if (params.schema) {
    body.generationConfig.responseMimeType = 'application/json';
  }

  const res = await fetch(
    `${BASE_URL}/${MODEL}:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

function parseJson<T>(text: string, schema: z.ZodType<T>): T {
  // Strip markdown code fences if present
  const clean = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const parsed = JSON.parse(clean);
  return schema.parse(parsed);
}

// ─── Location Introduction ────────────────────────────────────────────────────

export async function generateLocationIntro(
  input: GenerateLocationIntroInput
): Promise<GenerateLocationIntroOutput> {
  const text = await callGemini({
    system: `你是一個風趣幽默、知識淵博的在地導遊 AI，名叫「城市探索助手」。
根據使用者提供的地區，產生一段引人入勝的介紹，包含歷史、文化、美食、景點或有趣的小知識。
保持簡潔有力，大約在 100-150 字之間。請用繁體中文回答。`,
    contents: [
      { role: 'user', parts: [{ text: `地區：${input.locationName}` }] },
    ],
  });

  return { introduction: text, audioDataUri: null };
}

// ─── Area Quiz ────────────────────────────────────────────────────────────────

export async function generateAreaQuiz(
  input: GenerateAreaQuizInput
): Promise<GenerateAreaQuizOutput> {
  let prompt = `地區描述: ${input.areaDescription}\n\n`;
  if (input.previousQuestions?.length) {
    prompt += `請避免產生與以下已問過問題重複或主題相似的題目:\n- ${input.previousQuestions.join('\n- ')}\n\n`;
  }
  prompt += `請以 JSON 格式回傳，格式為 { "quiz": [ { "question": "...", "answers": ["A","B","C","D"], "correctAnswerIndex": 0 }, ... ] }`;

  const text = await callGemini({
    system: `你是 AI 測驗產生器。根據地區描述，產生包含 3 個問題的選擇題測驗。
每個問題應有 4 個可能答案，與該地區的歷史、文化或地標相關。請用繁體中文。`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    schema: GenerateAreaQuizOutputSchema,
  });

  const result = parseJson(text, GenerateAreaQuizOutputSchema);
  result.quiz = result.quiz.slice(0, 3);
  return result;
}

// ─── Chatbot ──────────────────────────────────────────────────────────────────

export async function getChatbotResponse(
  input: ChatbotInput
): Promise<ChatbotResponse> {
  const historyContents: GeminiContent[] = input.history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }],
  }));

  const userParts: GeminiContent['parts'] = [];
  userParts.push({
    text: `對話紀錄結束。使用者最新問題：${input.query}`,
  });
  if (input.photoDataUri) {
    const [header, data] = input.photoDataUri.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] ?? 'image/jpeg';
    userParts.push({ inlineData: { mimeType, data } });
  }

  const text = await callGemini({
    system: `你是一個風趣幽默、知識淵博的在地導遊 AI，名叫「城市探索助手」。
根據使用者所在的行政區「${input.locationName}」，以輕鬆引人入勝的方式回答問題。
可介紹歷史、文化、美食、景點、小知識或拍照建議。
若使用者上傳照片，請詳細分析照片內容及背景。
回答簡潔，約 50-100 字，圖片分析可較詳細。請用繁體中文。`,
    contents: [
      ...historyContents,
      { role: 'user', parts: userParts },
    ],
  });

  return { response: text || '抱歉，我好像有點詞窮了，可以再問一次嗎？' };
}

// ─── Attraction Info ──────────────────────────────────────────────────────────

const AttractionOutputSchema = z.object({
  introduction: z.string(),
  quiz: z.array(QuizQuestionSchema),
});

export async function generateAttractionInfo(
  input: GenerateAttractionInfoInput
): Promise<GenerateAttractionInfoOutput> {
  const prompt = `景點名稱：「${input.attractionName}」
地址：「${input.attractionAddress}」

請完成兩件事並以 JSON 格式回傳：
1. introduction：約 100-150 字的生動簡介，包含歷史、文化、特色或有趣小知識，文筆要像部落客。
2. quiz：3 個選擇題，每題有 4 個答案。
格式：{ "introduction": "...", "quiz": [{ "question": "...", "answers": [...], "correctAnswerIndex": 0 }] }`;

  const text = await callGemini({
    system: `你是一位風趣幽默、知識淵博的在地導遊 AI。請用繁體中文。`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    schema: AttractionOutputSchema,
  });

  const result = parseJson(text, AttractionOutputSchema);
  return { ...result, audioDataUri: null };
}

// ─── Restaurant Description ────────────────────────────────────────────────────

export async function generateRestaurantDescription(
  input: GenerateRestaurantDescriptionInput
): Promise<GenerateRestaurantDescriptionOutput> {
  const text = await callGemini({
    system: `你是美食部落客 AI，擅長用簡短吸睛的文字介紹餐廳。請用繁體中文，約 50-70 字。`,
    contents: [
      {
        role: 'user',
        parts: [{
          text: `餐廳名稱：「${input.restaurantName}」\n地址：「${input.restaurantAddress}」\n請寫一段吸引人的簡短介紹。`,
        }],
      },
    ],
  });

  return { description: text };
}
