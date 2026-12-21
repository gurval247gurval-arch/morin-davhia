// js/rank.js — Зэрэглэл (rank): наадмын хурдан морины цолоор нэрлэсэн шат.
// Зөвхөн «Зэрэглэлийн уралдаан»-аар (санамсаргүй тоглогчидтой онлайн) өөрчлөгдөнө: түрүүлбэл од нэмэгдэж, хожигдвол хасагдана.
"use strict";

// Шат бүр: нэр, өнгө, зэрэг (дивиз), нэг зэрэгт хэрэгтэй од, тухайн шатны зорилтот зай (м)
const RANKS = [
  { name: "Сумын хурдан",        col: "#9aa5b1", divs: 3, stars: 3, icon: "🐴" },
  { name: "Сумын айргийн тав",   col: "#5fae4a", divs: 3, stars: 3, icon: "🐎" },
  { name: "Аймгийн хурдан",      col: "#3a9bd5", divs: 4, stars: 4, icon: "🐎" },
  { name: "Аймгийн айргийн тав", col: "#8a5bd6", divs: 5, stars: 4, icon: "🏇" },
  { name: "Аймгийн тод магнай",  col: "#e0862a", divs: 5, stars: 5, icon: "🏇" },
  { name: "Улсын айргийн тав",   col: "#d2402f", divs: 5, stars: 5, icon: "🏆" },
  { name: "Улсын тод магнай",    col: "#e9b528", divs: 0, stars: 0, icon: "👑" },   // одоор тоологдоно
  { name: "Түмний эх",           col: "#5ad1e6", divs: 0, stars: 0, icon: "✨", from: 50 }, // Улсын тод магнай 50★-ээс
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
  // Од нэмэх/хасах. Хамгаалалт: эхний 2 шатанд од хасагдахгүй, шат бүрийн хамгийн доод зэргээс доош унахгүй
  change(d) {
    const before = this.info();
    if (d < 0 && before.tier < 2) d = 0;
    if (d < 0 && before.of && before.star === 0 && before.div === before.r.divs) d = 0;
    this.pts = this.pts + d;
    const after = this.info();
    this.last = { d, before, after, up: after.tier > before.tier, down: after.tier < before.tier };
    this.chip();
    if (typeof Account !== "undefined") Account.save(true);
    return this.last;
  },
  last: null,
  // Тоглолтын дүнгийн цонхонд өөрчлөлтийг харуулна
  show(L) {
    const el = $("overRank"), sign = L.d > 0 ? `★ +${L.d}` : L.d < 0 ? `★ −${-L.d}` : "★ ±0";
    const st = document.createElement("span"); st.dataset.noi18n = ""; st.textContent = ` ${this.starsText(L.after)} · ${sign}`;
    el.replaceChildren(this.emblem(L.after), document.createTextNode(" "), ...this.nameNodes(L.after), st);
    el.className = "rk-over" + (L.d > 0 ? " up" : L.d < 0 ? " down" : "");
    if (L.up) { Prog.toast(`🎉 Цол ахилаа: ${L.after.r.name}!`); try { Sfx.life(); } catch (e) {} }
    else if (L.down) Prog.toast(`Цол буурлаа: ${L.after.r.name}`);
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
    $("rankGoal").textContent = "Цол зөвхөн «Зэрэглэлийн уралдаан»-аар ахина: санамсаргүй 2–4 тоглогчтой уралдаж, 1-р байр ★ +1 (3–4 хүнтэй бол ★ +2), 2-р байр 4 хүнтэй бол ★ +1, сүүлийн байрууд ★ −1. Эхний хоёр цолд од хасагдахгүй.";
    box.innerHTML = "";
    RANKS.forEach((r, i) => {
      const row = document.createElement("div"); row.className = "rk-row" + (i === inf.tier ? " cur" : i < inf.tier ? " done" : "");
      const fake = { tier: i, r };
      const t = document.createElement("div"); t.className = "rk-name"; t.textContent = r.name;
      const s = document.createElement("div"); s.className = "rk-sub";
      s.textContent = i < 6 ? `${r.divs} зэрэг × ${r.stars} од` : i === 6 ? "Одоор өрсөлдөнө" : `Улсын тод магнай ${r.from}★-д хүрвэл`;
      const txt = document.createElement("div"); txt.append(t, s);
      row.append(this.emblem(fake), txt);
      box.append(row);
    });
    $("rank").classList.add("show");
    const cur = box.querySelector(".cur"); if (cur) cur.scrollIntoView({ block: "center" });
  },
};

// ---------- Цэстэй холбох ----------
{
  const ss = Game.setState.bind(Game);
  Game.setState = function (st) {
    ss(st);
    if (st === "menu") Rank.chip();
    if (st === "playing") { const el = $("overRank"); el.textContent = ""; el.className = "rk-over"; }
  };
}

$("menuRank").onclick = () => Rank.open();
$("rankClose").onclick = () => $("rank").classList.remove("show");
$("rankPlay").onclick = () => { $("rank").classList.remove("show"); Online.findRanked(); };
Rank.chip();
setTimeout(() => Rank.chip(), 3000);   // бүртгэлээс ахиц ирсний дараа
