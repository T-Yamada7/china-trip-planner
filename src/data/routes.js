// 都市間の移動データ（HANDOFF の移動表をグラフ化）。
// mode: 'rail'(高鉄) | 'flight'(飛行機) | 'bus'(長距離バス)
// hours: 概算移動時間, cost: [最小, 最大] 1人あたり円
// hardship: 移動の大変さ重み（小さいほど楽）。高鉄 < 飛行機 < バス
// 無向グラフとして扱う（A→B と B→A は同コスト）。

import { CITIES } from './cities.js'

// color: 地図のルート線・凡例で使う移動方法ごとの色（マーカーのエリア色とは別軸）。
export const MODE_INFO = {
  rail: { label: '高鉄', emoji: '🚄', hardship: 1, color: '#2E8B57' },
  flight: { label: '飛行機', emoji: '✈️', hardship: 2, color: '#2E6FB5' },
  bus: { label: '長距離バス', emoji: '🚌', hardship: 3, color: '#C77D2E' },
}

// HANDOFF に明記された区間。
const EDGES = [
  { a: 'shanghai', b: 'nanjing', mode: 'rail', hours: 1.5, cost: [500, 800] },
  { a: 'shanghai', b: 'beijing', mode: 'rail', hours: 4.5, cost: [2500, 3500] },
  { a: 'nanjing', b: 'chongqing', mode: 'flight', hours: 2, cost: [3000, 6000], note: '高鉄は約9時間で非推奨' },
  { a: 'chongqing', b: 'xian', mode: 'rail', hours: 3.75, cost: [1500, 2500] },
  { a: 'chongqing', b: 'chengdu', mode: 'rail', hours: 1.5, cost: [800, 1200] },
  { a: 'xian', b: 'beijing', mode: 'rail', hours: 4.75, cost: [2500, 3500] },
  { a: 'shanghai', b: 'xian', mode: 'rail', hours: 5.5, cost: [3000, 4000] },
]

// 隣接リストを構築（無向）。
const ADJ = {}
for (const e of EDGES) {
  ;(ADJ[e.a] ||= {})[e.b] = e
  ;(ADJ[e.b] ||= {})[e.a] = e
}

// 桂林・張家界、および未定義区間のためのフライト概算。
// 都市の地理座標（緯度経度）から距離を出してコストを推定する。
// 座標は cities.js の coord を正規ソースとして導出（二重管理を避ける）。
const COORDS = Object.fromEntries(CITIES.map((c) => [c.id, c.coord]))

function haversineKm(a, b) {
  const [la1, lo1] = COORDS[a]
  const [la2, lo2] = COORDS[b]
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLa = toRad(la2 - la1)
  const dLo = toRad(lo2 - lo1)
  const s =
    Math.sin(dLa / 2) ** 2 +
    Math.cos(toRad(la1)) * Math.cos(toRad(la2)) * Math.sin(dLo / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

// フライトフォールバックの概算区間を生成。
function estimateFlight(a, b) {
  const km = haversineKm(a, b)
  // 飛行時間: 巡航 ~750km/h + 離着陸の固定 1.2h
  const hours = Math.round((km / 750 + 1.2) * 4) / 4
  // 費用: 距離ベースのざっくり概算（国内線）
  const base = 2500 + km * 2.2
  const lo = Math.round((base * 0.8) / 100) * 100
  const hi = Math.round((base * 1.4) / 100) * 100
  return { a, b, mode: 'flight', hours, cost: [lo, hi], estimated: true }
}

// 2都市間の移動情報を返す。直接エッジが無ければフライト概算。
export function getLeg(fromId, toId) {
  const direct = ADJ[fromId]?.[toId]
  if (direct) {
    return {
      from: fromId,
      to: toId,
      mode: direct.mode,
      hours: direct.hours,
      cost: direct.cost,
      note: direct.note,
      estimated: false,
      hardship: MODE_INFO[direct.mode].hardship,
    }
  }
  const f = estimateFlight(fromId, toId)
  return {
    from: fromId,
    to: toId,
    mode: f.mode,
    hours: f.hours,
    cost: f.cost,
    note: '直行データが無いため飛行機での概算',
    estimated: true,
    hardship: MODE_INFO[f.mode].hardship,
  }
}

// 移動の総合的な近さ（小さいほど近い）。順序決定の貪欲法で使う。
// 時間 + 大変さペナルティ。
export function legWeight(fromId, toId) {
  const leg = getLeg(fromId, toId)
  return leg.hours + leg.hardship * 1.5
}

export { EDGES }
