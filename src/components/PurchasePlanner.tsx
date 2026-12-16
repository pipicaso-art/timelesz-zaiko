'use client';

// 「あなたは何派？購入計画してみる」。タイプを選ぶと、買う枚数の内訳と合計金額が出る
// 値段は公式の案内（2026-11-09）から。CDの発売ごとに SKUS と TYPES を差し替える
import { useState } from 'react';

type Sku = 'aBd' | 'aDvd' | 'bBd' | 'bDvd' | 'normal' | 'fcBd' | 'fcDvd';
type Counts = Record<Sku, number>;

const SKUS: { id: Sku; name: string; price: number; fc?: boolean }[] = [
  { id: 'aBd', name: '初回限定盤A（Blu-ray）', price: 1800 },
  { id: 'aDvd', name: '初回限定盤A（DVD）', price: 1800 },
  { id: 'bBd', name: '初回限定盤B（Blu-ray）', price: 1800 },
  { id: 'bDvd', name: '初回限定盤B（DVD）', price: 1800 },
  { id: 'normal', name: '通常盤', price: 1320 },
  { id: 'fcBd', name: 'FC会員限定盤（Blu-ray）', price: 1800, fc: true },
  { id: 'fcDvd', name: 'FC会員限定盤（DVD）', price: 1800, fc: true },
];

const ZERO: Counts = { aBd: 0, aDvd: 0, bBd: 0, bDvd: 0, normal: 0, fcBd: 0, fcDvd: 0 };

type TypeId = 'steady' | 'greedy' | 'stack' | 'mood';
// 選ぶ前のカードの色（明るい色なので、文字は濃い色にする）
const CARD_COLOR: Record<TypeId, string> = {
  steady: '#ADCCF7',
  greedy: '#C3C2C7',
  stack: '#C3B1F0',
  mood: '#53C396',
};

const TYPES: { id: TypeId; name: string; catch: string }[] = [
  { id: 'steady', name: '堅実派', catch: '全部の特典映像を楽しみたい' },
  { id: 'greedy', name: '欲張り派', catch: 'DVDとBlu-rayはどちらも揃えたい' },
  { id: 'stack', name: '積みたい派', catch: 'とにかく売上枚数は愛の数' },
  { id: 'mood', name: '気分派', catch: '気分で決めたい' },
];

export const yen = (n: number) => `¥${n.toLocaleString('ja-JP')}`;

// 3形態同時予約購入特典がもらえるセット数。A・B・通常盤を、同じ映像の種類でそろえた組の数
function bonusSets(c: Counts) {
  const bd = Math.min(c.aBd, c.bBd, c.normal);
  const dvd = Math.min(c.aDvd, c.bDvd, c.normal - bd);
  return bd + dvd;
}

export const clamp = (n: number) => Math.max(0, Math.min(999, Number.isFinite(n) ? Math.floor(n) : 0));

// 枚数の入力。前の値からの変更で渡し、続けて押しても取りこぼさない
export type Change = (update: (v: number) => number) => void;
export function Stepper({ value, onChange, label }: { value: number; onChange: Change; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" onClick={() => onChange((v) => clamp(v - 1))} aria-label={`${label}を1枚減らす`}
        className="w-9 h-9 rounded-lg border border-gray-300 bg-white text-lg font-bold text-gray-700 hover:border-choice-dark">−</button>
      <input type="number" inputMode="numeric" min={0} max={999} value={value} aria-label={`${label}の枚数`}
        onChange={(e) => { const n = clamp(Number(e.target.value)); onChange(() => n); }}
        className="field w-14 min-h-[36px] h-9 text-center px-1 text-base" />
      <button type="button" onClick={() => onChange((v) => clamp(v + 1))} aria-label={`${label}を1枚増やす`}
        className="w-9 h-9 rounded-lg border border-gray-300 bg-white text-lg font-bold text-gray-700 hover:border-choice-dark">＋</button>
    </span>
  );
}

export function PurchasePlanner() {
  const [type, setType] = useState<TypeId | null>(null);
  const [disc, setDisc] = useState<'Bd' | 'Dvd'>('Bd'); // 堅実派が選ぶ映像の種類
  const [stack, setStack] = useState(10); // 積みたい派の通常盤の枚数
  const [mood, setMood] = useState<Counts>(ZERO); // 気分派が自分で入れる枚数

  let counts: Counts = ZERO;
  if (type === 'steady') counts = { ...ZERO, [`a${disc}`]: 1, [`b${disc}`]: 1, normal: 1, [`fc${disc}`]: 1 } as Counts;
  if (type === 'greedy') counts = { aBd: 1, aDvd: 1, bBd: 1, bDvd: 1, normal: 2, fcBd: 1, fcDvd: 1 };
  if (type === 'stack') counts = { ...ZERO, normal: stack };
  if (type === 'mood') counts = mood;

  const lines = SKUS.filter((s) => counts[s.id] > 0);
  const total = lines.reduce((t, s) => t + s.price * counts[s.id], 0);
  const pieces = lines.reduce((t, s) => t + counts[s.id], 0);
  const sets = bonusSets(counts);
  const hasFc = lines.some((s) => s.fc);

  return (
    <div className="pt-3 px-3 pb-3">
      <p className="text-center text-xs text-gray-500 mb-2">当てはまるタイプを選んでね</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {TYPES.map((t) => {
          const on = type === t.id;
          return (
            // 選ぶ前：色の上に胸から上の絵。選ぶと白い地に全身の絵
            <button key={t.id} type="button" onClick={() => setType(t.id)} aria-pressed={on}
              className={`flex flex-col items-center rounded-xl border-2 px-1 pt-2 pb-2 transition-colors ${
                on ? 'border-choice-dark bg-white' : 'border-transparent hover:opacity-90'}`}
              style={on ? undefined : { backgroundColor: CARD_COLOR[t.id] }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={on ? `/planner/${t.id}.png` : `/planner/${t.id}-bust.png`} alt="" className="h-28 w-auto max-w-full object-contain" />
              <span className="mt-1 text-sm font-bold text-gray-900">{t.name}</span>
              <span className={`text-[10px] leading-tight text-center ${on ? 'text-gray-500' : 'text-gray-800'}`}>{t.catch}</span>
            </button>
          );
        })}
      </div>

      {type && (
        <div className="mt-3 rounded-xl bg-gray-50 border border-gray-200 p-3">
          {type === 'steady' && (
            <>
              <p className="text-xs text-gray-600 mb-2">4種類を1枚ずつ。映像はどちらで見る？</p>
              <div className="flex gap-2 mb-3">
                {(['Bd', 'Dvd'] as const).map((d) => (
                  <button key={d} type="button" onClick={() => setDisc(d)} aria-pressed={disc === d}
                    className={`btn flex-1 min-h-[36px] ${disc === d ? 'btn-choice' : 'btn-plain'}`}>
                    {d === 'Bd' ? 'Blu-ray' : 'DVD'}
                  </button>
                ))}
              </div>
            </>
          )}
          {type === 'greedy' && (
            <p className="text-xs text-gray-600 mb-3">
              Blu-ray・DVDの3形態を1セットずつ＋FC限定盤を両方の8枚。3形態特典が2セットもらえます。
            </p>
          )}
          {type === 'stack' && (
            <div className="mb-3">
              <p className="text-xs text-gray-600 mb-2">1枚あたりが一番安い通常盤で積むのがおすすめ。</p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-gray-900">通常盤 ×</span>
                <Stepper value={stack} onChange={(f) => setStack(f)} label="通常盤" />
              </div>
            </div>
          )}
          {type === 'mood' && (
            <div className="mb-3 space-y-1.5">
              <p className="text-xs text-gray-600 mb-1">買いたい枚数を自由に入れてね。</p>
              {SKUS.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2">
                  <span className="min-w-0 text-xs text-gray-800 leading-tight">
                    {s.name}<span className="block text-gray-400">{yen(s.price)}</span>
                  </span>
                  <Stepper value={mood[s.id]} label={s.name} onChange={(f) => setMood((m) => ({ ...m, [s.id]: f(m[s.id]) }))} />
                </div>
              ))}
            </div>
          )}

          {type !== 'mood' && lines.length > 0 && (
            <ul className="text-sm text-gray-800 divide-y divide-gray-200 border-y border-gray-200 mb-2">
              {lines.map((s) => (
                <li key={s.id} className="flex justify-between gap-2 py-1.5">
                  <span>{s.name} ×{counts[s.id]}</span>
                  <span className="shrink-0">{yen(s.price * counts[s.id])}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-bold text-gray-900">合計 {pieces}枚</span>
            <span className="text-2xl font-black text-choice-vivid">{yen(total)}</span>
          </div>
          <p className="text-right text-[11px] text-gray-500">税込</p>
          {sets > 0 && (
            <p className="mt-1 text-xs font-bold text-action">🎁 3形態同時予約購入特典 ×{sets}セット</p>
          )}
          <p className="mt-2 text-[10px] leading-snug text-gray-400">
            ※送料・手数料は含みません。
            {sets > 0 && '3形態特典は、A・B・通常盤を同じお店で同時に予約した場合です（Blu-ray同士・DVD同士の組み合わせ）。'}
            {hasFc && 'FC会員限定盤はファンクラブ会員のみ・12/21（月）23:59まで。'}
          </p>
        </div>
      )}
    </div>
  );
}
