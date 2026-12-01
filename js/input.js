// js/input.js — Удирдлага: товших, чирэх, гар
"use strict";

// =====================================================================
// InputReader — товших = үсрэх, доош чирэх = бөхийх
// =====================================================================
const Input = {
  jumpPressed: false, duckHeld: false, pausePressed: false, actionTime: 0,
  _keyDuck: false, _swipeDuck: false, _queuedJump: null, _queuedPause: false,
  ptr: { tracking: false, startY: 0, pressTime: 0, swiped: false },
  tick(now) {
    this.jumpPressed = false; this.pausePressed = false;
    if (this._queuedJump !== null) { this.jumpPressed = true; this.actionTime = this._queuedJump; this._queuedJump = null; }
    if (this._queuedPause) { this.pausePressed = true; this._queuedPause = false; }
    const duck = this._keyDuck || this._swipeDuck;
    if (duck && !this.duckHeld) this.actionTime = now;
    this.duckHeld = duck;
  }
};
window.addEventListener("keydown", e => {
  Sfx.ensure();
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) { if (!e.repeat) Input._queuedJump = Game.runTime; e.preventDefault(); }
  if (["ArrowDown", "KeyS"].includes(e.code)) { Input._keyDuck = true; e.preventDefault(); }
  if (["Escape", "KeyP"].includes(e.code)) Input._queuedPause = true;
});
window.addEventListener("keyup", e => { if (["ArrowDown", "KeyS"].includes(e.code)) Input._keyDuck = false; });
canvas.addEventListener("pointerdown", e => {
  Sfx.ensure();
  const p = Input.ptr; p.tracking = true; p.startY = e.clientY; p.startX = e.clientX; p.pressTime = Game.runTime; p.swiped = false;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
});
canvas.addEventListener("pointermove", e => {
  const p = Input.ptr; if (!p.tracking) return;
  if (!p.swiped && (forcedLandscape() ? p.startX - e.clientX : e.clientY - p.startY) > H * 0.06) { p.swiped = true; Input._swipeDuck = true; }
});
function pointerEnd() {
  const p = Input.ptr; if (!p.tracking) return;
  if (!p.swiped) Input._queuedJump = p.pressTime;
  p.tracking = false; Input._swipeDuck = false;
}
canvas.addEventListener("pointerup", pointerEnd);
canvas.addEventListener("pointercancel", () => { Input.ptr.tracking = false; Input._swipeDuck = false; });
