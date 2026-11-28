import { db } from '../database/db.js';

// ==========================================
// 1. AUTO-PATCHER ZONA NETRAL
// ==========================================
try {
  db.prepare(`CREATE TABLE IF NOT EXISTS global_market (id INTEGER PRIMARY KEY AUTOINCREMENT, kingdom TEXT, seller_jid TEXT, item_code TEXT, amount INTEGER, price INTEGER)`).run();
  db.prepare(`CREATE TABLE IF NOT EXISTS dungeon_parties (id INTEGER PRIMARY KEY AUTOINCREMENT, group_jid TEXT, leader_jid TEXT, hp INTEGER, max_hp INTEGER, participants TEXT, status TEXT)`).run();
  db.prepare(`CREATE TABLE IF NOT EXISTS system_groups (jid TEXT PRIMARY KEY, role TEXT)`).run();
} catch (e) {}

// ==========================================
// 2. DATA & VARIABEL GLOBAL (ZONA NETRAL)
// ==========================================
// ⚠️ PERHATIAN KOMANDAN: Ganti nomor di bawah ini dengan NOMOR WA ASLI KOMANDAN! (Pakai format 62...)
const OWNER_NUMBER = "628xxxxxxxxxx@s.whatsapp.net";

const ARENA_RANKS = [
  { name: 'Kaisar Tertinggi', emoji: '👑', pts: 10000 }, { name: 'Raja Perang', emoji: '🔥', pts: 7500 },
  { name: 'Panglima Besar', emoji: '⚔️', pts: 5000 }, { name: 'Jenderal Veteran', emoji: '🛡️', pts: 3500 },
  { name: 'Novice', emoji: '🌱', pts: 0 }
];
const CULTIVATION_NAMES = ['Rakyat Biasa', 'Pengumpulan Qi', 'Pondasi Dasar', 'Pembentukan Inti', 'Jiwa Baru', 'Transformasi Jiwa', 'Pemisah Hampa', 'Bencana Langit', 'Dewa Bumi', 'Kaisar Surgawi'];
const QUESTS = [
  { id: 1, name: "Buktikan Diri: Menang Arena 1x", reqText: "Menangkan pertarungan di Arena", g: 50000, i: 10 },
  { id: 2, name: "Kekayaan: Kumpulkan 250,000 Koin", check: p => num(p.gold) >= 250000, reqText: "Miliki 250,000 Koin", g: 100000, i: 50 },
  { id: 3, name: "Dewa Perang: Capai CP 500,000", check: p => num(p.combat_power) >= 500000, reqText: "500,000 CP Pribadi", g: 500000, i: 200 }
];
const BAR_MENU = { 1: { name: "Tuak Hangat", price: 5000, stam: 20 }, 2: { name: "Arak Shaoxing", price: 15000, stam: 50 }, 3: { name: "Anggur Kaisar", price: 50000, stam: 100 } };

// ==========================================
// 3. FUNGSI UTILITIES
// ==========================================
function num(val, def = 0) { const n = Number(val); return isNaN(n) ? def : n; }
function fmt(val, def = 0) { return num(val, def).toLocaleString('id-ID'); }
function display(str) { return str ? str.replace(/_/g, ' ').toUpperCase() : ''; }
function getArenaRankData(points) { const p = num(points, 0); for (const r of ARENA_RANKS) { if (p >= r.pts) return r; } return { name: 'Novice', emoji: '🌱' }; }
function renderHpBar(current, max) { const total = 10; const p = max > 0 ? Math.max(0, Math.min(100, (num(current) / num(max)) * 100)) : 0; const f = Math.round((p / 100) * total); return '█'.repeat(f) + '░'.repeat(total - f) + ` ${Math.floor(p)}%`; }
async function safeSend(sock, targetJid, content) { if (!targetJid) return; try { await sock.sendMessage(targetJid, content); } catch (e) {} }

function findPlayer(senderJid) {
  let p = db.prepare('SELECT * FROM players WHERE jid = ?').get(senderJid); if (p) return p;
  const phone = senderJid.split('@')[0].split(':')[0].replace(/\D/g, '');
  if (phone.length >= 8) return db.prepare('SELECT * FROM players WHERE jid LIKE ?').get(`%${phone}%`);
  return null;
}

function syncArenaTokens(player) {
  if (!player) return null; 
  const now = Date.now(), last = num(player.last_arena_regen, now), curTokens = num(player.arena_tokens, 100);
  if (player.last_arena_regen === 0 || player.last_arena_regen === null) { 
    db.prepare('UPDATE players SET arena_tokens = 100, last_arena_regen = ? WHERE jid = ?').run(now, player.jid); 
    player.arena_tokens = 100; player.last_arena_regen = now; return player; 
  }
  const mins = Math.floor((now - last) / 60000);
  if (mins > 0 && curTokens < 100) { 
    const newTokens = Math.min(100, curTokens + mins); 
    db.prepare('UPDATE players SET arena_tokens = ?, last_arena_regen = ? WHERE jid = ?').run(newTokens, now, player.jid); 
    player.arena_tokens = newTokens; player.last_arena_regen = now; 
  }
  return player;
}

// ==========================================
// 4. MAIN HANDLER (GRUP UMUM / TAVERN)
// ==========================================
export async function handleOpsMessage(sock, msg) {
  try {
    const jid = msg.key.remoteJid;
    if (!jid || !jid.endsWith('@g.us')) return; 

    const m = msg.message;
    const rawText = m?.conversation || m?.extendedTextMessage?.text || '';
    if (!rawText.trim()) return;

    const senderJid = msg.key.participant || msg.participant || jid;
    const cleanText = rawText.trim();
    const lowerText = cleanText.toLowerCase();

    // DI TAVERN, WAJIB PAKAI PREFIX 'BOT'
    if (!lowerText.startsWith('bot ') && lowerText !== 'bot') return;

    const args = cleanText.split(/\s+/);
    const cmd = args[1]?.toLowerCase(), p1 = args[2]?.toLowerCase(), p2 = args[3]?.toLowerCase();

    let player = findPlayer(senderJid);
    
    // ================= COMMAND KHUSUS OWNER (SETTING GRUP) =================
    if (cmd === 'setgrup') {
      // Izinkan jika dia owner (atau jika belum disetup, izinkan siapapun untuk pertama kali demi kemudahan dev)
      if (player && player.jid !== OWNER_NUMBER && OWNER_NUMBER.includes("628x")) {
         // Bypass cek nomor jika belum diganti
      } else if (player && player.jid !== OWNER_NUMBER) {
         return safeSend(sock, jid, { text: `⚠️ Siapa kamu? Cuma Pembuat Dunia yang bisa mengatur takdir grup ini!` });
      }

      const validRoles = ['wei', 'shu', 'wu', 'tavern'];
      if (!p1 || !validRoles.includes(p1)) return safeSend(sock, jid, { text: `⚠️ Format: *bot setgrup [wei/shu/wu/tavern]*` });

      db.prepare(`INSERT INTO system_groups (jid, role) VALUES (?, ?) ON CONFLICT(jid) DO UPDATE SET role = ?`).run(jid, p1, p1);
      return safeSend(sock, jid, { text: `✅ *IDENTITAS GRUP DITETAPKAN!*\nGrup ini sekarang resmi berstatus sebagai: *${p1.toUpperCase()}*` });
    }

    if (player) player = syncArenaTokens(player);
    if (!player) return safeSend(sock, jid, { text: `⚠️ Akun tidak terdeteksi. Silakan bergabung di Grup Kerajaan dan ketik *join* terlebih dahulu!` });
    if (player.prison_status) return safeSend(sock, jid, { text: `⛓️ Anda dipenjara oleh ${player.prison_status.toUpperCase()}! Tidak bisa masuk ke Tavern.` });

    const memberData = db.prepare('SELECT kingdom FROM kingdom_members WHERE jid = ?').get(player.jid);

    // ================= MENU & PROFILE =================
    if (!cmd || ['help', 'menu'].includes(cmd)) {
      let txt = `🍻 *TAVERN ZONA NETRAL* 🍻\n_(Wajib ketik 'bot' di awal)_\n\n`;
      txt += `💼 *Pribadi:* bot profile\n`;
      txt += `⚖️ *Pasar Global:* bot pasar, bot ekspor, bot impor\n`;
      txt += `⚔️ *Arena PvP:* bot arena find\n`;
      txt += `🏰 *Dungeon (Mabar):* bot party create, bot party join, bot party start, bot dungeon hit\n`;
      txt += `📜 *Papan Misi:* bot quest list, bot quest take [id], bot quest finish\n`;
      txt += `🎲 *Kasino & Bar:* bot dice [bet], bot flip [bet], bot bar\n`;
      txt += `\n⚙️ *Owner:* bot setgrup [wei/shu/wu/tavern]`;
      return safeSend(sock, jid, { text: txt });
    }

    if (['profile', 'me'].includes(cmd)) {
      const rData = getArenaRankData(player.arena_points);
      const cName = CULTIVATION_NAMES[num(player.cultivation_realm, 1)] || 'Tak Diketahui';
      let txt = `👑 *PROFIL: ${player.name}*\n`;
      txt += `🏅 Rank: ${rData.emoji} ${rData.name} (${fmt(player.arena_points)} pts)\n`;
      txt += `🧘‍♂️ Kultivasi: ${cName}\n`;
      txt += `💼 Profesi: ${player.job_class || 'Rakyat'}\n`;
      txt += `💥 CP Pribadi: ${fmt(player.combat_power)}\n`;
      txt += `🪙 Koin Saku: ${fmt(player.gold)}\n`;
      txt += `🎟️ Token Arena: ${num(player.arena_tokens, 100)}/100\n`;
      return safeSend(sock, jid, { text: txt });
    }

    // ================= PERDAGANGAN INTERNASIONAL (EKSPOR/IMPOR) =================
    if (['pasar', 'market'].includes(cmd)) {
      const list = db.prepare("SELECT * FROM global_market ORDER BY id DESC LIMIT 15").all();
      let txt = `⚖️ *BURSA PASAR GLOBAL* ⚖️\n_(Pusat Perdagangan Wei, Shu, dan Wu)_\n\n`;
      if (list.length === 0) txt += `_Belum ada komoditas yang diekspor antar negara._\n`;
      list.forEach(i => txt += `*#${i.id}* [${i.kingdom.toUpperCase()}] Jual: ${fmt(i.amount)}x [${display(i.item_code)}] ➔ 🪙 ${fmt(i.price)} Koin\n`);
      txt += `\n🛒 *Beli:* bot impor [ID_Barang]\n📦 *Jual:* bot ekspor [barang_tanpa_spasi] [jml] [harga]`;
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'ekspor') {
      if (!memberData) return safeSend(sock, jid, { text: `⚠️ Anda belum punya kewarganegaraan!` });
      let parts = cleanText.split(/\s+/);
      if (parts.length < 5) return safeSend(sock, jid, { text: `⚠️ Format: *bot ekspor [nama_barang] [jumlah] [total_harga]*` });
      let price = parseInt(parts.pop()); let qty = parseInt(parts.pop()); let rawItem = parts.slice(2).join('_').toLowerCase();
      if (isNaN(qty) || isNaN(price) || qty < 1 || price < 1) return safeSend(sock, jid, { text: `⚠️ Jumlah/Harga salah!` });

      const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(memberData.kingdom, rawItem)?.amount || 0;
      if (stock < qty) return safeSend(sock, jid, { text: `⚠️ Stok [${display(rawItem)}] di Gudang ${memberData.kingdom.toUpperCase()} tidak cukup!` });

      db.prepare('UPDATE kingdom_inventory SET amount = amount - ? WHERE kingdom = ? AND item_code = ?').run(qty, memberData.kingdom, rawItem);
      db.prepare('INSERT INTO global_market (kingdom, seller_jid, item_code, amount, price) VALUES (?, ?, ?, ?, ?)').run(memberData.kingdom, player.jid, rawItem, qty, price);
      return safeSend(sock, jid, { text: `🚢 *EKSPOR BERHASIL!*\nBarang ${fmt(qty)}x [${display(rawItem)}] dari ${memberData.kingdom.toUpperCase()} berlabuh di Pasar Global dengan harga 🪙 ${fmt(price)}!` });
    }

    if (cmd === 'impor') {
      if (!memberData) return safeSend(sock, jid, { text: `⚠️ Anda belum punya kewarganegaraan!` });
      const id = parseInt(p1);
      if (isNaN(id)) return safeSend(sock, jid, { text: `⚠️ Format: *bot impor [ID_Barang]*` });

      const item = db.prepare('SELECT * FROM global_market WHERE id = ?').get(id);
      if (!item) return safeSend(sock, jid, { text: `⚠️ Barang ID #${id} tidak ditemukan.` });
      if (item.kingdom === memberData.kingdom) return safeSend(sock, jid, { text: `⚠️ Tidak bisa mengimpor barang negara sendiri.` });

      const kas = db.prepare('SELECT koin FROM kingdom_treasury WHERE kingdom = ?').get(memberData.kingdom);
      if (!kas || kas.koin < item.price) return safeSend(sock, jid, { text: `⚠️ Kas Negara ${memberData.kingdom.toUpperCase()} tidak cukup! Butuh 🪙 ${fmt(item.price)} Koin.` });

      db.prepare('UPDATE kingdom_treasury SET koin = koin - ? WHERE kingdom = ?').run(item.price, memberData.kingdom);
      db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, ?, 0) ON CONFLICT DO UPDATE SET koin = koin + ?`).run(item.kingdom, item.price, item.price);
      db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(memberData.kingdom, item.item_code, item.amount, item.amount);
      db.prepare('DELETE FROM global_market WHERE id = ?').run(id);

      return safeSend(sock, jid, { text: `🤝 *DIPLOMASI SUKSES!*\nNegara ${memberData.kingdom.toUpperCase()} mengimpor ${fmt(item.amount)}x [${display(item.item_code)}] dari ${item.kingdom.toUpperCase()}!\n💸 Kas Negara dipotong 🪙 ${fmt(item.price)}.` });
    }

    // ================= ARENA PVP (Adu Mekanik Kultivasi) =================
    if (cmd === 'arena' && p1 === 'find') {
      if (num(player.arena_tokens) < 10) return safeSend(sock, jid, { text: `⚠️ Token Arena kurang! Butuh 10 Token.` });
      
      const myCP = num(player.combat_power, 100);
      let op = db.prepare('SELECT * FROM players WHERE jid != ? AND combat_power BETWEEN ? AND ? ORDER BY RANDOM() LIMIT 1').get(player.jid, myCP * 0.5, myCP * 1.5);
      if (!op) op = db.prepare('SELECT * FROM players WHERE jid != ? ORDER BY RANDOM() LIMIT 1').get(player.jid);
      if (!op) return safeSend(sock, jid, { text: '⚠️ Belum ada lawan yang tersedia di server.' });
      
      db.prepare('UPDATE players SET arena_tokens = MAX(0, COALESCE(arena_tokens,100) - 10) WHERE jid = ?').run(player.jid);
      const myRoll = myCP * (0.8 + Math.random() * 0.4);
      const opRoll = num(op.combat_power) * (0.8 + Math.random() * 0.4);
      
      if (myRoll >= opRoll) {
        const newPts = num(player.arena_points, 1000) + 85;
        db.prepare('UPDATE players SET arena_points = ? WHERE jid = ?').run(newPts, player.jid);
        return safeSend(sock, jid, { text: `⚔️ *ARENA MENGGEMA!*\n${player.name} [${fmt(myRoll.toFixed(0))} CP] 🆚 ${op.name} [${fmt(opRoll.toFixed(0))} CP]\n\n🎉 *MENANG MUTLAK!*\nMendapatkan 🏅 85 Trophy (Total: ${fmt(newPts)}).` });
      } else {
        const newPts = Math.max(0, num(player.arena_points, 1000) - 30);
        db.prepare('UPDATE players SET arena_points = ? WHERE jid = ?').run(newPts, player.jid);
        return safeSend(sock, jid, { text: `⚔️ *ARENA MENGGEMA!*\n${player.name} [${fmt(myRoll.toFixed(0))} CP] 🆚 ${op.name} [${fmt(opRoll.toFixed(0))} CP]\n\n💀 *KALAH TELAK!*\nKehilangan 🏅 30 Trophy (Sisa: ${fmt(newPts)}).` });
      }
    }

    // ================= PARTY DUNGEON (MABAR PvE) =================
    if (['party', 'dungeon'].includes(cmd)) {
      if (cmd === 'party' && p1 === 'create') {
        db.prepare("DELETE FROM dungeon_parties WHERE group_jid = ? AND leader_jid = ?").run(jid, player.jid);
        const bossHP = Math.floor(100000 + Math.random() * 500000); 
        db.prepare("INSERT INTO dungeon_parties (group_jid, leader_jid, hp, max_hp, participants, status) VALUES (?, ?, ?, ?, ?, 'OPEN')").run(jid, player.jid, bossHP, bossHP, JSON.stringify([player.jid]));
        return safeSend(sock, jid, { text: `🏰 *PARTY DUNGEON DIBUKA!*\nBos Menara (HP: ${fmt(bossHP)}) menanti.\nTeman di grup bisa gabung ketik: *bot party join*` });
      }
      
      if (cmd === 'party' && p1 === 'join') {
        const party = db.prepare("SELECT * FROM dungeon_parties WHERE group_jid = ? AND status = 'OPEN' ORDER BY id DESC LIMIT 1").get(jid);
        if (!party) return safeSend(sock, jid, { text: '⚠️ Tidak ada Party terbuka di grup ini!' });
        let parts = JSON.parse(party.participants || '[]'); 
        if (parts.includes(player.jid)) return safeSend(sock, jid, { text: '⚠️ Anda sudah di dalam Party.'});
        parts.push(player.jid); 
        db.prepare('UPDATE dungeon_parties SET participants = ? WHERE id = ?').run(JSON.stringify(parts), party.id);
        return safeSend(sock, jid, { text: `✅ *${player.name}* bergabung ke Party Raid! (Total: ${parts.length} orang)` });
      }

      if (cmd === 'party' && p1 === 'start') {
        const party = db.prepare("SELECT * FROM dungeon_parties WHERE group_jid = ? AND leader_jid = ? AND status = 'OPEN'").get(jid, player.jid);
        if (!party) return safeSend(sock, jid, { text: '⚠️ Hanya ketua Party yang bisa memulai!' });
        db.prepare("UPDATE dungeon_parties SET status = 'FIGHTING' WHERE id = ?").run(party.id);
        return safeSend(sock, jid, { text: `🔥 *PINTU DUNGEON TERBUKA!*\nKeluarkan serangan kalian! Ketik: *bot dungeon hit*!` });
      }

      if (cmd === 'dungeon' && p1 === 'hit') {
        let party = db.prepare("SELECT * FROM dungeon_parties WHERE group_jid = ? AND status = 'FIGHTING'").all(jid).find(pt => JSON.parse(pt.participants || '[]').includes(player.jid));
        if (!party) return safeSend(sock, jid, { text: '⚠️ Anda tidak sedang dalam pertempuran Boss.' });
        
        const dmg = Math.floor(num(player.combat_power, 5000) * (0.1 + Math.random() * 0.15)); 
        const newHp = Math.max(0, party.hp - dmg);
        
        if (newHp <= 0) {
          db.prepare('DELETE FROM dungeon_parties WHERE id = ?').run(party.id);
          const reward = party.max_hp * 2; 
          const parts = JSON.parse(party.participants || '[]');
          const cut = Math.floor(reward / parts.length);
          parts.forEach(p => { db.prepare('UPDATE players SET gold = gold + ? WHERE jid = ?').run(cut, p); });
          return safeSend(sock, jid, { text: `🏆 *BOSS TUMBANG!* Serangan *${player.name}* mengakhiri nyawanya!\n🎁 Setiap anggota mendapat 🪙 ${fmt(cut)} Koin.` });
        } else {
          db.prepare('UPDATE dungeon_parties SET hp = ? WHERE id = ?').run(newHp, party.id);
          return safeSend(sock, jid, { text: `💥 Serangan kultivasi masuk! (-${fmt(dmg)})\nHP Boss: ${renderHpBar(newHp, party.max_hp)}` });
        }
      }
    }

    // ================= KASINO & BAR TAVERN =================
    if (['dice', 'flip'].includes(cmd)) {
      const bet = parseInt(p1); 
      if (!bet || bet < 1000) return safeSend(sock, jid, { text: `⚠️ Minimal taruhan 🪙 1.000 Koin! Ketik: *bot ${cmd} [jumlah]*` });
      if (num(player.gold) < bet) return safeSend(sock, jid, { text: `⚠️ Koin Saku Anda tidak cukup!` });
      
      db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(bet, player.jid);
      
      if (Math.random() < 0.45) { // Win rate Bandar 55%
        const prize = bet * 2;
        db.prepare('UPDATE players SET gold = gold + ? WHERE jid = ?').run(prize, player.jid);
        return safeSend(sock, jid, { text: `🎲 *KASINO TAVERN*\nTaruhan: 🪙 ${fmt(bet)}\n\n🎉 *JACKPOT!* Memenangkan 🪙 ${fmt(prize)}!` });
      } else {
        return safeSend(sock, jid, { text: `🎲 *KASINO TAVERN*\nTaruhan: 🪙 ${fmt(bet)}\n\n💀 *RUNGKAD!* Bandar tertawa melihat Anda kalah.` });
      }
    }

    if (cmd === 'bar') {
      let txt = `🍻 *KEDAI MINUM TAVERN*\nSuntik semangat dan buang koinmu di sini!\n\n`;
      for (const [id, item] of Object.entries(BAR_MENU)) { txt += `*[${id}]* ${item.name} — 🪙 ${fmt(item.price)} Koin\n`; }
      txt += `\nKetik: *bot bar buy [id]* (Contoh: bot bar buy 1)`;
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'bar' && p1 === 'buy') {
      const itemId = parseInt(p2);
      const item = BAR_MENU[itemId];
      if (!item) return safeSend(sock, jid, { text: `⚠️ Menu tidak ada! Ketik: *bot bar*` });
      if (num(player.gold) < item.price) return safeSend(sock, jid, { text: `⚠️ Koin tidak cukup untuk membeli ${item.name}!` });
      
      db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(item.price, player.jid);
      db.prepare('UPDATE players SET arena_tokens = 100 WHERE jid = ?').run(player.jid);
      return safeSend(sock, jid, { text: `🍻 Anda menenggak *${item.name}*!\n\nStamina tempur kembali! (Token Arena dipulihkan 100%)` });
    }

    // ================= PAPAN MISI (QUEST) =================
    if (cmd === 'quest') {
      try { db.prepare(`ALTER TABLE players ADD COLUMN active_quest_id INTEGER DEFAULT 0`).run(); } catch(e){}
      try { db.prepare(`ALTER TABLE players ADD COLUMN completed_quests TEXT DEFAULT '[]'`).run(); } catch(e){}

      let completed = []; try { completed = JSON.parse(player.completed_quests || '[]'); } catch (e) {}
      const activeId = num(player.active_quest_id, 0);

      if (p1 === 'list') {
        let out = `📜 *PAPAN MISI TAVERN*\nAktif: ${activeId > 0 ? `#${activeId}` : 'Tidak Ada'}\n\n`;
        QUESTS.slice(0, 5).forEach(q => { out += `*${q.id}.* ${completed.includes(q.id) ? '✅' : (activeId === q.id ? '🏃' : '📋')} ${q.name}\n`; });
        out += `\nAmbil: *bot quest take [id]*\nKlaim: *bot quest finish*`; 
        return safeSend(sock, jid, { text: out });
      }

      if (p1 === 'take') {
        const qId = parseInt(p2); const q = QUESTS.find(x => x.id === qId);
        if (!q) return safeSend(sock, jid, { text: '⚠️ ID Quest tidak valid!' });
        if (completed.includes(qId)) return safeSend(sock, jid, { text: '⚠️ Misi ini sudah pernah diselesaikan!' });
        db.prepare('UPDATE players SET active_quest_id = ? WHERE jid = ?').run(qId, player.jid);
        return safeSend(sock, jid, { text: `📜 Misi #${qId} diambil: ${q.name}\nSyarat: ${q.reqText}` });
      }

      if (p1 === 'finish' || p1 === 'claim') {
        const q = QUESTS.find(x => x.id === activeId);
        if (!q) return safeSend(sock, jid, { text: '⚠️ Anda belum mengambil misi apa pun! Ketik *bot quest list*.' });
        if (!q.check(player)) return safeSend(sock, jid, { text: `❌ Syarat belum terpenuhi: ${q.reqText}` });
        
        completed.push(activeId);
        db.prepare('UPDATE players SET active_quest_id = 0, completed_quests = ?, gold = gold + ?, ingot = ingot + ? WHERE jid = ?').run(JSON.stringify(completed), q.g, q.i, player.jid);
        return safeSend(sock, jid, { text: `🎉 Misi #${activeId} Selesai!\n🎁 Hadiah Saku: 🪙 +${fmt(q.g)} | 💎 +${fmt(q.i)}` });
      }
    }

  } catch (err) { console.error('[Error OpsHandler]:', err); }
}
