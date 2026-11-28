export const REALMS = [
  { id: 0, name: "Qi Condensation (Lian Qi)", reqQi: 100, baseHp: 120, baseAtk: 25, baseDef: 10, tribulation: "Angin Spiritual Halus" },
  { id: 1, name: "Foundation Establishment (Zhu Ji)", reqQi: 450, baseHp: 300, baseAtk: 65, baseDef: 30, tribulation: "Hujan Jarum Giok" },
  { id: 2, name: "Core Formation (Jie Dan)", reqQi: 1500, baseHp: 750, baseAtk: 160, baseDef: 75, tribulation: "Petir Merah Sembilan Langit" },
  { id: 3, name: "Golden Core (Jin Dan)", reqQi: 4500, baseHp: 1800, baseAtk: 380, baseDef: 180, tribulation: "Halilintar Ungu Inti Emas" },
  { id: 4, name: "Nascent Soul (Yuan Ying)", reqQi: 12000, baseHp: 4200, baseAtk: 880, baseDef: 420, tribulation: "Badai Petir Pemusnah Jiwa" },
  { id: 5, name: "Soul Transformation (Hua Shen)", reqQi: 32000, baseHp: 9500, baseAtk: 2100, baseDef: 980, tribulation: "Api Karma Langit Hitam" },
  { id: 6, name: "Void Refinement (Lian Xu)", reqQi: 85000, baseHp: 22000, baseAtk: 4900, baseDef: 2300, tribulation: "Retakan Dimensi Kehampaan" },
  { id: 7, name: "Body Integration (He Ti)", reqQi: 220000, baseHp: 50000, baseAtk: 11500, baseDef: 5400, tribulation: "Sembilan Naga Petir Suci" },
  { id: 8, name: "Mahayana (Da Cheng)", reqQi: 600000, baseHp: 120000, baseAtk: 27000, baseDef: 12500, tribulation: "Penghakiman Dao Surgawi" },
  { id: 9, name: "Immortal Emperor (Xian Di)", reqQi: 999999999, baseHp: 300000, baseAtk: 68000, baseDef: 30000, tribulation: "Puncak Keabadian" }
];

export const PILLS = {
  qi_pill: { code: "qi_pill", name: "Qi Gathering Pill", cost: 40, desc: "+120 Qi langsung", type: "instant_qi", value: 120 },
  foundation_pill: { code: "foundation_pill", name: "Foundation Pill", cost: 120, desc: "+20% peluang terobos", type: "breakthrough_buff", value: 0.2 },
  tribulation_pill: { code: "tribulation_pill", name: "Heavenly Tribulation Pill", cost: 350, desc: "+35% peluang terobos", type: "breakthrough_buff", value: 0.35 },
  dragon_pill: { code: "dragon_pill", name: "Dragon Blood Pill", cost: 200, desc: "+30% ATK & HP 1x tarung", type: "combat_buff", value: 0.3 }
};

export const SKILLS = [
  "Tebasan Pedang Teratai Biru",
  "Telapak Penghancur Gunung Tai",
  "Formasi Sembilan Naga Petir",
  "Jurus Langkah Bayangan Hantu",
  "Segel Pembalik Langit & Bumi",
  "Cahaya Pedang Bintang Jatuh"
];

export const TOWER_MONSTERS = [
  "Serigala Iblis Bermata Tiga",
  "Boneka Batu Penjaga Kuil",
  "Ular Piton Racun Sembilan",
  "Roh Pedang Tanpa Tuan",
  "Jenderal Tengkorak Baju Zirah"
];

export const TOWER_BOSSES = [
  "Raja Iblis Sayap Hitam",
  "Naga Hitam Penjaga Jurang",
  "Kaisar Asura Penghancur Langit",
  "Dewa Perang Kuno Tersegel"
];
