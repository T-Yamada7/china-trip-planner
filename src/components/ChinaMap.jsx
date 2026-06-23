import { VIEW_BOX, PROVINCE_PATHS, project } from '../data/chinaGeo.js'
import { CITIES, getCity, AREAS } from '../data/cities.js'
import { MODE_INFO } from '../data/routes.js'

// ラベルが隣の都市と重なりやすい都市は左寄せにする（既定は右寄せ）。
const LABEL_ANCHOR = { nanjing: 'end', chengdu: 'end' }

// 中国の省パスを背景に、都市マーカーと（任意で）ルート線を描く再利用 SVG。
// markers: 表示する都市id配列（既定: 全都市）。numbered 時は配列順に番号を振る。
// legs / hostLegs: 区間配列（optimizer の出力そのまま。from/to/mode を持つ）。
// hostLegs は破線で描き分ける。highlightId: 強調表示する都市（既定 上海）。
export default function ChinaMap({
  markers,
  legs = [],
  hostLegs = [],
  numbered = false,
  highlightId = 'shanghai',
  className = '',
}) {
  const ids = markers && markers.length ? markers : CITIES.map((c) => c.id)
  const orderOf = numbered ? Object.fromEntries(ids.map((id, i) => [id, i + 1])) : {}

  const lineFor = (leg, key, dashed) => {
    const a = getCity(leg.from)
    const b = getCity(leg.to)
    if (!a?.coord || !b?.coord) return null
    const [x1, y1] = project(a.coord)
    const [x2, y2] = project(b.coord)
    return (
      <line
        key={key}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={MODE_INFO[leg.mode]?.color || '#9CA3AF'}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeDasharray={dashed ? '9 7' : undefined}
        opacity={dashed ? 0.85 : 1}
      />
    )
  }

  // 凡例に出す移動方法（地図に実際に描かれたものだけ）。
  const usedModes = [...new Set([...legs, ...hostLegs].map((l) => l.mode))]

  // 支援技術向けの説明文（地図は視覚情報なので内容を要約する）。
  const cityNames = ids.map((id) => getCity(id)?.name).filter(Boolean)
  const modeNames = usedModes.map((m) => MODE_INFO[m]?.label).filter(Boolean)
  const description = legs.length
    ? `中国地図。${cityNames.join('→')}を巡るルート。移動手段: ${modeNames.join('・')}${hostLegs.length ? '。破線はホスト延長区間' : ''}`
    : `中国地図。${cityNames.length}都市の位置: ${cityNames.join('・')}`

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 card-shadow p-3 ${className}`}>
      <svg viewBox={`0 0 ${VIEW_BOX.w} ${VIEW_BOX.h}`} className="w-full h-auto" role="img" aria-label={description}>
        {/* 省の塗り（装飾） */}
        <g aria-hidden="true">
          {PROVINCE_PATHS.map((d, i) => (
            <path key={i} d={d} fill="#F3F4F6" stroke="#D1D5DB" strokeWidth={0.8} />
          ))}
        </g>

        {/* ルート線（マーカーの下） */}
        {legs.map((leg, i) => lineFor(leg, `leg-${i}`, false))}
        {hostLegs.map((leg, i) => lineFor(leg, `host-${i}`, true))}

        {/* 都市マーカー */}
        {ids.map((id) => {
          const c = getCity(id)
          if (!c?.coord) return null
          const [x, y] = project(c.coord)
          const color = AREAS[c.area]?.color || '#6B7280'
          const isHighlight = id === highlightId
          const anchor = LABEL_ANCHOR[id] || 'start'
          const labelDx = anchor === 'end' ? -11 : 11
          const num = orderOf[id]
          return (
            <g key={id}>
              {isHighlight && <circle cx={x} cy={y} r={11} fill="none" stroke="#E0A12B" strokeWidth={2.5} />}
              <circle cx={x} cy={y} r={7} fill={color} stroke="#fff" strokeWidth={2} />
              {num != null && (
                <text x={x} y={y} dy={3.5} textAnchor="middle" fontSize={9} fontWeight="700" fill="#fff">
                  {num}
                </text>
              )}
              {isHighlight && (
                <text x={x} y={y - 15} textAnchor="middle" fontSize={13}>
                  ★
                </text>
              )}
              <text
                x={x + labelDx}
                y={y}
                dy={4}
                textAnchor={anchor}
                fontSize={13}
                fontWeight="700"
                fill="#374151"
                stroke="#fff"
                strokeWidth={3}
                style={{ paintOrder: 'stroke' }}
              >
                {c.name}
              </text>
            </g>
          )
        })}
      </svg>

      {/* 凡例（移動方法の色） */}
      {(usedModes.length > 0 || hostLegs.length > 0) && (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pt-2 text-[11px] text-gray-600">
          {usedModes.map((m) => (
            <span key={m} className="inline-flex items-center gap-1.5">
              <span className="inline-block w-4 h-0.5 rounded" style={{ background: MODE_INFO[m]?.color }} />
              {MODE_INFO[m]?.emoji} {MODE_INFO[m]?.label}
            </span>
          ))}
          {hostLegs.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-4 h-0 border-t-2 border-dashed"
                style={{ borderColor: '#9CA3AF' }}
              />
              ホスト延長
            </span>
          )}
        </div>
      )}
    </div>
  )
}
