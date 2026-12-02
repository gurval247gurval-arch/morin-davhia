// js/art.js — Зургийн туслах функцууд, морь, морьтон (гэрэл сүүдэр, үсний бүтэцтэй)
"use strict";

// =====================================================================
// Бүх функц "локал нэгж"-ээр зурна: x — баруун тийш, y — дээш, газар y = 0.
// Дуудахын өмнө c.translate(...) ба c.scale(нэгж, -нэгж) хийсэн байх ёстой
// (тоглоомд Player.draw, Spawner.draw; дэлгүүрт урьдчилан харах зураг үүнийг хийнэ).
// Дүрс бүр: муруй хэлбэр + дээрээс тусах гэрлийн градиент + нарийн хүрээ + бүтэц (үс, ноос, холтос).
// Бусад амьтан — js/animals.js, саад, эд зүйл, машин, байгаль — js/objects.js.
// =====================================================================
const col = (c, k = 1) => Array.isArray(c) ? rgb(k === 1 ? c : c.map(v => Math.min(1, v * k))) : c;

// Өнгийг [r,g,b] (0–1) болгох: массив эсвэл "#rrggbb" / "#rgb"
function toRGB(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === "string" && v[0] === "#") {
    const h = v.length === 4 ? v[1] + v[1] + v[2] + v[2] + v[3] + v[3] : v.slice(1), n = parseInt(h, 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  const m = typeof v === "string" && v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  return m ? [m[1] / 255, m[2] / 255, m[3] / 255] : [0.5, 0.5, 0.5];
}
// Өнгийг бараан (k < 1) эсвэл цайвар (k > 1) болгох
function tone(v, k) {
  const a = toRGB(v);
  return rgb(k <= 1 ? a.map(x => x * k) : a.map(x => Math.min(1, x * k + (k - 1) * 0.14)));
}
// Тогтмол "санамсаргүй" тоо (кадр бүрт ижил байх ёстой бүтцэд)
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Цэгүүдийг дайрсан гөлгөр битүү хэлбэр
function smoothPath(c, pts) {
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts[n - 1], pts[0]);
  c.beginPath(); c.moveTo(start[0], start[1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i], m = mid(p, pts[(i + 1) % n]);
    c.quadraticCurveTo(p[0], p[1], m[0], m[1]);
  }
  c.closePath();
}
function blob(c, pts, fill) { smoothPath(c, pts); c.fillStyle = fill; c.fill(); }
function oval(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function stroke(c, pts, w, color, curve = true) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  if (curve && pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = color; c.stroke();
}
// Хагас тунгалаг зураас / зууван
function faint(c, a, fn) { c.save(); c.globalAlpha *= a; fn(); c.restore(); }

// Эзлэхүүнтэй хэлбэр: дээд тал гэрэлтэй, доод тал сүүдэртэй градиент + нарийн бараан хүрээ
// o = { kt: дээд гэрэл, kb: доод сүүдэр, line: хүрээний зузаан (0 бол хүрээгүй), lk: хүрээний бараан }
function form(c, pts, color, o = {}) {
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const g = c.createLinearGradient(0, y1, 0, y0);
  g.addColorStop(0, tone(color, o.kt || 1.2)); g.addColorStop(0.45, tone(color, 1)); g.addColorStop(1, tone(color, o.kb || 0.66));
  smoothPath(c, pts); c.fillStyle = g; c.fill();
  if (o.line !== 0) { c.lineWidth = o.line || 0.014; c.lineJoin = "round"; c.strokeStyle = tone(color, o.lk || 0.45); c.stroke(); }
}
// Бөмбөлөг мэт гэрэлтсэн зууван
function ball(c, x, y, rx, ry, color, rot = 0, k1 = 1.25, k0 = 0.68) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry);
  const g = c.createRadialGradient(-0.3, 0.4, 0.05, 0, 0, 1);
  g.addColorStop(0, tone(color, k1)); g.addColorStop(0.55, tone(color, 1)); g.addColorStop(1, tone(color, k0));
  c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.restore();
}
// Хэлбэрийн дотор талд зурах (clip)
function inside(c, pts, fn) { c.save(); smoothPath(c, pts); c.clip(); fn(); c.restore(); }
// Үс / ноос / өвсний олон богино зураас (тэгш өнцөгт муж дотор, нэг замаар)
function hairs(c, x0, y0, x1, y1, n, seed, len, ang, jit, w, color, alpha = 1) {
  c.save(); c.globalAlpha *= alpha; c.beginPath();
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * rnd(seed + i * 1.37), y = y0 + (y1 - y0) * rnd(seed + i * 2.11 + 7);
    const a = ang + (rnd(seed + i * 3.3 + 3) - 0.5) * jit, l = len * (0.6 + 0.8 * rnd(seed + i * 0.7 + 11));
    c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
  }
  c.lineWidth = w; c.lineCap = "round"; c.strokeStyle = color; c.stroke(); c.restore();
}

// Шовгор хөл: булчинлаг дээд хэсэг → өвдөг → нарийн шилбэ → шагай → туурай / сарвуу
// o = { lower: шилбэний өнгө, face: 1 (баруун харсан) | -1, foot: "hoof" | "paw" | "pad", taper }
function taperLeg(c, hx, hy, a1, l1, a2, l2, w, color, hoofC, o = {}) {
  const kx = hx + Math.sin(a1) * l1, ky = hy - Math.cos(a1) * l1;
  const fx = kx + Math.sin(a2) * l2, fy = ky - Math.cos(a2) * l2;
  const nx = Math.cos(a1), ny = Math.sin(a1), tk = o.taper || 0.42, face = o.face || 1, lower = o.lower || color, foot = o.foot || "hoof";
  if (o.soft) { // зузаан зөөлөн хөл (баавгай)
    stroke(c, [[hx, hy], [kx, ky]], w * 2, color, false); stroke(c, [[kx, ky], [fx, fy + 0.07]], w * 1.75, lower, false);
    faint(c, 0.25, () => stroke(c, [[hx + face * w * 0.5, hy], [kx + face * w * 0.45, ky], [fx + face * w * 0.4, fy + 0.1]], w * 0.35, tone(color, 1.5)));
  } else {
    c.fillStyle = color; c.beginPath();
    c.moveTo(hx - nx * w, hy - ny * w); c.lineTo(hx + nx * w, hy + ny * w);
    c.lineTo(kx + nx * w * tk, ky + ny * w * tk); c.lineTo(kx - nx * w * tk, ky - ny * w * tk);
    c.closePath(); c.fill();
    oval(c, hx, hy, w, w, color);                                                        // хонгоны дугуй үе
    // урд ирмэгийн гэрэл, ар ирмэгийн сүүдэр
    faint(c, 0.3, () => stroke(c, [[hx + face * nx * w * 0.55, hy + face * ny * w * 0.55], [kx + face * nx * w * tk * 0.5, ky + face * ny * w * tk * 0.5]], w * 0.35, tone(color, 1.3), false));
    faint(c, 0.3, () => stroke(c, [[hx - face * nx * w * 0.7, hy - face * ny * w * 0.7], [kx - face * nx * w * tk * 0.6, ky - face * ny * w * tk * 0.6]], w * 0.3, tone(color, 0.5), false));
    oval(c, kx, ky, w * 0.5, w * 0.5, color);       // өвдөг
    c.lineCap = "round"; c.strokeStyle = lower; c.lineWidth = w * 0.66;
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy + 0.06); c.stroke();              // шилбэ
    faint(c, 0.35, () => stroke(c, [[kx - face * w * 0.18, ky - 0.02], [fx - face * w * 0.18, fy + 0.08]], w * 0.14, tone(lower, 0.45), false)); // шөрмөс
  }
  if (foot === "hoof") {
    oval(c, fx, fy + 0.07, w * 0.44, w * 0.4, lower);                                   // шагай
    stroke(c, [[fx - face * w * 0.35, fy + 0.08], [fx - face * w * 0.5, fy + 0.05], [fx - face * w * 0.5, fy + 0.02]], w * 0.16, tone(lower, 0.85)); // шагайн үс
    blob(c, [[fx - w * 0.52, fy + 0.015], [fx - w * 0.5, fy - 0.075], [fx + w * 0.66, fy - 0.075], [fx + w * 0.5, fy + 0.04]], hoofC);
    faint(c, 0.35, () => stroke(c, [[fx + face * w * 0.2, fy + 0.0], [fx + face * w * 0.32, fy - 0.045]], w * 0.12, tone(hoofC, 2.2), false));
  } else if (foot === "paw") {
    blob(c, [[fx - face * w * 0.5, fy + 0.08], [fx + face * w * 1.1, fy + 0.07], [fx + face * w * 1.5, fy + 0.0], [fx + face * w * 1.2, fy - 0.045], [fx - face * w * 0.6, fy - 0.04]], lower);
    for (let i = 0; i < 3; i++) stroke(c, [[fx + face * w * (0.55 + i * 0.36), fy + 0.03], [fx + face * w * (0.68 + i * 0.36), fy - 0.035]], 0.012, hoofC, false);
  } else { // тэмээний өргөн зөөлөн тавхай
    blob(c, [[fx - w * 1.0, fy + 0.07], [fx + w * 1.0, fy + 0.07], [fx + w * 1.25, fy - 0.03], [fx - w * 1.25, fy - 0.03]], hoofC);
    stroke(c, [[fx - face * w * 0.2, fy + 0.06], [fx - face * w * 0.3, fy - 0.02]], 0.014, "rgba(0,0,0,.4)", false);
  }
}

// ---------------------------------------------------------------------
// МОРЬ (баруун тийш харсан). coat = { body, mane, patches?, dapple?, stripe?, golden?, wild? }
// ph — давхих үе (радиан), mo = { wind: дэл/сүүл хийсэх хэмжээ 0–1, tack: false бол эмээл хазааргүй }
// ---------------------------------------------------------------------
const HORSE_BODY = [[0.62, 0.8], [0.46, 1.04], [0.05, 0.96], [-0.4, 1.07], [-0.76, 0.96], [-0.82, 0.7], [-0.62, 0.5], [-0.28, 0.54], [0.12, 0.43], [0.48, 0.5]];
const HORSE_NECK = [[0.3, 0.98], [0.5, 1.14], [0.68, 1.45], [0.84, 1.35], [0.73, 1.05], [0.6, 0.74]];
const HORSE_HEAD = [[0.68, 1.5], [0.86, 1.49], [1.0, 1.36], [1.14, 1.2], [1.12, 1.06], [0.96, 1.07], [0.82, 1.16], [0.73, 1.3]];
function drawHorse(c, coat, ph, t, mo = {}) {
  const wind = mo.wind === undefined ? 0.6 : mo.wind, tt = t || 0, wild = !!coat.wild, tack = mo.tack !== false && !wild;
  const B = coat.body, M = coat.mane, pale = coat.id === "tsagaan" || !!coat.patches;
  const body = col(B), far = tone(B, 0.58), mane = col(M), maneHi = tone(M, 1.22), maneLo = tone(M, 0.75);
  const lowerRGB = pale ? B.map(v => v * 0.86) : mix(B, M, wild ? 0.8 : 0.55);
  const lower = rgb(lowerRGB), lowerFar = rgb(lowerRGB.map(v => v * 0.68));
  const hoof = pale ? "#5b4a3a" : "#2a2018", g = Math.sin(ph), g2 = Math.cos(ph);
  // Сүүл: зузаан үсэн багц + дээр нь ширхэг үс, салхинд хийснэ
  const tw = Math.sin(tt * 7) * 0.04 * (0.4 + wind);
  const TAIL = [[-0.7, 0.98], [-0.9 - wind * 0.1, 1.0 + tw], [-1.06 - wind * 0.26, 0.66 + wind * 0.2 + tw], [-1.0 - wind * 0.28, 0.4 + wind * 0.22 + tw * 1.5], [-0.86 - wind * 0.1, 0.64 + wind * 0.08], [-0.72, 0.82]];
  form(c, TAIL, M, { kt: 1.25, kb: 0.6, line: 0 });
  for (let i = 0; i < 7; i++) {
    const sway = Math.sin(tt * 7 + i * 0.9) * 0.04 * (0.4 + wind), r1 = rnd(i + 2), r2 = rnd(i + 31);
    stroke(c, [[-0.72, 0.95 - i * 0.015], [-0.92 - wind * 0.12 + sway, 0.93 - i * 0.03],
      [-0.98 - wind * 0.3 + sway * 1.4 - r1 * 0.08, 0.46 + wind * 0.22 - i * 0.012 + r2 * 0.1]], 0.012 + r1 * 0.014, i % 2 ? maneHi : maneLo);
  }
  // Холын хөлнүүд
  taperLeg(c, 0.36, 0.62, -0.5 * g, 0.3, -0.5 * g + 0.25 + 0.35 * Math.max(0, g), 0.3, 0.075, far, hoof, { lower: lowerFar });
  taperLeg(c, -0.52, 0.66, 0.45 * g2, 0.3, 0.45 * g2 - 0.35 - 0.3 * Math.max(0, -g2), 0.31, 0.095, far, hoof, { lower: lowerFar });
  // Хүзүү
  form(c, HORSE_NECK, B, { kt: 1.12, kb: 0.72, line: 0 });
  inside(c, HORSE_NECK, () => {
    oval(c, 0.68, 0.98, 0.07, 0.2, tone(B, 0.7), -0.5);                               // хоолойн сүүдэр
    faint(c, 0.25, () => stroke(c, [[0.74, 1.36], [0.56, 1.2], [0.46, 0.92]], 0.05, tone(B, 1.3)));  // хүзүүний булчингийн гэрэл
  });
  // Ойрын хөлнүүд
  taperLeg(c, 0.38, 0.62, 0.5 * g, 0.3, 0.5 * g + 0.25 + 0.35 * Math.max(0, -g), 0.3, 0.085, tone(B, 0.9), hoof, { lower });
  taperLeg(c, -0.5, 0.66, -0.45 * g2, 0.3, -0.45 * g2 - 0.35 - 0.3 * Math.max(0, g2), 0.31, 0.105, tone(B, 0.9), hoof, { lower });
  // Бие
  form(c, HORSE_BODY, B, { kt: 1.22, kb: 0.58, line: 0 });
  inside(c, HORSE_BODY, () => {
    if (coat.patches) {
      const P = col(coat.patches);
      blob(c, [[-0.52, 0.98], [-0.2, 1.06], [0.0, 0.86], [-0.14, 0.66], [-0.44, 0.7]], P);
      blob(c, [[0.14, 0.72], [0.36, 0.76], [0.44, 0.58], [0.24, 0.46], [0.1, 0.56]], P);
      oval(c, -0.66, 0.66, 0.1, 0.12, P);
    }
    if (coat.dapple) for (let i = 0; i < 16; i++) { // цоохор толбо
      const x = -0.62 + rnd(i) * 1.05, y = 0.6 + rnd(i + 9) * 0.38, r = 0.035 + rnd(i + 5) * 0.025;
      faint(c, 0.55, () => { oval(c, x, y, r, r * 0.85, col(coat.mane)); oval(c, x, y, r * 0.5, r * 0.4, body); });
    }
    if (coat.stripe) stroke(c, [[-0.72, 0.98], [0, 1.02], [0.44, 1.0]], 0.035, mane);  // нурууны зураас
    if (wild) faint(c, 0.75, () => oval(c, -0.05, 0.46, 0.6, 0.11, "#f1e4c8"));         // цайвар гэдэс
    oval(c, 0.0, 0.42, 0.95, 0.1, "rgba(0,0,0,.2)");                                   // гэдэсний сүүдэр
    faint(c, 0.4, () => oval(c, -0.2, 1.03, 0.6, 0.06, tone(B, 1.5)));                  // нурууны гэрэл
    faint(c, 0.22, () => oval(c, -0.52, 0.86, 0.16, 0.13, tone(B, 1.5)));               // гуяны гялбаа
    faint(c, 0.2, () => oval(c, 0.38, 0.8, 0.1, 0.13, tone(B, 1.5)));                   // мөрний гялбаа
    faint(c, 0.5, () => {
      stroke(c, [[0.44, 0.96], [0.3, 0.8], [0.4, 0.6]], 0.03, "rgba(0,0,0,.2)");        // мөрний булчин
      stroke(c, [[-0.34, 1.0], [-0.5, 0.84], [-0.42, 0.6]], 0.03, "rgba(0,0,0,.2)");    // гуяны булчин
      stroke(c, [[-0.3, 0.62], [-0.42, 0.66], [-0.5, 0.74]], 0.02, "rgba(0,0,0,.18)");  // сүвээ
      for (let i = 0; i < 4; i++) stroke(c, [[-0.14 + i * 0.09, 0.7], [-0.11 + i * 0.09, 0.62], [-0.07 + i * 0.09, 0.56]], 0.012, "rgba(0,0,0,.12)"); // хавирга
    });
    hairs(c, -0.8, 0.5, 0.6, 1.04, 60, 5, 0.03, Math.PI + 0.25, 0.5, 0.007, tone(B, 0.55), 0.14); // богино зүс үс
    if (tack) { // олом (эмээлийн бүс)
      stroke(c, [[0.0, 1.0], [0.04, 0.7], [0.0, 0.44]], 0.045, "#4a2c18");
      stroke(c, [[0.0, 1.0], [0.04, 0.7], [0.0, 0.44]], 0.012, "#7a4a28");
    }
  });
  // Толгой
  form(c, HORSE_HEAD, B, { kt: 1.15, kb: 0.7 });
  inside(c, HORSE_HEAD, () => {
    faint(c, 0.6, () => oval(c, 0.84, 1.24, 0.1, 0.085, tone(B, 0.74)));                // эрүүний сүүдэр
    oval(c, 1.09, 1.12, 0.085, 0.085, wild ? "#efe2c8" : rgb(mix(B, [0.12, 0.09, 0.08], 0.5))); // хошуу
    if (coat.patches || coat.blaze) blob(c, [[0.82, 1.5], [0.92, 1.44], [1.12, 1.2], [1.06, 1.17], [0.9, 1.32]], "#f5f1e8"); // халзан
    faint(c, 0.3, () => stroke(c, [[0.8, 1.47], [0.95, 1.36], [1.1, 1.2]], 0.03, tone(B, 1.5)));    // хамрын нурууны гэрэл
  });
  stroke(c, [[0.76, 1.3], [0.8, 1.2], [0.9, 1.17]], 0.013, "rgba(0,0,0,.22)");           // хацрын яс
  // Чих
  blob(c, [[0.69, 1.47], [0.7, 1.66], [0.78, 1.5]], tone(B, 0.7));
  form(c, [[0.75, 1.49], [0.79, 1.66], [0.86, 1.47]], B, { line: 0.012 });
  blob(c, [[0.78, 1.5], [0.795, 1.61], [0.83, 1.49]], tone(B, 0.5));
  // Нүд: зовхи, цөцгий, гялбаа
  oval(c, 0.875, 1.35, 0.042, 0.036, tone(B, 0.55));
  oval(c, 0.878, 1.347, 0.03, 0.026, "#1a0f0a"); oval(c, 0.882, 1.345, 0.022, 0.02, "#3a2416");
  oval(c, 0.884, 1.345, 0.012, 0.013, "#0c0806"); oval(c, 0.874, 1.356, 0.008, 0.007, "#fff");
  stroke(c, [[0.84, 1.37], [0.875, 1.395], [0.915, 1.365]], 0.012, tone(B, 0.4));      // дээд зовхи
  // Хамрын нүх, ам
  oval(c, 1.1, 1.14, 0.022, 0.015, "#140c0a", -0.5);
  stroke(c, [[1.12, 1.07], [1.05, 1.085], [1.0, 1.1]], 0.01, "#1a100c");
  // Дэл
  if (wild) { // тахийн босоо богино дэл
    stroke(c, [[0.3, 1.04], [0.47, 1.32], [0.72, 1.52]], 0.085, mane);
    for (let i = 0; i < 14; i++) {
      const k = i / 13, u = 1 - k, bx = u * u * 0.3 + 2 * u * k * 0.47 + k * k * 0.72, by = u * u * 1.04 + 2 * u * k * 1.32 + k * k * 1.52;
      stroke(c, [[bx, by], [bx - 0.05, by + 0.045]], 0.02, i % 2 ? maneHi : maneLo, false);
    }
  } else { // урт дэл: хүзүү даган унжсан, салхинд арагш хийссэн үсний багцууд
    stroke(c, [[0.3, 1.02], [0.46, 1.3], [0.72, 1.5]], 0.06, maneLo);
    for (let i = 0; i < 12; i++) {
      const k = i / 11, u = 1 - k, bx = u * u * 0.3 + 2 * u * k * 0.46 + k * k * 0.72, by = u * u * 1.02 + 2 * u * k * 1.3 + k * k * 1.5;
      const sw = Math.sin(tt * 9 + i * 1.3) * 0.02 * (0.4 + wind), L = 0.14 + rnd(i + 3) * 0.08;
      stroke(c, [[bx, by], [bx - 0.05 - wind * 0.07, by - L * (0.55 - wind * 0.3) + sw],
        [bx - 0.04 - wind * 0.2 - rnd(i) * 0.03, by - L * (1 - wind * 0.55) + sw * 1.6]], 0.028 + rnd(i + 8) * 0.022, [mane, maneHi, maneLo][i % 3]);
    }
    // хөхөл
    stroke(c, [[0.74, 1.5], [0.83, 1.47], [0.9, 1.38]], 0.04, mane);
    stroke(c, [[0.76, 1.52], [0.86, 1.48], [0.93, 1.41]], 0.022, maneHi);
  }
  if (tack) { // Хазаар: дух, хацар, хамрын оосор, амгай
    const lth = "#5a2a16", lthHi = "#8a4a26";
    stroke(c, [[0.75, 1.47], [0.9, 1.3], [1.06, 1.1]], 0.024, lth, false);
    stroke(c, [[0.75, 1.47], [0.9, 1.3], [1.06, 1.1]], 0.007, lthHi, false);
    stroke(c, [[0.8, 1.44], [0.88, 1.43], [0.93, 1.4]], 0.02, lth);                    // духны оосор
    stroke(c, [[1.02, 1.32], [1.02, 1.22], [0.98, 1.1]], 0.018, lth);                  // хамрын оосор
    c.beginPath(); c.arc(1.06, 1.1, 0.024, 0, Math.PI * 2); c.lineWidth = 0.012; c.strokeStyle = "#d9c06a"; c.stroke(); // амгайн цагариг
    oval(c, 0.8, 1.44, 0.012, 0.012, "#d9c06a");
  }
  if (tack) {
    // Тохом (хээтэй), гөлөм
    const TOH = [[-0.34, 1.0], [-0.28, 1.09], [0.22, 1.07], [0.27, 0.98], [0.14, 0.78], [-0.24, 0.78]];
    form(c, TOH, "#9b2d20", { kb: 0.6 });
    inside(c, TOH, () => {
      stroke(c, [[-0.27, 0.83], [-0.02, 0.8], [0.17, 0.83]], 0.03, "#e0b34a");
      stroke(c, [[-0.25, 0.88], [-0.02, 0.85], [0.16, 0.88]], 0.008, "#2f5fa8");
      for (let i = 0; i < 5; i++) { const x = -0.2 + i * 0.09; c.beginPath(); c.arc(x, 0.94, 0.022, 0, Math.PI * 2); c.lineWidth = 0.008; c.strokeStyle = "#e0b34a"; c.stroke(); } // өлзий маягийн хээ
    });
    // Монгол эмээл: өндөр урд, хойд бүүрэг, мөнгөн товруу
    form(c, [[-0.2, 1.02], [-0.25, 1.18], [-0.14, 1.13], [0.05, 1.09], [0.13, 1.19], [0.17, 1.02]], "#5a321a", { kt: 1.4, kb: 0.6 });
    faint(c, 0.5, () => stroke(c, [[-0.13, 1.11], [0.0, 1.07], [0.07, 1.1]], 0.014, "#b07a48"));
    for (const [x, y] of [[0.135, 1.165], [-0.215, 1.16]]) { oval(c, x, y, 0.03, 0.03, "#8f7a3a"); oval(c, x, y, 0.022, 0.022, "#e6d08a"); oval(c, x - 0.006, y + 0.007, 0.008, 0.008, "#fff"); }
    for (const [x, y] of [[-0.12, 1.04], [-0.02, 1.03], [0.08, 1.04]]) oval(c, x, y, 0.012, 0.012, "#d9c9a0"); // мөнгөн баавар
    stroke(c, [[0.05, 1.02], [0.1, 0.84], [0.14, 0.68]], 0.02, "#3a2414", false);       // дөрөөний сур
  }
  if (coat.deco && typeof HORSE_DECO !== "undefined" && HORSE_DECO[coat.deco]) HORSE_DECO[coat.deco](c, tt, wind);  // баярын чимэг
  if (coat.deco && typeof HORSE_DECO_TAIL !== "undefined" && HORSE_DECO_TAIL[coat.deco]) HORSE_DECO_TAIL[coat.deco](c, tt, wind);
  if (coat.golden && t !== undefined) { // алтан морины гялалзах оч
    for (let i = 0; i < 4; i++) {
      const s2 = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7), x = -0.55 + rnd(i + 1) * 1.0, y = 0.6 + rnd(i + 12) * 0.5, r = 0.02 + 0.03 * s2;
      faint(c, s2, () => { stroke(c, [[x - r, y], [x + r, y]], 0.012, "#fffbe0", false); stroke(c, [[x, y - r], [x, y + r]], 0.012, "#fffbe0", false); });
    }
  }
}

// Морьтны нөмрөг ба туг (sprite горимд мөн ашиглана)
function drawRiderCape(c, r, tt, wind) {
  if (!r.cape) return; { // нөмрөг
    const fl = Math.sin(tt * 8) * 0.05 * (0.5 + wind);
    const CAPE = [[-0.12, 1.5], [-0.45 - wind * 0.15, 1.38 + fl], [-0.68 - wind * 0.2, 1.05 + fl], [-0.32, 1.1], [-0.1, 1.2]];
    form(c, CAPE, r.cape, { kb: 0.55 });
    inside(c, CAPE, () => { for (let i = 0; i < 3; i++) stroke(c, [[-0.14, 1.44 - i * 0.08], [-0.36, 1.32 - i * 0.07 + fl], [-0.6 - wind * 0.15, 1.12 - i * 0.03 + fl]], 0.012, "rgba(0,0,0,.22)"); });
  }
}
function drawRiderFlag(c, r, tt, wind) {
  if (!r.flag) return; { // туг
    stroke(c, [[-0.3, 1.0], [-0.34, 1.6], [-0.38, 2.3]], 0.03, "#5a3b22", false);
    stroke(c, [[-0.305, 1.0], [-0.345, 1.6], [-0.385, 2.3]], 0.008, "#8a6238", false);
    const fl = Math.sin(tt * 9) * 0.04, FLAG = [[-0.38, 2.28], [-0.05 - wind * 0.1, 2.22 + fl], [-0.12, 2.12], [-0.02 - wind * 0.1, 2.02 + fl], [-0.37, 2.06]];
    form(c, FLAG, "#b3261e", { kb: 0.6 });
    oval(c, -0.27, 2.17, 0.035, 0.035, "#e8c34a");
    oval(c, -0.38, 2.33, 0.03, 0.04, "#e8c34a");
  }
}
// Морьтны малгай / дуулга / титэм / баярын өмсгөл (sprite горимд мөн ашиглана)
function drawRiderHat(c, r, tt, wind) {
  const H = r.hat, rb = Math.sin(tt * 11) * 0.03;
  if (r.deco && typeof RIDER_DECO !== "undefined" && RIDER_DECO[r.deco]) { RIDER_DECO[r.deco](c, tt, wind, r); return; }  // баярын хувцас, малгай
  if (r.helmet) { // дуулга: дуулганы хүзүүвч, оройн гил
    blob(c, [[-0.07, 1.7], [-0.16, 1.48], [-0.02, 1.54]], tone(H, 0.7));
    form(c, [[-0.06, 1.67], [-0.03, 1.81], [0.06, 1.87], [0.16, 1.81], [0.18, 1.67]], H, { kt: 1.6, kb: 0.6 });
    stroke(c, [[-0.06, 1.69], [0.06, 1.7], [0.18, 1.69]], 0.022, tone(H, 0.6), false);
    stroke(c, [[0.06, 1.86], [0.06, 1.93], [0.06, 1.99]], 0.022, tone(H, 0.8), false);
    stroke(c, [[0.06, 1.99], [-0.02 - wind * 0.06, 1.97 + rb], [-0.1 - wind * 0.1, 1.9 + rb]], 0.03, "#b3261e");
    faint(c, 0.6, () => oval(c, 0.02, 1.8, 0.02, 0.035, "#fff", 0.4));
  } else if (r.crown) { // титэм
    form(c, [[-0.05, 1.69], [-0.05, 1.83], [0.0, 1.77], [0.06, 1.88], [0.12, 1.77], [0.17, 1.83], [0.17, 1.69]], H, { kt: 1.5, kb: 0.65 });
    stroke(c, [[-0.05, 1.7], [0.06, 1.71], [0.17, 1.7]], 0.02, tone(H, 0.65), false);
    oval(c, 0.06, 1.75, 0.02, 0.02, "#c0182c"); oval(c, 0.0, 1.73, 0.012, 0.012, "#2f8fd9"); oval(c, 0.12, 1.73, 0.012, 0.012, "#2f8fd9");
    oval(c, 0.055, 1.755, 0.006, 0.006, "#fff");
  } else if (r.tallHat) { // өндөр оройтой малгай
    form(c, [[-0.06, 1.69], [-0.03, 1.79], [0.02, 1.94], [0.1, 1.94], [0.15, 1.79], [0.18, 1.69]], H, { kb: 0.65 });
    form(c, [[-0.09, 1.67], [-0.08, 1.74], [0.2, 1.74], [0.21, 1.67]], tone(H, 0.6), { line: 0.01 });
    oval(c, 0.06, 1.96, 0.026, 0.026, "#c0182c"); oval(c, 0.053, 1.967, 0.008, 0.008, "#ff9a9a");
  } else {
    // Монгол малгай: дугуй орой, үслэг сэрвээ, улаан сампин залаа, ар талдаа туузтай
    stroke(c, [[-0.06, 1.7], [-0.15 - wind * 0.06, 1.68 + rb], [-0.22 - wind * 0.1, 1.63 + rb * 1.5]], 0.022, "#c0182c");
    stroke(c, [[-0.06, 1.72], [-0.14 - wind * 0.06, 1.72 + rb], [-0.2 - wind * 0.1, 1.69 + rb * 1.5]], 0.016, "#8f1220");
    form(c, [[-0.04, 1.69], [-0.02, 1.81], [0.06, 1.87], [0.15, 1.81], [0.16, 1.69]], H, { kt: 1.35, kb: 0.7, line: 0.01 });
    stroke(c, [[0.0, 1.74], [0.03, 1.81], [0.06, 1.86]], 0.007, tone(H, 0.6)); stroke(c, [[0.12, 1.74], [0.1, 1.81], [0.06, 1.86]], 0.007, tone(H, 0.6));
    const BRIM = [[-0.09, 1.665], [-0.085, 1.74], [0.2, 1.74], [0.215, 1.665]];
    form(c, BRIM, tone(H, 0.55), { kt: 1.4, line: 0.01 });
    inside(c, BRIM, () => hairs(c, -0.09, 1.67, 0.2, 1.72, 26, 3, 0.03, Math.PI / 2, 0.7, 0.007, tone(H, 0.3), 0.7));
    oval(c, 0.06, 1.88, 0.022, 0.02, "#c0182c");
    stroke(c, [[0.06, 1.89], [0.07, 1.93], [0.03, 1.97]], 0.02, "#c0182c");
  }
}

// ---------------------------------------------------------------------
// МОРЬТОН (мориндоо урагш бөхийж сууна). rider = { deel, belt, hat, small?, cape?, helmet?, crown?, tallHat?, flag? }
// ---------------------------------------------------------------------
const RIDER_TORSO = [[-0.21, 0.96], [-0.2, 1.3], [-0.06, 1.51], [0.13, 1.51], [0.21, 1.3], [0.17, 0.96]];
function drawRider(c, r, ph, t, mo = {}) {
  const k = r.small ? 0.82 : 1, wind = mo.wind === undefined ? 0.6 : mo.wind, tt = t || 0;
  const D = r.deel, deel = col(D), deelDark = tone(D, 0.62), trim = col(r.belt), trimDark = tone(r.belt, 0.7);
  const skin = "#e2ad84", skinDark = "#c48a62", boot = "#3b2416";
  c.save(); c.translate(0, 1.0); c.scale(k, k); c.rotate(mo.lean || 0); c.translate(0, -1.0);
  c.translate(0, Math.sin(ph * 2) * 0.015);
  drawRiderCape(c, r, tt, wind);
  drawRiderFlag(c, r, tt, wind);
  // Бүсний үзүүр салхинд хийснэ
  const bs = Math.sin(tt * 10) * 0.04;
  stroke(c, [[-0.18, 1.12], [-0.26 - wind * 0.05, 1.1 + bs], [-0.34 - wind * 0.08, 1.04 + bs * 1.5]], 0.035, trimDark);
  stroke(c, [[-0.18, 1.13], [-0.25 - wind * 0.05, 1.08 + bs], [-0.3 - wind * 0.06, 0.98 + bs * 1.4]], 0.028, trim);
  // Хол талын хөл
  stroke(c, [[-0.02, 1.0], [0.16, 0.86], [0.12, 0.68]], 0.1, deelDark);
  // Дээл (их бие), урагш бөхийсөн
  form(c, RIDER_TORSO, D, { kt: 1.2, kb: 0.7, line: 0.012 });
  inside(c, RIDER_TORSO, () => {
    oval(c, -0.15, 1.24, 0.07, 0.24, deelDark);                                         // нурууны сүүдэр
    faint(c, 0.3, () => oval(c, 0.1, 1.38, 0.06, 0.1, tone(D, 1.6)));                   // цээжний гэрэл
    stroke(c, [[-0.08, 1.4], [-0.05, 1.3], [-0.1, 1.2]], 0.01, "rgba(0,0,0,.22)");      // үрчлээс
    stroke(c, [[0.02, 1.08], [0.05, 1.02], [0.02, 0.97]], 0.01, "rgba(0,0,0,.22)");
    stroke(c, [[-0.12, 1.08], [-0.1, 1.02], [-0.13, 0.97]], 0.01, "rgba(0,0,0,.22)");
  });
  // Энгэр: давхар эмжээр, товч шилбэ
  stroke(c, [[0.1, 1.5], [0.17, 1.33], [0.07, 1.16]], 0.038, trim);
  stroke(c, [[0.085, 1.5], [0.15, 1.33], [0.055, 1.17]], 0.01, trimDark);
  for (const [x, y] of [[0.15, 1.38], [0.13, 1.26]]) oval(c, x, y, 0.014, 0.014, "#f4e3a0");
  stroke(c, [[0.0, 1.51], [0.07, 1.54], [0.13, 1.5]], 0.035, trim);                     // зах
  stroke(c, [[-0.2, 0.98], [0.0, 0.96], [0.17, 0.98]], 0.03, trim);                     // хормойн эмжээр
  // Бүс: зангилаа, нугалаас
  stroke(c, [[-0.2, 1.12], [0.0, 1.14], [0.19, 1.12]], 0.078, trim, false);
  stroke(c, [[-0.2, 1.145], [0.0, 1.165], [0.19, 1.145]], 0.012, tone(r.belt, 1.4), false);
  stroke(c, [[-0.2, 1.095], [0.0, 1.115], [0.19, 1.095]], 0.012, trimDark, false);
  oval(c, -0.17, 1.13, 0.04, 0.045, trimDark);
  // Ойрын хөл: өмд, монгол гутал (хээтэй, хоншоор нь ээтэн), дөрөөнд
  stroke(c, [[0.0, 1.0], [0.2, 0.86], [0.15, 0.72]], 0.125, deel);
  faint(c, 0.35, () => stroke(c, [[-0.02, 0.97], [0.16, 0.83], [0.11, 0.72]], 0.03, deelDark));
  const BOOT = [[0.07, 0.76], [0.08, 0.6], [0.22, 0.575], [0.33, 0.66], [0.27, 0.615], [0.21, 0.71]];
  form(c, BOOT, boot, { kt: 1.5, kb: 0.7, line: 0.01 });
  stroke(c, [[0.08, 0.745], [0.14, 0.735], [0.2, 0.72]], 0.02, "#c9973a");               // түрийн эмжээр
  stroke(c, [[0.1, 0.69], [0.14, 0.655], [0.19, 0.67]], 0.01, "#c9973a");                // угалз хээ
  stroke(c, [[0.1, 0.65], [0.15, 0.62], [0.2, 0.635]], 0.01, "#c9973a");
  stroke(c, [[0.07, 0.585], [0.16, 0.565], [0.26, 0.59]], 0.018, "#e6dfd0", false);      // цагаан ул
  // Дөрөө (төмөр цагариг)
  c.beginPath(); c.ellipse(0.16, 0.6, 0.085, 0.05, 0, Math.PI, Math.PI * 2); c.lineWidth = 0.02; c.strokeStyle = "#9a9a9a"; c.stroke();
  stroke(c, [[0.075, 0.6], [0.11, 0.66], [0.14, 0.68]], 0.014, "#9a9a9a");
  // Гар: урт ханцуй, нударга, жолоо барьсан
  stroke(c, [[0.07, 1.45], [0.25, 1.3], [0.37, 1.24]], 0.09, deel);
  faint(c, 0.4, () => stroke(c, [[0.06, 1.41], [0.24, 1.27], [0.36, 1.21]], 0.025, deelDark));
  faint(c, 0.3, () => stroke(c, [[0.1, 1.47], [0.26, 1.33], [0.36, 1.27]], 0.02, tone(D, 1.6)));
  stroke(c, [[0.34, 1.25], [0.36, 1.245], [0.385, 1.24]], 0.095, trim);
  stroke(c, [[0.345, 1.25], [0.35, 1.245], [0.355, 1.24]], 0.095, trimDark);
  oval(c, 0.42, 1.23, 0.042, 0.038, skin); oval(c, 0.425, 1.22, 0.03, 0.02, skinDark);
  stroke(c, [[0.42, 1.23], [0.72, 1.27], [1.04, 1.11]], 0.012, "#3a2414");               // жолоо
  // Толгой: хүзүү, нүүр, чих, хөмсөг, нүд, хамар, ам
  stroke(c, [[0.04, 1.5], [0.05, 1.55], [0.06, 1.58]], 0.07, skinDark, false);
  ball(c, 0.06, 1.63, 0.1, 0.11, skin, 0, 1.12, 0.82);
  blob(c, [[0.145, 1.65], [0.178, 1.615], [0.15, 1.6]], skin);                          // хамар
  oval(c, 0.1, 1.6, 0.03, 0.022, "rgba(215,90,70,.3)");                                 // хацар
  oval(c, -0.01, 1.63, 0.022, 0.03, skinDark); oval(c, -0.008, 1.63, 0.01, 0.016, "#a86f4c"); // чих
  oval(c, 0.118, 1.655, 0.014, 0.011, "#1b1410"); oval(c, 0.121, 1.658, 0.004, 0.004, "#fff");
  stroke(c, [[0.09, 1.682], [0.118, 1.69], [0.146, 1.678]], 0.009, "#241812");           // хөмсөг
  stroke(c, [[0.1, 1.565], [0.13, 1.56], [0.155, 1.57]], 0.009, "#8a3f30");              // ам
  blob(c, [[-0.05, 1.7], [-0.06, 1.6], [-0.02, 1.56], [0.0, 1.62], [0.0, 1.7]], "#1e1612"); // шанааны үс
  drawRiderHat(c, r, tt, wind);
  c.restore();
}

// Морь + морьтон хамт (Player.draw болон дэлгүүрийн зураг)
function drawFigure(c, horse, rider, ph, t, mo) {
  if (typeof FigSprite !== "undefined" && FigSprite.draw(c, horse, rider, ph, t, mo || {})) return;  // зурмал sprite
  drawHorse(c, horse, ph, t, mo);
  drawRider(c, rider, ph, t, mo);
}
