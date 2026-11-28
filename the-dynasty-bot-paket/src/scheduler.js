import cron from 'node-cron';
import { db } from './database/db.js';

function getGroupJid(role) {
  try {
    const row = db.prepare('SELECT jid FROM system_groups WHERE role = ?').get(role);
    return row ? row.jid : null;
  } catch (e) { return null; }
}

// Fungsi pembantu eksekusi Clear Chat via Baileys
async function executeClearChat(sock, chatRow) {
  try {
    await sock.chatModify({
      delete: true,
      lastMessages: [{
        key: {
          remoteJid: chatRow.jid,
          id: chatRow.last_msg_id,
          fromMe: chatRow.from_me === 1,
          ...(chatRow.participant ? { participant: chatRow.participant } : {})
        },
        messageTimestamp: chatRow.msg_timestamp
      }]
    }, chatRow.jid);
  } catch (err) {
    // Tangani jika pesan terakhir sudah terhapus
  }
}

export function startSchedulers(sockGroup, sockPc) {
  // 1. Community Center: Tutup Jam 22:00 WIB
  cron.schedule('0 22 * * *', async () => {
    const gid = getGroupJid('communityCenter');
    if (!gid) return;
    try {
      await sockGroup.groupSettingUpdate(gid, 'announcement');
      await sockGroup.sendMessage(gid, { text: '🏮 *COMMUNITY CENTER RESMI DITUTUP!* (22:00 - 06:00 WIB)' });
    } catch (e) {}
  }, { timezone: 'Asia/Jakarta' });

  // Community Center: Buka Jam 06:00 WIB
  cron.schedule('0 6 * * *', async () => {
    const gid = getGroupJid('communityCenter');
    if (!gid) return;
    try {
      await sockGroup.groupSettingUpdate(gid, 'not_announcement');
      await sockGroup.sendMessage(gid, { text: '☀️ *COMMUNITY CENTER DIBUKA KEMBALI!*' });
    } catch (e) {}
  }, { timezone: 'Asia/Jakarta' });

  // 2. Kedai & Bar: Tutup Jam 06:30 WIB
  cron.schedule('30 6 * * *', async () => {
    const gid = getGroupJid('bar');
    if (!gid) return;
    try {
      await sockGroup.groupSettingUpdate(gid, 'announcement');
      await sockGroup.sendMessage(gid, { text: '🍶 *KEDAI & BAR RESMI DITUTUP!* (06:30 - 16:00 WIB)' });
    } catch (e) {}
  }, { timezone: 'Asia/Jakarta' });

  // Kedai & Bar: Buka Jam 16:00 WIB
  cron.schedule('0 16 * * *', async () => {
    const gid = getGroupJid('bar');
    if (!gid) return;
    try {
      await sockGroup.groupSettingUpdate(gid, 'not_announcement');
      await sockGroup.sendMessage(gid, { text: '🍻 *KEDAI & BAR RESMI DIBUKA!*' });
    } catch (e) {}
  }, { timezone: 'Asia/Jakarta' });

  // ============================================================
  // 3. RUTINITAS CLEAR CHAT HARIAN DI KEDUA BOT (SETIAP 03:30 WIB)
  // ============================================================
  cron.schedule('30 3 * * *', async () => {
    console.log('[SYSTEM] Memulai Rutinitas Clear Chat Harian di Kedua Bot...');
    const chats = db.prepare('SELECT * FROM active_chats').all();

    for (const chat of chats) {
      if (chat.bot_type === 'PC' && sockPc) {
        await executeClearChat(sockPc, chat);
      } else if (chat.bot_type === 'GROUP' && sockGroup) {
        await executeClearChat(sockGroup, chat);
      }
      await new Promise(r => setTimeout(r, 600)); // Beri jeda 600ms antar chat agar aman
    }

    // Bersihkan daftar pelacak lama setelah riwayat dihapus
    db.exec('DELETE FROM active_chats');
    console.log(`[SYSTEM] Clear Chat Harian Selesai untuk ${chats.length} Obrolan.`);
  }, { timezone: 'Asia/Jakarta' });

  // 4. Pemeliharaan Mingguan: Setiap Senin 00:00 - 01:00 WIB
  cron.schedule('0 0 * * 1', async () => {
    const gid = getGroupJid('announcement');
    if (gid) {
      try {
        await sockGroup.sendMessage(gid, {
          text: '⚙️ *SERVER MAINTENANCE THE DYNASTY*\nSistem offline selama 60 menit untuk pembersihan database.'
        });
      } catch (e) {}
    }
    try {
      db.exec('VACUUM');
      db.exec('PRAGMA optimize');
    } catch (e) {}
  }, { timezone: 'Asia/Jakarta' });
}
