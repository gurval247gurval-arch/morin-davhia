// js/objects.js — Саад (мод, цас, горхи, заг), цуглуулах зүйлс, машинууд, арын дэвсгэрийн байгаль
"use strict";

// =====================================================================
// Локал нэгжээр, газар y = 0. Туслах функцууд — js/art.js.
// =====================================================================

// Унасан гуалин: холтосны ховил, жилийн цагираг, хөвд, хугархай мөчир
const LOG_BODY = [[-0.78, 0.05], [-0.8, 0.45], [0.0, 0.5], [0.78, 0.46], [0.8, 0.06], [0.0, 0.0]];
function drawLog(c) {
  form(c, LOG_BODY, "#7a4b26", { kt: 1.3, kb: 0.5 });
  inside(c, LOG_BODY, () => {
    for (let i = 0; i < 9; i++) { const y = 0.06 + i * 0.05; stroke(c, [[-0.6 + rnd(i) * 0.2, y], [0.0 + rnd(i + 4) * 0.2, y + 0.025], [0.55 + rnd(i + 8) * 0.25, y]], 0.012, "rgba(40,22,10,.45)"); }
    hairs(c, -0.7, 0.02, 0.8, 0.48, 40, 5, 0.1, 0, 0.3, 0.008, "#c99a66", 0.3);
    oval(c, 0.3, 0.26, 0.06, 0.04, "#4a2c14"); oval(c, 0.3, 0.26, 0.03, 0.02, "#2e1a0c");     // үе
    blob(c, [[-0.3, 0.5], [-0.1, 0.42], [0.2, 0.44], [0.4, 0.5]], "#6a9a3a");                 // хөвд
    blob(c, [[-0.2, 0.5], [0.0, 0.46], [0.2, 0.5]], "#86b84c");
  });
  // зүссэн үзүүр
  oval(c, -0.79, 0.25, 0.135, 0.245, "#5e3a1d"); oval(c, -0.79, 0.25, 0.115, 0.22, "#d4a468");
  c.lineWidth = 0.008; c.strokeStyle = "#9a6c3a";
  for (const k of [0.8, 0.58, 0.36, 0.16]) { c.beginPath(); c.ellipse(-0.79, 0.25, 0.115 * k, 0.22 * k, 0, 0, Math.PI * 2); c.stroke(); }
  stroke(c, [[-0.79, 0.25], [-0.74, 0.36], [-0.72, 0.44]], 0.007, "#7a5028");
  // мөчир, навч
  stroke(c, [[0.25, 0.47], [0.32, 0.62], [0.42, 0.7]], 0.035, "#5e3a1d");
  stroke(c, [[0.32, 0.6], [0.28, 0.68], [0.25, 0.72]], 0.018, "#5e3a1d");
  for (const [x, y, r] of [[0.46, 0.73, 0.5], [0.4, 0.76, 1.3], [0.24, 0.75, 2.2]]) { oval(c, x, y, 0.065, 0.03, "#5b8f2e", r); stroke(c, [[x - 0.04 * Math.cos(r), y - 0.04 * Math.sin(r)], [x + 0.04 * Math.cos(r), y + 0.04 * Math.sin(r)]], 0.005, "#3d6a1c", false); }
}
// Цасан овоо: хөх сүүдэр, гялалзах цас, цухуйсан чулуу, хатсан өвс
function drawSnowpile(c) {
  const PILE = [[-0.78, -0.02], [-0.62, 0.42], [-0.25, 0.8], [0.15, 0.92], [0.55, 0.6], [0.8, -0.02]];
  form(c, PILE, "#e6eef8", { kt: 1.6, kb: 0.78, line: 0.01, lk: 0.7 });
  inside(c, PILE, () => {
    blob(c, [[0.1, 0.0], [0.3, 0.5], [0.2, 0.9], [0.6, 0.6], [0.85, 0.0]], "rgba(140,170,215,.45)");   // сүүдэртэй тал
    blob(c, [[-0.5, 0.36], [-0.2, 0.74], [0.12, 0.86], [0.2, 0.62], [-0.1, 0.5]], "#ffffff");
    stroke(c, [[-0.6, 0.2], [-0.2, 0.3], [0.3, 0.22]], 0.012, "rgba(150,175,215,.5)");
    stroke(c, [[-0.4, 0.08], [0.1, 0.14], [0.6, 0.08]], 0.012, "rgba(150,175,215,.4)");
  });
  for (let i = 0; i < 7; i++) { const x = -0.5 + rnd(i) * 0.7, y = 0.3 + rnd(i + 5) * 0.45, r = 0.018; stroke(c, [[x - r, y], [x + r, y]], 0.007, "#fff", false); stroke(c, [[x, y - r], [x, y + r]], 0.007, "#fff", false); }
  ball(c, 0.46, 0.06, 0.11, 0.07, "#8f9aa6"); blob(c, [[0.36, 0.1], [0.46, 0.15], [0.56, 0.1], [0.46, 0.11]], "#fff");
  for (let i = 0; i < 4; i++) stroke(c, [[-0.66 + i * 0.03, 0.0], [-0.68 + i * 0.04, 0.12], [-0.72 + i * 0.06, 0.2 + rnd(i) * 0.06]], 0.01, "#b89a5a");
}
// Мөстэй мөчир (дээрээс унжсан): холтос, цас, мөсөн сүнжин
function drawBranch(c, t) {
  stroke(c, [[0.55, 1.1], [0.6, 2.6], [0.52, 4.5]], 0.22, "#4f3d32");
  stroke(c, [[0.5, 1.1], [0.55, 2.6], [0.47, 4.5]], 0.08, "#7a6250");
  for (let i = 0; i < 10; i++) stroke(c, [[0.5 + rnd(i) * 0.1, 1.3 + i * 0.32], [0.53 + rnd(i) * 0.1, 1.42 + i * 0.32]], 0.012, "rgba(30,20,14,.5)", false);
  stroke(c, [[0.55, 1.22], [0.0, 1.27], [-0.7, 1.16]], 0.18, "#5e4a3c");
  stroke(c, [[0.5, 1.26], [0.0, 1.31], [-0.66, 1.2]], 0.06, "#8a705a");
  for (let i = 0; i < 6; i++) stroke(c, [[-0.5 + i * 0.18, 1.16 + rnd(i) * 0.04], [-0.44 + i * 0.18, 1.19 + rnd(i) * 0.04]], 0.01, "rgba(30,20,14,.5)", false);
  stroke(c, [[-0.2, 1.24], [-0.35, 1.38], [-0.45, 1.5]], 0.05, "#5e4a3c");
  stroke(c, [[-0.45, 1.5], [-0.52, 1.54], [-0.58, 1.62]], 0.025, "#5e4a3c");
  stroke(c, [[0.5, 1.31], [-0.1, 1.345], [-0.7, 1.24]], 0.065, "#f4f9ff");               // цас
  stroke(c, [[0.4, 1.3], [-0.1, 1.325], [-0.6, 1.235]], 0.02, "#c9daf0");
  stroke(c, [[-0.32, 1.4], [-0.4, 1.47], [-0.45, 1.53]], 0.03, "#f4f9ff");
  for (const [x, l] of [[-0.6, 0.16], [-0.42, 0.24], [-0.24, 0.13], [-0.05, 0.26], [0.14, 0.17], [0.3, 0.22], [0.44, 0.11]]) { // мөсөн сүнжин
    const IC = [[x - 0.035, 1.17], [x + 0.035, 1.17], [x + 0.004, 1.17 - l]];
    const g = c.createLinearGradient(x - 0.035, 0, x + 0.035, 0); g.addColorStop(0, "#eaf6ff"); g.addColorStop(0.5, "#a9d2f2"); g.addColorStop(1, "#dff0ff");
    c.beginPath(); c.moveTo(IC[0][0], IC[0][1]); c.lineTo(IC[1][0], IC[1][1]); c.lineTo(IC[2][0], IC[2][1]); c.closePath(); c.fillStyle = g; c.fill();
    stroke(c, [[x - 0.012, 1.16], [x - 0.004, 1.17 - l * 0.6]], 0.006, "#fff", false);
  }
}
// Горхи: усны гүн, долгион, хөөс, эргийн чулуу, зэгс
function drawRiver(c, t) {
  const W = [[-0.92, 0.0], [-0.7, 0.08], [0.0, 0.1], [0.7, 0.08], [0.92, 0.0], [0.6, -0.12], [-0.6, -0.12]];
  blob(c, W.map(p => [p[0] * 1.04, p[1] * 1.25 - 0.005]), "#6b5a3e");                    // нойтон эрэг
  const g = c.createLinearGradient(0, 0.1, 0, -0.12); g.addColorStop(0, "#7fc3ee"); g.addColorStop(0.5, "#3f8fd2"); g.addColorStop(1, "#1f5f9e");
  smoothPath(c, W); c.fillStyle = g; c.fill();
  inside(c, W, () => {
    for (let i = 0; i < 6; i++) {
      const w = Math.sin(t * 3 + i * 1.7) * 0.12, x = -0.7 + i * 0.26 + w, y = 0.05 - (i % 3) * 0.055;
      stroke(c, [[x, y], [x + 0.1, y + 0.022], [x + 0.2, y]], 0.016, i % 2 ? "rgba(255,255,255,.75)" : "rgba(190,228,255,.8)");
    }
    faint(c, 0.5, () => oval(c, -0.2 + Math.sin(t * 2) * 0.1, 0.06, 0.2, 0.012, "#fff"));
  });
  ball(c, -0.95, 0.03, 0.1, 0.065, "#847d70"); ball(c, 0.95, 0.03, 0.09, 0.055, "#756f63"); ball(c, 0.3, -0.02, 0.06, 0.035, "#8d8679");
  stroke(c, [[0.24, -0.03], [0.3, -0.055], [0.37, -0.03]], 0.008, "rgba(255,255,255,.7)"); // чулууг тойрсон хөөс
  for (const [x, s] of [[-0.82, 1], [-0.76, 0.7], [0.8, 1], [0.86, 0.75]]) {
    stroke(c, [[x, 0.02], [x + 0.02, 0.14 * s], [x + 0.05 * Math.sign(x), 0.26 * s]], 0.014, "#4f8f3a");
    oval(c, x + 0.05 * Math.sign(x), 0.27 * s, 0.014, 0.04, "#6b4a2a", 0.2 * Math.sign(x));
  }
}
// Заг: мушгирсан хатуу иш, сийрэг саарал ногоон мөчир
function drawSaxaul(c) {
  stroke(c, [[0, 0.0], [-0.06, 0.22], [0.03, 0.45]], 0.095, "#5e4630");
  stroke(c, [[-0.01, 0.0], [-0.07, 0.22], [0.01, 0.45]], 0.03, "#8a6a48");
  stroke(c, [[0.02, 0.05], [-0.02, 0.2], [0.05, 0.4]], 0.01, "rgba(30,20,10,.5)");
  stroke(c, [[0, 0.25], [-0.2, 0.36], [-0.28, 0.55]], 0.045, "#5e4630");
  stroke(c, [[0, 0.3], [0.22, 0.4], [0.3, 0.58]], 0.045, "#5e4630");
  stroke(c, [[0.02, 0.42], [0.0, 0.58], [0.04, 0.7]], 0.035, "#5e4630");
  for (const [x, y, r, k] of [[-0.25, 0.58, 0.22, 0.85], [0.25, 0.62, 0.24, 0.95], [0.0, 0.72, 0.22, 1.05], [-0.08, 0.52, 0.18, 0.9], [0.15, 0.48, 0.16, 0.88]]) {
    faint(c, 0.55, () => ball(c, x, y, r, r * 0.8, [0.5 * k, 0.58 * k, 0.29 * k], 0, 1.25, 0.6));
    for (let i = 0; i < 16; i++) { // нарийн шилмүүс мэт мөчрүүд
      const a = rnd(i + x * 9) * 6.28, r0 = r * 0.2, r1 = r * (0.7 + rnd(i + 3) * 0.4);
      stroke(c, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.8], [x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.8 + 0.03]], 0.012, i % 3 ? col([0.42 * k, 0.52 * k, 0.26 * k]) : col([0.62 * k, 0.7 * k, 0.38 * k]), false);
    }
  }
}

// ---------------------------------------------------------------------
// Цуглуулах зүйлс: (0,0) нь зүйлийн төв
// ---------------------------------------------------------------------
// Зоосны мөнгөн тэмдэгт: 5, 10, 50, 100 — энгийн; 500, 1000 — маш ховор
const COIN_TYPES = [
  { v: 5,    w: 560, face: "#c98352", rim: "#7a4426", hi: "#f3c09a", glow: "#f0a070", r: 0.21 },   // зэс
  { v: 10,   w: 300, face: "#d6a63a", rim: "#86601a", hi: "#f6dc8a", glow: "#ffd35c", r: 0.22 },   // гуулин
  { v: 50,   w: 110, face: "#c9d0d8", rim: "#6f7884", hi: "#ffffff", glow: "#e6f0ff", r: 0.23 },   // мөнгө
  { v: 100,  w: 27,  face: "#f0b414", rim: "#a86f04", hi: "#ffe58a", glow: "#ffe27a", r: 0.24 },   // алт
  { v: 500,  w: 2.5, face: "#e0442e", rim: "#c79a1a", hi: "#ffb0a0", glow: "#ff8a6a", r: 0.28, rare: true },  // улаан алт
  { v: 1000, w: 0.6, face: "#2fbfa4", rim: "#d9b030", hi: "#c8fff2", glow: "#7affe0", r: 0.3, rare: true },   // хаш
];
function coinType(v) { return COIN_TYPES.find(k => k.v === v) || COIN_TYPES[0]; }
function rollCoin() {
  let s = 0; for (const k of COIN_TYPES) s += k.w;
  let r = Math.random() * s; for (const k of COIN_TYPES) { if ((r -= k.w) < 0) return k.v; }
  return 5;
}
function drawCoin(c, t, v = 5) {
  // Зоос: зөөлөн эргэлдэнэ (тоо үргэлж уншигдана), тоо нь бүдүүн хар хүрээтэй цагаан
  const k = coinType(v), R = k.r * 1.22, sq = 0.84 + 0.16 * Math.abs(Math.cos(t * 3));
  if (k.rare) {                                                                                  // ховор зоосны туяа
    const p = 0.5 + 0.5 * Math.sin(t * 6);
    faint(c, 0.25 + 0.2 * p, () => oval(c, 0, 0, R * 1.9, R * 1.9, k.glow));
    for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * Math.PI / 2, L = R * (1.6 + 0.4 * p);
      faint(c, 0.6, () => stroke(c, [[Math.cos(a) * R * 1.1, Math.sin(a) * R * 1.1], [Math.cos(a) * L, Math.sin(a) * L]], 0.02, "#fffbe0", false)); }
  }
  c.save(); c.scale(sq, 1);
  if (typeof AtlasSprite !== "undefined" && AtlasSprite.ok) {                                    // зурмал зоос
    AtlasSprite.item(c, "coin" + v, R * 2.1);
    c.restore();
  } else {
  oval(c, 0.03, -0.012, R, R, k.rim);                                                            // зузаан ирмэг
  ball(c, 0, 0, R, R, k.face, 0, 1.5, 0.7);
  c.beginPath(); c.arc(0, 0, R * 0.84, 0, Math.PI * 2); c.lineWidth = R * 0.07; c.strokeStyle = k.rim; c.stroke();
  c.beginPath(); c.arc(0, 0, R * 0.74, 0, Math.PI * 2); c.lineWidth = R * 0.025; c.strokeStyle = k.hi; c.stroke();
  faint(c, 0.6, () => oval(c, -R * 0.42, R * 0.5, R * 0.28, R * 0.12, "#fffbe0", -0.7));
  c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.lineWidth = R * 0.06; c.strokeStyle = "rgba(40,20,6,.75)"; c.stroke();   // гадна хүрээ
  c.restore();
  }
  const s = String(v), fs = R * (s.length <= 2 ? 1.0 : s.length === 3 ? 0.8 : 0.62);
  c.save(); c.scale(1, -1); c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `900 ${fs}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  c.lineJoin = "round"; c.lineWidth = fs * 0.3; c.strokeStyle = "#2b1606"; c.strokeText(s, 0, fs * 0.07);
  c.fillStyle = "#ffffff"; c.fillText(s, 0, fs * 0.07);
  c.restore();
}
function drawHadag(c, t) {
  if (typeof AtlasSprite !== "undefined" && AtlasSprite.ok) { faint(c, 0.25, () => oval(c, 0, 0, 0.6, 0.36, "#bfe3ff")); AtlasSprite.item(c, "hadagI", 0.95, Math.sin(t * 5) * 0.03); return; }
  const w = Math.sin(t * 5) * 0.04;
  const H = [[-0.4, 0.1 + w], [-0.1, 0.16], [0.2, 0.12 - w], [0.42, 0.14 + w], [0.4, -0.12 + w], [0.15, -0.14 - w], [-0.15, -0.1], [-0.42, -0.12 - w]];
  faint(c, 0.25, () => oval(c, 0, 0, 0.6, 0.36, "#bfe3ff"));                             // туяа
  form(c, H, "#5fb0f5", { kt: 1.5, kb: 0.7, line: 0.01, lk: 0.6 });
  inside(c, H, () => {
    for (let i = 0; i < 4; i++) { const x = -0.28 + i * 0.2; faint(c, 0.5, () => stroke(c, [[x, 0.16], [x + 0.05 + w, 0.0], [x, -0.14]], 0.05, i % 2 ? "#3f8fd9" : "#bfe3ff")); } // нугалаас
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-0.2 + i * 0.2, 0.0, 0.04, 0, Math.PI * 2); c.lineWidth = 0.008; c.strokeStyle = "rgba(255,255,255,.7)"; c.stroke(); } // найман тахилын хээ
  });
  for (let i = -4; i <= 4; i++) stroke(c, [[i * 0.09, -0.12], [i * 0.09 + 0.012 + w * 0.3, -0.18], [i * 0.09, -0.24]], 0.012, "#e6f3ff");
}
function drawAirag(c) {
  if (typeof AtlasSprite !== "undefined" && AtlasSprite.ok) { AtlasSprite.item(c, "airagI", 0.66); return; }
  // модон аяга: мөнгөн хээтэй, дүүрэн айраг
  const BOWL = [[-0.3, 0.08], [-0.24, -0.12], [0.0, -0.18], [0.24, -0.12], [0.3, 0.08]];
  form(c, BOWL, "#b06a2e", { kt: 1.25, kb: 0.55 });
  inside(c, BOWL, () => {
    stroke(c, [[-0.28, 0.0], [0.0, -0.045], [0.28, 0.0]], 0.035, "#d9d2c0");
    stroke(c, [[-0.28, 0.0], [0.0, -0.045], [0.28, 0.0]], 0.008, "#8f8a7c");
    for (let i = -2; i <= 2; i++) oval(c, i * 0.1, -0.035 + Math.abs(i) * 0.012, 0.014, 0.014, "#8f8a7c");
    faint(c, 0.4, () => oval(c, -0.18, -0.06, 0.03, 0.07, "#fff", 0.3));
  });
  oval(c, 0, -0.17, 0.12, 0.03, "#7a4520");                                              // суурь
  oval(c, 0, 0.08, 0.3, 0.062, "#7a4520");
  oval(c, 0, 0.088, 0.265, 0.046, "#faf5e0");
  oval(c, 0.04, 0.08, 0.18, 0.026, "#efe6c4");
  oval(c, -0.1, 0.1, 0.07, 0.014, "#ffffff");
  for (const [x, y] of [[0.1, 0.095], [0.16, 0.08], [0.02, 0.07]]) oval(c, x, y, 0.012, 0.007, "#fff");   // хөөс
}
// Алтан ембүү (завь хэлбэртэй): зургаар зурна, гэрэлтэж, бага зэрэг хөвнө
const INGOT_IMG = (() => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg width="256" height="176" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 44"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#e0a521"/><stop offset="1" stop-color="#9c6508"/></linearGradient><radialGradient id="b" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffd24a"/><stop offset="1" stop-color="#c88a12"/></radialGradient></defs><ellipse cx="32" cy="40" rx="22" ry="3" fill="rgba(0,0,0,.25)"/><path d="M2 14C6 9 11 12 15 19H49C53 12 58 9 62 14C61 28 52 37 40 38H24C12 37 3 28 2 14Z" fill="url(#a)" stroke="#8a5606" stroke-width="1.2"/><path d="M5 15C8 12 11 14 14 20" fill="none" stroke="#fff3b0" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><ellipse cx="32" cy="19" rx="15" ry="11" fill="url(#b)" stroke="#8a5606" stroke-width="1.2"/><ellipse cx="27" cy="14" rx="5" ry="3" fill="#fffbe6" opacity=".75"/><path d="M15 26Q32 32 49 26" fill="none" stroke="#a8700c" stroke-width="1" opacity=".6"/></svg>'); return i; })();
function drawIngot(c, t) {
  faint(c, 0.3 + 0.15 * Math.sin(t * 5), () => oval(c, 0, 0.02, 0.62, 0.42, "#fff3b0"));
  if (INGOT_IMG.complete && INGOT_IMG.naturalWidth) {
    const w = 0.86, h = w * 44 / 64, bob = 0.025 * Math.sin(t * 3);
    c.save(); c.translate(0, 0.02 + bob); c.rotate(0.06 * Math.sin(t * 2)); c.scale(1, -1); c.drawImage(INGOT_IMG, -w / 2, -h / 2, w, h); c.restore();
  } else {
    const B = [[-0.42, 0.06], [-0.3, -0.14], [0.3, -0.14], [0.42, 0.06], [0.24, 0.0], [-0.24, 0.0]];
    form(c, B, "#d9a520", { kt: 1.35, kb: 0.62 });
    oval(c, 0, 0.06, 0.22, 0.12, "#f2c94c"); oval(c, 0, 0.09, 0.15, 0.07, "#ffe48a");
  }
  const s2 = 0.5 + 0.5 * Math.sin(t * 7);
  faint(c, s2, () => { stroke(c, [[0.22, 0.24], [0.34, 0.24]], 0.012, "#fff", false); stroke(c, [[0.28, 0.18], [0.28, 0.3]], 0.012, "#fff", false); });
}
function drawChest(c, t) {
  faint(c, 0.22 + 0.1 * Math.sin(t * 6), () => oval(c, 0, 0, 0.7, 0.55, "#fff3b0"));     // туяа
  if (typeof AtlasSprite !== "undefined" && AtlasSprite.ok) { AtlasSprite.item(c, "chestI", 0.9); return; }
  const BOX = [[-0.4, -0.25], [-0.42, 0.05], [0.42, 0.05], [0.4, -0.25]], LID = [[-0.42, 0.05], [-0.38, 0.22], [0.0, 0.3], [0.38, 0.22], [0.42, 0.05]];
  form(c, BOX, "#8a5a2b", { kb: 0.6 });
  inside(c, BOX, () => { for (let i = 0; i < 4; i++) stroke(c, [[-0.42, -0.18 + i * 0.065], [0.42, -0.18 + i * 0.065]], 0.007, "rgba(40,22,8,.5)", false); });
  form(c, LID, "#73482a", { kt: 1.4, kb: 0.7 });
  inside(c, LID, () => { for (let i = 0; i < 3; i++) stroke(c, [[-0.4, 0.1 + i * 0.055], [0.0, 0.13 + i * 0.06], [0.4, 0.1 + i * 0.055]], 0.007, "rgba(40,22,8,.5)"); });
  // төмөр бүс, хадаас, цоож
  for (const x of [-0.25, 0.25]) { stroke(c, [[x, -0.25], [x, 0.0], [x, 0.26]], 0.05, "#c99a2a", false); stroke(c, [[x - 0.012, -0.25], [x - 0.012, 0.26]], 0.01, "#ffe48a", false); for (const y of [-0.18, -0.05, 0.12]) oval(c, x, y, 0.01, 0.01, "#7a5a10"); }
  stroke(c, [[-0.42, 0.05], [0.0, 0.06], [0.42, 0.05]], 0.045, "#c99a2a");
  stroke(c, [[-0.42, 0.062], [0.0, 0.072], [0.42, 0.062]], 0.01, "#ffe48a");
  ball(c, 0, 0.0, 0.065, 0.075, "#f2c64a"); oval(c, 0, 0.005, 0.02, 0.022, "#4a3010"); c.fillStyle = "#4a3010"; c.fillRect(-0.007, -0.04, 0.014, 0.04);
}

// ---------------------------------------------------------------------
// МАШИНУУД (Улаанбаатар): зүүн тийш, тоглогч руу ирж байгаа
// ---------------------------------------------------------------------
function wheel(c, x, r, t) {
  oval(c, x, r, r, r, "#151517");
  c.beginPath(); c.arc(x, r, r * 0.82, 0, Math.PI * 2); c.lineWidth = r * 0.06; c.strokeStyle = "#2c2c30"; c.stroke();
  ball(c, x, r, r * 0.6, r * 0.6, "#b4bac0", 0, 1.5, 0.6);
  const a = -t * 14;
  c.lineCap = "butt";
  for (let i = 0; i < 5; i++) {
    const ang = a + i * Math.PI * 2 / 5;
    c.beginPath(); c.moveTo(x + Math.cos(ang) * r * 0.14, r + Math.sin(ang) * r * 0.14); c.lineTo(x + Math.cos(ang) * r * 0.55, r + Math.sin(ang) * r * 0.55);
    c.lineWidth = r * 0.13; c.strokeStyle = "#565c63"; c.stroke();
  }
  oval(c, x, r, r * 0.14, r * 0.14, "#e3e7ea");
}
function headlight(c, x, y, r) {
  faint(c, 0.28, () => blob(c, [[x, y + r], [x - 1.1, y + 0.16], [x - 1.2, y - 0.3], [x, y - r]], "#fff6c8"));   // гэрлийн туяа
  oval(c, x, y, r, r * 0.8, "#fffbe6"); oval(c, x, y, r * 0.5, r * 0.4, "#fff");
}
// Шил: тэнгэрийн тусгалтай
function glass(c, pts) {
  form(c, pts, "#8fc4e6", { kt: 1.45, kb: 0.55, line: 0.012, lk: 0.3 });
  inside(c, pts, () => faint(c, 0.4, () => { const x = pts[0][0], y = pts[0][1]; blob(c, [[x + 0.02, y], [x + 0.09, y + 0.3], [x + 0.15, y + 0.3], [x + 0.08, y]], "#fff"); }));
}
// Суудлын машин
const CAR_BODY = [[-0.82, 0.18], [-0.84, 0.46], [-0.55, 0.56], [-0.3, 0.86], [0.35, 0.88], [0.62, 0.6], [0.82, 0.52], [0.82, 0.18]];
function drawCar(c, t, color) {
  const body = color || "#c0392b";
  form(c, CAR_BODY, body, { kt: 1.45, kb: 0.55 });
  inside(c, CAR_BODY, () => {
    faint(c, 0.5, () => stroke(c, [[-0.5, 0.6], [-0.26, 0.86], [0.34, 0.87]], 0.02, "#fff"));                 // дээврийн гялбаа
    faint(c, 0.35, () => stroke(c, [[-0.8, 0.47], [0.0, 0.5], [0.8, 0.49]], 0.025, "#fff"));
    c.fillStyle = "#1c1c1f"; c.fillRect(-0.9, 0.14, 1.8, 0.09);                                               // доод хамгаалалт
  });
  glass(c, [[-0.5, 0.57], [-0.27, 0.83], [-0.22, 0.58]]);                                // салхины шил
  glass(c, [[-0.2, 0.58], [-0.17, 0.81], [0.0, 0.81], [0.0, 0.58]]);
  glass(c, [[0.05, 0.58], [0.05, 0.81], [0.3, 0.81], [0.48, 0.58]]);
  stroke(c, [[0.02, 0.56], [0.03, 0.4], [0.02, 0.24]], 0.008, "rgba(0,0,0,.4)");           // хаалганы зааг
  stroke(c, [[-0.24, 0.57], [-0.26, 0.4], [-0.3, 0.26]], 0.008, "rgba(0,0,0,.4)");
  stroke(c, [[0.5, 0.57], [0.52, 0.42], [0.5, 0.36]], 0.008, "rgba(0,0,0,.4)");
  for (const x of [-0.16, 0.12]) stroke(c, [[x, 0.5], [x + 0.08, 0.5]], 0.018, "#d7dbe0", false);   // бариул
  blob(c, [[-0.28, 0.6], [-0.36, 0.62], [-0.35, 0.56], [-0.28, 0.56]], tone(body, 0.7));  // толь
  for (const x of [-0.5, 0.5]) { c.beginPath(); c.arc(x, 0.17, 0.21, 0, Math.PI); c.fillStyle = "#101012"; c.fill(); }   // дугуйн нүх
  headlight(c, -0.8, 0.4, 0.05);
  oval(c, 0.8, 0.4, 0.03, 0.05, "#d6261f"); oval(c, 0.8, 0.41, 0.015, 0.02, "#ff8a80");
  c.fillStyle = "#f4f4f0"; c.fillRect(-0.87, 0.24, 0.05, 0.06);                            // улсын дугаар
  wheel(c, -0.5, 0.17, t); wheel(c, 0.5, 0.17, t);
}
// Хурдан такси
const TAXI_BODY = [[-0.75, 0.16], [-0.78, 0.42], [-0.45, 0.5], [-0.22, 0.74], [0.3, 0.76], [0.55, 0.52], [0.76, 0.46], [0.76, 0.16]];
function drawTaxi(c, t) {
  // хурдны зураас
  for (let i = 0; i < 4; i++) faint(c, 0.6 - i * 0.1, () => stroke(c, [[0.82 + i * 0.04, 0.22 + i * 0.13], [1.5 + i * 0.1 + Math.sin(t * 20 + i) * 0.08, 0.22 + i * 0.13]], 0.022, "#fff", false));
  form(c, TAXI_BODY, "#f2c230", { kt: 1.5, kb: 0.6 });
  inside(c, TAXI_BODY, () => {
    for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? "#1c1c1f" : "#f6f6f2"; c.fillRect(-0.74 + i * 0.135, 0.33, 0.135, 0.05); c.fillStyle = i % 2 ? "#f6f6f2" : "#1c1c1f"; c.fillRect(-0.74 + i * 0.135, 0.28, 0.135, 0.05); }
    faint(c, 0.5, () => stroke(c, [[-0.42, 0.52], [-0.2, 0.74], [0.3, 0.75]], 0.018, "#fff"));
    c.fillStyle = "#1c1c1f"; c.fillRect(-0.9, 0.12, 1.8, 0.085);
  });
  glass(c, [[-0.42, 0.51], [-0.2, 0.71], [-0.17, 0.52]]);
  glass(c, [[-0.14, 0.52], [-0.11, 0.7], [0.08, 0.7], [0.08, 0.52]]);
  glass(c, [[0.13, 0.52], [0.13, 0.7], [0.28, 0.7], [0.43, 0.52]]);
  stroke(c, [[0.105, 0.5], [0.11, 0.38], [0.1, 0.22]], 0.008, "rgba(0,0,0,.4)");
  // дээврийн гэрэлт самбар
  form(c, [[-0.08, 0.755], [-0.06, 0.87], [0.16, 0.87], [0.18, 0.755]], "#fff3a8", { kt: 1.3, kb: 0.8, line: 0.012, lk: 0.3 });
  for (let i = 0; i < 4; i++) { c.fillStyle = "#1c1c1f"; c.fillRect(-0.04 + i * 0.05, 0.79, 0.028, 0.05); }
  for (const x of [-0.45, 0.48]) { c.beginPath(); c.arc(x, 0.16, 0.2, 0, Math.PI); c.fillStyle = "#101012"; c.fill(); }
  headlight(c, -0.74, 0.36, 0.05);
  oval(c, 0.75, 0.36, 0.025, 0.045, "#d6261f");
  wheel(c, -0.45, 0.16, t * 1.5); wheel(c, 0.48, 0.16, t * 1.5);
}
// Хотын автобус: цонх бүрт зорчигчийн бараан дүрс, хаалга, чиглэлийн самбар
const BUS_BODY = [[-1.22, 0.2], [-1.24, 1.4], [-1.1, 1.56], [1.2, 1.56], [1.24, 1.4], [1.24, 0.2]];
function drawBus(c, t) {
  form(c, BUS_BODY, "#2f6db3", { kt: 1.35, kb: 0.6 });
  inside(c, BUS_BODY, () => {
    c.fillStyle = "#e9eef3"; c.fillRect(-1.3, 0.56, 2.6, 0.11);
    c.fillStyle = "#d9a520"; c.fillRect(-1.3, 0.52, 2.6, 0.035);
    c.fillStyle = "#1a2636"; c.fillRect(-1.3, 0.14, 2.6, 0.1);
    faint(c, 0.4, () => { c.fillStyle = "#fff"; c.fillRect(-1.3, 1.5, 2.6, 0.03); });
    // цонхны эгнээ
    c.fillStyle = "#16202c"; c.fillRect(-1.0, 0.78, 2.16, 0.6);
    for (let i = 0; i < 6; i++) {
      const x = -0.96 + i * 0.36, g = c.createLinearGradient(0, 1.34, 0, 0.82); g.addColorStop(0, "#cfeaf8"); g.addColorStop(1, "#7fb4d6");
      c.fillStyle = g; c.fillRect(x, 0.82, 0.31, 0.52);
      if (i !== 0) { oval(c, x + 0.1 + (i % 2) * 0.1, 0.98, 0.05, 0.06, "rgba(20,30,45,.55)"); c.fillStyle = "rgba(20,30,45,.55)"; c.fillRect(x + 0.03 + (i % 2) * 0.1, 0.82, 0.14, 0.11); } // зорчигч
      faint(c, 0.35, () => blob(c, [[x + 0.03, 0.82], [x + 0.12, 1.34], [x + 0.19, 1.34], [x + 0.1, 0.82]], "#fff"));
    }
  });
  glass(c, [[-1.22, 0.76], [-1.2, 1.4], [-1.07, 1.4], [-1.07, 0.76]]);                    // урд шил
  // хаалга (хоёр хавтас)
  c.fillStyle = "#1f4f86"; c.fillRect(-0.99, 0.24, 0.3, 0.56);
  c.fillStyle = "#9cc9e6"; c.fillRect(-0.97, 0.42, 0.12, 0.34); c.fillRect(-0.83, 0.42, 0.12, 0.34);
  stroke(c, [[-0.84, 0.24], [-0.84, 0.8]], 0.012, "#12314f", false);
  // чиглэлийн самбар
  c.fillStyle = "#111"; c.fillRect(-1.2, 1.41, 0.52, 0.11);
  for (let i = 0; i < 7; i++) { c.fillStyle = "#ffb92e"; c.fillRect(-1.17 + i * 0.066, 1.435, i % 3 === 2 ? 0.02 : 0.045, 0.06); }
  for (const x of [-0.75, 0.8]) { c.beginPath(); c.arc(x, 0.22, 0.27, 0, Math.PI); c.fillStyle = "#101012"; c.fill(); }
  headlight(c, -1.22, 0.42, 0.05); oval(c, -1.22, 0.32, 0.025, 0.03, "#ff9a2e");
  blob(c, [[-1.24, 1.3], [-1.36, 1.26], [-1.36, 1.12], [-1.3, 1.12]], "#1a2636");        // толь
  wheel(c, -0.75, 0.22, t); wheel(c, 0.8, 0.22, t);
}

// Мотоцикл (хотын замын "цуваа" үйл явдалд): урагш бөхийсөн дуулгатай жолооч
function drawMoto(c, t) {
  for (let i = 0; i < 3; i++) faint(c, 0.5 - i * 0.12, () => stroke(c, [[0.7 + i * 0.05, 0.3 + i * 0.17], [1.25 + i * 0.1 + Math.sin(t * 20 + i) * 0.07, 0.3 + i * 0.17]], 0.02, "#fff", false)); // хурдны зураас
  wheel(c, -0.44, 0.2, t * 1.4); wheel(c, 0.44, 0.2, t * 1.4);
  stroke(c, [[-0.44, 0.2], [-0.36, 0.42], [-0.26, 0.6]], 0.035, "#b9c0c6", false);          // урд сэрээ
  stroke(c, [[0.44, 0.2], [0.2, 0.26], [0.0, 0.3]], 0.04, "#3a3f45", false);                // хойд сэрээ
  form(c, [[-0.3, 0.3], [-0.26, 0.5], [0.2, 0.5], [0.3, 0.3], [0.0, 0.2]], "#2b2f34", { kt: 1.5, kb: 0.7 });   // хөдөлгүүр
  for (let i = 0; i < 4; i++) stroke(c, [[-0.18 + i * 0.07, 0.26], [-0.18 + i * 0.07, 0.42]], 0.012, "#8a9096", false);
  stroke(c, [[0.1, 0.28], [0.4, 0.3], [0.62, 0.36]], 0.045, "#c9ced3");                     // яндан
  form(c, [[-0.32, 0.5], [-0.26, 0.7], [0.0, 0.68], [0.08, 0.5]], "#c0182c", { kt: 1.5, kb: 0.6 });            // шатахууны сав
  faint(c, 0.5, () => stroke(c, [[-0.26, 0.64], [-0.12, 0.67], [-0.02, 0.64]], 0.02, "#fff"));
  form(c, [[0.04, 0.5], [0.06, 0.6], [0.4, 0.6], [0.5, 0.52], [0.36, 0.46]], "#1c1c1f", { kt: 1.6, line: 0.01 }); // суудал
  form(c, [[0.4, 0.5], [0.5, 0.62], [0.62, 0.58], [0.5, 0.44]], "#c0182c", { kb: 0.6 });   // хойд хаалт
  oval(c, 0.6, 0.56, 0.02, 0.03, "#ff5a4a");
  form(c, [[-0.36, 0.62], [-0.42, 0.8], [-0.3, 0.84], [-0.24, 0.66]], "#c0182c", { kb: 0.6 }); // урд хаалт
  blob(c, [[-0.36, 0.8], [-0.32, 0.94], [-0.26, 0.82]], "rgba(170,215,240,.7)");            // салхины шил
  headlight(c, -0.42, 0.7, 0.045);
  // жолооч
  stroke(c, [[0.22, 0.62], [0.02, 0.5], [0.04, 0.3]], 0.1, "#2a3340");                      // хөл
  form(c, [[-0.02, 0.24], [-0.04, 0.33], [0.1, 0.34], [0.12, 0.24]], "#15171a", { line: 0 }); // гутал
  form(c, [[0.32, 0.6], [0.3, 0.84], [0.08, 1.0], [-0.1, 0.96], [0.0, 0.8], [0.12, 0.6]], "#34485e", { kt: 1.3, kb: 0.65 }); // хүрэм
  stroke(c, [[0.2, 0.72], [0.14, 0.86], [0.02, 0.95]], 0.012, "rgba(0,0,0,.3)");
  stroke(c, [[-0.02, 0.9], [-0.16, 0.8], [-0.27, 0.76]], 0.075, "#34485e");                  // гар
  oval(c, -0.28, 0.76, 0.035, 0.035, "#15171a");
  stroke(c, [[-0.26, 0.6], [-0.28, 0.7], [-0.3, 0.78]], 0.02, "#8a9096", false);             // жолоо
  ball(c, -0.1, 1.02, 0.11, 0.105, "#e8e8ea", 0, 1.2, 0.6);                                  // дуулга
  blob(c, [[-0.2, 1.05], [-0.21, 0.97], [-0.12, 0.95], [-0.1, 1.04]], "#15202c");           // нүдний шил
  faint(c, 0.5, () => stroke(c, [[-0.19, 1.03], [-0.16, 1.04], [-0.13, 1.03]], 0.008, "#9fd0e8"));
  stroke(c, [[-0.2, 1.08], [-0.1, 1.13], [0.0, 1.08]], 0.02, "#c0182c");
}

// =====================================================================
// АРЫН ДЭВСГЭРИЙН МОНГОЛ БАЙГАЛЬ (алсад харагдана, тоглоомд саад болохгүй)
// =====================================================================
// Гэр: бүслүүр, өрх, тооно, хээтэй хаалга, яндангийн утаа
function drawGer(c, t, snow) {
  const WALL = [[-0.85, 0.0], [-0.86, 0.62], [0.86, 0.62], [0.85, 0.0]], ROOF = [[-0.95, 0.6], [-0.5, 0.86], [0.0, 1.0], [0.5, 0.86], [0.95, 0.6]];
  // хана: цилиндр мэт хажуугийн сүүдэр
  const g = c.createLinearGradient(-0.86, 0, 0.86, 0); g.addColorStop(0, "#bdb4a2"); g.addColorStop(0.35, "#f6f1e6"); g.addColorStop(0.7, "#e6dfd0"); g.addColorStop(1, "#a9a08e");
  smoothPath(c, WALL); c.fillStyle = g; c.fill();
  inside(c, WALL, () => {
    for (let i = 0; i < 9; i++) stroke(c, [[-0.8 + i * 0.2, 0.0], [-0.8 + i * 0.2, 0.62]], 0.006, "rgba(120,105,80,.25)", false);
    for (const y of [0.17, 0.47]) { stroke(c, [[-0.86, y + 0.01], [0, y - 0.02], [0.86, y + 0.01]], 0.035, "#7a4e30"); stroke(c, [[-0.86, y + 0.02], [0, y - 0.01], [0.86, y + 0.02]], 0.008, "#b07a50"); }
  });
  const g2 = c.createLinearGradient(-0.95, 0, 0.95, 0); const r0 = snow ? "#ffffff" : "#efe7d8", r1 = snow ? "#c5d3e6" : "#b3a892";
  g2.addColorStop(0, r1); g2.addColorStop(0.38, r0); g2.addColorStop(1, r1);
  smoothPath(c, ROOF); c.fillStyle = g2; c.fill();
  inside(c, ROOF, () => {
    if (!snow) for (let i = 0; i < 8; i++) stroke(c, [[0.0, 1.0], [-0.9 + i * 0.26, 0.6]], 0.007, "rgba(120,105,80,.3)", false);       // дээврийн оосор
    stroke(c, [[-0.95, 0.62], [0, 0.67], [0.95, 0.62]], 0.03, snow ? "#dfe8f4" : "#c2281e");
  });
  form(c, [[-0.2, 0.93], [-0.1, 1.03], [0.1, 1.03], [0.2, 0.93]], snow ? "#f2f6fb" : "#b5452a", { line: 0.008 });   // өрх, тооно
  // хаалга: улбар шар, хээтэй
  c.fillStyle = "#6b3a18"; c.fillRect(-0.19, 0.0, 0.38, 0.46);
  const dg = c.createLinearGradient(0, 0.43, 0, 0); dg.addColorStop(0, "#e88a3a"); dg.addColorStop(1, "#b85a1a");
  c.fillStyle = dg; c.fillRect(-0.16, 0.0, 0.32, 0.43);
  c.lineWidth = 0.012; c.strokeStyle = "#f2c230"; c.strokeRect(-0.12, 0.04, 0.24, 0.35);
  for (const y of [0.13, 0.3]) { c.beginPath(); c.moveTo(0, y + 0.06); c.lineTo(0.06, y); c.lineTo(0, y - 0.06); c.lineTo(-0.06, y); c.closePath(); c.strokeStyle = "#2f6db3"; c.stroke(); }
  // яндан, утаа
  stroke(c, [[0.3, 0.9], [0.3, 1.1], [0.3, 1.27]], 0.055, "#4a4a4a", false); stroke(c, [[0.285, 0.9], [0.285, 1.27]], 0.012, "#8a8a8a", false);
  for (let i = 0; i < 4; i++) {
    const k = ((t || 0) * 0.35 + i / 4) % 1;
    oval(c, 0.32 - k * 0.5 + Math.sin(k * 6 + i) * 0.04, 1.3 + k * 1.0, 0.07 + k * 0.17, 0.055 + k * 0.11, `rgba(225,225,225,${0.5 * (1 - k)})`);
  }
}
// Овоо: чулуу бүр гэрэл сүүдэртэй, хадаг салхинд хийснэ
function drawOvoo(c, t, snow) {
  form(c, [[-0.6, 0], [-0.45, 0.35], [-0.15, 0.62], [0.15, 0.64], [0.45, 0.35], [0.6, 0]], "#77736d", { line: 0 });
  for (let i = 0; i < 16; i++) {
    const row = i < 6 ? 0 : i < 11 ? 1 : i < 14 ? 2 : 3, n = [6, 5, 3, 2][row], j = i - [0, 6, 11, 14][row];
    const wRow = [0.5, 0.37, 0.22, 0.1][row], x = n > 1 ? -wRow + j * (2 * wRow / (n - 1)) : 0, y = 0.07 + row * 0.15;
    ball(c, x + (rnd(i) - 0.5) * 0.04, y, 0.1 + rnd(i + 4) * 0.03, 0.075, [0.6 + rnd(i) * 0.12, 0.58 + rnd(i) * 0.1, 0.55 + rnd(i) * 0.08], rnd(i) - 0.5, 1.25, 0.6);
  }
  if (snow) blob(c, [[-0.4, 0.4], [-0.15, 0.64], [0.15, 0.66], [0.4, 0.4], [0, 0.5]], "#ffffff");
  stroke(c, [[0, 0.55], [0.02, 1.1], [0, 1.52]], 0.04, "#5a3d24", false); stroke(c, [[-0.012, 0.55], [0.008, 1.1], [-0.012, 1.52]], 0.01, "#8a6238", false);
  const f = Math.sin((t || 0) * 6) * 0.06;
  for (const [y, colr] of [[1.44, "#4d9de0"], [1.34, "#ffffff"], [1.24, "#e8c34a"], [1.14, "#4d9de0"]]) {
    stroke(c, [[0.01, y], [-0.25, y - 0.04 + f], [-0.52, y - 0.12 + f * 1.5]], 0.045, colr);
    faint(c, 0.35, () => stroke(c, [[0.01, y - 0.015], [-0.25, y - 0.055 + f], [-0.52, y - 0.135 + f * 1.5]], 0.012, "#123"));
  }
}
// Алсын сүрэг: бэлчиж буй хонь, ямаа, морь
function drawHerd(c, t) {
  for (const [i, [x, y]] of [[-1.2, 0], [-0.7, 0.05], [-0.2, 0], [0.4, 0.03], [0.9, 0]].entries()) {
    const goat = i === 3, wool = goat ? "#8a7a68" : "#f1ece0";
    stroke(c, [[x - 0.08, y + 0.08], [x - 0.08, y - 0.04]], 0.022, "#3d2a1d", false); stroke(c, [[x + 0.08, y + 0.08], [x + 0.08, y - 0.04]], 0.022, "#3d2a1d", false);
    stroke(c, [[x - 0.03, y + 0.08], [x - 0.03, y - 0.04]], 0.02, "#2a1c12", false); stroke(c, [[x + 0.12, y + 0.08], [x + 0.12, y - 0.04]], 0.02, "#2a1c12", false);
    ball(c, x, y + 0.15, 0.17, 0.115, wool, 0, 1.1, 0.72);
    const down = i % 2 === 0; // өвс идэж буй
    ball(c, x - 0.18, y + (down ? 0.06 : 0.18), 0.06, 0.05, goat ? "#6a5a4a" : "#4a3020");
    if (goat) { stroke(c, [[x - 0.17, y + 0.22], [x - 0.13, y + 0.3], [x - 0.08, y + 0.3]], 0.014, "#3d3024"); stroke(c, [[x - 0.2, y + 0.14], [x - 0.2, y + 0.08]], 0.012, "#d9d0c0", false); }
  }
  c.save(); c.translate(1.7, 0); c.scale(-0.45, 0.45); drawHorse(c, { id: "far", body: [0.45, 0.3, 0.18], mane: [0.2, 0.12, 0.06] }, 2.2, 0, { wind: 0, tack: false }); c.restore();
}
// Мод: хус (цагаан холтос, шар навч), нарс (цастай), шинэс (намар шарласан)
function drawTree(c, t, kind) {
  if (kind === "birch") {
    stroke(c, [[0, 0], [0.03, 0.8], [0, 1.5]], 0.11, "#cfc8ba", false); stroke(c, [[-0.02, 0], [0.01, 0.8], [-0.02, 1.5]], 0.06, "#f6f2ea", false);
    for (const y of [0.2, 0.42, 0.6, 0.85, 1.05, 1.25]) stroke(c, [[-0.05 + rnd(y) * 0.03, y], [0.0, y + 0.012], [0.03 + rnd(y + 1) * 0.02, y]], 0.022, "#2b2b2b");
    stroke(c, [[0, 0.9], [-0.2, 1.1], [-0.3, 1.3]], 0.03, "#cfc8ba"); stroke(c, [[0, 1.1], [0.2, 1.25], [0.3, 1.4]], 0.03, "#cfc8ba");
    for (const [x, y, r] of [[0, 1.4, 0.3], [-0.3, 1.5, 0.32], [0.32, 1.52, 0.34], [0, 1.75, 0.45]]) ball(c, x, y, r, r * 0.85, "#d9a22c", 0, 1.3, 0.62);
    for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.28, rr = Math.sqrt(rnd(i + 50)) * 0.55; oval(c, Math.cos(a) * rr, 1.6 + Math.sin(a) * rr * 0.7, 0.035, 0.022, i % 3 ? "#f2c84a" : "#c9781e", a); }
  } else if (kind === "pine") {
    stroke(c, [[0, 0], [0, 0.3], [0, 0.5]], 0.13, "#4a3020", false); stroke(c, [[-0.03, 0], [-0.03, 0.5]], 0.03, "#7a5236", false);
    for (const [i, [y, w]] of [[0.3, 0.7], [0.75, 0.55], [1.15, 0.4], [1.5, 0.25]].entries()) {
      const T = [[-w, y], [-w * 0.3, y + 0.34], [0, y + 0.62], [w * 0.3, y + 0.34], [w, y]];
      form(c, T, "#2f5d3a", { kt: 1.25, kb: 0.55, line: 0 });
      inside(c, T, () => hairs(c, -w, y, w, y + 0.5, 30, i * 9, 0.09, -1.57, 0.9, 0.012, "#1c3d24", 0.6));
      blob(c, [[-w * 0.7, y + 0.2], [-w * 0.2, y + 0.42], [0, y + 0.62], [w * 0.25, y + 0.4], [w * 0.5, y + 0.22], [0, y + 0.34]], "#ffffff");   // цас
      blob(c, [[w * 0.0, y + 0.32], [w * 0.5, y + 0.22], [w * 0.25, y + 0.4]], "#cfdcee");
    }
  } else { // шинэс
    stroke(c, [[0, 0], [0, 0.4], [0, 1.9]], 0.1, "#4a3020", false); stroke(c, [[-0.02, 0], [-0.02, 0.7]], 0.025, "#7a5236", false);
    for (const [i, [y, w]] of [[0.35, 0.65], [0.8, 0.5], [1.2, 0.36], [1.55, 0.2]].entries()) {
      const T = [[-w, y], [-w * 0.3, y + 0.3], [0, y + 0.58], [w * 0.3, y + 0.3], [w, y]];
      form(c, T, "#d48a2a", { kt: 1.3, kb: 0.6, line: 0 });
      inside(c, T, () => { hairs(c, -w, y, w, y + 0.5, 34, i * 7 + 2, 0.09, -1.57, 1.0, 0.012, "#8f5212", 0.55); hairs(c, -w, y + 0.1, w * 0.4, y + 0.55, 20, i * 5, 0.08, -1.57, 1.0, 0.012, "#ffd36a", 0.6); });
    }
  }
}
function drawCaravan(c, t) {
  for (let i = 0; i < 3; i++) {
    if (i < 2) stroke(c, [[-1.4 + i * 1.4 + 0.36, 0.6], [-1.4 + i * 1.4 + 0.6, 0.66], [-1.4 + (i + 1) * 1.4 - 0.56, 0.84]], 0.012, "#c9b48a");   // хөтөлсөн бурантаг
    c.save(); c.translate(-1.4 + i * 1.4, 0); c.scale(0.5, 0.5); drawCamel(c, (t || 0) + i);
    if (i > 0) { // ачаа
      form(c, [[-0.3, 1.5], [-0.34, 1.9], [0.48, 1.9], [0.5, 1.5]], i === 1 ? "#9b2d20" : "#2f5fa8", { kb: 0.6 });
      stroke(c, [[-0.1, 1.5], [-0.1, 1.9]], 0.03, "#e0b34a", false); stroke(c, [[0.28, 1.5], [0.28, 1.9]], 0.03, "#e0b34a", false);
    }
    c.restore();
  }
}
// Элсэн манхан: нартай ба сүүдэртэй тал, салхины долгион
function drawDune(c) {
  const D = [[-1.6, 0], [-0.6, 0.55], [0.3, 0.8], [1.6, 0]];
  form(c, D, "#e2bf82", { kt: 1.2, kb: 0.85, line: 0 });
  inside(c, D, () => {
    blob(c, [[0.24, 0.84], [0.5, 0.4], [0.3, 0.0], [1.7, 0.0], [1.0, 0.5]], "rgba(150,105,50,.38)");     // сүүдэртэй тал
    for (let i = 0; i < 5; i++) stroke(c, [[-1.3 + i * 0.1, 0.06 + i * 0.07], [-0.6 + i * 0.1, 0.16 + i * 0.09], [0.1 + i * 0.03, 0.1 + i * 0.1]], 0.008, "rgba(150,105,50,.3)");
  });
}
// Улаанбаатар: далбаа хэлбэрийн шилэн цамхаг ба гэр хороолол
function drawTower(c) {
  const T = [[-0.55, 0], [-0.58, 4.6], [-0.1, 5.8], [0.45, 4.4], [0.62, 0]];
  const g = c.createLinearGradient(-0.6, 0, 0.65, 0); g.addColorStop(0, "#5f8fb4"); g.addColorStop(0.35, "#a9d0e8"); g.addColorStop(0.6, "#7fb0d0"); g.addColorStop(1, "#4f7896");
  smoothPath(c, T); c.fillStyle = g; c.fill();
  inside(c, T, () => {
    for (let y = 0.2; y < 5.8; y += 0.22) stroke(c, [[-0.6, y], [0, y + 0.05], [0.65, y]], 0.012, "rgba(255,255,255,.35)");
    for (let x = -0.45; x < 0.6; x += 0.18) stroke(c, [[x, 0], [x * 0.9, 3], [x * 0.5 - 0.05, 5.8]], 0.008, "rgba(20,50,80,.3)");
    faint(c, 0.3, () => blob(c, [[-0.3, 0], [-0.36, 4.4], [-0.16, 5.2], [-0.1, 4.2], [-0.08, 0]], "#fff"));          // шилний тусгал
  });
  stroke(c, [[-0.1, 5.7], [-0.1, 6.1], [-0.1, 6.45]], 0.04, "#5d6670", false);
  oval(c, -0.1, 6.48, 0.035, 0.035, "#d6261f");
}
function drawGerDistrict(c, t) {
  form(c, [[-2.4, 0], [-1.2, 0.9], [0.4, 1.3], [2.4, 0]], "#8b8f86", { kt: 1.15, kb: 0.8, line: 0 });
  for (const [x, y, w, colr] of [[-1.0, 0.62, 0.42, "#c9a27a"], [0.65, 0.78, 0.46, "#b8c2cc"], [1.45, 0.4, 0.4, "#c4b48a"]]) { // жижиг байшин, өнгөт дээвэр
    c.fillStyle = colr; c.fillRect(x - w / 2, y, w, 0.2);
    blob(c, [[x - w / 2 - 0.04, y + 0.2], [x, y + 0.36], [x + w / 2 + 0.04, y + 0.2]], x < 0 ? "#3f8f5a" : x < 1 ? "#b3452e" : "#3a6ea8");
    c.fillStyle = "#3a4450"; c.fillRect(x - 0.05, y + 0.05, 0.1, 0.09);
  }
  for (const [x, y] of [[-1.4, 0.5], [-0.6, 0.85], [0.2, 0.95], [1.1, 0.6]]) {
    c.save(); c.translate(x, y); c.scale(0.28, 0.28); drawGer(c, t, false); c.restore();
  }
  // хашаа, цахилгааны шон
  for (let i = 0; i < 26; i++) { const x = -1.9 + i * 0.15, y = 0.32 + 0.5 * Math.sin((x + 2.2) * 0.75); stroke(c, [[x, y], [x, y + 0.16]], 0.05, i % 2 ? "#7a6248" : "#8f745a", false); }
  for (const x of [-1.7, -0.2, 1.3]) { const y = 0.5 + 0.5 * Math.sin((x + 2.2) * 0.75); stroke(c, [[x, y], [x, y + 0.9]], 0.03, "#4a3a2c", false); stroke(c, [[x - 0.1, y + 0.82], [x + 0.1, y + 0.82]], 0.02, "#4a3a2c", false); }
  stroke(c, [[-1.7, 1.2], [-0.95, 1.2], [-0.2, 1.72]], 0.006, "rgba(30,30,30,.6)"); stroke(c, [[-0.2, 1.72], [0.55, 1.5], [1.3, 1.78]], 0.006, "rgba(30,30,30,.6)");
}
const PROP_FN = { ger: drawGer, gerSnow: (c, t) => drawGer(c, t, true), ovoo: drawOvoo, ovooSnow: (c, t) => drawOvoo(c, t, true), herd: drawHerd,
  larch: drawTree, birch: (c, t) => drawTree(c, t, "birch"), pine: (c, t) => drawTree(c, t, "pine"), caravan: drawCaravan, dune: drawDune,
  tower: drawTower, gerDistrict: drawGerDistrict };
