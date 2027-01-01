import { library } from './library.js';
import { eligible, connect } from './lounge.js';
import { story } from './story.js';
import { household } from './household.js';
// Gio's Library API (Cloudflare Worker + D1 + Durable Objects)
// Secrets to set:  ADMIN_KEY (admin passphrase), TOKEN_SECRET (long random string)

const GAMES = { pinball: 500000, claw: 500, hoops: 400, monster: 100000 };
const enc = new TextEncoder();
const CARD_DAYS = 90; // guest cards must be re-confirmed by their sponsor every 3 months
const DAY = 86400000;
function cardNo() { const a = crypto.getRandomValues(new Uint8Array(6)); const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const t = [...a].map((x) => c[x % c.length]).join(''); return `GIO-${t.slice(0, 3)}-${t.slice(3)}`; }
function cardOf(u) { return { cardNo: u.card_no, nickname: u.nickname, role: u.role, sponsor: u.sponsor_name, relation: u.relation, issued: u.approved_at, expires: u.expires_at, renewed: u.renewed_at, daysLeft: u.expires_at ? Math.ceil((u.expires_at - Date.now()) / DAY) : null }; }

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

function cors(env, req) {
  const origin = req.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGIN).split(',');
  const ok = allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : allowed[0],
    'Access-Control-Allow-Headers': 'content-type, authorization',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Vary': 'Origin',
  };
}
function json(env, req, data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...cors(env, req) } });
}
const err = (env, req, msg, status = 400) => json(env, req, { error: msg }, status);

async function hmac(env, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(env.TOKEN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
async function makeToken(env, payload, ttlSec) {
  const body = b64u(enc.encode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec })));
  return body + '.' + (await hmac(env, body));
}
async function readToken(env, token) {
  if (!token || !env.TOKEN_SECRET) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig || !safeEq(sig, await hmac(env, body))) return null;
  try {
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    return p.exp > Date.now() / 1000 ? p : null;
  } catch { return null; }
}
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function hashPin(pin, saltB64) {
  const salt = saltB64 ? unb64u(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return { hash: b64u(bits), salt: b64u(salt) };
}
async function authUser(env, req) {
  const h = req.headers.get('authorization') || '';
  return readToken(env, h.startsWith('Bearer ') ? h.slice(7) : '');
}
const isAdmin = (p) => p && p.role === 'admin';
async function audit(env, actor, action, detail) {
  await env.DB.prepare('INSERT INTO audit (ts, actor, action, detail) VALUES (?,?,?,?)').bind(Date.now(), actor, action, detail || '').run();
}
const cleanName = (s) => String(s || '').trim().replace(/\s+/g, ' ').slice(0, 20);
const validName = (s) => /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,19}$/.test(s);
const validPin = (s) => /^\d{4,8}$/.test(String(s || ''));

async function throttled(env, req) {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  const since = Date.now() - 10 * 60 * 1000;
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE ip=? AND ts>?').bind(ip, since).first();
  return { ip, blocked: (r?.n || 0) >= 30 };
}
async function noteFail(env, ip) {
  await env.DB.prepare('INSERT INTO attempts (ip, ts) VALUES (?,?)').bind(ip, Date.now()).run();
  await env.DB.prepare('DELETE FROM attempts WHERE ts < ?').bind(Date.now() - 3600 * 1000).run();
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env, req) });
    if (!env.TOKEN_SECRET || !env.ADMIN_KEY) return err(env, req, 'Server is not configured: set TOKEN_SECRET and ADMIN_KEY secrets.', 500);
    const path = url.pathname;
    try {
      // ---------- public ----------
      if (path === '/api/health') return json(env, req, { ok: true });

      if (path === '/api/card/request' && req.method === 'POST') {
        const th = await throttled(env, req);
        if (th.blocked) return err(env, req, 'Too many tries. Please wait a few minutes.', 429);
        const b = await req.json().catch(() => ({}));
        const nickname = cleanName(b.nickname);
        if (!validName(nickname)) return err(env, req, 'Pick a nickname of 2 to 20 letters or numbers.');
        if (!validPin(b.pin)) return err(env, req, 'The PIN must be 4 to 8 digits.');
        const sponsor = cleanName(b.sponsor), relation = String(b.relation || '').slice(0, 40), contact = String(b.contact || '').slice(0, 80);
        if (!sponsor) return err(env, req, 'Tell us which household member is sponsoring you.');
        if (contact.trim().length < 7) return err(env, req, 'Add a parent\u2019s email or phone number.');
        const exists = await env.DB.prepare('SELECT 1 FROM users WHERE nickname=?').bind(nickname).first();
        if (exists) { await noteFail(env, th.ip); return err(env, req, 'That nickname is taken. Try another.'); }
        const { hash, salt } = await hashPin(String(b.pin));
        const id = crypto.randomUUID();
        await env.DB.prepare('INSERT INTO users (id,nickname,role,status,pin_hash,pin_salt,sponsor_name,relation,contact,created_at,card_no) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
          .bind(id, nickname, 'guest', 'pending', hash, salt, sponsor, relation, contact, Date.now(), cardNo()).run();
        await audit(env, nickname, 'card_requested', `sponsor=${sponsor}`);
        return json(env, req, { ok: true, message: 'Your card request was sent. You can log in once it is approved.' });
      }

      if (path === '/api/login' && req.method === 'POST') {
        const th = await throttled(env, req);
        if (th.blocked) return err(env, req, 'Too many tries. Please wait a few minutes.', 429);
        const b = await req.json().catch(() => ({}));
        const u = await env.DB.prepare('SELECT * FROM users WHERE nickname=?').bind(cleanName(b.nickname)).first();
        const bad = async () => { await noteFail(env, th.ip); return err(env, req, 'Nickname or PIN is not right.', 401); };
        if (!u || !validPin(b.pin)) return bad();
        if (u.locked) return err(env, req, 'This card is locked. Ask a parent to reset it.', 423);
        const { hash } = await hashPin(String(b.pin), u.pin_salt);
        if (!safeEq(hash, u.pin_hash)) {
          const fails = u.fails + 1;
          await env.DB.prepare('UPDATE users SET fails=?, locked=? WHERE id=?').bind(fails, fails >= 10 ? 1 : 0, u.id).run();
          if (fails >= 10) await audit(env, u.nickname, 'locked', 'too many wrong PINs');
          return bad();
        }
        if (u.status === 'pending') return err(env, req, 'Your card is waiting for approval.', 403);
        if (u.status !== 'active') return err(env, req, 'This card is not active.', 403);
        if (u.expires_at && u.expires_at < Date.now()) return json(env, req, { error: 'Your library card has expired. Ask your sponsor to confirm you are still welcome and renew it.', code: 'expired' }, 403);
        await env.DB.prepare('UPDATE users SET fails=0 WHERE id=?').bind(u.id).run();
        const token = await makeToken(env, { uid: u.id, nick: u.nickname, role: u.role }, 12 * 3600);
        return json(env, req, { token, user: { id: u.id, nickname: u.nickname, role: u.role, avatar: u.avatar, voice: u.voice }, card: cardOf(u) });
      }

      if (path === '/api/admin/login' && req.method === 'POST') {
        const th = await throttled(env, req);
        if (th.blocked) return err(env, req, 'Too many tries. Please wait a few minutes.', 429);
        const b = await req.json().catch(() => ({}));
        const ok = typeof b.key === 'string' && safeEq(b.key.padEnd(64).slice(0, 64), String(env.ADMIN_KEY).padEnd(64).slice(0, 64)) && b.key.length === env.ADMIN_KEY.length;
        if (!ok) { await noteFail(env, th.ip); return err(env, req, 'That is not the admin key.', 401); }
        await audit(env, 'admin', 'admin_login', '');
        return json(env, req, { token: await makeToken(env, { uid: 'admin', nick: 'Admin', role: 'admin' }, 4 * 3600) });
      }

      // ---------- needs a login ----------
      let me = await authUser(env, req);
      if (path === '/api/lounge/live') {
        const [protocol, token] = (req.headers.get('Sec-WebSocket-Protocol') || '').split(/,\s*/);
        if (protocol !== 'gio-live' || req.headers.get('Upgrade') !== 'websocket' ||
            !env.ALLOWED_ORIGIN.split(',').map(x=>x.trim()).includes(req.headers.get('Origin')))
          return err(env, req, 'Invalid connection.', 403);
        const family = url.searchParams.get('mode')==='family';
        const adult = await readToken(env, token);
        if (!adult || !await eligible(env, adult, family)) return err(env, req, 'Lounge access required.', 403);
        const stub = env.ROOMS.get(env.ROOMS.idFromName(family?'private:family':'private:velvet'));
        return stub.fetch(new Request(req.url, {headers:{Upgrade:'websocket','Sec-WebSocket-Protocol':'gio-live',
          'x-gio-user':encodeURIComponent(JSON.stringify({...adult,family}))}}));
      }
      if (!me && path.startsWith('/api/room/')) me = await readToken(env, url.searchParams.get('token')); // browsers cannot set headers on a WebSocket
      if (!me) return err(env, req, 'Please log in.', 401);

      if (path.startsWith('/api/library/')) return await library(req, env, url, me, { json, err });
      if (path.startsWith('/api/household/')) return await household(req, env, url, me, { json });
      if (path.startsWith('/api/story/')) return await story(req, env, url, me, { json, err, cors, audit });

      if (path === '/api/lounge' && req.method === 'GET') {
        const family = url.searchParams.get('mode')==='family';
        if (!await eligible(env, me, family)) return err(env, req, 'Lounge access required.', 403);
        const response = json(env, req, family ? { canSwitch: await eligible(env,me) } : { meeting: env.LOUNGE_URL || '', phone: env.LOUNGE_PHONE || '', instructions: env.LOUNGE_INSTRUCTIONS || '' });
        response.headers.set('Cache-Control','private, no-store');
        return response;
      }

      if (path === '/api/me') return json(env, req, { user: { id: me.uid, nickname: me.nick, role: me.role } });
      if (path === '/api/card' && req.method === 'GET') {
        if (me.role === 'admin') return err(env, req, 'Admins do not have a card.', 404);
        const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(me.uid).first();
        if (!u) return err(env, req, 'No card found.', 404);
        if (u.status !== 'active') return err(env, req, 'This card is not active.', 403);
        if (u.expires_at && u.expires_at < Date.now()) return json(env, req, { error: 'Your library card has expired.', code: 'expired' }, 403);
        return json(env, req, { card: cardOf(u) });
      }

      if (path === '/api/score' && req.method === 'POST') {
        if (me.role === 'admin') return err(env, req, 'Admins do not post scores.', 403);
        const b = await req.json().catch(() => ({}));
        const max = GAMES[b.game];
        const score = Math.floor(Number(b.score));
        if (!max || !Number.isFinite(score) || score < 0 || score > max) return err(env, req, 'Bad score.');
        await env.DB.prepare('INSERT INTO scores (user_id, game, score, created_at) VALUES (?,?,?,?)').bind(me.uid, b.game, score, Date.now()).run();
        return json(env, req, { ok: true });
      }
      if (path === '/api/scores' && req.method === 'GET') {
        const game = url.searchParams.get('game');
        if (!GAMES[game]) return err(env, req, 'Unknown game.');
        const r = await env.DB.prepare('SELECT u.nickname, MAX(s.score) AS best FROM scores s JOIN users u ON u.id=s.user_id WHERE s.game=? GROUP BY s.user_id ORDER BY best DESC LIMIT 10').bind(game).all();
        return json(env, req, { game, top: r.results });
      }

      // WebSocket rooms: /api/room/<name>?token=...  (token also accepted as Bearer header)
      const m = path.match(/^\/api\/room\/([a-z0-9-]{1,40})$/);
      if (m) {
        if (req.headers.get('Upgrade') !== 'websocket') return err(env, req, 'Expected a websocket.', 426);
        // Outside on the cul-de-sac, only household members can see each other.
        if (m[1] === 'street' && me.role !== 'admin') {
          const u = await env.DB.prepare('SELECT role,status FROM users WHERE id=?').bind(me.uid).first();
          if (!u || u.status !== 'active' || (u.role !== 'kid' && u.role !== 'parent')) return err(env, req, 'Household only.', 403);
        }
        const stub = env.ROOMS.get(env.ROOMS.idFromName(m[1]));
        const r2 = new Request(req.url, req);
        r2.headers.set('x-gio-user', JSON.stringify({ id: me.uid, nick: me.nick }));
        return stub.fetch(r2);
      }

      // ---------- admin ----------
      if (path.startsWith('/api/admin/')) {
        if (!isAdmin(me)) return err(env, req, 'Admins only.', 403);

        if (path === '/api/admin/users' && req.method === 'GET') {
          const r = await env.DB.prepare('SELECT id,nickname,role,status,locked,fails,sponsor_name,relation,contact,voice,created_at,approved_at,card_no,expires_at,renewed_at FROM users ORDER BY status, created_at DESC').all();
          return json(env, req, { users: r.results });
        }
        if (path === '/api/admin/users' && req.method === 'POST') {
          const b = await req.json().catch(() => ({}));
          const nickname = cleanName(b.nickname);
          if (!validName(nickname)) return err(env, req, 'Nickname must be 2 to 20 letters or numbers.');
          if (!validPin(b.pin)) return err(env, req, 'PIN must be 4 to 8 digits.');
          if (!['parent', 'kid', 'guest'].includes(b.role)) return err(env, req, 'Role must be parent, kid or guest.');
          const exists = await env.DB.prepare('SELECT 1 FROM users WHERE nickname=?').bind(nickname).first();
          if (exists) return err(env, req, 'That nickname is taken.');
          const { hash, salt } = await hashPin(String(b.pin));
          const id = crypto.randomUUID();
          await env.DB.prepare('INSERT INTO users (id,nickname,role,status,pin_hash,pin_salt,created_at,approved_at,card_no,expires_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
            .bind(id, nickname, b.role, 'active', hash, salt, Date.now(), Date.now(), cardNo(), b.role === 'guest' ? Date.now() + CARD_DAYS * DAY : null).run();
          await audit(env, 'admin', 'user_created', `${nickname} (${b.role})`);
          return json(env, req, { ok: true, id });
        }
        const a = path.match(/^\/api\/admin\/users\/([0-9a-f-]{36})\/(approve|renew|revoke|reset-pin|unlock|delete)$/);
        if (a && (req.method === 'POST' || req.method === 'DELETE')) {
          const [, id, act] = a;
          const u = await env.DB.prepare('SELECT nickname FROM users WHERE id=?').bind(id).first();
          if (!u) return err(env, req, 'No such card.', 404);
          if (act === 'approve') await env.DB.prepare("UPDATE users SET status='active', approved_at=?, expires_at=? WHERE id=?").bind(Date.now(), Date.now() + CARD_DAYS * DAY, id).run();
          if (act === 'renew') await env.DB.prepare("UPDATE users SET status='active', renewed_at=?, expires_at=? WHERE id=? AND role='guest'").bind(Date.now(), Date.now() + CARD_DAYS * DAY, id).run();
          if (act === 'revoke') await env.DB.prepare("UPDATE users SET status='revoked' WHERE id=?").bind(id).run();
          if (act === 'unlock') await env.DB.prepare('UPDATE users SET locked=0, fails=0 WHERE id=?').bind(id).run();
          if (act === 'delete') { await env.DB.prepare('DELETE FROM scores WHERE user_id=?').bind(id).run(); await env.DB.prepare('DELETE FROM users WHERE id=?').bind(id).run(); }
          if (act === 'reset-pin') {
            const b = await req.json().catch(() => ({}));
            if (!validPin(b.pin)) return err(env, req, 'PIN must be 4 to 8 digits.');
            const { hash, salt } = await hashPin(String(b.pin));
            await env.DB.prepare('UPDATE users SET pin_hash=?, pin_salt=?, locked=0, fails=0 WHERE id=?').bind(hash, salt, id).run();
          }
          await audit(env, 'admin', act, u.nickname);
          return json(env, req, { ok: true });
        }
        if (path === '/api/admin/audit') {
          const r = await env.DB.prepare('SELECT ts,actor,action,detail FROM audit ORDER BY id DESC LIMIT 100').all();
          return json(env, req, { audit: r.results });
        }
      }
      return err(env, req, 'Not found.', 404);
    } catch (e) {
      return err(env, req, 'Something went wrong.', 500);
    }
  },
};

// ---------- live rooms: presence for who is here and what they are doing ----------
export class Room {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.peers = new Map(); // ws -> {id, user, nick, presence, last, count}
    this.dirty = false;
  }
  async fetch(req) {
    if (new URL(req.url).pathname === '/api/lounge/live')
      return connect(this, JSON.parse(decodeURIComponent(req.headers.get('x-gio-user'))));
    const u = JSON.parse(req.headers.get('x-gio-user') || '{}');
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    if (this.peers.size >= 40) { server.close(1013, 'room full'); return new Response(null, { status: 101, webSocket: client }); }
    const meta = { id: crypto.randomUUID().slice(0, 8), user: u.id, nick: u.nick, presence: {}, win: Date.now(), count: 0 };
    this.peers.set(server, meta);
    server.send(JSON.stringify({ t: 'hello', id: meta.id }));
    this.flush();
    server.addEventListener('message', (ev) => {
      const now = Date.now();
      if (now - meta.win > 1000) { meta.win = now; meta.count = 0; }
      if (++meta.count > 40) return; // about 40 messages a second at most
      if (typeof ev.data !== 'string' || ev.data.length > 4096) return;
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (m && m.t === 'pres' && m.p && typeof m.p === 'object') {
        meta.presence = { ...meta.presence, ...m.p };
        this.mark();
      }
    });
    const drop = () => { this.peers.delete(server); this.mark(); };
    server.addEventListener('close', drop);
    server.addEventListener('error', drop);
    return new Response(null, { status: 101, webSocket: client });
  }
  mark() {
    if (this.dirty) return;
    this.dirty = true;
    setTimeout(() => this.flush(), 50);
  }
  flush() {
    this.dirty = false;
    const list = [...this.peers.values()].map((p) => ({ peer: p.id, name: p.nick, kind: 'viewer', presence: p.presence }));
    const msg = JSON.stringify({ t: 'peers', list });
    for (const ws of this.peers.keys()) { try { ws.send(msg); } catch {} }
  }
}
