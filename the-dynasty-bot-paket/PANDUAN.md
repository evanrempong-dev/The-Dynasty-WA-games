# THE DYNASTY BOT — Paket Kode & Panduan Uji

Paket ini berisi kode sumber bot The Dynasty (dari folder `the-dynasty-bot`) ditambah skrip uji lokal. Disiapkan 28 Nov 2026.

## 1. Isi paket

| Berkas | Asal | Keterangan |
|---|---|---|
| `index.js` | asli, direduksi | Entry point: 2 socket (Bot PC → gameHandler, Bot Grup → opsHandler). Nomor bot dikosongkan. |
| `src/handlers/gameHandler.js` | asli, 1 titik disanitasi | Seluruh logika game; HANYA bagian PIN admin yang diubah (md5 23923424…ca94). Lihat bagian 5. |
| `src/handlers/opsHandler.js` | asli 100% | Perintah grup berawalan "bot" (md5 172806d6…7bdc) |
| `src/handlers/opsHandlerV2.js` | asli | Belum dipakai index.js (tidak ter-wire) |
| `src/scheduler.js` | asli | Belum dipakai index.js (tidak ter-wire) |
| `src/config.js` | asli, direduksi | Nomor bot/owner dikosongkan |
| `src/database/db.js` | asli 100% | Koneksi SQLite lokal via node:sqlite (md5 23288a7b…6782) |
| `migrasi.js` | asli, direduksi | Auto-backup ke Supabase tiap 3 jam. URL + service key dikosongkan. JANGAN dijalankan sebelum dipahami — skrip ini mengunggah data pemain ke cloud. |
| `fix-db.js`, `fix-nulls.js`, `patch-db.js`, `patch-db2.js`, `migrate-v2.js` | asli | Utilitas perbaikan DB |
| `seed-heroes.js` | asli | Pengisi data referensi hero |
| `pair-pc.js` | asli | Alat pairing nomor Bot PC |
| `package.json`, `package-lock.json` | asli | Dependensi |
| `uji-handler-1.mjs`, `uji-handler-2.mjs`, `uji-handler-3.mjs` | TAMBAHAN (bukan dari arsip) | Skrip uji lokal, lihat bagian 3 |
| `UJI-HANDLER-LOKAL.md` | TAMBAHAN | Laporan hasil uji 28 Nov 2026 |

## 2. Yang TIDAK disertakan (sengaja)
- Folder sesi WhatsApp (`session_pc`, `session_grup`, dll.) — kredensial login.
- `dynasty_shared.db` beserta `-wal`/`-shm` — data pemain asli.
- `database.db` (kosong), folder `backups/` (kosong), file `=` (kosong).
- `indek` — duplikat versi lama dari `index.js`.
- Semua nomor telepon dan kredensial Supabase (diganti placeholder `ISI_...`).

## 3. Cara menjalankan uji lokal (tanpa WhatsApp, tanpa npm install)
Butuh Node.js v22 atau lebih baru (uji memakai modul bawaan `node:sqlite`).

```bash
cd the-dynasty-bot-paket     # folder paket ini
node uji-handler-1.mjs       # uji alur inti: 19 kasus
node uji-handler-2.mjs       # uji guard: 11 kasus (jalankan setelah uji-1)
node uji-handler-3.mjs       # uji gerbang admin: mode fail-closed (tanpa PIN)
DYNASTY_ADMIN_PIN=pinpilihanmu node uji-handler-3.mjs   # mode PIN terpasang
```

- Uji membuat `dynasty_shared.db` BARU yang kosong di folder itu (skema dibuat otomatis oleh handler). Bukan data pemain asli.
- Ada pengaman: kalau `dynasty_shared.db` di folder itu sudah berisi data pemain, uji menolak jalan. Tetap dianjurkan menjalankan uji di salinan folder yang bersih.
- Hasil yang diharapkan: lihat `UJI-HANDLER-LOKAL.md`. Ringkasnya 29 dari 31 kasus membalas dengan benar, 2 diam sesuai desain, 0 error; uji-3: 10 dari 10 cek gerbang admin lulus di kedua mode.

## 4. Cara menjalankan bot aslinya (belum diuji di sini)
Ini hanya ringkasan dari membaca kode, BUKAN prosedur yang sudah diverifikasi jalan:
1. `npm install` (memakai `@whiskeysockets/baileys` versi rc — versi pra-rilis, bisa jadi sumber masalah).
2. Isi `ISI_NOMOR_BOT_PC` dan `ISI_NOMOR_BOT_GRUP` di `index.js` (dua nomor WhatsApp berbeda), dan nomor di `src/config.js`.
3. Isi PIN admin lewat environment sebelum menjalankan: `DYNASTY_ADMIN_PIN=pin_rahasia_pilihanmu node index.js`. Tanpa ini semua perintah admin nonaktif.
4. `node index.js` — program mencetak kode pairing di terminal untuk dimasukkan ke WhatsApp nomor bot.
5. Bot Grup baru merespons perintah berawalan `bot ` di grup; Bot PC menangani perintah game.
6. `migrasi.js` TIDAK perlu dijalankan untuk bot berfungsi; itu skrip backup cloud terpisah.

## 5. Batas yang jujur
- Uji lokal membuktikan handler asli merespons perintah inti dengan benar di lingkungan terkontrol. Ini BUKAN verifikasi runtime penuh.
- Belum diverifikasi: koneksi WhatsApp nyata/pairing, seluruh 64 perintah, konten hero/gacha dengan data referensi lengkap, banyak pemain bersamaan, event terjadwal.
- `opsHandlerV2.js` dan `scheduler.js` ada di kode tapi tidak dipanggil `index.js`.
- SANITASI PIN: kode asli menulis PIN admin langsung di `gameHandler.js` dan bahkan MENGEMAKAN PIN itu ke grup lewat pesan bantuan format (cacat keamanan asli). Di paket ini PIN dihapus; perintah admin membaca environment `DYNASTY_ADMIN_PIN` dan mati total (fail closed) jika kosong; semua gema PIN di teks balasan diganti placeholder `[PIN_ADMIN]`. Ini satu-satunya perubahan pada handler.
- Handler memproses pesan `fromMe`; penyaringan ada di `index.js` (baris 71 & 127). Adapter/bot baru wajib menjaga filter itu.
