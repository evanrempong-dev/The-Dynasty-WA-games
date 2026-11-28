import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('dynasty_shared.db');

function safeAdd(table, column, def) {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column}${def}`);
    console.log(`[OK] Kolom ${column} ditambahkan ke${table}`);
  } catch (e) {
    // Abaikan jika sudah ada
  }
}

// 1. Perbaiki master_heroes
safeAdd('master_heroes', 'faction', "TEXT DEFAULT 'shu'");
safeAdd('master_heroes', 'base_stars', 'INTEGER DEFAULT 5');
safeAdd('master_heroes', 'base_power', 'INTEGER DEFAULT 3000');

// 2. Perbaiki players
safeAdd('players', 'hero_exp', 'INTEGER DEFAULT 8000');
safeAdd('players', 'materials', 'INTEGER DEFAULT 50');
safeAdd('players', 'soul', 'INTEGER DEFAULT 0');
safeAdd('players', 'active_concubine', 'INTEGER DEFAULT 0');
safeAdd('players', 'auto_sacrifice', 'INTEGER DEFAULT 0');
safeAdd('players', 'guild_id', 'INTEGER DEFAULT 0');

// 3. Perbaiki player_heroes
safeAdd('player_heroes', 'totem_id', 'INTEGER DEFAULT 0');

console.log('✅ Pemeriksaan skema basis data selesai.');
