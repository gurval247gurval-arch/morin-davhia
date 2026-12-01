// js/culture.js — Монгол ёс заншил (наадам, золголт, цацал, нүүдэл, бүргэдчин) ба Улаанбаатарын дурсгалт барилгууд
"use strict";
// Бүгд арын дэвсгэрийн "prop": локал нэгжээр, газар y = 0, дээш эерэг (objects.js-ийн дүрэм).

// ---------- Хүн: дээл, бүс, гутал, малгай ----------
// o = { x, deel, sash, trim, hat: "fur"|"cone"|"fox"|"scarf"|"none", skin, flip, lean, armL, armR, braids, h }
// armL / armR — [тохой, гар] цэгүүд (мөрнөөс харьцангуй биш, биеийн координатаар)
function drawPerson(c, o) {
  const deel = o.deel || "#2f5fa8", sash = o.sash || "#e8b830", trim = o.trim || tone(deel, 0.55), skin = o.skin || "#c98d62";
  c.save(); c.translate(o.x || 0, 0); if (o.flip) c.scale(-1, 1); if (o.h) c.scale(o.h, o.h); if (o.lean) c.rotate(o.lean);
  // Монгол гутал: хоншоор нь дээш эргэсэн
  for (const bx of [-0.055, 0.045]) {
    form(c, [[bx - 0.04, 0.0], [bx - 0.035, 0.13], [bx + 0.035, 0.13], [bx + 0.045, 0.02], [bx + 0.085, 0.05], [bx + 0.06, 0.0]], "#5a2e1a", { line: 0.005 });
    stroke(c, [[bx - 0.035, 0.1], [bx + 0.035, 0.1]], 0.012, "#c23a22", false);
  }
  // дээл: доошоо дэлгэр
  const D = [[-0.135, 0.07], [-0.105, 0.3], [-0.095, 0.49], [0.095, 0.49], [0.105, 0.3], [0.14, 0.07]];
  form(c, D, deel, { line: 0.006 });
  inside(c, D, () => {
    stroke(c, [[-0.15, 0.085], [0, 0.075], [0.15, 0.085]], 0.03, trim);                         // захын эмжээр
    stroke(c, [[-0.01, 0.49], [0.05, 0.41], [0.1, 0.36]], 0.012, trim);                          // энгэр
    for (const [x, y] of [[0.055, 0.43], [0.085, 0.385]]) oval(c, x, y, 0.009, 0.009, "#f2d16a"); // товч
  });
  c.fillStyle = sash; c.fillRect(-0.1, 0.285, 0.2, 0.045);                                       // бүс
  stroke(c, [[0.07, 0.29], [0.085, 0.22], [0.075, 0.16]], 0.022, sash);                          // бүсний унжлага
  // гар
  const arm = (pts, side) => {
    const sh = [side * 0.085, 0.46];
    stroke(c, [sh, ...pts], 0.048, deel, false); stroke(c, [sh, ...pts], 0.016, tone(deel, 1.25), false);
    const h = pts[pts.length - 1]; stroke(c, [[h[0] - (h[0] - pts[0][0]) * 0.15, h[1] - (h[1] - pts[0][1]) * 0.15], h], 0.05, trim, false); // ханцуй
    oval(c, h[0], h[1], 0.024, 0.024, skin);
  };
  arm(o.armL || [[-0.12, 0.33], [-0.11, 0.22]], -1);
  // хүзүү, толгой
  oval(c, 0, 0.52, 0.028, 0.03, skin);
  ball(c, 0, 0.585, 0.052, 0.06, skin, 0, 1.15, 0.8);
  oval(c, 0.032, 0.59, 0.006, 0.006, "#2a1a10");                                                  // нүд
  if (o.braids) { stroke(c, [[-0.04, 0.6], [-0.06, 0.5], [-0.05, 0.38]], 0.022, "#1e140e"); }
  const hat = o.hat || "fur";
  if (hat === "fur" || hat === "fox") {
    const fur = hat === "fox" ? "#d77a2e" : "#6b4a32";
    ball(c, 0, 0.635, 0.068, 0.04, fur, 0, 1.3, 0.7);
    form(c, [[-0.045, 0.65], [0, 0.73], [0.045, 0.65]], hat === "fox" ? "#2f5fa8" : "#b8301f", { line: 0 });
    if (hat === "fox") { stroke(c, [[-0.06, 0.62], [-0.075, 0.52]], 0.03, fur); stroke(c, [[0.06, 0.62], [0.075, 0.52]], 0.03, fur); }
    stroke(c, [[0, 0.73], [0.02, 0.76]], 0.012, "#e23a2a");
  } else if (hat === "cone") {                                                                    // тоорцог
    form(c, [[-0.06, 0.62], [-0.02, 0.7], [0, 0.74], [0.02, 0.7], [0.06, 0.62]], "#2f5fa8", { line: 0.005 });
    stroke(c, [[-0.065, 0.625], [0.065, 0.625]], 0.02, "#e8b830", false);
    stroke(c, [[0, 0.74], [0.03, 0.77], [0.05, 0.75]], 0.01, "#e23a2a");
  } else if (hat === "scarf") {
    blob(c, [[-0.06, 0.58], [-0.055, 0.65], [0, 0.67], [0.055, 0.65], [0.06, 0.6], [0, 0.62]], "#d94a3a");
  } else { blob(c, [[-0.055, 0.6], [-0.03, 0.648], [0.03, 0.648], [0.055, 0.6], [0, 0.62]], "#1e140e"); }
  arm(o.armR || [[0.12, 0.33], [0.11, 0.22]], 1);
  c.restore();
}
// Хадаг: хоёр гарын хооронд унжсан цэнхэр торго
function hadagBetween(c, a, b, t) {
  const f = Math.sin((t || 0) * 3) * 0.01;
  stroke(c, [a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.1 + f], b], 0.03, "#7fb6ea");
  stroke(c, [a, [a[0] - 0.01, a[1] - 0.12 + f]], 0.026, "#9fcaf2"); stroke(c, [b, [b[0] + 0.01, b[1] - 0.12 - f]], 0.026, "#9fcaf2");
}

// ---------- Наадам ----------
// Бөхийн барилдаан: зодог шуудагтай хоёр бөх, засуул, туг
function drawWrestlers(c, t) {
  const sway = Math.sin((t || 0) * 1.3) * 0.02;
  const wrestler = (x, flip, zodog) => {
    c.save(); c.translate(x, 0); if (flip) c.scale(-1, 1); c.rotate(-0.5 + sway);
    for (const bx of [-0.07, 0.07]) { form(c, [[bx - 0.045, 0], [bx - 0.04, 0.15], [bx + 0.04, 0.15], [bx + 0.05, 0.02], [bx + 0.09, 0.05], [bx + 0.06, 0]], "#5a2e1a", { line: 0.005 }); }
    stroke(c, [[-0.06, 0.15], [-0.05, 0.28]], 0.06, "#c98d62", false); stroke(c, [[0.06, 0.15], [0.05, 0.28]], 0.06, "#c98d62", false); // хөл
    form(c, [[-0.09, 0.26], [-0.08, 0.33], [0.08, 0.33], [0.09, 0.26]], zodog, { line: 0.005 });                                       // шуудаг
    ball(c, 0, 0.43, 0.09, 0.12, "#c98d62", 0, 1.15, 0.75);                                                                           // нүцгэн цээж
    stroke(c, [[-0.085, 0.36], [-0.09, 0.5], [-0.05, 0.56], [0, 0.56]], 0.03, zodog, false);                                       // зодог (энгэр нээлттэй)
    stroke(c, [[0.085, 0.36], [0.09, 0.5], [0.05, 0.56], [0, 0.56]], 0.03, zodog, false);
    stroke(c, [[0.06, 0.52], [0.16, 0.5], [0.25, 0.44]], 0.045, zodog, false); oval(c, 0.25, 0.44, 0.024, 0.024, "#c98d62");        // гар
    ball(c, 0.03, 0.61, 0.05, 0.058, "#c98d62", 0, 1.15, 0.8); blob(c, [[-0.02, 0.615], [-0.005, 0.66], [0.04, 0.67], [0.075, 0.64], [0.03, 0.645]], "#2a1a10"); oval(c, 0.06, 0.615, 0.007, 0.007, "#2a1a10");
    c.restore();
  };
  wrestler(-0.33, false, "#c2281e"); wrestler(0.33, true, "#2f5fa8");
  // засуул: малгай, дээлтэй, нэг гараа өргөсөн
  drawPerson(c, { x: 1.0, deel: "#8a2a6a", sash: "#f2c230", hat: "cone", armR: [[0.13, 0.52], [0.16, 0.64]] });
  // нүдэнд туслах суурь газар
  faint(c, 0.25, () => oval(c, 0.1, 0, 0.9, 0.04, "#3a2a1a"));
}
// Есөн хөлт цагаан туг: сэрээ оройтой, цагаан хялгас
function drawTug(c, t) {
  const sw = Math.sin((t || 0) * 2) * 0.03;
  const one = (x, h, s) => {
    stroke(c, [[x, 0], [x, h]], 0.035 * s, "#6a4a2a", false);
    ball(c, x + sw * s, h - 0.18 * s, 0.1 * s, 0.2 * s, "#f4f1ea", 0, 1.1, 0.75);
    hairs(c, x - 0.1 * s, h - 0.38 * s, x + 0.1 * s, h - 0.05 * s, 16, x * 31, 0.12 * s, -1.57, 0.4, 0.01, "#d9d4c8", 0.8);
    stroke(c, [[x - 0.06 * s, h + 0.02], [x - 0.06 * s, h + 0.1 * s]], 0.016 * s, "#c9a23a", false);
    stroke(c, [[x + 0.06 * s, h + 0.02], [x + 0.06 * s, h + 0.1 * s]], 0.016 * s, "#c9a23a", false);
    stroke(c, [[x - 0.06 * s, h + 0.02], [x + 0.06 * s, h + 0.02]], 0.016 * s, "#c9a23a", false);
    stroke(c, [[x, h], [x, h + 0.2 * s]], 0.02 * s, "#e0b84a", false);
  };
  form(c, [[-1.3, 0], [-1.25, 0.12], [1.25, 0.12], [1.3, 0]], "#b9b2a4", { line: 0.006 }); // тавцан
  for (let i = 0; i < 4; i++) { one(-1.1 + i * 0.22, 1.25, 0.7); one(0.44 + i * 0.22, 1.25, 0.7); }
  one(0, 1.9, 1);
}
// Сур харваа: нум татсан харваач, газрын сур
function drawArchers(c, t) {
  const pull = 0.03 * (1 + Math.sin((t || 0) * 1.5));
  drawPerson(c, { x: -0.9, deel: "#3a7a4a", sash: "#e8b830", hat: "cone", armL: [[0.0, 0.47], [-0.12 - pull, 0.48]], armR: [[0.16, 0.5], [0.27, 0.51]] });
  c.beginPath(); c.moveTo(-0.63, 0.82); c.quadraticCurveTo(-0.48, 0.51, -0.63, 0.2); c.lineWidth = 0.02; c.strokeStyle = "#5a2e1a"; c.stroke(); // нум
  stroke(c, [[-0.63, 0.82], [-1.02 - pull, 0.48], [-0.63, 0.2]], 0.005, "#eee", false);                                                  // хөвч
  stroke(c, [[-1.02 - pull, 0.48], [-0.5, 0.49]], 0.008, "#7a5a30", false);                                                                 // сум
  drawPerson(c, { x: -0.3, deel: "#c2581e", sash: "#2f5fa8", hat: "cone", braids: true, armL: [[-0.1, 0.34], [-0.05, 0.27]], armR: [[0.1, 0.34], [0.05, 0.27]] });
  // сур: газар тавьсан жижиг цилиндрүүд
  for (let i = 0; i < 9; i++) {
    const x = 0.6 + i * 0.1, y = (i % 3) * 0.035;
    form(c, [[x - 0.035, y], [x - 0.035, y + 0.06], [x + 0.035, y + 0.06], [x + 0.035, y]], i % 2 ? "#c2281e" : "#f2ead8", { line: 0.004 });
  }
  faint(c, 0.25, () => oval(c, 0.2, 0, 1.3, 0.035, "#3a2a1a"));
}

// ---------- Ахуй ёс заншил ----------
// Цацал: гэрийн эзэгтэй сүүгээр тэнгэрт өргөл өргөнө (аянд гарагчдыг үдэхэд)
function drawTsatsal(c, t, snow) {
  c.save(); c.translate(-0.6, 0); drawGer(c, t, snow); c.restore();
  const k = ((t || 0) * 0.6) % 1;
  drawPerson(c, { x: 0.55, deel: "#7a3a8a", sash: "#e8b830", hat: "scarf", braids: true, armL: [[0.0, 0.42], [0.0, 0.38]], armR: [[0.17, 0.56], [0.2, 0.72]] });
  form(c, [[0.71, 0.74], [0.74, 0.8], [0.8, 0.79], [0.78, 0.73]], "#c9a23a", { line: 0.004 });                   // есөн нүдэн халбага
  stroke(c, [[0.48, 0.41], [0.5, 0.42]], 0.03, "#ddd", false); form(c, [[0.45, 0.36], [0.46, 0.44], [0.53, 0.44], [0.54, 0.36]], "#d9d2c0", { line: 0.004 }); // сүүтэй сав
  for (let i = 0; i < 9; i++) {                                                                                   // цацсан сүү
    const p = (k + i / 9) % 1;
    oval(c, 0.78 + p * 0.6 * Math.cos(1.0), 0.8 + p * 0.9 - p * p * 0.7, 0.016 * (1 - p * 0.5), 0.016 * (1 - p * 0.5), `rgba(255,255,250,${0.9 * (1 - p)})`);
  }
}
// Цагаан сарын золголт: залуу нь ахмадын гарыг доороос нь тосож, хадаг барина
function drawZolgolt(c, t) {
  c.save(); c.translate(-1.0, 0); c.scale(0.9, 0.9); drawGer(c, t, true); c.restore();
  drawPerson(c, { x: 0.05, deel: "#8a6a3a", sash: "#2f5fa8", hat: "fur", armL: [[0.1, 0.42], [0.2, 0.44]], armR: [[0.15, 0.44], [0.23, 0.45]] }); // ахмад: алгаа доош харуулна
  drawPerson(c, { x: 0.52, flip: true, h: 0.94, deel: "#2f8a8a", sash: "#e85a2a", hat: "fur", armL: [[0.12, 0.36], [0.22, 0.39]], armR: [[0.15, 0.37], [0.25, 0.4]] }); // залуу: доороос нь тосно
  hadagBetween(c, [0.27, 0.41], [0.31, 0.4], t);
  // хаалганы өмнөх цас
  faint(c, 0.6, () => oval(c, 0, 0, 1.6, 0.05, "#ffffff"));
}
// Нүүдэл: үхэр тэрэг дээр буулгасан гэр, авдар
function drawOx(c, t, x) {
  const ph = (t || 0) * 2.2;
  c.save(); c.translate(x, 0);
  for (const [i, lx] of [[0, -0.25], [1, -0.15], [2, 0.18], [3, 0.28]].entries()) stroke(c, [[lx, 0.32], [lx + Math.sin(ph + i * 1.6) * 0.03, 0.0]], 0.05, "#3a2a1e", false);
  ball(c, 0.0, 0.42, 0.36, 0.18, "#4a3426", 0, 1.2, 0.7);                         // их бие
  hairs(c, -0.3, 0.26, 0.3, 0.3, 26, x * 9, 0.08, -1.57, 0.4, 0.014, "#2a1c12", 0.8); // сарлагийн урт ноос
  ball(c, 0.38, 0.44, 0.12, 0.1, "#3a2a1e", -0.3);                                // толгой
  stroke(c, [[0.36, 0.52], [0.32, 0.62], [0.38, 0.66]], 0.022, "#e8e0cc"); stroke(c, [[0.42, 0.52], [0.48, 0.62], [0.44, 0.66]], 0.022, "#e8e0cc"); // эвэр
  stroke(c, [[-0.34, 0.5], [-0.46, 0.4], [-0.44, 0.28]], 0.04, "#2a1c12");          // сүүл
  c.restore();
}
function drawNuudel(c, t) {
  drawOx(c, t, 1.0);
  stroke(c, [[0.62, 0.36], [0.85, 0.46]], 0.025, "#6a4a2a", false);               // аралт
  // тэрэг: дугуй, тавцан
  for (const wx of [-0.55, 0.25]) {
    oval(c, wx, 0.22, 0.22, 0.22, "#6a4a2a"); oval(c, wx, 0.22, 0.17, 0.17, "rgba(0,0,0,0)");
    c.beginPath(); c.arc(wx, 0.22, 0.2, 0, Math.PI * 2); c.lineWidth = 0.035; c.strokeStyle = "#8a6238"; c.stroke();
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + (t || 0) * 1.2; stroke(c, [[wx, 0.22], [wx + Math.cos(a) * 0.19, 0.22 + Math.sin(a) * 0.19]], 0.014, "#8a6238", false); }
  }
  form(c, [[-0.85, 0.36], [-0.85, 0.44], [0.6, 0.44], [0.6, 0.36]], "#7a5a36", { line: 0.006 });
  // буулгасан гэр: эсгий боодол, хана, улбар хаалга, авдар
  form(c, [[-0.8, 0.44], [-0.82, 0.78], [-0.3, 0.86], [0.1, 0.8], [0.12, 0.44]], "#eee6d6", { line: 0.006 });
  for (const y of [0.55, 0.7]) stroke(c, [[-0.82, y], [-0.35, y + 0.05], [0.12, y]], 0.018, "#7a4e30");
  form(c, [[0.15, 0.44], [0.15, 0.86], [0.42, 0.86], [0.42, 0.44]], "#d9772a", { line: 0.006 });  // хаалга
  c.lineWidth = 0.01; c.strokeStyle = "#f2c230"; c.strokeRect(0.19, 0.5, 0.19, 0.3);
  form(c, [[-0.6, 0.86], [-0.6, 1.04], [-0.1, 1.04], [-0.1, 0.86]], "#b8301f", { line: 0.006 }); // будагтай авдар
  for (const x of [-0.5, -0.35, -0.2]) oval(c, x, 0.95, 0.03, 0.03, "#f2c230");
  // тэрэг хөтөлсөн хүн
  drawPerson(c, { x: 1.55, deel: "#5a6a8a", sash: "#c2281e", hat: "fur", armL: [[-0.13, 0.4], [-0.22, 0.42]] });
}
// Бүргэдчин: үнэгэн малгайтай, гартаа бүргэд суулгасан
function drawEagleHunter(c, t) {
  drawPerson(c, { x: 0, deel: "#6a3a2a", sash: "#3a6a8a", hat: "fox", armR: [[0.17, 0.4], [0.27, 0.56]] });
  form(c, [[0.22, 0.52], [0.21, 0.6], [0.32, 0.61], [0.32, 0.52]], "#3a2a1e", { line: 0 });                // арьсан бээлий
  const flap = Math.max(0, Math.sin((t || 0) * 0.9)) * 0.06;
  c.save(); c.translate(0.28, 0.62);
  ball(c, 0, 0.12, 0.08, 0.13, "#5a3a1e", 0.15, 1.3, 0.65);                                              // бие
  form(c, [[-0.04, 0.22], [-0.1 - flap, 0.2 + flap], [-0.11, 0.04], [-0.04, -0.02], [0.02, 0.06]], "#4a2e16", { line: 0.004 }); // далавч
  ball(c, 0.03, 0.27, 0.045, 0.045, "#c9a066", 0, 1.2, 0.7);                                             // алтан толгой
  form(c, [[0.06, 0.28], [0.1, 0.27], [0.08, 0.24]], "#3a3a3a", { line: 0 });                            // хошуу
  oval(c, 0.045, 0.28, 0.008, 0.008, "#1a1a1a");
  stroke(c, [[-0.02, 0.0], [-0.06, -0.08]], 0.03, "#3a2410", false);                                     // сүүл
  c.restore();
  // хөтөлгөөтэй морь
  c.save(); c.translate(-0.75, 0); c.scale(-0.42, 0.42); drawHorse(c, { id: "far", body: [0.32, 0.22, 0.14], mane: [0.12, 0.08, 0.05] }, 2.2, 0, { wind: 0, tack: true }); c.restore();
}
// Овоо тахих: овоог нар зөв тойрч, чулуу нэмж, хадаг уяна
function drawOvooWorship(c, t, snow) {
  drawOvoo(c, t, snow);
  const k = ((t || 0) * 0.15) % 1, x = -0.9 + k * 1.8;
  drawPerson(c, { x: 0.95, deel: "#2f5fa8", sash: "#e8b830", hat: "cone", armR: [[0.15, 0.42], [0.2, 0.5]] });
  hadagBetween(c, [1.13, 0.5], [1.15, 0.44], t);
  faint(c, Math.sin(k * Math.PI), () => drawPerson(c, { x, h: 0.9, deel: "#8a3a3a", sash: "#3a8a5a", hat: "fur", flip: true }));
}
// Унага уях зэл: уяан дээр уясан унаганууд, гүү саах хүн
function drawZel(c, t) {
  stroke(c, [[-1.4, 0.5], [-1.4, 0.0]], 0.035, "#6a4a2a", false); stroke(c, [[1.0, 0.5], [1.0, 0.0]], 0.035, "#6a4a2a", false);
  stroke(c, [[-1.4, 0.48], [-0.2, 0.42], [1.0, 0.48]], 0.012, "#3a2a1a");
  for (const [i, x] of [-1.05, -0.55, -0.05, 0.5].entries()) {
    const coat = [[0.62, 0.42, 0.22], [0.25, 0.18, 0.12], [0.85, 0.82, 0.76], [0.5, 0.32, 0.18]][i];
    stroke(c, [[x + 0.05, 0.43], [x + 0.08, 0.36]], 0.006, "#3a2a1a", false);
    c.save(); c.translate(x, 0); c.scale(-0.3, 0.3); drawHorse(c, { id: "far", body: coat, mane: coat.map(v => v * 0.5) }, 1.5 + i, 0, { wind: 0, tack: false }); c.restore();
  }
  drawPerson(c, { x: 1.45, h: 0.95, deel: "#c2581e", sash: "#2f5fa8", hat: "scarf", braids: true, armL: [[-0.12, 0.3], [-0.18, 0.2]], armR: [[0.05, 0.3], [-0.12, 0.18]] });
  form(c, [[1.2, 0.08], [1.21, 0.2], [1.33, 0.2], [1.34, 0.08]], "#c9a23a", { line: 0.004 });  // хувин
}

// ---------- Улаанбаатарын дурсгалт газрууд ----------
function signText(c, txt, x, y, size, color) {
  c.save(); c.scale(1, -1); c.font = `700 ${size}px system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = color; c.fillText(txt, x, -y); c.restore();
}
function columns(c, x0, x1, n, y0, y1, w, colr) {
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * i / (n - 1);
    const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, tone(colr, 0.7)); g.addColorStop(0.4, tone(colr, 1.15)); g.addColorStop(1, tone(colr, 0.8));
    c.fillStyle = g; c.fillRect(x - w / 2, y0, w, y1 - y0);
    c.fillStyle = tone(colr, 0.85); c.fillRect(x - w * 0.7, y1 - 0.06, w * 1.4, 0.06); c.fillRect(x - w * 0.7, y0, w * 1.4, 0.05);
  }
}
function facade(c, x0, x1, y0, y1, colr) {
  const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, tone(colr, 1.1)); g.addColorStop(1, tone(colr, 0.82));
  c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
}
function windows(c, x0, x1, y0, y1, nx, ny, colr, night) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const w = (x1 - x0) / nx, h = (y1 - y0) / ny, x = x0 + i * w + w * 0.2, y = y0 + j * h + h * 0.18;
    c.fillStyle = colr; c.fillRect(x, y, w * 0.6, h * 0.62);
    c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(x, y + h * 0.31, w * 0.3, h * 0.31);
  }
}
// Төрийн ордон ба Сүхбаатарын талбай: Чингис хааны хөшөөтэй баганат асар, морьт хөшөө
function drawGovPalace(c, t) {
  form(c, [[-4.2, 0], [-4.2, 0.08], [4.2, 0.08], [4.2, 0]], "#9a9890", { line: 0 });                 // талбайн чулуу
  facade(c, -3.6, 3.6, 0.08, 2.0, "#d9d5cc");                                                        // их бие
  windows(c, -3.5, -1.5, 0.3, 1.9, 6, 3, "#6f8aa3"); windows(c, 1.5, 3.5, 0.3, 1.9, 6, 3, "#6f8aa3");
  c.fillStyle = "#bdb8ae"; c.fillRect(-3.65, 1.95, 7.3, 0.12);                                       // эрмэг
  // төв асар: шил, баганууд
  facade(c, -1.45, 1.45, 0.08, 2.5, "#e8e4db");
  c.fillStyle = "#3e5a72"; c.fillRect(-1.3, 0.5, 2.6, 1.8);                                          // шилэн хана
  columns(c, -1.3, 1.3, 10, 0.3, 2.35, 0.09, "#f2efe8");
  c.fillStyle = "#c9c4b8"; c.fillRect(-1.55, 2.35, 3.1, 0.18); c.fillRect(-1.2, 2.53, 2.4, 0.12);
  // шат
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#bfbab0" : "#cfcac0"; c.fillRect(-1.6 + i * 0.05, 0.08 + i * 0.055, 3.2 - i * 0.1, 0.055); }
  // Чингис хааны суугаа хөшөө (хүрэл): суурь, өвдөг, их бие, малгай
  form(c, [[-0.34, 0.3], [-0.34, 0.62], [0.34, 0.62], [0.34, 0.3]], "#d6d1c6", { line: 0.006 });
  form(c, [[-0.32, 0.62], [-0.3, 0.8], [-0.2, 0.84], [0.2, 0.84], [0.3, 0.8], [0.32, 0.62]], "#5a4a32", { line: 0.006 });   // өвдөг, хормой
  form(c, [[-0.2, 0.8], [-0.22, 1.1], [-0.12, 1.24], [0.12, 1.24], [0.22, 1.1], [0.2, 0.8]], "#5a4a32", { line: 0.006 });   // их бие
  stroke(c, [[-0.2, 1.12], [-0.27, 0.95], [-0.16, 0.86]], 0.07, "#4e4029"); stroke(c, [[0.2, 1.12], [0.27, 0.95], [0.16, 0.86]], 0.07, "#4e4029"); // гар өвдөг дээр
  ball(c, 0, 1.33, 0.085, 0.095, "#5a4a32", 0, 1.35, 0.6);
  form(c, [[-0.11, 1.38], [-0.08, 1.48], [0, 1.52], [0.08, 1.48], [0.11, 1.38]], "#4a3a26", { line: 0 });                    // малгай
  // далбаа
  for (const fx of [-3.9, 3.9]) {
    stroke(c, [[fx, 0.08], [fx, 2.9]], 0.03, "#8a8a8a", false);
    const w = Math.sin((t || 0) * 3 + fx) * 0.04;
    c.fillStyle = "#c4272f"; c.fillRect(fx, 2.5 + w, 0.18, 0.36); c.fillStyle = "#0066b3"; c.fillRect(fx + 0.18, 2.5 + w, 0.18, 0.36); c.fillStyle = "#c4272f"; c.fillRect(fx + 0.36, 2.5 + w, 0.18, 0.36);
    oval(c, fx + 0.09, 2.75 + w, 0.035, 0.035, "#f9cf02");
  }
  // Д. Сүхбаатарын морьт хөшөө (талбайн төвд)
  c.save(); c.translate(2.6, 0);
  form(c, [[-0.4, 0.08], [-0.4, 0.82], [-0.34, 0.9], [0.34, 0.9], [0.4, 0.82], [0.4, 0.08]], "#8a5a4a", { kt: 1.1, kb: 0.8, line: 0.008 });   // улаан боржин суурь
  c.fillStyle = "#6a4034"; c.fillRect(-0.44, 0.08, 0.88, 0.12);
  c.save(); c.translate(0, 0.9); c.scale(0.5, 0.5); c.rotate(0.15);
  drawHorse(c, { id: "statue", body: [0.25, 0.22, 0.17], mane: [0.18, 0.16, 0.12] }, 0.6, 0, { wind: 0, tack: true });
  c.restore();
  ball(c, 0.0, 1.62, 0.07, 0.13, "#3e3628", 0.2, 1.3, 0.6); ball(c, 0.02, 1.8, 0.05, 0.05, "#3e3628");
  stroke(c, [[0.04, 1.65], [0.22, 1.85], [0.3, 1.98]], 0.03, "#3e3628");                             // өргөсөн гар
  c.restore();
  signText(c, "ТӨРИЙН ОРДОН", 0, 2.44, 0.13, "#3a4450");
}
// Улсын драмын эрдмийн театр: улбар ягаан хана, цагаан баганат үүд
function drawDramaTheatre(c, t) {
  facade(c, -2.0, 2.0, 0, 2.1, "#e0806a");
  windows(c, -1.9, -0.95, 0.35, 1.9, 2, 3, "#5f7a92"); windows(c, 0.95, 1.9, 0.35, 1.9, 2, 3, "#5f7a92");
  c.fillStyle = "#f4ece0"; c.fillRect(-2.05, 2.05, 4.1, 0.12);                                       // эрмэг
  // үүдний хэсэг: шаталсан дээвэр
  facade(c, -0.9, 0.9, 0, 2.75, "#e88a72");
  columns(c, -0.75, 0.75, 6, 0.15, 2.0, 0.1, "#f6efe4");
  c.fillStyle = "#f4ece0"; c.fillRect(-0.98, 2.0, 1.96, 0.14);
  form(c, [[-0.98, 2.14], [-0.98, 2.3], [0, 2.62], [0.98, 2.3], [0.98, 2.14]], "#f0e6d6", { line: 0.008 }); // гонзгой дээвэр
  c.fillStyle = "#6a2a20"; c.fillRect(-0.3, 0.15, 0.6, 0.6);                                          // хаалга
  signText(c, "ДРАМЫН ТЕАТР", 0, 2.36, 0.15, "#8a3a2a");
  // театрын баг: инээд, уйлах (жижиг дугуй хээ)
  oval(c, -0.15, 1.12, 0.1, 0.1, "#f2d16a"); oval(c, 0.15, 1.12, 0.1, 0.1, "#f2d16a");
  for (const [x, s] of [[-0.15, 1], [0.15, -1]]) { c.beginPath(); c.arc(x, 1.1 + s * 0.02, 0.05, s > 0 ? Math.PI * 1.1 : 0.1, s > 0 ? Math.PI * 1.9 : Math.PI - 0.1); c.lineWidth = 0.014; c.strokeStyle = "#6a2a20"; c.stroke(); }
}
// Чойжин ламын сүм музей: ногоон хавтанцар давхар дээвэр, улаан багана, алтан ганжир
function drawTempleMuseum(c, t) {
  form(c, [[-1.9, 0], [-1.9, 0.18], [1.9, 0.18], [1.9, 0]], "#9a9488", { line: 0.006 });            // тавцан
  facade(c, -1.5, 1.5, 0.18, 1.2, "#e8dcc4");
  columns(c, -1.3, 1.3, 6, 0.18, 1.15, 0.1, "#b82a1e");
  c.fillStyle = "#6a2a1e"; c.fillRect(-0.32, 0.18, 0.64, 0.7);
  const roof = (y, w, h) => {
    const R = [[-w - 0.25, y + 0.12], [-w, y + 0.02], [-w * 0.55, y + h * 0.75], [0, y + h], [w * 0.55, y + h * 0.75], [w, y + 0.02], [w + 0.25, y + 0.12], [w * 0.6, y + 0.1], [-w * 0.6, y + 0.1]];
    form(c, R, "#3f7a52", { line: 0.01 });
    inside(c, R, () => { for (let i = -12; i <= 12; i++) stroke(c, [[i * w / 12, y], [i * w / 18, y + h]], 0.01, "rgba(20,40,25,.35)", false); });
    stroke(c, [[-w - 0.25, y + 0.12], [-w - 0.33, y + 0.24]], 0.04, "#c9a23a"); stroke(c, [[w + 0.25, y + 0.12], [w + 0.33, y + 0.24]], 0.04, "#c9a23a"); // сэрвээ
  };
  // дээврийн доорх хээ (улаан, цэнхэр, ногоон)
  for (let i = 0; i < 14; i++) { c.fillStyle = ["#2f5fa8", "#3f7a52", "#c2281e"][i % 3]; c.fillRect(-1.5 + i * 0.215, 1.1, 0.2, 0.1); }
  roof(1.2, 1.55, 0.6);
  facade(c, -0.9, 0.9, 1.65, 2.05, "#e8dcc4");
  for (let i = 0; i < 8; i++) { c.fillStyle = ["#2f5fa8", "#c2281e"][i % 2]; c.fillRect(-0.9 + i * 0.225, 1.95, 0.21, 0.09); }
  roof(2.02, 1.0, 0.48);
  stroke(c, [[0, 2.5], [0, 2.85]], 0.05, "#d9a62a", false); ball(c, 0, 2.9, 0.07, 0.07, "#f2c230", 0, 1.4, 0.7);  // ганжир
  c.fillStyle = "#2a1a10"; c.fillRect(-0.42, 0.9, 0.84, 0.18); signText(c, "МУЗЕЙ", 0, 0.99, 0.13, "#f2d16a");
}
// Чингис хааны үндэсний музей: том блок, бор алтлаг хээтэй нүүр, тууз хээ
function drawNatMuseum(c, t) {
  facade(c, -2.4, 2.4, 0, 3.0, "#b58a56");
  // босоо хүрээнүүд (нүүрний бүтэц)
  for (let i = 0; i < 17; i++) { const x = -2.35 + i * 0.29; c.fillStyle = i % 2 ? "rgba(70,40,20,.25)" : "rgba(255,230,180,.18)"; c.fillRect(x, 0.6, 0.14, 2.2); }
  // хээ тууз (өлзий мэт давтагдсан дөрвөлжин)
  c.fillStyle = "#6a3a1e"; c.fillRect(-2.4, 2.8, 4.8, 0.2);
  for (let i = 0; i < 16; i++) { const x = -2.25 + i * 0.3; c.lineWidth = 0.025; c.strokeStyle = "#e8c070"; c.strokeRect(x, 2.84, 0.12, 0.12); c.strokeRect(x + 0.05, 2.86, 0.12, 0.08); }
  c.fillStyle = "#2e3a44"; c.fillRect(-1.2, 0, 2.4, 0.6);                                           // шилэн үүд
  columns(c, -1.1, 1.1, 5, 0, 0.6, 0.06, "#d9c8a8");
  c.fillStyle = "#4a2a14"; c.fillRect(-1.3, 0.66, 2.6, 0.24); signText(c, "ЧИНГИС ХААН МУЗЕЙ", 0, 0.78, 0.15, "#f4e0b0");
}

Object.assign(PROP_FN, {
  wrestlers: drawWrestlers, tug: drawTug, archers: drawArchers,
  tsatsal: (c, t) => drawTsatsal(c, t, false), tsatsalSnow: (c, t) => drawTsatsal(c, t, true),
  zolgolt: drawZolgolt, nuudel: drawNuudel, eagleHunter: drawEagleHunter,
  ovooWorship: (c, t) => drawOvooWorship(c, t, false), zel: drawZel,
  govPalace: drawGovPalace, dramaTheatre: drawDramaTheatre, templeMuseum: drawTempleMuseum, natMuseum: drawNatMuseum,
});
// Хотын дурсгалт барилгууд орон сууцны өмнө зурагдана
const LANDMARKS = new Set(["govPalace", "dramaTheatre", "templeMuseum", "natMuseum"]);
// Хүнтэй үзэгдлүүд алсад хэт жижиг харагдахгүйн тулд томсгоно
const PROP_SCALE = { wrestlers: 2.8, archers: 2.6, tug: 1.6, tsatsal: 1.8, tsatsalSnow: 1.8, zolgolt: 1.9, nuudel: 2.0, eagleHunter: 2.8, ovooWorship: 1.6, zel: 2.1 };
