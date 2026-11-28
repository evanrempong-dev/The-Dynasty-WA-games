import { execSync } from 'child_process';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://PROJECT_KAMU.supabase.co'; // URL dikosongkan di paket ini
// PASTIKAN MENGGUNAKAN SECRET KEY ANDA DI BAWAH INI:
const SUPABASE_KEY = 'ISI_SERVICE_ROLE_KEY_KAMU'; // kredensial dikosongkan di paket ini 
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const dbPath = './dynasty_shared.db';

console.log(`\n📂 Target Database: ${dbPath} (Harta Karun 900KB)`);

async function migrateTable(tableName) {
    console.log(`⏳ Menyedot tabel: ${tableName}...`);
    try {
        // PIPA DIPERBESAR JADI 50MB AGAR TIDAK TERSEDAK 5000+ DATA
        const output = execSync(`sqlite3 ${dbPath} -json "SELECT * FROM ${tableName}"`, { 
            encoding: 'utf-8',
            maxBuffer: 1024 * 1024 * 50 
        });
        
        if (!output || output.trim() === '') {
            console.log(`➖ Tabel ${tableName} kosong.\n`);
            return;
        }

        const rows = JSON.parse(output);
        if (rows.length === 0) {
            console.log(`➖ Tabel ${tableName} masih kosong.\n`);
            return;
        }
        
        const { error } = await supabase.from(tableName).upsert(rows);
        
        if (error) {
            console.error(`❌ Gagal mengunggah ${tableName}:`, error.message, '\n');
        } else {
            console.log(`✅ Berhasil menerbangkan ${rows.length} baris data ke tabel ${tableName}!\n`);
        }
    } catch (err) {
        console.log(`⚠️ Gagal menyedot ${tableName}. Error: ${err.message}\n`);
    }
}

async function runMigration() {
    const tables = [
        'players', 'player_heroes', 'inventory', 'hero_fragments',
        'player_concubines', 'team_presets', 'guilds', 'marketplace',
        'loans', 'dungeon_parties', 'system_groups'
    ];
    
    console.log("🚀 MEMULAI PROSES MIGRASI DATA KE SUPABASE...");
    
    for (const table of tables) {
        await migrateTable(table);
    }
    
    console.log("🎉 BACKUP SELESAI! Menunggu jadwal berikutnya...");
}

// 1. Jalankan backup pertama kali saat dihidupkan
runMigration();

// 2. Buat jadwal Auto-Backup setiap 3 jam (10.800.000 milidetik)
setInterval(() => {
    console.log("\n🔄 WAKTUNYA AUTO-BACKUP! Mengamankan data ke awan...");
    runMigration();
}, 10800000);


