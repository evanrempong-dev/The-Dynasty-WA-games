// UJI LOKAL 3 — gerbang admin setelah sanitasi PIN.
// Mode 1 (tanpa PIN):  node uji-handler-3.mjs
//   -> semua perintah admin HARUS nonaktif (fail closed) dan tidak ada PIN
//      yang tergema ke balasan.
// Mode 2 (PIN diisi):  DYNASTY_ADMIN_PIN=pinpilihanmu node uji-handler-3.mjs
//   -> perintah admin dengan PIN itu HARUS jalan.
// Catatan: gameHandler membaca PIN saat modul dimuat, jadi PIN diatur
// lewat environment SEBELUM node dijalankan. Jalankan di folder yang sama
// setelah uji-handler-1.mjs.
const PIN = process.env.DYNASTY_ADMIN_PIN || '';
const MODE = PIN ? `PIN terpasang (panjang ${PIN.length})` : 'tanpa PIN (fail closed)';
console.log('Mode uji:', MODE);

const { db } = await import('./src/database/db.js');
const { handleGameMessage } = await import('./src/handlers/gameHandler.js');

const WEB_JID = 'web-lobby@g.us';
db.prepare("INSERT OR IGNORE INTO system_groups (jid, role) VALUES (?, 'community')").run(WEB_JID);

const out = [];
const sock = { sendMessage: async (jid, content) => { out.push({ to: jid, text: content?.text ?? '' }); return { key: { id: 'a' + out.length } }; } };
const P = 'web-testerlokal1@s.whatsapp.net';
let n = 200;

async function cmd(text) {
  out.length = 0;
  const msg = { key: { remoteJid: WEB_JID, participant: P, fromMe: false, id: 'a-' + (++n) }, message: { conversation: text }, pushName: 'TesterLokal' };
  let err = null;
  try { await handleGameMessage(sock, msg); } catch (e) { err = String(e).slice(0, 120); }
  return { body: out.map(o => o.text).join('\n---\n'), err };
}

let gagal = 0;
function cek(nama, kondisi) {
  console.log((kondisi ? 'LULUS ' : 'GAGAL ') + nama);
  if (!kondisi) gagal++;
}

if (!PIN) {
  // FAIL CLOSED: tanpa PIN, semua jalur admin mati.
  const r1 = await cmd('setgrup wei 999999');
  cek('setgrup dengan PIN tebakan ditolak', r1.body.includes('AKSES DITOLAK'));
  cek('balasan setgrup tidak mengandung PIN apapun (hanya placeholder)', r1.body.includes('[PIN_ADMIN]') && !/setgrup \w+ \d{4,}/.test(r1.body));
  const r2 = await cmd('start admin abuse');
  cek('start admin abuse tanpa PIN diam/nonaktif', !r2.body.includes('ADMIN ABUSE DIAKTIFKAN'));
  const r3 = await cmd('setboss raid 999999 123456');
  cek('setboss tanpa otoritas ditolak', !r3.body.includes('BERHASIL'));
  const role = db.prepare('SELECT role FROM system_groups WHERE jid = ?').get(WEB_JID);
  cek('role grup tidak berubah oleh percobaan setgrup', role && role.role === 'community');
} else {
  // PIN terpasang: jalur admin hidup untuk PIN itu, mati untuk PIN lain.
  const r1 = await cmd(`setgrup community ${PIN}`);
  cek('setgrup dengan PIN benar berhasil', r1.body.includes('KONFIGURASI GRUP BERHASIL'));
  const r2 = await cmd('setgrup wei 000000');
  cek('setgrup dengan PIN salah ditolak', r2.body.includes('AKSES DITOLAK'));
  const r3 = await cmd(`start admin abuse ${PIN}`);
  cek('start admin abuse dengan PIN benar menyala', r3.body.includes('ADMIN ABUSE DIAKTIFKAN'));
  cek('broadcast admin abuse tidak menggema PIN', !r3.body.includes(PIN));
  const r4 = await cmd(`stop admin abuse ${PIN}`);
  cek('stop admin abuse dengan PIN benar berhenti', r4.body.includes('ADMIN ABUSE DIHENTIKAN'));
  db.prepare("UPDATE system_groups SET role = 'community' WHERE jid = ?").run(WEB_JID); // rapikan
}
console.log(gagal === 0 ? 'SEMUA CEK LULUS' : `${gagal} CEK GAGAL`);
process.exit(gagal === 0 ? 0 : 1);
