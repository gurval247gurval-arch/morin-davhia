// js/account.js — Бүртгэл, профайл, шилдэг тоглогчдын жагсаалт
"use strict";

// =====================================================================
// Бүртгэл. Аль ч төхөөрөмжөөс ороход ахиц (зоос, худалдан авалт, рекорд) серверээс ачаалагдана:
//   • claude.ai дээр  — Claude бүртгэлээр танина (нууц үг хэрэггүй)
//   • Firebase холбосон — тоглогчийн нэр + нууц үгээр нэвтэрнэ
//   • сервергүй (файлаар нээсэн) — зөвхөн тухайн браузерт хадгалагдана
// Өгөгдлийн сангийн бүтэц:
//   data/users/<id>/profile — хувийн профайл (зөвхөн тухайн хүн харна)
//   players/<id>            — шилдэг тоглогчдын жагсаалт (бүгд харна, хүн бүр өөрийнхөө мөрийг бичнэ)
//   names/<hex>             — тоглогчийн нэр давхардуулахгүй байх
// =====================================================================
const NAME_RE = /^[\p{L}\p{N} _.-]{2,16}$/u;
const hexKey = str => Array.from(new TextEncoder().encode(str.trim().toLowerCase())).map(b => b.toString(16).padStart(2, "0")).join("");
const Account = {
  db: null, user: null, uid: null, profile: null, mode: "loading", note: "", local: false, backend: "",
  saving: false, dirty: false, lastSave: "",
  get registered() { return this.mode === "registered"; },
  get pw() { return this.backend === "firebase"; }, // нэр + нууц үгээр нэвтэрдэг эсэх
  // Google-ээр нэвтэрсэн ч тоглогчийн нэрээ хараахан сонгоогүй (профайлгүй) эсэх
  get signedInNoProfile() { return this.pw && !this.registered && !!FirebaseBackend.uid && !FirebaseBackend.anon; },
  async init() {
    const timer = setTimeout(() => {
      if (this.mode === "loading") { this.mode = "guest"; this.note = "Сервертэй холбогдож чадсангүй. Зочин горимд тоглож байна, ахиц энэ браузерт хадгалагдана."; refreshAccount(); }
    }, 10000);
    try {
      const c = window.claude;
      let db, user, uid;
      if ((!c || typeof c.use !== "function") && FirebaseBackend.enabled) {
        // Firebase: бүртгэл, жагсаалт, туршилтын лог нэг сервер дээр (js/firebasedb.js)
        try {
          uid = await FirebaseBackend.connect();
          db = FirebaseBackend; user = { can: () => true }; this.backend = "firebase";
        } catch (e) {
          console.warn("Firebase-д холбогдож чадсангүй:", e);
          this.local = true; db = LocalDb; user = { can: () => true }; uid = LocalUser.id();
          this.note = "Firebase-д холбогдож чадсангүй (F12 → Console). Бүртгэл түр энэ браузерт хадгалагдана.";
          this.backend = "";
        }
      } else if (!c || typeof c.use !== "function") {
        // claude.ai-аас гадуур, Firebase тохируулаагүй: бүртгэл энэ браузерт хадгалагдана (js/localdb.js)
        this.local = true;
        db = LocalDb; user = { can: () => true }; uid = LocalUser.id();
        this.note = "Бүртгэл энэ компьютерийн браузерт хадгалагдана.";
      } else {
        [db, user] = await Promise.all([c.use("db"), c.use("user")]);
        if (!db || !user) throw new Error("no db");
        uid = await user.id();
        if (!uid) throw new Error("no id");
      }
      this.db = db; this.user = user; this.uid = uid;
      // Firebase: нэвтрээгүй (нэргүй) зочинд профайл байхгүй — нэр, нууц үгээр нэвтрэх эсвэл бүртгүүлнэ
      const anon = this.pw && FirebaseBackend.anon;
      const snap = anon ? { exists: false } : await db.doc(`data/users/${uid}/profile`).get();
      clearTimeout(timer);
      if (snap.exists) {
        this.profile = JSON.parse(JSON.stringify(snap.data()));
        this.applyProfile();
        this.mode = "registered";
      } else {
        const can = typeof user.can === "function" ? user.can("data.write") : null;
        if (can === false) { this.mode = "guest"; this.note = "Танд энэ тоглоомд өгөгдөл хадгалах эрх алга. Эзэмшигч таныг Contributor эрхтэй болговол бүртгүүлж болно."; }
        else this.mode = "needsRegister";
      }
    } catch (e) {
      clearTimeout(timer);
      this.mode = "guest";
      this.note = "Бүртгэл энэ орчинд ажиллахгүй байна. Зочин горимд тоглож байна, ахиц энэ браузерт хадгалагдана.";
    }
    refreshAccount();
    if (this.mode === "needsRegister" && Game.state === "menu") openRegister(false);
  },
  applyProfile() {
    const p = this.profile;
    Shop.wallet = p.wallet | 0; if (p.ingots !== undefined) { Shop.ingots = p.ingots | 0; store.set("morin_ingot", Shop.ingots); } Shop.owned = Array.isArray(p.owned) ? p.owned.slice() : [];
    if (p.inv) Shop.inv = { ...p.inv }; if (p.armed) Shop.armed = { ...p.armed }; if (p.upg) Shop.upg = { ...p.upg }; if (p.bought) Shop.bought = { ...p.bought };
    Shop.savePerks();
    if (p.horse) Shop.horseId = p.horse; if (p.rider) Shop.riderId = p.rider; if (p.map) Shop.mapId = p.map; Shop.fixMap();
    if (p.mapsReset !== Shop.MAPS_RESET) { Shop.resetMaps(); p.mapsReset = Shop.MAPS_RESET; p.owned = Shop.owned.slice(); p.map = Shop.mapId; this._resetPending = true; }
    Score.high = p.highScore | 0;
    // Энэ браузерийн нөөц хуулбарыг шинэчилнэ
    store.set("morin_wallet", Shop.wallet); store.set("morin_owned", JSON.stringify(Shop.owned));
    store.set("morin_horse", Shop.horseId); store.set("morin_rider", Shop.riderId); store.set("morin_map", Shop.mapId); store.set("morin_high_score", Score.high);
    Env.reset();
    if (this._resetPending) { this._resetPending = false; this.save(); }   // буцаасан газрыг серверт хадгална
  },
  collect() {
    const p = this.profile;
    p.wallet = Shop.wallet; p.ingots = Shop.ingots; p.owned = Shop.owned.slice(); p.horse = Shop.horseId; p.rider = Shop.riderId; p.map = Shop.mapId;
    p.inv = { ...Shop.inv }; p.armed = { ...Shop.armed }; p.upg = { ...Shop.upg }; p.bought = { ...Shop.bought };
    p.highScore = Score.high; p.updatedAt = new Date().toISOString();
    return JSON.parse(JSON.stringify(p));
  },
  async claimName(name) {
    const ref = this.db.doc("names/" + hexKey(name));
    const lease = await ref.acquire({ holder: this.uid, ttlMs: 5000 });
    if (!lease.acquired) return false;
    const snap = await ref.get();
    const d = snap.exists ? snap.data() : null;
    if (d && d.owner && d.owner !== this.uid) return false;
    if (!d || d.owner !== this.uid) await ref.set({ owner: this.uid });
    return true;
  },
  async register(name) {
    name = name.trim().replace(/\s+/g, " ");
    if (!NAME_RE.test(name)) return "Нэр 2–16 тэмдэгт, зөвхөн үсэг, тоо, зай, _ . - байна.";
    try {
      if (!(await this.claimName(name))) return "Энэ нэрийг өөр тоглогч авсан байна. Өөр нэр сонгоно уу.";
      const renaming = !!this.profile;
      if (renaming && this.profile.nickname && hexKey(this.profile.nickname) !== hexKey(name)) {
        try { await this.db.doc("names/" + hexKey(this.profile.nickname)).delete(); } catch (e) {}
      }
      if (!renaming) {
        // Бүртгүүлэхээс өмнө зочноор цуглуулсан ахиц шилжинэ
        this.profile = { nickname: name, createdAt: new Date().toISOString(), runs: 0, totalCoins: 0, totalDistance: 0, bestCombo: 0 };
      } else this.profile.nickname = name;
      await this.db.doc(`data/users/${this.uid}/profile`).set(this.collect());
      await this.writeBoard();
      this.mode = "registered"; this.note = "";
      refreshAccount();
      return null;
    } catch (e) {
      if (e && e.code === "invalid_argument") {
        this.mode = "guest"; this.note = "Танд энэ тоглоомд өгөгдөл хадгалах эрх алга. Эзэмшигч таныг Contributor эрхтэй болговол бүртгүүлж болно.";
        refreshAccount();
        return "Хадгалах эрх алга байна.";
      }
      return "Холболтын алдаа гарлаа. Дахин оролдоно уу.";
    }
  },
  // --- Нэр + нууц үг (Firebase) ---
  authError(e) {
    const code = (e && e.code) || "";
    if (code === "auth/email-already-in-use") return "Энэ нэр бүртгэлтэй байна. Өөр нэр сонгох эсвэл «Нэвтрэх» хэсгээр орно уу.";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") return "Нэр эсвэл нууц үг буруу байна.";
    if (code === "auth/weak-password") return "Нууц үг хамгийн багадаа 6 тэмдэгт байна.";
    if (code === "auth/too-many-requests") return "Хэт олон удаа оролдлоо. Хэдэн минутын дараа дахин оролдоно уу.";
    if (code === "auth/operation-not-allowed") return "Firebase консолд Authentication → Sign-in method → Email/Password-ийг идэвхжүүлээгүй байна.";
    if (code === "auth/network-request-failed") return "Интернэт холболтоо шалгана уу.";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request" || code === "auth/user-cancelled") return "Нэвтрэлт цуцлагдлаа.";
    if (code === "auth/credential-already-in-use" || code === "auth/account-exists-with-different-credential") return "Энэ Google хаяг өөр бүртгэлтэй холбогдсон байна.";
    if (code === "auth/no-google-plugin") return "Google нэвтрэлт энэ апп-д тохируулагдаагүй байна.";
    if (code === "auth/unauthorized-domain") return "Энэ сайтын хаягийг Firebase Console → Authentication → Authorized domains-д нэмэх хэрэгтэй.";
    if (code === "auth/requires-recent-login") return "Аюулгүй байдлын үүднээс дахин нэвтрээд оролдоно уу.";
    return "Холболтын алдаа гарлаа. Дахин оролдоно уу.";
  },
  // Шинэ бүртгэл: энэ төхөөрөмж дээр зочноор цуглуулсан ахиц шинэ бүртгэлд шилжинэ
  async signUp(name, pass) {
    name = name.trim().replace(/\s+/g, " ");
    if (!NAME_RE.test(name)) return "Нэр 2–16 тэмдэгт, зөвхөн үсэг, тоо, зай, _ . - байна.";
    if ((pass || "").length < 6) return "Нууц үг хамгийн багадаа 6 тэмдэгт байна.";
    try { this.uid = await FirebaseBackend.signUp(name, pass); } catch (e) { return this.authError(e); }
    this.profile = null;
    return this.register(name);
  },
  // Нэвтрэх: серверт хадгалагдсан ахиц энэ төхөөрөмж дээр ачаалагдана
  async signIn(name, pass) {
    name = name.trim().replace(/\s+/g, " ");
    if (!name || !pass) return "Нэр, нууц үгээ оруулна уу.";
    try { this.uid = await FirebaseBackend.signIn(name, pass); } catch (e) { return this.authError(e); }
    try {
      const snap = await this.db.doc(`data/users/${this.uid}/profile`).get();
      if (!snap.exists) { this.profile = null; return this.register(name); }
      this.profile = JSON.parse(JSON.stringify(snap.data()));
      this.applyProfile();
      this.mode = "registered"; this.note = "";
      refreshAccount();
      return null;
    } catch (e) { return "Бүртгэлийг ачаалж чадсангүй. Дахин оролдоно уу."; }
  },
  // Google-ээр нэвтрэх: профайл байвал ачаална, үгүй бол "pickName" (нэр сонгуулна), вэб redirect бол "redirect"
  async signInGoogle() {
    let uid;
    try { uid = await FirebaseBackend.signInGoogle(); } catch (e) { return this.authError(e); }
    if (!uid) return "redirect";
    this.uid = uid;
    try {
      const snap = await this.db.doc(`data/users/${uid}/profile`).get();
      if (!snap.exists) { this.profile = null; this.mode = "needsRegister"; refreshAccount(); return "pickName"; }
      this.profile = JSON.parse(JSON.stringify(snap.data()));
      this.applyProfile();
      this.mode = "registered"; this.note = "";
      refreshAccount();
      return null;
    } catch (e) { return "Бүртгэлийг ачаалж чадсангүй. Дахин оролдоно уу."; }
  },
  async linkGoogle() {
    try { await FirebaseBackend.linkGoogle(); return null; } catch (e) { return this.authError(e); }
  },
  async signOut() {
    try { await this.save(); } catch (e) {}
    LocalUser.signOut(); // энэ төхөөрөмж дээрх нөөц хуулбарыг цэвэрлэнэ (дараагийн хүнд шилжихгүй)
    if (this.pw) { try { await FirebaseBackend.signOut(); } catch (e) {} }
  },
  // Бүртгэл бүрмөсөн устгах (Google Play-ийн шаардлага): профайл, жагсаалтын мөр, нэр, нэвтрэх эрх,
  // энэ төхөөрөмж дээрх нөөц хуулбар бүгд устна. Алдаа гарвал Монгол тайлбар буцаана, амжилттай бол null.
  async deleteAccount(pass) {
    if (!this.registered) return "Бүртгэлгүй байна.";
    const nick = (this.profile && this.profile.nickname) || "";
    if (this.pw) {
      try {
        if (FirebaseBackend.hasPassword && pass) await FirebaseBackend.reauth(nick, pass);
        else if (FirebaseBackend.isGoogle) await FirebaseBackend.reauthGoogle();
        else return "Нууц үгээ оруулна уу.";
      } catch (e) { return this.authError(e); }
    }
    try {
      const db = this.db;
      try { await db.doc("players/" + this.uid).delete(); } catch (e) {}
      await db.doc(`data/users/${this.uid}/profile`).delete();
      if (nick) { try { await db.doc("names/" + hexKey(nick)).delete(); } catch (e) {} }
      if (this.pw) await FirebaseBackend.deleteUser();
    } catch (e) {
      console.warn("Бүртгэл устгахад алдаа:", e);
      return "Устгаж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.";
    }
    this.mode = "guest"; this.profile = null; this.saving = true; // дахин хадгалахгүй
    LocalUser.signOut();
    try { Object.keys(localStorage).filter(k => k.startsWith("morin_")).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    return null;
  },
  async writeBoard() {
    const p = this.profile;
    await this.db.doc("players/" + this.uid).set({ nickname: p.nickname, highScore: p.highScore | 0, horse: Shop.horseId, rider: Shop.riderId, runs: p.runs | 0, updatedAt: new Date().toISOString() });
  },
  recordRun(coins, distance, newHigh) {
    if (!this.registered) return;
    const p = this.profile;
    p.runs = (p.runs | 0) + 1; p.totalCoins = (p.totalCoins | 0) + coins;
    p.totalDistance = (p.totalDistance || 0) + distance; p.bestCombo = Math.max(p.bestCombo | 0, Score.maxCombo);
    this.save(true);
  },
  // Нэг удаад нэг бичилт: давхар хүсэлтийг нэгтгэнэ
  async save(board) {
    if (!this.registered) return;
    this.pendingBoard = this.pendingBoard || board;
    if (this.saving) { this.dirty = true; return; }
    this.saving = true; this.lastSave = "saving"; refreshSaveNote();
    try {
      do {
        this.dirty = false;
        const b = this.pendingBoard; this.pendingBoard = false;
        await this.db.doc(`data/users/${this.uid}/profile`).set(this.collect());
        if (b) await this.writeBoard();
      } while (this.dirty);
      this.lastSave = "ok";
    } catch (e) { this.lastSave = "fail"; }
    this.saving = false; refreshSaveNote();
  },
  async leaderboard() {
    const snap = await this.db.collection("players").orderBy("highScore", "desc").limit(20).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
};
