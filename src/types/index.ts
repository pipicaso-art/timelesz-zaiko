export type StockRange =
  | '500+'
  | '200-499'
  | '30-199'
  | '1-29'
  | 'none'
  | 'unknown';

export type Edition =
  | 'first_a'
  | 'first_b'
  | 'normal';

export const EDITION_LABELS: Record<Edition, string> = {
  first_a: '初回A',
  first_b: '初回B',
  normal: '通常',
};

// 3形態特典の有無。在庫報告の note にこの文字のまま保存する（以前の自由記入のメモは画面に出さない）
export type BonusNote = '3形態特典あり' | '3形態特典なし';

export const BONUS_LABELS: Record<BonusNote, string> = {
  '3形態特典あり': 'あり',
  '3形態特典なし': 'なし',
};

export function isBonusNote(note: string | null | undefined): note is BonusNote {
  return note != null && Object.keys(BONUS_LABELS).includes(note);
}

export const STOCK_RANGE_LABELS: Record<StockRange, string> = {
  '500+': '500枚以上',
  '200-499': '200-499枚',
  '30-199': '30-199枚',
  '1-29': '1-29枚',
  none: '在庫なし',
  unknown: '未更新',
};

// 入力できる在庫枚数の上限（Supabaseの stock_updates_quantity_check と同じ値にする）
export const MAX_STOCK_QUANTITY = 9999;

// 入力された枚数から、色分けと並び順に使う区分を決める
export function toStockRange(quantity: number): StockRange {
  if (quantity >= 500) return '500+';
  if (quantity >= 200) return '200-499';
  if (quantity >= 30) return '30-199';
  if (quantity >= 1) return '1-29';
  return 'none';
}

// 枚数がわかる報告は枚数を、以前の報告（区分だけ）は区分の名前を表示する
export function stockText(range: StockRange, quantity?: number | null): string {
  return quantity ? `${quantity}枚` : STOCK_RANGE_LABELS[range] ?? range;
}

// 在庫が多いほど濃いターコイズにする
export const STOCK_RANGE_COLORS: Record<StockRange, string> = {
  '500+': 'bg-choice text-gray-900',
  '200-499': 'bg-[#8CECE2] text-gray-900',
  '30-199': 'bg-[#BDF4EE] text-gray-900',
  '1-29': 'bg-[#E2FAF8] text-gray-900',
  none: 'bg-slate text-white',
  unknown: 'bg-gray-600 text-gray-300',
};

// この日時より前の在庫報告（前作「消えない花火」のもの）は画面に出さない。記録はデータベースに残っている。
// 在庫をまた最初の状態に戻したいときは、この日時を新しくする
export const STOCK_RESET_AT = '2026-12-14T06:25:00Z';

export interface Store {
  id: string;
  name: string;
  prefecture: string;
  prefecture_code: string;
  address?: string;
  url?: string;
  latitude?: number | null;
  longitude?: number | null;
  oricon?: boolean;
  billboard?: boolean;
  created_at?: string;
}

export interface StockUpdate {
  id: string;
  store_id: string;
  edition: Edition;
  quantity_range: StockRange;
  note?: string;
  created_at: string;
  store?: Store;
}

export interface StoreStock {
  store: Store;
  stock: Partial<Record<Edition, StockUpdate>>;
}

export interface Prefecture {
  name: string;
  code: string;
  region: string;
}
