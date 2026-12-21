/**
 * Worker entry. Static assets are served by the platform; only /decks and
 * /decks/* run through this Worker first (see run_worker_first in
 * wrangler.jsonc) so they can sit behind a password.
 *
 * The password is checked on the server. Only its SHA-256 hash lives in the
 * code, and a successful login sets an HttpOnly cookie for 7 days.
 */

// SHA-256 of the decks password
const PASSWORD_SHA256 = '97eb273dcf79b52b8904b9dcf9e34edebc019bbf009a5a7c1b50e892fe647e48';
const COOKIE = 'gte_decks';
const MAX_AGE = 60 * 60 * 24 * 7;

const sha256 = async (text) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

// Constant-time string compare
const safeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const sessionToken = () => sha256(`${PASSWORD_SHA256}:gte-decks-session`);

const getCookie = (request, name) => {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return '';
};

const loginPage = (error) =>
  new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>gte.studio decks - password</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07080A;color:#E9EDE8;font:16px/1.5 -apple-system,Helvetica,Arial,sans-serif;padding:20px}
form{width:100%;max-width:360px;background:#0E1114;border:1px solid #1d2429;border-radius:12px;padding:28px}
h1{font-size:20px;margin:0 0 6px}p{margin:0 0 18px;color:#AEB8B4;font-size:14px}
input{width:100%;padding:12px 14px;border-radius:8px;border:1px solid #2a343b;background:#07080A;color:#E9EDE8;font-size:16px}
input:focus{outline:2px solid #10B981;border-color:#10B981}
button{margin-top:14px;width:100%;padding:12px;border:0;border-radius:8px;background:#10B981;color:#07080A;font-weight:600;font-size:16px;cursor:pointer}
.err{color:#f87171;font-size:14px;margin:12px 0 0}
</style></head><body>
<form method="POST" autocomplete="off">
<h1>gte.studio decks</h1><p>Enter the password to view these pages.</p>
<input type="password" name="password" placeholder="Password" autofocus required>
<button type="submit">View decks</button>
${error ? '<div class="err">Incorrect password. Try again.</div>' : ''}
</form></body></html>`,
    {
      status: error ? 401 : 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );

async function handleDecks(request, env) {
  const url = new URL(request.url);
  const token = await sessionToken();

  // Already signed in
  if (safeEqual(getCookie(request, COOKIE), token)) {
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    out.headers.set('X-Robots-Tag', 'noindex, nofollow');
    out.headers.set('Cache-Control', 'private, no-store');
    return out;
  }

  // Login attempt
  if (request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    const given = await sha256(String(form?.get('password') ?? ''));
    if (!safeEqual(given, PASSWORD_SHA256)) return loginPage(true);
    return new Response(null, {
      status: 303,
      headers: {
        Location: url.pathname,
        'Set-Cookie': `${COOKIE}=${token}; Path=/decks; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
        'Cache-Control': 'no-store',
      },
    });
  }

  return loginPage(false);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/decks' || pathname.startsWith('/decks/')) {
      return handleDecks(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
