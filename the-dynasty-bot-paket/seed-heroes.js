import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('dynasty_shared.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS master_heroes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    faction TEXT,
    base_stars INTEGER DEFAULT 5,
    base_power INTEGER DEFAULT 3000
  );
`);

const factions = {
  god: ['God Guan Yu','God Zhao Yun','God Zhuge Liang','God Lu Bu','God Cao Cao','God Sun Ce','God Sima Yi','God Huang Zhong','God Ma Chao','God Zhou Yu','God Pang Tong','God Diao Chan','God Jiang Wei','God Zhang Fei','God Liu Bei','God Zhurong','God Sun Jian','God Taishi Ci','God Hua Tuo','God Zuo Ci'],
  evil: ['Demon Lu Bu','Devil Dong Zhuo','Demon Zhang Jue','Nether Cao Cao','Abyssal Sima Yi','Corrupt Yuan Shao','Cursed Diao Chan','Blood Li Ru','Nether Yan Liang','Nether Wen Chou','Dark Hua Xiong','Fallen Guo Jia','Demon Meng Huo','Evil Jia Xu','Shadow Yu Ji','Bloodthirsty Gongsun Zan','Dark Sun Hao','Abyssal Zhong Hui','Torment Niu Fu','Cursed He Jin'],
  shu: ['Liu Bei','Guan Yu','Zhang Fei','Zhao Yun','Zhuge Liang','Ma Chao','Huang Zhong','Pang Tong','Jiang Wei','Wei Yan','Fa Zheng','Guan Ping','Guan Xing','Zhang Bao','Liu Shan','Xu Shu','Ma Dai','Zhou Cang','Huang Yueying','Lady Mi'],
  wei: ['Cao Cao','Cao Pi','Sima Yi','Xiahou Dun','Xiahou Yuan','Zhang Liao','Xu Chu','Dian Wei','Guo Jia','Xun Yu','Xun You','Zhang He','Xu Huang','Cao Ren','Cao Hong','Yu Jin','Deng Ai','Zhong Hui','Pang De','Zhen Ji'],
  wu: ['Sun Quan','Sun Ce','Sun Jian','Zhou Yu','Lu Xun','Lu Meng','Lu Su','Taishi Ci','Gan Ning','Huang Gai','Cheng Pu','Han Dang','Zhou Tai','Ling Tong','Ding Feng','Da Qiao','Xiao Qiao','Sun Shangxiang','Bu Lianshi','Zhuge Ke']
};

const limitedHeroes = [
  { name: 'Not Me', star: 5 }, { name: 'Dih Ghost', star: 5 }, { name: 'Wihsan', star: 5 }, { name: 'Sapee', star: 5 },
  { name: 'Momoy', star: 5 }, { name: 'alexithymia', star: 5 }, { name: 'Maior', star: 5 }, { name: 'Hecate', star: 5 },
  { name: 'Mayor', star: 4 }, { name: 'Yi Shun Shin', star: 4 }, { name: 'Wu Ze Tian', star: 4 }, { name: 'Zhu Xian', star: 4 },
  { name: 'Miyazono Shura', star: 4 }, { name: 'King Jou Hun', star: 4 }, { name: 'Phang Bou Wu', star: 4 },
  { name: 'Lao Wei', star: 4 }, { name: 'Chou Kho Wei', star: 4 },
  { name: 'Thao Ni Zeng', star: 3 }, { name: 'Lao Koun No Ha', star: 3 }, { name: 'Shin Shouwei', star: 3 },
  { name: 'Xia An Zhing', star: 3 }, { name: 'Wei Wu Zian', star: 3 }
];

db.prepare('DELETE FROM master_heroes').run();
const insert = db.prepare('INSERT INTO master_heroes (name, faction, base_stars, base_power) VALUES (?, ?, ?, ?)');

// 1. Insert Regular Factions (7 B5, 7 B4, 6 B3)
for (const [fac, arr] of Object.entries(factions)) {
  arr.forEach((h, i) => {
    let star = 3, pwr = 800;
    if (i < 7) { star = 5; pwr = 3800 + (Math.random()*400); } // 7 B5
    else if (i < 14) { star = 4; pwr = 1600 + (Math.random()*200); } // 7 B4
    else { star = 3; pwr = 800 + (Math.random()*100); } // 6 B3
    insert.run(h, fac, star, Math.floor(pwr));
  });
}

// 2. Insert Limited Faction
limitedHeroes.forEach(lh => {
  let pwr = lh.star === 5 ? 4500 : (lh.star === 4 ? 2000 : 1000);
  insert.run(lh.name, 'limited', lh.star, pwr);
});

console.log("✅ Database termigrasi! 100 Hero Utama & 22 Hero Limited terdaftar sempurna.");
