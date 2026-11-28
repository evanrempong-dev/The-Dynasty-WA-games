import makeWASocket, { useMultiFileAuthState, DisconnectReason, Browsers } from '@whiskeysockets/baileys';
import pino from 'pino';
import { Boom } from '@hapi/boom';
import { CONFIG } from './src/config.js';

async function runPairingPC() {
  const { state, saveCreds } = await useMultiFileAuthState('./sessions/pc');
  const cleanPhone = CONFIG.botPcNumber.replace(/[^0-9]/g, '');

  console.log('====================================================');
  console.log('       MODUL PAIRING KHUSUS BOT PC GAME             ');
  console.log(`📱 Nomor Target: ${cleanPhone}`);
  console.log('====================================================');

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: Browsers.ubuntu('Chrome'),
    syncFullHistory: false,
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);

  let pairingDone = false;

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Picu kode pairing saat socket siap
    if (!sock.authState.creds.registered && !pairingDone && (qr || update)) {
      pairingDone = true;
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(cleanPhone);
          console.log('\n==================================================');
          console.log(`🔑 KODE PAIRING BOT PC: \x1b[32m\x1b[1m${code}\x1b[0m`);
          console.log(`👉 Masukkan kode 8 digit di atas ke WhatsApp nomor:`);
          console.log(`   ${cleanPhone}`);
          console.log('   Setelan / Titik Tiga > Perangkat Tertaut');
          console.log('   > Tautkan Perangkat > Tautkan dengan nomor telepon saja');
          console.log('==================================================\n');
        } catch (err) {
          console.error('Gagal meminta kode pairing:', err.message);
          pairingDone = false;
        }
      }, 3000);
    }

    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error instanceof Boom)?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log(`Koneksi ditutup (${statusCode}). Reconnecting: ${shouldReconnect}`);
      if (shouldReconnect) {
        setTimeout(runPairingPC, 3000);
      }
    } else if (connection === 'open') {
      console.log('\n🎉 [Bot-PC] BERHASIL TERHUBUNG & SESI TERSIMPAN!');
      console.log('👉 Tekan CTRL + C, lalu jalankan kembali bot utama: node index.js');
      process.exit(0);
    }
  });
}

runPairingPC().catch(console.error);
