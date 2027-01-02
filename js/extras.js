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
// ---------- Үнэт зүйлсийн нарийвчилсан зураг ----------
// c: y дээш, хэмжээ ~1 нэгж, төв (0, 0.5). Зураг нь (-0.75…0.75, 0…1) хүрээнд багтана.
const RL = {
  lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; },
  rad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; },
  fill(c, style, line, lw = 0.015) { c.fillStyle = style; c.fill(); if (line) { c.lineWidth = lw; c.strokeStyle = line; c.stroke(); } },
  line(c, pts, w, col, cap = "round") { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = w; c.lineCap = cap; c.lineJoin = "round"; c.strokeStyle = col; c.stroke(); },
  dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); },
  shine(c, x, y, rx, ry, rot = -0.5, a = 0.55) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); },
  GOLD: [[0, "#fff1b0"], [0.35, "#f2c64a"], [0.7, "#b8861c"], [1, "#7a5510"]],
  SILVER: [[0, "#ffffff"], [0.35, "#dfe4ec"], [0.7, "#9aa3b2"], [1, "#5d6675"]],
  // Өлзий хээний энгийн хувилбар: ромбо, цэгүүд
  hee(c, x0, x1, y, h, col) {
    const n = Math.max(3, Math.round((x1 - x0) / (h * 1.6))), w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const cx = x0 + w * (i + 0.5);
      c.beginPath(); c.moveTo(cx, y + h / 2); c.lineTo(cx + w * 0.32, y); c.lineTo(cx, y - h / 2); c.lineTo(cx - w * 0.32, y); c.closePath();
      c.lineWidth = h * 0.18; c.strokeStyle = col; c.stroke(); RL.dot(c, cx, y, h * 0.12, col);
    }
  },
};
function drawRelicIcon(c, id, t) {
  const R = RL;
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  if (id === "shagai") {
    // Хоёр шагай: том нь «морь» талаараа, жижиг нь «хонь» талаараа
    const bone = (x, y, s, rot) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
      c.beginPath();
      c.moveTo(-0.42, 0.02);
      c.bezierCurveTo(-0.5, 0.22, -0.36, 0.36, -0.2, 0.3);
      c.bezierCurveTo(-0.1, 0.27, -0.05, 0.36, 0.06, 0.36);
      c.bezierCurveTo(0.3, 0.38, 0.5, 0.24, 0.46, 0.02);
      c.bezierCurveTo(0.44, -0.2, 0.26, -0.3, 0.06, -0.26);
      c.bezierCurveTo(-0.04, -0.24, -0.1, -0.3, -0.22, -0.28);
      c.bezierCurveTo(-0.4, -0.26, -0.46, -0.12, -0.42, 0.02);
      c.closePath();
      R.fill(c, R.rad(c, -0.1, 0.14, 0.02, 0.6, [[0, "#fffaf0"], [0.5, "#efdfbd"], [1, "#b99a68"]]), "#7d6440", 0.018);
      // ховил, хотгор
      c.beginPath(); c.ellipse(-0.2, 0.02, 0.1, 0.14, 0.3, 0, Math.PI * 2); c.fillStyle = R.rad(c, -0.2, 0.02, 0.01, 0.14, [[0, "#9c7c4c"], [1, "rgba(200,170,120,0.2)"]]); c.fill();
      c.beginPath(); c.ellipse(0.2, -0.02, 0.12, 0.08, -0.2, 0, Math.PI * 2); c.fillStyle = R.rad(c, 0.2, -0.02, 0.01, 0.12, [[0, "#a78553"], [1, "rgba(200,170,120,0.15)"]]); c.fill();
      c.beginPath(); c.moveTo(-0.02, 0.3); c.quadraticCurveTo(0.04, 0.02, -0.04, -0.22); c.lineWidth = 0.02; c.strokeStyle = "rgba(120,90,50,.6)"; c.stroke();
      R.shine(c, 0.12, 0.2, 0.12, 0.04, -0.2, 0.7);
      c.restore();
    };
    bone(-0.12, 0.42, 1.05, -0.12);
    bone(0.44, 0.2, 0.55, 0.5);
  } else if (id === "huurug") {
    // Хаш чулуун хөөрөг, шүрэн таглаа, алтан хүзүүвч
    c.beginPath();
    c.moveTo(-0.1, 0.74); c.bezierCurveTo(-0.32, 0.72, -0.36, 0.5, -0.33, 0.36);
    c.bezierCurveTo(-0.3, 0.16, -0.18, 0.06, 0, 0.06); c.bezierCurveTo(0.18, 0.06, 0.3, 0.16, 0.33, 0.36);
    c.bezierCurveTo(0.36, 0.5, 0.32, 0.72, 0.1, 0.74); c.closePath();
    R.fill(c, R.rad(c, -0.1, 0.5, 0.02, 0.45, [[0, "#9be0c0"], [0.45, "#2f9e74"], [1, "#0f4f3a"]]), "#0b3a2b", 0.018);
    // хашийн судал
    c.globalAlpha = 0.35; R.line(c, [[-0.24, 0.3], [-0.08, 0.38], [0.06, 0.28], [0.22, 0.34]], 0.015, "#e8fff4"); R.line(c, [[-0.2, 0.52], [0, 0.46], [0.18, 0.56]], 0.01, "#e8fff4"); c.globalAlpha = 1;
    // гол хэсгийн алтан хээтэй дугуй
    c.beginPath(); c.ellipse(0, 0.4, 0.13, 0.16, 0, 0, Math.PI * 2); c.lineWidth = 0.025; c.strokeStyle = R.lin(c, -0.13, 0.5, 0.13, 0.3, R.GOLD); c.stroke();
    R.dot(c, 0, 0.4, 0.035, "#e8b830");
    R.shine(c, -0.18, 0.5, 0.05, 0.12, 0.3, 0.45);
    // хүзүү, хүзүүвч
    c.beginPath(); c.rect(-0.1, 0.72, 0.2, 0.07); R.fill(c, R.lin(c, -0.1, 0, 0.1, 0, R.GOLD), "#6b4a0c", 0.01);
    R.hee(c, -0.09, 0.09, 0.755, 0.04, "#7a5510");
    // шүрэн таглаа
    c.beginPath(); c.ellipse(0, 0.84, 0.11, 0.07, 0, 0, Math.PI * 2); R.fill(c, R.rad(c, -0.03, 0.87, 0.01, 0.12, [[0, "#ff9a86"], [0.5, "#e0402c"], [1, "#8c1a10"]]), "#6a120a", 0.012);
    R.shine(c, -0.04, 0.87, 0.035, 0.015, 0, 0.7);
    // халбага иш
    R.line(c, [[0.06, 0.9], [0.14, 0.98]], 0.018, "#c9a24a");
  } else if (id === "huur") {
    // Морин хуур: дөрвөлжин их бие, урт иш, морин толгой
    c.save(); c.rotate(-0.18);
    // нум (ар талд)
    R.line(c, [[-0.5, 0.18], [0.42, 0.42]], 0.02, "#6b4524"); R.line(c, [[-0.48, 0.15], [0.4, 0.39]], 0.008, "#f2ead8");
    // иш
    c.beginPath(); c.rect(-0.035, 0.4, 0.07, 0.5); R.fill(c, R.lin(c, -0.035, 0, 0.035, 0, [[0, "#3d220e"], [0.5, "#7a4a22"], [1, "#3d220e"]]));
    // их бие
    c.beginPath(); c.moveTo(-0.2, 0.04); c.lineTo(-0.23, 0.42); c.lineTo(0.23, 0.42); c.lineTo(0.2, 0.04); c.closePath();
    R.fill(c, R.lin(c, -0.23, 0, 0.23, 0, [[0, "#5a3010"], [0.25, "#b0702e"], [0.55, "#d79a52"], [1, "#6a3a14"]]), "#2e1a08", 0.016);
    c.beginPath(); c.rect(-0.17, 0.08, 0.34, 0.3); c.lineWidth = 0.012; c.strokeStyle = "rgba(255,220,150,.45)"; c.stroke();
    // дуу гарах нүх (хээ)
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 0.1, 0.3); c.bezierCurveTo(sx * 0.16, 0.26, sx * 0.04, 0.2, sx * 0.1, 0.15); c.lineWidth = 0.014; c.strokeStyle = "#2e1a08"; c.stroke(); }
    // гүүр, утас
    c.beginPath(); c.rect(-0.07, 0.17, 0.14, 0.025); R.fill(c, "#f1e2c0", "#6a4a20", 0.006);
    R.line(c, [[-0.02, 0.06], [-0.015, 0.86]], 0.007, "#f6f2e8"); R.line(c, [[0.02, 0.06], [0.015, 0.86]], 0.007, "#f6f2e8");
    // чивх
    for (const [y, sx] of [[0.8, -1], [0.72, 1]]) { R.line(c, [[0, y], [sx * 0.1, y + 0.01]], 0.022, "#4a2a10"); R.dot(c, sx * 0.11, y + 0.01, 0.025, "#7a4a22"); }
    // морин толгой
    c.beginPath();
    c.moveTo(-0.04, 0.88); c.lineTo(-0.05, 0.98); c.bezierCurveTo(-0.05, 1.04, -0.01, 1.08, 0.03, 1.08);
    c.lineTo(0.02, 1.13); c.lineTo(0.06, 1.08); c.bezierCurveTo(0.12, 1.07, 0.18, 1.02, 0.2, 0.98);
    c.bezierCurveTo(0.21, 0.95, 0.19, 0.93, 0.16, 0.94); c.bezierCurveTo(0.12, 0.96, 0.08, 0.95, 0.05, 0.92); c.lineTo(0.04, 0.88); c.closePath();
    R.fill(c, R.lin(c, -0.05, 1.0, 0.2, 1.0, [[0, "#3a1f0a"], [0.5, "#8a5426"], [1, "#4a2a10"]]), "#22130a", 0.012);
    R.dot(c, 0.07, 1.02, 0.012, "#1a0d05");
    R.line(c, [[-0.05, 1.0], [-0.07, 0.94], [-0.06, 0.9]], 0.012, "#22130a");
    c.restore();
  } else if (id === "emeel") {
    // Монгол эмээл: өндөр бүүрэг, мөнгөн хавтас, дөрөө, тохом
    // тохом (эмээлийн доорх эсгий)
    c.beginPath(); c.moveTo(-0.56, 0.36); c.lineTo(0.56, 0.36); c.lineTo(0.5, 0.06); c.quadraticCurveTo(0, 0.0, -0.5, 0.06); c.closePath();
    R.fill(c, R.lin(c, 0, 0.36, 0, 0.02, [[0, "#2f5fa8"], [1, "#183a70"]]), "#0e2448", 0.014);
    R.hee(c, -0.46, 0.46, 0.12, 0.06, "#e8c24a");
    // дөрөө, дөрөөний шир
    R.line(c, [[0.02, 0.36], [0.04, 0.02]], 0.035, "#5a2e12");
    c.beginPath(); c.moveTo(-0.04, 0.0); c.quadraticCurveTo(0.04, 0.12, 0.12, 0.0); c.lineTo(0.1, -0.03); c.lineTo(-0.02, -0.03); c.closePath(); R.fill(c, R.lin(c, -0.04, 0, 0.12, 0, R.SILVER), "#4a5260", 0.01);
    // эмээлийн суудал
    c.beginPath(); c.moveTo(-0.42, 0.36); c.quadraticCurveTo(-0.05, 0.3, 0.32, 0.36); c.lineTo(0.3, 0.46); c.quadraticCurveTo(-0.05, 0.4, -0.4, 0.46); c.closePath();
    R.fill(c, R.lin(c, 0, 0.46, 0, 0.32, [[0, "#d8402c"], [1, "#7c160c"]]), "#4a0c06", 0.012);
    // урд бүүрэг (өндөр)
    c.beginPath(); c.moveTo(0.26, 0.36); c.bezierCurveTo(0.28, 0.6, 0.34, 0.78, 0.46, 0.8); c.bezierCurveTo(0.52, 0.8, 0.52, 0.72, 0.48, 0.66); c.bezierCurveTo(0.44, 0.56, 0.44, 0.44, 0.48, 0.36); c.closePath();
    R.fill(c, R.lin(c, 0.26, 0.8, 0.5, 0.36, R.SILVER), "#4a5260", 0.014);
    // хойд бүүрэг
    c.beginPath(); c.moveTo(-0.36, 0.36); c.bezierCurveTo(-0.38, 0.5, -0.44, 0.6, -0.52, 0.62); c.bezierCurveTo(-0.58, 0.62, -0.58, 0.55, -0.54, 0.5); c.bezierCurveTo(-0.5, 0.45, -0.5, 0.4, -0.52, 0.36); c.closePath();
    R.fill(c, R.lin(c, -0.58, 0.62, -0.36, 0.36, R.SILVER), "#4a5260", 0.014);
    // мөнгөн хавтасны алтан товруу, хээ
    for (const [x, y, r] of [[0.4, 0.62, 0.04], [0.37, 0.46, 0.03], [-0.47, 0.5, 0.03]]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); R.fill(c, R.rad(c, x - r / 3, y + r / 3, 0.002, r, R.GOLD), "#6b4a0c", 0.006); }
    c.beginPath(); c.moveTo(0.31, 0.4); c.bezierCurveTo(0.33, 0.6, 0.38, 0.72, 0.45, 0.75); c.lineWidth = 0.01; c.strokeStyle = "#e8c24a"; c.stroke();
    // суудлын оёдол
    c.setLineDash([0.025, 0.02]); R.line(c, [[-0.36, 0.42], [-0.05, 0.37], [0.26, 0.42]], 0.008, "#ffd9a0"); c.setLineDash([]);
    R.shine(c, 0.33, 0.62, 0.02, 0.09, 0.2, 0.6);
  } else if (id === "tashuur") {
    // Ташуур: мөнгөн цагираг бүхий иш, шилбүүр, цацаг
    c.save(); c.rotate(-0.55);
    // иш
    c.beginPath(); c.rect(-0.04, 0.02, 0.08, 0.62); R.fill(c, R.lin(c, -0.04, 0, 0.04, 0, [[0, "#3e2410"], [0.45, "#a26a34"], [1, "#4a2a12"]]), "#22130a", 0.01);
    // мөнгөн бариул, цагирагууд
    c.beginPath(); c.rect(-0.05, 0.02, 0.1, 0.12); R.fill(c, R.lin(c, -0.05, 0, 0.05, 0, R.SILVER), "#4a5260", 0.008);
    R.hee(c, -0.045, 0.045, 0.08, 0.05, "#7a5510");
    for (const y of [0.26, 0.42, 0.58]) { c.beginPath(); c.rect(-0.048, y, 0.096, 0.035); R.fill(c, R.lin(c, -0.048, 0, 0.048, 0, R.GOLD), "#6b4a0c", 0.006); }
    // бугуйвч оосор
    c.beginPath(); c.ellipse(0, -0.04, 0.05, 0.08, 0, 0, Math.PI * 2); c.lineWidth = 0.018; c.strokeStyle = "#5a2e12"; c.stroke();
    // шилбүүр (сүлжмэл арьс)
    c.beginPath(); c.moveTo(0, 0.64); c.bezierCurveTo(0.02, 0.84, 0.2, 0.92, 0.3, 0.82); c.bezierCurveTo(0.38, 0.74, 0.3, 0.62, 0.22, 0.66);
    c.lineWidth = 0.032; c.strokeStyle = "#3a1e0c"; c.stroke();
    c.setLineDash([0.02, 0.02]); c.lineWidth = 0.014; c.strokeStyle = "#8a5226"; c.stroke(); c.setLineDash([]);
    // цацаг
    for (let k = -2; k <= 2; k++) R.line(c, [[0.22, 0.66], [0.16 + k * 0.025, 0.54 - Math.abs(k) * 0.01]], 0.012, k % 2 ? "#c2281e" : "#e04a36");
    c.restore();
  } else if (id === "toono") {
    // Тооно: улаан цагираг, хэрээ (муруй хөндлөвч), унины нүхнүүд, тэнгэр харагдана
    const cy = 0.5, R0 = 0.42, R1 = 0.3;
    c.beginPath(); c.arc(0, cy, R1, 0, Math.PI * 2); c.fillStyle = R.rad(c, 0, cy + 0.1, 0.02, R1, [[0, "#e9f6ff"], [1, "#7ab6e6"]]); c.fill();
    // хэрээ: хоёр хос муруй
    c.save(); c.beginPath(); c.arc(0, cy, R1, 0, Math.PI * 2); c.clip();
    for (const s of [-1, 1]) {
      for (const o of [-0.06, 0.06]) {
        c.beginPath(); c.moveTo(-R1, cy + o); c.quadraticCurveTo(0, cy + o + s * 0.08, R1, cy + o); c.lineWidth = 0.04; c.strokeStyle = "#c8551e"; c.stroke();
        c.beginPath(); c.moveTo(o, cy - R1); c.quadraticCurveTo(o + s * 0.08, cy, o, cy + R1); c.stroke();
      }
    }
    c.restore();
    // цагираг
    c.beginPath(); c.arc(0, cy, R0, 0, Math.PI * 2); c.arc(0, cy, R1, 0, Math.PI * 2, true);
    R.fill(c, R.rad(c, -0.1, cy + 0.12, 0.05, R0 + 0.05, [[0, "#ff8a5a"], [0.5, "#d0381e"], [1, "#7a160a"]]), "#4a0c06", 0.014);
    // хээ
    c.beginPath(); c.arc(0, cy, (R0 + R1) / 2, 0, Math.PI * 2); c.lineWidth = 0.012; c.strokeStyle = "#f2c64a"; c.setLineDash([0.04, 0.025]); c.stroke(); c.setLineDash([]);
    // унины нүхнүүд
    for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10 + (t || 0) * 0.05; R.dot(c, Math.cos(a) * (R0 - 0.018), cy + Math.sin(a) * (R0 - 0.018), 0.012, "#3a0a04"); }
    // гэрлийн туяа
    c.globalAlpha = 0.25; c.beginPath(); c.moveTo(-0.12, cy); c.lineTo(0.12, cy); c.lineTo(0.3, -0.05); c.lineTo(-0.3, -0.05); c.closePath(); c.fillStyle = "#fff6c0"; c.fill(); c.globalAlpha = 1;
    R.shine(c, -0.2, cy + 0.26, 0.08, 0.025, -0.6, 0.5);
  } else if (id === "yatga") {
    // Ятга: налуу харагдах урт их бие, олон утас, гүүрнүүд
    c.save(); c.rotate(0.12);
    // хажуу хана
    c.beginPath(); c.moveTo(-0.66, 0.3); c.lineTo(0.62, 0.3); c.lineTo(0.62, 0.2); c.lineTo(-0.66, 0.2); c.closePath(); R.fill(c, R.lin(c, 0, 0.3, 0, 0.2, [[0, "#6a3a14"], [1, "#3a1e08"]]), "#22130a", 0.01);
    R.hee(c, -0.6, 0.56, 0.25, 0.06, "#e8c24a");
    // дээд тал
    c.beginPath(); c.moveTo(-0.66, 0.3); c.quadraticCurveTo(-0.02, 0.5, 0.62, 0.3); c.lineTo(0.62, 0.3); c.closePath();
    c.beginPath(); c.moveTo(-0.66, 0.3); c.bezierCurveTo(-0.3, 0.46, 0.3, 0.46, 0.62, 0.3); c.lineTo(0.62, 0.42); c.bezierCurveTo(0.3, 0.58, -0.3, 0.58, -0.66, 0.42); c.closePath();
    R.fill(c, R.lin(c, 0, 0.58, 0, 0.3, [[0, "#e0a964"], [0.5, "#b67434"], [1, "#7a4418"]]), "#3a1e08", 0.012);
    // толгойн хэсэг
    c.beginPath(); c.ellipse(-0.66, 0.36, 0.04, 0.08, 0, 0, Math.PI * 2); R.fill(c, R.lin(c, -0.7, 0, -0.62, 0, R.GOLD), "#6b4a0c", 0.008);
    // утас, гүүр
    for (let k = 0; k < 9; k++) {
      const f = k / 8, yA = 0.33 + f * 0.08, yB = 0.33 + f * 0.08;
      c.beginPath(); c.moveTo(-0.6, yA); c.bezierCurveTo(-0.3, yA + 0.1, 0.3, yB + 0.1, 0.56, yB); c.lineWidth = 0.005; c.strokeStyle = "rgba(255,250,235,.9)"; c.stroke();
      const bx = -0.36 + f * 0.62, by = yA + 0.095 - Math.abs(bx) * 0.02;
      c.beginPath(); c.moveTo(bx - 0.018, by - 0.012); c.lineTo(bx, by + 0.016); c.lineTo(bx + 0.018, by - 0.012); c.closePath(); R.fill(c, "#fff3d6", "#8a6a30", 0.004);
    }
    c.restore();
  } else if (id === "ayaga") {
    // Мөнгөн аяга: модон аягыг мөнгөөр бүрсэн, алтан хээ, сүүтэй
    // хөл
    c.beginPath(); c.moveTo(-0.14, 0.18); c.lineTo(-0.2, 0.06); c.lineTo(0.2, 0.06); c.lineTo(0.14, 0.18); c.closePath(); R.fill(c, R.lin(c, -0.2, 0, 0.2, 0, R.SILVER), "#4a5260", 0.01);
    c.beginPath(); c.rect(-0.2, 0.04, 0.4, 0.035); R.fill(c, R.lin(c, -0.2, 0, 0.2, 0, R.GOLD), "#6b4a0c", 0.006);
    // их бие
    c.beginPath(); c.moveTo(-0.44, 0.66); c.bezierCurveTo(-0.42, 0.36, -0.28, 0.18, 0, 0.18); c.bezierCurveTo(0.28, 0.18, 0.42, 0.36, 0.44, 0.66); c.closePath();
    R.fill(c, R.lin(c, -0.44, 0, 0.44, 0, [[0, "#5d6675"], [0.2, "#dfe4ec"], [0.38, "#ffffff"], [0.6, "#b8c0cc"], [1, "#4e5664"]]), "#3a4250", 0.014);
    // модон дотор тал харагдах зураас
    c.beginPath(); c.moveTo(-0.38, 0.5); c.quadraticCurveTo(0, 0.42, 0.38, 0.5); c.lineWidth = 0.06; c.strokeStyle = R.lin(c, -0.38, 0, 0.38, 0, R.GOLD); c.stroke();
    R.hee(c, -0.32, 0.32, 0.465, 0.04, "#7a5510");
    // доод гоёлын хээ
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 0.06, 0.24); c.bezierCurveTo(sx * 0.2, 0.26, sx * 0.24, 0.36, sx * 0.14, 0.38); c.bezierCurveTo(sx * 0.08, 0.38, sx * 0.08, 0.32, sx * 0.13, 0.32); c.lineWidth = 0.014; c.strokeStyle = "#c9962a"; c.stroke(); }
    // ам, сүү
    c.beginPath(); c.ellipse(0, 0.66, 0.44, 0.08, 0, 0, Math.PI * 2); R.fill(c, R.lin(c, -0.44, 0, 0.44, 0, R.GOLD), "#6b4a0c", 0.01);
    c.beginPath(); c.ellipse(0, 0.665, 0.39, 0.055, 0, 0, Math.PI * 2); c.fillStyle = R.rad(c, -0.1, 0.67, 0.01, 0.4, [[0, "#ffffff"], [1, "#efe6d2"]]); c.fill();
    R.shine(c, -0.26, 0.42, 0.03, 0.12, 0.4, 0.6);
  }
  c.restore();
}
// Цомгийн картын дэвсгэр: музейн хилэн тавцан, гэрлийн туяа, сүүдэр
function drawRelicCard(pc, id, has) {
  const W = pc.canvas.width, H = pc.canvas.height;
  const bg = pc.createRadialGradient(W / 2, H * 0.25, 4, W / 2, H * 0.45, W * 0.75);
  bg.addColorStop(0, has ? "#3d5a8c" : "#2a3346"); bg.addColorStop(1, has ? "#141c30" : "#10141e");
  pc.fillStyle = bg; pc.fillRect(0, 0, W, H);
  if (has) { const sp = pc.createLinearGradient(0, 0, 0, H); sp.addColorStop(0, "rgba(255,240,190,.22)"); sp.addColorStop(1, "rgba(255,240,190,0)"); pc.fillStyle = sp; pc.beginPath(); pc.moveTo(W * 0.38, 0); pc.lineTo(W * 0.62, 0); pc.lineTo(W * 0.85, H); pc.lineTo(W * 0.15, H); pc.closePath(); pc.fill(); }
  // тавцан
  const py = H * 0.9; pc.fillStyle = has ? "#5a3a20" : "#2a2420"; pc.beginPath(); pc.ellipse(W / 2, py, W * 0.36, H * 0.07, 0, 0, Math.PI * 2); pc.fill();
  pc.fillStyle = has ? "#7a5232" : "#35302a"; pc.beginPath(); pc.ellipse(W / 2, py - 3, W * 0.36, H * 0.06, 0, 0, Math.PI * 2); pc.fill();
  pc.fillStyle = "rgba(0,0,0,.35)"; pc.beginPath(); pc.ellipse(W / 2, py - 4, W * 0.26, H * 0.035, 0, 0, Math.PI * 2); pc.fill();
  pc.save(); pc.translate(W / 2, py - 6); pc.scale(W * 0.6, -W * 0.6);
  if (!has) pc.filter = "brightness(0) opacity(0.6)";
  drawRelicIcon(pc, id, 0);
  pc.restore();
  if (!has) { pc.fillStyle = "rgba(255,255,255,.55)"; pc.font = `bold ${Math.round(H * 0.28)}px sans-serif`; pc.textAlign = "center"; pc.textBaseline = "middle"; pc.fillText("?", W / 2, H * 0.48); }
}
const Album = {
  have: new Set(JSON.parse(store.get("morin_relics", "[]"))),
  add(id) { const fresh = !this.have.has(id); this.have.add(id); store.set("morin_relics", JSON.stringify([...this.have])); return fresh; },
  open() {
    const g = $("albumGrid"); g.innerHTML = "";
    $("albumStat").textContent = `Цуглуулсан: ${this.have.size}/${RELICS.length}` + (this.have.size === RELICS.length ? " · Бүрэн цуглуулга!" : "");
    for (const r of RELICS) {
      const has = this.have.has(r.id), card = document.createElement("div"); card.className = "card" + (has ? "" : " locked");
      const cv = document.createElement("canvas"); cv.width = 320; cv.height = 240; const pc = cv.getContext("2d");
      drawRelicCard(pc, r.id, has);
      const n = document.createElement("div"); n.className = "name"; n.textContent = has ? r.name : "???";
      const d = document.createElement("div"); d.className = "desc"; d.textContent = has ? r.fact : "Тоглолтын үеэр гэрэлтэж харагдах үнэт зүйлийг үсэрч аваарай.";
      card.append(cv, n, d); g.append(card);
    }
    Collect.show("album");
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
const RACE_NAMES = ["Гүег", "Сүхээ", "Мөнхзул", "Отгонзаяа", "Гүнсмаа", "Цэнд-Аюуш"];
const Race = {
  mode: store.get("morin_mode", "normal"), goal: 2000, active: false, pd: 0, rivals: [], result: null,
  toggle() { this.mode = this.mode === "race" ? "normal" : "race"; store.set("morin_mode", this.mode); refreshMenu(); },
  begin() {
    this.active = this.mode === "race"; this.pd = 0; this.result = null; this.rivals = [];
    if (!this.active) return;
    const f = [0.94, 0.955, 0.97, 0.98, 0.99, 0.997];
    for (let i = 0; i < 6; i++) {
      const h = HORSES[(i + 1) % HORSES.length], r = RIDERS[(i + 2) % RIDERS.length];
      this.rivals.push({ name: RACE_NAMES[i], f: f[i], d: -[0, 2.6, 5.2, 1.3, 3.9, 6.5][i], lane: i % 3, ph: Math.random() * 6, horse: h, rider: r, w: Math.random() * 6 });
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
  hit() { if (this.active) { this.pd = Math.max(0, this.pd - 40); FX.pop("Бүдэрлээ −40 м", CFG.PlayerX + 2.4, CFG.GroundY + 4.4, "#ff9a8a", 0.5); } },
  finish(arrived) {
    if (!this.active || this.result) return;
    const place = arrived ? this.place() : null;
    const title = !arrived ? "Барианд хүрсэнгүй" : place === 1 ? "Түмний эх!" : place <= 5 ? "Айргийн тав!" : place === 7 ? "Баян ходоод (бүүвэйн дуу)" : "Сайн давхилаа";
    const coins = arrived ? [5000, 3000, 2000, 1500, 1000, 600, 400][place - 1] : 0;
    const ingots = place === 1 ? 1 : 0;                    // түрүүлбэл алтан ембүү
    this.result = { place, title, coins, ingots };
    if (coins) Shop.addCoins(coins);
    if (ingots) { Shop.addIngots(ingots); Score.ingots = (Score.ingots | 0) + ingots; }
    if (arrived) Daily.race(place);
    if (arrived && Game.state === "playing") { Sfx.life(); Game.endRun(); }
  },
  draw(t) {
    if (!this.active) return;
    // Морьд 3 эгнээнд: холын эгнээ дээшээ, жижиг, бүдэг — бие биенээ халхлахгүй
    const lab = [];
    for (const lane of [2, 1, 0]) for (const r of this.rivals) {
      if (r.lane !== lane) continue;
      const x = CFG.PlayerX + (r.d - this.pd);
      if (x < camX - halfW - 2 || x > camX + halfW + 2) continue;
      const by = CFG.GroundY + 0.55 + lane * 0.34, sc = 0.82 - lane * 0.07;
      ctx.save(); ctx.globalAlpha = 0.92 - lane * 0.1; ctx.translate(sx(x), sy(by)); ctx.scale(unit * sc, -unit * sc);
      drawFigure(ctx, r.horse, r.rider, t * 22 + r.ph, t, { wind: 0.8, lean: 0 });
      ctx.restore();
      lab.push({ t: r.name, x: sx(x), y: sy(by + 2.75 * sc / 0.82) });
    }
    // Нэрс давхцахгүй: зүүнээс баруун тийш байрлуулж, давхцвал дээш мөр ахиулна (3 мөр хүртэл)
    const fs = Math.round(unit * 0.26), lh = fs * 1.25, pad = fs * 0.35;
    ctx.font = `700 ${fs}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    const placed = [];
    if (typeof Foal !== "undefined" && Foal.name) { const w = ctx.measureText(Foal.name).width + pad * 2; placed.push({ x0: sx(CFG.PlayerX) - w / 2, x1: sx(CFG.PlayerX) + w / 2, y: sy(CFG.GroundY + Player.y + 3.05) }); }
    lab.sort((p, q) => p.x - q.x);
    for (const l of lab) {
      const w = ctx.measureText(l.t).width + pad * 2;
      let y = l.y, ok = false;
      for (let k = 0; k < 4; k++, y -= lh) {
        if (!placed.some(p => l.x - w / 2 < p.x1 && l.x + w / 2 > p.x0 && Math.abs(p.y - y) < lh * 0.95)) { ok = true; break; }
      }
      if (!ok) continue;
      placed.push({ x0: l.x - w / 2, x1: l.x + w / 2, y });
      ctx.fillStyle = "rgba(20,28,45,.55)";
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(l.x - w / 2, y - fs * 0.95, w, fs * 1.25, fs * 0.4); ctx.fill(); } else ctx.fillRect(l.x - w / 2, y - fs * 0.95, w, fs * 1.25);
      ctx.fillStyle = "#fff"; ctx.fillText(l.t, l.x, y);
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
  // ---- Бодит хөгжмийн файл: music/<газрын id>.mp3 байвал түүнийг давталттай тоглуулна,
  //      байхгүй бол доорх синтезатор (морин хуур, хөөмий, туурай) аялгуу тоглоно ----
  tracks: {}, cur: null, TRACK_VOL: 0.75, XFADE: 1.5,
  // Бүх газарт нэг ая: music/main.mp3 (null болговол газар бүр music/<газрын id>.mp3-аа хайна)
  FILE: "main",
  // true: хөгжим огт тоглохгүй, зөвхөн морины давхилтын туурайн чимээ (хурдаар хэмнэл нь өөрчлөгдөнө).
  // false болговол өмнөх шигээ хөгжим (mp3 эсвэл синтезатор) эгшиглэнэ.
  HOOVES_ONLY: true,
  // Газрын хөрс: хот — хатуу зам, цас/элс/шавар — зөөлөн, бусад — өвстэй тал
  surface() {
    const id = Shop.mapId;
    if (id === "winter") return "snow"; if (id === "gobi" || id === "arab") return "sand"; if (id === "spring") return "mud";
    if (["ub", "china", "russia", "usa", "korea", "japan"].includes(id)) return "road";
    return "grass";
  },
  // Нэг туурайн цохилт: намхан «түг» (синус) + хөрсний шаржигнасан чимээ (шүүсэн шуугиан)
  thud(t, v, surf) {
    const c = Sfx.ctx, soft = surf === "snow" || surf === "sand" ? 0.7 : 1;
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(surf === "road" ? 150 : 115, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55 * v * soft, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.11);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), ng = c.createGain();
    s.buffer = this.noise; f.type = "bandpass"; f.Q.value = 0.8;
    f.frequency.value = { road: 2400, snow: 900, sand: 700, mud: 450, grass: 1300 }[surf];
    ng.gain.setValueAtTime(v * { road: 0.4, snow: 0.2, sand: 0.16, mud: 0.14, grass: 0.24 }[surf], t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + (surf === "road" ? 0.05 : 0.1));
    s.connect(f); f.connect(ng); ng.connect(this.master); s.start(t); s.stop(t + 0.13);
  },
  // Уралдааны морины 4 цохилттой давхилт: «тагдаг-тагдаг» + агаарт нисэх богино зай
  gallopTick(c) {
    if (Game.state !== "playing") { this.next = c.currentTime + 0.05; return; }
    const sp = Math.max(1, Game.worldSpeed), P = Math.min(0.55, Math.max(0.27, 0.48 * Math.sqrt(9 / sp))), surf = this.surface();
    if (this.next < c.currentTime) this.next = c.currentTime + 0.02;
    while (this.next < c.currentTime + 0.2) {
      const t = this.next;
      if (Player.y < 0.15)   // үсэрч байхад туурай газар хүрэхгүй
        [0, 0.12, 0.24, 0.37].forEach((o, k) => this.thud(t + o * P + (Math.random() - 0.5) * 0.012, [0.75, 0.6, 0.9, 1][k] * (0.9 + Math.random() * 0.2), surf));
      this.next += P;
    }
  },
  loadTrack(id) {
    if (this.tracks[id] !== undefined) return;
    this.tracks[id] = "loading";
    fetch(`music/${id}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(a => new Promise((ok, no) => Sfx.ctx.decodeAudioData(a, ok, no)))
      .then(b => { this.tracks[id] = this.trim(b); })
      .catch(() => { this.tracks[id] = "none"; });
  },
  // эхлэл, төгсгөлийн чимээгүй хэсгийг таслана (давталт тасралтгүй болно)
  trim(b) {
    const n = b.length, ch = [...Array(b.numberOfChannels)].map((_, i) => b.getChannelData(i)), loud = i => ch.some(d => Math.abs(d[i]) > 0.01);
    let s = 0, e = n - 1; while (s < n && !loud(s)) s++; while (e > s && !loud(e)) e--;
    if (e - s < b.sampleRate * 2) return b;
    const out = Sfx.ctx.createBuffer(b.numberOfChannels, e - s + 1, b.sampleRate);
    ch.forEach((d, i) => out.getChannelData(i).set(d.subarray(s, e + 1)));
    return out;
  },
  startSrc(id, t, fade) {
    const c = Sfx.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = this.tracks[id]; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(this.TRACK_VOL, t + fade);
    src.connect(g); g.connect(this.master); src.start(t);
    return { id, src, g, end: t + src.buffer.duration };
  },
  fadeOut(tr, t, d) {
    if (!tr) return;
    try { tr.g.gain.cancelScheduledValues(t); tr.g.gain.setValueAtTime(this.TRACK_VOL, t); tr.g.gain.linearRampToValueAtTime(0.0001, t + d); tr.src.stop(t + d + 0.05); } catch (e) {}
  },
  // true буцаавал бодит хөгжим тоглож байна (синтезатор чимээгүй)
  trackTick(c) {
    const id = this.FILE || Shop.mapId, tr = this.tracks[id];
    if (tr === undefined) this.loadTrack(id);
    if (!(tr instanceof AudioBuffer)) {
      if (this.cur) { this.fadeOut(this.cur, c.currentTime, 0.8); this.cur = null; }
      return tr === "loading";   // ачаалж байхад чимээгүй, файл байхгүй бол синтезатор
    }
    const now = c.currentTime;
    if (!this.cur || this.cur.id !== id) { this.fadeOut(this.cur, now, 0.8); this.cur = this.startSrc(id, now + 0.05, 0.8); }
    else if (now > this.cur.end - this.XFADE - 0.5) {   // төгсгөлд нь дараагийн давталтыг зөөлөн залгана
      const at = Math.max(now, this.cur.end - this.XFADE); this.fadeOut(this.cur, at, this.XFADE); this.cur = this.startSrc(id, at, this.XFADE);
    }
    return true;
  },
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
    if (this.HOOVES_ONLY) {
      if (this.cur) { this.fadeOut(this.cur, c.currentTime, 0.5); this.cur = null; }
      if (this.drone) { this.drone.g.gain.setTargetAtTime(0, c.currentTime, 0.1); this.whistle.g.gain.setTargetAtTime(0, c.currentTime, 0.1); }
      this.gallopTick(c); return;
    }
    this.setDrone();
    const real = this.trackTick(c);
    this.drone.g.gain.setTargetAtTime(real ? 0 : 0.05, c.currentTime, 0.2);
    if (real) { this.whistle.g.gain.setTargetAtTime(0, c.currentTime, 0.2); this.next = c.currentTime + 0.1; this.nt = c.currentTime + 0.05; return; }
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
