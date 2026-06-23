// 予算計算。カテゴリ別（移動・宿泊・食費・観光）に 3 モードで算出。
// すべて 1人あたりの円。航空券は別枠の目安。

export const MODES = {
  saver: { id: 'saver', label: '節約モード', emoji: '🪙', lodging: 2500, food: 2000, sightseeing: 1000, transportMul: 1.0 },
  normal: { id: 'normal', label: '普通モード', emoji: '🙂', lodging: 5000, food: 4000, sightseeing: 2500, transportMul: 1.0 },
  comfort: { id: 'comfort', label: '快適モード', emoji: '✨', lodging: 10000, food: 8000, sightseeing: 5000, transportMul: 1.2 },
}

export const CATEGORY_META = {
  transport: { label: '移動', emoji: '🚄', color: '#2E7D9A' },
  lodging: { label: '宿泊', emoji: '🏨', color: '#7A4FB5' },
  food: { label: '食費', emoji: '🍜', color: '#C8102E' },
  sightseeing: { label: '観光', emoji: '🎫', color: '#E8B84B' },
}

// 日本↔中国 往復航空券の目安（別枠・変動大）。
export const AIRFARE = { saver: 35000, normal: 55000, comfort: 90000 }

/**
 * @param {object} opts
 * @param {number} opts.nights  総泊数
 * @param {number} opts.transportCost  ルートの移動費（1人・中央値）
 * @param {keyof typeof MODES} opts.mode
 */
export function computeBudget({ nights, transportCost, mode }) {
  const m = MODES[mode] || MODES.normal
  const days = nights + 1
  const categories = {
    transport: Math.round(transportCost * m.transportMul),
    lodging: nights * m.lodging,
    food: days * m.food,
    sightseeing: days * m.sightseeing,
  }
  const total = Object.values(categories).reduce((s, v) => s + v, 0)
  return { categories, total, days, nights, airfare: AIRFARE[m.id] }
}

// 全員ルートの予算をまとめて返す（1人 / 友人4人合計 を呼び出し側で切替）。
export function summarizeBudget({ nights, transportCost, mode, people = 4 }) {
  const perPerson = computeBudget({ nights, transportCost, mode })
  const group = {
    categories: Object.fromEntries(
      Object.entries(perPerson.categories).map(([k, v]) => [k, v * people]),
    ),
    total: perPerson.total * people,
    airfare: perPerson.airfare * people,
  }
  return { perPerson, group, people }
}
