/**
 * Cloudflare Pages Function - 管理ページ（店舗管理ツール）のパスワードの関所
 *
 * /admin と /admin.html を開くと、ブラウザがパスワードを聞く（ユーザー名は何でもよい）。
 * パスワードはコードには書かず、Cloudflare の「変数とシークレット」の ADMIN_PASSWORD に入れる。
 * ADMIN_PASSWORD が入っていないときは、だれも開けないようにする。
 *
 * どのページでこの関所が動くかは public/_routes.json で決めている
 * （ふつうのページで動かすと、無料で使える回数をすぐ使い切ってしまうため）。
 */

const ADMIN_PATHS = ['/admin', '/admin/', '/admin.html'];

function sameText(a, b) {
  // 文字の長さや、どこまで合っていたかで答えが漏れないように、最後まで比べる
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function passwordFrom(request) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Basic ')) return null;
  try {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), (c) => c.charCodeAt(0)));
    const i = decoded.indexOf(':');
    return i < 0 ? null : decoded.slice(i + 1);
  } catch {
    return null;
  }
}

function deny(message, ask) {
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' };
  if (ask) headers['WWW-Authenticate'] = 'Basic realm="TSZ admin", charset="UTF-8"';
  return new Response(message, { status: ask ? 401 : 503, headers });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const path = new URL(request.url).pathname;
  if (!ADMIN_PATHS.includes(path)) return next();

  const expected = env.ADMIN_PASSWORD;
  if (!expected) return deny('このページは準備中です。', false);

  const given = passwordFrom(request);
  if (given === null || !sameText(given, expected)) {
    return deny('パスワードが必要です。', true);
  }

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'no-store');
  out.headers.set('X-Robots-Tag', 'noindex');
  return out;
}
