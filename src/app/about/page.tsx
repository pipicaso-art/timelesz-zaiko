import type { Metadata } from 'next';
import Link from 'next/link';
import { Sidebar } from '@/components/Sidebar';

export const metadata: Metadata = {
  title: '当サイトについて | TSZ在庫チェッカー',
  description: 'TSZ在庫チェッカーの目的と運営について',
};

// オリコンの連続1位の記事（数字を変えたら、ここと本文をそろえる）
const ORICON_NEWS = 'https://www.oricon.co.jp/news/2471887/full/';

// お名前の掲載を了承してくださった協力者。了承をもらった方だけ足していく
const CONTRIBUTORS: string[] = [];

// 見出しごとのまとまり。全体は1枚の白地の中に並べる
function Part({ title, sub, children }: { title: string; sub?: boolean; children: React.ReactNode }) {
  return (
    <section className={sub ? 'mt-5' : 'mt-7 pt-6 border-t border-gray-200'}>
      <h2 className={sub ? 'text-base font-bold text-gray-900 mb-2' : 'heading text-lg mb-3'}>{title}</h2>
      <div className="space-y-3 text-[13.5px] leading-relaxed text-gray-800">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
      <div className="flex-1 min-w-0">
        <article className="card px-5 pt-2 pb-7">
          <nav className="text-sm text-gray-500">
            <Link href="/" className="inline-block py-2 hover:text-gray-900 transition-colors">ホーム</Link>
            <span className="mx-2">›</span>
            <span className="text-gray-700">当サイトについて</span>
          </nav>
          <h1 className="text-2xl font-black text-gray-900">当サイトについて</h1>
          <p className="text-gray-500 text-sm mt-1">TSZ在庫チェッカーの目的と運営について</p>

          <Part title="TSZ在庫チェッカーとは">
            <p>
              TSZ在庫チェッカーは、timeleszを応援するファンが個人で運営する<b>非公式のファンサイト</b>です。所属事務所・レコード会社・各販売店とは一切関係ありません。
            </p>
            <p>CDの販売店ごとの在庫状況や特典情報などを、ファンの皆さんが持ち寄り、共有できる場として開設しました。</p>
          </Part>

          <Part title="このサイトで目指していること">
            <p><b>timeleszの作品を、より多くの方に届け、発売週をみんなで盛り上げること。</b></p>
            <p>それが、このサイトを運営する目的のひとつです。</p>
            <p>
              timeleszのシングルは、Sexy Zone時代のデビューシングル「Sexy Zone」（2011年）以来、オリコン週間シングルランキングで29作連続1位を獲得しています（2026年8月発売「消えない花火」時点）。
            </p>
            <p>これまで積み重ねてきた記録を、これからの作品でもつないでいけたらと願っています。</p>
            <p className="text-[12.5px]">
              <a href={ORICON_NEWS} target="_blank" rel="noopener noreferrer" className="text-action underline underline-offset-2">
                オリコンニュース「timelesz、29作連続シングル1位」
              </a>
            </p>
            <p>
              もちろん、応援の仕方やCDの購入枚数は人それぞれです。このサイトは、購入を促したり、たくさん買うことを推奨したりするものではありません。
            </p>
            <p><b>大切なのは、それぞれが無理のない範囲で、自分らしく応援を楽しむこと。</b></p>
            <p>一人ひとりの応援が集まり、作品を盛り上げる力になればうれしく思います。</p>
            <p>
              また、「timelesz project（タイプロ）」をきっかけにファンになった方の中には、アイドルを応援することが初めてという方もいらっしゃると思います。
            </p>
            <p>CDの発売を楽しみに待つこと、お店ごとの特典を調べること、在庫情報を共有すること。</p>
            <p>
              そんな推し活の楽しみ方のひとつとして、ファン歴や応援スタイルを問わず、誰もが気軽に利用できる場所を目指しています。
            </p>
          </Part>

          <Part title="管理人より">
            <Part title="掲載情報について" sub>
              <p>
                当サイトでは、掲載する情報の正確性に配慮していますが、内容の正確性や最新性を完全に保証するものではありません。
              </p>
              <p>発売日・特典・価格・販売状況などについては、必ず各公式サイトや販売店の案内をご確認ください。</p>
              <p>
                また、サイトに掲載している在庫数や予約状況などは、有志のファンの皆さんから寄せられた情報をもとにしています。公式の集計データではなく、実際の販売状況や総予約数を示すものではありません。あらかじめご了承ください。
              </p>
            </Part>

            <Part title="ご協力いただいている皆さまへ" sub>
              <p>
                当サイトの情報共有は、オリコン加盟店をはじめとする販売店の情報を提供してくださる皆さま、在庫状況などを入力してくださる皆さまのご協力によって成り立っています。
              </p>
              <p>情報を寄せてくださるすべての皆さまに、心より感謝申し上げます。</p>
              {CONTRIBUTORS.length > 0 && (
                <>
                  <p className="text-sm text-gray-600">ご協力いただいた方（お名前の掲載を了承いただいた方）</p>
                  <ul className="flex flex-wrap gap-2">
                    {CONTRIBUTORS.map((name) => (
                      <li key={name} className="rounded-full bg-gray-100 px-3 py-1 text-sm">{name}</li>
                    ))}
                  </ul>
                </>
              )}
            </Part>

            <Part title="運営・広告について" sub>
              <p>当サイトは個人で運営しており、サーバー代などの運営費は管理人が負担しています。</p>
              <p>サイトの継続的な運営にかかる費用の一部を補うため、今後、運営状況に応じて広告を追加する場合があります。</p>
              <p>
                なお、<b>サイトの閲覧・利用にあたって、利用者の皆さまに料金が発生することはありません。</b>
              </p>
              <p>これからも、皆さまに安心して利用していただけるサイトを目指して運営してまいります。</p>
            </Part>
          </Part>

          {/* 結びのことば */}
          <p className="mt-7 pt-6 border-t border-gray-200 text-[13.5px] leading-relaxed text-gray-800">
            当サイトは、さまざまな応援スタイルや考え方を尊重しながら、ファン同士が情報を共有できる場でありたいと考えています。
          </p>
        </article>
      </div>

      <Sidebar />
    </main>
  );
}
