import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('dynasty_shared.db');

function safeAdd(table, column, def) {
  try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${column}${def}`); } catch (e) {}
}

safeAdd('players', 'arena_tokens', 'INTEGER DEFAULT 100');
safeAdd('players', 'last_arena_regen', 'INTEGER DEFAULT 0');
safeAdd('players', 'event_coins', 'INTEGER DEFAULT 0');
safeAdd('players', 'titles', "TEXT DEFAULT '[]'");
safeAdd('players', 'equipped_title', "TEXT DEFAULT ''");

db.exec(`
  CREATE TABLE IF NOT EXISTS dungeon_parties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_jid TEXT,
    leader_jid TEXT,
    difficulty TEXT DEFAULT 'easy',
    level INTEGER DEFAULT 1,
    hp INTEGER DEFAULT 50000,
    max_hp INTEGER DEFAULT 50000,
    participants TEXT DEFAULT '[]',
    status TEXT DEFAULT 'OPEN'
  );
`);

console.log('✅ Skema Database untuk Arena Token, Event, Quest, dan Multi-Dungeon berhasil diperbarui!');
