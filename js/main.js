// js/main.js — Үндсэн давталт: тоглоом эхлэх цэг
"use strict";

// =====================================================================
// Үндсэн давталт
// =====================================================================
let last = performance.now();
// Гүйцэтгэлийн хамгаалалт: нарийн дүрслэл удаан төхөөрөмж дээр гацвал зургийн нягтралыг автоматаар бууруулна
let slowT = 0, slowN = 0;
function frame(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.1)); last = now;
  const t = now / 1000;
  if (maxDpr > 1 && Game.state === "playing") {
    slowT += dt; slowN++;
    if (slowT >= 3) { if (slowN / slowT < 40) { maxDpr = Math.max(1, maxDpr - 0.5); resize(); } slowT = 0; slowN = 0; }
  }
  Game.tick(dt, t);
  NewYear.tick(dt, t);

  const sh = FX.shake * unit * 0.6 * Eye.shakeK;
  ctx.setTransform(dpr, 0, 0, dpr, (Math.random() - 0.5) * sh * dpr, (Math.random() - 0.5) * sh * dpr);
  Env.drawBack(t);
  Surprise.drawSky(t);
  Env.drawGround();
  Spawner.draw(t);
  Extras.drawWorld(t);
  Player.draw(t);
  FX.draw();
  Env.drawWeather(t);
  Env.drawLighting();
  Scenery.grade();
  NewYear.drawFront(t);
  Surprise.drawOverlay();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (Game.state === "playing" || Game.state === "paused") { drawHud(t); Extras.drawHud(t); Hud.flush(t); }
  Music.tick();
  requestAnimationFrame(frame);
}
refreshMenu();
refreshAccount();
Account.init();
requestAnimationFrame(frame);
