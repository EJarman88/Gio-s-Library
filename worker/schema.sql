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
