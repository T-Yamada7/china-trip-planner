import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vercel デプロイ前提のため base は '/'。
// GitHub Pages にする場合は base: '/<リポジトリ名>/' に変更する。
export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    port: 5173,
    // 5173 が使用中なら自動で次の空きポート（5174…）にフォールバックする。
    strictPort: false,
    // 起動時に既定ブラウザで自動的に開く。
    open: true,
  },
})
