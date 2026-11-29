// FILTER_LIBSIGNAL
const _origLog = console.log;
const _origInfo = console.info;
const _isSpam = (a) => a.some(x => typeof x === "string" && (x.includes("Closing session") || x.includes("SessionEntry") || x.includes("Removing old closed session") || x.includes("Opening session")));
console.log = (...a) => { if (!_isSpam(a)) _origLog(...a); };
console.info = (...a) => { if (!_isSpam(a)) _origInfo(...a); };

import pkg, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';
import { CONFIG } from './src/config.js';
import { handleGameMessage } from './src/handlers/gameHandler.js';
import { handleOpsMessage } from './src/handlers/opsHandler.js';

const makeWASocket = typeof pkg === 'function' ? pkg : pkg.default;
const logger = pino({ level: 'silent' });
const BOT_PC_NUMBER = String(CONFIG.botPcNumber || '').replace(/[^0-9]/g, '');
const SESSION_DIR = CONFIG.sessionPc || './sessions/pc';

let isReconnecting = false;

async function startBotPC() {
  if (isReconnecting) return;

  if (!BOT_PC_NUMBER) {
    console.error('❌ CONFIG.botPcNumber belum diisi di src/config.js');
    process.exit(1);
  }

  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  const { version } = await fetchLatestBaileysVersion();

  const sockPC = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    auth: state,
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    syncFullHistory: false,
    markOnlineOnConnect: false
  });

  sockPC.ev.on('creds.update', saveCreds);

  let pairingRequested = false;

  sockPC.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (!sockPC.authState.creds.registered && !pairingRequested && (qr || connection === 'connecting')) {
      pairingRequested = true;
      setTimeout(async () => {
        try {
          let code = await sockPC.requestPairingCode(BOT_PC_NUMBER);
          code = code?.match(/.{1,4}/g)?.join('-') || code;
          console.log('\n======================================');
          console.log(`🔑 KODE PAIRING [BOT PC]: ${code}`);
          console.log(`📱 Target: ${BOT_PC_NUMBER}`);
          console.log('======================================\n');
        } catch (err) {
          console.log('[Bot PC] Gagal meminta kode:', err?.message || err);
        }
      }, 3000);
    }

    if (connection === 'close') {
      const reason = lastDisconnect?.error?.output?.statusCode;

      if (reason === DisconnectReason.loggedOut || reason === 401) {
        console.log(`[Bot PC] Logged out (${reason}). Hapus ${SESSION_DIR} lalu jalankan ulang.`);
        process.exit(1);
      } else if (reason === 405) {
        console.log('[Bot PC] Ditolak server WA (405). Hentikan loop agar tidak terkena limit lebih lama.');
        process.exit(1);
      } else {
        console.log(`[Bot PC] Terputus (${reason}), menyambung ulang dalam 5 detik...`);
        isReconnecting = true;
        setTimeout(() => {
          isReconnecting = false;
          startBotPC();
        }, 5000);
      }
    } else if (connection === 'open') {
      isReconnecting = false;
      console.log('✅ [Bot PC] Berhasil terhubung ke WhatsApp!');
    }
  });

  sockPC.ev.on('messages.upsert', async (m) => {
    const msg = m.messages?.[0];
    if (!msg || !msg.message || msg.key.fromMe) return;

    await handleGameMessage(sockPC, msg);
    await handleOpsMessage(sockPC, msg);
  });
}

console.log('🚀 Menyalakan Bot PC (Single-Socket)...');
startBotPC().catch((err) => {
  console.error('❌ Fatal error startBotPC:', err);
  process.exit(1);
});
