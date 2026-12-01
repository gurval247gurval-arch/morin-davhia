// js/firebase-config.js — Firebase-ийн тохиргоо (ЗӨВХӨН ЭНЭ ФАЙЛЫГ ӨӨРЧИЛНӨ)
"use strict";

// =====================================================================
// Төсөл: morin-aylal-1e99a. Автоматаар бөглөх: `node setup-firebase.mjs` (MorinDavhia хавтаст ажиллуулна).
// Гараар бол: Firebase консол → Project settings → General → Your apps → Web app → SDK setup and configuration
// хэсгээс "const firebaseConfig = { ... }" доторх утгуудыг хуулж доор буулгана.
//
// null хэвээр үлдээвэл Firebase ашиглахгүй: бүртгэл зөвхөн тухайн браузерт хадгалагдана.
// Тохиргоо оруулбал тоглогчид нэр, нууц үгээрээ аль ч төхөөрөмжөөс нэвтэрч, ахиц нь серверт хадгалагдана
// (Firebase консолд Authentication → Email/Password ба Anonymous хоёрыг асаасан байх ёстой).
// Энэ утгууд нууц биш (вэб хуудсанд үргэлж харагддаг). Хамгаалалтыг firestore.rules хийнэ.
// =====================================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA-LwtmLZiXrP9TB_wUX1IT-b83ZsTcjIE",
  authDomain: "morin-aylal-1e99a.firebaseapp.com",
  projectId: "morin-aylal-1e99a",
  storageBucket: "morin-aylal-1e99a.firebasestorage.app",
  messagingSenderId: "111377750000",
  appId: "1:111377750000:web:6952bcc7c8a59ec28bef35",
  measurementId: "G-5PRV1C4CSR"
};

/* Жишээ (өөрийнхөөрөө солино):
const FIREBASE_CONFIG = {
  apiKey: "AIzaSy...",
  authDomain: "morin-davhia.firebaseapp.com",
  projectId: "morin-davhia",
  storageBucket: "morin-davhia.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef123456"
};
*/

// Firebase JavaScript SDK-ийн хувилбар (gstatic CDN-ээс ачаална)
const FIREBASE_SDK_VERSION = "12.15.0";
