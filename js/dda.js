// js/dda.js — DDA алгоритм: ур чадварын индекс K, хүндрэлийн шинэчлэлт, DifficultyProfile
"use strict";

// =====================================================================
// DdaModel — DdaModel.cs-ийн яг хуулбар
// =====================================================================
const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
const clamp01 = v => clamp(v, 0, 1);
const lerp = (a, b, t) => a + (b - a) * clamp01(t);
const normalize = (v, min, max) => max <= min ? 0 : clamp01((v - min) / (max - min));

class DdaModel {
  constructor(s, adaptive) { this.s = s; this.adaptive = adaptive; this.difficulty = clamp01(s.InitialDifficulty); this.lastSkill = s.TargetSkill; this.lastDelta = 0; }
  computeSkill(m) {
    const s = this.s, total = m.passed + m.failed;
    const S = total > 0 ? m.passed / total : 0.5;
    const dNorm = clamp01(m.deaths / s.MaxDeathsPerWindow);
    const rNorm = m.reactionSamples > 0 ? normalize(m.reactionSum / m.reactionSamples, s.MinReaction, s.MaxReaction) : 0.5;
    return clamp01(s.W1 * S + s.W2 * (1 - dNorm) + s.W3 * (1 - rNorm));
  }
  applyWindow(m) {
    this.lastSkill = this.computeSkill(m);
    if (!this.adaptive) { this.lastDelta = 0; return this.difficulty; }
    const delta = clamp(this.s.Alpha * (this.lastSkill - this.s.TargetSkill), -this.s.MaxStep, this.s.MaxStep);
    const before = this.difficulty;
    this.difficulty = clamp01(this.difficulty + delta);
    this.lastDelta = this.difficulty - before;
    return this.difficulty;
  }
  applyStaticSchedule(t) {
    if (this.adaptive) return this.difficulty;
    this.difficulty = clamp01(this.s.InitialDifficulty + this.s.StaticRampPerSecond * Math.max(0, t));
    return this.difficulty;
  }
}

// DifficultyProfile.cs
function profileFrom(d) {
  d = clamp01(d);
  return {
    speed: lerp(9, 17, d),
    gapMin: lerp(0.95, 0.8, d),
    gapMax: lerp(1.45, 1.0, d),
    // Хэд хэдэн саад дараалан гарах магадлал
    cluster: lerp(0.3, 0.65, d),
    wolf: d < 0.15 ? 0 : lerp(0.05, 0.4, (d - 0.15) / 0.85),
    eagle: d < 0.3 ? 0 : lerp(0.05, 0.32, (d - 0.3) / 0.7)
  };
}
