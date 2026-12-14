// Xに投稿するときのハッシュタグ。トップページの投稿ボタンと、在庫更新画面の共有ボタンで共通
export const SHARE_TAGS = '#TSZ在庫チェッカー #timelesz_ザユウxほんこと #timelesz_ほんこと #TSZ在庫チェッカー_ザユウxほんこと';

export const SITE_URL = 'https://timelesz-zaiko-static.pages.dev';

export function xPostUrl(text: string) {
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
}
