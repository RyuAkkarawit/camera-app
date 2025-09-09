# Camera App (Expo + React Native)

แอปตัวอย่างสำหรับการใช้งานกล้องบนมือถือด้วย Expo SDK (React Native) รองรับการถ่ายภาพ พรีวิว บันทึกลงคลังภาพ (Media Library) เปิดดูรูปย้อนหลังแบบกริด พร้อมฟีเจอร์เสริมเช่น Torch, สลับกล้อง, Grid Overlay (Rule of Thirds) และปุ่มซูม 1x / 2x / 3x

> หมายเหตุ: ระดับซูมเป็นการแมปค่าซูม (0, 0.5, 1) ของ `CameraView` ซึ่งอาจไม่ตรง 100% กับออปติคัลซูมจริงของอุปกรณ์ (ขึ้นกับฮาร์ดแวร์แต่ละรุ่น)

---

## ✨ ฟีเจอร์หลัก
- แสดงภาพกล้องแบบเรียลไทม์ (Front / Back)
- ปุ่มสลับกล้อง (หน้า ↔ หลัง)
- เปิด / ปิดไฟฉาย (Torch) สำหรับกล้องหลัง
- ปุ่มซูมด่วน 1x / 2x / 3x
- ถ่ายภาพด้วยปุ่มชัตเตอร์แบบกำหนดสไตล์เอง
- หน้าพรีวิวภาพหลังถ่าย (เลือก: ถ่ายใหม่ หรือ บันทึก)
- บันทึกลง Media Library (พร้อมสร้าง asset)
- แสดงรูปย่อล่าสุด (Thumbnail) มุมล่างซ้าย → กดเพื่อเปิดคลังภาพ
- คลังภาพ (Modal + Grid 3 คอลัมน์) โหลดสูงสุด 60 รูปล่าสุด
- Grid Overlay (Rule of Thirds) ช่วยจัดองค์ประกอบภาพ
- การจัดการ Permission (Camera / Media Library) แบบ Lazy Request

## 🗂 โครงสร้างโปรเจกต์
```
camera-app/
├─ App.tsx            # โค้ด UI หลัก + logic กล้อง / คลังภาพ / ซูม / สิทธิ์
├─ index.ts           # จุดเริ่มต้นแอป (registerRootComponent)
├─ app.json           # การตั้งค่า Expo (icon, splash, permission texts ฯลฯ)
├─ package.json       # สคริปต์และ dependencies
├─ tsconfig.json      # TypeScript config
├─ assets/            # ไอคอน / สื่อประกอบ Expo
└─ รูปจอแสดงผล/       # (ออปชัน) ภาพสกรีนช็อตตัวอย่าง
```

## 🧰 เทคโนโลยีที่ใช้
| หมวด | รายละเอียด |
|------|-------------|
| Framework | React Native + Expo |
| Camera | `expo-camera` (CameraView API) |
| Media | `expo-media-library` |
| Icons | `@expo/vector-icons` (Ionicons) |
| ภาษา | TypeScript |

## 🔧 การติดตั้ง
ต้องมี Node.js (แนะนำ LTS) และติดตั้ง Expo CLI (อาจไม่จำเป็นถ้าใช้ `npx`)

```powershell
git clone <repo-url>
cd camera-app-main
npm install
# หรือถ้าใช้ yarn
yarn
```

ถ้ามีปัญหา dependency mismatch กับ Expo ให้รัน:
```powershell
npx expo install
```

## ▶️ การรันแอป (Development)
```powershell
npm run start
# หรือ
expo start
```
จากนั้น:
1. เปิด Expo Go ในมือถือ (สแกน QR – Android ใช้กล้องในแอป Expo Go / iOS ใช้กล้องระบบ)
2. หรือกดตัวเลือก Web / Android Emulator / iOS Simulator ในเมนู metro

## 🔐 Permissions & ข้อจำกัด
| สิทธิ์ | ใช้ทำอะไร | หมายเหตุ |
|--------|-----------|-----------|
| Camera | เข้าถึงกล้องเพื่อถ่ายภาพ | ขอทันทีเมื่อเข้าหน้าแอป (ถ้ายังไม่ได้ให้) |
| Media Library | สร้าง / อ่านรูปภาพ เพื่อบันทึกและโชว์ thumbnail / gallery | บนอุปกรณ์ Android บางรุ่น (Android 13+) การใช้ผ่าน Expo Go จะถูกจำกัด ไม่เห็นไฟล์ทั้งหมด |

> หากพบคำเตือน: “Expo Go can no longer provide full access to the media library…” ให้สร้าง Development Build เพื่อทดสอบฟีเจอร์เต็ม

## 🏗 สร้าง Development Build (แนะนำเมื่อทดสอบ Media Library เต็มรูปแบบ)
```powershell
# เตรียม native project
npx expo prebuild

# Android
npx expo run:android

# iOS (ต้องใช้ macOS + Xcode)
npx expo run:ios
```

หรือใช้ EAS (ถ้าตั้งค่าแล้ว):
```powershell
eas build -p android --profile development
```

## 📸 การใช้งานหลักภายในแอป
1. เปิดแอป → อนุญาต Camera
2. (ออปชัน) เมื่อถ่ายเสร็จ กด “บันทึก” → แอปจะขอ Media Library ถ้ายังไม่ได้อนุญาต
3. ปุ่มซูม (1x / 2x / 3x) อยู่แถบบน ขวา
4. ปุ่ม Flash (ไฟฉาย) ใช้ได้เฉพาะกล้องหลัง
5. มุมล่างซ้าย: รูปย่อ (ล่าสุด) → กดเพื่อเปิดคลังภาพ (Modal)
6. กดปุ่มสลับกล้องเพื่อใช้กล้องหน้า / หลัง
7. เมื่อถ่ายรูปแล้วจะเข้าหน้าพรีวิว สามารถ:
	- กด “ถ่ายใหม่” → กลับกล้องสด
	- กด “บันทึก” → ใส่ใน Media Library

## 🔍 รายละเอียดเชิงเทคนิค (ย่อ)
- ใช้ `CameraView` (API รุ่นใหม่กว่าของ `Camera`) เพราะรองรับ prop `zoom`, `facing`, `enableTorch`
- การซูม: เก็บ state เป็น index (0,1,2) แมปเป็นค่า `[0, 0.5, 1]`
- ไม่เรียกขอ Media Library permission ตั้งแต่ต้น เพื่อลด friction (ขอเฉพาะตอนบันทึกหรือเปิดคลัง)
- การโหลด Gallery ใช้ `MediaLibrary.getAssetsAsync` (จำกัด first: 60 เพื่อความเร็ว)
- ใช้ `FlatList` + 3 columns + คำนวณขนาดช่องด้วย `Dimensions.get('window')`
- มีการแยก hook ย่อย `useMediaPermission` เพื่อจัดการ permission media library
- ป้องกัน React Hook order error โดยวาง early return หลังประกาศ state/effect ทั้งหมด

## 🧪 สคริปต์ใน `package.json`
| คำสั่ง | อธิบาย |
|--------|--------|
| `npm run start` | เปิด Metro + เลือกแพลตฟอร์ม |
| `npm run android` | เปิดและรันบน Android (ถ้า emulator หรืออุปกรณ์พร้อม) |
| `npm run ios` | รันบน iOS Simulator (เฉพาะ macOS) |
| `npm run web` | เปิดเวอร์ชันเว็บ (กล้องบางฟีเจอร์จำกัด) |

## 🧩 ปัญหาที่พบบ่อย (Troubleshooting)
| อาการ | สาเหตุ | วิธีแก้ |
|-------|--------|---------|
| กล้องไม่ขึ้น / จอดำ | ยังไม่ให้สิทธิ์ | ตรวจ dialog / รีสตาร์ทแอป / ให้สิทธิ์ใน Settings |
| กด Save แล้วไม่บันทึก | Media Library denied | ไปที่ Settings > App Permissions |
| ไม่เห็นรูปใหม่ใน Gallery ทันที | Cache / จำกัดสิทธิ์ | ปิด/เปิด Modal หรือสร้าง Dev Build |
| ระดับซูมไม่ตรงจริง | ฮาร์ดแวร์แต่ละรุ่น | ปรับ mapping ค่า `ZOOM_LEVELS` ที่ `App.tsx` |

## 🔄 การปรับแต่งเพิ่มเติม
- เพิ่มการ Pinch-to-Zoom (Gesture) → ใช้ `react-native-gesture-handler` + อัปเดต state zoom
- เพิ่ม Video Recording → ใช้ `recordAsync()` (เฉพาะบาง API ของ `expo-camera`)
- เพิ่มการเลือกจำนวนรูปโหลดใน Gallery (pagination)
- ใส่การ Crop / Filter ด้วย `expo-image-manipulator`

## 🛡 License
สามารถใช้โค้ดนี้เป็นฐานในการศึกษา/พัฒนาต่อได้ (ไม่มีการระบุ License เฉพาะในที่นี้ คุณสามารถเพิ่มไฟล์ LICENSE หากต้องการกำหนดเงื่อนไข)

## ✅ สรุป
โปรเจกต์นี้เหมาะสำหรับผู้ที่ต้องการเรียนรู้:
- วิธีจัดการสิทธิ์ (Permissions) แบบแยกส่วน
- การใช้กล้อง + บันทึกไฟล์ในอุปกรณ์ด้วย Expo
- การจัดองค์ประกอบ UI กล้องแบบกำหนดเอง (Overlay / Controls / Gallery Modal)

---
หากต้องการเพิ่มฟีเจอร์ใหม่ บอกได้เลย 🙌

