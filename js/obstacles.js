// js/obstacles.js — Саадын төрлүүд, Object Pool, саад үүсгэгч (Spawner)
"use strict";

// Саад үүсгэх санамсаргүй тоо: онлайн уралдаанд бүх тоглогчид ижил seed өгнө (js/online.js)
const SpawnRand = { fn: Math.random };

// =====================================================================
// Obstacle / Collectible / ObjectPool / ObstacleSpawner
// =====================================================================
// Саадын төрлүүд. w, h, bottom — нэгжээр (газраас), mult — хурдны үржвэр, duck — бөхийж давна.
const OB = {
  stone:    { name: "Чулуу",        w: 0.8, h: 0.7,  bottom: 0,    mult: 1 },
  sheep:    { name: "Хонь",         w: 0.9, h: 0.72, bottom: 0,    mult: 1 },
  wolf:     { name: "Чоно",         w: 1.2, h: 0.8,  bottom: 0,    mult: 1.15 },
  eagle:    { name: "Бүргэд",       w: 1.0, h: 0.45, bottom: 0.95, mult: 1.1, duck: true },
  log:      { name: "Унасан мод",   w: 1.6, h: 0.5,  bottom: 0,    mult: 1 },
  bear:     { name: "Баавгай",      w: 1.3, h: 1.25, bottom: 0,    mult: 0.9 },
  crow:     { name: "Хэрээ",        w: 0.8, h: 0.4,  bottom: 1.0,  mult: 1.15, duck: true },
  snowpile: { name: "Цасан овоо",   w: 1.0, h: 0.65, bottom: 0,    mult: 1 },
  wolfpack: { name: "Чонын сүрэг",  w: 2.3, h: 0.8,  bottom: 0,    mult: 1.15 },
  branch:   { name: "Мөстэй мөчир", w: 1.4, h: 0.4,  bottom: 1.0,  mult: 1, duck: true },
  river:    { name: "Горхи",        w: 1.7, h: 0.12, bottom: 0,    mult: 1 },
  marmot:   { name: "Тарвага",      w: 0.7, h: 0.8,  bottom: 0,    mult: 1 },
  geese:    { name: "Галуу",        w: 1.3, h: 0.4,  bottom: 1.0,  mult: 1.2, duck: true },
  saxaul:   { name: "Заг",          w: 0.9, h: 0.8,  bottom: 0,    mult: 1 },
  camel:    { name: "Тэмээ",        w: 1.4, h: 1.9,  bottom: 0,    mult: 0.95 },
  vulture:  { name: "Тас",          w: 1.1, h: 0.45, bottom: 1.0,  mult: 1.1, duck: true },
  car:      { name: "Суудлын машин", w: 1.6, h: 0.82, bottom: 0,   mult: 1.2 },
  taxi:     { name: "Такси",        w: 1.5, h: 0.78, bottom: 0,    mult: 1.5 },
  bus:      { name: "Автобус",      w: 2.4, h: 1.5,  bottom: 0,    mult: 1.05 },
  horse:    { name: "Тахь",         w: 1.3, h: 1.0,  bottom: 0,    mult: 1.3 },
  moto:     { name: "Мотоцикл",     w: 1.3, h: 1.0,  bottom: 0,    mult: 1.3 }
};
// Тарвага нүхнээсээ гарч, орж байдаг тул өндөр нь хугацаанаас хамаарна
const marmotUp = o => ((o.t || 0) % 1.4) < 0.75;
const obHeight = o => o.type === "marmot" ? (marmotUp(o) ? 0.8 : 0.12) : OB[o.type].h;

// Саадыг зурна. P.r / P.e — дөрвөлжин / зууван (төв dx, газраас dy, өргөн, өндөр, өнгө)
function drawObstacle(type, P, t, o) {
  const R = P.r, E = P.e;
  switch (type) {
    case "stone": if (AtlasSprite.ok) P.path(c => AtlasSprite.obs(c, "stone")); else { R(0, 0.35, 0.9, 0.7, "#80808a"); R(-0.05, 0.62, 0.55, 0.25, "#9e9ea3"); } break;
    case "sheep": P.path(c => { if (!ObSprite.draw(c, "sheep", t, o ? o.t * 3 : 0)) drawSheep(c, t, o ? o.t * 3 : 0); }); break;
    case "wolf": P.path(c => { if (!ObSprite.draw(c, "wolf", t)) drawWolf(c, t); }); break;
    case "wolfpack": P.path(c => {
      if (ObSprite.has("wolf")) { ObSprite.draw(c, "wolf", t, 2.5, 0.62); ObSprite.draw(c, "wolf", t, 0, -0.55); return; }
      c.save(); c.translate(0.6, 0); drawWolf(c, t, 1.3); c.restore(); c.save(); c.translate(-0.55, 0); drawWolf(c, t); c.restore(); }); break;
    case "eagle": P.path(c => { if (!ObSprite.draw(c, "eagle", t)) drawBird(c, t, BIRDS.eagle); }); break;
    case "vulture": P.path(c => { if (!ObSprite.draw(c, "vulture", t)) drawBird(c, t, BIRDS.vulture); }); break;
    case "log": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "log") : drawLog(c)); break;
    case "bear": P.path(c => { if (!ObSprite.draw(c, "bear", t)) drawBear(c, t); }); break;
    case "crow": P.path(c => { if (!ObSprite.draw(c, "crow", t)) drawBird(c, t, BIRDS.crow); }); break;
    case "snowpile": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "snowpile") : drawSnowpile(c)); break;
    case "branch": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "branch") : drawBranch(c, t)); break;
    case "river": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "river") : drawRiver(c, t)); break;
    case "marmot": P.path(c => { const up = o ? marmotUp(o) : true; if (!(up && ObSprite.draw(c, "marmot", t, 0, 0, 0, [0, 1]))) drawMarmot(c, up); }); break;
    case "geese": P.path(c => {
      if (ObSprite.has("goose")) { ObSprite.draw(c, "goose", t, 1.7, 0.4, 0.08); ObSprite.draw(c, "goose", t, 0, -0.38, -0.04); return; }
      c.save(); c.translate(-0.35, -0.02); drawBird(c, t, BIRDS.goose); c.restore(); c.save(); c.translate(0.38, 0.08); drawBird(c, t, { ...BIRDS.goose, ph: 1.7 }); c.restore(); }); break;
    case "saxaul": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "saxaul") : drawSaxaul(c)); break;
    case "horse": P.path(c => { if (!ObSprite.draw(c, "takhi", t)) drawTakhi(c, t); }); break;
    case "moto": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "moto") : drawMoto(c, t)); break;
    case "car": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "car", AtlasSprite.car(o && o.color)) : drawCar(c, t, o && o.color)); break;
    case "taxi": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "taxi") : drawTaxi(c, t)); break;
    case "bus": P.path(c => AtlasSprite.ok ? AtlasSprite.obs(c, "bus") : drawBus(c, t)); break;
    case "camel": P.path(c => { if (!ObSprite.draw(c, "camel", t)) drawCamel(c, t); }); break;
  }
}

const CAR_COLORS = ["#c0392b", "#f5f5f2", "#2c3e50", "#7f8c8d", "#1e6fb8", "#2e8b57", "#d4d4d0"];
class Pool {
  constructor(factory) { this.factory = factory; this.free = []; this.created = 0; }
  get() { if (this.free.length) return this.free.pop(); this.created++; return this.factory(); }
  release(o) { this.free.push(o); }
}
const pools = { item: new Pool(() => ({})) };
const poolFor = type => pools[type] || (pools[type] = new Pool(() => ({})));

const Spawner = {
  obstacles: [], items: [], timer: 1.5,
  spawnX() { return camX + halfW + CFG.SpawnMargin; },
  despawnX() { return camX - halfW - 3; },
  reset() {
    this.obstacles.forEach(o => poolFor(o.type).release(o)); this.items.forEach(i => pools.item.release(i));
    this.obstacles = []; this.items = []; this.timer = 1.5; this.ingotT = 50 + SpawnRand.fn() * 20;
  },
  tick(dt, speed, prof, now) {
    this.ingotT -= dt;
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = prof.gapMin + SpawnRand.fn() * (prof.gapMax - prof.gapMin);
      const o = this.spawnObstacle(prof);
      this.spawnItems(o, speed);
    }
    const move = speed * dt, pb = Player.hitbox();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i], d = OB[o.type], h = obHeight(o);
      o.t = (o.t || 0) + dt;
      o.x -= move * d.mult;
      if (!o.seen && o.x - CFG.PlayerX <= CFG.SeenTimeToImpact * speed * d.mult) { o.seen = true; Events.emit("seen", o, now); }
      if (!o.resolved && Math.abs(o.x - CFG.PlayerX) < d.w / 2 + Player.W / 2) {
        const g2 = d.duck ? (CFG.GroundY + d.bottom) - (pb.y + pb.h) : pb.y - (CFG.GroundY + d.bottom + h);
        if (g2 >= 0) o.minGap = o.minGap === undefined ? g2 : Math.min(o.minGap, g2);
      }
      if (!o.resolved) {
        const hb = { x: o.x - d.w / 2, y: CFG.GroundY + d.bottom, w: d.w, h };
        if (overlaps(hb, pb)) { if (Player.tryHit()) { o.resolved = true; Events.emit("hit", o); } }
        else if (o.x + d.w / 2 < pb.x) { o.resolved = true; Events.emit("passed", o, o.minGap !== undefined && o.minGap < 0.45); }
      }
      if (o.x < this.despawnX()) { this.obstacles.splice(i, 1); poolFor(o.type).release(o); }
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= move;
      if (it.vy) { it.h += it.vy * dt; if (it.h <= 0.5) { it.h = 0.5; it.vy = 0; } }
      // Соронз: ойрхон зоосыг тоглогч руу татна
      if (Shop.active.magnet && it.type === "coin") {
        const dx = CFG.PlayerX - it.x, dy = (Player.y + 0.8) - it.h, dist = Math.hypot(dx, dy);
        if (dist < 4.5 && dist > 0.01) { const f = Math.min(1, 14 * dt / dist); it.x += dx * f; it.h += dy * f; it.vy = 0; }
      }
      const hb = { x: it.x - 0.3, y: CFG.GroundY + it.h - 0.3, w: 0.6, h: 0.6 };
      if (overlaps(hb, pb)) { this.collect(it.type, it.x, CFG.GroundY + it.h, it.v); this.items.splice(i, 1); pools.item.release(it); }
      else if (it.x < this.despawnX()) { this.items.splice(i, 1); pools.item.release(it); }
    }
  },
  // DDA-гийн магадлал газрын саадад буулгагдана: "eagle" → бөхийх саад, "wolf" → дунд, бусад → хөнгөн
  spawnType(type, offset = 0) {
    const o = poolFor(type).get();
    o.type = type; o.x = this.spawnX() + offset; o.seen = false; o.resolved = false; o.minGap = undefined; o.t = SpawnRand.fn() * 1.4;
    if (type === "car") o.color = CAR_COLORS[Math.floor(SpawnRand.fn() * CAR_COLORS.length)];
    this.obstacles.push(o); return o;
  },
  spawnObstacle(p) {
    const map = Shop.map, r = SpawnRand.fn();
    const easy = () => map.easy[Math.floor(SpawnRand.fn() * map.easy.length)];
    const type = r < p.eagle ? map.duck : (r < p.eagle + p.wolf ? map.mid : easy());
    const o = this.spawnType(type);
    // Хэд хэдэн саад дараалан: хос, газрын дараа агаарын, гурван хэмнэлт
    if (SpawnRand.fn() < p.cluster && !OB[type].duck) {
      const v = Game.worldSpeed, k = SpawnRand.fn();
      if (k < 0.35) { this.spawnType(type === map.mid ? easy() : type, OB[type].w / 2 + 0.55); }
      else if (k < 0.7) { this.spawnType(map.duck, v * 0.95); this.timer += 0.95; }
      else { this.spawnType(easy(), v * 0.85); this.spawnType(easy(), v * 1.7); this.timer += 1.7; }
    }
    return o;
  },
  spawnItems(o, speed) {
    const x = this.spawnX(), d = OB[o.type];
    if (SpawnRand.fn() < CFG.CoinChance) {
      if (d.duck) { for (let i = -1; i <= 1; i++) this.addItem("coin", x + i * 0.8, 0.4); }
      else {
        const top = d.bottom + d.h;
        this.addItem("coin", x - 1, top + 1.0); this.addItem("coin", x, top + 1.5); this.addItem("coin", x + 1, top + 1.0);
      }
    }
    const midX = x + speed * this.timer * 0.5, roll = SpawnRand.fn();
    // Хадаг ховор: дөрөв ба түүнээс олон амьтай үед огт гарахгүй
    if (roll < CFG.HadagChance) { if (Player.lives < 4) this.addItem("hadag", midX, 0.6); }
    else if (roll < CFG.HadagChance + CFG.AiragChance) this.addItem("airag", midX, 0.6);
    // Алтан ембүү: минут орчим тутамд нэг (50–70 с), өндөрт хөвж явна — үсэрч авна
    if (this.ingotT <= 0) { this.addItem("ingot", midX + 1.6, 1.7); this.ingotT = 50 + SpawnRand.fn() * 20; }
  },
  addItem(type, x, h, vy = 0) { const it = pools.item.get(); it.type = type; it.x = x; it.h = h; it.vy = vy; it.v = type === "coin" ? rollCoin() : 0; this.items.push(it); },
  collect(type, x, y, v = 5) {
    if (type === "coin") {
      const n = Shop.active.double ? 2 : 1, ct = coinType(v);
      Sfx.coin(); FX.burst(x, y, ct.rare ? 26 : 6, ct.glow, ct.rare ? 7 : 3, ct.rare ? 5 : 2, 0.1, ct.rare ? 0.9 : 0.4);
      FX.pop((ct.rare ? "Ховор зоос! " : "") + "+" + v * n, x, y + 0.45, ct.glow, ct.rare ? 0.75 : 0.55);
      if (ct.rare) { Sfx.life(); FX.kick(0.25); }
      if (n > 1) Score.coins += v; // хоёр дахь нь доорх үйл явдлаар нэмэгдэнэ
    }
    if (type === "chest") {
      const gain = 300 + Math.floor(SpawnRand.fn() * 501);
      Score.coins += gain; Sfx.life(); Sfx.coin(); FX.kick(0.2);
      FX.burst(x, y, 30, "#ffd84a", 8, 6, 0.14, 1.0); FX.pop(`Эрдэнэс! +${gain} зоос`, x, y + 0.8, "#ffe27a", 0.7);
    }
    if (type === "ingot") {
      Shop.addIngots(1); Score.ingots = (Score.ingots | 0) + 1; Sfx.life(); Sfx.coin(); FX.kick(0.2);
      FX.burst(x, y, 34, "#ffd84a", 8, 6, 0.14, 1.0); FX.pop("+1 алтан ембүү!", x, y + 0.8, "#ffe27a", 0.7);
    }
    if (type === "hadag") { Player.addLife(); Sfx.life(); FX.burst(x, y, 14, "#9fd4ff", 4, 3, 0.12, 0.7); FX.pop("+1 амь", x, y + 0.6, "#bfe3ff", 0.55); }
    if (type === "airag") { Player.boost = Player.airagDuration; Sfx.boost(); FX.kick(0.12); FX.burst(x, y, 14, "#fff6d5", 5, 3, 0.12, 0.7); FX.pop("АЙРАГ!", x, y + 0.6, "#ffe48a", 0.6); }
    Events.emit("collected", type, v);
  },
  draw(t) {
    const g = CFG.GroundY;
    for (const o of this.obstacles) {
      const x = o.x, d = OB[o.type];
      // Сүүдэр (шувууны сүүдэр газар дээр бүдэг)
      if (o.type !== "river" && o.type !== "branch") ellipse(x + 0.05, g + 0.02, d.w * 1.15, 0.2, "#000", d.duck ? 0.08 : 0.2);
      drawObstacle(o.type, {
        r: (dx, dy, w, h, c, a) => rect(x + dx, g + dy, w, h, c, a),
        e: (dx, dy, w, h, c, a) => ellipse(x + dx, g + dy, w, h, c, a),
        path: fn => { ctx.save(); ctx.translate(sx(x), sy(g)); ctx.scale(unit, -unit); fn(ctx); ctx.restore(); }
      }, t, o);
    }
    for (const it of this.items) {
      const fn = { coin: drawCoin, hadag: drawHadag, airag: drawAirag, chest: drawChest, ingot: drawIngot }[it.type];
      ctx.save(); ctx.translate(sx(it.x), sy(g + it.h)); ctx.scale(unit, -unit);
      if (it.type === "chest") ctx.globalAlpha = 1;
      fn(ctx, t + it.x * 0.3, it.v);
      ctx.restore();
    }
  }
};
function overlaps(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
