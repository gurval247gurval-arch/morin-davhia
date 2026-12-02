// js/scenery.js — Илүү бодит, зурмал (illustration) хэв маягийн ар дэвсгэр:
// олон давхар уулс (агаарын бүдгэрэлтэй, хад чулууны ховил, нарны гэрэл сүүдэр, цаст оргил),
// долгионтсон толгод (бут, ой), эзэлхүүнтэй үүл, газрын бүтэц, кино шиг өнгө ба захын бараан хүрээ.
"use strict";

// 1 хэмжээст жигд шуугиан (value noise) ба олон давхар нийлбэр
function vnoise(x, seed) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return rnd(i + seed * 101.3) * (1 - u) + rnd(i + 1 + seed * 101.3) * u; }
function fbm(x, seed, oct = 4) { let a = 0, amp = 0.5, f = 1, n = 0; for (let k = 0; k < oct; k++) { a += amp * vnoise(x * f, seed + k * 7); n += amp; amp *= 0.5; f *= 2.03; } return a / n; }
function ridged(x, seed) { let a = 0, amp = 0.55, f = 1, n = 0; for (let k = 0; k < 4; k++) { const v = 1 - Math.abs(2 * vnoise(x * f, seed + k * 13) - 1); a += amp * v * v; n += amp; amp *= 0.5; f *= 2.1; } return a / n; }
let Q = ctx;   // зурах зотон: ихэвчлэн дэлгэц, кэш хийх үед түр зотон
const rgba = (c, a) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;

const Scenery = {
  hillScroll: 0, extra: 0, cache: {},
  // Удаан хөдөлдөг давхаргыг дэлгэцээс өргөн түр зотонд нэг удаа зураад, зөвхөн гулсуулж харуулна (хурд)
  cached(name, shiftNow, key, draw) {
    const M = 5, c = this.cache[name] || (this.cache[name] = { cv: document.createElement("canvas"), key: "", s0: 0 });
    const r = Math.min(dpr, 1.5), K = key + "|" + W + "x" + H + "|" + r;
    if (c.key !== K || Math.abs(shiftNow - c.s0) > M - 1) {
      const cv = c.cv; cv.width = Math.round((W + 2 * M * unit) * r); cv.height = Math.round(H * r);
      Q = cv.getContext("2d"); Q.setTransform(r, 0, 0, r, M * unit * r, 0); Q.clearRect(-M * unit, 0, W + 2 * M * unit, H);
      let top = 0; this.extra = M; try { top = draw(); } finally { this.extra = 0; Q = ctx; }
      c.key = K; c.s0 = shiftNow; c.y0 = Math.max(0, Math.floor(sy(CFG.GroundY + (top || 10)) - 2)); c.y1 = Math.min(H, Math.ceil(sy(CFG.GroundY - 0.35) + 2)); c.r = r;
    }
    const hgt = c.y1 - c.y0;   // зөвхөн уул байгаа хэвтээ зурвасыг зурна
    ctx.drawImage(c.cv, 0, c.y0 * c.r, c.cv.width, hgt * c.r, -M * unit - (shiftNow - c.s0) * unit, c.y0, W + 2 * M * unit, hgt);
  },
  tick(speed, dt) { this.hillScroll += speed * dt; },

  // Нэг давхар уулын нуруу. o: {par, base, amp, freq, seed, top, bot, shade, snow, snowA, gully, rough}
  range(o) {
    const g = CFG.GroundY, yb = sy(g - 0.3), step = o.step || 0.18, shift = o.shift;
    const x0 = camX - halfW - 1 - this.extra, n = Math.ceil((halfW * 2 + 2 + 2 * this.extra) / step) + 1;
    const P = new Array(n);
    let hi = 0;
    for (let i = 0; i < n; i++) {
      const X = x0 + i * step, u = (X + shift) * o.freq;
      const h = o.base + o.amp * (o.rough ? ridged(u, o.seed) * 0.8 + fbm(u * 3.1, o.seed + 3, 2) * 0.2 : fbm(u, o.seed, 3));
      P[i] = [X, h]; if (h > hi) hi = h;
    }
    const SX = p => sx(p[0]), SY = (p, d = 0) => sy(g + p[1] - d);
    // бүдүүвч
    Q.beginPath(); Q.moveTo(SX(P[0]), yb);
    for (const p of P) Q.lineTo(SX(p), SY(p));
    Q.lineTo(SX(P[n - 1]), yb); Q.closePath();
    const gr = Q.createLinearGradient(0, sy(g + hi), 0, yb);
    gr.addColorStop(0, rgb(o.top)); gr.addColorStop(0.55, rgb(mix(o.bot, o.top, 0.3))); gr.addColorStop(1, rgb(mix(o.bot, o.haze, o.hazeA)));
    Q.fillStyle = gr; Q.fill();
    Q.save(); Q.clip();
    // цаст оргил: доод ирмэг нь шуугиантай
    if (o.snowA > 0) {
      Q.beginPath(); let started = false;
      const low = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], line = o.snow + (vnoise((p[0] + shift) * 2.2, o.seed + 9) - 0.5) * 0.5 + (vnoise((p[0] + shift) * 7, o.seed + 4) - 0.5) * 0.18;
        low.push(Math.min(p[1], line));
      }
      for (let i = 0; i < n; i++) { const x = SX(P[i]), y = SY(P[i]); started ? Q.lineTo(x, y) : Q.moveTo(x, y); started = true; }
      for (let i = n - 1; i >= 0; i--) Q.lineTo(SX(P[i]), sy(g + low[i]));
      Q.closePath(); Q.fillStyle = `rgba(250,252,255,${o.snowA})`; Q.fill();
    }
    // гэрэл сүүдэр: нар баруун дээд талд → өгсөх энгэр (хөндийгөөс оргил хүртэл) нэг хавтгай сүүдэр
    const night = Env.night, sh = o.shade * (1 - night * 0.5);
    const face = (i0, i1, dark) => {
      const pk = dark ? P[i1] : P[i0], foot = dark ? P[i0] : P[i1], hpk = pk[1];
      const lean = hpk * 0.32 * (dark ? -1 : 1);
      Q.beginPath(); Q.moveTo(SX(P[i0]), SY(P[i0]));
      for (let k = i0 + 1; k <= i1; k++) Q.lineTo(SX(P[k]), SY(P[k]));
      Q.lineTo(sx(pk[0] + lean), sy(g - 0.3)); Q.lineTo(sx(foot[0] + lean * 0.4), sy(g - 0.3)); Q.closePath();
      const fg = Q.createLinearGradient(0, sy(g + hpk), 0, sy(g - 0.3));
      if (dark) { fg.addColorStop(0, `rgba(22,30,66,${0.34 * sh})`); fg.addColorStop(0.7, `rgba(22,30,66,${0.16 * sh})`); fg.addColorStop(1, "rgba(22,30,66,0)"); }
      else { fg.addColorStop(0, `rgba(255,238,205,${0.2 * sh * (1 - night)})`); fg.addColorStop(1, "rgba(255,238,205,0)"); }
      Q.fillStyle = fg; Q.fill();
    };
    let st = 0, dir = 0;
    for (let i = 1; i < n; i++) {
      const d = P[i][1] > P[i - 1][1] ? 1 : -1;
      if (dir === 0) dir = d;
      if (d !== dir) { if (i - 1 - st >= 2 && (dir > 0 || o.lit)) face(st, i - 1, dir > 0); st = i - 1; dir = d; }
    }
    if (n - 1 - st >= 2 && (dir > 0 || o.lit)) face(st, n - 1, dir > 0);
    // хадны ховил (усны урсацын зураас): оргилоос доош салаалсан
    if (o.gully) {
      Q.lineCap = "round";
      for (let i = 2; i < n - 2; i++) {
        const id = Math.round((P[i][0] + shift) / step);
        if (rnd(id * 3.3 + o.seed) > o.gully) continue;
        const p = P[i], len = p[1] * (0.2 + 0.3 * rnd(id + 7)), lean = -(0.25 + 0.35 * rnd(id + 2)) * len;
        Q.strokeStyle = `rgba(25,30,55,${0.06 + 0.08 * rnd(id + 5)})`; Q.lineWidth = Math.max(1, unit * (0.012 + 0.02 * rnd(id + 1)) * o.freqW);
        Q.beginPath(); Q.moveTo(SX(p), SY(p, 0.05));
        Q.quadraticCurveTo(sx(p[0] + lean * 0.4), sy(g + p[1] - len * 0.5), sx(p[0] + lean), sy(g + p[1] - len)); Q.stroke();
      }
    }
    Q.restore();
    return hi;
  },

  // Долгионтсон толгод + бут, ой
  hills(o) {
    const g = CFG.GroundY, yb = sy(g) + 2, step = 0.22, shift = o.shift;
    const x0 = camX - halfW - 1 - this.extra, n = Math.ceil((halfW * 2 + 2 + 2 * this.extra) / step) + 1, P = new Array(n);
    let hi = 0;
    for (let i = 0; i < n; i++) { const X = x0 + i * step, h = o.base + o.amp * fbm((X + shift) * o.freq, o.seed, 3); P[i] = [X, h]; if (h > hi) hi = h; }
    Q.beginPath(); Q.moveTo(sx(P[0][0]), yb);
    for (const p of P) Q.lineTo(sx(p[0]), sy(g + p[1]));
    Q.lineTo(sx(P[n - 1][0]), yb); Q.closePath();
    const gr = Q.createLinearGradient(0, sy(g + hi), 0, yb);
    gr.addColorStop(0, rgb(mix(o.col, [1, 1, 0.82], 0.18 * (1 - Env.night)))); gr.addColorStop(0.55, rgb(o.col)); gr.addColorStop(1, rgb(o.col.map(v => v * 0.72)));
    Q.fillStyle = gr; Q.fill();
    Q.save(); Q.clip();
    // энгэрийн сүүдэр (нэг замаар)
    const shp = new Path2D();
    for (let i = 0; i < n - 1; i++) {
      const a = P[i], b = P[i + 1];
      if ((b[1] - a[1]) / step > 0.06) { shp.moveTo(sx(a[0]), sy(g + a[1])); shp.lineTo(sx(b[0]) + 0.5, sy(g + b[1])); shp.lineTo(sx(b[0]) + 0.5, yb); shp.lineTo(sx(a[0]), yb); shp.closePath(); }
    }
    Q.fillStyle = `rgba(15,30,40,${0.14 * (1 - Env.night * 0.5)})`; Q.fill(shp);
    // гадаргын бүтэц: зөөлөн хэвтээ зураас (бэлчээр, элсний долгио, цасны хунгар)
    Q.lineCap = "round"; Q.lineWidth = Math.max(1, unit * 0.016);
    const tD = new Path2D(), tL = new Path2D();
    for (let i = 0; i < n; i += 2) {
      const id = Math.round((P[i][0] + shift) / step);
      for (let k = 0; k < 2; k++) {
        if (rnd(id * 5.1 + k * 31 + o.seed) > 0.55) continue;
        const y = P[i][1] * (0.15 + 0.75 * rnd(id + k * 9 + 1)), l = 0.25 + 0.5 * rnd(id + k), T = k ? tL : tD;
        T.moveTo(sx(P[i][0]), sy(g + y)); T.lineTo(sx(P[i][0] + l), sy(g + y - 0.02));
      }
    }
    Q.strokeStyle = `rgba(10,25,20,${o.tex})`; Q.stroke(tD); Q.strokeStyle = `rgba(255,255,230,${o.tex * 0.6})`; Q.stroke(tL);
    // бут, ойн бөөгнөрөл (зуны, намрын, хаврын газарт)
    if (o.bush) {
      for (let i = 1; i < n - 1; i++) {
        const id = Math.round((P[i][0] + shift) / step);
        if (rnd(id * 1.9 + o.seed + 50) > o.bushRate) continue;
        const p = P[i], depth = rnd(id + 3), y = p[1] * (0.25 + 0.6 * depth), bs = unit * (0.07 + 0.08 * rnd(id + 4)) * o.bushS;
        const bx = sx(p[0]), by = sy(g + y), cols = o.bush;
        Q.fillStyle = "rgba(0,0,0,.16)"; Q.beginPath(); Q.ellipse(bx - bs * 0.5, by + bs * 0.5, bs * 1.6, bs * 0.3, 0, 0, Math.PI * 2); Q.fill();
        if (o.trees && rnd(id + 8) < 0.45) {   // шилмүүст мод
          Q.fillStyle = cols[2]; Q.beginPath(); Q.moveTo(bx, by - bs * 3.2); Q.lineTo(bx + bs * 1.0, by + bs * 0.2); Q.lineTo(bx - bs * 1.0, by + bs * 0.2); Q.fill();
          Q.fillStyle = cols[0]; Q.beginPath(); Q.moveTo(bx, by - bs * 3.2); Q.lineTo(bx + bs * 1.0, by + bs * 0.2); Q.lineTo(bx + bs * 0.1, by + bs * 0.2); Q.fill();
        } else {
          for (let k = 0; k < 4; k++) {
            const ox = (k - 1.5) * bs * 0.65, oy = -Math.abs(k - 1.5) * -bs * 0.2 - (k % 2) * bs * 0.4, r = bs * (0.75 + 0.3 * rnd(id + k));
            Q.fillStyle = cols[2]; Q.beginPath(); Q.arc(bx + ox, by + oy, r, 0, Math.PI * 2); Q.fill();
            Q.fillStyle = cols[1]; Q.beginPath(); Q.arc(bx + ox + r * 0.22, by + oy - r * 0.25, r * 0.62, 0, Math.PI * 2); Q.fill();
          }
        }
      }
    }
    Q.restore();
    return hi;
  },

  // Бүх ар дэвсгэр (Env.drawBack-ийн уул, толгодын хэсгийн оронд)
  back(top, bot) {
    const m = Shop.map, E = Env, nightC = [0.05, 0.07, 0.15], winter = m.id === "winter", gobi = m.id === "gobi" || m.id === "arab";
    const city = m.city, sky = mix(top, bot, 0.5);
    // 1) хамгийн алсын цэнхэр нуруу
    const far = mix(mix(m.hill, [0.55, 0.65, 0.85], 0.55), bot, 0.55);
    const ck = m.id + "|" + Math.round(E.night * 20) + "|" + Math.round(E.warm * 20);
    let sh1 = E.mtn * 0.6; this.cached("far", sh1, ck, () => this.range({ shift: sh1, base: 1.7, amp: 2.4, freq: 0.16, seed: 11, rough: true, freqW: 0.6,
      top: mix(mix(far, top, 0.2), nightC, E.night * 0.6), bot: mix(mix(far, bot, 0.5), nightC, E.night * 0.6),
      shade: 0.55, snow: winter ? 1.9 : city ? 3.6 : 3.0, snowA: gobi ? 0 : (winter ? 0.92 : 0.85) * (1 - E.night * 0.35), gully: 0.0, haze: bot, hazeA: 0.55 }));
    // 2) дунд нуруу: хадтай, ховилтой
    const mid = mix(mix(m.hill, [0.4, 0.45, 0.55], 0.25), bot, 0.33);
    const sh2 = E.mtn * 1.4 + 40; this.cached("mid", sh2, ck, () => this.range({ shift: sh2, base: 0.9, amp: 1.9, freq: 0.24, seed: 23, rough: !gobi, freqW: 1,
      top: mix(mix(mid, top, 0.1), nightC, E.night * 0.55), bot: mix(mix(mid, bot, 0.35), nightC, E.night * 0.55),
      shade: 1, lit: true, snow: winter ? 1.2 : 2.3, snowA: winter ? 0.9 : (city || gobi ? 0 : 0.6 * (1 - E.night * 0.4)), gully: gobi ? 0.05 : 0.2, haze: bot, hazeA: 0.4 }));
    if (city) return;
    // 3) алсын толгод
    const hillRGB = mix(E.hill, nightC, E.night * 0.45);
    const bushCols = m.id === "autumn" ? ["#8a4a16", "#e0a23a", "#a3561a"] : m.id === "japan" ? ["#2f5a34", "#f2b7cb", "#c9799a"] :
      ["#244f2c", "#5c9a46", "#2b5e2f"];
    const sh3 = this.hillScroll * 0.16; this.cached("hfar", sh3, ck, () => this.hills({ shift: sh3, base: 0.35, amp: 1.5, freq: 0.2, seed: 41, col: mix(hillRGB, bot, 0.32), tex: 0.05,
      bush: winter || gobi ? null : bushCols, bushRate: 0.18, bushS: 0.6, trees: m.id !== "gobi", haze: bot, hazeA: 0.12 }));
    // 4) ойрын толгод
    const sh4 = this.hillScroll * 0.25 + 17; this.cached("hnear", sh4, ck, () => this.hills({ shift: sh4, base: 0.15, amp: 1.25, freq: 0.27, seed: 57, col: hillRGB, tex: winter ? 0.04 : 0.07,
      bush: winter || gobi ? null : bushCols, bushRate: 0.26, bushS: 1, trees: m.id === "autumn" || m.id === "spring" || m.id === "china" || m.id === "japan", haze: bot, hazeA: 0 }));
  },

  // Эзэлхүүнтэй үүл: бөмбөлөг бүр гэрэлтэй орой, сүүдэртэй ёроолтой. Хурдны тулд тусдаа зотонд нэг удаа зурж хадгална.
  cloudSprite(c, lit, shd, key) {
    if (c.spr && c.sprKey === key && c.sprU === unit * dpr) return c.spr;
    const pad = 0.5, minX = Math.min(...c.lobes.map(l => l.dx - l.r)) - pad, maxX = Math.max(...c.lobes.map(l => l.dx + l.r)) + pad;
    const minY = -c.w * 0.2 - pad, maxY = Math.max(...c.lobes.map(l => l.dy + l.r)) + pad, k = unit * dpr;
    const cv = c.spr || document.createElement("canvas"); cv.width = Math.ceil((maxX - minX) * k); cv.height = Math.ceil((maxY - minY) * k);
    const q = cv.getContext("2d"), X = x => (x - minX) * k, Y = y => (maxY - y) * k;
    q.clearRect(0, 0, cv.width, cv.height);
    q.fillStyle = rgba(shd, 0.55); q.beginPath(); q.ellipse(X(0), Y(-c.w * 0.06), c.w * 0.6 * k, c.w * 0.09 * k, 0, 0, Math.PI * 2); q.fill();
    q.fillStyle = rgba(shd, 0.96); q.beginPath();
    for (const l of c.lobes) { q.moveTo(X(l.dx) + l.r * k, Y(l.dy)); q.arc(X(l.dx), Y(l.dy), l.r * k, 0, Math.PI * 2); }
    q.fill();
    for (const l of c.lobes) {
      const cx = X(l.dx), cy = Y(l.dy), R = l.r * k;
      const gg = q.createRadialGradient(cx + R * 0.2, cy - R * 0.35, R * 0.05, cx + R * 0.08, cy - R * 0.18, R * 0.95);
      gg.addColorStop(0, rgba(lit, 1)); gg.addColorStop(0.6, rgba(lit, 0.9)); gg.addColorStop(1, rgba(lit, 0));
      q.fillStyle = gg; q.beginPath(); q.arc(cx + R * 0.08, cy - R * 0.18, R * 0.95, 0, Math.PI * 2); q.fill();
    }
    c.spr = cv; c.sprKey = key; c.sprU = unit * dpr; c.ox = minX; c.oy = maxY;
    return cv;
  },
  clouds(top, bot) {
    const E = Env;
    const lit = mix(mix([1, 1, 1], bot, 0.1 + E.night * 0.55), [1, 0.78, 0.55], E.warm * 0.4);
    const shd = mix(mix([0.66, 0.72, 0.84], top, 0.3 + E.night * 0.45), [0.78, 0.46, 0.5], E.warm * 0.45);
    const key = Shop.map.id + "|" + Math.round(E.night * 20) + "|" + Math.round(E.warm * 20);
    for (const c of E.clouds) {
      const spr = this.cloudSprite(c, lit, shd, key);
      ctx.drawImage(spr, sx(c.x + camX + c.ox), sy(c.y - 0.8 + c.oy), spr.width / dpr, spr.height / dpr);
    }
  },

  // Газрын бүтэц: алсаас ойртох тусам том болох өвс, хөрсний толбо
  groundTex(G, kind) {
    const g0 = CFG.GroundY, s = Env.scroll, x0 = camX - halfW - 1, span = halfW * 2 + 2;
    const dark = rgba(G.map(v => v * 0.62), 0.5), lite = rgba(G.map(v => Math.min(1, v * 1.25)), 0.45);
    ctx.lineCap = "round";
    const pD = new Path2D(), pL = new Path2D(), grassy = kind === "green" || kind === "dry";
    for (let row = 0; row < 7; row++) {
      const depth = row / 6, y = g0 - 0.15 - depth * 2.6, par = 0.75 + depth * 0.35, sz = 0.5 + depth * 1.1, cnt = 18 + row * 3;
      for (let i = 0; i < cnt; i++) {
        const id = row * 97 + i, base = (rnd(id) * 48 - s * par);
        const x = x0 + (((base % 48) + 48) % 48) * span / 48, yy = y + (rnd(id + 5) - 0.5) * 0.3, P2 = rnd(id + 3) < 0.5 ? pD : pL;
        if (grassy) {
          const h = (0.06 + 0.08 * rnd(id + 2)) * sz;
          for (let k = -1; k <= 1; k++) { P2.moveTo(sx(x + k * 0.025 * sz), sy(yy)); P2.lineTo(sx(x + k * 0.05 * sz + 0.01), sy(yy + h * (1 - Math.abs(k) * 0.3))); }
        } else { const X = sx(x), Y = sy(yy), rx = unit * 0.12 * sz, ry = unit * 0.02 * sz; P2.moveTo(X + rx, Y); P2.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2); }
      }
    }
    if (grassy) { ctx.lineWidth = Math.max(1, unit * 0.016); ctx.strokeStyle = dark; ctx.stroke(pD); ctx.strokeStyle = lite; ctx.stroke(pL); }
    else { ctx.fillStyle = rgba(G.map(v => v * 0.8), 0.35); ctx.fill(pD); ctx.fillStyle = rgba([1, 1, 1], kind === "snow" ? 0.45 : 0.15); ctx.fill(pL); }
  },

  // Кино шиг өнгө ба захын бараан хүрээ (бүх зүйлийн дараа). Хүрээг нэг удаа зурж хадгална.
  vig: null, vigKey: "",
  grade() {
    const E = Env, key = W + "x" + H;
    if (this.vigKey !== key) {
      const cv = this.vig || document.createElement("canvas"), s2 = 0.25; cv.width = Math.ceil(W * s2); cv.height = Math.ceil(H * s2);
      const q = cv.getContext("2d"), w = cv.width, h = cv.height;
      const v = q.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      v.addColorStop(0, "rgba(10,12,25,0)"); v.addColorStop(1, "rgba(10,12,25,1)");
      q.fillStyle = v; q.fillRect(0, 0, w, h); this.vig = cv; this.vigKey = key;
    }
    ctx.fillStyle = E.night > 0.5 ? "rgba(40,60,140,.06)" : `rgba(255,${190 - E.warm * 50},${120 - E.warm * 50},.05)`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.3 + E.night * 0.15; ctx.drawImage(this.vig, 0, 0, W, H); ctx.globalAlpha = 1;
  },
};
