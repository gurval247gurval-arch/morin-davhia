// js/i18n.js — Хэл солих (орчуулга). Хамгийн түрүүнд ачаалагдана.
"use strict";

// =====================================================================
// Тоглоомын код монголоор бичигдсэн хэвээр; бичвэр ДЭЛГЭЦЭНД ГАРАХ үед орчуулагдана:
//   • HTML: текст зангилаа ба placeholder/title/aria-label (MutationObserver — шинээр нэмэгдсэн ч)
//   • Canvas: fillText / strokeText / measureText
// Тиймээс тоглоомын логик (асуулт шалгах, хадгалах г.м.) огт өөрчлөгдөхгүй.
//
// lang/<хэл>.js — I18N_DATA["<хэл>"]["монгол эх"] = "орчуулга"
//   {0}, {1} — тоо, нэр зэрэг хувьсагч (эх ба орчуулгад ижил дугаартай)
// Бичвэрийг шинэчлэх: node tools/i18n.js extract → шинэ мөрүүдийг орчуулаад → node tools/i18n.js build
// Орчуулга олдохгүй бол монголоор нь үлдээнэ.
// =====================================================================
const LANGS = [
  { id: "mn", name: "Монгол", html: "mn" },
  { id: "mvs", name: "ᠮᠣᠩᠭᠣᠯ ᠪᠢᠴᠢᠭ", html: "mn-Mong" },
  { id: "en", name: "English", html: "en" },
  { id: "ru", name: "Русский", html: "ru" },
  { id: "zh", name: "中文", html: "zh" },
  { id: "ko", name: "한국어", html: "ko" },
  { id: "ja", name: "日本語", html: "ja" },
];
// Орчуулга бэлэн болсон хэлнүүд (бусдыг сонгогчид харуулахгүй)
const LANGS_READY = ["mn", "en", "ru", "zh", "ko", "ja"];
const I18N = {
  lang: (() => { try { return localStorage.getItem("morin_lang") || "mn"; } catch (e) { return "mn"; } })(),
  exact: new Map(), pats: [], cache: new Map(), ready: false,
  CYR: /[А-Яа-яЁёӨөҮү]/,

  get on() { return this.lang !== "mn" && this.ready; },

  // Тухайн хэлний толь бичгийг бэлтгэнэ
  build() {
    this.exact.clear(); this.pats = []; this.cache.clear();
    const data = window.I18N_DATA && window.I18N_DATA[this.lang];
    if (!data) { this.ready = false; return; }
    const add = (mn, tr) => {
      if (/\{\w+\}/.test(mn)) {
        const seen = new Set();
        const re = "^" + mn.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\w+)\}/g, (_, k) => seen.has(k) ? `\\k<g_${k}>` : (seen.add(k), `(?<g_${k}>[\\s\\S]+?)`)) + "$";
        try { this.pats.push({ re: new RegExp(re), tr, lit: mn.replace(/\{\w+\}/g, "").length }); } catch (e) {}
      } else this.exact.set(mn, tr);
    };
    const alt = [];
    for (const mn in data) {
      const tr = data[mn]; if (tr == null) continue;   // "" — хэсэг бичвэрийг хоосон болгох (дүрмийн нөхцөл)
      add(mn, tr);
      const [, c] = this.strip(mn);                     // эможигүй хувилбар ("🎯 Өдрийн сорилт {0}/3" → "Өдрийн сорилт {0}/3")
      if (c && c !== mn && this.CYR.test(c)) alt.push([c, this.strip(tr)[1]]);
    }
    for (const [c, t] of alt) if (!this.exact.has(c) && !(c in data)) add(c, t);
    this.pats.sort((a, b) => b.lit - a.lit);   // илүү урт тогтмол хэсэгтэйг түрүүлж
    this.ready = true;
  },

  // Нэг мөрийг орчуулна (кэштэй)
  t(s) {
    if (!this.on || typeof s !== "string" || !this.CYR.test(s)) return s;
    const c = this.cache.get(s); if (c !== undefined) return c;
    const r = this.tr(s);
    if (this.cache.size > 4000) this.cache.clear();
    this.cache.set(s, r); return r;
  },
  // урд, хойд талын эможи, тэмдгийг (🎯, ⓘ, 🐴 …) салгана
  SYM: /^([^\p{L}\p{N}«"(+\-−–—#[{]*)([\s\S]*?)([^\p{L}\p{N}»")!?.…%\]}]*)$/u,
  strip(s) { const m = this.SYM.exec(s); return m ? [m[1], m[2], m[3]] : ["", s, ""]; },
  // толь бичгээс (яг таарах, дараа нь загвараар)
  match(core, depth) {
    const r = this.exact.get(core); if (r !== undefined) return r;
    for (const p of this.pats) {
      const m = p.re.exec(core); if (!m) continue;
      return p.tr.replace(/\{(\w+)\}/g, (_, n) => { const g = m.groups["g_" + n]; if (g === undefined) return "{" + n + "}"; return depth < 3 && this.CYR.test(g) ? this.tr(g, depth + 1) : g; });
    }
    return undefined;
  },
  tr(s, depth = 0) {
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], core = s.trim().replace(/\s+/g, " ");
    if (!core) return s;
    let r = this.match(core, depth);
    if (r === undefined) { const [a, c, z] = this.strip(core); if (c && c !== core) { const t = this.match(c, depth); if (t !== undefined) r = a + t + z; } }
    // олдсонгүй: « · », мөр шилжилт, «: » зэргээр хуваагаад хэсэг бүрийг
    if (r === undefined && depth < 3) {
      const parts = core.split(/( · | — | – |\n|: |; |\. (?=[А-ЯЁӨҮ])| \/ |, )/);
      if (parts.length > 1) { const tp = parts.map((p, i) => i % 2 ? p : this.tr(p, depth + 1)); const j = tp.join(""); if (j !== core) r = j; }
    }
    return r === undefined ? s : lead + r + trail;
  },

  // ---------- HTML ----------
  ATTRS: ["placeholder", "title", "aria-label", "alt"],
  node(n, all = false) {   // all: хэл солиход бүгдийг дахин орчуулна
    if (n.nodeType === 3) {
      const p = n.parentNode; if (!p || p.nodeName === "SCRIPT" || p.nodeName === "STYLE") return;
      const cur = n.data;
      if (n.__tr !== undefined && cur === n.__tr) { if (!all) return; }      // өөрсдөө орчуулсан: эх (__mn) хэвээр
      else if (this.CYR.test(cur) || n.__mn !== undefined) n.__mn = cur;    // код шинэ бичвэр тавьсан
      if (n.__mn === undefined) return;
      const t = this.on ? this.t(n.__mn) : n.__mn;
      n.__tr = t; if (cur !== t) n.data = t;
    } else if (n.nodeType === 1) {
      if (n.nodeName === "SCRIPT" || n.nodeName === "STYLE" || n.hasAttribute && n.hasAttribute("data-noi18n")) return;
      for (const a of this.ATTRS) if (n.hasAttribute(a)) {
        const k = "__mn_" + a, cur = n.getAttribute(a);
        if (n["__tr_" + a] !== undefined && cur === n["__tr_" + a]) { if (!all) continue; }
        else if (this.CYR.test(cur) || n[k] !== undefined) n[k] = cur;
        if (n[k] === undefined) continue;
        const t = this.on ? this.t(n[k]) : n[k]; n["__tr_" + a] = t; if (cur !== t) n.setAttribute(a, t);
      }
      for (let c = n.firstChild; c; c = c.nextSibling) this.node(c, all);
    }
  },
  observe() {
    if (this.obs || typeof MutationObserver === "undefined") return;
    this.obs = new MutationObserver(list => {
      for (const m of list) {
        if (m.type === "characterData") this.node(m.target);
        else if (m.type === "attributes") this.node(m.target);
        else for (const n of m.addedNodes) this.node(n);
      }
    });
    this.obs.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: this.ATTRS });
  },

  // ---------- Canvas ----------
  patchCanvas() {
    const P = CanvasRenderingContext2D.prototype, self = this, MONG = /[᠀-᢯]/;
    for (const fn of ["fillText", "strokeText", "measureText"]) {
      const orig = P[fn];
      P[fn] = function (s, ...rest) {
        if (!self.on || typeof s !== "string") return orig.call(this, s, ...rest);
        const t = self.t(s);
        if (self.lang === "mvs" && MONG.test(t) && !/Mongolian/.test(this.font)) {   // монгол бичгийн фонт
          const f = this.font; this.font = f.replace(/((?:[\w-]+|"[^"]+")(?:\s*,\s*(?:[\w-]+|"[^"]+"))*)\s*$/, `"Noto Sans Mongolian", "Mongolian Baiti", $1`);
          const r = orig.call(this, t, ...rest); this.font = f; return r;
        }
        return orig.call(this, t, ...rest);
      };
    }
  },

  // ---------- Хэл сонгох ----------
  loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  },
  async set(lang, save = true) {
    if (!LANGS_READY.includes(lang)) lang = "mn";
    this.lang = lang; if (save) try { localStorage.setItem("morin_lang", lang); } catch (e) {}
    const L = LANGS.find(l => l.id === lang);
    document.documentElement.lang = L.html; document.documentElement.dataset.lang = lang;
    if (lang !== "mn") {
      try {
        const v = typeof APP_VERSION !== "undefined" ? APP_VERSION : "";
        if (!(window.I18N_DATA && window.I18N_DATA[lang])) await this.loadScript(`lang/${lang}.js?v=` + v);
      } catch (e) { console.warn("Орчуулга ачаалж чадсангүй:", lang); }
      if (lang === "mvs" && !document.getElementById("fontMong")) {
        const l = document.createElement("link"); l.id = "fontMong"; l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Mongolian&display=swap"; document.head.appendChild(l);
      }
    }
    this.build(); if (lang === "mn") this.ready = false;
    if (document.body) this.node(document.body, true);
    if (document.title) { if (this.__title === undefined) this.__title = document.title; document.title = this.on ? this.t(this.__title) : this.__title; }
    window.dispatchEvent(new Event("langchange"));
  },
  init() {
    this.patchCanvas();
    // Сонгосон хэлний толь бичгийг бусад скриптээс ӨМНӨ ачаална (интро, цэс эхнээсээ орчуулагдана)
    if (this.lang !== "mn" && document.readyState === "loading" && LANGS_READY.includes(this.lang)) {
      const v = ((document.currentScript && document.currentScript.src || "").match(/[?&]v=([^&]+)/) || [])[1] || "";
      document.write(`<script src="lang/${this.lang}.js?v=${v}"><\/script>`);   // ачаалагдмагц I18N.build() дуудна
    }
    const go = () => { this.observe(); this.set(this.lang, false); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  },
};
I18N.init();
