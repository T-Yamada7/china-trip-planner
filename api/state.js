// 端末横断の共有状態を保存する Vercel サーバーレス関数。
// Upstash Redis（REST）をバックエンドに使う。環境変数が無ければ
// { configured: false } を返し、クライアントは localStorage 単独モードに退避する。
//
// 必要な環境変数（Vercel Marketplace で Upstash Redis を接続すると自動注入）:
//   KV_REST_API_URL / KV_REST_API_TOKEN      （Vercel KV 互換の名前）
//   または UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN

const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

const MAX_PROPOSALS = 100

function isConfigured() {
  return Boolean(REST_URL && REST_TOKEN)
}

// Upstash REST にコマンド配列（例: ["GET", key]）を送る。
async function redis(cmd) {
  const r = await fetch(REST_URL, {
    method: 'POST',
    headers: { authorization: `Bearer ${REST_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify(cmd),
  })
  if (!r.ok) throw new Error(`redis ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const data = await r.json()
  return data.result
}

function roomKey(room) {
  return `china-trip:room:${room}`
}

function cleanRoom(v) {
  return String(v || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40)
}

const emptyDoc = () => ({ rev: 0, members: null, proposals: [] })

async function readDoc(room) {
  const result = await redis(['GET', roomKey(room)])
  if (!result) return emptyDoc()
  try {
    const doc = JSON.parse(result)
    return { rev: doc.rev || 0, members: doc.members ?? null, proposals: Array.isArray(doc.proposals) ? doc.proposals : [] }
  } catch {
    return emptyDoc()
  }
}

async function writeDoc(room, doc) {
  await redis(['SET', roomKey(room), JSON.stringify(doc)])
}

// 現在のドキュメントに操作を適用し、rev を進めた新ドキュメントを返す。
function applyOp(doc, op, payload = {}) {
  const next = { rev: (doc.rev || 0) + 1, members: doc.members ?? null, proposals: doc.proposals.slice() }
  switch (op) {
    case 'replaceMembers':
      if (Array.isArray(payload.members)) next.members = payload.members
      break
    case 'addProposal':
      if (payload.proposal && payload.proposal.id) {
        next.proposals = [payload.proposal, ...next.proposals].slice(0, MAX_PROPOSALS)
      }
      break
    case 'removeProposal':
      next.proposals = next.proposals.filter((p) => p.id !== payload.id)
      break
    case 'toggleVote': {
      const { proposalId, memberId } = payload
      next.proposals = next.proposals.map((p) => {
        if (p.id !== proposalId) return p
        const votes = Array.isArray(p.votes) ? p.votes : []
        const has = votes.includes(memberId)
        return { ...p, votes: has ? votes.filter((v) => v !== memberId) : [...votes, memberId] }
      })
      break
    }
    default:
      // 未知の操作は no-op（rev だけ進む）。
      break
  }
  return next
}

export default async function handler(req, res) {
  // 一時診断: 関連する環境変数の「キー名のみ」を返す（値は返さない＝安全）。
  if (req.query?.debug === '1') {
    const envKeys = Object.keys(process.env).filter((k) => /REDIS|KV|UPSTASH|STORAGE/i.test(k))
    res.status(200).json({ configured: isConfigured(), sawUrl: Boolean(REST_URL), sawToken: Boolean(REST_TOKEN), envKeys })
    return
  }

  if (!isConfigured()) {
    res.status(200).json({ configured: false })
    return
  }

  try {
    if (req.method === 'GET') {
      const room = cleanRoom(req.query?.room)
      if (!room) return res.status(400).json({ error: 'room required' })
      const doc = await readDoc(room)
      return res.status(200).json({ configured: true, ...doc })
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {}
      const room = cleanRoom(body.room)
      if (!room) return res.status(400).json({ error: 'room required' })
      const doc = await readDoc(room)
      const next = applyOp(doc, body.op, body.payload || {})
      await writeDoc(room, next)
      return res.status(200).json({ configured: true, ...next })
    }

    return res.status(405).json({ error: 'method not allowed' })
  } catch (e) {
    return res.status(500).json({ error: String(e) })
  }
}

function safeParse(s) {
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}
