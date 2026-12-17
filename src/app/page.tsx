import { SHARE_TAGS, shareLink, xPostUrl } from '@/lib/share';
import { Sidebar } from '@/components/Sidebar';
import { PrefectureMap } from '@/components/PrefectureMap';
import { LocateButton } from '@/components/LocateButton';
import { SalesProgress } from '@/components/SalesProgress';
import { ReleaseCountdown } from '@/components/ReleaseCountdown';
import { WelcomeCelebration } from '@/components/WelcomeCelebration';
import { EditionGuide } from '@/components/EditionGuide';
import { PixelWalker } from '@/components/PixelWalker';
export default function HomePage() {

  return (
    <>
    <WelcomeCelebration />
    <main className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
      <div className="flex-1 min-w-0 space-y-6">
        <div className="card p-6">
          {/* 1行に収まるように、スマホでは画面の幅に合わせて文字の大きさを変える */}
          <h1 className="text-[length:min(calc((100vw_-_82px)/16.8),2.25rem)] leading-tight whitespace-nowrap font-black text-gray-900 mb-2">
            ザユウノメイ / 本当のことを言うと
          </h1>
          <div className="flex justify-between items-baseline mb-3">
            <p className="text-base italic text-gray-500">timelesz</p>
            <ReleaseCountdown />
          </div>
          {/* 公式YouTubeの動画。CDの発売ごとに、アドレスの最後の動画番号と title を差し替える */}
          <iframe
            src="https://www.youtube.com/embed/1THMm8vHYPM"
            title="timelesz「本当のことを言うと」(YouTube ver.)"
            className="block w-full max-w-2xl mx-auto aspect-video rounded-2xl bg-black mb-5"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <EditionGuide />
          <SalesProgress>
            <p className="text-xs text-gray-400 mt-4 text-center">※3形態同時予約購入特典あり（詳細後日解禁）</p>
            <p className="text-xs text-gray-400 mt-1 text-center">※FC会員限定盤は受注生産限定（予約期間：〜2026/12/21）</p>
          </SalesProgress>
          <a
            href="https://timelesz.lnk.to/honkoto_1125"
            target="_blank" rel="noopener noreferrer"
            className="text-link justify-between mt-4 -mb-2">
            <span className="text-[15px] tracking-tight sm:text-base sm:tracking-normal">🎵 「本当のことを言うと」先行配信中</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="card p-4 text-center">
          {/* ドット絵くんが文字を引き連れて歩き、その下に練習ボタン */}
          <PixelWalker text="在庫チェッカーの更新を試してみよう！" />
          <a href="/stock/demo"
            className="btn btn-choice w-full justify-center">
            ✏️ まず練習！
          </a>
          {/* Xで共有：ボタン2つは下に */}
          <p className="text-gray-600 text-sm mt-5 pt-4 mb-3 border-t border-gray-200">在庫状況、在庫チェッカーをXにシェア</p>
          <div className="grid grid-cols-2 gap-2">
            <a href={xPostUrl(`${SHARE_TAGS} ${shareLink()}`)}
              target="_blank" rel="noopener noreferrer"
              className="btn btn-slate px-2 gap-2 whitespace-nowrap">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span className="inline-flex items-center gap-1">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-label="リンク">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                と＃付き
              </span>
            </a>
            <a href={xPostUrl(SHARE_TAGS)}
              target="_blank" rel="noopener noreferrer"
              className="btn btn-slate px-2 gap-2 whitespace-nowrap">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              ＃のみ
            </a>
          </div>
        </div>

        {/* 店舗を探す・予約するところは、1枚の白いカードにまとめる */}
        <section className="card">
          <h2 className="heading px-4 pt-5 pb-2">🔍 店舗在庫を都道府県から探す</h2>
          <div className="px-1.5 sm:px-4">
            <PrefectureMap />
          </div>
          <div className="max-w-2xl mx-auto px-4 pt-4 pb-5">
            <LocateButton />
          </div>
          <a href="/onlinestore" className="text-link justify-between border-t border-gray-200 px-4 py-4">
            <span>🛒 オンライン予約はこちらから</span>
            <span aria-hidden="true">→</span>
          </a>
        </section>
      </div>
      <Sidebar />
    </main>
    </>
  );
}
