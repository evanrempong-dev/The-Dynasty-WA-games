import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";

const dir = path.resolve("src/storage");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new DatabaseSync(path.join(dir, "cultivation.sqlite"));
db.exec("PRAGMA journal_mode = WAL;");

db.exec(`
  CREATE TABLE IF NOT EXISTS players (
    jid TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    realm_index INTEGER DEFAULT 0,
    qi INTEGER DEFAULT 0,
    spirit_stones INTEGER DEFAULT 100,
    tower_floor INTEGER DEFAULT 1,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    breakthrough_bonus REAL DEFAULT 0,
    combat_buff REAL DEFAULT 0,
    last_cultivate INTEGER DEFAULT 0,
    last_tower INTEGER DEFAULT 0,
    last_duel INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS inventory (
    jid TEXT NOT NULL,
    item_code TEXT NOT NULL,
    qty INTEGER DEFAULT 0,
    PRIMARY KEY (jid, item_code)
  );
`);

export function getOrCreatePlayer(jid, name = "Daoist") {
  let p = db.prepare("SELECT * FROM players WHERE jid = ?").get(jid);
  if (!p) {
    db.prepare("INSERT INTO players (jid, name) VALUES (?, ?)").run(jid, name);
    p = db.prepare("SELECT * FROM players WHERE jid = ?").get(jid);
  } else if (name && name !== "Daoist" && p.name !== name) {
    db.prepare("UPDATE players SET name = ? WHERE jid = ?").run(name, jid);
    p.name = name;
  }
  return p;
}

export function updatePlayer(jid, fields) {
  const keys = Object.keys(fields);
  if (!keys.length) return;
  const set = keys.map((k) => `${k} = ?`).join(", ");
  db.prepare(`UPDATE players SET ${set} WHERE jid = ?`).run(...keys.map((k) => fields[k]), jid);
}

export function getInventory(jid) {
  return db.prepare("SELECT item_code, qty FROM inventory WHERE jid = ? AND qty > 0").all(jid);
}

export function addItem(jid, code, qty = 1) {
  db.prepare(`
    INSERT INTO inventory (jid, item_code, qty) VALUES (?, ?, ?)
    ON CONFLICT(jid, item_code) DO UPDATE SET qty = qty + excluded.qty
  `).run(jid, code, qty);
}

export function consumeItem(jid, code, qty = 1) {
  const row = db.prepare("SELECT qty FROM inventory WHERE jid = ? AND item_code = ?").get(jid, code);
  if (!row || row.qty < qty) return false;
  db.prepare("UPDATE inventory SET qty = qty - ? WHERE jid = ? AND item_code = ?").run(qty, jid, code);
  return true;
}

export function getLeaderboard(limit = 10) {
  return db.prepare(`
    SELECT name, realm_index, qi, tower_floor, wins
    FROM players ORDER BY realm_index DESC, tower_floor DESC, qi DESC LIMIT ?
  `).all(limit);
}
