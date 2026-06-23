const STEPS = [
  { n: 1, label: '都市を知る', icon: '🗺️' },
  { n: 2, label: 'みんなで選ぶ', icon: '🙋' },
  { n: 3, label: '提案・投票', icon: '🗳️' },
  { n: 4, label: 'ルート確認', icon: '🧭' },
  { n: 5, label: '予算確認', icon: '💰' },
]

// 4ステップのプログレス表示。クリックで既訪のステップへ戻れる。
export default function Stepper({ current, maxReached, onJump }) {
  return (
    <nav className="flex items-center justify-center gap-1 sm:gap-2">
      {STEPS.map((s, i) => {
        const active = s.n === current
        const reached = s.n <= maxReached
        return (
          <div key={s.n} className="flex items-center">
            <button
              onClick={() => reached && onJump(s.n)}
              disabled={!reached}
              className={[
                'flex items-center gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold transition',
                active ? 'bg-china-red text-white' : reached ? 'bg-white text-china-ink hover:bg-red-50 border border-gray-200' : 'bg-gray-100 text-gray-400',
              ].join(' ')}
            >
              <span>{s.icon}</span>
              <span className="hidden sm:inline">{s.label}</span>
              <span className="sm:hidden">{s.n}</span>
            </button>
            {i < STEPS.length - 1 && <span className={['w-3 sm:w-6 h-0.5 mx-0.5', s.n < maxReached ? 'bg-china-red' : 'bg-gray-200'].join(' ')} />}
          </div>
        )
      })}
    </nav>
  )
}
