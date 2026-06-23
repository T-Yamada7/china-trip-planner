// Vercel サーバーレス関数（任意）。
// 選択済みルートを受け取り、Claude Haiku で日本語の推薦コメントを生成する。
// ANTHROPIC_API_KEY 未設定でも 200 を返し、フォールバック文でアプリは通常動作する。

const MODEL = 'claude-haiku-4-5-20251001'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' })
    return
  }

  // body は Vercel が自動パースするが、念のため両対応。
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {}
  const sharedCities = body.sharedCities || []
  const hostCities = body.hostCities || []
  const sharedDays = body.sharedDays || 7

  const apiKey = process.env.ANTHROPIC_API_KEY

  // キーが無ければフォールバック（決定論的な定型文）。
  if (!apiKey) {
    res.status(200).json({ source: 'fallback', text: fallbackText(sharedCities, hostCities, sharedDays) })
    return
  }

  const prompt = `あなたは中国旅行のプランナーです。以下のルートについて、友人5人グループ（上海で留学中の友人と合流）に向けた、わくわくする日本語の推薦コメントを200〜300字で書いてください。絵文字を適度に使い、移動のコツや各都市の見どころに軽く触れてください。注意喚起（繁忙期の事前予約、Alipay/WeChat Pay、辛さ控えめは「微辣」）も自然に1つ盛り込んでください。

全員参加ルート（${sharedDays}日）: ${sharedCities.join(' → ') || '上海'}
${hostCities.length ? `ホスト延長: ${hostCities.join(' → ')}` : ''}

推薦コメントの本文のみを出力してください。`

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!r.ok) {
      const detail = await r.text()
      res.status(200).json({ source: 'fallback', text: fallbackText(sharedCities, hostCities, sharedDays), warning: `LLM error ${r.status}: ${detail.slice(0, 200)}` })
      return
    }

    const data = await r.json()
    const text = (data.content || []).map((b) => b.text || '').join('').trim()
    res.status(200).json({ source: 'llm', text: text || fallbackText(sharedCities, hostCities, sharedDays) })
  } catch (e) {
    res.status(200).json({ source: 'fallback', text: fallbackText(sharedCities, hostCities, sharedDays), warning: String(e) })
  }
}

function safeParse(s) {
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}

function fallbackText(sharedCities, hostCities, sharedDays) {
  const route = sharedCities.join(' → ') || '上海'
  const ext = hostCities.length ? `\nホストはさらに ${hostCities.join(' → ')} へ足を延ばせます。` : ''
  return (
    `🏮 上海で友人と合流して、${route} を ${sharedDays} 日でめぐるルートです。` +
    `高鉄を軸に移動すれば快適。火鍋は「微辣（ウェイラー）」で頼むと安心です。` +
    `8〜9月は繁忙期なので、人気スポットと高鉄チケットは Trip.com で事前予約を。` +
    `決済は Alipay か WeChat Pay を忘れずに！${ext}`
  )
}
