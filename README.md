# 🗺️ 城市探索器 City Explorer

> React Native + Expo iOS 應用，記錄你走過的每一條路，探索台灣各地的歷史與美食。

[![Build Status](https://img.shields.io/badge/CI-Codemagic-blue)](https://codemagic.io)
[![Platform](https://img.shields.io/badge/platform-iOS-lightgrey)](https://apps.apple.com)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2054-000020)](https://docs.expo.dev)

---

## 功能總覽

| 功能 | 說明 |
|------|------|
| 🗺️ **Pikmin 風格地圖** | 綠色草地底圖、白色道路、淡藍水域，走過的路線以綠色塗層持續覆蓋儲存 |
| 📍 **GPS 軌跡記錄** | 前景與背景持續記錄，退出 App 仍繼續追蹤 |
| 🔁 **軌跡回放** | 從紀錄頁點擊軌跡點，跳回地圖查看橘色路線回放 |
| ✨ **AI 在地介紹** | Gemini 2.5 Flash 生成地區歷史、人文、名人、美食介紹（字數不限，支援下拉） |
| 💬 **AI 聊天機器人** | 針對當前位置隨時提問，支援拍照上傳分析 |
| 🧠 **問答測驗** | 依當前地區自動產生在地知識選擇題 |
| 🍜 **附近美食** | Google Places API 即時搜尋 4 星以上餐廳，含距離、營業狀態 |
| 🔍 **景點搜尋** | 分類瀏覽（景點/餐廳/咖啡/博物館/公園）+ 關鍵字搜尋 |
| 🏔️ **步道管理** | 1600+ 條台灣步道，支援已完成勾選、已完成清單切換 |
| 🏆 **成就系統** | 探索里程、區域解鎖、步道完成等成就 |

---

## 技術架構

```
React Native + Expo SDK 54
├── 地圖        react-native-maps (Google Maps)
├── 定位        expo-location + expo-task-manager (背景 GPS)
├── AI          Google Gemini 2.5 Flash API
├── 地點搜尋    Google Places API (Nearby Search + Text Search)
├── 儲存        @react-native-async-storage/async-storage
├── 導航        @react-navigation/native (Tab + Stack)
└── CI/CD       Codemagic → TestFlight
```

### 專案結構

```
src/
├── screens/
│   ├── MapScreen.tsx          # 地圖主畫面、GPS 錄製、AI 介紹
│   ├── FoodScreen.tsx         # 附近美食 (Google Places)
│   ├── PlacesSearchScreen.tsx # 景點搜尋
│   ├── TrailsScreen.tsx       # 步道管理
│   ├── RecordsScreen.tsx      # 旅程紀錄 + 軌跡回放
│   ├── AchievementsScreen.tsx # 成就系統
│   └── SettingsScreen.tsx     # 設定、API 診斷
├── components/
│   ├── ChatbotModal.tsx       # AI 聊天機器人
│   └── AttractionInfoModal.tsx # 景點資訊 + 測驗
├── context/
│   ├── GameContext.tsx        # 全域狀態 (旅程/成就/步道)
│   └── I18nContext.tsx        # 多語系
├── ai/
│   └── gemini.ts              # Gemini API 封裝
└── lib/
    ├── apiKeys.ts             # API 金鑰統一讀取
    ├── backgroundLocation.ts  # 背景 GPS 任務
    ├── pikminMapStyle.ts      # Pikmin 風格地圖樣式 JSON
    ├── trailRoutes.ts         # 1600+ 步道資料
    ├── poiData.ts             # 景點 POI 資料
    └── types.ts               # TypeScript 型別定義
```

---

## 環境設定

### 必要 API 金鑰

在 Codemagic 的 `google_services` variable group 中設定：

| 變數 | 說明 |
|------|------|
| `GOOGLE_MAPS_API_KEY` | Google Maps SDK（iOS App 限制） |
| `GOOGLE_PLACES_API_KEY` | Places API HTTP 呼叫（**無限制**，不可用 iOS 限制的 key） |
| `GEMINI_API_KEY` | Google AI Studio Gemini API |

> ⚠️ `GOOGLE_PLACES_API_KEY` 必須使用**無 API 限制**的金鑰，否則 fetch() 呼叫會被 REQUEST_DENIED。

### 本地開發

```bash
# 安裝依賴
npm install

# 建立 .env（本地測試用）
cp .env.example .env
# 填入三個 API 金鑰

# 啟動 Expo
npx expo start
```

---

## CI/CD 部署流程

使用 Codemagic 自動化建置並上傳至 TestFlight。

```yaml
# codemagic.yaml 關鍵步驟
1. 寫入 .env（從 Codemagic group 變數展開）
2. rm -rf ios（確保乾淨 prebuild）
3. EXPO_PUBLIC_* 變數傳入 npx expo prebuild（bake 進 app.config.js extra）
4. xcode-project build-ipa
5. app-store-connect publish（TestFlight）
```

> **重要**：`codemagic.yaml` 的 `vars:` 區塊不展開 `$VAR_NAME`，API 金鑰只能在 `scripts:` 的 bash 環境中使用。

每次上傳前需手動遞增 `app.config.js` 的 `buildNumber`。

---

## API 金鑰注入原理

```
Codemagic group 變數
  → bash script 展開（$GEMINI_API_KEY）
  → EXPO_PUBLIC_* 環境變數傳入 expo prebuild
  → app.config.js 的 extra 欄位 bake 進 native
  → 執行時透過 Constants.expoConfig.extra 讀取
  → src/lib/apiKeys.ts 統一匯出
```

---

## 版本歷程

| Build | 主要更新 |
|-------|---------|
| 29 | 步道已完成 uncheck 回全部列表；地點/步道分類標籤不被遮擋 |
| 28 | 在地介紹 Modal 支援下拉、移除字數上限 |
| 27 | 導航按鈕改用座標開啟 Google Maps（修正 place_id 無法導航） |
| 26 | 紀錄卡片分類標籤佈局修正；移除地點分類廟宇/夜市/購物/住宿 |
| 25 | 背景 GPS 追蹤（expo-task-manager）；紀錄頁軌跡回放 |
| 24 | AI chatbot 建議問題（4 題自動生成）；在地介紹字數強化 |
| 23 | Pikmin 風格地圖；走過路線三層綠色覆蓋塗層 |
| 22 | 修正 API 金鑰注入（移除 vars: 的 $VAR 展開） |
| 20 | 附近美食改為 Google Places 即時資料（4 星過濾） |
| 15 | 新增獨立 Places API 金鑰（修正 iOS 限制導致 REQUEST_DENIED） |
| 10 | 初始版：地圖、錄製、AI 介紹、美食、步道、成就 |

---

## App 資訊

- **Bundle ID**: `com.cityexplorers.app`
- **Apple Team ID**: `562J883QRC`
- **最低 iOS 版本**: 15.1
- **TestFlight**: 內部測試，安裝後 90 天有效
