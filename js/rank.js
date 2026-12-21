// js/rank.js — Зэрэглэл (rank): монгол морины нас, наадмын цолоор нэрлэсэн шат
"use strict";

// Шат бүр: нэр, өнгө, зэрэг (дивиз), нэг зэрэгт хэрэгтэй од, тухайн шатны зорилтот зай (м)
const RANKS = [
  { name: "Унага",      col: "#9aa5b1", divs: 3, stars: 3, goal: 250,  icon: "🐴" },
  { name: "Даага",      col: "#5fae4a", divs: 3, stars: 3, goal: 400,  icon: "🐎" },
  { name: "Шүдлэн",     col: "#3a9bd5", divs: 4, stars: 4, goal: 650,  icon: "🐎" },
  { name: "Хязаалан",   col: "#8a5bd6", divs: 5, stars: 4, goal: 950,  icon: "🐎" },
  { name: "Соёолон",    col: "#e0862a", divs: 5, stars: 5, goal: 1300, icon: "🏇" },
  { name: "Их нас",     col: "#d2402f", divs: 5, stars: 5, goal: 1750, icon: "🏇" },
  { name: "Түмний эх",  col: "#e9b528", divs: 0, stars: 0, goal: 2300, icon: "👑" },   // одоор тоологдоно
  { name: "Тэнгэрийн хүлэг", col: "#5ad1e6", divs: 0, stars: 0, goal: 2800, icon: "✨", from: 50 }, // Түмний эх 50★-ээс
];
const ROMAN = ["", "I", "II", "III", "IV", "V"];
const RANK_TOP = RANKS.slice(0, 6).reduce((a, r) => a + r.divs * r.stars, 0);   // Түмний эх хүртэлх нийт од

const Rank = {
  get pts() { return Prog.st.rk | 0; },
  set pts(v) { Prog.st.rk = Math.max(0, v | 0); Prog.save(); },
  // нийт одноос шат, зэрэг, одыг тооцно
  info(p = this.pts) {
    let left = p;
    for (let i = 0; i < 6; i++) {
      const r = RANKS[i], n = r.divs * r.stars;
      if (left < n) {
        const dIdx = Math.floor(left / r.stars);                     // 0 = хамгийн доод зэрэг
        return { tier: i, r, div: r.divs - dIdx, star: left % r.stars, of: r.stars, label: `${r.name} ${ROMAN[r.divs - dIdx]}`, roman: ROMAN[r.divs - dIdx] };
      }
      left -= n;
    }
    const top = left >= RANKS[7].from ? 7 : 6, r = RANKS[top];
    return { tier: top, r, div: 0, star: left, of: 0, label: r.name, roman: "", mythic: left };
  },
  starsText(inf) {
    if (inf.of) return "★".repeat(inf.star) + "☆".repeat(inf.of - inf.star);
    return `★ ${inf.mythic}`;
  },
  // тоглолтын дараах өөрчлөлт: зорилтот зайнаас хамаарна
  delta(dist, extra) {
    const inf = this.info(), g = inf.r.goal;
    let d = dist >= g * 2 ? 2 : dist >= g ? 1 : dist < g * 0.4 ? -1 : 0;
    d += extra;
    if (d < 0 && inf.tier < 2) d = 0;                                  // Унага, Даага: од хасагдахгүй
    if (d < 0 && inf.of && inf.star === 0 && inf.div === inf.r.divs) d = 0;  // шатны хамгийн доод зэрэгт хамгаалалт
    return d;
  },
  last: null,
  apply(dist, extra) {
    const before = this.info(), d = this.delta(dist, extra);
    this.pts = this.pts + d;
    const after = this.info();
    this.last = { d, before, after, up: after.tier > before.tier, down: after.tier < before.tier };
    return this.last;
  },
  // Нэр ба зэргийн тоог тусдаа бичнэ (нэр нь орчуулагдана, тоо нь хэвээр)
  nameNodes(inf) {
    const n = document.createElement("span"); n.textContent = inf.r.name;
    const out = [n]; if (inf.roman) { const r = document.createElement("span"); r.dataset.noi18n = ""; r.textContent = " " + inf.roman; out.push(r); }
    return out;
  },
  emblem(inf, big) {
    const e = document.createElement("span"); e.className = "rk-emb" + (big ? " big" : "") + (inf.tier >= 6 ? " myth" : "");
    e.style.setProperty("--c", inf.r.col);
    e.textContent = inf.r.icon;
    return e;
  },
  chip() {
    const el = $("menuRank"); if (!el) return;
    const inf = this.info();
    el.replaceChildren(this.emblem(inf), document.createTextNode(" "), ...this.nameNodes(inf), document.createTextNode(" "), Object.assign(document.createElement("span"), { className: "rk-st", textContent: this.starsText(inf) }));
  },
  // Зэрэглэлийн цонх: бүх шат, одоогийн байр, дүрэм
  open() {
    const inf = this.info(), box = $("rankList");
    $("rankNow").replaceChildren(this.emblem(inf, true), (() => { const d = document.createElement("div"); d.className = "rk-now-t"; d.append(...this.nameNodes(inf)); return d; })(),
      Object.assign(document.createElement("div"), { className: "rk-st big", textContent: this.starsText(inf) }));
    $("rankGoal").textContent = `Энэ шатанд нэг тоглолтод ${inf.r.goal} м давхивал ★ +1, ${inf.r.goal * 2} м бол ★ +2. ${Math.round(inf.r.goal * 0.4)} м хүрэхгүй бол ★ −1` + (inf.tier < 2 ? " (Унага, Даагад од хасагдахгүй)." : ".");
    box.innerHTML = "";
    RANKS.forEach((r, i) => {
      const row = document.createElement("div"); row.className = "rk-row" + (i === inf.tier ? " cur" : i < inf.tier ? " done" : "");
      const fake = { tier: i, r };
      const t = document.createElement("div"); t.className = "rk-name"; t.textContent = r.name;
      const s = document.createElement("div"); s.className = "rk-sub";
      s.textContent = i < 6 ? `${r.divs} зэрэг × ${r.stars} од · зорилт ${r.goal} м` : i === 6 ? `Одоор өрсөлдөнө · зорилт ${r.goal} м` : `Түмний эх ${r.from}★-д хүрвэл`;
      const txt = document.createElement("div"); txt.append(t, s);
      row.append(this.emblem(fake), txt);
      box.append(row);
    });
    $("rank").classList.add("show");
    const cur = box.querySelector(".cur"); if (cur) cur.scrollIntoView({ block: "center" });
  },
};

// ---------- Тоглолттой холбох ----------
{
  const er = Game.endRun.bind(Game);
  Game.endRun = function () {
    const dist = Score.distance;
    er();
    const el = $("overRank");
    if (dist < 30) { el.textContent = ""; return; }                      // хэт богино тоглолт тооцохгүй
    let extra = 0;
    if (Race.result && Race.result.place === 1) extra += 1;              // наадамд түрүүлбэл нэмэлт од
    const L = Rank.apply(dist, extra);
    const sign = L.d > 0 ? `★ +${L.d}` : L.d < 0 ? `★ −${-L.d}` : "★ ±0";
    const st = document.createElement("span"); st.dataset.noi18n = ""; st.textContent = ` ${Rank.starsText(L.after)} · ${sign}`;
    el.replaceChildren(Rank.emblem(L.after), document.createTextNode(" "), ...Rank.nameNodes(L.after), st);
    el.className = "rk-over" + (L.d > 0 ? " up" : L.d < 0 ? " down" : "");
    if (L.up) { Prog.toast(`🎉 Шат ахилаа: ${L.after.r.name}!`); try { Sfx.life(); } catch (e) {} }
    else if (L.down) Prog.toast(`Шат буурлаа: ${L.after.r.name}`);
    Rank.chip();
    if (typeof Account !== "undefined") Account.save(true);
  };
  const ss = Game.setState.bind(Game);
  Game.setState = function (s) { ss(s); if (s === "menu") Rank.chip(); };
}
// онлайн уралдаанд түрүүлбэл нэмэлт од
Rank.onlineWin = function () { this.pts = this.pts + 1; this.chip(); Prog.toast("🌐 Онлайн түрүү: ★ +1"); };

$("menuRank").onclick = () => Rank.open();
$("rankClose").onclick = () => $("rank").classList.remove("show");
Rank.chip();
setTimeout(() => Rank.chip(), 3000);   // бүртгэлээс ахиц ирсний дараа
