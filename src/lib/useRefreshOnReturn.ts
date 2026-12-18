'use client';

// ホーム画面のアイコンから開いたアプリは、前に開いた画面がそのまま残っていて、
// 開き直しても最初の読み込みが走らない（数字が古いまま）。
// 画面に戻ってきたとき（別のアプリから戻る・スマホのロックを解く）に、データを取り直す
import { useEffect, useRef } from 'react';

const MIN_GAP_MS = 15_000; // 続けて何度も取り直さないよう、前回から15秒は空ける

export function useRefreshOnReturn(refresh: () => void) {
  const fn = useRef(refresh);
  fn.current = refresh;
  useEffect(() => {
    let last = Date.now();
    const run = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - last < MIN_GAP_MS) return;
      last = Date.now();
      fn.current();
    };
    // 戻るボタンなどで、前の画面がそのまま出たとき
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) { last = 0; run(); } };
    document.addEventListener('visibilitychange', run);
    window.addEventListener('pageshow', onShow);
    return () => {
      document.removeEventListener('visibilitychange', run);
      window.removeEventListener('pageshow', onShow);
    };
  }, []);
}
