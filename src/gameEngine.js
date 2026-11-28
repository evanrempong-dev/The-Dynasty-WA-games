import { REALMS, PILLS, SKILLS, TOWER_MONSTERS, TOWER_BOSSES } from "./data/realms.js";
import { getOrCreatePlayer, updatePlayer, getInventory, addItem, consumeItem, getLeaderboard } from "./storage/db.js";
import { buildCultivationFrames, buildBreakthroughFrames, buildCombatFrames } from "./utils/animator.js";

function statsOf(p) {
  const realm = REALMS[p.realm_index] || REALMS[REALMS.length - 1];
  const floorMult = 1 + (p.tower_floor - 1) * 0.03;
  const qiMult = 1 + Math.min(0.5, p.qi / (realm.reqQi * 2));
  const buff = 1 + (p.combat_buff || 0);
  return {
    realm,
    hp: Math.floor(realm.baseHp * floorMult * buff),
    atk: Math.floor(realm.baseAtk * floorMult * qiMult * buff),
    def: Math.floor(realm.baseDef * floorMult)
  };
}

function hpBar(cur, max) {
  const f = Math.round(Math.max(0, Math.min(1, cur / max)) * 8);
  return "█".repeat(f) + "░".repeat(8 - f);
}

export function getProfileText(jid, name) {
  const p = getOrCreatePlayer(jid, name);
  const s = statsOf(p);
  const inv = getInventory(jid).map((i) => `• ${PILLS[i.item_code]?.name || i.item_code} (${i.qty}x)`).join("\n") || "• Kosong";
  return [
    `📜 *STATUS: ${p.name}*`,
    `• Realm: *${s.realm.name}*`,
    `• Qi: *${p.qi}/${s.realm.reqQi}* | Stones: *${p.spirit_stones}*`,
    `• Tower: *Lantai ${p.tower_floor}* | Duel: *${p.wins}W/${p.losses}L*`,
    `• HP ${s.hp} | ATK ${s.atk} | DEF ${s.def}`,
    `• Pil:\n${inv}`
  ].join("\n");
}

export function handleCultivate(jid, name) {
  const p = getOrCreatePlayer(jid, name);
  const now = Date.now();
  if (now - p.last_cultivate < 20000) {
    return { animated: false, text: `⏳ Tunggu *${Math.ceil((20000 - (now - p.last_cultivate)) / 1000)} detik* lagi.` };
  }
  const realm = REALMS[p.realm_index] || REALMS[REALMS.length - 1];
  const gain = Math.floor((35 + Math.random() * 30) * (1 + p.realm_index * 0.45));
  const total = p.qi + gain;
  updatePlayer(jid, { qi: total, last_cultivate: now });
  return { animated: true, frames: buildCultivationFrames(p.name, realm.name, gain, total, realm.reqQi) };
}

export function handleBreakthrough(jid, name) {
  const p = getOrCreatePlayer(jid, name);
  if (p.realm_index >= REALMS.length - 1) return { animated: false, text: `👑 Sudah realm tertinggi!` };
  const cur = REALMS[p.realm_index];
  if (p.qi < cur.reqQi) return { animated: false, text: `⚠️ Qi kurang! Butuh *${cur.reqQi}*, punyamu *${p.qi}*.` };

  const chance = Math.min(0.98, Math.max(0.35, 0.8 - p.realm_index * 0.05) + (p.breakthrough_bonus || 0));
  if (Math.random() < chance) {
    const nextIdx = p.realm_index + 1;
    const newQi = p.qi - cur.reqQi;
    updatePlayer(jid, { realm_index: nextIdx, qi: newQi, breakthrough_bonus: 0 });
    return { animated: true, frames: buildBreakthroughFrames(p.name, cur, REALMS[nextIdx], true, 0, newQi) };
  }
  const lost = Math.floor(cur.reqQi * 0.25);
  const newQi = Math.max(0, p.qi - lost);
  updatePlayer(jid, { qi: newQi, breakthrough_bonus: 0 });
  return { animated: true, frames: buildBreakthroughFrames(p.name, cur, null, false, lost, newQi) };
}

export function getAlchemyMenu() {
  return [
    `⚗️ *ALKIMIA* (ketik *racik <kode>* / *pakai <kode>*)`,
    ...Object.values(PILLS).map((x) => `• \`${x.code}\` — *${x.name}* (${x.cost} stones): ${x.desc}`)
  ].join("\n");
}

export function handleCraftPill(jid, name, code) {
  const p = getOrCreatePlayer(jid, name);
  const pill = PILLS[code];
  if (!pill) return `❌ Kode pil salah. Ketik *alkimia*.`;
  if (p.spirit_stones < pill.cost) return `💎 Stones kurang (butuh ${pill.cost}).`;
  updatePlayer(jid, { spirit_stones: p.spirit_stones - pill.cost });
  addItem(jid, code, 1);
  return `🔥 Berhasil meracik *${pill.name}*! Ketik *pakai ${code}*.`;
}

export function handleUsePill(jid, name, code) {
  const p = getOrCreatePlayer(jid, name);
  const pill = PILLS[code];
  if (!pill) return `❌ Kode pil salah.`;
  if (!consumeItem(jid, code, 1)) return `🎒 Pil *${code}* tidak ada di tas.`;
  if (pill.type === "instant_qi") {
    updatePlayer(jid, { qi: p.qi + pill.value });
    return `✨ *${p.name}* minum *${pill.name}* (+${pill.value} Qi)!`;
  }
  if (pill.type === "breakthrough_buff") {
    updatePlayer(jid, { breakthrough_bonus: Math.min(0.5, (p.breakthrough_bonus || 0) + pill.value) });
    return `⚡ *${p.name}* minum *${pill.name}* (+${pill.value * 100}% peluang terobos)!`;
  }
  updatePlayer(jid, { combat_buff: Math.min(0.6, (p.combat_buff || 0) + pill.value) });
  return `🐉 *${p.name}* minum *${pill.name}* (+${pill.value * 100}% ATK & HP)!`;
}

function enemyOf(floor) {
  const isBoss = floor % 10 === 0;
  const mult = Math.pow(1.14, floor - 1);
  const n = isBoss
    ? `👹 [BOSS Lt.${floor}] ${TOWER_BOSSES[(floor - 1) % TOWER_BOSSES.length]}`
    : `👾 [Lt.${floor}] ${TOWER_MONSTERS[(floor - 1) % TOWER_MONSTERS.length]}`;
  return {
    name: n,
    hp: Math.floor((isBoss ? 240 : 110) * mult),
    atk: Math.floor((isBoss ? 48 : 22) * mult),
    def: Math.floor((isBoss ? 20 : 8) * mult),
    stones: Math.floor((isBoss ? 90 : 25) + floor * 6),
    qi: Math.floor((isBoss ? 120 : 30) + floor * 10)
  };
}

export function getTowerInfo(jid, name) {
  const p = getOrCreatePlayer(jid, name);
  const e = enemyOf(p.tower_floor);
  return `🗼 *UNLIMITED TOWER — LANTAI ${p.tower_floor}*\nMusuh: ${e.name}\nHP ${e.hp} | ATK ${e.atk} | DEF ${e.def}\nHadiah: +${e.stones} Stones & +${e.qi} Qi\nKetik *panjat* untuk bertarung!`;
}

export function handleClimbTower(jid, name) {
  const p = getOrCreatePlayer(jid, name);
  const now = Date.now();
  if (now - p.last_tower < 10000) {
    return { animated: false, text: `⏳ Tunggu *${Math.ceil((10000 - (now - p.last_tower)) / 1000)} detik* lagi.` };
  }
  const s = statsOf(p);
  const e = enemyOf(p.tower_floor);
  let pHp = s.hp, eHp = e.hp;
  const maxP = pHp, maxE = eHp, logs = [];
  for (let t = 1; t <= 12 && pHp > 0 && eHp > 0; t++) {
    const sk = SKILLS[Math.floor(Math.random() * SKILLS.length)];
    const dmg1 = Math.max(5, Math.floor((s.atk - e.def * 0.4) * (0.9 + Math.random() * 0.2)));
    eHp = Math.max(0, eHp - dmg1);
    let line = `🔸 R${t}: *${p.name}* pakai _${sk}_ (-${dmg1})`;
    if (eHp > 0) {
      const dmg2 = Math.max(3, Math.floor((e.atk - s.def * 0.4) * (0.9 + Math.random() * 0.2)));
      pHp = Math.max(0, pHp - dmg2);
      line += `\n  ↳ ${e.name} balas (-${dmg2})`;
    }
    line += `\n  ❤️ [${hpBar(pHp, maxP)}] | 💀 [${hpBar(eHp, maxE)}]`;
    logs.push(line);
  }
  const win = eHp <= 0 && pHp > 0;
  if (win) {
    updatePlayer(jid, { tower_floor: p.tower_floor + 1, spirit_stones: p.spirit_stones + e.stones, qi: p.qi + e.qi, combat_buff: 0, last_tower: now });
    return { animated: true, frames: buildCombatFrames(`🗼 *TOWER LT.${p.tower_floor}*`, `*${p.name}* vs ${e.name}`, logs, `🏆 *MENANG!* Naik ke Lt.${p.tower_floor + 1} (+${e.stones} Stones, +${e.qi} Qi)`) };
  }
  updatePlayer(jid, { combat_buff: 0, last_tower: now });
  return { animated: true, frames: buildCombatFrames(`🗼 *TOWER LT.${p.tower_floor}*`, `*${p.name}* vs ${e.name}`, logs, `💀 *KALAH* di Lantai ${p.tower_floor}!`) };
}

export function handleDuel(jid1, name1, jid2) {
  if (!jid2 || jid2 === jid1) return { animated: false, text: `⚠️ Tag lawan: *duel @tag*` };
  const p1 = getOrCreatePlayer(jid1, name1);
  const p2 = getOrCreatePlayer(jid2, "Lawan");
  const s1 = statsOf(p1), s2 = statsOf(p2);
  let hp1 = s1.hp, hp2 = s2.hp;
  const m1 = hp1, m2 = hp2, logs = [];
  for (let t = 1; t <= 10 && hp1 > 0 && hp2 > 0; t++) {
    const d1 = Math.max(5, Math.floor((s1.atk - s2.def * 0.35) * (0.85 + Math.random() * 0.3)));
    hp2 = Math.max(0, hp2 - d1);
    let line = `⚔️ R${t}: *${p1.name}* (-${d1})`;
    if (hp2 > 0) {
      const d2 = Math.max(5, Math.floor((s2.atk - s1.def * 0.35) * (0.85 + Math.random() * 0.3)));
      hp1 = Math.max(0, hp1 - d2);
      line += ` | *${p2.name}* (-${d2})`;
    }
    line += `\n  🔵 [${hpBar(hp1, m1)}] 🔴 [${hpBar(hp2, m2)}]`;
    logs.push(line);
  }
  const win1 = hp1 >= hp2;
  const w = win1 ? p1 : p2, l = win1 ? p2 : p1;
  const stake = Math.min(l.spirit_stones, 40);
  updatePlayer(w.jid, { wins: w.wins + 1, spirit_stones: w.spirit_stones + stake, combat_buff: 0 });
  updatePlayer(l.jid, { losses: l.losses + 1, spirit_stones: Math.max(0, l.spirit_stones - stake), combat_buff: 0 });
  return { animated: true, frames: buildCombatFrames(`⚔️ *DUEL*`, `*${p1.name}* vs *${p2.name}*`, logs, `👑 *${w.name}* menang & rampas *${stake} Stones*!`) };
}

export function getLeaderboardText() {
  const rows = getLeaderboard(10).map((p, i) => `${i + 1}. *${p.name}* — ${REALMS[p.realm_index].name.split(" (")[0]} | Lt.${p.tower_floor} | ${p.wins}W`);
  return `🏆 *TOP KULTIVATOR*\n${rows.join("\n") || "Belum ada data"}`;
}
