import Link from 'next/link';
import type { Metadata } from 'next';
import { getPrefectureByCode, PREFECTURES } from '@/data/prefectures';
import { Sidebar } from '@/components/Sidebar';
import { StoreList } from './StoreList';

interface Props {
  params: Promise<{ prefecture: string }>;
}

export function generateStaticParams() {
  return [
    ...PREFECTURES.map((p) => ({ prefecture: p.code })),
    { prefecture: 'demo' },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { prefecture } = await params;
  const pref = getPrefectureByCode(prefecture);
  if (!pref) return { title: 'TSZ在庫チェッカー' };
  return {
    title: `${pref.name}の在庫 | TSZ在庫チェッカー`,
    description: `timelesz「ザユウノメイ / 本当のことを言うと」の${pref.name}のCDショップ在庫状況`,
  };
}

export default async function PrefecturePage({ params }: Props) {
  const { prefecture } = await params;
  const pref = getPrefectureByCode(prefecture);
  const isDemo = prefecture === 'demo';
  const displayName = pref?.name ?? (isDemo ? '練習用デモ店舗' : '不明');

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
      <div className="flex-1 min-w-0">
        <StoreList
          prefectureCode={prefecture}
          header={
            <>
              <nav className="text-sm text-gray-500">
                <Link href="/" className="inline-block py-2 hover:text-gray-900 transition-colors">ホーム</Link>
                <span className="mx-2">›</span>
                <span className="text-gray-700">{displayName}</span>
              </nav>
              <h1 className="text-2xl font-black text-gray-900">{isDemo ? '✏️' : '💿'} {displayName}の在庫</h1>
              <p className="text-gray-500 text-sm mt-1">{isDemo
                ? '実際の更新操作を練習できます。ここでの更新は本番データには影響しません。'
                : 'timelesz「ザユウノメイ / 本当のことを言うと」の店舗在庫情報を確認・更新できます'}</p>
              <p className="bg-choice-pale rounded-xl px-4 py-3 mt-3 text-sm text-gray-900">
                {isDemo ? (
                  '「更新」ボタンを押して、在庫情報の入力方法を確認できます。'
                ) : (
                  <>
                    <strong>在庫情報を確認したら「更新」ボタンを押して教えてください！</strong><br />
                    みんなで在庫情報を共有しましょう ✨
                  </>
                )}
              </p>
            </>
          }
        />
      </div>
      <Sidebar />
    </main>
  );
}
