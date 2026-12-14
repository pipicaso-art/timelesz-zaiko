import type { Metadata } from 'next';
import './globals.css';
import { VisitTracker } from '@/components/VisitTracker';

export const metadata: Metadata = {
  metadataBase: new URL('https://timelesz-zaiko-static.pages.dev'),
  title: 'TSZ在庫チェッカー',
  description: '発売されるtimeleszのCD在庫状況を全国のファンで共有！みんなで作るファンサイトです',
  keywords: 'timelesz,在庫チェッカー,CD在庫,ザユウノメイ,本当のことを言うと',
  themeColor: '#2DD4BF',
  openGraph: {
    title: 'TSZ在庫チェッカー',
    description: '発売されるtimeleszのCD在庫状況を全国のファンで共有！みんなで作るファンサイトです',
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: '/og-zayu-4.png', width: 1200, height: 630, alt: 'TSZ在庫チェッカー' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TSZ在庫チェッカー',
    description: '発売されるtimeleszのCD在庫状況を全国のファンで共有！みんなで作るファンサイトです',
    images: ['/og-zayu-4.png'],
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'TSZ在庫チェッカー',
  },
  icons: {
    apple: '/apple-touch-icon.png',
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <div className="theme-bg" aria-hidden="true" />
        <header className="theme-header text-white sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight">
                TSZ在庫チェッカー
              </span>
            </a>
            <div className="flex items-center gap-4 text-sm">
              <span className="hidden sm:block">※ファンサイト（unofficial）</span>
              <a href="/onlinestore" className="flex items-center gap-1.5 font-bold hover:underline underline-offset-4">
                {/* 絵文字のカートは赤の上で見えにくいので、白い線のアイコンにする */}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 3h3l2.6 12.4h10.8L21 7H6" />
                  <circle cx="9" cy="20" r="1.5" />
                  <circle cx="17" cy="20" r="1.5" />
                </svg>
                オンライン予約
              </a>
            </div>
          </div>
          {/* メンバーカラーの線。ヘッダーの赤と混ざらないように、上に白い線を入れる */}
          <div className="flex h-1.5 border-t-2 border-white" aria-hidden="true">
            {['bg-member-red', 'bg-member-purple', 'bg-member-green', 'bg-member-pink', 'bg-member-lime', 'bg-member-aqua', 'bg-member-white'].map((c) => (
              <span key={c} className={`flex-1 ${c}`} />
            ))}
          </div>
        </header>
        <VisitTracker />
        {children}
        <footer className="border-t border-gray-200 mt-16 py-8 text-center text-sm text-gray-500 bg-white">
          <p>TSZ在庫チェッカー — ファンサイト（unofficial）</p>
        </footer>
      </body>
    </html>
  );
}
