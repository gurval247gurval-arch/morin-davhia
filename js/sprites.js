// js/sprites.js — Зурмал (AI-аар зурсан) морь + морьтны sprite.
// Нэг зурган дээр давхих 6 кадр бий. Морины зүс, морьтны дээлийн өнгийг пиксел бүрийн ангиллаар (figure_cls.png) сольж,
// чимэг, малгай, нөмрөгийг хуучин кодын зургаас хувиргалт (affine)-аар байрлуулна. Зураг ачаалагдаагүй бол хуучин зураг гарна.
"use strict";

const FIG = {"frames": 6, "cw": 480, "ch": 332, "sc": 0.535714, "cx0": 12, "cy0": 11, "u": 0.0031, "ox": 544, "gy": 631, "ref": {"body": 0.3305, "dark": 0.1798, "deel": 0.5907, "trim": 0.6453, "hat": 0.7684}, "airFrame": 5, "horseA": [358.0202, 19.451, 477.8651, 94.2657, -303.4014, 524.6474], "tailA": [210.6049, -29.1033, 475.4594, 22.6312, -276.2887, 548.158], "headA": [276.0443, 50.0975, 533.393, 1.1712, -244.2579, 493.3718], "riderA": [288.1614, 102.9677, 428.5197, 80.8518, -252.7371, 492.9581], "hatBrimY": 80, "hatZone": [546, 0, 672, 80], "blaze": [[820, 160], [845, 150], [880, 255], [868, 262], [836, 185]], "patches": [[420, 300, 70, 55], [640, 330, 55, 45], [330, 320, 40, 50]]};
// Зургийн хэвтээ хүрээ (нэгжээр): сүүлний үзүүрээс хамрын үзүүр хүртэл
const FIG_X0 = (FIG.cx0 - FIG.ox) * FIG.u, FIG_X1 = (FIG.cx0 + FIG.cw / FIG.sc - FIG.ox) * FIG.u;
// Ангиллууд (build_figure.py-тай ижил)
const FC = { OUT: 0, BODY: 1, DARK: 2, DEEL: 3, TRIM: 4, HAT: 5, HATX: 6, LEATHER: 7, KEEP: 8 };

const FigSprite = {
  ready: false, failed: false, img: null, px: null, cls: null, W: 0, H: 0,
  cache: new Map(), MAXC: 60,

  load(src = "img/figure.webp", clsSrc = "img/figure_cls.png") {
    let n = 0; const a = new Image(), b = new Image();
    const done = () => {
      if (++n < 2) return;
      try {
        const W = a.naturalWidth, H = a.naturalHeight, cv = document.createElement("canvas");
        cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true });
        g.drawImage(a, 0, 0); this.px = g.getImageData(0, 0, W, H).data;
        g.clearRect(0, 0, W, H); g.drawImage(b, 0, 0); const cd = g.getImageData(0, 0, W, H).data;
        this.cls = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) this.cls[i] = Math.round(cd[i * 4] / 25);
        this.img = a; this.W = W; this.H = H; this.ready = true;
      } catch (e) { this.failed = true; console.warn("FigSprite:", e); }
    };
    const fail = () => { this.failed = true; };
    a.onload = done; b.onload = done; a.onerror = fail; b.onerror = fail;
    a.src = src; b.src = clsSrc;
  },

  // Анхны зурагтай ижил өнгөтэй эсэх (хээр морь, цэнхэр дээл)
  plainHorse(h) { return !h || h.id === "heer"; },
  plainRider(r) { return !r || r.id === "blue"; },
  hidesHat(r) { return !!(r && (r.deco || r.helmet || r.crown || r.tallHat)); },

  frameIndex(ph, mo) {
    if (mo && mo.air) return FIG.airFrame;
    const k = ((ph / (Math.PI * 2)) % 1 + 1) % 1;
    return Math.min(FIG.frames - 1, Math.floor(k * FIG.frames));
  },

  // Нэг кадрыг тухайн зүс/хувцасаар будаж canvas буцаана (кэштэй)
  frame(horse, rider, f) {
    const ph = this.plainHorse(horse), pr = this.plainRider(rider), hide = this.hidesHat(rider);
    if (ph && pr && !hide) return null;                     // анхны зургийг шууд ашиглана
    const key = (ph ? "-" : horse.id) + "|" + (pr && !hide ? "-" : rider.id) + "|" + f;
    let cv = this.cache.get(key);
    if (cv) { this.cache.delete(key); this.cache.set(key, cv); return cv; }
    cv = this.paint(ph ? null : horse, pr && !hide ? null : rider, f);
    this.cache.set(key, cv);
    if (this.cache.size > this.MAXC) this.cache.delete(this.cache.keys().next().value);
    return cv;
  },

  paint(horse, rider, f) {
    const cw = FIG.cw, ch = FIG.ch, W = this.W, sc = FIG.sc, R = FIG.ref;
    const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
    const g = cv.getContext("2d"), out = g.createImageData(cw, ch), o = out.data, P = this.px, C = this.cls;
    const toFull = (x, y) => [x / sc + FIG.cx0, y / sc + FIG.cy0];
    // Морины хээ: халзан, алаг толбо, цоохор, нурууны зураас
    const inPoly = (pts, x, y) => { let s = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) s = !s; } return s; };
    const hb = horse ? horse.body : null, hm = horse ? horse.mane : null;
    const blaze = horse && (horse.blaze || horse.patches), dapple = horse && horse.dapple, patches = horse && horse.patches, stripe = horse && horse.stripe;
    const dRing = dapple ? [hb[0] * 0.7 + hm[0] * 0.3, hb[1] * 0.7 + hm[1] * 0.3, hb[2] * 0.7 + hm[2] * 0.3] : null;
    const dCore = dapple ? [Math.min(1, hb[0] * 1.12), Math.min(1, hb[1] * 1.12), Math.min(1, hb[2] * 1.12)] : null;
    let top = null;
    if (stripe) { top = new Int16Array(cw).fill(-1); for (let x = 0; x < cw; x++) for (let y = 0; y < ch; y++) if (C[y * W + f * cw + x] === FC.BODY) { top[x] = y; break; } }
    const hideHat = rider && this.hidesHat(rider);
    const set = (i, T, k, a) => { o[i] = Math.min(255, T[0] * k * 255); o[i + 1] = Math.min(255, T[1] * k * 255); o[i + 2] = Math.min(255, T[2] * k * 255); o[i + 3] = a; };
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const si = (y * W + f * cw + x), i = (y * cw + x) * 4, p = si * 4, a = P[p + 3];
      o[i] = P[p]; o[i + 1] = P[p + 1]; o[i + 2] = P[p + 2]; o[i + 3] = a;
      if (!a) continue;
      const c = C[si], Y = (0.299 * P[p] + 0.587 * P[p + 1] + 0.114 * P[p + 2]) / 255;
      if (horse && c === FC.BODY) {
        let T = hb;
        const [X, Yf] = toFull(x, y);
        if (patches) for (const [px, py, rx, ry] of FIG.patches) if (((X - px) / rx) ** 2 + ((Yf - py) / ry) ** 2 < 1) { T = horse.patches; break; }
        if (blaze && inPoly(FIG.blaze, X, Yf)) T = [0.96, 0.95, 0.92];
        if (dapple && T === hb) {                          // цоохор: тойрог толбо
          const d = this.dappleAt(x, y);
          if (d === 1) T = dRing; else if (d === 2) T = dCore;
        }
        if (stripe && top[x] >= 0 && y - top[x] < 5 && X > 330 && X < 640) T = hm;
        set(i, T, Y / R.body, a);
      } else if (horse && c === FC.DARK) set(i, hm, Y / R.dark, a);
      else if (rider && c === FC.DEEL) set(i, rider.deel, Y / R.deel, a);
      else if (rider && c === FC.TRIM) set(i, rider.belt, Y / R.trim, a);
      else if (rider && c === FC.HAT) { if (hideHat) o[i + 3] = 0; else set(i, rider.hat, Y / R.hat, a); }
      else if (rider && c === FC.HATX && hideHat) o[i + 3] = 0;
    }
    g.putImageData(out, 0, 0);
    return cv;
  },

  // Тоглолт эхлэхэд тухайн морь/морьтны 6 кадрыг урьдчилан будна (давхих үед гацахгүй)
  prewarm(horse, rider) {
    if (!this.ready) return;
    for (let f = 0; f < FIG.frames; f++) this.frame(horse, rider, f);
  },

  // Цоохор толбоны зураг (кадр бүрт ижил тул нэг удаа тооцно): 0 — толбогүй, 1 — хүрээ, 2 — төв
  dappleAt(x, y) {
    if (!this.dmap) {
      const cw = FIG.cw, ch = FIG.ch, m = new Uint8Array(cw * ch), sc = FIG.sc, cs = 30;
      for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) {
        const X = xx / sc + FIG.cx0, Y = yy / sc + FIG.cy0, gx = Math.floor(X / cs), gy = Math.floor(Y / cs); let d = 9;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const cx = (gx + a + rnd(gx + a + (gy + b) * 57)) * cs, cy = (gy + b + rnd((gx + a) * 31 + gy + b + 7)) * cs; d = Math.min(d, Math.hypot(X - cx, Y - cy) / (cs * 0.48)); }
        m[yy * cw + xx] = d < 1 ? (d > 0.55 ? 1 : 2) : 0;
      }
      this.dmap = m;
    }
    return this.dmap[y * FIG.cw + x];
  },

  // Хуучин кодын (морь/морьтны) координатыг sprite руу буулгах хувиргалт
  xform(c, M) {
    const u = FIG.u;
    c.transform(M[0] * u, -M[3] * u, M[1] * u, -M[4] * u, (M[2] - FIG.ox) * u, (FIG.gy - M[5]) * u);
  },

  // Нөмрөг: морьтны мөрнөөс ар тийш намирна (sprite-ийн бүтэн хэмжээний px координатаар)
  cape(c, col3, tt, wind) {
    const u = FIG.u, f = Math.sin(tt * 8) * 9 * (0.5 + wind), w = wind * 36;
    const P = [[568, 88], [500, 94], [428 - w, 108 + f * 0.5], [356 - w * 1.3, 136 + f], [336 - w * 1.3, 184 + f * 1.2], [418 - w * 0.7, 206 + f * 0.6], [492, 214], [506, 160], [532, 116]];
    c.save(); c.transform(u, 0, 0, -u, -FIG.ox * u, FIG.gy * u);
    const path = new Path2D(), n = P.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(P[n - 1], P[0]); path.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) { const q = P[i], m2 = mid(q, P[(i + 1) % n]); path.quadraticCurveTo(q[0], q[1], m2[0], m2[1]); }
    path.closePath();
    c.fillStyle = col(col3); c.fill(path);
    c.save(); c.clip(path);
    c.fillStyle = tone(col3, 0.72); c.beginPath(); c.moveTo(560, 96); c.quadraticCurveTo(430 - w, 190 + f, 330 - w, 230 + f); c.lineTo(500, 260); c.closePath(); c.fill();   // доод талын сүүдэр
    c.strokeStyle = tone(col3, 0.55); c.lineWidth = 2.6; c.lineCap = "round";
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(540 - i * 14, 100 + i * 12); c.quadraticCurveTo(470 - w * 0.6 - i * 10, 140 + i * 16 + f * 0.7, 400 - w - i * 6, 180 + i * 10 + f); c.stroke(); }   // атираа
    c.restore();
    c.lineJoin = "round"; c.lineWidth = 3.4; c.strokeStyle = "#24140c"; c.stroke(path);
    c.restore();
  },

  draw(c, horse, rider, ph, t, mo = {}) {
    if (!this.ready) return false;
    const f = this.frameIndex(ph, mo), tt = t || 0, wind = mo.wind === undefined ? 0.6 : mo.wind;
    const cv = this.frame(horse, rider, f), sc = FIG.sc, u = FIG.u;
    if (rider && rider.flag) { c.save(); this.xform(c, FIG.riderA); drawRiderFlag(c, rider, tt, wind); c.restore(); }
    c.save();
    c.scale(u / sc, -u / sc);
    if (horse && horse.golden) { const m = c.getTransform(); c.shadowColor = "rgba(255,212,90,.75)"; c.shadowBlur = Math.hypot(m.a, m.b) * 9; }
    const dx = (FIG.cx0 - FIG.ox) * sc, dy = (FIG.cy0 - FIG.gy) * sc;
    if (cv) c.drawImage(cv, dx, dy);
    else c.drawImage(this.img, f * FIG.cw, 0, FIG.cw, FIG.ch, dx, dy, FIG.cw, FIG.ch);
    c.restore();
    if (horse && horse.deco && typeof HORSE_DECO !== "undefined" && HORSE_DECO[horse.deco]) { c.save(); this.xform(c, FIG.horseA); HORSE_DECO[horse.deco](c, tt, wind); c.restore(); }
    if (horse && horse.deco && typeof HORSE_DECO_TAIL !== "undefined" && HORSE_DECO_TAIL[horse.deco]) { c.save(); this.xform(c, FIG.tailA); HORSE_DECO_TAIL[horse.deco](c, tt, wind); c.restore(); }
    if (horse && horse.golden && t !== undefined) {
      c.save(); this.xform(c, FIG.horseA);
      for (let i = 0; i < 4; i++) {
        const s2 = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7), x = -0.55 + rnd(i + 1) * 1.0, y = 0.6 + rnd(i + 12) * 0.5, r = 0.02 + 0.03 * s2;
        faint(c, s2, () => { stroke(c, [[x - r, y], [x + r, y]], 0.012, "#fffbe0", false); stroke(c, [[x, y - r], [x, y + r]], 0.012, "#fffbe0", false); });
      }
      c.restore();
    }
    if (rider && rider.cape) this.cape(c, rider.cape, tt, wind);
    if (rider && this.hidesHat(rider)) { c.save(); this.xform(c, FIG.headA); drawRiderHat(c, rider, tt, wind); c.restore(); }
    return true;
  },
};
FigSprite.load();

// ---------------------------------------------------------------------
// Саадын зурмал sprite-ууд (хонь, чоно, бүргэд ...). Зөвхөн зурдаг тул пикселийг уншихгүй — file:// дээр ч ажиллана.
// ax, ay — кадр доторх зангуу цэг (px), X0, Y0 — тэр цэгийн байрлал (нэгж), u — нэг px хэдэн нэгж
// ---------------------------------------------------------------------
const OBS_SPR = {"sheep": {"frames": 4, "cw": 280, "ch": 213, "ax": 135.49, "ay": 211.66, "u": 0.00379, "X0": 0.0, "Y0": 0, "fps": 7}, "wolf": {"frames": 6, "cw": 380, "ch": 192, "ax": 176.45, "ay": 191.16, "u": 0.00474, "X0": 0.05, "Y0": 0, "fps": 12}, "eagle": {"frames": 4, "cw": 440, "ch": 502, "ax": 119.62, "ay": 229.54, "u": 0.00336, "X0": -0.5, "Y0": 1.24, "fps": 8}, "takhi": {"frames": 5, "cw": 320, "ch": 197, "ax": 134.64, "ay": 193.68, "u": 0.00567, "X0": 0.0, "Y0": 0, "fps": 11}, "camel": {"frames": 4, "cw": 380, "ch": 300, "ax": 187.71, "ay": 297.74, "u": 0.00661, "X0": 0.0, "Y0": 0, "fps": 6}};
const ObSprite = {
  img: {}, ok: {},
  load() {
    for (const k in OBS_SPR) { const im = new Image(); im.onload = () => { this.ok[k] = true; }; im.src = "img/" + k + ".webp"; this.img[k] = im; }
  },
  has(k) { return !!this.ok[k]; },
  // ph — кадрын шилжилт (олон амьтан нэг зэрэг алхахгүй байхын тулд), dx — хэвтээ шилжилт (нэгж)
  draw(c, k, t, ph = 0, dx = 0) {
    if (!this.ok[k]) return false;
    const m = OBS_SPR[k], n = m.frames, f = Math.floor((((t || 0) * m.fps + ph) % n + n) % n);
    c.save(); c.translate(m.X0 + dx, m.Y0); c.scale(m.u, -m.u);
    c.drawImage(this.img[k], f * m.cw, 0, m.cw, m.ch, -m.ax, -m.ay, m.cw, m.ch);
    c.restore();
    return true;
  },
};
ObSprite.load();
