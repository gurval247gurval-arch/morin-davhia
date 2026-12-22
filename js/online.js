// js/online.js — Онлайн уралдаан: өрөөний кодоор 2–4 тоглогч нэг замд зэрэг уралдана
"use strict";

// =====================================================================
// Ажиллах зарчим
//  • Өрөө: Firestore rooms/{КОД} (эзэн, seed, газар, төлөв) + rooms/{КОД}/p/{uid} (тоглогч бүрийн явц)
//  • Бүх тоглогчид ижил seed-ээр саад үүсгэдэг тул нэг ижил зам гарна
//  • Хүндрэл бүгдэд ижил (тогтмол өсөлт), гэнэтийн үйл явдал, эрх, мэдлэгийн бонус унтарна — шударга уралдаан
//  • Тоглогч бүр өөрийн зай, амийг 0.4 секунд тутам илгээнэ; бусдынх хагас тунгалаг морь болж харагдана
//  • Онлайн тоглолт судалгааны логт (runs) орохгүй, асуулга гарахгүй
// =====================================================================
const OL_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const OL_COLORS = ["#ffd35c", "#7fd6ff", "#ff9e8a", "#b8f08a"];
const OL_MAX = 4;
const OL_RANK_MAPS = ["summer", "autumn", "winter", "spring", "gobi", "ub"];   // зэрэглэлийн уралдаанд санамсаргүй газар

// seed-тэй санамсаргүй тоо (mulberry32)
function olRng(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const Online = {
  phase: "none",          // none | lobby | count | race | after
  code: null, room: null, players: {}, me: null, unsubs: [],
  mapId: null, racing: false, sendAcc: 0, lastSent: null, round: 0, cdTimer: null,
  // Санамсаргүй тоглогчидтой өрөө (зэрэглэлтэй эсвэл зэрэглэлгүй): автоматаар эхэлнэ, код харуулахгүй
  get auto() { return !!(this.room && (this.room.ranked || this.room.casual)); },
  get ok() { return Account.backend === "firebase" && FirebaseBackend.fs && FirebaseBackend.uid; },
  get isHost() { return this.room && this.room.host === this.me; },
  get F() { return FirebaseBackend.F; },
  ref(path) { return this.F.doc(FirebaseBackend.fs, path); },
  name() {
    const n = Account.profile && Account.profile.nickname;
    return (n && String(n).slice(0, 16)) || "Зочин " + String(this.me || "").slice(0, 4).toUpperCase();
  },
  msg(t, bad) { const m = $("olMsg"); m.textContent = t || ""; m.style.color = bad ? "#ff9e8a" : ""; },

  // ---------- цонх ----------
  open(codeFromLink) {
    $("online").classList.add("show");
    this.msg("");
    if (!this.ok) { this.view(); this.msg("Онлайн уралдаанд интернэт холболт хэрэгтэй. Холбогдсоны дараа дахин оролдоно уу.", true); return; }
    if (codeFromLink && this.phase === "none") { $("olCode").value = codeFromLink; this.join(); }
    this.view();
  },
  close() { $("online").classList.remove("show"); this.friends(false); },
  // Горим сонгох ↔ найзуудтайгаа тоглох
  friends(on) {
    $("olModes").style.display = on ? "none" : "";
    $("olFriends").style.display = on ? "" : "none";
    $("olSub").textContent = on ? "Найзуудтайгаа нэг замд зэрэг уралдаарай (2–4 хүн)" : "Тоглох горимоо сонгоорой";
    if (on) setTimeout(() => $("olCode").focus({ preventScroll: true }), 50);
  },
  view() {
    const inRoom = this.phase !== "none";
    $("olStart").style.display = inRoom ? "none" : "";
    $("olLobby").style.display = inRoom ? "" : "none";
    if (!inRoom) {
      if (typeof Rank !== "undefined") {   // нэр, зэрэг тусдаа — орчуулга нэрийг таньдаг
        const inf = Rank.info(), lb = document.createElement("span"), nmEl = document.createElement("span");
        lb.textContent = "Таны цол:"; nmEl.textContent = inf.r.name;
        $("olMyRank").replaceChildren(lb, " ", nmEl, inf.roman ? " " + inf.roman : "");
      }
      $("olSub").style.display = "";
      return;
    }
    $("olSub").style.display = "none";
    $("olRoom").textContent = this.code;
    const rk = this.auto;
    $("olRoom").style.display = rk ? "none" : ""; $("olRoom").previousElementSibling.style.display = rk ? "none" : "";
    $("olShare").style.display = rk ? "none" : "";
    $("olRankHead").style.display = rk ? "" : "none";
    $("olRankHead").textContent = this.room && this.room.ranked ? "🏅 Зэрэглэлийн уралдаан" : "🎲 Зэрэглэлгүй уралдаан";
    const m = MAPS.find(x => x.id === (this.room && this.room.map)) || MAPS[0];
    $("olMap").textContent = "Газар: " + m.name;
    const list = this.list();
    $("olPlayers").innerHTML = "";
    list.forEach((p, i) => {
      const row = document.createElement("div"); row.className = "ol-p";
      const dot = document.createElement("span"); dot.className = "ol-dot"; dot.style.background = OL_COLORS[p.ci % OL_COLORS.length];
      const nm = document.createElement("span"); nm.textContent = p.name + (p.id === this.room.host ? " 👑" : "") + (p.id === this.me ? " (та)" : "");
      row.append(dot, nm); $("olPlayers").append(row);
    });
    $("olLobby").querySelector(".mrow").style.display = this.phase === "count" ? "none" : "";
    const go = $("olGo");
    go.style.display = this.isHost && !rk ? "" : "none";
    go.disabled = list.length < 2 || this.phase !== "lobby";
    if (rk) {
      const left = this.autoAt ? Math.max(0, Math.ceil((this.autoAt - Date.now()) / 1000)) : 0;
      $("olWait").textContent = this.phase !== "lobby" ? "" : list.length < 2 ? `Өрсөлдөгч хайж байна… (${list.length}/${OL_MAX})` : `${list.length}/${OL_MAX} тоглогч · ${left} секундын дараа эхэлнэ`;
      return;
    }
    $("olWait").textContent = this.phase === "lobby" ? (this.isHost ? (list.length < 2 ? "Найзаа хүлээж байна… Кодоо хуваалцаарай." : "Бүгд бэлэн бол «Эхлүүлэх» дарна уу.") : "Эзэн уралдааныг эхлүүлэхийг хүлээж байна…") : "";
  },
  list() {
    return Object.entries(this.players).filter(([, p]) => !p.left).map(([id, p]) => ({ id, ...p }))
      .sort((a, b) => (a.ci || 0) - (b.ci || 0));
  },

  // ---------- өрөө үүсгэх / нэгдэх ----------
  async create(mode) {   // mode: undefined — найзууд, "ranked" — зэрэглэлтэй, "casual" — зэрэглэлгүй санамсаргүй
    if (!this.ok) return;
    this.me = FirebaseBackend.uid; this.msg("Өрөө үүсгэж байна…");
    try {
      for (let k = 0; k < 6; k++) {
        let code = ""; for (let i = 0; i < 4; i++) code += OL_ABC[(Math.random() * OL_ABC.length) | 0];
        const r = this.ref("rooms/" + code);
        if ((await this.F.getDoc(r)).exists()) continue;
        const room = { host: this.me, seed: (Math.random() * 2 ** 31) | 0, map: Shop.mapId, status: "lobby", round: 0, created: this.F.serverTimestamp() };
        if (mode) {
          if (mode === "ranked") room.ranked = true; else room.casual = true;
          room.pub = "open"; room.t = Date.now(); room.map = OL_RANK_MAPS[(Math.random() * OL_RANK_MAPS.length) | 0];
        }
        await this.F.setDoc(r, room);
        await this.enter(code, 0);
        this.msg(""); return;
      }
      this.msg("Өрөө үүсгэж чадсангүй. Дахин оролдоно уу.", true);
    } catch (e) { console.warn(e); this.msg("Өрөө үүсгэж чадсангүй. Интернэт холболтоо шалгана уу.", true); }
  },
  async join(codeArg, quiet) {
    if (!this.ok) return false;
    const code = codeArg || $("olCode").value.trim().toUpperCase();
    const say = (t, bad) => { if (!quiet) this.msg(t, bad); };
    if (!/^[A-Z0-9]{4}$/.test(code)) { say("4 тэмдэгттэй кодоо оруулна уу.", true); return false; }
    this.me = FirebaseBackend.uid; say("Нэгдэж байна…");
    try {
      const s = await this.F.getDoc(this.ref("rooms/" + code));
      if (!s.exists()) { say("Ийм кодтой өрөө олдсонгүй.", true); return false; }
      const room = s.data();
      if (room.status === "closed") { say("Энэ өрөө хаагдсан байна.", true); return false; }
      if (room.status !== "lobby") { say("Уралдаан аль хэдийн эхэлсэн байна. Дууссаны дараа дахин оролдоно уу.", true); return false; }
      const ps = await this.F.getDocs(this.F.collection(FirebaseBackend.fs, "rooms/" + code + "/p"));
      const used = []; let n = 0;
      ps.forEach(d => { const p = d.data(); if (!p.left && d.id !== this.me) { n++; used.push(p.ci); } });
      if (n >= OL_MAX) { say("Өрөө дүүрсэн байна (дээд тал нь 4 хүн).", true); return false; }
      let ci = 0; while (used.includes(ci)) ci++;
      await this.enter(code, ci);
      say(""); return true;
    } catch (e) { console.warn(e); say("Нэгдэж чадсангүй. Интернэт холболтоо шалгана уу.", true); return false; }
  },
  // Санамсаргүй тоглогчидтой уралдаан: нээлттэй өрөө хайж нэгдэнэ, олдохгүй бол шинээр үүсгэж хүлээнэ
  findRanked() { return this.findMatch("ranked"); },
  async findMatch(mode) {
    const ranked = mode === "ranked";
    if (!this.ok) { this.open(); return; }
    if (this.phase !== "none") await this.leave();
    $("online").classList.add("show");
    this.me = FirebaseBackend.uid; this.msg("Өрсөлдөгч хайж байна…");
    try {
      const F = this.F, snap = await F.getDocs(F.query(F.collection(FirebaseBackend.fs, "rooms"), F.where("pub", "==", "open"), F.limit(10)));
      const now = Date.now(), cand = [];
      snap.forEach(d => { const r = d.data(); if ((ranked ? r.ranked : r.casual && !r.ranked) && r.pub === "open" && r.status === "lobby" && now - (r.t || 0) < 90000 && r.host !== this.me) cand.push(d.id); });
      for (const code of cand) if (await this.join(code, true)) { this.msg(""); return; }
      await this.create(ranked ? "ranked" : "casual");
      this.msg("");
    } catch (e) { console.warn(e); this.msg("Өрсөлдөгч хайж чадсангүй. Интернэт холболтоо шалгана уу.", true); }
  },
  // Зэрэглэлийн өрөөний эзэн: 4 хүн бол шууд, 2+ хүн бол 12 секундын дараа автоматаар эхлүүлнэ
  autoStart() {
    if (!this.auto || !this.isHost || this.phase !== "lobby") return;
    const n = this.list().length;
    if (n >= OL_MAX) { clearTimeout(this.autoT); this.autoT = null; this.start(); return; }
    if (n >= 2 && !this.autoT) {
      this.autoAt = Date.now() + 12000;
      this.autoT = setTimeout(() => { this.autoT = null; if (this.phase === "lobby" && this.list().length >= 2) this.start(); }, 12000);
      this.F.updateDoc(this.ref("rooms/" + this.code), { startIn: this.autoAt }).catch(() => {});
    }
    if (n < 2 && this.autoT) { clearTimeout(this.autoT); this.autoT = null; this.autoAt = 0; }
  },
  async enter(code, ci) {
    this.code = code; this.phase = "lobby"; this.players = {}; this.room = null;
    await this.F.setDoc(this.ref(`rooms/${code}/p/${this.me}`), this.fresh(ci));
    this.myCi = ci;
    this.unsubs.push(this.F.onSnapshot(this.ref("rooms/" + code), s => this.onRoom(s.exists() ? s.data() : null)));
    this.unsubs.push(this.F.onSnapshot(this.F.collection(FirebaseBackend.fs, `rooms/${code}/p`), q => {
      const now = performance.now();
      q.forEach(d => {
        const p = d.data(), o = this.players[d.id];
        if (o && o.round === p.round && p.d >= o.d && now > o.rx) { p.v = Math.min(25, Math.max(0, (p.d - o.d) / ((now - o.rx) / 1000))); } else p.v = o ? o.v || 0 : 0;
        p.rx = now; this.players[d.id] = p;
      });
      q.docChanges().forEach(ch => { if (ch.type === "removed") delete this.players[ch.doc.id]; });
      this.view(); this.overList(); this.autoStart();
    }));
    try { history.replaceState(null, "", location.pathname + "?room=" + code); } catch (e) {}
    this.view();
  },
  fresh(ci) {
    return { name: this.name(), horse: Shop.horseId, rider: Shop.riderId, ci, d: 0, lives: CFG.StartLives, fin: false, left: false, round: this.room ? this.room.round || 0 : 0, at: this.F.serverTimestamp() };
  },
  onRoom(room) {
    if (!room || room.status === "closed") {
      const wasRace = this.phase === "race";
      this.cleanup();
      if (!wasRace) { this.view(); this.msg("Өрөөний эзэн гарсан тул өрөө хаагдлаа.", true); }
      return;
    }
    const prev = this.room; this.room = room;
    if ((room.ranked || room.casual) && !this.isHost) this.autoAt = room.startIn || 0;
    if (prev && room.round !== prev.round && room.status === "lobby") {
      // эзэн шинэ уралдаан эхлүүлэх гэж байна — өөрийн мөрийг шинэчилнэ
      this.F.setDoc(this.ref(`rooms/${this.code}/p/${this.me}`), this.fresh(this.myCi)).catch(() => {});
      if (this.phase === "after") { this.phase = "lobby"; }
    }
    if (room.status === "running" && this.phase === "lobby") this.countdown();
    this.view();
  },

  // ---------- уралдаан ----------
  async start() {
    if (!this.isHost || this.list().length < 2) return;
    $("olGo").disabled = true;
    const up = { status: "running", seed: (Math.random() * 2 ** 31) | 0, map: this.auto ? this.room.map : Shop.mapId, startAt: this.F.serverTimestamp() };
    if (this.auto) up.pub = "closed";
    try { await this.F.updateDoc(this.ref("rooms/" + this.code), up); }
    catch (e) { console.warn(e); this.msg("Эхлүүлж чадсангүй.", true); $("olGo").disabled = false; }
  },
  countdown() {
    this.phase = "count"; let n = 3;
    $("online").classList.add("show"); this.view();
    const c = $("olCount"); c.textContent = n; Sfx.ensure();
    clearInterval(this.cdTimer);
    this.cdTimer = setInterval(() => {
      n--; if (n > 0) { c.textContent = n; return; }
      clearInterval(this.cdTimer); c.textContent = ""; this.race();
    }, 1000);
  },
  race() {
    this.phase = "race"; this.round = this.room.round || 0;
    this.mapId = this.room.map; this.racing = true; this.sendAcc = 0; this.lastSent = null;
    SpawnRand.fn = olRng(this.room.seed);
    this.close(); $("menu").classList.remove("show");
    const rm = Race.mode; Race.mode = "normal";
    Game.startRun(false);
    Race.mode = rm;
    Logger.current = null;                 // судалгааны логт оруулахгүй
    Ghost.src = null;                      // сүүдэр морийг нуух
    Env.banner = "🌐 Онлайн уралдаан! Хамгийн хол давхисан нь түрүүлнэ"; Env.bannerUntil = performance.now() / 1000 + 2.5;
  },
  push(final) {
    if (!this.code) return;
    const d = Math.round(Score.distance), lives = Math.max(0, Player.lives);
    if (!final && this.lastSent && this.lastSent.d === d && this.lastSent.lives === lives) return;
    this.lastSent = { d, lives };
    const data = { d, lives, at: this.F.serverTimestamp() };
    if (final) data.fin = true;
    this.F.updateDoc(this.ref(`rooms/${this.code}/p/${this.me}`), data).catch(() => {});
  },
  tick(dt) {
    if (!this.racing || Game.state !== "playing") return;
    this.sendAcc += dt;
    if (this.sendAcc >= 0.4) { this.sendAcc = 0; this.push(false); }
  },
  endRace() {
    if (!this.racing) return;
    this.racing = false; SpawnRand.fn = Math.random;
    this.push(true);
    this.phase = "after";
  },
  // бусдын одоогийн тооцоолсон зай
  est(p) {
    if (p.fin) return p.d;
    const age = Math.min(1.5, (performance.now() - p.rx) / 1000);
    return p.d + (p.v || 0) * age;
  },
  others() { return this.list().filter(p => p.id !== this.me && (p.round || 0) === this.round); },
  standings() {
    const me = { id: this.me, name: this.name(), ci: this.myCi, d: Score.distance, fin: !this.racing, mine: true };
    const all = this.others().map(p => ({ ...p, d: this.est(p), stale: !p.fin && performance.now() - p.rx > 12000 })).concat([me]);
    return all.sort((a, b) => b.d - a.d);
  },
  draw(t) {
    if (!this.racing || (Game.state !== "playing" && Game.state !== "paused")) return;
    for (const p of this.others()) {
      const d = this.est(p), col = OL_COLORS[(p.ci || 0) % OL_COLORS.length];
      let x = CFG.PlayerX + (d - Score.distance) * 0.35, off = 0;
      if (x > camX + halfW - 1.2) { off = 1; x = camX + halfW - 1.2; }
      if (x < camX - halfW + 1.2) { off = -1; x = camX - halfW + 1.2; }
      const by = CFG.GroundY;
      if (!off) {
        const horse = HORSES.find(h => h.id === p.horse) || HORSES[1], rider = RIDERS.find(r => r.id === p.rider) || RIDERS[0];
        ctx.save(); ctx.globalAlpha = p.fin ? 0.3 : 0.6; ctx.translate(sx(x), sy(by)); ctx.scale(unit, -unit);
        try { drawFigure(ctx, horse, rider, p.fin ? 2.2 : t * 22 + 1.3 + (p.ci || 0), t, { wind: 0.8, lean: 0 }); } catch (e) {}
        ctx.restore();
      }
      const diff = Math.round(d - Score.distance);
      const label = (off > 0 ? "▶ " : off < 0 ? "◀ " : "") + p.name + (off ? ` ${diff > 0 ? "+" : ""}${diff} м` : "") + (p.fin ? " 🏁" : "");
      ctx.font = `800 ${Math.round(unit * 0.28)}px system-ui, sans-serif`; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillText(label, sx(x) + 1, sy(by + (off ? 1.2 : 3.0)) + 1);
      ctx.fillStyle = col; ctx.fillText(label, sx(x), sy(by + (off ? 1.2 : 3.0)));
    }
    // өөрийн нэр
    ctx.font = `800 ${Math.round(unit * 0.28)}px system-ui, sans-serif`; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillText(this.name(), sx(CFG.PlayerX) + 1, sy(CFG.GroundY + Player.y + 3.05) + 1);
    ctx.fillStyle = OL_COLORS[(this.myCi || 0) % OL_COLORS.length]; ctx.fillText(this.name(), sx(CFG.PlayerX), sy(CFG.GroundY + Player.y + 3.05));
  },
  hud() {
    if (!this.racing) return;
    const st = this.standings(), i = st.findIndex(p => p.mine);
    Hud.left(`🌐 Байр: ${i + 1}/${st.length}`, i === 0 ? "#ffd35c" : "#c9dcff");
  },
  // тоглолтын дүнгийн цонхон дахь байрын жагсаалт
  overList() {
    const box = $("overOnline");
    if (!box) return;
    if (this.phase !== "after") { box.style.display = "none"; return; }
    box.style.display = "";
    const st = this.standings(), done = st.every(p => p.fin || p.stale);
    const medal = ["🥇", "🥈", "🥉", "4."];
    const head = document.createElement("div"); head.className = "ol-head";
    head.textContent = done ? "🏁 Уралдааны дүн" : "🏁 Бусад давхиж байна…";
    const rows = st.map((p, i) => {
      const r = document.createElement("div"); r.className = "ol-p" + (p.mine ? " mine" : "");
      const dot = document.createElement("span"); dot.className = "ol-dot"; dot.style.background = OL_COLORS[(p.ci || 0) % OL_COLORS.length];
      const t = document.createElement("span");
      t.textContent = `${medal[i] || i + 1 + "."} ${p.name}${p.mine ? " (та)" : ""} — ${Math.round(p.d)} м` + (p.fin || p.stale ? "" : " · давхиж байна");
      r.append(dot, t); return r;
    });
    box.replaceChildren(head, ...rows);
    const btn = document.createElement("button"); btn.className = "small";
    const rk = this.auto, ranked = !!(this.room && this.room.ranked);
    btn.textContent = rk ? (ranked ? "🏅 Дахин хайх" : "🎲 Дахин хайх") : this.isHost ? "🔁 Дахин уралдах" : "🌐 Өрөө рүү буцах";
    btn.disabled = !rk && this.isHost && !done;
    btn.onclick = () => rk ? (Game.setState("menu"), this.findMatch(ranked ? "ranked" : "casual")) : this.again();
    box.append(btn);
    if (done && !this.resultShown) {
      this.resultShown = true;
      const me = st.findIndex(p => p.mine);
      if (me === 0 && st.length > 1 && typeof Legend !== "undefined") Legend.add("onlineWins");
      if (ranked && typeof Rank !== "undefined") {
        const n = st.length, d = n <= 2 ? (me === 0 ? 1 : -1) : n === 3 ? [1, 0, -1][me] : [2, 1, -1, -1][me];
        Rank.show(Rank.change(d));
      }
      $("overRace").textContent = me === 0 ? "🥇 Та онлайн уралдаанд түрүүллээ!" : `Та ${me + 1}-р байр эзэллээ`;
    }
  },
  async again() {
    this.resultShown = false;
    if (this.isHost) {
      try { await this.F.updateDoc(this.ref("rooms/" + this.code), { status: "lobby", round: (this.room.round || 0) + 1 }); } catch (e) {}
    }
    this.phase = "lobby";
    Game.setState("menu"); this.open();
  },
  async leave() {
    const code = this.code, host = this.isHost;
    if (code) {
      try {
        if (host) await this.F.updateDoc(this.ref("rooms/" + code), { status: "closed", pub: "closed" });
        await this.F.updateDoc(this.ref(`rooms/${code}/p/${this.me}`), { left: true });
      } catch (e) {}
    }
    this.cleanup(); this.view();
  },
  cleanup() {
    this.unsubs.forEach(u => { try { u(); } catch (e) {} }); this.unsubs = [];
    clearInterval(this.cdTimer); clearTimeout(this.autoT); this.autoT = null; this.autoAt = 0;
    this.phase = "none"; this.code = null; this.room = null; this.players = {}; this.mapId = null;
    this.racing = false; SpawnRand.fn = Math.random; this.resultShown = false;
    $("olCount").textContent = "";
    try { if (location.search.includes("room=")) history.replaceState(null, "", location.pathname); } catch (e) {}
  },
  async share() {
    const url = location.href.split("?")[0].split("#")[0] + "?room=" + this.code;
    const msg = `«Морин давхиа» онлайн уралдаанд нэгдээрэй! Өрөөний код: ${this.code} — ${url}`;
    try { if (navigator.share) { await navigator.share({ title: "Морин давхиа", text: msg }); return; } } catch (e) {}
    try { await navigator.clipboard.writeText(msg); this.msg("Урилга хуулагдлаа, найздаа илгээгээрэй."); } catch (e) { this.msg(msg); }
  },
};

// ---------- одоо байгаа системд холбох ----------
{
  // онлайн үед өрөөний газрыг ашиглана (эзэмшээгүй газар байсан ч)
  const mg = Object.getOwnPropertyDescriptor(Shop, "map").get;
  Object.defineProperty(Shop, "map", { configurable: true, get() { if (Online.mapId) { const m = MAPS.find(x => x.id === Online.mapId); if (m) return m; } return mg.call(this); } });
  // шударга уралдаан: эрх, мэдлэгийн бонус, гэнэтийн үйл явдал унтарна
  const cp = Shop.consumePerks.bind(Shop);
  Shop.consumePerks = function () { if (Online.racing) { Shop.active = {}; return []; } return cp(); };
  const tb = Quiz.takeBonus.bind(Quiz);
  Quiz.takeBonus = function () { return Online.racing ? null : tb(); };
  const st = Surprise.tick.bind(Surprise);
  Surprise.tick = function (...a) { if (!Online.racing) st(...a); };

  const tk = Extras.tick.bind(Extras);
  Extras.tick = function (dt, speed, t) { tk(dt, speed, t); Online.tick(dt); };
  const dw = Extras.drawWorld.bind(Extras);
  Extras.drawWorld = function (t) { Online.draw(t); dw(t); };
  const dh = Extras.drawHud.bind(Extras);
  Extras.drawHud = function (t) { dh(t); Online.hud(); };
  const er = Game.endRun.bind(Game);
  Game.endRun = function () {
    const on = Online.racing;
    if (on) Online.endRace();
    er();
    if (on) { $("survey").style.display = "none"; $("againBtn").style.display = "none"; $("shareBtn").style.display = "none"; Online.overList(); }
  };
  const gm = Game.goToMenu.bind(Game);
  Game.goToMenu = function () { if (Online.racing) Online.endRace(); gm(); };
  const ss = Game.setState.bind(Game);
  Game.setState = function (s) {
    if (s !== "over") { $("survey").style.display = ""; $("againBtn").style.display = ""; $("shareBtn").style.display = ""; const b = $("overOnline"); if (b) b.style.display = "none"; }
    if (s === "menu") Online.mapId = null;
    ss(s);
  };
  // судалгааны асуулга гарахаас сэргийлнэ (онлайн дүн дээр)
  setInterval(() => { if (Online.phase === "after" && Game.state === "over") Online.overList(); }, 1000);
}

$("onlineBtn").onclick = () => Online.open();
$("olCreate").onclick = () => Online.create();
$("olRanked").onclick = () => Online.findMatch("ranked");
$("olCasual").onclick = () => Online.findMatch("casual");
$("olFriendsBtn").onclick = () => Online.friends(true);
$("olModesBack").onclick = () => Online.friends(false);
setInterval(() => { if (Online.auto && Online.phase === "lobby") Online.view(); }, 1000);
$("olJoin").onclick = () => Online.join();
$("olCode").addEventListener("keydown", e => { if (e.key === "Enter") Online.join(); });
$("olCode").addEventListener("input", e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4); });
$("olGo").onclick = () => Online.start();
$("olShare").onclick = () => Online.share();
$("olLeave").onclick = () => Online.leave();
$("olClose").onclick = () => Online.close();

// ?room=КОД холбоосоор орвол өрөөнд автоматаар нэгдэнэ (нэвтрэлт бэлэн болохыг хүлээнэ)
{
  let code = null;
  try { code = new URLSearchParams(location.search).get("room"); } catch (e) {}
  if (code && /^[A-Za-z0-9]{4}$/.test(code)) {
    let tries = 0;
    const t = setInterval(() => {
      tries++;
      if (Online.ok || tries > 40) { clearInterval(t); Online.open(code.toUpperCase()); }
    }, 500);
  }
}
