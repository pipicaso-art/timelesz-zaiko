'use client';

import { useState } from 'react';
import type { Store, Edition, StockRange, BonusNote } from '@/types';
import { EDITION_LABELS, BONUS_LABELS, MAX_STOCK_QUANTITY, stockText, toStockRange } from '@/types';
import { SUPABASE_URL, SUPABASE_HEADERS } from '@/lib/supabase';
import { SHARE_TAGS, formatAsOf, shareLink, xPostUrl } from '@/lib/share';

type KnownStock = Partial<Record<Edition, { quantity_range: StockRange; quantity: number | null }>>;

interface Props {
  store: Store;
  stock: KnownStock; // すでに報告されている、この店舗の在庫
  knownBonus: BonusNote | null;
  onClose: () => void;
  onSuccess: () => void;
}

const EDITIONS: Edition[] = ['first_a', 'first_b', 'normal'];
const BONUSES = Object.keys(BONUS_LABELS) as BonusNote[];

// 3形態すべての在庫を並べる。報告がない形態は「未更新」
function buildShareUrl(store: Store, stock: KnownStock, bonus: BonusNote | null) {
  const lines = [
    `【在庫情報】${store.name}`,
    formatAsOf(new Date()),
    ...EDITIONS.map((ed) => {
      const entry = stock[ed];
      return `${EDITION_LABELS[ed]}：${entry ? stockText(entry.quantity_range, entry.quantity) : '未更新'}`;
    }),
    ...(bonus ? [`3形態特典：${BONUS_LABELS[bonus]}`] : []),
    '',
    SHARE_TAGS,
    shareLink(`/stock/${store.prefecture_code}`),
  ];
  return xPostUrl(lines.join('\n'));
}

const choiceClass = (selected: boolean) =>
  `btn ${selected ? 'btn-choice border border-choice' : 'btn-plain'}`;

export function UpdateModal({ store, stock, knownBonus, onClose, onSuccess }: Props) {
  const [edition, setEdition] = useState<Edition>('first_a');
  const [quantityText, setQuantityText] = useState('');
  const [bonus, setBonus] = useState<BonusNote | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // 更新が済み、その後に内容を変えていないとき true。続けてXに共有できるよう画面は閉じない
  const [updated, setUpdated] = useState(false);
  const [error, setError] = useState('');
  // この画面で送った在庫。一覧の読み直しを待たずに、Xの投稿へ入れる
  const [sent, setSent] = useState<KnownStock>({});

  const quantity = quantityText === '' ? null : Number(quantityText);

  const shareStock: KnownStock = { ...stock, ...sent };
  if (quantity !== null) shareStock[edition] = { quantity_range: toStockRange(quantity), quantity };
  const shareBonus = bonus ?? knownBonus;

  function handleQuantityChange(value: string) {
    // 全角の数字でも入力できるように半角へそろえ、数字以外は取り除く
    const digits = value.normalize('NFKC').replace(/[^0-9]/g, '');
    setQuantityText(digits.slice(0, String(MAX_STOCK_QUANTITY).length));
    setUpdated(false);
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || updated) return;
    if (quantity === null) {
      setError('在庫数を入力してください（在庫なしは0）');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/stock_updates`, {
        method: 'POST',
        headers: { ...SUPABASE_HEADERS, Prefer: 'return=representation' },
        body: JSON.stringify({
          store_id: store.id,
          edition,
          quantity_range: toStockRange(quantity),
          quantity,
          note: bonus,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || '更新に失敗しました');
      }
      setSent((prev) => ({ ...prev, [edition]: { quantity_range: toStockRange(quantity), quantity } }));
      setUpdated(true);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新に失敗しました');
    } finally {
      setSubmitting(false);
    }
  }

  const shareClass = 'btn w-full';
  const shareLabel = (
    <>
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
      Xに在庫共有する
    </>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md max-h-full overflow-y-auto p-6 shadow-xl">
        <h2 className="heading mb-1">✏️ 在庫を更新</h2>
        <p className="text-gray-500 text-sm mb-4">{store.name}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">盤種</label>
            <div className="flex gap-2 flex-wrap">
              {EDITIONS.map((ed) => (
                <button key={ed} type="button" aria-pressed={edition === ed}
                  onClick={() => {
                    if (ed === edition) return;
                    setEdition(ed);
                    // 更新が済んだ枚数を、次に選んだ盤種の枚数と取り違えないように空にする
                    if (updated) setQuantityText('');
                    setUpdated(false);
                  }}
                  className={choiceClass(edition === ed)}>
                  {EDITION_LABELS[ed]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="stock-quantity" className="block text-sm font-medium text-gray-700 mb-2">在庫数</label>
            <div className="flex items-center gap-2">
              <input id="stock-quantity" type="text" inputMode="numeric" autoComplete="off"
                value={quantityText} onChange={(e) => handleQuantityChange(e.target.value)}
                placeholder="例：30"
                className="field w-32 px-3 text-base font-bold text-right placeholder:font-normal" />
              <span className="text-sm text-gray-700">枚</span>
            </div>
            <p className="text-xs text-gray-500 mt-1.5">だいたいの数でOK。在庫なしは0を入力</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">3形態特典（わかる場合）</label>
            <div className="flex gap-2 flex-wrap">
              {BONUSES.map((b) => (
                <button key={b} type="button" aria-pressed={bonus === b}
                  onClick={() => { setBonus(bonus === b ? null : b); setUpdated(false); }}
                  className={choiceClass(bonus === b)}>
                  {BONUS_LABELS[b]}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="pt-1">
            <button type="submit" disabled={submitting || updated}
              className={`btn w-full !text-lg py-2.5 ${updated ? 'bg-choice/20 text-gray-900' : 'btn-action disabled:opacity-50'}`}>
              {submitting ? '送信中...' : updated ? '✓ 更新しました' : '更新する'}
            </button>
            <p className="text-xs text-gray-600 mt-2 text-center"><span className="inline-block">※更新するボタンをおしてから、</span><span className="inline-block">Xに共有してください</span></p>
          </div>
          {Object.keys(shareStock).length === 0 ? (
            <button type="button" disabled className={`${shareClass} bg-gray-200 text-gray-400`}>{shareLabel}</button>
          ) : (
            <a href={buildShareUrl(store, shareStock, shareBonus)}
              // 画面を開いたままでも、押した時点の日時が入るように作り直す
              onClick={(e) => { e.currentTarget.href = buildShareUrl(store, shareStock, shareBonus); }}
              target="_blank" rel="noopener noreferrer"
              className={`${shareClass} btn-slate`}>
              {shareLabel}
            </a>
          )}
          <button type="button" onClick={onClose}
            className="btn btn-plain w-full">
            {updated ? '閉じる' : 'キャンセル'}
          </button>
        </form>
      </div>
    </div>
  );
}
