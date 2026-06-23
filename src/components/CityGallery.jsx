import { CITIES, AREAS } from '../data/cities.js'
import CityCard from './CityCard.jsx'
import ChinaMap from './ChinaMap.jsx'

// ステップ① 都市を知る。8都市をグリッド表示。
export default function CityGallery({ onNext }) {
  return (
    <section className="space-y-5">
      <header className="text-center space-y-2">
        <h2 className="text-2xl font-black text-china-ink">① まずは行き先の候補を知ろう 🗺️</h2>
        <p className="text-sm text-gray-500">
          中国の主要 8 都市。観光・グルメ・移動のしやすさ・予算感をチェック。
          <br className="hidden sm:block" />
          上海はホンくんとの合流地点なので<strong className="text-china-red">必ず立ち寄り</strong>ます。
        </p>
      </header>

      {/* エリア凡例 */}
      <div className="flex flex-wrap justify-center gap-2">
        {Object.values(AREAS).map((a) => (
          <span key={a.label} className="inline-flex items-center gap-1.5 text-xs text-gray-600 bg-white px-2.5 py-1 rounded-full border border-gray-100">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: a.color }} />
            {a.label}
          </span>
        ))}
      </div>

      {/* 8都市の位置関係（地図） */}
      <ChinaMap />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CITIES.map((c) => (
          <CityCard key={c.id} city={c} />
        ))}
      </div>

      <div className="flex justify-center pt-2">
        <button
          onClick={onNext}
          className="bg-china-gradient text-white font-bold px-8 py-3 rounded-xl card-shadow hover:opacity-95 transition"
        >
          みんなで行き先を選ぶ →
        </button>
      </div>
    </section>
  )
}
