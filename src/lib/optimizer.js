// ルート最適化（決定論的アルゴリズム）。
// 上海を起点に固定し、地理的な近さで訪問順を決め、7日制約で
// 「全員ルート」と「ホスト単独延長プラン」に振り分ける。

import { getCity } from '../data/cities.js'
import { getLeg, legWeight, MODE_INFO } from '../data/routes.js'

const START = 'shanghai'

// 区間費用レンジの中央値。
function legMidCost(leg) {
  return Math.round((leg.cost[0] + leg.cost[1]) / 2)
}

// 都市の採用泊数（日数を詰めるため最小泊数を使う）。
function cityNights(id) {
  const c = getCity(id)
  return c?.recommendedNights?.[0] ?? 1
}

// 貪欲法（最近傍）で訪問順を決め、2-opt 風の局所改善を加える。
function orderCities(ids) {
  const pool = ids.filter((id) => id !== START)
  const order = [START]
  let current = START
  const remaining = new Set(pool)
  while (remaining.size > 0) {
    let best = null
    let bestW = Infinity
    for (const id of remaining) {
      const w = legWeight(current, id)
      if (w < bestW) {
        bestW = w
        best = id
      }
    }
    order.push(best)
    remaining.delete(best)
    current = best
  }
  return improve(order)
}

// 総移動コストを下げる 2-opt（起点 START は固定）。
function totalWeight(order) {
  let sum = 0
  for (let i = 0; i < order.length - 1; i++) {
    sum += legWeight(order[i], order[i + 1])
  }
  return sum
}

function improve(order) {
  if (order.length < 4) return order
  let best = order.slice()
  let bestW = totalWeight(best)
  let improved = true
  let guard = 0
  while (improved && guard < 50) {
    improved = false
    guard++
    // i は 1 以上（START を固定）。
    for (let i = 1; i < best.length - 1; i++) {
      for (let k = i + 1; k < best.length; k++) {
        const candidate = best
          .slice(0, i)
          .concat(best.slice(i, k + 1).reverse(), best.slice(k + 1))
        const w = totalWeight(candidate)
        if (w < bestW - 1e-9) {
          best = candidate
          bestW = w
          improved = true
        }
      }
    }
  }
  return best
}

// 連続都市から区間（移動）配列を作る。
function buildLegs(orderedIds) {
  const legs = []
  for (let i = 0; i < orderedIds.length - 1; i++) {
    const leg = getLeg(orderedIds[i], orderedIds[i + 1])
    legs.push({
      ...leg,
      modeLabel: MODE_INFO[leg.mode].label,
      modeEmoji: MODE_INFO[leg.mode].emoji,
      midCost: legMidCost(leg),
    })
  }
  return legs
}

/**
 * @param {object} opts
 * @param {string[]} opts.selectedIds  選択された都市ID（重複なし）
 * @param {Record<string, number>} [opts.counts]  都市ごとの選択人数（表示用）
 * @param {number} [opts.sharedDays=7]  全員の最大滞在日数
 * @param {number} [opts.hostExtraDays=3]  ホストの追加日数
 */
export function optimizeRoute({ selectedIds, counts = {}, sharedDays = 7, hostExtraDays = 3 }) {
  // 上海は必ず含める（合流地点・起点）。
  const ids = Array.from(new Set([START, ...selectedIds]))
  const ordered = orderCities(ids)

  // 日数モデル: 旅行日数 ≈ 総泊数 + 1。
  const maxSharedNights = Math.max(1, sharedDays - 1)

  const sharedCities = []
  const overflow = []
  let nights = 0
  for (const id of ordered) {
    const n = cityNights(id)
    if (id === START || nights + n <= maxSharedNights) {
      sharedCities.push({ id, nights: n })
      nights += n
    } else {
      overflow.push(id)
    }
  }

  // ホスト延長: 友人帰国後の追加行程。hostExtraDays の泊数まで詰める。
  const hostCities = []
  const unplaced = []
  let hostNights = 0
  for (const id of overflow) {
    const n = cityNights(id)
    if (hostNights + n <= hostExtraDays) {
      hostCities.push({ id, nights: n })
      hostNights += n
    } else {
      unplaced.push(id)
    }
  }

  const sharedIds = sharedCities.map((c) => c.id)
  const sharedLegs = buildLegs(sharedIds)

  // ホスト延長の起点は全員ルートの最終都市。
  const hostStartFrom = sharedIds[sharedIds.length - 1]
  const hostLegIds = hostCities.length ? [hostStartFrom, ...hostCities.map((c) => c.id)] : []
  const hostLegs = buildLegs(hostLegIds)

  const sharedTransport = sharedLegs.reduce((s, l) => s + l.midCost, 0)
  const hostTransport = hostLegs.reduce((s, l) => s + l.midCost, 0)

  const sharedTotalNights = sharedCities.reduce((s, c) => s + c.nights, 0)
  const hostTotalNights = hostCities.reduce((s, c) => s + c.nights, 0)

  const score = scoreRoute({
    selectedIds: ids,
    sharedIds,
    hostIds: hostCities.map((c) => c.id),
    unplaced,
    legs: [...sharedLegs, ...hostLegs],
  })

  return {
    orderedIds: ordered,
    counts,
    shared: {
      cities: sharedCities,
      legs: sharedLegs,
      nights: sharedTotalNights,
      days: sharedTotalNights + 1,
      transportCost: sharedTransport,
    },
    hostExtended: {
      cities: hostCities,
      legs: hostLegs,
      startFrom: hostStartFrom,
      nights: hostTotalNights,
      days: hostTotalNights, // 友人帰国後の追加日数
      transportCost: hostTransport,
    },
    unplaced,
    score,
  }
}

// 総合スコア（0〜100）。網羅率・移動効率・移動の楽さ・7日整合性。
function scoreRoute({ selectedIds, sharedIds, hostIds, unplaced, legs }) {
  const placed = sharedIds.length + hostIds.length
  const coverage = selectedIds.length ? placed / selectedIds.length : 1

  // 移動効率: 平均区間時間が短いほど高い（6h を 0 点の目安）。
  const avgHours = legs.length ? legs.reduce((s, l) => s + l.hours, 0) / legs.length : 0
  const efficiency = Math.max(0, 1 - avgHours / 6)

  // 移動の楽さ: 高鉄が多いほど高い。hardship 平均（1=楽, 3=大変）を反転。
  const avgHardship = legs.length ? legs.reduce((s, l) => s + l.hardship, 0) / legs.length : 1
  const comfort = Math.max(0, 1 - (avgHardship - 1) / 2)

  // 7日整合性: 全員ルートに収まらなかった都市が少ないほど高い。
  const fit = selectedIds.length ? sharedIds.length / Math.min(selectedIds.length, sharedIds.length + unplaced.length + hostIds.length) : 1

  const weighted =
    coverage * 0.4 + efficiency * 0.25 + comfort * 0.2 + fit * 0.15
  return {
    total: Math.round(weighted * 100),
    coverage: Math.round(coverage * 100),
    efficiency: Math.round(efficiency * 100),
    comfort: Math.round(comfort * 100),
    fit: Math.round(fit * 100),
  }
}

// メンバー選択（{memberId: Set/array of cityIds}）から集計。
export function aggregateSelections(members) {
  const counts = {}
  for (const m of members) {
    for (const id of m.cities || []) {
      counts[id] = (counts[id] || 0) + 1
    }
  }
  // 選択頻度が高い順（同数は元の都市順を保つ安定ソートを利用）。
  const selectedIds = Object.keys(counts).sort((a, b) => counts[b] - counts[a])
  return { selectedIds, counts }
}
