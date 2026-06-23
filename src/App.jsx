import { useEffect, useMemo, useRef, useState } from 'react'
import Stepper from './components/Stepper.jsx'
import CityGallery from './components/CityGallery.jsx'
import MemberSetup from './components/MemberSetup.jsx'
import ProposalBoard from './components/ProposalBoard.jsx'
import RoutePlan from './components/RoutePlan.jsx'
import BudgetView from './components/BudgetView.jsx'
import TravelTips from './components/TravelTips.jsx'
import { aggregateSelections, optimizeRoute } from './lib/optimizer.js'
import { useLocalStorage } from './lib/useLocalStorage.js'
import { useSharedRoom } from './lib/useSharedRoom.js'
import RoomBar from './components/RoomBar.jsx'

const DEFAULT_MEMBERS = [
  { id: 'host', name: 'ホスト（自分）', isHost: true, cities: ['shanghai'] },
  { id: 'a', name: 'Aさん', isHost: false, cities: ['shanghai'] },
  { id: 'b', name: 'Bさん', isHost: false, cities: ['shanghai'] },
  { id: 'c', name: 'Cさん', isHost: false, cities: ['shanghai'] },
  { id: 'd', name: 'Dさん', isHost: false, cities: ['shanghai'] },
]

export default function App() {
  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const room = useSharedRoom(DEFAULT_MEMBERS)
  const { members, setMembers, proposals } = room
  const [activeVoter, setActiveVoter] = useLocalStorage('china-trip:activeVoter', 'host')
  const [hostExtraDays, setHostExtraDays] = useState(3)
  const mainRef = useRef(null)

  const go = (n) => {
    setStep(n)
    setMaxReached((m) => Math.max(m, n))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ステップ遷移後、新しいステップの見出しへフォーカスを移す（支援技術向け）。
  useEffect(() => {
    const h = mainRef.current?.querySelector('h2')
    if (h) {
      h.setAttribute('tabindex', '-1')
      h.focus({ preventScroll: true })
    }
  }, [step])

  const STEP_LABELS = ['', '都市を知る', 'みんなで選ぶ', '提案・投票', 'ルート確認', '予算確認']

  const result = useMemo(() => {
    const { selectedIds, counts } = aggregateSelections(members)
    return optimizeRoute({ selectedIds, counts, sharedDays: 7, hostExtraDays })
  }, [members, hostExtraDays])

  const friendCount = members.filter((m) => !m.isHost).length

  return (
    <div className="min-h-screen">
      {/* ヘッダー */}
      <header className="bg-china-gradient text-white">
        <div className="max-w-5xl mx-auto px-4 py-6 text-center">
          <h1 className="text-2xl sm:text-3xl font-black flex items-center justify-center gap-2">
            🏮 中国旅行プランナー
          </h1>
          <p className="text-xs sm:text-sm opacity-90 mt-1">上海で合流 → みんなで巡る、5人グループの旅程づくり</p>
        </div>
        <div className="bg-white/10 backdrop-blur py-3">
          <Stepper current={step} maxReached={maxReached} onJump={go} />
        </div>
      </header>

      <RoomBar roomId={room.roomId} status={room.status} inviteUrl={room.inviteUrl} />

      {/* ステップ遷移の読み上げ通知 */}
      <div className="sr-only" role="status" aria-live="polite">ステップ{step}: {STEP_LABELS[step]}</div>

      {/* 本体 */}
      <main ref={mainRef} className="max-w-5xl mx-auto px-4 py-6 sm:py-8">
        {step === 1 && <CityGallery onNext={() => go(2)} />}
        {step === 2 && (
          <MemberSetup members={members} setMembers={setMembers} onBack={() => go(1)} onNext={() => go(3)} />
        )}
        {step === 3 && (
          <ProposalBoard
            members={members}
            activeVoter={activeVoter}
            setActiveVoter={setActiveVoter}
            proposals={proposals}
            onAddProposal={room.addProposal}
            onRemoveProposal={room.removeProposal}
            onToggleVote={room.toggleVote}
            seedCities={result.shared.cities.map((c) => c.id)}
            onBack={() => go(2)}
            onNext={() => go(4)}
          />
        )}
        {step === 4 && (
          <>
            <div className="mb-4 flex items-center justify-center gap-2 text-sm text-gray-500">
              <span>⭐ ホストの延長日数:</span>
              <select
                value={hostExtraDays}
                onChange={(e) => setHostExtraDays(Number(e.target.value))}
                className="border border-gray-200 rounded-lg px-2 py-1 bg-white font-bold text-china-ink"
              >
                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                  <option key={d} value={d}>+{d}日</option>
                ))}
              </select>
            </div>
            <RoutePlan result={result} onBack={() => go(3)} onNext={() => go(5)} />
          </>
        )}
        {step === 5 && <BudgetView shared={result.shared} friendCount={friendCount} onBack={() => go(4)} />}
      </main>

      <footer className="text-center text-[11px] text-gray-400 py-6 px-4">
        ビザ不要・8〜9月出発予定 ・ 上海は全行程の起点（ホンくんと合流）<br />
        移動費・予算はすべて目安です。最新の運賃・予約状況は Trip.com 等でご確認ください。<br />
        写真: Wikimedia Commons（各 CC ライセンス）
      </footer>

      <TravelTips />
    </div>
  )
}
