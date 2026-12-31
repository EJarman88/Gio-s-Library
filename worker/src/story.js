// Story Time: added books, grown-up recordings, tap-a-word meanings, and an optional cloned voice.
// Optional secrets for the cloned voice: CARTESIA_API_KEY, CARTESIA_VOICE_ID.
import { BUILTIN } from './builtin.js';

const MAX_AUDIO = 1500000; // stays under the database row limit
export const normWord = (s) => String(s || '').toLowerCase().replace(/\u2019/g, "'").replace(/'s$/, '').replace(/[^a-z'-]/g, '').replace(/^['-]+|['-]+$/g, '').slice(0, 30);

export async function story(req, env, url, me, { json, err, cors, audit }) {
  const path = url.pathname.slice('/api/story'.length);
  const grown = me.role === 'parent' || me.role === 'admin';
  const post = req.method === 'POST';
  const audio = (buf, type) => new Response(new Uint8Array(buf), { headers: { 'content-type': type, 'cache-control': 'private, max-age=60', ...cors(env, req) } });
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);

  if (path === '/home' && !post) {
    const [s, r, w, mine, ask, list] = await Promise.all([
      q('SELECT id,title,body FROM stories ORDER BY created_at DESC').all(),
      q('SELECT story_id,para FROM recordings').all(),
      q('SELECT word,meaning,example FROM words').all(),
      q('SELECT word,n FROM taps WHERE user_id=? ORDER BY last_at DESC LIMIT 200', me.uid).all(),
      grown ? q('SELECT word, SUM(n) AS n, COUNT(*) AS readers FROM taps WHERE word NOT IN (SELECT word FROM words) GROUP BY word ORDER BY n DESC LIMIT 100').all() : Promise.resolve({ results: [] }),
      q('SELECT word FROM vocab WHERE user_id=? ORDER BY added_at DESC', me.uid).all(),
    ]);
    return json(env, req, { grown, clone: !!(env.CARTESIA_API_KEY && env.CARTESIA_VOICE_ID), stories: s.results, recordings: r.results, words: w.results, mine: mine.results, ask: ask.results, list: list.results.map((x) => x.word) });
  }

  if (path === '/tap' && post) {
    const b = await req.json().catch(() => ({}));
    const word = normWord(b.word);
    if (word.length < 2) return err(env, req, 'No word.');
    await q('INSERT INTO taps (user_id,word,n,last_at) VALUES (?,?,1,?) ON CONFLICT(user_id,word) DO UPDATE SET n=n+1,last_at=excluded.last_at', me.uid, word, Date.now()).run();
    return json(env, req, { ok: true });
  }

  if (path === '/list' && post) {
    const b = await req.json().catch(() => ({}));
    const word = normWord(b.word);
    if (word.length < 2) return err(env, req, 'No word.');
    if (b.on) await q('INSERT OR IGNORE INTO vocab (user_id,word,added_at) VALUES (?,?,?)', me.uid, word, Date.now()).run();
    else await q('DELETE FROM vocab WHERE user_id=? AND word=?', me.uid, word).run();
    return json(env, req, { ok: true });
  }

  if (path === '/audio' && !post && req.method === 'GET') {
    const r = await q('SELECT mime,data FROM recordings WHERE story_id=? AND para=?', url.searchParams.get('story') || '', Number(url.searchParams.get('para'))).first();
    return r ? audio(r.data, r.mime) : err(env, req, 'No recording.', 404);
  }

  // Cloned voice. Only speaks saved meanings and added books, so guests cannot spend credits on their own text.
  if (path === '/say' && req.method === 'GET') {
    if (!env.CARTESIA_API_KEY || !env.CARTESIA_VOICE_ID) return err(env, req, 'No cloned voice yet.', 404);
    let text = '';
    const word = normWord(url.searchParams.get('word'));
    if (word) {
      const w = await q('SELECT meaning,example FROM words WHERE word=?', word).first();
      if (w) text = `${word}. ${w.meaning} ${w.example || ''}`;
    } else {
      const id = url.searchParams.get('story') || '', para = Number(url.searchParams.get('para'));
      if (id.startsWith('b:')) text = (Object.hasOwn(BUILTIN, id.slice(2)) && BUILTIN[id.slice(2)][para]) || '';
      else {
        const s = await q('SELECT body FROM stories WHERE id=?', id).first();
        if (s) text = paragraphs(s.body)[para] || '';
      }
    }
    if (!text) return err(env, req, 'Nothing to read.', 404);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(env.CARTESIA_VOICE_ID + '|' + text));
    const key = [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, '0')).join('');
    const hit = await q('SELECT data FROM speech WHERE key=?', key).first();
    if (hit) return audio(hit.data, 'audio/mpeg');
    const res = await fetch('https://api.cartesia.ai/tts/bytes', {
      method: 'POST',
      headers: { 'Cartesia-Version': '2026-08-14', Authorization: `Bearer ${env.CARTESIA_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model_id: 'sonic-3.6', transcript: text.slice(0, 1500), voice: { id: env.CARTESIA_VOICE_ID }, output_format: { container: 'mp3', sample_rate: 24000, bit_rate: 64000 } }),
    });
    if (!res.ok) {
      const why = grown ? ` Cartesia said ${res.status}: ${(await res.text()).slice(0, 160)}` : '';
      return err(env, req, 'The cloned voice did not work.' + why, 502);
    }
    const buf = await res.arrayBuffer();
    if (buf.byteLength <= MAX_AUDIO) await q('INSERT OR REPLACE INTO speech (key,data,created_at) VALUES (?,?,?)', key, buf, Date.now()).run();
    return audio(buf, 'audio/mpeg');
  }

  // ---------- grown-ups only ----------
  if (!grown) return err(env, req, 'Grown-ups only.', 403);

  if (path === '/audio' && post) {
    const id = String(url.searchParams.get('story') || '').slice(0, 120), para = Number(url.searchParams.get('para'));
    const mime = (req.headers.get('content-type') || '').split(';')[0];
    if (!id || !Number.isInteger(para) || para < 0 || !/^audio\/(mp4|webm|ogg|mpeg)$/.test(mime)) return err(env, req, 'That recording could not be read.');
    const buf = await req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > MAX_AUDIO) return err(env, req, 'That recording is too long. Record a shorter part.');
    await q('INSERT OR REPLACE INTO recordings (story_id,para,mime,data,created_at) VALUES (?,?,?,?,?)', id, para, mime, buf, Date.now()).run();
    return json(env, req, { ok: true });
  }
  if (path === '/audio' && req.method === 'DELETE') {
    await q('DELETE FROM recordings WHERE story_id=? AND para=?', url.searchParams.get('story') || '', Number(url.searchParams.get('para'))).run();
    return json(env, req, { ok: true });
  }
  if (path === '/book' && post) {
    const b = await req.json().catch(() => ({}));
    const title = String(b.title || '').trim().slice(0, 80), body = String(b.body || '').trim().slice(0, 40000);
    if (!title || !body) return err(env, req, 'Add a title and the words.');
    if (b.rights !== true) return err(env, req, 'Please confirm you may share this book.');
    const id = crypto.randomUUID();
    await q('INSERT INTO stories (id,title,body,created_at) VALUES (?,?,?,?)', id, title, body, Date.now()).run();
    await audit(env, me.nick, 'story_added', title);
    return json(env, req, { ok: true, id });
  }
  if (path === '/book' && req.method === 'DELETE') {
    const id = url.searchParams.get('id') || '';
    await q('DELETE FROM recordings WHERE story_id=?', id).run();
    await q('DELETE FROM stories WHERE id=?', id).run();
    await audit(env, me.nick, 'story_removed', id);
    return json(env, req, { ok: true });
  }
  if (path === '/word' && post) {
    const b = await req.json().catch(() => ({}));
    const word = normWord(b.word), meaning = String(b.meaning || '').trim().slice(0, 240), example = String(b.example || '').trim().slice(0, 240);
    if (word.length < 2 || !meaning) return err(env, req, 'Add the meaning.');
    await q('INSERT OR REPLACE INTO words (word,meaning,example,updated_at) VALUES (?,?,?,?)', word, meaning, example, Date.now()).run();
    return json(env, req, { ok: true });
  }
  return err(env, req, 'Not found.', 404);
}

export const paragraphs = (body) => String(body).split(/\n\s*\n|\r?\n/).map((s) => s.trim()).filter(Boolean);
