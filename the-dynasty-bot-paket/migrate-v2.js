import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('dynasty_shared.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS hero_fragments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_jid TEXT,
    hero_name TEXT,
    amount INTEGER DEFAULT 0,
    UNIQUE(player_jid, hero_name)
  );

  CREATE TABLE IF NOT EXISTS farm_fatigue (
    player_jid TEXT PRIMARY KEY,
    tower_count INTEGER DEFAULT 0,
    crypt_count INTEGER DEFAULT 0,
    last_reset INTEGER DEFAULT 0
  );
`);

function safeAdd(table, column, def) {
  try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`); } catch (e) {}
}

safeAdd('players', 'hero_exp', 'INTEGER DEFAULT 5000');
safeAdd('player_heroes', 'totem_id', 'INTEGER DEFAULT 0');
console.log('✅ Migrasi Fragment, Totem, & Anti-Spam Berhasil!');
