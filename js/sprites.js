// js/sprites.js — Зурмал (AI-аар зурсан) морь + морьтны sprite.
// Нэг зурган дээр давхих 6 кадр бий. Морины зүс, морьтны дээлийн өнгийг пиксел бүрийн ангиллаар (figure_cls.png) сольж,
// чимэг, малгай, нөмрөгийг хуучин кодын зургаас хувиргалт (affine)-аар байрлуулна. Зураг ачаалагдаагүй бол хуучин зураг гарна.
"use strict";
// Зураг ачаалах: алдаа гарвал (удаан сүлжээ, утасны браузер) 3 хүртэл удаа дахин оролдоно
function loadImg(src, onok, tries = 3) {
  const im = new Image();
  im.onload = () => onok(im);
  im.onerror = () => { if (tries > 1) setTimeout(() => loadImg(src.split("?")[0] + "?r=" + Date.now(), onok, tries - 1), 1500); else console.warn("Зураг ачаалагдсангүй:", src); };
  im.src = src; return im;
}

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
const OBS_SPR = {"sheep": {"frames": 4, "cw": 280, "ch": 213, "ax": 135.49, "ay": 211.66, "u": 0.00379, "X0": 0.0, "Y0": 0, "fps": 7}, "wolf": {"frames": 6, "cw": 380, "ch": 192, "ax": 176.45, "ay": 191.16, "u": 0.00474, "X0": 0.05, "Y0": 0, "fps": 12}, "eagle": {"frames": 4, "cw": 440, "ch": 502, "ax": 119.62, "ay": 229.54, "u": 0.00336, "X0": -0.5, "Y0": 1.24, "fps": 8}, "takhi": {"frames": 5, "cw": 320, "ch": 197, "ax": 134.64, "ay": 193.68, "u": 0.00567, "X0": 0.0, "Y0": 0, "fps": 11}, "camel": {"frames": 4, "cw": 380, "ch": 300, "ax": 187.71, "ay": 297.74, "u": 0.00661, "X0": 0.0, "Y0": 0, "fps": 6}, "bear": {"frames": 4, "cw": 400, "ch": 254, "ax": 189.0, "ay": 253.57, "u": 0.00522, "X0": 0.0, "Y0": 0.0, "fps": 6}, "marmot": {"frames": 4, "cw": 240, "ch": 248, "ax": 113.18, "ay": 246.57, "u": 0.00351, "X0": 0.0, "Y0": 0.0, "fps": 3}, "crow": {"frames": 4, "cw": 300, "ch": 206, "ax": 158.46, "ay": 108.46, "u": 0.00361, "X0": 0.0, "Y0": 1.2, "fps": 9}, "vulture": {"frames": 4, "cw": 340, "ch": 233, "ax": 175.3, "ay": 130.19, "u": 0.00443, "X0": 0.0, "Y0": 1.22, "fps": 6}, "goose": {"frames": 4, "cw": 320, "ch": 201, "ax": 169.62, "ay": 105.16, "u": 0.00362, "X0": 0.0, "Y0": 1.2, "fps": 8}};
const ObSprite = {
  img: {}, ok: {},
  load() {
    for (const k in OBS_SPR) this.img[k] = loadImg("img/" + k + ".webp", im => { this.img[k] = im; this.ok[k] = true; });
  },
  has(k) { return !!this.ok[k]; },
  // ph — кадрын шилжилт (олон амьтан нэг зэрэг алхахгүй байхын тулд), dx — хэвтээ шилжилт (нэгж)
  draw(c, k, t, ph = 0, dx = 0, dy = 0, frames = null) {
    if (!this.ok[k]) return false;
    const m = OBS_SPR[k], n = frames ? frames.length : m.frames;
    let f = Math.floor((((t || 0) * m.fps + ph) % n + n) % n); if (frames) f = frames[f];
    c.save(); c.translate(m.X0 + dx, m.Y0 + dy); c.scale(m.u, -m.u);
    c.drawImage(this.img[k], f * m.cw, 0, m.cw, m.ch, -m.ax, -m.ay, m.cw, m.ch);
    c.restore();
    return true;
  },
};
ObSprite.load();

// ---------------------------------------------------------------------
// Атлас: машин, чулуу, мод зэрэг хөдөлгөөнгүй саад, ар дэвсгэрийн барилга, дүрсүүд (img/props.webp)
// ---------------------------------------------------------------------
const ATLAS_R = {"kremlin": [0, 0, 208, 512], "tvTower": [210, 0, 159, 512], "liberty": [371, 0, 200, 512], "empireState": [573, 0, 173, 512], "goldenGate": [748, 0, 267, 512], "burjKhalifa": [1017, 0, 154, 512], "namsan": [1173, 0, 272, 498], "pagoda": [1447, 0, 233, 460], "burjAlArab": [1682, 0, 221, 451], "pagodaJp": [0, 514, 257, 450], "sakura": [259, 514, 434, 406], "stBasil": [695, 514, 260, 405], "tug": [957, 514, 116, 400], "larch": [1075, 514, 213, 387], "birch": [1290, 514, 199, 381], "torii": [1491, 514, 461, 378], "mosque": [0, 966, 293, 376], "pine": [295, 966, 231, 372], "templeHeaven": [528, 966, 280, 367], "tower": [810, 966, 196, 366], "dramaTheatre": [1008, 966, 354, 358], "eagleHunter": [1364, 966, 274, 352], "nyTreeI": [1640, 966, 227, 347], "palms": [0, 1344, 246, 344], "archers": [248, 1344, 245, 340], "santaI": [495, 1344, 201, 332], "pineSnow": [698, 1344, 249, 330], "zolgolt": [949, 1344, 325, 322], "ovooSnow": [1276, 1344, 345, 322], "tsatsalSnow": [1623, 1344, 191, 315], "snowmanI": [1816, 1344, 219, 309], "greatWall": [0, 1690, 258, 284], "iceI": [260, 1690, 232, 283], "saxaul": [494, 1690, 320, 281], "templeMuseum": [816, 1690, 341, 277], "nuudel": [1159, 1690, 440, 277], "tsatsal": [1601, 1690, 209, 272], "ovoo": [0, 1976, 281, 268], "moto": [283, 1976, 320, 251], "stone": [605, 1976, 300, 242], "gerSnow": [907, 1976, 369, 241], "ger": [1278, 1976, 337, 239], "natMuseum": [1617, 1976, 337, 232], "wrestlers": [0, 2246, 303, 222], "fuji": [305, 2246, 474, 221], "chestOpen": [781, 2246, 240, 218], "gerDistrict": [1023, 2246, 398, 217], "govPalace": [1423, 2246, 497, 215], "gyeongbok": [0, 2470, 267, 198], "bus": [269, 2470, 460, 190], "chestI": [731, 2470, 240, 188], "hanok": [973, 2470, 268, 179], "herd": [1243, 2470, 301, 175], "taxi": [1546, 2470, 360, 172], "zel": [0, 2670, 396, 171], "log": [398, 2670, 360, 167], "branch": [760, 2670, 371, 166], "coin500": [1133, 2670, 157, 160], "coin1000": [1292, 2670, 157, 160], "car": [1451, 2670, 360, 154], "airagI": [1813, 2670, 220, 152], "coin5": [0, 2843, 150, 150], "coin10": [152, 2843, 150, 150], "coin50": [304, 2843, 150, 150], "coin100": [456, 2843, 147, 150], "river": [605, 2843, 377, 143], "dune": [984, 2843, 480, 132], "hadagI": [1466, 2843, 300, 130], "caravan": [0, 2995, 460, 126], "snowpile": [462, 2995, 340, 119]};
// хуучин кодын зурагтай ижил хэмжээнд: [атласын нэр, x0, y0, өргөн, өндөр] (дүрсийн локал нэгжээр)
const PROP_FIT = {"ger": ["ger", -1.04, 0, 2.08, 1.475], "wrestlers": ["wrestlers", -0.369, -0.02, 1.137, 0.833], "herd": ["herd", -0.299, -0.02, 1.347, 0.783], "tug": ["tug", -0.309, -0.017, 0.619, 2.133], "archers": ["archers", -0.112, -0.02, 0.625, 0.867], "govPalace": ["govPalace", -3.246, 0, 6.742, 2.917], "tower": ["tower", -0.678, 0, 1.34, 2.502], "natMuseum": ["natMuseum", -2.162, 0, 4.358, 3.0], "dramaTheatre": ["dramaTheatre", -1.36, 0, 2.719, 2.75], "templeMuseum": ["templeMuseum", -1.847, -0.017, 3.693, 3.0], "gerDistrict": ["gerDistrict", -1.783, 0, 3.515, 1.917], "greatWall": ["greatWall", -1.048, -0.02, 2.18, 2.4], "pagoda": ["pagoda", -1.068, -0.017, 2.136, 4.217], "templeHeaven": ["templeHeaven", -1.138, -0.017, 2.276, 2.983], "kremlin": ["kremlin", -1.273, -0.017, 2.546, 6.267], "stBasil": ["stBasil", -1.407, -0.017, 2.814, 4.383], "liberty": ["liberty", -0.924, -0.017, 1.849, 4.733], "empireState": ["empireState", -1.2, 0, 2.4, 7.103], "goldenGate": ["goldenGate", -1.121, 0, 2.242, 4.3], "gyeongbok": ["gyeongbok", -2.124, -0.017, 4.248, 3.15], "namsan": ["namsan", -1.684, -1.2, 3.368, 6.167], "hanok": ["hanok", -1.085, -0.017, 2.171, 1.45], "fuji": ["fuji", -3.753, 0, 7.507, 3.5], "torii": ["torii", -1.372, -0.017, 2.744, 2.25], "sakura": ["sakura", -1.182, -0.02, 2.38, 2.226], "pagodaJp": ["pagodaJp", -1.08, -0.017, 2.16, 3.782], "ovoo": ["ovoo", -0.742, -0.017, 1.5, 1.431], "ovooWorship": ["ovoo", -0.538, -0.017, 1.643, 1.567], "nyTree": ["nyTreeI", -0.976, -0.02, 1.952, 2.983], "nyTreeBig": ["nyTreeI", -1.139, -0.02, 2.279, 3.483], "santa": ["santaI", -0.408, -0.016666666666666666, 0.565, 0.933], "snowman": ["snowmanI", -0.467, 0, 0.933, 1.317], "iceSculpt": ["iceI", -0.704, -0.016666666666666666, 1.407, 1.717], "larch": ["larch", -0.582, -0.02, 1.165, 2.117], "birch": ["birch", -0.558, -0.02, 1.149, 2.2], "pine": ["pine", -0.646, -0.02, 1.292, 2.08], "nuudel": ["nuudel", -0.93, -0.016666666666666666, 2.711, 1.707], "tsatsal": ["tsatsal", -0.747, -0.016666666666666666, 1.075, 1.4], "zel": ["zel", -1.121, -0.016666666666666666, 2.408, 1.04], "burjKhalifa": ["burjKhalifa", -1.25, 0, 2.5, 8.312], "mosque": ["mosque", -1.26, -0.016666666666666666, 2.52, 3.233], "palms": ["palms", -0.863, -0.02, 1.859, 2.6], "burjAlArab": ["burjAlArab", -0.99, 0, 2.181, 4.45], "dune": ["dune", -1.335, 0, 2.603, 0.716], "caravan": ["caravan", -2.208, 0.016666666666666666, 4.198, 1.15], "zolgolt": ["zolgolt", -0.823, -0.02, 1.463, 1.45], "eagleHunter": ["eagleHunter", -0.951, -0.016666666666666666, 1.05, 1.35], "ovooSnow": ["ovooSnow", -0.773, -0.016666666666666666, 1.562, 1.458], "gerSnow": ["gerSnow", -1.083, 0, 2.167, 1.415], "tsatsalSnow": ["tsatsalSnow", -0.632, -0.016666666666666666, 0.849, 1.4]};
const OBS_FIT = {"car": [1.78, 0], "taxi": [1.7, 0], "bus": [2.7, 0], "moto": [1.45, 0], "stone": [0.95, 0], "log": [1.75, 0], "snowpile": [1.45, -0.02, 0.66], "branch": [1.6, 0.95], "saxaul": [1.02, -0.02], "river": [1.9, -0.1, 0.24]};
const AtlasSprite = {
  img: null, ok: false, cars: {},
  load() { this.img = loadImg("img/props.webp", im => { this.img = im; this.ok = true; }); },
  // (x0, y0) — зүүн доод булан, w×h — хэмжээ (локал нэгж, y дээш)
  draw(c, name, x0, y0, w, h, src) {
    const r = ATLAS_R[name]; if (!r) return;
    c.save(); c.translate(x0, y0 + h); c.scale(w / r[2], -h / r[3]);
    if (src) c.drawImage(src, 0, 0); else c.drawImage(this.img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    c.restore();
  },
  // Саадыг газар дээр голлуулж зурна
  obs(c, name, src) {
    const f = OBS_FIT[name], r = ATLAS_R[name]; if (!f || !r) return;
    const w = f[0], h = f[2] || w * r[3] / r[2];
    this.draw(c, name, -w / 2, f[1], w, h, src);
  },
  // Машины өнгийг сольсон хувилбар (улаан будгийг тухайн өнгөөр). Пиксел уншиж чадахгүй бол улаанаар нь
  car(color) {
    if (!color || /^#c0392b$/i.test(color)) return null;
    if (this.cars[color] !== undefined) return this.cars[color];
    let cv = null;
    try {
      const r = ATLAS_R.car; cv = document.createElement("canvas"); cv.width = r[2]; cv.height = r[3];
      const g = cv.getContext("2d"); g.drawImage(this.img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
      const d = g.getImageData(0, 0, r[2], r[3]), p = d.data;
      const T = [parseInt(color.slice(1, 3), 16) / 255, parseInt(color.slice(3, 5), 16) / 255, parseInt(color.slice(5, 7), 16) / 255];
      for (let i = 0; i < p.length; i += 4) {
        const R = p[i], G = p[i + 1], B = p[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B);
        if (!p[i + 3] || mx < 50 || R !== mx || (mx - mn) / mx < 0.45 || Math.max(G, B) > R * 0.62) continue;   // зөвхөн улаан будаг
        const k = (0.299 * R + 0.587 * G + 0.114 * B) / 255 / 0.3;
        p[i] = Math.min(255, T[0] * k * 255); p[i + 1] = Math.min(255, T[1] * k * 255); p[i + 2] = Math.min(255, T[2] * k * 255);
      }
      g.putImageData(d, 0, 0);
    } catch (e) { cv = null; }
    this.cars[color] = cv;
    return cv;
  },
  // Цуглуулах зүйл: гол цэг дээр нь голлуулж, w өргөнтэй зурна
  item(c, name, w, dy = 0) {
    const r = ATLAS_R[name]; if (!r) return;
    const h = w * r[3] / r[2]; this.draw(c, name, -w / 2, -h / 2 + dy, w, h);
  },
  // Ар дэвсгэрийн хуучин зургуудыг шинэ зургаар солино (бүх скрипт ачаалагдсаны дараа)
  install() {
    if (typeof PROP_FN === "undefined") return;
    for (const k in PROP_FIT) {
      const orig = PROP_FN[k]; if (!orig || orig.__spr) continue;
      const [name, x0, y0, w, h] = PROP_FIT[k];
      const fn = (c, t) => {
        if (!AtlasSprite.ok) return orig(c, t);
        const nm = name === "pine" && typeof Shop !== "undefined" && Shop.mapId === "winter" ? "pineSnow" : name;
        AtlasSprite.draw(c, nm, x0, y0, w, h);
      };
      fn.__spr = true; PROP_FN[k] = fn;
    }
  },
};
AtlasSprite.load();
window.addEventListener("load", () => AtlasSprite.install());

// ---------------------------------------------------------------------
// Улс бүрийн орон сууц (img/city.webp). Хотын газарт ар талын байшингуудыг,
// бусад газарт (Араб, Хятад, Япон) ар дэвсгэрийн дүрс болгон гаргана.
// ---------------------------------------------------------------------
const CITY_R = {"japan0": [0, 0, 166, 340], "japan1": [168, 0, 282, 340], "japan2": [452, 0, 283, 277], "japan3": [737, 0, 189, 340], "korea0": [928, 0, 195, 340], "korea1": [1125, 0, 201, 340], "korea2": [1328, 0, 183, 340], "korea3": [1513, 0, 231, 340], "russia0": [1746, 0, 292, 340], "russia1": [2040, 0, 277, 340], "russia2": [0, 342, 301, 340], "russia3": [303, 342, 234, 340], "china0": [539, 342, 195, 340], "china1": [736, 342, 340, 314], "china2": [1078, 342, 191, 340], "china3": [1271, 342, 160, 340], "arab0": [1433, 342, 323, 340], "arab1": [1758, 342, 340, 304], "arab2": [2100, 342, 155, 340], "arab3": [2257, 342, 174, 340], "ub0": [2433, 342, 256, 340], "ub1": [2691, 342, 329, 340], "ub2": [3022, 342, 183, 340], "ub3": [3207, 342, 268, 340], "usa0": [3477, 342, 193, 340], "usa1": [3672, 342, 203, 340], "usa2": [3877, 342, 186, 340], "usa3": [4065, 342, 170, 340]};
// Хоёр дахь атлас (img/city2.webp): улс бүрийн (УБ орно) нэмэлт 6 (Америкт 12) байшин. [x, y, w, h, атласын дугаар]
Object.assign(CITY_R, {"arab4":[150,335,184,292,1],"arab5":[537,0,179,312,1],"arab6":[0,0,176,333,1],"arab7":[380,1140,188,183,1],"arab8":[1169,630,190,243,1],"arab9":[570,1140,184,155,1],"japan4":[1124,908,197,195,1],"japan5":[1170,0,144,306,1],"japan6":[0,908,183,230,1],"japan7":[1361,630,186,237,1],"japan8":[718,0,184,311,1],"japan9":[785,630,191,251,1],"china4":[997,0,171,307,1],"china5":[1505,908,184,187,1],"china6":[582,908,168,211,1],"china7":[1033,335,186,287,1],"china8":[183,1140,195,184,1],"china9":[388,630,191,269,1],"usa4":[354,0,181,321,1],"usa5":[756,1140,186,148,1],"usa6":[336,335,176,291,1],"usa7":[514,335,168,291,1],"usa8":[752,908,168,207,1],"usa9":[1736,630,202,233,1],"korea4":[185,908,202,225,1],"korea5":[1745,335,152,280,1],"korea6":[904,0,91,310,1],"korea7":[978,630,189,249,1],"korea8":[922,908,200,203,1],"korea9":[1592,335,151,285,1],"russia4":[0,630,187,276,1],"russia5":[1664,0,142,297,1],"russia6":[1808,0,156,295,1],"russia7":[389,908,191,218,1],"russia8":[1691,908,181,186,1],"russia9":[581,630,202,254,1],"usa10":[1221,335,182,287,1],"usa11":[1549,630,185,234,1],"usa12":[178,0,174,328,1],"usa13":[1405,335,185,287,1],"usa14":[852,335,179,290,1],"usa15":[1485,0,177,302,1],"ub4":[684,335,166,291,1],"ub5":[1316,0,167,306,1],"ub6":[0,335,148,293,1],"ub7":[1323,908,180,194,1],"ub8":[0,1140,181,186,1],"ub9":[189,630,197,271,1]});
// Гурав дахь атлас (img/city3.webp): Улаанбаатарын сургуулиуд — Техник технологийн дээд сургууль, Монгол коосэн технологийн коллеж
Object.assign(CITY_R, { "ub10": [0, 0, 640, 353, 2], "ub11": [644, 0, 640, 403, 2], "ub12": [1288, 0, 422, 600, 2] }); // ub12: зочид буудал
// Өргөн барилгын дээд өргөн (нэгжээр): нарийн орон сууцны хязгаар (≤ 4.2) хэтэрхий жижигрүүлэх тул
const CITY_WIDE = { ub10: 5.6, ub11: 5.4, ub12: 4.6 };
const CITY_SETS = { japan: 10, korea: 10, russia: 10, china: 10, arab: 10, ub: 13, usa: 16 };
const CitySprite = {
  img: [null, null, null], loaded: [false, false, false], dark: {},
  get ok() { return this.loaded[0]; },
  load() {
    ["img/city.webp", "img/city2.webp", "img/city3.webp"].forEach((src, n) => { this.img[n] = loadImg(src, im => { this.img[n] = im; this.loaded[n] = true; this.makeDark(n); }); });
  },
  sheet(name) { return CITY_R[name][4] | 0; },
  // шөнийн бараан хувилбар (атлас бүрт нэг удаа)
  makeDark(n) {
    try { for (const k in CITY_R) { if (this.sheet(k) !== n) continue; const r = CITY_R[k], cv = document.createElement("canvas"); cv.width = r[2]; cv.height = r[3];
      const g = cv.getContext("2d"); g.drawImage(this.img[n], r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
      g.globalCompositeOperation = "source-atop"; g.fillStyle = "#0b1226"; g.fillRect(0, 0, r[2], r[3]);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.9;
      for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? "#ffd98a" : "#ffeebb"; g.fillRect(rnd(i * 13 + k.length) * r[2] * 0.8 + r[2] * 0.1, rnd(i * 29 + k.charCodeAt(0)) * r[3] * 0.75 + r[3] * 0.1, Math.max(2, r[2] * 0.035), Math.max(2, r[3] * 0.025)); }
      this.dark[k] = cv; } } catch (e) {}
  },
  has(id) { return this.ok && !!CITY_SETS[id]; },
  // i-р байшингийн нэр: ачаалагдсан атласуудаас, хуучин шинэ холилдон давтагдахгүй дараалалтай
  pick(id, i) {
    const all = []; for (let q = 0; q < CITY_SETS[id]; q++) { const nm = id + q; if (CITY_R[nm] && this.loaded[this.sheet(nm)]) all.push(nm); }
    return all[(i * 7) % all.length];
  },
  size(name, maxW) { const r = CITY_R[name]; if (CITY_WIDE[name]) maxW = CITY_WIDE[name]; let h = r[3] / 340 * 5.0, w = h * r[2] / r[3]; if (w > maxW) { h *= maxW / w; w = maxW; } return [w, h]; },
  // локал нэгжээр (y дээш), (cx, 0) — газрын гол цэг
  draw(c, name, cx, w, h, night = 0) {
    const r = CITY_R[name], im = this.img[this.sheet(name)];
    c.save(); c.translate(cx - w / 2, h); c.scale(w / r[2], -h / r[3]);
    c.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    if (night > 0.05 && this.dark[name]) { c.globalAlpha = Math.min(0.85, night); c.drawImage(this.dark[name], 0, 0); }
    c.restore();
  },
  install() {
    if (typeof PROP_FN === "undefined") return;
    // хотын бус газарт (одоо зөвхөн Араб) байшинг ар дэвсгэрийн дүрс болгоно; хотод drawCity зурна
    const rural = (typeof MAPS !== "undefined" ? MAPS : []).filter(m => ["arab", "china", "japan"].includes(m.id) && !m.city).map(m => m.id);
    for (const id of rural) for (let q = 0; q < CITY_SETS[id]; q++) {
      PROP_FN["bld_" + id + q] = (c) => { const nm = this.pick(id, q); if (!this.ok || !nm) return; const [w, h] = this.size(nm, 3.2); this.draw(c, nm, 0, w * 0.8, h * 0.8); };
    }
    if (typeof MAPS !== "undefined") for (const m of MAPS) if (rural.includes(m.id) && m.props && !m.props.some(k => k.startsWith("bld_"))) {
      const out = []; m.props.forEach((k, i) => { out.push(k); out.push("bld_" + m.id + (i % CITY_SETS[m.id])); }); m.props = out;
    }
  },
};
CitySprite.load();
window.addEventListener("load", () => CitySprite.install());

// ---------------------------------------------------------------------
// Улаанбаатарын дурсгалт газрууд (img/landmarks.webp): Төрийн ордон, Сүхбаатарын хөшөө, Зайсан толгой, Тэнгис кино театр, танктай хөшөө, Улсын их дэлгүүр.
// Хуучин атлас эсвэл кодоор зурсан хувилбарын оронд зурна (зураг ачаалагдаагүй бол хуучнаар нь).
// ---------------------------------------------------------------------
const LAND_R = { govPalace: [0, 0, 1000, 343], zaisan: [0, 347, 1000, 532], tengis: [0, 883, 1000, 443], ikhDelguur: [0, 1330, 1000, 433], sukhbaatar: [1004, 0, 509, 560], tank: [1004, 564, 640, 468] };
const LAND_W = { govPalace: 11.5, sukhbaatar: 3.0, zaisan: 8.6, tengis: 8.6, tank: 4.4, ikhDelguur: 9.0 };   // локал нэгжээр өргөн (өндөр нь харьцаагаар)
const LandSprite = {
  img: null, ok: false,
  load() { this.img = loadImg("img/landmarks.webp", im => { this.img = im; this.ok = true; }); },
  draw(c, name) {
    const r = LAND_R[name], w = LAND_W[name], h = w * r[3] / r[2];
    c.save(); c.translate(-w / 2, h); c.scale(w / r[2], -h / r[3]);
    c.drawImage(this.img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    c.restore();
  },
  install() {
    if (typeof PROP_FN === "undefined") return;
    for (const k in LAND_R) {
      const orig = PROP_FN[k];
      PROP_FN[k] = (c, t) => { if (this.ok) this.draw(c, k); else if (orig) orig(c, t); };
      if (typeof LANDMARKS !== "undefined") LANDMARKS.add(k);
    }
  },
};
LandSprite.load();
window.addEventListener("load", () => LandSprite.install());
