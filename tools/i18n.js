// tools/i18n.js — тоглоомын орчуулгын хэрэгсэл (node tools/i18n.js <команд>)
//   extract  — JS (TypeScript задлагчаар) ба index.html-ээс монгол бичвэрийг цуглуулж,
//              tools/i18n/catalog.json-д шинэ мөрүүдийг нэмнэ; орчуулаагүйг tools/i18n/todo-<хэл>.txt-д гаргана
//   import <хэл> <файл>  — "дугаар|орчуулга" мөрүүдийг (todo файлын дугаараар) каталогт оруулна
//   build    — каталогоос lang/<хэл>.js файлуудыг үүсгэнэ
// Хувьсагч: {0}, {1} (эсвэл {name}) — эх ба орчуулгад ижил байх ёстой.
// TypeScript хэрэгтэй: npm i -g typescript (эсвэл NODE_PATH-д)
const ts = require("typescript"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const CYR = /[А-Яа-яЁёӨөҮү]/;
function extract() {
const out = new Map();   // mn → {files:Set}
function add(s, file) {
  s = s.replace(/\s+/g, " ").trim();
  if (!CYR.test(s)) return;
  // HTML агуулсан бол шошгоор хувааж текст хэсгүүдийг тусад нь
  if (/<[a-zA-Z\/][^>]*>/.test(s)) { for (const part of s.split(/<[^>]+>/)) add(part, file); return; }
  s = s.replace(/&nbsp;/g, " ").trim();
  if (!CYR.test(s)) return;
  // зөвхөн {n} ба тэмдэгт бол алгасна
  if (!CYR.test(s.replace(/\{\d+\}/g, ""))) return;
  if (!out.has(s)) out.set(s, new Set()); out.get(s).add(file);
}
function isConsole(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isCallExpression(p)) { const e = p.expression.getText(); if (/^console\.|^new Error|^Error/.test(e)) return true; }
    if (ts.isThrowStatement(p) || ts.isNewExpression(p) && /Error/.test(p.expression.getText())) return true;
    if (ts.isBlock(p) || ts.isSourceFile(p)) return false;
  }
  return false;
}
// node → загвар мөр ({n}-тэй) эсвэл null
function tpl(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return { s: node.text, n: 0 };
  if (ts.isTemplateExpression(node)) {
    let s = node.head.text, n = 0;
    for (const sp of node.templateSpans) { const inner = tpl(sp.expression); s += (inner && !CYR.test(inner.s) ? `{${n++}}` : `{${n++}}`) + sp.literal.text; }
    return { s, n };
  }
  if (ts.isParenthesizedExpression(node)) return tpl(node.expression);
  return null;
}
function concat(node) {   // "a" + x + "b" → "a{0}b"
  const parts = [];
  (function flat(n) { if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) { flat(n.left); flat(n.right); } else parts.push(n); })(node);
  let s = "", k = 0, any = false;
  for (const p of parts) { const t = tpl(p); if (t && (ts.isStringLiteral(p) || ts.isNoSubstitutionTemplateLiteral(p))) { s += t.s; any = true; } else if (t) { s += t.s.replace(/\{(\d+)\}/g, () => `{${k++}}`); any = true; } else s += `{${k++}}`; }
  return any ? s : null;
}
const files = fs.readdirSync(path.join(ROOT, "js")).filter(f => f.endsWith(".js") && f !== "i18n.js").map(f => "js/" + f);
for (const f of files) {
  const src = ts.createSourceFile(f, fs.readFileSync(path.join(ROOT, f), "utf8"), ts.ScriptTarget.Latest, true);
  (function visit(node) {
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken && !(ts.isBinaryExpression(node.parent) && node.parent.operatorToken.kind === ts.SyntaxKind.PlusToken)) {
      const s = concat(node); if (s && CYR.test(s) && !isConsole(node)) add(s, f);
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) {
      if (!isConsole(node)) {
        const t = tpl(node); if (t) {
          add(t.s, f);
          // хувьсагчгүй хэсгүүдийг ч тусад нь (DOM-д тусдаа зангилаа болж болно)
          if (ts.isTemplateExpression(node)) { add(node.head.text, f); for (const sp of node.templateSpans) add(sp.literal.text, f); }
        }
      }
      if (!ts.isTemplateExpression(node)) return;
    }
    ts.forEachChild(node, visit);
  })(src);
}
// index.html
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
for (const m of html.matchAll(/>([^<]+)</g)) add(m[1], "index.html");
for (const m of html.matchAll(/\b(?:placeholder|title|aria-label|alt|content|value)="([^"]*)"/g)) add(m[1], "index.html");
return [...out.entries()].map(([mn, fs_]) => ({ mn, files: [...fs_] }));
}

const CAT = path.join(__dirname, "i18n", "catalog.json"), LANGS = ["mvs", "en", "ru", "zh", "ko", "ja"];
const load = () => fs.existsSync(CAT) ? JSON.parse(fs.readFileSync(CAT, "utf8")) : {};
const save = c => fs.writeFileSync(CAT, JSON.stringify(c, null, 1) + "\n");
const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(",");
const [cmd, a1, a2] = process.argv.slice(2);
if (cmd === "extract") {
  const list = extract(), c = load(), seen = new Set();
  for (const x of list) { seen.add(x.mn); if (!c[x.mn]) c[x.mn] = {}; }
  let stale = 0; for (const k in c) if (!seen.has(k)) { c[k]._unused = true; stale++; } else delete c[k]._unused;
  save(c);
  const keys = Object.keys(c).filter(k => !c[k]._unused);
  fs.writeFileSync(path.join(__dirname, "i18n", "src.txt"), keys.map((k, i) => i + "|" + k).join("\n") + "\n");
  for (const l of LANGS) { const todo = keys.map((k, i) => [i, k]).filter(([, k]) => c[k][l] == null); fs.writeFileSync(path.join(__dirname, "i18n", `todo-${l}.txt`), todo.map(([i, k]) => i + "|" + k).join("\n") + (todo.length ? "\n" : "")); console.log(l, "орчуулаагүй:", todo.length); }
  console.log("нийт", keys.length, "мөр; ашиглагдахгүй болсон", stale);
} else if (cmd === "import") {
  const c = load(), keys = Object.keys(c).filter(k => !c[k]._unused); let n = 0, bad = 0;
  // хөрвүүлэгч цифрийг монгол (᠐–᠙) эсвэл бүтэн өргөнтэй болгосон бол буцаана; "｜" → "|"
  const digits = t => t.replace(/[\u1810-\u1819]/g, c => String(c.charCodeAt(0) - 0x1810)).replace(/[０-９]/g, c => String(c.charCodeAt(0) - 0xFF10));
  for (let line of fs.readFileSync(a2, "utf8").split("\n")) {
    line = line.replace(/^\s*([\u1810-\u1819０-９\d]+)\s*[|｜]\s*/, (_, n) => digits(n) + "|").replace(/\{([\u1810-\u1819０-９\d]+)\}/g, (_, n) => "{" + digits(n) + "}").trimEnd();
    const m = line.match(/^(\d+)\|(.*)$/); if (!m) continue;
    const k = keys[+m[1]]; if (k === undefined) { console.warn("дугаар алга:", m[1]); bad++; continue; }
    const t = m[2].replace(/\\n/g, "\n");
    if (ph(k) !== ph(t)) { console.warn("хувьсагч таарахгүй:", m[1], k, "→", t); bad++; continue; }
    c[k][a1] = t; n++;
  }
  save(c); console.log(a1, n, "мөр оруулав,", bad, "алдаатай");
} else if (cmd === "build") {
  const c = load(); fs.mkdirSync(path.join(ROOT, "lang"), { recursive: true });
  for (const l of LANGS) {
    const d = {}; for (const k in c) if (!c[k]._unused && c[k][l] != null) d[k] = c[k][l];
    fs.writeFileSync(path.join(ROOT, "lang", l + ".js"), `// Автоматаар үүсгэсэн (node tools/i18n.js build). Засахдаа tools/i18n/catalog.json-ийг засна.\n(window.I18N_DATA = window.I18N_DATA || {})[${JSON.stringify(l)}] = ${JSON.stringify(d)};\nif (typeof I18N !== "undefined" && I18N.lang === ${JSON.stringify(l)}) I18N.build();\n`);
    console.log(l, Object.keys(d).length);
  }
} else console.log("node tools/i18n.js extract | import <хэл> <файл> | build");
