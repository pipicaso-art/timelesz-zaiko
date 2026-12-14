// Xに投稿するときのハッシュタグ。トップページの投稿ボタンと、在庫更新画面の共有ボタンで共通
export const SHARE_TAGS = '#TSZ在庫チェッカー #timelesz_ザユウxほんこと #timelesz_ほんこと #TSZ在庫チェッカー_ザユウxほんこと';

export const SITE_URL = 'https://timelesz-zaiko-static.pages.dev';

// 「2/3（水）10:15時点」の形にする。端末の設定にかかわらず日本時間で表す
export function formatAsOf(date: Date) {
  const parts = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short',
    hour: 'numeric', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('month')}/${get('day')}（${get('weekday')}）${Number(get('hour'))}:${get('minute').padStart(2, '0')}時点`;
}

export function xPostUrl(text: string) {
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
}
