'use client';

import { useState } from 'react';
import type { Store, Edition, BonusNote } from '@/types';
import { EDITION_LABELS, BONUS_LABELS, MAX_STOCK_QUANTITY, stockText, toStockRange } from '@/types';
import { SUPABASE_URL, SUPABASE_HEADERS } from '@/lib/supabase';
import { SHARE_TAGS, formatAsOf, shareLink, xPostUrl } from '@/lib/share';

interface Props {
  store: Store;
  onClose: () => void;
  onSuccess: () => void;
}

const EDITIONS: Edition[] = ['first_a', 'first_b', 'normal'];
const BONUSES = Object.keys(BONUS_LABELS) as BonusNote[];

function buildShareUrl(store: Store, edition: Edition, quantity: number, bonus: BonusNote | null) {
  const lines = [
    `【在庫情報】${store.name}`,
    formatAsOf(new Date()),
    `${EDITION_LABELS[edition]}：${stockText(toStockRange(quantity), quantity)}`,
    ...(bonus ? [`3形態特典：${BONUS_LABELS[bonus]}`] : []),
    '',
    SHARE_TAGS,
    shareLink(`/stock/${store.prefecture_code}`),
  ];
  return xPostUrl(lines.join('\n'));
}

const choiceClass = (selected: boolean) =>
  `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selected ? 'bg-choice text-gray-900' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`;

export function UpdateModal({ store, onClose, onSuccess }: Props) {
  const [edition, setEdition] = useState<Edition>('first_a');
  const [quantityText, setQuantityText] = useState('');
  const [bonus, setBonus] = useState<BonusNote | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // 更新が済み、その後に内容を変えていないとき true。続けてXに共有できるよう画面は閉じない
  const [updated, setUpdated] = useState(false);
  const [error, setError] = useState('');

  const quantity = quantityText === '' ? null : Number(quantityText);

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
      setUpdated(true);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新に失敗しました');
    } finally {
      setSubmitting(false);
    }
  }

  const shareClass = 'flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-bold transition-colors';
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
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-md max-h-full overflow-y-auto p-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-900 mb-1">在庫を更新</h2>
        <p className="text-gray-500 text-sm mb-4">{store.name}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">盤種</label>
            <div className="flex gap-2 flex-wrap">
              {EDITIONS.map((ed) => (
                <button key={ed} type="button" aria-pressed={edition === ed}
                  onClick={() => { setEdition(ed); setUpdated(false); }}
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
                className="w-32 bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-base font-bold text-right placeholder-gray-400 placeholder:font-normal focus:outline-none focus:border-choice-dark focus:ring-1 focus:ring-choice-dark" />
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
              className={`w-full py-3 rounded-lg text-lg font-bold transition-colors ${updated ? 'bg-choice/20 text-gray-900' : 'bg-action text-white hover:bg-action-dark disabled:opacity-50'}`}>
              {submitting ? '送信中...' : updated ? '✓ 更新しました' : '更新する'}
            </button>
            <p className="text-xs text-gray-600 mt-2 text-center"><span className="inline-block">※更新するボタンをおしてから、</span><span className="inline-block">Xに共有してください</span></p>
          </div>
          {quantity === null ? (
            <button type="button" disabled className={`${shareClass} bg-gray-200 text-gray-400`}>{shareLabel}</button>
          ) : (
            <a href={buildShareUrl(store, edition, quantity, bonus)}
              // 画面を開いたままでも、押した時点の日時が入るように作り直す
              onClick={(e) => { e.currentTarget.href = buildShareUrl(store, edition, quantity, bonus); }}
              target="_blank" rel="noopener noreferrer"
              className={`${shareClass} bg-slate hover:bg-slate-dark text-white`}>
              {shareLabel}
            </a>
          )}
          <button type="button" onClick={onClose}
            className="w-full py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors">
            {updated ? '閉じる' : 'キャンセル'}
          </button>
        </form>
      </div>
    </div>
  );
}
