'use client';

// 「本当のことを言うと貯金」。我慢したことの回数を入れると金額がたまり、
// 横に、その金額で買える通常盤が積み上がっていく。入れた内容はこの端末にだけ残る
import { useEffect, useState } from 'react';
import { Stepper, clamp, yen } from './PurchasePlanner';
import { SaveTips } from './SaveTips';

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

export function PiggyBank() {
  const [data, setData] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  // 「0にもどす」の確認。アプリ内ブラウザでは confirm の小窓が出ないので、画面の中で確かめる
  const [askReset, setAskReset] = useState(false);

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
        <li className="flex flex-wrap items-center justify-end gap-2">
          {askReset ? (
            <>
              <span className="text-xs font-bold text-gray-800">全部消して0にもどしますか？</span>
              <button type="button" className="btn btn-plain min-h-[36px] px-3 text-xs" onClick={() => setAskReset(false)}>やめる</button>
              <button type="button" className="btn btn-action min-h-[36px] px-3 text-xs" onClick={() => { setData(EMPTY); setAskReset(false); }}>0にもどす</button>
            </>
          ) : (
            <button type="button" className="btn btn-plain min-h-[36px] text-xs text-gray-500" onClick={() => setAskReset(true)}>
              0にもどす
            </button>
          )}
        </li>
      </ul>

      <SaveTips name="貯金" start="貯め始めてね" />
      <p className="mt-3 text-[10px] text-gray-400">※入れた内容はこの端末だけに残り、サーバーには送りません。通常盤は1枚 {yen(NORMAL_PRICE)}（税込）で計算しています。</p>
    </div>
  );
}
