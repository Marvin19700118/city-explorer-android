export interface FoodSpot {
  id: string;
  name: string;
  city: string;
  type: 'nightmarket' | 'restaurant' | 'street' | 'cafe' | 'dessert';
  specialty: string;
  address: string;
  lat: number;
  lng: number;
  mapsUrl: string;
}

export const FOOD_TYPES: Record<FoodSpot['type'], string> = {
  nightmarket: '🌙 夜市',
  restaurant: '🍽️ 餐廳',
  street: '🥢 小吃街',
  cafe: '☕ 咖啡',
  dessert: '🍡 甜點',
};

export const FOOD_CITIES = ['全部','臺北市','新北市','基隆市','桃園市','新竹市','新竹縣','臺中市','彰化縣','嘉義市','臺南市','高雄市','屏東縣','宜蘭縣','花蓮縣','臺東縣','澎湖縣'];

export const FOOD_SPOTS: FoodSpot[] = [
  // 臺北市
  { id: 'f001', name: '士林夜市', city: '臺北市', type: 'nightmarket', specialty: '大雞排、蚵仔煎、豪大大雞排', address: '臺北市士林區大南路101號', lat: 25.0878, lng: 121.5241, mapsUrl: 'https://maps.app.goo.gl/士林夜市' },
  { id: 'f002', name: '寧夏夜市', city: '臺北市', type: 'nightmarket', specialty: '台灣傳統小吃、潤餅、蚵仔麵線', address: '臺北市大同區寧夏路', lat: 25.0553, lng: 121.5143, mapsUrl: 'https://maps.app.goo.gl/寧夏夜市' },
  { id: 'f003', name: '饒河夜市', city: '臺北市', type: 'nightmarket', specialty: '藥燉排骨、胡椒餅、大腸包小腸', address: '臺北市松山區饒河街', lat: 25.0503, lng: 121.5777, mapsUrl: 'https://maps.app.goo.gl/饒河夜市' },
  { id: 'f004', name: '南機場夜市', city: '臺北市', type: 'nightmarket', specialty: '臭豆腐、豬血糕、在地銅板美食', address: '臺北市中正區中華路二段', lat: 25.0263, lng: 121.5071, mapsUrl: 'https://maps.app.goo.gl/南機場夜市' },
  { id: 'f005', name: '永康街美食街', city: '臺北市', type: 'street', specialty: '鼎泰豐、芒果冰、各式異國料理', address: '臺北市大安區永康街', lat: 25.0326, lng: 121.5296, mapsUrl: 'https://maps.app.goo.gl/永康街' },
  { id: 'f006', name: '公館夜市', city: '臺北市', type: 'nightmarket', specialty: '蔥抓餅、地瓜球、台大周邊小吃', address: '臺北市中正區羅斯福路四段', lat: 25.0143, lng: 121.5333, mapsUrl: 'https://maps.app.goo.gl/公館夜市' },
  { id: 'f007', name: '師大夜市', city: '臺北市', type: 'nightmarket', specialty: '滷味、雞排、年輕人最愛的小吃', address: '臺北市大安區師大路', lat: 25.0256, lng: 121.5289, mapsUrl: 'https://maps.app.goo.gl/師大夜市' },

  // 新北市
  { id: 'f008', name: '板橋湳雅夜市', city: '新北市', type: 'nightmarket', specialty: '豬腳飯、臭豆腐、炸物小吃', address: '新北市板橋區南雅南路二段', lat: 25.0115, lng: 121.4655, mapsUrl: 'https://maps.app.goo.gl/湳雅夜市' },
  { id: 'f009', name: '新莊廟街夜市', city: '新北市', type: 'nightmarket', specialty: '豬血糕、大腸麵線、傳統古早味', address: '新北市新莊區新莊路', lat: 25.0367, lng: 121.4498, mapsUrl: 'https://maps.app.goo.gl/新莊廟街' },
  { id: 'f010', name: '九份芋圓', city: '新北市', type: 'dessert', specialty: '九份芋圓、番薯湯圓、手工甜品', address: '新北市瑞芳區基山街20號', lat: 25.1082, lng: 121.8449, mapsUrl: 'https://maps.app.goo.gl/九份芋圓' },

  // 基隆市
  { id: 'f011', name: '基隆廟口夜市', city: '基隆市', type: 'nightmarket', specialty: '鼎邊趖、天婦羅、基隆肉圓', address: '基隆市仁愛區忠一路', lat: 25.1286, lng: 121.7425, mapsUrl: 'https://maps.app.goo.gl/基隆廟口' },
  { id: 'f012', name: '基隆八斗子漁村', city: '基隆市', type: 'restaurant', specialty: '現撈海鮮、漁村料理、螃蟹', address: '基隆市中正區八斗街', lat: 25.1505, lng: 121.7814, mapsUrl: 'https://maps.app.goo.gl/八斗子' },

  // 桃園市
  { id: 'f013', name: '桃園觀光夜市', city: '桃園市', type: 'nightmarket', specialty: '客家菜包、紅豆餅、各式炸物', address: '桃園市桃園區復興路', lat: 24.9893, lng: 121.3101, mapsUrl: 'https://maps.app.goo.gl/桃園夜市' },
  { id: 'f014', name: '大溪老街豆腐', city: '桃園市', type: 'street', specialty: '大溪豆乾、豆腐小吃', address: '桃園市大溪區和平路', lat: 24.8837, lng: 121.2836, mapsUrl: 'https://maps.app.goo.gl/大溪豆腐' },

  // 新竹市
  { id: 'f015', name: '城隍廟小吃', city: '新竹市', type: 'street', specialty: '貢丸湯、米粉炒、新竹米粉', address: '新竹市北區中山路75號周邊', lat: 24.8028, lng: 120.9713, mapsUrl: 'https://maps.app.goo.gl/新竹城隍廟' },

  // 新竹縣
  { id: 'f016', name: '北埔擂茶', city: '新竹縣', type: 'cafe', specialty: '客家擂茶、柿餅、客家粄條', address: '新竹縣北埔鄉北埔村廟前路', lat: 24.6977, lng: 121.0555, mapsUrl: 'https://maps.app.goo.gl/北埔擂茶' },

  // 臺中市
  { id: 'f017', name: '逢甲夜市', city: '臺中市', type: 'nightmarket', specialty: '蛋包腸、雞蛋糕、台中特色創意小吃', address: '臺中市西屯區文華路', lat: 24.1793, lng: 120.6439, mapsUrl: 'https://maps.app.goo.gl/逢甲夜市' },
  { id: 'f018', name: '中華路夜市', city: '臺中市', type: 'nightmarket', specialty: '豬血糕、香腸、台中傳統小吃', address: '臺中市西區中華路一段', lat: 24.1432, lng: 120.6636, mapsUrl: 'https://maps.app.goo.gl/中華路夜市' },
  { id: 'f019', name: '忠孝路夜市', city: '臺中市', type: 'nightmarket', specialty: '台式鹹酥雞、珍珠奶茶、小吃', address: '臺中市東區忠孝路', lat: 24.1418, lng: 120.6946, mapsUrl: 'https://maps.app.goo.gl/忠孝路夜市' },
  { id: 'f020', name: '宮原眼科冰淇淋', city: '臺中市', type: 'dessert', specialty: '日式冰淇淋、限量甜點、台中名產', address: '臺中市中區中山路20號', lat: 24.1418, lng: 120.6821, mapsUrl: 'https://maps.app.goo.gl/宮原眼科' },
  { id: 'f021', name: '東海夜市', city: '臺中市', type: 'nightmarket', specialty: '大腸包小腸、鐵板燒、東海學生街', address: '臺中市龍井區新興路', lat: 24.1793, lng: 120.5983, mapsUrl: 'https://maps.app.goo.gl/東海夜市' },

  // 彰化縣
  { id: 'f022', name: '鹿港小吃街', city: '彰化縣', type: 'street', specialty: '蚵仔煎、蚵嗲、芋丸', address: '彰化縣鹿港鎮中山路', lat: 24.0591, lng: 120.4361, mapsUrl: 'https://maps.app.goo.gl/鹿港小吃' },

  // 嘉義市
  { id: 'f023', name: '文化路夜市', city: '嘉義市', type: 'nightmarket', specialty: '雞肉飯、方塊酥、嘉義火雞肉飯', address: '嘉義市西區文化路', lat: 23.4812, lng: 120.4499, mapsUrl: 'https://maps.app.goo.gl/文化路夜市' },
  { id: 'f024', name: '嘉義火雞肉飯', city: '嘉義市', type: 'restaurant', specialty: '嘉義名物火雞肉飯、切仔麵', address: '嘉義市東區中正路', lat: 23.4788, lng: 120.4526, mapsUrl: 'https://maps.app.goo.gl/嘉義火雞肉飯' },

  // 臺南市
  { id: 'f025', name: '花園夜市', city: '臺南市', type: 'nightmarket', specialty: '鹽水雞、燒烤、台南限定小吃', address: '臺南市北區海安路三段533號', lat: 23.0228, lng: 120.2120, mapsUrl: 'https://maps.app.goo.gl/花園夜市' },
  { id: 'f026', name: '大東夜市', city: '臺南市', type: 'nightmarket', specialty: '台南古早味、米糕、棺材板', address: '臺南市東區林森路一段', lat: 22.9943, lng: 120.2190, mapsUrl: 'https://maps.app.goo.gl/大東夜市' },
  { id: 'f027', name: '武廟肉圓', city: '臺南市', type: 'street', specialty: '台南肉圓、虱目魚、蝦捲', address: '臺南市中西區永福路二段229號', lat: 22.9970, lng: 120.2018, mapsUrl: 'https://maps.app.goo.gl/武廟肉圓' },
  { id: 'f028', name: '安平豆花', city: '臺南市', type: 'dessert', specialty: '古早味豆花、蝦餅、劍獅蝦餅', address: '臺南市安平區安平路612號', lat: 23.0022, lng: 120.1591, mapsUrl: 'https://maps.app.goo.gl/安平豆花' },

  // 高雄市
  { id: 'f029', name: '六合夜市', city: '高雄市', type: 'nightmarket', specialty: '木瓜牛奶、烤玉米、高雄海鮮', address: '高雄市新興區六合二路', lat: 22.6317, lng: 120.3025, mapsUrl: 'https://maps.app.goo.gl/六合夜市' },
  { id: 'f030', name: '瑞豐夜市', city: '高雄市', type: 'nightmarket', specialty: '高雄在地美食、炸物、台式點心', address: '高雄市左營區裕誠路', lat: 22.6833, lng: 120.3072, mapsUrl: 'https://maps.app.goo.gl/瑞豐夜市' },
  { id: 'f031', name: '旗津海鮮', city: '高雄市', type: 'restaurant', specialty: '現撈海鮮、烤小管、螃蟹', address: '高雄市旗津區廟前路', lat: 22.6139, lng: 120.2676, mapsUrl: 'https://maps.app.goo.gl/旗津海鮮' },
  { id: 'f032', name: '鹽埕埔夜市', city: '高雄市', type: 'nightmarket', specialty: '老字號攤販、水果攤、傳統小吃', address: '高雄市鹽埕區七賢三路', lat: 22.6258, lng: 120.2846, mapsUrl: 'https://maps.app.goo.gl/鹽埕埔' },

  // 屏東縣
  { id: 'f033', name: '東港鮪魚文化觀光季', city: '屏東縣', type: 'restaurant', specialty: '黑鮪魚生魚片、海鮮料理', address: '屏東縣東港鎮光復路一段', lat: 22.4656, lng: 120.4528, mapsUrl: 'https://maps.app.goo.gl/東港黑鮪魚' },
  { id: 'f034', name: '墾丁大街夜市', city: '屏東縣', type: 'nightmarket', specialty: '墾丁名物、烤玉米、椰子', address: '屏東縣恆春鎮墾丁路', lat: 21.9497, lng: 120.8083, mapsUrl: 'https://maps.app.goo.gl/墾丁夜市' },

  // 宜蘭縣
  { id: 'f035', name: '羅東夜市', city: '宜蘭縣', type: 'nightmarket', specialty: '三星蔥油餅、蔥餅、宜蘭特色小吃', address: '宜蘭縣羅東鎮公正路', lat: 24.6767, lng: 121.7711, mapsUrl: 'https://maps.app.goo.gl/羅東夜市' },
  { id: 'f036', name: '宜蘭傳藝中心小吃', city: '宜蘭縣', type: 'street', specialty: '牛舌餅、糕餅、傳統台灣點心', address: '宜蘭縣五結鄉五濱路二段201號', lat: 24.6570, lng: 121.8020, mapsUrl: 'https://maps.app.goo.gl/傳藝中心' },

  // 花蓮縣
  { id: 'f037', name: '花蓮東大門夜市', city: '花蓮縣', type: 'nightmarket', specialty: '原住民烤肉、花蓮薯、麻糬', address: '花蓮市中華路581號', lat: 23.9778, lng: 121.6133, mapsUrl: 'https://maps.app.goo.gl/東大門夜市' },
  { id: 'f038', name: '花蓮麻糬', city: '花蓮縣', type: 'dessert', specialty: '花蓮名產麻糬、鳳梨酥、手工點心', address: '花蓮市中正路', lat: 23.9821, lng: 121.6068, mapsUrl: 'https://maps.app.goo.gl/花蓮麻糬' },

  // 臺東縣
  { id: 'f039', name: '台東觀光夜市', city: '臺東縣', type: 'nightmarket', specialty: '旗魚黑輪、糯米腸、台東特色', address: '臺東市正氣路', lat: 22.7592, lng: 121.1435, mapsUrl: 'https://maps.app.goo.gl/台東夜市' },

  // 澎湖縣
  { id: 'f040', name: '澎湖海鮮市場', city: '澎湖縣', type: 'restaurant', specialty: '小管麵線、九孔、新鮮海鮮', address: '澎湖縣馬公市漁港路', lat: 23.5665, lng: 119.5700, mapsUrl: 'https://maps.app.goo.gl/澎湖海鮮' },
];
