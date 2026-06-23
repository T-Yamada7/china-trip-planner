import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocalStorage } from './useLocalStorage.js'

// 端末横断で共有するルーム状態フック。
// - バックエンド（/api/state + Upstash）が有効なら全端末で同期。
// - 未設定 / ローカル dev / オフライン時は localStorage 単独モードに自動退避。
// - activeVoter（操作者）は共有せず端末ローカル（各自が自分の端末で参加）。

const POLL_MS = 4000

function getRoomId() {
  const params = new URLSearchParams(location.search)
  let id = params.get('room')
  if (!id) {
    id = Math.random().toString(36).slice(2, 8)
    params.set('room', id)
    history.replaceState(null, '', `${location.pathname}?${params.toString()}`)
  }
  return id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40)
}

function inputFocused() {
  const ae = document.activeElement
  return ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')
}

export function useSharedRoom(defaultMembers) {
  const [roomId] = useState(getRoomId)
  const [configured, setConfigured] = useState(null) // null=判定中, true=同期, false=ローカル
  const [status, setStatus] = useState('connecting') // connecting|online|offline|local

  const [localMembers, setLocalMembers] = useLocalStorage('china-trip:members', defaultMembers)
  const [localProposals, setLocalProposals] = useLocalStorage('china-trip:proposals', [])

  const [members, setMembersState] = useState(localMembers)
  const [proposals, setProposalsState] = useState(localProposals)

  const revRef = useRef(-1)
  const dirtyMembers = useRef(false)

  // サーバー doc を取り込む（入力中はメンバーを上書きしない）。
  const adopt = useCallback((doc) => {
    revRef.current = doc.rev
    if (doc.members && !inputFocused()) setMembersState(doc.members)
    setProposalsState(Array.isArray(doc.proposals) ? doc.proposals : [])
  }, [])

  const post = useCallback(
    async (op, payload) => {
      try {
        const r = await fetch('/api/state', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ room: roomId, op, payload }),
        })
        const data = await r.json()
        if (data?.configured === false) return null
        revRef.current = data.rev
        setStatus('online')
        return data
      } catch {
        setStatus('offline')
        return null
      }
    },
    [roomId],
  )

  // 初回ロード：バックエンド有無を判定。
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const r = await fetch(`/api/state?room=${roomId}`)
        const data = await r.json()
        if (cancelled) return
        if (data?.configured === false) {
          setConfigured(false)
          setStatus('local')
          return
        }
        setConfigured(true)
        if (!data.members) {
          // 空ルームなら自分のローカルのメンバーで初期化。
          const seeded = await post('replaceMembers', { members: localMembers })
          if (seeded) adopt(seeded)
        } else {
          adopt(data)
        }
        setStatus('online')
      } catch {
        if (cancelled) return
        setConfigured(false)
        setStatus('local')
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId])

  // ポーリング（同期モードのみ）。
  useEffect(() => {
    if (configured !== true) return
    const t = setInterval(async () => {
      try {
        const r = await fetch(`/api/state?room=${roomId}`)
        const data = await r.json()
        if (data?.configured === false) return
        if (data.rev !== revRef.current) adopt(data)
        setStatus('online')
      } catch {
        setStatus('offline')
      }
    }, POLL_MS)
    return () => clearInterval(t)
  }, [configured, roomId, adopt])

  // ローカルモード：localStorage へ永続化。
  useEffect(() => {
    if (configured === false) setLocalMembers(members)
  }, [members, configured, setLocalMembers])
  useEffect(() => {
    if (configured === false) setLocalProposals(proposals)
  }, [proposals, configured, setLocalProposals])

  // メンバー編集をデバウンスしてサーバーに反映（同期モード）。
  useEffect(() => {
    if (configured !== true || !dirtyMembers.current) return
    const t = setTimeout(() => {
      post('replaceMembers', { members }).then((doc) => doc && setProposalsState(doc.proposals))
      dirtyMembers.current = false
    }, 500)
    return () => clearTimeout(t)
  }, [members, configured, post])

  // 公開 API ----------------------------------------------------------------

  const setMembers = useCallback((updater) => {
    dirtyMembers.current = true
    setMembersState((prev) => (typeof updater === 'function' ? updater(prev) : updater))
  }, [])

  const addProposal = useCallback(
    async (proposal) => {
      if (configured === true) {
        const doc = await post('addProposal', { proposal })
        if (doc) adopt(doc)
      } else {
        setProposalsState((prev) => [proposal, ...prev])
      }
    },
    [configured, post, adopt],
  )

  const removeProposal = useCallback(
    async (id) => {
      if (configured === true) {
        const doc = await post('removeProposal', { id })
        if (doc) adopt(doc)
      } else {
        setProposalsState((prev) => prev.filter((p) => p.id !== id))
      }
    },
    [configured, post, adopt],
  )

  const toggleVote = useCallback(
    async (proposalId, memberId) => {
      // 楽観的更新（即座にUIへ反映）。
      setProposalsState((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p
          const has = p.votes.includes(memberId)
          return { ...p, votes: has ? p.votes.filter((v) => v !== memberId) : [...p.votes, memberId] }
        }),
      )
      if (configured === true) {
        const doc = await post('toggleVote', { proposalId, memberId })
        if (doc) adopt(doc)
      }
    },
    [configured, post, adopt],
  )

  const inviteUrl = `${location.origin}${location.pathname}?room=${roomId}`

  return {
    roomId,
    configured,
    status,
    inviteUrl,
    members,
    setMembers,
    proposals,
    addProposal,
    removeProposal,
    toggleVote,
  }
}
