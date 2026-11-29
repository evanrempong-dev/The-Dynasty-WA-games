import pkg, { useMultiFileAuthState, DisconnectReason, Browsers, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';
import { CONFIG } from './src/config.js';

const makeWASocket = typeof pkg === 'function' ? pkg : pkg.default;

async function runPairingPC() {
  const { state, saveCreds } = await useMultiFileAuthState('./sessions/pc');
  const { version } = await fetchLatestBaileysVersion();
  const cleanPhone = String(CONFIG.botPcNumber || '').replace(/[^0-9]/g, '');

  console.log('====================================================');
  console.log('       MODUL PAIRING KHUSUS BOT PC GAME             ');
  console.log(`📱 Nomor Target: ${cleanPhone}`);
  console.log('====================================================');

  if (!cleanPhone) {
    console.error('❌ CONFIG.botPcNumber kosong! Cek src/config.js');
    return;
  }

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: Browsers.ubuntu('Chrome'),
    syncFullHistory: false,
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);

  let pairingRequested = false;

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (!sock.authState.creds.registered && !pairingRequested && (qr || connection === 'connecting')) {
      pairingRequested = true;
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(cleanPhone);
          console.log('\n==================================================');
          console.log(`🔑 KODE PAIRING BOT PC: \x1b[32m\x1b[1m${code}\x1b[0m`);
          console.log(`👉 Segera masukkan kode 8 digit di atas ke WA: ${cleanPhone}`);
          console.log('   Perangkat Tertaut > Tautkan Perangkat > Tautkan dengan nomor telepon saja');
          console.log('==================================================\n');
        } catch (err) {
          console.error('Gagal meminta kode pairing:', err?.message || err);
        }
      }, 5000);
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      console.log(`Koneksi ditutup (${statusCode}).`);

      if (statusCode === DisconnectReason.loggedOut || statusCode === 401) {
        console.log('⚠️ Sesi 401/logged out. Hapus ./sessions/pc lalu coba lagi.');
        process.exit(1);
      } else if (statusCode === 405 || statusCode === 428) {
        console.log(`⚠️ Ditolak/terputus (${statusCode}). Tunggu sebentar lalu jalankan ulang: rm -rf ./sessions/pc && node pair-pc.js`);
        process.exit(1);
      } else {
        setTimeout(runPairingPC, 5000);
      }
    } else if (connection === 'open') {
      console.log('\n🎉 [Bot-PC] BERHASIL TERHUBUNG & SESI TERSIMPAN!');
      console.log('👉 Tekan CTRL + C, lalu jalankan kembali bot utama: node index.js');
      process.exit(0);
    }
  });
}

runPairingPC().catch(console.error);
