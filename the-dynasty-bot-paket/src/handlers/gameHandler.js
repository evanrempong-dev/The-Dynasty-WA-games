import { db } from '../database/db.js';

// ==========================================
// 1. AUTO-PATCHER & DYNAMIC SCHEMA V18 MEGA MASTERPIECE
// ==========================================
try {
  try { db.pragma('journal_mode = WAL'); db.pragma('busy_timeout = 5000'); } catch(e) {}

  const tables = [
    `CREATE TABLE IF NOT EXISTS players (jid TEXT PRIMARY KEY, name TEXT, combat_power INTEGER DEFAULT 500, gold INTEGER DEFAULT 5000, arena_tokens INTEGER DEFAULT 100, arena_points INTEGER DEFAULT 1000)`,
    `CREATE TABLE IF NOT EXISTS kingdom_members (jid TEXT PRIMARY KEY, kingdom TEXT, joined_at INTEGER DEFAULT 0, total_contrib_cp INTEGER DEFAULT 0, afk_activity TEXT DEFAULT NULL, afk_start_time INTEGER DEFAULT 0)`,
    `CREATE TABLE IF NOT EXISTS kingdom_treasury (kingdom TEXT PRIMARY KEY, koin INTEGER DEFAULT 0, ingot INTEGER DEFAULT 0, quest_level INTEGER DEFAULT 1, quest_progress INTEGER DEFAULT 0)`,
    `CREATE TABLE IF NOT EXISTS kingdom_inventory (kingdom TEXT, item_code TEXT, amount INTEGER DEFAULT 0, PRIMARY KEY (kingdom, item_code))`,
    `CREATE TABLE IF NOT EXISTS kingdom_museum (kingdom TEXT, relic_name TEXT, PRIMARY KEY (kingdom, relic_name))`,
    `CREATE TABLE IF NOT EXISTS kingdom_pets (kingdom TEXT PRIMARY KEY, pet_name TEXT, level INTEGER DEFAULT 1, exp INTEGER DEFAULT 0, charm INTEGER DEFAULT 0)`,
    `CREATE TABLE IF NOT EXISTS kingdom_buildings (kingdom TEXT, building_name TEXT, level INTEGER DEFAULT 1, PRIMARY KEY (kingdom, building_name))`,
    `CREATE TABLE IF NOT EXISTS npc_market (id INTEGER PRIMARY KEY AUTOINCREMENT, kingdom TEXT, seller_jid TEXT, item_code TEXT, amount INTEGER, price INTEGER, listed_at INTEGER)`,
    `CREATE TABLE IF NOT EXISTS faction_wars (id INTEGER PRIMARY KEY AUTOINCREMENT, target_area TEXT, start_time INTEGER, status TEXT DEFAULT 'ACTIVE', wei_cp INTEGER DEFAULT 0, shu_cp INTEGER DEFAULT 0, wu_cp INTEGER DEFAULT 0, participants TEXT DEFAULT '[]')`,
    `CREATE TABLE IF NOT EXISTS raid_events (id INTEGER PRIMARY KEY AUTOINCREMENT, boss_name TEXT, location_name TEXT, reward_relic TEXT, start_time INTEGER, status TEXT DEFAULT 'ACTIVE', wei_cp INTEGER DEFAULT 0, shu_cp INTEGER DEFAULT 0, wu_cp INTEGER DEFAULT 0, boss_hp INTEGER DEFAULT 5000000, participants TEXT DEFAULT '[]')`,
    `CREATE TABLE IF NOT EXISTS world_events (id INTEGER PRIMARY KEY AUTOINCREMENT, event_type TEXT, item_code TEXT, spawn_time INTEGER, claim_count INTEGER DEFAULT 0, claimed_by TEXT DEFAULT NULL, claimers TEXT DEFAULT '[]')`,
    `CREATE TABLE IF NOT EXISTS kingdom_heroes (id INTEGER PRIMARY KEY AUTOINCREMENT, kingdom TEXT, hero_name TEXT, faction TEXT, stars INTEGER, level INTEGER, power INTEGER, hp INTEGER, UNIQUE(kingdom, hero_name))`,
    `CREATE TABLE IF NOT EXISTS crafting_recipes (item1 TEXT, item2 TEXT, result_item TEXT, PRIMARY KEY (item1, item2))`,
    `CREATE TABLE IF NOT EXISTS cooking_recipes (item1 TEXT, item2 TEXT, result_item TEXT, PRIMARY KEY (item1, item2))`,
    `CREATE TABLE IF NOT EXISTS system_groups (jid TEXT PRIMARY KEY, role TEXT)`,
    `CREATE TABLE IF NOT EXISTS system_state (key TEXT PRIMARY KEY, val_text TEXT, val_num INTEGER DEFAULT 0)`,
    `CREATE TABLE IF NOT EXISTS merchant_stock (id INTEGER PRIMARY KEY AUTOINCREMENT, item_code TEXT, stock INTEGER, price INTEGER)`,
    `CREATE TABLE IF NOT EXISTS weekly_events (event_type TEXT, period_key TEXT, jid TEXT, kingdom TEXT, score INTEGER DEFAULT 0, PRIMARY KEY (event_type, period_key, jid))`,
    `CREATE TABLE IF NOT EXISTS daily_missions (jid TEXT, date_key TEXT, m1_type TEXT, m1_prog INTEGER DEFAULT 0, m1_target INTEGER DEFAULT 3, m2_type TEXT, m2_prog INTEGER DEFAULT 0, m2_target INTEGER DEFAULT 1, m3_type TEXT, m3_prog INTEGER DEFAULT 0, m3_target INTEGER DEFAULT 10000, claimed INTEGER DEFAULT 0, PRIMARY KEY (jid, date_key))`,
    `CREATE TABLE IF NOT EXISTS black_market_auctions (id INTEGER PRIMARY KEY AUTOINCREMENT, item_code TEXT, item_name TEXT, item_type TEXT, current_bid INTEGER, highest_bidder TEXT, highest_kingdom TEXT, end_time INTEGER, status TEXT DEFAULT 'ACTIVE')`,
    `CREATE TABLE IF NOT EXISTS espionage_agents (jid TEXT PRIMARY KEY, true_kingdom TEXT, target_kingdom TEXT, intel_stolen INTEGER DEFAULT 0, hired_at INTEGER)`,
    `CREATE TABLE IF NOT EXISTS active_trials (group_jid TEXT PRIMARY KEY, suspect_jid TEXT, accuser_jid TEXT, votes_yes TEXT DEFAULT '[]', votes_no TEXT DEFAULT '[]', end_time INTEGER)`,
    `CREATE TABLE IF NOT EXISTS world_cataclysms (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, req_cp INTEGER, cur_cp INTEGER DEFAULT 0, req_items INTEGER, cur_items INTEGER DEFAULT 0, end_time INTEGER, status TEXT DEFAULT 'ACTIVE')`,
    `CREATE TABLE IF NOT EXISTS sentient_weapons (owner_jid TEXT PRIMARY KEY, weapon_name TEXT, personality TEXT, level INTEGER DEFAULT 1, blood_exp INTEGER DEFAULT 0, last_battle INTEGER, loyalty INTEGER DEFAULT 100, overcharge_lvl INTEGER DEFAULT 0)`,
    `CREATE TABLE IF NOT EXISTS foreign_contracts (id INTEGER PRIMARY KEY AUTOINCREMENT, nation_code TEXT, nation_name TEXT, item_code TEXT, req_amount INTEGER, reward_koin INTEGER, expires_at INTEGER, status TEXT DEFAULT 'OPEN')`,
    `CREATE TABLE IF NOT EXISTS maritime_voyages (id INTEGER PRIMARY KEY AUTOINCREMENT, kingdom TEXT, contract_id INTEGER, nation_name TEXT, item_code TEXT, amount INTEGER, reward_koin INTEGER, depart_time INTEGER, arrive_time INTEGER, pirate_status TEXT DEFAULT 'SAFE', pirate_cp_req INTEGER DEFAULT 0, pirate_cp_cur INTEGER DEFAULT 0, status TEXT DEFAULT 'SAILING')`,
    `CREATE TABLE IF NOT EXISTS foreign_invasions (id INTEGER PRIMARY KEY AUTOINCREMENT, nation_name TEXT, target_kingdom TEXT, req_cp INTEGER, cur_cp INTEGER DEFAULT 0, participants TEXT DEFAULT '[]', end_time INTEGER, status TEXT DEFAULT 'ACTIVE')`,
    `CREATE TABLE IF NOT EXISTS market_daily_stats (date_key TEXT, item_code TEXT, sold_amount INTEGER DEFAULT 0, highest_unit_price INTEGER DEFAULT 0, total_revenue INTEGER DEFAULT 0, PRIMARY KEY (date_key, item_code))`,
    // TABEL BARU V18: PERJAMUAN KEKAISARAN & LOMBA MANCING MANIA
    `CREATE TABLE IF NOT EXISTS active_banquets (kingdom TEXT PRIMARY KEY, host_name TEXT, end_time INTEGER, participants TEXT DEFAULT '[]')`,
    `CREATE TABLE IF NOT EXISTS fishing_frenzy (id INTEGER PRIMARY KEY AUTOINCREMENT, fish_name TEXT, reward_gold INTEGER, reward_soul INTEGER, end_time INTEGER, winner_name TEXT DEFAULT NULL, status TEXT DEFAULT 'ACTIVE')`
  ];
  tables.forEach(q => db.prepare(q).run());

  const newCols = [
    ['players', 'combat_power', "INTEGER DEFAULT 500"], ['players', 'gold', "INTEGER DEFAULT 5000"],
    ['players', 'arena_tokens', "INTEGER DEFAULT 100"], ['players', 'arena_points', "INTEGER DEFAULT 1000"],
    ['players', 'cultivation_realm', "INTEGER DEFAULT 1"], ['players', 'cultivation_qi', "INTEGER DEFAULT 0"],
    ['players', 'job_class', "TEXT DEFAULT 'Rakyat'"], ['players', 'prison_status', "TEXT DEFAULT NULL"],
    ['players', 'msg_count', "INTEGER DEFAULT 0"], ['players', 'last_msg_reset', "INTEGER DEFAULT 0"],
    ['players', 'suspended_until', "INTEGER DEFAULT 0"], ['players', 'soul_points', "INTEGER DEFAULT 0"],
    ['players', 'tower_floor', "INTEGER DEFAULT 1"], ['players', 'chef_title', "TEXT DEFAULT NULL"],
    ['players', 'streak_days', "INTEGER DEFAULT 0"], ['players', 'last_absen_date', "TEXT DEFAULT ''"],
    ['players', 'assassin_debuff_until', "INTEGER DEFAULT 0"], ['players', 'duel_wins', "INTEGER DEFAULT 0"],
    ['players', 'cook_total', "INTEGER DEFAULT 0"], ['players', 'last_betray_time', "INTEGER DEFAULT 0"],
    ['players', 'banquet_buff_until', "INTEGER DEFAULT 0"],
    ['kingdom_members', 'afk_activity', "TEXT DEFAULT NULL"], ['kingdom_members', 'afk_start_time', "INTEGER DEFAULT 0"],
    ['kingdom_members', 'joined_at', "INTEGER DEFAULT 0"], ['kingdom_members', 'total_contrib_cp', "INTEGER DEFAULT 0"],
    ['kingdom_treasury', 'quest_level', "INTEGER DEFAULT 1"], ['kingdom_treasury', 'quest_progress', "INTEGER DEFAULT 0"],
    ['kingdom_treasury', 'port_blocked_until', "INTEGER DEFAULT 0"], ['kingdom_treasury', 'royal_bonds', "INTEGER DEFAULT 0"],
    ['kingdom_pets', 'charm', "INTEGER DEFAULT 0"],
    ['faction_wars', 'target_area', 'TEXT'], ['faction_wars', 'start_time', 'INTEGER'], ['faction_wars', 'status', "TEXT DEFAULT 'ACTIVE'"],
    ['faction_wars', 'wei_cp', 'INTEGER DEFAULT 0'], ['faction_wars', 'shu_cp', 'INTEGER DEFAULT 0'], ['faction_wars', 'wu_cp', 'INTEGER DEFAULT 0'], ['faction_wars', 'participants', "TEXT DEFAULT '[]'"],
    ['raid_events', 'boss_name', 'TEXT'], ['raid_events', 'location_name', "TEXT DEFAULT 'Kawah Gunung Berapi'"], ['raid_events', 'reward_relic', "TEXT DEFAULT 'Pusaka_Kuno'"],
    ['raid_events', 'start_time', 'INTEGER'], ['raid_events', 'status', "TEXT DEFAULT 'ACTIVE'"],
    ['raid_events', 'wei_cp', 'INTEGER DEFAULT 0'], ['raid_events', 'shu_cp', 'INTEGER DEFAULT 0'], ['raid_events', 'wu_cp', 'INTEGER DEFAULT 0'], ['raid_events', 'boss_hp', 'INTEGER DEFAULT 5000000'], ['raid_events', 'participants', "TEXT DEFAULT '[]'"]
  ];
  newCols.forEach(([t, c, d]) => { try { db.prepare(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`).run(); } catch(e){} });

  ['wei', 'shu', 'wu'].forEach(k => {
    ['sumur', 'kompor', 'lumbung', 'tambang', 'lab', 'pelabuhan'].forEach(b => {
      try { db.prepare(`INSERT OR IGNORE INTO kingdom_buildings (kingdom, building_name, level) VALUES (?, ?, 1)`).run(k, b); } catch(e){}
    });
  });
  [['shu', 'Phoenix Merah (Zhu Que)'], ['wei', 'Harimau Putih (Bai Hu)'], ['wu', 'Naga Biru (Qing Long)']].forEach(([k, n]) => {
    try { db.prepare(`INSERT OR IGNORE INTO kingdom_pets (kingdom, pet_name) VALUES (?, ?)`).run(k, n); } catch(e){}
  });

  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('weather', 'sunny', ?)`).run(Date.now());
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('chef_maior', 'INACTIVE', 0)`).run();
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('merchant', 'INACTIVE', 0)`).run();
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('bursa_cat', 'tani', ?)`).run(Date.now());
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('admin_abuse', 'INACTIVE', 0)`).run();
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('daily_econ_date', '', 0)`).run();
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('contracts_refresh', 'ACTIVE', 0)`).run();
  // SKALA DEFAULT HP BOSS (BISA DIATUR ADMIN LEWAT SETBOSS)
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('boss_hp_raid', 'RAID', 10000000)`).run();
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('boss_hp_kiamat', 'KIAMAT', 25000000)`).run();
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('boss_hp_invasi', 'INVASI', 12000000)`).run();
  db.prepare(`INSERT OR IGNORE INTO system_state (key, val_text, val_num) VALUES ('pet_contest_winner', 'NONE', 0)`).run();
} catch(e) { console.log('Patcher Error V18:', e); }

// ==========================================
// 2. MASTER POOLS & 12 NEGARA ASING (600+ SDA)
// ==========================================
// [DISANITASI] PIN admin asli dihapus dari paket ini. Isi lewat environment
// variable DYNASTY_ADMIN_PIN sebelum menjalankan bot. Jika kosong, SEMUA
// perintah admin nonaktif (fail closed).
const ADMIN_PIN = process.env.DYNASTY_ADMIN_PIN || '';
const ADMIN_ENABLED = ADMIN_PIN.length > 0;

const CULTIVATION = [
  { level: 1, name: 'Pengumpulan Qi', maxQi: 1000, cp: 0, failChance: 0 },
  { level: 2, name: 'Pondasi Dasar', maxQi: 5000, cp: 5000, failChance: 0.1 },
  { level: 3, name: 'Pembentukan Inti', maxQi: 15000, cp: 15000, failChance: 0.2 },
  { level: 4, name: 'Jiwa Baru (Nascent)', maxQi: 50000, cp: 40000, failChance: 0.3 },
  { level: 5, name: 'Transformasi Jiwa', maxQi: 150000, cp: 100000, failChance: 0.4 },
  { level: 6, name: 'Pemisah Hampa', maxQi: 500000, cp: 250000, failChance: 0.5 },
  { level: 7, name: 'Bencana Langit', maxQi: 1500000, cp: 750000, failChance: 0.7 },
  { level: 8, name: 'Dewa Bumi', maxQi: 5000000, cp: 2000000, failChance: 0.8 },
  { level: 9, name: 'Kaisar Surgawi', maxQi: 99999999, cp: 5000000, failChance: 0.9 }
];

const KINGDOM_TRAITS = {
  shu: { name: 'Shu Han' },
  wei: { name: 'Cao Wei' },
  wu: { name: 'Eastern Wu' },
  community: { name: 'Community Center' },
  setting: { name: 'Ruang Kendali Admin (Setting)' }
};

// 12 NEGARA ASING DI PETA DUNIA V18
const WORLD_NATIONS = [
  { code: 'yamato', name: '🗾 Kekaisaran Yamato', specialty: 'Beras, Ikan Laut & Mutiara', mult: 1.0 },
  { code: 'goguryeo', name: '🏔️ Kerajaan Goguryeo', specialty: 'Besi, Batu & Kayu Konstruksi', mult: 1.1 },
  { code: 'nanyang', name: '⛵ Republik Maritim Nanyang', specialty: 'Rempah, Buah & Hasil Selam', mult: 1.0 },
  { code: 'kushan', name: '🐪 Kesultanan Kushan', specialty: 'Giok, Emas & Permata Tambang', mult: 1.2 },
  { code: 'xiongnu', name: '🐎 Konfederasi Stepa Xiongnu', specialty: 'Masakan Hangat & Gandum', mult: 1.3 },
  { code: 'champa', name: '🐘 Kerajaan Kuno Champa', specialty: 'Kayu Harum & Herbal Hutan', mult: 1.0 },
  { code: 'persia', name: '🕌 Kekaisaran Persia Sasaniyah', specialty: 'Perhiasan, Berlian & Karpet Sutra', mult: 1.4 },
  { code: 'joseon', name: '🎎 Dinasti Awal Semenanjung', specialty: 'Ginseng, Teh & Keramik Halus', mult: 1.15 },
  { code: 'khmer', name: '🛕 Kekaisaran Sungai Mekong', specialty: 'Padi Unggul, Ikan Air Tawar & Batu Candi', mult: 1.1 },
  { code: 'romawi', name: '🦅 Provinsi Timur Mediterania', specialty: 'Senjata Tempa, Rempah & Logam Mulia', mult: 1.5 },
  { code: 'nusantara', name: '🏝️ Kedatuan Maritim Nusantara', specialty: 'Cengkeh, Pala, Kayu Jati & Emas', mult: 1.25 },
  { code: 'tibet', name: '❄️ Kerajaan Atap Dunia Tubo', specialty: 'Sup Kultivasi, Teratai Salju & Batu Mana', mult: 1.35 }
];

// 24 VARIASI PERMINTAAN BARANG EKSPOR NEGARA ASING
const EXPORT_DEMAND_POOL = [
  { item: 'nasi_putih', baseReq: 80, rewardMult: 4.0 },
  { item: 'padi', baseReq: 200, rewardMult: 3.0 },
  { item: 'gandum', baseReq: 200, rewardMult: 3.0 },
  { item: 'ikan_salmon', baseReq: 100, rewardMult: 3.5 },
  { item: 'ikan_tuna', baseReq: 100, rewardMult: 3.5 },
  { item: 'udang_galah', baseReq: 180, rewardMult: 3.2 },
  { item: 'bijih_besi', baseReq: 140, rewardMult: 3.3 },
  { item: 'bijih_tembaga', baseReq: 140, rewardMult: 3.3 },
  { item: 'kayu_jati', baseReq: 180, rewardMult: 3.1 },
  { item: 'kayu_cendana', baseReq: 90, rewardMult: 3.8 },
  { item: 'kayu_gaharu', baseReq: 90, rewardMult: 3.8 },
  { item: 'emas_murni', baseReq: 45, rewardMult: 4.2 },
  { item: 'perak_murni', baseReq: 55, rewardMult: 4.0 },
  { item: 'giok_imperial', baseReq: 40, rewardMult: 4.5 },
  { item: 'berlian_putih', baseReq: 35, rewardMult: 4.6 },
  { item: 'mutiara_putih', baseReq: 90, rewardMult: 3.6 },
  { item: 'mutiara_hitam_tahiti', baseReq: 40, rewardMult: 4.4 },
  { item: 'ginseng', baseReq: 45, rewardMult: 4.2 },
  { item: 'teratai_salju', baseReq: 40, rewardMult: 4.3 },
  { item: 'cangkul_besi', baseReq: 60, rewardMult: 4.0 },
  { item: 'panci_baja', baseReq: 60, rewardMult: 4.0 },
  { item: 'sup_ginseng_qi', baseReq: 35, rewardMult: 4.8 },
  { item: 'teh_mint_hangat', baseReq: 50, rewardMult: 4.2 },
  { item: 'selai_tin', baseReq: 50, rewardMult: 4.2 }
];

const POOLS = {
  tani: {
    c: ('padi,jagung,gandum,kedelai,kacang_tanah,kacang_hijau,kacang_merah,singkong,ubi_jalar,kentang,wortel,lobak,bawang_merah,bawang_putih,' +
        'bawang_bombay,tomat,terong,cabai_merah,cabai_rawit,paprika,bayam,kangkung,sawi_hijau,sawi_putih,kubis,brokoli,kembang_kol,selada,' +
        'seledri,daun_bawang,serai,jahe,lengkuas,kunyit,kencur,temulawak,kapulaga,ketumbar,jinten,merica,pala,cengkeh,kayu_manis,kemiri,wijen,labu,pare,mentimun,oyong,buncis').split(','),
    u: ('apel,jeruk,mangga,pisang,pepaya,nanas,semangka,melon,durian,rambutan,duku,manggis,salak,kelengkeng,nangka,cempedak,sirsak,' +
        'jambu_air,jambu_biji,belimbing,kedondong,anggur,stroberi,blueberry,blackberry,raspberry,kiwi,pir,persik,plum,pohon_tin').split(','),
    r: 'ginseng,jamur_lingzhi,teratai_salju,bunga_krisan,bunga_mawar,bunga_melati,anggrek,bambu_kuning,daun_mint,daun_pandan,lidah_buaya,rumput_laut,pohon_zaitun,pohon_kurma,pohon_tin_emas'.split(','),
    l: 'persik_dewa,ginseng_seribu_tahun,teratai_surgawi,buah_pohon_kehidupan,daun_yggdrasil'.split(',')
  },
  mancing: {
    c: ('ikan_nila,ikan_mujair,ikan_lele,ikan_gabus,ikan_sepat,ikan_betok,ikan_wader,ikan_tawes,ikan_patin,ikan_bandeng,ikan_belanak,ikan_kembung,' +
        'ikan_tongkol,ikan_tenggiri,ikan_cakalang,ikan_teri,ikan_pari,ikan_kakap_merah,ikan_kakap_putih,ikan_kerapu,ikan_baronang,ikan_kuwe,ikan_bawal,' +
        'ikan_gurame,ikan_nilem,ikan_tombro,ikan_jelawat,ikan_belida,ikan_tapah,ikan_baung,ikan_lais,ikan_seluang,cumi_cumi,sotong,gurita_kecil,' +
        'udang_rebon,udang_windu,udang_vaname,udang_galah,kepiting_bakau,rajungan,kerang_hijau,kerang_dara,kerang_bambu,kerang_simping,tiram,siput_laut,teripang,ubur_ubur,bintang_laut').split(','),
    u: ('ikan_salmon,ikan_tuna,ikan_makarel,ikan_sarden,ikan_kod,ikan_hiu_kecil,ikan_pari_manta,belut_sawah,belut_laut,sidat,kepiting_raksasa,' +
        'lobster_hijau,lobster_merah,udang_mantis,kerang_mutiara,kuda_laut,ikan_badut,ikan_kakatua,ikan_buntal,ikan_terbang,ikan_pedang,ikan_layar,ikan_marlin,cumi_raksasa,gurita_cincin_biru,penyu_hijau,bulu_babi,terumbu_karang,rumput_laut_merah,spons_laut').split(','),
    r: 'hiu_putih,hiu_martil,paus_pembunuh,paus_biru,lumba_lumba,pari_elang,arwana_super_red,arwana_golden,koi_sanke,koi_showa,koi_kohaku,louhan_kamfa,pari_air_tawar,aligator_gar,arapaima_gigas'.split(','),
    l: 'naga_sungai_kuning,leviathan_kecil,kura_kura_dewa,kraken_muda,duyung_air_mata_mutiara'.split(',')
  },
  nambang: {
    c: ('batu_kali,batu_kapur,batu_bata,tanah_liat,tanah_merah,tanah_hitam,pasir_pantai,pasir_sungai,pasir_besi,pasir_kuarsa,kerikil,granit,marmer,' +
        'basal,batu_apung,obsidian_hitam,batu_bara,gambut,kayu_pinus,kayu_jati,kayu_mahoni,kayu_meranti,kayu_ulin,kayu_bambu,kayu_rotan,getah_karet,' +
        'getah_damar,getah_pinus,belerang,kapur_barus,garam_batu,tawas,kapur_sirih,tanah_liat_putih,kaolin,zeolit,bentonit,gips,asbes,mika,grafit,bedak,feldspar,kuarsa,silika,kalsit,dolomit,magnesit,bauksit,laterit').split(','),
    u: ('bijih_besi,bijih_tembaga,bijih_timah,bijih_seng,bijih_timbal,bijih_nikel,bijih_aluminium,bijih_krom,bijih_mangan,amethyst,citrine,jasper,' +
        'onyx,agate,carnelian,lapis_lazuli,malachite,turquoise,jade_nephrite,moonstone,sunstone,opal,obsidian_merah,obsidian_biru,batu_meteor_biasa,kristal_kuarsa,kristal_garam,kristal_belerang,kristal_es,kristal_api').split(','),
    r: 'emas_murni,perak_murni,platinum,paladium,titanium,giok_imperial,zamrud,safir,rubi,topaz,aquamarine,garnet,berlian_putih,berlian_hitam,batu_meteor_langka'.split(','),
    l: 'berlian_bintang,batu_mana_kuno,inti_bumi,kristal_naga,logam_mithril'.split(',')
  },
  lumber: {
    c: ('kayu_pinus,kayu_jati,kayu_mahoni,kayu_meranti,kayu_ulin,kayu_bambu,kayu_rotan,kayu_cemara,kayu_akasia,kayu_jati_belanda,kayu_sengon,kayu_jabon,' +
        'kayu_alba,kayu_randu,kayu_karet,kayu_gelam,kayu_bakau,kayu_rasamala,kayu_puspa,kayu_sungkai,kayu_nyatoh,kayu_ramin,kayu_kruing,kayu_kapur,' +
        'kayu_bangkirai,kayu_kempas,kayu_mato,kayu_merbau,kayu_kelapa,kayu_aren,kayu_lontar,kayu_nipah,kayu_sagu,kayu_waru,kayu_bayur,kayu_trembesi,' +
        'kayu_angsana,kayu_johar,kayu_lamtoro,kayu_kaliandra,ranting_kering,dahan_pohon,kulit_kayu_kasar,serbuk_gergaji,arang_kayu,abu_pembakaran,daun_jati_kering,daun_pinus,biji_ek,akar_serabut').split(','),
    u: ('kayu_ebony,kayu_cendana,kayu_gaharu,kayu_sonokeling,kayu_ulin_kalimantan,kayu_jati_emas,kayu_mahoni_merah,kayu_cemara_perak,kayu_maple,' +
        'kayu_oak_putih,kayu_oak_merah,kayu_walnut,kayu_cherry,kayu_birch,kayu_ash,kayu_beech,kayu_elm,kayu_hickory,kayu_sycamore,kayu_poplar,kayu_willow,kayu_cedar,kayu_sequoia,kayu_redwood,getah_damar_murni,getah_kemenyan,getah_kopal,rotan_manau,bambu_betung,bambu_hitam').split(','),
    r: 'kayu_besi_surgawi,kayu_naga_hijau,kayu_fosil_purba,kayu_pelangi_mistis,kayu_roh_hutan,kayu_darah_naga,kayu_petir_abadi,kayu_es_utara,kayu_api_neraka,kayu_bayangan_malam,kayu_cahaya_bulan,kayu_bintang_jatuh,akar_pohon_tua,getah_seribu_tahun,bambu_giok_hijau'.split(','),
    l: 'kayu_dunia_yggdrasil,batang_bambu_dewa,kayu_pohon_kehidupan,inti_hutan_larangan,dahan_phoenix_emas'.split(',')
  },
  diving: {
    c: ('kerang_putih,kerang_cokelat,kerang_kipas,kerang_bulu,kerang_pisau,siput_pantai,keong_macan,keong_tanduk,batu_karang_abu,batu_karang_putih,' +
        'pasir_putih_halus,pasir_hitam_laut,lumpur_samudra,rumput_laut_hijau,rumput_laut_cokelat,ganggang_laut,lumut_karang,bintang_laut_merah,bintang_laut_biru,' +
        'bulu_babi_hitam,teripang_pasir,ubur_ubur_bening,spons_kuning,spons_cokelat,kayu_apung,tali_kapal_putus,jaring_nelayan_robek,botol_kaca_tua,' +
        'kaleng_karatan,sepatu_bot_bekas,patahan_dayung,pelampung_gabus,kail_pancing_berkarat,timah_pemberat,uang_logam_kusam,pecahan_keramik,pecahan_kaca_hijau,tulang_ikan_besar,sisik_ikan_lepas,gigi_ikan_biasa,cangkang_kepiting,cangkang_udang,kulit_penyu_tua,batu_apung_laut,garam_laut_kasar,buih_samudra,air_laut_pekat,kerikil_dasar_laut,tanah_liat_samudra,batu_lumut').split(','),
    u: ('mutiara_putih,mutiara_merah_muda,mutiara_kuning,mutiara_abu,kerang_mutiara_besar,koral_merah_darah,koral_biru_langka,koral_emas,koral_hitam,' +
        'anemon_laut_indah,bunga_karang_bercahaya,kristal_garam_biru,batu_ambergris,gigi_hiu_putih,tulang_paus,cangkang_nautilus,fosil_ammonite,fosil_trilobite,koin_perak_bajak_laut,koin_emas_spanyol,piala_perunggu_tenggelam,kompas_kapal_kuno,teropong_kuningan,jangkar_besi_tua,rantai_kapal_baja,meriam_kecil_karatan,peluru_meriam_batu,pedang_bajak_laut,pistol_flintlock_basah,peti_kayu_terkunci').split(','),
    r: 'mutiara_hitam_tahiti,mutiara_biru_samudra,mutiara_emas_selatan,kristal_pusaran_air,batu_safir_laut,zamrud_atlantis,mahkota_perak_tenggelam,kalung_berlian_ratu,cincin_kapten_hantu,kemudi_kapal_emas,lonceng_kapal_kuno,patung_dewa_laut,tombak_trisula_perunggu,sisik_ular_laut_raksasa,kantong_tinta_kraken'.split(','),
    l: 'mutiara_hati_samudra,air_mata_putri_duyung,kristal_inti_leviathan,trisula_poseidon_patah,peti_harta_raja_bajak_laut'.split(',')
  },
  explore: {
    c: ('batu_kerikil_tajam,ranting_pohon_patah,daun_semak_berduri,rumput_liar_kering,bunga_padang_rumput,lumut_batu_hijau,jamur_kayu_biasa,jamur_payung_putih,' +
        'biji_pohon_pinus,buah_beri_hutan,akar_tanaman_liar,tanah_humus_subur,pasir_lembah,batu_lempung,bulu_burung_pipit,bulu_burung_gagak,bulu_ayam_hutan,' +
        'cangkang_telur_pecah,sarang_burung_kosong,tulang_kelinci,tulang_rusa,tanduk_rusa_patah,kulit_ular_kering,cangkang_kura_kura,sayap_serangga,kaki_belalang,' +
        'sarang_lebah_kosong,madu_hutan_sedikit,getah_pohon_liar,kayu_bakar_kering,batu_pemantik_api,arang_sisa_kemah,tali_rami_pendek,kain_perca_robek,kancing_baju_kayu,sol_sepatu_kulit,botol_air_bocor,mangkuk_kayu_retak,sendok_tulang,pisau_batu_tumpul,mata_panah_batu,tombak_bambu_patah,perisai_kayu_lapuk,topi_jerami_bolong,obor_mati,kantong_kulit_kecil,benang_wol_kusut,jarum_tulang,kertas_perkamen_kosong,tinta_arang').split(','),
    u: ('peta_wilayah_tua,kompas_penunjuk_arah,jurnal_petualang_hilang,buku_catatan_herbal,ramuan_penyembuh_luka,ramuan_penambah_stamina,penawar_racun_alami,' +
        'salep_luka_bakar,batu_giok_mentah,kristal_mana_kecil,koin_kuno_perunggu,koin_kuno_perak,medali_prajurit_tua,lencana_guild_pemburu,belati_besi_berkarat,pedang_pendek_prajurit,busur_kayu_pemburu,anak_panah_besi,perisai_besi_penyok,helm_kulit_serigala,jubah_bulu_beruang,sepatu_kulit_rusa,sabuk_kulit_tebal,sarung_tangan_pemanah,cincin_tembaga_polos,kalung_taring_serigala,gelang_tulang_macan,kantong_koin_kulit,lentera_minyak_utuh,tali_panjat_tebing').split(','),
    r: 'peta_harta_karun_kuno,kotak_besi_bersegel,kunci_emas_misterius,gulungan_jurus_silat,kitab_kultivasi_dasar,pil_pemurni_qi,ramuan_darah_naga,kristal_elemen_api,kristal_elemen_es,kristal_elemen_petir,pedang_ksatria_kuno,zirah_rantai_baja,mahkota_pangeran_hilang,cincin_permata_merah,jimat_pelindung_roh'.split(','),
    l: 'peta_istana_surgawi,kotak_pusaka_kaisar,artefak_dewa_perang,gulungan_rahasia_langit,pil_keabadian_kuno'.split(',')
  }
};

const LEGENDARY_ITEMS = ['Pedang_Excalibur', 'Zirah_Naga', 'Mahkota_Kaisar', 'Tombak_LuBu', 'Kuda_RedHare', 'Kitab_SunTzu'];
const WEATHER_DATA = {
  sunny: { name: '☀️ Sunny (Cerah)', mult: 1.5, chance: 0.25 },
  windy: { name: '🍃 Windy (Berangin)', mult: 1.5, chance: 0.25 },
  rainy: { name: '🌧️ Rainy (Hujan)', mult: 1.5, chance: 0.25 },
  thunderstorm: { name: '⛈️ Thunderstorm (Badai Petir)', mult: 2.0, chance: 0.35 },
  admin: { name: '🌌 Admin Blessing (Anugerah Dewa)', mult: 5.0, chance: 0.85 }
};
const SOUL_SHOP_ITEMS = {
  '1': { code: 'hero_lubu', name: 'Jenderal Lu Bu (⭐6)', cost: 500, type: 'hero', stars: 6, power: 50000 },
  '2': { code: 'hero_zhugeliang', name: 'Zhuge Liang (⭐6)', cost: 500, type: 'hero', stars: 6, power: 48000 },
  '3': { code: 'hero_zhaoyun', name: 'Zhao Yun (⭐5)', cost: 300, type: 'hero', stars: 5, power: 30000 },
  '4': { code: 'persik_dewa_admin', name: 'Persik Dewa [Mutasi Admin x5]', cost: 150, type: 'item', amount: 5 },
  '5': { code: 'logam_mithril_admin', name: 'Logam Mithril [Mutasi Admin x5]', cost: 150, type: 'item', amount: 5 },
  '6': { code: 'relik_cawan_suci', name: 'Relik Cawan Suci (+5.000 CP Museum)', cost: 400, type: 'relic' }
};
const CHEF_ROASTS = [
  "🤮 *CHEF MAIOR MELUDAH!* 'Makanan sampah apa ini?! Kucing liar di depan istana saja muntah mencium baunya! Keluar dari dapur saya!'",
  "🤬 *PIRING DIBANTING!* 'Ini masakan atau racun tikus?! Bumbunya hancur, teksturnya seperti sandal jepit rebus! Memalukan faksi!'",
  "😤 *CHEF MAIOR MENATAP SINIS:* 'Kamu masak pakai mata tertutup ya?! Asinnya kayak air laut selatan, mentahnya kayak otakmu!'",
  "🗑️ *LANGSUNG DIBUANG KE TONG SAMPAH!* 'Berani-beraninya kamu menyuguhkan pakan ternak ini ke hadapan Chef Maior! Cuci piring 1000 kali!'",
  "🔥 *WAJAN MELAYANG!* 'Bahkan prajurit yang sekarat di medan perang lebih memilih mati kelaparan daripada menelan masakan menjijikkan ini!'",
  "💀 *CHEF MAIOR TERBATUK:* 'Astaga! Lidah berkelas saya ternodai oleh masakan amatiran ini! Belajar masak lagi sana di hutan!'"
];
const WEAPON_QUOTES = {
  'Haus Darah': ["🩸 *'Darah! Beri aku lebih banyak darah musuh, Tuan!'*", "🩸 *'Pedangku bergetar nikmat mencium bau kematian di medan perang!'*"],
  'Sombong & Angkuh': ["👑 *'Hmph, lawan lemah seperti ini tidak pantas mengotori bilahku.'*", "👑 *'Beruntunglah kau memilikiku, manusia fana!'*"],
  'Setia Sampai Mati': ["🛡️ *'Selama nyawamu masih ada, aku akan menebas siapa pun yang menghalangimu!'*", "🛡️ *'Kekuatanku adalah milikmu sepenuhnya, Tuanku.'*"],
  'Gila Perang': ["🔥 *'HAHAHA! Hancurkan semua! Jangan sisakan satu pun yang berdiri!'*", "🔥 *'Perang! Duel! Menara! Aku tidak mau istirahat!'*"],
  'Dingin & Kejam': ["❄️ *'Satu tebasan, satu nyawa. Tidak perlu banyak bicara.'*", "❄️ *'Kelemahan adalah dosa. Teruslah membunuh atau aku akan meninggalkanmu.'*"]
};
// === AKHIR BAGIAN 1 ===
// ==========================================
// 3. UTILITIES, TARGETED ROUTING & 100% SAFE REGISTER/JOIN
// ==========================================
function num(val, def = 0) { const n = Number(val); return isNaN(n) ? def : n; }
function fmt(val, def = 0) { return num(val, def).toLocaleString('id-ID'); }
function display(str) { return str ? str.replace(/_/g, ' ').toUpperCase() : ''; }
function getTodayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function getWeekKey() { const now = new Date(); const onejan = new Date(now.getFullYear(), 0, 1); const week = Math.ceil((((now.getTime() - onejan.getTime()) / 86400000) + onejan.getDay() + 1) / 7); return `${now.getFullYear()}-W${week}`; }

function getGroupRole(jid) {
  try {
    let r = db.prepare('SELECT role FROM system_groups WHERE jid = ?').get(jid);
    return r ? r.role : 'wei';
  } catch(e) { return 'wei'; }
}

async function safeSend(sock, targetJid, content) { if (!targetJid) return; try { await sock.sendMessage(targetJid, content); } catch(e) {} }

// BROADCAST GLOBAL: Hanya untuk pengumuman tingkat dunia (Cuaca, Kiamat, Lelang, Lomba Mancing, Raid)
async function broadcastToFactions(sock, fallbackJid, content) {
  try {
    const groups = db.prepare("SELECT jid FROM system_groups WHERE role IN ('wei', 'shu', 'wu', 'community')").all();
    if (groups.length === 0) return safeSend(sock, fallbackJid, content);
    const sent = new Set();
    for (const g of groups) {
      if (g.jid && !sent.has(g.jid)) {
        sent.add(g.jid);
        await safeSend(sock, g.jid, content);
      }
    }
  } catch (e) { await safeSend(sock, fallbackJid, content); }
}

// TARGETED BROADCAST FAKSI: Mengirim notifikasi HANYA ke grup kerajaan terkait (misal Invasi Shu hanya ke Shu!)
async function sendToFaction(sock, kingdom, fallbackJid, content, includeCommunity = false) {
  try {
    const roles = includeCommunity ? [kingdom, 'community'] : [kingdom];
    const placeholders = roles.map(() => '?').join(',');
    const groups = db.prepare(`SELECT jid FROM system_groups WHERE role IN (${placeholders})`).all(...roles);
    if (groups.length === 0) {
      if (fallbackJid && getGroupRole(fallbackJid) === kingdom) await safeSend(sock, fallbackJid, content);
      return;
    }
    const sent = new Set();
    for (const g of groups) {
      if (g.jid && !sent.has(g.jid)) {
        sent.add(g.jid);
        await safeSend(sock, g.jid, content);
      }
    }
  } catch (e) {}
}

function normalizeJid(rawJid) {
  if (!rawJid) return '';
  const str = String(rawJid).trim();
  if (str.endsWith('@g.us')) return str;
  const [left, domain] = str.split('@');
  const cleanLeft = left.split(':')[0].replace(/[^a-zA-Z0-9._-]/g, '');
  const digits = cleanLeft.replace(/\D/g, '');
  if (domain === 'lid') return `${cleanLeft}@lid`;
  if (digits.length >= 7) return `${digits}@s.whatsapp.net`;
  return `${cleanLeft}@${domain || 's.whatsapp.net'}`;
}

function findPlayer(senderJid, tag='') {
  try {
    if (tag) {
      const cleanTag = normalizeJid(tag);
      let pTag = db.prepare('SELECT * FROM players WHERE jid = ?').get(cleanTag);
      if (pTag) return pTag;
      let phone = String(tag).replace(/\D/g, '');
      if (phone.length >= 6) {
        let pLike = db.prepare('SELECT * FROM players WHERE jid LIKE ?').get(`%${phone}%`);
        if (pLike) return pLike;
      }
      let pName = db.prepare('SELECT * FROM players WHERE LOWER(name) LIKE ?').get(`%${String(tag).toLowerCase()}%`);
      if (pName) return pName;
    }
    const cleanJid = normalizeJid(senderJid);
    let pExact = db.prepare('SELECT * FROM players WHERE jid = ? OR jid = ?').get(cleanJid, senderJid);
    if (pExact) return pExact;
    const digits = cleanJid.split('@')[0].replace(/\D/g, '');
    if (digits.length >= 6) {
      let pDigits = db.prepare('SELECT * FROM players WHERE jid LIKE ?').get(`%${digits}%`);
      if (pDigits) return pDigits;
    }
  } catch(e) {}
  return null;
}

function findKingdomMember(playerJid) {
  try {
    const cleanJid = normalizeJid(playerJid);
    let m1 = db.prepare('SELECT * FROM kingdom_members WHERE jid = ? OR jid = ?').get(cleanJid, playerJid);
    if (m1) return m1;
    const digits = cleanJid.split('@')[0].replace(/\D/g, '');
    if (digits.length >= 6) {
      let m2 = db.prepare('SELECT * FROM kingdom_members WHERE jid LIKE ?').get(`%${digits}%`);
      if (m2) return m2;
    }
  } catch(e) {}
  return null;
}

// REGISTRASI MULTI-STAGE 100% BEBAS ERROR "DATABASE SIBUK"
function safeRegisterPlayer(rawJid, rawName) {
  const cleanJid = normalizeJid(rawJid);
  const safeName = String(rawName || 'Pengembara').slice(0, 35).trim() || 'Pengembara';
  let existing = findPlayer(cleanJid);
  if (existing) return existing;

  // Tahap 1: Insert Langsung Kolom Inti
  try {
    db.prepare(`INSERT OR IGNORE INTO players (jid, name, combat_power, gold, soul_points, tower_floor) VALUES (?, ?, 500, 5000, 15, 1)`).run(cleanJid, safeName);
    existing = findPlayer(cleanJid);
    if (existing) return existing;
  } catch (e1) {}

  // Tahap 2: Dynamic Schema Inspector (Jika ada kolom NOT NULL warisan tabel lama)
  try {
    const cols = db.prepare(`PRAGMA table_info(players)`).all();
    const dataMap = {
      jid: cleanJid, player_jid: cleanJid, id_wa: cleanJid,
      name: safeName, username: safeName, push_name: safeName,
      combat_power: 500, cp: 500, power: 500,
      gold: 5000, coins: 5000, koin: 5000, money: 5000,
      soul_points: 15, tower_floor: 1, level: 1, exp: 0, hp: 1000, max_hp: 1000,
      arena_tokens: 100, arena_points: 1000, cultivation_realm: 1, cultivation_qi: 0,
      job_class: 'Rakyat', streak_days: 0, last_absen_date: ''
    };
    const insertCols = [], insertVals = [];
    for (const col of cols) {
      if (col.pk === 1 && col.type.toUpperCase().includes('INT') && col.name === 'id') continue;
      if (dataMap[col.name] !== undefined) {
        insertCols.push(col.name); insertVals.push(dataMap[col.name]);
      } else if (col.notnull === 1 && col.dflt_value === null) {
        insertCols.push(col.name);
        insertVals.push(col.type.toUpperCase().includes('INT') || col.type.toUpperCase().includes('NUM') ? 0 : '');
      }
    }
    db.prepare(`INSERT OR REPLACE INTO players (${insertCols.join(', ')}) VALUES (${insertCols.map(() => '?').join(', ')})`).run(...insertVals);
  } catch (e2) {}

  return findPlayer(cleanJid) || { jid: cleanJid, name: safeName, combat_power: 500, gold: 5000, soul_points: 15, tower_floor: 1, cultivation_realm: 1, cultivation_qi: 0, job_class: 'Rakyat' };
}

// JOIN KERAJAAN MULTI-STAGE 100% ANTI-GAGAL
function safeJoinKingdom(rawJid, kingdom, cp) {
  const cleanJid = normalizeJid(rawJid);
  let existing = findKingdomMember(cleanJid);
  if (existing) {
    try { db.prepare(`UPDATE kingdom_members SET kingdom = ?, jid = ? WHERE jid = ?`).run(kingdom, cleanJid, existing.jid); } catch(e){}
    return findKingdomMember(cleanJid) || { jid: cleanJid, kingdom };
  }
  try {
    db.prepare(`INSERT OR REPLACE INTO kingdom_members (jid, kingdom, joined_at, total_contrib_cp, afk_activity, afk_start_time) VALUES (?, ?, ?, ?, NULL, 0)`)
      .run(cleanJid, kingdom, Math.floor(Date.now() / 1000), num(cp, 500));
    existing = findKingdomMember(cleanJid);
    if (existing) return existing;
  } catch (e1) {}

  try {
    const cols = db.prepare(`PRAGMA table_info(kingdom_members)`).all();
    const dataMap = {
      jid: cleanJid, player_jid: cleanJid, kingdom: kingdom, faction: kingdom,
      joined_at: Math.floor(Date.now() / 1000), total_contrib_cp: num(cp, 500), afk_activity: null, afk_start_time: 0
    };
    const insertCols = [], insertVals = [];
    for (const col of cols) {
      if (col.pk === 1 && col.type.toUpperCase().includes('INT') && col.name === 'id') continue;
      if (dataMap[col.name] !== undefined) { insertCols.push(col.name); insertVals.push(dataMap[col.name]); }
      else if (col.notnull === 1 && col.dflt_value === null) { insertCols.push(col.name); insertVals.push(col.type.toUpperCase().includes('INT') ? 0 : ''); }
    }
    db.prepare(`INSERT OR REPLACE INTO kingdom_members (${insertCols.join(', ')}) VALUES (${insertCols.map(() => '?').join(', ')})`).run(...insertVals);
  } catch (e2) {}
  return findKingdomMember(cleanJid) || { jid: cleanJid, kingdom };
}

function renderProgressBar(current, max) {
  const total = 10, p = max > 0 ? Math.max(0, Math.min(100, (num(current) / num(max)) * 100)) : 0, f = Math.round((p / 100) * total);
  return '█'.repeat(f) + '░'.repeat(total - f) + ` ${Math.floor(p)}%`;
}

function getKingdomQuest(level) {
  if (level > 100) return null;
  const reqItems = ['kayu_jati', 'batu_kali', 'padi', 'ikan_gabus', 'bijih_besi', 'nasi_putih', 'cangkul_besi', 'pedang_besi_api', 'bijih_tembaga', 'emas_murni', 'zirah_besi_api', 'ikan_mas_bakar', 'apel', 'mutiara_putih', 'giok_imperial'];
  return { item: reqItems[(level - 1) % reqItems.length], amount: level * 250, reward: level * 100000 };
}

function stripMutation(itemCode) {
  let base = String(itemCode || '');
  let mut = null, mult = 1.0;
  for (const [mKey, mVal] of Object.entries(WEATHER_DATA)) {
    if (base.endsWith(`_${mKey}`)) {
      base = base.slice(0, -(mKey.length + 1));
      mut = mKey; mult = mVal.mult; break;
    }
  }
  return { base, mut, mult };
}

function getItemDetails(itemCode) {
  const { base, mut, mult } = stripMutation(itemCode);
  for (const [cat, tiers] of Object.entries(POOLS)) {
    if (tiers.l.includes(base)) return { category: cat, rarity: 'l', basePrice: 25000, soul: 25, mut, mult, perishable: ['tani', 'mancing'].includes(cat) };
    if (tiers.r.includes(base)) return { category: cat, rarity: 'r', basePrice: 6000, soul: 8, mut, mult, perishable: ['tani', 'mancing'].includes(cat) };
    if (tiers.u.includes(base)) return { category: cat, rarity: 'u', basePrice: 1800, soul: 3, mut, mult, perishable: ['tani', 'mancing'].includes(cat) };
    if (tiers.c.includes(base)) return { category: cat, rarity: 'c', basePrice: 500, soul: 1, mut, mult, perishable: ['tani', 'mancing'].includes(cat) };
  }
  if (base === 'air' || base === 'api') return { category: 'olahan', rarity: 'c', basePrice: 200, soul: 1, mut, mult, perishable: false };
  if (LEGENDARY_ITEMS.map(x => x.toLowerCase()).includes(base)) return { category: 'olahan', rarity: 'l', basePrice: 50000, soul: 50, mut, mult, perishable: false };
  const isFood = base.includes('goreng') || base.includes('bakar') || base.includes('rebus') || base.includes('tumis') || base.includes('panggang') || base.includes('kuah') || base.includes('kukus') || base.includes('nasi') || base.includes('sup') || base.includes('selai') || base.includes('teh');
  return { category: 'olahan', rarity: 'u', basePrice: 4000, soul: 5, mut, mult, perishable: isFood };
}

function getMarketSupplyMultiplier(itemCode) {
  try {
    const today = getTodayKey();
    const stat = db.prepare('SELECT sold_amount FROM market_daily_stats WHERE date_key = ? AND item_code = ?').get(today, itemCode);
    const sold = num(stat?.sold_amount, 0);
    if (sold >= 1500) return 0.35;
    if (sold >= 800) return 0.55;
    if (sold >= 400) return 0.75;
  } catch (e) {}
  return 1.0;
}

function recordMarketSale(itemCode, amount, totalRevenue) {
  try {
    const today = getTodayKey();
    const unitPrice = Math.floor(totalRevenue / Math.max(1, amount));
    db.prepare(`INSERT INTO market_daily_stats (date_key, item_code, sold_amount, highest_unit_price, total_revenue) VALUES (?, ?, ?, ?, ?) ON CONFLICT(date_key, item_code) DO UPDATE SET sold_amount = sold_amount + ?, highest_unit_price = MAX(highest_unit_price, ?), total_revenue = total_revenue + ?`)
      .run(today, itemCode, amount, unitPrice, totalRevenue, amount, unitPrice, totalRevenue);
  } catch (e) {}
}

function generateMarketSummaryText() {
  const today = getTodayKey();
  const topHigh = db.prepare('SELECT * FROM market_daily_stats WHERE date_key = ? ORDER BY highest_unit_price DESC LIMIT 10').all(today);
  const oversupplied = db.prepare('SELECT * FROM market_daily_stats WHERE date_key = ? AND sold_amount >= 400 ORDER BY sold_amount DESC LIMIT 5').all(today);
  const bState = db.prepare("SELECT * FROM system_state WHERE key = 'bursa_cat'").get();
  const curW = db.prepare("SELECT val_text FROM system_state WHERE key = 'weather'").get()?.val_text || 'sunny';

  let txt = `📊 *RINGKASAN PASAR HARIAN DUNIA DYNASTY (${today})* 📊\n`;
  txt += `🌦️ Cuaca Aktif: *${WEATHER_DATA[curW]?.name || curW}* | 📈 Demam Bursa: *[${(bState?.val_text || 'tani').toUpperCase()} x2.0]*\n\n`;
  txt += `💎 *TOP 10 HARGA JUAL TERTINGGI HARI INI (PER UNIT):*\n`;
  if (topHigh.length === 0) {
    txt += `_Belum ada transaksi tercatat hari ini. Jadilah pedagang pertama!_\n`;
  } else {
    topHigh.forEach((it, idx) => {
      txt += `${idx + 1}. *[${display(it.item_code)}]* — Rekor: 🪙 ${fmt(it.highest_unit_price)}/unit (Terjual: ${fmt(it.sold_amount)}x)\n`;
    });
  }
  txt += `\n📉 *PERINGATAN INFLASI / OVERSUPPLY LOKAL:*\n`;
  if (oversupplied.length === 0) {
    txt += `_Semua komoditas masih stabil di pasar NPC lokal._\n`;
  } else {
    oversupplied.forEach(os => {
      const mult = Math.round(getMarketSupplyMultiplier(os.item_code) * 100);
      txt += `• *[${display(os.item_code)}]* (${fmt(os.sold_amount)}x terjual) ➔ Nilai Jual tersisa *${mult}%*\n`;
    });
  }
  txt += `\n🚢 _Gunakan \`kontrak\` & \`kirimkapal\` ke 12 Negara Asing atau \`lebur\` untuk membersihkan tumpukan gudang!_`;
  return txt;
}

// REFRESH 12 KONTRAK EKSPOR DARI 12 NEGARA ASING
function refreshForeignContracts(now) {
  db.prepare("DELETE FROM foreign_contracts WHERE status = 'OPEN'").run();
  const shuffledDemands = [...EXPORT_DEMAND_POOL].sort(() => Math.random() - 0.5);
  WORLD_NATIONS.forEach((nat, idx) => {
    const pick = shuffledDemands[idx % shuffledDemands.length];
    const det = getItemDetails(pick.item);
    const reqAmt = Math.floor(pick.baseReq * (0.85 + Math.random() * 0.4));
    const reward = Math.floor(reqAmt * det.basePrice * pick.rewardMult * nat.mult);
    db.prepare(`INSERT INTO foreign_contracts (nation_code, nation_name, item_code, req_amount, reward_koin, expires_at, status) VALUES (?, ?, ?, ?, ?, ?, 'OPEN')`)
      .run(nat.code, nat.name, pick.item, reqAmt, reward, now + 10800000);
  });
}

function resolveRecipe(mode, item1, item2) {
  const d1 = stripMutation(item1), d2 = stripMutation(item2), b1 = d1.base, b2 = d2.base;
  let bestMut = (d1.mult >= d2.mult && d1.mut) ? d1.mut : (d2.mut || null);
  let tName = mode === 'masak' ? 'cooking_recipes' : 'crafting_recipes';
  let dbRec = db.prepare(`SELECT result_item FROM ${tName} WHERE (item1 = ? AND item2 = ?) OR (item1 = ? AND item2 = ?)`).get(b1, b2, b2, b1);
  let baseRes = '';
  if (dbRec) baseRes = dbRec.result_item;
  else {
    const pair = [b1, b2].sort().join('+');
    if (mode === 'masak') {
      if (pair === 'air+padi') baseRes = 'nasi_putih';
      else if (pair === 'gula+pohon_tin') baseRes = 'selai_tin';
      else if (pair === 'air+daun_mint') baseRes = 'teh_mint_hangat';
      else if (pair === 'air+ginseng') baseRes = 'sup_ginseng_qi';
      else { const methods = ['goreng', 'bakar', 'rebus', 'tumis', 'panggang', 'kuah_rempah', 'kukus']; baseRes = `${b1}_${b2}_${methods[(b1.length + b2.length) % methods.length]}`; }
      try { db.prepare(`INSERT OR IGNORE INTO cooking_recipes (item1, item2, result_item) VALUES (?, ?, ?)`).run(b1, b2, baseRes); } catch(e){}
    } else {
      if (pair === 'besi+kayu' || pair === 'bijih_besi+kayu_jati') baseRes = 'cangkul_besi';
      else if (pair === 'batu_kali+kayu_pinus') baseRes = 'cangkul_batu';
      else if (pair === 'api+bijih_besi' || pair === 'api+besi') baseRes = 'panci_baja';
      else { const shapes = ['pedang', 'tombak', 'zirah', 'perisai', 'cincin', 'jimat', 'tongkat', 'mahkota']; baseRes = `${shapes[(b1.length * b2.length) % shapes.length]}_${b1}_${b2}`; }
      try { db.prepare(`INSERT OR IGNORE INTO crafting_recipes (item1, item2, result_item) VALUES (?, ?, ?)`).run(b1, b2, baseRes); } catch(e){}
    }
  }
  return bestMut ? `${baseRes}_${bestMut}` : baseRes;
}

function updateDailyProgress(jid, type, addVal = 1) {
  try {
    const today = getTodayKey();
    let dm = db.prepare('SELECT * FROM daily_missions WHERE jid = ? AND date_key = ?').get(jid, today);
    if (!dm) {
      db.prepare(`INSERT INTO daily_missions (jid, date_key, m1_type, m1_prog, m1_target, m2_type, m2_prog, m2_target, m3_type, m3_prog, m3_target) VALUES (?, ?, 'masak', 0, 3, 'kultivasi', 0, 1, 'sumbang', 0, 10000)`).run(jid, today);
      dm = db.prepare('SELECT * FROM daily_missions WHERE jid = ? AND date_key = ?').get(jid, today);
    }
    if (dm.claimed === 1) return;
    if (dm.m1_type === type) db.prepare('UPDATE daily_missions SET m1_prog = MIN(m1_target, m1_prog + ?) WHERE jid = ? AND date_key = ?').run(addVal, jid, today);
    if (dm.m2_type === type) db.prepare('UPDATE daily_missions SET m2_prog = MIN(m2_target, m2_prog + ?) WHERE jid = ? AND date_key = ?').run(addVal, jid, today);
    if (dm.m3_type === type) db.prepare('UPDATE daily_missions SET m3_prog = MIN(m3_target, m3_prog + ?) WHERE jid = ? AND date_key = ?').run(addVal, jid, today);
  } catch (e) {}
}

function getWeaponAura(lvl) { const l = num(lvl, 0); return l >= 15 ? '🌌 DEWA' : l >= 12 ? '🔥 NERAKA' : l >= 8 ? '⚡ PETIR' : l >= 4 ? '✨ CAHAYA' : '🗡️ BIASA'; }
function getWeaponQuote(pers) { const list = WEAPON_QUOTES[pers] || WEAPON_QUOTES['Haus Darah']; return list[Math.floor(Math.random() * list.length)]; }

// ==========================================
// 4. BACKGROUND JOBS V18 (TARGETED NOTIFS, 1T TAX, FISHING FRENZY, PET CONTEST)
// ==========================================
async function processBackgroundJobs(sock, jid) {
  const now = Date.now();
  const today = getTodayKey();

  // 0. AUTO-STOP ADMIN ABUSE (SETELAH 15 MENIT)
  let adminState = db.prepare("SELECT * FROM system_state WHERE key = 'admin_abuse'").get();
  if (adminState?.val_text === 'ACTIVE' && (now - adminState.val_num) >= 900000) {
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('admin_abuse', 'INACTIVE', ?)").run(now);
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('weather', 'sunny', ?)").run(now);
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('chef_maior', 'INACTIVE', ?)").run(now);
    await broadcastToFactions(sock, jid, { text: `⏳ *DURASI ADMIN ABUSE BERAKHIR (15 MENIT)!*\nLangit kembali normal ke cuaca *☀️ Sunny* dan Chef Maior kembali ke istana.` });
  }

  // 1. AUDIT EKONOMI HARIAN: PAJAK KAS PROGRESIF (>1 TRILIUN), PENYUSUTAN GUDANG & KONTES PET
  let econState = db.prepare("SELECT * FROM system_state WHERE key = 'daily_econ_date'").get();
  if (!econState || econState.val_text !== today) {
    const prevDate = econState?.val_text || '';
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('daily_econ_date', ?, ?)").run(today, now);

    if (prevDate !== '') {
      // Pilih Pemenang Kontes Hewan Suci Harian berdasarkan skor (Level * 10 + Charm)
      const allPets = db.prepare('SELECT *, (level * 10 + COALESCE(charm,0)) as total_score FROM kingdom_pets ORDER BY total_score DESC').all();
      const petWinner = allPets[0]?.kingdom || 'shu';
      db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('pet_contest_winner', ?, ?)").run(petWinner, now);

      for (const k of ['wei', 'shu', 'wu']) {
        const kas = db.prepare('SELECT koin, royal_bonds FROM kingdom_treasury WHERE kingdom = ?').get(k) || { koin: 0, royal_bonds: 0 };
        let taxRate = 0;
        if (kas.koin >= 1000000000000) taxRate = 0.25;      // > 1 Triliun: Pajak Deflasi 25%
        else if (kas.koin >= 100000000000) taxRate = 0.15;  // > 100 Miliar: Pajak 15%
        else if (kas.koin >= 1000000000) taxRate = 0.08;    // > 1 Miliar: Pajak 8%
        else if (kas.koin >= 20000000) taxRate = 0.04;      // > 20 Juta: Pajak 4%

        let taxCut = Math.floor(kas.koin * taxRate);
        if (taxCut > 0) db.prepare('UPDATE kingdom_treasury SET koin = MAX(0, koin - ?) WHERE kingdom = ?').run(taxCut, k);

        // Penyusutan Gudang (Makanan Segar + Pajak Tumpukan Barang > 500 unit)
        const lumbungLvl = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(k, 'lumbung')?.level || 1;
        const spoilRate = Math.max(0.03, 0.15 - (lumbungLvl * 0.01));
        const allInv = db.prepare('SELECT item_code, amount FROM kingdom_inventory WHERE kingdom = ? AND amount > 30').all(k);
        let spoiledTotal = 0, overstockLost = 0;
        for (const it of allInv) {
          const det = getItemDetails(it.item_code);
          if (det.perishable) {
            const lost = Math.max(1, Math.floor(it.amount * spoilRate));
            spoiledTotal += lost;
            db.prepare('UPDATE kingdom_inventory SET amount = MAX(0, amount - ?) WHERE kingdom = ? AND item_code = ?').run(lost, k, it.item_code);
          } else if (it.amount > 500) {
            // Barang non-makanan yang ditimbun > 500 unit terkena karat/penyusutan 10%
            const rust = Math.floor((it.amount - 500) * 0.10);
            if (rust > 0) {
              overstockLost += rust;
              db.prepare('UPDATE kingdom_inventory SET amount = MAX(0, amount - ?) WHERE kingdom = ? AND item_code = ?').run(rust, k, it.item_code);
            }
          }
        }

        // Kirim laporan audit HANYA ke grup faksi masing-masing!
        let fReport = `⚖️ *AUDIT EKONOMI HARIAN ${KINGDOM_TRAITS[k].name.toUpperCase()}* ⚖️\n\n`;
        fReport += `• 🏛️ Pajak Pemeliharaan Kas (${Math.round(taxRate * 100)}%): *-🪙 ${fmt(taxCut)} Koin*\n`;
        fReport += `• 🌾 Pangan Segar Membusuk: *-📦 ${fmt(spoiledTotal)} unit*\n`;
        fReport += `• ⚒️ Material Karatan (>500 tumpukan): *-📦 ${fmt(overstockLost)} unit*\n`;
        fReport += `• 🐉 Juara Kontes Hewan Suci Hari Ini: **${KINGDOM_TRAITS[petWinner].name.toUpperCase()}** (+25% Hasil Panen SDA Seharian!)\n\n`;
        fReport += `💡 _Gunakan \`lebur [barang] [jml]\` untuk mengubah tumpukan gudang menjadi Soul Point, dan \`obligasi\` untuk mengamankan Kas Negara!_`;
        await sendToFaction(sock, k, jid, { text: fReport });
      }
      await broadcastToFactions(sock, jid, { text: generateMarketSummaryText() });
    }
  }

  // 2. REFRESH 12 KONTRAK EKSPOR PETA DUNIA (TIAP 3 JAM)
  let cRef = db.prepare("SELECT * FROM system_state WHERE key = 'contracts_refresh'").get();
  const openCount = db.prepare("SELECT COUNT(*) as c FROM foreign_contracts WHERE status = 'OPEN'").get()?.c || 0;
  if (!cRef || (now - cRef.val_num) >= 10800000 || openCount === 0) {
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('contracts_refresh', 'ACTIVE', ?)").run(now);
    refreshForeignContracts(now);
    await broadcastToFactions(sock, jid, { text: `🗺️🚢 *12 KONTRAK DAGANG INTERNASIONAL DIPERBARUI!* 🚢🗺️\n12 Negara Asing di Peta Dunia membuka pesanan ekspor baru dengan bayaran tinggi!\nKetik *peta* atau *kontrak* untuk melihat daftar pesanan, lalu kirim kapal via *kirimkapal [id]*!` });
  }

  // 3. PELAYARAN KAPAL & SERANGAN BAJAK LAUT (NOTIFIKASI TERTARGET KE GRUP FAKSI PEMILIK KAPAL!)
  const activeVoyages = db.prepare("SELECT * FROM maritime_voyages WHERE status = 'SAILING'").all();
  for (const v of activeVoyages) {
    const elapsed = now - v.depart_time, totalDur = v.arrive_time - v.depart_time;
    if (v.pirate_status === 'PENDING_ROLL' && elapsed >= totalDur * 0.4) {
      if (Math.random() < 0.30) {
        const reqPirateCP = Math.max(150000, Math.floor(v.reward_koin * 1.2));
        db.prepare("UPDATE maritime_voyages SET pirate_status = 'UNDER_ATTACK', pirate_cp_req = ? WHERE id = ?").run(reqPirateCP, v.id);
        await sendToFaction(sock, v.kingdom, jid, { text: `🏴‍☠️🚨 *DARURAT LAUT ${v.kingdom.toUpperCase()}: KAPAL DICEGAT BAJAK LAUT!* 🚨🏴‍☠️\nArmada kapal pengangkut *${fmt(v.amount)}x [${display(v.item_code)}]* menuju *${v.nation_name}* diserang perompak!\n\n🛡️ Kekuatan Bajak Laut: *${fmt(reqPirateCP)} CP*\n⏳ Warga ${v.kingdom.toUpperCase()}, segera ketik **kawal** sebelum kapal tiba atau **60% kargo akan dirampas**!` });
      } else {
        db.prepare("UPDATE maritime_voyages SET pirate_status = 'CLEAR' WHERE id = ?").run(v.id);
      }
    }

    if (now >= v.arrive_time) {
      if (v.pirate_status === 'UNDER_ATTACK' && v.pirate_cp_cur < v.pirate_cp_req) {
        const remainingReward = Math.floor(v.reward_koin * 0.4);
        db.prepare("UPDATE maritime_voyages SET status = 'ROBBED' WHERE id = ?").run(v.id);
        db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, ?, 0) ON CONFLICT DO UPDATE SET koin = koin + ?`).run(v.kingdom, remainingReward, remainingReward);
        await sendToFaction(sock, v.kingdom, jid, { text: `🏴‍☠️💥 *KAPAL DAGANG ${v.kingdom.toUpperCase()} DIRAMPAS BAJAK LAUT!* 💥🏴‍☠️\nKarena kurang pengawalan, 60% muatan menuju *${v.nation_name}* dijarah perompak!\n💰 Sisa Pembayaran Masuk Kas: +🪙 ${fmt(remainingReward)} Koin.` });
      } else {
        const pirateBonus = v.pirate_status === 'UNDER_ATTACK' ? Math.floor(v.reward_koin * 0.25) : 0;
        const totalEarned = v.reward_koin + pirateBonus;
        db.prepare("UPDATE maritime_voyages SET status = 'COMPLETED' WHERE id = ?").run(v.id);
        db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, ?, 0) ON CONFLICT DO UPDATE SET koin = koin + ?`).run(v.kingdom, totalEarned, totalEarned);
        recordMarketSale(v.item_code, v.amount, totalEarned);
        const bonusTxt = pirateBonus > 0 ? `\n⚔️ Bonus Harta Karun Bajak Laut: +🪙 ${fmt(pirateBonus)} Koin!` : '';
        await sendToFaction(sock, v.kingdom, jid, { text: `⚓🎉 *ARMADA KAPAL ${v.kingdom.toUpperCase()} TIBA DENGAN SELAMAT!* 🎉⚓\nEkspor *${fmt(v.amount)}x [${display(v.item_code)}]* ke *${v.nation_name}* tuntas!\n🏛️ Kas Kerajaan menerima: *+🪙 ${fmt(totalEarned)} Koin*!${bonusTxt}` });
      }
    }
  }

  // 4. INVASI NEGARA ASING (NOTIFIKASI HANYA KE GRUP FAKSI YANG DISERANG!)
  let activeInv = db.prepare("SELECT * FROM foreign_invasions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
  if (activeInv) {
    if (activeInv.cur_cp >= activeInv.req_cp) {
      db.prepare("UPDATE foreign_invasions SET status = 'REPELLED' WHERE id = ?").run(activeInv.id);
      db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, 2500000, 0) ON CONFLICT DO UPDATE SET koin = koin + 2500000`).run(activeInv.target_kingdom);
      await sendToFaction(sock, activeInv.target_kingdom, jid, { text: `🛡️🔥 *INVASI ASING BERHASIL DIPUKUL MUNDUR!* 🔥🛡️\nPasukan *${KINGDOM_TRAITS[activeInv.target_kingdom].name}* menghancurkan armada invasi *${activeInv.nation_name}*!\n🎁 Rampasan Perang Kas Negara: *+🪙 2.500.000 Koin*!` }, true);
    } else if (now >= activeInv.end_time) {
      db.prepare("UPDATE foreign_invasions SET status = 'BREACHED' WHERE id = ?").run(activeInv.id);
      const tKas = db.prepare('SELECT koin FROM kingdom_treasury WHERE kingdom = ?').get(activeInv.target_kingdom)?.koin || 0;
      const looted = Math.floor(tKas * 0.15);
      db.prepare('UPDATE kingdom_treasury SET koin = MAX(0, koin - ?), port_blocked_until = ? WHERE kingdom = ?').run(looted, now + 10800000, activeInv.target_kingdom);
      await sendToFaction(sock, activeInv.target_kingdom, jid, { text: `🔥💀 *PERTAHANAN ${activeInv.target_kingdom.toUpperCase()} JEBOL OLEH NEGARA ASING!* 💀🔥\nArmada *${activeInv.nation_name}* menembus ibu kota!\n• 💸 Kas Negara dijarah 15%: *-🪙 ${fmt(looted)} Koin*\n• ⚓ Pelabuhan diblokade selama **3 Jam**!` }, true);
    }
  } else {
    let lastInv = db.prepare("SELECT end_time FROM foreign_invasions ORDER BY id DESC LIMIT 1").get();
    if (!lastInv || (now - lastInv.end_time) >= 14400000) {
      const nat = WORLD_NATIONS[Math.floor(Math.random() * WORLD_NATIONS.length)];
      const targets = ['wei', 'shu', 'wu'];
      const tKing = targets[Math.floor(Math.random() * targets.length)];
      const customInvHP = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_invasi'").get()?.val_num || 12000000;
      const scaledHP = Math.floor(customInvHP * nat.mult);
      db.prepare("INSERT INTO foreign_invasions (nation_name, target_kingdom, req_cp, cur_cp, participants, end_time, status) VALUES (?, ?, ?, 0, '[]', ?, 'ACTIVE')")
        .run(nat.name, tKing, scaledHP, now + 1800000);
      // HANYA KIRIM KE FAKSI TARGET (MISAL SHU DISERANG -> HANYA GRUP SHU YANG DAPAT NOTIF DARURAT!)
      await sendToFaction(sock, tKing, jid, { text: `🚨⚔️ *PERINGATAN DARURAT: INVASI NEGARA ASING (30 MENIT)!* ⚔️🚨\nArmada militer *${nat.name}* mendarat dan menyerang perbatasan **${KINGDOM_TRAITS[tKing].name.toUpperCase()}**!\n🛡️ Kekuatan Musuh: *${fmt(scaledHP)} CP*\n\nWarga ${tKing.toUpperCase()}, segera ketik **bertahan** untuk menjaga tanah air sebelum Kas dijarah 15% & Pelabuhan diblokade!` });
    }
  }

  // 5. EVENT KILAT BARU V18: LOMBA MANCING MANIA (TIAP 2.5 JAM, DURASI 10 MENIT)
  let activeFish = db.prepare("SELECT * FROM fishing_frenzy WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
  if (activeFish) {
    if (now >= activeFish.end_time) {
      db.prepare("UPDATE fishing_frenzy SET status = 'ENDED' WHERE id = ?").run(activeFish.id);
      await broadcastToFactions(sock, jid, { text: `🎣🌊 *LOMBA MANCING MANIA SELESAI!* Ikan legendaris *${activeFish.fish_name}* kembali menyelam ke dasar Sungai Kuning.` });
    }
  } else {
    let lastFish = db.prepare("SELECT end_time FROM fishing_frenzy ORDER BY id DESC LIMIT 1").get();
    if (!lastFish || (now - lastFish.end_time) >= 9000000) {
      const fishPool = [
        { name: '🐉 Naga Air Emas Sungai Kuning', gold: 350000, soul: 40 },
        { name: '🐢 Kura-Kura Giok Seribu Tahun', gold: 280000, soul: 35 },
        { name: '🦈 Hiu Kaisar Bermahkota Berlian', gold: 400000, soul: 50 },
        { name: '🐟 Koi Surgawi Pelangi', gold: 250000, soul: 30 }
      ];
      const fPick = fishPool[Math.floor(Math.random() * fishPool.length)];
      db.prepare("INSERT INTO fishing_frenzy (fish_name, reward_gold, reward_soul, end_time, status) VALUES (?, ?, ?, ?, 'ACTIVE')")
        .run(fPick.name, fPick.gold, fPick.soul, now + 600000);
      await broadcastToFactions(sock, jid, { text: `🎣🌊 *EVENT KILAT: LOMBA MANCING MANIA (10 MENIT)!* 🌊🎣\nAir sungai bergolak hebat! **${fPick.name}** muncul ke permukaan!\n\n👉 Ketik **lombamancing** sekarang juga! Pemancing paling beruntung yang berhasil mengangkatnya langsung mendapat *🪙 ${fmt(fPick.gold)} Koin Pribadi + 🔮 ${fPick.soul} Soul Point*!` });
    }
  }

  // 6. AUTO-TOKO NPC (NOTIFIKASI HANYA KE GRUP FAKSI PENJUAL!)
  const hotCategory = db.prepare("SELECT val_text FROM system_state WHERE key = 'bursa_cat'").get()?.val_text || 'tani';
  const listings = db.prepare("SELECT * FROM npc_market").all();
  for (const item of listings) {
    const timeElapsed = (now - item.listed_at) / 1000;
    const unitPrice = item.price / Math.max(1, item.amount);
    const requiredWaitTime = Math.min(900, Math.max(45, (unitPrice / 500) * 15));
    if (timeElapsed >= requiredWaitTime) {
      const det = getItemDetails(item.item_code);
      const isBooming = det.category === hotCategory;
      const supplyMult = getMarketSupplyMultiplier(item.item_code);
      const finalGross = Math.floor(item.price * (isBooming ? 2 : 1) * supplyMult);
      const tax = Math.floor(finalGross * 0.1), netProfit = finalGross - tax;
      db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, ?, 0) ON CONFLICT DO UPDATE SET koin = koin + ?`).run(item.kingdom, tax, tax);
      db.prepare('UPDATE players SET gold = COALESCE(gold,0) + ? WHERE jid = ?').run(netProfit, item.seller_jid);
      db.prepare("DELETE FROM npc_market WHERE id = ?").run(item.id);
      recordMarketSale(item.item_code, item.amount, finalGross);
      const boomTxt = isBooming ? ` 🔥*(BONUS BURSA 2X!)*` : '';
      const penTxt = supplyMult < 1.0 ? ` 📉*(Inflasi Pasar ${Math.round(supplyMult * 100)}%)*` : '';
      await sendToFaction(sock, item.kingdom, jid, { text: `🛒 *KAFILAH NPC MEMBORONG!*\nDagangan *${fmt(item.amount)}x [${display(item.item_code)}]* milik warga ${item.kingdom.toUpperCase()} telah terjual!${boomTxt}${penTxt}\n💰 Profit Penjual: 🪙 ${fmt(netProfit)}\n🏛️ Pajak Kas (10%): 🪙 ${fmt(tax)}` });
    }
  }

  // 7. CUACA, BURSA, LELANG, KIAMAT (HP DINAMIS), CHEF MAIOR, MERCHANT, WAR & RAID (HP DINAMIS)
  let wState = db.prepare("SELECT * FROM system_state WHERE key = 'weather'").get();
  if ((!wState || (now - wState.val_num) >= 3600000) && wState?.val_text !== 'admin') {
    const naturalWeathers = ['sunny', 'windy', 'rainy', 'thunderstorm'];
    const nextW = naturalWeathers[Math.floor(Math.random() * naturalWeathers.length)];
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('weather', ?, ?)").run(nextW, now);
    const wInfo = WEATHER_DATA[nextW];
    await broadcastToFactions(sock, jid, { text: `🌦️ *PERUBAHAN CUACA DUNIA!* 🌦️\nCuaca saat ini berganti menjadi: *${wInfo.name}*\n✨ Efek Panen SDA: Peluang Mutasi *[${nextW.toUpperCase()}]* (Harga Jual & Kelezatan *x${wInfo.mult}*)!` });
  }

  let bursaState = db.prepare("SELECT * FROM system_state WHERE key = 'bursa_cat'").get();
  if (!bursaState || (now - bursaState.val_num) >= 7200000) {
    const cats = ['tani', 'mancing', 'nambang', 'lumber', 'diving', 'explore', 'olahan'];
    const hotCat = cats[Math.floor(Math.random() * cats.length)];
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('bursa_cat', ?, ?)").run(hotCat, now);
    await broadcastToFactions(sock, jid, { text: `📈 *DEMAM BURSA KOMODITAS!* 📈\nKafilah Kerajaan sedang memburu hasil divisi *[${hotCat.toUpperCase()}]*!\n💰 Harga jual barang kategori *${hotCat.toUpperCase()}* ke NPC naik **2x LIPAT** selama 2 jam ke depan! (Cek: *bursa*)` });
  }

  let activeAuction = db.prepare("SELECT * FROM black_market_auctions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
  if (activeAuction) {
    if (now >= activeAuction.end_time) {
      db.prepare("UPDATE black_market_auctions SET status = 'ENDED' WHERE id = ?").run(activeAuction.id);
      if (activeAuction.highest_bidder) {
        const winner = findPlayer(activeAuction.highest_bidder), wKing = activeAuction.highest_kingdom;
        if (activeAuction.item_type === 'hero') {
          db.prepare(`INSERT INTO kingdom_heroes (kingdom, hero_name, faction, stars, level, power, hp) VALUES (?, ?, ?, 6, 1, 60000, 15000) ON CONFLICT(kingdom, hero_name) DO UPDATE SET level = level + 3, power = power + 20000`).run(wKing, activeAuction.item_name, wKing);
        } else {
          db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, 3) ON CONFLICT DO UPDATE SET amount = amount + 3`).run(wKing, activeAuction.item_code);
        }
        await broadcastToFactions(sock, jid, { text: `🔨 *PALU LELANG GELAP DIKETUK!* 🔨\nPemenang: *${winner?.name || 'Sultan'}* (${wKing.toUpperCase()})\n🎁 Barang: *${activeAuction.item_name}*\n💰 Harga Akhir: 🪙 ${fmt(activeAuction.current_bid)} Koin!` });
      } else {
        await broadcastToFactions(sock, jid, { text: `🔨 *LELANG GELAP DITUTUP!* Tidak ada penawar yang berani memasang harga.` });
      }
    }
  } else {
    let lastAuc = db.prepare("SELECT end_time FROM black_market_auctions ORDER BY id DESC LIMIT 1").get();
    if (!lastAuc || (now - lastAuc.end_time) >= 14400000) {
      const aucPool = [
        { code: 'hero_guanyu_mythic', name: 'Dewa Perang Guan Yu (⭐6)', type: 'hero', start: 250000 },
        { code: 'persik_dewa_admin', name: '3x Persik Dewa [Mutasi Admin x5]', type: 'item', start: 200000 },
        { code: 'logam_mithril_admin', name: '3x Logam Mithril [Mutasi Admin x5]', type: 'item', start: 200000 }
      ];
      const pick = aucPool[Math.floor(Math.random() * aucPool.length)];
      db.prepare("INSERT INTO black_market_auctions (item_code, item_name, item_type, current_bid, end_time, status) VALUES (?, ?, ?, ?, ?, 'ACTIVE')").run(pick.code, pick.name, pick.type, pick.start, now + 300000);
      await broadcastToFactions(sock, jid, { text: `🏴‍☠️ *PASAR GELAP LINTAS FAKSI DIBUKA (5 MENIT)!* 🏴‍☠️\nBarang Langka: *${pick.name}*\n💰 Harga Awal: 🪙 ${fmt(pick.start)} Koin\n\nKetik *lelang* untuk cek posisi & *bid [jumlah_koin]* untuk menawar!` });
    }
  }

  let activeCataclysm = db.prepare("SELECT * FROM world_cataclysms WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
  if (activeCataclysm) {
    if (activeCataclysm.cur_cp >= activeCataclysm.req_cp && activeCataclysm.cur_items >= activeCataclysm.req_items) {
      db.prepare("UPDATE world_cataclysms SET status = 'VICTORY' WHERE id = ?").run(activeCataclysm.id);
      ['wei', 'shu', 'wu'].forEach(k => db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, 3000000, 0) ON CONFLICT DO UPDATE SET koin = koin + 3000000`).run(k));
      await broadcastToFactions(sock, jid, { text: `🌅 *DUNIA SELAMAT DARI KIAMAT!* 🌅\nPersatuan Wei, Shu, dan Wu berhasil memukul mundur *${activeCataclysm.title}*!\n🎁 Hadiah Persatuan: Seluruh Kas Faksi +🪙 3.000.000 Koin!` });
    } else if (now >= activeCataclysm.end_time) {
      db.prepare("UPDATE world_cataclysms SET status = 'FAILED' WHERE id = ?").run(activeCataclysm.id);
      db.prepare("UPDATE kingdom_buildings SET level = MAX(1, level - 1)").run();
      db.prepare("UPDATE kingdom_inventory SET amount = CAST(amount * 0.7 AS INTEGER) WHERE amount > 0").run();
      await broadcastToFactions(sock, jid, { text: `☄️💀 *MALAPETAKA MENIMPA DUNIA DYNASTY!* 💀☄️\nKetiga kerajaan gagal menahan *${activeCataclysm.title}*!\n• Seluruh Bangunan Kerajaan **turun 1 Level**!\n• **30% Stok Gudang** di Wei, Shu, dan Wu hangus terbakar!` });
    }
  } else {
    let lastCat = db.prepare("SELECT end_time FROM world_cataclysms ORDER BY id DESC LIMIT 1").get();
    if (!lastCat || (now - lastCat.end_time) >= 43200000) {
      const kiamatHP = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_kiamat'").get()?.val_num || 25000000;
      const disasters = [{ title: 'Kebangkitan Pasukan Iblis Dong Zhuo', items: 800 }, { title: 'Banjir Besar Sungai Kuning', items: 1000 }];
      const dis = disasters[Math.floor(Math.random() * disasters.length)];
      db.prepare("INSERT INTO world_cataclysms (title, req_cp, cur_cp, req_items, cur_items, end_time, status) VALUES (?, ?, 0, ?, 0, ?, 'ACTIVE')").run(dis.title, kiamatHP, dis.items, now + 3600000);
      await broadcastToFactions(sock, jid, { text: `🚨☄️ *PERINGATAN KIAMAT DUNIA (1 JAM)!* ☄️🚨\nAncaman: *${dis.title}* (Target Pertahanan: *${fmt(kiamatHP)} CP*)\nWei, Shu, dan Wu **WAJIB BERSATU** menahan serangan ini atau seluruh bangunan turun level & 30% gudang hangus!\n\nKetik *kiamat* untuk melihat syarat & menyumbang kekuatan!` });
    }
  }

  let chefState = db.prepare("SELECT * FROM system_state WHERE key = 'chef_maior'").get();
  if (chefState?.val_text === 'ACTIVE') {
    if (now - chefState.val_num >= 600000 && adminState?.val_text !== 'ACTIVE') {
      db.prepare("UPDATE system_state SET val_text = 'INACTIVE', val_num = ? WHERE key = 'chef_maior'").run(now);
      await broadcastToFactions(sock, jid, { text: `👨‍🍳 *CHEF MAIOR MENINGGALKAN RESTORAN!*\n"Waktu habis! Dapur kalian masih jauh dari standar bintang lima saya!"` });
    }
  } else if (!chefState || (now - chefState.val_num) >= 10800000) {
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('chef_maior', 'ACTIVE', ?)").run(now);
    await broadcastToFactions(sock, jid, { text: `👨‍🍳🔥 *CHEF MAIOR TIBA DI KERAJAAN (DURASI 10 MENIT)!* 🔥👨‍🍳\nKritikus kuliner paling kejam sedang duduk di meja juri!\n\n🍽️ Ketik: *hidangkan [nama_masakan]* (Peluang ACC: *1.5%*)\n🎁 Hadiah ACC: 🪙 2.000.000 Kas Faksi + 🪙 500.000 Pribadi + 🔮 50 Soul Point!` });
  }

  let merchState = db.prepare("SELECT * FROM system_state WHERE key = 'merchant'").get();
  if (!merchState || (now - merchState.val_num) >= 14400000) {
    db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('merchant', 'ACTIVE', ?)").run(now);
    db.prepare("DELETE FROM merchant_stock").run();
    [
      { code: 'persik_dewa_thunderstorm', stock: 5, price: 75000 },
      { code: 'logam_mithril_thunderstorm', stock: 5, price: 75000 },
      { code: 'mutiara_hati_samudra_rainy', stock: 8, price: 50000 },
      { code: 'kayu_dunia_yggdrasil_sunny', stock: 8, price: 50000 },
      { code: 'pil_keabadian_kuno_windy', stock: 10, price: 45000 }
    ].forEach(r => db.prepare("INSERT INTO merchant_stock (item_code, stock, price) VALUES (?, ?, ?)").run(r.code, r.stock, r.price));
    await broadcastToFactions(sock, jid, { text: `🐪 *MERCHANT KELILING MISTERIUS TIBA!*\nPedagang lintas benua membuka tenda berisi barang-barang bermutasi langka!\nKetik *merchant* untuk melihat stok dan *belimerchant [id] [jumlah]* sebelum kehabisan!` });
  }

  let legEvent = db.prepare("SELECT * FROM world_events WHERE event_type = 'HOURLY_LEGEND' ORDER BY id DESC LIMIT 1").get();
  if (!legEvent || (now - legEvent.spawn_time) > 43200000) {
    const item = LEGENDARY_ITEMS[Math.floor(Math.random() * LEGENDARY_ITEMS.length)];
    db.prepare("INSERT INTO world_events (event_type, item_code, spawn_time, claim_count, claimers) VALUES ('HOURLY_LEGEND', ?, ?, 0, '[]')").run(item, now);
    await broadcastToFactions(sock, jid, { text: `🌍 *PENGUMUMAN LANGIT!*\nArtefak *[${display(item)}]* jatuh ke bumi!\n2 Warga harus mengetik *rebut* untuk mengamankannya ke Gudang Faksi!` });
  }

  let activeWar = db.prepare("SELECT * FROM faction_wars WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
  if (activeWar) {
    if (now - activeWar.start_time >= 1800000) {
      let winner = 'wei', max = activeWar.wei_cp;
      if (activeWar.shu_cp > max) { winner = 'shu'; max = activeWar.shu_cp; }
      if (activeWar.wu_cp > max) { winner = 'wu'; max = activeWar.wu_cp; }
      db.prepare("UPDATE faction_wars SET status = 'ENDED' WHERE id = ?").run(activeWar.id);
      db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, 1500000, 0) ON CONFLICT DO UPDATE SET koin = koin + 1500000`).run(winner);
      await broadcastToFactions(sock, jid, { text: `🚩 *PERANG WILAYAH SELESAI!*\nWilayah *${display(activeWar.target_area)}* resmi diduduki oleh *${winner.toUpperCase()}*!\n🎁 Hadiah Kas Negara: 🪙 1.500.000 Koin.` });
    }
  } else {
    let lastWar = db.prepare("SELECT start_time FROM faction_wars ORDER BY id DESC LIMIT 1").get();
    if (!lastWar || (now - lastWar.start_time) > 21600000) {
      const cities = ['Tambang Emas Chang_an', 'Lumbung Gandum Hanzhong', 'Pelabuhan Dagang Jianye', 'Benteng Besi Hulao', 'Lembah Giok Jingzhou'];
      const city = cities[Math.floor(Math.random() * cities.length)];
      db.prepare("INSERT INTO faction_wars (target_area, start_time, status, participants) VALUES (?, ?, 'ACTIVE', '[]')").run(city, now);
      await broadcastToFactions(sock, jid, { text: `⚔️ *GENDERANG PERANG BERGEMA (30 MENIT)!*\nWilayah strategis *${display(city)}* sedang diperebutkan!\nKetik: *war* untuk mengirim pasukan!` });
    }
  }

  let activeRaid = db.prepare("SELECT * FROM raid_events WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
  if (activeRaid) {
    const totalDmg = activeRaid.wei_cp + activeRaid.shu_cp + activeRaid.wu_cp;
    const reqBossHP = num(activeRaid.boss_hp, 10000000);
    if (totalDmg >= reqBossHP || (now - activeRaid.start_time >= 1800000)) {
      db.prepare("UPDATE raid_events SET status = 'ENDED' WHERE id = ?").run(activeRaid.id);
      if (totalDmg >= reqBossHP) {
        let winner = 'wei', max = activeRaid.wei_cp;
        if (activeRaid.shu_cp > max) { winner = 'shu'; max = activeRaid.shu_cp; }
        if (activeRaid.wu_cp > max) { winner = 'wu'; max = activeRaid.wu_cp; }
        let baseRelic = activeRaid.reward_relic || `Pusaka_${activeRaid.boss_name.replace(/\s+/g,'_')}`;
        let finalRelic = baseRelic;
        if (db.prepare('SELECT 1 FROM kingdom_museum WHERE kingdom = ? AND relic_name = ?').get(winner, finalRelic)) {
          const count = db.prepare('SELECT COUNT(*) as c FROM kingdom_museum WHERE kingdom = ?').get(winner)?.c || 1;
          finalRelic = `${baseRelic}_Vol_${count + 1}`;
        }
        db.prepare(`INSERT INTO kingdom_museum (kingdom, relic_name) VALUES (?, ?)`).run(winner, finalRelic);
        db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, 1500000, 0) ON CONFLICT DO UPDATE SET koin = koin + 1500000`).run(winner);
        await broadcastToFactions(sock, jid, { text: `🐉 *EXPEDISI RAID DI ${activeRaid.location_name.toUpperCase()} TUNTAS!*\nFaksi *${winner.toUpperCase()}* memberikan serangan tertinggi dan menebas kepala *${activeRaid.boss_name}*!\n\n🏺 Artefak Baru: *[${display(finalRelic)}]* (+5.000 CP Permanen di Museum)\n🪙 Bonus Kas: +1.500.000 Koin!` });
      } else {
        await broadcastToFactions(sock, jid, { text: `🐉💨 *WORLD BOSS RAID MELARIKAN DIRI!*\nWaktu 30 menit habis dan total serangan ketiga faksi (${fmt(totalDmg)}/${fmt(reqBossHP)} CP) belum cukup untuk menumbangkan *${activeRaid.boss_name}*!` });
      }
    }
  } else {
    let lastRaid = db.prepare("SELECT start_time FROM raid_events ORDER BY id DESC LIMIT 1").get();
    if (!lastRaid || (now - lastRaid.start_time) > 7200000) {
      const raidHP = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_raid'").get()?.val_num || 10000000;
      const raidPool = [
        { name: 'Raja Naga Magma', loc: 'Kawah Gunung Berapi', relic: 'Jantung_Naga_Magma' },
        { name: 'Pohon Iblis Seribu Tahun', loc: 'Hutan Larangan Abadi', relic: 'Inti_Kayu_Iblis' },
        { name: 'Ratu Siren Laut Dalam', loc: 'Palung Samudra Biru', relic: 'Mahkota_Mutiara_Siren' },
        { name: 'Kaisar Tengkorak Kuno', loc: 'Makam Bawah Tanah', relic: 'Pedang_Kaisar_Tengkorak' },
        { name: 'Behemoth Pembelah Bumi', loc: 'Ngarai Jurang Neraka', relic: 'Tanduk_Behemoth_Emas' },
        { name: 'Garuda Petir Surgawi', loc: 'Puncak Awan Guntur', relic: 'Sayap_Petir_Garuda' },
        { name: 'Golem Giok Raksasa', loc: 'Kuil Reruntuhan Kuno', relic: 'Inti_Giok_Abadi' },
        { name: 'Ular Es Berkepala Sembilan', loc: 'Gletser Kutub Utara', relic: 'Taring_Hydra_Es' },
        { name: 'Jenderal Hantu Lu Bu', loc: 'Medan Perang Berdarah', relic: 'Tombak_Langit_Hitam' },
        { name: 'Rubah Ekor Sembilan', loc: 'Lembah Kabut Ilusi', relic: 'Bola_Roh_Rubah' }
      ];
      const sel = raidPool[Math.floor(Math.random() * raidPool.length)];
      db.prepare("INSERT INTO raid_events (boss_name, location_name, reward_relic, start_time, status, boss_hp, participants) VALUES (?, ?, ?, ?, 'ACTIVE', ?, '[]')").run(sel.name, sel.loc, sel.relic, now, raidHP);
      await broadcastToFactions(sock, jid, { text: `🔥 *WORLD BOSS RAID MUNCUL (30 MENIT)!* 🔥\n📍 Lokasi: *${sel.loc}*\n👹 Boss: *${sel.name}* (❤️ HP Boss: *${fmt(raidHP)} CP*)\n🏺 Hadiah Utama: *[${display(sel.relic)}]*\n\nKetik: *raid* untuk mengerahkan kekuatan faksi!` });
    }
  }
}
// === AKHIR BAGIAN 2 ===
// ==========================================
// 5. MAIN HANDLER V18 (EMPIRE ERA, ADMIN TOOLS, TARGETED NOTIFS & FUN SOCIAL)
// ==========================================
export async function handleGameMessage(sock, msg) {
  try {
    const jid = msg.key.remoteJid;
    if (!jid || !jid.endsWith('@g.us')) return;
    const m = msg.message;
    const rawText = m?.conversation || m?.extendedTextMessage?.text || '';
    if (!rawText.trim()) return;

    const rawSender = msg.key.participant || msg.participant || jid;
    const senderJid = normalizeJid(rawSender);
    const cleanText = rawText.trim(), lowerClean = cleanText.toLowerCase();
    const args = cleanText.split(/\s+/);
    const cmd = args[0]?.toLowerCase(), p1 = args[1]?.toLowerCase(), p2 = args[2]?.toLowerCase(), p3 = args[3]?.toLowerCase();
    const mentionedJid = m?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || '';

    // ====================================================
    // 1. FITUR SET GRUP (WEI, SHU, WU, COMMUNITY CENTER, SETTING)
    // ====================================================
    if (['setgrup', 'setgroup', 'setrole'].includes(cmd)) {
      const lastArg = args[args.length - 1];
      if (!ADMIN_ENABLED || lastArg !== ADMIN_PIN) {
        return safeSend(sock, jid, { text: `🔒 *AKSES DITOLAK!*\nFormat pengaturan grup:\n• \`setgrup wei [PIN_ADMIN]\`\n• \`setgrup shu [PIN_ADMIN]\`\n• \`setgrup wu [PIN_ADMIN]\`\n• \`setgrup community center [PIN_ADMIN]\`\n• \`setgrup setting [PIN_ADMIN]\`` });
      }
      let targetRole = p1 === 'community' ? 'community' : p1;
      if (!['wei', 'shu', 'wu', 'community', 'setting'].includes(targetRole)) {
        return safeSend(sock, jid, { text: `⚠️ Pilihan role grup hanya: *wei*, *shu*, *wu*, *community center*, atau *setting*!` });
      }
      db.prepare('INSERT OR REPLACE INTO system_groups (jid, role) VALUES (?, ?)').run(jid, targetRole);
      return safeSend(sock, jid, { text: `✅ *KONFIGURASI GRUP BERHASIL!*\nGrup ini resmi ditetapkan sebagai:\n🏛️ **${KINGDOM_TRAITS[targetRole].name.toUpperCase()}** (Role: \`${targetRole}\`)\n\nKetik *menu* untuk melihat daftar komando di ruangan ini!` });
    }

    // ====================================================
    // 2. ADMIN ABUSE (PIN dari env DYNASTY_ADMIN_PIN)
    // ====================================================
    if (ADMIN_ENABLED && lowerClean === `start admin abuse ${ADMIN_PIN}`) {
      const now = Date.now();
      db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('admin_abuse', 'ACTIVE', ?)").run(now);
      db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('weather', 'admin', ?)").run(now);
      db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('chef_maior', 'ACTIVE', ?)").run(now);
      const item = LEGENDARY_ITEMS[Math.floor(Math.random() * LEGENDARY_ITEMS.length)];
      db.prepare("INSERT INTO world_events (event_type, item_code, spawn_time, claim_count, claimers) VALUES ('HOURLY_LEGEND', ?, ?, 0, '[]')").run(`${item}_admin`, now);
      ['wei', 'shu', 'wu'].forEach(k => db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, 2000000, 0) ON CONFLICT DO UPDATE SET koin = koin + 2000000`).run(k));
      return broadcastToFactions(sock, jid, { text: `⚡🌌 *PERINGATAN LANGIT: ADMIN ABUSE DIAKTIFKAN (15 MENIT)!* 🌌⚡\nSang Pencipta turun tangan mengguncang dunia The Dynasty!\n\n✨ *Efek Aktif Sekarang:*\n1️⃣ Cuaca berubah menjadi *🌌 Admin Blessing (Mutasi x5.0)*!\n2️⃣ Artefak Dewa *[${display(item)}_ADMIN]* jatuh! (Ketik *rebut*)\n3️⃣ *Chef Maior* dipanggil paksa ke meja juri! (Ketik *hidangkan*)\n4️⃣ Seluruh Kas Kerajaan menerima subsidi *+🪙 2.000.000 Koin*!\n\n_(Otomatis berhenti dalam 15 menit atau ketik: stop admin abuse [PIN_ADMIN])_` });
    }

    if (ADMIN_ENABLED && lowerClean === `stop admin abuse ${ADMIN_PIN}`) {
      const now = Date.now();
      db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('admin_abuse', 'INACTIVE', ?)").run(now);
      db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('weather', 'sunny', ?)").run(now);
      db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('chef_maior', 'INACTIVE', ?)").run(now);
      return broadcastToFactions(sock, jid, { text: `🛑 *ADMIN ABUSE DIHENTIKAN OLEH PENCIPTA!*\nLangit kembali tenang. Cuaca telah dinormalkan ke *☀️ Sunny* dan Chef Maior kembali ke istana.` });
    }

    const grpRole = getGroupRole(jid);
    const isAdminPin = ADMIN_ENABLED && args[args.length - 1] === ADMIN_PIN;
    const isAdminAuthorized = grpRole === 'setting' || isAdminPin;

    // ====================================================
    // 3. ADMIN TOOLS LENGKAP (SETBOSS, CEKID, GIVE, SETCP, SETKAS)
    // ====================================================
    if (['setboss', 'cekid', 'give', 'setcp', 'setkas', 'admin'].includes(cmd) && isAdminAuthorized) {
      const subCmd = cmd === 'admin' ? p1 : cmd;
      const a1 = cmd === 'admin' ? p2 : p1;
      const a2 = cmd === 'admin' ? p3 : p2;
      const a3 = cmd === 'admin' ? args[4]?.toLowerCase() : p3;

      if (subCmd === 'setboss') {
        const bType = a1;
        const hpVal = parseInt(a2);
        if (!['raid', 'kiamat', 'invasi'].includes(bType) || isNaN(hpVal) || hpVal < 10000) {
          return safeSend(sock, jid, { text: `⚙️ *FORMAT SET HP/CP BOSS:*\n• \`setboss raid [jumlah_cp]\`\n• \`setboss kiamat [jumlah_cp]\`\n• \`setboss invasi [jumlah_cp]\`\n_(Di luar grup setting tambahkan [PIN_ADMIN] di akhir)_` });
        }
        db.prepare(`INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES (?, ?, ?)`).run(`boss_hp_${bType}`, bType.toUpperCase(), hpVal);
        if (bType === 'raid') db.prepare("UPDATE raid_events SET boss_hp = ? WHERE status = 'ACTIVE'").run(hpVal);
        if (bType === 'kiamat') db.prepare("UPDATE world_cataclysms SET req_cp = ? WHERE status = 'ACTIVE'").run(hpVal);
        if (bType === 'invasi') db.prepare("UPDATE foreign_invasions SET req_cp = ? WHERE status = 'ACTIVE'").run(hpVal);
        return safeSend(sock, jid, { text: `✅ *SKALA BOSS DIPERBARUI!*\nHP/Target CP untuk **${bType.toUpperCase()}** resmi diatur ke: **⚔️ ${fmt(hpVal)} CP** (Berlaku untuk boss aktif & selanjutnya)!` });
      }

      if (subCmd === 'cekid' || subCmd === 'cek') {
        const searchTarget = mentionedJid || a1 || '';
        if (!searchTarget) return safeSend(sock, jid, { text: `🔍 Format: *cekid @tag* atau *cekid [nama/nomor]*` });
        const tPlayer = findPlayer('', searchTarget);
        if (!tPlayer) return safeSend(sock, jid, { text: `⚠️ Data pemain tidak ditemukan di database!` });
        const tMem = findKingdomMember(tPlayer.jid);
        const tWep = db.prepare('SELECT * FROM sentient_weapons WHERE owner_jid = ?').get(tPlayer.jid);
        let txt = `🕵️‍♂️ *DATA INSPEKSI ADMIN (CEK ID)* 🕵️‍♂️\n\n`;
        txt += `• *JID Database:* \`${tPlayer.jid}\`\n`;
        txt += `• *Nama Warga:* ${tPlayer.name}\n`;
        txt += `• *Kerajaan:* ${tMem ? tMem.kingdom.toUpperCase() : 'Belum Join'}\n`;
        txt += `• *Combat Power:* ⚔️ ${fmt(tPlayer.combat_power)} CP\n`;
        txt += `• *Emas Pribadi:* 🪙 ${fmt(tPlayer.gold)} Koin\n`;
        txt += `• *Soul Point:* 🔮 ${fmt(tPlayer.soul_points)} Point\n`;
        txt += `• *Alam Kultivasi:* Lv.${num(tPlayer.cultivation_realm, 1)} (${fmt(tPlayer.cultivation_qi)} Qi)\n`;
        txt += `• *Lantai Tower:* Lantai ${num(tPlayer.tower_floor, 1)}\n`;
        txt += `• *Status Penjara:* ${tPlayer.prison_status ? `Dipenjara di ${tPlayer.prison_status.toUpperCase()}` : 'Bebas'}\n`;
        if (tWep) txt += `• *Pusaka:* ${tWep.weapon_name} (+${tWep.overcharge_lvl} | Lv.${tWep.level})`;
        return safeSend(sock, jid, { text: txt });
      }

      if (subCmd === 'give') {
        const target = findPlayer('', mentionedJid || a1);
        if (!target) return safeSend(sock, jid, { text: `🎁 *FORMAT ADMIN GIVE:*\n• \`give @tag koin [jumlah]\`\n• \`give @tag cp [jumlah]\`\n• \`give @tag soul [jumlah]\`\n• \`give @tag item [nama_barang] [jumlah]\`` });
        const giveType = a2;
        if (giveType === 'koin' || giveType === 'gold') {
          const amt = parseInt(a3);
          if (isNaN(amt)) return safeSend(sock, jid, { text: `⚠️ Masukkan jumlah koin!` });
          db.prepare('UPDATE players SET gold = COALESCE(gold,0) + ? WHERE jid = ?').run(amt, target.jid);
          return safeSend(sock, jid, { text: `✅ Berhasil memberikan *+🪙 ${fmt(amt)} Koin* kepada *${target.name}*!` });
        }
        if (giveType === 'cp') {
          const amt = parseInt(a3);
          if (isNaN(amt)) return safeSend(sock, jid, { text: `⚠️ Masukkan jumlah CP!` });
          db.prepare('UPDATE players SET combat_power = COALESCE(combat_power,500) + ? WHERE jid = ?').run(amt, target.jid);
          return safeSend(sock, jid, { text: `✅ Berhasil menambahkan *+⚔️ ${fmt(amt)} CP* kepada *${target.name}*!` });
        }
        if (giveType === 'soul') {
          const amt = parseInt(a3);
          if (isNaN(amt)) return safeSend(sock, jid, { text: `⚠️ Masukkan jumlah Soul Point!` });
          db.prepare('UPDATE players SET soul_points = COALESCE(soul_points,0) + ? WHERE jid = ?').run(amt, target.jid);
          return safeSend(sock, jid, { text: `✅ Berhasil memberikan *+🔮 ${fmt(amt)} Soul Point* kepada *${target.name}*!` });
        }
        if (giveType === 'item') {
          const itemCode = a3;
          const amt = parseInt(args[cmd === 'admin' ? 5 : 4]) || 1;
          const tMem = findKingdomMember(target.jid);
          const targetKing = tMem ? tMem.kingdom : (['wei', 'shu', 'wu'].includes(grpRole) ? grpRole : 'wei');
          if (!itemCode) return safeSend(sock, jid, { text: `⚠️ Format: \`give @tag item [nama_barang] [jumlah]\`` });
          db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(targetKing, itemCode, amt, amt);
          return safeSend(sock, jid, { text: `✅ Berhasil mengirim *+${fmt(amt)}x [${display(itemCode)}]* ke Gudang Kerajaan *${targetKing.toUpperCase()}* (via *${target.name}*)!` });
        }
      }

      if (subCmd === 'setcp') {
        const target = findPlayer('', mentionedJid || a1);
        const val = parseInt(a2);
        if (!target || isNaN(val)) return safeSend(sock, jid, { text: `⚙️ Format: \`setcp @tag [jumlah_cp_baru]\`` });
        db.prepare('UPDATE players SET combat_power = ? WHERE jid = ?').run(val, target.jid);
        return safeSend(sock, jid, { text: `✅ Combat Power *${target.name}* diatur menjadi *⚔️ ${fmt(val)} CP*!` });
      }

      if (subCmd === 'setkas') {
        const kTarget = a1;
        const val = parseInt(a2);
        if (!['wei', 'shu', 'wu'].includes(kTarget) || isNaN(val)) return safeSend(sock, jid, { text: `⚙️ Format: \`setkas [wei/shu/wu] [jumlah_koin]\`` });
        db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, ?, 0) ON CONFLICT DO UPDATE SET koin = ?`).run(kTarget, val, val);
        return safeSend(sock, jid, { text: `✅ Kas Kerajaan *${kTarget.toUpperCase()}* diatur menjadi *🪙 ${fmt(val)} Koin*!` });
      }
    }

    // ====================================================
    // 4. RUANG KENDALI ADMIN (ROLE: SETTING)
    // ====================================================
    if (grpRole === 'setting') {
      const now = Date.now();
      if (['help', 'menu', 'panel', 'status'].includes(cmd)) {
        const gList = db.prepare('SELECT * FROM system_groups').all();
        const kWei = db.prepare("SELECT koin, royal_bonds FROM kingdom_treasury WHERE kingdom = 'wei'").get() || { koin: 0, royal_bonds: 0 };
        const kShu = db.prepare("SELECT koin, royal_bonds FROM kingdom_treasury WHERE kingdom = 'shu'").get() || { koin: 0, royal_bonds: 0 };
        const kWu = db.prepare("SELECT koin, royal_bonds FROM kingdom_treasury WHERE kingdom = 'wu'").get() || { koin: 0, royal_bonds: 0 };
        const totalP = db.prepare('SELECT COUNT(*) as c FROM players').get()?.c || 0;
        const curW = db.prepare("SELECT val_text FROM system_state WHERE key = 'weather'").get()?.val_text || 'sunny';
        const hpRaid = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_raid'").get()?.val_num || 10000000;
        const hpKiamat = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_kiamat'").get()?.val_num || 25000000;
        const hpInvasi = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_invasi'").get()?.val_num || 12000000;

        let txt = `⚙️ *RUANG KENDALI ADMIN (SETTING PANEL V18)* ⚙️\n\n`;
        txt += `📊 *Statistik Dunia & Kas Negara:*\n`;
        txt += `• Total Pemain: *${fmt(totalP)} Warga* | Cuaca: *${WEATHER_DATA[curW]?.name || curW}*\n`;
        txt += `• Cao Wei: *🪙 ${fmt(kWei.koin)}* (Obligasi: ${fmt(kWei.royal_bonds)})\n`;
        txt += `• Shu Han: *🪙 ${fmt(kShu.koin)}* (Obligasi: ${fmt(kShu.royal_bonds)})\n`;
        txt += `• Eastern Wu: *🪙 ${fmt(kWu.koin)}* (Obligasi: ${fmt(kWu.royal_bonds)})\n\n`;
        txt += `👹 *Skala HP/CP Boss Saat Ini:*\n`;
        txt += `• Raid Boss: *⚔️ ${fmt(hpRaid)} CP*\n`;
        txt += `• Kiamat Dunia: *⚔️ ${fmt(hpKiamat)} CP*\n`;
        txt += `• Invasi Asing: *⚔️ ${fmt(hpInvasi)} CP*\n\n`;
        txt += `🛠️ *Admin Tools Pemain & Boss:*\n`;
        txt += `• \`cekid [nama/@tag]\` — Cek detail JID & database pemain\n`;
        txt += `• \`give [nama/@tag] [koin/cp/soul] [jml]\` — Beri hadiah ke pemain\n`;
        txt += `• \`give [nama/@tag] item [kode_item] [jml]\` — Kirim barang\n`;
        txt += `• \`setcp [nama/@tag] [jml]\` — Atur CP pemain\n`;
        txt += `• \`setkas [wei/shu/wu] [jml]\` — Kalibrasi Kas Negara\n`;
        txt += `• \`setboss [raid/kiamat/invasi] [jml_cp]\` — Atur HP Boss\n\n`;
        txt += `⚡ *Pemicu Event Instan:*\n`;
        txt += `• \`forceraid\` | \`forcewar\` | \`forcechef\` | \`forcekiamat\`\n`;
        txt += `• \`forcelelang\` | \`forcekontrak\` | \`forceinvasi [wei/shu/wu]\` | \`forcemancing\`\n`;
        txt += `• \`setcuaca [sunny/windy/rainy/thunderstorm/admin]\`\n`;
        txt += `• \`start admin abuse [PIN_ADMIN]\` | \`stop admin abuse [PIN_ADMIN]\``;
        return safeSend(sock, jid, { text: txt });
      }
      if (cmd === 'setcuaca' && WEATHER_DATA[p1]) {
        db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('weather', ?, ?)").run(p1, now);
        await broadcastToFactions(sock, jid, { text: `🌦️ *INTERVENSI LANGIT!* Admin mengubah cuaca dunia menjadi *${WEATHER_DATA[p1].name}*!` });
        return safeSend(sock, jid, { text: `✅ Cuaca berhasil diubah ke *${p1.toUpperCase()}*!` });
      }
      if (cmd === 'forcechef') {
        db.prepare("INSERT OR REPLACE INTO system_state (key, val_text, val_num) VALUES ('chef_maior', 'ACTIVE', ?)").run(now);
        await broadcastToFactions(sock, jid, { text: `👨‍🍳🔥 *CHEF MAIOR TIBA DI KERAJAAN (DURASI 10 MENIT)!* 🔥👨‍🍳\nKetik *hidangkan [nama_masakan]* sekarang!` });
        return safeSend(sock, jid, { text: `✅ Chef Maior berhasil dipanggil!` });
      }
      if (cmd === 'forceraid') {
        const raidHP = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_raid'").get()?.val_num || 10000000;
        db.prepare("UPDATE raid_events SET status = 'ENDED' WHERE status = 'ACTIVE'").run();
        db.prepare("INSERT INTO raid_events (boss_name, location_name, reward_relic, start_time, status, boss_hp, participants) VALUES ('Raja Naga Magma', 'Kawah Gunung Berapi', 'Jantung_Naga_Magma', ?, 'ACTIVE', ?, '[]')").run(now, raidHP);
        await broadcastToFactions(sock, jid, { text: `🔥 *WORLD BOSS RAID MUNCUL (DIPICU ADMIN)!* 🔥\n👹 Boss: *Raja Naga Magma* (HP: ${fmt(raidHP)} CP) | Ketik *raid* sekarang!` });
        return safeSend(sock, jid, { text: `✅ Event Raid berhasil dipicu!` });
      }
      if (cmd === 'forcewar') {
        db.prepare("UPDATE faction_wars SET status = 'ENDED' WHERE status = 'ACTIVE'").run();
        db.prepare("INSERT INTO faction_wars (target_area, start_time, status, participants) VALUES ('Benteng Besi Hulao', ?, 'ACTIVE', '[]')").run(now);
        await broadcastToFactions(sock, jid, { text: `⚔️ *GENDERANG PERANG BERGEMA (DIPICU ADMIN)!*\nWilayah *BENTENG BESI HULAO* diperebutkan! Ketik *war*!` });
        return safeSend(sock, jid, { text: `✅ Event War berhasil dipicu!` });
      }
      if (cmd === 'forcekiamat') {
        const kiamatHP = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_kiamat'").get()?.val_num || 25000000;
        db.prepare("UPDATE world_cataclysms SET status = 'ENDED' WHERE status = 'ACTIVE'").run();
        db.prepare("INSERT INTO world_cataclysms (title, req_cp, cur_cp, req_items, cur_items, end_time, status) VALUES ('Kebangkitan Pasukan Iblis Dong Zhuo', ?, 0, 800, 0, ?, 'ACTIVE')").run(kiamatHP, now + 3600000);
        await broadcastToFactions(sock, jid, { text: `🚨☄️ *PERINGATAN KIAMAT DUNIA (DIPICU ADMIN)!* ☄️🚨\nKetik *kiamat* untuk menahan serangan *Kebangkitan Pasukan Iblis Dong Zhuo* (${fmt(kiamatHP)} CP)!` });
        return safeSend(sock, jid, { text: `✅ Bencana Kiamat berhasil dipicu!` });
      }
      if (cmd === 'forcelelang') {
        db.prepare("UPDATE black_market_auctions SET status = 'ENDED' WHERE status = 'ACTIVE'").run();
        db.prepare("INSERT INTO black_market_auctions (item_code, item_name, item_type, current_bid, end_time, status) VALUES ('hero_guanyu_mythic', 'Dewa Perang Guan Yu (⭐6)', 'hero', 250000, ?, 'ACTIVE')").run(now + 300000);
        await broadcastToFactions(sock, jid, { text: `🏴‍☠️ *PASAR GELAP LINTAS FAKSI DIBUKA (5 MENIT)!*\nBarang: *Dewa Perang Guan Yu (⭐6)* | Harga Awal: 🪙 250.000 Koin!\nKetik *lelang* & *bid [koin]*!` });
        return safeSend(sock, jid, { text: `✅ Lelang Gelap berhasil dibuka!` });
      }
      if (cmd === 'forcekontrak') {
        refreshForeignContracts(now);
        await broadcastToFactions(sock, jid, { text: `🗺️🚢 *12 KONTRAK DAGANG INTERNASIONAL DIPERBARUI OLEH ADMIN!* 🚢🗺️\nKetik *peta* atau *kontrak* untuk melihat pesanan terbaru!` });
        return safeSend(sock, jid, { text: `✅ 12 Kontrak negara asing berhasil diperbarui!` });
      }
      if (cmd === 'forceinvasi') {
        const tKing = ['wei', 'shu', 'wu'].includes(p1) ? p1 : 'shu';
        const nat = WORLD_NATIONS[Math.floor(Math.random() * WORLD_NATIONS.length)];
        const invHP = db.prepare("SELECT val_num FROM system_state WHERE key = 'boss_hp_invasi'").get()?.val_num || 12000000;
        db.prepare("UPDATE foreign_invasions SET status = 'ENDED' WHERE status = 'ACTIVE'").run();
        db.prepare("INSERT INTO foreign_invasions (nation_name, target_kingdom, req_cp, cur_cp, participants, end_time, status) VALUES (?, ?, ?, 0, '[]', ?, 'ACTIVE')")
          .run(nat.name, tKing, invHP, now + 1800000);
        await sendToFaction(sock, tKing, jid, { text: `🚨⚔️ *INVASI NEGARA ASING (DIPICU ADMIN)!* ⚔️🚨\nArmada *${nat.name}* (${fmt(invHP)} CP) menyerang **${KINGDOM_TRAITS[tKing].name.toUpperCase()}**!\nKetik *bertahan* untuk menghalau penjajah!` });
        return safeSend(sock, jid, { text: `✅ Invasi Negara Asing khusus ke grup ${tKing.toUpperCase()} berhasil dipicu!` });
      }
      if (cmd === 'forcemancing') {
        db.prepare("UPDATE fishing_frenzy SET status = 'ENDED' WHERE status = 'ACTIVE'").run();
        db.prepare("INSERT INTO fishing_frenzy (fish_name, reward_gold, reward_soul, end_time, status) VALUES ('🐉 Naga Air Emas Sungai Kuning', 350000, 40, ?, 'ACTIVE')").run(now + 600000);
        await broadcastToFactions(sock, jid, { text: `🎣🌊 *EVENT KILAT: LOMBA MANCING MANIA DIBUKA ADMIN (10 MENIT)!* 🌊🎣\nKetik **lombamancing** sekarang untuk menangkap *🐉 Naga Air Emas Sungai Kuning*!` });
        return safeSend(sock, jid, { text: `✅ Lomba Mancing Mania berhasil dipicu!` });
      }
    }

    const validCommands = [
      'daftar','register','join','khianati','belot','gantinama','changename','help','menu','profil','me','kultivasi','terobosan','profesi','job','hero','heroes','upgrade',
      'kas','obligasi','sumbang','gudang','lebur','recycle','tani','mancing','nambang','lumber','diving','explore','masak','tempa','resep',
      'jual','market','marketsummary','ringkasanpasar','war','rebut','raid','sabotase','tebus','museum','pet','hewan','kasihmakan','feed','riaspet','kontespet','misi',
      'setor','bangunan','build','air','api','sacrifice','korban','soulshop','soulbuy','cuaca','weather',
      'chef','hidangkan','merchant','belimerchant','lombamasak','tower',
      'absen','daily','dailymisi','bursa','lelang','bid','overcharge','gelar','top',
      'menyusup','intel','sidang','setuju','tolak','santet','assassin','kiamat','pusaka','beri_darah','duel',
      'peta','negara','kontrak','pelabuhan','kirimkapal','ekspor','kawal','invasi','bertahan',
      'perjamuan','pesta','makanpesta','gabungpesta','lombamancing'
    ];
    if (!validCommands.includes(cmd)) return;

    if (!['wei', 'shu', 'wu', 'community', 'setting'].includes(grpRole)) return;

    let player = findPlayer(senderJid);

    // ====================================================
    // 5. PERBAIKAN MUTLAK `daftar` (100% LANGSUNG TEMBUS)
    // ====================================================
    if (['daftar', 'register'].includes(cmd)) {
      if (player) {
        const existingMember = findKingdomMember(player.jid);
        const faksiInfo = existingMember ? `Anda sudah tergabung di faksi *${KINGDOM_TRAITS[existingMember.kingdom]?.name || existingMember.kingdom.toUpperCase()}*. Ketik *menu* untuk bermain!` : `Silakan ketik *join* (atau *join [wei/shu/wu]* di Community Center) untuk mengabdi pada kerajaan!`;
        return safeSend(sock, jid, { text: `✅ Halo *${player.name}*, KTP warga Anda sudah aktif!\n${faksiInfo}` });
      }
      const pushName = args.slice(1).join(' ').trim() || msg.pushName || 'Pengembara';
      const created = safeRegisterPlayer(senderJid, pushName);
      const nextStep = ['wei', 'shu', 'wu'].includes(grpRole) ? `Ketik *join* sekarang untuk mengucap Sumpah Darah di kerajaan *${KINGDOM_TRAITS[grpRole].name}*!` : `Ketik *join [wei/shu/wu]* untuk memilih kerajaan pengabdian Anda!`;
      return safeSend(sock, jid, { text: `📜 *PENDAFTARAN WARGA BERHASIL!*\nSelamat datang di dunia The Dynasty, *${created.name}*!\n\n🎁 *Modal Awal Diberikan:*\n• ⚔️ Combat Power: 500 CP\n• 🪙 Emas Pribadi: 5.000 Koin\n• 🔮 Soul Point: 15 Point\n\n👉 *Langkah Selanjutnya:* ${nextStep}` });
    }

    if (!player) {
      return safeSend(sock, jid, { text: `👋 Halt, Pengembara Baru!\nAnda belum memiliki KTP di buku kependudukan dunia.\n\n📌 Ketik: *daftar* (atau *daftar [nama_anda]*)\nSetelah terdaftar, baru ketik *join* untuk masuk ke faksi kerajaan!` });
    }

    const now = Date.now();
    if (num(player.suspended_until) > now) return;
    let msgReset = num(player.last_msg_reset, now), msgCount = num(player.msg_count, 0);
    if (now - msgReset > 1800000) { msgCount = 1; msgReset = now; } else { msgCount++; }
    if (msgCount > 500) {
      db.prepare('UPDATE players SET suspended_until = ?, msg_count = 0 WHERE jid = ?').run(now + 1800000, player.jid);
      return safeSend(sock, jid, { text: `🚨 *SUSPENSI OTOMATIS!*\n*${player.name}* terdeteksi spam (>500 pesan/30 menit). Akun dibekukan selama 30 menit!` });
    }
    db.prepare('UPDATE players SET msg_count = ?, last_msg_reset = ? WHERE jid = ?').run(msgCount, msgReset, player.jid);

    if (player.prison_status && !lowerClean.startsWith('tebus')) {
      return safeSend(sock, jid, { text: `⛓️ Anda sedang dipenjara oleh faksi ${player.prison_status.toUpperCase()}! Minta rekan faksi mengetik *tebus @tag*.` });
    }

    await processBackgroundJobs(sock, jid);

    // FITUR BARU V18: GANTI NAMA PLAYER (`gantinama` / `changename`)
    if (['gantinama', 'changename'].includes(cmd)) {
      const newName = args.slice(1).join(' ').trim();
      if (!newName || newName.length < 3 || newName.length > 30) {
        return safeSend(sock, jid, { text: `🪪 *LAYANAN GANTI NAMA KEPENDUDUKAN*\nFormat: *changename [nama_baru]* (3–30 karakter)\n💰 Biaya Administrasi: *🪙 10.000 Koin Pribadi*` });
      }
      if (num(player.gold) < 10000) {
        return safeSend(sock, jid, { text: `⚠️ Koin pribadi Anda kurang! Butuh *🪙 10.000 Koin* untuk mengganti nama.` });
      }
      const oldName = player.name;
      db.prepare('UPDATE players SET name = ?, gold = gold - 10000 WHERE jid = ?').run(newName, player.jid);
      return safeSend(sock, jid, { text: `🪪✨ *PERUBAHAN NAMA RESMI!* ✨🪪\nWarga *${oldName}* kini resmi berganti nama menjadi **${newName}**!\n(-🪙 10.000 Koin Administrasi)` });
    }

    let member = findKingdomMember(player.jid);

    // ====================================================
    // 6. PERBAIKAN MUTLAK `join` & `khianati`
    // ====================================================
    if (cmd === 'join') {
      const targetFaction = ['wei', 'shu', 'wu'].includes(p1) ? p1 : (['wei', 'shu', 'wu'].includes(grpRole) ? grpRole : null);
      if (!targetFaction) {
        return safeSend(sock, jid, { text: `🏛️ Sebutkan kerajaan tujuan Anda!\nKetik: *join wei* / *join shu* / *join wu*` });
      }
      if (member) {
        if (member.kingdom !== targetFaction) {
          return safeSend(sock, jid, { text: `⚠️ *${player.name}*, Anda sudah tercatat sebagai warga *${KINGDOM_TRAITS[member.kingdom]?.name || member.kingdom.toUpperCase()}*!\n\n🗡️ Jika ingin pindah ke *${KINGDOM_TRAITS[targetFaction].name}*, ketik:\n👉 *khianati ${targetFaction}*` });
        }
        return safeSend(sock, jid, { text: `🛡️ *${player.name}*, Anda sudah resmi menjadi warga *${KINGDOM_TRAITS[member.kingdom].name}*! Ketik *menu* untuk mulai beraktivitas.` });
      }

      member = safeJoinKingdom(player.jid, targetFaction, num(player.combat_power, 500));
      let totalHero = 0, totalItem = 0;
      try {
        db.prepare('SELECT * FROM player_heroes WHERE player_jid = ?').all(player.jid).forEach(h => {
          db.prepare(`INSERT INTO kingdom_heroes (kingdom, hero_name, faction, stars, level, power, hp) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(kingdom, hero_name) DO UPDATE SET level = level + 1, power = power + 1500`).run(targetFaction, h.hero_name, h.faction, h.stars, h.level, h.power, h.hp);
          db.prepare(`DELETE FROM player_heroes WHERE id = ?`).run(h.id); totalHero++;
        });
      } catch(e) {}
      try {
        db.prepare('SELECT * FROM inventory WHERE player_jid = ?').all(player.jid).forEach(i => {
          db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(targetFaction, i.item_code, i.amount, i.amount);
          db.prepare(`DELETE FROM inventory WHERE player_jid = ? AND item_code = ?`).run(player.jid, i.item_code); totalItem += i.amount;
        });
      } catch(e) {}

      let rep = `🛡️ Sumpah Darah diucapkan! *${player.name}* resmi menjadi warga *${KINGDOM_TRAITS[targetFaction].name}*.`;
      if (totalHero > 0 || totalItem > 0) {
        rep += `\n\n🎁 *TRANSMIGRASI ASET SELESAI!*\n• 🦸‍♂️ ${totalHero} Hero masuk Barak Nasional\n• 📦 ${fmt(totalItem)} Barang masuk Gudang Kerajaan`;
      }
      return safeSend(sock, jid, { text: rep });
    }

    if (!member) {
      const hintJoin = ['wei', 'shu', 'wu'].includes(grpRole) ? `*join*` : `*join [wei/shu/wu]*`;
      return safeSend(sock, jid, { text: `⚠️ Halo *${player.name}*, KTP Anda sudah aktif tapi belum bergabung ke kerajaan!\n👉 Silakan ketik ${hintJoin} terlebih dahulu.` });
    }

    if (['khianati', 'belot'].includes(cmd)) {
      if (!['wei', 'shu', 'wu'].includes(p1)) {
        return safeSend(sock, jid, { text: `🗡️ *PROSEDUR PEMBELOTAN KERAJAAN*\nKetik: *khianati [wei/shu/wu]*\n• Cooldown: 72 Jam | Pajak Pengkhianat: 30% Koin Pribadi disita untuk Kas Kerajaan lama.` });
      }
      if (member.kingdom === p1) return safeSend(sock, jid, { text: `⚠️ Anda sudah berada di kerajaan *${KINGDOM_TRAITS[p1].name}*!` });
      const cooldownMs = 259200000, lastBetray = num(player.last_betray_time, 0);
      if (now - lastBetray < cooldownMs) {
        const hoursLeft = Math.ceil((cooldownMs - (now - lastBetray)) / 3600000);
        return safeSend(sock, jid, { text: `⏳ *GERBANG PERBATASAN DIJAGA KETAT!* Tunggu **${hoursLeft} jam lagi** sebelum bisa membelot kembali!` });
      }
      const oldKingdom = member.kingdom, penaltyGold = Math.floor(num(player.gold, 0) * 0.30);
      db.prepare('UPDATE players SET gold = MAX(0, gold - ?), last_betray_time = ? WHERE jid = ?').run(penaltyGold, now, player.jid);
      db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, ?, 0) ON CONFLICT DO UPDATE SET koin = koin + ?`).run(oldKingdom, penaltyGold, penaltyGold);
      db.prepare('UPDATE kingdom_members SET kingdom = ?, afk_activity = NULL, afk_start_time = 0, joined_at = ? WHERE jid = ?').run(p1, Math.floor(now / 1000), member.jid);
      db.prepare('DELETE FROM espionage_agents WHERE jid = ?').run(player.jid);
      await broadcastToFactions(sock, jid, { text: `🗡️🔥 *BERITA PENGKHIANATAN BESAR!* 🔥🗡️\n*${player.name}* merobek panji **${KINGDOM_TRAITS[oldKingdom].name.toUpperCase()}** dan membelot ke **${KINGDOM_TRAITS[p1].name.toUpperCase()}**!\n💰 Harta disita faksi lama: *🪙 ${fmt(penaltyGold)} Koin*.` });
      return;
    }

    const activeKingdom = ['wei', 'shu', 'wu'].includes(grpRole) ? grpRole : member.kingdom;

    // CEK PENGKHIANATAN PUSAKA BERJIWA (JIKA MALAS BERTARUNG > 48 JAM)
    let myWeapon = db.prepare('SELECT * FROM sentient_weapons WHERE owner_jid = ?').get(player.jid);
    if (myWeapon && (now - num(myWeapon.last_battle, now)) > 172800000) {
      const newLoyalty = Math.max(0, num(myWeapon.loyalty, 100) - 35);
      if (newLoyalty === 0) {
        db.prepare('DELETE FROM sentient_weapons WHERE owner_jid = ?').run(player.jid);
        const cpLoss = (myWeapon.level * 2000) + (myWeapon.overcharge_lvl * 5000);
        db.prepare('UPDATE players SET combat_power = MAX(500, combat_power - ?) WHERE jid = ?').run(cpLoss, player.jid);
        await safeSend(sock, jid, { text: `💔🗡️ *PUSAKA BERKHIANAT!* Karena *${player.name}* tidak bertarung selama 2 hari, *${myWeapon.weapon_name}* murka dan **kabur meninggalkan tuannya**! (-${fmt(cpLoss)} CP)` });
        myWeapon = null;
      } else {
        db.prepare('UPDATE sentient_weapons SET loyalty = ?, last_battle = ? WHERE owner_jid = ?').run(newLoyalty, now - 86400000, player.jid);
      }
    }

    const museum = db.prepare('SELECT relic_name FROM kingdom_museum WHERE kingdom = ?').all(activeKingdom).map(m => m.relic_name);
    const museumBuffCP = museum.length * 5000;
    const curWeather = db.prepare("SELECT val_text FROM system_state WHERE key = 'weather'").get()?.val_text || 'sunny';
    const weatherInfo = WEATHER_DATA[curWeather] || WEATHER_DATA.sunny;
    const isDebuffed = num(player.assassin_debuff_until) > now;
    const hasBanquetBuff = num(player.banquet_buff_until) > now;
    const effectiveCP = Math.floor((isDebuffed ? num(player.combat_power) * 0.5 : num(player.combat_power)) * (hasBanquetBuff ? 1.25 : 1.0));

    // ================= MENU UTAMA V18 =================
    if (['help', 'menu'].includes(cmd)) {
      const headerTitle = grpRole === 'community' ? 'COMMUNITY CENTER (LINTAS FAKSI)' : `MARKAS BESAR ${KINGDOM_TRAITS[activeKingdom].name.toUpperCase()}`;
      let txt = `📜 *${headerTitle} (V18)*\n`;
      txt += `🌦️ *Cuaca Saat Ini:* ${weatherInfo.name} (Mutasi x${weatherInfo.mult})\n\n`;
      txt += `🧘‍♂️ *Warga:* daftar, join, changename, khianati [faksi], profil, absen, dailymisi, kultivasi (AFK), terobosan, profesi\n`;
      txt += `🏛️ *Negara & Kas:* bangunan, upgrade [nama], misi, setor [jml], kas, obligasi [jml], sumbang, hero, museum\n`;
      txt += `🎉 *Sosial & Hewan Suci:* perjamuan, makanpesta, lombamancing, pet, kasihmakan, riaspet, kontespet\n`;
      txt += `🗺️ *12 Negara & Pelabuhan:* peta, kontrak, pelabuhan, kirimkapal [id], kawal, invasi, bertahan\n`;
      txt += `⛏️ *6 Divisi SDA (AFK):* tani, mancing, nambang, lumber, diving, explore\n`;
      txt += `🔥 *Pabrik & Daur Ulang:* air, api, masak [A] + [B], tempa [A] + [B], resep [bahan], gudang [kategori], lebur [brg] [jml]\n`;
      txt += `🛒 *Toko & Bursa:* market, jual [brg] [jml] [hrg], marketsummary, bursa, merchant, belimerchant, lelang, bid [koin]\n`;
      txt += `🗡️ *Pusaka & Intrik:* pusaka, beri_darah, overcharge, duel @tag [taruhan], sabotase [faksi], tebus @tag, menyusup, intel, sidang @tag, santet @tag\n`;
      txt += `🔮 *Kuil & Event:* sacrifice, soulshop, soulbuy [id], war, raid, rebut, kiamat, hidangkan, lombamasak, tower, gelar`;
      return safeSend(sock, jid, { text: txt });
    }

    // ================= 3 FITUR SOSIAL BARU V18 (NO. 1, 4, 5) =================
    // NO 1: FESTIVAL PERJAMUAN KEKAISARAN (`perjamuan` & `makanpesta`)
    if (['perjamuan', 'pesta'].includes(cmd)) {
      const existingBanquet = db.prepare('SELECT * FROM active_banquets WHERE kingdom = ?').get(activeKingdom);
      if (existingBanquet && now < existingBanquet.end_time) {
        const minsLeft = Math.ceil((existingBanquet.end_time - now) / 60000);
        return safeSend(sock, jid, { text: `🍻🎉 *MEJA PERJAMUAN SEDANG TERBUKA (${minsLeft} Menit Lagi)!*\nTuan Rumah: *${existingBanquet.host_name}*\nKetik **makanpesta** untuk menikmati hidangan istana & klaim hadiah!` });
      }
      const kas = db.prepare('SELECT koin FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
      const cost = 2000000;
      if (!kas || kas.koin < cost) {
        return safeSend(sock, jid, { text: `🍻 *FESTIVAL PERJAMUAN KEKAISARAN*\nButuh *🪙 2.000.000 Koin Kas Negara* untuk menggelar Pesta Akbar selama 15 menit!\n(Kas ${activeKingdom.toUpperCase()} saat ini: 🪙 ${fmt(kas?.koin)})` });
      }
      db.prepare('UPDATE kingdom_treasury SET koin = koin - ? WHERE kingdom = ?').run(cost, activeKingdom);
      db.prepare('INSERT OR REPLACE INTO active_banquets (kingdom, host_name, end_time, participants) VALUES (?, ?, ?, ?)').run(activeKingdom, player.name, now + 900000, '[]');
      await sendToFaction(sock, activeKingdom, jid, { text: `🍻🍖 *FESTIVAL PERJAMUAN KEKAISARAN ${activeKingdom.toUpperCase()} DIBUKA (15 MENIT)!* 🍖🍻\nSultan *${player.name}* membuka meja perjamuan mewah menggunakan 🪙 2.000.000 Kas Negara!\n\n👉 Seluruh warga ${activeKingdom.toUpperCase()}, segera ketik **makanpesta** untuk mendapatkan:\n• 🪙 Koin Hoki +25.000\n• 🌀 +1.000 Qi Kultivasi & +15 Soul Point\n• 🔥 **Buff Kenyang (+25% CP & +50% Kecepatan Kultivasi/SDA selama 2 Jam)!**` });
      return;
    }

    if (['makanpesta', 'gabungpesta'].includes(cmd)) {
      const banq = db.prepare('SELECT * FROM active_banquets WHERE kingdom = ?').get(activeKingdom);
      if (!banq || now >= banq.end_time) {
        return safeSend(sock, jid, { text: `🍽️ Tidak ada Festival Perjamuan yang sedang berlangsung di *${KINGDOM_TRAITS[activeKingdom].name}*. Ketik *perjamuan* untuk menggelar pesta!` });
      }
      let parts = JSON.parse(banq.participants || '[]');
      if (parts.includes(player.jid)) {
        return safeSend(sock, jid, { text: `🫃 Anda sudah kenyang menyantap hidangan di perjamuan ini! Buff Kenyang Anda masih aktif.` });
      }
      parts.push(player.jid);
      db.prepare('UPDATE active_banquets SET participants = ? WHERE kingdom = ?').run(JSON.stringify(parts), activeKingdom);
      db.prepare('UPDATE players SET gold = COALESCE(gold,0) + 25000, cultivation_qi = COALESCE(cultivation_qi,0) + 1000, soul_points = COALESCE(soul_points,0) + 15, banquet_buff_until = ? WHERE jid = ?')
        .run(now + 7200000, player.jid);
      return safeSend(sock, jid, { text: `🍖🍻 *NYAM! ${player.name} MENYANTAP HIDANGAN PERJAMUAN!* 🍻🍖\n• 🪙 +25.000 Koin Pribadi\n• 🌀 +1.000 Qi Kultivasi & 🔮 +15 Soul Point\n• 🔥 **Buff Pesta Aktif (2 Jam):** Combat Power +25% & Hasil Kultivasi/Panen meningkat!` });
    }

    // NO 4: MINI-GAME LOMBA MANCING MANIA (`lombamancing`)
    if (cmd === 'lombamancing') {
      const fishEv = db.prepare("SELECT * FROM fishing_frenzy WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
      if (!fishEv || now >= fishEv.end_time) {
        return safeSend(sock, jid, { text: `🎣 *KOLAM LOMBA MANCING MANIA SEDANG TENANG*\nIkan Legendaris Sungai Kuning muncul secara acak setiap 2.5 jam sekali selama 10 menit!` });
      }
      // Peluang 25% berhasil mengangkat ikan raksasa per tarikan
      if (Math.random() < 0.25) {
        db.prepare("UPDATE fishing_frenzy SET status = 'CAUGHT', winner_name = ? WHERE id = ?").run(player.name, fishEv.id);
        db.prepare("UPDATE players SET gold = COALESCE(gold,0) + ?, soul_points = COALESCE(soul_points,0) + ?, chef_title = 'Master Pemancing Legendaris' WHERE jid = ?")
          .run(fishEv.reward_gold, fishEv.reward_soul, player.jid);
        db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, 'naga_sungai_kuning_thunderstorm', 1) ON CONFLICT DO UPDATE SET amount = amount + 1`).run(activeKingdom);
        await broadcastToFactions(sock, jid, { text: `🎣🏆 *STRIKE RAKSASA! IKAN LEGENDARIS TERTANGKAP!* 🏆🎣\n*${player.name}* (${activeKingdom.toUpperCase()}) berhasil mengangkat **${fishEv.fish_name}** dari dasar Sungai Kuning!\n\n🎁 *Hadiah Juara Mancing:*\n• 🪙 +${fmt(fishEv.reward_gold)} Koin Pribadi\n• 🔮 +${fishEv.reward_soul} Soul Point\n• 🐉 +1x [NAGA SUNGAI KUNING THUNDERSTORM] masuk Gudang ${activeKingdom.toUpperCase()}\n• 👑 Gelar Baru: *[Master Pemancing Legendaris]*!` });
        return;
      } else {
        const failMsgs = [
          `🎣 *TARIKAN KUAT!* Tali pancing *${player.name}* hampir putus ditarik *${fishEv.fish_name}*! Cepat ketik *lombamancing* lagi sebelum direbut orang lain!`,
          `🌊 *BYURRR!* *${fishEv.fish_name}* melompat tinggi menghindari kail *${player.name}*! Lempar kail lagi (*lombamancing*)!`,
          `👢 *ZONK!* *${player.name}* malah mengangkat sepatu bot prajurit kuno! Ayo lempar lagi (*lombamancing*)!`
        ];
        return safeSend(sock, jid, { text: failMsgs[Math.floor(Math.random() * failMsgs.length)] });
      }
    }

    // NO 5: KONTES KECANTIKAN & KEPERKASAAN HEWAN SUCI (`kontespet`, `riaspet`)
    if (cmd === 'riaspet') {
      const kas = db.prepare('SELECT koin FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
      if (!kas || kas.koin < 250000) {
        return safeSend(sock, jid, { text: `✨ Butuh *🪙 250.000 Koin Kas Negara* untuk membeli Ornamen Giok & merias Hewan Suci faksi!` });
      }
      db.prepare('UPDATE kingdom_treasury SET koin = koin - 250000 WHERE kingdom = ?').run(activeKingdom);
      db.prepare('UPDATE kingdom_pets SET charm = COALESCE(charm,0) + 25, exp = exp + 300 WHERE kingdom = ?').run(activeKingdom);
      const pet = db.prepare('SELECT * FROM kingdom_pets WHERE kingdom = ?').get(activeKingdom);
      return safeSend(sock, jid, { text: `✨🐉 *HEWAN SUCI DIRIAS MEWAH!* 🐉✨\n*${player.name}* memasangkan Ornamen Giok pada *${pet.pet_name}*!\n• 💖 Poin Pesona (Charm): *+${25}* (Total: ${fmt(pet.charm)})\n• ⭐ EXP Hewan Suci: *+300 EXP*\n_(Cek peringkat di: \`kontespet\`)_` });
    }

    if (cmd === 'kontespet') {
      const allPets = db.prepare('SELECT *, (level * 10 + COALESCE(charm,0)) as total_score FROM kingdom_pets ORDER BY total_score DESC').all();
      const curWin = db.prepare("SELECT val_text FROM system_state WHERE key = 'pet_contest_winner'").get()?.val_text || 'NONE';
      let txt = `👑🐉 *PAPAN KONTES PESONA & KEKUATAN HEWAN SUCI* 🐉👑\n`;
      txt += `🏆 Pemegang Buff Panen +25% Hari Ini: **${curWin !== 'NONE' ? KINGDOM_TRAITS[curWin]?.name.toUpperCase() : 'BELUM ADA'}**\n\n`;
      allPets.forEach((p, idx) => {
        txt += `${idx + 1}. *${p.pet_name}* (${p.kingdom.toUpperCase()})\n   ├ Level: Lv.${p.level} | 💖 Pesona: ${fmt(p.charm)} Charm\n   └ 🌟 Total Skor Kontes: *${fmt(p.total_score)} Poin*\n\n`;
      });
      txt += `💡 _Tingkatkan skor dengan \`kasihmakan [jml] [masakan]\` dan \`riaspet\`! Faksi #1 setiap pergantian hari mendapat **Bonus +25% Panen SDA** seharian!_`;
      return safeSend(sock, jid, { text: txt });
    }

    // ================= FITUR DAUR ULANG BARANG PENIMBUN (`lebur`) & OBLIGASI KAS 1T (`obligasi`) =================
    if (['lebur', 'recycle'].includes(cmd)) {
      const qty = parseInt(args[args.length - 1]);
      const itemCode = args.slice(1, -1).join('_').toLowerCase();
      if (isNaN(qty) || qty < 10 || !itemCode) {
        return safeSend(sock, jid, { text: `♻️ *TUNGKU PELEBURAN LOGISTIK GUDANG*\nUbah tumpukan barang berlebih di Gudang menjadi *Soul Point & Koin Pribadi* agar tidak membusuk/karatan!\n\n📌 Format: *lebur [nama_barang] [jumlah]* (Minimal 10 unit)` });
      }
      const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, itemCode)?.amount || 0;
      if (stock < qty) return safeSend(sock, jid, { text: `⚠️ Stok *[${display(itemCode)}]* di Gudang kurang! (Tersedia: ${fmt(stock)}x)` });

      const det = getItemDetails(itemCode);
      const soulEarned = Math.max(1, Math.floor((qty / 10) * det.soul * det.mult));
      const goldEarned = Math.floor(qty * det.basePrice * 0.4);

      db.prepare('UPDATE kingdom_inventory SET amount = amount - ? WHERE kingdom = ? AND item_code = ?').run(qty, activeKingdom, itemCode);
      db.prepare('UPDATE players SET soul_points = COALESCE(soul_points,0) + ?, gold = COALESCE(gold,0) + ? WHERE jid = ?').run(soulEarned, goldEarned, player.jid);
      return safeSend(sock, jid, { text: `♻️🔥 *PELEBURAN LOGISTIK BERHASIL!* 🔥♻️\n*${player.name}* melebur *${fmt(qty)}x [${display(itemCode)}]* dari Gudang!\n\n🎁 *Hasil Daur Ulang:*\n• 🔮 +${fmt(soulEarned)} Soul Point\n• 🪙 +${fmt(goldEarned)} Koin Pribadi` });
    }

    if (cmd === 'obligasi') {
      const kas = db.prepare('SELECT koin, royal_bonds FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom) || { koin: 0, royal_bonds: 0 };
      const qty = parseInt(p1) || 1;
      const unitCost = 100000000; // 100 Juta Koin per 1 Surat Obligasi Kekaisaran
      const totalCost = unitCost * qty;
      if (!p1 || isNaN(qty) || qty < 1) {
        return safeSend(sock, jid, { text: `📜 *SURAT OBLIGASI KEKAISARAN (PENYIMPAN KAS BEBAS PAJAK)*\nKas di atas 1 Triliun Koin terkena pajak deflasi 25%/hari. Konversikan Kas berlebih menjadi *Surat Obligasi* (100% Bebas Pajak Harian + Buff +10.000 CP Faksi per lembar)!\n\n🏛️ Obligasi ${activeKingdom.toUpperCase()} Saat Ini: *${fmt(kas.royal_bonds)} Lembar* (+${fmt(kas.royal_bonds * 10000)} CP Faksi)\n💰 Harga: *🪙 100.000.000 Kas Negara / lembar*\n👉 Ketik: *obligasi [jumlah_lembar]*` });
      }
      if (kas.koin < totalCost) {
        return safeSend(sock, jid, { text: `⚠️ Kas Negara kurang! Butuh *🪙 ${fmt(totalCost)} Koin* untuk menerbitkan ${qty} lembar Obligasi.` });
      }
      db.prepare('UPDATE kingdom_treasury SET koin = koin - ?, royal_bonds = COALESCE(royal_bonds,0) + ? WHERE kingdom = ?').run(totalCost, qty, activeKingdom);
      return safeSend(sock, jid, { text: `📜🏛️ *OBLIGASI KEKAISARAN DITERBITKAN!* 🏛️📜\n*${player.name}* mengamankan *🪙 ${fmt(totalCost)} Kas Negara* menjadi **+${qty} Lembar Surat Obligasi**!\n✨ Saldo bebas pajak & menambah *+${fmt(qty * 10000)} CP Pertahanan Nasional*!` });
    }

    // ================= 12 NEGARA ASING, PELABUHAN, EKSPOR KAPAL & INVASI =================
    if (['peta', 'negara', 'kontrak'].includes(cmd)) {
      const contracts = db.prepare("SELECT * FROM foreign_contracts WHERE status = 'OPEN'").all();
      if (contracts.length === 0) refreshForeignContracts(now);
      const openList = db.prepare("SELECT * FROM foreign_contracts WHERE status = 'OPEN'").all();
      let txt = `🗺️ *PETA DIPLOMASI 12 NEGARA ASING & KONTRAK EKSPOR* 🗺️\n`;
      txt += `_(Kirim pasokan via Pelabuhan untuk profit masif bebas inflasi lokal!)_\n\n`;
      openList.forEach(c => {
        const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, c.item_code)?.amount || 0;
        const readyTag = stock >= c.req_amount ? '✅ *(Siap Kirim)*' : `⏳ *(${fmt(stock)}/${fmt(c.req_amount)})*`;
        txt += `🚢 *#${c.id} ${c.nation_name}*\n`;
        txt += `   ├ Butuh: *${fmt(c.req_amount)}x [${display(c.item_code)}]* ${readyTag}\n`;
        txt += `   └ Bayaran: *🪙 ${fmt(c.reward_koin)} Koin Kas*\n`;
      });
      txt += `\n⚓ *Komando Maritim:*\n• Kirim Kapal: *kirimkapal [id]* | Cek Laut: *pelabuhan* | Lawan Perompak: *kawal*`;
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'pelabuhan') {
      const portLvl = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, 'pelabuhan')?.level || 1;
      const kasData = db.prepare('SELECT port_blocked_until FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
      const isBlocked = num(kasData?.port_blocked_until, 0) > now;
      const sailing = db.prepare("SELECT * FROM maritime_voyages WHERE kingdom = ? AND status = 'SAILING'").all(activeKingdom);

      let txt = `⚓ *PELABUHAN MARITIM ${KINGDOM_TRAITS[activeKingdom].name.toUpperCase()} (Lv.${portLvl})* ⚓\n`;
      txt += `Status Dermaga: ${isBlocked ? `🔒 *DIBLOKADE NEGARA ASING (${Math.ceil((kasData.port_blocked_until - now)/60000)}m lagi)*` : `🟢 *TERBUKA (Bonus Bayaran Ekspor +${portLvl * 10}%)*`}\n\n`;
      if (sailing.length === 0) {
        txt += `_Tidak ada kapal yang sedang berlayar saat ini. Ketik \`kontrak\` untuk melihat daftar pesanan 12 negara._`;
      } else {
        txt += `⛵ *Armada Sedang Berlayar (${sailing.length}):*\n`;
        sailing.forEach(v => {
          const minsLeft = Math.max(1, Math.ceil((v.arrive_time - now) / 60000));
          const pStat = v.pirate_status === 'UNDER_ATTACK' ? `🏴‍☠️ *DICEGAT BAJAK LAUT! (${fmt(v.pirate_cp_cur)}/${fmt(v.pirate_cp_req)} CP)*` : `🌊 Berlayar Aman`;
          txt += `• *Kapal #${v.id}* ➔ ${v.nation_name}\n  Muatan: ${fmt(v.amount)}x [${display(v.item_code)}] | Tiba: ~${minsLeft}m | ${pStat}\n`;
        });
      }
      return safeSend(sock, jid, { text: txt });
    }

    if (['kirimkapal', 'ekspor'].includes(cmd)) {
      const cid = parseInt(p1);
      if (isNaN(cid)) return safeSend(sock, jid, { text: `⚠️ Format: *kirimkapal [id_kontrak]* (Cek ID di *kontrak* atau *peta*)` });
      const kasData = db.prepare('SELECT port_blocked_until FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
      if (num(kasData?.port_blocked_until, 0) > now) {
        const mins = Math.ceil((kasData.port_blocked_until - now) / 60000);
        return safeSend(sock, jid, { text: `🔒 *PELABUHAN SEDANG DIBLOKADE!* Armada asing memblokir jalur laut selama ${mins} menit ke depan!` });
      }
      const contract = db.prepare("SELECT * FROM foreign_contracts WHERE id = ? AND status = 'OPEN'").get(cid);
      if (!contract) return safeSend(sock, jid, { text: `⚠️ Kontrak #${cid} tidak ditemukan atau sudah diambil! Cek *kontrak*.` });

      const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, contract.item_code)?.amount || 0;
      if (stock < contract.req_amount) {
        return safeSend(sock, jid, { text: `⚠️ Stok *[${display(contract.item_code)}]* di Gudang ${activeKingdom.toUpperCase()} kurang!\nButuh: ${fmt(contract.req_amount)}x | Tersedia: ${fmt(stock)}x` });
      }

      const portLvl = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, 'pelabuhan')?.level || 1;
      const finalReward = Math.floor(contract.reward_koin * (1 + (portLvl * 0.10)));
      const sailDuration = Math.max(300000, 900000 - (portLvl * 30000));

      db.prepare("UPDATE foreign_contracts SET status = 'TAKEN' WHERE id = ?").run(contract.id);
      db.prepare('UPDATE kingdom_inventory SET amount = amount - ? WHERE kingdom = ? AND item_code = ?').run(contract.req_amount, activeKingdom, contract.item_code);
      db.prepare(`INSERT INTO maritime_voyages (kingdom, contract_id, nation_name, item_code, amount, reward_koin, depart_time, arrive_time, pirate_status, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_ROLL', 'SAILING')`)
        .run(activeKingdom, contract.id, contract.nation_name, contract.item_code, contract.req_amount, finalReward, now, now + sailDuration);

      const captainBonus = Math.floor(finalReward * 0.08);
      db.prepare('UPDATE players SET gold = COALESCE(gold,0) + ? WHERE jid = ?').run(captainBonus, player.jid);

      await sendToFaction(sock, activeKingdom, jid, { text: `🚢⚓ *ARMADA DAGANG ${activeKingdom.toUpperCase()} BERLAYAR!* ⚓🚢\nKapten *${player.name}* memberangkatkan kapal menuju **${contract.nation_name}**!\n\n📦 Kargo: *${fmt(contract.req_amount)}x [${display(contract.item_code)}]*\n💰 Nilai Kontrak (Pelabuhan Lv.${portLvl}): *🪙 ${fmt(finalReward)} Koin*\n🎖️ Komisi Kapten (8%): *+🪙 ${fmt(captainBonus)} Koin*\n⏳ Estimasi Tiba: *${Math.round(sailDuration / 60000)} Menit*\n\n⚠️ _Waspada 30% risiko Bajak Laut! Pantau grup faksi dan ketik \`kawal\` jika diserang!_` });
      return;
    }

    if (cmd === 'kawal') {
      const attacked = db.prepare("SELECT * FROM maritime_voyages WHERE kingdom = ? AND status = 'SAILING' AND pirate_status = 'UNDER_ATTACK' ORDER BY id ASC LIMIT 1").get(activeKingdom);
      if (!attacked) {
        return safeSend(sock, jid, { text: `🌊 Seluruh kapal dagang *${KINGDOM_TRAITS[activeKingdom].name}* sedang berlayar dengan aman.` });
      }
      const hCP = db.prepare('SELECT SUM(power) as t FROM kingdom_heroes WHERE kingdom = ?').get(activeKingdom)?.t || 0;
      const boostCP = effectiveCP + Math.floor(hCP * 0.25) + museumBuffCP;
      const newCur = attacked.pirate_cp_cur + boostCP;

      db.prepare('UPDATE maritime_voyages SET pirate_cp_cur = ? WHERE id = ?').run(newCur, attacked.id);
      if (newCur >= attacked.pirate_cp_req) {
        return safeSend(sock, jid, { text: `⚔️🏴‍☠️ *ARMADA BAJAK LAUT DIHANCURKAN!* 🏴‍☠️⚔️\n*${player.name}* memimpin tembakan meriam (+${fmt(boostCP)} CP) dan menenggelamkan kapal perompak!\nKapal menuju *${attacked.nation_name}* kini aman dan membawa pulang bonus harta bajak laut!` });
      } else {
        return safeSend(sock, jid, { text: `🛡️⚓ *PENGAWALAN LAUT DITERJUNKAN!*\n*${player.name}* menyumbang *+${fmt(boostCP)} CP*!\n📊 Pertahanan Kapal: ${renderProgressBar(newCur, attacked.pirate_cp_req)} (${fmt(newCur)}/${fmt(attacked.pirate_cp_req)} CP)` });
      }
    }

    if (['invasi', 'bertahan'].includes(cmd)) {
      const inv = db.prepare("SELECT * FROM foreign_invasions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
      if (!inv) return safeSend(sock, jid, { text: `🛡️ Perbatasan Tiga Kerajaan sedang aman dari serangan militer Negara Asing.` });
      if (cmd === 'invasi' && p1 !== 'bantu') {
        const minsLeft = Math.max(1, Math.ceil((inv.end_time - now) / 60000));
        let txt = `🚨⚔️ *STATUS INVASI NEGARA ASING* ⚔️🚨\n`;
        txt += `Penyerang: *${inv.nation_name}*\n`;
        txt += `Target Sasaran: **${KINGDOM_TRAITS[inv.target_kingdom].name.toUpperCase()}**\n`;
        txt += `⏳ Sisa Waktu: *${minsLeft} Menit*\n`;
        txt += `🛡️ Pertahanan Benteng: ${renderProgressBar(inv.cur_cp, inv.req_cp)} (${fmt(inv.cur_cp)}/${fmt(inv.req_cp)} CP)\n\n`;
        txt += `👉 Ketik **bertahan** untuk mengerahkan pasukan menjaga kedaulatan kerajaan!`;
        return safeSend(sock, jid, { text: txt });
      }

      let parts = JSON.parse(inv.participants || '[]');
      if (parts.includes(player.jid)) return safeSend(sock, jid, { text: `⚠️ Pasukan Anda sudah berada di garis depan menahan invasi *${inv.nation_name}*!` });
      const hCP = db.prepare('SELECT SUM(power) as t FROM kingdom_heroes WHERE kingdom = ?').get(activeKingdom)?.t || 0;
      const pet = db.prepare('SELECT level FROM kingdom_pets WHERE kingdom = ?').get(activeKingdom);
      const bonds = db.prepare('SELECT royal_bonds FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom)?.royal_bonds || 0;
      let totalCP = effectiveCP + hCP + museumBuffCP + (pet ? pet.level * 5000 : 0) + (bonds * 10000);
      if (player.job_class === 'Jenderal') totalCP = Math.floor(totalCP * 1.25);

      parts.push(player.jid);
      const newCP = inv.cur_cp + totalCP;
      db.prepare('UPDATE foreign_invasions SET cur_cp = ?, participants = ? WHERE id = ?').run(newCP, JSON.stringify(parts), inv.id);
      db.prepare('UPDATE sentient_weapons SET blood_exp = blood_exp + 30, last_battle = ? WHERE owner_jid = ?').run(now, player.jid);

      return safeSend(sock, jid, { text: `🛡️🔥 *PASUKAN PERTAHANAN DIKERAHKAN!*\n*${player.name}* mengirim *+${fmt(totalCP)} CP* menahan gempuran *${inv.nation_name}*!\n📊 Progres Benteng: ${renderProgressBar(newCP, inv.req_cp)} (${fmt(newCP)}/${fmt(inv.req_cp)} CP)` });
    }

    if (['marketsummary', 'ringkasanpasar'].includes(cmd)) {
      return safeSend(sock, jid, { text: generateMarketSummaryText() });
    }

    // ================= PROFIL & FITUR UTAMA V8 - V17 UTUH =================
    if (['profil', 'me'].includes(cmd)) {
      const cLvl = num(player.cultivation_realm, 1), cData = CULTIVATION[cLvl - 1];
      const spy = db.prepare('SELECT * FROM espionage_agents WHERE jid = ?').get(player.jid);
      let txt = `🪪 *KARTU IDENTITAS WARGA DYNASTY* 🪪\n\n`;
      txt += `👤 Nama: *${player.name}* ${player.chef_title ? `(${player.chef_title})` : ''}\n`;
      txt += `🏴 Kerajaan: *${KINGDOM_TRAITS[activeKingdom].name}* ${spy ? `🕵️‍♂️ _(Agen ${spy.true_kingdom.toUpperCase()})_` : ''}\n`;
      txt += `💼 Profesi: *${player.job_class || 'Rakyat'}*\n`;
      txt += `🧘‍♂️ Alam Kultivasi: *${cData.name}* (${fmt(player.cultivation_qi)}/${fmt(cData.maxQi)} Qi)\n`;
      txt += `⚔️ Combat Power: *${fmt(effectiveCP)} CP* ${isDebuffed ? '🩸 _(Racun -50%)_' : ''} ${hasBanquetBuff ? '🍖 _(Buff Pesta +25%)_' : ''}\n`;
      txt += `🪙 Emas Pribadi: *${fmt(player.gold)} Koin*\n`;
      txt += `🔮 Soul Point: *${fmt(player.soul_points)} Point*\n`;
      txt += `🗼 Lantai Menara: *Lantai ${num(player.tower_floor, 1)}* | ⚔️ Duel Win: *${num(player.duel_wins, 0)}x*\n`;
      txt += `🔥 Streak Absen: *${num(player.streak_days, 0)} Hari*`;
      if (myWeapon) {
        txt += `\n\n🗡️ *Pusaka Berjiwa:* ${myWeapon.weapon_name} *[+${myWeapon.overcharge_lvl} | ${getWeaponAura(myWeapon.overcharge_lvl)}]*\n   └ Lv.${myWeapon.level} | Sifat: [${myWeapon.personality}] | Setia: ${myWeapon.loyalty}%`;
      }
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'absen') {
      const today = getTodayKey();
      if (player.last_absen_date === today) return safeSend(sock, jid, { text: `✅ *${player.name}*, Anda sudah mengambil jatah absen hari ini! Streak aktif: *${player.streak_days} Hari*.` });
      const yest = new Date(Date.now() - 86400000);
      const yKey = `${yest.getFullYear()}-${String(yest.getMonth()+1).padStart(2,'0')}-${String(yest.getDate()).padStart(2,'0')}`;
      let newStreak = (player.last_absen_date === yKey) ? num(player.streak_days, 0) + 1 : 1;
      const mult = Math.min(7, newStreak), rGold = 5000 * mult, rQi = 300 * mult, rSoul = 5 * mult;
      db.prepare('UPDATE players SET streak_days = ?, last_absen_date = ?, gold = COALESCE(gold,0) + ?, cultivation_qi = COALESCE(cultivation_qi,0) + ?, soul_points = COALESCE(soul_points,0) + ? WHERE jid = ?').run(newStreak, today, rGold, rQi, rSoul, player.jid);
      let bonusBox = '';
      if (newStreak % 7 === 0) {
        db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, 'persik_dewa_thunderstorm', 1) ON CONFLICT DO UPDATE SET amount = amount + 1`).run(activeKingdom);
        bonusBox = `\n🎁 *PETI STREAK 7 HARI:* +1x [PERSIK DEWA THUNDERSTORM] masuk ke Gudang Faksi!`;
      }
      return safeSend(sock, jid, { text: `📅 *ABSEN HARIAN BERHASIL!*\n🔥 Streak Login: *Hari ke-${newStreak}*\n\n🎁 *Hadiah Diterima:*\n• 🪙 +${fmt(rGold)} Koin Pribadi\n• 🌀 +${fmt(rQi)} Qi Kultivasi\n• 🔮 +${fmt(rSoul)} Soul Point${bonusBox}` });
    }

    if (['daily', 'dailymisi'].includes(cmd)) {
      const today = getTodayKey();
      let dm = db.prepare('SELECT * FROM daily_missions WHERE jid = ? AND date_key = ?').get(player.jid, today);
      if (!dm) {
        db.prepare(`INSERT INTO daily_missions (jid, date_key, m1_type, m1_prog, m1_target, m2_type, m2_prog, m2_target, m3_type, m3_prog, m3_target) VALUES (?, ?, 'masak', 0, 3, 'kultivasi', 0, 1, 'sumbang', 0, 10000)`).run(player.jid, today);
        dm = db.prepare('SELECT * FROM daily_missions WHERE jid = ? AND date_key = ?').get(player.jid, today);
      }
      const isDone = dm.m1_prog >= dm.m1_target && dm.m2_prog >= dm.m2_target && dm.m3_prog >= dm.m3_target;
      if (p1 === 'klaim') {
        if (dm.claimed === 1) return safeSend(sock, jid, { text: `✅ Peti Misi Harian hari ini sudah Anda klaim!` });
        if (!isDone) return safeSend(sock, jid, { text: `⚠️ Selesaikan ketiga misi harian terlebih dahulu sebelum mengklaim peti!` });
        db.prepare('UPDATE daily_missions SET claimed = 1 WHERE jid = ? AND date_key = ?').run(player.jid, today);
        db.prepare('UPDATE players SET gold = COALESCE(gold,0) + 25000, soul_points = COALESCE(soul_points,0) + 25 WHERE jid = ?').run(player.jid);
        return safeSend(sock, jid, { text: `🎁 *PETI MISI HARIAN TERBUKA!*\n*${player.name}* memperoleh:\n• 🪙 +25.000 Koin Pribadi\n• 🔮 +25 Soul Point!` });
      }
      let txt = `📋 *MISI HARIAN PRIBADI (${today})*\n\n`;
      txt += `1. Masak Hidangan: ${dm.m1_prog}/${dm.m1_target} ${dm.m1_prog >= dm.m1_target ? '✅' : '⏳'}\n`;
      txt += `2. Selesaikan Kultivasi: ${dm.m2_prog}/${dm.m2_target} ${dm.m2_prog >= dm.m2_target ? '✅' : '⏳'}\n`;
      txt += `3. Sumbang Kas Negara: ${fmt(dm.m3_prog)}/${fmt(dm.m3_target)} Koin ${dm.m3_prog >= dm.m3_target ? '✅' : '⏳'}\n\n`;
      txt += dm.claimed === 1 ? `🏆 _Status: Hadiah hari ini sudah diklaim!_` : (isDone ? `🎉 *Semua selesai!* Ketik *dailymisi klaim* untuk membuka Peti!` : `_Selesaikan semua tugas untuk membuka Peti Harian (🪙 25.000 + 🔮 25 Soul)!_`);
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'bursa') {
      const bState = db.prepare("SELECT * FROM system_state WHERE key = 'bursa_cat'").get();
      const hotCat = bState?.val_text || 'tani';
      const minsLeft = Math.max(1, Math.floor((7200000 - (now - num(bState?.val_num, now))) / 60000));
      return safeSend(sock, jid, { text: `📈 *BURSA KOMODITAS KERAJAAN* 📈\n\n🔥 Kategori Sedang Demam: *[${hotCat.toUpperCase()}]*\n💰 Multiplier Harga Jual ke NPC: **2.0x LIPAT!**\n⏳ Sisa Waktu Tren: ~${minsLeft} menit lagi\n\n💡 _Tips: Cek juga \`marketsummary\` untuk melihat komoditas dengan rekor harga jual tertinggi hari ini!_` });
    }

    if (cmd === 'lelang') {
      const auc = db.prepare("SELECT * FROM black_market_auctions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
      if (!auc) return safeSend(sock, jid, { text: `🏴‍☠️ *Pasar Gelap Lintas Faksi* sedang tutup. Lelang dibuka otomatis setiap 4 jam sekali!` });
      const secsLeft = Math.max(0, Math.floor((auc.end_time - now) / 1000));
      const bidderName = auc.highest_bidder ? `${findPlayer(auc.highest_bidder)?.name || 'Warga'} (${auc.highest_kingdom.toUpperCase()})` : '_Belum ada penawar_';
      return safeSend(sock, jid, { text: `🏴‍☠️ *PELELANGAN GELAP AKTIF!* 🏴‍☠️\n\n🎁 Barang: *${auc.item_name}*\n💰 Tawaran Tertinggi: *🪙 ${fmt(auc.current_bid)} Koin*\n👑 Pemegang Tawaran: *${bidderName}*\n⏳ Sisa Waktu: *${secsLeft} detik*\n\nKetik: *bid [jumlah_koin]* untuk menawar lebih tinggi!` });
    }

    if (cmd === 'bid') {
      const amount = parseInt(p1);
      if (isNaN(amount) || amount < 1) return safeSend(sock, jid, { text: `⚠️ Format: *bid [jumlah_koin]*` });
      const auc = db.prepare("SELECT * FROM black_market_auctions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
      if (!auc || now >= auc.end_time) return safeSend(sock, jid, { text: `⚠️ Tidak ada pelelangan gelap yang aktif saat ini.` });
      const minBid = auc.current_bid + 10000;
      if (amount < minBid) return safeSend(sock, jid, { text: `⚠️ Tawaran minimal harus *🪙 ${fmt(minBid)} Koin* (naik minimal 10.000)!` });
      if (num(player.gold) < amount) return safeSend(sock, jid, { text: `⚠️ Koin pribadi Anda tidak cukup! (Punya: 🪙 ${fmt(player.gold)})` });
      if (auc.highest_bidder) db.prepare('UPDATE players SET gold = COALESCE(gold,0) + ? WHERE jid = ?').run(auc.current_bid, auc.highest_bidder);
      db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(amount, player.jid);
      db.prepare('UPDATE black_market_auctions SET current_bid = ?, highest_bidder = ?, highest_kingdom = ? WHERE id = ?').run(amount, player.jid, activeKingdom, auc.id);
      return broadcastToFactions(sock, jid, { text: `🔨 *TAWARAN BARU DI LELANG GELAP!*\n*${player.name}* (${activeKingdom.toUpperCase()}) menawar *🪙 ${fmt(amount)} Koin* untuk *${auc.item_name}*!\nKetik *bid [nominal]* untuk membalapnya!` });
    }

    if (cmd === 'pusaka') {
      if (p1 === 'tempa' || p1 === 'buat') {
        if (myWeapon) return safeSend(sock, jid, { text: `⚠️ Anda sudah memiliki Pusaka Berjiwa: *${myWeapon.weapon_name}*!` });
        const wName = args.slice(2).join(' ').trim() || `Pedang Darah ${player.name}`;
        if (num(player.gold) < 50000) return safeSend(sock, jid, { text: `⚠️ Butuh biaya ritual *🪙 50.000 Koin* untuk membangkitkan Pusaka Berjiwa!` });
        const persList = Object.keys(WEAPON_QUOTES), pers = persList[Math.floor(Math.random() * persList.length)];
        db.prepare('UPDATE players SET gold = gold - 50000 WHERE jid = ?').run(player.jid);
        db.prepare('INSERT INTO sentient_weapons (owner_jid, weapon_name, personality, level, blood_exp, last_battle, loyalty, overcharge_lvl) VALUES (?, ?, ?, 1, 0, ?, 100, 0)').run(player.jid, wName, pers, now);
        return safeSend(sock, jid, { text: `🗡️🔥 *PUSAKA BERJIWA BANGKIT!*\nNama: *${wName}*\nKepribadian Roh: *[${pers}]*\n${getWeaponQuote(pers)}\n\n_Pusaka ini haus darah! Gunakan \`beri_darah\` atau bertarung di \`duel\`/\`war\`/\`tower\` agar ia tidak memberontak!_` });
      }
      if (!myWeapon) return safeSend(sock, jid, { text: `🗡️ *ALTAR PUSAKA BERJIWA*\nAnda belum memiliki senjata hidup.\nKetik: *pusaka buat [nama_senjata]* (Biaya: 🪙 50.000 Koin)` });
      const bonusCP = (myWeapon.level * 2000) + (myWeapon.overcharge_lvl * 5000);
      return safeSend(sock, jid, { text: `🗡️ *STATUS PUSAKA BERJIWA* 🗡️\n\n• Nama: *${myWeapon.weapon_name}* *[+${myWeapon.overcharge_lvl} | ${getWeaponAura(myWeapon.overcharge_lvl)}]*\n• Kepribadian: *[${myWeapon.personality}]*\n• Level Roh: *Lv.${myWeapon.level}* (${myWeapon.blood_exp}/${myWeapon.level * 100} Darah)\n• Kesetiaan: *${myWeapon.loyalty}%*\n• Bonus Kekuatan: *+${fmt(bonusCP)} CP*\n\n${getWeaponQuote(myWeapon.personality)}\n\nPerintah: *beri_darah* | *overcharge*` });
    }

    if (cmd === 'beri_darah') {
      if (!myWeapon) return safeSend(sock, jid, { text: `⚠️ Anda belum punya Pusaka Berjiwa! Ketik *pusaka buat [nama]*.` });
      if (num(player.cultivation_qi) < 500) return safeSend(sock, jid, { text: `⚠️ Butuh minimal *500 Qi* untuk memberi makan roh pusaka Anda!` });
      let newExp = myWeapon.blood_exp + 50, newLvl = myWeapon.level;
      while (newExp >= newLvl * 100) { newExp -= newLvl * 100; newLvl++; }
      db.prepare('UPDATE players SET cultivation_qi = cultivation_qi - 500, combat_power = combat_power + ? WHERE jid = ?').run(newLvl > myWeapon.level ? 2000 : 0, player.jid);
      db.prepare('UPDATE sentient_weapons SET blood_exp = ?, level = ?, loyalty = MIN(100, loyalty + 15), last_battle = ? WHERE owner_jid = ?').run(newExp, newLvl, now, player.jid);
      return safeSend(sock, jid, { text: `🩸 *${myWeapon.weapon_name}* meminum 500 Qi darahmu dengan rakus!\n${getWeaponQuote(myWeapon.personality)}\n• Kesetiaan naik ke *${Math.min(100, myWeapon.loyalty + 15)}%*\n${newLvl > myWeapon.level ? `🎉 *PUSAKA NAIK KE LEVEL ${newLvl}!* (+2.000 CP Permanen)` : `• Progres Darah: ${newExp}/${newLvl * 100}`}` });
    }

    if (cmd === 'overcharge') {
      if (!myWeapon) return safeSend(sock, jid, { text: `⚠️ Anda belum punya Pusaka Berjiwa untuk di-overcharge!` });
      const curPlus = num(myWeapon.overcharge_lvl, 0);
      if (curPlus >= 15) return safeSend(sock, jid, { text: `👑 Pusaka Anda sudah mencapai batas dewa maksimal **+15**!` });
      const cost = (curPlus + 1) * 20000;
      if (num(player.gold) < cost) return safeSend(sock, jid, { text: `⚠️ Butuh *🪙 ${fmt(cost)} Koin* untuk menempa terkutuk ke **+${curPlus + 1}**!` });
      db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(cost, player.jid);
      const successRate = curPlus < 7 ? 1.0 : Math.max(0.15, 0.85 - ((curPlus - 7) * 0.1));
      if (Math.random() < successRate) {
        const nextPlus = curPlus + 1;
        db.prepare('UPDATE sentient_weapons SET overcharge_lvl = ? WHERE owner_jid = ?').run(nextPlus, player.jid);
        db.prepare('UPDATE players SET combat_power = combat_power + 5000 WHERE jid = ?').run(player.jid);
        return safeSend(sock, jid, { text: `⚡🔨 *TEMPA TERKUTUK SUKSES!*\n*${myWeapon.weapon_name}* bersinar menyilaukan dan naik menjadi **[+${nextPlus} | ${getWeaponAura(nextPlus)}]**! (+5.000 CP)` });
      } else {
        db.prepare('DELETE FROM sentient_weapons WHERE owner_jid = ?').run(player.jid);
        db.prepare('UPDATE players SET combat_power = MAX(500, combat_power - ?) WHERE jid = ?').run(curPlus * 5000, player.jid);
        return safeSend(sock, jid, { text: `💥💀 *KUTUKAN MELEDAK!* 💀💥\nEnergi langit terlalu liar! *${myWeapon.weapon_name} (+${curPlus})* **HANCUR LEBUR MENJADI ABU!**` });
      }
    }

    if (cmd === 'duel') {
      const targetTag = mentionedJid || p1;
      const bet = parseInt(p2) || 5000;
      if (!targetTag) return safeSend(sock, jid, { text: `⚠️ Tag lawan duel! Format: *duel @tag [taruhan_koin]*` });
      const enemy = findPlayer('', targetTag);
      if (!enemy || enemy.jid === player.jid) return safeSend(sock, jid, { text: `⚠️ Lawan tidak valid!` });
      if (bet < 1000 || num(player.gold) < bet || num(enemy.gold) < bet) return safeSend(sock, jid, { text: `⚠️ Minimal taruhan 1.000 Koin dan kedua petarung harus memiliki koin yang cukup!` });
      const myPower = effectiveCP * (0.85 + Math.random() * 0.35), enemyPower = num(enemy.combat_power) * (0.85 + Math.random() * 0.35);
      const wpTalk = myWeapon ? `\n${getWeaponQuote(myWeapon.personality)}` : '';
      if (myPower >= enemyPower) {
        db.prepare('UPDATE players SET gold = gold + ?, duel_wins = COALESCE(duel_wins,0) + 1 WHERE jid = ?').run(bet, player.jid);
        db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(bet, enemy.jid);
        db.prepare('UPDATE sentient_weapons SET blood_exp = blood_exp + 25, last_battle = ? WHERE owner_jid = ?').run(now, player.jid);
        return safeSend(sock, jid, { text: `⚔️ *DUEL KEHORMATAN SELESAI!*\n🏆 Pemenang: *${player.name}*\n💀 Kalah: *${enemy.name}*\n💰 Rampasan Taruhan: *+🪙 ${fmt(bet)} Koin*!${wpTalk}` });
      } else {
        db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(bet, player.jid);
        db.prepare('UPDATE players SET gold = gold + ?, duel_wins = COALESCE(duel_wins,0) + 1 WHERE jid = ?').run(bet, enemy.jid);
        db.prepare('UPDATE sentient_weapons SET last_battle = ? WHERE owner_jid = ?').run(now, player.jid);
        return safeSend(sock, jid, { text: `⚔️ *DUEL KEHORMATAN SELESAI!*\n🏆 Pemenang: *${enemy.name}*\n💀 Kalah: *${player.name}*\n💸 Kehilangan Taruhan: *-🪙 ${fmt(bet)} Koin*!` });
      }
    }

    if (['gelar', 'top'].includes(cmd)) {
      const topSultan = db.prepare('SELECT name, gold FROM players ORDER BY gold DESC LIMIT 1').get();
      const topCP = db.prepare('SELECT name, combat_power FROM players ORDER BY combat_power DESC LIMIT 1').get();
      const topDuel = db.prepare('SELECT name, duel_wins FROM players ORDER BY duel_wins DESC LIMIT 1').get();
      const topChef = db.prepare('SELECT name, cook_total FROM players ORDER BY cook_total DESC LIMIT 1').get();
      const topTower = db.prepare('SELECT name, tower_floor FROM players ORDER BY tower_floor DESC LIMIT 1').get();
      let txt = `👑 *GELAR TUNGGAL PENGUASA DUNIA DYNASTY* 👑\n_(Hanya 1 orang di seluruh server yang berhak menyandang gelar ini!)_\n\n`;
      txt += `💰 *Dewa Kekayaan:* ${topSultan?.name || '-'} (🪙 ${fmt(topSultan?.gold)})\n`;
      txt += `⚔️ *Sang Tak Terkalahkan:* ${topCP?.name || '-'} (${fmt(topCP?.combat_power)} CP)\n`;
      txt += `🩸 *Gladiator Abadi:* ${topDuel?.name || '-'} (${num(topDuel?.duel_wins)} Menang Duel)\n`;
      txt += `🍳 *Raja Dapur Kekaisaran:* ${topChef?.name || '-'} (${num(topChef?.cook_total)} Hidangan)\n`;
      txt += `🗼 *Penakluk Langit:* ${topTower?.name || '-'} (Lantai ${num(topTower?.tower_floor, 1)})`;
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'menyusup') {
      if (!['wei', 'shu', 'wu'].includes(p1) || p1 === activeKingdom) return safeSend(sock, jid, { text: `🕵️‍♂️ Format: *menyusup [wei/shu/wu]* (Pilih faksi musuh untuk menjadi agen rahasia!)` });
      db.prepare('INSERT OR REPLACE INTO espionage_agents (jid, true_kingdom, target_kingdom, intel_stolen, hired_at) VALUES (?, ?, ?, 0, ?)').run(player.jid, activeKingdom, p1, now);
      return safeSend(sock, jid, { text: `🕵️‍♂️ *MISI RAHASIA DITERIMA!*\n*${player.name}* resmi menjadi Agen Ganda milik *${activeKingdom.toUpperCase()}* yang mengincar *${p1.toUpperCase()}*!\n_Gunakan command \`intel\` untuk mengintip kas musuh!_` });
    }

    if (cmd === 'intel') {
      const spy = db.prepare('SELECT * FROM espionage_agents WHERE jid = ?').get(player.jid);
      if (!spy) return safeSend(sock, jid, { text: `⚠️ Anda bukan Agen Rahasia! Ketik *menyusup [wei/shu/wu]* terlebih dahulu.` });
      const targetKas = db.prepare('SELECT * FROM kingdom_treasury WHERE kingdom = ?').get(spy.target_kingdom) || { koin: 0 };
      const targetPop = db.prepare('SELECT COUNT(*) as c FROM kingdom_members WHERE kingdom = ?').get(spy.target_kingdom)?.c || 0;
      const targetItems = db.prepare('SELECT SUM(amount) as t FROM kingdom_inventory WHERE kingdom = ?').get(spy.target_kingdom)?.t || 0;
      return safeSend(sock, jid, { text: `🕵️‍♂️ *LAPORAN INTELIJEN RAHASIA (${spy.target_kingdom.toUpperCase()})*\n\n• 🪙 Kas Negara Target: *${fmt(targetKas.koin)} Koin*\n• 👥 Jumlah Warga Aktif: *${targetPop} Orang*\n• 📦 Total Logistik Gudang: *${fmt(targetItems)} Unit*\n• 🎒 Total Hasil Bocoranmu: *${fmt(spy.intel_stolen)} Unit*` });
    }

    if (cmd === 'sidang') {
      const targetTag = mentionedJid || p1;
      if (!targetTag) return safeSend(sock, jid, { text: `⚖️ Format: *sidang @tag* (Tuduh warga yang dicurigai sebagai mata-mata!)` });
      const suspect = findPlayer('', targetTag);
      if (!suspect || suspect.jid === player.jid) return safeSend(sock, jid, { text: `⚠️ Target sidang tidak valid!` });
      const existingTrial = db.prepare('SELECT * FROM active_trials WHERE group_jid = ?').get(jid);
      if (existingTrial && now < existingTrial.end_time) return safeSend(sock, jid, { text: `⚠️ Sedang berlangsung Sidang Inkuisisi terhadap *${findPlayer(existingTrial.suspect_jid)?.name}*! Ketik *setuju* atau *tolak*.` });
      db.prepare('INSERT OR REPLACE INTO active_trials (group_jid, suspect_jid, accuser_jid, votes_yes, votes_no, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(jid, suspect.jid, player.jid, JSON.stringify([player.jid]), '[]', now + 120000);
      return safeSend(sock, jid, { text: `⚖️🚨 *SIDANG INKUISISI KERAJAAN DIBUKA (2 MENIT)!* 🚨⚖️\nPenuntut: *${player.name}*\nTerdakwa: *${suspect.name}*\n\n• Ketik *setuju* untuk mengeksekusi terdakwa!\n• Ketik *tolak* untuk membebaskannya!\n_(Butuh minimal 3 suara setuju untuk vonis!)_` });
    }

    if (['setuju', 'tolak'].includes(cmd)) {
      const trial = db.prepare('SELECT * FROM active_trials WHERE group_jid = ?').get(jid);
      if (!trial || now >= trial.end_time) return safeSend(sock, jid, { text: `⚠️ Tidak ada sidang yang sedang berlangsung.` });
      let vYes = JSON.parse(trial.votes_yes || '[]'), vNo = JSON.parse(trial.votes_no || '[]');
      if (vYes.includes(player.jid) || vNo.includes(player.jid)) return safeSend(sock, jid, { text: `⚠️ Anda sudah memberikan suara!` });
      if (cmd === 'setuju') vYes.push(player.jid); else vNo.push(player.jid);
      if (vYes.length >= 3) {
        db.prepare('DELETE FROM active_trials WHERE group_jid = ?').run(jid);
        const suspect = findPlayer(trial.suspect_jid);
        const isSpy = db.prepare('SELECT * FROM espionage_agents WHERE jid = ? AND target_kingdom = ?').get(trial.suspect_jid, activeKingdom);
        if (isSpy) {
          db.prepare('DELETE FROM espionage_agents WHERE jid = ?').run(trial.suspect_jid);
          db.prepare('UPDATE players SET prison_status = ?, gold = CAST(gold * 0.5 AS INTEGER) WHERE jid = ?').run(activeKingdom, trial.suspect_jid);
          db.prepare('UPDATE players SET gold = gold + 50000 WHERE jid = ?').run(trial.accuser_jid);
          return safeSend(sock, jid, { text: `⚖️🔥 *VONIS MATI TEPAT SASARAN!* 🔥⚖️\n*${suspect?.name}* terbukti sebagai **MATA-MATA MUSUH**!\nHartanya disita negara, dia dijebloskan ke penjara, dan Penuntut mendapat hadiah *🪙 50.000 Koin*!` });
        } else {
          db.prepare('UPDATE players SET prison_status = ?, gold = MAX(0, gold - 30000) WHERE jid = ?').run(activeKingdom, trial.accuser_jid);
          return safeSend(sock, jid, { text: `⚖️💀 *FITNAH KEJI TERUNGKAP!* 💀⚖️\n*${suspect?.name}* ternyata warga setia kerajaan!\nPenuntut (*${findPlayer(trial.accuser_jid)?.name}*) didenda 🪙 30.000 Koin dan **dijebloskan ke penjara**!` });
        }
      } else {
        db.prepare('UPDATE active_trials SET votes_yes = ?, votes_no = ? WHERE group_jid = ?').run(JSON.stringify(vYes), JSON.stringify(vNo), jid);
        return safeSend(sock, jid, { text: `🗳️ Suara dicatat! Setuju: *${vYes.length}/3* | Tolak: *${vNo.length}*` });
      }
    }

    if (['santet', 'assassin'].includes(cmd)) {
      const targetTag = mentionedJid || p1;
      if (!targetTag) return safeSend(sock, jid, { text: `🗡️ Format: *santet @tag* (Sewa pembunuh bayaran seharga 🪙 75.000 Koin untuk melumpuhkan 50% CP target selama 2 jam!)` });
      const target = findPlayer('', targetTag);
      if (!target || target.jid === player.jid) return safeSend(sock, jid, { text: `⚠️ Target tidak valid!` });
      if (num(player.gold) < 75000) return safeSend(sock, jid, { text: `⚠️ Jasa Dark Guild membutuhkan *🪙 75.000 Koin*!` });
      db.prepare('UPDATE players SET gold = gold - 75000 WHERE jid = ?').run(player.jid);
      db.prepare('UPDATE players SET assassin_debuff_until = ? WHERE jid = ?').run(now + 7200000, target.jid);
      return safeSend(sock, jid, { text: `🥷🩸 *SERANGAN BAYANGAN GELAP!* 🩸🥷\nSeseorang menyewa pembunuh bayaran Dark Guild!\n*${target.name}* terkena racun mematikan — **Combat Power turun 50% selama 2 jam**!` });
    }

    if (cmd === 'kiamat') {
      const cat = db.prepare("SELECT * FROM world_cataclysms WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1").get();
      if (!cat) return safeSend(sock, jid, { text: `🌅 Langit dunia Dynasty sedang damai. Tidak ada bencana kiamat saat ini.` });
      if (p1 === 'bantu') {
        if (p2 === 'cp') {
          db.prepare('UPDATE world_cataclysms SET cur_cp = cur_cp + ? WHERE id = ?').run(effectiveCP, cat.id);
          return safeSend(sock, jid, { text: `🛡️ *${player.name}* mengerahkan *+${fmt(effectiveCP)} CP* menahan bencana *${cat.title}*!` });
        }
        if (p2 === 'logistik') {
          const itemSample = db.prepare('SELECT item_code, amount FROM kingdom_inventory WHERE kingdom = ? AND amount >= 50 LIMIT 1').get(activeKingdom);
          if (!itemSample) return safeSend(sock, jid, { text: `⚠️ Tidak ada stok barang di Gudang yang mencapai minimal 50 unit untuk disumbangkan!` });
          db.prepare('UPDATE kingdom_inventory SET amount = amount - 50 WHERE kingdom = ? AND item_code = ?').run(activeKingdom, itemSample.item_code);
          db.prepare('UPDATE world_cataclysms SET cur_items = cur_items + 50 WHERE id = ?').run(cat.id);
          return safeSend(sock, jid, { text: `📦 *${player.name}* menyumbangkan *50x [${display(itemSample.item_code)}]* untuk benteng pertahanan dunia!` });
        }
      }
      const minsLeft = Math.max(1, Math.floor((cat.end_time - now) / 60000));
      let txt = `☄️ *STATUS BENCANA KIAMAT DUNIA* ☄️\nAncaman: *${cat.title}*\n⏳ Sisa Waktu: *${minsLeft} Menit*\n\n`;
      txt += `⚔️ Pertahanan CP Gabungan: ${renderProgressBar(cat.cur_cp, cat.req_cp)} (${fmt(cat.cur_cp)}/${fmt(cat.req_cp)})\n`;
      txt += `📦 Logistik Benteng Dunia: ${renderProgressBar(cat.cur_items, cat.req_items)} (${fmt(cat.cur_items)}/${fmt(cat.req_items)})\n\n`;
      txt += `👉 Ketik *kiamat bantu cp* atau *kiamat bantu logistik* untuk menyelamatkan server!`;
      return safeSend(sock, jid, { text: txt });
    }

    if (['cuaca', 'weather'].includes(cmd)) {
      return safeSend(sock, jid, { text: `🌦️ *INFORMASI CUACA DUNIA*\nSaat ini: *${weatherInfo.name}*\n• Pengali Harga & Kelezatan Mutasi: *x${weatherInfo.mult}*\n• Peluang Mutasi Panen: *${Math.floor(weatherInfo.chance * 100)}%*` });
    }

    if (['profesi', 'job'].includes(cmd)) {
      const jobs = ['Alkemis', 'Pandai_Besi', 'Jenderal', 'Pedagang'];
      let targetJob = p1 ? p1.charAt(0).toUpperCase() + p1.slice(1).toLowerCase() : '';
      if (p1 === 'pandai_besi') targetJob = 'Pandai_Besi';
      if (!jobs.includes(targetJob)) return safeSend(sock, jid, { text: `💼 *Pilihan Profesi:*\n• Alkemis (Hasil Masak x2)\n• Pandai_Besi (Hasil Tempa x2)\n• Jenderal (Bonus CP War/Raid/Invasi +25%)\n• Pedagang (Jual ke NPC lebih cepat)\n\nKetik: *profesi [nama]*` });
      db.prepare('UPDATE players SET job_class = ? WHERE jid = ?').run(targetJob, player.jid);
      return safeSend(sock, jid, { text: `🎓 Profesi Anda kini resmi menjadi *${targetJob}*!` });
    }

    if (cmd === 'kultivasi') {
      const cLvl = num(player.cultivation_realm, 1), cData = CULTIVATION[cLvl - 1], curQi = num(player.cultivation_qi, 0);
      if (member.afk_activity === 'kultivasi') {
        const mins = Math.floor((Date.now() - member.afk_start_time) / 60000);
        if (mins < 1) return safeSend(sock, jid, { text: `⚠️ Minimal meditasi 1 menit.` });
        const labLvl = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, 'lab')?.level || 1;
        const banquetMod = hasBanquetBuff ? 1.5 : 1.0;
        const gainQi = Math.floor(mins * (120 + (cLvl * 60) + (labLvl * 25)) * banquetMod), newQi = Math.min(curQi + gainQi, cData.maxQi);
        db.prepare("UPDATE kingdom_members SET afk_activity = NULL, afk_start_time = 0 WHERE jid = ?").run(member.jid);
        db.prepare('UPDATE players SET cultivation_qi = ? WHERE jid = ?').run(newQi, player.jid);
        updateDailyProgress(player.jid, 'kultivasi', 1);
        return safeSend(sock, jid, { text: `🧘‍♂️ *MEDITASI SELESAI (${mins} Menit)*\n🌀 Qi Diserap: +${fmt(gainQi)} (Lab Lv.${labLvl}${hasBanquetBuff ? ' + Buff Pesta 1.5x' : ''})\n📊 Total Qi: ${fmt(newQi)} / ${fmt(cData.maxQi)}` });
      } else {
        if (member.afk_activity) return safeSend(sock, jid, { text: `⚠️ Anda masih sedang AFK *${member.afk_activity.toUpperCase()}*! Ketik *${member.afk_activity}* dulu untuk menyelesaikannya.` });
        if (curQi >= cData.maxQi) return safeSend(sock, jid, { text: `⚡ Qi sudah penuh! Ketik *terobosan*!` });
        db.prepare("UPDATE kingdom_members SET afk_activity = 'kultivasi', afk_start_time = ? WHERE jid = ?").run(Date.now(), member.jid);
        return safeSend(sock, jid, { text: `🧘‍♂️ *${player.name}* mulai bermeditasi menyerap Qi...\n(Ketik *kultivasi* lagi nanti untuk klaim Qi)` });
      }
    }

    if (cmd === 'terobosan') {
      const cLvl = num(player.cultivation_realm, 1);
      if (cLvl >= 9) return safeSend(sock, jid, { text: `👑 Anda sudah berada di puncak Kaisar Surgawi!` });
      const cData = CULTIVATION[cLvl - 1];
      if (num(player.cultivation_qi, 0) < cData.maxQi) return safeSend(sock, jid, { text: `⚠️ Qi belum cukup! (${fmt(player.cultivation_qi)} / ${fmt(cData.maxQi)} Qi)` });
      if (Math.random() >= cData.failChance) {
        const nextData = CULTIVATION[cLvl];
        db.prepare('UPDATE players SET cultivation_realm = cultivation_realm + 1, cultivation_qi = 0, combat_power = combat_power + ? WHERE jid = ?').run(nextData.cp - cData.cp, player.jid);
        return safeSend(sock, jid, { text: `🌩️ *TEROBOSAN BERHASIL!*\nNaik ke tingkat: 🌟 *${nextData.name}*\n💥 Kekuatan Tempur: +${fmt(nextData.cp - cData.cp)} CP!` });
      } else {
        db.prepare('UPDATE players SET cultivation_qi = ? WHERE jid = ?').run(Math.floor(cData.maxQi * 0.5), player.jid);
        return safeSend(sock, jid, { text: `💀 *TEROBOSAN GAGAL!*\nTersambar Petir Surgawi, Qi terkuras 50%.` });
      }
    }

    if (['bangunan', 'build'].includes(cmd)) {
      const bList = db.prepare('SELECT building_name, level FROM kingdom_buildings WHERE kingdom = ?').all(activeKingdom);
      let txt = `🏰 *FASILITAS KERAJAAN ${activeKingdom.toUpperCase()}*\n\n`;
      bList.forEach(b => {
        let desc = '';
        if (b.building_name === 'sumur') desc = `(+${b.level * 10} Air per ambil)`;
        if (b.building_name === 'kompor') desc = `(+${b.level * 5} Api per ambil)`;
        if (b.building_name === 'lumbung') desc = `(+${b.level * 8}% Hasil Panen & Kurangi Busuk Pangan)`;
        if (b.building_name === 'tambang') desc = `(+${b.level * 8}% Hasil Tambang/Lumber)`;
        if (b.building_name === 'lab') desc = `(+${b.level * 25} Qi/menit saat Kultivasi)`;
        if (b.building_name === 'pelabuhan') desc = `(+${b.level * 10}% Hasil Ekspor Kapal & Percepat Layar)`;
        txt += `• *${display(b.building_name)}* (Lv.${b.level}) ${desc}\n`;
      });
      return safeSend(sock, jid, { text: txt + `\nUpgrade: *upgrade [sumur/kompor/lumbung/tambang/lab/pelabuhan]*` });
    }

    if (cmd === 'upgrade') {
      let bName = p1;
      const validB = ['sumur', 'kompor', 'lumbung', 'tambang', 'lab', 'pelabuhan'];
      if (!validB.includes(bName)) {
        let heroName = args.slice(1).join(' ').toLowerCase();
        const hero = db.prepare('SELECT * FROM kingdom_heroes WHERE kingdom = ? AND LOWER(hero_name) = ?').get(activeKingdom, heroName);
        if (!hero) return safeSend(sock, jid, { text: `⚠️ Bangunan/Hero [${display(heroName || bName)}] tidak ditemukan!` });
        const kas = db.prepare('SELECT koin FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
        if (!kas || kas.koin < 100000) return safeSend(sock, jid, { text: `⚠️ Kas Negara kurang (Butuh 🪙 100.000)!` });
        db.prepare('UPDATE kingdom_treasury SET koin = koin - 100000 WHERE kingdom = ?').run(activeKingdom);
        db.prepare('UPDATE kingdom_heroes SET level = level + 1, power = power + 2500 WHERE id = ?').run(hero.id);
        return safeSend(sock, jid, { text: `📈 Pahlawan *${hero.hero_name}* naik ke Lv.${hero.level + 1}! (CP +2.500)` });
      }
      const bData = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, bName);
      const nextLvl = (bData ? bData.level : 1) + 1, cost = nextLvl * 250000;
      const kas = db.prepare('SELECT koin FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
      if (!kas || kas.koin < cost) return safeSend(sock, jid, { text: `⚠️ Kas Negara kurang! Butuh 🪙 ${fmt(cost)} untuk upgrade ${display(bName)} ke Lv.${nextLvl}.` });
      db.prepare('UPDATE kingdom_treasury SET koin = koin - ? WHERE kingdom = ?').run(cost, activeKingdom);
      db.prepare('INSERT INTO kingdom_buildings (kingdom, building_name, level) VALUES (?, ?, ?) ON CONFLICT(kingdom, building_name) DO UPDATE SET level = level + 1').run(activeKingdom, bName, nextLvl);
      return safeSend(sock, jid, { text: `🏗️ Fasilitas *[${display(bName)}]* berhasil ditingkatkan ke Level ${nextLvl}!` });
    }

    if (cmd === 'air') {
      const sumur = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, 'sumur')?.level || 1;
      const amount = sumur * 10;
      db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, 'air', ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(activeKingdom, amount, amount);
      return safeSend(sock, jid, { text: `💧 Menimba air dari *Sumur Faksi (Lv.${sumur})* ➔ +${fmt(amount)}x [AIR] masuk Gudang!` });
    }

    if (cmd === 'api') {
      const kompor = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, 'kompor')?.level || 1;
      const amount = kompor * 5;
      db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, 'api', ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(activeKingdom, amount, amount);
      return safeSend(sock, jid, { text: `🔥 Mengambil bara dari *Kompor Faksi (Lv.${kompor})* ➔ +${fmt(amount)}x [API] masuk Gudang!` });
    }

    // ================= 6 DIVISI SDA (REBALANCED V18: ANTI-OVERFLOW & KUALITAS TINGGI) =================
    if (['tani', 'mancing', 'nambang', 'lumber', 'diving', 'explore'].includes(cmd)) {
      if (member.afk_activity === cmd) {
        const rawMins = Math.floor((Date.now() - member.afk_start_time) / 60000);
        if (rawMins < 1) return safeSend(sock, jid, { text: `⚠️ Minimal durasi bekerja adalah 1 menit.` });
        // Batas Efektif Maksimal 60 Menit per klaim agar AFK semalaman tidak membanjiri jutaan item sampah
        const effMins = Math.min(60, rawMins);
        const bLumbung = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, 'lumbung')?.level || 1;
        const bTambang = db.prepare('SELECT level FROM kingdom_buildings WHERE kingdom = ? AND building_name = ?').get(activeKingdom, 'tambang')?.level || 1;
        const bMod = Math.min(2.5, 1 + ((['tani','mancing','diving'].includes(cmd) ? bLumbung : bTambang) * 0.08));
        const toolMod = (db.prepare(`SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = 'cangkul_besi'`).get(activeKingdom)?.amount > 0) ? 1.25 : 1;
        const petWinner = db.prepare("SELECT val_text FROM system_state WHERE key = 'pet_contest_winner'").get()?.val_text || 'NONE';
        const petContestMod = (petWinner === activeKingdom) ? 1.25 : 1.0;

        const pool = POOLS[cmd], jenisCount = Math.min(8, Math.max(3, Math.floor(effMins / 5) + 2));
        let harvested = {};
        for (let i = 0; i < jenisCount; i++) {
          const roll = Math.random();
          let item = roll < 0.06 ? pool.l[Math.floor(Math.random() * pool.l.length)] : roll < 0.22 ? pool.r[Math.floor(Math.random() * pool.r.length)] : roll < 0.55 ? pool.u[Math.floor(Math.random() * pool.u.length)] : pool.c[Math.floor(Math.random() * pool.c.length)];
          if (Math.random() < weatherInfo.chance) item = `${item}_${curWeather}`;
          // Rumus Logaritmik Terkontrol: Mencegah ledakan kuantitas
          const amt = Math.max(1, Math.floor(Math.sqrt(effMins) * (2 + Math.random() * 2.5) * bMod * toolMod * petContestMod));
          harvested[item] = (harvested[item] || 0) + amt;
        }
        const spyInfo = db.prepare('SELECT * FROM espionage_agents WHERE jid = ? AND target_kingdom = ?').get(player.jid, activeKingdom);
        db.prepare("UPDATE kingdom_members SET afk_activity = NULL, afk_start_time = 0 WHERE jid = ?").run(member.jid);
        let reportText = `🛑 *EKSPEDISI ${cmd.toUpperCase()} SELESAI (${rawMins}m | Efektif ${effMins}m)*\n🌦️ Cuaca: ${weatherInfo.name}${petContestMod > 1 ? ' | 🐉 Buff Kontes Pet +25%' : ''}\nHasil panen berkualitas masuk ke Gudang Faksi:\n`, totalStolen = 0;
        for (const [code, count] of Object.entries(harvested)) {
          if (spyInfo && count >= 3) {
            const stolen = Math.max(1, Math.floor(count * 0.25)), remain = count - stolen;
            totalStolen += stolen;
            db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(activeKingdom, code, remain, remain);
            db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(spyInfo.true_kingdom, code, stolen, stolen);
          } else {
            db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(activeKingdom, code, count, count);
          }
          const { mut, mult } = stripMutation(code);
          reportText += `• +${fmt(count)}x [${display(code)}]${mut ? ` ✨*[MUTASI x${mult}]*` : ''}\n`;
        }
        if (spyInfo && totalStolen > 0) db.prepare('UPDATE espionage_agents SET intel_stolen = intel_stolen + ? WHERE jid = ?').run(totalStolen, player.jid);
        return safeSend(sock, jid, { text: reportText });
      } else {
        if (member.afk_activity) return safeSend(sock, jid, { text: `⚠️ Anda sedang AFK *${member.afk_activity.toUpperCase()}*! Ketik *${member.afk_activity}* dulu untuk memanen.` });
        db.prepare("UPDATE kingdom_members SET afk_activity = ?, afk_start_time = ? WHERE jid = ?").run(cmd, Date.now(), member.jid);
        return safeSend(sock, jid, { text: `⛏️ *MEMULAI ${cmd.toUpperCase()}...*\n🌦️ Cuaca: ${weatherInfo.name} (Peluang Mutasi x${weatherInfo.mult})\n_(Ketik *${cmd}* lagi nanti untuk klaim hasil; batas efektif per sesi: 60 menit)_` });
      }
    }

    if (cmd === 'resep') {
      if (!p1) {
        let txt = `📖 *PANDUAN RESEP UNIVERSAL*\nDi sistem ini, *SEMUA BAHAN* (termasuk bahan bermutasi cuaca) di Gudang bisa digabungkan!\n\n`;
        txt += `🍳 *Cara Masak:* \`masak [Bahan1] + [Bahan2]\`\nContoh: \`masak padi + air\` ➔ NASI PUTIH\n\n`;
        txt += `⚒️ *Cara Tempa:* \`tempa [Bahan1] + [Bahan2]\`\nContoh: \`tempa bijih_besi + kayu_jati\` ➔ CANGKUL BESI\n\n`;
        txt += `🔍 Cek resep spesifik: *resep [nama_bahan]*`;
        return safeSend(sock, jid, { text: txt });
      }
      const searchItem = stripMutation(args.slice(1).join('_').toLowerCase()).base;
      const cList = db.prepare(`SELECT * FROM cooking_recipes WHERE item1 = ? OR item2 = ? LIMIT 8`).all(searchItem, searchItem);
      const fList = db.prepare(`SELECT * FROM crafting_recipes WHERE item1 = ? OR item2 = ? LIMIT 8`).all(searchItem, searchItem);
      let txt = `🔍 *DAFTAR RESEP UNTUK [${display(searchItem)}]*\n\n`;
      if (cList.length === 0 && fList.length === 0) {
        txt += `💡 Bahan ini bersifat *Fleksibel*! Kamu bisa langsung menggabungkannya dengan bumbu/logam/api/air apa saja yang ada di \`gudang\`!`;
      } else {
        cList.forEach(r => txt += `🍳 \`masak ${r.item1} + ${r.item2}\` ➔ *${display(r.result_item)}*\n`);
        fList.forEach(r => txt += `⚒️ \`tempa ${r.item1} + ${r.item2}\` ➔ *${display(r.result_item)}*\n`);
      }
      return safeSend(sock, jid, { text: txt });
    }

    if (['masak', 'tempa'].includes(cmd)) {
      let rest = cleanText.substring(cleanText.indexOf(' ') + 1);
      if (!rest.includes('+')) return safeSend(sock, jid, { text: `⚠️ Format: *${cmd} [Bahan1] + [Bahan2]*\nContoh: *${cmd} ${cmd === 'masak' ? 'padi + air' : 'bijih_besi + api'}*` });
      let parts = rest.split('+'), item1 = parts[0].trim().replace(/\s+/g, '_').toLowerCase(), item2 = parts[1].trim().replace(/\s+/g, '_').toLowerCase();
      if (!item1 || !item2) return safeSend(sock, jid, { text: `⚠️ Masukkan 2 nama bahan!` });
      const s1 = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, item1)?.amount || 0;
      const s2 = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, item2)?.amount || 0;
      if (item1 === item2 && s1 < 2) return safeSend(sock, jid, { text: `⚠️ Stok [${display(item1)}] di Gudang kurang! Butuh minimal 2x.` });
      if (s1 < 1) return safeSend(sock, jid, { text: `⚠️ Bahan [${display(item1)}] tidak ada di Gudang Faksi!` });
      if (s2 < 1) return safeSend(sock, jid, { text: `⚠️ Bahan [${display(item2)}] tidak ada di Gudang Faksi!` });
      db.prepare('UPDATE kingdom_inventory SET amount = amount - 1 WHERE kingdom = ? AND item_code = ?').run(activeKingdom, item1);
      db.prepare('UPDATE kingdom_inventory SET amount = amount - 1 WHERE kingdom = ? AND item_code = ?').run(activeKingdom, item2);
      const resultItem = resolveRecipe(cmd, item1, item2);
      const jobMod = (player.job_class === 'Alkemis' && cmd === 'masak') || (player.job_class === 'Pandai_Besi' && cmd === 'tempa') ? 2 : 1;
      db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(activeKingdom, resultItem, jobMod, jobMod);
      let lombaTxt = '';
      if (cmd === 'masak') {
        db.prepare('UPDATE players SET cook_total = COALESCE(cook_total,0) + ? WHERE jid = ?').run(jobMod, player.jid);
        updateDailyProgress(player.jid, 'masak', jobMod);
        const day = new Date().getDay();
        if (day === 5 || day === 6) {
          const wk = getWeekKey();
          db.prepare(`INSERT INTO weekly_events (event_type, period_key, jid, kingdom, score) VALUES ('COOKING', ?, ?, ?, ?) ON CONFLICT(event_type, period_key, jid) DO UPDATE SET score = score + ?`).run(wk, player.jid, activeKingdom, jobMod, jobMod);
          lombaTxt = `\n🏆 *Lomba Masak Jumat-Sabtu:* +${jobMod} Poin Masakan! (Cek: *lombamasak*)`;
        }
      }
      const { mut, mult } = stripMutation(resultItem);
      return safeSend(sock, jid, { text: `✨ *BERHASIL MERACIK!*\n[${display(item1)}] ➕ [${display(item2)}] ➡️ *${jobMod}x [${display(resultItem)}]*${mut ? ` ✨*[MUTASI x${mult}]*` : ''}${lombaTxt}` });
    }

    if (cmd === 'gudang') {
      const allItems = db.prepare('SELECT item_code, amount FROM kingdom_inventory WHERE kingdom = ? AND amount > 0 ORDER BY amount DESC').all(activeKingdom);
      if (allItems.length === 0) return safeSend(sock, jid, { text: `📦 *GUDANG LOGISTIK ${activeKingdom.toUpperCase()}*\n_Gudang masih kosong._` });
      const validCats = ['tani', 'mancing', 'nambang', 'lumber', 'diving', 'explore', 'olahan', 'mutasi'];
      if (!p1 || !validCats.includes(p1)) {
        let counts = { tani: 0, mancing: 0, nambang: 0, lumber: 0, diving: 0, explore: 0, olahan: 0, mutasi: 0 };
        allItems.forEach(it => { const det = getItemDetails(it.item_code); counts[det.category] = (counts[det.category] || 0) + it.amount; if (det.mut) counts.mutasi += it.amount; });
        let txt = `📦 *RINGKASAN GUDANG ${activeKingdom.toUpperCase()}*\n\n`;
        txt += `🌾 \`gudang tani\` : ${fmt(counts.tani)} item\n`;
        txt += `🎣 \`gudang mancing\` : ${fmt(counts.mancing)} item\n`;
        txt += `⛏️ \`gudang nambang\` : ${fmt(counts.nambang)} item\n`;
        txt += `🪓 \`gudang lumber\` : ${fmt(counts.lumber)} item\n`;
        txt += `🤿 \`gudang diving\` : ${fmt(counts.diving)} item\n`;
        txt += `🧭 \`gudang explore\` : ${fmt(counts.explore)} item\n`;
        txt += `🍳 \`gudang olahan\` : ${fmt(counts.olahan)} item\n`;
        txt += `✨ \`gudang mutasi\` : ${fmt(counts.mutasi)} item\n\n`;
        txt += `*15 Stok Terbanyak Saat Ini:*\n`;
        allItems.slice(0, 15).forEach(it => txt += `• [${display(it.item_code)}]: ${fmt(it.amount)}x\n`);
        txt += `\n♻️ _Tips: Tumpukan >500 unit rawan karatan/busuk! Gunakan \`lebur [barang] [jml]\` untuk ditukar jadi Soul Point & Koin!_`;
        return safeSend(sock, jid, { text: txt });
      }
      const filtered = allItems.filter(it => { const det = getItemDetails(it.item_code); return p1 === 'mutasi' ? Boolean(det.mut) : det.category === p1; });
      let txt = `📦 *GUDANG DIVISI ${p1.toUpperCase()} (${activeKingdom.toUpperCase()})*\n\n`;
      if (filtered.length === 0) txt += `_Belum ada stok di kategori ${p1.toUpperCase()}._`;
      filtered.slice(0, 50).forEach(it => { const det = getItemDetails(it.item_code); txt += `• [${display(it.item_code)}]${det.mut ? ` ✨(x${det.mult})` : ''}: ${fmt(it.amount)}x\n`; });
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'market') {
      const list = db.prepare('SELECT * FROM npc_market WHERE kingdom = ? ORDER BY id DESC LIMIT 15').all(activeKingdom);
      let txt = `🛒 *ETALASE PASAR NPC ${activeKingdom.toUpperCase()}*\n_(Cek \`marketsummary\` untuk melihat daftar harga jual tertinggi hari ini)_\n\n`;
      if (list.length === 0) txt += `_Belum ada barang yang dipajang. Ketik: jual [barang] [jumlah] [harga_total]_`;
      list.forEach(it => txt += `• *${fmt(it.amount)}x [${display(it.item_code)}]* — Harga: 🪙 ${fmt(it.price)}\n`);
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'jual') {
      let parts = cleanText.split(/\s+/);
      if (parts.length < 4) return safeSend(sock, jid, { text: `⚠️ Format: *jual [nama_barang] [jumlah] [total_harga]*` });
      let price = parseInt(parts.pop()), qty = parseInt(parts.pop()), rawItem = parts.slice(1).join('_').toLowerCase();
      if (isNaN(qty) || isNaN(price) || qty < 1 || price < 1) return safeSend(sock, jid, { text: `⚠️ Jumlah dan harga harus berupa angka positif!` });
      const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, rawItem)?.amount || 0;
      if (stock < qty) return safeSend(sock, jid, { text: `⚠️ Stok [${display(rawItem)}] di Gudang kurang! (Tersedia: ${fmt(stock)})` });
      const det = getItemDetails(rawItem), maxUnitPrice = Math.floor(det.basePrice * det.mult * 2.5), maxTotalPrice = maxUnitPrice * qty;
      if (price > maxTotalPrice) return safeSend(sock, jid, { text: `🚫 *DITOLAK PEDAGANG NPC!*\nHarga yang Anda tawarkan (🪙 ${fmt(price)}) terlalu tidak masuk akal!\n📊 Batas Harga Wajar untuk *${fmt(qty)}x [${display(rawItem)}]* (Mutasi x${det.mult}) adalah maksimal *🪙 ${fmt(maxTotalPrice)}* (🪙 ${fmt(maxUnitPrice)}/unit).` });
      const supplyMult = getMarketSupplyMultiplier(rawItem);
      const supplyWarn = supplyMult < 1.0 ? `\n📉 _Peringatan: Barang ini sedang oversupply di pasar lokal (Nilai jual ${Math.round(supplyMult * 100)}%). Gunakan ekspor \`kontrak\` di Pelabuhan untuk harga penuh!_` : '';
      db.prepare('UPDATE kingdom_inventory SET amount = amount - ? WHERE kingdom = ? AND item_code = ?').run(qty, activeKingdom, rawItem);
      db.prepare('INSERT INTO npc_market (kingdom, seller_jid, item_code, amount, price, listed_at) VALUES (?, ?, ?, ?, ?, ?)').run(activeKingdom, player.jid, rawItem, qty, price, Date.now());
      return safeSend(sock, jid, { text: `🛒 *DIPAJANG DI ETALASE NPC!*\nBarang: *${fmt(qty)}x [${display(rawItem)}]*\nTotal Harga: 🪙 ${fmt(price)}${supplyWarn}\n\nKafilah NPC sedang menuju kemari untuk membelinya!` });
    }

    if (['sacrifice', 'korban'].includes(cmd)) {
      if (!p1 || !['item', 'hero'].includes(p1)) return safeSend(sock, jid, { text: `🔮 *ALTAR PENGORBANAN JIWA (SACRIFICE)*\n🔮 Soul Point Anda: *${fmt(player.soul_points)} Point*\n\n• Korban Barang: *sacrifice item [nama_barang] [jumlah]*\n• Korban Hero: *sacrifice hero [nama_hero]*\n• Buka Toko: *soulshop*` });
      if (p1 === 'item') {
        let qty = parseInt(args[args.length - 1]), itemCode = args.slice(2, -1).join('_').toLowerCase();
        if (isNaN(qty) || qty < 1 || !itemCode) return safeSend(sock, jid, { text: `⚠️ Format: *sacrifice item [nama_barang] [jumlah]*` });
        const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, itemCode)?.amount || 0;
        if (stock < qty) return safeSend(sock, jid, { text: `⚠️ Stok [${display(itemCode)}] di Gudang kurang!` });
        const det = getItemDetails(itemCode), gainSoul = Math.floor(det.soul * det.mult * qty);
        db.prepare('UPDATE kingdom_inventory SET amount = amount - ? WHERE kingdom = ? AND item_code = ?').run(qty, activeKingdom, itemCode);
        db.prepare('UPDATE players SET soul_points = COALESCE(soul_points,0) + ? WHERE jid = ?').run(gainSoul, player.jid);
        return safeSend(sock, jid, { text: `🔮 *PENGORBANAN DITERIMA!*\nMelebur *${fmt(qty)}x [${display(itemCode)}]* ke Altar Jiwa.\n✨ *${player.name}* memperoleh: *+${fmt(gainSoul)} Soul Point*!` });
      }
      if (p1 === 'hero') {
        let hName = args.slice(2).join(' ').toLowerCase();
        const hero = db.prepare('SELECT * FROM kingdom_heroes WHERE kingdom = ? AND LOWER(hero_name) = ?').get(activeKingdom, hName);
        if (!hero) return safeSend(sock, jid, { text: `⚠️ Hero [${display(hName)}] tidak ditemukan di Barak Kerajaan!` });
        const gainSoul = (hero.stars * 25) + (hero.level * 10);
        db.prepare('DELETE FROM kingdom_heroes WHERE id = ?').run(hero.id);
        db.prepare('UPDATE players SET soul_points = COALESCE(soul_points,0) + ? WHERE jid = ?').run(gainSoul, player.jid);
        return safeSend(sock, jid, { text: `🔮 *PENGORBANAN PAHLAWAN!*\nJiwa *${hero.hero_name} (Lv.${hero.level} ⭐${hero.stars})* kembali ke langit.\n✨ *${player.name}* memperoleh: *+${fmt(gainSoul)} Soul Point*!` });
      }
    }

    if (cmd === 'soulshop') {
      let txt = `🔮 *TOKO JIWA (SOUL SHOP)* 🔮\nSoul Point *${player.name}*: *${fmt(player.soul_points)} Point*\n\n`;
      for (const [id, item] of Object.entries(SOUL_SHOP_ITEMS)) txt += `*${id}. ${item.name}* — 🔮 ${fmt(item.cost)} Soul Point\n`;
      return safeSend(sock, jid, { text: txt + `\nKetik: *soulbuy [nomor_id]* untuk menukar!` });
    }

    if (cmd === 'soulbuy') {
      const sel = SOUL_SHOP_ITEMS[p1];
      if (!sel) return safeSend(sock, jid, { text: `⚠️ Pilih ID 1 sampai 6! Ketik *soulshop* untuk melihat daftar.` });
      if (num(player.soul_points) < sel.cost) return safeSend(sock, jid, { text: `⚠️ Soul Point Anda kurang! Butuh 🔮 ${fmt(sel.cost)} (Anda punya: ${fmt(player.soul_points)}).` });
      db.prepare('UPDATE players SET soul_points = soul_points - ? WHERE jid = ?').run(sel.cost, player.jid);
      if (sel.type === 'hero') {
        db.prepare(`INSERT INTO kingdom_heroes (kingdom, hero_name, faction, stars, level, power, hp) VALUES (?, ?, ?, ?, 1, ?, 10000) ON CONFLICT(kingdom, hero_name) DO UPDATE SET level = level + 2, power = power + 15000`).run(activeKingdom, sel.name.split(' (')[0], activeKingdom, sel.stars, sel.power);
        return safeSend(sock, jid, { text: `🦸‍♂️ *PEMBELIAN JIWA SUKSES!*\n*${sel.name}* resmi bergabung ke Barak *${KINGDOM_TRAITS[activeKingdom].name}*!` });
      } else if (sel.type === 'item') {
        db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(activeKingdom, sel.code, sel.amount, sel.amount);
        return safeSend(sock, jid, { text: `📦 *PEMBELIAN JIWA SUKSES!*\n+${sel.amount}x *[${display(sel.code)}]* masuk ke Gudang Faksi!` });
      } else {
        const relicCode = `Cawan_Suci_Abadi_${Date.now().toString().slice(-3)}`;
        db.prepare(`INSERT OR IGNORE INTO kingdom_museum (kingdom, relic_name) VALUES (?, ?)`).run(activeKingdom, relicCode);
        return safeSend(sock, jid, { text: `🏺 *PEMBELIAN JIWA SUKSES!*\nRelik *[${display(relicCode)}]* disimpan ke Museum Faksi (+5.000 CP Permanen)!` });
      }
    }

    if (['chef', 'hidangkan'].includes(cmd)) {
      const cState = db.prepare("SELECT * FROM system_state WHERE key = 'chef_maior'").get();
      if (!cState || cState.val_text !== 'ACTIVE') return safeSend(sock, jid, { text: `👨‍🍳 *Chef Maior* sedang tidak ada di tempat! Beliau hanya datang setiap 3 jam sekali selama 10 menit.` });
      let dish = args.slice(1).join('_').toLowerCase();
      if (!dish) return safeSend(sock, jid, { text: `🍽️ Ketik: *hidangkan [nama_masakan_di_gudang]*` });
      const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, dish)?.amount || 0;
      if (stock < 1) return safeSend(sock, jid, { text: `⚠️ Masakan [${display(dish)}] tidak ada di Gudang!` });
      db.prepare('UPDATE kingdom_inventory SET amount = amount - 1 WHERE kingdom = ? AND item_code = ?').run(activeKingdom, dish);
      const det = getItemDetails(dish);
      if (Math.random() < (0.015 * (det.mut ? det.mult : 1))) {
        db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, 2000000, 0) ON CONFLICT DO UPDATE SET koin = koin + 2000000`).run(activeKingdom);
        db.prepare(`UPDATE players SET gold = COALESCE(gold,0) + 500000, soul_points = COALESCE(soul_points,0) + 50, chef_title = 'Master Chef Imperial' WHERE jid = ?`).run(player.jid);
        return broadcastToFactions(sock, jid, { text: `🌟👨‍🍳 *KEAJAIBAN DAPUR! CHEF MAIOR MENERIMA MASAKAN!* 👨‍🍳🌟\nChef Maior mencicipi *[${display(dish)}]* buatan *${player.name}* (${activeKingdom.toUpperCase()}) dan meneteskan air mata haru!\n\n💬 *"SEMPURNA! Kematangan, bumbu, dan auranya benar-benar kelas dewa!"*\n🎁 Hadiah Kas ${activeKingdom.toUpperCase()}: +🪙 2.000.000\n🎁 Hadiah Koki: +🪙 500.000 & +🔮 50 Soul Point!` });
      } else {
        return safeSend(sock, jid, { text: `🍽️ *${player.name}* menghidangkan *[${display(dish)}]* kepada Chef Maior...\n\n${CHEF_ROASTS[Math.floor(Math.random() * CHEF_ROASTS.length)]}` });
      }
    }

    if (cmd === 'merchant') {
      const stocks = db.prepare('SELECT * FROM merchant_stock WHERE stock > 0').all();
      let txt = `🐪 *TENDA MERCHANT KELILING*\nEmasku: 🪙 ${fmt(player.gold)}\n\n`;
      if (stocks.length === 0) txt += `_Seluruh barang dagangan Merchant sudah habis diborong! Tunggu kedatangan berikutnya._`;
      stocks.forEach(s => txt += `*ID ${s.id}.* [${display(s.item_code)}] — Stok: ${s.stock}x | Harga: 🪙 ${fmt(s.price)}/unit\n`);
      return safeSend(sock, jid, { text: txt + `\nBeli: *belimerchant [id] [jumlah]*` });
    }

    if (cmd === 'belimerchant') {
      let id = parseInt(p1), qty = parseInt(p2) || 1;
      const item = db.prepare('SELECT * FROM merchant_stock WHERE id = ?').get(id);
      if (!item || item.stock < qty) return safeSend(sock, jid, { text: `⚠️ Stok Merchant tidak mencukupi!` });
      const totalCost = item.price * qty;
      if (num(player.gold) < totalCost) return safeSend(sock, jid, { text: `⚠️ Koin pribadi Anda kurang! Butuh 🪙 ${fmt(totalCost)}.` });
      db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(totalCost, player.jid);
      db.prepare('UPDATE merchant_stock SET stock = stock - ? WHERE id = ?').run(qty, id);
      db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET amount = amount + ?`).run(activeKingdom, item.item_code, qty, qty);
      return safeSend(sock, jid, { text: `🐪 *TRANSAKSI MERCHANT BERHASIL!*\n*${player.name}* membeli *${qty}x [${display(item.item_code)}]* dan menyimpannya ke Gudang Faksi!` });
    }

    if (cmd === 'lombamasak') {
      const wk = getWeekKey();
      const topPlayers = db.prepare(`SELECT jid, kingdom, score FROM weekly_events WHERE event_type = 'COOKING' AND period_key = ? ORDER BY score DESC LIMIT 10`).all(wk);
      const facScores = db.prepare(`SELECT kingdom, SUM(score) as total FROM weekly_events WHERE event_type = 'COOKING' AND period_key = ? GROUP BY kingdom ORDER BY total DESC`).all(wk);
      let txt = `🍳 *PAPAN PERINGKAT LOMBA MASAK (JUMAT & SABTU)* 🍳\nPeriode: ${wk}\n\n🏛️ *Skor Kerajaan:*\n`;
      if (facScores.length === 0) txt += `_Belum ada masakan yang tercatat minggu ini._\n`;
      facScores.forEach((f, i) => txt += `${i + 1}. *${f.kingdom.toUpperCase()}* — ${fmt(f.total)} Hidangan\n`);
      txt += `\n👨‍🍳 *Top Koki Kerajaan:*\n`;
      topPlayers.forEach((tp, i) => txt += `${i + 1}. *${findPlayer(tp.jid)?.name || 'Warga'}* (${tp.kingdom.toUpperCase()}) — ${fmt(tp.score)}x Masak\n`);
      return safeSend(sock, jid, { text: txt + `\n_Catatan: Masak sebanyak-banyaknya setiap hari Jumat & Sabtu!_` });
    }

    if (cmd === 'tower') {
      const day = new Date().getDay(), curFloor = num(player.tower_floor, 1);
      if (p1 === 'naik' || p1 === 'climb') {
        if (day !== 0 && day !== 1) return safeSend(sock, jid, { text: `🗼 *GERBANG MENARA TERKUNCI!*\nEvent Lomba Menara hanya dibuka setiap hari *Minggu & Senin*!` });
        const hCP = db.prepare('SELECT SUM(power) as t FROM kingdom_heroes WHERE kingdom = ?').get(activeKingdom)?.t || 0;
        const myTotalCP = effectiveCP + Math.floor(hCP * 0.25) + museumBuffCP, reqCP = curFloor * 3500;
        if (myTotalCP < reqCP) return safeSend(sock, jid, { text: `💀 *GAGAL MENAKLUKKAN LANTAI ${curFloor}!*\nPenjaga Menara memukul mundur pasukanmu!\n⚔️ Kekuatanmu: ${fmt(myTotalCP)} CP\n🛡️ Syarat Lantai ${curFloor}: ${fmt(reqCP)} CP` });
        const nextFloor = curFloor + 1, rewardGold = curFloor * 15000;
        db.prepare('UPDATE players SET tower_floor = ?, gold = COALESCE(gold,0) + ? WHERE jid = ?').run(nextFloor, rewardGold, player.jid);
        db.prepare('UPDATE sentient_weapons SET blood_exp = blood_exp + 20, last_battle = ? WHERE owner_jid = ?').run(now, player.jid);
        db.prepare(`INSERT INTO weekly_events (event_type, period_key, jid, kingdom, score) VALUES ('TOWER', ?, ?, ?, ?) ON CONFLICT(event_type, period_key, jid) DO UPDATE SET score = MAX(score, ?)`).run(getWeekKey(), player.jid, activeKingdom, nextFloor, nextFloor);
        return safeSend(sock, jid, { text: `🗼 *LANTAI ${curFloor} DITAKLUKKAN!*\n*${player.name}* berhasil naik ke *Lantai ${nextFloor}*!\n🎁 Hadiah: +🪙 ${fmt(rewardGold)} Koin!${myWeapon ? `\n${getWeaponQuote(myWeapon.personality)}` : ''}` });
      }
      const topTower = db.prepare(`SELECT name, tower_floor FROM players ORDER BY tower_floor DESC LIMIT 10`).all();
      let txt = `🗼 *MENARA LANGIT (EVENT MINGGU & SENIN)* 🗼\n📍 Posisi *${player.name}*: *Lantai ${curFloor}*\n\n🏆 *10 Penakluk Tertinggi:*\n`;
      topTower.forEach((t, i) => txt += `${i + 1}. *${t.name}* — Lantai ${t.tower_floor}\n`);
      return safeSend(sock, jid, { text: txt + `\n👉 Ketik: *tower naik* untuk menantang penjaga lantai berikutnya!` });
    }

    if (cmd === 'misi') {
      let kas = db.prepare('SELECT quest_level, quest_progress FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom) || { quest_level: 1, quest_progress: 0 };
      if (kas.quest_level > 100) return safeSend(sock, jid, { text: `👑 Misi Kampanye 100 Level Telah Tamat!` });
      const q = getKingdomQuest(kas.quest_level);
      return safeSend(sock, jid, { text: `📜 *MISI NEGARA (LEVEL ${kas.quest_level} / 100)*\n\n🎯 Target: ${fmt(q.amount)}x [${display(q.item)}]\n📈 Progres: ${renderProgressBar(kas.quest_progress, q.amount)} (${fmt(kas.quest_progress)}/${fmt(q.amount)})\n🎁 Hadiah Kas: 🪙 ${fmt(q.reward)}\n\nKetik: *setor [jumlah]*` });
    }

    if (cmd === 'setor') {
      let qty = parseInt(p1);
      if (isNaN(qty) || qty < 1) return safeSend(sock, jid, { text: `⚠️ Format: *setor [jumlah]*` });
      let kas = db.prepare('SELECT quest_level, quest_progress FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
      if (!kas || kas.quest_level > 100) return;
      const q = getKingdomQuest(kas.quest_level);
      qty = Math.min(qty, q.amount - kas.quest_progress);
      const stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, q.item)?.amount || 0;
      if (stock < qty) return safeSend(sock, jid, { text: `⚠️ Stok [${display(q.item)}] di Gudang kurang! (Ada: ${fmt(stock)})` });
      db.prepare('UPDATE kingdom_inventory SET amount = amount - ? WHERE kingdom = ? AND item_code = ?').run(qty, activeKingdom, q.item);
      let newProg = kas.quest_progress + qty;
      if (newProg >= q.amount) {
        db.prepare('UPDATE kingdom_treasury SET quest_level = quest_level + 1, quest_progress = 0, koin = koin + ? WHERE kingdom = ?').run(q.reward, activeKingdom);
        return safeSend(sock, jid, { text: `🎉 *MISI LEVEL ${kas.quest_level} SELESAI!*\n🎁 Kas Kerajaan bertambah 🪙 ${fmt(q.reward)}!` });
      } else {
        db.prepare('UPDATE kingdom_treasury SET quest_progress = ? WHERE kingdom = ?').run(newProg, activeKingdom);
        return safeSend(sock, jid, { text: `🧱 *${player.name}* menyetor ${fmt(qty)}x [${display(q.item)}].\n📈 Progres: ${renderProgressBar(newProg, q.amount)}` });
      }
    }

    if (['pet', 'hewan'].includes(cmd)) {
      let pet = db.prepare('SELECT * FROM kingdom_pets WHERE kingdom = ?').get(activeKingdom);
      if (!pet) return;
      return safeSend(sock, jid, { text: `🐉 *HEWAN SUCI: ${pet.pet_name}*\nLevel: ${pet.level} | 💖 Pesona: ${fmt(pet.charm)} Charm\nEXP: ${fmt(pet.exp)} / ${fmt(pet.level * 1500)}\n⚔️ Bonus CP Faksi: +${fmt(pet.level * 5000)}\n🛡️ Anti-Sabotase: +${pet.level * 2}%\n\n• Beri makan: *kasihmakan [jumlah] [nama_barang]*\n• Rias Pesona: *riaspet* | Cek Kontes: *kontespet*` });
    }

    if (['kasihmakan', 'feed'].includes(cmd)) {
      let qty = parseInt(p1), itemName = args.slice(2).join('_').toLowerCase();
      if (isNaN(qty) || qty < 1 || !itemName) return safeSend(sock, jid, { text: `⚠️ Format: *kasihmakan [jumlah] [nama_barang]*` });
      let stock = db.prepare('SELECT amount FROM kingdom_inventory WHERE kingdom = ? AND item_code = ?').get(activeKingdom, itemName)?.amount || 0;
      if (stock < qty) return safeSend(sock, jid, { text: `⚠️ Stok [${display(itemName)}] di Gudang kurang!` });
      const { mult } = stripMutation(itemName);
      const isCooked = itemName.includes('goreng') || itemName.includes('rebus') || itemName.includes('bakar') || itemName.includes('tumis') || itemName.includes('panggang') || itemName.includes('kukus');
      let baseExp = isCooked ? 150 : 50;
      let expGain = Math.floor(qty * baseExp * mult);
      let charmGain = isCooked ? Math.max(1, Math.floor(qty * mult)) : 0;
      db.prepare('UPDATE kingdom_inventory SET amount = amount - ? WHERE kingdom = ? AND item_code = ?').run(qty, activeKingdom, itemName);
      let pet = db.prepare('SELECT * FROM kingdom_pets WHERE kingdom = ?').get(activeKingdom);
      let newExp = pet.exp + expGain, maxExp = pet.level * 1500, newLevel = pet.level;
      while (newExp >= maxExp) { newExp -= maxExp; newLevel++; maxExp = newLevel * 1500; }
      db.prepare('UPDATE kingdom_pets SET level = ?, exp = ?, charm = COALESCE(charm,0) + ? WHERE kingdom = ?').run(newLevel, newExp, charmGain, activeKingdom);
      return safeSend(sock, jid, { text: `🥩 Memberi makan *${pet.pet_name}* sukses!\n• ⭐ EXP +${fmt(expGain)}${charmGain > 0 ? ` | 💖 Pesona +${charmGain} Charm` : ''}${newLevel > pet.level ? '\n\n🎉 *HEWAN SUCI NAIK KE LEVEL ' + newLevel + '*!' : ''}` });
    }

    if (cmd === 'sabotase') {
      if (!['wei', 'shu', 'wu'].includes(p1) || p1 === activeKingdom) return safeSend(sock, jid, { text: `⚠️ Ketik: *sabotase [wei/shu/wu]*` });
      let targetPet = db.prepare('SELECT level, pet_name FROM kingdom_pets WHERE kingdom = ?').get(p1);
      if (Math.random() < Math.max(0.05, 0.4 - ((targetPet?.level || 1) * 0.02))) {
        db.prepare(`UPDATE kingdom_treasury SET koin = MAX(0, koin - 50000) WHERE kingdom = ?`).run(p1);
        db.prepare(`UPDATE kingdom_treasury SET koin = koin + 50000 WHERE kingdom = ?`).run(activeKingdom);
        return safeSend(sock, jid, { text: `🕵️‍♂️ *SABOTASE SUKSES!*\nBerhasil menguras 🪙 50.000 Koin dari Kas ${p1.toUpperCase()}!` });
      } else {
        db.prepare('UPDATE players SET prison_status = ? WHERE jid = ?').run(p1, player.jid);
        return safeSend(sock, jid, { text: `🚨 *SABOTASE GAGAL!*\nAnda diterkam oleh ${targetPet ? targetPet.pet_name : 'Penjaga'} dan dijebloskan ke penjara ${p1.toUpperCase()}!` });
      }
    }

    if (cmd === 'tebus') {
      const targetTag = mentionedJid || p1;
      if (!targetTag) return safeSend(sock, jid, { text: `⚠️ Tag rekan yang dipenjara! *tebus @tag*` });
      const pTarget = findPlayer('', targetTag);
      if (!pTarget || !pTarget.prison_status) return safeSend(sock, jid, { text: `⚠️ Warga tersebut tidak sedang dipenjara.` });
      const kas = db.prepare('SELECT koin FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom);
      if (!kas || kas.koin < 250000) return safeSend(sock, jid, { text: `⚠️ Kas Negara kurang (Butuh 🪙 250.000)!` });
      db.prepare('UPDATE kingdom_treasury SET koin = koin - 250000 WHERE kingdom = ?').run(activeKingdom);
      db.prepare(`UPDATE kingdom_treasury SET koin = koin + 250000 WHERE kingdom = ?`).run(pTarget.prison_status);
      db.prepare('UPDATE players SET prison_status = NULL WHERE jid = ?').run(pTarget.jid);
      return safeSend(sock, jid, { text: `💸 *TEBUSAN DIBAYAR!*\n*${pTarget.name}* telah dibebaskan dari penjara!` });
    }

    if (cmd === 'museum') {
      let txt = `🏛️ *MUSEUM PUSAKA ${activeKingdom.toUpperCase()}*\nTotal Bonus Pasif: *+${fmt(museumBuffCP)} CP*\n\n`;
      if (museum.length === 0) txt += `_Koleksi masih kosong. Menangkan Event Raid!_`;
      museum.forEach((m, idx) => txt += `${idx + 1}. 🏺 [${display(m)}]\n`);
      return safeSend(sock, jid, { text: txt });
    }

    if (['hero', 'heroes'].includes(cmd)) {
      const heroes = db.prepare('SELECT hero_name, stars, level, power FROM kingdom_heroes WHERE kingdom = ? ORDER BY power DESC').all(activeKingdom);
      let txt = `🦸‍♂️ *PAHLAWAN NASIONAL ${activeKingdom.toUpperCase()}*\n`;
      heroes.forEach(h => txt += `• Lv.${h.level} ${h.hero_name} (⭐${h.stars}) | CP: ${fmt(h.power)}\n`);
      return safeSend(sock, jid, { text: heroes.length > 0 ? txt : `_Belum ada Pahlawan._` });
    }

    if (cmd === 'kas') {
      let kas = db.prepare('SELECT * FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom) || { koin: 0, ingot: 0, royal_bonds: 0 };
      let taxBracket = '0% (Aman)';
      if (kas.koin >= 1000000000000) taxBracket = '25%/hari (Inflasi Ekstrem >1T)';
      else if (kas.koin >= 100000000000) taxBracket = '15%/hari (>100 Miliar)';
      else if (kas.koin >= 1000000000) taxBracket = '8%/hari (>1 Miliar)';
      else if (kas.koin >= 20000000) taxBracket = '4%/hari (>20 Juta)';

      let txt = `🏛️ *KAS NEGARA ${activeKingdom.toUpperCase()}*\n`;
      txt += `• 🪙 Koin Likuid: *${fmt(kas.koin)}*\n`;
      txt += `• 📜 Surat Obligasi: *${fmt(kas.royal_bonds)} Lembar* (+${fmt(num(kas.royal_bonds) * 10000)} CP Faksi)\n`;
      txt += `• ⚖️ Tarif Pajak Pemeliharaan: *${taxBracket}*\n\n`;
      txt += `💡 _Gunakan \`obligasi [jml]\` untuk mengamankan Kas >1T, atau gelar \`perjamuan\` untuk mentraktir seluruh warga!_`;
      return safeSend(sock, jid, { text: txt });
    }

    if (cmd === 'sumbang') {
      const amount = parseInt(p2);
      if (p1 === 'koin' && !isNaN(amount) && amount >= 1 && num(player.gold) >= amount) {
        db.prepare('UPDATE players SET gold = gold - ? WHERE jid = ?').run(amount, player.jid);
        db.prepare(`INSERT INTO kingdom_treasury (kingdom, koin, ingot) VALUES (?, ?, 0) ON CONFLICT DO UPDATE SET koin = koin + ?`).run(activeKingdom, amount, amount);
        updateDailyProgress(player.jid, 'sumbang', amount);
        return safeSend(sock, jid, { text: `🏅 Sumbangan 🪙 ${fmt(amount)} Koin dari *${player.name}* diterima Kas Negara!` });
      }
    }

    if (['war', 'raid'].includes(cmd)) {
      let tName = cmd === 'war' ? 'faction_wars' : 'raid_events';
      let active = db.prepare(`SELECT * FROM ${tName} WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1`).get();
      if (!active) return safeSend(sock, jid, { text: `⚠️ Tidak ada Event ${cmd.toUpperCase()} yang sedang aktif!` });
      let parts = JSON.parse(active.participants || '[]');
      if (parts.includes(player.jid)) return safeSend(sock, jid, { text: `⚠️ Anda sudah mengerahkan pasukan di pertempuran ini!` });
      const hCP = db.prepare('SELECT SUM(power) as t FROM kingdom_heroes WHERE kingdom = ?').get(activeKingdom)?.t || 0;
      const pet = db.prepare('SELECT level FROM kingdom_pets WHERE kingdom = ?').get(activeKingdom);
      const bonds = db.prepare('SELECT royal_bonds FROM kingdom_treasury WHERE kingdom = ?').get(activeKingdom)?.royal_bonds || 0;
      let totalCP = effectiveCP + hCP + museumBuffCP + (pet ? pet.level * 5000 : 0) + (bonds * 10000);
      if (player.job_class === 'Jenderal') totalCP = Math.floor(totalCP * 1.25);
      parts.push(player.jid);
      db.prepare(`UPDATE ${tName} SET ${activeKingdom}_cp = ${activeKingdom}_cp + ?, participants = ? WHERE id = ?`).run(totalCP, JSON.stringify(parts), active.id);
      db.prepare('UPDATE sentient_weapons SET blood_exp = blood_exp + 30, last_battle = ? WHERE owner_jid = ?').run(now, player.jid);
      const targetTitle = cmd === 'war' ? display(active.target_area) : `${active.boss_name} (${active.location_name})`;
      let hpInfo = '';
      if (cmd === 'raid') {
        const curTotalDmg = active.wei_cp + active.shu_cp + active.wu_cp + totalCP;
        hpInfo = `\n📊 Total Serangan Gabungan: ${renderProgressBar(curTotalDmg, active.boss_hp)} (${fmt(curTotalDmg)}/${fmt(active.boss_hp)} CP)`;
      }
      return safeSend(sock, jid, { text: `⚔️ *PASUKAN DIKERAHKAN!*\n🎯 Target: *${targetTitle}*\n💥 Kontribusi: *+${fmt(totalCP)} CP* untuk faksi ${activeKingdom.toUpperCase()}!${hpInfo}${myWeapon ? `\n${getWeaponQuote(myWeapon.personality)}` : ''}` });
    }

    if (cmd === 'rebut') {
      let event = db.prepare("SELECT * FROM world_events WHERE event_type = 'HOURLY_LEGEND' ORDER BY id DESC LIMIT 1").get();
      if (!event || event.claimed_by) return safeSend(sock, jid, { text: `⚠️ Tidak ada artefak jatuh saat ini.` });
      let claimers = JSON.parse(event.claimers || '[]');
      if (claimers.includes(player.jid)) return;
      claimers.push(player.jid);
      if (claimers.length >= 2) {
        db.prepare("UPDATE world_events SET claimed_by = ?, claimers = ? WHERE id = ?").run(activeKingdom, JSON.stringify(claimers), event.id);
        db.prepare(`INSERT INTO kingdom_inventory (kingdom, item_code, amount) VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET amount = amount + 1`).run(activeKingdom, event.item_code);
        return broadcastToFactions(sock, jid, { text: `🎉 Faksi *${activeKingdom.toUpperCase()}* berhasil mengamankan artefak *[${display(event.item_code)}]* ke Gudang!` });
      } else {
        db.prepare("UPDATE world_events SET claim_count = ?, claimers = ? WHERE id = ?").run(claimers.length, JSON.stringify(claimers), event.id);
        return safeSend(sock, jid, { text: `💪 *${player.name}* memegang artefak! Butuh 1 rekan lagi mengetik *rebut*!` });
      }
    }
  } catch (err) { console.error('[Error GameHandler V18]:', err); }
}

