# LAPORAN UJI LOKAL HANDLER — the-dynasty-bot

Tanggal: 28 Nov 2026 (WIB). Lingkup: uji lokal terbatas handler asli dengan data sintetis + mock socket. TANPA upload/deploy/koneksi akun/server manapun.

## 1. Yang diuji
- Handler ASLI tanpa perubahan: `src/handlers/gameHandler.js` (md5 d1450ff4…55c4), `src/handlers/opsHandler.js` (md5 172806d6…7bdc), `src/database/db.js` (md5 23288a7b…6782) — identik byte-demi-byte dengan arsip sumber.
- Basis data: file SQLite KOSONG baru yang skemanya dibuat otomatis oleh auto-patcher handler itu sendiri. DB pemain asli TIDAK disentuh (tetap di arsip).
- Node v22.23.5, modul bawaan `node:sqlite` — tanpa npm install.
- Pesan sintetis: JID grup `web-lobby@g.us` (didaftarkan sebagai role `community` di DB uji sebagai setup tes), pemain `web-testerlokal1@s.whatsapp.net`; mock `sock` hanya menangkap `sendMessage` (satu-satunya metode sock yang dipakai handler).

## 2. Hasil batch 1 (alur inti, 19 kasus): 18 REPLY, 1 SILENT, 0 EXCEPTION

| Perintah | Hasil | Bukti (potongan balasan) |
|---|---|---|
| daftar Tester Lokal | LULUS | "PENDAFTARAN WARGA BERHASIL! … CP 500, Emas 5.000" (persis modal awal desain) |
| menu | LULUS | Menu V18 terkirim (didahului siaran refresh 12 kontrak dagang dari background job) |
| profil (sebelum join) | LULUS | Penolakan sopan: "belum bergabung ke kerajaan … ketik join" |
| join shu | LULUS | "resmi menjadi warga Shu Han" |
| profil (setelah join) | LULUS | Kartu identitas lengkap: kerajaan, profesi, alam kultivasi |
| absen | LULUS | Streak hari ke-1, hadiah +5.000 koin, +300 Qi, +5 Soul |
| kultivasi | LULUS | Mulai AFK meditasi |
| dailymisi | LULUS | Papan misi harian (2026-11-28) |
| tani (saat AFK kultivasi) | LULUS | Guard benar: "sedang AFK KULTIVASI" |
| gudang | LULUS | Gudang kosong (sesuai DB sintetis) |
| market | LULUS | Etalase pasar NPC kosong (sesuai DB sintetis) |
| kas | LULUS | Kas negara Shu: 0 koin, 0 obligasi |
| misi | LULUS | Misi negara level 1, target 250x Kayu Jati |
| hero | LULUS-dgn-catatan | "Belum ada Pahlawan" — tabel referensi master_heroes kosong di DB sintetis |
| tower | LULUS | Menara lantai 1, papan peringkat |
| bot quest list | LULUS | Papan misi tavern (opsHandler) |
| bot bar | LULUS | Menu kedai minum (opsHandler) |
| bot ekspor kayu 1 100 | LULUS | Gagal sopan: "Stok [KAYU] … tidak cukup" (perilaku benar tanpa stok) |
| asdfgh (tak dikenal) | SILENT | Perintah tak dikenal diabaikan tanpa balasan (tidak ada pesan "unknown command") |

## 3. Hasil batch 2 (guard & perilaku samping, 12 kasus): 11 REPLY, 1 SILENT, 0 EXCEPTION

- `daftar` ulang: guard duplikat bekerja ("KTP warga Anda sudah aktif").
- `join wei` setelah Shu: ditolak dengan jalur resmi "khianati wei". Benar.
- `kultivasi` klaim terlalu cepat: "Minimal meditasi 1 menit". Cooldown bekerja.
- `tani`/`mancing` saat AFK lain: ditolak. AFK eksklusif bekerja.
- `peta` / `kontrak`: peta 12 negara + kontrak ekspor tampil.
- `bot dungeon hit` tanpa party: "Anda tidak sedang dalam pertempuran Boss". Gagal sopan.
- `bot party create`: party dungeon terbuka, bos HP 493.170, undangan join tampil.
- Pesan `fromMe: true`: handler TETAP memproses (mock saya melewati entry point). BUKAN bug produksi: entry point `index.js:71` dan `index.js:127` memfilter `msg.key.fromMe` sebelum memanggil handler. Adapter apapun WAJIB menjaga filter ini.
- Pesan JID non-grup (`@s.whatsapp.net`): diabaikan (SILENT) — gate khusus-grup bekerja.

## 4. Temuan arsitektur (diverifikasi dari index.js)
- `index.js` menjalankan DUA socket paralel: "Bot PC" → semua pesan ke `handleGameMessage` (index.js:69-74); "Bot Grup" → semua pesan ke `handleOpsMessage` (index.js:126-131). Keduanya memfilter `fromMe` di tingkat socket.
- `opsHandler` menyaring sendiri: hanya teks diawali `bot` yang diproses.
- Hanya `sock.sendMessage` yang dipakai di seluruh handler — permukaan integrasi minimal.

## 5. Batas pengujian (ujian lulus lokal ≠ verifikasi runtime penuh)
- Belum diuji: konektivitas WhatsApp nyata, pairing, dan semua 64 perintah.
- Tabel referensi (master_heroes, resep, peta harga) kosong di DB sintetis → gacha/konten hero belum teruji dengan data nyata.
- Event acak/background job hanya teramati sebagian (refresh kontrak).
- Perilaku multi-pemain konkuren, race condition DB, dan beban belum diuji.
- Tidak ada pernyataan bahwa bot siap jalan produksi; yang terbukti: handler asli menjawab perintah inti secara benar di lingkungan lokal terkontrol.

## 6. Artefak
- Rig uji tersimpan di `folder paket` (engine/ asli + `uji-handler-1.mjs`, `uji-handler-2.mjs) — dapat dipakai ulang untuk dev lanjutan.
- Arsip asli & DB pemain tidak tersentuh. Tidak ada proses latar yang ditinggalkan. Tidak ada tulisan eksternal apapun.

Catatan: uji-handler-2.mjs dalam paket menggabungkan dua kasus kultivasi menjadi satu, jadi 11 kasus (hasil yang diharapkan: 10 REPLY, 1 SILENT); laporan di atas mencatat uji asli 12 kasus.

## 7. Uji ulang setelah sanitasi PIN (28 Nov 2026, paket kirim)
- Sebab: PIN admin asli di kode tidak boleh diteruskan; diganti pembacaan dari environment `DYNASTY_ADMIN_PIN`, fail closed bila kosong; gema PIN di teks balasan grup diganti `[PIN_ADMIN]`.
- uji-handler-1: 18 REPLY, 1 SILENT, 0 EXCEPTION dari 19 kasus (tidak berubah).
- uji-handler-2: 11 kasus berjalan normal.
- uji-handler-3 (baru, gerbang admin): tanpa PIN — 5/5 cek lulus (setgrup ditolak, tidak ada PIN tergema, admin abuse nonaktif, setboss ditolak, role grup utuh). Dengan PIN env — 5/5 cek lulus (setgrup berhasil, PIN salah ditolak, admin abuse menyala/berhenti, broadcast tidak menggema PIN).
