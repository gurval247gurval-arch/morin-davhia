# Морин давхиа — Google Play-д гаргах заавар

Вэб тоглоомыг **Capacitor**-оор Android апп болгоно. Тоглоомын код өөрчлөгдөхгүй: `npm run build` нь вэб файлуудыг `www/` хавтсанд хуулж, Capacitor түүнийг апп дотор ажиллуулна.

## 1. Компьютерт суулгах зүйлс (нэг удаа)

| Хэрэгсэл | Тайлбар |
| --- | --- |
| [Node.js](https://nodejs.org) LTS (22 буюу түүнээс шинэ) | `npm` командууд |
| [Android Studio](https://developer.android.com/studio) | Апп бүтээх, гарын үсэг зурах. Java (JDK) дотроо агуулдаг |
| Google Play Console бүртгэл | [play.google.com/console](https://play.google.com/console), нэг удаагийн $25 |

## 2. Android төсөл үүсгэх (нэг удаа)

Төслийн хавтсанд терминал нээгээд:

```bash
npm install
npm run android:add
```

Ингэхэд `android/` хавтас үүснэ. Үүнийг git-д commit хийж болно.

### Хэвтээ дэлгэц тохируулах

`android/app/src/main/AndroidManifest.xml` файлд `<activity ... android:name=".MainActivity"` мөрөнд дараах атрибутыг нэмнэ:

```xml
android:screenOrientation="sensorLandscape"
```

### Апп-ын дүрс

Android Studio-д `app` дээр баруун товшоод **New → Image Asset** сонгоно. Дүрсний эх файлаар `icons/icon-512.png`-ийг (дэвсгэртэй хувилбарт `icons/icon-512-maskable.png`) сонгоно.

### Google-ээр нэвтрэх тохиргоо (нэг удаа)

1. **Firebase Console → Authentication → Sign-in method** хэсэгт **Google**-ийг идэвхжүүлнэ (Enable, холбоо барих и-мэйлээ сонгоно).
2. **Firebase Console → Project settings → Your apps → Add app → Android**. Package name: `mn.morindavhia.app`.
3. **SHA-1 хурууны хээ** нэмнэ. Android Studio-гийн терминалд:
   ```bash
   cd android && ./gradlew signingReport
   ```
   (Windows: `gradlew signingReport`). Гарсан `SHA1`-ийг Firebase-д нэмнэ. Дараа нь Play Console → **Setup → App signing** хэсэгт харагдах **App signing key certificate**-ийн SHA-1-ийг бас нэмнэ. Үүнгүйгээр Play-ээс суулгасан апп дээр Google нэвтрэлт ажиллахгүй.
4. Firebase-ээс **google-services.json** татаж `android/app/` хавтсанд хуулна.
5. `android/variables.gradle` файлын `ext { ... }` дотор дараах мөрийг нэмнэ:
   ```gradle
   rgcfaIncludeGoogle = true
   ```
6. `npm run android` гээд утсан дээр «Google-ээр нэвтрэх» товчийг туршина.

**Firestore дүрэм:** Google-ээр нэвтэрсэн тоглогч хадгалах эрхтэй болохын тулд шинэчилсэн дүрмийг байршуулна:
```bash
npx -y firebase-tools@latest deploy --only firestore:rules
```

**Вэб хувилбар:** тоглоомоо Firebase Hosting-оос өөр хаягаар (жишээ нь GitHub Pages) нээдэг бол тэр хаягийг **Authentication → Settings → Authorized domains**-д нэмнэ.

## 3. Кодоо шинэчлэх бүрт

```bash
npm run android
```

Энэ команд вэб файлуудыг хуулж (`www/`), Android төсөлд синк хийгээд Android Studio-г нээнэ. Тэндээс ▶ товчоор утас эсвэл эмулятор дээр туршина.

Шинэ хувилбар бүрийн өмнө `android/app/build.gradle` дахь `versionCode`-ийг 1-ээр нэмэгдүүлж, `versionName`-ийг (жишээ нь `1.0.1`) шинэчилнэ.

## 4. Play-д оруулах файл (AAB) бэлдэх

1. Android Studio: **Build → Generate Signed App Bundle or APK → Android App Bundle**.
2. **Create new…** гээд түлхүүрийн файл (keystore) үүсгэнэ.
   - ⚠️ Keystore файл болон нууц үгээ **найдвартай газар хадгална уу**. Алдвал аппаа шинэчлэх боломжгүй болно. Энэ файлыг GitHub-д бүү оруулаарай (`.gitignore` хаасан).
3. **release** сонгоод дуусгавал `android/app/release/app-release.aab` файл гарна.

## 5. Play Console-д бөглөх зүйлс

| Хэсэг | Юу бичих |
| --- | --- |
| Privacy policy URL | `https://morin-aylal-1e99a.web.app/privacy.html` (Firebase Hosting-д байршуулсны дараа) |
| Data safety → Account deletion URL | `https://morin-aylal-1e99a.web.app/privacy.html#delete` |
| Data safety → цуглуулдаг өгөгдөл | Personal info: User IDs (тоглогчийн нэр). App activity: App interactions (тоглоомын ахиц, тоглолтын тэмдэглэл). Бусдад дамжуулдаггүй, HTTPS-ээр шифрлэгдсэн, хэрэглэгч устгуулах боломжтой |
| Ads | Зар сурталчилгаагүй |
| Content rating | Асуулгыг бөглөнө (хүчирхийлэлгүй тоглоом) |
| Target audience | Насны бүлгээ сонгоно. 13-аас доош насны хүүхдэд зориулбал Families бодлогын нэмэлт шаардлага үйлчилнэ |
| App category | Game → Racing |

**Хувь хүний шинэ бүртгэлд:** production-д гаргахын өмнө **Closed testing**-д дор хаяж 12 тестерийг 14 хоног дараалан тоглуулах шаардлагатай. Найз нөхдийнхөө Gmail хаягийг тестер болгон нэмээрэй.

## 6. Шалгах зүйлс

- [x] `privacy.html` доторх холбоо барих и-мэйлийг оруулсан (gurval247gurval@gmail.com)
- [ ] Firebase Hosting-д байршуулсан (`npx -y firebase-tools@latest deploy --only hosting`), privacy хуудас нээгдэж байна
- [ ] Firebase Console → Authentication → Settings → Authorized domains жагсаалтад `localhost` байгаа (апп дотор нэвтрэхэд хэрэгтэй)
- [ ] Апп дотор бүртгүүлэх, нэвтрэх, **Профайл → Бүртгэл устгах** ажиллаж байна
- [ ] Хэвтээ дэлгэцээр нээгдэж байна, дуу гарч байна
