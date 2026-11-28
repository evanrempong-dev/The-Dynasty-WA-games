import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('dynasty_shared.db');

function safeAdd(table, column, def) {
  try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`); } catch (e) {}
}

safeAdd('players', 'active_quest_id', 'INTEGER DEFAULT 0');
safeAdd('players', 'completed_quests', "TEXT DEFAULT '[]'");

console.log('✅ Skema Database untuk Papan Quest 1-25 berhasil diperbarui!');
