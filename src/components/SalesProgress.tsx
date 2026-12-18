'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useRefreshOnReturn } from '@/lib/useRefreshOnReturn';
import { MemberWalkAnimation } from './MemberWalkAnimation';
import { ReservationCounter } from './ReservationCounter';
import { SUPABASE_URL, SUPABASE_HEADERS } from '@/lib/supabase';

interface SongStats {
  billboard_count: number;
  own_count: number;
  target: number;
  updated_at: string;
  own_date: string | null;
  billboard_date: string | null;
}

function ProgressBar({ current, target, color }: { current: number; target: number; color: string }) {
  const pct = Math.min((current / target) * 100, 100);
  const exceeded = current >= target;
  return (
    <div className="relative h-3 bg-white border border-choice/40 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      {exceeded && (
        <span className="absolute right-1 top-1/2 -translate-y-1/2 text-xs">⭐</span>
      )}
    </div>
  );
}

function formatCount(n: number) {
  return n.toLocaleString('ja-JP');
}

function formatDate(d: string | null) {
  if (!d) return null;
  // "2026-08-02" → "2026/08/02現在"
  return d.replace(/-/g, '/') + '現在';
}

// children は、売上枚数と一緒に折りたたんでおくご案内（特典や予約期間など）
export function SalesProgress({ children }: { children?: ReactNode }) {
  const [stats, setStats] = useState<SongStats | null>(null);

  const load = useCallback(() => {
    fetch(
      `${SUPABASE_URL}/rest/v1/song_stats?select=*&order=id.desc&limit=1`,
      { headers: SUPABASE_HEADERS }
    )
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setStats(data[0]);
      })
      .catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);
  // ホーム画面のアプリに戻ってきたら取り直す
  useRefreshOnReturn(load);

  if (!stats) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm animate-pulse">
        <div className="h-4 bg-gray-100 rounded w-1/3 mb-4" />
        <div className="h-3 bg-gray-100 rounded mb-2" />
        <div className="h-3 bg-gray-100 rounded" />
      </div>
    );
  }

  const billboardPct = ((stats.billboard_count / stats.target) * 100).toFixed(1);
  const ownPct = ((stats.own_count / stats.target) * 100).toFixed(1);

  const sales = (
    <>
      <p className="text-xs text-gray-400 text-right mt-1 mb-2">目標 {formatCount(stats.target)}枚</p>
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <a href="https://www.billboard-japan.com/" target="_blank" rel="noopener noreferrer"
              className="text-sm font-medium text-gray-700 hover:underline hover:text-gray-900 transition-colors">
              Billboard Japan ↗
            </a>
            <span className="text-sm font-bold text-gray-900">
              {formatCount(stats.billboard_count)}
              <span className="text-gray-400 font-normal text-xs ml-1">/ {formatCount(stats.target)}</span>
            </span>
          </div>
          <ProgressBar current={stats.billboard_count} target={stats.target} color="bg-choice" />
          {formatDate(stats.billboard_date) && (
            <p className="text-xs text-gray-400 mt-1">{formatDate(stats.billboard_date)}</p>
          )}
          {stats.billboard_count >= stats.target && (
            <p className="text-xs text-gray-900 mt-1 font-medium">🎉 目標達成！</p>
          )}
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-700">オリコン</span>
            <span className="text-sm font-bold text-gray-700">
              {formatCount(stats.own_count)}
              <span className="text-gray-400 font-normal text-xs ml-1">/ {formatCount(stats.target)} ({ownPct}%)</span>
            </span>
          </div>
          <ProgressBar current={stats.own_count} target={stats.target} color="bg-blue-400" />
          {formatDate(stats.own_date) && (
            <p className="text-xs text-gray-400 mt-1">{formatDate(stats.own_date)}</p>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-3">※各チャートの公式集計</p>
    </>
  );

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 bg-white">
        <MemberWalkAnimation />
      </div>
      <div className="p-5">
        <ReservationCounter sales={sales} notes={children} />
      </div>
    </div>
  );
}
