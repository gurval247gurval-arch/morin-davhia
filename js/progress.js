// js/progress.js — Тоглогчийн ахиц:
//  1) Уяа сойлго (хурд, тэсвэр, үсрэлт)   2) Цол ба медаль   3) Улирлын арга хэмжээ
//  4) Аймгийн өрсөлдөөн                   5) Морины зүсний цомог
"use strict";

// ===================== 5) Морины зүсний цомог =====================
// Дэлгүүрийн 8 морь + тоглолтын үеэр олдох нэмэлт зүсүүд
const COATS = [
  { id: "z_bor", name: "Бор", body: [0.42, 0.27, 0.17], mane: [0.20, 0.12, 0.07], fact: "Бараан хүрэн биетэй, дэл сүүл нь бараан. Тэсвэр сайтай гэж үздэг." },
  { id: "z_ulaan", name: "Улаан", body: [0.70, 0.25, 0.12], mane: [0.50, 0.17, 0.08], fact: "Улбар улаан зүстэй, дэл сүүл нь биетэйгээ ижил өнгөтэй." },
  { id: "z_hongor", name: "Хонгор", body: [0.82, 0.60, 0.32], mane: [0.95, 0.88, 0.70], fact: "Шаргал биетэй, цайвар дэл сүүлтэй. Ардын дуунд олонтаа магтагддаг." },
  { id: "z_shirga", name: "Шарга", body: [0.88, 0.72, 0.38], mane: [0.25, 0.18, 0.10], stripe: true, fact: "Шар биетэй, нуруугаараа бараан зураастай. Говийн нутагт элбэг." },
  { id: "z_shar", name: "Шар", body: [0.90, 0.78, 0.45], mane: [0.85, 0.70, 0.40], fact: "Тод шар зүс. Наран мэт гэрэлтэй гэж магтдаг." },
  { id: "z_haltar", name: "Халтар", body: [0.30, 0.20, 0.13], mane: [0.08, 0.06, 0.04], fact: "Хар хүрэн биетэй, хамар, хэвлий орчим нь цайвар." },
  { id: "z_hoh", name: "Хөх", body: [0.35, 0.38, 0.42], mane: [0.12, 0.12, 0.14], fact: "Хөхөвтөр саарал зүс. Монголчууд хөх морийг тэнгэрийн өнгөтэй холбодог." },
  { id: "z_unsen", name: "Үнсэн", body: [0.60, 0.55, 0.50], mane: [0.35, 0.30, 0.28], fact: "Үнс шиг бор саарал өнгөтэй, ховор зүс." },
  { id: "z_buural", name: "Буурал", body: [0.82, 0.82, 0.80], mane: [0.60, 0.60, 0.62], dapple: true, fact: "Насаар цайрч буй саарал. Буурал морь насан туршдаа өнгөө өөрчилдөг." },
  { id: "z_hohSaaral", name: "Хөх саарал", body: [0.50, 0.55, 0.62], mane: [0.25, 0.27, 0.32], dapple: true, fact: "Хөхөвтөр саарал дээр бөөрөнхий цоохор толботой." },
  { id: "z_ulaanSaaral", name: "Улаан саарал", body: [0.75, 0.50, 0.45], mane: [0.45, 0.22, 0.15], dapple: true, fact: "Улаан, цагаан үс холилдсон зүс." },
  { id: "z_tsavidar", name: "Цавьдар", body: [0.62, 0.40, 0.25], mane: [0.25, 0.15, 0.10], dapple: true, fact: "Хээр дээр цагаан үс сэвэрсэн, толботой зүс." },
  { id: "z_mongon", name: "Мөнгөн саарал", body: [0.85, 0.86, 0.90], mane: [0.95, 0.95, 0.97], fact: "Мөнгө мэт гялалзсан цайвар саарал. Хаадын морь гэж нэрлэгддэг байжээ." },
  { id: "z_heerAlag", name: "Хээр алаг", body: [0.55, 0.33, 0.18], mane: [0.18, 0.10, 0.05], patches: [0.95, 0.94, 0.90], fact: "Хээр биен дээр том цагаан толботой." },
  { id: "z_harAlag", name: "Хар алаг", body: [0.13, 0.11, 0.11], mane: [0.05, 0.05, 0.05], patches: [0.95, 0.94, 0.90], fact: "Хар, цагаан том толботой, алсаас тод харагддаг." },
  { id: "z_ulaanAlag", name: "Улаан алаг", body: [0.70, 0.25, 0.12], mane: [0.50, 0.17, 0.08], patches: [0.96, 0.95, 0.92], fact: "Улаан, цагаан толботой гоёмсог зүс." },
  { id: "z_borTolbot", name: "Бор толбот", body: [0.94, 0.90, 0.82], mane: [0.30, 0.20, 0.12], patches: [0.42, 0.27, 0.17], fact: "Цайвар биен дээр бор толботой." },
  { id: "z_heerHalzan", name: "Халзан хээр", body: [0.55, 0.33, 0.18], mane: [0.18, 0.10, 0.05], blaze: true, fact: "Хээр морь, магнайгаас хамар хүртэл цагаан халзтай." },
  { id: "z_borHalzan", name: "Халзан бор", body: [0.42, 0.27, 0.17], mane: [0.20, 0.12, 0.07], blaze: true, fact: "Бор морь, магнайдаа цагаан халзтай." },
  { id: "z_zeerdHalzan", name: "Халзан зээрд", body: [0.74, 0.33, 0.13], mane: [0.62, 0.26, 0.10], blaze: true, fact: "Зээрд морь, цагаан халзтай." },
  { id: "z_hulHalzan", name: "Халзан хул", body: [0.86, 0.71, 0.43], mane: [0.20, 0.15, 0.10], blaze: true, stripe: true, fact: "Хул морь, нурууны зураас, цагаан халзтай." },
  { id: "z_harHalzan", name: "Халзан хар", body: [0.13, 0.11, 0.11], mane: [0.04, 0.04, 0.04], blaze: true, fact: "Хар морь, магнайдаа цагаан халзтай." },
];
const COAT_FACTS = {
  heer: "Хүрэн биетэй, дэл сүүл, шилбэ нь хар. Монголд хамгийн түгээмэл зүс.",
  zeerd: "Улаан шаргал биетэй, дэл сүүл нь биетэйгээ ойролцоо өнгөтэй.",
  hul: "Шаргал биетэй, нуруугаараа хар зураастай, дэл сүүл нь хар.",
  saaral: "Цайвар саарал, цоохор толботой. Наадмын хурдан морьдын дунд элбэг.",
  har: "Бүхэлдээ хар зүс. Хүч чадлын бэлгэдэл.",
  alag: "Цагаан, бор том толботой зүс.",
  tsagaan: "Цагаан морийг ариун, хишигтэй гэж үздэг.",
  altan: "Домогт алтан хүлэг. Зөвхөн дэлгүүрээс авна.",
};
const Coats = {
  have: new Set((() => { try { return JSON.parse(store.get("morin_coats", "[]")) || []; } catch (e) { return []; } })()),
  all() { return HORSES.filter(h => !h.holiday && !h.deco).concat(COATS); },
  owned(id) { return this.have.has(id) || (Shop.owned.includes(id)) || HORSES.some(h => h.id === id && h.price === 0); },
  count() { return this.all().filter(c => this.owned(c.id)).length; },
  add(id) { if (this.have.has(id)) return false; this.have.add(id); this.save(); return true; },
  save() { store.set("morin_coats", JSON.stringify([...this.have])); },
  // тоглолтын төгсгөлд шинэ зүс олдох эсэх
  roll(dist) {
    if (dist < 300) return null;
    const p = Math.min(0.7, 0.25 + dist / 5000), left = COATS.filter(c => !this.have.has(c.id));
    if (!left.length || Math.random() > p) return null;
    const c = left[Math.floor(Math.random() * left.length)]; this.add(c.id); return c;
  },
};
// Цуглуулсан зүсээ унах боломжтой: Shop.horse нэмэлт зүсүүдийг мөн олно
{
  const d = Object.getOwnPropertyDescriptor(Shop, "horse");
  Object.defineProperty(Shop, "horse", { configurable: true, get() { return COATS.find(c => c.id === this.horseId && Coats.have.has(c.id)) || d.get.call(this); } });
}

// ===================== 1) Уяа сойлго =====================
const TRAIN = [
  { id: "speed", icon: "💨", name: "Хурд", desc: "Давхисан зай түвшин бүрт +3%", per: 0.03 },
  { id: "stam", icon: "🫀", name: "Тэсвэр", desc: "Мөргөсний дараах хамгаалалт +0.15 с", per: 0.15 },
  { id: "jump", icon: "⤴", name: "Үсрэлт", desc: "Үсрэлтийн өндөр түвшин бүрт +2%", per: 0.02 },
];
const TRAIN_MAX = 5, TRAIN_PRICE = [600, 1500, 3500, 8000, 18000];
const Train = {
  lv: (() => { try { return JSON.parse(store.get("morin_train", "{}")) || {}; } catch (e) { return {}; } })(),
  level(id) { return Math.min(TRAIN_MAX, this.lv[id] | 0); },
  total() { return TRAIN.reduce((s, t) => s + this.level(t.id), 0); },
  save() { store.set("morin_train", JSON.stringify(this.lv)); },
  buy(id) {
    const l = this.level(id); if (l >= TRAIN_MAX) return false;
    const p = TRAIN_PRICE[l]; if (Shop.wallet < p) return false;
    Shop.addCoins(-p); this.lv[id] = l + 1; this.save(); return true;
  },
};
// Морины чадвар дээр сойлгын нэмэгдэл
{
  const g = (k) => Object.getOwnPropertyDescriptor(Abil, k).get;
  const dist = g("dist"), jump = g("jump"), inv = g("inv");
  Object.defineProperty(Abil, "dist", { configurable: true, get() { return dist.call(this) * (1 + 0.03 * Train.level("speed")); } });
  Object.defineProperty(Abil, "jump", { configurable: true, get() { return jump.call(this) * (1 + 0.02 * Train.level("jump")); } });
  Object.defineProperty(Abil, "inv", { configurable: true, get() { return inv.call(this) + 0.15 * Train.level("stam"); } });
}

// ===================== 3) Улирлын арга хэмжээ =====================
const TSAGAAN_SAR = { 2026: "02-18", 2027: "02-07", 2028: "01-27", 2029: "02-13", 2030: "02-03", 2031: "01-24", 2032: "02-12" };
const Season = {
  list(year) {
    const out = [];
    const d = (y, md) => new Date(`${y}-${md}T00:00:00`);
    for (const y of [year - 1, year, year + 1]) {
      if (TSAGAAN_SAR[y]) { const s = d(y, TSAGAAN_SAR[y]); s.setDate(s.getDate() - 1); const e = new Date(s); e.setDate(e.getDate() + 5);
        out.push({ id: "tsagaan", icon: "🥛", name: "Цагаан сар", mult: 2, start: s, end: e, desc: "Тоглолтын зоос ×2" }); }
      out.push({ id: "naadam", icon: "🏹", name: "Үндэсний их баяр наадам", mult: 2, start: d(y, "07-10"), end: d(y, "07-16"), desc: "Зоос ×2, Наадмын уралдааны шагнал ×2" });
      out.push({ id: "newyear", icon: "🎄", name: "Шинэ жил", mult: 1.5, start: d(y, "12-20"), end: d(y + 1, "01-06"), desc: "Тоглолтын зоос ×1.5" });
    }
    return out.sort((a, b) => a.start - b.start);
  },
  now() { const t = new Date(); return this.list(t.getFullYear()).find(e => t >= e.start && t < e.end) || null; },
  next() { const t = new Date(); return this.list(t.getFullYear()).find(e => e.start > t) || null; },
  get mult() { const e = this.now(); return e ? e.mult : 1; },
  text() {
    const e = this.now();
    if (e) { const left = Math.ceil((e.end - new Date()) / 864e5); return `${e.icon} ${e.name} үргэлжилж байна! ${e.desc} · ${left} хоног үлдлээ`; }
    const n = this.next(); if (!n) return "";
    const days = Math.ceil((n.start - new Date()) / 864e5);
    return `${n.icon} Дараагийн арга хэмжээ: ${n.name} — ${days} хоногийн дараа (зоос ×${n.mult})`;
  },
};
Events.on("collected", (t, v) => {
  const m = Season.mult;
  if (t === "coin" && m > 1 && Game.state === "playing") Score.coins += Math.round((v || 5) * (m - 1));
});

// ===================== 4) Аймгийн өрсөлдөөн =====================
const AIMAGS = ["Улаанбаатар", "Архангай", "Баян-Өлгий", "Баянхонгор", "Булган", "Говь-Алтай", "Говьсүмбэр", "Дархан-Уул", "Дорноговь", "Дорнод", "Дундговь",
  "Завхан", "Орхон", "Өвөрхангай", "Өмнөговь", "Сүхбаатар", "Сэлэнгэ", "Төв", "Увс", "Ховд", "Хөвсгөл", "Хэнтий"];

// ===================== 2) Цол ба медаль =====================
const TITLES = [
  [0, "Шинэ уяач"], [1500, "Уяач"], [4000, "Сумын алдарт уяач"], [8000, "Аймгийн алдарт уяач"], [15000, "Улсын алдарт уяач"], [30000, "Улсын манлай уяач"],
];
// Самбарт: зэрэглэлтэй бол зэрэглэл, үгүй бол рекордын цол
function boardTitle(p) { return (typeof Rank !== "undefined" && typeof p.rank === "number") ? Rank.info(p.rank).r.name : titleFor(p.highScore); }
function titleFor(score) { let t = TITLES[0][1]; for (const [s, n] of TITLES) if ((score | 0) >= s) t = n; return t; }
function nextTitle(score) { return TITLES.find(([s]) => s > (score | 0)) || null; }
const MEDALS = [
  { id: "tumen", icon: "🥇", name: "Түмний эх", desc: "Наадмын уралдаанд түрүүлэх", reward: 3000 },
  { id: "airag5", icon: "🏅", name: "Айргийн тав", desc: "Наадмын уралдаанд эхний 5-д орох", reward: 1000 },
  { id: "airag3", icon: "🥛", name: "Айрагийн тэргүүн", desc: "Нэг тоглолтод 3 айраг авах", reward: 800 },
  { id: "d1000", icon: "🐎", name: "Хурдан хүлэг", desc: "Нэг тоглолтод 1000 м давхих", reward: 500 },
  { id: "d3000", icon: "⚡", name: "Хүлгийн хүлэг", desc: "Нэг тоглолтод 3000 м давхих", reward: 2000 },
  { id: "clean", icon: "🛡", name: "Цэвэр давхиа", desc: "Мөргөлгүйгээр 600 м давхих", reward: 800 },
  { id: "wolf", icon: "🐺", name: "Чоно харайгч", desc: "Нийт 25 чоно харайх", reward: 1000 },
  { id: "rich", icon: "💰", name: "Баян малчин", desc: "Нийт 20,000 зоос цуглуулах", reward: 1500 },
  { id: "runs", icon: "📅", name: "Тууштай уяач", desc: "50 удаа тоглох", reward: 1500 },
  { id: "coats", icon: "🎨", name: "Зүс таних", desc: "10 зүс цуглуулах", reward: 1500 },
  { id: "coatsAll", icon: "🌈", name: "Зүсний эзэн", desc: "Бүх зүсийг цуглуулах", reward: 10000 },
  { id: "train", icon: "🏋", name: "Уяа сойлгын мастер", desc: "Уяа сойлгыг нийт 10 түвшинд хүргэх", reward: 2000 },
  { id: "aimag", icon: "🗺", name: "Нутгийн төлөөлөгч", desc: "Аймгаа сонгох", reward: 300 },
  { id: "season", icon: "🎉", name: "Баярын морьтон", desc: "Улирлын арга хэмжээний үеэр тоглох", reward: 700 },
];
const Prog = {
  st: (() => { try { return JSON.parse(store.get("morin_prog", "{}")) || {}; } catch (e) { return {}; } })(),
  run: null,
  get medals() { return this.st.medals || (this.st.medals = []); },
  get aimag() { return this.st.aimag || ""; },
  setAimag(a) { this.st.aimag = a; this.save(); if (a) this.award("aimag"); if (typeof Account !== "undefined") Account.save(true); },
  save() { store.set("morin_prog", JSON.stringify(this.st)); },
  has(id) { return this.medals.includes(id); },
  award(id) {
    if (this.has(id)) return false;
    const m = MEDALS.find(x => x.id === id); if (!m) return false;
    this.medals.push(id); this.save(); Shop.addCoins(m.reward);
    this.toast(`${m.icon} Медаль: ${m.name}! +${m.reward} зоос`);
    return true;
  },
  toast(msg) {
    if (Game.state === "playing") { Env.banner = msg; Env.bannerUntil = performance.now() / 1000 + 3; }
    const el = $("progToast"); if (el) { el.textContent = msg; el.classList.add("show"); clearTimeout(this._tt); this._tt = setTimeout(() => el.classList.remove("show"), 4000); }
  },
  beginRun() { this.run = { airag: 0, wolves: 0, lastHitD: 0, clean: false }; if (Season.now()) this.award("season"); },
  check() {
    const s = this.st;
    if ((s.wolves | 0) >= 25) this.award("wolf");
    if ((s.coins | 0) >= 20000) this.award("rich");
    if ((s.runs | 0) >= 50) this.award("runs");
    const n = Coats.count(); if (n >= 10) this.award("coats"); if (n >= Coats.all().length) this.award("coatsAll");
    if (Train.total() >= 10) this.award("train");
  },
  endRun(coins, dist) {
    if (!this.run) return; const s = this.st;
    s.runs = (s.runs | 0) + 1; s.coins = (s.coins | 0) + (coins | 0); s.dist = (s.dist | 0) + Math.floor(dist);
    if (dist >= 1000) this.award("d1000"); if (dist >= 3000) this.award("d3000");
    const c = Coats.roll(dist);
    if (c) this.toast(`🎨 Шинэ зүс олдлоо: ${c.name}! Зүсний цомгоос үзээрэй`);
    this.run = null; this.save(); this.check();
  },
  dump() { return { st: this.st, train: Train.lv, coats: [...Coats.have] }; },
  load(d) {
    if (!d) return;
    if (d.st) { const loc = this.st; this.st = d.st; this.st.medals = [...new Set([...(d.st.medals || []), ...(loc.medals || [])])]; if (!this.st.aimag && loc.aimag) this.st.aimag = loc.aimag; for (const k of ["qx", "qu"]) this.st[k] = Math.max(this.st[k] | 0, loc[k] | 0); if (d.st.qs == null && loc.qs) this.st.qs = loc.qs; }
    if (d.train) for (const k in d.train) Train.lv[k] = Math.max(Train.lv[k] | 0, d.train[k] | 0);
    if (d.coats) d.coats.forEach(id => Coats.have.add(id));
    this.save(); Train.save(); Coats.save();
  },
};
Events.on("collected", (t) => { if (Prog.run && t === "airag" && ++Prog.run.airag >= 3) Prog.award("airag3"); });
Events.on("hit", () => { if (Prog.run) Prog.run.lastHitD = Score.distance; });
Events.on("passed", (o) => {
  if (!Prog.run) return;
  if (o.type === "wolf" || o.type === "wolfpack") { Prog.st.wolves = (Prog.st.wolves | 0) + (o.type === "wolfpack" ? 2 : 1); }
  if (Score.distance - Prog.run.lastHitD >= 600) Prog.award("clean");
});
// Наадмын уралдааны байр
{ const _f = Race.finish; Race.finish = function (arrived) { _f.call(this, arrived); const r = this.result; if (r && r.coins) { const e = Season.now(); if (e && e.id === "naadam") { Shop.addCoins(r.coins); r.coins *= 2; } } if (r && r.place) { if (r.place === 1) Prog.award("tumen"); if (r.place <= 5) Prog.award("airag5"); } }; }
// Тоглолтын эхлэл, төгсгөл
{
  const b = Game.startRun.bind(Game);
  Game.startRun = function (a) { b(a); Prog.beginRun(); };
  const e = Game.finishLog.bind(Game);
  Game.finishLog = function () { e(); Prog.endRun(Score.coins, Score.distance); };
}
// Бүртгэлийн профайлд хадгалах
{
  const c = Account.collect.bind(Account);
  Account.collect = function () { const p = c(); p.prog = Prog.dump(); return p; };
  const a = Account.applyProfile.bind(Account);
  Account.applyProfile = function () { a(); if (this.profile && this.profile.prog) Prog.load(this.profile.prog); refreshMenu(); };
  // Шилдэг тоглогчдын жагсаалтад аймаг нэмнэ (дүрэм зөвшөөрөхгүй бол аймаггүйгээр)
  Account.writeBoard = async function () {
    const p = this.profile, doc = { nickname: p.nickname, highScore: p.highScore | 0, horse: Shop.horseId, rider: Shop.riderId, runs: p.runs | 0, updatedAt: new Date().toISOString() };
    if (Prog.aimag) doc.aimag = Prog.aimag;
    // Зэрэглэлийг нэмж бичнэ; дүрэм шинэчлэгдээгүй бол зэрэглэлгүй, дараа нь аймаггүйгээр оролдоно
    // Мэргэний оноо (qx), од (qs) — дүрэм шинэчлэгдээгүй бол хасаад оролдоно
    if (typeof Rank !== "undefined") { try { await this.db.doc("players/" + this.uid).set({ ...doc, rank: Rank.pts, qx: Prog.st.qx | 0, qs: Prog.st.qs | 0 }); return; } catch (e) {} }
    if (typeof Rank !== "undefined") { try { await this.db.doc("players/" + this.uid).set({ ...doc, rank: Rank.pts }); return; } catch (e) {} }
    try { await this.db.doc("players/" + this.uid).set(doc); return; } catch (e) { if (!doc.aimag) throw e; }
    delete doc.aimag; await this.db.doc("players/" + this.uid).set(doc);
  };
  Account.leaderboardAll = async function () {
    const snap = await this.db.collection("players").orderBy("highScore", "desc").limit(300).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  };
}

// ===================== Дэлгэцүүд =====================
const pEsc = (x) => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function coatPreview(coat, locked) {
  const cv = document.createElement("canvas"); cv.width = 200; cv.height = 150; const pc = cv.getContext("2d");
  pc.save(); pc.translate(100 - 8, 140); pc.scale(62, -62);
  if (locked) pc.filter = "brightness(0) opacity(0.55)";
  try { drawFigure(pc, coat, RIDERS[0], 0.6, 0); } catch (e) {}
  pc.restore(); return cv;
}
// ===== Цуглуулга: Зүс, Цомог, Медаль нэг цонхонд табаар =====
const Collect = {
  tab: "coats",
  show(k) {
    this.tab = k;
    const map = { coats: ["colTabCoats", "colCoats"], album: ["colTabAlbum", "colAlbum"], medals: ["colTabMedals", "colMedals"] };
    for (const [key, [tab, sec]] of Object.entries(map)) {
      $(tab).classList.toggle("active", key === k);
      $(sec).classList.toggle("on", key === k);
    }
    $("collect").classList.add("show");
  },
  open(k = this.tab) {
    if (k === "album") Album.open();
    else if (k === "medals") ProgUI.openMedals();
    else ProgUI.openCoats();
  },
  close() { $("collect").classList.remove("show"); refreshMenu(); },
};
const ProgUI = {
  // Уяа сойлгыг дэлгүүрийн «Уяа сойлго» табаар нээнэ
  openTrain() { shopTab = "train"; renderShop(); $("shop").classList.add("show"); },
  renderTrain() {
    const g = $("trainList"); g.innerHTML = "";
    $("trainWallet").textContent = `Зоос: ${Shop.wallet.toLocaleString("en-US")} · Сойлгын нийт түвшин: ${Train.total()}/${TRAIN.length * TRAIN_MAX}`;
    const pv = $("trainHorse"); pv.innerHTML = ""; pv.append(coatPreview(Shop.horse, false));
    for (const t of TRAIN) {
      const l = Train.level(t.id), row = document.createElement("div"); row.className = "tr-row";
      const pips = Array.from({ length: TRAIN_MAX }, (_, i) => `<span class="pip${i < l ? " on" : ""}"></span>`).join("");
      const max = l >= TRAIN_MAX, price = TRAIN_PRICE[l];
      row.innerHTML = `<div class="tr-ic">${t.icon}</div><div class="tr-mid"><div class="tr-name">${t.name} <span class="tr-lv">${l}/${TRAIN_MAX}</span></div><div class="tr-pips">${pips}</div><div class="tr-desc">${t.desc}</div></div>`;
      const b = document.createElement("button"); b.className = "small"; b.textContent = max ? "Дээд түвшин" : `Сойх · ${price.toLocaleString("en-US")}`;
      b.disabled = max || Shop.wallet < price;
      b.onclick = () => { if (Train.buy(t.id)) { Sfx.ensure(); Sfx.life(); Prog.check(); Account.save(true); renderShop(); refreshMenu(); } };
      row.append(b); g.append(row);
    }
  },
  openCoats() {
    const g = $("coatGrid"); g.innerHTML = ""; const all = Coats.all();
    $("coatStat").textContent = `Цуглуулсан зүс: ${Coats.count()}/${all.length} · Тоглолт бүрийн төгсгөлд (300 м-ээс дээш) шинэ зүс олдож болно`;
    for (const c of all) {
      const has = Coats.owned(c.id), card = document.createElement("div"); card.className = "card" + (has ? "" : " locked") + (Shop.horseId === c.id ? " equipped" : "");
      const n = document.createElement("div"); n.className = "name"; n.textContent = has ? c.name : "???";
      const d = document.createElement("div"); d.className = "desc"; d.textContent = has ? (c.fact || COAT_FACTS[c.id] || "") : (c.hint || (c.price ? "Дэлгүүрээс худалдаж авна" : "Тоглолтоор олдоно"));
      card.append(coatPreview(c, !has), n, d);
      if (has) {
        const b = document.createElement("button"); b.className = Shop.horseId === c.id ? "" : "secondary";
        b.textContent = Shop.horseId === c.id ? "Унаж байна" : "Унах";
        b.onclick = () => { Shop.horseId = c.id; store.set("morin_horse", c.id); Account.save(true); refreshMenu(); this.openCoats(); };
        card.append(b);
      }
      g.append(card);
    }
    Collect.show("coats");
  },
  openMedals() {
    const t = titleFor(Score.high), nx = nextTitle(Score.high);
    $("medTitle").innerHTML = `<div class="md-title">🎖 ${pEsc(t)}</div><div class="md-next">${nx ? `Дараагийн цол «${pEsc(nx[1])}» — рекорд ${nx[0].toLocaleString("en-US")} оноо` : "Хамгийн дээд цол!"}</div>`;
    const sel = $("aimagSel"); sel.innerHTML = `<option value="">— Аймгаа сонгоно уу —</option>` + AIMAGS.map(a => `<option${a === Prog.aimag ? " selected" : ""}>${a}</option>`).join("");
    sel.onchange = () => { Prog.setAimag(sel.value); this.openMedals(); };
    const s = Prog.st;
    $("medStats").textContent = `Тоглосон: ${s.runs | 0} · Нийт зай: ${(s.dist | 0).toLocaleString("en-US")} м · Нийт зоос: ${(s.coins | 0).toLocaleString("en-US")} · Харайсан чоно: ${s.wolves | 0}`;
    const g = $("medGrid"); g.innerHTML = "";
    for (const m of MEDALS) {
      const has = Prog.has(m.id), d = document.createElement("div"); d.className = "md-card" + (has ? " got" : "");
      d.innerHTML = `<div class="md-ic">${m.icon}</div><div class="md-name">${m.name}</div><div class="md-desc">${m.desc}</div><div class="md-rw">${has ? "✔ Авсан" : "+" + m.reward.toLocaleString("en-US") + " зоос"}</div>`;
      g.append(d);
    }
    $("medCount").textContent = `${Prog.medals.length}/${MEDALS.length} медаль`;
    Collect.show("medals");
  },
  // Шилдэг тоглогчдын самбарт "Аймгууд" таб
  async boardAimag() {
    const t = $("boardTable"), pod = $("boardPodium"), me = $("boardMe");
    t.innerHTML = ""; pod.innerHTML = ""; me.innerHTML = ""; $("boardNote").textContent = "Ачааллаж байна…";
    try {
      const list = await Account.leaderboardAll(), agg = {};
      for (const p of list) if (p.aimag && AIMAGS.includes(p.aimag)) (agg[p.aimag] = agg[p.aimag] || []).push(p.highScore | 0);
      const rows = Object.entries(agg).map(([a, xs]) => ({ a, n: xs.length, sum: xs.sort((x, y) => y - x).slice(0, 10).reduce((s, v) => s + v, 0) })).sort((x, y) => y.sum - x.sum);
      $("boardNote").textContent = rows.length ? "Аймгийн оноо = тухайн аймгийн шилдэг 10 тоглогчийн рекордын нийлбэр" : "Одоохондоо аймгаа сонгосон тоглогч алга. «Цуглуулга → Медаль» хэсгээс аймгаа сонгоорой!";
      const MED = ["🥇", "🥈", "🥉"];
      rows.forEach((r, i) => {
        const d = document.createElement("div"); d.className = "bd-row" + (r.a === Prog.aimag ? " me" : "");
        d.innerHTML = `<span class="bd-rank">${MED[i] || i + 1}</span><span class="bd-name">${pEsc(r.a)}</span><span class="bd-horse">${r.n} тоглогч</span><span class="bd-score">${r.sum.toLocaleString("en-US")}</span>`;
        d.classList.add("click"); d.title = "Аймгийн доторх эрэмбэ"; d.onclick = () => ProgUI.boardTab("i", r.a);
        t.append(d);
      });
      if (Prog.aimag) { const k = rows.findIndex(r => r.a === Prog.aimag); me.textContent = k >= 0 ? `Таны аймаг ${Prog.aimag}: ${k + 1}-р байр` : `Таны аймаг ${Prog.aimag} одоохондоо жагсаалтад алга. Тоглоод оноо нэмээрэй!`; }
    } catch (e) { $("boardNote").textContent = "Жагсаалтыг ачаалж чадсангүй."; }
  },
  // Самбарын таб солих: p = тоглогчид, a = аймгууд, i = аймаг дотор
  boardTab(k, aimag) {
    ["P", "A", "I", "Q"].forEach(x => $("bdTab" + x).classList.toggle("active", x.toLowerCase() === k));
    $("board").classList.add("show"); $("bdAimWrap").style.display = k === "i" ? "" : "none";
    if (k === "p") openBoard(); else if (k === "a") this.boardAimag(); else if (k === "q") this.boardQuiz(); else this.boardInAimag(aimag);
  },
  // Мэргэд: танин мэдэхүйн мэргэний оноогоор эрэмбэ, цолтой
  async boardQuiz() {
    const t = $("boardTable"), pod = $("boardPodium"), me = $("boardMe");
    t.innerHTML = ""; pod.innerHTML = ""; me.innerHTML = ""; $("boardNote").textContent = "Ачааллаж байна…";
    try {
      const list = (await Account.leaderboardAll()).filter(p => (p.qx | 0) > 0).sort((a, b) => (b.qx | 0) - (a.qx | 0));
      $("boardNote").textContent = list.length ? "Мэргэний оноо: зөв хариулт бүрт түвшин ба хурдаар оноо нэмэгдэнэ" : "Одоохондоо мэргэд алга. «📚 Танин мэдэхүй»-д хариулж эхний мэргэн болоорой!";
      const MED = ["🥇", "🥈", "🥉"];
      [1, 0, 2].forEach(i => { const p = list[i]; if (!p) return; const tt = Quiz.title(p.qs | 0);
        const d = document.createElement("div"); d.className = "bd-pod p" + (i + 1) + (p.id === Account.uid ? " me" : "");
        d.innerHTML = `<div class="bd-medal">${MED[i]}</div><div class="bd-pname">${pEsc(p.nickname || "Тоглогч")}</div>
          <div class="bd-horse">${tt.icon} ${pEsc(tt.name)}</div><div class="bd-pscore">${(p.qx | 0).toLocaleString("en-US")}</div><div class="bd-step">${i + 1}</div>`;
        pod.append(d); });
      list.slice(3).forEach((p, k) => { const tt = Quiz.title(p.qs | 0);
        const r = document.createElement("div"); r.className = "bd-row" + (p.id === Account.uid ? " me" : "");
        r.innerHTML = `<span class="bd-rank">${k + 4}</span><span class="bd-name">${pEsc(p.nickname || "Тоглогч")}</span><span class="bd-horse">${tt.icon} ${pEsc(tt.name)}</span><span class="bd-score">${(p.qx | 0).toLocaleString("en-US")}</span>`;
        t.append(r); });
      const k = list.findIndex(p => p.id === Account.uid);
      me.textContent = k >= 0 ? `Та мэргэдийн ${k + 1}-р байр · ${(list[k].qx | 0).toLocaleString("en-US")} оноо` : `Таны мэргэний оноо: ${(Prog.st.qx | 0).toLocaleString("en-US")}. Бүртгүүлж хадгалбал жагсаалтад орно.`;
    } catch (e) { $("boardNote").textContent = "Жагсаалтыг ачаалж чадсангүй."; }
  },
  // Аймаг доторх эрэмбэ: тухайн аймгийг сонгосон тоглогчид рекордоороо байр эзэлнэ
  async boardInAimag(aimag) {
    const t = $("boardTable"), pod = $("boardPodium"), me = $("boardMe"), sel = $("bdAimSel");
    const cur = aimag || sel.value || Prog.aimag || AIMAGS[0];
    sel.innerHTML = AIMAGS.map(a => `<option${a === cur ? " selected" : ""}>${pEsc(a)}</option>`).join("");
    sel.onchange = () => this.boardInAimag(sel.value);
    t.innerHTML = ""; pod.innerHTML = ""; me.innerHTML = ""; $("boardNote").textContent = "Ачааллаж байна…";
    const coat = (id) => { const h = HORSES.find(x => x.id === id) || (typeof COATS !== "undefined" && COATS.find(x => x.id === id)) || HORSES[0]; return { name: h.name, col: "rgb(" + h.body.map(v => Math.round(v * 255)).join(",") + ")" }; };
    try {
      const all = await Account.leaderboardAll();
      if (sel.value !== cur) return;                       // хэрэглэгч энэ хооронд өөр аймаг сонгосон
      const list = all.filter(p => p.aimag === cur).sort((a, b) => (b.highScore | 0) - (a.highScore | 0));
      $("boardNote").textContent = list.length ? `${cur} аймгийн ${list.length} тоглогч рекордоороо эрэмбэлэгдэв` : `${cur} аймгаас одоохондоо тоглогч алга.`;
      const MED = ["🥇", "🥈", "🥉"];
      [1, 0, 2].forEach(i => { const p = list[i]; if (!p) return; const c = coat(p.horse);
        const d = document.createElement("div"); d.className = "bd-pod p" + (i + 1) + (p.id === Account.uid ? " me" : "");
        d.innerHTML = `<div class="bd-medal">${MED[i]}</div><div class="bd-pname">${pEsc(p.nickname || "Тоглогч")}</div>
          <div class="bd-horse"><span class="bd-dot" style="background:${c.col}"></span>${pEsc(c.name)}</div>
          <div class="bd-pscore">${(p.highScore | 0).toLocaleString("en-US")}</div><div class="bd-step">${i + 1}</div>`;
        pod.append(d); });
      list.slice(3).forEach((p, k) => { const c = coat(p.horse);
        const r = document.createElement("div"); r.className = "bd-row" + (p.id === Account.uid ? " me" : "");
        r.innerHTML = `<span class="bd-rank">${k + 4}</span><span class="bd-name">${pEsc(p.nickname || "Тоглогч")}<span class="bd-ttl">${pEsc(boardTitle(p))}</span></span>
          <span class="bd-horse"><span class="bd-dot" style="background:${c.col}"></span>${pEsc(c.name)}</span><span class="bd-score">${(p.highScore | 0).toLocaleString("en-US")}</span>`;
        t.append(r); });
      const k = list.findIndex(p => p.id === Account.uid);
      if (k >= 0) me.textContent = `Та ${cur} аймагтаа ${k + 1}-р байр · ${(list[k].highScore | 0).toLocaleString("en-US")} оноо`;
      else if (Prog.aimag === cur) me.textContent = `Та ${cur} аймгийн жагсаалтад хараахан ороогүй байна. Бүртгүүлж, тоглоод оноо нэмээрэй!`;
      else if (!Prog.aimag) me.textContent = "Аймгаа сонгоод аймагтаа байр эзлээрэй («Цуглуулга → Медаль»).";
    } catch (e) { $("boardNote").textContent = "Жагсаалтыг ачаалж чадсангүй."; }
  },
};
$("collectBtn").onclick = () => Collect.open("coats");
$("colTabCoats").onclick = () => Collect.open("coats");
$("colTabAlbum").onclick = () => Collect.open("album");
$("colTabMedals").onclick = () => Collect.open("medals");
$("collectClose").onclick = () => Collect.close();
// Самбарын табууд
{
  $("bdTabP").onclick = () => ProgUI.boardTab("p");
  $("bdTabA").onclick = () => ProgUI.boardTab("a");
  $("bdTabI").onclick = () => ProgUI.boardTab("i");
  $("bdTabQ").onclick = () => ProgUI.boardTab("q");
  $("acctBoard").onclick = () => ProgUI.boardTab("p");
}
// Цэс: цол, улирлын мэдээ
{
  const rm = refreshMenu;
  refreshMenu = function () {
    rm();
    const t = titleFor(Score.high), el = $("menuTitle"); if (el) el.textContent = `🎖 ${t}` + (Prog.aimag ? ` · ${Prog.aimag}` : "");
    const s = $("seasonText"); if (s) s.textContent = Season.text() ? "· " + Season.text() : "";
    $("colTabCoats").textContent = `🎨 Зүс ${Coats.count()}/${Coats.all().length}`;
    $("colTabMedals").textContent = `🏅 Медаль ${Prog.medals.length}/${MEDALS.length}`;
  };
}
Prog.check();
refreshMenu();
