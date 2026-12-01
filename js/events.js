// js/events.js — Observer загвар: модулиуд үйл явдлаар холбогдоно
"use strict";

// =====================================================================
// GameEvents — Observer
// =====================================================================
const Events = {
  handlers: {},
  on(name, fn) { (this.handlers[name] = this.handlers[name] || []).push(fn); },
  emit(name, ...args) { (this.handlers[name] || []).forEach(fn => fn(...args)); }
};
