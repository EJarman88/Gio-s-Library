var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/bundle-fZO6IE/strip-cf-connecting-ip-header.js
function stripCfConnectingIPHeader(input, init) {
  const request = new Request(input, init);
  request.headers.delete("CF-Connecting-IP");
  return request;
}
__name(stripCfConnectingIPHeader, "stripCfConnectingIPHeader");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    return Reflect.apply(target, thisArg, [
      stripCfConnectingIPHeader.apply(null, argArray)
    ]);
  }
});

// src/index.js
var GAMES = { pinball: 5e5, claw: 500, hoops: 400, monster: 1e5 };
var enc = new TextEncoder();
var CARD_DAYS = 90;
var DAY = 864e5;
function cardNo() {
  const a = crypto.getRandomValues(new Uint8Array(6));
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const t = [...a].map((x) => c[x % c.length]).join("");
  return `GIO-${t.slice(0, 3)}-${t.slice(3)}`;
}
__name(cardNo, "cardNo");
function cardOf(u) {
  return { cardNo: u.card_no, nickname: u.nickname, role: u.role, sponsor: u.sponsor_name, relation: u.relation, issued: u.approved_at, expires: u.expires_at, renewed: u.renewed_at, daysLeft: u.expires_at ? Math.ceil((u.expires_at - Date.now()) / DAY) : null };
}
__name(cardOf, "cardOf");
var b64u = /* @__PURE__ */ __name((buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64u");
var unb64u = /* @__PURE__ */ __name((s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "unb64u");
function cors(env, req) {
  const origin = req.headers.get("Origin") || "";
  const ok = origin === env.ALLOWED_ORIGIN || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : env.ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "content-type, authorization",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Vary": "Origin"
  };
}
__name(cors, "cors");
function json(env, req, data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", ...cors(env, req) } });
}
__name(json, "json");
var err = /* @__PURE__ */ __name((env, req, msg, status = 400) => json(env, req, { error: msg }, status), "err");
async function hmac(env, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(env.TOKEN_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
__name(hmac, "hmac");
async function makeToken(env, payload, ttlSec) {
  const body = b64u(enc.encode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1e3) + ttlSec })));
  return body + "." + await hmac(env, body);
}
__name(makeToken, "makeToken");
async function readToken(env, token) {
  if (!token || !env.TOKEN_SECRET)
    return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !safeEq(sig, await hmac(env, body)))
    return null;
  try {
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    return p.exp > Date.now() / 1e3 ? p : null;
  } catch {
    return null;
  }
}
__name(readToken, "readToken");
function safeEq(a, b) {
  if (a.length !== b.length)
    return false;
  let r = 0;
  for (let i = 0; i < a.length; i++)
    r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
__name(safeEq, "safeEq");
async function hashPin(pin, saltB64) {
  const salt = saltB64 ? unb64u(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 1e5 }, key, 256);
  return { hash: b64u(bits), salt: b64u(salt) };
}
__name(hashPin, "hashPin");
async function authUser(env, req) {
  const h = req.headers.get("authorization") || "";
  return readToken(env, h.startsWith("Bearer ") ? h.slice(7) : "");
}
__name(authUser, "authUser");
var isAdmin = /* @__PURE__ */ __name((p) => p && p.role === "admin", "isAdmin");
async function audit(env, actor, action, detail) {
  await env.DB.prepare("INSERT INTO audit (ts, actor, action, detail) VALUES (?,?,?,?)").bind(Date.now(), actor, action, detail || "").run();
}
__name(audit, "audit");
var cleanName = /* @__PURE__ */ __name((s) => String(s || "").trim().replace(/\s+/g, " ").slice(0, 20), "cleanName");
var validName = /* @__PURE__ */ __name((s) => /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,19}$/.test(s), "validName");
var validPin = /* @__PURE__ */ __name((s) => /^\d{4,8}$/.test(String(s || "")), "validPin");
async function throttled(env, req) {
  const ip = req.headers.get("cf-connecting-ip") || "unknown";
  const since = Date.now() - 10 * 60 * 1e3;
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM attempts WHERE ip=? AND ts>?").bind(ip, since).first();
  return { ip, blocked: (r?.n || 0) >= 30 };
}
__name(throttled, "throttled");
async function noteFail(env, ip) {
  await env.DB.prepare("INSERT INTO attempts (ip, ts) VALUES (?,?)").bind(ip, Date.now()).run();
  await env.DB.prepare("DELETE FROM attempts WHERE ts < ?").bind(Date.now() - 3600 * 1e3).run();
}
__name(noteFail, "noteFail");
var src_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers: cors(env, req) });
    if (!env.TOKEN_SECRET || !env.ADMIN_KEY)
      return err(env, req, "Server is not configured: set TOKEN_SECRET and ADMIN_KEY secrets.", 500);
    const path = url.pathname;
    try {
      if (path === "/api/health")
        return json(env, req, { ok: true });
      if (path === "/api/card/request" && req.method === "POST") {
        const th = await throttled(env, req);
        if (th.blocked)
          return err(env, req, "Too many tries. Please wait a few minutes.", 429);
        const b = await req.json().catch(() => ({}));
        const nickname = cleanName(b.nickname);
        if (!validName(nickname))
          return err(env, req, "Pick a nickname of 2 to 20 letters or numbers.");
        if (!validPin(b.pin))
          return err(env, req, "The PIN must be 4 to 8 digits.");
        const sponsor = cleanName(b.sponsor), relation = String(b.relation || "").slice(0, 40), contact = String(b.contact || "").slice(0, 80);
        if (!sponsor)
          return err(env, req, "Tell us which household member is sponsoring you.");
        const exists = await env.DB.prepare("SELECT 1 FROM users WHERE nickname=?").bind(nickname).first();
        if (exists) {
          await noteFail(env, th.ip);
          return err(env, req, "That nickname is taken. Try another.");
        }
        const { hash, salt } = await hashPin(String(b.pin));
        const id = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO users (id,nickname,role,status,pin_hash,pin_salt,sponsor_name,relation,contact,created_at,card_no) VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(id, nickname, "guest", "pending", hash, salt, sponsor, relation, contact, Date.now(), cardNo()).run();
        await audit(env, nickname, "card_requested", `sponsor=${sponsor}`);
        return json(env, req, { ok: true, message: "Your card request was sent. You can log in once it is approved." });
      }
      if (path === "/api/login" && req.method === "POST") {
        const th = await throttled(env, req);
        if (th.blocked)
          return err(env, req, "Too many tries. Please wait a few minutes.", 429);
        const b = await req.json().catch(() => ({}));
        const u = await env.DB.prepare("SELECT * FROM users WHERE nickname=?").bind(cleanName(b.nickname)).first();
        const bad = /* @__PURE__ */ __name(async () => {
          await noteFail(env, th.ip);
          return err(env, req, "Nickname or PIN is not right.", 401);
        }, "bad");
        if (!u || !validPin(b.pin))
          return bad();
        if (u.locked)
          return err(env, req, "This card is locked. Ask a parent to reset it.", 423);
        const { hash } = await hashPin(String(b.pin), u.pin_salt);
        if (!safeEq(hash, u.pin_hash)) {
          const fails = u.fails + 1;
          await env.DB.prepare("UPDATE users SET fails=?, locked=? WHERE id=?").bind(fails, fails >= 10 ? 1 : 0, u.id).run();
          if (fails >= 10)
            await audit(env, u.nickname, "locked", "too many wrong PINs");
          return bad();
        }
        if (u.status === "pending")
          return err(env, req, "Your card is waiting for approval.", 403);
        if (u.status !== "active")
          return err(env, req, "This card is not active.", 403);
        if (u.expires_at && u.expires_at < Date.now())
          return json(env, req, { error: "Your library card has expired. Ask your sponsor to confirm you are still welcome and renew it.", code: "expired" }, 403);
        await env.DB.prepare("UPDATE users SET fails=0 WHERE id=?").bind(u.id).run();
        const token = await makeToken(env, { uid: u.id, nick: u.nickname, role: u.role }, 12 * 3600);
        return json(env, req, { token, user: { id: u.id, nickname: u.nickname, role: u.role, avatar: u.avatar, voice: u.voice }, card: cardOf(u) });
      }
      if (path === "/api/admin/login" && req.method === "POST") {
        const th = await throttled(env, req);
        if (th.blocked)
          return err(env, req, "Too many tries. Please wait a few minutes.", 429);
        const b = await req.json().catch(() => ({}));
        const ok = typeof b.key === "string" && safeEq(b.key.padEnd(64).slice(0, 64), String(env.ADMIN_KEY).padEnd(64).slice(0, 64)) && b.key.length === env.ADMIN_KEY.length;
        if (!ok) {
          await noteFail(env, th.ip);
          return err(env, req, "That is not the admin key.", 401);
        }
        await audit(env, "admin", "admin_login", "");
        return json(env, req, { token: await makeToken(env, { uid: "admin", nick: "Admin", role: "admin" }, 4 * 3600) });
      }
      let me = await authUser(env, req);
      if (!me && path.startsWith("/api/room/"))
        me = await readToken(env, url.searchParams.get("token"));
      if (!me)
        return err(env, req, "Please log in.", 401);
      if (path === "/api/me")
        return json(env, req, { user: { id: me.uid, nickname: me.nick, role: me.role } });
      if (path === "/api/card" && req.method === "GET") {
        if (me.role === "admin")
          return err(env, req, "Admins do not have a card.", 404);
        const u = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(me.uid).first();
        if (!u)
          return err(env, req, "No card found.", 404);
        if (u.status !== "active")
          return err(env, req, "This card is not active.", 403);
        if (u.expires_at && u.expires_at < Date.now())
          return json(env, req, { error: "Your library card has expired.", code: "expired" }, 403);
        return json(env, req, { card: cardOf(u) });
      }
      if (path === "/api/score" && req.method === "POST") {
        if (me.role === "admin")
          return err(env, req, "Admins do not post scores.", 403);
        const b = await req.json().catch(() => ({}));
        const max = GAMES[b.game];
        const score = Math.floor(Number(b.score));
        if (!max || !Number.isFinite(score) || score < 0 || score > max)
          return err(env, req, "Bad score.");
        await env.DB.prepare("INSERT INTO scores (user_id, game, score, created_at) VALUES (?,?,?,?)").bind(me.uid, b.game, score, Date.now()).run();
        return json(env, req, { ok: true });
      }
      if (path === "/api/scores" && req.method === "GET") {
        const game = url.searchParams.get("game");
        if (!GAMES[game])
          return err(env, req, "Unknown game.");
        const r = await env.DB.prepare("SELECT u.nickname, MAX(s.score) AS best FROM scores s JOIN users u ON u.id=s.user_id WHERE s.game=? GROUP BY s.user_id ORDER BY best DESC LIMIT 10").bind(game).all();
        return json(env, req, { game, top: r.results });
      }
      const m = path.match(/^\/api\/room\/([a-z0-9-]{1,40})$/);
      if (m) {
        if (req.headers.get("Upgrade") !== "websocket")
          return err(env, req, "Expected a websocket.", 426);
        const stub = env.ROOMS.get(env.ROOMS.idFromName(m[1]));
        const r2 = new Request(req.url, req);
        r2.headers.set("x-gio-user", JSON.stringify({ id: me.uid, nick: me.nick }));
        return stub.fetch(r2);
      }
      if (path.startsWith("/api/admin/")) {
        if (!isAdmin(me))
          return err(env, req, "Admins only.", 403);
        if (path === "/api/admin/users" && req.method === "GET") {
          const r = await env.DB.prepare("SELECT id,nickname,role,status,locked,fails,sponsor_name,relation,contact,voice,created_at,approved_at,card_no,expires_at,renewed_at FROM users ORDER BY status, created_at DESC").all();
          return json(env, req, { users: r.results });
        }
        if (path === "/api/admin/users" && req.method === "POST") {
          const b = await req.json().catch(() => ({}));
          const nickname = cleanName(b.nickname);
          if (!validName(nickname))
            return err(env, req, "Nickname must be 2 to 20 letters or numbers.");
          if (!validPin(b.pin))
            return err(env, req, "PIN must be 4 to 8 digits.");
          if (!["parent", "kid", "guest"].includes(b.role))
            return err(env, req, "Role must be parent, kid or guest.");
          const exists = await env.DB.prepare("SELECT 1 FROM users WHERE nickname=?").bind(nickname).first();
          if (exists)
            return err(env, req, "That nickname is taken.");
          const { hash, salt } = await hashPin(String(b.pin));
          const id = crypto.randomUUID();
          await env.DB.prepare("INSERT INTO users (id,nickname,role,status,pin_hash,pin_salt,created_at,approved_at,card_no,expires_at) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(id, nickname, b.role, "active", hash, salt, Date.now(), Date.now(), cardNo(), b.role === "guest" ? Date.now() + CARD_DAYS * DAY : null).run();
          await audit(env, "admin", "user_created", `${nickname} (${b.role})`);
          return json(env, req, { ok: true, id });
        }
        const a = path.match(/^\/api\/admin\/users\/([0-9a-f-]{36})\/(approve|renew|revoke|reset-pin|unlock|delete)$/);
        if (a && (req.method === "POST" || req.method === "DELETE")) {
          const [, id, act] = a;
          const u = await env.DB.prepare("SELECT nickname FROM users WHERE id=?").bind(id).first();
          if (!u)
            return err(env, req, "No such card.", 404);
          if (act === "approve")
            await env.DB.prepare("UPDATE users SET status='active', approved_at=?, expires_at=? WHERE id=?").bind(Date.now(), Date.now() + CARD_DAYS * DAY, id).run();
          if (act === "renew")
            await env.DB.prepare("UPDATE users SET status='active', renewed_at=?, expires_at=? WHERE id=? AND role='guest'").bind(Date.now(), Date.now() + CARD_DAYS * DAY, id).run();
          if (act === "revoke")
            await env.DB.prepare("UPDATE users SET status='revoked' WHERE id=?").bind(id).run();
          if (act === "unlock")
            await env.DB.prepare("UPDATE users SET locked=0, fails=0 WHERE id=?").bind(id).run();
          if (act === "delete") {
            await env.DB.prepare("DELETE FROM scores WHERE user_id=?").bind(id).run();
            await env.DB.prepare("DELETE FROM users WHERE id=?").bind(id).run();
          }
          if (act === "reset-pin") {
            const b = await req.json().catch(() => ({}));
            if (!validPin(b.pin))
              return err(env, req, "PIN must be 4 to 8 digits.");
            const { hash, salt } = await hashPin(String(b.pin));
            await env.DB.prepare("UPDATE users SET pin_hash=?, pin_salt=?, locked=0, fails=0 WHERE id=?").bind(hash, salt, id).run();
          }
          await audit(env, "admin", act, u.nickname);
          return json(env, req, { ok: true });
        }
        if (path === "/api/admin/audit") {
          const r = await env.DB.prepare("SELECT ts,actor,action,detail FROM audit ORDER BY id DESC LIMIT 100").all();
          return json(env, req, { audit: r.results });
        }
      }
      return err(env, req, "Not found.", 404);
    } catch (e) {
      return err(env, req, "Something went wrong.", 500);
    }
  }
};
var Room = class {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.peers = /* @__PURE__ */ new Map();
    this.dirty = false;
  }
  async fetch(req) {
    const u = JSON.parse(req.headers.get("x-gio-user") || "{}");
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    if (this.peers.size >= 40) {
      server.close(1013, "room full");
      return new Response(null, { status: 101, webSocket: client });
    }
    const meta = { id: crypto.randomUUID().slice(0, 8), user: u.id, nick: u.nick, presence: {}, win: Date.now(), count: 0 };
    this.peers.set(server, meta);
    server.send(JSON.stringify({ t: "hello", id: meta.id }));
    this.flush();
    server.addEventListener("message", (ev) => {
      const now = Date.now();
      if (now - meta.win > 1e3) {
        meta.win = now;
        meta.count = 0;
      }
      if (++meta.count > 40)
        return;
      if (typeof ev.data !== "string" || ev.data.length > 4096)
        return;
      let m;
      try {
        m = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (m && m.t === "pres" && m.p && typeof m.p === "object") {
        meta.presence = { ...meta.presence, ...m.p };
        this.mark();
      }
    });
    const drop = /* @__PURE__ */ __name(() => {
      this.peers.delete(server);
      this.mark();
    }, "drop");
    server.addEventListener("close", drop);
    server.addEventListener("error", drop);
    return new Response(null, { status: 101, webSocket: client });
  }
  mark() {
    if (this.dirty)
      return;
    this.dirty = true;
    setTimeout(() => this.flush(), 50);
  }
  flush() {
    this.dirty = false;
    const list = [...this.peers.values()].map((p) => ({ peer: p.id, name: p.nick, kind: "viewer", presence: p.presence }));
    const msg = JSON.stringify({ t: "peers", list });
    for (const ws of this.peers.keys()) {
      try {
        ws.send(msg);
      } catch {
      }
    }
  }
};
__name(Room, "Room");

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-fZO6IE/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-fZO6IE/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Room,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
