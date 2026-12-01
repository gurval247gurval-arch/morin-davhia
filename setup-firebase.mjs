// setup-firebase.mjs — Морин давхиа-г Firebase төсөлтэй холбох нэг удаагийн скрипт
//
// Ажиллуулах (MorinDavhia хавтас дотор, Node.js 18+ хэрэгтэй):
//     node setup-firebase.mjs
//
// Хийх зүйл:
//   1. Firebase CLI-д нэвтэрнэ (браузер нээгдэнэ; аль хэдийн нэвтэрсэн бол алгасна)
//   2. morin-aylal-1e99a төсөлд "Morin Davhia" нэртэй Web апп бүртгэнэ (байвал дахин ашиглана)
//   3. Аппын тохиргоог авч js/firebase-config.js-д бичнэ
//   4. Firestore өгөгдлийн сан байхгүй бол үүсгэнэ (Standard, asia-east2)
//   5. Email/Password ба Anonymous нэвтрэлтийг асааж, firestore.rules-ийг байршуулна
//   6. (Сонголтоор) --hosting гэж нэмбэл тоглоомыг https://morin-aylal-1e99a.web.app руу байршуулна
import { execSync } from "node:child_process";
import fs from "node:fs";

const PROJECT = "morin-aylal-1e99a";
const APP_NAME = "Morin Davhia";
const LOCATION = "asia-east2";          // Хонконг — Монголд ойрхон бүс
const CLI = "npx -y firebase-tools@latest";

const run = cmd => execSync(`${CLI} ${cmd}`, { stdio: "inherit" });
const json = cmd => {
  const out = execSync(`${CLI} ${cmd} --project ${PROJECT} --json`, { encoding: "utf8", stdio: ["inherit", "pipe", "inherit"] });
  const r = JSON.parse(out.slice(out.indexOf("{")));
  if (r.status !== "success") throw new Error(`${cmd}: ${r.error || out}`);
  return r.result;
};
const step = s => console.log(`\n=== ${s} ===`);

step("1. Firebase-д нэвтрэх");
run("login");

step("2. Web апп бүртгэх");
let app = (json("apps:list WEB") || []).find(a => a.displayName === APP_NAME);
if (app) console.log(`Өмнө бүртгэсэн апп олдлоо: ${app.appId}`);
else { app = json(`apps:create WEB "${APP_NAME}"`); console.log(`Шинэ апп бүртгэлээ: ${app.appId}`); }

step("3. Аппын тохиргоог кодонд бичих");
const sdk = json(`apps:sdkconfig WEB ${app.appId}`);
const cfg = sdk.sdkConfig || JSON.parse(String(sdk.fileContents).match(/\{[\s\S]*\}/)[0]);
const keep = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];
const obj = Object.fromEntries(keep.filter(k => cfg[k]).map(k => [k, cfg[k]]));
const file = fs.existsSync("js/firebase-config.js") ? "js/firebase-config.js" : "index.html";   // задалсан код эсвэл нэг файлтай хувилбар
let src = fs.readFileSync(file, "utf8");
src = src.replace(/const FIREBASE_CONFIG = (null|\{[\s\S]*?\n\});/, `const FIREBASE_CONFIG = ${JSON.stringify(obj, null, 2)};`);
fs.writeFileSync(file, src);
console.log(`${file} шинэчлэгдлээ (projectId: ${obj.projectId}, appId: ${obj.appId})`);

step("4. Firestore өгөгдлийн сан");
const dbs = json("firestore:databases:list") || [];
const list = Array.isArray(dbs) ? dbs : (dbs.databases || []);
if (list.some(d => String(d.name || "").endsWith("/(default)"))) console.log("(default) өгөгдлийн сан байна.");
else run(`firestore:databases:create "(default)" --location ${LOCATION} --edition standard --project ${PROJECT}`);

step("5. Нэвтрэлт (Email/Password, Anonymous) ба хамгаалалтын дүрэм");
try { run(`deploy --only auth --project ${PROJECT}`); }
catch (e) {
  console.warn("\n!! Нэвтрэлтийг CLI-ээр асааж чадсангүй. Firebase консол → Authentication → Sign-in method хэсэгт");
  console.warn("   Email/Password болон Anonymous хоёрыг гараар Enable болгоно уу.");
}
run(`deploy --only firestore --project ${PROJECT}`);

if (process.argv.includes("--hosting")) {
  step("6. Тоглоомыг вэбэд байршуулах");
  run(`deploy --only hosting --project ${PROJECT}`);
  console.log(`\nТоглоом: https://${PROJECT}.web.app`);
}
console.log("\nБэлэн. Тоглоомыг нээгээд нэр, нууц үгээр бүртгүүлж шалгана уу.");
