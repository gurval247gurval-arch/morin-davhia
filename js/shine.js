// js/shine.js — 12-р сарын шинэ боломжууд:
//  1) Миний хүлэг (унага өсгөх)  2) Шагай орхих  3) Гийнгоо
//  4) Сүүдэр уралдаан            5) Түрүү морины магтаал  6) Цагаан сарын ул боов
// Бүх төлөв Prog.st дотор хадгалагдах тул бүртгэлтэй тоглогчийн профайлд автоматаар орно.
"use strict";

// Шинэ медалиуд
MEDALS.push(
  { id: "ihnas", icon: "🐎", name: "Их насны хүлэг", desc: "Хүлгээ Их нас хүргэх", reward: 3000 },
  { id: "shagai4", icon: "🎲", name: "Дөрвөн морь", desc: "Шагай орхиход 4 морь буулгах", reward: 2000 },
  { id: "ghost", icon: "👻", name: "Сүүдрээ гүйцсэн", desc: "Сүүдэр морийг гүйцэж түрүүлэх", reward: 800 },
  { id: "tsagaan", icon: "🥮", name: "Сар шинийн золголт", desc: "Цагаан сараар 30 ул боов цуглуулах", reward: 2500 },
);
// Цагаан сарын тусгай зүс (тоглолтоор санамсаргүй олдохгүй)
COATS.push({ id: "z_suun", name: "Сүүн цагаан", body: [0.98, 0.97, 0.94], mane: [0.93, 0.90, 0.84], event: true, hint: "Цагаан сарын шагнал",
  fact: "Сүү мэт цагаан морь. Цагаан сараар цагаан идээ, цагаан морь хоёулаа ариун сайн бэлгэдэлтэй." });
Coats.roll = function (dist) {
  if (dist < 300) return null;
  const p = Math.min(0.7, 0.25 + dist / 5000), left = COATS.filter(c => !c.event && !this.have.has(c.id));
  if (!left.length || Math.random() > p) return null;
  const c = left[Math.floor(Math.random() * left.length)]; this.add(c.id); return c;
};

// ===================== 1) Миний хүлэг =====================
// Наадмын насны ангилал. need = нийт давхисан метр, goal = Наадмын уралдааны зай
const AGES = [
  { id: "daaga", name: "Даага", need: 0, goal: 1000, size: 0.74 },
  { id: "shudlen", name: "Шүдлэн", need: 3000, goal: 1400, size: 0.82 },
  { id: "hyazaalan", name: "Хязаалан", need: 8000, goal: 2000, size: 0.9 },
  { id: "soyolon", name: "Соёолон", need: 15000, goal: 2500, size: 0.96 },
  { id: "ihnas", name: "Их нас", need: 25000, goal: 2600, size: 1 },
];
const Foal = {
  get st() { return Prog.st.foal || (Prog.st.foal = { name: "", xp: 0 }); },
  get name() { return this.st.name || Shop.horse.name; },
  get idx() { let k = 0; AGES.forEach((a, i) => { if ((this.st.xp | 0) >= a.need) k = i; }); return k; },
  get age() { return AGES[this.idx]; },
  get bonus() { return this.idx * 0.01; },
  addXp(m) {
    const before = this.idx; this.st.xp = (this.st.xp | 0) + Math.floor(m); Prog.save();
    if (this.idx > before) {
      Prog.toast(`🐴 ${this.name} ${this.age.name} боллоо! Зай +${Math.round(this.bonus * 100)}%`);
      if (this.age.id === "ihnas") Prog.award("ihnas");
    }
  },
  open() {
    const a = this.age, nx = AGES[this.idx + 1], xp = this.st.xp | 0;
    $("foalName").value = this.st.name || "";
    $("foalAge").textContent = `${this.name} · ${a.name}`;
    $("foalBar").style.width = (nx ? Math.min(100, (xp - a.need) / (nx.need - a.need) * 100) : 100) + "%";
    $("foalNext").textContent = nx ? `${nx.name} болоход ${(nx.need - xp).toLocaleString("en-US")} м дутуу · Нийт ${xp.toLocaleString("en-US")} м` : `Хамгийн дээд нас! Нийт ${xp.toLocaleString("en-US")} м`;
    $("foalBonus").textContent = `Насны давуу тал: зай +${Math.round(this.bonus * 100)}% · Наадмын уралдаан ${a.goal} м`;
    const pv = $("foalPic"); pv.innerHTML = "";
    const cv = document.createElement("canvas"); cv.width = 320; cv.height = 240; const pc = cv.getContext("2d");
    const g = pc.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, "#8cc7f2"); g.addColorStop(0.68, "#cfe8f8"); g.addColorStop(0.68, "#7cbf5a"); g.addColorStop(1, "#4f9a3a");
    pc.fillStyle = g; pc.fillRect(0, 0, 320, 240);
    const sc = 96 * a.size, cx = typeof FigSprite !== "undefined" && FigSprite.ready ? (FIG_X0 + FIG_X1) / 2 : 0.05;
    pc.save(); pc.translate(160 - cx * sc, 222); pc.scale(sc, -sc); try { drawFigure(pc, Shop.horse, Shop.rider, 0.6, 0); } catch (e) {} pc.restore();
    pv.append(cv);
    $("foalSteps").innerHTML = AGES.map((x, i) => `<div class="fo-step${i < this.idx ? " done" : i === this.idx ? " now" : ""}"><b>${x.name}</b><span>${x.need ? (x.need / 1000) + " км" : "эхлэл"}</span><span>Уралдаан ${x.goal} м</span></div>`).join("");
    $("foal").classList.add("show");
  },
};
$("foalBtn").onclick = () => Foal.open();
$("foalClose").onclick = () => { $("foal").classList.remove("show"); refreshMenu(); };
$("foalSave").onclick = () => {
  const v = $("foalName").value.trim().slice(0, 16); Foal.st.name = v; Prog.save();
  if (typeof Account !== "undefined") Account.save(true);
  Foal.open(); Prog.toast(v ? `🐴 Хүлгийн нэр: ${v}` : "Нэрийг арилгалаа");
};
// Насны давуу тал: зай
{
  const d = Object.getOwnPropertyDescriptor(Abil, "dist").get;
  Object.defineProperty(Abil, "dist", { configurable: true, get() { return d.call(this) * (1 + Foal.bonus); } });
}
// Тоглолт дуусахад нас ахина
{ const e = Prog.endRun.bind(Prog); Prog.endRun = function (coins, dist) { if (this.run) Foal.addXp(dist); e(coins, dist); }; }
// Наадмын уралдаан насны ангиллаар
{
  const b = Race.begin.bind(Race);
  Race.begin = function () {
    this.goal = Foal.age.goal; b();
    if (this.active) { Env.banner = `${Foal.age.name}ны уралдаан: ${this.goal} м · ${Foal.name}`; Env.bannerUntil = performance.now() / 1000 + 3; }
  };
}

// ===================== 2) Шагай орхих =====================
const SHAGAI_SIDES = {
  mori: { name: "Морь", p: 0.1, coins: 250 },
  temee: { name: "Тэмээ", p: 0.14, coins: 120 },
  honi: { name: "Хонь", p: 0.38, coins: 40 },
  yamaa: { name: "Ямаа", p: 0.38, coins: 40 },
};
function rollSide() { let r = Math.random(); for (const [k, v] of Object.entries(SHAGAI_SIDES)) { if ((r -= v.p) < 0) return k; } return "honi"; }
// Шагайн тал бүрийг ялгаатай хэлбэрээр зурна (c: пикселийн координат)
function drawShagai(c, side, w, h) {
  c.clearRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h / 2); const s = Math.min(w, h) / 1.1; c.scale(s, s);
  c.beginPath();
  c.moveTo(-0.42, 0.02); c.bezierCurveTo(-0.5, -0.22, -0.3, -0.36, -0.12, -0.3); c.bezierCurveTo(0, -0.38, 0.32, -0.36, 0.44, -0.16);
  c.bezierCurveTo(0.52, 0.04, 0.42, 0.3, 0.16, 0.32); c.bezierCurveTo(0.02, 0.34, -0.06, 0.28, -0.18, 0.32); c.bezierCurveTo(-0.4, 0.34, -0.48, 0.18, -0.42, 0.02); c.closePath();
  const g = c.createRadialGradient(-0.12, -0.14, 0.02, 0, 0, 0.6); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.55, "#ecd9b2"); g.addColorStop(1, "#ad8c5a");
  c.fillStyle = g; c.fill(); c.lineWidth = 0.025; c.strokeStyle = "#6e5434"; c.stroke();
  c.lineCap = "round";
  if (side === "mori") {         // морь: нарийн тэгш тал, дунд нь сүвээ
    c.beginPath(); c.moveTo(-0.3, 0); c.bezierCurveTo(-0.1, -0.1, 0.1, 0.1, 0.32, -0.02); c.lineWidth = 0.05; c.strokeStyle = "#8a6a3c"; c.stroke();
    c.beginPath(); c.ellipse(0.02, 0, 0.06, 0.05, 0, 0, Math.PI * 2); c.fillStyle = "#7a5a30"; c.fill();
  } else if (side === "temee") { // тэмээ: гүн муруй ховил
    c.beginPath(); c.moveTo(-0.3, -0.12); c.bezierCurveTo(-0.1, 0.18, 0.1, -0.2, 0.3, 0.12); c.lineWidth = 0.08; c.strokeStyle = "#7a5a30"; c.stroke();
  } else if (side === "honi") {  // хонь: товгор гөлгөр тал
    c.beginPath(); c.ellipse(0, -0.02, 0.24, 0.16, 0, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.55)"; c.fill();
    c.beginPath(); c.ellipse(-0.06, -0.08, 0.1, 0.04, -0.3, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
  } else {                       // ямаа: хонхор тал
    const hg = c.createRadialGradient(0, 0, 0.01, 0, 0, 0.22); hg.addColorStop(0, "#6e5130"); hg.addColorStop(1, "rgba(160,125,80,0)");
    c.beginPath(); c.ellipse(0, 0, 0.24, 0.16, 0, 0, Math.PI * 2); c.fillStyle = hg; c.fill();
  }
  c.restore();
}
const Shagai = {
  rolling: false, last: null,
  canThrow() { return Prog.st.shagaiDay !== Daily.today(); },
  render(sides) {
    const row = $("shagaiRow"); row.innerHTML = "";
    sides.forEach(sd => {
      const d = document.createElement("div"); d.className = "sh-one";
      const cv = document.createElement("canvas"); cv.width = 120; cv.height = 96; drawShagai(cv.getContext("2d"), sd, 120, 96);
      const n = document.createElement("div"); n.textContent = SHAGAI_SIDES[sd].name;
      d.append(cv, n); row.append(d);
    });
  },
  refresh() {
    const can = this.canThrow(), b = $("shagaiBtn");
    b.disabled = !can || this.rolling; b.textContent = can ? "Шагай орхих" : "Маргааш дахин орхино";
    if (!this.rolling) this.render(Prog.st.shagaiLast || ["honi", "yamaa", "temee", "mori"]);
    if (!this.rolling && !Prog.st.shagaiLast) $("shagaiRes").textContent = "";
  },
  throw() {
    if (!this.canThrow() || this.rolling) return;
    Sfx.ensure(); this.rolling = true; $("shagaiBtn").disabled = true; $("shagaiRes").textContent = "";
    const final = [rollSide(), rollSide(), rollSide(), rollSide()];
    $("shagaiRow").classList.add("rolling");
    let k = 0;
    const iv = setInterval(() => {
      this.render([0, 1, 2, 3].map(() => Object.keys(SHAGAI_SIDES)[(Math.random() * 4) | 0]));
      Sfx.tone(300 + Math.random() * 300, 200, 0.04, "triangle", 0.04);
      if (++k >= 12) { clearInterval(iv); $("shagaiRow").classList.remove("rolling"); this.finish(final); }
    }, 85);
  },
  finish(sides) {
    this.rolling = false; this.render(sides);
    let coins = sides.reduce((s, x) => s + SHAGAI_SIDES[x].coins, 0), extra = "";
    const kinds = new Set(sides);
    if (sides.every(x => x === "mori")) {
      coins += 5000; extra = "Дөрвөн морь! Их хишиг буулаа";
      const left = RELICS.filter(r => !Album.have.has(r.id));
      if (left.length) { const r = left[(Math.random() * left.length) | 0]; Album.add(r.id); extra += ` · Үнэт зүйл: ${r.name}`; }
      Prog.award("shagai4");
    } else if (kinds.size === 1) { coins += 1500; extra = `Дөрвөн ${SHAGAI_SIDES[sides[0]].name.toLowerCase()}! Бүгд нэг талаараа буулаа`; }
    else if (kinds.size === 4) {
      coins += 800; extra = "Дөрвөн мал бүрдлээ! Дараагийн тоглолтод нэмэлт амь";
      Shop.inv.life = (Shop.inv.life | 0) + 1; Shop.armed.life = true; Shop.savePerks();
    }
    Shop.addCoins(coins);
    Prog.st.shagaiDay = Daily.today(); Prog.st.shagaiLast = sides; Prog.save();
    if (typeof Account !== "undefined") Account.save(true);
    $("shagaiRes").innerHTML = `<b>+${coins.toLocaleString("en-US")} зоос</b>${extra ? " · " + extra : ""}`;
    Sfx.life(); this.refresh(); refreshMenu();
  },
};
$("shagaiBtn").onclick = () => Shagai.throw();
{ const o = Daily.open.bind(Daily); Daily.open = function () { o(); Shagai.refresh(); }; }

// ===================== 3) Гийнгоо =====================
const Giingoo = {
  DUR: 3.5, CD: 18, MULT: 1.18, left: 0, cd: 0,
  reset() { this.left = 0; this.cd = 0; this.ui(); },
  use() {
    if (Game.state !== "playing" || this.cd > 0) return;
    this.left = this.DUR; this.cd = this.CD; Sfx.ensure();
    this.voice();
    FX.pop("Гийнгоо!", CFG.PlayerX + 0.6, CFG.GroundY + Player.y + 3, "#ffe27a", 0.7);
    FX.burst(CFG.PlayerX, CFG.GroundY + Player.y + 1.6, 14, "#fff3b0", 5, 3, 0.12, 0.6);
    this.ui();
  },
  // Хүүхэд уяачийн «Гии-ингоо» дуудлага. music/giingoo.mp3 бичлэг байвал түүнийг, үгүй бол хүний хоолойг дуурайн нийлэгжүүлнэ.
  rec: undefined,
  voice() {
    const c = Sfx.ctx; if (!c || Sfx.muted) return;
    if (this.rec === undefined) {   // бичлэгийг нэг удаа шалгана
      this.rec = null;
      fetch("music/giingoo.mp3").then(r => r.ok ? r.arrayBuffer() : null).then(b => b && c.decodeAudioData(b)).then(buf => { if (buf) this.rec = buf; }).catch(() => {});
    }
    if (this.rec) { const s = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.9; s.buffer = this.rec; s.connect(g).connect(c.destination); s.start(); return; }
    this.synth(c);
  },
  // Формант нийлэгжүүлэлт: «гии» (өндөр, урт, чичиргээтэй) → «нгоо» (уруудах). Хүүхдийн хоолой ~600 Гц.
  synth(c) {
    const t = c.currentTime + 0.02, T = 2.6;
    const out = c.createGain(); out.gain.value = 0.0001; out.connect(c.destination);
    const src = c.createOscillator(); src.type = "sawtooth";
    // аялгуу: эхлэл → өсөж удаан барина → «нгоо» дээр уруудна
    const f = src.frequency;
    f.setValueAtTime(520, t); f.linearRampToValueAtTime(640, t + 0.18); f.setValueAtTime(640, t + 1.15);
    f.linearRampToValueAtTime(600, t + 1.35); f.setValueAtTime(600, t + 1.9); f.exponentialRampToValueAtTime(470, t + T);
    // чичиргээ (vibrato) 5.5 Гц, удаан нэмэгдэнэ
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.5;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(14, t + 0.7); lg.gain.setValueAtTime(14, t + 1.1); lg.gain.linearRampToValueAtTime(4, t + 1.3); lg.gain.linearRampToValueAtTime(16, t + 2.2);
    lfo.connect(lg).connect(f);
    // амьсгалын шуугиан
    const nb = c.createBuffer(1, c.sampleRate * T, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const noise = c.createBufferSource(), ng = c.createGain(); noise.buffer = nb; ng.gain.value = 0.05;
    // формантууд: «и» (350/2900/3600) → «н» (280/1700) → «о» (520/880/2700)
    const F = [[350, 280, 520], [2900, 1700, 880], [3600, 2600, 2700]], G = [1, 0.45, 0.3];
    const mix = c.createGain(); mix.gain.value = 1;
    F.forEach((fr, k) => {
      const bp = c.createBiquadFilter(), g = c.createGain(); bp.type = "bandpass"; bp.Q.value = k ? 9 : 6; g.gain.value = G[k] * 3.2;
      bp.frequency.setValueAtTime(fr[0], t); bp.frequency.setValueAtTime(fr[0], t + 1.12);
      bp.frequency.linearRampToValueAtTime(fr[1], t + 1.22); bp.frequency.setValueAtTime(fr[1], t + 1.3);
      bp.frequency.linearRampToValueAtTime(fr[2], t + 1.45);
      src.connect(bp); noise.connect(ng).connect(bp); bp.connect(g).connect(mix);
    });
    mix.connect(out);
    // дууны хүч: «г» зөөлөн эхлэл, «н» дээр бага зэрэг суларч, төгсгөлд бүдгэрнэ
    const v = out.gain;
    v.setValueAtTime(0.0001, t); v.exponentialRampToValueAtTime(0.16, t + 0.08); v.setValueAtTime(0.16, t + 1.1);
    v.linearRampToValueAtTime(0.09, t + 1.25); v.linearRampToValueAtTime(0.17, t + 1.45); v.setValueAtTime(0.17, t + 2.0);
    v.exponentialRampToValueAtTime(0.0001, t + T);
    for (const n of [src, lfo, noise]) { n.start(t); n.stop(t + T + 0.05); }
  },
  tick(dt) { if (this.left > 0) this.left -= dt; if (this.cd > 0) { this.cd -= dt; this.ui(); } },
  ui() {
    const b = $("giingooBtn"); if (!b) return;
    b.disabled = this.cd > 0; b.textContent = this.cd > 0 ? `📣 ${Math.ceil(this.cd)}` : "📣 Гийнгоо";
    b.classList.toggle("on", this.left > 0);
  },
};
{
  const d = Object.getOwnPropertyDescriptor(Game, "worldSpeed").get;
  Object.defineProperty(Game, "worldSpeed", { configurable: true, get() { return d.call(this) * (Giingoo.left > 0 ? Giingoo.MULT : 1); } });
}
$("giingooBtn").onclick = (e) => { e.stopPropagation(); Giingoo.use(); };
window.addEventListener("keydown", e => { if (e.code === "KeyG" && !e.repeat) Giingoo.use(); });

// ===================== 4) Сүүдэр уралдаан =====================
const Ghost = {
  DT: 0.5, trace: [], tAcc: 0, src: null, passedShown: false,
  on: store.get("morin_ghost", "1") === "1",
  enc(tr) { let p = 0; return Math.round(this.DT * 1000) + "~" + tr.map(v => { const d = Math.max(0, v - p); p = v; return d.toString(36); }).join("."); },
  dec(s) {
    try { const [dt, body] = String(s).split("~"); let p = 0; const tr = body.split(".").map(x => (p += parseInt(x, 36) || 0)); return { dt: (parseInt(dt, 10) || 500) / 1000, tr }; }
    catch (e) { return null; }
  },
  best() { try { return JSON.parse(store.get("morin_ghost_best", "null")); } catch (e) { return null; } },
  pick() {
    if (Share.vs && Share.vs.g) { const g = this.dec(Share.vs.g); if (g && g.tr.length > 2) return { ...g, name: Share.vs.name, horse: HORSES.find(h => h.id === Share.vs.h) || HORSES[1], rider: RIDERS.find(r => r.id === Share.vs.r) || RIDERS[0], friend: true }; }
    if (!this.on) return null;
    const b = this.best(); if (b && b.tr && b.tr.length > 2) return { dt: b.dt, tr: b.tr, name: "Миний рекорд", horse: Shop.horse, rider: Shop.rider };
    return null;
  },
  begin() { this.trace = [0]; this.tAcc = 0; this.src = this.pick(); this.passedShown = false; $("overGhost").textContent = ""; },
  dist(t) {
    const s = this.src; if (!s) return null;
    const i = t / s.dt, k = Math.floor(i);
    if (k >= s.tr.length - 1) return { d: s.tr[s.tr.length - 1], done: true };
    return { d: s.tr[k] + (s.tr[k + 1] - s.tr[k]) * (i - k), done: false };
  },
  tick(dt) {
    this.tAcc += dt;
    while (this.tAcc >= this.DT) { this.tAcc -= this.DT; if (this.trace.length < 1200) this.trace.push(Math.round(Score.distance)); }
    const g = this.dist(Game.runTime);
    if (g && !this.passedShown && Score.distance > g.d + 5 && (g.done || Game.runTime > 3)) {
      this.passedShown = true;
      Env.banner = `👻 Сүүдэр морийг (${this.src.name}) гүйцэж түрүүллээ!`; Env.bannerUntil = performance.now() / 1000 + 2.2; Sfx.near();
      Prog.award("ghost");
    }
  },
  end() {
    this.trace.push(Math.round(Score.distance));
    if (Score.newHigh) store.set("morin_ghost_best", JSON.stringify({ dt: this.DT, tr: this.trace }));
    const s = this.src;
    if (s) { const fin = s.tr[s.tr.length - 1], diff = Math.round(Score.distance - fin); $("overGhost").textContent = `👻 Сүүдэр (${s.name}): ` + (diff >= 0 ? `та ${diff} м илүү давхилаа` : `${-diff} м дутуу`); }
  },
  draw(t) {
    const g = this.dist(Game.runTime); if (!g) return;
    const x = CFG.PlayerX + (g.d - Score.distance) * 0.35;   // зайн зөрүүг дэлгэцэнд багтаахаар шахна
    if (x < camX - halfW - 3 || x > camX + halfW + 3) return;
    const by = CFG.GroundY;
    ctx.save(); ctx.globalAlpha = 0.38; ctx.translate(sx(x), sy(by)); ctx.scale(unit, -unit);
    ctx.filter = "saturate(0.3) brightness(1.4)";
    try { drawFigure(ctx, this.src.horse, this.src.rider, g.done ? 2.2 : t * 22 + 1.3, t, { wind: 0.8, lean: 0 }); } catch (e) {}
    ctx.restore();
    ctx.font = `700 ${Math.round(unit * 0.26)}px system-ui, sans-serif`; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(220,235,255,.85)"; ctx.fillText("👻 " + this.src.name, sx(x), sy(by + 2.9));
  },
  hud() {
    const g = this.dist(Game.runTime); if (!g) return;
    const diff = Math.round(Score.distance - g.d);
    Hud.left(`👻 ${this.src.name}: ${diff >= 0 ? "+" + diff : diff} м`, diff >= 0 ? "#9fe8b8" : "#c9dcff");
  },
  syncBtn() { const b = $("ghostBtn"); if (b) b.textContent = "Сүүдэр: " + (this.on ? "Асаалттай" : "Унтраалттай"); },
};
$("ghostBtn").onclick = () => { Ghost.on = !Ghost.on; store.set("morin_ghost", Ghost.on ? "1" : "0"); Ghost.syncBtn(); };
// Найзын холбоосноос сүүдрийг уншина
try { const q = new URLSearchParams(location.search); if (Share.vs && q.get("g")) { Share.vs.g = q.get("g"); Share.vs.h = q.get("h"); Share.vs.r = q.get("r"); } } catch (e) {}
// «Найзаа сорих» холбоост сүүлийн давхилтын сүүдрийг хавсаргана
Share.send = async function () {
  const nick = Account.profile && Account.profile.nickname || "Би";
  const base = location.href.split("?")[0].split("#")[0];
  const g = Ghost.trace.length > 2 ? `&g=${encodeURIComponent(Ghost.enc(Ghost.trace))}&h=${Shop.horseId}&r=${Shop.riderId}` : "";
  const url = `${base}?vs=${Score.score}&n=${encodeURIComponent(nick)}&m=${Shop.mapId}${g}`;
  const msg = `«Морин давхиа»-д ${Shop.map.name} газарт ${Score.score} оноо авлаа! Миний сүүдэртэй уралдаж үзээрэй: ${url}`;
  try { if (navigator.share) { await navigator.share({ title: "Морин давхиа", text: msg }); return; } } catch (e) {}
  try { await navigator.clipboard.writeText(msg); $("shareNote").textContent = "Урилга хуулагдлаа, найздаа илгээгээрэй."; }
  catch (e) { $("shareNote").textContent = msg; }
};

// ===================== 5) Түрүү морины магтаал =====================
// Уламжлалт магтаалын хэв маягаар зохиосон мөрүүд (жинхэнэ магтаалаас хуулаагүй)
const MAG = {
  open: [
    "{map}-ийн өргөн талыг",
    "Хүлэг олны дундаас",
    "Хурдан морины эрхэм",
  ],
  a: [
    "Салхи мэт давхисан {coat} зүстэй {name} минь",
    "Сэрвээгээ дэрвүүлэн гарсан {coat} {name} минь",
    "Шуурга мэт хийсэн {coat} хүлэг {name} минь",
  ],
  b: [
    "Дөрвөн туурай нь газар үл хүрэх мэт",
    "Дэл сүүл нь далбаа мэт намирсан",
    "Тоос шороог ард нь мананцар болгосон",
  ],
  win: [
    "Түмний эх болж түмэн олныг баясгав",
    "Түрүүлж ирээд тэнгэрийн хишгийг хүртэв",
  ],
  airag: [
    "Айргийн {place}-д орж айраг сүүгээр шүршүүлэв",
    "Айрагдаж ирээд ард олны алга ташилтыг хүртэв",
  ],
  close: [
    "{age} насандаа алдраа дуурсгасан хүлэг минь",
    "Уяач эзнийхээ нэрийг өргөсөн хүлэг минь",
  ],
};
const Magtaal = {
  text: "", title: "",
  pick(a) { return a[(Math.random() * a.length) | 0]; },
  make(place) {
    const f = s => s.replace("{map}", Shop.map.name).replace("{coat}", Shop.horse.name).replace("{name}", Foal.name).replace("{place}", place).replace("{age}", Foal.age.name);
    const lines = [this.pick(MAG.open), this.pick(MAG.a), this.pick(MAG.b), place === 1 ? this.pick(MAG.win) : this.pick(MAG.airag), this.pick(MAG.close)].map(f);
    this.title = place === 1 ? `🥇 Түмний эх — ${Foal.name}` : `🏅 Айргийн ${place} — ${Foal.name}`;
    this.text = lines.join("\n");
  },
  show() {
    const r = Race.result, box = $("magtaal");
    if (!r || !r.place || r.place > 5) { box.style.display = "none"; return; }
    this.make(r.place);
    $("magTitle").textContent = this.title; $("magText").textContent = this.text; $("magNote").textContent = "";
    box.style.display = "";
  },
  async share() {
    const msg = `${this.title}\n\n${this.text}\n\n— «Морин давхиа» тоглоом`;
    try { if (navigator.share) { await navigator.share({ title: this.title, text: msg }); return; } } catch (e) {}
    try { await navigator.clipboard.writeText(msg); $("magNote").textContent = "Магтаал хуулагдлаа."; } catch (e) { $("magNote").textContent = "Хуулж чадсангүй."; }
  },
  image() {
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350; const c = cv.getContext("2d");
    const g = c.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, "#1c2a50"); g.addColorStop(1, "#0d1426"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
    c.strokeStyle = "#c99a2a"; c.lineWidth = 10; c.strokeRect(40, 40, 1000, 1270);
    if (typeof RL !== "undefined") { RL.hee(c, 90, 990, 95, 28, "#e8c24a"); RL.hee(c, 90, 990, 1255, 28, "#e8c24a"); }
    c.textAlign = "center"; c.fillStyle = "#ffd35c"; c.font = "800 62px system-ui, sans-serif"; c.fillText(this.title, 540, 200);
    const bg = c.createRadialGradient(540, 470, 20, 540, 470, 300); bg.addColorStop(0, "rgba(255,230,150,.35)"); bg.addColorStop(1, "rgba(255,230,150,0)"); c.fillStyle = bg; c.fillRect(0, 200, 1080, 520);
    const cx = typeof FigSprite !== "undefined" && FigSprite.ready ? (FIG_X0 + FIG_X1) / 2 : 0.05;
    c.save(); c.translate(540 - cx * 230, 690); c.scale(230, -230); try { drawFigure(c, Shop.horse, Shop.rider, 0.6, 0); } catch (e) {} c.restore();
    c.fillStyle = "#f4ead2"; c.font = "600 44px system-ui, sans-serif";
    this.text.split("\n").forEach((l, i) => c.fillText(l, 540, 800 + i * 76, 940));
    c.fillStyle = "#9fb0cc"; c.font = "500 32px system-ui, sans-serif"; c.fillText(`«Морин давхиа» · ${Shop.map.name} · ${new Date().toLocaleDateString("mn-MN")}`, 540, 1200);
    cv.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "magtaal.png", { type: "image/png" });
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: this.title }); return; } } catch (e) {}
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "magtaal.png"; document.body.append(a); a.click(); a.remove();
      $("magNote").textContent = "Зураг татагдлаа.";
    }, "image/png");
  },
};
$("magShare").onclick = () => Magtaal.share();
$("magImg").onclick = () => Magtaal.image();

// ===================== 6) Цагаан сарын ул боов =====================
const Boov = {
  GOAL: 30, item: null, next: 200,
  get active() { const e = Season.now(); return (e && e.id === "tsagaan") || /[?&]tsagaan=1/.test(location.search); },
  get key() { return String(new Date().getFullYear()); },
  get count() { return ((Prog.st.boov || {})[this.key]) | 0; },
  add() {
    const b = Prog.st.boov || (Prog.st.boov = {}); b[this.key] = this.count + 1; Prog.save();
    if (this.count === this.GOAL) { Coats.add("z_suun"); Prog.award("tsagaan"); Prog.toast("🥮 30 ул боов! «Сүүн цагаан» зүс авлаа"); }
  },
  begin() { this.item = null; this.next = 150 + Math.random() * 120; },
  tick(dt, speed, t) {
    if (!this.active) return;
    if (!this.item && Score.distance >= this.next) { this.item = { x: camX + halfW + 2, y: CFG.GroundY + 1.6 + Math.random() * 1.4 }; this.next = Score.distance + 180 + Math.random() * 160; }
    const it = this.item; if (!it) return;
    it.x -= speed * dt;
    const py = CFG.GroundY + Player.y + 1.0;
    if (Math.abs(it.x - CFG.PlayerX) < 0.9 && Math.abs(py - it.y) < 1.3) {
      this.add(); Score.coins += 30; this.item = null; Sfx.coin();
      FX.pop(`Ул боов ${Math.min(this.count, this.GOAL)}/${this.GOAL}`, CFG.PlayerX + 0.6, py + 1.6, "#fff3d6", 0.5);
      FX.burst(CFG.PlayerX, py, 14, "#fff3d6", 5, 3, 0.12, 0.6);
    } else if (it.x < camX - halfW - 3) this.item = null;
  },
  draw(t) {
    const it = this.item; if (!it) return;
    const y = it.y + Math.sin(t * 3) * 0.1;
    ellipse(it.x, y + 0.3, 0.9, 0.7, "#fff6d0", 0.25);
    ctx.save(); ctx.translate(sx(it.x), sy(y)); ctx.scale(unit * 0.8, -unit * 0.8); drawBoov(ctx); ctx.restore();
  },
};
// Ул боов: тавагтай, давхарласан боов, дээр нь чихэр, ааруул
function drawBoov(c) {
  c.beginPath(); c.ellipse(0, 0, 0.55, 0.1, 0, 0, Math.PI * 2); c.fillStyle = "#e8eef6"; c.fill(); c.lineWidth = 0.02; c.strokeStyle = "#5a7fb0"; c.stroke();
  for (let k = 0; k < 5; k++) {
    const y = 0.08 + k * 0.1, w = 0.42 - (k % 2) * 0.03;
    c.beginPath(); c.roundRect ? c.roundRect(-w, y, w * 2, 0.085, 0.03) : c.rect(-w, y, w * 2, 0.085);
    const g = c.createLinearGradient(0, y, 0, y + 0.085); g.addColorStop(0, "#f3d79a"); g.addColorStop(1, "#c48a40"); c.fillStyle = g; c.fill();
    c.lineWidth = 0.012; c.strokeStyle = "#8a5a22"; c.stroke();
    for (let j = -2; j <= 2; j++) { c.beginPath(); c.arc(j * w * 0.38, y + 0.043, 0.012, 0, Math.PI * 2); c.fillStyle = "#8a5a22"; c.fill(); }
  }
  const top = 0.6;
  [["#ffffff", -0.16], ["#f5e6b8", 0], ["#ffffff", 0.16]].forEach(([col, x]) => { c.beginPath(); c.ellipse(x, top + 0.05, 0.08, 0.05, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.strokeStyle = "#c9b48a"; c.lineWidth = 0.01; c.stroke(); });
  [["#e0402c", -0.08], ["#2f9e74", 0.08], ["#f2c64a", 0]].forEach(([col, x], i) => { c.beginPath(); c.arc(x, top + 0.12 + (i === 2 ? 0.05 : 0), 0.035, 0, Math.PI * 2); c.fillStyle = col; c.fill(); });
}

// ===================== Холбох =====================
{
  const b = Extras.beginRun.bind(Extras);
  Extras.beginRun = function () { b(); Giingoo.reset(); Ghost.begin(); Boov.begin(); };
  const tk = Extras.tick.bind(Extras);
  Extras.tick = function (dt, speed, t) { tk(dt, speed, t); Giingoo.tick(dt); Ghost.tick(dt); Boov.tick(dt, speed, t); };
  const dw = Extras.drawWorld.bind(Extras);
  Extras.drawWorld = function (t) {
    if (Game.state === "playing" || Game.state === "paused") Ghost.draw(t);
    dw(t); Boov.draw(t);
    // Наадмын уралдаанд өөрийн хүлгийн нэр
    if (Race.active && (Game.state === "playing" || Game.state === "paused")) {
      ctx.font = `800 ${Math.round(unit * 0.3)}px system-ui, sans-serif`; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillText(Foal.name, sx(CFG.PlayerX) + 1, sy(CFG.GroundY + Player.y + 3.05) + 1);
      ctx.fillStyle = "#ffe27a"; ctx.fillText(Foal.name, sx(CFG.PlayerX), sy(CFG.GroundY + Player.y + 3.05));
    }
  };
  const dh = Extras.drawHud.bind(Extras);
  Extras.drawHud = function (t) {
    dh(t); Ghost.hud();
    if (Giingoo.left > 0) Hud.center("📣 ГИЙНГОО!");
    if (Boov.active) Hud.right(`🥮 ${Math.min(Boov.count, Boov.GOAL)}/${Boov.GOAL}`, "#fff3d6");
  };
  const e = Game.endRun.bind(Game);
  Game.endRun = function () { e(); Ghost.end(); Magtaal.show(); };
  const ss = Game.setState.bind(Game);
  Game.setState = function (s) { ss(s); const b = $("giingooBtn"); if (b) b.style.display = s === "playing" ? "block" : "none"; if (s !== "over") $("magtaal").style.display = "none"; };
  const rm = refreshMenu;
  refreshMenu = function () {
    rm();
    const fb = $("foalBtn"); if (fb) fb.textContent = `🐴 ${Foal.name} · ${Foal.age.name}`;
    const db = $("dailyBtn"); if (db && Shagai.canThrow()) db.textContent += " 🎲";
    Ghost.syncBtn();
  };
}
$("giingooBtn").style.display = "none";
refreshMenu();
