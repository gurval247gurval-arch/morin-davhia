// js/game.js — GameManager: төлөвийн машин (цэс, тоглолт, түр зогсоолт, дууссан)
"use strict";

// =====================================================================
// GameManager + State
// =====================================================================
const $ = id => document.getElementById(id);
const Game = {
  state: "menu", runTime: 0, lastAdaptive: true, selectedAdaptive: true,
  get worldSpeed() { return Difficulty.profile.speed * (Player.boosted ? CFG.BoostSpeedMultiplier : 1) * Surprise.speedMult; },
  setState(s) {
    this.state = s;
    $("menu").classList.toggle("show", s === "menu");
    $("paused").classList.toggle("show", s === "paused");
    $("over").classList.toggle("show", s === "over");
    $("pauseBtn").style.display = s === "playing" ? "block" : "none";
    if (s === "menu") { Shop.active = {}; Spawner.reset(); Player.reset(); Env.reset(); FX.clear(); Surprise.reset(); refreshMenu(); }
    if (s === "over") refreshOver();
    if (s === "menu") refreshAccount();
  },
  startRun(adaptive) {
    if (typeof FigSprite !== "undefined") FigSprite.prewarm(Shop.horse, Shop.rider);
    this.lastAdaptive = adaptive; this.runTime = 0;
    Sfx.ensure(); FX.clear();
    const used = Shop.consumePerks();
    Score.reset(); Player.reset(); Spawner.reset(); Env.reset(); Surprise.reset(); Logger.beginRun(adaptive); Difficulty.beginRun(adaptive);
    if (Shop.active.head) { Score.distance = 500; Score.nextMs = 1000; Player.boost = 3; }
    if (used.length) { Env.banner = "Эрх: " + used.map(id => PERKS.find(p => p.id === id).icon).join(" "); Env.bannerUntil = performance.now() / 1000 + 2; }
    const qb = Quiz.takeBonus();   // танин мэдэхүйн буланд авсан эрх
    if (qb) {
      if (qb.life) Player.addLife(); Score.bonus += qb.pts; if (Logger.current) Logger.current.qbonus = `life${qb.life}_pts${qb.pts}`;
      Env.banner = (Env.banner ? Env.banner + " · " : "") + "Мэдлэгийн эрх: " + Quiz.bonusText(qb); Env.bannerUntil = performance.now() / 1000 + 2.5;
    }
    Extras.beginRun();
    Account.save(false);
    Input._queuedJump = null; Input.ptr.tracking = false;
    this.setState("playing");
  },
  finishLog() {
    Difficulty.endRun(); Logger.endRun(this.runTime, Score.score, Score.coins, Score.distance, Difficulty.current);
    Shop.addCoins(Score.coins);
  },
  endRun() { Extras.endRun(); this.finishLog(); Score.commit(); Account.recordRun(Score.coins, Score.distance); Sfx.over(); this.setState("over"); Eye.afterRun(); },
  goToMenu() {
    if (this.state === "playing" || this.state === "paused") { this.finishLog(); Account.recordRun(Score.coins, Score.distance); }
    this.setState("menu");
  },
  pause() { if (this.state === "playing") this.setState("paused"); },
  resume() { if (this.state === "paused") this.setState("playing"); },
  tick(dt, t) {
    Input.tick(this.runTime);
    if (this.state === "menu") { Env.tick(dt, 3, 0, t); return; }
    if (this.state === "over") { FX.tick(dt, 0); return; }
    if (this.state === "paused") { if (Input.pausePressed) this.resume(); return; }
    if (this.state !== "playing") return;
    if (Input.pausePressed) { this.pause(); return; }
    this.runTime += dt;
    Eye.tick(dt);
    Player.tick(dt);
    Difficulty.tick(dt);
    const speed = this.worldSpeed;
    Spawner.tick(dt, speed, Difficulty.profile, this.runTime);
    Surprise.tick(dt, t, speed);
    Score.distance += speed * dt * Abil.dist;
    Extras.tick(dt, speed, t);
    // 500 м тутамд шагнал: 500 м → +100, 1000 м → +200, ...
    while (Score.distance >= Score.nextMs) {
      const n = Score.nextMs / CFG.MilestoneEvery, bonus = CFG.MilestoneBonus * n;
      Score.bonus += bonus;
      Env.banner = `${Score.nextMs} м! +${bonus}`; Env.bannerUntil = t + 2.2;
      Sfx.life(); FX.kick(0.1);
      FX.burst(CFG.PlayerX, CFG.GroundY + 2.5, 24, "#ffd35c", 8, 4, 0.14, 0.9);
      Score.nextMs += CFG.MilestoneEvery;
    }
    Env.tick(dt, speed, Score.distance, t);
    FX.tick(dt, speed);
    if (Player.lives <= 0 && this.state === "playing") this.endRun();
  }
};
