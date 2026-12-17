/**
 * Cloudflare Pages Function - Supabase キャッシュプロキシ
 * GET リクエストを 60 秒キャッシュして Supabase エグレスを削減
 * 予約枚数の集計（reservations）と売上枚数（song_stats）は、変わっても急ぎではないので 5 分
 */

const SUPABASE_URL = 'https://mxplxvthjtxbxehigpki.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_P--sYozZCBfaRs06HPgaQQ_ipkFzEwq';
const CACHE_TTL = 60; // seconds
const LONG_CACHE_TTL = 300; // 予約枚数の集計・売上枚数
const LONG_CACHE_PATHS = ['/rest/v1/reservations', '/rest/v1/song_stats'];
// 予約枚数の合計・分布のまとめ（小さいので短く。入れた・消したがすぐ反映されるように）
const SHORT_CACHE_TTL = 10;
const SHORT_CACHE_PATHS = ['/rest/v1/rpc/reservation_summary'];

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  // /supabase-proxy プレフィックスを除いて Supabase URL を組み立て
  const supabasePath = url.pathname.replace(/^\/supabase-proxy/, '');
  const targetUrl = `${SUPABASE_URL}${supabasePath}${url.search}`;

  const preferHeader = request.headers.get('Prefer') || '';

  const forwardHeaders = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  };
  if (preferHeader) forwardHeaders['Prefer'] = preferHeader;

  // POST / DELETE / PATCH はキャッシュしない（書き込み操作）
  if (request.method !== 'GET') {
    const body = request.body ? await request.text() : undefined;
    const send = (b) => fetch(targetUrl, { method: request.method, headers: forwardHeaders, body: b });

    // 予約枚数の申告には、送った人のIPと端末の特徴を暗号にした文字列（ip_hash・fp_hash）を添える
    const withIp = request.method === 'POST' && supabasePath === '/rest/v1/reservations'
      ? await addIpHash(body, request, context.env)
      : body;
    let res = await send(withIp);
    // データベースに欄がまだ無いときは、足した分を外して送り直す（申告を失敗させない）
    if (withIp !== body && res.status === 400) {
      const text = await res.text();
      res = /ip_hash|fp_hash|device_id/.test(text)
        ? await send(stripExtra(body))
        : new Response(text, { status: res.status, headers: res.headers });
    }
    return new Response(res.body, {
      status: res.status,
      headers: buildResponseHeaders(res),
    });
  }

  // GET: キャッシュをチェック
  const cache = caches.default;
  // URL + Prefer ヘッダーをキャッシュキーに含める
  const cacheKeyUrl = `https://cache-proxy.internal/${encodeURIComponent(targetUrl + '::' + preferHeader)}`;
  const cacheRequest = new Request(cacheKeyUrl);

  // 投稿直後の再読み込み（fetch の cache: 'reload'）は、古いキャッシュを使わず最新を取り直す
  const wantsFresh = /no-cache/i.test(request.headers.get('Cache-Control') || '');
  const cached = wantsFresh ? undefined : await cache.match(cacheRequest);
  if (cached) {
    const headers = new Headers(cached.headers);
    headers.set('X-Cache', 'HIT');
    return new Response(cached.body, { status: cached.status, headers });
  }

  // キャッシュなし → Supabase にフェッチ
  const supabaseRes = await fetch(targetUrl, { headers: forwardHeaders });

  const resHeaders = buildResponseHeaders(supabaseRes);
  const ttl = SHORT_CACHE_PATHS.includes(supabasePath) ? SHORT_CACHE_TTL
    : LONG_CACHE_PATHS.includes(supabasePath) ? LONG_CACHE_TTL : CACHE_TTL;
  resHeaders.set('Cache-Control', `public, max-age=${ttl}`);
  resHeaders.set('X-Cache', 'MISS');

  const body = await supabaseRes.text();

  // 件数だけ取るとき（limit=1 と count=exact）、Supabase は「一部だけ返した」206 を返す。
  // Cloudflare のキャッシュは 206 を残せないので、200 として残す（件数は content-range にそのまま入っている）
  const responseToCache = new Response(body, {
    status: supabaseRes.status === 206 ? 200 : supabaseRes.status,
    headers: resHeaders,
  });

  // 非同期でキャッシュに保存（レスポンスは先に返す）。エラーは残さない（止まっていたのが戻ったらすぐ出るように）
  if (supabaseRes.ok) context.waitUntil(cache.put(cacheRequest, responseToCache.clone()));

  return responseToCache;
}

function buildResponseHeaders(res) {
  const h = new Headers();
  // Supabase から返ってくる重要なヘッダーを転送
  const copy = ['Content-Type', 'Content-Range', 'X-Total-Count', 'Range-Unit'];
  for (const name of copy) {
    const val = res.headers.get(name);
    if (val) h.set(name, val);
  }
  // CORS（同一オリジンなので不要だが念のため）
  h.set('Access-Control-Allow-Origin', '*');
  return h;
}

// IPアドレスはそのまま残さず、秘密の鍵で暗号にした先頭16文字だけを残す
// 鍵は Pages の秘密の値 IP_SALT（無ければ ADMIN_PASSWORD）。どちらも無ければ何も添えない
async function addIpHash(body, request, env) {
  const ip = request.headers.get('CF-Connecting-IP');
  const secret = (env && (env.IP_SALT || env.ADMIN_PASSWORD)) || '';
  let data;
  try { data = JSON.parse(body); } catch { return body; }
  const rows = Array.isArray(data) ? data : [data];
  if (!rows.every((r) => r && typeof r === 'object')) return body;
  // 送る側が自分で書いてきても使わない
  rows.forEach((r) => { delete r.ip_hash; delete r.fp_hash; });
  // 端末のしるしは、長すぎる・変な文字のものは捨てる
  rows.forEach((r) => { if (r.device_id != null && !/^[a-z0-9]{6,40}$/.test(String(r.device_id))) delete r.device_id; });
  if (secret) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const hmac16 = async (text) => {
      const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
      return [...sig].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
    };
    const ipHash = ip ? await hmac16(ip) : null;
    // 端末の特徴：ブラウザ・機種（User-Agent）、言語、通信会社（ASN）、通信の方式。IPが変わっても同じ端末なら同じになりやすい
    const cf = request.cf || {};
    const fp = [
      request.headers.get('User-Agent') || '',
      request.headers.get('Accept-Language') || '',
      cf.asn || '',
      cf.tlsCipher || '',
      cf.tlsVersion || '',
    ].join('|');
    const fpHash = await hmac16('fp:' + fp);
    rows.forEach((r) => { if (ipHash) r.ip_hash = ipHash; r.fp_hash = fpHash; });
  }
  return JSON.stringify(Array.isArray(data) ? rows : rows[0]);
}

// 申告から、足した欄（ip_hash・fp_hash・device_id）を外す
function stripExtra(body) {
  try {
    const data = JSON.parse(body);
    const rows = Array.isArray(data) ? data : [data];
    rows.forEach((r) => { if (r && typeof r === 'object') { delete r.ip_hash; delete r.fp_hash; delete r.device_id; } });
    return JSON.stringify(Array.isArray(data) ? rows : rows[0]);
  } catch { return body; }
}
