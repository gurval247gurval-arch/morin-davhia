// scripts/build-www.mjs — Апп-д орох вэб файлуудыг www/ хавтсанд хуулна (Capacitor үүнийг ашиглана).
// Ажиллуулах: npm run build
import { cpSync, rmSync, mkdirSync, existsSync } from "node:fs";

const OUT = "www";
const FILES = ["index.html", "privacy.html", "manifest.webmanifest", "LICENSE"];
const DIRS = ["css", "js", "img", "icons", "lang", "music"];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const f of FILES) cpSync(f, `${OUT}/${f}`);
for (const d of DIRS) if (existsSync(d)) cpSync(d, `${OUT}/${d}`, { recursive: true });
// sw.js-ийг хуулахгүй: апп дотор файлууд аль хэдийн төхөөрөмж дээр байгаа тул service worker хэрэггүй.
console.log(`✔ ${OUT}/ бэлэн: ${[...FILES, ...DIRS].join(", ")}`);
