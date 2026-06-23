import { CITIES, getCity } from '../data/cities.js'
import { aggregateSelections } from '../lib/optimizer.js'

// ステップ② メンバーごとに行きたい都市を選ぶ。
export default function MemberSetup({ members, setMembers, onBack, onNext }) {
  const update = (id, patch) =>
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const toggleCity = (memberId, cityId) =>
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m
        const has = m.cities.includes(cityId)
        return { ...m, cities: has ? m.cities.filter((c) => c !== cityId) : [...m.cities, cityId] }
      }),
    )

  const addMember = () =>
    setMembers((prev) => [
      ...prev,
      { id: `m${prev.length + 1}-${prev.reduce((s, x) => s + x.id.length, 0)}`, name: `友人${prev.length}`, isHost: false, cities: ['shanghai'] },
    ])

  const removeMember = (id, name) => {
    if (!window.confirm(`${name || 'このメンバー'} を削除しますか？選択した都市も消えます。`)) return
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }

  const { selectedIds, counts } = aggregateSelections(members)
  const canProceed = selectedIds.length > 0

  return (
    <section className="space-y-5">
      <header className="text-center space-y-2">
        <h2 className="text-2xl font-black text-china-ink">② みんなの行きたい都市を選ぶ 🙋</h2>
        <p className="text-sm text-gray-500">
          各メンバーが行きたい都市をタップ。<strong className="text-china-red">上海は全員必須</strong>（合流地点）。
          ホストは「7日以上OK」で延長プランの対象になります。
        </p>
      </header>

      <div className="space-y-4">
        {members.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl border border-gray-100 card-shadow p-4 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <input
                value={m.name}
                onChange={(e) => update(m.id, { name: e.target.value })}
                className="font-bold text-china-ink border-b border-dashed border-gray-300 focus:border-china-red outline-none px-1 py-0.5 min-w-0 flex-1"
                aria-label={`メンバー名（${m.name || '未入力'}）`}
              />
              <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={m.isHost}
                  onChange={(e) => update(m.id, { isHost: e.target.checked })}
                  className="accent-china-red"
                />
                ホスト（7日以上OK）
              </label>
              {m.isHost ? (
                <span className="text-[10px] font-bold text-china-red bg-red-50 px-2 py-0.5 rounded-full">延長OK</span>
              ) : (
                <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">最大7日間</span>
              )}
              {members.length > 1 && (
                <button onClick={() => removeMember(m.id, m.name)} className="text-xs text-gray-500 hover:text-china-red ml-auto" aria-label={`${m.name || 'メンバー'} を削除`}>
                  ✕
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CITIES.map((c) => {
                const active = m.cities.includes(c.id)
                const locked = c.mustInclude // 上海は外せない
                return (
                  <button
                    key={c.id}
                    onClick={() => !locked && toggleCity(m.id, c.id)}
                    disabled={locked}
                    aria-pressed={active}
                    aria-label={locked ? `${c.name}・合流地点のため必須` : `${c.name}${active ? '（選択中）' : ''}`}
                    className={[
                      'text-xs px-2.5 py-1.5 rounded-lg border transition',
                      active
                        ? 'bg-china-red text-white border-china-red'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-china-red/50',
                      locked ? 'opacity-90 cursor-default' : 'cursor-pointer',
                    ].join(' ')}
                    title={locked ? '上海は合流地点のため必須' : undefined}
                  >
                    {c.name}
                    {locked && <span aria-hidden="true"> 📍</span>}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <button onClick={addMember} className="w-full text-sm text-gray-500 border-2 border-dashed border-gray-200 rounded-xl py-2.5 hover:border-china-red/40 hover:text-china-red transition">
        ＋ メンバーを追加
      </button>

      {/* 行きたい都市ランキング（投票結果） */}
      <div className="bg-white border border-gray-100 card-shadow rounded-2xl p-4">
        <p className="text-sm font-black text-china-ink mb-3">🗳️ 行きたい都市ランキング（{members.length}人の投票）</p>
        {selectedIds.length === 0 ? (
          <p className="text-xs text-gray-400">まだ都市が選ばれていません</p>
        ) : (
          <div className="space-y-2">
            {selectedIds.map((id, i) => {
              const c = getCity(id)
              const pct = (counts[id] / members.length) * 100
              const top = i === 0
              return (
                <div key={id}>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <span className="font-bold text-gray-700">
                      {top && '👑 '}{c?.name}
                      {c?.mustInclude && <span className="ml-1 text-[10px] text-china-red">必須</span>}
                    </span>
                    <span className="text-gray-500"><strong>{counts[id]}</strong>票</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, background: top ? '#C8102E' : '#E8B84B' }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="flex justify-between pt-1">
        <button onClick={onBack} className="text-gray-500 font-bold px-6 py-3 rounded-xl hover:bg-gray-100 transition">
          ← 戻る
        </button>
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="bg-china-gradient text-white font-bold px-8 py-3 rounded-xl card-shadow hover:opacity-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          プランを提案・投票する →
        </button>
      </div>
    </section>
  )
}
