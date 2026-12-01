// js/storage.js — Браузерийн localStorage-д аюулгүй хадгалах туслах
"use strict";

// =====================================================================
// Хадгалалт (localStorage, алдаа гарвал санах ойд)
// =====================================================================
const store = {
  mem: {},
  get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return k in this.mem ? this.mem[k] : def; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { this.mem[k] = String(v); } }
};
