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
