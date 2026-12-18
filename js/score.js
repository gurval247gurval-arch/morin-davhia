// js/score.js — Оноо, комбо, 500 м тутмын шагнал, рекорд
"use strict";

// =====================================================================
// ScoreManager
// =====================================================================
const Score = {
  distance: 0, coins: 0, bonus: 0, combo: 0, maxCombo: 0, nextMs: 500, high: parseInt(store.get("morin_high_score", "0"), 10) || 0, newHigh: false,
  get score() { return Math.floor(this.distance + this.bonus + this.coins); },
  get maxMult() { return 5 + Shop.level("combo"); },
  get mult() { return Math.min(this.maxMult, 1 + Math.floor(this.combo / 5)); },
  reset() { this.ingots = 0; this.distance = 0; this.coins = 0; this.bonus = 0; this.combo = 0; this.maxCombo = 0; this.nextMs = CFG.MilestoneEvery; this.newHigh = false; },
  commit() { if (this.score > this.high) { this.high = this.score; this.newHigh = true; store.set("morin_high_score", this.high); } }
};
Events.on("collected", (t, v) => { if (t === "coin") Score.coins += v || 5; });
Events.on("passed", (o, near) => {
  const before = Score.mult;
  Score.combo += Surprise.comboStep;
  Score.maxCombo = Math.max(Score.maxCombo, Score.combo);
  const m = Score.mult, x = CFG.PlayerX, y = CFG.GroundY + Player.y + 2.2;
  let pts = 5 * m * (Surprise.active && Surprise.active.id === "rush" ? 2 : 1);
  if (near) { pts += 20 * m; Sfx.near(); FX.pop("Ойрхон! +" + pts, x + 0.5, y, "#7dffb0", 0.5); }
  else FX.pop("+" + pts, x + 0.5, y, "#ffffff", 0.38);
  Score.bonus += pts;
  if (m > before) { Sfx.combo(m); FX.pop("КОМБО ×" + m, x + 2, y + 0.9, "#ffb347", 0.75); FX.kick(0.08); }
});
Events.on("hit", () => { if (Score.combo >= 5) FX.pop("Комбо тасарлаа", CFG.PlayerX + 1, CFG.GroundY + 3, "#ff9a8a", 0.45); Score.combo = 0; });
