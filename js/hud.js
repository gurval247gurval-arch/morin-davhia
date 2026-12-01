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
function drawHud(t) {
  const s = H / 720;
  text(`Оноо: ${Score.score}`, 20 * s, 16 * s, 30 * s);
  text(`${Math.floor(Score.distance)} м · Зоос: ${Score.coins}`, 20 * s, 54 * s, 24 * s);
  if (Score.mult > 1) text(`КОМБО ×${Score.mult}`, 20 * s, 88 * s, 26 * s, "left", "#ffb347");
  drawLives(s);
  // Хянах самбар: дараагийн 500 м-ийн шагнал хүртэлх явц
  const bw = Math.min(300 * s, W * 0.42), bx = W / 2 - bw / 2, by = 50 * s, bh = 12 * s;
  const prog = clamp01((Score.distance - (Score.nextMs - CFG.MilestoneEvery)) / CFG.MilestoneEvery);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = "#ffd35c"; ctx.fillRect(bx, by, bw * prog, bh);
  ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1; ctx.strokeRect(bx, by, bw, bh);
  text(`Дараагийн шагнал: ${Score.nextMs} м (+${CFG.MilestoneBonus * Score.nextMs / CFG.MilestoneEvery})`, W / 2, by + bh + 4 * s, 15 * s, "center", "#fff");
  if (Player.boosted) text("АЙРАГ! Хамгаалалттай", W / 2, 96 * s, 26 * s, "center", "#ffe48a");
  if (Player.invuln > 1.2 && Player.boost <= 0) { ctx.fillStyle = `rgba(255,60,40,${(Player.invuln - 1.2) * 1.2})`; ctx.fillRect(0, 0, W, H); }
  if (Env.banner && t < Env.bannerUntil) text(Env.banner, W / 2, 140 * s, 54 * s, "center");
  if (Surprise.active) {
    const ev = Surprise.active;
    if (t < Surprise.subUntil) text(ev.sub, W / 2, 200 * s, 22 * s, "center", ev.color);
    text(`${ev.name} ${Math.ceil(Surprise.left)}с`, W - 20 * s, Math.max(76 * s, 66), Math.max(20 * s, 13), "right", ev.color);
  }
  const icons = [];
  if (Player.shield) icons.push("🛡"); if (Player.revive) icons.push("✦"); if (Shop.active.magnet) icons.push("🧲"); if (Shop.active.double) icons.push("✕2");
  if (icons.length) text(icons.join("  "), W - 20 * s, Math.max(102 * s, 86), Math.max(22 * s, 14), "right", "#fff");
  if (CFG.ShowDebugOverlay) {
    const d = Difficulty, mode = d.adaptive ? "A / DDA" : "B / Тогтмол";
    text(`[${mode}]  D = ${d.current.toFixed(2)} → ${d.target.toFixed(2)}   K = ${d.lastSkill.toFixed(2)}   Хурд = ${Game.worldSpeed.toFixed(1)}   Цонх #${d.windowIndex} (${Math.floor(d.windowTime)}с)`,
      16 * s, H - 36 * s, Math.max(12, 18 * s), "left", "rgba(255,255,255,.92)");
  }
}
