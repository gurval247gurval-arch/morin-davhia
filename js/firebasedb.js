// js/firebasedb.js — Firebase (Firestore + нэргүй нэвтрэлт) холболт
"use strict";

// =====================================================================
// account.js-ийн ашигладаг өгөгдлийн сангийн API-г (doc / collection / get / set ...)
// Firestore руу хөрвүүлнэ. Ингэснээр claude.ai, Firebase, браузерийн localStorage
// гурвын аль нь ч ижил кодоор ажиллана.
//
// Нэвтрэлт: тоглогчийн НЭР + НУУЦ ҮГ (Firebase Email/Password). Нэрийг дотооддоо
// "<кодолсон нэр>@morin-davhia.game" хаяг болгон хувиргадаг тул тоглогч и-мэйл оруулахгүй.
// Ингэснээр аль ч төхөөрөмж, аль ч браузераас нэр, нууц үгээрээ ороход ижил бүртгэл
// (зоос, худалдан авалт, рекорд) нээгдэнэ. Нэвтрээгүй зочин нэргүй (Anonymous) хэрэглэгчээр
// холбогддог нь зөвхөн туршилтын логийг серверт цуглуулахад хэрэглэгдэнэ.
// =====================================================================
const FirebaseBackend = {
  F: null, A: null, fs: null, auth: null, uid: null, anon: true,

  get enabled() { return !!FIREBASE_CONFIG; },

  async connect() {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/`;
    const [appMod, A, F] = await Promise.all([
      import(base + "firebase-app.js"),
      import(base + "firebase-auth.js"),
      import(base + "firebase-firestore.js")
    ]);
    const app = appMod.initializeApp(FIREBASE_CONFIG);
    this.A = A; this.F = F;
    this.auth = A.getAuth(app);
    this.fs = F.getFirestore(app);

    // Өмнө нэвтэрсэн хэрэглэгч байвал түүнийг, үгүй бол шинэ нэргүй хэрэглэгч
    const existing = await new Promise(resolve => {
      const off = A.onAuthStateChanged(this.auth, u => { off(); resolve(u); });
    });
    const user = existing || (await A.signInAnonymously(this.auth)).user;
    this.uid = user.uid; this.anon = !!user.isAnonymous;
    return this.uid;
  },

  // Тоглогчийн нэр → нэвтрэх хаяг (base32, жижиг үсгээр; том жижиг үсэг ялгахгүй)
  email(name) {
    const bytes = new TextEncoder().encode(name.trim().toLowerCase()), abc = "abcdefghijklmnopqrstuvwxyz234567";
    let bits = 0, val = 0, out = "";
    for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += abc[(val >>> (bits - 5)) & 31]; bits -= 5; } }
    if (bits > 0) out += abc[(val << (5 - bits)) & 31];
    return "u" + out + "@morin-davhia.game";
  },
  async signUp(name, pass) {
    const c = await this.A.createUserWithEmailAndPassword(this.auth, this.email(name), pass);
    this.uid = c.user.uid; this.anon = false; return this.uid;
  },
  async signIn(name, pass) {
    const c = await this.A.signInWithEmailAndPassword(this.auth, this.email(name), pass);
    this.uid = c.user.uid; this.anon = false; return this.uid;
  },
  async signOut() {
    if (this.native) { try { await this.plugin.signOut(); } catch (e) {} }   // дараа нь өөр Google хаяг сонгох боломжтой
    await this.A.signOut(this.auth); this.uid = null; this.anon = true;
  },

  // --- Google-ээр нэвтрэх ---
  // Вэб: Firebase-ийн popup (хаагдвал redirect). Android апп: Google апп доторх хөтчөөр (WebView) нэвтрэхийг
  // хориглодог тул @capacitor-firebase/authentication plugin-ээр утасны Google нэвтрэлтийг ашиглаж,
  // гарсан токеноор Firebase JS SDK-д нэвтэрнэ (capacitor.config.json: skipNativeAuth = true).
  get native() { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); },
  get plugin() { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.FirebaseAuthentication; },
  get providers() { const u = this.auth && this.auth.currentUser; return u ? u.providerData.map(p => p.providerId) : []; },
  get isGoogle() { return this.providers.includes("google.com"); },
  get hasPassword() { return this.providers.includes("password"); },
  async googleCredential() {
    if (!this.plugin) throw Object.assign(new Error("no plugin"), { code: "auth/no-google-plugin" });
    const r = await this.plugin.signInWithGoogle();
    const token = r && r.credential && r.credential.idToken;
    if (!token) throw Object.assign(new Error("cancelled"), { code: "auth/cancelled-popup-request" });
    return this.A.GoogleAuthProvider.credential(token);
  },
  // Нэвтэрсэн бол uid буцаана; вэб дээр redirect хийвэл хуудас дахин ачаалагдана (null)
  async signInGoogle() {
    const A = this.A;
    if (this.native) { const c = await A.signInWithCredential(this.auth, await this.googleCredential()); this.uid = c.user.uid; this.anon = false; return this.uid; }
    const provider = new A.GoogleAuthProvider(); provider.setCustomParameters({ prompt: "select_account" });
    try {
      const c = await A.signInWithPopup(this.auth, provider); this.uid = c.user.uid; this.anon = false; return this.uid;
    } catch (e) {
      if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) { await A.signInWithRedirect(this.auth, provider); return null; }
      throw e;
    }
  },
  // Нэр + нууц үгтэй бүртгэлд Google хаяг холбоно (дараа нь Google-ээр ч орж болно)
  async linkGoogle() {
    const A = this.A, u = this.auth.currentUser;
    if (this.native) await A.linkWithCredential(u, await this.googleCredential());
    else await A.linkWithPopup(u, new A.GoogleAuthProvider());
  },
  async reauthGoogle() {
    const A = this.A, u = this.auth.currentUser;
    if (this.native) await A.reauthenticateWithCredential(u, await this.googleCredential());
    else await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider());
  },
  // Бүртгэл устгахын өмнө нууц үгээр дахин баталгаажуулна (Firebase сүүлд нэвтэрснийг шаарддаг)
  async reauth(name, pass) {
    const cred = this.A.EmailAuthProvider.credential(this.email(name), pass);
    await this.A.reauthenticateWithCredential(this.auth.currentUser, cred);
  },
  async deleteUser() { await this.A.deleteUser(this.auth.currentUser); this.uid = null; this.anon = true; },

  snap(s) {
    const exists = typeof s.exists === "function" ? s.exists() : true;
    return { id: s.id, exists, data: () => (exists ? s.data() : undefined) };
  },

  doc(path) {
    const F = this.F, r = F.doc(this.fs, path), self = this;
    return {
      id: r.id, path,
      async get() { return self.snap(await F.getDoc(r)); },
      set: data => F.setDoc(r, data),
      update: data => F.updateDoc(r, data),
      delete: () => F.deleteDoc(r),
      // Firestore дээр давхардлыг firestore.rules хамгаална (names/* зөвхөн шинээр үүсгэх эсвэл эзэн нь өөрчилнө)
      async acquire() { return { acquired: true }; }
    };
  },

  collection(path) {
    const F = this.F, self = this, constraints = [];
    const q = {
      path,
      orderBy(field, dir = "asc") { constraints.push(F.orderBy(field, dir)); return q; },
      limit(n) { constraints.push(F.limit(n)); return q; },
      async get() {
        const res = await F.getDocs(F.query(F.collection(self.fs, path), ...constraints));
        const docs = res.docs.map(d => self.snap(d));
        return { docs, size: docs.length, empty: docs.length === 0 };
      },
      doc: id => self.doc(path + "/" + id),
      async add(data) { const r = await F.addDoc(F.collection(self.fs, path), data); return self.doc(path + "/" + r.id); }
    };
    return q;
  },

  // Туршилтын үр дүнг нэг дор цуглуулна (runs цуглуулга). Судлаач Firebase консолоос үзнэ.
  // Тоглолтын дараах асуулгын үнэлгээ (1–5): runs-ийн participantId|startedAtUtc түлхүүрээр холбогдоно
  async addRating(runKey, difficulty, fun) {
    if (!this.uid) return;
    try { await this.collection("ratings").add({ uid: this.uid, runKey: String(runKey).slice(0, 80), difficulty, fun, at: new Date().toISOString() }); }
    catch (e) { console.warn("Үнэлгээ Firebase-д хадгалагдсангүй:", e && e.message); }
  },
  async addRun(record) {
    if (!this.uid) return;
    try { await this.collection("runs").add({ ...record, uid: this.uid }); }
    catch (e) { console.warn("Туршилтын лог Firebase-д хадгалагдсангүй:", e && e.message); }
  }
};
