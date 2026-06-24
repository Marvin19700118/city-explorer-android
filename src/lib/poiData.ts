import { LatLng, PointOfInterest } from './types';

export type NearbyPoi = {
  poi: PointOfInterest;
  distanceKm: number;
};

export const DISCOVERY_RADIUS_KM = 0.15;
export const NEARBY_POI_RADIUS_KM = 5;

export const SEED_POIS: PointOfInterest[] = [
  {
    id: 'poi_tpe_101',
    name: '台北 101',
    position: { lat: 25.033964, lng: 121.564468 },
    areaDescription: '台北信義區地標，融合商辦、觀景台與購物中心，是認識台北天際線的第一站。',
    discovered: false,
    county: '臺北市',
    district: '信義區',
    poiType: 'viewpoint',
    quizzable: true,
  },
  {
    id: 'poi_tpe_sun_yat_sen',
    name: '國父紀念館',
    position: { lat: 25.040077, lng: 121.560245 },
    areaDescription: '大片草地、展演空間與儀隊交接，是信義區很適合散步停留的文化地點。',
    discovered: false,
    county: '臺北市',
    district: '信義區',
    poiType: 'general',
    quizzable: true,
  },
  {
    id: 'poi_tpe_xiangshan',
    name: '象山親山步道口',
    position: { lat: 25.027056, lng: 121.570044 },
    areaDescription: '短程但視野精彩的親山步道，可俯瞰台北 101 與信義計畫區。',
    discovered: false,
    county: '臺北市',
    district: '信義區',
    poiType: 'trailhead',
    quizzable: true,
  },
  {
    id: 'poi_tpe_cksmh',
    name: '中正紀念堂',
    position: { lat: 25.034611, lng: 121.521778 },
    areaDescription: '台北重要紀念建築與大型廣場，周邊有國家戲劇院、音樂廳與園區步道。',
    discovered: false,
    county: '臺北市',
    district: '中正區',
    poiType: 'general',
    quizzable: true,
  },
  {
    id: 'poi_tpe_longshan',
    name: '艋舺龍山寺',
    position: { lat: 25.037162, lng: 121.499900 },
    areaDescription: '萬華代表性信仰中心，周邊街區保留許多老台北生活紋理。',
    discovered: false,
    county: '臺北市',
    district: '萬華區',
    poiType: 'temple',
    quizzable: true,
  },
  {
    id: 'poi_tpe_huashan',
    name: '華山 1914 文化創意產業園區',
    position: { lat: 25.044155, lng: 121.529399 },
    areaDescription: '由舊酒廠轉型的文創園區，常有展覽、市集、表演與品牌活動。',
    discovered: false,
    county: '臺北市',
    district: '中正區',
    poiType: 'general',
    quizzable: true,
  },
  {
    id: 'poi_tpe_dadaocheng',
    name: '大稻埕碼頭',
    position: { lat: 25.056689, lng: 121.507689 },
    areaDescription: '淡水河畔的老城河岸，可串連迪化街、霞海城隍廟與夕陽散步路線。',
    discovered: false,
    county: '臺北市',
    district: '大同區',
    poiType: 'viewpoint',
    quizzable: true,
  },
  {
    id: 'poi_ntpc_tamsui_fort',
    name: '淡水紅毛城',
    position: { lat: 25.175421, lng: 121.432912 },
    areaDescription: '淡水知名歷史古蹟，見證北台灣港口、外國領事與殖民時期故事。',
    discovered: false,
    county: '新北市',
    district: '淡水區',
    poiType: 'general',
    quizzable: true,
  },
  {
    id: 'poi_ntpc_jiufen',
    name: '九份老街',
    position: { lat: 25.109917, lng: 121.844504 },
    areaDescription: '山城老街、茶樓與礦業記憶交織，是東北角最具代表性的散步景點。',
    discovered: false,
    county: '新北市',
    district: '瑞芳區',
    poiType: 'viewpoint',
    quizzable: true,
  },
  {
    id: 'poi_ntpc_shifen_waterfall',
    name: '十分瀑布',
    position: { lat: 25.049321, lng: 121.787126 },
    areaDescription: '平溪線代表瀑布景觀，水量豐沛時氣勢壯觀，周邊可串連鐵道聚落。',
    discovered: false,
    county: '新北市',
    district: '平溪區',
    poiType: 'waterfall',
    quizzable: true,
  },
  {
    id: 'poi_ntpc_yehliu',
    name: '野柳地質公園',
    position: { lat: 25.207047, lng: 121.690548 },
    areaDescription: '以海蝕地形與女王頭聞名的北海岸地質景觀。',
    discovered: false,
    county: '新北市',
    district: '萬里區',
    poiType: 'viewpoint',
    quizzable: true,
  },
  {
    id: 'poi_nantou_sunmoonlake',
    name: '日月潭水社碼頭',
    position: { lat: 23.864413, lng: 120.911957 },
    areaDescription: '日月潭主要遊客入口之一，湖岸步道、遊船與自行車路線都很便利。',
    discovered: false,
    county: '南投縣',
    district: '魚池鄉',
    poiType: 'viewpoint',
    quizzable: true,
  },
  {
    id: 'poi_chiayi_alishan',
    name: '阿里山森林遊樂區',
    position: { lat: 23.508946, lng: 120.801595 },
    areaDescription: '巨木群、森林鐵路、雲海與日出，是台灣山林旅行的經典目的地。',
    discovered: false,
    county: '嘉義縣',
    district: '阿里山鄉',
    poiType: 'trailhead',
    quizzable: true,
  },
  {
    id: 'poi_hualien_taroko',
    name: '太魯閣國家公園遊客中心',
    position: { lat: 24.161580, lng: 121.623275 },
    areaDescription: '通往峽谷步道與立霧溪地景的起點，可了解太魯閣地質與族群文化。',
    discovered: false,
    county: '花蓮縣',
    district: '秀林鄉',
    poiType: 'trailhead',
    quizzable: true,
  },
  {
    id: 'poi_tainan_chihkan',
    name: '赤崁樓',
    position: { lat: 22.997322, lng: 120.202019 },
    areaDescription: '台南重要古蹟，串起荷治時期、明鄭與府城歷史。',
    discovered: false,
    county: '臺南市',
    district: '中西區',
    poiType: 'general',
    quizzable: true,
  },
  {
    id: 'poi_kaohsiung_lotuspond',
    name: '蓮池潭龍虎塔',
    position: { lat: 22.688603, lng: 120.296867 },
    areaDescription: '高雄左營代表景觀，湖畔廟宇、塔樓與步道適合慢慢探索。',
    discovered: false,
    county: '高雄市',
    district: '左營區',
    poiType: 'temple',
    quizzable: true,
  },
];

export function calcDistanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
    Math.cos((b.lat * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export function getNearbyPois(center: LatLng, radiusKm = NEARBY_POI_RADIUS_KM): NearbyPoi[] {
  return SEED_POIS
    .map(poi => ({
      poi,
      distanceKm: calcDistanceKm(center, poi.position),
    }))
    .filter(item => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
