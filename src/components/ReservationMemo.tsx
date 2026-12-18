'use client';

// 「あなたの予約枚数を記憶する」。お店のマークを押して、そのお店で予約した枚数と受け取り方を入れて保存する。
// 保存した分は一覧と合計金額で出る。入れた内容はこの端末（ブラウザ）にだけ残り、サーバーには送らない
import { useEffect, useState } from 'react';
import { SaveTips } from './SaveTips';
import { SKUS, ZERO, SkuIcon, SkuLabel, Stepper, clamp, yen, type Counts, type Sku } from './PurchasePlanner';

const STORE_KEY = 'honkoto-reserve-memo-v1';

type StoreId = 'ums' | 'rakuten' | 'tower' | 'amazon' | 'hmv' | 'seven' | 'other' | 'famikura';
type Pickup = 'store' | 'home' | 'konbini';

// お店のマーク。公式のロゴ画像ではなく、お店の名前を色付きの札にしたもの
const STORES: { id: StoreId; name: string; badge: React.ReactNode }[] = [
  { id: 'ums', name: 'UNIVERSAL MUSIC STORE', badge: (
    <span className="flex h-full w-full flex-col items-center justify-center rounded-md bg-[#BFA968] px-1 text-[10px] font-bold leading-tight tracking-wider text-white">
      <span>UNIVERSAL</span><span>MUSIC STORE</span>
    </span>) },
  { id: 'rakuten', name: '楽天ブックス', badge: (
    <span className="flex h-full w-full items-center justify-center rounded-md bg-white text-[13px] font-black text-[#BF0000]">楽天ブックス</span>) },
  { id: 'tower', name: 'TOWER RECORDS', badge: (
    <span className="flex h-full w-full items-center justify-center rounded-md bg-[#FFD400] px-1 text-[13px] font-bold text-[#D6001C]">TOWER RECORDS</span>) },
  { id: 'amazon', name: 'Amazon', badge: (
    <span className="flex h-full w-full items-center justify-center gap-1 rounded-md bg-white">
      <span className="text-[15px] font-black text-gray-900">amazon</span>
      <span className="rounded bg-gray-500 px-1 text-[9px] font-bold text-white">CD</span>
    </span>) },
  { id: 'hmv', name: 'HMV&BOOKS', badge: (
    <span className="flex h-full w-full items-center justify-center rounded-md bg-white">
      <span className="rounded bg-[#D1284A] px-1.5 py-0.5 text-[clamp(11px,3.4vw,13px)] font-bold text-white">HMV&amp;BOOKS</span>
    </span>) },
  { id: 'seven', name: 'セブンネットショッピング', badge: (
    <span className="flex h-full w-full items-center justify-center rounded-md bg-white px-1 text-[11px] font-bold text-[#E60012]">
      <span className="mr-1 text-[15px] font-black text-[#F08300]">7</span>セブンネット
    </span>) },
  { id: 'other', name: 'その他', badge: (
    <span className="flex h-full w-full items-center justify-center rounded-md bg-gray-100 text-[13px] font-bold text-gray-700">その他のお店</span>) },
  // FC会員限定盤はファンクラブでしか買えないので、ファミクラストアだけで選べる
  { id: 'famikura', name: 'ファミクラストア（FC限定）', badge: (
    <span className="flex h-full w-full items-center justify-center rounded-md bg-white text-[13px] font-bold text-[#8B5CC8]">ファミクラストア（FC限定）</span>) },
];

const PICKUPS: { id: Pickup; label: string }[] = [
  { id: 'store', label: '店舗受け取り' },
  { id: 'home', label: '自宅受け取り' },
  { id: 'konbini', label: 'コンビニ受け取り' },
];

// savedAt は、そのお店の記録を入れた（直した）日。一覧に「○月○日現在」と出す
type Entry = { id: string; store: StoreId; otherName?: string; counts: Partial<Counts>; pickup: Pickup; savedAt?: string };
type Saved = { entries: Entry[]; updatedAt: string | null };
type Draft = { id: string | null; store: StoreId; otherName: string; counts: Counts; pickup: Pickup };

const storeName = (e: { store: StoreId; otherName?: string }) =>
  e.store === 'other' ? (e.otherName?.trim() || 'その他') : STORES.find((s) => s.id === e.store)?.name ?? '';
// お店で選べる商品。FC会員限定盤はファミクラストアだけ、ほかのお店はFC以外
const skusFor = (store: StoreId) => SKUS.filter((s) => (store === 'famikura' ? s.fc : !s.fc));
const entryTotal = (c: Partial<Counts>) => SKUS.reduce((t, s) => t + s.price * (c[s.id] ?? 0), 0);

export function ReservationMemo() {
  const [saved, setSaved] = useState<Saved>({ entries: [], updatedAt: null });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [msg, setMsg] = useState('');
  // 「消す」を押した記録。X などのアプリ内ブラウザでは確認の小窓（confirm）が出ずに何も起きないので、画面の中で確かめる
  const [askDel, setAskDel] = useState<string | null>(null);
  const [showTotal, setShowTotal] = useState(false);

  // この端末に残しておいた内容を読み込む
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') as Saved | null;
      if (s && Array.isArray(s.entries)) setSaved({ entries: s.entries, updatedAt: s.updatedAt ?? null });
    } catch { /* 読めなければ空から始める */ }
  }, []);

  function write(entries: Entry[]) {
    const next = { entries, updatedAt: new Date().toISOString() };
    setSaved(next);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { /* 保存できない端末 */ }
  }

  function open(store: StoreId) {
    setMsg('');
    setDraft({ id: null, store, otherName: '', counts: { ...ZERO }, pickup: 'home' });
  }
  function edit(e: Entry) {
    setMsg('');
    setDraft({ id: e.id, store: e.store, otherName: e.otherName ?? '', counts: { ...ZERO, ...e.counts }, pickup: e.pickup });
  }
  function save() {
    if (!draft) return;
    const counts: Partial<Counts> = {};
    skusFor(draft.store).forEach((s) => { if (draft.counts[s.id] > 0) counts[s.id] = draft.counts[s.id]; });
    if (Object.keys(counts).length === 0) { setMsg('枚数を1つ以上入れてね'); return; }
    const entry: Entry = {
      id: draft.id ?? Math.random().toString(36).slice(2) + Date.now().toString(36),
      store: draft.store, counts, pickup: draft.pickup, savedAt: new Date().toISOString(),
      ...(draft.store === 'other' ? { otherName: draft.otherName.trim() } : {}),
    };
    write(draft.id ? saved.entries.map((e) => (e.id === draft.id ? entry : e)) : [...saved.entries, entry]);
    setDraft(null);
    setMsg('保存しました');
  }
  function remove(id: string) {
    setAskDel(null);
    write(saved.entries.filter((e) => e.id !== id));
    if (draft?.id === id) setDraft(null);
  }

  // 「12月18日現在」。日付の記録が無い古い記録は、最後に保存した日を出す
  const dayOf = (e: Entry) => {
    const iso = e.savedAt ?? saved.updatedAt;
    if (!iso) return '';
    const d = new Date(iso);
    return `${d.getMonth() + 1}月${d.getDate()}日現在`;
  };
  const setCount = (id: Sku, f: (v: number) => number) =>
    setDraft((d) => (d ? { ...d, counts: { ...d.counts, [id]: clamp(f(d.counts[id])) } } : d));

  return (
    <div className="p-2.5">
      <p className="text-center text-xs text-gray-500 mb-2">予約したお店を押して、枚数を記録しよう</p>
      <div className="grid grid-cols-2 gap-2">
        {STORES.map((s) => (
          <button key={s.id} type="button" onClick={() => open(s.id)} aria-label={`${s.name}の予約を記録する`}
            className={`h-14 rounded-lg border-2 p-0.5 transition-colors ${draft && !draft.id && draft.store === s.id ? 'border-choice-dark' : 'border-gray-200 hover:border-gray-400'}`}>
            {s.badge}
          </button>
        ))}
      </div>

      {draft && (
        <div className="mt-3 rounded-xl border-2 border-choice-dark bg-gray-50 p-2">
          <p className="text-sm font-bold text-gray-900 mb-2">{storeName(draft)}{draft.id ? 'の記録を直す' : 'で予約した枚数'}</p>
          {draft.store === 'other' && (
            <input type="text" value={draft.otherName} maxLength={30} placeholder="お店の名前（例：ファミクラストア）"
              onChange={(e) => setDraft((d) => (d ? { ...d, otherName: e.target.value } : d))}
              className="field mb-2 w-full text-sm" aria-label="お店の名前" />
          )}
          <div className="space-y-1.5">
            {skusFor(draft.store).map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-1.5">
                <span className="min-w-0 flex items-center gap-1.5 text-gray-800">
                  <SkuIcon icon={s.icon} />
                  <SkuLabel name={s.name} price={s.price} />
                </span>
                <Stepper small value={draft.counts[s.id]} label={s.name} onChange={(f) => setCount(s.id, f)} />
              </div>
            ))}
          </div>
          <p className="mt-3 mb-1 text-xs font-bold text-gray-700">受け取り方</p>
          <div className="grid grid-cols-3 gap-1.5">
            {PICKUPS.map((p) => (
              <button key={p.id} type="button" onClick={() => setDraft((d) => (d ? { ...d, pickup: p.id } : d))} aria-pressed={draft.pickup === p.id}
                className={`btn min-h-[40px] px-1 text-sm ${draft.pickup === p.id ? 'btn-choice' : 'btn-plain'}`}>
                {/* 見出しが「受け取り方」なので、ボタンは「店舗・自宅・コンビニ」だけにする（一覧では「店舗受け取り」と出す） */}
                {p.label.replace('受け取り', '')}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-gray-600">このお店の合計</span>
            <span className="font-bold text-gray-900">{yen(skusFor(draft.store).reduce((t, s) => t + s.price * draft.counts[s.id], 0))}</span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <button type="button" onClick={() => setDraft(null)} className="btn btn-plain min-h-[44px]">やめる</button>
            <button type="button" onClick={save} className="btn btn-action col-span-2 min-h-[44px]">保存</button>
          </div>
        </div>
      )}
      {msg && <p className="mt-2 text-center text-xs font-bold text-action">{msg}</p>}

      <div className="mt-3 rounded-xl border border-gray-200 bg-white">
        {saved.entries.length === 0 ? (
          <p className="p-3 text-center text-xs text-gray-400">まだ記録がありません</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {saved.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-start gap-2 p-2.5">
                <button type="button" onClick={() => edit(e)} className="min-w-0 flex-1 text-left" aria-label={`${storeName(e)}の記録を直す`}>
                  <span className="block text-sm font-bold text-gray-900">{storeName(e)}</span>
                  <span className="block text-xs text-gray-700 leading-relaxed">
                    {SKUS.filter((s) => (e.counts[s.id] ?? 0) > 0).map((s) => (
                      <span key={s.id} className="mr-2.5 inline-block">{s.short}＝{e.counts[s.id]}{s.unit}</span>
                    ))}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-choice-vivid">
                    <span aria-hidden="true">●</span>{PICKUPS.find((p) => p.id === e.pickup)?.label}
                  </span>
                </button>
                <span className="shrink-0 text-right">
                  <span className="block text-[11px] text-gray-500 whitespace-nowrap">{dayOf(e)}</span>
                  <button type="button" onClick={() => setAskDel(e.id)} className="mt-1 min-h-[32px] px-1 text-[11px] text-gray-400 underline">消す</button>
                </span>
                {askDel === e.id && (
                  <span className="basis-full flex items-center justify-end gap-2 text-xs">
                    <span className="font-bold text-gray-800">この記録を消しますか？</span>
                    <button type="button" onClick={() => setAskDel(null)} className="btn btn-plain min-h-[36px] px-3 text-xs">やめる</button>
                    <button type="button" onClick={() => remove(e.id)} className="btn btn-action min-h-[36px] px-3 text-xs">消す</button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        {saved.entries.length > 0 && (
          // 合計は、知りたい人だけが押して見る
          <div className="border-t border-gray-200 p-3">
            <button type="button" onClick={() => setShowTotal((v) => !v)} aria-expanded={showTotal}
              className="w-full text-center text-sm font-bold text-action underline underline-offset-4">
              {showTotal ? '合計をかくす' : '合計を知りたい方はこちら'}
            </button>
            {showTotal && (
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-sm font-bold text-gray-900">合計</span>
                <span className="text-2xl font-black text-choice-vivid">{yen(saved.entries.reduce((t, e) => t + entryTotal(e.counts), 0))}</span>
              </div>
            )}
          </div>
        )}
      </div>
      <SaveTips name="記録" start="記録し始めてね" />
      <p className="mt-3 text-[10px] leading-snug text-gray-400">
        ※記録はこのスマホ（ブラウザ）の中だけに保存され、ほかの人には見えません。記録を押すと直せます。送料・手数料は含みません。
      </p>
    </div>
  );
}
