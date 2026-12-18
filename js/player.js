// js/player.js — Морьтон: үсрэлт, давхар үсрэлт, бөхийх, амь
"use strict";

// =====================================================================
// PlayerController
// =====================================================================
const Player = {
  y: 0, vy: 0, lives: 3, invuln: 0, boost: 0, ducking: false, jumps: 0, dustT: 0,
  W: 0.9, STAND: 1.5, DUCK: 0.75,
  get boosted() { return this.boost > 0; },
  get invulnerable() { return this.invuln > 0 || this.boost > 0; },
  hitbox() { return { x: CFG.PlayerX - this.W / 2, y: CFG.GroundY + this.y, w: this.W, h: this.ducking ? this.DUCK : this.STAND }; },
  shield: false, revive: false,
  reset() {
    this.y = 0; this.vy = 0; this.invuln = 0; this.redT = 0; this.boost = 0; this.ducking = false; this.jumps = 0;
    this.lives = CFG.StartLives + (Shop.active.life ? 1 : 0);
    this.shield = !!Shop.active.shield; this.revive = !!Shop.active.revive;
  },
  get airagDuration() { return CFG.AiragBoostDuration + Shop.level("airag"); },
  tick(dt) {
    const px = CFG.PlayerX;
    if (Input.jumpPressed) {
      if (this.y <= 0) {
        this.vy = CFG.JumpVelocity * Abil.jump; this.jumps = 1; Events.emit("acted", Input.actionTime);
        Sfx.jump(); FX.burst(px - 0.3, CFG.GroundY + 0.05, 6, "#d8c9a3", 3, 2, 0.12, 0.4);
      } else if (this.jumps < 2) {
        // Давхар үсрэлт
        this.vy = CFG.JumpVelocity * Abil.dbl * Abil.jump; this.jumps = 2;
        Sfx.jump2(); FX.burst(px, CFG.GroundY + this.y, 8, "#ffffff", 4, 0, 0.1, 0.35);
      }
    }
    if (Input.duckHeld && this.y > 0 && this.vy > -CFG.FastFallVelocity) this.vy = -CFG.FastFallVelocity;
    const wasAir = this.y > 0;
    this.vy -= CFG.Gravity * dt; this.y += this.vy * dt;
    if (this.y <= 0) {
      this.y = 0; this.vy = 0; this.jumps = 0;
      if (wasAir) { this.landT = 0.18; Sfx.land(); FX.burst(px, CFG.GroundY + 0.05, 8, "#cdb98f", 5, 1.5, 0.13, 0.45); }
    }
    // Давхих үеийн тоос
    if (this.y <= 0 && (this.dustT -= dt) <= 0) { this.dustT = 0.09; FX.burst(px - 0.6, CFG.GroundY + 0.05, 1, "#cbb68a", 1, 1.2, 0.1, 0.35); }
    const duckNow = Input.duckHeld && this.y <= 0;
    if (duckNow && !this.ducking) Events.emit("acted", Input.actionTime);
    this.ducking = duckNow;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.redT > 0) this.redT -= dt;
    if (this.boost > 0) this.boost -= dt;
  },
  tryHit() {
    if (this.invulnerable) return false;
    if (this.shield) {
      this.shield = false; this.invuln = 1.0;
      Sfx.near(); FX.kick(0.15); FX.burst(CFG.PlayerX, CFG.GroundY + this.y + 0.8, 16, "#9fd4ff", 6, 4, 0.14, 0.6);
      FX.pop("Бамбай хамгааллаа!", CFG.PlayerX + 1, CFG.GroundY + this.y + 2.4, "#bfe3ff", 0.5);
      return false;
    }
    this.lives--; this.invuln = CFG.HitInvulnerability + Abil.inv; this.flashT = 0.3; this.redT = 0.45;
    if (this.lives <= 0 && this.revive) {
      this.revive = false; this.lives = 1; this.invuln = 2.5;
      Spawner.obstacles.forEach(o => { if (o.x < CFG.PlayerX + 6) o.resolved = true; });
      Sfx.life(); FX.burst(CFG.PlayerX, CFG.GroundY + 1, 30, "#fff3b0", 8, 6, 0.15, 1.0);
      Env.banner = "Хоёр дахь боломж!"; Env.bannerUntil = performance.now() / 1000 + 2;
    }
    Sfx.hit(); FX.kick(0.35); FX.burst(CFG.PlayerX, CFG.GroundY + this.y + 0.8, 18, "#ff6b5a", 7, 5, 0.15, 0.7);
    return true;
  },
  addLife() { this.lives = Math.min(this.lives + 1, CFG.MaxLives); },
  landT: 0, flashT: 0, redT: 0,
  draw(t) {
    const dtv = 1 / 60;
    if (this.landT > 0) this.landT -= dtv;
    if (this.flashT > 0) this.flashT -= dtv;
    // Газарт тусах сүүдэр: өндөр үсрэх тусам жижиг, бүдэг
    const sh = Math.max(0.35, 1 - this.y / 3.5);
    ellipse(CFG.PlayerX - 0.05, CFG.GroundY + 0.02, 1.9 * sh, 0.22 * sh, "#000", 0.22 * sh);
    const bob = this.y <= 0 && !this.ducking ? Math.abs(Math.sin(t * 14)) * 0.06 : 0;
    // Хамгаалалттай үе: анивчихгүй, тогтмол хагас тунгалаг + удаан (≈1.4 Гц) зөөлөн долгион
    const prot = this.invuln > 0 && this.boost <= 0;
    const a = prot ? 0.6 + 0.12 * Math.sin(t * 9) : 1, k = this.ducking ? 0.5 : 1;
    const bx = CFG.PlayerX, by = CFG.GroundY + this.y + bob;
    if (this.boost > 0) {
      for (let i = 0; i < 4; i++) rect(bx - 1.6 - i * 0.5, by + 0.5 + i * 0.3, 1.2, 0.05, "#fff3b0", 0.6);
      ellipse(bx, by + 0.9 * k, 2.6, 2.2 * k, "#ffe27a", 0.18 + 0.1 * Math.sin(t * 20));
    }
    // Давхих үе: газар дээр бол хурдан давхина, агаарт хөлөө нугална
    const ph = this.y <= 0 && !this.ducking ? t * 22 : 2.2;
    // Хөдөлгөөний амьдрал: буухад шахагдаж, үсрэхэд сунаж, өгсөхдөө хошуугаа өргөнө
    let sxk = 1, syk = 1;
    if (this.landT > 0) { const q = this.landT / 0.18; sxk = 1 + 0.1 * q; syk = 1 - 0.13 * q; }
    else if (this.vy > 4) { sxk = 0.96; syk = 1.05; }
    const tilt = this.y > 0 ? Math.max(-0.18, Math.min(0.18, this.vy * 0.012)) : 0;
    const mo = { wind: Math.min(1, Game.worldSpeed / 14) * (this.y > 0 ? 1 : 0.8), lean: -tilt * 0.6, air: !(this.y <= 0 && !this.ducking) };
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(sx(bx), sy(by));
    ctx.scale(unit * sxk, -unit * k * syk);
    ctx.rotate(tilt);
    // Мөргөлдөх агшинд нэг удаа зөөлөн гэрэлтээд жигд унтарна (анивчилтгүй)
    if (this.flashT > 0 && !Eye.on) ctx.filter = `brightness(${(1 + 0.5 * this.flashT / 0.3).toFixed(2)})`;
    drawFigure(ctx, Shop.horse, Shop.rider, ph, t, mo);
    ctx.filter = "none";
    ctx.restore();
    if (this.shield) ellipse(bx, by + 0.9 * k, 2.2, 2.3 * k, "#9fd4ff", 0.22 + 0.08 * Math.sin(t * 5));
  }
};
