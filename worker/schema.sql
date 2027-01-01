-- Run once: npx wrangler d1 execute amour-db --local --file=worker/schema.sql
-- Then:     npx wrangler d1 execute amour-db --remote --file=worker/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS magic_links (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS companions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  persona TEXT NOT NULL,
  name TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'hinglish',
  custom_prompt TEXT NOT NULL DEFAULT '',
  photo_key TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_companions_user ON companions(user_id);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  companion_id TEXT NOT NULL,
  role TEXT NOT NULL,
  text TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'text',
  media_key TEXT NOT NULL DEFAULT '',
  reactions TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(companion_id, created_at);
CREATE TABLE IF NOT EXISTS memories (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'fact',
  importance INTEGER NOT NULL DEFAULT 1,
  vector_id TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_memories_user ON memories(user_id);
CREATE TABLE IF NOT EXISTS settings (
  user_id TEXT PRIMARY KEY,
  encrypted_keys TEXT NOT NULL DEFAULT '{}',
  language TEXT NOT NULL DEFAULT 'hinglish',
  theme TEXT NOT NULL DEFAULT 'dark',
  notifications INTEGER NOT NULL DEFAULT 1,
  push_subscription TEXT NOT NULL DEFAULT '',
  birthdate TEXT NOT NULL DEFAULT '',
  anniversary TEXT NOT NULL DEFAULT '',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  relationship_level INTEGER NOT NULL DEFAULT 1,
  cuteness INTEGER NOT NULL DEFAULT 0,
  mood TEXT NOT NULL DEFAULT 'neutral',
  last_message_at TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS stories (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  companion_id TEXT NOT NULL,
  media_key TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_stories_user ON stories(user_id, created_at);
CREATE TABLE IF NOT EXISTS proactive_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  sent_on TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
