// js/fx.js — Эффект: бөөмс, хөвөх текст, дэлгэц сэгсрэх
"use strict";

// =====================================================================
// Эффект: бөөмс, хөвөх текст, дэлгэц сэгсрэх
// =====================================================================
// Нүдэнд ээлтэй горим (анхдагчаар асаалттай): дэлгэцийн өнгө дулаан, зөөлөн (цэнхэр гэрэл бага),
// мөргөлдөхөд гэрэлтэх, улайх эффект сул, сэгсрэлт сул, 20 мин тутам амрах сануулга.
// Системд «хөдөлгөөн багасгах» асаалттай бол сэгсрэлт бүр мөсөн унтарна.
const Eye = {
  on: store.get("morin_eye", "1") !== "0",
  rm: (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })(),
  playT: 0, REMIND: 20 * 60,
  get shakeK() { return this.rm ? 0 : this.on ? 0.35 : 1; },
  toggle() {
    this.on = !this.on; store.set("morin_eye", this.on ? "1" : "0"); this.apply();
    Prog.toast(this.on ? "👁 Нүдэнд ээлтэй горим асав: өнгө зөөлөрч, гэрэлтэлт, сэгсрэлт багасна" : "👁 Нүдэнд ээлтэй горим унтарлаа");
  },
  apply() { document.body.classList.toggle("eye", this.on); },
  tick(dt) { this.playT += dt; },
  afterRun() {
    if (!this.on || this.playT < this.REMIND) return;
    this.playT = 0;
    Prog.toast("👀 20 минут тогллоо. 20 секунд 6 м-ээс цааш зүйл харж нүдээ амраагаарай");
  },
};

Eye.apply();

const FX = {
  parts: [], pops: [], shake: 0,
  burst(x, y, n, color, spread = 4, up = 3, size = 0.12, life = 0.6) {
    for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * spread, vy: Math.random() * up,
      life, max: life, color, size: size * (0.6 + Math.random() * 0.8) });
  },
  pop(text, x, y, color = "#fff", size = 0.5) { this.pops.push({ text, x, y, color, size, life: 0.9, max: 0.9 }); },
  kick(a) { this.shake = Math.max(this.shake, a); },
  clear() { this.parts.length = 0; this.pops.length = 0; this.shake = 0; },
  tick(dt, worldMove) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.life -= dt;
      if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      p.vy -= 12 * dt; p.x += (p.vx - worldMove) * dt; p.y += p.vy * dt;
      if (p.y < CFG.GroundY) { p.y = CFG.GroundY; p.vy *= -0.3; p.vx *= 0.6; }
    }
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i]; p.life -= dt; p.y += 1.4 * dt;
      if (p.life <= 0) this.pops.splice(i, 1);
    }
    this.shake = Math.max(0, this.shake - dt * 1.8);
  },
  draw() {
    for (const p of this.parts) ellipse(p.x, p.y, p.size, p.size, p.color, Math.min(1, p.life / p.max * 1.5));
    for (const p of this.pops) {
      const a = Math.min(1, p.life / p.max * 2), px = p.size * unit;
      ctx.globalAlpha = a; ctx.font = `800 ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineJoin = "round"; ctx.lineWidth = Math.max(3, px * 0.2); ctx.strokeStyle = "rgba(30,16,4,.9)";   // тод харагдах хар хүрээ
      ctx.strokeText(p.text, sx(p.x), sy(p.y));
      ctx.fillStyle = p.color; ctx.fillText(p.text, sx(p.x), sy(p.y));
      ctx.globalAlpha = 1;
    }
  }
};
