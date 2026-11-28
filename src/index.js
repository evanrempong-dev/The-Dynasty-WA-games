import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } from "@whiskeysockets/baileys";
import pino from "pino";
import readline from "readline";
import { getProfileText, handleCultivate, handleBreakthrough, getAlchemyMenu, handleCraftPill, handleUsePill, getTowerInfo, handleClimbTower, handleDuel, getLeaderboardText } from "./gameEngine.js";
import { playAnimation } from "./utils/animator.js";

const ask = (q) => new Promise((res) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question(q, (ans) => { rl.close(); res(ans); });
});

const CMDS = new Set(["menu","status","profil","kultivasi","meditasi","terobos","alkimia","racik","pakai","tower","panjat","duel","top"]);

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
  const { version } = await fetchLatestBaileysVersion();
  const num = !state.creds.registered ? (await ask("\nMasukkan nomor WA (contoh 6281234567890): ")).replace(/[^0-9]/g, "") : null;
  let askedPairing = false;

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    browser: Browsers.macOS("Safari"),
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
    if (!state.creds.registered && num && !askedPairing && connection === "connecting") {
      askedPairing = true;
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(num);
          console.log(`\nKODE PAIRING WA: ${code?.match(/.{1,4}/g)?.join("-") || code}\n`);
        } catch (e) {
          askedPairing = false;
          console.log("Gagal ambil kode pairing:", e?.message || e);
        }
      }, 4000);
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) setTimeout(start, 3000);
    } else if (connection === "open") {
      console.log("Bot aktif! Ketik 'menu' atau 'kultivasi' di WA.");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    const msg = messages[0];
    if (!msg.message) return;
    const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || "").trim();
    if (!text || (msg.key.fromMe && text.includes("━"))) return;

    const [c0, a0] = text.toLowerCase().split(/\s+/);
    if (!CMDS.has(c0)) return;

    const chat = msg.key.remoteJid;
    const sender = msg.key.participant || msg.key.remoteJid;
    const name = msg.pushName || "Daoist";

    if (c0 === "menu") await sock.sendMessage(chat, { text: "🐉 *MENU*\nkultivasi | terobos | status | alkimia | racik <kode> | pakai <kode> | tower | panjat | duel @tag | top" }, { quoted: msg });
    else if (c0 === "status" || c0 === "profil") await sock.sendMessage(chat, { text: getProfileText(sender, name) }, { quoted: msg });
    else if (c0 === "kultivasi" || c0 === "meditasi") {
      const r = handleCultivate(sender, name);
      r.animated ? await playAnimation(sock, chat, msg, r.frames, 1150) : await sock.sendMessage(chat, { text: r.text }, { quoted: msg });
    } else if (c0 === "terobos") {
      const r = handleBreakthrough(sender, name);
      r.animated ? await playAnimation(sock, chat, msg, r.frames, 1300) : await sock.sendMessage(chat, { text: r.text }, { quoted: msg });
    } else if (c0 === "alkimia") await sock.sendMessage(chat, { text: getAlchemyMenu() }, { quoted: msg });
    else if (c0 === "racik") await sock.sendMessage(chat, { text: handleCraftPill(sender, name, a0) }, { quoted: msg });
    else if (c0 === "pakai") await sock.sendMessage(chat, { text: handleUsePill(sender, name, a0) }, { quoted: msg });
    else if (c0 === "tower") await sock.sendMessage(chat, { text: getTowerInfo(sender, name) }, { quoted: msg });
    else if (c0 === "panjat") {
      const r = handleClimbTower(sender, name);
      r.animated ? await playAnimation(sock, chat, msg, r.frames, 1200) : await sock.sendMessage(chat, { text: r.text }, { quoted: msg });
    } else if (c0 === "duel") {
      const target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
      const r = handleDuel(sender, name, target);
      r.animated ? await playAnimation(sock, chat, msg, r.frames, 1200) : await sock.sendMessage(chat, { text: r.text }, { quoted: msg });
    } else if (c0 === "top") await sock.sendMessage(chat, { text: getLeaderboardText() }, { quoted: msg });
  });
}

start();
