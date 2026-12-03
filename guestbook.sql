CREATE TABLE IF NOT EXISTS guestbook (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0,1)));
CREATE INDEX IF NOT EXISTS guestbook_approved_idx ON guestbook(approved,id);
