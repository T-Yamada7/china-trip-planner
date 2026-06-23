/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // 中国らしい赤 × ゴールド
        china: {
          red: '#C8102E',
          deep: '#9B0E22',
          gold: '#E8B84B',
          ink: '#1F2430',
          paper: '#FBF7F0',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans JP"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
