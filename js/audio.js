// js/audio.js — Дуу (WebAudio-гаар үүсгэнэ, файл шаардлагагүй)
"use strict";

// =====================================================================
// Дуу (WebAudio-гаар үүсгэнэ, файл шаардлагагүй)
// =====================================================================
const Sfx = {
  ctx: null, muted: store.get("morin_muted", "0") === "1",
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
  },
  tone(f1, f2, dur, type = "square", vol = 0.06, delay = 0) {
    if (this.muted || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
  },
  jump() { this.tone(300, 620, 0.12); },
  jump2() { this.tone(450, 900, 0.12); },
  land() { this.tone(140, 70, 0.06, "triangle", 0.05); },
  coin() { this.tone(988, 988, 0.05, "square", 0.04); this.tone(1319, 1319, 0.12, "square", 0.04, 0.05); },
  hit() { this.tone(220, 50, 0.35, "sawtooth", 0.1); },
  near() { this.tone(700, 1400, 0.15, "triangle", 0.06); },
  combo(n) { this.tone(400 + n * 120, 800 + n * 160, 0.14, "triangle", 0.06); },
  life() { [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.1, "triangle", 0.06, i * 0.08)); },
  boost() { this.tone(200, 1200, 0.4, "sawtooth", 0.05); },
  over() { [392, 330, 262].forEach((f, i) => this.tone(f, f * 0.98, 0.18, "triangle", 0.07, i * 0.16)); }
};
