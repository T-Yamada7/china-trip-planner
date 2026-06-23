import { useEffect, useRef, useState } from 'react'

// 友人からのアドバイス（HANDOFF より）。折りたたみ式のサイドパネル。
const TIP_GROUPS = [
  {
    icon: '💳',
    title: '決済',
    items: ['現金・カードが使えない場所が多い → Alipay か WeChat Pay を必ず準備（クレカ紐付け可）'],
  },
  {
    icon: '📶',
    title: '通信',
    items: ['香港SIMを使えばVPN経由で西側サービスにアクセス可能', 'チャットは WeChat'],
  },
  {
    icon: '🚄',
    title: '移動',
    items: [
      '高鉄（新幹線）が便利。寝台もあり',
      'タクシーは DiDi アプリ推奨（流しはぼったくりあり）',
      'チケットは Trip.com から外国人でも予約可',
    ],
  },
  {
    icon: '🗣️',
    title: '言語',
    items: [
      '英語はほぼ通じない。筆談が最終手段',
      '「听不懂（ティンブードン）」→ わかりません',
      '「微辣（ウェイラー）」→ 辛さ控えめで',
    ],
  },
  {
    icon: '⚠️',
    title: '注意事項',
    items: [
      '北京はパスポートの警察検問が多め',
      '習近平・政治的な話題は避ける',
      'ビザ不要で行ける',
    ],
  },
  { icon: '🗺️', title: '地図', items: ['百度地図がおすすめ（Google マップはほぼ使えない）'] },
  { icon: '🔋', title: 'モバイルバッテリー', items: ['機内持ち込みは 3C マーク必須'] },
]

export default function TravelTips() {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)

  // 開いたらパネルへフォーカス移動、Escape で閉じる、閉じたらトリガーへ復帰。
  useEffect(() => {
    if (!open) return
    const prevFocused = document.activeElement
    panelRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      const back = triggerRef.current || prevFocused
      back?.focus?.()
    }
  }, [open])

  return (
    <>
      {/* フローティングボタン */}
      <button
        ref={triggerRef}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-30 bg-china-gradient text-white font-bold rounded-full shadow-lg px-5 py-3 hover:opacity-95 transition"
      >
        💡 旅のTips
      </button>

      {/* パネル */}
      {open && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0 bg-black/30" aria-hidden="true" onClick={() => setOpen(false)} />
          <aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="友人からのアドバイス"
            tabIndex={-1}
            className="relative w-full max-w-sm bg-china-paper h-full overflow-y-auto p-5 space-y-4 fade-in outline-none"
          >
            <div className="flex items-center justify-between sticky top-0 bg-china-paper pb-2">
              <h3 className="text-lg font-black text-china-ink">👥 友人からのアドバイス</h3>
              <button onClick={() => setOpen(false)} aria-label="閉じる" className="text-gray-500 hover:text-china-red text-xl">✕</button>
            </div>
            {TIP_GROUPS.map((g) => (
              <div key={g.title} className="bg-white rounded-xl border border-gray-100 p-3">
                <p className="font-bold text-china-deep text-sm mb-1.5">{g.icon} {g.title}</p>
                <ul className="space-y-1.5">
                  {g.items.map((it, i) => (
                    <li key={i} className="text-xs text-gray-600 flex gap-1.5">
                      <span className="text-china-gold">◆</span>
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="text-[10px] text-gray-400 text-center pt-2">2026年6月時点の情報。現地の最新状況も確認を。</p>
          </aside>
        </div>
      )}
    </>
  )
}
