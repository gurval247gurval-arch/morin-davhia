// js/extras.js — Нэмэлт боломжууд:
//  1) Өдрийн сорилт  2) Наадмын уралдаан  3) Морины чадвар  4) Монгол аялгуут хөгжим
//  5) Найзаа сорих  6) Үнэт зүйлсийн цомог  7) Тоглолтын дараах асуулга  8) Туршилтын самбар
"use strict";

// ===================== 3) Морины чадвар =====================
const HORSE_ABIL = {
  heer:    { name: "Тэнцвэртэй", desc: "Онцгой чадваргүй, найдвартай морь" },
  zeerd:   { name: "Хурдан", desc: "Давхисан зай +4%", dist: 1.04 },
  hul:     { name: "Тэсвэртэй", desc: "Мөргөсний дараах хамгаалалт +0.6 с", inv: 0.6 },
  saaral:  { name: "Өндөр үсрэлт", desc: "Үсрэлт 7% өндөр", jump: 1.07 },
  har:     { name: "Хишигтэй", desc: "Зоос 20% магадлалаар хоёр дахин", luck: 0.2 },
  alag:    { name: "Хөнгөн", desc: "Давхар үсрэлт илүү хүчтэй", dbl: 0.97 },
  tsagaan: { name: "Хүлэг", desc: "Давхисан зай +6%", dist: 1.06 },
  altan:   { name: "Алтан хүлэг", desc: "Зай +6%, үсрэлт +6%, зоос 20% давхар", dist: 1.06, jump: 1.06, luck: 0.2 },
};
const Abil = {
  get a() { return HORSE_ABIL[Shop.horseId] || {}; },
  get dist() { return this.a.dist || 1; }, get jump() { return this.a.jump || 1; },
  get dbl() { return this.a.dbl || 0.85; }, get inv() { return this.a.inv || 0; }, get luck() { return this.a.luck || 0; },
};
Events.on("collected", (t, v) => {
  if (t === "coin" && Game.state === "playing" && Math.random() < Abil.luck) {
    Score.coins += v || 5; FX.pop("×2", CFG.PlayerX + 0.8, CFG.GroundY + Player.y + 2.6, "#ffd35c", 0.4);
  }
});

// ===================== 6) Үнэт зүйлс =====================
const RELICS = [
  { id: "shagai", name: "Шагай", fact: "Шагайгаар морь уралдуулах, шагай харвах зэрэг олон тоглоом бий. Шагай харваа ЮНЕСКО-гийн биет бус өвд бүртгэгдсэн." },
  { id: "huurug", name: "Хөөрөг", fact: "Монголчууд танилцах, мэндлэхдээ хөөрөг зөрүүлдэг уламжлалтай." },
  { id: "huur", name: "Морин хуур", fact: "Толгой нь морин хэлбэртэй, хоёр утастай хөгжим. ЮНЕСКО-гийн биет бус өвд бүртгэгдсэн." },
  { id: "emeel", name: "Мөнгөн эмээл", fact: "Эмээлийг мөнгөн хээгээр чимэж урладаг, гэр бүлийн хүндтэй өв." },
  { id: "tashuur", name: "Ташуур", fact: "Ташуурыг гэрт оруулдаггүй, хаалганы гадна үлдээдэг ёс бий." },
  { id: "toono", name: "Тооно", fact: "Гэрийн хамгийн дээд, хүндэтгэлтэй хэсэг. Тооноор тусах нарны гэрлээр цаг тогтоодог байжээ." },
  { id: "yatga", name: "Ятга", fact: "Олон утастай, хуруугаар тоглодог уламжлалт хөгжим." },
  { id: "ayaga", name: "Мөнгөн аяга", fact: "Айраг, сүүг мөнгөн аягаар хүндэтгэн барьдаг." },
];
function drawRelicIcon(c, id, t) {
  // c: y дээш, хэмжээ ~1 нэгж, төв (0, 0.5)
  const gold = "#e8b830", silver = "#d9dde4", wood = "#8a5a2a";
  if (id === "shagai") { ball(c, 0, 0.5, 0.36, 0.26, "#f2e6cc", 0, 1.3, 0.7); oval(c, -0.12, 0.52, 0.08, 0.06, "#c9b08a"); oval(c, 0.14, 0.46, 0.06, 0.05, "#c9b08a"); }
  else if (id === "huurug") { ball(c, 0, 0.42, 0.24, 0.3, "#3f9a7a", 0, 1.4, 0.6); form(c, [[-0.07, 0.7], [-0.07, 0.8], [0.07, 0.8], [0.07, 0.7]], "#c2281e", { line: 0 }); oval(c, 0, 0.84, 0.09, 0.05, "#d94a3a"); }
  else if (id === "huur") { form(c, [[-0.2, 0.05], [-0.22, 0.4], [0.22, 0.4], [0.2, 0.05]], wood, { line: 0.01 }); stroke(c, [[0, 0.4], [0, 0.85]], 0.06, "#5a3a1a", false); ball(c, 0.06, 0.92, 0.09, 0.07, "#5a3a1a", 0.4); stroke(c, [[-0.03, 0.08], [-0.03, 0.85]], 0.01, "#eee"); stroke(c, [[0.03, 0.08], [0.03, 0.85]], 0.01, "#eee"); }
  else if (id === "emeel") { form(c, [[-0.4, 0.3], [-0.3, 0.6], [-0.1, 0.45], [0.15, 0.45], [0.32, 0.62], [0.4, 0.3]], "#b8301f", { line: 0.01 }); stroke(c, [[-0.36, 0.33], [0, 0.3], [0.36, 0.33]], 0.05, silver); for (const x of [-0.2, 0, 0.2]) oval(c, x, 0.33, 0.035, 0.035, gold); }
  else if (id === "tashuur") { stroke(c, [[-0.35, 0.15], [0.15, 0.65]], 0.07, wood, false); stroke(c, [[0.15, 0.65], [0.3, 0.85], [0.42, 0.7], [0.36, 0.55]], 0.025, "#3a2a1a"); oval(c, -0.35, 0.15, 0.05, 0.05, silver); }
  else if (id === "toono") { c.beginPath(); c.arc(0, 0.5, 0.36, 0, Math.PI * 2); c.lineWidth = 0.08; c.strokeStyle = "#c2281e"; c.stroke(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + (t || 0) * 0.2; stroke(c, [[0, 0.5], [Math.cos(a) * 0.33, 0.5 + Math.sin(a) * 0.33]], 0.04, "#e8a030", false); } oval(c, 0, 0.5, 0.08, 0.08, gold); }
  else if (id === "yatga") { form(c, [[-0.45, 0.3], [-0.42, 0.42], [0.42, 0.5], [0.45, 0.38]], wood, { line: 0.01 }); for (let k = 0; k < 6; k++) stroke(c, [[-0.38, 0.38 + k * 0.004], [0.4, 0.44 + k * 0.004]], 0.006, "#f4f1ea", false); for (let k = 0; k < 6; k++) oval(c, -0.25 + k * 0.1, 0.42 + k * 0.007, 0.02, 0.03, gold); }
  else if (id === "ayaga") { form(c, [[-0.32, 0.6], [-0.22, 0.25], [0.22, 0.25], [0.32, 0.6]], silver, { line: 0.01 }); stroke(c, [[-0.32, 0.6], [0.32, 0.6]], 0.04, gold, false); stroke(c, [[-0.26, 0.4], [0.26, 0.4]], 0.02, gold, false); }
}
const Album = {
  have: new Set(JSON.parse(store.get("morin_relics", "[]"))),
  add(id) { const fresh = !this.have.has(id); this.have.add(id); store.set("morin_relics", JSON.stringify([...this.have])); return fresh; },
  open() {
    const g = $("albumGrid"); g.innerHTML = "";
    $("albumStat").textContent = `Цуглуулсан: ${this.have.size}/${RELICS.length}` + (this.have.size === RELICS.length ? " · Бүрэн цуглуулга!" : "");
    for (const r of RELICS) {
      const has = this.have.has(r.id), card = document.createElement("div"); card.className = "card" + (has ? "" : " locked");
      const cv = document.createElement("canvas"); cv.width = 160; cv.height = 120; const pc = cv.getContext("2d");
      pc.save(); pc.translate(80, 110); pc.scale(100, -100); if (!has) pc.filter = "grayscale(1) brightness(0.35)"; drawRelicIcon(pc, r.id, 0); pc.restore();
      const n = document.createElement("div"); n.className = "name"; n.textContent = has ? r.name : "???";
      const d = document.createElement("div"); d.className = "desc"; d.textContent = has ? r.fact : "Тоглолтын үеэр гэрэлтэж харагдах үнэт зүйлийг үсэрч аваарай.";
      card.append(cv, n, d); g.append(card);
    }
    $("album").classList.add("show");
  },
};

// ===================== 1) Өдрийн сорилт =====================
const DAILY_TPL = [
  { id: "dist", text: n => `Нэг тоглолтод ${n} м давхи`, ns: [800, 1200, 1600], reward: 1500 },
  { id: "pass", text: n => `Нэг тоглолтод ${n} саад дав`, ns: [25, 40, 60], reward: 1500 },
  { id: "coins", text: n => `Нэг тоглолтод ${n} зоос цуглуул`, ns: [200, 400, 700], reward: 1500 },
  { id: "combo", text: n => `КОМБО ×${n}-д хүр`, ns: [3, 4, 5], reward: 1500 },
  { id: "quiz", text: n => `Танин мэдэхүйн буланд ${n} асуултад зөв хариул`, ns: [3, 5], reward: 1500 },
  { id: "relic", text: () => `Нэг үнэт зүйл ол`, ns: [1], reward: 1500 },
  { id: "race", text: n => `Наадмын уралдаанд эхний ${n}-т орох`, ns: [5, 3], reward: 2500 },
];
const Daily = {
  state: null,
  today() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
  load() {
    let s = null; try { s = JSON.parse(store.get("morin_daily", "null")); } catch (e) {}
    if (!s || s.date !== this.today()) {
      // өдрөөр тогтмол санамсаргүй сонголт
      let h = 0; for (const ch of this.today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const rnd = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
      const pool = DAILY_TPL.slice(), list = [];
      while (list.length < 3) { const t = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; list.push({ id: t.id, n: t.ns[Math.floor(rnd() * t.ns.length)], prog: 0, done: false }); }
      s = { date: this.today(), list };
    }
    this.state = s; this.save(); return s;
  },
  save() { store.set("morin_daily", JSON.stringify(this.state)); },
  tpl(id) { return DAILY_TPL.find(t => t.id === id); },
  // run-д хамаарах хэмжүүрийг шинэчилнэ (тухайн тоглолтын хамгийн их утга)
  set(id, v) {
    const s = this.state || this.load();
    for (const c of s.list) if (c.id === id && !c.done) {
      c.prog = Math.max(c.prog, v);
      if (c.prog >= c.n) { c.done = true; const r = this.tpl(id).reward; Shop.addCoins(r); this.toast(`Өдрийн сорилт биеллээ! +${r} зоос`); }
    }
    this.save();
  },
  race(place) {
    const s = this.state || this.load();
    for (const c of s.list) if (c.id === "race" && !c.done && place <= c.n) this.set("race", c.n);
  },
  bump(id, k) { const s = this.state || this.load(); const c = s.list.find(x => x.id === id && !x.done); if (c) this.set(id, c.prog + k); },
  toast(msg) {
    if (Game.state === "playing") { Env.banner = msg; Env.bannerUntil = performance.now() / 1000 + 2.5; Sfx.life(); }
    else { const n = $("dailyToast"); if (n) { n.textContent = msg; n.style.opacity = 1; setTimeout(() => n.style.opacity = 0, 2500); } }
  },
  count() { const s = this.state || this.load(); return s.list.filter(c => c.done).length; },
  open() {
    const s = this.load(), box = $("dailyList"); box.innerHTML = "";
    for (const c of s.list) {
      const t = this.tpl(c.id), p = Math.min(1, c.prog / c.n), row = document.createElement("div"); row.className = "drow" + (c.done ? " done" : "");
      row.innerHTML = `<div class="dtxt">${c.done ? "✓ " : ""}${t.text(c.n)}</div><div class="dbar"><i style="width:${p * 100}%"></i></div><div class="drew">${c.done ? "Авсан" : "+" + t.reward + " зоос"} · ${Math.min(c.prog, c.n)}/${c.n}</div>`;
      box.append(row);
    }
    $("daily").classList.add("show");
  },
};
Events.on("passed", () => { if (Game.state === "playing") Extras.passed++; });

// ===================== 2) Наадмын уралдаан =====================
const RACE_NAMES = ["Бат", "Тэмүүлэн", "Анужин", "Билгүүн", "Номин", "Хулан"];
const Race = {
  mode: store.get("morin_mode", "normal"), goal: 2000, active: false, pd: 0, rivals: [], result: null,
  toggle() { this.mode = this.mode === "race" ? "normal" : "race"; store.set("morin_mode", this.mode); refreshMenu(); },
  begin() {
    this.active = this.mode === "race"; this.pd = 0; this.result = null; this.rivals = [];
    if (!this.active) return;
    const f = [0.94, 0.955, 0.97, 0.98, 0.99, 0.997];
    for (let i = 0; i < 6; i++) {
      const h = HORSES[(i + 1) % HORSES.length], r = RIDERS[(i + 2) % RIDERS.length];
      this.rivals.push({ name: RACE_NAMES[i], f: f[i], d: 0, ph: Math.random() * 6, horse: h, rider: r, w: Math.random() * 6 });
    }
    Env.banner = `Наадмын уралдаан: ${this.goal} м · Мөргөх бүрт 40 м хоцорно`; Env.bannerUntil = performance.now() / 1000 + 3;
  },
  place() { return 1 + this.rivals.filter(r => r.d > this.pd).length; },
  tick(dt, speed, t) {
    if (!this.active) return;
    this.pd += speed * dt;
    for (const r of this.rivals) r.d += speed * r.f * (1 + 0.04 * Math.sin(t * 0.7 + r.w)) * dt;
    if (this.pd >= this.goal) this.finish(true);
  },
  hit() { if (this.active) { this.pd = Math.max(0, this.pd - 40); FX.pop("Бүдэрлээ −40 м", CFG.PlayerX + 1, CFG.GroundY + 3.2, "#ff9a8a", 0.5); } },
  finish(arrived) {
    if (!this.active || this.result) return;
    const place = arrived ? this.place() : null;
    const title = !arrived ? "Барианд хүрсэнгүй" : place === 1 ? "Түмний эх!" : place <= 5 ? "Айргийн тав!" : place === 7 ? "Баян ходоод (бүүвэйн дуу)" : "Сайн давхилаа";
    const coins = arrived ? [5000, 3000, 2000, 1500, 1000, 600, 400][place - 1] : 0;
    this.result = { place, title, coins };
    if (coins) Shop.addCoins(coins);
    if (arrived) Daily.race(place);
    if (arrived && Game.state === "playing") { Sfx.life(); Game.endRun(); }
  },
  draw(t) {
    if (!this.active) return;
    for (const r of this.rivals) {
      const diff = r.d - this.pd, x = CFG.PlayerX + diff;
      if (x < camX - halfW - 2 || x > camX + halfW + 2) continue;
      const by = CFG.GroundY + 0.55;
      ctx.save(); ctx.globalAlpha = 0.92; ctx.translate(sx(x), sy(by)); ctx.scale(unit * 0.82, -unit * 0.82);
      drawFigure(ctx, r.horse, r.rider, t * 22 + r.ph, t, { wind: 0.8, lean: 0 });
      ctx.restore();
      ctx.font = `700 ${Math.round(unit * 0.28)}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.fillText(r.name, sx(x) + 1, sy(by + 2.75) + 1); ctx.fillStyle = "#fff"; ctx.fillText(r.name, sx(x), sy(by + 2.75));
    }
  },
  drawHud() {
    if (!this.active) return;
    const s = H / 720, x = W / 2, y = 92 * s, w = 360 * s;
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x - w / 2, y, w, 10 * s);
    ctx.fillStyle = "#f2b134"; ctx.fillRect(x - w / 2, y, w * Math.min(1, this.pd / this.goal), 10 * s);
    for (const r of this.rivals) { ctx.fillStyle = "#fff"; ctx.fillRect(x - w / 2 + w * Math.min(1, r.d / this.goal) - 1.5 * s, y - 3 * s, 3 * s, 16 * s); }
    text(`Байр: ${this.place()}/7 · Бариа хүртэл ${Math.max(0, Math.ceil(this.goal - this.pd))} м`, x, y + 16 * s, 20 * s, "center", "#ffe7a0");
  },
};
Events.on("hit", () => Race.hit());

// ===================== 4) Монгол аялгуут хөгжим =====================
// Улирал бүрийн ардын хөгжмийн хэв маягаар зохиосон аялгуу (жинхэнэ дууны тэмдэглэл биш, хэв маягийг дуурайсан).
// Ноот: [пентатоникийн шат (0 = үндэс), хэмнэл (цохилт), чимэглэл: "o" = уртын дууны шуранхай, "t" = шувууны жиргээ мэт трель]
const MUSIC = {
  summer: { root: 146.83, scale: [0, 2, 4, 7, 9], bpm: 132, style: "Богино дуу, наадмын хөгжилтэй аялгуу", hoof: 1,
    A: [[3, .5], [5, .5], [6, 1], [5, .5], [3, .5], [2, 1], [3, .5], [5, .5], [3, .5], [2, .5], [1, 1], [0, 1]],
    B: [[5, .5], [6, .5], [7, 1], [6, .5], [5, .5], [3, 1], [2, .5], [3, .5], [5, 1], [3, .5], [2, .5], [0, 1]], form: "AABA" },
  autumn: { root: 110.0, scale: [0, 3, 5, 7, 10], bpm: 104, style: "Нүүдлийн уянгалаг дуу", hoof: 0.8,
    A: [[3, 1], [4, .5], [3, .5], [2, 1], [1, 1], [2, 1.5], [1, .5], [0, 2]],
    B: [[5, 1], [6, .5], [5, .5], [4, 1], [3, 1], [4, 1], [2, 1], [3, 2]],
    C: [[5, 1], [4, .5], [3, .5], [2, 1], [1, 1], [2, 1], [1, 1], [0, 2]], form: "ABAC" },
  winter: { root: 82.41, scale: [0, 3, 5, 7, 10], bpm: 72, style: "Уртын дуу, хөөмийтэй", hoof: 0.5, whistle: 0.016,
    A: [[2, 1, "o"], [3, 3, "o"], [5, 1], [4, .5], [3, .5], [2, 2, "o"]],
    B: [[4, 1], [5, 2, "o"], [6, 1, "o"], [5, 1], [3, 1], [2, 1], [0, 1]],
    C: [[1, 1, "o"], [0, 4, "o"], [null, 3]], form: "ABAC" },
  spring: { root: 98.0, scale: [0, 2, 4, 7, 9], bpm: 120, style: "Хаврын шувуун жиргээт аялгуу", hoof: 0.9,
    A: [[5, .5], [7, .5], [5, .5], [4, .5], [5, 1, "t"], [3, 1], [4, .5], [5, .5], [4, .5], [3, .5], [2, 1], [0, 1]],
    B: [[7, .5], [8, .5], [7, 1, "t"], [5, 1], [4, .5], [5, .5], [3, 1], [2, 1], [0, 2]], form: "ABAB" },
  gobi: { root: 73.42, scale: [0, 3, 5, 7, 10], bpm: 66, style: "Говийн уртын дуу, тэмээн жингийн хэмнэл", hoof: 0.6, whistle: 0.012,
    A: [[0, 2, "o"], [2, 1], [3, 3, "o"], [2, 1], [1, 1]],
    B: [[3, 1], [5, 3, "o"], [4, 1], [3, 1], [2, 2, "o"]],
    C: [[3, 1], [2, 1], [1, 1, "o"], [0, 5, "o"]], form: "ABAC" },
  ub: { root: 130.81, scale: [0, 2, 4, 7, 9], bpm: 140, style: "Хотын хурдан хэмнэлтэй ардын аялгуу", hoof: 1, bass: true,
    A: [[0, .5], [2, .5], [3, .5], [5, .5], [4, 1], [3, .5], [2, .5], [3, 1], [2, .5], [1, .5], [0, 1], [null, 1]],
    B: [[5, .5], [5, .5], [6, .5], [7, .5], [6, 1], [5, 1], [3, .5], [4, .5], [5, 1], [3, 1], [2, 1]], form: "ABAB" },
};
const Music = {
  on: store.get("morin_music", "1") === "1", started: false, ni: 0, nt: 0, master: null, next: 0, beat: 0, phrase: [], noise: null, drone: null, whistle: null, key: "",
  toggle() { this.on = !this.on; store.set("morin_music", this.on ? "1" : "0"); refreshMenu(); },
  start() {
    const c = Sfx.ctx; if (!c || this.started) return; this.started = true;
    this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(c.destination);
    const len = c.sampleRate * 0.3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    this.noise = buf; this.next = c.currentTime + 0.1;
  },
  cfg() { return MUSIC[Shop.mapId] || MUSIC.summer; },
  setDrone() {
    const c = Sfx.ctx, m = this.cfg(), key = Shop.mapId; if (this.key === key) return; this.key = key; this.ni = 0; this.nt = 0;
    if (this.drone) { try { this.drone.o.stop(); this.whistle.o.stop(); } catch (e) {} }
    // доод чуулга (хөөмийн суурь) ба хөөмийн исгэрээ (8-р обертон)
    const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = "sawtooth"; o.frequency.value = m.root / 2; f.type = "lowpass"; f.frequency.value = 380; g.gain.value = 0.05;
    o.connect(f); f.connect(g); g.connect(this.master); o.start(); this.drone = { o, g };
    const w = c.createOscillator(), wg = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    w.type = "sine"; w.frequency.value = m.root * 4; wg.gain.value = 0; lfo.frequency.value = 5; lg.gain.value = 4;
    lfo.connect(lg); lg.connect(w.frequency); w.connect(wg); wg.connect(this.master); w.start(); lfo.start(); this.whistle = { o: w, g: wg };
  },
  note(f, t, dur, vol) {   // морин хуурын нумтай дуу шиг: аажмаар эхэлж, вибраттай
    const c = Sfx.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain();
    o.type = "sawtooth"; o.frequency.value = f; fl.type = "lowpass"; fl.frequency.value = 1600; fl.Q.value = 2;
    v.frequency.value = 5.5; vg.gain.value = f * 0.008; v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.06); g.gain.setValueAtTime(vol * 0.8, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(fl); fl.connect(g); g.connect(this.master); o.start(t); v.start(t); o.stop(t + dur + 0.05); v.stop(t + dur + 0.05);
  },
  hoof(t, vol, hi) {   // туурайн чимээ
    const c = Sfx.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = hi ? "highpass" : "lowpass"; f.frequency.value = hi ? 6000 : 500; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  },
  freq(m, i) { const n = m.scale.length, oct = Math.floor(i / n), deg = m.scale[((i % n) + n) % n]; return m.root * 2 * Math.pow(2, oct + deg / 12); },
  // аялгууны дараагийн ноотыг товлоно
  playNote(m, t, spb) {
    const seq = m.form.split("").flatMap(k => m[k]);
    if (this.ni >= seq.length) this.ni = 0;
    const [i, beats, orn] = seq[this.ni++], dur = beats * spb;
    if (i !== null) {
      const f = this.freq(m, i), up = this.freq(m, i + 1), vol = 0.05;
      if (orn === "o") { this.note(up, t, 0.11, vol * 0.8); this.note(this.freq(m, i - 1), t + 0.09, 0.09, vol * 0.6); this.note(f, t + 0.16, dur - 0.1, vol); }
      else if (orn === "t") { for (let k = 0; k < 6; k++) this.note(k % 2 ? up : f, t + k * 0.065, 0.07, vol * 0.8); this.note(f, t + 0.39, Math.max(0.15, dur - 0.39), vol); }
      else this.note(f, t, dur * 0.95, vol);
    }
    return dur;
  },
  tick() {
    const c = Sfx.ctx; if (!c) return; if (!this.started) this.start(); if (!this.master) return;
    const want = this.on && !Sfx.muted ? (Game.state === "playing" ? 0.55 : 0.3) : 0;
    this.master.gain.setTargetAtTime(want, c.currentTime, 0.3);
    if (want === 0) { this.next = c.currentTime + 0.1; return; }
    this.setDrone();
    const m = this.cfg(), spb = 60 / m.bpm;
    while (this.next < c.currentTime + 0.25) {   // хэмнэл: туурай, хонх, бас
      const t = this.next, b = this.beat;
      if (Game.state === "playing") { const h = m.hoof; this.hoof(t, 0.14 * h); this.hoof(t + spb / 3, 0.1 * h); this.hoof(t + spb * 2 / 3, 0.2 * h); }
      if (m.bass && b % 2 === 0) this.note(m.root / 2 * (b % 4 === 0 ? 1 : 1.5), t, spb * 0.8, 0.05);
      this.whistle.g.gain.setTargetAtTime(b % 16 >= 8 ? (m.whistle || 0.008) : 0, t, 0.4);   // хөөмийн исгэрээ
      if (typeof NewYear !== "undefined" && NewYear.on && b % 2 === 1) this.hoof(t, 0.05, true);   // шинэ жилийн хонх
      this.next += spb; this.beat++;
    }
    if (this.nt < c.currentTime) this.nt = c.currentTime + 0.05;
    while (this.nt < c.currentTime + 0.3) this.nt += this.playNote(m, this.nt, spb);
  },
};

// ===================== 5) Найзаа сорих =====================
const Share = {
  vs: null,
  init() {
    try {
      const q = new URLSearchParams(location.search), v = parseInt(q.get("vs"), 10);
      if (v > 0) this.vs = { score: v, name: (q.get("n") || "Найз тань").slice(0, 20), map: q.get("m") };
    } catch (e) {}
  },
  async send() {
    const nick = Account.profile && Account.profile.nickname || "Би";
    const base = location.href.split("?")[0].split("#")[0];
    const url = `${base}?vs=${Score.score}&n=${encodeURIComponent(nick)}&m=${Shop.mapId}`;
    const msg = `«Морин давхиа»-д ${Shop.map.name} газарт ${Score.score} оноо авлаа! Давж чадах уу? ${url}`;
    try { if (navigator.share) { await navigator.share({ title: "Морин давхиа", text: msg }); return; } } catch (e) {}
    try { await navigator.clipboard.writeText(msg); $("shareNote").textContent = "Урилга хуулагдлаа, найздаа илгээгээрэй."; }
    catch (e) { $("shareNote").textContent = msg; }
  },
};

// ===================== 7) Тоглолтын дараах асуулга =====================
const Survey = {
  ans: {},
  reset() {
    this.ans = {};
    for (const b of document.querySelectorAll("#survey .scale button")) b.classList.remove("active");
    $("surveyThanks").textContent = "";
  },
  pick(k, v) {
    this.ans[k] = v;
    for (const b of document.querySelectorAll(`#survey .scale[data-k="${k}"] button`)) b.classList.toggle("active", +b.dataset.v === v);
    Logger.rate(this.ans);
    if (this.ans.d && this.ans.f) $("surveyThanks").textContent = "Баярлалаа! Хариулт туршилтын логт хадгалагдлаа.";
  },
};

// ===================== 8) Туршилтын самбар =====================
const Dash = {
  open() {
    const lines = Logger.csv().trim().split("\n"), head = lines.shift().split(","), rows = lines.filter(Boolean).map(l => { const v = l.split(","), o = {}; head.forEach((h, i) => o[h] = v[i]); return o; });
    const grp = c => rows.filter(r => r.condition === c);
    const mean = (a, k) => { const v = a.map(r => parseFloat(r[k])).filter(x => !isNaN(x)); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : NaN; };
    const A = grp("A_DDA"), B = grp("B_STATIC");
    const m = [["Тоглолт", a => a.length, 0], ["Дундаж хугацаа (с)", a => mean(a, "duration_s"), 1], ["Дундаж зай (м)", a => mean(a, "distance_m"), 0], ["Эцсийн хүндрэл D", a => mean(a, "final_difficulty"), 2],
      ["Дундаж K", a => mean(a, "avg_skill"), 2], ["Алдсан амь", a => mean(a, "lives_lost"), 1], ["Хэцүү (1–5)", a => mean(a, "rating_difficulty"), 1], ["Сонирхолтой (1–5)", a => mean(a, "rating_fun"), 1]];
    const f = (x, d) => isNaN(x) ? "—" : x.toFixed(d);
    $("dashTable").innerHTML = `<tr><td></td><td class="num">A — DDA</td><td class="num">B — Тогтмол</td></tr>` + m.map(([n, fn, d]) => `<tr><td>${n}</td><td class="num">${f(fn(A), d)}</td><td class="num">${f(fn(B), d)}</td></tr>`).join("");
    // багана график: хугацаа ба үнэлгээ
    const cv = $("dashChart"), c = cv.getContext("2d"), w = cv.width, h = cv.height; c.clearRect(0, 0, w, h);
    const bars = [["Хугацаа", mean(A, "duration_s"), mean(B, "duration_s"), Math.max(60, mean(A, "duration_s") || 0, mean(B, "duration_s") || 0)],
      ["Хэцүү", mean(A, "rating_difficulty"), mean(B, "rating_difficulty"), 5], ["Сонирхол", mean(A, "rating_fun"), mean(B, "rating_fun"), 5]];
    c.font = "600 13px system-ui"; c.textAlign = "center";
    bars.forEach(([n, a, b, mx], i) => {
      const x0 = 40 + i * (w - 60) / 3, bw = 34, base = h - 26, sc = (h - 60) / mx;
      [[a, "#f2b134", "A"], [b, "#7fb6ea", "B"]].forEach(([v, col, lab], j) => {
        const bh = isNaN(v) ? 0 : v * sc, x = x0 + j * (bw + 6);
        c.fillStyle = col; c.fillRect(x, base - bh, bw, bh); c.fillStyle = "#e8eef6"; c.fillText(isNaN(v) ? "—" : v.toFixed(n === "Хугацаа" ? 0 : 1), x + bw / 2, base - bh - 4); c.fillText(lab, x + bw / 2, base + 14);
      });
      c.fillStyle = "#ffd35c"; c.fillText(n, x0 + bw + 3, 16);
    });
    $("dashNote").textContent = rows.length ? `Энэ төхөөрөмжийн ${rows.length} тоглолт. Бүх оролцогчийн өгөгдлийг Firebase-ийн runs цуглуулгаас татаж нэгтгэнэ.` : "Одоогоор тоглолт алга. Тоглосны дараа энд A, B хувилбарын харьцуулалт гарна.";
    $("dash").classList.add("show");
  },
};

// ===================== Ерөнхий холбогч =====================
const Extras = {
  passed: 0, relic: null, nextRelic: 700,
  beginRun() {
    this.passed = 0; this.relic = null; this.nextRelic = 500 + Math.random() * 500;
    Race.begin(); Survey.reset(); $("shareNote").textContent = "";
    if (Logger.current) Logger.current.mode = Race.active ? "naadam" : "normal";
  },
  tick(dt, speed, t) {
    Race.tick(dt, speed, t);
    // үнэт зүйл: 500–1000 м тутамд нэг, үсэрч авна
    if (!this.relic && Score.distance >= this.nextRelic) { this.relic = { x: camX + halfW + 2, y: CFG.GroundY + 2.3, id: null }; this.nextRelic = Score.distance + 700 + Math.random() * 600; }
    const r = this.relic;
    if (r) {
      r.x -= speed * dt;
      const py = CFG.GroundY + Player.y + 1.0;
      if (Math.abs(r.x - CFG.PlayerX) < 0.9 && Math.abs(py - r.y) < 1.2) {
        const left = RELICS.filter(x => !Album.have.has(x.id)), pick = left.length ? left[Math.floor(Math.random() * left.length)] : RELICS[Math.floor(Math.random() * RELICS.length)];
        const fresh = Album.add(pick.id);
        if (fresh) { Env.banner = `Үнэт зүйл: ${pick.name}! Цомогт нэмэгдлээ`; Score.bonus += 200; }
        else { Env.banner = `${pick.name} (давхардсан) +100 зоос`; Score.coins += 100; }
        Env.bannerUntil = t + 2.5; Sfx.life(); FX.burst(CFG.PlayerX, py + 0.5, 30, "#ffd35c", 8, 4, 0.14, 0.9);
        Daily.bump("relic", 1); this.relic = null;
      } else if (r.x < camX - halfW - 3) this.relic = null;
    }
    // явцын сорилтууд
    Daily.set("dist", Score.distance); Daily.set("pass", this.passed); Daily.set("coins", Score.coins); Daily.set("combo", Score.mult);
  },
  drawWorld(t) {
    Race.draw(t);
    const r = this.relic; if (!r) return;
    const y = r.y + Math.sin(t * 3) * 0.12;
    ellipse(r.x, y + 0.45, 1.1, 1.1, "#ffe27a", 0.25 + 0.1 * Math.sin(t * 6));
    ctx.save(); ctx.translate(sx(r.x), sy(y)); ctx.scale(unit * 0.9, -unit * 0.9);
    form(ctx, [[-0.38, 0.12], [-0.4, 0.62], [0, 0.82], [0.4, 0.62], [0.38, 0.12], [0, -0.02]], "#2f5fa8", { line: 0.02 });   // торгон боодол
    stroke(ctx, [[-0.4, 0.4], [0.4, 0.4]], 0.06, "#e8b830", false); stroke(ctx, [[0, 0.82], [0, -0.02]], 0.05, "#e8b830", false);
    c_star(ctx, 0, 0.95 + Math.sin(t * 4) * 0.03, 0.12);
    ctx.restore();
  },
  drawHud(t) { Race.drawHud(); },
  endRun() { if (Race.active && !Race.result) Race.finish(Race.pd >= Race.goal); },
};
function c_star(c, x, y, r) { if (typeof star5 === "function") star5(c, x, y, r, "#ffd23a"); else oval(c, x, y, r, r, "#ffd23a"); }
Share.init();
// Танин мэдэхүйн буланд зөв хариулахад өдрийн сорилт ахина
{ const _qa = Quiz.answer; Quiz.answer = function (it, k, box) { const r = this.right; _qa.call(this, it, k, box); if (this.right > r) Daily.bump("quiz", 1); }; }
