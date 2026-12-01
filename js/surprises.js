// js/surprises.js — Гэнэтийн үйл явдлууд (тоглолтын дундуур санамсаргүй гарна)
"use strict";

// =====================================================================
// 20–35 секунд тутамд нэг гэнэтийн үйл явдал хэдэн секунд үргэлжилнэ.
// Тоглоомыг нэг хэвийн байхаас сэргийлж, тоглогчийн анхаарлыг сэргээнэ.
// =====================================================================
const SURPRISES = [
  { id: "goldrain", name: "Алтан бороо!", sub: "Тэнгэрээс зоос орж байна", dur: 7, color: "#ffd35c" },
  { id: "stampede", name: "Зэрлэг адуу!", sub: "Сүрэг давхиж ирлээ. Хэмнэлээрээ үсэр!", dur: 6, color: "#ff9a5c" },
  { id: "rush", name: "Хурдны бүс!", sub: "Хурд нэмэгдэж, оноо ×2", dur: 8, color: "#7dd3ff" },
  { id: "night", name: "Шөнө боллоо!", sub: "Харанхуйд болгоомжтой", dur: 9, color: "#b9a7ff" },
  { id: "chest", name: "Эрдэнэсийн авдар!", sub: "Давхар үсэрч авдрыг аваарай", dur: 6, color: "#ffcf6b" },
  { id: "rainbow", name: "Солонго!", sub: "Комбо хоёр дахин хурдан өснө", dur: 10, color: "#ff7ad9" }
];

// Хотын зам дээр адууны сүрэг байх нь буруу тул тэнд "сүрэг"-ийн оронд мотоциклын цуваа гарна
const CITY_STAMPEDE = { id: "stampede", name: "Мото цуваа!", sub: "Мотоциклууд дараалан хурдалж ирлээ. Хэмнэлээрээ үсэр!", dur: 6, color: "#ff9a5c", type: "moto" };

const Surprise = {
  active: null, left: 0, next: 18, step: 0, stars: [],
  reset() { this.active = null; this.left = 0; this.next = 16 + Math.random() * 8; this.step = 0; },
  get speedMult() { return this.active && this.active.id === "rush" ? 1.35 : 1; },
  get comboStep() { return this.active && this.active.id === "rainbow" ? 2 : 1; },
  start(ev, t) {
    if (ev.id === "stampede" && Shop.map.city) ev = CITY_STAMPEDE;
    this.active = ev; this.left = ev.dur; this.step = 0;
    Env.banner = ev.name; Env.bannerUntil = t + 2.2; this.subUntil = t + 3;
    Sfx.boost(); FX.kick(0.12);
    if (ev.id === "stampede") Spawner.timer = Math.max(Spawner.timer, 0.8); // энгийн саадыг түр завсарлуулна
    if (ev.id === "chest") Spawner.addItem("chest", Spawner.spawnX() + 3, 3.4);
  },
  end() {
    if (this.active && this.active.id === "stampede") Spawner.timer = 1.2;
    this.active = null; this.next = 20 + Math.random() * 15;
  },
  tick(dt, t, speed) {
    if (!this.active) {
      this.next -= dt;
      if (this.next <= 0) this.start(SURPRISES[Math.floor(Math.random() * SURPRISES.length)], t);
      return;
    }
    const ev = this.active;
    this.left -= dt; this.step -= dt;
    if (ev.id === "goldrain" && this.step <= 0) {
      this.step = 0.18;
      const x = CFG.PlayerX + 2 + Math.random() * (halfW + camX - CFG.PlayerX + 2);
      Spawner.addItem("coin", x, 6, -3 - Math.random() * 2);
    }
    if (ev.id === "stampede") {
      Spawner.timer = Math.max(Spawner.timer, 0.5);
      if (this.step <= 0) { this.step = 0.9 + Math.random() * 0.2; Spawner.spawnType(ev.type || "horse"); }
    }
    if (ev.id === "rush") Score.bonus += speed * dt; // зай давхар тоологдоно
    if (this.left <= 0) this.end();
  },
  // Шөнийн харанхуй ба солонго — дэлгэц дээр зурна
  drawSky(t) {
    if (!this.active) return;
    if (this.active.id === "rainbow") {
      const cols = ["#ff5a5a", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#9775fa"];
      cols.forEach((c, i) => {
        ctx.strokeStyle = c; ctx.globalAlpha = 0.55; ctx.lineWidth = unit * 0.22;
        ctx.beginPath(); ctx.arc(sx(camX + 2), sy(CFG.GroundY), unit * (7.5 - i * 0.22), Math.PI, 2 * Math.PI); ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
  },
  drawOverlay() {
    if (!this.active || this.active.id !== "night") return;
    const fade = Math.min(1, (this.active.dur - this.left) * 1.5, this.left * 1.5);
    const px = sx(CFG.PlayerX + 2), py = sy(CFG.GroundY + 1);
    const g = ctx.createRadialGradient(px, py, unit * 1.5, px, py, unit * 7);
    g.addColorStop(0, "rgba(5,8,25,0)");
    g.addColorStop(1, `rgba(5,8,25,${0.93 * fade})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
};
