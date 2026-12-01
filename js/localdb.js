// js/localdb.js — Claude.ai-аас гадуур (Visual Studio, браузерт шууд нээх) ажиллах үеийн өгөгдлийн сан
"use strict";

// =====================================================================
// Тоглоом claude.ai дээр байршуулагдсан үед бүртгэл серверт хадгалагдана.
// Компьютер дээрээ шууд нээх үед (file:// эсвэл Live Server) сервер байхгүй тул
// яг ижил API-тай энэхүү орлуулагчаар бүртгэлийг энэ браузерийн localStorage-д хадгална.
// Нэг компьютер дээр олон хүн өөр өөрийн нэрээр бүртгүүлж, солин нэвтэрч болно.
// =====================================================================
const LocalDb = (() => {
  const KEY = "morin_localdb";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* хадгалах зай дүүрсэн эсвэл хаалттай */ } };
  const clone = v => JSON.parse(JSON.stringify(v));
  const snap = (path, data) => ({ id: path.split("/").pop(), exists: data !== undefined, data: () => (data === undefined ? undefined : clone(data)) });

  function doc(path) {
    return {
      id: path.split("/").pop(),
      path,
      async get() { return snap(path, load()[path]); },
      async set(data) { const d = load(); d[path] = clone(data); save(d); },
      async update(data) {
        const d = load();
        if (!(path in d)) throw { code: "invalid_argument", message: "document does not exist" };
        d[path] = Object.assign(d[path], clone(data)); save(d);
      },
      async delete() { const d = load(); delete d[path]; save(d); },
      async acquire() { return { acquired: true }; } // нэг браузерт өрсөлдөгч байхгүй
    };
  }

  function collection(path) {
    const depth = path.split("/").length + 1;
    let field = null, dir = "asc", n = 1000;
    const q = {
      path,
      orderBy(f, d2 = "asc") { field = f; dir = d2; return q; },
      limit(k) { n = k; return q; },
      async get() {
        const d = load();
        let docs = Object.keys(d)
          .filter(k => k.startsWith(path + "/") && k.split("/").length === depth)
          .map(k => snap(k, d[k]));
        if (field) docs.sort((a, b) => ((a.data()[field] || 0) - (b.data()[field] || 0)) * (dir === "desc" ? -1 : 1));
        docs = docs.slice(0, n);
        return { docs, size: docs.length, empty: docs.length === 0 };
      },
      doc: id => doc(path + "/" + id)
    };
    return q;
  }

  return { doc, collection };
})();

// Энэ браузер дээрх идэвхтэй хэрэглэгч
const LocalUser = {
  KEY: "morin_local_uid",
  newId() { return "L" + Math.random().toString(36).slice(2, 10); },
  id() {
    let u = store.get(this.KEY, "");
    if (!u) { u = this.newId(); store.set(this.KEY, u); }
    return u;
  },
  switchTo(uid) { store.set(this.KEY, uid); },
  signOut() {
    store.set(this.KEY, this.newId());
    // Дараагийн хүнд өмнөх хүний зоос, бараа шилжихгүйн тулд энэ браузерийн нөөц хуулбарыг цэвэрлэнэ
    for (const k of ["morin_wallet", "morin_owned", "morin_horse", "morin_rider", "morin_map", "morin_high_score", "morin_inv", "morin_armed", "morin_upg"]) store.set(k, "");
  },
  async accounts() {
    const s = await LocalDb.collection("players").get();
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  }
};
