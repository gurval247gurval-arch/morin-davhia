// js/maps.js — Газрууд, улирлын замууд, цаг агаар, орчин
"use strict";

// =====================================================================
// Газрууд (улирлын замууд) ба орчин
// =====================================================================
const SEASON_NAMES = { spring: "Хавар", summer: "Зун", autumn: "Намар", winter: "Өвөл" };
function currentSeason(d = new Date()) {
  const m = d.getMonth() + 1;
  return m >= 3 && m <= 5 ? "spring" : m >= 6 && m <= 8 ? "summer" : m >= 9 && m <= 10 ? "autumn" : "winter";
}
const SEASON_DISCOUNT = 0.3;
const MAPS = [
  { id: "summer", name: "Зуны тал нутаг", price: 0, season: "summer", desc: "Хонь, чоно, бүргэд. Цэлмэг тэнгэр.",
    sky: [0.55, 0.78, 0.95], ground: [0.42, 0.68, 0.30], hill: [0.33, 0.55, 0.30], easy: ["sheep"], mid: "wolf", duck: "eagle", weather: null, props: ["ger", "wrestlers", "herd", "tug", "archers", "ovooWorship"] },
  { id: "autumn", name: "Намрын ой", price: 5000, season: "autumn", desc: "Унасан мод, баавгай, хэрээ. Шар навч унана.",
    sky: [0.72, 0.80, 0.88], ground: [0.60, 0.50, 0.26], hill: [0.82, 0.45, 0.15], easy: ["log", "sheep"], mid: "bear", duck: "crow", weather: "leaves", props: ["larch", "nuudel", "birch", "tsatsal", "larch", "birch"] },
  { id: "winter", name: "Өвлийн цаст тал", price: 10000, season: "winter", desc: "Цасан овоо, чонын сүрэг, мөстэй мөчир. Цасан шуурга нүд халхална.",
    sky: [0.78, 0.85, 0.92], ground: [0.93, 0.95, 0.98], hill: [0.80, 0.86, 0.93], easy: ["snowpile"], mid: "wolfpack", duck: "branch", weather: "snow", haze: [0.95, 0.97, 1.0], props: ["zolgolt", "pine", "eagleHunter", "ovooSnow", "pine", "tsatsalSnow"] },
  { id: "spring", name: "Хаврын үертэй гол", price: 7000, season: "spring", desc: "Горхи, нүхнээс гарч ирэх тарвага, галуу. Бороо орно.",
    sky: [0.62, 0.80, 0.90], ground: [0.48, 0.72, 0.35], hill: [0.40, 0.62, 0.38], easy: ["river", "sheep"], mid: "marmot", duck: "geese", weather: "rain", props: ["ger", "zel", "herd", "ovooWorship", "tsatsal", "herd"] },
  { id: "gobi", name: "Говийн элсэн манхан", price: 15000, season: null, desc: "Заг, өндөр тэмээ, тас. Шороон шуурга нүд халхална.",
    sky: [0.95, 0.84, 0.62], ground: [0.88, 0.74, 0.47], hill: [0.80, 0.60, 0.36], easy: ["saxaul", "sheep"], mid: "camel", duck: "vulture", weather: "sand", haze: [0.88, 0.72, 0.45], props: ["caravan", "dune", "tsatsal", "ovooWorship", "dune", "caravan"] },
  { id: "ub", name: "Улаанбаатар хот", price: 25000, season: null, desc: "Зөвхөн машин: суудлын машин, урт автобус, хурдан такси. Хааяа утаа нүд халхална.",
    sky: [0.70, 0.74, 0.79], ground: [0.27, 0.28, 0.30], hill: [0.48, 0.52, 0.58], easy: ["car"], mid: "bus", duck: "taxi", weather: "smog", haze: [0.58, 0.57, 0.53], city: true, props: ["govPalace", "tower", "dramaTheatre", "templeMuseum", "natMuseum", "gerDistrict"] }
];
// PROMO_ALL_FREE: true — бүх газрыг түр үнэгүй болгоно (false болговол хэвийн үнэ, авсан газар үлдэнэ).
const PROMO_ALL_FREE = false;
// promoFree: true — түр үнэгүй урамшуулал. Дуусгахдаа false болгоно (авсан хүмүүст үлдэнэ).
function mapPrice(m) { if (m.promoFree) return 0; return m.price > 0 && m.season === currentSeason() ? Math.round(m.price * (1 - SEASON_DISCOUNT)) : m.price; }

const Env = {
  sky: MAPS[0].sky, ground: MAPS[0].ground, hill: MAPS[0].hill, hills: [], banner: "", bannerUntil: 0,
  clouds: [], grass: [], flakes: [], hazeT: 20, hazeA: 0, props: [], stars: [], mtn: 0, scroll: 0, day: 0.1, night: 0, warm: 0,
  init() {
    this.hills = []; for (let i = 0; i < 9; i++) this.hills.push({ x: -24 + i * 6, h: i % 2 ? 3 : 4, i });
    // Үүл: хэд хэдэн бөмбөлгөөс тогтоно
    this.clouds = []; for (let i = 0; i < 6; i++) {
      const w = 1.6 + Math.random() * 1.6, lobes = [];
      for (let j = 0; j < 5; j++) lobes.push({ dx: (j - 2) * w * 0.24 + (Math.random() - 0.5) * 0.2, dy: (j === 0 || j === 4 ? 0 : 0.12 + Math.random() * 0.22) * w * 0.5, r: w * (j === 0 || j === 4 ? 0.2 : 0.26 + Math.random() * 0.1) });
      this.clouds.push({ x: -24 + i * 8 + Math.random() * 4, y: 2 + Math.random() * 2.5, w, lobes });
    }
    // Газрын жижиг зүйлс: өвс, цэцэг, чулуу (k — төрөл, v — хувилбар)
    this.grass = []; for (let i = 0; i < 64; i++) this.grass.push({ x: -24 + i * 0.75 + Math.random() * 0.5, y: -0.25 - Math.random() * 2.3, w: 0.08 + Math.random() * 0.12, k: Math.random(), v: Math.random() });
    this.grass.sort((p, q) => q.y - p.y);
    this.stars = []; for (let i = 0; i < 90; i++) this.stars.push({ x: Math.random(), y: Math.random() * 0.55, s: 0.4 + Math.random() * 1.5, ph: Math.random() * 6 });
    this.flakes = []; for (let i = 0; i < 70; i++) this.flakes.push({ x: -24 + Math.random() * 48, y: -3 + Math.random() * 9, s: Math.random(), ph: Math.random() * 6 });
  },
  reset() {
    const m = Shop.map; this.sky = m.sky; this.ground = m.ground; this.hill = m.hill;
    this.hazeT = 15 + Math.random() * 10; this.hazeA = 0; this.stormLeft = 0; this.banner = "";
    // Арын дэвсгэрийн гэр, овоо, сүрэг, мод (газар бүрт өөр)
    this.props = []; const list = typeof NewYear !== "undefined" ? NewYear.props(m) : (m.props || []);
    for (let i = 0, x = -14; i < 6 && list.length; i++, x += (m.city ? 9.5 : 8) + Math.random() * 4) this.props.push({ x, type: list[i % list.length], s: 0.45 + Math.random() * 0.15 });
  },
  tick(dt, speed, dist, t) {
    const m = Shop.map;
    for (const h of this.hills) { h.x -= speed * 0.25 * dt; if (h.x < -24 - 6) h.x += 9 * 6; }
    for (const c of this.clouds) { c.x -= (speed * 0.08 + 0.3) * dt; if (c.x < -26) c.x += 48; }
    this.mtn += speed * 0.06 * dt; this.scroll += speed * dt;
    for (const p of this.props) p.x -= speed * 0.4 * dt;
    for (const p of this.props) if (p.x < -22) { let mx = -1e9; for (const q of this.props) mx = Math.max(mx, q.x); p.x = mx + (m.city ? 9.5 : 8) + Math.random() * 4; }
    // Өдөр шөнийн эргэлт: 1500 м тутамд өдөр → үдэш → шөнө → үүр
    const ph = Game.state === "menu" ? 0.15 : ((dist % 1500) / 1500 + 0.08) % 1;
    this.day = ph;
    const ramp = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
    this.night = ph < 0.6 ? 0 : ph < 0.68 ? ramp(0.6, 0.68, ph) : ph < 0.88 ? 1 : 1 - ramp(0.88, 0.96, ph);
    this.warm = Math.max(0, 1 - Math.abs(ph - 0.6) / 0.07) + Math.max(0, 1 - Math.abs(ph - 0.93) / 0.05);
    for (const g of this.grass) { g.x -= speed * dt; if (g.x < -24) g.x += 48; }
    if (m.weather) {
      const fall = { leaves: 1.2, sakura: 0.9, snow: 1.5, rain: 9, sand: 0.3, smog: 0.15 }[m.weather], drift = { leaves: 0.5, sakura: 0.45, snow: 0.35, rain: 0.15, sand: 1.4, smog: 0.5 }[m.weather];
      for (const f of this.flakes) {
        f.x -= (speed * drift + 0.5) * dt + (m.weather === "snow" || m.weather === "leaves" || m.weather === "sakura" ? Math.sin(t * 2 + f.ph) * 0.6 * dt : 0);
        f.y -= fall * (0.6 + f.s * 0.8) * dt;
        if (f.y < -3.2) { f.y = 5.2; f.x = -24 + Math.random() * 48; }
        if (f.x < -24) f.x += 48;
      }
    }
    // Шуурга: хааяа хэдэн секунд нүд халхална (зөвхөн өвөл, говь)
    if (m.haze && Game.state === "playing") {
      this.hazeT -= dt;
      if (this.hazeT <= 0) { this.hazeT = 18 + Math.random() * 10; this.stormLeft = 3.5; this.banner = m.weather === "snow" ? "Цасан шуурга!" : m.weather === "smog" ? "Утаа!" : "Шороон шуурга!"; this.bannerUntil = t + 1.5; }
      if (this.stormLeft > 0) this.stormLeft -= dt;
      const target = this.stormLeft > 0 ? 0.55 : 0;
      this.hazeA += (target - this.hazeA) * Math.min(1, dt * 2.5);
    } else this.hazeA = Math.max(0, this.hazeA - dt);
  },
  // Тэнгэрийн өнгө: өдөр, үдшийн туяа, шөнийг хольж, дээрээс тэнгэрийн хаяа руу шилжинэ
  skyColors() {
    const m = Shop.map, dayTop = mix(m.sky, [0.24, 0.45, 0.78], 0.35), dayBot = mix(m.sky, [1, 1, 1], 0.3);
    let top = mix(dayTop, [0.36, 0.3, 0.56], this.warm * 0.8), bot = mix(dayBot, [0.99, 0.62, 0.38], this.warm * 0.85);
    top = mix(top, [0.03, 0.05, 0.14], this.night); bot = mix(bot, [0.12, 0.15, 0.3], this.night);
    return [top, bot];
  },
  // Уулын нурууны цэгүүд (дэлгэцийн биш, ертөнцийн координат)
  ridgePts(scroll, step, hAt) {
    const base = Math.floor(scroll / step), frac = scroll % step, pts = [], n = Math.ceil((halfW * 2 + 6) / step);
    for (let i = 0; i <= n; i++) pts.push([camX - halfW - 2 + i * step - frac, hAt(base + i)]);
    return pts;
  },
  // Уулс: өндрөөс доош бүдгэрэх өнгө, нарны эсрэг талын сүүдэртэй хажуу, цаст оргил
  drawRidge(pts, top, bot, shade, snowH, snowA) {
    const g = CFG.GroundY, yb = sy(g - 0.2), X = p => sx(p[0]), Y = p => sy(g + p[1]);
    let hi = 0; for (const p of pts) hi = Math.max(hi, p[1]);
    ctx.beginPath(); ctx.moveTo(X(pts[0]), yb);
    for (const p of pts) ctx.lineTo(X(p), Y(p));
    ctx.lineTo(X(pts[pts.length - 1]), yb); ctx.closePath();
    const gr = ctx.createLinearGradient(0, sy(g + hi), 0, yb); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot));
    ctx.fillStyle = gr; ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], l = pts[i - 1], r = pts[i + 1];
      if (p[1] <= l[1] || p[1] <= r[1]) continue; // зөвхөн оргил
      const st = p[0] - l[0], h = p[1];
      // баруун дээрээс нар тусна → оргилын зүүн хажуу сүүдэртэй, хяр нь тахиралдана
      ctx.fillStyle = `rgba(12,18,45,${shade})`;
      ctx.beginPath(); ctx.moveTo(X(p), Y(p)); ctx.lineTo(X(l), Y(l)); ctx.lineTo(X(l), yb);
      ctx.lineTo(sx(p[0] - st * 0.22), yb); ctx.lineTo(sx(p[0] + st * 0.08), sy(g + h * 0.42)); ctx.lineTo(sx(p[0] - st * 0.1), sy(g + h * 0.7)); ctx.closePath(); ctx.fill();
      if (snowA > 0 && h > snowH) { // цаст оргил
        const k = Math.min(0.55, (h - snowH) / h + 0.12), L = [p[0] + (l[0] - p[0]) * k, p[1] + (l[1] - p[1]) * k], R = [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k];
        ctx.fillStyle = `rgba(255,255,255,${snowA})`;
        ctx.beginPath(); ctx.moveTo(X(p), Y(p)); ctx.lineTo(X(R), Y(R));
        ctx.lineTo(sx(p[0] + st * k * 0.5), sy(g + R[1] + h * 0.07)); ctx.lineTo(sx(p[0] + st * k * 0.15), sy(g + R[1] - h * 0.05));
        ctx.lineTo(sx(p[0] - st * k * 0.3), sy(g + L[1] + h * 0.08)); ctx.lineTo(X(L), Y(L)); ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(150,175,220,${snowA * 0.5})`;
        ctx.beginPath(); ctx.moveTo(X(p), Y(p)); ctx.lineTo(X(L), Y(L)); ctx.lineTo(sx(p[0] - st * k * 0.3), sy(g + L[1] + h * 0.08)); ctx.lineTo(sx(p[0] - st * 0.03), sy(g + h * 0.86)); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  },
  drawBack(t) {
    const m = Shop.map, [top, bot] = this.skyColors(), horizon = sy(CFG.GroundY), g0 = CFG.GroundY;
    const gr = ctx.createLinearGradient(0, 0, 0, horizon);
    gr.addColorStop(0, rgb(top)); gr.addColorStop(0.62, rgb(mix(top, bot, 0.6))); gr.addColorStop(1, rgb(mix(bot, [1, 0.97, 0.9], 0.25 * (1 - this.night))));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // Од
    if (this.night > 0.05) for (const s of this.stars) {
      ctx.globalAlpha = this.night * (0.45 + 0.55 * Math.sin((t || 0) * 2 + s.ph) ** 2);
      ctx.fillStyle = s.ph > 5 ? "#ffe9c4" : s.ph < 1 ? "#cfe0ff" : "#fff"; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.s, 0, Math.PI * 2); ctx.fill();
      if (s.s > 1.6) { ctx.fillRect(s.x * W - s.s * 3, s.y * H - 0.4, s.s * 6, 0.8); ctx.fillRect(s.x * W - 0.4, s.y * H - s.s * 3, 0.8, s.s * 6); }
    }
    ctx.globalAlpha = 1;
    if (typeof NewYear !== "undefined") NewYear.drawSky(t);   // салют уулын ард
    // Нар (туяатай, төв нь цайвар) ба сар (тогоотой)
    const dp = this.day, sunUp = dp < 0.66, k = sunUp ? dp / 0.66 : 0;
    if (sunUp) {
      const sxp = camX + halfW - 2.5 - k * 4, syp = 3.4 - k * k * 6.5, col0 = m.city ? "rgba(240,230,200," : this.warm > 0.2 ? "rgba(255,170,90," : "rgba(255,240,170,";
      const g2 = ctx.createRadialGradient(sx(sxp), sy(syp), unit * 0.3, sx(sxp), sy(syp), unit * 3.4);
      g2.addColorStop(0, col0 + (m.city ? "0.5)" : "0.65)")); g2.addColorStop(0.35, col0 + "0.18)"); g2.addColorStop(1, col0 + "0)");
      ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
      const g3 = ctx.createRadialGradient(sx(sxp), sy(syp), 0, sx(sxp), sy(syp), unit * 0.75);
      const core = this.warm > 0.2 ? ["#fff1c9", "#ffb35c", "#ff8f3a"] : m.city ? ["#fffdf0", "#efe6c8", "#e6dcb8"] : ["#ffffff", "#fff6b8", "#ffe98a"];
      g3.addColorStop(0, core[0]); g3.addColorStop(0.7, core[1]); g3.addColorStop(1, core[2]);
      ctx.globalAlpha = m.city ? 0.75 : 1; ctx.fillStyle = g3; ctx.beginPath(); ctx.arc(sx(sxp), sy(syp), unit * 0.75, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (this.night > 0.05) {
      const mx = sx(camX + halfW - 3), my = sy(3.4), r = unit * 0.55;
      ctx.globalAlpha = this.night;
      const gm = ctx.createRadialGradient(mx, my, r * 0.8, mx, my, r * 4); gm.addColorStop(0, "rgba(200,215,255,.28)"); gm.addColorStop(1, "rgba(200,215,255,0)");
      ctx.fillStyle = gm; ctx.fillRect(mx - r * 4, my - r * 4, r * 8, r * 8);
      const gd = ctx.createRadialGradient(mx - r * 0.3, my - r * 0.3, r * 0.1, mx, my, r); gd.addColorStop(0, "#fffef2"); gd.addColorStop(1, "#d9d6c2");
      ctx.fillStyle = gd; ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(150,150,140,.45)";
      for (const [dx, dy, rr] of [[-0.3, -0.2, 0.2], [0.25, 0.1, 0.26], [-0.1, 0.42, 0.14], [0.36, -0.42, 0.11], [-0.5, 0.2, 0.1]]) { ctx.beginPath(); ctx.arc(mx + dx * r, my + dy * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    // Үүл: доод тал сүүдэртэй, дээд тал гэрэлтэй бөмбөлгүүд
    const cLit = rgb(mix(mix([1, 1, 1], bot, 0.12 + this.night * 0.55), [1, 0.75, 0.5], this.warm * 0.35));
    const cSh = rgb(mix(mix([0.72, 0.78, 0.88], top, 0.25 + this.night * 0.5), [0.75, 0.45, 0.45], this.warm * 0.4));
    for (const c of this.clouds) {
      const cx = c.x + camX;
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = cSh; ctx.beginPath();
      for (const l of c.lobes) { ctx.moveTo(sx(cx + l.dx) + l.r * unit, sy(c.y + l.dy - 0.07)); ctx.arc(sx(cx + l.dx), sy(c.y + l.dy - 0.07), l.r * unit, 0, Math.PI * 2); }
      ctx.rect(sx(cx - c.w * 0.5), sy(c.y + 0.05), c.w * unit, c.w * 0.2 * unit); ctx.fill();
      ctx.fillStyle = cLit; ctx.beginPath();
      for (const l of c.lobes) { ctx.moveTo(sx(cx + l.dx + 0.03) + l.r * 0.86 * unit, sy(c.y + l.dy + 0.04)); ctx.arc(sx(cx + l.dx + 0.03), sy(c.y + l.dy + 0.04), l.r * 0.86 * unit, 0, Math.PI * 2); }
      ctx.fill();
      // үүлний хавтгай ёроол
      ctx.fillStyle = cSh; ctx.beginPath(); ctx.ellipse(sx(cx), sy(c.y - c.w * 0.1), c.w * 0.62 * unit, c.w * 0.07 * unit, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Алс холын уулс (хамгийн удаан) ба ойрын нуруу — агаарын бүдгэрэлтэй
    const nightC = [0.05, 0.07, 0.15], winter = m.id === "winter";
    const far = mix(mix(m.hill, bot, 0.62), nightC, this.night * 0.5);
    this.drawRidge(this.ridgePts(this.mtn, 2, k => 1.3 + 1.1 * Math.abs(Math.sin(k * 1.7) + 0.6 * Math.sin(k * 0.53) + 0.3 * Math.sin(k * 3.1))),
      mix(far, top, 0.15), mix(far, bot, 0.45), 0.14, winter ? 1.2 : m.city ? 1.6 : 2.5, winter ? 0.9 : m.city ? 0.4 : 0.75 * (1 - this.night * 0.4));
    const mid = mix(mix(m.hill, bot, 0.36), nightC, this.night * 0.5);
    this.drawRidge(this.ridgePts(this.mtn * 2.2 + 40, 1.6, k => 0.75 + 0.75 * Math.abs(Math.sin(k * 1.3 + 2) + 0.5 * Math.sin(k * 2.9))),
      mid, mix(mid, bot, 0.4), 0.16, winter ? 0.9 : 9, winter ? 0.85 : 0);
    const hillRGB = mix(this.hill, nightC, this.night * 0.45), hillCol = rgb(hillRGB);
    if (m.city) { this.drawHaze(bot, 0.3); this.drawProps(t, false); drawCity(this.hills, hillRGB, this.night); this.drawProps(t, true); return; }
    // Толгод: оройдоо гэрэлтэй, суурь руугаа бараан; сэвсгэр бут, сүүдэр
    for (const h of this.hills) {
      const cx = sx(h.x + camX), rx = 3.5 * unit, ry = h.h / 2 * unit;
      const hg = ctx.createLinearGradient(0, horizon - ry, 0, horizon);
      hg.addColorStop(0, rgb(mix(hillRGB, [1, 1, 0.8], 0.16 * (1 - this.night)))); hg.addColorStop(0.5, hillCol); hg.addColorStop(1, rgb(hillRGB.map(v => v * 0.8)));
      ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(cx, horizon, rx, ry, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = "rgba(10,20,40,.1)"; ctx.beginPath(); ctx.ellipse(cx - rx * 0.45, horizon + ry * 0.1, rx * 0.8, ry * 0.95, 0, 0, Math.PI * 2); ctx.fill(); // сүүдэртэй энгэр
      if (winter) { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.ellipse(cx + rx * 0.08, horizon - ry * 0.8, rx * 0.5, ry * 0.3, 0, 0, Math.PI * 2); ctx.fill(); }
      // энгэрийн бут, мод (алсаас цэг мэт)
      const bush = m.id === "autumn" ? ["#b8651a", "#d9a22c", "#8a4a16"] : winter ? ["#5d7a6a", "#48604f", "#6f8c7c"] : m.id === "gobi" ? ["#8a7a48", "#9a8a56", "#7a6a3c"] : ["#2f6a34", "#3d7a3a", "#285a30"];
      if (!winter && m.id !== "gobi") for (let j = 0; j < 7; j++) {
        const a = Math.PI * (0.12 + 0.76 * rnd(h.i * 31 + j)), rr = 0.35 + 0.6 * rnd(h.i * 17 + j * 3), bx = cx + Math.cos(a) * rx * rr, by = horizon - Math.sin(a) * ry * rr, bs = unit * (0.07 + 0.07 * rnd(j + h.i)) * (1.2 - rr * 0.5);
        ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.ellipse(bx - bs * 0.6, by + bs * 0.45, bs * 1.5, bs * 0.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = bush[j % 3]; ctx.beginPath(); ctx.ellipse(bx, by, bs * 1.2, bs * 0.7, 0, 0, Math.PI * 2); ctx.ellipse(bx + bs, by + bs * 0.15, bs * 0.9, bs * 0.5, 0, 0, Math.PI * 2); ctx.ellipse(bx + bs * 0.4, by - bs * 0.45, bs * 0.8, bs * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    this.drawHaze(bot, 0.22);
    this.drawProps(t);
  },
  // Тэнгэрийн хаяаны манан (алс хол бүдгэрнэ)
  drawHaze(bot, a) {
    const horizon = sy(CFG.GroundY), hz = ctx.createLinearGradient(0, horizon - unit * 2.6, 0, horizon), c = bot.map(v => Math.round(v * 255)).join(",");
    hz.addColorStop(0, `rgba(${c},0)`); hz.addColorStop(1, `rgba(${c},${a})`);
    ctx.fillStyle = hz; ctx.fillRect(0, horizon - unit * 2.6, W, unit * 2.6);
  },
  drawProps(t, front) {
    const city = Shop.map.city;
    for (const p of this.props) {
      const fn = PROP_FN[p.type]; if (!fn) continue;
      if (front !== undefined && LANDMARKS.has(p.type) !== front) continue;   // хотод дурсгалт барилга орон сууцны өмнө
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(sx(p.x + camX), sy(CFG.GroundY + (city ? 0 : 0.55)));
      const s2 = city ? (p.type === "tower" ? 0.75 : LANDMARKS.has(p.type) ? 0.85 * (typeof CITY_SCALE !== "undefined" && CITY_SCALE[p.type] || 1) : 0.8) : p.s * (PROP_SCALE[p.type] || 1);
      ctx.scale(unit * s2, -unit * s2);
      fn(ctx, t);
      ctx.restore();
    }
  },
  // Гэрэлтүүлэг: шөнө харанхуйлж, үдэш улбар туяа тусна (HUD-аас өмнө зурна)
  drawLighting() {
    if (this.warm > 0.02) { ctx.fillStyle = `rgba(255,140,60,${0.12 * Math.min(1, this.warm)})`; ctx.fillRect(0, 0, W, H); }
    if (this.night > 0.02) {
      ctx.fillStyle = `rgba(8,12,38,${0.38 * this.night})`; ctx.fillRect(0, 0, W, H);
      // морьтны орчмыг бага зэрэг гэрэлтүүлнэ
      const px = sx(CFG.PlayerX + 1), py = sy(CFG.GroundY + 1);
      const g = ctx.createRadialGradient(px, py, unit * 0.5, px, py, unit * 4);
      g.addColorStop(0, `rgba(255,220,150,${0.12 * this.night})`); g.addColorStop(1, "rgba(255,220,150,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  },
  drawGround() {
    // Газар: тэнгэрийн хаяа руу цайвар, наашаа бараан (гүн мэдрэмж)
    const m = Shop.map, G = this.ground, g0 = CFG.GroundY, gTop = sy(g0), gg = ctx.createLinearGradient(0, gTop, 0, H);
    gg.addColorStop(0, rgb(mix(G, [1, 1, 0.85], 0.14))); gg.addColorStop(0.18, rgb(G)); gg.addColorStop(1, rgb(G.map(v => v * 0.66)));
    ctx.fillStyle = gg; ctx.fillRect(0, gTop, W, H - gTop);
    if (m.city) { drawRoad(this.grass, this.scroll, this.night); return; }
    const kind = m.id === "winter" ? "snow" : m.id === "gobi" ? "sand" : m.id === "autumn" ? "dry" : "green";
    const left = camX - halfW - 1, n = Math.ceil((halfW * 2 + 2) / 0.5) + 1;
    // Өнгийн зөөлөн толбо (бэлчээрийн алаг өнгө)
    for (let i = 0; i < 9; i++) {
      const x = left + ((i * 5.3 - this.scroll * (0.6 + (i % 3) * 0.2)) % 48 + 48) % 48 - 6, y = g0 - 0.5 - (i % 4) * 0.55;
      ctx.fillStyle = i % 2 ? "rgba(255,255,210,.07)" : "rgba(0,30,10,.08)"; ctx.beginPath(); ctx.ellipse(sx(x), sy(y), unit * (2.5 + i % 3), unit * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Морьны зам: гишгэгдсэн шороон жим, хурдны мэдрэмж өгөх зураасууд
    const trail = kind === "snow" ? "rgba(150,170,205,.35)" : kind === "sand" ? "rgba(150,110,60,.25)" : "rgba(110,85,50,.3)";
    const tg = ctx.createLinearGradient(0, gTop, 0, gTop + unit * 0.5); tg.addColorStop(0, trail); tg.addColorStop(1, trail.replace(/[\d.]+\)$/, "0)"));
    ctx.fillStyle = tg; ctx.fillRect(0, gTop, W, unit * 0.5);
    ctx.strokeStyle = kind === "snow" ? "rgba(255,255,255,.6)" : "rgba(60,45,25,.22)"; ctx.lineWidth = Math.max(1, unit * 0.018); ctx.lineCap = "round"; ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const x = left + ((i * 1.9 - this.scroll) % 48 + 48) % 48 - 4, y = g0 - 0.06 - rnd(i) * 0.36, l = 0.25 + rnd(i + 9) * 0.5;
      ctx.moveTo(sx(x), sy(y)); ctx.lineTo(sx(x + l), sy(y));
    }
    ctx.stroke();
    // Тэнгэрийн хаяаны ирмэг: өвсний үзүүр / цасан хунгар / элсний долгио
    const f0 = Math.floor(this.scroll / 0.5), fr = this.scroll % 0.5;
    if (kind === "snow" || kind === "sand") {
      ctx.fillStyle = rgb(mix(G, [1, 1, 1], kind === "snow" ? 0.6 : 0.12)); ctx.beginPath(); ctx.moveTo(0, gTop + unit * 0.06);
      for (let i = 0; i <= n; i++) { const x = left + i * 0.5 - fr, hh = 0.03 + 0.07 * rnd(f0 + i); ctx.quadraticCurveTo(sx(x - 0.25), sy(g0 + hh), sx(x), sy(g0 + 0.01)); }
      ctx.lineTo(W, gTop + unit * 0.06); ctx.closePath(); ctx.fill();
    } else {
      const f1 = Math.floor(this.scroll / 0.1), fr1 = this.scroll % 0.1, n1 = Math.ceil((halfW * 2 + 2) / 0.1) + 1;
      for (const [tone2, off] of [[0.7, 0], [0.95, 0.05]]) {
        ctx.fillStyle = rgb(G.map(v => Math.min(1, v * tone2))); ctx.beginPath();
        for (let i = 0; i <= n1; i++) {
          const id = f1 + i + off * 1000, r = rnd(id);
          if (r < 0.25) continue;
          const x = left + i * 0.1 - fr1 + off, hh = (0.04 + 0.13 * r * r) * unit, lean = (rnd(id * 3 + 1) - 0.35) * hh * 0.9, bw = unit * 0.018, X = sx(x);
          ctx.moveTo(X - bw, gTop + 2); ctx.quadraticCurveTo(X - bw * 0.3 + lean * 0.3, gTop - hh * 0.6, X + lean, gTop - hh); ctx.quadraticCurveTo(X + bw * 0.6 + lean * 0.4, gTop - hh * 0.5, X + bw, gTop + 2);
        }
        ctx.fill();
      }
    }
    // Жижиг зүйлс: ойр байх тусам том
    for (const g of this.grass) {
      const depth = (-g.y) / 2.5, s = (0.7 + depth * 0.9) * (0.8 + g.w * 2);
      ctx.save(); ctx.translate(sx(g.x + camX), sy(g0 + g.y)); ctx.scale(unit * s, -unit * s);
      groundItem(ctx, kind, g, G);
      ctx.restore();
    }
  },
  drawWeather(t) {
    const m = Shop.map;
    if (m.weather) {
      for (const f of this.flakes) {
        const x = f.x + camX;
        if (m.weather === "snow") { ellipse(x, f.y, 0.16 + f.s * 0.12, 0.16 + f.s * 0.12, "#ffffff", 0.18); ellipse(x, f.y, 0.06 + f.s * 0.07, 0.06 + f.s * 0.07, "#ffffff", 0.95); }
        else if (m.weather === "rain") { ctx.strokeStyle = "rgba(210,232,255,.6)"; ctx.lineWidth = Math.max(1, unit * 0.022); ctx.beginPath(); ctx.moveTo(sx(x), sy(f.y)); ctx.lineTo(sx(x - 0.07), sy(f.y - 0.36 - f.s * 0.15)); ctx.stroke(); }
        else if (m.weather === "sakura") {   // интоорын цэцгийн дэлбээ
          ctx.save(); ctx.translate(sx(x), sy(f.y)); ctx.rotate(t * 1.5 + f.ph);
          ctx.beginPath(); ctx.ellipse(0, 0, unit * 0.07, unit * 0.045 * (0.4 + Math.abs(Math.sin(t * 3 + f.ph))), 0, 0, Math.PI * 2);
          ctx.fillStyle = f.s > 0.5 ? "#ffc4d6" : "#f59ab8"; ctx.fill(); ctx.restore();
        }
        else if (m.weather === "leaves") {
          ctx.save(); ctx.translate(sx(x), sy(f.y)); ctx.rotate(t * 2 + f.ph);
          ctx.beginPath(); ctx.ellipse(0, 0, unit * 0.09, unit * 0.045 * (0.4 + Math.abs(Math.sin(t * 4 + f.ph))), 0, 0, Math.PI * 2);
          ctx.fillStyle = f.s > 0.5 ? "#e0812a" : "#c9a227"; ctx.fill(); ctx.restore();
        }
        else if (m.weather === "sand") ellipse(x, f.y, 0.25, 0.04, "#d8b77a", 0.6);
        else if (m.weather === "smog") ellipse(x, f.y, 0.9 + f.s, 0.35, "#8f8c84", 0.12);
      }
    }
    if (this.hazeA > 0.01 && m.haze) { ctx.fillStyle = rgb(m.haze); ctx.globalAlpha = this.hazeA; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
};
Env.init();

// Газрын жижиг зүйл нэгийг зурна (локал нэгж, y дээш). kind: green | dry | snow | sand
function groundItem(c, kind, g, G) {
  const k = g.k, v = g.v, dark = rgb(G.map(x => x * 0.7)), mid = rgb(G.map(x => x * 0.85)), lite = rgb(G.map(x => Math.min(1, x * 1.18)));
  const tuft = (c1, c2, n = 5, h = 0.2) => {
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 1.3 + (rnd(v * 90 + i) - 0.5) * 0.3, l = h * (0.6 + 0.6 * rnd(v * 50 + i));
      stroke(c, [[(i - n / 2) * 0.012, 0], [Math.sin(a) * l * 0.5, l * 0.6], [Math.sin(a) * l * 1.1, l]], 0.016, i % 2 ? c1 : c2);
    }
  };
  const stone = () => { oval(c, 0.02, -0.01, 0.1, 0.025, "rgba(0,0,0,.18)"); ball(c, 0, 0.03, 0.07 + v * 0.04, 0.045 + v * 0.02, kind === "sand" ? "#a8906c" : "#8f8c86", 0, 1.3, 0.6); if (v > 0.5) ball(c, 0.09, 0.02, 0.04, 0.03, "#7f7c76", 0, 1.3, 0.6); };
  if (kind === "green") {
    if (k < 0.2) { // цэцэг: цагаан, шар, ягаан
      const pc = v < 0.33 ? "#ffffff" : v < 0.66 ? "#ffd84a" : "#c98ae0";
      tuft(dark, mid, 3, 0.12);
      for (const [x, h] of [[-0.03, 0.17], [0.04, 0.13]]) {
        stroke(c, [[x * 0.3, 0], [x, h * 0.6], [x, h]], 0.01, "#3d7a2e");
        for (let i = 0; i < 5; i++) { const a = i * 1.257; oval(c, x + Math.cos(a) * 0.022, h + Math.sin(a) * 0.022, 0.016, 0.016, pc); }
        oval(c, x, h, 0.012, 0.012, v < 0.33 ? "#f2c230" : "#8a5a14");
      }
    } else if (k < 0.3) stone();
    else tuft(dark, k > 0.7 ? lite : mid, 5 + Math.floor(v * 3), 0.16 + v * 0.1);
  } else if (kind === "dry") {
    if (k < 0.28) { // унасан навч
      for (let i = 0; i < 3; i++) { const x = (rnd(v * 30 + i) - 0.5) * 0.3, y = rnd(v * 70 + i) * 0.05; oval(c, x, y, 0.045, 0.018, ["#d9741e", "#c9a227", "#a8481a"][i], rnd(i + v) * 3); stroke(c, [[x - 0.03, y], [x + 0.03, y]], 0.004, "rgba(60,30,10,.5)", false); }
    } else if (k < 0.38) stone();
    else tuft("#8a6a2a", k > 0.7 ? "#e0c268" : "#b8963c", 5 + Math.floor(v * 3), 0.16 + v * 0.1);
  } else if (kind === "snow") {
    if (k < 0.45) { // цасан хунгар
      oval(c, 0.04, -0.012, 0.3 + v * 0.2, 0.035, "rgba(130,160,210,.3)");
      form(c, [[-0.3 - v * 0.2, 0], [-0.1, 0.07 + v * 0.03], [0.14, 0.05], [0.3 + v * 0.2, 0]], "#ffffff", { kt: 1, kb: 0.9, line: 0 });
    } else if (k < 0.6) { stone(); blob(c, [[-0.08, 0.05], [0, 0.1], [0.08, 0.05], [0, 0.06]], "#fff"); }
    else tuft("#b89a5a", "#9a7c40", 4, 0.15 + v * 0.08);                                   // цаснаас цухуйсан хагд өвс
  } else {
    if (k < 0.3) stone();
    else if (k < 0.65) { // элсний долгио
      for (let i = 0; i < 3; i++) stroke(c, [[-0.3, i * 0.03], [-0.05 + i * 0.04, 0.035 + i * 0.03], [0.3, i * 0.03]], 0.008, "rgba(150,110,60,.45)");
    } else tuft("#8a7a48", "#b0a060", 5, 0.12 + v * 0.08);                                 // хатсан бут
  }
}

// Улаанбаатар: орон сууцны байшингууд (тагт, цонх, дээврийн антен) ба асфальт зам
function drawCity(blocks, hillRGB, night) {
  const g0 = CFG.GroundY;
  blocks.forEach((b) => {
    const i = b.i, x = b.x + camX, w = 2.6 + (i % 3) * 0.6, h = 2.2 + ((i * 7) % 5) * 0.7;
    const base = i % 3 === 0 ? [0.62, 0.6, 0.56] : i % 3 === 1 ? hillRGB : [0.5, 0.47, 0.45], B = mix(base, [0.05, 0.07, 0.15], night * 0.45);
    const L = sx(x - w / 2), R = sx(x + w / 2), T = sy(g0 + h), Bt = sy(g0);
    const gr = ctx.createLinearGradient(L, 0, R, 0); gr.addColorStop(0, rgb(B.map(v => v * 0.78))); gr.addColorStop(0.25, rgb(B)); gr.addColorStop(1, rgb(B.map(v => Math.min(1, v * 1.12))));
    ctx.fillStyle = gr; ctx.fillRect(L, T, R - L, Bt - T);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(L, T, R - L, unit * 0.08);                         // дээврийн хүрээ
    ctx.fillStyle = rgb(B.map(v => v * 0.6)); ctx.fillRect(L + unit * 0.3, T - unit * 0.22, unit * 0.5, unit * 0.22); // шатны хонгил
    if (i % 2) { ctx.fillRect(R - unit * 0.7, T - unit * 0.16, unit * 0.3, unit * 0.16); }
    if (i % 4 === 1) { ctx.fillRect(sx(x) - 1, T - unit * 0.9, 2, unit * 0.9); ctx.fillStyle = "#d6261f"; ctx.beginPath(); ctx.arc(sx(x), T - unit * 0.9, unit * 0.05, 0, 7); ctx.fill(); }
    const rows = Math.floor(h / 0.5) - 1, cols = Math.floor(w / 0.5) - 1;
    for (let r = 0; r < rows; r++) {
      const wy = sy(g0 + 0.58 + r * 0.5);
      ctx.fillStyle = "rgba(0,0,0,.13)"; ctx.fillRect(L, wy + unit * 0.3, R - L, unit * 0.03);          // давхрын зааг
      for (let k = 0; k < cols; k++) {
        const wx = sx(x - w / 2 + 0.34 + k * 0.5), ww = unit * 0.24, wh = unit * 0.28, lit = rnd(i * 53 + r * 7 + k * 3);
        ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
        ctx.fillStyle = lit < 0.25 + night * 0.4 ? (lit < 0.08 ? "#ffd27a" : "#ffe9a8") : night > 0.5 ? "#1a2233" : lit > 0.8 ? "#a9c6dc" : "#6f8aa3";
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(wx, wy, ww * 0.45, wh * 0.5);
        ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(wx + ww * 0.48, wy, 1, wh);
        if ((k + r + i) % 3 === 0) { ctx.fillStyle = rgb(B.map(v => v * 0.7)); ctx.fillRect(wx - unit * 0.03, wy + wh * 0.7, ww + unit * 0.06, wh * 0.45); } // тагт
      }
    }
    ctx.fillStyle = rgb(B.map(v => v * 0.55)); ctx.fillRect(L, Bt - unit * 0.32, R - L, unit * 0.32);  // доод давхрын дэлгүүр
    for (let k = 0; k < cols; k++) { ctx.fillStyle = k % 2 ? "#ffe9a8" : "#9fd0e8"; ctx.globalAlpha = 0.7; ctx.fillRect(sx(x - w / 2 + 0.3 + k * 0.5), Bt - unit * 0.26, unit * 0.32, unit * 0.2); ctx.globalAlpha = 1; }
  });
}
function drawRoad(marks, scroll, night) {
  const g0 = CFG.GroundY, left = camX - halfW - 1, top = sy(g0);
  // явган зам: хавтан, хашлага
  rect(camX, g0 + 0.08, halfW * 2 + 2, 0.2, "#a3a9af");
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < halfW * 4 + 8; i++) { const x = sx(left + i * 0.5 - (scroll % 0.5)); ctx.moveTo(x, sy(g0 + 0.18)); ctx.lineTo(x - unit * 0.06, top); }
  ctx.stroke();
  for (let i = 0; i < halfW * 2 + 4; i++) { const id = Math.floor(scroll) + i, x = left + i - (scroll % 1); rect(x + 0.5, g0 - 0.045, 1, 0.09, id % 2 ? "#e9e9e4" : "#d9b23a"); } // шар цагаан хашлага
  // асфальт: жижиг ширхэг, хагарал, нөхөөс
  ctx.fillStyle = "rgba(255,255,255,.06)";
  for (let i = 0; i < 120; i++) { const x = left + ((rnd(i) * 48 - scroll) % 48 + 48) % 48 - 4, y = g0 - 0.15 - rnd(i + 200) * 2.6; ctx.fillRect(sx(x), sy(y), unit * 0.05, unit * 0.02); }
  for (const g of marks) {
    const x = g.x + camX;
    if (g.k < 0.12) { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(sx(x), sy(g0 + g.y), unit * 0.5, unit * 0.09, 0, 0, 7); ctx.fill(); }                              // нөхөөс
    else if (g.k < 0.2) { ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx(x), sy(g0 + g.y)); ctx.lineTo(sx(x + 0.2), sy(g0 + g.y - 0.05)); ctx.lineTo(sx(x + 0.3), sy(g0 + g.y + 0.03)); ctx.lineTo(sx(x + 0.55), sy(g0 + g.y - 0.04)); ctx.stroke(); } // хагарал
    else if (g.k < 0.24) { ctx.fillStyle = "#2a2b2e"; ctx.beginPath(); ctx.ellipse(sx(x), sy(g0 + g.y), unit * 0.24, unit * 0.06, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#5a5c60"; ctx.lineWidth = 1.5; ctx.stroke(); }                          // худгийн таг
  }
  // эгнээний тасархай зураас ба захын шар зураас
  for (let i = 0; i < halfW + 4; i++) { const x = left + i * 2.4 - (scroll % 2.4); rect(x, g0 - 1.2, 1.2, 0.09, "#f2f2ee", 0.88); }
  rect(camX, g0 - 2.55, halfW * 2 + 2, 0.05, "#f2c230", 0.85); rect(camX, g0 - 2.68, halfW * 2 + 2, 0.05, "#f2c230", 0.85);
  // гудамжны гэрэл (шөнө асна)
  for (let i = 0; i < 4; i++) {
    const x = left + i * 9 - (scroll % 9) + 4, bx = sx(x), by = sy(g0 + 0.18);
    ctx.fillStyle = "#3a4048"; ctx.fillRect(bx - unit * 0.03, by - unit * 2.6, unit * 0.06, unit * 2.6); ctx.fillRect(bx - unit * 0.06, by - unit * 0.14, unit * 0.12, unit * 0.14);
    ctx.fillRect(bx - unit * 0.5, by - unit * 2.62, unit * 0.5, unit * 0.05);
    ctx.fillStyle = night > 0.3 ? "#fff3c4" : "#cfd6dc"; ctx.beginPath(); ctx.ellipse(bx - unit * 0.48, by - unit * 2.56, unit * 0.12, unit * 0.05, 0, 0, 7); ctx.fill();
    if (night > 0.05) {
      const lg = ctx.createRadialGradient(bx - unit * 0.48, by - unit * 2.5, 0, bx - unit * 0.48, by - unit * 1.2, unit * 2.4);
      lg.addColorStop(0, `rgba(255,236,170,${0.45 * night})`); lg.addColorStop(1, "rgba(255,236,170,0)");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(bx - unit * 0.48, by - unit * 2.56); ctx.lineTo(bx - unit * 1.8, by + unit * 0.5); ctx.lineTo(bx + unit * 0.9, by + unit * 0.5); ctx.closePath(); ctx.fill();
    }
  }
}
