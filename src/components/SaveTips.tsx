// 「消さないコツ」の注意書き。貯金と「予約した枚数を記憶」で使う。
// 入れた内容はこの端末のブラウザの中だけに残るので、消える場面と、ホーム画面のアプリで数字が古いときの直し方を知らせる
export function SaveTips({ name, start }: { name: string; start: string }) {
  return (
    <div className="mt-4 rounded-xl border-2 border-[#F48FB1] bg-[#FFF5F9] p-3 text-[13px] leading-relaxed text-gray-800">
      <p className="text-center text-sm font-bold text-gray-900">💡 {name}を消さないコツ</p>
      <div className="mt-2 flex items-center gap-3">
        {/* ホーム画面に置くと出るアイコン */}
        <span className="shrink-0 flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon-192.png" alt="ホーム画面のTSZ在庫のアイコン" className="w-14 h-14 rounded-[14px] shadow" />
          <span className="mt-0.5 text-[10px] font-bold text-gray-600">TSZ在庫</span>
        </span>
        <p>
          {name}は<b>このスマホの中だけ</b>に保存されます。<b className="text-action">ホーム画面に置いて、毎回このアイコンから開く</b>のが安心です。
        </p>
      </div>
      <ul className="mt-2 space-y-1">
        <li><b>iPhone</b>：Safariで開き、共有ボタン → 「ホーム画面に追加」</li>
        <li><b>Android</b>：Chromeで開き、右上の︙ → 「ホーム画面に追加」</li>
      </ul>
      <p className="mt-1 text-[11px] text-gray-500">※iPhoneは、置く前にSafariで入れた分は引き継がれません。先に置いてから{start}。</p>
      <p className="mt-3 font-bold text-gray-900">⚠️ こんな時は消えたり見えなくなります</p>
      <ul className="mt-1 list-disc pl-5 space-y-0.5">
        <li>履歴やサイトのデータを消した</li>
        <li>iPhoneのSafariで7日間開かなかった</li>
        <li>シークレットモードで開いた</li>
        <li>X内など、いつもと違うアプリで開いた</li>
        <li>機種変更した、別のスマホで開いた</li>
      </ul>
      <p className="mt-3 font-bold text-gray-900">🔄 在庫や予約枚数の数字が古いときは</p>
      <p className="mt-1">
        アイコンから開いたアプリは、前に見ていた画面が残っています。戻ってくると数字は自動で最新になりますが、古いままのときは<b>アプリを一度閉じて（画面の下から上にスワイプ）、もう一度アイコンから開いて</b>ね。
      </p>
    </div>
  );
}
