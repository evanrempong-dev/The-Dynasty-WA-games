// UJI LOKAL 1 — alur inti game, tanpa WhatsApp, tanpa npm install.
// Jalankan dari folder paket ini:  node uji-handler-1.mjs
// Handler ASLI (src/) tidak diubah; skrip ini hanya memberi pesan sintetis
// dan menangkap balasan lewat mock socket. Skema DB dibuat otomatis oleh
// auto-patcher handler ke file dynasty_shared.db BARU di folder ini.
import fs from 'node:fs';

// PENGAMAN: jangan pernah menjalankan uji di folder yang punya DB pemain asli.
if (fs.existsSync('./dynasty_shared.db')) {
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const chk = new DatabaseSync('./dynasty_shared.db');
    const t = chk.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='players'").get();
    if (t) {
      const c = chk.prepare('SELECT COUNT(*) AS n FROM players').get();
      if (c.n > 0) {
        console.error('BATAL: dynasty_shared.db di folder ini berisi data pemain. Jalankan uji di salinan folder yang bersih.');
        process.exit(1);
      }
    }
    chk.close();
  } catch { /* DB belum bisa dibaca: lanjut, auto-patcher yang menangani */ }
}

const { db } = await import('./src/database/db.js');
const { handleGameMessage } = await import('./src/handlers/gameHandler.js');
const { handleOpsMessage } = await import('./src/handlers/opsHandler.js');

const WEB_JID = 'web-lobby@g.us';
db.prepare("INSERT OR IGNORE INTO system_groups (jid, role) VALUES (?, 'community')").run(WEB_JID);

const out = [];
const sock = {
  sendMessage: async (jid, content) => {
    out.push({ to: jid, text: content?.text ?? JSON.stringify(content) });
    return { key: { id: 'mock-' + out.length } };
  }
};
const PLAYER = 'web-testerlokal1@s.whatsapp.net';
let n = 0;

async function cmd(text) {
  out.length = 0;
  const msg = {
    key: { remoteJid: WEB_JID, participant: PLAYER, fromMe: false, id: 't-' + (++n) },
    message: { conversation: text },
    pushName: 'TesterLokal'
  };
  let err = null;
  try {
    if (text.toLowerCase().startsWith('bot')) await handleOpsMessage(sock, msg);
    else await handleGameMessage(sock, msg);
  } catch (e) { err = String(e && e.stack || e).split('\n').slice(0, 3).join(' | '); }
  const replies = out.filter(o => o.to === WEB_JID).map(o => o.text);
  return { replies, err };
}

const CASES = [
  ['daftar Tester Lokal', 'registrasi pemain baru'],
  ['menu', 'menu utama V18'],
  ['profil', 'kartu identitas pemain'],
  ['join shu', 'gabung faksi Shu'],
  ['profil', 'profil setelah join'],
  ['absen', 'absen harian'],
  ['kultivasi', 'kultivasi AFK'],
  ['dailymisi', 'misi harian'],
  ['tani', 'divisi SDA tani (ditolak saat AFK kultivasi)'],
  ['gudang', 'isi gudang'],
  ['market', 'pasar NPC'],
  ['kas', 'kas kerajaan'],
  ['misi', 'misi kerajaan'],
  ['hero', 'daftar hero'],
  ['tower', 'menara'],
  ['bot quest list', 'opsHandler: quest harian'],
  ['bot bar', 'opsHandler: menu bar'],
  ['bot ekspor kayu 1 100', 'opsHandler: ekspor tanpa stok (harus gagal sopan)'],
  ['asdfgh', 'perintah tak dikenal (diam = wajar)'],
];

const results = [];
for (const [text, note] of CASES) {
  const r = await cmd(text);
  const body = r.replies.join('\n---\n');
  const status = r.err ? 'EXCEPTION' : (body ? 'REPLY' : 'SILENT');
  results.push({ text, note, status, snippet: body.replace(/\s+/g, ' ').slice(0, 160), err: r.err });
}

for (const r of results) {
  console.log(`### "${r.text}"  [${r.status}]  (${r.note})`);
  if (r.err) console.log('  ERROR: ' + r.err);
  if (r.snippet) console.log('  -> ' + r.snippet);
}
console.log(`\nRINGKASAN: ${results.filter(r => r.status === 'REPLY').length} REPLY, ${results.filter(r => r.status === 'SILENT').length} SILENT, ${results.filter(r => r.status === 'EXCEPTION').length} EXCEPTION dari ${results.length} kasus`);
