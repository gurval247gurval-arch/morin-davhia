// js/newyear.js — Шинэ жилийн уур амьсгал: чимэглэсэн гацуур, Өвлийн өвгөн, Цасан охин,
// цасан хүн, мөсөн баримал, салют, гэрлэн чимэглэл, бүх газарт зөөлөн цас
"use strict";

const NewYear = {
  on: true, fw: [], sparks: [], flakes: [], nextFw: 0, year: 2027,
  init() {
    const d = new Date(), m = d.getMonth();
    this.year = m === 0 ? d.getFullYear() : d.getFullYear() + 1;
    let saved = null; try { saved = localStorage.getItem("md_ny"); } catch (e) {}
    // 12-р сар болон 1-р сарын 20 хүртэл автоматаар асна; тоглогч цэснээс унтрааж болно
    this.on = saved === null ? (m === 11 || (m === 0 && d.getDate() <= 20)) : saved === "1";
    this.flakes = []; for (let i = 0; i < 70; i++) this.flakes.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), ph: Math.random() * 6 });
    this.syncMenu();
  },
  toggle() {
    this.on = !this.on; try { localStorage.setItem("md_ny", this.on ? "1" : "0"); } catch (e) {}
    this.syncMenu(); if (typeof Env !== "undefined") Env.reset();
  },
  syncMenu() {
    const b = document.getElementById("nyBtn"), g = document.getElementById("nyGreet");
    if (b) b.textContent = "Шинэ жил: " + (this.on ? "Асаалттай" : "Унтраалттай");
    if (g) { g.style.display = this.on ? "" : "none"; g.textContent = `✦ Шинэ оны мэнд хүргэе! ${this.year} ✦`; }
    document.body.classList.toggle("festive", this.on);
  },
  // Газар бүрийн арын дэвсгэрт шинэ жилийн чимэглэл холино
  // Өвлийн өвгөн, цасан хүн, гацуур зөвхөн цастай газар (өвөл) болон хотуудад
  showsOn(m) { return !!m && (m.city || m.season === "winter" || m.id === "winter"); },
  props(m) {
    const p = m.props || [];
    if (!this.on || !p.length || !this.showsOn(m)) return p;
    if (m.id === "ub") return ["govPalace", "sukhbaatar", "nyTreeBig", "tengis", "dramaTheatre", "santa", "ikhDelguur", "zaisan", "tank", "templeMuseum", "iceSculpt"];
    if (m.city) return [p[0], "nyTreeBig", p[1], "santa", p[2], p[3] || p[0]];
    return ["nyTree", p[1] || p[0], p[2] || p[0], "santa", p[4] || p[0], "snowman"];
  },
  tick(dt, t) {
    if (!this.on) return;
    for (const f of this.flakes) { f.y += dt * 0.05 * (0.6 + f.s * 0.5); f.x += Math.sin(t + f.ph) * dt * 0.01 - dt * 0.01; if (f.y > 1) { f.y = 0; f.x = Math.random(); } if (f.x < 0) f.x += 1; }
    // салют
    this.nextFw -= dt;
    if (this.nextFw <= 0) {
      this.nextFw = 0.5 + Math.random() * 1.1;
      this.fw.push({ x: 0.15 + Math.random() * 0.8, y: 1.0, ty: 0.1 + Math.random() * 0.28, v: 0.75 + Math.random() * 0.3, hue: [0, 45, 120, 200, 280, 330][(Math.random() * 6) | 0] });
    }
    for (const r of this.fw) {
      r.y -= r.v * dt;
      if (r.y <= r.ty) {
        r.dead = true; const n = 46, big = 0.18 + Math.random() * 0.12;
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, sp = big * (0.7 + Math.random() * 0.3); this.sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp * 0.62, vy: Math.sin(a) * sp, life: 1.3 + Math.random() * 0.5, age: 0, hue: r.hue + (Math.random() - 0.5) * 30 }); }
      }
    }
    this.fw = this.fw.filter(r => !r.dead);
    for (const s of this.sparks) { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.09 * dt; s.vx *= 0.985; s.vy *= 0.985; }
    this.sparks = this.sparks.filter(s => s.age < s.life);
  },
  // Тэнгэрт: Env.drawBack-ийн од зурсны дараа, уулын өмнө
  drawSky(t) {
    if (!this.on || !this.showsOn(Shop.map)) return;
    const night = typeof Env !== "undefined" ? Env.night : 0, k = 0.35 + 0.65 * night;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const r of this.fw) { ctx.globalAlpha = 0.8 * k; ctx.fillStyle = `hsl(${r.hue},90%,75%)`; ctx.beginPath(); ctx.arc(r.x * W, r.y * H, 2, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(r.x * W - 0.7, r.y * H, 1.4, 14); }
    for (const s of this.sparks) {
      const a = 1 - s.age / s.life, x = s.x * W, y = s.y * H;
      ctx.globalAlpha = a * k; ctx.fillStyle = `hsl(${s.hue},95%,${60 + 25 * a}%)`;
      ctx.beginPath(); ctx.arc(x, y, 1.6 + 2.2 * a, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a * k * 0.35; ctx.beginPath(); ctx.arc(x, y, 7 * a + 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },
  // Урд талд: цас (цастай газраас бусад), дээд талын гэрлэн чимэглэл
  drawFront(t) {
    if (!this.on) return;
    if (Shop.map.city) {   // шинэ жилийн цас зөвхөн хотод; зун, хавар, намар, говьд цас орохгүй
      ctx.fillStyle = "#ffffff";
      for (const f of this.flakes) { ctx.globalAlpha = 0.55 + 0.35 * f.s / 1.5; ctx.beginPath(); ctx.arc(f.x * W, f.y * H, 1 + f.s * 1.4, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (this.showsOn(Shop.map)) this.drawGarland(t);
  },
  drawGarland(t) {
    const night = typeof Env !== "undefined" ? Env.night : 0, seg = Math.max(160, W / 6), sag = Math.min(22, H * 0.035);
    const cols = ["#ff4d4d", "#ffd84a", "#4ad1ff", "#7dff7a", "#ff7ad9"];
    ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(30,40,30,.75)";
    let bi = 0;
    for (let x0 = -seg * 0.3; x0 < W; x0 += seg) {
      const x1 = x0 + seg, y0 = -2, cy = sag * 2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, cy, x1, y0); ctx.stroke();
      for (let i = 1; i < 8; i++, bi++) {
        const u = i / 8, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * (x0 + x1) / 2 + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y0;
        const on = 0.55 + 0.45 * Math.sin(t * 3 + bi * 1.7), col = cols[bi % cols.length];
        if (night > 0.05 || on > 0.8) { ctx.globalAlpha = (0.15 + 0.35 * night) * on; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y + 5, 9, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = 0.6 + 0.4 * on; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y + 5, 3.2, 4.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = "#3a3a3a"; ctx.fillRect(x - 1.6, y - 0.5, 3.2, 2.5);
      }
    }
    ctx.restore();
  },
};

// ---------- Чимэглэлүүд (prop) ----------
function star5(c, x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill();
}
function giftBox(c, x, w, h, col, rib) {
  form(c, [[x - w / 2, 0], [x - w / 2, h], [x + w / 2, h], [x + w / 2, 0]], col, { line: 0.005 });
  c.fillStyle = rib; c.fillRect(x - w * 0.08, 0, w * 0.16, h); c.fillRect(x - w / 2, h * 0.45, w, h * 0.14);
  oval(c, x - w * 0.14, h + 0.03, w * 0.14, w * 0.08, rib, -0.4); oval(c, x + w * 0.14, h + 0.03, w * 0.14, w * 0.08, rib, 0.4);
}
// Чимэглэсэн шинэ жилийн гацуур
function drawNYTree(c, t, big) {
  stroke(c, [[0, 0], [0, 0.4]], 0.14, "#4a3020", false);
  const tiers = [[0.3, 0.9], [0.8, 0.72], [1.25, 0.55], [1.65, 0.4], [2.0, 0.26]];
  for (const [i, [y, w]] of tiers.entries()) {
    const T = [[-w, y], [-w * 0.3, y + 0.38], [0, y + 0.66], [w * 0.3, y + 0.38], [w, y]];
    form(c, T, "#2c6a3e", { kt: 1.25, kb: 0.55, line: 0 });
    inside(c, T, () => hairs(c, -w, y, w, y + 0.55, 34, i * 7, 0.1, -1.57, 0.9, 0.012, "#1a4426", 0.6));
    // гирлянд: муруй шугам дагуу асаж унтардаг гэрэл
    const gy = y + 0.12;
    c.beginPath(); c.moveTo(-w * 0.85, gy); c.quadraticCurveTo(0, gy - 0.12, w * 0.85, gy + 0.08); c.lineWidth = 0.012; c.strokeStyle = "#d8b24a"; c.stroke();
    for (let k = 0; k < 6; k++) {
      const u = k / 5, x = -w * 0.8 + u * w * 1.6, yy = gy - 0.06 + u * 0.07 - Math.sin(u * Math.PI) * 0.04;
      const on = 0.5 + 0.5 * Math.sin((t || 0) * 4 + i * 2 + k * 1.3);
      oval(c, x, yy, 0.05, 0.05, `rgba(255,230,150,${0.25 * on})`); oval(c, x, yy, 0.022, 0.022, ["#ff5a4a", "#ffd84a", "#5ad1ff", "#9aff7a"][(k + i) % 4]);
    }
    // бөмбөлгүүд
    for (let k = 0; k < 3; k++) { const x = (rnd(i * 5 + k) - 0.5) * w * 1.3, yy = y + 0.2 + rnd(i * 3 + k) * 0.18; ball(c, x, yy, 0.05, 0.05, ["#c2281e", "#2f5fa8", "#e8b830"][(i + k) % 3], 0, 1.4, 0.6); }
  }
  // алтан од
  const tw = 1 + Math.sin((t || 0) * 3) * 0.08;
  oval(c, 0, 2.72, 0.18 * tw, 0.18 * tw, "rgba(255,220,120,.25)"); star5(c, 0, 2.72, 0.14 * tw, "#ffd23a");
  // бэлгүүд
  giftBox(c, -0.55, 0.3, 0.24, "#c2281e", "#f2d16a"); giftBox(c, -0.2, 0.22, 0.18, "#2f5fa8", "#f4f1ea");
  giftBox(c, 0.3, 0.32, 0.28, "#3a8a5a", "#e23a2a"); giftBox(c, 0.62, 0.2, 0.15, "#e8b830", "#c2281e");
  if (big) {
    // талбайн хашаа, тэмдэг
    for (let x = -1.3; x <= 1.31; x += 0.26) stroke(c, [[x, 0], [x, 0.22]], 0.03, "#9aa6b4", false);
    stroke(c, [[-1.3, 0.2], [1.3, 0.2]], 0.025, "#9aa6b4", false);
    c.fillStyle = "#b8301f"; c.fillRect(-0.85, 3.05, 1.7, 0.34);
    signText(c, `ШИНЭ ОН ${NewYear.year}`, 0, 3.22, 0.2, "#ffe7a0");
  }
}
// Өвлийн өвгөн ба Цасан охин: бэлэгтэй уут, тэмдэгт таяг
function drawSanta(c, t) {
  const bob = Math.abs(Math.sin((t || 0) * 2)) * 0.01;
  // Өвлийн өвгөн: цэнхэр дээл, цагаан үслэг эмжээр, урт сахал
  c.save(); c.translate(-0.25, bob);
  drawPerson(c, { x: 0, deel: "#1f4fa0", trim: "#f6f4ee", sash: "#c9a23a", hat: "fur", armL: [[-0.12, 0.36], [-0.17, 0.3]], armR: [[0.13, 0.44], [0.2, 0.46]] });
  blob(c, [[-0.05, 0.57], [-0.06, 0.48], [-0.03, 0.38], [0, 0.35], [0.04, 0.4], [0.06, 0.5], [0.055, 0.58], [0.02, 0.555], [-0.02, 0.555]], "#fbfbf8"); // сахал
  ball(c, 0, 0.64, 0.075, 0.045, "#f6f4ee", 0, 1.2, 0.8);
  stroke(c, [[0.2, 0.0], [0.21, 0.82]], 0.025, "#c9a23a", false); star5(c, 0.21, 0.86, 0.05, "#ffd23a");             // таяг
  c.restore();
  // бэлэгтэй уут
  ball(c, -0.58, 0.2, 0.17, 0.2, "#c2281e", 0, 1.3, 0.6); stroke(c, [[-0.62, 0.38], [-0.56, 0.42]], 0.03, "#e8b830");
  giftBox(c, -0.62, 0.1, 0.08, "#2f5fa8", "#f4f1ea");
  // Цасан охин: цайвар цэнхэр дээл, титэм
  c.save(); c.translate(0.35, bob * 0.5);
  drawPerson(c, { x: 0, h: 0.9, flip: true, deel: "#8fc3ea", trim: "#ffffff", sash: "#ffffff", hat: "none", braids: true, armL: [[-0.12, 0.34], [-0.13, 0.26]], armR: [[0.12, 0.44], [0.19, 0.5]] });
  c.scale(-0.9, 0.9);
  form(c, [[-0.06, 0.62], [-0.05, 0.7], [0, 0.74], [0.05, 0.7], [0.06, 0.62]], "#e8f4ff", { line: 0.004 });             // титэм
  for (const x of [-0.03, 0, 0.03]) oval(c, x, 0.68, 0.008, 0.008, "#5ab4ff");
  c.restore();
}
// Цасан хүн: тоорцог малгай, ороолт
function drawSnowman(c, t) {
  ball(c, 0, 0.25, 0.28, 0.25, "#f4f7fb", 0, 1.2, 0.7); ball(c, 0, 0.66, 0.2, 0.19, "#f4f7fb", 0, 1.2, 0.7); ball(c, 0, 0.97, 0.14, 0.13, "#f4f7fb", 0, 1.2, 0.7);
  for (const y of [0.56, 0.66, 0.76]) oval(c, 0.0, y, 0.022, 0.022, "#2a2a2a");
  oval(c, -0.045, 1.0, 0.016, 0.016, "#1a1a1a"); oval(c, 0.045, 1.0, 0.016, 0.016, "#1a1a1a");
  form(c, [[0.0, 0.97], [0.17, 0.95], [0.0, 0.93]], "#e8782a", { line: 0 });                                       // лууван хамар
  stroke(c, [[-0.15, 0.85], [0, 0.82], [0.15, 0.85]], 0.05, "#c2281e"); stroke(c, [[0.1, 0.84], [0.14, 0.7]], 0.045, "#c2281e"); // ороолт
  stroke(c, [[-0.18, 0.7], [-0.36, 0.84]], 0.02, "#5a3a20"); stroke(c, [[0.18, 0.7], [0.36, 0.86]], 0.02, "#5a3a20"); // гар
  form(c, [[-0.13, 1.08], [-0.05, 1.22], [0, 1.27], [0.05, 1.22], [0.13, 1.08]], "#2f5fa8", { line: 0.005 });             // тоорцог
  stroke(c, [[-0.14, 1.09], [0.14, 1.09]], 0.03, "#e8b830", false); stroke(c, [[0, 1.27], [0.04, 1.31]], 0.015, "#e23a2a");
}
// Мөсөн баримал: мөсөн морь, мөсөн хаалга
function drawIceSculpt(c, t) {
  const ice = "rgba(190,225,250,.78)", edge = "rgba(255,255,255,.9)";
  form(c, [[-1.4, 0], [-1.4, 0.3], [1.4, 0.3], [1.4, 0]], ice, { line: 0.01 });
  c.save(); c.translate(-0.35, 0.3); c.scale(0.7, 0.7); c.globalAlpha = 0.85;
  drawHorse(c, { id: "ice", body: [0.72, 0.86, 0.95], mane: [0.85, 0.93, 1.0] }, 0.4, 0, { wind: 0, tack: false });
  c.restore();
  // мөсөн хаалга (сүмийн хэв)
  form(c, [[0.6, 0.3], [0.6, 1.5], [0.85, 1.75], [1.1, 1.5], [1.1, 0.3], [0.95, 0.3], [0.95, 1.3], [0.75, 1.3], [0.75, 0.3]], ice, { line: 0.01 });
  stroke(c, [[0.62, 0.32], [0.62, 1.48]], 0.015, edge, false);
  const glint = 0.5 + 0.5 * Math.sin((t || 0) * 2);
  oval(c, -0.6, 1.2, 0.04 + 0.03 * glint, 0.04 + 0.03 * glint, `rgba(255,255,255,${0.6 * glint})`);
  oval(c, 0.85, 1.65, 0.03 + 0.02 * glint, 0.03 + 0.02 * glint, `rgba(255,255,255,${0.7 * (1 - glint)})`);
}
Object.assign(PROP_FN, { nyTree: (c, t) => drawNYTree(c, t, false), nyTreeBig: (c, t) => drawNYTree(c, t, true), santa: drawSanta, snowman: drawSnowman, iceSculpt: drawIceSculpt });
Object.assign(PROP_SCALE, { nyTree: 1.15, santa: 2.2, snowman: 1.7 });
for (const k of ["nyTreeBig", "santa", "iceSculpt"]) LANDMARKS.add(k);
const CITY_SCALE = { nyTreeBig: 1.0, santa: 2.0, iceSculpt: 1.1 };
NewYear.init();
