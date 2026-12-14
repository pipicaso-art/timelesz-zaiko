/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/types/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ボタンの色のルール（色を変えるときはここだけ直す）
        // choice: 選ぶ・開くボタン。明るい色なので文字は濃い色（text-gray-900）にする
        // choice-vivid: 白や薄い背景の上の大きな数字に使う、濃く鮮やかなターコイズ
        choice: { DEFAULT: '#40E0D0', dark: '#2BCBBB', vivid: '#00BBA9', pale: '#ECFCFA' },
        // action: 送信して確定するボタン（更新する・コメント投稿）。文字は白
        action: { DEFAULT: '#E04050', dark: '#C52F3F' },
        // slate: 黒の代わりのグレー（Xの共有・在庫なし・閉店の印）。文字は白
        slate: { DEFAULT: '#5B6672', dark: '#4A545F' },
        // 文字の黒も、重くならないように少しやわらかくする。400は細い文字でも読めるように少し濃くする
        gray: { 400: '#78828E', 800: '#3A444F', 900: '#2B343D' },
        // メンバーカラー。ヘッダーの線など飾りだけに使い、ボタンには使わない
        member: {
          red: '#E04050', purple: '#8B5CF6', green: '#22C55E', pink: '#EC4899',
          lime: '#84CC16', aqua: '#06B6D4', white: '#FFFFFF',
        },
        brand: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
      },
      // サイト全体の文字を細めにする（もとの太さの名前のまま、実際の太さだけ下げている）
      fontWeight: {
        normal: '300',
        medium: '400',
        semibold: '500',
        bold: '500',
        black: '600',
      },
      fontFamily: {
        sans: [
          '"Hiragino Sans"',
          '"Hiragino Kaku Gothic ProN"',
          '"Noto Sans JP"',
          'Meiryo',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
