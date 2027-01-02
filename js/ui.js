// js/ui.js — Цэс, дэлгүүр, заавар, профайлын дэлгэцүүд
"use strict";

// =====================================================================
// UI — цэс, дэлгүүр, заавар, профайл
// =====================================================================
// Хувилбарын тэмдэг: шинэчлэл бүрт энд өөрчилнө (мөн sw.js доторх CACHE, index.html доторх ?v=)
const APP_VERSION = "12.39";
// Туршилтын мөр (D, K, хурд): анхдагчаар нуугдана, «🔬 Туршилт» цонхноос асаана
CFG.ShowDebugOverlay = store.get("morin_debug", "0") === "1";

function refreshMenu() {
  $("menuWallet").textContent = `🪙 ${Shop.wallet.toLocaleString("en-US").replace(/,/g, " ")}`;
  $("menuHigh").textContent = `🏆 Рекорд ${Score.high}`;
  $("menuMap").textContent = `🗺 ${Shop.map.name}`;
  const armed = PERKS.filter(p => p.kind === "once" && Shop.armed[p.id] && (Shop.inv[p.id] | 0) > 0).map(p => p.icon + " " + p.name);
  $("menuPerks").textContent = armed.length ? "Дараагийн тоглолтод: " + armed.join(", ") : "";
  $("pid").textContent = "Оролцогч: " + Logger.pid + " · хувилбар " + APP_VERSION + " · © 2026";
  $("condBtn").textContent = Game.selectedAdaptive ? "Хувилбар: A — DDA" : "Хувилбар: B — Тогтмол";
  $("dbgBtn").textContent = CFG.ShowDebugOverlay ? "Харуулж байна" : "Нуусан";
  if (typeof Race !== "undefined") {
    $("modeBtn").textContent = Race.mode === "race" ? "Горим: Наадам" : "Горим: Энгийн";
    $("musicBtn").textContent = Music.on ? "Туурайн чимээ: Асаалттай" : "Туурайн чимээ: Унтраалттай";
    $("eyeBtn").textContent = Eye.on ? "👁 Асаалттай" : "👁 Унтраалттай";
    $("dailyBtn").textContent = `🎯 Өдрийн сорилт ${Daily.count()}/3`;
    $("colTabAlbum").textContent = `💎 Цомог ${Album.have.size}/${RELICS.length}`;
    $("vsNote").textContent = Share.vs ? `${Share.vs.name} ${Share.vs.score} оноо авсан байна. Давж үзээрэй!` : "";
  }
}
function refreshAccount() {
  const A = Account, who = $("acctWho");
  $("acctReg").style.display = A.mode === "needsRegister" ? "inline-block" : "none";
  $("acctReg").textContent = A.pw ? "Бүртгүүлэх / Нэвтрэх" : "Бүртгүүлэх";
  $("acctProfile").style.display = A.registered ? "inline-block" : "none";
  $("acctBoard").style.display = A.db ? "inline-block" : "none";
  who.textContent = A.mode === "loading" ? "Бүртгэл ачааллаж байна…" : A.registered ? "👤 " + A.profile.nickname : "Зочин";
  // Бүртгэлийн тайлбар: товч чип, товшвол бүтнээр нь харуулна
  const note = $("acctNote");
  note.textContent = A.note ? "ⓘ " + A.note : ""; note.title = A.note || "";
  note.style.display = A.note ? "" : "none";
  refreshMenu();
}
function refreshSaveNote() {
  const el = $("overSave"); if (!el) return;
  if (!Account.registered) { el.textContent = Account.mode === "guest" ? "Зочин горим: ахиц энэ браузерт хадгалагдсан" : ""; el.className = "hint"; return; }
  el.className = Account.lastSave === "fail" ? "err" : "ok";
  el.textContent = Account.lastSave === "saving" ? "Хадгалж байна…" : Account.lastSave === "ok" ? "✓ Бүртгэлд хадгалагдлаа" : Account.lastSave === "fail" ? "Хадгалж чадсангүй. Дараагийн тоглолтын дараа дахин оролдоно." : "";
}
// Бүртгүүлэх / нэвтрэх цонх. Firebase холбосон үед нэр + нууц үг асууна (loginMode: нэвтрэх эсэх)
let loginMode = false;
function openRegister(rename, login) {
  const pick = !rename && Account.signedInNoProfile;   // Google-ээр нэвтэрсэн, нэрээ сонгоно
  const pw = Account.pw && !rename && !pick; loginMode = pw && !!login;
  $("regTitle").textContent = rename ? "Нэр солих" : loginMode ? "Нэвтрэх" : "Бүртгүүлэх";
  $("regBtn").textContent = rename ? "Хадгалах" : loginMode ? "Нэвтрэх" : "Бүртгүүлэх";
  $("regCancel").textContent = rename ? "Болих" : "Зочноор тоглох";
  $("regSub").style.display = rename ? "none" : "block";
  $("regSub").textContent = loginMode ? "Нэр, нууц үгээ оруулна уу. Зоос, худалдаж авсан зүйлс, рекорд тань энэ төхөөрөмж дээр ачаалагдана."
    : pw ? "Тоглогчийн нэр, нууц үгээ сонгоно уу. Дараа нь аль ч утас, компьютероос энэ нэр, нууц үгээрээ ороход зоос, худалдаж авсан зүйлс, рекорд тань хэвээрээ байна."
    : Account.local ? "Тоглогчийн нэрээ сонгоно уу. Анхаар: сервер холбоогүй тул бүртгэл зөвхөн энэ браузерт хадгалагдана. Өөр төхөөрөмжөөс ороход ахиц харагдахгүй (README-ийн 4-р хэсэг: Firebase холбох)."
    : "Тоглогчийн нэрээ сонгоно уу. Оноо, зоос, худалдаж авсан зүйлс тань Claude бүртгэлд тань хадгалагдаж, аль ч төхөөрөмжөөс ижил бүртгэлээрээ ороход үргэлжилнэ. Нэр тань шилдэг тоглогчдын жагсаалтад харагдана.";
  $("regPass").style.display = pw ? "block" : "none"; $("regPass").value = "";
  $("regPass").autocomplete = loginMode ? "current-password" : "new-password";
  $("regSwitch").style.display = pw ? "inline-block" : "none";
  $("regSwitch").textContent = loginMode ? "Шинээр бүртгүүлэх" : "Бүртгэлтэй юу? Нэвтрэх";
  $("regName").value = rename && Account.profile ? Account.profile.nickname : "";
  $("regGoogle").style.display = $("regOr").style.display = pw ? "" : "none"; $("regGoogle").disabled = false;
  if (pick) {
    $("regTitle").textContent = "Тоглогчийн нэрээ сонгоно уу"; $("regBtn").textContent = "Хадгалах"; $("regCancel").textContent = "Дараа";
    $("regSub").textContent = "Google-ээр нэвтэрлээ. Шилдэг тоглогчдын жагсаалтад харагдах нэрээ сонгоно уу. Gmail хаяг тань бусдад харагдахгүй.";
  }
  $("regErr").textContent = "";
  $("register").classList.add("show");
  setTimeout(() => $("regName").focus(), 50);
  showLocalAccounts(rename);
}
// Компьютер дээр шууд ажиллуулах үед: энэ браузерт өмнө бүртгүүлсэн хүмүүс нэрээ сонгоод нэвтэрнэ
async function showLocalAccounts(rename) {
  const box = $("regLocal");
  box.style.display = "none"; box.innerHTML = "";
  if (!Account.local || rename) return;
  const list = (await LocalUser.accounts()).filter(a => a.id !== Account.uid);
  if (!list.length) return;
  const title = document.createElement("div"); title.textContent = "Энэ компьютер дээр бүртгэлтэй бол нэрээ сонгоно уу:"; title.style.marginBottom = "6px";
  box.append(title);
  for (const a of list) {
    const b = document.createElement("button"); b.className = "small secondary"; b.style.margin = "3px";
    b.textContent = a.nickname || "Тоглогч";
    b.onclick = () => { LocalUser.switchTo(a.id); location.reload(); };
    box.append(b);
  }
  box.style.display = "block";
}
async function submitRegister() {
  const btn = $("regBtn"); btn.disabled = true; $("regErr").textContent = "";
  const name = $("regName").value, pass = $("regPass").value;
  const err = Account.pw && !Account.registered && !Account.signedInNoProfile ? await (loginMode ? Account.signIn(name, pass) : Account.signUp(name, pass)) : await Account.register(name);
  btn.disabled = false;
  if (err) { $("regErr").textContent = err; return; }
  $("register").classList.remove("show");
  Sfx.ensure(); Sfx.life();
}
function fmtDate(iso) { try { return new Date(iso).toLocaleDateString("mn-MN"); } catch (e) { return iso || ""; } }
function openProfile() {
  const p = Account.profile; if (!p) return;
  $("profName").textContent = "👤 " + p.nickname;
  const owned = [...HORSES, ...RIDERS, ...MAPS].filter(x => x.price === 0 || Shop.owned.includes(x.id)).length;
  const rows = [["Бүртгүүлсэн", fmtDate(p.createdAt)], ["Тоглолт", p.runs | 0], ["Рекорд", Score.high], ["Хамгийн урт комбо", p.bestCombo | 0],
    ["Нийт цуглуулсан зоос", p.totalCoins | 0], ["Одоо байгаа зоос", Shop.wallet], ["Нийт туулсан зай", Math.round(p.totalDistance || 0).toLocaleString("en-US") + " м"],
    ["Морь", Shop.horse.name], ["Хувцас", Shop.rider.name], ["Газар", Shop.map.name], ["Эзэмшиж буй зүйл", `${owned} / ${HORSES.length + RIDERS.length + MAPS.length}`]];
  const t = $("profTable"); t.innerHTML = "";
  for (const [k, v] of rows) { const tr = document.createElement("tr"); const a = document.createElement("td"); a.textContent = k; const b = document.createElement("td"); b.className = "num"; b.textContent = v; tr.append(a, b); t.append(tr); }
  $("profSignOut").style.display = Account.local || Account.pw ? "inline-block" : "none";
  $("profDelete").style.display = Account.registered ? "inline-block" : "none";
  $("profGoogle").style.display = Account.pw && FirebaseBackend.hasPassword && !FirebaseBackend.isGoogle ? "inline-block" : "none";
  $("profMsg").textContent = "";
  $("profRename").style.display = Account.pw ? "none" : "inline-block"; // нэвтрэх нэр нь бүртгэлийн түлхүүр тул Firebase дээр солихгүй
  $("profile").classList.add("show");
}
async function openBoard() {
  const t = $("boardTable"), pod = $("boardPodium"), me = $("boardMe");
  t.innerHTML = ""; pod.innerHTML = ""; me.innerHTML = ""; $("boardNote").textContent = "Ачааллаж байна…";
  $("board").classList.add("show");
  const esc = (x) => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const coat = (id) => { const h = HORSES.find(x => x.id === id) || (typeof COATS !== "undefined" && COATS.find(x => x.id === id)) || HORSES[0]; return { name: h.name, col: "rgb(" + h.body.map(v => Math.round(v * 255)).join(",") + ")" }; };
  try {
    const list = await Account.leaderboard();
    $("boardNote").textContent = list.length ? "" : "Одоохондоо бүртгэлтэй тоглогч алга. Анхных нь болоорой!";
    const MED = ["🥇", "🥈", "🥉"], ORDER = [1, 0, 2];
    // Шилдэг 3: тавцан
    ORDER.forEach(i => { const p = list[i]; if (!p) return; const c = coat(p.horse);
      const d = document.createElement("div"); d.className = "bd-pod p" + (i + 1) + (p.id === Account.uid ? " me" : "");
      d.innerHTML = `<div class="bd-medal">${MED[i]}</div><div class="bd-pname">${esc(p.nickname || "Тоглогч")}</div>
        <div class="bd-horse"><span class="bd-dot" style="background:${c.col}"></span>${esc(c.name)}</div>
        <div class="bd-pscore">${(p.highScore | 0).toLocaleString("en-US")}</div><div class="bd-step">${i + 1}</div>`;
      pod.append(d); });
    // 4-өөс доош
    list.slice(3).forEach((p, k) => { const i = k + 3, c = coat(p.horse);
      const r = document.createElement("div"); r.className = "bd-row" + (p.id === Account.uid ? " me" : "");
      r.innerHTML = `<span class="bd-rank">${i + 1}</span><span class="bd-name">${esc(p.nickname || "Тоглогч")}${typeof titleFor === "function" ? `<span class="bd-ttl">${esc(boardTitle(p))}${p.aimag ? " · " + esc(p.aimag) : ""}</span>` : ""}</span>
        <span class="bd-horse"><span class="bd-dot" style="background:${c.col}"></span>${esc(c.name)}</span><span class="bd-score">${(p.highScore | 0).toLocaleString("en-US")}</span>`;
      t.append(r); });
    const mine = list.findIndex(p => p.id === Account.uid);
    if (Account.uid) me.textContent = mine >= 0 ? `Таны байр: ${mine + 1}-р байр · ${(list[mine].highScore | 0).toLocaleString("en-US")} оноо` : "Та шилдэг 20-д хараахан ороогүй байна. Хичээгээрэй!";
  } catch (e) { $("boardNote").textContent = "Жагсаалтыг ачаалж чадсангүй."; }
}
$("helpBtn").onclick = () => { $("settings").classList.remove("show"); $("help").classList.add("show"); };
$("settingsBtn").onclick = () => { refreshMenu(); $("settings").classList.add("show"); };
$("settingsClose").onclick = () => $("settings").classList.remove("show");
$("researchBtn").onclick = () => { refreshMenu(); $("researchPid").textContent = "Оролцогч: " + Logger.pid; $("research").classList.add("show"); };
$("researchClose").onclick = () => $("research").classList.remove("show");
$("pauseHelpBtn").onclick = () => $("help").classList.add("show");
$("helpClose").onclick = () => $("help").classList.remove("show");
$("acctReg").onclick = () => openRegister(false);
$("acctProfile").onclick = openProfile;
$("acctBoard").onclick = openBoard;
$("regBtn").onclick = submitRegister;
$("regName").addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { if (Account.pw && !Account.registered) $("regPass").focus(); else submitRegister(); } });
$("regPass").addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") submitRegister(); });
$("regSwitch").onclick = () => openRegister(false, !loginMode);
$("regCancel").onclick = () => $("register").classList.remove("show");
// Google-ээр нэвтрэх
$("regGoogle").onclick = async () => {
  const b = $("regGoogle"); b.disabled = true; $("regErr").textContent = "";
  const r = await Account.signInGoogle();
  b.disabled = false;
  if (r === "redirect") return;                       // вэб: Google-ийн хуудас руу шилжинэ
  if (r === "pickName") { openRegister(false); return; }
  if (r) { $("regErr").textContent = r; return; }
  $("register").classList.remove("show"); Sfx.ensure(); Sfx.life();
};
// Нэр + нууц үгтэй бүртгэлд Google холбох
$("profGoogle").onclick = async () => {
  $("profGoogle").disabled = true; $("profMsg").textContent = "";
  const err = await Account.linkGoogle();
  $("profGoogle").disabled = false;
  $("profMsg").textContent = err || "Google хаяг холбогдлоо. Дараа нь «Google-ээр нэвтрэх» товчоор орж болно.";
  if (!err) $("profGoogle").style.display = "none";
};
$("profRename").onclick = () => { $("profile").classList.remove("show"); openRegister(true); };
$("profClose").onclick = () => $("profile").classList.remove("show");
$("profSignOut").onclick = async () => { $("profSignOut").disabled = true; await Account.signOut(); location.reload(); };
// Бүртгэл устгах: нууц үгээр баталгаажуулаад бүх өгөгдлийг устгана
$("profDelete").onclick = () => {
  $("delPass").value = ""; $("delErr").textContent = ""; $("delConfirm").disabled = false;
  const googleOnly = Account.pw && !FirebaseBackend.hasPassword && FirebaseBackend.isGoogle;
  $("delPass").style.display = Account.pw && !googleOnly ? "" : "none";
  if (googleOnly) $("delErr").textContent = "«Бүрмөсөн устгах» дарахад Google хаягаараа дахин баталгаажуулна.";
  $("profile").classList.remove("show"); $("delAcc").classList.add("show");
};
$("delCancel").onclick = () => $("delAcc").classList.remove("show");
$("delConfirm").onclick = async () => {
  $("delConfirm").disabled = true; $("delErr").textContent = "Устгаж байна…";
  const err = await Account.deleteAccount($("delPass").value);
  if (err) { $("delErr").textContent = err; $("delConfirm").disabled = false; return; }
  $("delErr").textContent = "Бүртгэл устгагдлаа."; setTimeout(() => location.reload(), 900);
};
$("privacyBtn").onclick = () => { location.href = "privacy.html"; };
// Хуудсыг хаах, өөр апп руу шилжих үед сүүлийн өөрчлөлтийг серверт хадгална
document.addEventListener("visibilitychange", () => { if (document.hidden) Account.save(); });
$("boardClose").onclick = () => $("board").classList.remove("show");

function refreshOver() {
  $("overScore").textContent = "Оноо: " + Score.score;
  $("overStats").textContent = `${Math.floor(Score.distance)} м · Зоос: ${Score.coins} · Рекорд: ${Score.high}`;
  $("overNew").style.display = Score.newHigh ? "block" : "none";
  $("overWallet").textContent = `+${Score.coins} зоос · Нийт: ${Shop.wallet}` + (Score.ingots ? ` · +${Score.ingots} алтан ембүү` : "");
  refreshSaveNote();
  const R = Race.result;
  $("overRace").textContent = R ? (R.place ? `${R.place}-р байр · ${R.title}` : R.title) + (R.coins ? ` · +${R.coins} зоос` : "") : "";
  if (Share.vs) $("overStats").textContent += Score.score > Share.vs.score ? ` · ${Share.vs.name}-г давлаа!` : ` · ${Share.vs.name}: ${Share.vs.score}`;
}
$("playBtn").onclick = () => Game.startRun(Game.selectedAdaptive);
let shopTab = "horse";
function renderShop() {
  $("shopWallet").textContent = `Зоос: ${Shop.wallet} · Алтан ембүү: ${Shop.ingots}`;
  $("tabHorse").classList.toggle("active", shopTab === "horse");
  $("tabRider").classList.toggle("active", shopTab === "rider");
  $("tabMap").classList.toggle("active", shopTab === "map");
  $("tabPerk").classList.toggle("active", shopTab === "perk");
  $("tabTrain").classList.toggle("active", shopTab === "train");
  const grid = $("shopGrid"); grid.innerHTML = "";
  // Уяа сойлгын таб: барааны торыг нууж, сойлгын жагсаалтыг харуулна
  const isTrain = shopTab === "train";
  grid.style.display = isTrain ? "none" : "";
  $("trainSec").style.display = isTrain ? "flex" : "none";
  if (isTrain) { if (typeof ProgUI !== "undefined") ProgUI.renderTrain(); return; }
  if (shopTab === "perk") { renderPerks(grid); return; }
  const list = shopTab === "horse" ? HORSES : shopTab === "rider" ? RIDERS : MAPS;
  const equippedId = shopTab === "horse" ? Shop.horseId : shopTab === "rider" ? Shop.riderId : Shop.mapId;
  const season = currentSeason();
  for (const item of list) {
    const card = document.createElement("div");
    card.className = "card" + (item.id === equippedId ? " equipped" : "");
    const cv = document.createElement("canvas"); cv.width = 260; cv.height = 220;
    const pc = cv.getContext("2d");
    if (shopTab === "map") drawMapPreview(pc, item);
    else {
      const sc = 92, ox = 130, oy = 205;
      const horse = shopTab === "horse" ? item : Shop.horse, rider = shopTab === "rider" ? item : Shop.rider;
      const cx = typeof FigSprite !== "undefined" && FigSprite.ready ? (FIG_X0 + FIG_X1) / 2 : 0.05;   // зураг картын голд байх
      pc.save(); pc.translate(ox - cx * sc, oy); pc.scale(sc, -sc); drawFigure(pc, horse, rider, 0.6, 0); pc.restore();
    }
    const name = document.createElement("div"); name.className = "name"; name.textContent = item.name;
    card.append(cv, name);
    const price = shopTab === "map" ? mapPrice(item) : skinPrice(item);
    if (item.holiday) {
      const on = holidayActive(item.holiday), b = document.createElement("div"); b.className = "badge";
      b.textContent = on ? `${HOLIDAYS[item.holiday].name} · Баярын −30%` : `Тусгай · ${HOLIDAYS[item.holiday].name}`;
      if (!on) { b.style.background = "rgba(255,255,255,.18)"; b.style.color = "#fff"; }
      card.append(b);
      if (item.desc && shopTab !== "map") { const d = document.createElement("div"); d.className = "desc"; d.textContent = item.desc; card.append(d); }
    }
    if (item.legend) {
      const b = document.createElement("div"); b.className = "badge legend"; b.textContent = "✨ Онцгой зүс"; card.append(b);
      const d = document.createElement("div"); d.className = "desc"; d.textContent = item.desc; card.append(d);
      card.classList.add("legend-card");
    }
    if (shopTab === "map") {
      if (item.promoFree && !Shop.owned.includes(item.id)) {
        const b = document.createElement("div"); b.className = "badge"; b.textContent = "Түр үнэгүй!"; card.append(b);
      }
      if (item.season && !item.promoFree) {
        const b = document.createElement("div"); b.className = "badge";
        b.textContent = item.season === season && item.price > 0 ? `${SEASON_NAMES[item.season]} · Энэ улирлын −30%` : SEASON_NAMES[item.season];
        if (!(item.season === season && item.price > 0)) { b.style.background = "rgba(255,255,255,.18)"; b.style.color = "#fff"; }
        card.append(b);
      }
      const d = document.createElement("div"); d.className = "desc"; d.textContent = item.desc; card.append(d);
    }
    if (shopTab === "horse" && typeof HORSE_ABIL !== "undefined" && HORSE_ABIL[item.id]) {
      const d = document.createElement("div"); d.className = "desc"; d.textContent = HORSE_ABIL[item.id].name + ": " + HORSE_ABIL[item.id].desc; card.append(d);
    }
    const btn = document.createElement("button");
    if (item.id === equippedId) { btn.textContent = "Сонгогдсон"; btn.disabled = true; btn.className = "secondary"; }
    else if (item.legend && !Shop.isOwned(item)) { btn.textContent = `🔒 ${item.how} · ${Legend.progress(item)}`; btn.disabled = true; btn.className = "secondary lock"; }
    else if (Shop.isOwned(item)) { btn.textContent = "Сонгох"; btn.className = "secondary"; btn.onclick = () => { Shop.equip(shopTab, item); Account.save(true); renderShop(); }; }
    else {
      const fmt = n => n.toLocaleString("en-US").replace(/,/g, " ");
      const label = price !== item.price ? `<span class="old">${fmt(item.price)}</span>${fmt(price)} зоос` : `${fmt(price)} зоос`;
      if (price === 0) { btn.innerHTML = `Үнэгүй авах · <span class="old">${item.price}</span>`; btn.onclick = () => { if (Shop.buy(item, 0)) { Shop.equip(shopTab, item); Account.save(true); Sfx.ensure(); Sfx.life(); } renderShop(); }; }
      else if (Shop.wallet >= price) { btn.innerHTML = "Авах · " + label; btn.onclick = () => { if (Shop.buy(item, price)) { Shop.equip(shopTab, item); Account.save(true); Sfx.ensure(); Sfx.life(); } renderShop(); }; }
      else { btn.innerHTML = label; btn.disabled = true; }
    }
    card.append(btn); grid.append(card);
  }
}
function renderPerks(grid) {
  const note = document.createElement("div"); note.className = "perk-note";
  note.textContent = `Эрхийг зоосоор биш алтан ембүүгээр авна. Танд ${Shop.ingots} алтан ембүү байна. Ембүү тоглолтын үеэр минут орчимд нэг удаа өндөрт гарч ирдэг — үсэрч аваарай. Наадмын уралдаанд түрүүлбэл бас нэгийг авна.`;
  grid.append(note);
  for (const p of PERKS) {
    const card = document.createElement("div"); card.className = "card";
    const icon = document.createElement("div"); icon.textContent = p.icon;
    icon.style.cssText = "font-size:44px;height:70px;display:flex;align-items:center;justify-content:center";
    const name = document.createElement("div"); name.className = "name"; name.textContent = p.name;
    const d = document.createElement("div"); d.className = "desc"; d.textContent = p.desc;
    const info = document.createElement("div"); info.className = "badge";
    card.append(icon, name, d, info);
    const price = Shop.perkPrice(p);
    if (p.kind === "upgrade") {
      const lv = Shop.level(p.id);
      info.textContent = `Түвшин ${lv} / ${p.prices.length}`;
      if (lv === 0) { info.style.background = "rgba(255,255,255,.18)"; info.style.color = "#fff"; }
    } else {
      const n = Shop.inv[p.id] | 0;
      info.textContent = (n ? `Байгаа: ${n}` : "Байхгүй") + ((Shop.bought[p.id] | 0) ? ` · ${Shop.bought[p.id]} удаа авсан` : "");
      if (!n) { info.style.background = "rgba(255,255,255,.18)"; info.style.color = "#fff"; }
      if (n) {
        const t = document.createElement("button"); t.className = "small secondary";
        t.textContent = Shop.armed[p.id] ? "✓ Дараагийн тоглолтод ашиглана" : "Хадгалж байна (дарж асаа)";
        t.onclick = () => { Shop.armed[p.id] = !Shop.armed[p.id]; Shop.savePerks(); Account.save(false); renderShop(); };
        card.append(t);
      }
    }
    const btn = document.createElement("button");
    if (price === null) { btn.textContent = "Дээд түвшин"; btn.disabled = true; btn.className = "secondary"; }
    else if (Shop.ingots >= price) { btn.textContent = `Авах · ${price} ембүү`; btn.onclick = () => { if (Shop.buyPerk(p)) { Account.save(false); Sfx.ensure(); Sfx.life(); } renderShop(); }; }
    else { btn.textContent = `${price} алтан ембүү`; btn.disabled = true; }
    card.append(btn); grid.append(card);
  }
}
function drawMapPreview(pc, m) {
  const sc = 26, ox = 130, oy = 160, Wc = 260, Hc = 220;
  pc.fillStyle = rgb(m.sky); pc.fillRect(0, 0, Wc, Hc);
  pc.fillStyle = rgb(m.hill);
  if (m.city) {
    for (const [x, w, h] of [[-4.5, 2.2, 4], [-2, 1.8, 5.5], [0.5, 2.4, 3.5], [3, 1.6, 6], [5, 2.2, 4.5]]) {
      pc.fillStyle = h > 5 ? "#5d6670" : rgb(m.hill); pc.fillRect(ox + (x - w / 2) * sc, oy - h * sc, w * sc, h * sc);
      pc.fillStyle = "rgba(255,236,170,.7)";
      for (let r = 0.6; r < h - 0.4; r += 0.7) for (let k = -w / 2 + 0.4; k < w / 2 - 0.3; k += 0.6) pc.fillRect(ox + (x + k) * sc, oy - r * sc - 0.3 * sc, 0.25 * sc, 0.3 * sc);
    }
  } else
  for (const [x, w, h] of [[-4, 6, 3], [1, 7, 4], [6, 6, 3]]) { pc.beginPath(); pc.ellipse(ox + x * sc, oy, w * sc / 2, h * sc / 2, 0, 0, Math.PI * 2); pc.fill(); }
  pc.fillStyle = rgb(m.ground); pc.fillRect(0, oy, Wc, Hc - oy);
  const P = (bx) => ({
    path: fn => { pc.save(); pc.translate(ox + bx * sc, oy); pc.scale(sc, -sc); fn(pc); pc.restore(); },
    r: (dx, dy, w, h, c) => { pc.fillStyle = c; pc.fillRect(ox + (bx + dx - w / 2) * sc, oy - (dy + h / 2) * sc, w * sc, h * sc); },
    e: (dx, dy, w, h, c) => { pc.fillStyle = c; pc.beginPath(); pc.ellipse(ox + (bx + dx) * sc, oy - dy * sc, w * sc / 2, h * sc / 2, 0, 0, Math.PI * 2); pc.fill(); }
  });
  drawObstacle(m.easy[0], P(-3.2), 0.3, null);
  drawObstacle(m.mid, P(0.2), 0.3, null);
  drawObstacle(m.duck, P(3.4), 0.3, null);
  if (m.weather) {
    const col = { leaves: "#e0812a", sakura: "#ffc4d6", snow: "#ffffff", rain: "#cfe6ff", sand: "#d8b77a", smog: "rgba(140,138,130,.6)" }[m.weather];
    pc.fillStyle = col;
    for (let i = 0; i < 26; i++) { const x = (i * 97) % Wc, y = (i * 53) % (oy - 10); pc.fillRect(x, y, m.weather === "rain" ? 2 : 5, m.weather === "rain" ? 9 : 4); }
  }
}
$("shopBtn").onclick = () => { shopTab = "horse"; renderShop(); $("shop").classList.add("show"); };
$("tabHorse").onclick = () => { shopTab = "horse"; renderShop(); };
$("tabRider").onclick = () => { shopTab = "rider"; renderShop(); };
$("tabMap").onclick = () => { shopTab = "map"; renderShop(); };
$("tabPerk").onclick = () => { shopTab = "perk"; renderShop(); };
$("tabTrain").onclick = () => { shopTab = "train"; renderShop(); };
$("closeShop").onclick = () => { $("shop").classList.remove("show"); refreshMenu(); };
function refreshMute() { $("muteBtn").textContent = Sfx.muted ? "🔇" : "🔊"; }
$("muteBtn").onclick = () => { Sfx.muted = !Sfx.muted; store.set("morin_muted", Sfx.muted ? "1" : "0"); Sfx.ensure(); refreshMute(); };
refreshMute();
$("condBtn").onclick = () => { Game.selectedAdaptive = !Game.selectedAdaptive; refreshMenu(); };
$("nyBtn").onclick = () => NewYear.toggle();
$("quizBtn").onclick = () => Quiz.open();
$("quizClose").onclick = () => Quiz.close();
$("quizBoard").onclick = () => { Quiz.close(); ProgUI.boardTab("q"); };
$("dailyBtn").onclick = () => Daily.open();
$("dailyClose").onclick = () => { $("daily").classList.remove("show"); refreshMenu(); };
$("modeBtn").onclick = () => Race.toggle();
$("musicBtn").onclick = () => { Sfx.ensure(); Music.toggle(); };
$("eyeBtn").onclick = () => { Eye.toggle(); refreshMenu(); };
$("showDash").onclick = () => { $("research").classList.remove("show"); Dash.open(); };
$("adminBtn").onclick = () => window.open("admin.html", "_blank", "noopener");
$("dashClose").onclick = () => $("dash").classList.remove("show");
$("shareBtn").onclick = () => Share.send();
for (const b of document.querySelectorAll("#survey .scale button")) b.onclick = () => Survey.pick(b.parentNode.dataset.k, +b.dataset.v);
$("dbgBtn").onclick = () => { CFG.ShowDebugOverlay = !CFG.ShowDebugOverlay; store.set("morin_debug", CFG.ShowDebugOverlay ? "1" : "0"); refreshMenu(); };
$("acctNote").onclick = () => $("acctNote").classList.toggle("open");
// Esc: нээлттэй цонхыг (дэлгүүр, тохиргоо г.м.) хаана. Тоглолтын үеийн түр зогсоолтод нөлөөлөхгүй
window.addEventListener("keydown", e => {
  if (e.code !== "Escape") return;
  const open = [...document.querySelectorAll(".overlay.screen.show")].pop();
  if (!open) return;
  const back = open.querySelector(".back, .bd-x");
  if (back) { back.click(); Input._queuedPause = false; }
});
$("newPid").onclick =() => { Logger.newParticipant(); refreshMenu(); $("researchPid").textContent = "Оролцогч: " + Logger.pid + " (шинэ)"; };
$("pauseBtn").onclick = () => Game.pause();
$("resumeBtn").onclick = () => Game.resume();
$("pauseMenuBtn").onclick = () => Game.goToMenu();
$("againBtn").onclick = () => Game.startRun(Game.lastAdaptive);
$("overMenuBtn").onclick = () => Game.goToMenu();
$("showLog").onclick = () => { $("research").classList.remove("show"); $("logBox").value = Logger.csv(); $("logBox").style.display = "block"; $("copyMsg").textContent = ""; $("log").classList.add("show"); };
$("closeLog").onclick = () => $("log").classList.remove("show");
$("clearLog").onclick = () => { store.set("morin_runs_csv", ""); $("logBox").value = Logger.csv(); };
$("copyLog").onclick = async () => {
  try { await navigator.clipboard.writeText(Logger.csv()); $("copyMsg").textContent = "Хуулагдлаа."; }
  catch (e) { $("logBox").select(); $("copyMsg").textContent = "Текстийг сонгосон. Ctrl+C / Copy дарна уу."; }
};
document.addEventListener("visibilitychange", () => { if (document.hidden) Game.pause(); });

// Хэл сонгох (js/i18n.js)
// Хэл сонгох: товчлол бүхий өнгөт тэмдэгтэй хэлний товчнууд (нэр нь тухайн хэлээрээ)
const LANG_UI = [
  ["mn", "МН", "Монгол", "#c4272f"], ["mvs", "ᠮᠣ", "ᠮᠣᠩᠭᠣᠯ", "#8a5a2b"], ["en", "EN", "English", "#2f5fb3"], ["ru", "RU", "Русский", "#3a7d44"],
  ["zh", "中", "中文", "#d23b2a"], ["ko", "한", "한국어", "#3b6fd6"], ["ja", "日", "日本語", "#c0396b"],
];
function renderLangPick() {
  const box = $("langPick"); box.innerHTML = "";
  for (const [id, code, name, col] of LANG_UI) {
    if (!LANGS_READY.includes(id)) continue;
    const b = document.createElement("button"); b.type = "button"; b.className = "lp" + (I18N.lang === id ? " on" : ""); b.dataset.noi18n = "";
    b.setAttribute("role", "radio"); b.setAttribute("aria-checked", I18N.lang === id ? "true" : "false"); b.lang = id === "mvs" ? "mn-Mong" : id;
    const ic = document.createElement("span"); ic.className = "lp-ic"; ic.style.background = col; ic.textContent = code;
    const nm = document.createElement("span"); nm.className = "lp-nm"; nm.textContent = name;
    b.append(ic, nm);
    b.title = name;
    if (I18N.lang === id) $("langCur").textContent = ": " + name;
    b.onclick = async () => { if (I18N.lang === id) return; await I18N.set(id); renderLangPick(); };
    box.append(b);
  }
}
renderLangPick();
