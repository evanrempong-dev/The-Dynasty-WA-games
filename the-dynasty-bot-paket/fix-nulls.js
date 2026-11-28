import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('dynasty_shared.db');

const cols = [
  ['players', 'arena_points', 'INTEGER DEFAULT 1000'],
  ['players', 'arena_tokens', 'INTEGER DEFAULT 100'],
  ['players', 'last_arena_regen', 'INTEGER DEFAULT 0'],
  ['players', 'event_coins', 'INTEGER DEFAULT 0'],
  ['players', 'hero_exp', 'INTEGER DEFAULT 8000'],
  ['players', 'materials', 'INTEGER DEFAULT 50'],
  ['players', 'soul', 'INTEGER DEFAULT 0'],
  ['players', 'titles', "TEXT DEFAULT '[]'"],
  ['players', 'equipped_title', "TEXT DEFAULT ''"],
  ['players', 'active_quest_id', 'INTEGER DEFAULT 0'],
  ['players', 'completed_quests', "TEXT DEFAULT '[]'"],
  ['players', 'combat_power', 'INTEGER DEFAULT 1500'],
  ['players', 'stage', 'INTEGER DEFAULT 1'],
  ['players', 'tower_floor', 'INTEGER DEFAULT 1'],
  ['players', 'crypt_bastet', 'INTEGER DEFAULT 1'],
  ['players', 'crypt_zeus', 'INTEGER DEFAULT 1'],
  ['players', 'crypt_thor', 'INTEGER DEFAULT 1'],
  ['players', 'crypt_amaterasu', 'INTEGER DEFAULT 1']
];

cols.forEach(([t, c, d]) => {
  try { db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`); } catch (e) {}
});

// Bersihkan semua nilai NULL pada pemain lama agar tidak memicu crash / undefined
db.exec(`
  UPDATE players SET 
    arena_points = COALESCE(arena_points, 1000),
    arena_tokens = COALESCE(arena_tokens, 100),
    last_arena_regen = COALESCE(last_arena_regen, 0),
    event_coins = COALESCE(event_coins, 0),
    hero_exp = COALESCE(hero_exp, 0),
    materials = COALESCE(materials, 0),
    soul = COALESCE(soul, 0),
    gold = COALESCE(gold, 0),
    ingot = COALESCE(ingot, 0),
    stamina = COALESCE(stamina, 100),
    max_stamina = COALESCE(max_stamina, 100),
    combat_power = COALESCE(combat_power, 1500),
    stage = COALESCE(stage, 1),
    tower_floor = COALESCE(tower_floor, 1),
    crypt_bastet = COALESCE(crypt_bastet, 1),
    crypt_zeus = COALESCE(crypt_zeus, 1),
    crypt_thor = COALESCE(crypt_thor, 1),
    crypt_amaterasu = COALESCE(crypt_amaterasu, 1),
    titles = COALESCE(titles, '[]'),
    equipped_title = COALESCE(equipped_title, ''),
    active_quest_id = COALESCE(active_quest_id, 0),
    completed_quests = COALESCE(completed_quests, '[]'),
    faction = COALESCE(faction, 'shu'),
    name = COALESCE(name, 'Komandan');
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS loans (jid TEXT PRIMARY KEY, amount INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS system_groups (role TEXT, jid TEXT PRIMARY KEY);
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

console.log('✅ Semua nilai NULL berhasil dibersihkan! Tidak akan ada lagi undefined atau crash.');
