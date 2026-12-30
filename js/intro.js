// js/intro.js — Нээлтийн дэлгэц (анимейшн)
"use strict";

// =====================================================================
// Тоглоом нээгдэхэд: үүрийн гэгээтэй тал нутгаар морьтон давхиж, гарчиг
// үсэг үсгээрээ буун, зургууд ачаалагдах явц гарна. Бүх зураг ачаалагдмагц
// (эсвэл товшвол) морьтон баруун тийш давхин гарч, цэс зөөлөн гарч ирнэ.
// Ингэснээр тоглолт эхлэхэд хуучин кодын зураг гарахгүй.
// =====================================================================
const Intro = {
  el: $("intro"), t0: performance.now(), finished: false,
  MIN: 2600, MAX: 8000,
  MSGS: ["Морь эмээллэж байна…", "Хазаар зүүж байна…", "Тал нутаг дэлгэгдэж байна…", "Уяачид бэлтгэж байна…", "Барианд гарахад бэлэн үү?"],

  // Зургийн ачаалалтын явц (0–1)
  progress() {
    const parts = [FigSprite.ready || FigSprite.failed, AtlasSprite.ok, CitySprite.loaded[0], CitySprite.loaded[1], CitySprite.loaded[2], LandSprite.ok];
    for (const k in OBS_SPR) parts.push(!!ObSprite.ok[k]);
    return parts.filter(Boolean).length / parts.length;
  },

  init() {
    // Гарчгийн үсэг бүр тусдаа буух
    $("menu").classList.add("pre");   // цэсийг нуугаад, нээлтийн дараа дараалан гаргана
    const title = $("inTitle");
    [...(typeof I18N !== "undefined" ? I18N.t("МОРИН ДАВХИА") : "МОРИН ДАВХИА")].forEach((ch, i) => {
      const s = document.createElement("span"); s.textContent = ch === " " ? " " : ch; s.style.setProperty("--i", i); title.append(s);
    });
    // Өмнө нь энэ сессэд үзсэн бол богиносгоно
    try { if (sessionStorage.getItem("morin_intro")) this.MIN = 1300; sessionStorage.setItem("morin_intro", "1"); } catch (e) {}
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) this.MIN = 600;
    this.el.addEventListener("pointerdown", () => { if (performance.now() - this.t0 > 900) this.finish(); });
    let mi = 0;
    this.msgTimer = setInterval(() => { $("inMsg").textContent = this.MSGS[++mi % this.MSGS.length]; }, 1100);
    this.loop();
  },

  loop() {
    if (this.finished) return;
    const el = performance.now() - this.t0, p = this.progress();
    // явцын зурвас: хугацаа ба ачаалалтын аль багаар нь (хэт хурдан дүүрэхгүй)
    $("inBar").style.width = (Math.min(p, el / this.MIN) * 100).toFixed(1) + "%";
    if ((p >= 1 && el >= this.MIN) || el >= this.MAX) return this.finish();
    requestAnimationFrame(() => this.loop());
  },

  finish() {
    if (this.finished) return;
    // Утас босоо байвал («Утсаа эргүүлнэ үү» дэлгэц) нээлт, зохиогчийн эрхийг эргүүлсний дараа үзүүлнэ
    if (typeof TurnGate !== "undefined" && TurnGate.mq.matches) {
      if (!this.waitTurn) {
        this.waitTurn = () => { if (!TurnGate.mq.matches) { TurnGate.mq.removeEventListener("change", this.waitTurn); setTimeout(() => this.finish(), 500); } };
        TurnGate.mq.addEventListener("change", this.waitTurn);
      }
      return;
    }
    this.finished = true; clearInterval(this.msgTimer);
    $("inBar").style.width = "100%"; $("inMsg").textContent = "Бэлэн!";
    try { Sfx.ensure(); } catch (e) {}
    setTimeout(() => this.el.classList.add("out"), 250);
    // зохиогчийн эрхийн дэлгэц нээлтийн доор бэлэн болж, нээлт бүдгэрэхэд хөдөлгөөн нь эхэлнэ
    setTimeout(() => { try { this.credits(); } catch (e) { this.showMenu(); } }, 300);
    setTimeout(() => { this.el.style.display = "none"; }, 1150);
  },

  // Зохиогчийн эрхийн дэлгэц: 4 секунд (энэ сессэд үзсэн бол 2.5 с); 1 секундийн дараа товшиж алгасна
  credits() {
    const cr = $("credits"); let seen = false;
    // Хамгаалалт: дэлгэц олдохгүй (хуучин кэштэй хуудас) бол шууд цэс; юу ч болсон 9 секундэд цэс заавал гарна
    if (!cr) return this.showMenu();
    setTimeout(() => { if ($("menu").classList.contains("pre")) { cr.style.display = "none"; this.showMenu(); } }, 9000);
    try { seen = !!sessionStorage.getItem("morin_credits"); sessionStorage.setItem("morin_credits", "1"); } catch (e) {}
    const dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 2500 : seen ? 2500 : 4000, t0 = performance.now();
    let done = false;
    const end = () => {
      if (done) return; done = true;
      cr.classList.add("out");
      setTimeout(() => { cr.style.display = "none"; this.showMenu(); }, 650);
    };
    cr.classList.add("show");
    setTimeout(() => cr.classList.add("go"), 650);
    cr.addEventListener("pointerdown", () => { if (performance.now() - t0 > 1600) end(); });
    setTimeout(end, dur + 650);
  },

  showMenu() {
    if (this.menuShown) return; this.menuShown = true;
    const menu = $("menu"); menu.classList.add("enter"); menu.classList.remove("pre");
    setTimeout(() => menu.classList.remove("enter"), 1600);
  },
};
Intro.init();
