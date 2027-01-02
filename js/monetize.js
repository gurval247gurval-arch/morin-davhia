// js/monetize.js — Орлого: шагналтай зар (AdMob) ба алтан ембүүний багц (Google Play Billing).
// Зөвхөн Android апп дотор (Capacitor) ажиллана. Вэб хувилбарт зарын товч нуугдаж,
// ембүүний багц «Android апп дээр худалдан авна» гэж харагдана.
//   Зар:   @capacitor-community/admob   → Capacitor.Plugins.AdMob
//   Худалдан авалт: @capgo/native-purchases → Capacitor.Plugins.NativePurchases
// Тохиргоо (Play-д гаргахын өмнө заавал солино): ANDROID.md → «Орлого» хэсэг.
"use strict";

const MONETIZE = {
  // AdMob-ийн шагналтай зарын ID. Одоогийнх нь Google-ийн албан ёсны ТЕСТ ID:
  // туршихад жинхэнэ биш «Test Ad» гарна. Өөрийн ID-аа авсны дараа сольж, TEST-ийг false болгоно.
  REWARDED_ID: "ca-app-pub-3940256099942544/5224354917",
  TEST: true,
  AD_INGOTS: 3,        // зар үзээд авах ембүү
  AD_DAILY_MAX: 5,     // өдөрт хэдэн удаа ембүүний зар үзэж болох
  // Play Console → Monetize → Products → In-app products хэсэгт яг ийм ID-тай бараа үүсгэнэ
  PACKS: [
    { id: "ingot_50", ingots: 50, name: "Уут ембүү", rows: [1] },
    { id: "ingot_150", ingots: 150, name: "Хайрцаг ембүү", rows: [1, 2], tag: "Их ашигтай" },
    { id: "ingot_500", ingots: 500, name: "Авдар ембүү", rows: [1, 2, 3], tag: "Хамгийн ашигтай" },
  ],
};
const nativeApp = () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const capPlugin = name => window.Capacitor && Capacitor.Plugins && Capacitor.Plugins[name];

// ===================== Шагналтай зар =====================
const Ads = {
  ready: false, busy: false, started: false,
  get plugin() { return capPlugin("AdMob"); },
  get ok() { return nativeApp() && !!this.plugin; },
  async init() {
    if (!this.ok || this.started) return; this.started = true;
    try {
      await this.plugin.initialize({ initializeForTesting: MONETIZE.TEST });
      // Европ зэрэг зөвшөөрөл шаарддаг оронд Google-ийн зөвшөөрлийн цонх (UMP)
      try {
        const ci = await this.plugin.requestConsentInfo();
        if (ci && ci.isConsentFormAvailable && ci.status === "REQUIRED") await this.plugin.showConsentForm();
      } catch (e) {}
      this.load();
    } catch (e) { console.warn("AdMob эхэлсэнгүй:", e && e.message); }
  },
  async load() {
    if (!this.ok) return;
    try { await this.plugin.prepareRewardVideoAd({ adId: MONETIZE.REWARDED_ID, isTesting: MONETIZE.TEST }); this.ready = true; }
    catch (e) { this.ready = false; setTimeout(() => this.load(), 30000); }
    Monetize.refresh();
  },
  // Зарыг бүрэн үзсэн бол true
  async show() {
    if (!this.ready || this.busy) return false;
    this.busy = true; this.ready = false; Monetize.refresh();
    let rewarded = false, h = null;
    try { h = await this.plugin.addListener("onRewardedVideoAdReward", () => { rewarded = true; }); } catch (e) {}
    try { const r = await this.plugin.showRewardVideoAd(); if (r && (r.amount !== undefined || r.type)) rewarded = true; } catch (e) {}
    try { h && h.remove(); } catch (e) {}
    this.busy = false; this.load();
    return rewarded;
  },
};

// ===================== Алтан ембүүний багц =====================
const IAP = {
  ready: false, prices: {}, busy: false,
  get plugin() { return capPlugin("NativePurchases"); },
  get ok() { return nativeApp() && !!this.plugin; },
  async init() {
    if (!this.ok) return;
    try {
      const s = await this.plugin.isBillingSupported();
      if (s && s.isBillingSupported === false) return;
      const r = await this.plugin.getProducts({ productIdentifiers: MONETIZE.PACKS.map(p => p.id), productType: "inapp" });
      for (const p of (r && r.products) || []) this.prices[p.identifier] = p.priceString;
      this.ready = true;
    } catch (e) { console.warn("Play Billing эхэлсэнгүй:", e && e.message); }
    Monetize.refresh();
  },
  // Нэг гүйлгээг хоёр удаа тооцохгүй (бүртгэлтэй бол профайлд, зочин бол энэ төхөөрөмжид тэмдэглэнэ)
  seen(tx) {
    const p = Account.registered && Account.profile;
    const list = p ? (p.iap || []) : JSON.parse(store.get("morin_iap", "[]") || "[]");
    return list.includes(tx);
  },
  mark(tx) {
    const p = Account.registered && Account.profile;
    if (p) { p.iap = [...(p.iap || []), tx].slice(-30); }
    else { const l = JSON.parse(store.get("morin_iap", "[]") || "[]"); l.push(tx); store.set("morin_iap", JSON.stringify(l.slice(-30))); }
  },
  async buy(pack) {
    if (!this.ok || this.busy) return "Худалдан авалт одоогоор боломжгүй байна.";
    this.busy = true; Monetize.refresh();
    try {
      const tx = await this.plugin.purchaseProduct({ productIdentifier: pack.id, productType: "inapp", quantity: 1, isConsumable: true });
      const id = tx && (tx.transactionId || tx.purchaseToken || tx.orderId);
      if (!id) return "Худалдан авалт дууссангүй.";
      if (!this.seen(id)) {
        this.mark(id); Shop.addIngots(pack.ingots);
        if (typeof Account !== "undefined") Account.save(true);
        Sfx.ensure(); Sfx.life();
      }
      return null;
    } catch (e) {
      const m = String((e && (e.message || e.code)) || "");
      return /cancel/i.test(m) ? "Худалдан авалт цуцлагдлаа." : "Худалдан авалт амжилтгүй боллоо. Дахин оролдоно уу.";
    } finally { this.busy = false; Monetize.refresh(); }
  },
};

// ===================== Тоглоомд холбох =====================
const Monetize = {
  doubled: false, note: "", adMsg: "",
  today() { return new Date().toISOString().slice(0, 10); },
  adsLeft() {
    const st = Prog.st; if (st.adDay !== this.today()) { st.adDay = this.today(); st.adCount = 0; }
    return Math.max(0, MONETIZE.AD_DAILY_MAX - (st.adCount | 0));
  },
  // Тоглолтын төгсгөл: «Зар үзээд зоосоо 2 дахин»
  refreshOver() {
    const b = $("adDouble"); if (!b) return;
    const show = Ads.ok && Score.coins > 0 && !this.doubled;
    b.style.display = show ? "" : "none";
    b.disabled = !Ads.ready || Ads.busy;
    b.textContent = Ads.ready ? `🎬 Зар үзээд +${Score.coins} зоос (2 дахин)` : "🎬 Зар ачаалж байна…";
  },
  async doubleCoins() {
    const add = Score.coins;
    if (!(await Ads.show())) { $("adNote").textContent = "Зарыг бүрэн үзээгүй тул шагнал олгогдсонгүй."; return; }
    this.doubled = true; Shop.addCoins(add);
    $("overWallet").textContent = `+${add * 2} зоос (2 дахин) · Нийт: ${Shop.wallet}`;
    $("adNote").textContent = `+${add} нэмэлт зоос авлаа!`;
    Account.save(true); Sfx.life(); this.refreshOver();
  },
  async adIngots(note) {
    if (this.adsLeft() <= 0) return;
    if (!(await Ads.show())) { this.adMsg = "Зарыг бүрэн үзээгүй тул шагнал олгогдсонгүй."; renderShop(); return; }
    Prog.st.adCount = (Prog.st.adCount | 0) + 1; Prog.save();
    Shop.addIngots(MONETIZE.AD_INGOTS); Account.save(true); Sfx.life();
    this.adMsg = `+${MONETIZE.AD_INGOTS} алтан ембүү авлаа!`; renderShop();
  },
  // Дэлгүүрийн «Ембүү» таб
  renderShop(grid) {
    grid.innerHTML = "";
    const box = document.createElement("div"); box.className = "ig-wrap";
    if (Ads.ok) {
      const left = this.adsLeft(), card = document.createElement("div"); card.className = "ig-ad";
      card.innerHTML = `<div class="ig-ico">🎬</div><div class="ig-txt"><b>Зар үзээд +${MONETIZE.AD_INGOTS} алтан ембүү</b><span>Өнөөдөр ${left}/${MONETIZE.AD_DAILY_MAX} удаа үлдлээ</span></div>`;
      const b = document.createElement("button"); b.className = "small";
      b.textContent = left <= 0 ? "Маргааш" : Ads.ready ? "Үзэх" : "Ачаалж байна…";
      b.disabled = left <= 0 || !Ads.ready || Ads.busy;
      const note = document.createElement("div"); note.className = "hint"; note.textContent = this.adMsg;
      b.onclick = () => this.adIngots(note);
      card.append(b); box.append(card, note);
    }
    const packs = document.createElement("div"); packs.className = "ig-packs";
    for (const pk of MONETIZE.PACKS) {
      const c = document.createElement("div"); c.className = "ig-pack";
      c.innerHTML = `${pk.tag ? `<div class="ig-tag">${pk.tag}</div>` : ""}<div class="ig-stack">${pk.rows.map(n => `<div>${'<span class="ingot"></span>'.repeat(n)}</div>`).join("")}</div><div class="ig-name">${pk.name}</div><div class="ig-amt">${pk.ingots} алтан ембүү</div>`;
      const b = document.createElement("button"); b.className = "small";
      if (IAP.ok) { b.textContent = IAP.prices[pk.id] || "Авах"; b.disabled = IAP.busy || !IAP.ready; }
      else { b.textContent = "Апп дээр"; b.disabled = true; }
      b.onclick = async () => { const err = await IAP.buy(pk); this.note = err || `+${pk.ingots} алтан ембүү авлаа. Баярлалаа!`; renderShop(); };
      c.append(b); packs.append(c);
    }
    const note = document.createElement("div"); note.className = "ok"; note.id = "igNote"; note.textContent = this.note;
    const info = document.createElement("div"); info.className = "hint";
    info.textContent = IAP.ok ? "Төлбөрийг Google Play хийнэ. Алтан ембүүгээр Эрх болон онцгой зүйлс авна."
      : "Алтан ембүүг Google Play дээрх Android аппаас худалдан авна. Тоглолтын үеэр ч ембүү олддог.";
    box.append(packs, note, info); grid.append(box);
  },
  refresh() {
    if ($("over") && $("over").classList.contains("show")) this.refreshOver();
    if ($("shop") && $("shop").classList.contains("show") && shopTab === "ingot") renderShop();
  },
};

// Дэлгүүрт таб нэмэх
{
  const base = renderShop;
  renderShop = function () {
    $("tabIngot").classList.toggle("active", shopTab === "ingot");
    if (shopTab !== "ingot") { base(); return; }
    ["tabHorse", "tabRider", "tabMap", "tabPerk", "tabTrain"].forEach(id => $(id).classList.remove("active"));
    $("shopWallet").textContent = `Зоос: ${Shop.wallet} · Алтан ембүү: ${Shop.ingots}`;
    $("trainSec").style.display = "none";
    const grid = $("shopGrid"); grid.style.display = ""; Monetize.renderShop(grid);
  };
}
$("tabIngot").onclick = () => { shopTab = "ingot"; Monetize.note = Monetize.adMsg = ""; renderShop(); };
$("adDouble").onclick = () => Monetize.doubleCoins();
// Тоглолт эхлэх бүрт 2 дахин болгох эрх шинэчлэгдэнэ; төгсгөлийн цонхонд товч гарна
{
  const ss = Game.setState.bind(Game);
  Game.setState = function (s) {
    if (s === "playing" && this.state !== "paused") { Monetize.doubled = false; }
    ss(s);
    if (s === "over") { $("adNote").textContent = ""; Monetize.refreshOver(); }
  };
}
Ads.init(); IAP.init();
