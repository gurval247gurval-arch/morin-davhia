// js/render.js — Canvas, камер, дүрс зурах туслах функцууд
"use strict";

// =====================================================================
// Canvas ба камер (Unity: orthographic size 5 → өндөр 10 нэгж)
// =====================================================================
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
let W = 0, H = 0, unit = 1, halfW = 8, dpr = 1, camX = 0, maxDpr = 2; // maxDpr: удаан төхөөрөмж дээр main.js 1 болгож бууруулна
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  unit = H / 10; halfW = W / unit / 2;
  // Нарийн (босоо) дэлгэц дээр тоглогчийг зүүн ирмэгт ойртуулна
  camX = halfW < 8 ? CFG.PlayerX - 1.6 + halfW : 0;
  const hint = document.getElementById("rotate");
  if (hint) hint.style.display = W < H ? "block" : "none";
}
// Босоо утсан дээр CSS тоглоомыг 90° эргүүлсэн эсэх (style.css-ийн media query-тэй ижил нөхцөл)
const forcedLandscape = () => matchMedia("(orientation: portrait) and (pointer: coarse)").matches;
window.addEventListener("resize", resize);
// iOS Safari эргүүлсний дараа хэмжээг хоцорч мэдээлдэг тул дахин тооцно
window.addEventListener("orientationchange", () => { resize(); setTimeout(resize, 250); setTimeout(resize, 700); });
if (window.visualViewport) visualViewport.addEventListener("resize", resize);
resize();
// Утсан дээр анх товшиход бүтэн дэлгэц болгож, хэвтээ байрлалд түгжинэ (Android Chrome, Samsung, Firefox).
// iPhone Safari энэ боломжийг дэмждэггүй тул тэнд өмнөх шигээ тоглоомыг 90° эргүүлж харуулна.
const LandLock = {
  busy: false,
  async go() {
    if (this.busy || !matchMedia("(pointer: coarse)").matches) return;
    const so = screen.orientation;
    if (!so || !so.lock || (so.type || "").startsWith("landscape")) return;
    this.busy = true;
    try {
      const el = document.documentElement, rf = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!document.fullscreenElement && rf) await rf.call(el, { navigationUI: "hide" });
      await so.lock("landscape");
    } catch (e) { /* дэмжихгүй эсвэл татгалзсан — CSS эргүүлэлт хэвээр */ }
    this.busy = false; setTimeout(resize, 300);
  },
};
for (const ev of ["pointerup", "touchend"]) window.addEventListener(ev, () => LandLock.go(), { capture: true, passive: true });
const sx = x => (x - camX + halfW) * unit;
const sy = y => (5 - y) * unit;

// Дөрвөлжин (төв, хэмжээ) — SpriteFactory.CreateShape-тай адил
function rect(cx, cy, w, h, color, alpha = 1) {
  ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.fillRect(sx(cx - w / 2), sy(cy + h / 2), w * unit, h * unit);
  ctx.globalAlpha = 1;
}
function ellipse(cx, cy, w, h, color, alpha = 1) {
  ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(sx(cx), sy(cy), w * unit / 2, h * unit / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}
const rgb = c => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
