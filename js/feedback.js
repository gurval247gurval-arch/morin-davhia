// js/feedback.js — Тоглогчийн санал хүсэлт
"use strict";

// =====================================================================
// Санал хүсэлт: тоглогч санал, алдаа, хүсэлтээ бичиж илгээнэ.
// Firebase байвал Firestore-ийн `feedback` цуглуулгад (судлаач консолоос уншина),
// үгүй эсвэл алдаа гарвал браузерт хадгалж, дараа нь автоматаар дахин илгээнэ.
// =====================================================================
const Feedback = {
  KEY: "morin_feedback",
  MAX: 1000,
  KINDS: { idea: "💡 Санал", bug: "🐞 Алдаа", wish: "🙏 Хүсэлт", other: "💬 Бусад" },
  kind: "idea",
  lastSent: -Infinity,

  list() { try { return JSON.parse(store.get(this.KEY, "[]")) || []; } catch (e) { return []; } },
  save(arr) { store.set(this.KEY, JSON.stringify(arr.slice(-30))); },

  device() {
    const ua = navigator.userAgent || "";
    const os = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : "Бусад";
    return `${os} ${Math.round(innerWidth)}x${Math.round(innerHeight)}`;
  },

  // Нэг санал хүсэлтийг Firebase руу илгээнэ. Амжилттай бол true
  async push(item) {
    if (Account.backend !== "firebase" || !FirebaseBackend.uid) return false;
    try {
      await FirebaseBackend.collection("feedback").add({
        uid: FirebaseBackend.uid, kind: item.kind, text: item.text, contact: item.contact,
        nickname: item.nickname, version: item.version, device: item.device, map: item.map,
        high: item.high, at: item.at
      });
      return true;
    } catch (e) { console.warn("Санал хүсэлт Firebase-д хадгалагдсангүй:", e && e.message); return false; }
  },

  // Өмнө нь илгээгдээгүй үлдсэнийг дахин оролдоно
  async retry() {
    const arr = this.list(); let changed = false;
    for (const it of arr) if (!it.sent && await this.push(it)) { it.sent = true; changed = true; }
    if (changed) { this.save(arr); this.renderHistory(); }
  },

  async send() {
    const text = $("fbText").value.trim(), msg = $("fbMsg");
    if (text.length < 3) { msg.className = "err"; msg.textContent = "Санал хүсэлтээ бичнэ үү."; return; }
    if (performance.now() - this.lastSent < 20000) { msg.className = "err"; msg.textContent = "Түр хүлээгээд дахин илгээнэ үү."; return; }
    const item = {
      kind: this.kind, text: text.slice(0, this.MAX), contact: $("fbContact").value.trim().slice(0, 80),
      nickname: (Account.profile && Account.profile.nickname) || "", version: APP_VERSION, device: this.device(),
      map: Shop.map ? Shop.map.id : "", high: Score.high | 0, at: new Date().toISOString(), sent: false
    };
    $("fbSend").disabled = true; msg.className = "hint"; msg.textContent = "Илгээж байна…";
    item.sent = await this.push(item);
    const arr = this.list(); arr.push(item); this.save(arr);
    this.lastSent = performance.now();
    $("fbSend").disabled = false;
    $("fbText").value = ""; this.count();
    msg.className = "ok";
    msg.textContent = item.sent ? "Баярлалаа! Таны санал хүсэлт илгээгдлээ." : "Баярлалаа! Сүлжээ холбогдмогц автоматаар илгээгдэнэ.";
    this.renderHistory();
  },

  count() { $("fbCount").textContent = `${$("fbText").value.length}/${this.MAX}`; },

  renderKinds() {
    $("fbKinds").innerHTML = "";
    for (const [k, label] of Object.entries(this.KINDS)) {
      const b = document.createElement("button");
      b.className = "secondary small" + (k === this.kind ? " active" : ""); b.textContent = label;
      b.onclick = () => { this.kind = k; this.renderKinds(); };
      $("fbKinds").append(b);
    }
  },

  renderHistory() {
    const arr = this.list().slice(-5).reverse(), box = $("fbHistory");
    box.innerHTML = "";
    if (!arr.length) { box.style.display = "none"; return; }
    box.style.display = "";
    const h = document.createElement("div"); h.className = "fb-h"; h.textContent = "Миний илгээсэн"; box.append(h);
    for (const it of arr) {
      const row = document.createElement("div"); row.className = "fb-row";
      const d = new Date(it.at);
      const meta = document.createElement("div"); meta.className = "fb-meta";
      meta.textContent = `${this.KINDS[it.kind] || ""} · ${d.getMonth() + 1}/${d.getDate()} · ${it.sent ? "✓ илгээгдсэн" : "⏳ хүлээгдэж байна"}`;
      const t = document.createElement("div"); t.className = "fb-text"; t.textContent = it.text;
      row.append(meta, t); box.append(row);
    }
  },

  open() {
    this.renderKinds(); this.count(); this.renderHistory();
    $("fbMsg").textContent = "";
    if (!$("fbContact").value && Account.profile && Account.profile.nickname) $("fbContact").placeholder = `Холбоо барих (заавал биш) · ${Account.profile.nickname}`;
    $("feedback").classList.add("show");
    this.retry();
  }
};

$("fbText").addEventListener("input", () => Feedback.count());
$("fbSend").onclick = () => Feedback.send();
$("feedbackClose").onclick = () => $("feedback").classList.remove("show");
$("feedbackBtn").onclick = () => Feedback.open();
$("fbSettingsBtn").onclick = () => { $("settings").classList.remove("show"); Feedback.open(); };
// Тоглоомын гараас үсрэх (Space) г.м. товч бичих үед нөлөөлөхгүй
for (const id of ["fbText", "fbContact"]) $(id).addEventListener("keydown", e => { if (e.code !== "Escape") e.stopPropagation(); });
// Ачаалсны дараа хүлээгдэж буй саналыг илгээнэ (Firebase нэвтрэлт дуусах хугацаа өгнө)
setTimeout(() => Feedback.retry(), 8000);
