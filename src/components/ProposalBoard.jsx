import { useState } from 'react'
import { CITIES, getCity, AREAS } from '../data/cities.js'

// 順序付きの都市セレクタ（クリックで末尾に追加 / もう一度で削除）。
function CityPicker({ value, onChange }) {
  const toggle = (id) => {
    if (value.includes(id)) onChange(value.filter((c) => c !== id))
    else onChange([...value, id])
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {CITIES.map((c) => {
        const idx = value.indexOf(c.id)
        const active = idx >= 0
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => toggle(c.id)}
            className={[
              'relative text-xs px-2.5 py-1.5 rounded-lg border transition',
              active ? 'bg-china-red text-white border-china-red' : 'bg-white text-gray-600 border-gray-200 hover:border-china-red/50',
            ].join(' ')}
          >
            {active && <span className="mr-1 font-black">{idx + 1}.</span>}
            {c.name}
          </button>
        )
      })}
    </div>
  )
}

function RouteChips({ ids }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {ids.map((id, i) => {
        const c = getCity(id)
        const area = AREAS[c.area]
        return (
          <span key={id} className="flex items-center gap-1">
            {i > 0 && <span className="text-gray-300">→</span>}
            <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ background: area.color }}>{c.name}</span>
          </span>
        )
      })}
    </div>
  )
}

// ステップ③ プラン提案・投票。バックエンド無し（localStorage に保存）。
export default function ProposalBoard({
  members,
  activeVoter,
  setActiveVoter,
  proposals,
  onAddProposal,
  onRemoveProposal,
  onToggleVote,
  seedCities,
  onBack,
  onNext,
}) {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [cities, setCities] = useState([])
  const [showForm, setShowForm] = useState(false)

  const voter = members.find((m) => m.id === activeVoter) || members[0]

  const addProposal = (seed) => {
    const useCities = seed || cities
    if (useCities.length === 0) return
    const p = {
      id: `p-${Date.now()}-${Math.floor(Math.random() * 1e4)}`,
      title: (seed ? 'AIおすすめルート案' : title.trim()) || `${voter?.name || '誰か'}の案`,
      author: voter?.name || '匿名',
      authorId: voter?.id || '',
      cities: useCities,
      note: seed ? '提案④のアルゴリズム結果をベースにした案です。' : note.trim(),
      votes: voter ? [voter.id] : [],
    }
    onAddProposal(p)
    setTitle('')
    setNote('')
    setCities([])
    setShowForm(false)
  }

  const toggleVote = (pid) => {
    if (!voter) return
    onToggleVote(pid, voter.id)
  }

  const removeProposal = (pid, ptitle) => {
    if (!window.confirm(`提案「${ptitle || 'この案'}」を削除しますか？`)) return
    onRemoveProposal(pid)
  }

  const sorted = [...proposals].sort((a, b) => b.votes.length - a.votes.length)
  const maxVotes = Math.max(1, ...proposals.map((p) => p.votes.length))

  return (
    <section className="space-y-5">
      <header className="text-center space-y-2">
        <h2 className="text-2xl font-black text-china-ink">③ プランを提案して投票 🗳️</h2>
        <p className="text-sm text-gray-500">
          自由にルート案を出し合って、いいと思う案に投票しよう。<br className="hidden sm:block" />
          1台の画面をみんなで回して使えます（投票はこの端末に保存）。
        </p>
      </header>

      {/* 投票者の切替 */}
      <div className="bg-white rounded-2xl border border-gray-100 card-shadow p-4 flex items-center gap-3 flex-wrap">
        <span className="text-sm font-bold text-gray-600" id="voter-switch-label">🙋 いまの操作者:</span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="voter-switch-label">
          {members.map((m) => (
            <button
              key={m.id}
              onClick={() => setActiveVoter(m.id)}
              aria-pressed={m.id === voter?.id}
              aria-label={`${m.name}${m.isHost ? '（ホスト）' : ''}として操作`}
              className={[
                'text-xs font-bold px-3 py-1.5 rounded-full border transition',
                m.id === voter?.id ? 'bg-china-red text-white border-china-red' : 'bg-white text-gray-600 border-gray-200 hover:border-china-red/50',
              ].join(' ')}
            >
              {m.name}{m.isHost ? ' ⭐' : ''}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-gray-400 w-full">投票・提案は選択中のメンバーとして記録されます。順番に切り替えて投票してください。</span>
      </div>

      {/* 新規提案 */}
      {showForm ? (
        <div className="bg-white rounded-2xl border border-china-red/30 card-shadow p-4 space-y-3 fade-in">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="プラン名（例: 弾丸ゴールデンルート）"
            aria-label="プラン名"
            className="w-full font-bold text-china-ink border-b border-gray-200 focus:border-china-red outline-none px-1 py-1.5"
          />
          <div>
            <p className="text-[11px] font-bold text-gray-400 mb-1">訪問順に都市をタップ</p>
            <CityPicker value={cities} onChange={setCities} />
          </div>
          {cities.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-2">
              <RouteChips ids={cities} />
            </div>
          )}
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="ひとことメモ（任意）"
            aria-label="ひとことメモ（任意）"
            rows={2}
            className="w-full text-sm text-gray-700 border border-gray-200 rounded-lg px-2 py-1.5 focus:border-china-red outline-none resize-none"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowForm(false)} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">キャンセル</button>
            <button
              onClick={() => addProposal()}
              disabled={cities.length === 0}
              className="bg-china-gradient text-white font-bold px-5 py-2 rounded-lg disabled:opacity-40"
            >
              この案を投稿
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-2">
          <button onClick={() => setShowForm(true)} className="flex-1 text-sm font-bold text-china-red border-2 border-dashed border-china-red/40 rounded-xl py-3 hover:bg-red-50 transition">
            ＋ 新しいプランを提案する
          </button>
          {seedCities?.length > 0 && (
            <button onClick={() => addProposal(seedCities)} className="flex-1 text-sm font-bold text-gray-600 border-2 border-dashed border-gray-200 rounded-xl py-3 hover:border-china-gold hover:text-china-deep transition">
              🤖 おすすめルートを案として追加
            </button>
          )}
        </div>
      )}

      {/* 提案一覧（得票順） */}
      <div className="space-y-3">
        {sorted.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-6">まだ提案がありません。最初の案を出してみよう！</p>
        )}
        {sorted.map((p, rank) => {
          const voted = voter && p.votes.includes(voter.id)
          return (
            <div key={p.id} className="bg-white rounded-2xl border border-gray-100 card-shadow p-4 fade-in">
              <div className="flex items-start gap-3">
                {/* 投票ボタン */}
                <button
                  onClick={() => toggleVote(p.id)}
                  aria-pressed={!!voted}
                  aria-label={`${p.title} に投票（現在 ${p.votes.length} 票）${voted ? '。取り消す' : ''}`}
                  className={[
                    'flex flex-col items-center justify-center w-14 rounded-xl py-2 border transition shrink-0',
                    voted ? 'bg-china-red text-white border-china-red' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-china-red/50',
                  ].join(' ')}
                  title={voted ? '投票を取り消す' : 'この案に投票'}
                >
                  <span className="text-lg leading-none" aria-hidden="true">▲</span>
                  <span className="text-lg font-black leading-tight">{p.votes.length}</span>
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {rank === 0 && p.votes.length > 0 && <span className="text-[10px] font-bold text-china-deep bg-china-gold/30 px-2 py-0.5 rounded-full">🏆 トップ</span>}
                    <h4 className="font-black text-china-ink truncate">{p.title}</h4>
                  </div>
                  <p className="text-[11px] text-gray-400 mb-1.5">提案: {p.author}</p>
                  <RouteChips ids={p.cities} />
                  {p.note && <p className="text-xs text-gray-600 mt-1.5">💬 {p.note}</p>}

                  {/* 得票バー + 投票者 */}
                  <div className="mt-2">
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-china-gold rounded-full transition-all" style={{ width: `${(p.votes.length / maxVotes) * 100}%` }} />
                    </div>
                    {p.votes.length > 0 && (
                      <p className="text-[10px] text-gray-400 mt-1">
                        投票: {p.votes.map((id) => members.find((m) => m.id === id)?.name || '?').join('・')}
                      </p>
                    )}
                  </div>
                </div>

                {p.authorId === voter?.id && (
                  <button onClick={() => removeProposal(p.id, p.title)} className="text-gray-500 hover:text-china-red text-sm shrink-0" title="自分の提案を削除" aria-label={`提案「${p.title}」を削除`}>✕</button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex justify-between pt-1">
        <button onClick={onBack} className="text-gray-500 font-bold px-6 py-3 rounded-xl hover:bg-gray-100 transition">← 戻る</button>
        <button onClick={onNext} className="bg-china-gradient text-white font-bold px-8 py-3 rounded-xl card-shadow hover:opacity-95 transition">おすすめルートを見る →</button>
      </div>
    </section>
  )
}
