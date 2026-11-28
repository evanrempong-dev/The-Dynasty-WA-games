import { DatabaseSync } from 'node:sqlite';
export const db = new DatabaseSync('dynasty_shared.db');

db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA synchronous = NORMAL');

console.log("✅ Database Lokal (Ngebut) siap digunakan!");

