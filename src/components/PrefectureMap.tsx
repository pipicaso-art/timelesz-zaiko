'use client';

import { useState } from 'react';
import Link from 'next/link';
import { REGIONS, PREFECTURES, PREFECTURES_BY_REGION } from '@/data/prefectures';

type Region = (typeof REGIONS)[number];
type Box = { x: number; y: number; w: number; h: number };

// 地方の色（メンバーカラーを、濃い文字が読める明るさにしたもの）
const REGION_COLORS: Record<Region, { bg: string; border: string }> = {
  '北海道・東北': { bg: '#BBA4FA', border: '#A78BF6' }, // 紫
  '関東': { bg: '#74D7EA', border: '#4CC7DE' }, // 水色
  '中部': { bg: '#7FDDA2', border: '#58CC83' }, // 緑
  '関西': { bg: '#F5929C', border: '#EC727F' }, // 赤
  '中国': { bg: '#BCE36F', border: '#A3D04B' }, // 黄緑
  '四国': { bg: '#F8A5CD', border: '#F084B8' }, // ピンク
  '九州・沖縄': { bg: '#EDF0F3', border: '#CBD2D9' }, // 白（薄いグレー）
};

// 地図の上での県の位置 [左, 上, 幅, 高さ]。1 が1マス分
const TILES: Record<string, [number, number, number, number]> = {
  hokkaido: [11, 0, 2.3, 1.5],
  aomori: [11.3, 1.8, 2, 1],
  akita: [11.3, 2.8, 1, 1], iwate: [12.3, 2.8, 1, 1],
  yamagata: [11.3, 3.8, 1, 1], miyagi: [12.3, 3.8, 1, 1],
  fukushima: [11.3, 4.8, 2, 1],
  gunma: [10.3, 5.8, 1, 1], tochigi: [11.3, 5.8, 1, 1], ibaraki: [12.3, 5.8, 1, 2],
  saitama: [10.3, 6.8, 2, 1],
  tokyo: [11.3, 7.8, 1, 1], chiba: [12.3, 7.8, 1, 2],
  kanagawa: [11.3, 8.8, 1, 1],
  niigata: [9.3, 4.8, 2, 1],
  ishikawa: [7.3, 5.8, 1, 1], toyama: [8.3, 5.8, 1, 1], nagano: [9.3, 5.8, 1, 3],
  fukui: [7.3, 6.8, 1, 1], gifu: [8.3, 6.8, 1, 2],
  yamanashi: [10.3, 7.8, 1, 1],
  aichi: [9.3, 8.8, 1, 1], shizuoka: [10.3, 8.8, 1, 1],
  hyogo: [5.3, 7.8, 1, 2], kyoto: [6.3, 7.8, 1, 1], shiga: [7.3, 7.8, 1, 1],
  osaka: [6.3, 8.8, 1, 1], nara: [7.3, 8.8, 1, 1], mie: [8.3, 8.8, 1, 2],
  wakayama: [6.3, 9.8, 2, 1],
  yamaguchi: [2.3, 7.8, 1, 2],
  shimane: [3.3, 7.8, 1, 1], tottori: [4.3, 7.8, 1, 1],
  hiroshima: [3.3, 8.8, 1, 1], okayama: [4.3, 8.8, 1, 1],
  ehime: [3.6, 10.1, 1, 1], kagawa: [4.6, 10.1, 1, 1],
  kochi: [3.6, 11.1, 1, 1], tokushima: [4.6, 11.1, 1, 1],
  saga: [0, 8.4, 1, 1], fukuoka: [1, 8.4, 1, 1],
  nagasaki: [0, 9.4, 1, 1], oita: [1, 9.4, 1, 1],
  kumamoto: [0, 10.4, 1, 1], miyazaki: [1, 10.4, 1, 1],
  kagoshima: [0, 11.4, 2, 1],
  okinawa: [0, 12.7, 1.3, 1],
};

const ROW = 0.84; // 1マスの高さ（幅に対する比）
const MAP: Box = { x: 0, y: 0, w: 13.3, h: 13.7 * ROW };
const MAX_ZOOM = 3.4;

function tileBox(code: string): Box {
  const [x, y, w, h] = TILES[code];
  return { x, y: y * ROW, w, h: h * ROW };
}

// 選んだ地方がちょうど収まる範囲。地方を選んでいなければ日本全体
function viewFor(region: Region | null): Box {
  if (!region) return MAP;
  const boxes = PREFECTURES_BY_REGION[region].map((p) => tileBox(p.code));
  const left = Math.min(...boxes.map((b) => b.x));
  const top = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.w));
  const bottom = Math.max(...boxes.map((b) => b.y + b.h));
  const zoom = Math.min(MAP.w / (right - left + 0.3), MAP.h / (bottom - top + 0.3), MAX_ZOOM);
  const w = MAP.w / zoom;
  const h = MAP.h / zoom;
  return { x: (left + right - w) / 2, y: (top + bottom - h) / 2, w, h };
}

function shortName(name: string): string {
  return name === '北海道' ? name : name.replace(/[都府県]$/, '');
}

export function PrefectureMap() {
  const [region, setRegion] = useState<Region | null>(null);
  const view = viewFor(region);
  const zoom = MAP.w / view.w;

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between gap-2 min-h-[44px] mb-2">
        <p className="text-sm font-bold text-gray-900" aria-live="polite">
          {region ? `${region}：県を選んでください` : '地方を押すとアップになります'}
        </p>
        {region && (
          <button
            type="button"
            onClick={() => setRegion(null)}
            className="shrink-0 min-h-[44px] px-3 rounded-lg bg-choice hover:bg-choice-dark text-gray-900 text-sm font-bold transition-colors"
          >
            ← 全国
          </button>
        )}
      </div>

      <div
        className="relative overflow-hidden"
        style={{ aspectRatio: `${MAP.w} / ${MAP.h}`, containerType: 'inline-size' }}
      >
        {PREFECTURES.map((pref) => {
          const prefRegion = pref.region as Region;
          const box = tileBox(pref.code);
          const label = shortName(pref.name);
          const active = region === prefRegion;
          const hidden = region !== null && !active;
          const charSize = Math.min(0.37, (box.w * 0.84) / label.length);
          return (
            <Link
              key={pref.code}
              href={`/stock/${pref.code}`}
              tabIndex={active ? 0 : -1}
              aria-hidden={!active}
              onClick={(e) => {
                // 全国の地図では県へ移動せず、その地方を拡大する
                if (active) return;
                e.preventDefault();
                setRegion(prefRegion);
              }}
              className={`absolute p-px transition-all duration-500 ease-out motion-reduce:transition-none ${
                hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              style={{
                left: `${((box.x - view.x) / view.w) * 100}%`,
                top: `${((box.y - view.y) / view.h) * 100}%`,
                width: `${(box.w / view.w) * 100}%`,
                height: `${(box.h / view.h) * 100}%`,
              }}
            >
              <span
                className="flex h-full w-full items-center justify-center rounded border text-[9px] font-bold leading-none whitespace-nowrap text-gray-900 transition-all duration-500 ease-out motion-reduce:transition-none hover:brightness-95 active:brightness-90"
                style={{
                  backgroundColor: REGION_COLORS[prefRegion].bg,
                  borderColor: REGION_COLORS[prefRegion].border,
                  borderRadius: zoom > 1 ? 10 : 4,
                  // 拡大したときは文字が大きくなりすぎないように少し抑える
                  fontSize: `${((charSize * (zoom > 1 ? 0.75 : 1)) / view.w) * 100}cqw`,
                }}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 mt-4">
        {REGIONS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={region === r}
            onClick={() => setRegion(region === r ? null : r)}
            className={`min-h-[44px] px-3 rounded-lg border text-sm font-bold text-gray-900 transition hover:brightness-95 ${
              region === r ? 'ring-2 ring-slate ring-offset-1' : ''
            }`}
            style={{ backgroundColor: REGION_COLORS[r].bg, borderColor: REGION_COLORS[r].border }}
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}
