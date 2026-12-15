import { PurchasePlanner } from './PurchasePlanner';

// 発売形態の説明（トップページの動画の下）。CDの発売ごとに、画像（public/editions/）と中身を差し替える
// 中身は公式の案内（BONUS_URL）から写している
const BONUS_URL = 'https://www.universal-music.co.jp/timelesz/news/2026-11-09/';

type Edition = {
  name: string;
  image: string;
  logo?: boolean; // ロゴ画像のときは、余白を付けて丸ごと見せる
  head: string; // 表の見出しの色（文字は白）
  pale: string; // 表の中身の薄い色
  price: string;
};

const EDITIONS: Edition[] = [
  { name: '初回限定盤A', image: '/editions/zayu-a.jpg', head: 'bg-[#D3202A]', pale: 'bg-[#FDECEC]', price: '¥1,800' },
  { name: '初回限定盤B', image: '/editions/zayu-b.jpg', head: 'bg-[#3E9C8C]', pale: 'bg-[#E8F5F2]', price: '¥1,800' },
  { name: '通常盤', image: '/editions/zayu-normal.jpg', head: 'bg-[#34435A]', pale: 'bg-[#ECEFF3]', price: '¥1,320' },
  { name: 'FC会員限定盤', image: '/editions/famikura-store.png', logo: true, head: 'bg-[#8B5CC8]', pale: 'bg-[#F2ECFA]', price: '¥1,800' },
];

// 表の行。並びは EDITIONS と同じ（A / B / 通常 / FC）
const ROWS: { label: string; cells: string[] }[] = [
  { label: '形態', cells: ['CD＋Blu-ray\nCD＋DVD', 'CD＋Blu-ray\nCD＋DVD', 'CDのみ', 'CD＋Blu-ray\nCD＋DVD'] },
  { label: '曲', cells: [
    'ザユウノメイ\n本当のことを言うと\n大怪盗',
    '本当のことを言うと\nザユウノメイ\nAvocado',
    'ザユウノメイ\n本当のことを言うと\n45\nStill us',
    'ザユウノメイ\n本当のことを言うと',
  ] },
  { label: '映像', cells: [
    '「ザユウノメイ」MV\nMV Dance edit ver.\nメイキング\nジャケット撮影の裏側',
    '「本当のことを言うと」MV\nMV メンバーソロver.×7種\nメイキング',
    '—',
    '人生は一度きり！\ntimeleszミッションすごろく！',
  ] },
  { label: '封入特典', cells: [
    'ステッカーシート ver.A',
    'ステッカーシート ver.B',
    '初回仕様：\n20P歌詞ブックレット\nステッカーシート ver.C',
    '32Pフォトブック\nメッセージ入り\nフォトカード×7種',
  ] },
  { label: '仕様', cells: ['—', '—', '天地空きスリーブ\n両面ジャケット', 'トールケースサイズのBOX'] },
  { label: '買える所', cells: ['CDショップ・通販', 'CDショップ・通販', 'CDショップ・通販', 'ファミクラストアのみ\n受注生産\n12/21（月）23:59まで'] },
];

// FC限定盤の予約ページ。いまは Blu-ray の方へ案内している（DVD は PROS-5057）
const FC_URL = 'https://famikura-store.jp/s/j/item/detail/PROS-5056';

export function EditionGuide() {
  return (
    <section className="mb-5" aria-labelledby="edition-guide">
      <h2 id="edition-guide" className="text-base font-bold text-gray-900">💿 発売形態</h2>
      <p className="text-[11px] text-gray-400 mt-0.5 mb-3">
        ※このCD画像はファンサイトのため、イメージです。特典の詳細は画像を押して確認してください。
      </p>

      <ul className="grid grid-cols-4 gap-1.5 sm:gap-3">
        {EDITIONS.map((e) => (
          <li key={e.name}>
            {/* 画像を押すと、公式サイトの特典の詳細へ */}
            <a href={BONUS_URL} target="_blank" rel="noopener noreferrer"
              className="block rounded-lg sm:rounded-xl overflow-hidden border border-gray-200 bg-white hover:opacity-90 transition-opacity"
              aria-label={`${e.name}の特典詳細（公式サイト）`}>
              <img src={e.image} alt="" loading="lazy"
                className={`block w-full aspect-square ${e.logo ? 'object-contain p-1 sm:p-2' : 'object-cover'}`} />
            </a>
            <p className="mt-1 text-center text-[10px] sm:text-sm font-bold text-gray-900 leading-tight">{e.name}</p>
          </li>
        ))}
      </ul>

      {/* お知らせ。FC限定盤の申込の締め切り */}
      <a href={FC_URL} target="_blank" rel="noopener noreferrer"
        className="mt-3 flex items-center gap-2 min-h-[44px] rounded-xl border-2 border-action bg-white pl-2 overflow-hidden"
        aria-label="TOPIX：FC限定は12月21日（月）まで！予約はこちら">
        <span className="shrink-0 rounded-full bg-action px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">TOPIX</span>
        {/* 右から左へ流れ続ける文字。同じ文を2つ並べて、切れ目なくつなぐ */}
        <span className="min-w-0 flex-1 overflow-hidden" aria-hidden="true">
          <span className="marquee flex w-max">
            {[0, 1].map((i) => (
              <span key={i} className="pr-12 text-sm font-bold whitespace-nowrap">
                <span className="text-gray-900">FC限定は12月21日（月）まで！</span>
                <span className="text-action ml-3">予約はこちら →</span>
              </span>
            ))}
          </span>
        </span>
      </a>

      {/* 押すと開く比べる表。スマホでは指で横に動かして見る */}
      <details className="group mt-3 rounded-xl group-open:border-0 open:border open:border-gray-300">
        <summary className="btn btn-choice w-full cursor-pointer list-none text-[15px] shadow-sm [&::-webkit-details-marker]:hidden group-open:rounded-b-none">
          <span className="transition-transform group-open:rotate-180" aria-hidden="true">▼</span>
          <span className="group-open:hidden">4つの違いを表で見比べる</span>
          <span className="hidden group-open:inline">表を閉じる</span>
        </summary>
        <p className="sm:hidden text-center text-[11px] text-gray-400 mt-2 mb-2">← 指で横に動かして見られます →</p>
        <div className="overflow-x-auto pr-2 pb-2">
          <table className="min-w-[700px] w-full border-separate border-spacing-1 text-xs leading-snug">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 shadow-[0_0_0_4px_#fff] bg-white w-14" />
                {EDITIONS.map((e) => (
                  <th key={e.name} className={`${e.head} text-white rounded-lg px-2 py-2 font-bold text-sm`}>{e.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th className="sticky left-0 z-10 shadow-[0_0_0_4px_#fff] bg-gray-100 px-1 text-gray-600 font-bold">値段</th>
                {EDITIONS.map((e) => (
                  <td key={e.name} className={`${e.pale} rounded-lg px-2 py-2 text-center text-lg font-bold text-gray-900`}>
                    {e.price}<span className="block text-[10px] font-normal text-gray-500">税込</span>
                  </td>
                ))}
              </tr>
              {ROWS.map((r) => (
                <tr key={r.label}>
                  <th className="sticky left-0 z-10 shadow-[0_0_0_4px_#fff] bg-gray-100 px-1 text-gray-600 font-bold">{r.label}</th>
                  {r.cells.map((c, i) => (
                    <td key={i} className={`${EDITIONS[i].pale} rounded-lg px-2 py-2 text-center text-gray-800 whitespace-pre-line align-middle`}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[11px] text-gray-400 mt-1 px-1">※全形態にシリアルコード入りプレイリストカード封入</p>
        </div>
        <a href="/onlinestore" className="text-link justify-between border-t border-gray-200 px-3">
          <span>🛒 オンライン予約はこちら</span>
          <span aria-hidden="true">→</span>
        </a>
      </details>

      {/* 購入計画。押すと開いて、タイプごとの枚数と金額が出る */}
      <details className="group/plan mt-3 rounded-xl open:border open:border-gray-300">
        <summary className="btn btn-choice w-full cursor-pointer list-none text-sm sm:text-[15px] whitespace-nowrap shadow-sm [&::-webkit-details-marker]:hidden group-open/plan:rounded-b-none">
          <span className="transition-transform group-open/plan:rotate-180" aria-hidden="true">▼</span>
          <span>💰 あなたは何派？購入計画してみる</span>
        </summary>
        <PurchasePlanner />
      </details>

    </section>
  );
}
