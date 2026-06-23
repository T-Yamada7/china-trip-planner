import { useState } from 'react'
import { getCity, AREAS } from '../data/cities.js'
import ChinaMap from './ChinaMap.jsx'

function ScoreBar({ label, value }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] text-gray-500">
        <span>{label}</span>
        <span className="font-bold">{value}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-china-gold rounded-full" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function CityStop({ id, nights, dayFrom }) {
  const c = getCity(id)
  const area = AREAS[c.area]
  const dayTo = dayFrom + nights - 1
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <span className="w-3 h-3 rounded-full mt-1.5" style={{ background: area.color }} />
        <span className="flex-1 w-0.5 bg-gray-200 my-1" />
      </div>
      <div className="flex-1 pb-4">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-gray-400">
            Day {dayFrom}{nights > 1 ? `–${dayTo}` : ''}
          </span>
          <h4 className="font-black text-china-ink">{c.name}</h4>
          <span className="text-xs text-gray-400">{nights}泊</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full text-white" style={{ background: area.color }}>{area.label}</span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">{c.catch}</p>
        <div className="flex flex-wrap gap-1 mt-1.5">
          {c.spots.slice(0, 3).map((s) => (
            <span key={s.name} className="text-[11px] text-gray-600 bg-gray-50 rounded px-1.5 py-0.5">{s.icon} {s.name}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

function LegRow({ leg }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <span className="w-3 h-3" />
      </div>
      <div className="flex-1 -mt-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">
          {leg.modeEmoji} {leg.modeLabel} 約{leg.hours}h ¥{leg.cost[0].toLocaleString()}〜{leg.cost[1].toLocaleString()}/人
          {leg.estimated && <span className="text-amber-500">（概算）</span>}
        </span>
        {leg.note && <p className="text-[10px] text-gray-400 mt-0.5 ml-1">⚠ {leg.note}</p>}
      </div>
    </div>
  )
}

// 都市列と区間列を交互に並べた Day 付きタイムライン。
function Timeline({ cities, legs, startDay = 1 }) {
  const rows = []
  let day = startDay
  cities.forEach((c, i) => {
    rows.push(<CityStop key={`c-${c.id}`} id={c.id} nights={c.nights} dayFrom={day} />)
    day += c.nights
    if (i < legs.length) rows.push(<LegRow key={`l-${i}`} leg={legs[i]} />)
  })
  return <div>{rows}</div>
}

// ステップ③ ルート提案。
export default function RoutePlan({ result, onBack, onNext }) {
  const { shared, hostExtended, unplaced, score } = result
  const [ai, setAi] = useState({ status: 'idle', text: '' })

  const generateAi = async () => {
    setAi({ status: 'loading', text: '' })
    try {
      const res = await fetch('/api/route-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sharedCities: shared.cities.map((c) => getCity(c.id).name),
          hostCities: hostExtended.cities.map((c) => getCity(c.id).name),
          sharedDays: shared.days,
        }),
      })
      if (!res.ok) throw new Error(`status ${res.status}`)
      const data = await res.json()
      setAi({ status: data.source === 'llm' ? 'ok' : 'fallback', text: data.text || '' })
    } catch (e) {
      setAi({
        status: 'unavailable',
        text: '推薦文を取得できませんでした。ローカル開発では /api 関数が動かないため、AI推薦は Vercel 上（ANTHROPIC_API_KEY 設定時）でお試しください。通信エラーの場合はもう一度お試しください。',
      })
    }
  }

  const AI_BADGE = {
    ok: { label: 'AI生成', cls: 'text-china-deep bg-china-gold/30' },
    fallback: { label: '定型文（AI未使用）', cls: 'text-amber-700 bg-amber-100' },
    unavailable: { label: '取得できず', cls: 'text-gray-500 bg-gray-100' },
  }

  return (
    <section className="space-y-5">
      <header className="text-center space-y-2">
        <h2 className="text-2xl font-black text-china-ink">④ おすすめルート 🧭</h2>
        <p className="text-sm text-gray-500">上海を起点に、地理的な近さと7日制約をふまえて最適化しました。</p>
      </header>

      {/* 繁忙期の注意 */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-800 flex gap-2">
        <span>📅</span>
        <span>8〜9月は繁忙期です。人気スポット（故宮・兵馬俑・パンダ基地など）と高鉄チケットは<strong>事前予約必須</strong>。チケットは Trip.com から外国人でも予約できます。</span>
      </div>

      {/* スコア */}
      <div className="bg-white rounded-2xl border border-gray-100 card-shadow p-4">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-3xl font-black text-china-red">{score.total}</div>
            <div className="text-[10px] text-gray-400">総合スコア</div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 flex-1">
            <ScoreBar label="網羅率" value={score.coverage} />
            <ScoreBar label="移動効率" value={score.efficiency} />
            <ScoreBar label="移動の楽さ" value={score.comfort} />
            <ScoreBar label="7日整合性" value={score.fit} />
          </div>
        </div>
      </div>

      {/* ルート地図（移動方法ごとに色分け・上海起点） */}
      <ChinaMap
        markers={[...shared.cities, ...hostExtended.cities].map((c) => c.id)}
        legs={shared.legs}
        hostLegs={hostExtended.legs}
        numbered
      />

      {/* 全員ルート */}
      <div className="bg-white rounded-2xl border border-gray-100 card-shadow p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-black text-china-ink flex items-center gap-2">👥 全員参加ルート</h3>
          <span className="text-xs font-bold text-white bg-china-red rounded-full px-3 py-1">{shared.days}日 / {shared.nights}泊</span>
        </div>
        <Timeline cities={shared.cities} legs={shared.legs} />
        <p className="text-xs text-gray-500 border-t border-gray-100 pt-2">移動費の目安: 約 ¥{shared.transportCost.toLocaleString()}/人</p>
      </div>

      {/* ホスト延長プラン */}
      {hostExtended.cities.length > 0 && (
        <div className="bg-white rounded-2xl border-2 border-dashed border-china-gold/60 card-shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-black text-china-ink flex items-center gap-2">⭐ ホスト単独 延長プラン</h3>
            <span className="text-xs font-bold text-china-deep bg-china-gold/30 rounded-full px-3 py-1">+{hostExtended.days}日</span>
          </div>
          <p className="text-xs text-gray-500 mb-3">友人たちの帰国後、ホストが <strong>{getCity(hostExtended.startFrom)?.name}</strong> から続ける追加行程です。</p>
          <Timeline cities={hostExtended.cities} legs={hostExtended.legs} startDay={shared.days + 1} />
          <p className="text-xs text-gray-500 border-t border-gray-100 pt-2">追加の移動費目安: 約 ¥{hostExtended.transportCost.toLocaleString()}/人</p>
        </div>
      )}

      {/* 入りきらなかった都市 */}
      {unplaced.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs text-gray-600">
          ⏳ 日数の都合で今回の提案に入りきらなかった都市:{' '}
          <strong>{unplaced.map((id) => getCity(id)?.name).join('・')}</strong>
          。ホストの延長日数を増やすか、行き先を絞ると組み込めます。
        </div>
      )}

      {/* AI 推薦文（任意） */}
      <div className="bg-white rounded-2xl border border-gray-100 card-shadow p-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-black text-china-ink flex items-center gap-2">🤖 AIによる推薦コメント<span className="text-[10px] font-normal text-gray-400">（任意・Claude Haiku）</span></h3>
          <button
            onClick={generateAi}
            disabled={ai.status === 'loading'}
            aria-busy={ai.status === 'loading'}
            className="text-xs font-bold text-china-red border border-china-red/40 rounded-lg px-3 py-1.5 hover:bg-red-50 transition disabled:opacity-50"
          >
            {ai.status === 'loading' ? '生成中…' : 'コメントを生成'}
          </button>
        </div>
        <div aria-live="polite">
          {ai.status === 'loading' && <p className="text-sm mt-3 text-gray-400">推薦文を生成しています…</p>}
          {ai.text && (
            <>
              {AI_BADGE[ai.status] && (
                <span className={['inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-3', AI_BADGE[ai.status].cls].join(' ')}>
                  {AI_BADGE[ai.status].label}
                </span>
              )}
              <p className={['text-sm mt-2 whitespace-pre-wrap leading-relaxed', ai.status === 'unavailable' ? 'text-gray-400' : 'text-gray-700'].join(' ')}>
                {ai.text}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="flex justify-between pt-1">
        <button onClick={onBack} className="text-gray-500 font-bold px-6 py-3 rounded-xl hover:bg-gray-100 transition">← 戻る</button>
        <button onClick={onNext} className="bg-china-gradient text-white font-bold px-8 py-3 rounded-xl card-shadow hover:opacity-95 transition">予算を確認する →</button>
      </div>
    </section>
  )
}
