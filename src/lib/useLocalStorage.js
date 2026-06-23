import { useEffect, useState } from 'react'

// localStorage に同期する useState。バックエンド無しで投票・メンバーを永続化する。
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw != null ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // 容量超過・プライベートモード等は無視（メモリ上は動作する）。
    }
  }, [key, value])

  return [value, setValue]
}
