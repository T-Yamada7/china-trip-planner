import { useState } from 'react'

const STATUS = {
  connecting: { dot: 'bg-gray-300', label: '接続中…', tone: 'text-gray-500' },
  online: { dot: 'bg-green-500', label: '同期中（端末横断）', tone: 'text-green-700' },
  offline: { dot: 'bg-amber-500', label: 'オフライン（再接続待ち）', tone: 'text-amber-700' },
  local: { dot: 'bg-gray-400', label: 'この端末のみ', tone: 'text-gray-500' },
}

// ルーム情報・同期状態・招待リンクのバー。
export default function RoomBar({ roomId, status, inviteUrl }) {
  const [copied, setCopied] = useState(false)
  const s = STATUS[status] || STATUS.connecting

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
    } catch {
      // クリップボード不可環境ではプロンプトで表示。
      window.prompt('この招待リンクを共有してください', inviteUrl)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="bg-white border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-2 flex items-center gap-3 flex-wrap text-sm">
        <span className="flex items-center gap-1.5 font-bold text-gray-600" role="status" aria-live="polite">
          <span className={`w-2 h-2 rounded-full ${s.dot}`} aria-hidden="true" />
          <span className={`text-xs ${s.tone}`}>{s.label}</span>
        </span>

        <span className="text-xs text-gray-400">
          ルーム <span className="font-mono font-bold text-china-ink">{roomId}</span>
        </span>

        <button
          onClick={copy}
          aria-label={copied ? '招待リンクをコピーしました' : '招待リンクをコピー'}
          className="ml-auto text-xs font-bold text-china-red border border-china-red/40 rounded-lg px-3 py-1.5 hover:bg-red-50 transition"
        >
          {copied ? '✓ コピーしました' : '🔗 招待リンクをコピー'}
        </button>
        <span className="sr-only" role="status" aria-live="polite">{copied ? '招待リンクをクリップボードにコピーしました' : ''}</span>

        {status === 'local' && (
          <p className="w-full text-[11px] text-gray-400">
            いまはこの端末だけに保存中。みんなのスマホで共有するには、Vercel に Upstash Redis を接続して再デプロイしてください（README参照）。
          </p>
        )}
        {status === 'online' && (
          <p className="w-full text-[11px] text-gray-400">この招待リンクを開いた全員で、メンバー選択・提案・投票がリアルタイム共有されます。</p>
        )}
      </div>
    </div>
  )
}
