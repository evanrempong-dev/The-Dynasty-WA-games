import { db } from '../database/db.js';

// ==========================================
// 1. AUTO-PATCHER TABEL EKSTENSI KERAJAAN & KRAFTING
// ==========================================
try {
  const extensionTables = [
    `CREATE TABLE IF NOT EXISTS kingdom_inventory (
      kingdom TEXT, item_code TEXT, amount INTEGER DEFAULT 0,
      PRIMARY KEY (kingdom, item_code)
    )`,
    `CREATE TABLE IF NOT EXISTS kingdom_members (
      jid TEXT PRIMARY KEY, kingdom TEXT, joined_at INTEGER,
      total_contrib_cp INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS kingdom_buildings (
      kingdom TEXT, building_name TEXT, level INTEGER DEFAULT 1,
      PRIMARY KEY (kingdom, building_name)
    )`,
    `CREATE TABLE IF NOT EXISTS custom_recipes (
      item1 TEXT, item2 TEXT, result_item TEXT,
      PRIMARY KEY (item1, item2)
    )`
  ];
  extensionTables.forEach(q => db.prepare(q).run());

  const defaultRecipes = [
    ['lumpur', 'api', 'bata'],
    ['kayu', 'batu', 'kapak'],
    ['besi', 'api', 'pedang'],
    ['tanah', 'air', 'lumpur'],
    ['batu', 'batu', 'dinding_batu'],
    ['pasir', 'api', 'kaca'],
    ['besi', 'kayu', 'cangkul']
  ];
  defaultRecipes.forEach(([i1, i2, res]) => {
    try { db.prepare(`INSERT OR IGNORE INTO custom_recipes (item1, item2, result_item) VALUES (?, ?, ?)`).run(i1, i2, res); } catch(e){}
  });
} catch (e) {
  console.error("[V2 Patcher Error]:", e.message);
}

// ==========================================
// 2. SISTEM GILIRAN TURN-BASED (N PLAYER LOOP)
// ==========================================
export function handleTurnBasedDungeon(sock, jid, player, party, actionType) {
  let parts = JSON.parse(party.participants || '[]');
  let hpState = JSON.parse(party.party_hp_state || '{}');
  
  if (hpState.turnIndex === undefined) hpState.turnIndex = 0;
  if (!hpState.activePlayers) hpState.activePlayers = parts;

  const currentTurnJid = hpState.activePlayers[hpState.turnIndex];

  if (currentTurnJid !== player.jid) {
    const currentName = db.prepare('SELECT name FROM players WHERE jid = ?').get(currentTurnJid)?.name || 'Rekan Tim';
    return { success: false, message: `⏳ Sabar, Komandan! Ini masih giliran *@${currentTurnJid.split('@')[0]} (${currentName})* untuk menyerang.` };
  }

  if (actionType === 'hit') {
    const myCP = num(player.combat_power, 1500);
    const dmg = Math.floor(myCP * (0.9 + Math.random() * 0.3));
    const newBossHp = Math.max(0, num(party.hp) - dmg);

    hpState.turnIndex = (hpState.turnIndex + 1) % hpState.activePlayers.length;

    return {
      success: true,
      dmg,
      newBossHp,
      nextTurnJid: hpState.activePlayers[hpState.turnIndex],
      updatedHpState: JSON.stringify(hpState)
    };
  }
  return { success: false, message: "Aksi dungeon tidak valid." };
}

// ==========================================
// 3. MASTER POOL REAL-WORLD (150+ ITEM) & KERAJAAN
// ==========================================
const MASTER_POOLS = {
  tani: [
    'padi', 'jagung', 'gandum', 'kedelai', 'kapas', 'ubi_jalar', 'teh_hijau', 'stroberi', 'anggur', 'ginseng_merah',
    'kentang', 'ubi_kayu', 'talas', 'kacang_tanah', 'kacang_hijau', 'kacang_merah', 'biji_cokelat', 'biji_kopi', 'tembakau', 'tebu',
    'bawang_merah', 'bawang_putih', 'cabai_merah', 'cabai_rawit', 'tomat', 'terong', 'timun', 'labu_siam', 'bayam', 'kangkung',
    'sawi_hijau', 'kol', 'brokoli', 'wortel', 'lobak', 'jahe', 'kunyit', 'lengkuas', 'kencur', 'serai',
    'buah_apel', 'buah_jeruk', 'buah_pisang', 'buah_mangga', 'buah_pepaya', 'buah_semangka', 'buah_melon', 'buah_nanas', 'buah_durian', 'buah_rambutan',
    'bunga_melati', 'bunga_mawar', 'bunga_anggrek', 'bunga_krisan', 'daun_sirih', 'daun_kemangi', 'pohon_ek', 'pohon_bambu', 'rumput_liar', 'getah_karet',
    'vanili', 'kayu_manis', 'cengkeh', 'pala', 'lada_hitam', 'ketumbar', 'kemiri', 'wijen', 'aloe_vera', 'kaktus',
    'jamur_merang', 'jamur_tiram', 'jamur_shiitake', 'rumput_laut', 'alga', 'biji_bunga_matahari', 'biji_labu', 'biji_rami', 'pepaya_muda', 'nangka_muda'
  ],
  mancing: [
    'ikan_gabus', 'ikan_lele', 'ikan_mujair', 'ikan_mas', 'belut', 'kepiting_sungai', 'udang_sungai', 'penyu_kecil', 'mutiara_sungai', 'fosil_kuno',
    'ikan_bawal', 'ikan_patin', 'ikan_gurame', 'ikan_nila', 'ikan_toman', 'ikan_sepat', 'ikan_betok', 'ikan_tawes', 'ikan_lampam', 'ikan_belida',
    'ikan_sidat', 'ikan_arwana', 'ikan_channa', 'ikan_oscar', 'ikan_koi', 'ikan_koki', 'ikan_hampala', 'ikan_baung', 'ikan_tengadak', 'ikan_jelawat',
    'udang_galah', 'kepiting_bakau', 'keong_sawah', 'kerang_sungai', 'lintah', 'katak_hijau', 'kodok_bangkong', 'ular_air', 'buaya_muara_kecil', 'berang_berang',
    'ikan_hiu_air_tawar', 'ikan_pari_air_tawar', 'ikan_arapaima', 'ikan_alligator', 'ikan_piranha', 'ikan_pacu', 'ikan_tigerfish', 'ikan_redtail', 'ikan_shovel_nose', 'ikan_mahseer'
  ],
  nambang: [
    'batu_kali', 'batu_granit', 'batu_kapur', 'besi_mentah', 'tembaga_mentah', 'batubara', 'emas_mentah', 'perak_mentah', 'batu_giok', 'berlian_mentah',
    'batu_marmer', 'batu_sandstone', 'batu_basal', 'batu_pukulan', 'batu_serpih', 'batu_sabak', 'batu_apung', 'batu_obsidian', 'batu_kuarsa', 'batu_kecubung_amethyst',
    'batu_rubi', 'batu_safir', 'batu_topas', 'batu_emerald', 'batu_pualam', 'batu_gamping', 'batu_magma', 'batu_meteor', 'bijih_timah', 'bijih_seng',
    'bijih_nikel', 'bijih_aluminium', 'bijih_titanium', 'bijih_platina', 'bijih_tungsten', 'bijih_uranium', 'bijih_merkuri', 'belerang_murni', 'garam_batu', 'fosfat'
  ]
};

const KINGDOM_TRAITS = {
  shu: { name: 'Shu Han', desc: 'SDA Melimpah, SDM Sedikit', sdaRate: 2.0, sdmRate: 0.8 },
  wei: { name: 'Cao Wei', desc: 'SDM Melimpah, SDA Sedikit', sdaRate: 0.8, sdmRate: 2.0 },
  wu: { name: 'Eastern Wu', desc: 'SDM & SDA Melimpah (Wilayah Kecil)', sdaRate: 1.5, sdmRate: 1.5 }
};

export function handleKingdomCommand(sock, jid, player, args) {
  const grpRole = db.prepare('SELECT role FROM system_groups WHERE jid = ?').get(jid)?.role;
  if (!['wei', 'shu', 'wu'].includes(grpRole)) {
    return { handled: false }; 
  }

  const sub = args[0]?.toLowerCase();
  const val1 = args[1]?.toLowerCase();
  const val2 = args[2]?.toLowerCase();

  let member = db.prepare('SELECT * FROM kingdom_members WHERE jid = ?').get(player.jid);
  
  if (!member && sub === 'join') {
    db.prepare('INSERT INTO kingdom_members (jid, kingdom, joined_at, total_contrib_cp) VALUES (?, ?, ?, ?)').run(player.jid, grpRole, Math.floor(Date.now()/1000), player.combat_power);
    return { handled: true, text: `🛡️ Selamat! Anda resmi menjadi warga ${KINGDOM_TRAITS[grpRole].name}. Kontribusi CP Anda (${fmt(player.combat_power)}) mulai dicatat!` };
  }

  if (!member) {
    return { handled: true, text: `⚠️ Ketik *kingdom join* untuk bergabung dengan wilayah ${KINGDOM_TRAITS[grpRole].name}!` };
  }

  if (['tani', 'mancing', 'nambang'].includes(sub)) {
    const trait = KINGDOM_TRAITS[grpRole];
    const pool = MASTER_POOLS[sub];
    const item = pool[Math.floor(Math.random() * pool.length)];
    const finalQty = Math.max(1, Math.floor((5 + Math.random() * 15) * (sub === 'tani' ? trait.sdaRate : trait.sdmRate)));

    db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) 
                ON CONFLICT(kingdom, item_code) DO UPDATE SET amount = amount + ?`).run(grpRole, item, finalQty, finalQty);

    const emojiMap = { tani: '🌾', mancing: '🎣', nambang: '⛏️' };
    return { handled: true, text: `${emojiMap[sub]} *HASIL ${sub.toUpperCase()}*\nMendapatkan *+${finalQty} Unit [${item}]* ke Gudang Kerajaan!` };
  }

  if (['tanah', 'air', 'api', 'kayu', 'batu', 'besi', 'pasir'].includes(sub)) {
    const trait = KINGDOM_TRAITS[grpRole];
    const gain = Math.floor(25 * trait.sdaRate);
    db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) 
                ON CONFLICT(kingdom, item_code) DO UPDATE SET amount = amount + ?`).run(grpRole, sub, gain, gain);
    return { handled: true, text: `🌿 Mendapatkan *+${gain} Unit [${sub}]* ke Gudang Kerajaan.` };
  }

  if (sub === 'craft') {
    if (!val1 || !val2) {
      return { handled: true, text: `⚠️ Gunakan: *kingdom craft [item1] [item2]*\nContoh: *kingdom craft lumpur api*` };
    }

    const stk1 = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(grpRole, val1)?.amount || 0;
    const stk2 = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(grpRole, val2)?.amount || 0;

    if (stk1 < 1 || stk2 < 1) {
      return { handled: true, text: `⚠️ Bahan tidak cukup di gudang!\nButuh: 1x [${val1}] (Stok: ${stk1}) & 1x [${val2}] (Stok: ${stk2})` };
    }

    let recipe = db.prepare('SELECT result_item FROM custom_recipes WHERE (item1 = ? AND item2 = ?) OR (item1 = ? AND item2 = ?)').get(val1, val2, val2, val1);
    let resultItem = recipe ? recipe.result_item : `${val1}_${val2}_ciptaan`;

    if (!recipe) {
      try { db.prepare('INSERT INTO custom_recipes (item1, item2, result_item) VALUES (?, ?, ?)').run(val1, val2, resultItem); } catch(e){}
    }

    db.prepare('UPDATE kingdom_inventory SET amount = amount - 1 WHERE kingdom = ? AND item_code = ?').run(grpRole, val1);
    db.prepare('UPDATE kingdom_inventory SET amount = amount - 1 WHERE kingdom = ? AND item_code = ?').run(grpRole, val2);
    db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, 1) 
                ON CONFLICT(kingdom, item_code) DO UPDATE SET amount = amount + 1`).run(grpRole, resultItem);

    return { handled: true, text: `⚗️ *INFINITE CRAFT BERHASIL!*\n${val1} + ${val2} ➡️ *[${resultItem.toUpperCase()}]*` };
  }

  if (sub === 'build' || sub === 'bangun') {
    const bName = val1;
    if (!bName) {
      return { handled: true, text: `🏰 Pilihan: *tungku, tambang, lumbung*\nKetik: *kingdom build [nama]*` };
    }
    db.prepare(`INSERT INTO kingdom_buildings (kingdom, building_name, level) VALUES (?, ?, 1)
                ON CONFLICT(kingdom, building_name) DO UPDATE SET level = level + 1`).run(grpRole, bName);
    return { handled: true, text: `🏗️ Bangunan *[${bName.toUpperCase()}]* sukses didirikan/ditingkatkan!` };
  }

  if (sub === 'gudang' || sub === 'storage') {
    const items = db.prepare('SELECT item_code, amount FROM kingdom_inventory WHERE kingdom = ? AND amount > 0').all(grpRole);
    const buildings = db.prepare('SELECT building_name, level FROM kingdom_buildings WHERE kingdom = ?').all(grpRole);
    
    let textOut = `📦 *GUDANG ${KINGDOM_TRAITS[grpRole].name}*\n\n🏗️ *Bangunan:*\n`;
    buildings.forEach(b => textOut += `- ${b.building_name.toUpperCase()} (Lv.${b.level})\n`);
    textOut += `\n🎒 *Stok:*\n`;
    items.forEach(it => textOut += `- ${it.item_code}: ${fmt(it.amount)}x\n`);
    return { handled: true, text: textOut };
  }

  if (sub === 'war') {
    const targetKingdom = val1;
    if (!['wei', 'shu', 'wu'].includes(targetKingdom) || targetKingdom === grpRole) {
      return { handled: true, text: `⚠️ Target perang harus: *wei, shu, atau wu*.` };
    }
    const myCp = db.prepare('SELECT SUM(total_contrib_cp) as total FROM kingdom_members WHERE kingdom = ?').get(grpRole)?.total || 0;
    const enemyCp = db.prepare('SELECT SUM(total_contrib_cp) as total FROM kingdom_members WHERE kingdom = ?').get(targetKingdom)?.total || 1;
    const isWin = myCp >= enemyCp || (Math.random() * myCp > enemyCp * 0.7);

    if (isWin) {
      return { handled: true, text: `⚔️ *KEMENANGAN KERAJAAN ${grpRole.toUpperCase()}!*\n30% Loot musuh berhasil dijarah!` };
    } else {
      return { handled: true, text: `💀 Pasukan mundur karena pertahanan musuh terlalu kuat.` };
    }
  }

  return {
    handled: true,
    text: `🏰 *Pemerintahan ${KINGDOM_TRAITS[grpRole].name}*\n- *tani / mancing / nambang*\n- *tanah / air / api / kayu / batu*\n- *kingdom craft [item1] [item2]*\n- *kingdom build [tungku/tambang/lumbung]*\n- *kingdom gudang*\n- *kingdom war [wei/shu/wu]*`
  };
}

function num(v, d=0) { const n = Number(v); return isNaN(n) ? d : n; }
function fmt(v, d=0) { return num(v, d).toLocaleString('id-ID'); }
