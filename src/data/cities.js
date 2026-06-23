// 都市データ。観光地・グルメ・移動しやすさ・予算感・推奨泊数・友達情報など。
// budget: 1=¥, 2=¥¥, 3=¥¥¥（体感の物価／滞在コスト感）
// ease: 移動・観光のしやすさ ★1〜5
// recommendedNights: [最小, 推奨] の泊数レンジ
// coord: [緯度, 経度]（地図プロット用。chinaGeo.js の project() と routes.js の距離計算で共用）

export const AREAS = {
  east: { label: '東部', color: '#2E7D9A', bg: '#E3F1F5' },
  north: { label: '北部', color: '#9B0E22', bg: '#FBE6E9' },
  central: { label: '中部', color: '#B5651D', bg: '#F6EADB' },
  west: { label: '西部', color: '#7A4FB5', bg: '#EFE7F7' },
  south: { label: '南部', color: '#2E8B57', bg: '#E2F2E8' },
  southCentral: { label: '中南部', color: '#C77D2E', bg: '#F8EBDB' },
}

export const CITIES = [
  {
    id: 'shanghai',
    name: '上海',
    area: 'east',
    coord: [31.23, 121.47],
    catch: '復旦大学・ホンくんと合流',
    image: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/The_Bund_2.jpg',
    mustInclude: true,
    ease: 5,
    budget: 3,
    recommendedNights: [2, 3],
    spots: [
      { icon: '🌃', name: '外灘（バンド）' },
      { icon: '🏙️', name: '陸家嘴の摩天楼' },
      { icon: '🎓', name: '復旦大学' },
      { icon: '🏯', name: '豫園' },
    ],
    foods: [
      { emoji: '🥟', name: '小籠包' },
      { emoji: '🦀', name: '上海蟹' },
      { emoji: '🍜', name: '生煎包' },
    ],
    friendTips: ['ホンくん（復旦大学・留学中）と合流できる', '全行程の起点。みんなここから出発'],
  },
  {
    id: 'nanjing',
    name: '南京',
    area: 'east',
    coord: [32.06, 118.8],
    catch: '歴史と文化の古都',
    image: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Sun_Yat-sen_Mausoleum_-_54400198691.jpg',
    ease: 4,
    budget: 2,
    recommendedNights: [1, 2],
    spots: [
      { icon: '🏛️', name: '中山陵' },
      { icon: '🧱', name: '明城壁' },
      { icon: '🌊', name: '秦淮河' },
      { icon: '🕯️', name: '南京大虐殺記念館', optional: true, sensitive: true },
    ],
    foods: [
      { emoji: '🦆', name: '塩水鴨（鴨料理）' },
      { emoji: '🍲', name: '鴨血粉絲湯' },
    ],
    friendTips: ['上海から高鉄で約1.5時間と近い', '記念館はセンシティブな歴史の場。訪問は任意'],
  },
  {
    id: 'beijing',
    name: '北京',
    area: 'north',
    coord: [39.9, 116.4],
    catch: '紫禁城・万里の長城・毛沢東',
    image: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/The_Forbidden_City_-_View_from_Coal_Hill.jpg',
    ease: 4,
    budget: 3,
    recommendedNights: [2, 3],
    spots: [
      { icon: '🏯', name: '紫禁城（故宮）' },
      { icon: '🧱', name: '万里の長城' },
      { icon: '🚩', name: '天安門広場' },
      { icon: '⛩️', name: '天壇' },
    ],
    foods: [
      { emoji: '🦆', name: '北京ダック' },
      { emoji: '🍢', name: '羊肉串' },
      { emoji: '🫓', name: '炸醤麺' },
    ],
    friendTips: ['パスポートの警察検問が多め。常に携帯を', '人気スポットは事前予約必須（特に故宮）'],
  },
  {
    id: 'xian',
    name: '西安',
    area: 'central',
    coord: [34.27, 108.95],
    catch: '兵馬俑・シルクロードの起点',
    image: 'https://upload.wikimedia.org/wikipedia/commons/8/88/51714-Terracota-Army.jpg',
    ease: 4,
    budget: 2,
    recommendedNights: [1, 2],
    spots: [
      { icon: '🗿', name: '兵馬俑' },
      { icon: '🧱', name: '西安城壁（サイクリング）' },
      { icon: '🕌', name: 'イスラム街（回民街）' },
      { icon: '🛕', name: '大雁塔' },
    ],
    foods: [
      { emoji: '🍜', name: 'ビャンビャン麺' },
      { emoji: '🥖', name: '肉夾饃（中華バーガー）' },
      { emoji: '🍲', name: '羊肉泡馍' },
    ],
    friendTips: ['回民街の食べ歩きが楽しい', '城壁の上を自転車で一周できる'],
  },
  {
    id: 'chongqing',
    name: '重慶',
    area: 'west',
    coord: [29.56, 106.55],
    catch: 'カオスな3D都市・火鍋の聖地',
    image: 'https://upload.wikimedia.org/wikipedia/commons/6/64/202308_Hongya_Cave_at_night_from_Qiansimen_Bridge.jpg',
    ease: 3,
    budget: 2,
    recommendedNights: [1, 2],
    spots: [
      { icon: '🌆', name: '洪崖洞（千と千尋の世界）' },
      { icon: '🚇', name: 'ビルを貫くモノレール（李子坝）' },
      { icon: '🌉', name: '長江索道（ロープウェイ）' },
    ],
    foods: [
      { emoji: '🌶️', name: '重慶火鍋' },
      { emoji: '🍜', name: '小面' },
    ],
    friendTips: ['立体迷路のような3D都市。地図アプリの高さに注意', '激辛。微辣（ウェイラー）で注文を'],
  },
  {
    id: 'chengdu',
    name: '成都',
    area: 'west',
    coord: [30.57, 104.07],
    catch: 'パンダ・激辛四川料理',
    image: 'https://upload.wikimedia.org/wikipedia/commons/0/0f/Grosser_Panda.JPG',
    ease: 4,
    budget: 2,
    recommendedNights: [1, 2],
    spots: [
      { icon: '🐼', name: '成都パンダ繁殖研究基地' },
      { icon: '🍵', name: '人民公園の茶館' },
      { icon: '🏮', name: '寛窄巷子' },
    ],
    foods: [
      { emoji: '🌶️', name: '麻婆豆腐' },
      { emoji: '🍢', name: '串串香' },
      { emoji: '🍲', name: '担々麺' },
    ],
    friendTips: ['パンダ基地は朝イチが活動的でおすすめ', '重慶から高鉄1.5時間でセット訪問しやすい'],
  },
  {
    id: 'guilin',
    name: '桂林',
    area: 'south',
    coord: [25.27, 110.29],
    catch: 'カルスト地形の絶景',
    image: 'https://upload.wikimedia.org/wikipedia/commons/c/c3/87318-Li-River.jpg',
    ease: 2,
    budget: 2,
    recommendedNights: [2, 3],
    spots: [
      { icon: '⛰️', name: '漓江下り' },
      { icon: '🌾', name: '龍脊棚田' },
      { icon: '🚲', name: '陽朔（ヤンシュオ）サイクリング' },
    ],
    foods: [
      { emoji: '🍜', name: '桂林米粉' },
      { emoji: '🐟', name: '啤酒魚（ビール魚）' },
    ],
    friendTips: ['各地へは飛行機が現実的。やや行きづらい', '漓江下りは天気で景色が大きく変わる'],
  },
  {
    id: 'zhangjiajie',
    name: '張家界',
    area: 'southCentral',
    coord: [29.12, 110.48],
    catch: 'アバターの山・絶景アクティビティ',
    image: 'https://upload.wikimedia.org/wikipedia/commons/7/77/1_tianzishan_wulingyuan_zhangjiajie_2012.jpg',
    ease: 2,
    budget: 2,
    recommendedNights: [2, 3],
    spots: [
      { icon: '🏔️', name: '武陵源（アバターの浮遊山）' },
      { icon: '🌉', name: 'ガラスの吊り橋' },
      { icon: '🛗', name: '百龍エレベーター' },
    ],
    foods: [
      { emoji: '🥓', name: '臘肉（湖南の燻製肉）' },
      { emoji: '🌶️', name: '湖南料理' },
    ],
    friendTips: ['各地へは飛行機 or 長距離高鉄。アクセスに時間がかかる', '園内は広大。歩く距離が長いので体力に余裕を'],
  },
]

export const CITY_BY_ID = Object.fromEntries(CITIES.map((c) => [c.id, c]))

export function getCity(id) {
  return CITY_BY_ID[id]
}

// 写真は Wikimedia Commons（CC ライセンス）。
export const IMAGE_CREDIT = '写真: Wikimedia Commons（各 CC ライセンス）'

// Wikimedia の原寸 URL を、指定幅にリサイズして配信する公式ホットリンク
// エンドポイント（Special:FilePath?width=）に変換する。帯域を抑えられる。
export function thumb(url, width = 800) {
  if (!url) return url
  const file = url.split('/').pop()
  if (!file) return url
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=${width}`
}
