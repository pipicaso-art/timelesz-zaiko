import type { Metadata } from 'next';
import Link from 'next/link';
import { Sidebar } from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'オンライン予約はこちらから | TSZ在庫チェッカー',
  description: 'timelesz「ザユウノメイ / 本当のことを言うと」のオンライン予約リンクです',
};

const FC_EDITIONS = [
  { name: '[CD＋Blu-ray]', detail: 'PROS-5056 / ¥1,800（税込）', url: 'https://famikura-store.jp/s/j/item/detail/PROS-5056' },
  { name: '[CD＋DVD]', detail: 'PROS-5057 / ¥1,800（税込）', url: 'https://famikura-store.jp/s/j/item/detail/PROS-5057' },
];

const ONLINE_STORES = [
  {
    name: 'Amazon',
    url: 'https://www.amazon.co.jp/s?k=%E6%9C%AC%E5%BD%93%E3%81%AE%E3%81%93%E3%81%A8%E3%82%92%E8%A8%80%E3%81%86%E3%81%A8',
    description: 'CD予約・通販',
    icon: '📦',
  },
  {
    name: '楽天ブックス',
    url: 'https://rpx.a8.net/svt/ejp?a8mat=4BGJFV+6CMH2Q+2HOM+BW8O1&rakuten=y&a8ejpredirect=http%3A%2F%2Fhb.afl.rakuten.co.jp%2Fhgc%2F0eac8dc2.9a477d4e.0eac8dc3.0aa56a48%2Fa26111281490_4BGJFV_6CMH2Q_2HOM_BW8O1%3Fpc%3Dhttps%253A%252F%252Fbooks.rakuten.co.jp%252Fsearch%253Fsitem%253Dtimelesz%26m%3Dhttps%253A%252F%252Fbooks.rakuten.co.jp%252Fsearch%253Fsitem%253Dtimelesz',
    description: 'CD予約・通販',
    icon: '🛍️',
  },
  {
    name: 'HMV&BOOKS online',
    url: 'https://www.hmv.co.jp/search/keyword_%E3%82%B6%E3%83%A6%E3%82%A6%E3%83%8E%E3%83%A1%E3%82%A4+%EF%BC%8F+%E6%9C%AC%E5%BD%93%E3%81%AE%E3%81%93%E3%81%A8%E3%82%92%E8%A8%80%E3%81%86%E3%81%A8/sort_datedesc/target_ALL/type_sr/',
    description: 'CD予約・通販',
    icon: '🎶',
  },
  {
    name: 'タワーレコード オンライン',
    url: 'https://tower.jp/',
    description: 'CD予約・通販・特典情報あり',
    icon: '🗼',
  },
  {
    name: 'セブンネットショッピング',
    url: 'https://7net.omni7.jp/search?q=timelesz%EF%BC%8F%E3%82%B6%E3%83%A6%E3%82%A6%E3%83%8E%E3%83%A1%E3%82%A4+%2F+%E6%9C%AC%E5%BD%93%E3%81%AE%E3%81%93%E3%81%A8%E3%82%92%E8%A8%80%E3%81%86%E3%81%A8&search-button=',
    description: 'CD予約・通販',
    icon: '7️⃣',
  },
];

// 別のサイトへ移るリンクの行
function LinkRow({ url, icon, name, detail }: { url: string; icon?: string; name: string; detail: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="text-link gap-3 border-t border-gray-200 px-4 py-3">
      {icon && <span className="text-2xl" aria-hidden="true">{icon}</span>}
      <span className="flex-1 min-w-0">
        {name}
        <span className="block text-xs font-normal text-gray-500 mt-0.5">{detail}</span>
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

export default function OnlineStorePage() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
      <div className="flex-1 min-w-0 space-y-6">
        <section className="card px-4 pt-2 pb-4">
          <nav className="text-sm text-gray-500">
            <Link href="/" className="inline-block py-2 hover:text-gray-900 transition-colors">ホーム</Link>
            <span className="mx-2">›</span>
            <span className="text-gray-700">オンライン予約はこちらから</span>
          </nav>
          <h1 className="text-2xl font-black text-gray-900">🛒 オンライン予約はこちらから</h1>
          <p className="text-gray-500 text-sm mt-1">
            timelesz「ザユウノメイ / 本当のことを言うと」（2027.02.03発売）
          </p>
        </section>

        {/* FC会員限定盤 */}
        <section className="card">
          <div className="px-4 pt-5 pb-4">
            <h2 className="heading">👑 ファンクラブ会員限定盤</h2>
            <p className="text-sm font-bold text-gray-900 mt-2">
              <span className="inline-block">予約期間：2026年11月9日(月)20:00〜</span>
              <span className="inline-block">12月21日(月)23:59まで</span>
            </p>
            <p className="text-xs text-gray-500 mt-2">
              ※受注生産限定。本商品はtimeleszファンクラブ会員様のみ購入可能な限定商品です。一般の音楽ソフト取扱店、ECサイト店での取り扱いはございません。ご注意ください。
            </p>
          </div>
          {FC_EDITIONS.map((e) => (
            <LinkRow key={e.name} url={e.url} name={`${e.name} の予約はこちらから`} detail={e.detail} />
          ))}
        </section>

        {/* 一般予約 */}
        <section className="card">
          <h2 className="heading px-4 pt-5 pb-4">📀 一般予約・購入</h2>
          {ONLINE_STORES.map((store) => (
            <LinkRow key={store.name} url={store.url} icon={store.icon} name={store.name} detail={store.description} />
          ))}
          <p className="border-t border-gray-200 px-4 py-3 text-gray-500 text-xs">
            ※リンク先の在庫・予約状況は変動します。購入前に各サイトでご確認ください。
          </p>
        </section>
        {/* A8.net 楽天アフィリエイト トラッキングピクセル */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {/* @ts-expect-error border is a valid HTML attribute */}
        <img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BGJFV+6CMH2Q+2HOM+BW8O1" alt="" />
      </div>

      <Sidebar />
    </main>
  );
}
