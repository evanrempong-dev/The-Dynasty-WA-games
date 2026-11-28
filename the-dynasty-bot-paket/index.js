// FILTER_LIBSIGNAL
const _origLog = console.log;
const _origInfo = console.info;
const _isSpam = (a) => a.some(x => typeof x === "string" && (x.includes("Closing session") || x.includes("SessionEntry") || x.includes("Removing old closed session") || x.includes("Opening session")));
console.log = (...a) => { if (!_isSpam(a)) _origLog(...a); };
console.info = (...a) => { if (!_isSpam(a)) _origInfo(...a); };

import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';
import { handleGameMessage } from './src/handlers/gameHandler.js';
import { handleOpsMessage } from './src/handlers/opsHandler.js';

// ==========================================
// KONFIGURASI DUAL-ENGINE
// ==========================================
const NOMOR_BOT_PC = "ISI_NOMOR_BOT_PC";    // Bot Japri / Chatbot
const NOMOR_BOT_GRUP = "ISI_NOMOR_BOT_GRUP";  // Bot Khusus Grup Mabar

// Mematikan log spam bawaan Baileys
const logger = pino({ level: 'silent' });

// ==========================================
// 1. MESIN BOT PC (PRIVATE CHAT)
// ==========================================
async function startBotPC() {
    const { state, saveCreds } = await useMultiFileAuthState('session_pc');
    const { version } = await fetchLatestBaileysVersion();

    const sockPC = makeWASocket({
        version,
        logger,
        printQRInTerminal: false, // QR Dimatikan
        auth: state,
        browser: ["Ubuntu", "Chrome", "20.0.04"]
    });

    // Request Pairing Code Bot PC
    if (!sockPC.authState.creds.registered) {
        setTimeout(async () => {
            try {
                let code = await sockPC.requestPairingCode(NOMOR_BOT_PC);
                code = code?.match(/.{1,4}/g)?.join("-") || code;
                console.log(`\n======================================`);
                console.log(`🔑 KODE PAIRING [BOT PC]: ${code}`);
                console.log(`======================================\n`);
            } catch (err) {
                console.log("[Bot PC] Gagal meminta kode:", err.message);
            }
        }, 3000);
    }

    sockPC.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const reason = lastDisconnect?.error?.output?.statusCode;
            if (reason !== DisconnectReason.loggedOut) {
                console.log('[Bot PC] Terputus, menyambung ulang...');
                startBotPC();
            } else {
                console.log('[Bot PC] Logged out. Hapus folder session_pc untuk mereset.');
            }
        } else if (connection === 'open') {
            console.log('✅ [Bot PC] Berhasil terhubung ke WhatsApp!');
        }
    });

    sockPC.ev.on('creds.update', saveCreds);

    sockPC.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg || !msg.message || msg.key.fromMe) return;
        
        // Lempar pesan ke GameHandler (Fokus fitur Personal/PC/Chatbot)
        await handleGameMessage(sockPC, msg);
    });
}

// ==========================================
// 2. MESIN BOT GRUP (OPS & MABAR)
// ==========================================
async function startBotGrup() {
    const { state, saveCreds } = await useMultiFileAuthState('session_grup');
    const { version } = await fetchLatestBaileysVersion();

    const sockGrup = makeWASocket({
        version,
        logger,
        printQRInTerminal: false, // QR Dimatikan
        auth: state,
        browser: ["Ubuntu", "Chrome", "20.0.04"]
    });

    // Request Pairing Code Bot Grup
    if (!sockGrup.authState.creds.registered) {
        setTimeout(async () => {
            try {
                let code = await sockGrup.requestPairingCode(NOMOR_BOT_GRUP);
                code = code?.match(/.{1,4}/g)?.join("-") || code;
                console.log(`\n======================================`);
                console.log(`⚔️ KODE PAIRING [BOT GRUP]: ${code}`);
                console.log(`======================================\n`);
            } catch (err) {
                console.log("[Bot Grup] Gagal meminta kode:", err.message);
            }
        }, 6000); // Delay 6 detik agar log pairingnya tidak menumpuk dengan Bot PC
    }

    sockGrup.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const reason = lastDisconnect?.error?.output?.statusCode;
            if (reason !== DisconnectReason.loggedOut) {
                console.log('[Bot Grup] Terputus, menyambung ulang...');
                startBotGrup();
            } else {
                console.log('[Bot Grup] Logged out. Hapus folder session_grup untuk mereset.');
            }
        } else if (connection === 'open') {
            console.log('✅ [Bot Grup] Berhasil terhubung ke WhatsApp!');
        }
    });

    sockGrup.ev.on('creds.update', saveCreds);

    sockGrup.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg || !msg.message || msg.key.fromMe) return;

        // Lempar pesan ke OpsHandler (Fokus fitur Dungeon, Event, Market, Minigame)
        await handleOpsMessage(sockGrup, msg);
    });
}

// ==========================================
// 3. JALANKAN KEDUA MESIN PARALEL
// ==========================================
console.log("🚀 Menyalakan Mesin Bot PC dan Bot Grup secara bersamaan...");
startBotPC();
startBotGrup();
