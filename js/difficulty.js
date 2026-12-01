// js/difficulty.js — DifficultyManager: S, D, R хэмжилтийг цуглуулж DDA-д дамжуулна
"use strict";

// =====================================================================
// DifficultyManager
// =====================================================================
const Difficulty = {
  model: null, adaptive: true, current: CFG.Dda.InitialDifficulty, profile: profileFrom(CFG.Dda.InitialDifficulty),
  passed: 0, failed: 0, lost: 0, rN: 0, rSum: 0, windowTime: 0, runTime: 0, windowIndex: 0, pending: new Map(),
  get target() { return this.model ? this.model.difficulty : this.current; },
  get lastSkill() { return this.model ? this.model.lastSkill : 0; },
  beginRun(adaptive) {
    if (!this.model || this.model.adaptive !== adaptive) { this.model = new DdaModel(CFG.Dda, adaptive); this.current = this.model.difficulty; }
    if (!adaptive) { this.model.applyStaticSchedule(0); this.current = this.model.difficulty; }
    this.adaptive = adaptive; this.runTime = 0; this.windowIndex = 0; this.pending.clear(); this.resetWindow();
    this.profile = profileFrom(this.current);
  },
  tick(dt) {
    this.runTime += dt; this.windowTime += dt;
    if (!this.adaptive) this.model.applyStaticSchedule(this.runTime);
    if (this.windowTime >= CFG.WindowSeconds) this.closeWindow("time");
    const step = CFG.DifficultySmoothing * dt, tgt = this.model.difficulty;
    this.current = Math.abs(tgt - this.current) <= step ? tgt : this.current + Math.sign(tgt - this.current) * step;
    this.profile = profileFrom(this.current);
  },
  endRun() { if (this.model && this.windowTime >= CFG.MinWindowSeconds) this.closeWindow("run_end"); this.pending.clear(); },
  closeWindow(reason) {
    const m = { passed: this.passed, failed: this.failed, deaths: this.lost, reactionSamples: this.rN, reactionSum: this.rSum };
    const before = this.model.difficulty;
    this.model.applyWindow(m);
    Logger.logWindow({ index: this.windowIndex, runTime: this.runTime, reason, passed: m.passed, failed: m.failed, livesLost: m.deaths,
      reactionSamples: m.reactionSamples, avgReaction: m.reactionSamples ? m.reactionSum / m.reactionSamples : 0,
      skillK: this.model.lastSkill, difficultyBefore: before, difficultyAfter: this.model.difficulty, speed: this.profile.speed });
    this.windowIndex++; this.resetWindow();
  },
  resetWindow() { this.passed = 0; this.failed = 0; this.lost = 0; this.rN = 0; this.rSum = 0; this.windowTime = 0; }
};
Events.on("seen", (o, t) => Difficulty.pending.set(o, t));
Events.on("acted", t => {
  let best = null, bestSeen = Infinity;
  for (const [o, s] of Difficulty.pending) if (s < bestSeen) { bestSeen = s; best = o; }
  if (!best) return;
  const r = t - bestSeen;
  if (r >= 0 && r <= 3) { Difficulty.rN++; Difficulty.rSum += r; }
  Difficulty.pending.delete(best);
});
Events.on("passed", o => { Difficulty.passed++; Difficulty.pending.delete(o); });
Events.on("hit", o => {
  Difficulty.failed++; Difficulty.lost++; Difficulty.pending.delete(o);
  if (Difficulty.model && Difficulty.windowTime >= CFG.MinWindowSeconds) Difficulty.closeWindow("hit");
});
