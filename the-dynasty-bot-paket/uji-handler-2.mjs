// UJI LOKAL 2 — guard & perilaku samping. Jalankan SETELAH uji-handler-1.mjs
// di folder yang sama (memakai DB uji hasil uji-1):  node uji-handler-2.mjs
import { db } from './src/database/db.js';
import { handleGameMessage } from './src/handlers/gameHandler.js';
import { handleOpsMessage } from './src/handlers/opsHandler.js';

const WEB_JID = 'web-lobby@g.us';
db.prepare("INSERT OR IGNORE INTO system_groups (jid, role) VALUES (?, 'community')").run(WEB_JID);

const out = [];
const sock = { sendMessage: async (jid, content) => { out.push({ to: jid, text: content?.text ?? '' }); return { key: { id: 'm' + out.length } }; } };
const P = 'web-testerlokal1@s.whatsapp.net';
let n = 100;

async function cmd(text, opts = {}) {
  out.length = 0;
  const msg = {
    key: {
      remoteJid: opts.jid || WEB_JID,
      participant: opts.participant || P,
      fromMe: !!opts.fromMe,
      id: 't-' + (++n)
    },
    message: { conversation: text },
    pushName: 'TesterLokal'
  };
  let err = null;
  try {
    if (String(text).toLowerCase().startsWith('bot')) await handleOpsMessage(sock, msg);
    else await handleGameMessage(sock, msg);
  } catch (e) { err = String(e && e.stack || e).split('\n').slice(0, 3).join(' | '); }
  return { body: out.map(o => o.text).join('\n---\n'), err };
}

const CASES = [
  ['daftar Tester Dua', {}, 'registrasi ulang pemain yang sama (harus ditolak)'],
  ['join wei', {}, 'pindah faksi langsung (harus ditolak, disarankan khianati)'],
  ['kultivasi', {}, 'klaim kultivasi terlalu cepat (cooldown 1 menit)'],
  ['tani', {}, 'mulai AFK tani saat kultivasi aktif (ditolak)'],
  ['mancing', {}, 'ganti AFK mancing saat kultivasi aktif (ditolak)'],
  ['peta', {}, 'peta 12 negara'],
  ['kontrak', {}, 'kontrak dagang asing'],
  ['bot dungeon hit', {}, 'serang dungeon tanpa party (gagal sopan)'],
  ['bot party create', {}, 'buat party dungeon'],
  ['menu', { fromMe: true }, 'pesan fromMe: handler memproses; filter-nya ada di index.js:71,127 — adapter WAJIB menjaga filter ini'],
  ['menu', { jid: 'web-testerlokal1@s.whatsapp.net' }, 'pesan non-grup (harus diam)'],
];

for (const [text, opts, note] of CASES) {
  const r = await cmd(text, opts);
  const status = r.err ? 'EXCEPTION' : (r.body ? 'REPLY' : 'SILENT');
  console.log(`### "${text}" ${opts.fromMe ? '[fromMe]' : ''} ${opts.jid ? '[non-grup]' : ''} [${status}] (${note})`);
  if (r.err) console.log('  ERROR: ' + r.err);
  if (r.body) console.log('  -> ' + r.body.replace(/\s+/g, ' ').slice(0, 170));
}
