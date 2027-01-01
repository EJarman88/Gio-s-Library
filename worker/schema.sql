CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL UNIQUE COLLATE NOCASE,
  role TEXT NOT NULL CHECK (role IN ('parent','kid','guest')),
  status TEXT NOT NULL CHECK (status IN ('pending','active','revoked')),
  pin_hash TEXT NOT NULL,
  pin_salt TEXT NOT NULL,
  fails INTEGER NOT NULL DEFAULT 0,
  locked INTEGER NOT NULL DEFAULT 0,
  sponsor_name TEXT,
  relation TEXT,
  contact TEXT,
  avatar TEXT,
  voice TEXT NOT NULL DEFAULT 'off',
  created_at INTEGER NOT NULL,
  approved_at INTEGER,
  card_no TEXT,
  expires_at INTEGER,
  renewed_at INTEGER
);
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  game TEXT NOT NULL,
  score INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS scores_game ON scores (game, score DESC);
CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts INTEGER NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT
);
CREATE TABLE IF NOT EXISTS attempts (
  ip TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS attempts_ip ON attempts (ip, ts);
CREATE TABLE IF NOT EXISTS stories (id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS recordings (story_id TEXT NOT NULL, para INTEGER NOT NULL, mime TEXT NOT NULL, data BLOB NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (story_id, para));
CREATE TABLE IF NOT EXISTS words (word TEXT PRIMARY KEY, meaning TEXT NOT NULL, example TEXT, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS taps (user_id TEXT NOT NULL, word TEXT NOT NULL, n INTEGER NOT NULL, last_at INTEGER NOT NULL, PRIMARY KEY (user_id, word));
CREATE TABLE IF NOT EXISTS vocab (user_id TEXT NOT NULL, word TEXT NOT NULL, added_at INTEGER NOT NULL, PRIMARY KEY (user_id, word));
CREATE TABLE IF NOT EXISTS speech (key TEXT PRIMARY KEY, data BLOB NOT NULL, created_at INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS author_reports (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, genre TEXT NOT NULL, book_key TEXT NOT NULL,
 title TEXT NOT NULL, author TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
 note TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, UNIQUE(user_id,genre,book_key)
);
CREATE TABLE IF NOT EXISTS author_books (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, genre TEXT NOT NULL, title TEXT NOT NULL, pen TEXT NOT NULL,
 cover TEXT NOT NULL, outline TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft',
 note TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS bank_accounts (user_id TEXT PRIMARY KEY, opened_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS bank_ledger (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, bucket TEXT NOT NULL CHECK(bucket IN ('cash','checking')),
 cents INTEGER NOT NULL, kind TEXT NOT NULL, note TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bank_ledger_user ON bank_ledger(user_id,created_at);
CREATE TABLE IF NOT EXISTS household_chores (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, title TEXT NOT NULL, detail TEXT NOT NULL, due TEXT NOT NULL,
 cents INTEGER NOT NULL CHECK(cents>=0), status TEXT NOT NULL DEFAULT 'assigned', created_at INTEGER NOT NULL
);
