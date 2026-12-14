'use client';

import { useState } from 'react';
import Link from 'next/link';
import { REGIONS, PREFECTURES_BY_REGION } from '@/data/prefectures';

type Region = (typeof REGIONS)[number];
type Box = { x: number; y: number; w: number; h: number };

// 地方の色（メンバーカラーを、濃い文字が読める明るさにしたもの）
const REGION_COLORS: Record<Region, { bg: string; border: string; pale: string }> = {
  '北海道・東北': { bg: '#BBA4FA', border: '#A78BF6', pale: '#E0D6FD' }, // 紫
  '関東': { bg: '#74D7EA', border: '#4CC7DE', pale: '#C0EDF6' }, // 水色
  '中部': { bg: '#7FDDA2', border: '#58CC83', pale: '#C5F0D5' }, // 緑
  '関西': { bg: '#F5929C', border: '#EC727F', pale: '#FACED2' }, // 赤
  '中国': { bg: '#BCE36F', border: '#A3D04B', pale: '#E1F2BE' }, // 黄緑
  '四国': { bg: '#F8A5CD', border: '#F084B8', pale: '#FCD6E8' }, // ピンク
  '九州・沖縄': { bg: '#EDF0F3', border: '#CBD2D9', pale: '#F8F9FB' }, // 白（薄いグレー）
};

// 地図の上での県の位置 [左, 上, 幅, 高さ]。1 が1マス分。地方どうしは 0.3 ずつ離している
const TILES: Record<string, [number, number, number, number]> = {
  hokkaido: [11, 0.1, 2.3, 1.5],
  aomori: [11.3, 1.8, 2, 1],
  akita: [11.3, 2.8, 1, 1], iwate: [12.3, 2.8, 1, 1],
  yamagata: [11.3, 3.8, 1, 1], miyagi: [12.3, 3.8, 1, 1],
  fukushima: [11.3, 4.8, 2, 1],
  gunma: [10.3, 6.1, 1, 1], tochigi: [11.3, 6.1, 1, 1], ibaraki: [12.3, 6.1, 1, 2],
  saitama: [10.3, 7.1, 2, 1],
  tokyo: [11.3, 8.1, 1, 1], chiba: [12.3, 8.1, 1, 2],
  kanagawa: [11.3, 9.1, 1, 1],
  niigata: [9, 4.8, 2, 1],
  ishikawa: [7, 5.8, 1, 1], toyama: [8, 5.8, 1, 1], nagano: [9, 5.8, 1, 3.6],
  fukui: [7, 6.8, 1, 1], gifu: [8, 6.8, 1, 2],
  yamanashi: [10, 8.4, 1, 1],
  aichi: [9, 9.4, 1, 1], shizuoka: [10, 9.4, 1, 1],
  hyogo: [4.7, 8.1, 1, 2], kyoto: [5.7, 8.1, 1, 1], shiga: [6.7, 8.1, 1, 1],
  osaka: [5.7, 9.1, 1, 1], nara: [6.7, 9.1, 1, 1], mie: [7.7, 9.1, 1, 2],
  wakayama: [5.7, 10.1, 2, 1],
  yamaguchi: [1.4, 8.1, 1, 2],
  shimane: [2.4, 8.1, 1, 1], tottori: [3.4, 8.1, 1, 1],
  hiroshima: [2.4, 9.1, 1, 1], okayama: [3.4, 9.1, 1, 1],
  ehime: [2.7, 10.4, 1.35, 1], kagawa: [4.05, 10.4, 1.35, 1],
  kochi: [2.7, 11.4, 1.35, 1], tokushima: [4.05, 11.4, 1.35, 1],
  saga: [-0.9, 8.4, 1, 1], fukuoka: [0.1, 8.4, 1, 1],
  nagasaki: [-0.9, 9.4, 1, 1], oita: [0.1, 9.4, 1, 1],
  kumamoto: [-0.9, 10.4, 1, 1], miyazaki: [0.1, 10.4, 1, 1],
  kagoshima: [-0.9, 11.4, 2, 1],
  okinawa: [-0.9, 12.6, 1.3, 1],
};

const ROW = 0.92; // 1マスの高さ（幅に対する比）
const PAD = 0.13; // 地方の下に敷く薄い色が、県のマスからはみ出す幅
const MAP: Box = { x: -1.05, y: -0.05, w: 14.5, h: 13.9 * ROW };
const HEADER = 0.18; // 拡大したとき、上の見出しと「全国」ボタンのために空ける割合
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
  const zoom = Math.min(MAP.w / (right - left + 0.3), (MAP.h * (1 - HEADER)) / (bottom - top + 0.3), MAX_ZOOM);
  const w = MAP.w / zoom;
  const h = MAP.h / zoom;
  return { x: (left + right - w) / 2, y: (top + bottom - h * (1 + HEADER)) / 2, w, h };
}

// 今の表示範囲の中での位置と大きさ
function place(box: Box, view: Box) {
  return {
    left: `${((box.x - view.x) / view.w) * 100}%`,
    top: `${((box.y - view.y) / view.h) * 100}%`,
    width: `${(box.w / view.w) * 100}%`,
    height: `${(box.h / view.h) * 100}%`,
  };
}

function shortName(name: string): string {
  return name === '北海道' ? name : name.replace(/[都府県]$/, '');
}

export function PrefectureMap() {
  const [region, setRegion] = useState<Region | null>(null);
  const view = viewFor(region);
  const zoom = MAP.w / view.w;

  return (
    <div className="max-w-2xl mx-auto">
      <div
        className="relative overflow-hidden"
        style={{ aspectRatio: `${MAP.w} / ${MAP.h}`, containerType: 'inline-size' }}
      >
        {region ? (
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 px-1.5">
            <p className="text-sm font-bold text-gray-900" aria-live="polite">
              {region}：県を選んでください
            </p>
            <button
              type="button"
              onClick={() => setRegion(null)}
              className="shrink-0 min-h-[44px] px-3 rounded-lg bg-choice hover:bg-choice-dark text-gray-900 text-sm font-bold transition-colors"
            >
              ← 全国
            </button>
          </div>
        ) : (
          <p className="absolute left-1.5 top-0 text-lg sm:text-2xl font-bold text-gray-900">
            エリア選択してください
          </p>
        )}
        {REGIONS.map((r) => {
          const active = region === r;
          const hidden = region !== null && !active;
          const color = REGION_COLORS[r];
          const prefs = PREFECTURES_BY_REGION[r];
          return (
            // 全国の地図では、地方のかたまり全体が1つのボタンのように沈む
            <div
              key={r}
              className={`absolute inset-0 pointer-events-none transition duration-500 ease-out motion-reduce:transition-none ${
                hidden ? 'opacity-0' : 'opacity-100'
              } ${region ? '' : 'active:translate-y-[2px] active:duration-75'}`}
              style={region ? undefined : { filter: `drop-shadow(0 2px 0 ${color.border}) drop-shadow(0 1px 2px rgb(0 0 0 / 0.2))` }}
            >
              {prefs.map((pref) => {
                const box = tileBox(pref.code);
                return (
                  <span
                    key={pref.code}
                    aria-hidden="true"
                    onClick={() => setRegion(r)}
                    className={`absolute rounded-[3px] transition-all duration-500 ease-out motion-reduce:transition-none ${
                      region ? 'opacity-0' : 'pointer-events-auto cursor-pointer'
                    }`}
                    style={{
                      ...place({ x: box.x - PAD, y: box.y - PAD, w: box.w + PAD * 2, h: box.h + PAD * 2 }, view),
                      backgroundColor: color.pale,
                    }}
                  />
                );
              })}
              {prefs.map((pref) => {
                const box = tileBox(pref.code);
                const label = shortName(pref.name);
                const charSize = Math.min(0.42, (box.w * 0.84) / label.length);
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
                      setRegion(r);
                    }}
                    className={`absolute p-px transition-all duration-500 ease-out motion-reduce:transition-none ${
                      hidden ? '' : 'pointer-events-auto'
                    }`}
                    style={place(box, view)}
                  >
                    <span
                      className="flex h-full w-full items-center justify-center rounded border text-[9px] font-bold leading-none whitespace-nowrap text-gray-900 transition-all duration-500 ease-out motion-reduce:transition-none hover:brightness-95 active:brightness-90"
                      style={{
                        backgroundColor: color.bg,
                        borderColor: color.border,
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
