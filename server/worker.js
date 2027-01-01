// Camp&SWT Leader 独立后端（与 SuLink 分开存账号）
// Cloudflare Worker + D1。环境变量：JWT_SECRET、AWS_ACCESS_KEY_ID、AWS_SECRET_ACCESS_KEY、SENDCLOUD_API_USER、SENDCLOUD_API_KEY、MAIL_FROM
const PBKDF2_ITER = 10000; // 免费版 CPU 限制，10000 次约 3.6ms
const ADMIN_USERS = ['world.su'];
const enc = new TextEncoder();

function corsHeaders(req) {
  const origin = req.headers.get('Origin') || '';
  const ok = ['https://world-su.com','https://www.world-su.com','https://camp-swt-diy.pages.dev','https://world-su.github.io','http://mirror.world-su.com','https://mirror.world-su.com'].includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : 'https://world-su.com',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Vary': 'Origin'
  };
}
function json(req, data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...corsHeaders(req) } });
}
function err(req, msg, status = 400) { return json(req, { ok: false, error: msg }, status); }

function b64(buf) { return btoa(String.fromCharCode(...new Uint8Array(buf))); }
function unb64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
async function hashPassword(pw, iter = PBKDF2_ITER) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, key, 256);
  return `pbkdf2$${iter}$${b64(salt)}$${b64(bits)}`;
}
async function verifyPassword(pw, stored) {
  const p = String(stored || '').split('$'); if (p.length !== 4) return false;
  const iter = parseInt(p[1], 10) || PBKDF2_ITER;
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(p[2]), iterations: iter, hash: 'SHA-256' }, key, 256);
  return b64(bits) === p[3];
}
async function sha256(s) { return b64(await crypto.subtle.digest('SHA-256', enc.encode(s))); }

let jwtKeyCache = null;
async function jwtKey(env) {
  if (!jwtKeyCache) jwtKeyCache = await crypto.subtle.importKey('raw', enc.encode(env.JWT_SECRET || 'dev-secret-change-me'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return jwtKeyCache;
}
async function signJwt(env, payload) {
  const h = b64(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))).replace(/=/g, '');
  const b = b64(enc.encode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 30 * 86400 }))).replace(/=/g, '');
  const sig = await crypto.subtle.sign('HMAC', await jwtKey(env), enc.encode(h + '.' + b));
  return h + '.' + b + '.' + b64(sig).replace(/=/g, '');
}
async function verifyJwt(env, token) {
  try {
    const [h, b, s] = token.split('.'); if (!h || !b || !s) return null;
    const ok = await crypto.subtle.verify('HMAC', await jwtKey(env), unb64(s + '='.repeat((4 - s.length % 4) % 4)), enc.encode(h + '.' + b));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(unb64(b + '='.repeat((4 - b.length % 4) % 4))));
    if (payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch { return null; }
}
async function authUser(req, env) {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!t) return null;
  const p = await verifyJwt(env, t); if (!p) return null;
  try{await env.DB.prepare('ALTER TABLE users ADD COLUMN banned INTEGER NOT NULL DEFAULT 0').run();}catch(e){}
  const u=await env.DB.prepare('SELECT id,username,email,created_at,banned FROM users WHERE id=?').bind(p.uid).first();
  return u&&u.banned?null:u;
}
function publicUser(u) { return u ? { id: u.id, username: u.username, email: u.email, isAdmin: ADMIN_USERS.includes(u.username) } : null; }

// ---------- 发码：Amazon SES（SigV4 签名，ap-southeast-2，域名 worldsu.ccwu.cc）----------
// 密钥只从环境变量读：AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY（Cloudflare Secret）。
// SES 失败时回退 SendCloud，旧配置保留可回滚。
async function sesSha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function sesHmac(keyBytes, text) {
  const k = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text)));
}
async function sesSendEmail(env, to, subject, html, text, fromName) {
  if (!env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) return false;
  const region = env.AWS_REGION || 'ap-southeast-2';
  const host = 'email.' + region + '.amazonaws.com';
  const path = '/v2/email/outbound-emails';
  const payload = JSON.stringify({
    FromEmailAddress: fromName + ' <' + (env.SES_MAIL_FROM || 'noreply@worldsu.ccwu.cc') + '>',
    Destination: { ToAddresses: [to] },
    Content: { Simple: {
      Subject: { Data: subject, Charset: 'UTF-8' },
      Body: { Text: { Data: text, Charset: 'UTF-8' }, Html: { Data: html, Charset: 'UTF-8' } },
    } },
  });
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const signedHeaders = 'content-type;host;x-amz-date';
  const canonicalRequest = ['POST', path, '',
    'content-type:application/json\nhost:' + host + '\nx-amz-date:' + amzDate + '\n',
    signedHeaders, await sesSha256Hex(payload)].join('\n');
  const scope = dateStamp + '/' + region + '/ses/aws4_request';
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, await sesSha256Hex(canonicalRequest)].join('\n');
  let k = await sesHmac(new TextEncoder().encode('AWS4' + env.AWS_SECRET_ACCESS_KEY), dateStamp);
  k = await sesHmac(k, region); k = await sesHmac(k, 'ses'); k = await sesHmac(k, 'aws4_request');
  const sig = [...await sesHmac(k, stringToSign)].map((x) => x.toString(16).padStart(2, '0')).join('');
  try {
    const res = await fetch('https://' + host + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Amz-Date': amzDate,
        Authorization: 'AWS4-HMAC-SHA256 Credential=' + env.AWS_ACCESS_KEY_ID + '/' + scope +
          ', SignedHeaders=' + signedHeaders + ', Signature=' + sig },
      body: payload,
    });
    return res.ok;
  } catch { return false; }
}

async function sendCode(env, email, purpose) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await env.DB.prepare('INSERT INTO codes(email,purpose,code_hash,expires_at,attempts) VALUES(?,?,?,?,0) ON CONFLICT(email,purpose) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at,attempts=0')
    .bind(email, purpose, await sha256(code), Math.floor(Date.now() / 1000) + 600).run();
  const subject = 'Camp&SWT Leader 验证码：' + code;
  const html = `<p>您的验证码是 <b>${code}</b>，10 分钟内有效。</p>`;
  const text = '您的验证码是 ' + code + '，10 分钟内有效。';
  if (await sesSendEmail(env, email, subject, html, text, 'Camp&SWT Leader')) return { ok: true };
  if (!env.SENDCLOUD_API_USER || !env.SENDCLOUD_API_KEY || !env.MAIL_FROM)
    return { ok: false, error: '邮件服务审核中，验证码暂时发不出去，稍后再试。' };
  const form = new URLSearchParams({ apiUser: env.SENDCLOUD_API_USER, apiKey: env.SENDCLOUD_API_KEY, from: env.MAIL_FROM || 'noreply@world-vpn.ccwu.cc', to: email, subject, html }); const r = await fetch('https://api.sendcloud.net/apiv2/mail/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString()
  });
  const d = await r.json().catch(() => null); if (!r.ok || !d || d.result !== true) return { ok: false, error: '验证码发送失败，稍后再试。' + (d ? (' [' + (d.statusCode || r.status) + ' ' + (d.message || '') + ']') : '') };
  return { ok: true };
}
async function checkCode(env, email, purpose, code) {
  const row = await env.DB.prepare('SELECT * FROM codes WHERE email=? AND purpose=?').bind(email, purpose).first();
  if (!row || row.expires_at < Date.now() / 1000 || row.attempts >= 5) return false;
  const ok = row.code_hash === await sha256(String(code || ''));
  if (ok) await env.DB.prepare('DELETE FROM codes WHERE email=? AND purpose=?').bind(email, purpose).run();
  else await env.DB.prepare('UPDATE codes SET attempts=attempts+1 WHERE email=? AND purpose=?').bind(email, purpose).run();
  return ok;
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders(req) });
    const url = new URL(req.url); const path = url.pathname;
    let body = {}; if (req.method !== 'GET') { try { body = await req.json(); } catch {} }
    try {
      if (path === '/api/register/code' && req.method === 'POST') {
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err(req, '邮箱格式不对。');
        if (await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(email).first()) return err(req, '这个邮箱已经注册了，直接登录。');
        const r = await sendCode(env, email, 'register'); return r.ok ? json(req, { ok: true }) : err(req, r.error, 503);
      }
      if (path === '/api/register' && req.method === 'POST') {
        const username = String(body.username || '').trim(), email = String(body.email || '').trim().toLowerCase(), pw = String(body.password || '');
        if (!/^[A-Za-z0-9_.一-龥]{3,20}$/.test(username)) return err(req, '用户名 3-20 位，字母数字下划线点号。');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err(req, '邮箱格式不对。');
        if (pw.length < 6) return err(req, '密码至少 6 位。');
        if (await env.DB.prepare('SELECT id FROM users WHERE LOWER(username)=LOWER(?) OR email=?').bind(username, email).first()) return err(req, '用户名或邮箱已被注册。');
        // 所有人注册都须邮箱验证码（含管理员名，防管理员号被删后被抢注接管）。
        if (!await checkCode(env, email, 'register', body.code)) return err(req, '验证码不对或已过期。');
        const info = await env.DB.prepare('INSERT INTO users(username,email,password_hash,created_at) VALUES(?,?,?,?)')
          .bind(username, email, await hashPassword(pw), Math.floor(Date.now() / 1000)).run();
        const u = { id: info.meta.last_row_id, username, email };
        return json(req, { ok: true, token: await signJwt(env, { uid: u.id }), user: publicUser(u) });
      }
      if (path === '/api/login' && req.method === 'POST') {
        const account = String(body.account || '').trim();
        try{await env.DB.prepare('ALTER TABLE users ADD COLUMN banned INTEGER NOT NULL DEFAULT 0').run();}catch(e){}
        const u = await env.DB.prepare('SELECT * FROM users WHERE username=? OR email=?').bind(account, account.toLowerCase()).first();
        try{await env.DB.prepare('ALTER TABLE users ADD COLUMN banned INTEGER NOT NULL DEFAULT 0').run();}catch(e){}
        if (!u || !await verifyPassword(String(body.password || ''), u.password_hash)) return err(req, '用户名/邮箱或密码不对。', 401);
        if (u.banned) return err(req, '账号已被封禁，联系管理员。', 403);
        return json(req, { ok: true, token: await signJwt(env, { uid: u.id }), user: publicUser(u) });
      }
      if (path === '/api/forgot' && req.method === 'POST') {
        const email = String(body.email || '').trim().toLowerCase();
        const u = await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(email).first();
        if (u) { const r = await sendCode(env, email, 'forgot'); if (!r.ok) return err(req, r.error, 503); }
        return json(req, { ok: true, message: '如果邮箱已注册，验证码已发送，没收到看垃圾箱。' });
      }
      if (path === '/api/forgot/reset' && req.method === 'POST') {
        const email = String(body.email || '').trim().toLowerCase(), pw = String(body.password || '');
        if (pw.length < 6) return err(req, '密码至少 6 位。');
        if (!await checkCode(env, email, 'forgot', body.code)) return err(req, '验证码不对或已过期。');
        await env.DB.prepare('UPDATE users SET password_hash=? WHERE email=?').bind(await hashPassword(pw), email).run();
        return json(req, { ok: true });
      }
      if (path === '/api/change-password/code' && req.method === 'POST') {
        const u = await authUser(req, env); if (!u) return err(req, '还没登录或登录过期。', 401);
        if (!u.email) return err(req, '账号还没绑定邮箱。');
        const r = await sendCode(env, u.email, 'change-password');
        return r.ok ? json(req, { ok: true, message: '验证码已发送到绑定邮箱，10 分钟内有效，没收到看垃圾箱。' }) : err(req, r.error, 503);
      }
      if (path === '/api/change-password' && req.method === 'POST') {
        const u = await authUser(req, env); if (!u) return err(req, '还没登录或登录过期。', 401);
        const pw = String(body.newPassword || body.password || '');
        if (pw.length < 6) return err(req, '新密码至少 6 位。');
        const row = await env.DB.prepare('SELECT password_hash FROM users WHERE id=?').bind(u.id).first();
        if (!row || !await verifyPassword(String(body.oldPassword || ''), row.password_hash)) return err(req, '旧密码不对。', 401);
        if (!await checkCode(env, u.email, 'change-password', body.code)) return err(req, '验证码不对或已过期。');
        await env.DB.prepare('UPDATE users SET password_hash=? WHERE id=?').bind(await hashPassword(pw), u.id).run();
        return json(req, { ok: true, message: '密码已修改。' });
      }
      if (path === '/api/me') {
        const u = await authUser(req, env); if (!u) return err(req, '还没登录或登录过期。', 401);
        return json(req, { ok: true, user: publicUser(u) });
      }
      if (path === '/api/applications') {
        try { await env.DB.prepare("ALTER TABLE applications ADD COLUMN url TEXT NOT NULL DEFAULT ''").run(); } catch (e) {}
      }
      if (path === '/api/applications' && req.method === 'GET') {
        const u = await authUser(req, env); if (!u) return err(req, '还没登录。', 401);
        const rows = await env.DB.prepare('SELECT * FROM applications WHERE user_id=? ORDER BY updated_at DESC').bind(u.id).all();
        return json(req, { ok: true, applications: rows.results });
      }
      if (path === '/api/applications' && req.method === 'POST') {
        const u = await authUser(req, env); if (!u) return err(req, '还没登录。', 401);
        const now = Math.floor(Date.now() / 1000);
        if (body.id) {
          await env.DB.prepare('UPDATE applications SET title=?,kind=?,status=?,note=?,deadline=?,url=?,updated_at=? WHERE id=? AND user_id=?')
            .bind(String(body.title || '').slice(0,200), String(body.kind || 'camp').slice(0,20), String(body.status || '准备中').slice(0,20), String(body.note || '').slice(0,2000), String(body.deadline || '').slice(0,20), /^https?:\/\//.test(body.url || '') ? String(body.url).slice(0, 500) : '', now, body.id, u.id).run();
          return json(req, { ok: true, id: body.id });
        }
        const info = await env.DB.prepare('INSERT INTO applications(user_id,title,kind,status,note,deadline,url,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)')
          .bind(u.id, String(body.title || '').slice(0,200), String(body.kind || 'camp').slice(0,20), String(body.status || '准备中').slice(0,20), String(body.note || '').slice(0,2000), String(body.deadline || '').slice(0,20), /^https?:\/\//.test(body.url || '') ? String(body.url).slice(0, 500) : '', now, now).run();
        return json(req, { ok: true, id: info.meta.last_row_id });
      }
      if (path === '/api/applications' && req.method === 'DELETE') {
        const u = await authUser(req, env); if (!u) return err(req, '还没登录。', 401);
        await env.DB.prepare('DELETE FROM applications WHERE id=? AND user_id=?').bind(body.id, u.id).run();
        return json(req, { ok: true });
      }
      if (path === '/api/favorites' && ['GET', 'POST', 'DELETE'].includes(req.method)) {
        const u = await authUser(req, env); if (!u) return err(req, '还没登录。', 401);
        await env.DB.prepare('CREATE TABLE IF NOT EXISTS favorites(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,kind TEXT NOT NULL,item_key TEXT NOT NULL,title TEXT NOT NULL DEFAULT \'\',url TEXT NOT NULL DEFAULT \'\',meta TEXT NOT NULL DEFAULT \'\',created_at INTEGER NOT NULL,UNIQUE(user_id,kind,item_key))').run();
        if (req.method === 'GET') {
          const rows = await env.DB.prepare('SELECT id,kind,item_key,title,url,meta,created_at FROM favorites WHERE user_id=? ORDER BY created_at DESC,id DESC').bind(u.id).all();
          return json(req, { ok: true, favorites: rows.results });
        }
        const kind = String(body.kind || ''), key = String(body.item_key || '').slice(0, 200);
        if (!['camp', 'swt', 'sponsor'].includes(kind) || !key) return err(req, '收藏参数不对。');
        if (req.method === 'DELETE') {
          await env.DB.prepare('DELETE FROM favorites WHERE user_id=? AND kind=? AND item_key=?').bind(u.id, kind, key).run();
          return json(req, { ok: true });
        }
        const title = String(body.title || key).slice(0, 200);
        const urlv = /^https?:\/\//.test(String(body.url || '')) ? String(body.url).slice(0, 500) : '';
        const meta = String(body.meta || '').slice(0, 500);
        await env.DB.prepare('INSERT INTO favorites(user_id,kind,item_key,title,url,meta,created_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(user_id,kind,item_key) DO UPDATE SET title=excluded.title,url=excluded.url,meta=excluded.meta')
          .bind(u.id, kind, key, title, urlv, meta, Math.floor(Date.now() / 1000)).run();
        return json(req, { ok: true });
      }
      if (path === '/api/data' && req.method === 'GET') {
        const rows = await env.DB.prepare("SELECT key,value FROM kv WHERE key IN ('camps','sponsors','changelog')").all();
        const data = {}; for (const r of rows.results) { try { data[r.key] = JSON.parse(r.value); } catch {} }
        return json(req, { ok: true, data });
      }
      if (path.startsWith('/api/admin/')) {
        const u = await authUser(req, env);
        if (!u || !ADMIN_USERS.includes(u.username)) return err(req, '只有管理员能用。', 403);
        try{await env.DB.prepare('ALTER TABLE users ADD COLUMN banned INTEGER NOT NULL DEFAULT 0').run();}catch(e){}
        if (path === '/api/admin/users') {
          const rows = await env.DB.prepare('SELECT id,username,email,created_at,banned FROM users ORDER BY id DESC LIMIT 500').all();
          return json(req, { ok: true, users: rows.results.map(r=>({ ...r, isAdmin: ADMIN_USERS.includes(r.username) })) });
        }
        if (['/api/admin/users/ban','/api/admin/users/unban','/api/admin/users/reset-password','/api/admin/users/delete'].includes(path) && req.method==='POST') {
          const target=await env.DB.prepare('SELECT id,username FROM users WHERE id=?').bind(body.id).first();
          if(!target) return err(req,'用户不存在。',404);
          if(ADMIN_USERS.includes(target.username)) return err(req,'不能操作管理员账号。',403);
          if(path.endsWith('/ban')) await env.DB.prepare('UPDATE users SET banned=1 WHERE id=?').bind(body.id).run();
          if(path.endsWith('/unban')) await env.DB.prepare('UPDATE users SET banned=0 WHERE id=?').bind(body.id).run();
          if(path.endsWith('/reset-password')){const pw=String(body.password||'');if(pw.length<6)return err(req,'密码至少 6 位。');await env.DB.prepare('UPDATE users SET password_hash=? WHERE id=?').bind(await hashPassword(pw),body.id).run();}
          if(path.endsWith('/delete')){await env.DB.prepare('DELETE FROM applications WHERE user_id=?').bind(body.id).run();try{await env.DB.prepare('DELETE FROM favorites WHERE user_id=?').bind(body.id).run();}catch(e){}await env.DB.prepare('DELETE FROM users WHERE id=?').bind(body.id).run();}
          return json(req,{ok:true});
        }
        if (path === '/api/admin/stats') {
          const a = await env.DB.prepare('SELECT COUNT(*) c FROM users').first();
          const b = await env.DB.prepare('SELECT COUNT(*) c FROM applications').first();
          const c = await env.DB.prepare('SELECT status,COUNT(*) c FROM applications GROUP BY status').all();
          return json(req, { ok: true, users: a.c, applications: b.c, byStatus: c.results });
        }
        if (['/api/admin/sponsors','/api/admin/camps','/api/admin/changelog'].includes(path) && req.method === 'POST') {
          const key = path.split('/').pop();
          await env.DB.prepare('INSERT INTO kv(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at')
            .bind(key, JSON.stringify(body.data ?? []), Math.floor(Date.now() / 1000)).run();
          return json(req, { ok: true });
        }
      }
      return err(req, '接口不存在。', 404);
    } catch (e) { return err(req, '服务器出错，稍后再试。', 500); }
  }
};
