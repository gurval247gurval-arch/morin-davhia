// js/legend.js — Онцгой зүс: зоосоор худалдаж авахгүй, зөвхөн гавьяагаар нээгддэг гэрэлтсэн хүлгүүд
"use strict";

// Нөхцөл бүр: key — тоологч, need — хүрэх тоо, how — нөхцөлийн тайлбар, unit — явцын нэгж
const LEGENDS = [
  { id: "lgHiimori", name: "Хийморийн хүлэг", key: "maxDist", need: 3000, unit: "м", how: "Нэг тоглолтод 3000 м давхих",
    body: [0.86, 0.92, 0.98], mane: [0.40, 0.66, 0.95], deco: "lgHiimori", desc: "Цэнхэр туяа цацруулж, ард нь салхины оч үлдээдэг хийморийн хүлэг" },
  { id: "lgGalt", name: "Галт хээр", key: "naadamWins", need: 3, unit: "", how: "Наадмын уралдаанд 3 удаа түрүүлэх",
    body: [0.66, 0.24, 0.10], mane: [0.98, 0.56, 0.12], deco: "lgGalt", desc: "Дэл, сүүл нь дөл мэт дүрэлзэж, ард нь цог бутардаг хурдан хээр" },
  { id: "lgSaran", name: "Сарны мөнгөн саарал", key: "quizPerfect", need: 5, unit: "", how: "Танин мэдэхүйд бүгдийг зөв 5 удаа хариулах",
    body: [0.78, 0.80, 0.86], mane: [0.94, 0.95, 0.99], dapple: true, deco: "lgSaran", desc: "Ташаандаа хавирган сартай, эргэн тойрондоо одод гялалздаг мэргэн хүлэг" },
  { id: "lgMosun", name: "Мөсөн цагаан", key: "winterDist", need: 1500, unit: "м", how: "Өвлийн цаст талд нэг тоглолтод 1500 м давхих",
    body: [0.95, 0.97, 1.00], mane: [0.70, 0.86, 0.98], deco: "lgMosun", desc: "Хүйтэн цэнхэр туяатай, мөрөөрөө цасан ширхэг үлдээдэг цагаан хүлэг" },
  { id: "lgAvarga", name: "Аваргын хүлэг", key: "onlineWins", need: 3, unit: "", how: "Онлайн уралдаанд 3 удаа түрүүлэх",
    body: [0.12, 0.10, 0.10], mane: [0.96, 0.78, 0.22], deco: "lgAvarga", desc: "Алтан дэлтэй, цээжиндээ аваргын медальтай, алтан туяатай хар хүлэг" },
];
for (const L of LEGENDS) HORSES.push({ ...L, price: 0, legend: true });
Object.assign(HORSE_ABIL, {
  lgHiimori: { name: "Хийморь", desc: "Зай +6%, үсрэлт +4%", dist: 1.06, jump: 1.04 },
  lgGalt:    { name: "Дөл", desc: "Зай +8%", dist: 1.08 },
  lgSaran:   { name: "Сарны ухаан", desc: "Зоос 25% давхар, хамгаалалт +0.4 с", luck: 0.25, inv: 0.4 },
  lgMosun:   { name: "Мөсөн бамбай", desc: "Хамгаалалт +0.6 с, зай +4%", inv: 0.6, dist: 1.04 },
  lgAvarga:  { name: "Аварга", desc: "Зай +6%, зоос 20% давхар", dist: 1.06, luck: 0.2 },
});

// ---------- Гэрэлтэх эффект (морины локал координат: бие x −0.55…0.45, y 0.6…1.1, толгой x≈0.7) ----------
function lgGlow(c, col, a, r = 1.0) {
  c.save(); c.globalCompositeOperation = "lighter";
  const g = c.createRadialGradient(0.05, 0.95, 0.05, 0.05, 0.95, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.beginPath(); c.ellipse(0.05, 0.95, r * 1.15, r * 0.75, 0, 0, Math.PI * 2); c.fill(); c.restore();
}
// Арагш урсах бөөмс: төлөвгүй, зөвхөн хугацаанаас тооцно
function lgTrail(c, t, n, speed, draw) {
  for (let i = 0; i < n; i++) {
    const ph = (t * speed + i / n) % 1, x = -0.55 - ph * 1.5, y = 0.6 + 0.4 * rnd(i + 3) + 0.08 * Math.sin(t * 4 + i * 2.1);
    faint(c, (1 - ph) * 0.9, () => draw(x, y, 1 - ph, i));
  }
}
function lgStar(c, x, y, r, col) {
  stroke(c, [[x - r, y], [x + r, y]], r * 0.35, col, false); stroke(c, [[x, y - r], [x, y + r]], r * 0.35, col, false);
  oval(c, x, y, r * 0.3, r * 0.3, "#ffffff");
}
Object.assign(HORSE_DECO, {
  lgHiimori(c, t) {
    lgGlow(c, "120,190,255", 0.38 + 0.08 * Math.sin(t * 3));
    lgTrail(c, t, 9, 0.9, (x, y, k) => lgStar(c, x, y, 0.05 * k + 0.02, "#bfe4ff"));
    for (let i = 0; i < 3; i++) {                            // салхины тууз
      const y = 1.25 + i * 0.08, w = 0.04 * Math.sin(t * 6 + i);
      faint(c, 0.55, () => stroke(c, [[0.35, y], [0.05, y + w], [-0.3, y - w], [-0.65, y + w * 1.5]], 0.018, ["#7fc4ff", "#ffffff", "#ffd35c"][i]));
    }
  },
  lgGalt(c, t) {
    lgGlow(c, "255,120,30", 0.32 + 0.08 * Math.sin(t * 9));
    const P = [[0.32, 1.05], [0.42, 1.16], [0.52, 1.28], [0.62, 1.39], [0.72, 1.48]];
    P.forEach(([x, y], i) => {                              // дэлний дөл
      const h = 0.16 + 0.07 * Math.sin(t * 14 + i * 1.9);
      oval(c, x - 0.05, y + h * 0.45, 0.05, h * 0.6, "rgba(255,110,20,.85)", -0.5);
      oval(c, x - 0.04, y + h * 0.3, 0.028, h * 0.38, "rgba(255,220,90,.95)", -0.5);
    });
    lgTrail(c, t, 10, 1.3, (x, y, k) => { oval(c, x, y, 0.035 * k + 0.01, 0.035 * k + 0.01, "#ff9a2a"); oval(c, x, y, 0.015 * k + 0.005, 0.015 * k + 0.005, "#fff1a0"); });
  },
  lgSaran(c, t) {
    lgGlow(c, "200,210,255", 0.32 + 0.06 * Math.sin(t * 2.5));
    c.save(); c.beginPath(); c.arc(-0.44, 0.9, 0.1, 0, Math.PI * 2); c.fillStyle = "#fff6c8"; c.fill();   // хавирган сар
    c.beginPath(); c.arc(-0.405, 0.93, 0.087, 0, Math.PI * 2); c.fillStyle = "#c7cad3"; c.fill(); c.restore();
    for (let i = 0; i < 6; i++) {
      const a = t * 0.8 + i * 1.05, x = 0.05 + Math.cos(a) * 0.95, y = 1.05 + Math.sin(a) * 0.45, s = 0.5 + 0.5 * Math.sin(t * 5 + i * 2);
      faint(c, 0.4 + 0.6 * s, () => lgStar(c, x, y, 0.03 + 0.025 * s, "#fff8d6"));
    }
  },
  lgMosun(c, t) {
    lgGlow(c, "150,220,255", 0.35 + 0.06 * Math.sin(t * 3.5));
    lgTrail(c, t, 10, 0.7, (x, y, k, i) => {
      const r = 0.045 * k + 0.015, a = t * 2 + i;
      for (let j = 0; j < 3; j++) { const q = a + j * Math.PI / 3; stroke(c, [[x - Math.cos(q) * r, y - Math.sin(q) * r], [x + Math.cos(q) * r, y + Math.sin(q) * r]], r * 0.3, "#e6f6ff", false); }
    });
  },
  lgAvarga(c, t) {
    lgGlow(c, "255,200,60", 0.36 + 0.08 * Math.sin(t * 4));
    stroke(c, [[0.42, 1.12], [0.5, 0.92], [0.56, 0.8]], 0.022, "#c0392b", false);     // медалийн тууз
    oval(c, 0.57, 0.76, 0.07, 0.07, "#b8860b"); oval(c, 0.57, 0.76, 0.055, 0.055, "#ffd35c"); lgStar(c, 0.57, 0.76, 0.03, "#fff3b0");
    lgTrail(c, t, 8, 1.0, (x, y, k, i) => lgStar(c, x, y, 0.045 * k + 0.015, i % 2 ? "#ffd35c" : "#fff3b0"));
  },
});

// ---------- Нөхцөл тоолох, нээх ----------
const Legend = {
  get st() { Prog.st.lg = Prog.st.lg || {}; return Prog.st.lg; },
  val(key) { return this.st[key] | 0; },
  set(key, v) { if (v > this.val(key)) { this.st[key] = Math.floor(v); Prog.save(); this.check(); } },
  add(key) { this.st[key] = this.val(key) + 1; Prog.save(); this.check(); },
  progress(L) { const v = Math.min(this.val(L.key), L.need); return L.unit ? `${v}/${L.need} ${L.unit}` : `${v}/${L.need}`; },
  done(L) { return this.val(L.key) >= L.need; },
  check() {
    for (const L of LEGENDS) if (this.done(L) && !Shop.owned.includes(L.id)) {
      Shop.owned.push(L.id); store.set("morin_owned", JSON.stringify(Shop.owned));
      Prog.toast(`✨ Онцгой зүс нээгдлээ: ${L.name}! Дэлгүүрээс сонгоорой`);
      try { Sfx.ensure(); Sfx.life(); } catch (e) {}
      if (typeof Account !== "undefined") Account.save(true);
    }
  },
};
// Онцгой зүс зөвхөн нээгдсэн үед эзэмшилд орно (үнэ 0 боловч үнэгүй биш)
{
  const io = Shop.isOwned.bind(Shop);
  Shop.isOwned = function (item) { return item && item.legend ? this.owned.includes(item.id) : io(item); };
  const er = Game.endRun.bind(Game);
  Game.endRun = function () {
    const d = Score.distance, map = Shop.map.id;
    er();
    Legend.set("maxDist", d);
    if (map === "winter") Legend.set("winterDist", d);
    if (Race.result && Race.result.place === 1) Legend.add("naadamWins");
  };
  const sh = Quiz.summaryHTML.bind(Quiz);
  Quiz.summaryHTML = function () {
    if (this.list && this.list.length && this.right === this.list.length && Legend._quiz !== this.list) { Legend._quiz = this.list; Legend.add("quizPerfect"); }
    return sh();
  };
  // Нэвтэрсний дараа (өөр төхөөрөмжөөс ирсэн ахиц) нөхцөлийг дахин шалгана
  setTimeout(() => Legend.check(), 4000);
}
