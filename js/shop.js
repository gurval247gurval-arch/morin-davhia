// js/shop.js — Дэлгүүр: морины зүс, морьтны хувцас, зоосны хэтэвч, морьтон зурах
"use strict";

// =====================================================================
// Дэлгүүр: морины зүс, морьтны хувцас (зөвхөн гадаад төрх, DDA-д нөлөөлөхгүй)
// =====================================================================
const HORSES = [
  { id: "heer", name: "Хээр", price: 0, body: [0.55, 0.33, 0.18], mane: [0.18, 0.10, 0.05] },
  { id: "zeerd", name: "Зээрд", price: 5000, body: [0.74, 0.33, 0.13], mane: [0.62, 0.26, 0.10] },
  { id: "hul", name: "Хул", price: 8000, body: [0.86, 0.71, 0.43], mane: [0.20, 0.15, 0.10], stripe: true },
  { id: "saaral", name: "Саарал", price: 12000, body: [0.72, 0.74, 0.77], mane: [0.42, 0.44, 0.48], dapple: true },
  { id: "har", name: "Хар", price: 20000, body: [0.13, 0.11, 0.11], mane: [0.04, 0.04, 0.04] },
  { id: "alag", name: "Алаг", price: 35000, body: [0.96, 0.94, 0.90], mane: [0.22, 0.15, 0.10], patches: [0.38, 0.22, 0.12] },
  { id: "tsagaan", name: "Цагаан", price: 60000, body: [0.97, 0.97, 0.95], mane: [0.86, 0.86, 0.83] },
  { id: "altan", name: "Алтан хүлэг", price: 250000, body: [0.96, 0.76, 0.22], mane: [1.00, 0.95, 0.65], golden: true }
];
const RIDERS = [
  { id: "blue", name: "Цэнхэр дээл", price: 0, deel: [0.15, 0.35, 0.75], belt: [0.95, 0.75, 0.20], hat: [0.90, 0.55, 0.10] },
  { id: "red", name: "Улаан дээл", price: 5000, deel: [0.78, 0.15, 0.15], belt: [0.95, 0.80, 0.25], hat: [0.20, 0.20, 0.25] },
  { id: "green", name: "Ногоон дээл", price: 8000, deel: [0.15, 0.55, 0.30], belt: [0.95, 0.85, 0.40], hat: [0.75, 0.15, 0.15] },
  { id: "uyach", name: "Хурдан морины хүүхэд", price: 15000, deel: [0.96, 0.62, 0.10], belt: [0.20, 0.40, 0.85], hat: [0.20, 0.40, 0.85], small: true, cape: [0.95, 0.85, 0.20] },
  { id: "bokh", name: "Бөх", price: 30000, deel: [0.85, 0.18, 0.18], belt: [0.10, 0.30, 0.70], hat: [0.12, 0.12, 0.14], tallHat: true },
  { id: "tsereg", name: "Эртний цэрэг", price: 60000, deel: [0.36, 0.26, 0.18], belt: [0.62, 0.62, 0.65], hat: [0.62, 0.62, 0.65], helmet: true, flag: true },
  { id: "haan", name: "Хаан", price: 300000, deel: [0.95, 0.78, 0.20], belt: [0.75, 0.10, 0.10], hat: [0.95, 0.80, 0.15], crown: true, cape: [0.60, 0.08, 0.10] }
];
// Нэмэлт эрхүүд: зоосоор биш, тоглолтын үеэр ховор гардаг АЛТАН ЕМБҮҮГЭЭР авна (үнэ = ембүүний тоо).
// once — нэг тоглолтод хэрэглэгдэнэ; upgrade — үүрд, түвшинтэй
const PERKS = [
  { id: "life", kind: "once", name: "Нэмэлт амь", icon: "❤", price: 10, desc: "Тоглолтыг 4 амьтай эхлүүлнэ" },
  { id: "shield", kind: "once", name: "Бамбай", icon: "🛡", price: 12, desc: "Анхны мөргөлтөөс нэг удаа хамгаална" },
  { id: "magnet", kind: "once", name: "Соронз", icon: "🧲", price: 14, desc: "Ойрхон байгаа зоосыг өөр рүүгээ татна" },
  { id: "double", kind: "once", name: "Давхар зоос", icon: "✕2", price: 16, desc: "Зоос бүр хоёр тоологдоно" },
  { id: "head", kind: "once", name: "Хурдан эхлэл", icon: "⏩", price: 20, desc: "500 м-ээс эхэлж, айрагтай гараанаас гарна" },
  { id: "revive", kind: "once", name: "Хоёр дахь боломж", icon: "✦", price: 25, desc: "Бүх амиа алдахад нэг удаа сэргэнэ" },
  { id: "airag", kind: "upgrade", name: "Айраг удаан", icon: "🥛", prices: [30, 45, 60], desc: "Айрагны хамгаалалт түвшин тутам +1 сек" },
  { id: "combo", kind: "upgrade", name: "Комбо ахиулах", icon: "★", prices: [40, 60], desc: "Комбо дээд хязгаар ×5 → ×6 → ×7" }
];

const Shop = {
  wallet: parseInt(store.get("morin_wallet", "0"), 10) || 0,
  owned: (() => { try { return JSON.parse(store.get("morin_owned", "[]")); } catch (e) { return []; } })(),
  horseId: store.get("morin_horse", "") || "heer", riderId: store.get("morin_rider", "") || "blue", mapId: store.get("morin_map", "") || "summer",
  // Эзэмшээгүй газар сонгогдсон байвал (урамшуулал дууссан г.м.) Зуны тал нутаг руу буцна
  get map() { const m = MAPS.find(m => m.id === this.mapId); return m && this.isOwned(m) ? m : MAPS[0]; },
  get horse() { return HORSES.find(h => h.id === this.horseId) || HORSES[0]; },
  get rider() { return RIDERS.find(r => r.id === this.riderId) || RIDERS[0]; },
  // Сонгосон газар эзэмшилд байхгүй бол (урамшуулал дууссан) Зуны тал нутаг болгоно
  fixMap() { const m = MAPS.find(m => m.id === this.mapId); if (!m || !this.isOwned(m)) this.mapId = "summer"; },
  isOwned(item) { return item.price === 0 || !!item.promoFree || this.owned.includes(item.id); },
  // Нэг удаагийн шинэчлэл: түр үнэгүй урамшууллаар авсан бүх газрыг буцааж, дахин үнэтэй болгоно
  MAPS_RESET: "maps-paid-2026-12",
  resetMaps() {
    const ids = new Set(MAPS.filter(m => m.price > 0).map(m => m.id));
    const before = this.owned.length;
    this.owned = this.owned.filter(id => !ids.has(id));
    if (!this.isOwned(this.map)) this.mapId = "summer";
    store.set("morin_owned", JSON.stringify(this.owned)); store.set("morin_map", this.mapId);
    return before - this.owned.length;
  },
  // Эрхүүд: inv — хэдэн ширхэг байгаа, armed — дараагийн тоглолтод ашиглах эсэх, upg — сайжруулалтын түвшин
  inv: (() => { try { return JSON.parse(store.get("morin_inv", "{}")) || {}; } catch (e) { return {}; } })(),
  armed: (() => { try { return JSON.parse(store.get("morin_armed", "{}")) || {}; } catch (e) { return {}; } })(),
  upg: (() => { try { return JSON.parse(store.get("morin_upg", "{}")) || {}; } catch (e) { return {}; } })(),
  // Нэг удаагийн эрх бүрийг хэдэн удаа худалдаж авсан — дахин авах бүрт үнэ нь 2 ембүүгээр өснө
  bought: (() => { try { return JSON.parse(store.get("morin_bought", "{}")) || {}; } catch (e) { return {}; } })(),
  active: {}, // энэ тоглолтод идэвхжсэн эрхүүд
  savePerks() { store.set("morin_inv", JSON.stringify(this.inv)); store.set("morin_armed", JSON.stringify(this.armed)); store.set("morin_upg", JSON.stringify(this.upg)); store.set("morin_bought", JSON.stringify(this.bought)); },
  level(id) { return this.upg[id] | 0; },
  perkPrice(p) { return p.kind === "upgrade" ? (p.prices[this.level(p.id)] ?? null) : p.price + 2 * (this.bought[p.id] | 0); },
  buyPerk(p) {
    const price = this.perkPrice(p);
    if (price === null || this.ingots < price) return false;
    this.addIngots(-price);
    if (p.kind === "upgrade") this.upg[p.id] = this.level(p.id) + 1;
    else { this.inv[p.id] = (this.inv[p.id] | 0) + 1; this.armed[p.id] = true; this.bought[p.id] = (this.bought[p.id] | 0) + 1; }
    this.savePerks(); return true;
  },
  // Тоглолт эхлэхэд идэвхжүүлсэн эрх бүрээс нэгийг зарцуулна
  consumePerks() {
    this.active = {};
    for (const p of PERKS) if (p.kind === "once" && this.armed[p.id] && (this.inv[p.id] | 0) > 0) { this.inv[p.id]--; this.active[p.id] = true; }
    this.savePerks();
    return Object.keys(this.active);
  },
  addCoins(n) { this.wallet += n; store.set("morin_wallet", this.wallet); },
  // Алтан ембүү: эрх авах ховор валют
  ingots: parseInt(store.get("morin_ingot", "0"), 10) || 0,
  addIngots(n) { this.ingots = Math.max(0, this.ingots + n); store.set("morin_ingot", this.ingots); },
  buy(item, price = item.price) {
    if (this.isOwned(item) || this.wallet < price) return false;
    this.wallet -= price; this.owned.push(item.id);
    store.set("morin_wallet", this.wallet); store.set("morin_owned", JSON.stringify(this.owned));
    return true;
  },
  equip(kind, item) {
    if (!this.isOwned(item)) return;
    if (kind === "horse") { this.horseId = item.id; store.set("morin_horse", item.id); }
    else if (kind === "map") { this.mapId = item.id; store.set("morin_map", item.id); Env.reset(); }
    else { this.riderId = item.id; store.set("morin_rider", item.id); }
  }
};

// Морь, морьтныг зурах функцууд js/art.js файлд байна.
