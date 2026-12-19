# MicroFun

เว็บ PWA รวม mini-game แนวเกมโฆษณา เจ้าของเล่นเองคนเดียวบนมือถือจอแนวตั้ง
เป้าหมาย: เพิ่มเกมใหม่ได้ด้วยการสร้าง folder เดียวใน `src/games/` โดยไม่แก้ไฟล์อื่น

เอกสารอ้างอิง (อ่านก่อนแก้ส่วนที่เกี่ยวข้อง):
- [SPEC.md](SPEC.md) — โครงหลัก, สัญญาของเกม, ขอบเขต
- [SPEC-bread-slice.md](SPEC-bread-slice.md) — เกมตัดขนมปังและด่านธีม
- [tasks/plan.md](tasks/plan.md), [tasks/todo.md](tasks/todo.md) — แผนและสถานะงาน
- [docs/ideas/minigame-hub.md](docs/ideas/minigame-hub.md) — ที่มาของไอเดีย

## ใช้อะไรบ้าง

| | เวอร์ชัน | หน้าที่ |
|---|---|---|
| Phaser | 4.3 | game engine: scene, input, tween, scale |
| Vite | 8.4 | dev server, build, `import.meta.glob` หาเกมจาก folder |
| vite-plugin-pwa | 2.0 | manifest + service worker (offline, ติดตั้งลงมือถือ) |
| Node | 24 | รัน Vite และ `node --test` |
| Codex CLI | 0.177 | สร้างรูปของเกม (`image_generation`) |

JavaScript ล้วนแบบ ES modules ไม่มี TypeScript, linter หรือ test framework
เอกสาร Phaser 4 อยู่ในเครื่องที่ `node_modules/phaser/skills/` ให้อ่านจากตรงนั้นก่อนใช้ API ที่ไม่แน่ใจ (Phaser 4 ต่างจาก 3 หลายจุด)

## คำสั่ง

```
npm run dev -- --host    dev server (port 5173) เปิดจากมือถือใน WiFi เดียวกันได้
npm test                 unit test ทั้งหมด (node --test)
npm run build            build ลง dist/
npm run preview          เปิดผล build (port 4173) ใช้ทดสอบ PWA และ offline
node scripts/make-icons.js   สร้าง icon PWA ใหม่
```

## โครงสร้าง

```
src/
  main.js               สร้าง Phaser.Game, ลงทะเบียน scene ของทุกเกม
  registry.js           แปลงผล import.meta.glob เป็นรายการเกม
  menu/MenuScene.js     เมนูการ์ด 2 คอลัมน์
  shared/               backButton.js, highScore.js, font.js
  games/<id>/           1 folder = 1 เกม
    index.js            export default { title, emoji, scene }
    assets/             รูปของเกมนั้น
```

## กติกาเมื่อเขียนเกม

- จอ logical 720x1280 จัดวางจาก `this.scale.width/height` ห้ามใช้ตัวเลขจอตายตัว
- ชื่อ folder = id = scene key ส่งคะแนนด้วย `submitScore(this.scene.key, score)` ห้ามพิมพ์ id ตายตัว
- เกมห้าม import ข้ามเกม ใช้ของร่วมได้จาก `shared/` เท่านั้น
- ถ้าต้องแก้ไฟล์นอก folder เกมเพื่อให้เกมทำงาน ให้หยุดถามก่อน (แปลว่าสัญญาของเกมมีปัญหา)
- แยก logic ที่ไม่พึ่ง Phaser ออกเป็นไฟล์ของมันเอง พร้อม `*.test.js` ข้างกัน; โค้ดที่แตะ storage ให้รับ storage เป็น parameter
- ข้อความ UI เป็นภาษาไทย ใช้ `FONT` จาก `shared/font.js` (font เริ่มต้นของ Phaser ไม่มีอักษรไทย)
- โหลดรูปด้วย `import url from './assets/x.png'` service worker จะ cache ให้เอง
- เรียก `addBackButton(this)` ในทุก scene ของเกม ปุ่มที่กดแล้วเปลี่ยน scene ต้องเรียก `event.stopPropagation()`

## ข้อควรระวังที่เจอมาแล้ว

- **Phaser จำ data ของ `scene.start/restart` ครั้งก่อน** ถ้าครั้งใหม่ไม่ส่ง data เกมที่ใช้ data เลือกโหมดต้องล้างตอน shutdown (ดู `init()` ใน `BreadSliceScene.js`)
- **Phaser 4 ไม่มี resolution setting** ความคมมาจากขนาดเกม 720x1280 อย่าลดขนาด
- **ระยะแตะ/ลาก** คิดเป็น game px (ราว 2 เท่าของ CSS px บนมือถือ)
- **รูปจาก Codex มีขอบโปร่งใส** วัดขอบเนื้อรูปจาก pixel จริงแล้วเก็บเป็นค่าคงที่ (ดู `themes.js`)
- **Service worker ปิดตอน dev** ทดสอบ PWA ผ่าน `npm run preview` เท่านั้น
- `window.__game` มีเฉพาะโหมด dev ไว้ให้สคริปต์ทดสอบเข้าถึง scene

## วิธีทำงาน

1. งานใหม่เริ่มจาก spec: เขียนหรือแก้ไฟล์ SPEC ให้เจ้าของอนุมัติก่อนเขียนโค้ด เมื่อเจ้าของเปลี่ยนกติกา ให้แก้ spec ให้ตรงด้วย
2. งานรูปของเกมส่ง Codex CLI: เขียน brief (ขนาด, พื้นโปร่งใส, สไตล์การ์ตูนแบนเส้นขอบหนา) รัน `codex exec -s workspace-write -C src/games/<id>/assets` แนบรูปเดิมด้วย `-i` เป็นตัวอย่างสไตล์ ส่งเฉพาะ brief ไม่ส่งโค้ดหรือข้อมูลส่วนตัว แล้วตรวจขนาด, alpha และดูด้วยตา ส่งแก้ไม่เกิน 2 รอบ
3. ก่อนบอกว่าเสร็จ: `npm test`, `npm run build`, และเปิดดูในเบราว์เซอร์ขนาดมือถือ
4. Commit 1 ครั้งต่อ task หลังผ่านการตรวจ
5. ลบ folder เกมทดลองออกก่อน commit

## ต้องถามก่อน

เพิ่ม dependency, เปลี่ยนสัญญาของเกม, เปลี่ยนขนาดจอ, สร้าง GitHub repo, push, deploy

## สถานะ

- โครงหลัก, PWA, เกม `bread-slice` (4 ด่านธีม) เสร็จแล้ว
- Deploy อยู่บน Vercel: https://microfun-beryl.vercel.app (โปรเจกต์ `microfun`, ผูกกับ repo `moking55/microfun`) deploy ใหม่ด้วย `npx vercel@latest deploy --prod --yes` (Vercel CLI ตัว global ในเครื่องเก่าเกิน ใช้ไม่ได้)
- GitHub Pages ใช้ไม่ได้: workflow `deploy.yml` ไม่รันเพราะบัญชี GitHub ถูกล็อคจากปัญหา billing (2026-12-20)
- ยังไม่เคยทดสอบบนมือถือจริง ความเร็วมีดในเกมตัดขนมปังยังเป็นค่าประมาณ
