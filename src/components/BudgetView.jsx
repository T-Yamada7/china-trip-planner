import { useState } from 'react'
import { MODES, CATEGORY_META, summarizeBudget } from '../lib/budget.js'

function BarChart({ categories, total }) {
  const safeTotal = total || 1
  return (
    <div className="space-y-2.5">
      {Object.entries(categories).map(([key, value]) => {
        const meta = CATEGORY_META[key]
        // バー幅とラベルの % をどちらも「総額に対する割合」に統一する。
        const pct = Math.round((value / safeTotal) * 100)
        return (
          <div key={key}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-bold text-gray-600">{meta.emoji} {meta.label}</span>
              <span className="text-gray-500">¥{value.toLocaleString()}<span className="text-gray-400 ml-1">{pct}%</span></span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${(value / safeTotal) * 100}%`, background: meta.color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ステップ④ 予算可視化。
export default function BudgetView({ shared, friendCount, onBack }) {
  const [mode, setMode] = useState('normal')
  const [scope, setScope] = useState('perPerson') // 'perPerson' | 'group'

  const people = Math.max(1, friendCount)
  const { perPerson, group } = summarizeBudget({
    nights: shared.nights,
    transportCost: shared.transportCost,
    mode,
    people,
  })

  const view = scope === 'perPerson' ? perPerson : group
  const airfare = scope === 'perPerson' ? perPerson.airfare : group.airfare

  return (
    <section className="space-y-5">
      <header className="text-center space-y-2">
        <h2 className="text-2xl font-black text-china-ink">⑤ 予算の目安 💰</h2>
        <p className="text-sm text-gray-500">全員参加ルート（{shared.days}日/{shared.nights}泊）の費用感。モードを切り替えて比較できます。</p>
      </header>

      {/* モード切替 */}
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="予算モード">
        {Object.values(MODES).map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            aria-pressed={mode === m.id}
            className={[
              'text-sm font-bold px-4 py-2 rounded-xl border transition',
              mode === m.id ? 'bg-china-red text-white border-china-red' : 'bg-white text-gray-600 border-gray-200 hover:border-china-red/50',
            ].join(' ')}
          >
            {m.emoji} {m.label}
          </button>
        ))}
      </div>

      {/* スコープ切替 */}
      <div className="flex justify-center">
        <div className="inline-flex bg-gray-100 rounded-xl p-1 text-sm" role="radiogroup" aria-label="表示単位">
          <button
            role="radio"
            aria-checked={scope === 'perPerson'}
            onClick={() => setScope('perPerson')}
            className={['px-4 py-1.5 rounded-lg font-bold transition', scope === 'perPerson' ? 'bg-white text-china-red card-shadow' : 'text-gray-500'].join(' ')}
          >
            1人あたり
          </button>
          <button
            role="radio"
            aria-checked={scope === 'group'}
            onClick={() => setScope('group')}
            className={['px-4 py-1.5 rounded-lg font-bold transition', scope === 'group' ? 'bg-white text-china-red card-shadow' : 'text-gray-500'].join(' ')}
          >
            友人{people}人合計
          </button>
        </div>
      </div>

      {/* 合計 + 内訳 */}
      <div className="bg-white rounded-2xl border border-gray-100 card-shadow p-5 space-y-4">
        <div className="text-center">
          <div className="text-[11px] text-gray-400">現地費用 合計（航空券除く）</div>
          <div className="text-4xl font-black text-china-red">¥{view.total.toLocaleString()}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">{MODES[mode].label} ・ {scope === 'perPerson' ? '1人あたり' : `友人${people}人合計`}</div>
        </div>
        <BarChart categories={view.categories} total={view.total} />
      </div>

      {/* 航空券（別枠） */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-blue-800">✈️ 日本↔中国 往復航空券（別枠・目安）</p>
          <p className="text-[11px] text-blue-500 mt-0.5">時期・予約タイミングで変動大。あくまで参考値です。</p>
        </div>
        <div className="text-right">
          <div className="text-xl font-black text-blue-800">¥{airfare.toLocaleString()}</div>
          <div className="text-[10px] text-blue-400">{scope === 'perPerson' ? '1人' : `${people}人`}</div>
        </div>
      </div>

      <div className="flex justify-between pt-1">
        <button onClick={onBack} className="text-gray-500 font-bold px-6 py-3 rounded-xl hover:bg-gray-100 transition">← 戻る</button>
        <div className="text-xs text-gray-400 self-center text-right">
          総額目安（現地+航空券）<br />
          <strong className="text-china-ink text-sm">¥{(view.total + airfare).toLocaleString()}</strong>
        </div>
      </div>
    </section>
  )
}
