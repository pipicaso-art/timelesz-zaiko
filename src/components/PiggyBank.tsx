'use client';

// 「本当のことを言うと貯金」。我慢したことの回数を入れると金額がたまり、
// 横に、その金額で買える通常盤が積み上がっていく。入れた内容はこの端末にだけ残る
import { useEffect, useState } from 'react';
import { Stepper, clamp, yen } from './PurchasePlanner';

const NORMAL_PRICE = 1320; // 通常盤の値段（税込）
// 回数は項目名で覚える（v2）。v1 は項目の並び順で覚えていたので、読み込む時に名前へ直す
const STORE_KEY = 'honkoto-piggy-v2';
const OLD_KEY = 'honkoto-piggy-v1';
const V1_LABELS = [
  'ランチを外食から手作りで浮かせた！', '気が乗らない会社飲み会断った！', '電車乗らずに歩いた！',
  '授業ちゃんと受けた！', 'SNSのアンチスルーした！', 'タクシー我慢して歩いた！',
];
const V1_PRICES = [800, 7000, 300, 100, 300, 1500];

const PRESETS = [
  { label: 'ランチを外食から手作りで浮かせた！', price: 800 },
  { label: '気が乗らない会社飲み会断った！', price: 7000 },
  { label: '電車乗らずに歩いた！', price: 300 },
  { label: '授業ちゃんと受けた！', price: 100 },
  { label: 'タクシー我慢して歩いた！', price: 1500 },
];

type Custom = { label: string; price: number; times: number };
type Saved = { times: number[]; customs: Custom[] };
type Stored = { times: Record<string, number>; customs: Custom[] };
const EMPTY: Saved = { times: PRESETS.map(() => 0), customs: [{ label: '', price: 0, times: 0 }] };

const MAX_SHOWN = 25; // 積み上げて見せる枚数の上限。超えた分は数字で出す

// ピンクの豚の貯金箱のアイコン。ボタンの見出しで使う
export function PiggyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 26" className={className} aria-hidden="true">
      {/* 足 */}
      <rect x="8" y="19" width="4" height="6" rx="1.5" fill="#E77FA8" />
      <rect x="20" y="19" width="4" height="6" rx="1.5" fill="#E77FA8" />
      {/* しっぽ */}
      <path d="M2.5 13c-2-1-1-3.5.8-2.6" fill="none" stroke="#E77FA8" strokeWidth="1.6" strokeLinecap="round" />
      {/* 耳 */}
      <path d="M9 6 10 1.5 14 5z" fill="#E77FA8" />
      {/* からだ */}
      <ellipse cx="15" cy="13" rx="12" ry="9" fill="#F9A8C9" />
      {/* 鼻 */}
      <ellipse cx="27.5" cy="13.5" rx="3" ry="3.4" fill="#F27FAF" />
      <circle cx="26.9" cy="12.6" r=".7" fill="#B94A78" />
      <circle cx="26.9" cy="14.6" r=".7" fill="#B94A78" />
      {/* 目とほっぺ */}
      <circle cx="21.5" cy="10.5" r="1.2" fill="#3A2A33" />
      <ellipse cx="22.5" cy="14.5" rx="1.6" ry="1" fill="#F27FAF" opacity=".7" />
      {/* お金を入れる口と、入るコイン */}
      <rect x="11" y="4.6" width="6" height="1.6" rx=".8" fill="#B94A78" />
      <circle cx="14" cy="2.6" r="2.4" fill="#F7C948" stroke="#E0A82E" strokeWidth=".8" />
    </svg>
  );
}

export function PiggyBank() {
  const [data, setData] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);

  // この端末に残しておいた内容を読み込む
  useEffect(() => {
    try {
      let s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') as Stored | null;
      if (!s) {
        const old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null') as Saved | null;
        if (old && Array.isArray(old.times) && Array.isArray(old.customs)) {
          const times: Record<string, number> = {};
          V1_LABELS.forEach((l, i) => { times[l] = clamp(old.times[i] ?? 0); });
          // なくなった項目に入れていた回数は、自由入力の欄に移して合計を減らさない
          const gone = V1_LABELS.flatMap((l, i) =>
            !PRESETS.some((p) => p.label === l) && times[l] > 0 ? [{ label: l, price: V1_PRICES[i], times: times[l] }] : []);
          const customs = old.customs.filter((c) => c.label || c.price || c.times);
          s = { times, customs: [...gone, ...customs] };
        }
      }
      if (s && s.times && typeof s.times === 'object' && Array.isArray(s.customs)) {
        const t = s.times;
        setData({
          times: PRESETS.map((p) => clamp(t[p.label] ?? 0)),
          customs: s.customs.length ? s.customs : EMPTY.customs,
        });
      }
    } catch { /* 読めなければ空から始める */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const times: Record<string, number> = {};
    PRESETS.forEach((p, i) => { times[p.label] = data.times[i]; });
    localStorage.setItem(STORE_KEY, JSON.stringify({ times, customs: data.customs } satisfies Stored));
    localStorage.removeItem(OLD_KEY);
  }, [data, loaded]);

  const setTimes = (i: number, f: (v: number) => number) =>
    setData((d) => ({ ...d, times: d.times.map((v, j) => (j === i ? f(v) : v)) }));
  const setCustom = (i: number, patch: (c: Custom) => Partial<Custom>) =>
    setData((d) => ({ ...d, customs: d.customs.map((c, j) => (j === i ? { ...c, ...patch(c) } : c)) }));

  const total =
    PRESETS.reduce((t, p, i) => t + p.price * data.times[i], 0) +
    data.customs.reduce((t, c) => t + c.price * c.times, 0);
  const discs = Math.floor(total / NORMAL_PRICE);
  const toNext = NORMAL_PRICE - (total % NORMAL_PRICE);
  const shown = Math.min(discs, MAX_SHOWN);

  return (
    <div className="pt-3 px-3 pb-3">
      <p className="text-center text-xs text-gray-500 mb-3">がまんした回数を入れると、通常盤が積み上がるよ</p>

      {/* たまった金額と、その横に積み上がる通常盤。入力中も見えるよう上に貼りつく */}
      <div className="sticky top-14 z-10 mb-3 flex items-end gap-3 rounded-xl border-2 border-[#F48FB1] bg-[#FFF5F9] px-3 py-2 shadow-sm">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-gray-600">貯まった合計</p>
          <p className="text-3xl font-black text-action leading-tight">{yen(total)}</p>
          <p className="text-sm font-bold text-gray-800">
            通常盤 <span className="text-2xl text-choice-vivid">{discs}</span> 枚分！
          </p>
          <p className="text-[11px] text-gray-500">あと{yen(toNext)}でもう1枚</p>
        </div>
        {/* 通常盤を下から積み上げる */}
        <div className="shrink-0 flex flex-col items-center" aria-hidden="true">
          {discs > MAX_SHOWN && <span className="text-[10px] font-bold text-gray-500">＋{discs - MAX_SHOWN}枚</span>}
          <div className="relative w-12" style={{ height: `${44 + Math.max(0, shown - 1) * 3}px` }}>
            {Array.from({ length: shown }, (_, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src="/editions/zayu-normal.jpg" alt=""
                className="piggy-disc absolute left-0 w-12 h-11 rounded-sm object-cover border border-white shadow"
                style={{ bottom: `${i * 3}px`, transform: `rotate(${((i * 37) % 7) - 3}deg)` }} />
            ))}
            {shown === 0 && <div className="absolute bottom-0 left-0 w-12 h-11 rounded-sm border-2 border-dashed border-gray-300" />}
          </div>
        </div>
      </div>

      {/* 項目と回数 */}
      <ul className="space-y-2">
        {data.customs.map((c, i) => (
          <li key={i} className="rounded-lg bg-white border border-dashed border-gray-300 px-2 py-1.5">
            <input type="text" value={c.label} maxLength={30} placeholder="自由に入力（例：推しカフェ我慢）"
              aria-label="がまんしたこと" onChange={(e) => { const v = e.target.value; setCustom(i, () => ({ label: v })); }}
              className="field w-full min-h-[36px] h-9 px-2 text-sm" />
            <div className="mt-1 flex items-center justify-between gap-1">
              <label className="flex items-center gap-0.5 text-[11px] text-gray-500 whitespace-nowrap">
                1回 ¥
                <input type="number" inputMode="numeric" min={0} value={c.price || ''} placeholder="0"
                  aria-label="1回の金額"
                  onChange={(e) => { const v = Math.max(0, Math.min(999999, Math.floor(Number(e.target.value) || 0))); setCustom(i, () => ({ price: v })); }}
                  className="field w-16 min-h-[36px] h-9 px-1 text-center text-base" />
              </label>
              <Stepper value={c.times} label={c.label || '自由に入れた項目'} onChange={(f) => setCustom(i, (x) => ({ times: f(x.times) }))} />
            </div>
          </li>
        ))}
        <li>
          <button type="button" className="btn btn-plain w-full min-h-[36px] text-xs"
            onClick={() => setData((d) => ({ ...d, customs: [...d.customs, { label: '', price: 0, times: 0 }] }))}>
            ＋ 項目を足す
          </button>
        </li>
        {PRESETS.map((p, i) => (
          <li key={p.label} className="rounded-lg bg-white border border-gray-200 px-2 py-1.5">
            <p className="text-xs font-bold text-gray-900 leading-snug">{p.label}</p>
            <div className="mt-1 flex items-center justify-between gap-1">
              <span className="text-[11px] text-gray-500 whitespace-nowrap">1回 {yen(p.price)}</span>
              <Stepper value={data.times[i]} label={p.label} onChange={(f) => setTimes(i, f)} />
            </div>
          </li>
        ))}
        <li className="flex justify-end">
          <button type="button" className="btn btn-plain min-h-[36px] text-xs text-gray-500"
            onClick={() => { if (confirm('入れた回数と項目を全部消して、0にもどしますか？')) setData(EMPTY); }}>
            0にもどす
          </button>
        </li>
      </ul>

      {/* 貯金を消さないコツ。保存はこの端末のブラウザの中だけなので、消える場面を知らせる */}
      <div className="mt-4 rounded-xl border-2 border-[#F48FB1] bg-[#FFF5F9] p-3 text-[13px] leading-relaxed text-gray-800">
        <p className="text-center text-sm font-bold text-gray-900">💡 貯金を消さないコツ</p>
        <div className="mt-2 flex items-center gap-3">
          {/* ホーム画面に置くと出るアイコン */}
          <span className="shrink-0 flex flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon-192.png" alt="ホーム画面のTSZ在庫のアイコン" className="w-14 h-14 rounded-[14px] shadow" />
            <span className="mt-0.5 text-[10px] font-bold text-gray-600">TSZ在庫</span>
          </span>
          <p>
            貯金は<b>このスマホの中だけ</b>に保存されます。<b className="text-action">ホーム画面に置いて、毎回このアイコンから開く</b>のが安心です。
          </p>
        </div>
        <ul className="mt-2 space-y-1">
          <li><b>iPhone</b>：Safariで開き、共有ボタン → 「ホーム画面に追加」</li>
          <li><b>Android</b>：Chromeで開き、右上の︙ → 「ホーム画面に追加」</li>
        </ul>
        <p className="mt-1 text-[11px] text-gray-500">※iPhoneは、置く前にSafariで入れた分は引き継がれません。先に置いてから貯め始めてね。</p>
        <p className="mt-3 font-bold text-gray-900">⚠️ こんな時は消えたり見えなくなります</p>
        <ul className="mt-1 list-disc pl-5 space-y-0.5">
          <li>履歴やサイトのデータを消した</li>
          <li>iPhoneのSafariで7日間開かなかった</li>
          <li>シークレットモードで開いた</li>
          <li>X内など、いつもと違うアプリで開いた</li>
          <li>機種変更した、別のスマホで開いた</li>
        </ul>
      </div>
      <p className="mt-3 text-[10px] text-gray-400">※入れた内容はこの端末だけに残り、サーバーには送りません。通常盤は1枚 {yen(NORMAL_PRICE)}（税込）で計算しています。</p>
    </div>
  );
}
