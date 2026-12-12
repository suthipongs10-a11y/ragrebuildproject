# แอปสโตร์ (Google Play / App Store) — รุ่นขายครั้งเดียว

ตัวห่อ Capacitor 9 รอบเกมเว็บรุ่นขาย (`../dist/app`, `MUAY_PAID=1`: แพ็กเจ้าของค่ายมากับเกม ไม่มีโฆษณา ไม่มีของต้องจ่ายเงินจริง
เล่นออฟไลน์ได้ เซฟในเครื่อง ระบบออนไลน์ทำงานเมื่อมีเน็ต) รหัสแอป `com.eggpact.muaymanager` (เปลี่ยนได้ก่อนอัปโหลดครั้งแรกเท่านั้น)

## สร้าง Android
ต้องใช้ Node 24 สำหรับ Capacitor CLI (`npx --yes node@24`), Java 21, Android SDK platform 37

```
cd prototypes/fight3d && node build.mjs && node tools/portal-pack.mjs --portal app --paid
node tools/e2e/paid-app.mjs                 # ตรวจรุ่นขายแบบไม่มีเน็ต
cd app && npm ci && npx --yes node@24 node_modules/.bin/cap sync
cd android && echo sdk.dir=$ANDROID_HOME > local.properties && ./gradlew bundleRelease assembleDebug
```
- `app/build/outputs/bundle/release/app-release.aab` → อัปโหลดขึ้น Play Console
- `app/build/outputs/apk/debug/app-debug.apk` → ติดตั้งลองบนมือถือ
- เลขเวอร์ชัน `versionCode`/`versionName` ใน `android/app/build.gradle` = BUILD/VER ของเกม เพิ่มทุกครั้งที่อัปโหลด

## กุญแจเซ็นแอป (upload key)
`android/keystore.properties` + `android/muay-upload.jks` อยู่นอก git เจ้าของเกมเก็บสำเนาไว้เอง ใช้ Play App Signing
(Google ถือกุญแจจริง ถ้ากุญแจอัปโหลดหายขอเปลี่ยนได้ใน Play Console)

## iOS
โปรเจกต์อยู่ที่ `ios/` แต่ต้อง build บนเครื่อง macOS (Xcode) ไม่มี Mac → ใช้เครื่อง macOS บนคลาวด์ (เช่น GitHub Actions)
พร้อมใบรับรองและ API key จาก Apple Developer เป็น secret — ยังไม่ได้ตั้ง
