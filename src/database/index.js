import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const databasePath = resolve(process.env.DATABASE_PATH ?? './data/otk.sqlite');
mkdirSync(dirname(databasePath), { recursive: true });

export const db = new Database(databasePath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    moderator_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_warnings_guild_user
    ON warnings (guild_id, user_id, id DESC);
`);

const insertWarning = db.prepare(
  'INSERT INTO warnings (guild_id, user_id, moderator_id, reason) VALUES (?, ?, ?, ?)',
);
const getWarnings = db.prepare(
  'SELECT id, moderator_id, reason, created_at FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY id DESC LIMIT ?',
);
const countWarnings = db.prepare(
  'SELECT COUNT(*) AS count FROM warnings WHERE guild_id = ? AND user_id = ?',
);
const deleteWarnings = db.prepare(
  'DELETE FROM warnings WHERE guild_id = ? AND user_id = ?',
);

export function addWarning({ guildId, userId, moderatorId, reason }) {
  return insertWarning.run(guildId, userId, moderatorId, reason).lastInsertRowid;
}

export function listWarnings(guildId, userId, limit = 10) {
  return {
    total: countWarnings.get(guildId, userId).count,
    entries: getWarnings.all(guildId, userId, limit),
  };
}

export function clearWarnings(guildId, userId) {
  return deleteWarnings.run(guildId, userId).changes;
}
