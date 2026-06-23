const STEPS = [
  { n: 1, label: '都市を知る', icon: '🗺️' },
  { n: 2, label: 'みんなで選ぶ', icon: '🙋' },
  { n: 3, label: '提案・投票', icon: '🗳️' },
  { n: 4, label: 'ルート確認', icon: '🧭' },
  { n: 5, label: '予算確認', icon: '💰' },
]

// 5ステップのプログレス表示。クリックで既訪のステップへ戻れる。
export default function Stepper({ current, maxReached, onJump }) {
  return (
    <nav className="flex items-center justify-center gap-1 sm:gap-2" aria-label="進行状況">
      {STEPS.map((s, i) => {
        const active = s.n === current
        const reached = s.n <= maxReached
        return (
          <div key={s.n} className="flex items-center">
            <button
              onClick={() => reached && onJump(s.n)}
              disabled={!reached}
              aria-label={`ステップ${s.n}: ${s.label}`}
              aria-current={active ? 'step' : undefined}
              className={[
                'flex items-center gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold transition',
                active ? 'bg-china-red text-white' : reached ? 'bg-white text-china-ink hover:bg-red-50 border border-gray-200' : 'bg-gray-100 text-gray-500',
              ].join(' ')}
            >
              <span aria-hidden="true">{s.icon}</span>
              <span className="hidden sm:inline">{s.label}</span>
              <span className="sm:hidden" aria-hidden="true">{s.n}</span>
            </button>
            {i < STEPS.length - 1 && <span aria-hidden="true" className={['w-3 sm:w-6 h-0.5 mx-0.5', s.n < maxReached ? 'bg-china-red' : 'bg-gray-200'].join(' ')} />}
          </div>
        )
      })}
    </nav>
  )
}
