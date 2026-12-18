// js/hud.js — Тоглолтын үеийн самбар (оноо, амь, хянах самбар)
"use strict";

// =====================================================================
// HUD (UIManager)
// =====================================================================
function text(str, x, y, size, align = "left", color = "#fff") {
  ctx.font = `700 ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
// Зүрх зурна (cx, cy — төв, r — хэмжээ)
function heart(cx, cy, r, fill, outline) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.9);
  ctx.bezierCurveTo(cx - r * 1.3, cy + r * 0.1, cx - r * 0.9, cy - r * 0.95, cx, cy - r * 0.35);
  ctx.bezierCurveTo(cx + r * 0.9, cy - r * 0.95, cx + r * 1.3, cy + r * 0.1, cx, cy + r * 0.9);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (outline) { ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.strokeStyle = outline; ctx.stroke(); }
}
// Дээд талын амь: улаан зүрх = байгаа амь, хоосон зүрх = алдсан амь
function drawLives(s) {
  const n = Math.max(0, Player.lives), slots = Math.max(n, CFG.StartLives);
  const r = 15 * s, gap = 38 * s, x0 = W / 2 - (slots - 1) * gap / 2, y = 28 * s;
  for (let i = 0; i < slots; i++) {
    const x = x0 + i * gap;
    if (i < n) {
      heart(x + 2, y + 2, r, "rgba(0,0,0,.35)");
      heart(x, y, r, "#e8364b", "#ffffff");
      heart(x - r * 0.35, y - r * 0.3, r * 0.22, "rgba(255,255,255,.55)");
    } else heart(x, y, r, "rgba(0,0,0,.25)", "rgba(255,255,255,.7)");
  }
}
// ---------------------------------------------------------------------
// HUD-ийн байршил: бүх бичиг гурван баганад дараалан байрлана (давхцахгүй)
//   зүүн  — оноо, зай, зоос, комбо, сүүдэр морь
//   төв   — амь, 500 м-ийн явц, уралдааны зурвас, гийнгоо, том мэдэгдэл (banner)
//   баруун — идэвхтэй төлөв: гэнэтийн үйл явдал, айраг, эрх, ул боов
// Бусад файл Hud.left / Hud.right / Hud.center-ээр мөр нэмнэ; main.js нь Hud.flush()-ийг хамгийн сүүлд дуудна.
// ---------------------------------------------------------------------
const Hud = {
  L: [], R: [], C: [],
  begin() { this.L.length = 0; this.R.length = 0; this.C.length = 0; },
  left(str, color = "#fff") { this.L.push([str, color]); },
  right(str, color = "#fff") { this.R.push([str, color]); },
  center(str, color = "#ffe27a") { this.C.push([str, color]); },
  flush(t) {
    const s = H / 720, lh = 28 * s;
    // Зүүн багана: оноо, зайн мөрийн доор
    let y = 88 * s;
    for (const [str, c] of this.L) { text(str, 20 * s, y, 22 * s, "left", c); y += lh; }
    // Баруун багана: дээд товчнуудын доор
    y = Math.max(76 * s, 70);
    const rs = Math.max(20 * s, 13);
    for (const [str, c] of this.R) { text(str, W - 20 * s, y, rs, "right", c); y += Math.max(lh, rs + 8); }
    // Төв багана: явцын самбар (уралдаан бол түүний) доор
    y = (typeof Race !== "undefined" && Race.active ? 136 : 92) * s;
    for (const [str, c] of this.C) { text(str, W / 2, y, 24 * s, "center", c); y += 32 * s; }
    // Том мэдэгдэл: төвийн мөрүүдийн доор
    y = Math.max(y + 8 * s, 132 * s);
    if (Env.banner && t < Env.bannerUntil) { text(Env.banner, W / 2, y, 46 * s, "center"); y += 60 * s; }
    if (Surprise.active && t < Surprise.subUntil) text(Surprise.active.sub, W / 2, y, 22 * s, "center", Surprise.active.color);
  }
};
function drawHud(t) {
  const s = H / 720;
  Hud.begin();
  text(`Оноо: ${Score.score}`, 20 * s, 16 * s, 30 * s);
  text(`${Math.floor(Score.distance)} м · 🪙 ${Score.coins}` + (Score.ingots ? ` · Ембүү ${Score.ingots}` : ""), 20 * s, 54 * s, 22 * s);
  if (Score.mult > 1) Hud.left(`КОМБО ×${Score.mult}`, "#ffb347");
  drawLives(s);
  // Дараагийн 500 м-ийн шагнал хүртэлх явц
  const bw = Math.min(300 * s, W * 0.42), bx = W / 2 - bw / 2, by = 50 * s, bh = 12 * s;
  const prog = clamp01((Score.distance - (Score.nextMs - CFG.MilestoneEvery)) / CFG.MilestoneEvery);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = "#ffd35c"; ctx.fillRect(bx, by, bw * prog, bh);
  ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1; ctx.strokeRect(bx, by, bw, bh);
  text(`${Score.nextMs} м хүртэл · +${CFG.MilestoneBonus * Score.nextMs / CFG.MilestoneEvery}`, W / 2, by + bh + 4 * s, 14 * s, "center", "rgba(255,255,255,.9)");
  // Мөргөлдөх үеийн улаан: зөвхөн дэлгэцийн захаар, сул (≤0.22), 0.45 с-д жигд унтарна
  if (Player.redT > 0) {
    const q = Player.redT / 0.45, g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, "rgba(255,60,40,0)"); g.addColorStop(1, `rgba(255,60,40,${((Eye.on ? 0.1 : 0.22) * q * q).toFixed(3)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // Баруун багана: идэвхтэй төлөвүүд
  if (Surprise.active) Hud.right(`${Surprise.active.name} ${Math.ceil(Surprise.left)}с`, Surprise.active.color);
  if (Player.boosted) Hud.right(`🥛 Айраг ${Math.ceil(Player.boost)}с`, "#ffe48a");
  const icons = [];
  if (Player.shield) icons.push("🛡"); if (Player.revive) icons.push("✦"); if (Shop.active.magnet) icons.push("🧲"); if (Shop.active.double) icons.push("✕2");
  if (icons.length) Hud.right(icons.join("  "));
  // Туршилтын мөр (зөвхөн «🔬 Туршилт» цонхноос асаасан үед)
  if (CFG.ShowDebugOverlay) {
    const d = Difficulty, mode = d.adaptive ? "A / DDA" : "B / Тогтмол";
    text(`[${mode}]  D = ${d.current.toFixed(2)} → ${d.target.toFixed(2)}   K = ${d.lastSkill.toFixed(2)}   Хурд = ${Game.worldSpeed.toFixed(1)}   Цонх #${d.windowIndex} (${Math.floor(d.windowTime)}с)`,
      16 * s, H - 36 * s, Math.max(12, 18 * s), "left", "rgba(255,255,255,.92)");
  }
}
