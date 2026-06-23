import { useState } from 'react'
import { AREAS, thumb } from '../data/cities.js'

function Stars({ n }) {
  return (
    <span className="text-china-gold" aria-label={`移動しやすさ ${n}/5`}>
      {'★'.repeat(n)}
      <span className="text-gray-300">{'★'.repeat(5 - n)}</span>
    </span>
  )
}

function Yen({ n }) {
  return (
    <span aria-label={`予算感 ${n}/3`}>
      <span className="text-green-600 font-bold">{'¥'.repeat(n)}</span>
      <span className="text-gray-300 font-bold">{'¥'.repeat(3 - n)}</span>
    </span>
  )
}

// 都市紹介カード。selectable=true でクリック選択（メンバー設定で使用）。
export default function CityCard({ city, selected, onToggle, selectable = false, count = 0 }) {
  const area = AREAS[city.area]
  const hasFriendTip = city.friendTips && city.friendTips.length > 0
  const [imgOk, setImgOk] = useState(true)
  const showPhoto = city.image && imgOk

  return (
    <div
      className={[
        'fade-in rounded-2xl bg-white overflow-hidden border transition card-shadow',
        selectable ? 'cursor-pointer hover:-translate-y-0.5' : '',
        selected ? 'border-china-red ring-2 ring-china-red/40' : 'border-gray-100',
      ].join(' ')}
      onClick={selectable ? () => onToggle?.(city.id) : undefined}
      role={selectable ? 'button' : undefined}
      aria-pressed={selectable ? selected : undefined}
    >
      {/* ヘッダー（写真 or エリアカラー） */}
      <div className="relative h-36 text-white overflow-hidden" style={{ background: `linear-gradient(135deg, ${area.color}, ${area.color}cc)` }}>
        {showPhoto && (
          <img
            src={thumb(city.image, 640)}
            alt={`${city.name}の風景`}
            loading="lazy"
            onError={() => setImgOk(false)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        {/* 文字を読みやすくするオーバーレイ */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.1) 55%, rgba(0,0,0,0.05) 100%)' }} />
        <span className="absolute top-2 right-2 text-xs font-bold bg-black/35 backdrop-blur px-2 py-1 rounded-full whitespace-nowrap">{area.label}</span>
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xl font-black drop-shadow">{city.name}</h3>
            {city.mustInclude && (
              <span className="text-[10px] font-bold bg-white/95 text-china-red px-2 py-0.5 rounded-full">必須・起点</span>
            )}
          </div>
          <p className="text-sm opacity-95 mt-0.5 drop-shadow">{city.catch}</p>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* 観光スポット */}
        <div>
          <p className="text-[11px] font-bold text-gray-400 mb-1">観光スポット</p>
          <div className="flex flex-wrap gap-1.5">
            {city.spots.map((s) => (
              <span
                key={s.name}
                className={[
                  'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg',
                  s.sensitive ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-gray-50 text-gray-700',
                ].join(' ')}
                title={s.sensitive ? 'センシティブな歴史の場所・訪問は任意' : undefined}
              >
                <span>{s.icon}</span>
                {s.name}
                {s.optional && <span className="text-[9px] text-amber-500">任意</span>}
              </span>
            ))}
          </div>
        </div>

        {/* グルメ */}
        <div>
          <p className="text-[11px] font-bold text-gray-400 mb-1">名物グルメ</p>
          <div className="flex flex-wrap gap-1.5">
            {city.foods.map((f) => (
              <span key={f.name} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-red-50 text-china-deep">
                <span>{f.emoji}</span>
                {f.name}
              </span>
            ))}
          </div>
        </div>

        {/* メトリクス */}
        <div className="flex items-center justify-between text-sm pt-1 border-t border-gray-100">
          <span className="flex items-center gap-1 text-xs text-gray-500">移動 <Stars n={city.ease} /></span>
          <span className="flex items-center gap-1 text-xs text-gray-500">予算 <Yen n={city.budget} /></span>
          <span className="text-xs text-gray-400">{city.recommendedNights[0]}〜{city.recommendedNights[1]}泊</span>
        </div>

        {/* 友達情報タグ */}
        {hasFriendTip && (
          <div className="space-y-1 pt-1">
            {city.friendTips.map((t, i) => (
              <p key={i} className="text-[11px] text-gray-600 bg-amber-50 border border-amber-100 rounded-lg px-2 py-1 flex gap-1">
                <span>👥</span>
                <span>{t}</span>
              </p>
            ))}
          </div>
        )}

        {selectable && (
          <div className="pt-1">
            <div
              className={[
                'w-full text-center text-sm font-bold py-2 rounded-xl transition',
                selected ? 'bg-china-red text-white' : 'bg-gray-100 text-gray-500',
              ].join(' ')}
            >
              {selected ? '✓ 選択中' : '選択する'}
              {count > 0 && <span className="ml-2 text-xs opacity-80">{count}人が希望</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
