export interface Place {
  id: string;
  name: string;
  city: string;
  category: 'temple' | 'landmark' | 'museum' | 'park' | 'market' | 'beach' | 'historic';
  address: string;
  lat: number;
  lng: number;
  mapsUrl: string;
}

export const PLACE_CATEGORIES: Record<Place['category'], string> = {
  temple: '⛩️ 廟宇',
  landmark: '🏙️ 地標',
  museum: '🏛️ 博物館',
  park: '🌿 公園',
  market: '🛒 市集',
  beach: '🏖️ 海岸',
  historic: '🏯 古蹟',
};

export const PLACE_CITIES = ['全部','臺北市','新北市','基隆市','桃園市','新竹市','新竹縣','臺中市','彰化縣','南投縣','嘉義市','嘉義縣','臺南市','高雄市','屏東縣','宜蘭縣','花蓮縣','臺東縣','澎湖縣'];

export const PLACES: Place[] = [
  // 臺北市
  { id: 'p001', name: '國立故宮博物院', city: '臺北市', category: 'museum', address: '臺北市士林區至善路二段221號', lat: 25.1025, lng: 121.5485, mapsUrl: 'https://maps.app.goo.gl/故宮博物院' },
  { id: 'p002', name: '台北101', city: '臺北市', category: 'landmark', address: '臺北市信義區信義路五段7號', lat: 25.0336, lng: 121.5647, mapsUrl: 'https://maps.app.goo.gl/台北101' },
  { id: 'p003', name: '中正紀念堂', city: '臺北市', category: 'historic', address: '臺北市中正區中山南路21號', lat: 25.0354, lng: 121.5198, mapsUrl: 'https://maps.app.goo.gl/中正紀念堂' },
  { id: 'p004', name: '龍山寺', city: '臺北市', category: 'temple', address: '臺北市萬華區廣州街211號', lat: 25.0373, lng: 121.4999, mapsUrl: 'https://maps.app.goo.gl/龍山寺' },
  { id: 'p005', name: '西門町', city: '臺北市', category: 'market', address: '臺北市萬華區西門町', lat: 25.0424, lng: 121.5077, mapsUrl: 'https://maps.app.goo.gl/西門町' },
  { id: 'p006', name: '象山步道', city: '臺北市', category: 'park', address: '臺北市信義區信義路五段150巷', lat: 25.0268, lng: 121.5743, mapsUrl: 'https://maps.app.goo.gl/象山' },
  { id: 'p007', name: '士林夜市', city: '臺北市', category: 'market', address: '臺北市士林區大南路101號', lat: 25.0878, lng: 121.5241, mapsUrl: 'https://maps.app.goo.gl/士林夜市' },
  { id: 'p008', name: '陽明山國家公園', city: '臺北市', category: 'park', address: '臺北市士林區格致路101號', lat: 25.1518, lng: 121.5521, mapsUrl: 'https://maps.app.goo.gl/陽明山' },
  { id: 'p009', name: '大稻埕碼頭', city: '臺北市', category: 'historic', address: '臺北市大同區延平北路一段', lat: 25.0617, lng: 121.5083, mapsUrl: 'https://maps.app.goo.gl/大稻埕' },
  { id: 'p010', name: '北投溫泉博物館', city: '臺北市', category: 'museum', address: '臺北市北投區中山路2號', lat: 25.1373, lng: 121.5067, mapsUrl: 'https://maps.app.goo.gl/北投溫泉博物館' },

  // 新北市
  { id: 'p011', name: '九份老街', city: '新北市', category: 'historic', address: '新北市瑞芳區九份老街', lat: 25.1093, lng: 121.8444, mapsUrl: 'https://maps.app.goo.gl/九份老街' },
  { id: 'p012', name: '平溪老街', city: '新北市', category: 'historic', address: '新北市平溪區平溪街', lat: 25.0226, lng: 121.7389, mapsUrl: 'https://maps.app.goo.gl/平溪老街' },
  { id: 'p013', name: '淡水老街', city: '新北市', category: 'historic', address: '新北市淡水區中正路', lat: 25.1700, lng: 121.4417, mapsUrl: 'https://maps.app.goo.gl/淡水老街' },
  { id: 'p014', name: '烏來瀑布', city: '新北市', category: 'park', address: '新北市烏來區烏來瀑布', lat: 24.8741, lng: 121.5517, mapsUrl: 'https://maps.app.goo.gl/烏來瀑布' },
  { id: 'p015', name: '野柳地質公園', city: '新北市', category: 'park', address: '新北市萬里區野柳里港東路167-1號', lat: 25.2063, lng: 121.6892, mapsUrl: 'https://maps.app.goo.gl/野柳' },
  { id: 'p016', name: '金瓜石黃金博物館', city: '新北市', category: 'museum', address: '新北市瑞芳區金瓜石金光路8號', lat: 25.1086, lng: 121.8611, mapsUrl: 'https://maps.app.goo.gl/黃金博物館' },

  // 基隆市
  { id: 'p017', name: '廟口夜市', city: '基隆市', category: 'market', address: '基隆市仁愛區忠一路', lat: 25.1286, lng: 121.7425, mapsUrl: 'https://maps.app.goo.gl/基隆廟口' },
  { id: 'p018', name: '正濱漁港', city: '基隆市', category: 'landmark', address: '基隆市中正區正濱路', lat: 25.1435, lng: 121.7784, mapsUrl: 'https://maps.app.goo.gl/正濱漁港' },
  { id: 'p019', name: '和平島地質公園', city: '基隆市', category: 'park', address: '基隆市中正區平一路360號', lat: 25.1560, lng: 121.7783, mapsUrl: 'https://maps.app.goo.gl/和平島' },

  // 桃園市
  { id: 'p020', name: '慈湖陵寢', city: '桃園市', category: 'historic', address: '桃園市大溪區復興路一段', lat: 24.9267, lng: 121.2884, mapsUrl: 'https://maps.app.goo.gl/慈湖' },
  { id: 'p021', name: '石門水庫', city: '桃園市', category: 'landmark', address: '桃園市龍潭區石門里', lat: 24.8074, lng: 121.2455, mapsUrl: 'https://maps.app.goo.gl/石門水庫' },
  { id: 'p022', name: '大溪老街', city: '桃園市', category: 'historic', address: '桃園市大溪區和平路', lat: 24.8837, lng: 121.2836, mapsUrl: 'https://maps.app.goo.gl/大溪老街' },

  // 新竹市
  { id: 'p023', name: '新竹城隍廟', city: '新竹市', category: 'temple', address: '新竹市北區中山路75號', lat: 24.8028, lng: 120.9713, mapsUrl: 'https://maps.app.goo.gl/新竹城隍廟' },
  { id: 'p024', name: '新竹玻璃工藝博物館', city: '新竹市', category: 'museum', address: '新竹市東區東大路一段2號', lat: 24.8013, lng: 120.9716, mapsUrl: 'https://maps.app.goo.gl/玻璃博物館' },

  // 新竹縣
  { id: 'p025', name: '內灣老街', city: '新竹縣', category: 'historic', address: '新竹縣橫山鄉內灣村', lat: 24.6869, lng: 121.1570, mapsUrl: 'https://maps.app.goo.gl/內灣老街' },
  { id: 'p026', name: '北埔老街', city: '新竹縣', category: 'historic', address: '新竹縣北埔鄉北埔村', lat: 24.6977, lng: 121.0555, mapsUrl: 'https://maps.app.goo.gl/北埔老街' },

  // 臺中市
  { id: 'p027', name: '彩虹眷村', city: '臺中市', category: 'landmark', address: '臺中市南屯區春安路56巷', lat: 24.1259, lng: 120.6435, mapsUrl: 'https://maps.app.goo.gl/彩虹眷村' },
  { id: 'p028', name: '宮原眼科', city: '臺中市', category: 'landmark', address: '臺中市中區中山路20號', lat: 24.1418, lng: 120.6821, mapsUrl: 'https://maps.app.goo.gl/宮原眼科' },
  { id: 'p029', name: '台中國家歌劇院', city: '臺中市', category: 'landmark', address: '臺中市西屯區惠來路二段101號', lat: 24.1634, lng: 120.6451, mapsUrl: 'https://maps.app.goo.gl/台中歌劇院' },
  { id: 'p030', name: '逢甲夜市', city: '臺中市', category: 'market', address: '臺中市西屯區文華路', lat: 24.1793, lng: 120.6439, mapsUrl: 'https://maps.app.goo.gl/逢甲夜市' },
  { id: 'p031', name: '日月潭', city: '臺中市', category: 'park', address: '南投縣魚池鄉中山路599號', lat: 23.8615, lng: 120.9170, mapsUrl: 'https://maps.app.goo.gl/日月潭' },
  { id: 'p032', name: '台中孔廟', city: '臺中市', category: 'temple', address: '臺中市北區雙十路二段30號', lat: 24.1581, lng: 120.6803, mapsUrl: 'https://maps.app.goo.gl/台中孔廟' },

  // 彰化縣
  { id: 'p033', name: '彰化八卦山大佛', city: '彰化縣', category: 'temple', address: '彰化市卦山路23號', lat: 24.0712, lng: 120.5507, mapsUrl: 'https://maps.app.goo.gl/八卦山大佛' },
  { id: 'p034', name: '鹿港老街', city: '彰化縣', category: 'historic', address: '彰化縣鹿港鎮中山路', lat: 24.0591, lng: 120.4361, mapsUrl: 'https://maps.app.goo.gl/鹿港老街' },
  { id: 'p035', name: '鹿港龍山寺', city: '彰化縣', category: 'temple', address: '彰化縣鹿港鎮金門街81號', lat: 24.0550, lng: 120.4317, mapsUrl: 'https://maps.app.goo.gl/鹿港龍山寺' },

  // 南投縣
  { id: 'p036', name: '清境農場', city: '南投縣', category: 'park', address: '南投縣仁愛鄉大同村仁和路170號', lat: 24.0561, lng: 121.1668, mapsUrl: 'https://maps.app.goo.gl/清境農場' },
  { id: 'p037', name: '溪頭森林遊樂區', city: '南投縣', category: 'park', address: '南投縣鹿谷鄉内湖村興大路一號', lat: 23.6740, lng: 120.7998, mapsUrl: 'https://maps.app.goo.gl/溪頭' },

  // 嘉義市
  { id: 'p038', name: '嘉義城隍廟', city: '嘉義市', category: 'temple', address: '嘉義市東區吳鳳北路168號', lat: 23.4801, lng: 120.4505, mapsUrl: 'https://maps.app.goo.gl/嘉義城隍廟' },
  { id: 'p039', name: '嘉義文化路夜市', city: '嘉義市', category: 'market', address: '嘉義市西區文化路', lat: 23.4812, lng: 120.4499, mapsUrl: 'https://maps.app.goo.gl/文化路夜市' },

  // 嘉義縣
  { id: 'p040', name: '阿里山國家風景區', city: '嘉義縣', category: 'park', address: '嘉義縣阿里山鄉中正村', lat: 23.5132, lng: 120.8034, mapsUrl: 'https://maps.app.goo.gl/阿里山' },

  // 臺南市
  { id: 'p041', name: '赤崁樓', city: '臺南市', category: 'historic', address: '臺南市中西區民族路二段212號', lat: 22.9981, lng: 120.2014, mapsUrl: 'https://maps.app.goo.gl/赤崁樓' },
  { id: 'p042', name: '安平古堡', city: '臺南市', category: 'historic', address: '臺南市安平區國勝路82號', lat: 23.0004, lng: 120.1614, mapsUrl: 'https://maps.app.goo.gl/安平古堡' },
  { id: 'p043', name: '億載金城', city: '臺南市', category: 'historic', address: '臺南市安平區光州路3號', lat: 22.9921, lng: 120.1556, mapsUrl: 'https://maps.app.goo.gl/億載金城' },
  { id: 'p044', name: '台南孔廟', city: '臺南市', category: 'temple', address: '臺南市中西區南門路2號', lat: 22.9958, lng: 120.2046, mapsUrl: 'https://maps.app.goo.gl/台南孔廟' },
  { id: 'p045', name: '花園夜市', city: '臺南市', category: 'market', address: '臺南市北區海安路三段533號', lat: 23.0228, lng: 120.2120, mapsUrl: 'https://maps.app.goo.gl/花園夜市' },

  // 高雄市
  { id: 'p046', name: '駁二藝術特區', city: '高雄市', category: 'landmark', address: '高雄市鹽埕區大勇路1號', lat: 22.6245, lng: 120.2834, mapsUrl: 'https://maps.app.goo.gl/駁二' },
  { id: 'p047', name: '蓮池潭', city: '高雄市', category: 'park', address: '高雄市左營區蓮潭路', lat: 22.6894, lng: 120.2982, mapsUrl: 'https://maps.app.goo.gl/蓮池潭' },
  { id: 'p048', name: '旗津老街', city: '高雄市', category: 'historic', address: '高雄市旗津區廟前路', lat: 22.6139, lng: 120.2676, mapsUrl: 'https://maps.app.goo.gl/旗津' },
  { id: 'p049', name: '六合夜市', city: '高雄市', category: 'market', address: '高雄市新興區六合二路', lat: 22.6317, lng: 120.3025, mapsUrl: 'https://maps.app.goo.gl/六合夜市' },
  { id: 'p050', name: '佛光山', city: '高雄市', category: 'temple', address: '高雄市大樹區興田里興田路153號', lat: 22.7470, lng: 120.4540, mapsUrl: 'https://maps.app.goo.gl/佛光山' },

  // 屏東縣
  { id: 'p051', name: '墾丁國家公園', city: '屏東縣', category: 'park', address: '屏東縣恆春鎮墾丁路596號', lat: 21.9497, lng: 120.8083, mapsUrl: 'https://maps.app.goo.gl/墾丁' },
  { id: 'p052', name: '琉球鄉小琉球', city: '屏東縣', category: 'beach', address: '屏東縣琉球鄉', lat: 22.3444, lng: 120.3767, mapsUrl: 'https://maps.app.goo.gl/小琉球' },

  // 宜蘭縣
  { id: 'p053', name: '羅東夜市', city: '宜蘭縣', category: 'market', address: '宜蘭縣羅東鎮公正路', lat: 24.6767, lng: 121.7711, mapsUrl: 'https://maps.app.goo.gl/羅東夜市' },
  { id: 'p054', name: '冬山河親水公園', city: '宜蘭縣', category: 'park', address: '宜蘭縣五結鄉協和路223號', lat: 24.6616, lng: 121.8004, mapsUrl: 'https://maps.app.goo.gl/冬山河' },
  { id: 'p055', name: '頭城老街', city: '宜蘭縣', category: 'historic', address: '宜蘭縣頭城鎮和平街', lat: 24.8469, lng: 121.8219, mapsUrl: 'https://maps.app.goo.gl/頭城老街' },

  // 花蓮縣
  { id: 'p056', name: '太魯閣國家公園', city: '花蓮縣', category: 'park', address: '花蓮縣秀林鄉富世村富世291號', lat: 24.1600, lng: 121.6165, mapsUrl: 'https://maps.app.goo.gl/太魯閣' },
  { id: 'p057', name: '七星潭', city: '花蓮縣', category: 'beach', address: '花蓮縣新城鄉七星街', lat: 24.0452, lng: 121.6335, mapsUrl: 'https://maps.app.goo.gl/七星潭' },
  { id: 'p058', name: '花蓮東大門夜市', city: '花蓮縣', category: 'market', address: '花蓮市中華路581號', lat: 23.9778, lng: 121.6133, mapsUrl: 'https://maps.app.goo.gl/東大門夜市' },

  // 臺東縣
  { id: 'p059', name: '知本溫泉', city: '臺東縣', category: 'park', address: '臺東縣卑南鄉溫泉村', lat: 22.7023, lng: 121.0568, mapsUrl: 'https://maps.app.goo.gl/知本溫泉' },
  { id: 'p060', name: '三仙台', city: '臺東縣', category: 'beach', address: '臺東縣成功鎮三仙里', lat: 23.1202, lng: 121.3916, mapsUrl: 'https://maps.app.goo.gl/三仙台' },

  // 澎湖縣
  { id: 'p061', name: '澎湖天后宮', city: '澎湖縣', category: 'temple', address: '澎湖縣馬公市中正路1號', lat: 23.5665, lng: 119.5700, mapsUrl: 'https://maps.app.goo.gl/澎湖天后宮' },
  { id: 'p062', name: '澎湖跨海大橋', city: '澎湖縣', category: 'landmark', address: '澎湖縣白沙鄉', lat: 23.6401, lng: 119.5616, mapsUrl: 'https://maps.app.goo.gl/跨海大橋' },
];
