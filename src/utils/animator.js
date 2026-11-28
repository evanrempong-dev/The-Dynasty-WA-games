const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function playAnimation(sock, jid, quotedMsg, frames, delayMs = 1150) {
  if (!frames?.length) return;
  const sent = await sock.sendMessage(jid, { text: frames[0] }, { quoted: quotedMsg });
  const key = sent?.key;
  for (let i = 1; i < frames.length; i++) {
    await sleep(delayMs);
    try {
      if (key) await sock.sendMessage(jid, { text: frames[i], edit: key });
      else await sock.sendMessage(jid, { text: frames[i] });
    } catch {
      if (i === frames.length - 1) await sock.sendMessage(jid, { text: frames[i] }, { quoted: quotedMsg });
    }
  }
}

export function buildCultivationFrames(name, realm, gained, total, req) {
  const pct = Math.min(100, Math.floor((total / req) * 100));
  const filled = Math.floor(pct / 10);
  const bar = "▰".repeat(filled) + "▱".repeat(10 - filled);
  return [
    `🧘 *${name}* duduk bersila menyerap Qi...\n[▱▱▱▱▱▱▱▱▱▱] Membuka meridian...`,
    `🧘 *${name}* memutar Teknik Pernapasan Langit!\n[▰▰▰▰▰▱▱▱▱▱] Memurnikan Qi...`,
    `🔥 *Meditasi Selesai — ${name}*\n• Realm: *${realm}*\n• Dapat: *+${gained} Qi*\n• Qi: *${total}/${req}* [${bar}] ${pct}%`
  ];
}

export function buildBreakthroughFrames(name, curRealm, nextRealm, ok, lostQi, newQi) {
  return [
    `⚡ *Awan petir berkumpul!* *${name}* memicu *${curRealm.tribulation}*...`,
    `🌩️ *BOOM!! Petir kesengsaraan menyambar!* Dantian bergetar hebat...`,
    ok
      ? `🌟 *TEROBOSAN BERHASIL!*\n*${name}* naik ke realm *${nextRealm.name}*!\nSisa Qi: *${newQi}*`
      : `💥 *TEROBOSAN GAGAL (QI DEVIATION)!*\n*${name}* kehilangan *${lostQi} Qi*. Sisa Qi: *${newQi}*\nPakai pil: *racik foundation_pill* lalu *pakai foundation_pill*`
  ];
}

export function buildCombatFrames(title, header, rounds, summary) {
  const f = [`${title}\n${header}\n\n⚔️ *Pertarungan dimulai...*`];
  let log = "";
  for (const r of rounds.slice(0, 3)) {
    log += `\n${r}`;
    f.push(`${title}\n${header}${log}`);
  }
  f.push(`${title}\n${header}${log}\n\n${summary}`);
  return f;
}
