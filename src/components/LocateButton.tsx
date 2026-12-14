'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HIDDEN_STORE_IDS } from '@/data/closedStores';
import { calcDistance, handOffCoords } from '@/lib/geo';
import { SUPABASE_URL, SUPABASE_HEADERS } from '@/lib/supabase';

type StorePoint = { id: string; prefecture_code: string; latitude: number; longitude: number };

// 山梨県は全店の位置が未登録なので、県庁の位置で代用する（1店でも登録されたら消してよい）
const EXTRA_POINTS: StorePoint[] = [
  { id: 'yamanashi-office', prefecture_code: 'yamanashi', latitude: 35.664, longitude: 138.568 },
];

// 店舗は1回に1000件までしか返らないので、続きがなくなるまで読む
async function loadStorePoints(): Promise<StorePoint[]> {
  const size = 1000;
  const all: StorePoint[] = [...EXTRA_POINTS];
  for (let offset = 0; ; offset += size) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/stores?select=id,prefecture_code,latitude,longitude&latitude=not.is.null&longitude=not.is.null&prefecture_code=neq.demo&order=id&limit=${size}&offset=${offset}`,
      { headers: SUPABASE_HEADERS }
    );
    if (!res.ok) throw new Error(`stores ${res.status}`);
    const page: StorePoint[] = await res.json();
    all.push(...page);
    if (page.length < size) return all;
  }
}

// いちばん近い店舗がある県のページを、現在地から近い順で開く。位置は端末の中だけで使い、送信しない
export function LocateButton() {
  const router = useRouter();
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  async function openNearest(lat: number, lon: number) {
    try {
      const stores = await loadStorePoints();
      let nearest = '';
      let best = Infinity;
      for (const s of stores) {
        if (HIDDEN_STORE_IDS.has(s.id)) continue;
        const d = calcDistance(lat, lon, s.latitude, s.longitude);
        if (d < best) { best = d; nearest = s.prefecture_code; }
      }
      if (!nearest) throw new Error('no stores');
      handOffCoords(nearest, { lat, lon });
      router.push(`/stock/${nearest}`);
    } catch {
      setError('店舗を読み込めませんでした。もう一度押してください');
      setLocating(false);
    }
  }

  function handleClick() {
    setError('');
    if (!navigator.geolocation) { setError('このブラウザでは現在地を取得できません'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => openNearest(pos.coords.latitude, pos.coords.longitude),
      (e) => {
        setError(e.code === e.PERMISSION_DENIED
          ? '位置情報の取得を許可してください'
          : '現在地を取得できませんでした。もう一度押してください');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div>
      <button type="button" onClick={handleClick} disabled={locating} className="btn btn-choice w-full disabled:opacity-60">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        {locating ? '取得中...' : '現在地から探す'}
      </button>
      <p role="alert" className={error ? 'mt-2 text-center text-sm text-action' : 'hidden'}>{error}</p>
    </div>
  );
}
